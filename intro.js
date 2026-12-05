/* XV cinematic, isolated from combat. The approved 60fps video contains the prompt. */
(() => {
  const intro = document.getElementById('opening-intro');
  const app = document.getElementById('app');
  const skip = document.getElementById('intro-skip');
  const video = document.getElementById('intro-video');
  if (!intro || !app || !skip || !video) return;
  const pre = intro.querySelector(".vergov-intro");
  let phase = pre ? "credits" : "video";
  let preTimer = 0;
  let active = true;
  let gamepadFrame = 0, loadTimer = 0;
  const finish = () => {
    if (!active) return;
    active = false;
    window.removeEventListener('keydown', intercept, true);
    cancelAnimationFrame(gamepadFrame);
    clearTimeout(loadTimer);
    clearTimeout(preTimer);
    video.pause();
    video.removeAttribute('src');
    video.load();
    skip.blur();
    intro.hidden = true;
    app.inert = false;
    window.dispatchEvent(new Event("roda:intro-finished"));
    document.getElementById('start')?.focus({preventScroll:true});
  };
  const intercept = e => {
    if (!active || e.key === 'Tab' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    advance();
  };
  const fallback = () => { if (active) { video.classList.remove('is-playing'); intro.classList.add('has-fallback'); } };
  const play = () => { if (active) video.play().catch(fallback); };
  video.addEventListener('playing', () => { if (active) { clearTimeout(loadTimer); intro.classList.remove('has-fallback'); video.classList.add('is-playing'); } });
  video.addEventListener('error', fallback);
  video.addEventListener('ended', () => {
    if (!active) return;
    // Do not replay the opening fade or the initial appearance of the prompt.
    video.currentTime = Math.min(1.8, Math.max(0, video.duration - .1));
    play();
  });
  app.inert = true;
  intro.hidden = false;
  const advance = () => { if (phase === 'credits') startVideo(); else finish(); };
  intro.addEventListener('click', advance);
  window.addEventListener('keydown', intercept, true);
  let gamepadHeld = false;
  const poll = () => {
    if (!active) return;
    try { const pressed = Array.from(navigator.getGamepads?.() || []).some(p=>p?.buttons.some(b=>b.pressed)); if(pressed&&!gamepadHeld)advance(); gamepadHeld=pressed; if(!active)return; } catch {}
    gamepadFrame = requestAnimationFrame(poll);
  };
  gamepadFrame = requestAnimationFrame(poll);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function startVideo(){
    if(!active || (phase==='video' && video.getAttribute('src'))) return;
    clearTimeout(preTimer); phase='video'; if(pre)pre.hidden=true;
    if(!reduced){
      video.muted=true;video.defaultMuted=true;
      loadTimer=setTimeout(fallback,3000);
      video.src='assets/menu/intro-xv.mp4';play();
    }else fallback();
  }
  if(pre)preTimer=setTimeout(startVideo,reduced?2300:5300);else startVideo();
})();

/* Selection ambience: video with animated WebP fallback. */
(() => {
 const video=document.getElementById('selection-hall'),menu=document.getElementById('menu'),app=document.getElementById('app');
 if(!video||!menu||!app)return;
 const visible=()=>!menu.hidden&&!app.inert&&!document.hidden;
 let pending=false, serial=0;
 const fallback=()=>video.classList.remove('is-playing');
 const sync=()=>{
   if(!visible()){serial++;pending=false;video.pause();fallback();return;}
   if(pending||(!video.paused&&!video.ended))return;
   const ticket=++serial;pending=true;
   video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;
   if(!video.getAttribute('src'))video.src='assets/menu/selection-hall-motion.mp4';
   Promise.resolve(video.play()).then(()=>{if(ticket!==serial)return;pending=false;if(!visible()){video.pause();fallback();}}).catch(()=>{if(ticket===serial){pending=false;fallback();}});
 };
 video.addEventListener('playing',()=>{if(visible())video.classList.add('is-playing');else video.pause();});
 for(const event of ['error','waiting','stalled','pause'])video.addEventListener(event,fallback);
 const observer=new MutationObserver(sync);
 observer.observe(menu,{attributes:true,attributeFilter:['hidden']});
 observer.observe(app,{attributes:true,attributeFilter:['inert']});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('roda:intro-finished',sync);
 document.addEventListener('pointerup',sync);
 document.addEventListener('keydown',sync);
 window.addEventListener('pageshow',sync);
 sync();
})();
