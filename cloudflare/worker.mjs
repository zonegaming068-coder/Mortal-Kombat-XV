import { DurableObject } from 'cloudflare:workers';
import { engine } from './engine.mjs';
import { action, step, rooms, setEngine } from '../online-rooms.mjs';
import { attachSocket } from '../online-transport.mjs';

setEngine(engine);

const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

// One object holds every room in memory, like the single Node process does.
export class Rooms extends DurableObject {
  timer = null;

  async fetch(req) {
    const name = new URL(req.url).pathname.split('/').pop();
    let response;
    if (name === 'socket') {
      const [client, server] = Object.values(new WebSocketPair());
      server.accept();
      attachSocket(server);
      response = new Response(null, { status: 101, webSocket: client });
    } else {
      try {
        const raw = await req.text();
        if (raw.length > 8192) return json({ error: 'Request too large' }, 413);
        const body = JSON.parse(raw || '{}');
        if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid request' }, 400);
        response = json(action(name, body));
      } catch (e) {
        response = json({ error: e.status ? e.message : 'Request failed' }, e.status || 400);
      }
    }
    // The simulation only ticks while rooms exist, so an empty server goes
    // idle and stops counting against the free plan's daily duration.
    if (rooms.size) {
      this.timer ??= setInterval(() => {
        step();
        if (!rooms.size) { clearInterval(this.timer); this.timer = null; }
      }, 1000 / 60);
    }
    return response;
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.endsWith('.mp4')) {
      // Static assets answer a Range request with the whole file, and Safari
      // refuses to play a video unless it gets a 206 back.
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
      const asset = await env.ASSETS.fetch(new Request(url, { method: req.method }));
      if (req.method !== 'GET' || !asset.ok || !range || (!range[1] && !range[2])) return asset;
      const data = await asset.arrayBuffer(), size = data.byteLength;
      let start = 0, end = size - 1;
      if (range[1]) { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])); } else start = Math.max(0, size - Number(range[2]));
      const headers = new Headers(asset.headers);
      headers.set('Accept-Ranges', 'bytes');
      if (start >= size || end < start) { headers.set('Content-Range', `bytes */${size}`); return new Response(null, { status: 416, headers }); }
      headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
      headers.set('Content-Length', String(end - start + 1));
      return new Response(data.slice(start, end + 1), { status: 206, headers });
    }
    if (url.pathname === '/api/room/health' && req.method === 'GET') return json({ ok: true, transport: 'websocket-or-http', host: 'cloudflare' });
    const origin = req.headers.get('origin');
    if (origin && new URL(origin).host !== url.host) return json({ error: 'Origin denied' }, 403);
    if (url.pathname === '/api/room/socket') {
      if (req.headers.get('upgrade')?.toLowerCase() !== 'websocket') return json({ error: 'WebSocket upgrade required' }, 426);
    } else {
      if (!/^\/api\/room\/(create|join|ready|prepared|poll|rematch|leave)$/.test(url.pathname)) return json({ error: 'Not found' }, 404);
      if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    }
    return env.ROOMS.get(env.ROOMS.idFromName('rooms'), { locationHint: 'eeur' }).fetch(req);
  },
};
