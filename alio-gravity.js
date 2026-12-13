/* alio-gravity.js — Easter egg: type "gravity" in the universal search and every button, tab and card falls.
   Loaded only when the secret word is typed. Pure frontend: elements are moved with CSS transforms, so they stay real and clickable.
   The phone's tilt (devicemotion) steers gravity; on a computer gravity simply points down. "Reset gravity" puts everything back. */
(function(){
  'use strict';
  if(window.AlioGravity) return;

  var SELECTOR='button,a[href],[onclick],[role="button"],[role="tab"],summary,.btn,.app-card,.feature-card,.nav-icon-btn,.nav-mobile-link,.ks-chat-row,.dm-chip,.dm-tab';
  var SKIP='#uspOverlay,[role="dialog"],.ksui-stack,.ks-netbar,.ks-grav-pill,script,style';
  var G_PX=2200, MAX_BODIES=200;

  var bodies=[], seen=new WeakSet(), running=false, raf=0, last=0, W=0, H=0;
  var gx=0, gy=1, sensor=false, iosFlip=/iP(hone|ad|od)/.test(navigator.userAgent||'');
  var pill=null, obs=null, rescanT=0, styleEl=null;

  /* ── physics (kept separate so it can be tested without a page) ── */
  function collide(a,b){
    var ax=a.x+a.w/2, ay=a.y+a.h/2, bx=b.x+b.w/2, by=b.y+b.h/2;
    var ox=(a.w+b.w)/2-Math.abs(ax-bx), oy=(a.h+b.h)/2-Math.abs(ay-by);
    if(ox<=0||oy<=0) return;
    var e=0.18;
    if(ox<oy){
      var n=ax<bx?1:-1, vr=(b.vx-a.vx)*n;
      a.x-=n*ox/2; b.x+=n*ox/2;
      if(vr<0){ var j=-(1+e)*vr/2; a.vx-=j*n; b.vx+=j*n; }
      a.touch=b.touch=true;
    }else{
      var m=ay<by?1:-1, vq=(b.vy-a.vy)*m;
      a.y-=m*oy/2; b.y+=m*oy/2;
      if(vq<0){ var k=-(1+e)*vq/2; a.vy-=k*m; b.vy+=k*m; }
      a.touch=b.touch=true;
    }
  }
  var lgx=0, lgy=1, wake=60;
  function step(list,gX,gY,dt,w,h){
    var i,j,b;
    if(Math.abs(gX-lgx)>0.04||Math.abs(gY-lgy)>0.04){ lgx=gX; lgy=gY; wake=60; }
    var steady=wake<=0; if(wake>0) wake--;
    for(i=0;i<list.length;i++){
      b=list[i]; b.touch=false;
      b.vx+=gX*G_PX*dt; b.vy+=gY*G_PX*dt;
      b.vx*=0.9995; b.vy*=0.9995;
      b.x+=b.vx*dt; b.y+=b.vy*dt;
      if(b.x<0){ b.x=0; if(b.vx<0) b.vx*=-0.3; b.touch=true; }
      if(b.x>w-b.w){ b.x=Math.max(0,w-b.w); if(b.vx>0) b.vx*=-0.3; b.touch=true; }
      if(b.y<0){ b.y=0; if(b.vy<0) b.vy*=-0.3; b.touch=true; }
      if(b.y>h-b.h){ b.y=Math.max(0,h-b.h); if(b.vy>0) b.vy*=-0.3; b.touch=true; b.vx*=0.985; }
    }
    for(var pass=0;pass<3;pass++)
      for(i=0;i<list.length;i++) for(j=i+1;j<list.length;j++) collide(list[i],list[j]);
    for(i=0;i<list.length;i++){
      b=list[i];
      if(b.x<0){ b.x=0; if(b.vx<0) b.vx=0; } else if(b.x>w-b.w){ b.x=Math.max(0,w-b.w); if(b.vx>0) b.vx=0; }
      if(b.y<0){ b.y=0; if(b.vy<0) b.vy=0; } else if(b.y>h-b.h){ b.y=Math.max(0,h-b.h); if(b.vy>0) b.vy=0; }
      if(b.touch){ b.vx*=0.9; b.vy*=0.9; if(steady&&Math.abs(b.vx)<120&&Math.abs(b.vy)<120){ b.vx=0; b.vy=0; } }
    }
  }

  /* ── page side ── */
  function visibleRect(el){
    var r=el.getBoundingClientRect();
    if(r.width<10||r.height<10) return null;
    if(r.bottom<=0||r.top>=window.innerHeight||r.right<=0||r.left>=window.innerWidth) return null;
    var cs=getComputedStyle(el);
    if(cs.visibility==='hidden'||cs.display==='none'||parseFloat(cs.opacity)===0) return null;
    return r;
  }
  function collect(){
    bodies=bodies.filter(function(b){ if(document.body.contains(b.el)) return true; seen.delete(b.el); return false; });
    var all=document.querySelectorAll(SELECTOR), picked=[], i;
    for(i=0;i<all.length&&bodies.length+picked.length<MAX_BODIES;i++){
      var el=all[i];
      if(seen.has(el)||(el.closest&&el.closest(SKIP))) continue;
      var parent=el.parentElement&&el.parentElement.closest(SELECTOR);   /* outermost clickable only */
      if(parent&&!(parent.closest&&parent.closest(SKIP))) continue;
      var r=visibleRect(el); if(!r) continue;
      picked.push({el:el,r:r});
    }
    picked.forEach(function(p){
      var el=p.el, cs=getComputedStyle(el);
      var b={el:el,saved:el.getAttribute('style'),x:p.r.left,y:p.r.top,ox:p.r.left,oy:p.r.top,w:p.r.width,h:p.r.height,
             vx:(Math.random()-0.5)*160,vy:0,touch:false,rot:0};
      var pos=cs.position;
      if(pos==='static') el.style.setProperty('position','relative','important');
      el.style.setProperty('z-index','2147482000','important');
      el.style.setProperty('transition','none','important');
      el.style.setProperty('will-change','transform','important');
      seen.add(el); bodies.push(b);
    });
  }
  function apply(b){
    var tx=b.x-b.ox, ty=b.y-b.oy;
    b.rot+=(Math.max(-0.3,Math.min(0.3,b.vx/1400))-b.rot)*(b.touch?0.35:0.12);
    b.el.style.setProperty('transform','translate('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px) rotate('+b.rot.toFixed(3)+'rad)','important');
  }
  function remeasure(){
    W=window.innerWidth; H=window.innerHeight;
    bodies.forEach(function(b){
      var keep={x:b.x,y:b.y};
      b.el.style.setProperty('transform','none','important');
      var r=b.el.getBoundingClientRect(); b.ox=r.left; b.oy=r.top; b.w=r.width; b.h=r.height;
      b.x=Math.min(Math.max(0,keep.x),Math.max(0,W-b.w)); b.y=Math.min(Math.max(0,keep.y),Math.max(0,H-b.h));
    });
  }
  var chk=0;
  function loop(t){
    if(!running) return;
    if(++chk>=60){ chk=0; try{ if(typeof easterEggs!=='undefined'&&easterEggs===false){ stop(); return; } }catch(e){} }   /* Easter eggs switched off in Settings */
    var dt=Math.min(0.033,(t-last)/1000||0.016); last=t;
    var h=Math.hypot(gx,gy)||1, ux=gx/h, uy=gy/h;
    var half=dt/2; step(bodies,ux,uy,half,W,H); step(bodies,ux,uy,half,W,H);
    for(var i=0;i<bodies.length;i++) apply(bodies[i]);
    raf=requestAnimationFrame(loop);
  }

  /* ── tilt ── */
  function onMotion(e){
    var a=e.accelerationIncludingGravity; if(!a||a.x==null||a.y==null) return;
    var ax=a.x, ay=a.y; if(iosFlip){ ax=-ax; ay=-ay; }
    var ang=0; try{ ang=((screen.orientation?screen.orientation.angle:(window.orientation||0))%360+360)%360; }catch(x){}
    var sx,sy;
    if(ang===90){ sx=ay; sy=ax; } else if(ang===270){ sx=-ay; sy=-ax; } else if(ang===180){ sx=ax; sy=-ay; } else { sx=-ax; sy=ay; }
    var mag=Math.hypot(sx,sy);
    if(mag<1.2) return;                       /* phone lying flat: keep the last direction */
    sensor=true;
    gx+= (sx/9.8-gx)*0.2; gy+= (sy/9.8-gy)*0.2;
  }
  function attachMotion(){
    window.addEventListener('devicemotion',onMotion);
  }
  function askMotion(){
    var P=window.__ksMotionPerm;
    if(P&&P.then){ P.then(function(s){ if(s==='granted') attachMotion(); else needTiltButton(); }).catch(needTiltButton); }
    else if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function') needTiltButton();
    else attachMotion();
  }
  function needTiltButton(){
    if(!pill||pill.querySelector('.tilt')) return;
    var b=document.createElement('button'); b.type='button'; b.className='tilt'; b.textContent='Enable tilt';
    b.onclick=function(){ try{ DeviceMotionEvent.requestPermission().then(function(s){ if(s==='granted'){ attachMotion(); b.remove(); } }); }catch(e){} };
    pill.insertBefore(b,pill.firstChild);
  }

  /* ── start / stop ── */
  function injectStyle(){
    if(styleEl) return;
    styleEl=document.createElement('style');
    styleEl.textContent='html.ks-grav,html.ks-grav body{overflow:hidden!important}'
      +'html.ks-grav :where(div,section,nav,header,ul,li,main,aside,p){overflow:visible!important}'
      +'.ks-grav-pill{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);right:10px;z-index:2147483600;display:flex;gap:6px}'
      +'.ks-grav-pill button{font:600 13px/1 system-ui,sans-serif;padding:9px 14px;border:0;border-radius:999px;background:#fff;color:#111;box-shadow:0 4px 16px rgba(0,0,0,.45);cursor:pointer}';
    document.head.appendChild(styleEl);
  }
  function start(){
    if(running) return;
    running=true; injectStyle();
    document.documentElement.classList.add('ks-grav');
    W=window.innerWidth; H=window.innerHeight;
    pill=document.createElement('div'); pill.className='ks-grav-pill';
    var rb=document.createElement('button'); rb.type='button'; rb.textContent='Reset gravity'; rb.onclick=stop; pill.appendChild(rb);
    document.body.appendChild(pill);
    collect(); askMotion();
    var app=document.getElementById('app');
    if(app&&window.MutationObserver){
      obs=new MutationObserver(function(){ clearTimeout(rescanT); rescanT=setTimeout(function(){ if(running){ remeasureNew(); } },350); });
      obs.observe(document.body,{childList:true,subtree:true});
    }
    window.addEventListener('resize',remeasure); window.addEventListener('orientationchange',remeasure);
    document.addEventListener('keydown',onKey,true);
    last=performance.now(); raf=requestAnimationFrame(loop);
  }
  function remeasureNew(){ var before=bodies.length; collect(); if(bodies.length!==before){ /* new page: its buttons start falling from where they sit */ } }
  function onKey(e){ if(e.key==='Escape') stop(); }
  function stop(){
    if(!running) return;
    running=false; cancelAnimationFrame(raf); clearTimeout(rescanT);
    if(obs){ obs.disconnect(); obs=null; }
    window.removeEventListener('devicemotion',onMotion);
    window.removeEventListener('resize',remeasure); window.removeEventListener('orientationchange',remeasure);
    document.removeEventListener('keydown',onKey,true);
    bodies.forEach(function(b){ if(b.saved==null) b.el.removeAttribute('style'); else b.el.setAttribute('style',b.saved); seen.delete(b.el); });
    bodies=[]; gx=0; gy=1; sensor=false;
    document.documentElement.classList.remove('ks-grav');
    if(pill&&pill.parentNode) pill.parentNode.removeChild(pill); pill=null;
  }

  window.AlioGravity={start:start,stop:stop,_step:step,_collide:collide};
})();
