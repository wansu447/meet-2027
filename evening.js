/* Painted sky with slow snow and small, touch-triggered fireworks. */
(() => {
  const stage = document.querySelector(".container");
  const canvas = document.querySelector("#snow");
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let W=0, H=0, prev=0, frameId=0;
  let flakes=[], bursts=[], timers=[];
  const tones=["#ffadba","#ffdc91","#ffc599","#ffe8b1","#efbedf"];
  const range=(min,max)=>min+Math.random()*(max-min);
  function fit(){
    W=stage.clientWidth; H=stage.clientHeight;
    const scale=Math.min(2,window.devicePixelRatio||1,2600/Math.max(W,H));
    canvas.width = Math.round(W*scale);
    canvas.height = Math.round(H*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    flakes=Array.from({length:Math.min(126,Math.round(W*H/11800)+14)},()=>({
      x:range(0,W),y:range(-20,H),r:range(.65,2),fade:range(.27,.78),
      v:range(12,33),s:range(0,6.28),k:range(.5,1.2)
    }));
    bursts=[];
    if (!reduce.matches) start();
  }
  function burst(x,y,color,heart=false) {
    const t=performance.now(), size=Math.min(W,H);
    const radius=Math.max(32,Math.min(142,size*range(.105,.17)));
    const stars=[];
    for(let i=0;i<55;i++){
      const angle=i*6.283/55;
      let dx,dy;
      if(heart){
        dx=Math.pow(Math.sin(angle),3);
        dy=-(13*Math.cos(angle)-5*Math.cos(2*angle)-2*Math.cos(3*angle)-Math.cos(4*angle))/16;
      }else{
        const power=(i%2?range(.48,.78):range(.84,1.12));
        dx=Math.cos(angle)*power;dy=Math.sin(angle)*power;
      }
      stars.push({dx:dx*radius,dy:dy*radius,r:range(1.1,2.35),shade:i%4?color:"#fff7cc",life:range(1.05,1.75),phase:range(0,6.28)});
    }
    if(bursts.length>=6) bursts.shift();
    bursts.push({x,y,t,stars});
    start();
  }
  function start(){
    if(!frameId && !document.hidden) frameId=requestAnimationFrame(paint);
  }
  function paint(now){
    frameId=0;
    if(document.hidden) return;
    if(now-prev<(bursts.length?15:30)) {start();return}
    const dt=Math.min((now-prev)/1000,.055);
    prev=now;
    ctx.clearRect(0,0,W,H);
    if(!reduce.matches){
      ctx.fillStyle="#fffdf5";
      for (const p of flakes) {
        p.y+=dt*p.v;p.x+=Math.sin(now*.001*p.k+p.s)*dt*8;
        if(p.y>H){p.y=-5;p.x=range(0,W)}
        ctx.globalAlpha=p.fade*(.79+.21*Math.sin(p.s+now*.002))*(p.y>H*.68?.42:1);
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
      }
    }
    bursts=bursts.filter(b=>now-b.t<(reduce.matches?980:1800));
    ctx.lineCap="round";
    for(const b of bursts){
      const elapsed=Math.max(0,(now-b.t)*.001);
      for(const s of b.stars){
        const age=reduce.matches?.55:elapsed/s.life;
        if(age>1)continue;
        const d=1-Math.pow(1-age,4);
        const tail=reduce.matches?d:d-Math.pow(1-age,2)*Math.min(d,.27);
        const fall=age*age*44;
        const x=b.x+s.dx*d,y=b.y+s.dy*d+fall;
        const a=(age<.38?1:(1-age)/.62)*(.82+.18*Math.cos(25*age+s.phase));
        ctx.strokeStyle=s.shade;ctx.lineWidth=s.r*1.22;
        ctx.globalAlpha=a*.75;ctx.beginPath();ctx.moveTo(x,y);
        ctx.lineTo(b.x+s.dx*tail,b.y+s.dy*tail+fall*(.88+age*.12));ctx.stroke();
        ctx.fillStyle=s.shade;ctx.globalAlpha=a*.18;ctx.beginPath();
        ctx.arc(x,y,s.r*2.7,0,Math.PI*2);ctx.fill();
        ctx.globalAlpha=a;ctx.fillStyle="#fff9dc";ctx.beginPath();
        ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    if(!reduce.matches||bursts.length) start();
  }
  function celebrate(){
    timers.forEach(clearTimeout);
    const tall=W/H<=.8;
    const track=[[.17,.32,0],[.81,.29,1],[.5,.36,0,true],[.11,.17,2],[.85,.4,3],[.3,.18,4],[.7,.22,1]];
    timers=track.slice(0,reduce.matches?2:7).map(([x,y,c,h],i)=>setTimeout(()=>{
      if(!document.hidden) burst(W*x,H*(tall?Math.min(.42,.29+.035*i):y),tones[c],h);
    },reduce.matches?0:i*380));
  }
  window.evening={celebrate};
  stage.addEventListener("click",ev=>{
    if(ev.target.closest("a,button,.foot") || !ev.isTrusted) return;
    const r=stage.getBoundingClientRect();
    burst(ev.clientX-r.left,ev.clientY-r.top,tones[Math.floor(range(0,tones.length))],Math.random()<.3);
  });
  document.addEventListener("visibilitychange",()=>{if (!document.hidden) {prev=0;start()}});
  window.addEventListener("resize",fit);
  if (reduce.addEventListener) reduce.addEventListener("change",fit);
  fit();
})();

/* Original 16-bar waltz. No download and no sound until the note is tapped. */
(() => {
  const toggle = document.querySelector("#music");
  const audio = new Audio();
  audio.preload = "none";
  audio.loop = true;
  audio.volume = .76;
  let requested = false;
  let atEnd = false;
  let retry;
  function mark(on) {
    toggle.setAttribute("aria-pressed",String(on));
    toggle.title=on?"暂停音乐":"播放音乐";
    toggle.setAttribute("aria-label",toggle.title);
  }
  function stop() {
    requested = false;
    atEnd = false;
    clearTimeout(retry);
    audio.pause();
    mark(false);
  }
  async function play() {
    if (!requested || document.hidden) return;
    try {
      if(!audio.hasAttribute("src")) audio.src="assets/waltz.mp3";
      await audio.play();
      if (!requested || document.hidden) stop();
      else mark(!audio.paused);
    } catch(error) {
      if (!requested || error.name === "AbortError") return;
      stop();
      if (typeof say==="function") say("暂时无法播放音乐，请稍后再试");
    }
  }
  function resumeLoop() {
    clearTimeout(retry);
    if (!requested || !atEnd || !audio.paused || document.hidden || audio.currentTime>.2) return;
    atEnd = false;
    play();
  }
  audio.addEventListener("timeupdate",()=>{
    if (!audio.paused && audio.currentTime>.2) atEnd = audio.duration-audio.currentTime<1.3;
  });
  audio.addEventListener("playing",()=>mark(requested));
  audio.addEventListener("pause",()=>{
    // A few WebKit builds pause as the native loop seeks to zero.
    // Only resume a verified loop boundary, never a pause by the listener.
    if (requested && atEnd && audio.currentTime<=.2 && !document.hidden) {
      clearTimeout(retry);
      retry = setTimeout(resumeLoop,180);
    } else if (audio.paused && !audio.ended) {
      stop();
    }
  });
  audio.addEventListener("seeked", resumeLoop);
  audio.addEventListener("ended",()=>{
    if (!requested || document.hidden) return;
    atEnd = true;
    audio.currentTime = 0;
    clearTimeout(retry);
    retry = setTimeout(resumeLoop,180);
  });
  toggle.addEventListener("click",()=>{
    if (requested) {stop();return}
    requested = true;
    play();
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden) stop()});
  window.addEventListener("pagehide",stop);
})();
