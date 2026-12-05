import {attachSocket} from '../../online-transport.mjs';
import {action,step} from '../../online-server.mjs';
const timer=setInterval(()=>step(),1000/60);timer.unref?.();
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default async function handler(req,context){
  const url=new URL(req.url);
  if(url.pathname==='/api/room/health' && req.method==='GET')return json({ok:true,version:'10.7.28-latency.1',transport:'websocket-or-http'});
  if(url.pathname==='/api/room/socket'){
    if(req.headers.get('upgrade')?.toLowerCase()!=='websocket')return json({error:'WebSocket upgrade required'},426);
    const origin=req.headers.get('origin');if(origin&&origin!==(context?.url?.origin||url.origin))return json({error:'Origin denied'},403);
    const {upgradeWebSocket}=await import('@netlify/server');const {socket,response}=upgradeWebSocket(req,{idleTimeout:20});attachSocket(socket);return response;
  }
  if(!/^\/api\/room\/(create|join|ready|prepared|poll|rematch|leave)$/.test(url.pathname))return json({error:'Not found'},404);
  if(req.method!=='POST')return json({error:'POST only'},405);
  const origin=req.headers.get('origin');
  if(origin && origin!==(context?.url?.origin||url.origin))return json({error:'Origin denied'},403);
  try{
    let raw='',size=0;const reader=req.body?.getReader();const decoder=new TextDecoder();
    if(reader){for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return json({error:'Request too large'},413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}
    const body=JSON.parse(raw||'{}');if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Invalid request'},400);
    return json(action(url.pathname.split('/').pop(),body));
  }catch(e){return json({error:e.status?e.message:'Request failed'},e.status||400);}
}
