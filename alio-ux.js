/* alio-ux.js — frontend-only polish: loading placeholders, offline bar, remembered scroll position.
   Plain classic script, no libraries. If anything here fails, the app keeps working as before. */
(function(){
  'use strict';

  /* ───────── 1. Loading placeholders ─────────
     Whenever any page puts a plain "Loading…" line on screen, it is swapped for grey placeholder blocks with a moving shine.
     The page's own code then replaces them with real content exactly as before. */
  var LOAD_RE=/^loading(?:\s+(?:posts|replies|more|chats|messages))?\s*(?:…|\.{3})?$/i;
  function skel(kind){
    var h='',i;
    if(kind==='rows'){ for(i=0;i<5;i++) h+='<div class="ksk-row"><i class="ksk ksk-av"></i><div class="ksk-col"><i class="ksk ksk-l1"></i><i class="ksk ksk-l2"></i></div></div>'; }
    else if(kind==='cards'){ for(i=0;i<2;i++) h+='<div class="ksk-card"><div class="ksk-head"><i class="ksk ksk-av sm"></i><i class="ksk ksk-l1" style="width:35%"></i></div><i class="ksk ksk-l3"></i><i class="ksk ksk-l2"></i><i class="ksk ksk-bl"></i></div>'; }
    else { h='<div class="ksk-lines"><i class="ksk ksk-l3"></i><i class="ksk ksk-l2"></i><i class="ksk ksk-l1" style="width:60%"></i></div>'; }
    return h;
  }
  function swap(el){
    if(!el||el.dataset.sk) return;
    if(el.children.length) return;
    var t=(el.textContent||'').trim(); if(!t||!LOAD_RE.test(t)) return;
    var low=t.toLowerCase(), kind='lines';
    if(low.indexOf('post')>-1) kind='cards';
    else if(low.indexOf('repl')>-1) kind='lines';
    else if(el.closest&&el.closest('#dmList,.dm-hub')) kind='rows';
    el.dataset.sk='1'; el.classList.add('ksk-host'); el.setAttribute('role','status'); el.setAttribute('aria-busy','true'); el.setAttribute('aria-label','Loading');
    el.innerHTML=skel(kind);
  }
  function img(im){
    if(!im||im.dataset.kf) return; im.dataset.kf='1';
    try{ if(!im.hasAttribute('loading')) im.loading='lazy'; if(!im.hasAttribute('decoding')) im.decoding='async'; }catch(e){}
    if(im.complete) return;
    im.classList.add('ks-fade');
    var off=function(){ im.classList.remove('ks-fade'); };
    im.addEventListener('load',off,{once:true}); im.addEventListener('error',off,{once:true}); setTimeout(off,6000);
  }
  function scan(n){
    if(!n||n.nodeType!==1) return;
    if(n.tagName==='IMG') img(n);
    else if(n.querySelectorAll){ var im=n.querySelectorAll('img'); for(var k=0;k<im.length;k++) img(im[k]); }
    if(n.matches&&n.matches('p.admin-empty,p.community-empty,div.community-empty')) swap(n);
    if(n.querySelectorAll){ var l=n.querySelectorAll('p.admin-empty,p.community-empty,div.community-empty'); for(var i=0;i<l.length;i++) swap(l[i]); }
  }
  try{
    new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var a=ms[i].addedNodes; for(var j=0;j<a.length;j++) scan(a[j]); } })
      .observe(document.documentElement,{childList:true,subtree:true});
    scan(document.body);
  }catch(e){}

  /* ───────── 2. Offline bar ───────── */
  var bar=document.createElement('div'); bar.className='ks-netbar'; bar.setAttribute('role','status'); bar.setAttribute('aria-live','polite');
  var hideT=0, isOff=false;
  function place(){
    var nb=document.querySelector('.navbar'), r=nb&&nb.getBoundingClientRect(), top=(r&&r.height>0)?Math.max(r.bottom,0)+8:68;
    bar.style.top=top+'px';
  }
  function mount(){ if(!bar.parentNode&&document.body) document.body.appendChild(bar); }
  function showOffline(){
    mount(); clearTimeout(hideT); isOff=true;
    bar.textContent='You’re offline — some features need internet';
    bar.className='ks-netbar off'; place(); void bar.offsetWidth; bar.className='ks-netbar off show';
  }
  function showOnline(){
    if(!isOff) return; isOff=false; mount(); clearTimeout(hideT);
    bar.textContent='Back online'; bar.className='ks-netbar on show'; place();
    hideT=setTimeout(function(){ bar.className='ks-netbar on'; },2400);
  }
  function check(){ if(navigator.onLine===false) showOffline(); else showOnline(); }
  window.addEventListener('offline',showOffline);
  window.addEventListener('online',showOnline);
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) check(); });
  var pt=0; window.addEventListener('scroll',function(){ if(!isOff||pt) return; pt=requestAnimationFrame(function(){ pt=0; place(); }); },{passive:true});
  window.addEventListener('resize',function(){ if(isOff) place(); });
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',check); else check();

  /* ───────── 3. Remember scroll position (kept on this device, survives closing the app) ─────────
     Only list-style pages are remembered. Tapping the tab you are already on still goes to the top. Entries expire after 6 hours. */
  var KEY='ksScrollMem', TTL=6*3600*1000, MIN_Y=60;
  var PAGES={home:1,apps:1,games:1,community:1,notifications:1,fun:1,health:1,devtools:1,science:1,services:1,pdftools:1,about:1,privacy:1,terms:1,guidelines:1};
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ return {}; } }
  function store(m){ try{ localStorage.setItem(KEY,JSON.stringify(m)); }catch(e){} }
  function save(page,y){ if(!page||!PAGES[page]) return; var m=load(); if(y<MIN_Y) delete m[page]; else m[page]={y:Math.round(y),t:Date.now()}; store(m); }
  function forget(page){ var m=load(); if(m[page]){ delete m[page]; store(m); } }
  function nowPage(){ try{ return typeof curPage==='string'?curPage:null; }catch(e){ return null; } }

  var frozen=false, prev, depth=0, cancelRestore=null;
  var st=0; window.addEventListener('scroll',function(){
    if(frozen||st) return;
    st=setTimeout(function(){ st=0; if(!frozen) save(nowPage(),window.pageYOffset||0); },250);
  },{passive:true});
  window.addEventListener('pagehide',function(){ if(!frozen) save(nowPage(),window.pageYOffset||0); });

  function restore(page){
    var e=load()[page];
    if(!e||!PAGES[page]||Date.now()-e.t>TTL||e.y<MIN_Y){ frozen=false; return; }
    var y=e.y, tries=0, done=false;
    function finish(){ if(done) return; done=true; frozen=false; cancelRestore=null; ['touchstart','wheel','keydown','mousedown'].forEach(function(k){ window.removeEventListener(k,finish,true); }); }
    cancelRestore=finish;
    ['touchstart','wheel','keydown','mousedown'].forEach(function(k){ window.addEventListener(k,finish,{capture:true,passive:true,once:true}); });
    (function step(){
      if(done) return;
      if(nowPage()!==page){ finish(); return; }
      var max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
      if(max>=y-2||tries>=16){ window.scrollTo({top:Math.min(y,max),behavior:'instant'}); setTimeout(finish,150); return; }
      tries++; setTimeout(step,120);
    })();
  }

  function wrap(){
    var orig=window.go;
    if(typeof orig!=='function'||orig.__ksUx) return;
    var w=function(){
      if(depth>0) return orig.apply(this,arguments);
      depth++;
      var before=nowPage();
      try{
        if(cancelRestore) cancelRestore();
        if(!frozen) save(before,window.pageYOffset||0);   /* remember where the page we are leaving was */
        frozen=true;
        var r=orig.apply(this,arguments);
        var after=nowPage();
        if(after&&after===prev){ forget(after); frozen=false; }   /* tapping the current tab: go to top as before */
        else if(after&&PAGES[after]) restore(after);
        else frozen=false;
        prev=after;
        try{ var ap=document.getElementById('app'); if(ap){ ap.classList.remove('ks-pg-in'); void ap.offsetWidth; ap.classList.add('ks-pg-in'); setTimeout(function(){ ap.classList.remove('ks-pg-in'); },260); } }catch(e){}
        return r;
      }finally{ depth--; if(!cancelRestore) frozen=false; }
    };
    w.__ksUx=true; window.go=w;
  }
  wrap();

  /* ───────── 4. Easter egg: gravity ─────────
     The word is recognised by the Easter-egg system in index.html (so it is listed in the Easter egg guide and obeys the Settings switch).
     That code calls window.ksStartGravity(); the physics file is downloaded only at that moment. */
  window.ksStartGravity=function(){
    try{ if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function') window.__ksMotionPerm=DeviceMotionEvent.requestPermission(); }catch(x){}
    if(window.AlioGravity){ window.AlioGravity.start(); return; }
    if(window.ksStartGravity.busy) return; window.ksStartGravity.busy=true;
    var sc=document.createElement('script'); sc.src='alio-gravity.js?v=1';
    sc.onload=function(){ window.ksStartGravity.busy=false; if(window.AlioGravity) window.AlioGravity.start(); };
    sc.onerror=function(){ window.ksStartGravity.busy=false; };
    document.head.appendChild(sc);
  };
})();
