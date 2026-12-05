// Authenticated WebSocket stream; combat remains authoritative on the shared engine.
import {action} from './online-server.mjs';
export function attachSocket(socket,{auto=true,now=Date.now}={}){
 let session=null,previous=null,generation=-1,lastIn=now(),lastSend=0,count=0,windowStart=now(),closed=false;
 const send=value=>{if(socket.readyState!==1)return false;if(socket.bufferedAmount>262144){if(socket.bufferedAmount>1048576)socket.close(1013,'Slow connection');return false;}try{socket.send(JSON.stringify(value));return true;}catch{return false;}};
 const cleanup=()=>{closed=true;clearInterval(timer);};
 function push(){if(closed||!session)return;if(now()-lastIn>12000){socket.close(1008,'Heartbeat timeout');cleanup();return;}
  try{const d=action('peek',session),s=d.snapshot;let packet={type:'state',...d};if(d.generation!==generation||!previous||!s){packet.full=true;}else{const patch={};for(const k of Object.keys(s)){const v=JSON.stringify(s[k]);if(v!==previous[k])patch[k]=s[k];}packet.snapshot=patch;packet.full=false;}
   if(send(packet)){previous=s?Object.fromEntries(Object.entries(s).map(([k,v])=>[k,JSON.stringify(v)])):null;generation=d.generation;lastSend=now();}if(d.status==='closed'){socket.close(1000,'Room closed');cleanup();}
  }catch(e){send({type:'error',error:e.message});socket.close(1008,'Session expired');cleanup();}}
 function receive(event){try{const raw=typeof event.data==='string'?event.data:Buffer.from(event.data).toString('utf8');if(raw.length>8192){socket.close(1009,'Packet too large');return;}if(now()-windowStart>=1000){windowStart=now();count=0;}if(++count>150){socket.close(1008,'Too many messages');return;}const m=JSON.parse(raw);if(!m||typeof m!=='object')return;
  if(m.type==='auth'){if(session)throw Error('Already authenticated');const s={code:String(m.code),token:m.token};action('poll',s);session=s;lastIn=now();send({type:'auth',ok:true});push();return;}
  if(!session)throw Error('Authentication required');lastIn=now();
  if(m.type==='input'){action('poll',{...session,held:m.held,edges:m.edges,reset:m.reset});return;}
  if(m.type==='ping'){send({type:'pong',id:m.id});return;}
  if(m.type==='command'&&['ready','prepared','rematch','leave'].includes(m.action)){try{action(m.action,{...m.body,...session});send({type:'reply',id:m.id,ok:true});push();}catch(e){send({type:'reply',id:m.id,error:e.message});}return;}
  throw Error('Invalid packet');
 }catch(e){send({type:'error',error:e.message});if(!session){socket.close(1008,'Authentication failed');cleanup();}}}
 socket.addEventListener('message',receive);socket.addEventListener('close',cleanup);socket.addEventListener('error',cleanup);
 const timer=auto?setInterval(()=>{if(!session){if(now()-lastIn>5000){socket.close(1008,'Authentication timeout');cleanup();}return;}if(now()-lastSend>= (generation<1?200:32))push();},16):null;timer?.unref?.();
 return {push,cleanup};
}
