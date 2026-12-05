/* alio-devicecheck.js — Device Check. Loaded by index.html the first time it is opened. Classic script: shares globals with index.html. */
/* ═══════════════════════ DEVICE CHECK (added) ═══════════════════════
   Hardware self-tests that run 100% in the browser. Nothing is uploaded:
   camera and microphone streams stay on the device and are stopped as soon
   as you leave a test. Registered at the TOP of the APPS list. */
(function(){
'use strict';
var STORE='alio_devicecheck_v1', res={}, cleanups=[], overlay=null, obs=null, curTest=null;
try{ res=JSON.parse(localStorage.getItem(STORE)||'{}')||{}; }catch(e){ res={}; }
function save(){ try{ localStorage.setItem(STORE,JSON.stringify(res)); }catch(e){} }
function $(id){ return document.getElementById(id); }
function appEl2(){ return document.getElementById('app'); }
function h(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function on(t,ev,fn,o){ t.addEventListener(ev,fn,o); cleanups.push(function(){ t.removeEventListener(ev,fn,o); }); }
function later(fn,ms){ var id=setTimeout(fn,ms); cleanups.push(function(){ clearTimeout(id); }); return id; }
function every(fn,ms){ var id=setInterval(fn,ms); cleanups.push(function(){ clearInterval(id); }); return id; }
function runCleanups(){ while(cleanups.length){ try{ cleanups.pop()(); }catch(e){} } }
function stopStream(s){ try{ s.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} }
function setMsg(el,text,cls){ if(!el) return; el.textContent=text; el.className='dc-msg'+(cls?' '+cls:''); }
function media(){ return navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices : null; }
function micErr(e){
  var n=e&&e.name;
  if(n==='NotAllowedError'||n==='SecurityError') return 'Permission was blocked. Allow access in your browser settings, then try again.';
  if(n==='NotFoundError'||n==='OverconstrainedError') return 'No matching device was found on this phone or computer.';
  if(n==='NotReadableError') return 'Another app is using the device. Close it and try again.';
  return 'Could not start the device.';
}

/* ───────────── full-screen colour overlay (dead pixel / backlight) ───────────── */
function closeOverlay(){ if(overlay){ overlay.close(); } }
function openOverlay(colors,startIdx){
  closeOverlay();
  var i=startIdx||0, idle=0, fsFailed=false, el=document.createElement('div');
  el.id='dcOverlay';
  el.innerHTML="<button class='dc-ov-x' type='button' aria-label='Exit test'>✕</button><div class='dc-ov-hint'></div>";
  document.body.appendChild(el);
  var hint=el.querySelector('.dc-ov-hint');
  function paint(){ el.style.background=colors[i][1]; hint.textContent=colors[i][0]+' ('+(i+1)+'/'+colors.length+') · Tap or press Space for next · Esc to exit'; }
  function wake(){ el.classList.add('awake'); clearTimeout(idle); idle=setTimeout(function(){ el.classList.remove('awake'); },2500); }
  function next(d){ i=(i+d+colors.length)%colors.length; paint(); wake(); }
  function onKey(e){
    var k=e.key;
    if(k==='Escape'){ close(); }
    else if(k==='ArrowRight'||k===' '||k==='Enter'||k==='PageDown'){ next(1); }
    else if(k==='ArrowLeft'||k==='Backspace'||k==='PageUp'){ next(-1); }
    else return;
    e.preventDefault(); e.stopPropagation();
  }
  function onFs(){ if(!document.fullscreenElement && !fsFailed) close(); }
  function close(){
    clearTimeout(idle);
    document.removeEventListener('keydown',onKey,true);
    document.removeEventListener('fullscreenchange',onFs);
    try{ if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); }catch(e){}
    if(el.parentNode) el.parentNode.removeChild(el);
    overlay=null;
  }
  el.addEventListener('click',function(e){ if(e.target.closest('.dc-ov-x')){ close(); return; } next(1); });
  el.addEventListener('pointermove',wake);
  document.addEventListener('keydown',onKey,true);
  document.addEventListener('fullscreenchange',onFs);
  try{ var p=el.requestFullscreen && el.requestFullscreen(); if(p && p.catch) p.catch(function(){ fsFailed=true; }); else if(!p) fsFailed=true; }catch(e){ fsFailed=true; }
  overlay={close:close};
  paint(); wake();
}

/* ───────────── 1. KEYBOARD ───────────── */
function K(c,l,w,o){ return {c:c,l:l||c,w:w||1,o:!!o}; }
function letters(s){ return s.split('').map(function(ch){ return K('Key'+ch,ch); }); }
var KB=[];
KB.push([K('Escape','Esc')].concat([1,2,3,4,5,6,7,8,9,10,11,12].map(function(n){ return K('F'+n,'F'+n); }),[K('PrintScreen','PrtSc'),K('Delete','Del')]));
KB.push([K('Backquote','`')].concat('1234567890'.split('').map(function(d){ return K('Digit'+d,d); }),[K('Minus','-'),K('Equal','='),K('Backspace','⌫',2)]));
KB.push([K('Tab','Tab',1.5)].concat(letters('QWERTYUIOP'),[K('BracketLeft','['),K('BracketRight',']'),K('Backslash','\\',1.5)]));
KB.push([K('CapsLock','Caps',1.75)].concat(letters('ASDFGHJKL'),[K('Semicolon',';'),K('Quote',"'"),K('Enter','Enter',2.25)]));
KB.push([K('ShiftLeft','Shift',2.25)].concat(letters('ZXCVBNM'),[K('Comma',','),K('Period','.'),K('Slash','/'),K('ShiftRight','Shift',2.75)]));
KB.push([K('ControlLeft','Ctrl',1.25),K('MetaLeft','Win',1.25),K('AltLeft','Alt',1.25),K('Space','Space',6.25),K('AltRight','Alt',1.25),K('MetaRight','Win',1.25,1),K('ContextMenu','Menu',1.25,1),K('ControlRight','Ctrl',1.25)]);
KB.push([{gap:11},K('ArrowLeft','←'),K('ArrowUp','↑'),K('ArrowDown','↓'),K('ArrowRight','→')]);
var NP=[['NumLock','Num'],['NumpadDivide','/'],['NumpadMultiply','*'],['NumpadSubtract','-'],['Numpad7','7'],['Numpad8','8'],['Numpad9','9'],['NumpadAdd','+','r2'],['Numpad4','4'],['Numpad5','5'],['Numpad6','6'],['Numpad1','1'],['Numpad2','2'],['Numpad3','3'],['NumpadEnter','⏎','r2'],['Numpad0','0','c2'],['NumpadDecimal','.']];

function tKeyboard(st){
  var hit={}, extras={}, numOn=false;
  function kHTML(k){
    if(k.gap) return "<span class='dc-gap' style='flex:"+k.gap+" 1 0'></span>";
    return "<button type='button' tabindex='-1' class='dc-key"+(k.o?' opt':'')+"' data-c='"+k.c+"' style='flex:"+k.w+" 1 0'>"+h(k.l)+"</button>";
  }
  st.innerHTML="<div class='dc-stats'><span><b id='kbCount'>0 / 0</b> keys detected</span><span id='kbLast'>Press any key…</span></div>"
    +"<div class='dc-bar'><i id='kbBar'></i></div>"
    +"<div class='dc-kb'>"+KB.map(function(r){ return "<div class='dc-row'>"+r.map(kHTML).join('')+"</div>"; }).join('')+"</div>"
    +"<div class='dc-np' id='kbNp'>"+NP.map(function(n){ return "<button type='button' tabindex='-1' class='dc-key "+(n[2]||'')+"' data-c='"+n[0]+"'>"+h(n[1])+"</button>"; }).join('')+"</div>"
    +"<div class='dc-extra' id='kbExtra'></div>"
    +"<div class='dc-actions'><button class='btn btn-secondary' id='kbReset' type='button'>↺ Reset</button><button class='btn btn-ghost' id='kbNum' type='button'>🔢 Include numpad</button></div>"
    +"<div class='dc-msg' id='kbDone'></div>"
    +"<p class='dc-note'>Keys turn green when your browser receives them. Dashed keys are missing on many laptops, so they are not counted. The Fn key and some media keys never reach a web page. Browser shortcuts such as Ctrl+W can't be blocked, so use the buttons on screen to finish.</p>";
  function required(){
    var list=[]; KB.forEach(function(r){ r.forEach(function(k){ if(k.c && !k.o) list.push(k.c); }); });
    if(numOn) NP.forEach(function(n){ list.push(n[0]); });
    return list;
  }
  function refresh(){
    var req=required(), n=0; req.forEach(function(c){ if(hit[c]) n++; });
    $('kbCount').textContent=n+' / '+req.length;
    $('kbBar').style.width=(req.length?n/req.length*100:0)+'%';
    setMsg($('kbDone'), n===req.length ? '✅ Every key responded. Your keyboard looks healthy.' : '', n===req.length?'ok':'');
  }
  function renderExtras(){
    var ks=Object.keys(extras);
    $('kbExtra').innerHTML=ks.length?("Also detected: "+ks.map(function(c){ return "<span>"+h(extras[c]===' '?c:extras[c]+' ('+c+')')+"</span>"; }).join('')):'';
  }
  function keyEl(c){ return st.querySelector("[data-c='"+c.replace(/[^A-Za-z0-9]/g,'')+"']"); }
  function down(e){
    var c=e.code; if(!c || c==='Unidentified') return;
    e.preventDefault(); e.stopPropagation();
    hit[c]=1;
    var el=keyEl(c);
    if(el){ el.classList.add('hit','down'); } else { extras[c]=e.key; renderExtras(); }
    $('kbLast').textContent='Last key: '+(e.key===' '?'Space':e.key)+' ('+c+')';
    refresh();
  }
  function up(e){
    if(!e.code) return;
    var el=keyEl(e.code); if(el) el.classList.remove('down');
    e.preventDefault(); e.stopPropagation();
  }
  function clearDown(){ var d=st.querySelectorAll('.dc-key.down'); for(var i=0;i<d.length;i++) d[i].classList.remove('down'); }
  on(window,'keydown',down,true); on(window,'keyup',up,true); on(window,'blur',clearDown);
  $('kbReset').addEventListener('click',function(){
    hit={}; extras={}; var all=st.querySelectorAll('.dc-key'); for(var i=0;i<all.length;i++) all[i].classList.remove('hit','down');
    $('kbLast').textContent='Press any key…'; renderExtras(); refresh(); this.blur();
  });
  $('kbNum').addEventListener('click',function(){
    numOn=!numOn; $('kbNp').classList.toggle('show',numOn);
    this.textContent=numOn?'🔢 Hide numpad':'🔢 Include numpad'; refresh(); this.blur();
  });
  refresh();
}

/* ───────────── 2. DEAD PIXEL / SCREEN COLOURS ───────────── */
var COLORS=[['Black','#000000'],['White','#ffffff'],['Red','#ff0000'],['Green','#00ff00'],['Blue','#0000ff'],['Cyan','#00ffff'],['Magenta','#ff00ff'],['Yellow','#ffff00'],['Gray','#808080']];
function tDead(st){
  st.innerHTML="<div class='dc-actions'><button class='btn btn-primary' id='dpGo' type='button'>▶ Start full-screen test</button></div>"
    +"<p class='dc-note' style='margin:0 0 10px'>Or jump straight to one colour:</p>"
    +"<div class='dc-actions' style='margin-top:0'>"+COLORS.map(function(c,i){ return "<button class='dc-chip' type='button' data-i='"+i+"'><i style='background:"+c[1]+"'></i>"+c[0]+"</button>"; }).join('')+"</div>"
    +"<p class='dc-note'><b>How to read it:</b> tap or press Space to change colour. On white, a dot that stays black is a dead pixel. On black, a bright dot is a stuck pixel. On red, green and blue, any dot with the wrong colour is faulty. Clean the screen first so dust isn't mistaken for a pixel.</p>";
  $('dpGo').addEventListener('click',function(){ openOverlay(COLORS,0); });
  var chips=st.querySelectorAll('.dc-chip');
  for(var i=0;i<chips.length;i++) chips[i].addEventListener('click',function(){ openOverlay(COLORS,+this.getAttribute('data-i')); });
}

/* ───────────── 3. TOUCH SCREEN ───────────── */
function tTouch(st){
  var COLS=6, ROWS=8, cells=COLS*ROWS, cnt=0, maxT=0, active={};
  var g=''; for(var i=0;i<cells;i++) g+="<div class='dc-cell'></div>";
  st.innerHTML="<div class='dc-stats'><span><b id='tcCells'>0 / "+cells+"</b> squares touched</span><span>Fingers now: <b id='tcNow'>0</b> · most at once: <b id='tcMax'>0</b></span></div>"
    +"<div class='dc-bar'><i id='tcBar'></i></div><div class='dc-grid' id='tcGrid'>"+g+"</div>"
    +"<div class='dc-actions'><button class='btn btn-secondary' id='tcReset' type='button'>↺ Reset</button></div><div class='dc-msg' id='tcMsg'></div>"
    +"<p class='dc-note'>Drag a finger across every square, including the corners and edges. Then put several fingers down at once to test multi-touch. A square that stays grey means that spot isn't responding.</p>";
  var grid=$('tcGrid');
  function upd(){
    $('tcCells').textContent=cnt+' / '+cells; $('tcBar').style.width=(cnt/cells*100)+'%';
    setMsg($('tcMsg'), cnt===cells?'✅ Every square responded.':'', cnt===cells?'ok':'');
  }
  function count(){ var n=0; for(var k in active) n++; $('tcNow').textContent=n; if(n>maxT){ maxT=n; $('tcMax').textContent=n; } }
  function touchAt(x,y){
    var el=document.elementFromPoint(x,y);
    if(el && el.classList.contains('dc-cell') && !el.classList.contains('hit')){ el.classList.add('hit'); cnt++; upd(); }
  }
  grid.addEventListener('pointerdown',function(e){ active[e.pointerId]=1; count(); touchAt(e.clientX,e.clientY); try{ grid.setPointerCapture(e.pointerId); }catch(x){} e.preventDefault(); });
  grid.addEventListener('pointermove',function(e){ if(active[e.pointerId]) touchAt(e.clientX,e.clientY); });
  function end(e){ delete active[e.pointerId]; count(); }
  grid.addEventListener('pointerup',end); grid.addEventListener('pointercancel',end);
  $('tcReset').addEventListener('click',function(){
    cnt=0; maxT=0; active={}; var c=grid.querySelectorAll('.dc-cell'); for(var i=0;i<c.length;i++) c[i].classList.remove('hit');
    $('tcMax').textContent='0'; count(); upd();
  });
}

/* ───────────── 4. MOUSE & TOUCHPAD ───────────── */
function tMouse(st){
  var items=[['left','Left click'],['right','Right click'],['middle','Middle click'],['dbl','Double click'],['up','Scroll up'],['down','Scroll down'],['back','Back button'],['fwd','Forward button']];
  st.innerHTML="<div class='dc-pad' id='msPad'>Move, click, double-click and scroll inside this box</div>"
    +"<div class='dc-inds'>"+items.map(function(i){ return "<span class='dc-ind' data-k='"+i[0]+"'>"+i[1]+"</span>"; }).join('')+"</div>"
    +"<div class='dc-msg' id='msPos'>Pointer: –</div>"
    +"<div class='dc-actions'><button class='btn btn-secondary' id='msReset' type='button'>↺ Reset</button></div>"
    +"<p class='dc-note'>Touchpad: a tap counts as left click, a two-finger tap as right click, and a two-finger swipe as scrolling. Side buttons only exist on some mice, so skip them if yours has none.</p>";
  var pad=$('msPad');
  function lit(k){ var el=st.querySelector("[data-k='"+k+"']"); if(el) el.classList.add('on'); }
  pad.addEventListener('mousedown',function(e){ e.preventDefault(); lit(['left','middle','right','back','fwd'][e.button]||'left'); });
  pad.addEventListener('mouseup',function(e){ e.preventDefault(); });
  pad.addEventListener('auxclick',function(e){ e.preventDefault(); });
  pad.addEventListener('contextmenu',function(e){ e.preventDefault(); lit('right'); });
  pad.addEventListener('dblclick',function(e){ e.preventDefault(); lit('dbl'); });
  pad.addEventListener('wheel',function(e){ e.preventDefault(); lit(e.deltaY<0?'up':'down'); },{passive:false});
  pad.addEventListener('pointermove',function(e){ $('msPos').textContent='Pointer: '+Math.round(e.offsetX)+', '+Math.round(e.offsetY)+' ('+e.pointerType+')'; });
  $('msReset').addEventListener('click',function(){ var n=st.querySelectorAll('.dc-ind'); for(var i=0;i<n.length;i++) n[i].classList.remove('on'); });
}

/* ───────────── 5. SCREEN QUALITY ───────────── */
function drawQ(cv,mode){
  var d=window.devicePixelRatio||1, W=Math.max(2,Math.round(cv.clientWidth*d)), H=Math.max(2,Math.round(cv.clientHeight*d)), g, i, x, y;
  cv.width=W; cv.height=H; g=cv.getContext('2d'); g.fillStyle='#000'; g.fillRect(0,0,W,H);
  if(mode==='grad'){
    var cols=['#ffffff','#ff0000','#00ff00','#0000ff'], bh=H/4;
    cols.forEach(function(c,n){ var gr=g.createLinearGradient(0,0,W,0); gr.addColorStop(0,'#000'); gr.addColorStop(1,c); g.fillStyle=gr; g.fillRect(0,n*bh,W,bh-2*d); });
  }else if(mode==='shade'){
    var rows=[[0,255,32],[0,15,16],[240,255,16]], rh=H/3;
    rows.forEach(function(r,n){ var w=W/r[2]; for(i=0;i<r[2];i++){ var v=Math.round(r[0]+(r[1]-r[0])*i/(r[2]-1)); g.fillStyle='rgb('+v+','+v+','+v+')'; g.fillRect(Math.floor(i*w),n*rh,Math.ceil(w),rh-2*d); } });
  }else if(mode==='sharp'){
    var im=g.createImageData(W,H), px=im.data, t=Math.floor(W/3), v, p;
    for(y=0;y<H;y++) for(x=0;x<W;x++){
      v = x<t ? ((y&1)?255:0) : x<2*t ? ((x&1)?255:0) : (((x+y)&1)?255:0);
      p=(y*W+x)*4; px[p]=px[p+1]=px[p+2]=v; px[p+3]=255;
    }
    g.putImageData(im,0,0);
  }else{
    g.strokeStyle='#666'; g.lineWidth=1; g.beginPath();
    for(x=0;x<=W;x+=50*d){ g.moveTo(Math.round(x)+.5,0); g.lineTo(Math.round(x)+.5,H); }
    for(y=0;y<=H;y+=50*d){ g.moveTo(0,Math.round(y)+.5); g.lineTo(W,Math.round(y)+.5); }
    g.stroke();
    g.strokeStyle='#fff'; g.lineWidth=2*d; g.beginPath(); g.arc(W/2,H/2,Math.min(W,H)*.4,0,Math.PI*2); g.stroke();
    g.beginPath(); g.moveTo(0,0); g.lineTo(W,H); g.moveTo(W,0); g.lineTo(0,H); g.stroke();
  }
}
function tQuality(st){
  var modes=[['grad','Gradients','Each bar should fade smoothly from black. Visible stripes or steps ("banding") mean limited colour depth.'],['shade','Shades','In the lower two rows you should be able to tell neighbouring squares apart. If the darkest or lightest squares merge, shadow or highlight detail is being crushed.'],['sharp','Sharpness','Left: horizontal lines. Middle: vertical lines. Right: checkerboard. Each should look like an even grey. Moving patterns, flicker or colour fringes point to scaling or panel problems.'],['grid','Geometry','Lines should be straight and evenly spaced, and the circle should be round, not oval.']], cur='grad';
  st.innerHTML="<div class='dc-tabs' role='tablist'>"+modes.map(function(m){ return "<button class='dc-tab' type='button' role='tab' data-m='"+m[0]+"' aria-selected='"+(m[0]===cur)+"'>"+m[1]+"</button>"; }).join('')+"</div>"
    +"<canvas class='dc-canvas' id='sqCv'></canvas><p class='dc-note' id='sqNote'></p>"
    +"<div class='dc-actions'><button class='btn btn-secondary' id='sqBleed' type='button'>🌑 Backlight bleed test (full screen)</button></div>"
    +"<p class='dc-note'>The bleed test shows black, then dark grey, then white. Use it in a dim room and look for bright patches at the edges and corners or uneven brightness.</p>";
  var cv=$('sqCv');
  function show(){
    drawQ(cv,cur);
    var tabs=st.querySelectorAll('.dc-tab'); for(var i=0;i<tabs.length;i++) tabs[i].setAttribute('aria-selected',tabs[i].getAttribute('data-m')===cur);
    modes.forEach(function(m){ if(m[0]===cur) $('sqNote').textContent=m[2]; });
  }
  var tabs=st.querySelectorAll('.dc-tab');
  for(var i=0;i<tabs.length;i++) tabs[i].addEventListener('click',function(){ cur=this.getAttribute('data-m'); show(); });
  $('sqBleed').addEventListener('click',function(){ openOverlay([['Black','#000000'],['Dark grey','#303030'],['White','#ffffff']],0); });
  var rz=0; on(window,'resize',function(){ clearTimeout(rz); rz=setTimeout(show,150); });
  show();
}

/* ───────────── 6. SPEAKERS ───────────── */
function tAudio(st){
  st.innerHTML="<div class='dc-lr'><div id='auL'>Left</div><div id='auR'>Right</div></div>"
    +"<div class='dc-actions'><button class='btn btn-primary' data-s='left' type='button'>🔈 Left</button><button class='btn btn-primary' data-s='right' type='button'>🔈 Right</button><button class='btn btn-secondary' data-s='both' type='button'>🔊 Both</button><button class='btn btn-secondary' data-s='sweep' type='button'>〰️ Sweep</button><button class='btn btn-ghost' data-s='stop' type='button'>■ Stop</button></div>"
    +"<div class='dc-msg' id='auMsg'></div>"
    +"<p class='dc-note'>Start with the volume low. Each side should play on its own. The sweep glides from a low rumble to a high whistle, so listen for crackling, buzzing or gaps. If nothing plays, check that the device isn't on silent and that Bluetooth isn't hijacking the sound.</p>";
  var ctx=null, osc=null, gain=null, timer=0;
  function ensure(){
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC){ setMsg($('auMsg'),'This browser has no Web Audio support.','bad'); return false; }
    if(!ctx) ctx=new AC();
    if(ctx.state==='suspended') ctx.resume();
    return true;
  }
  function lights(l,r){ $('auL').classList.toggle('on',l); $('auR').classList.toggle('on',r); }
  function stop(){
    clearTimeout(timer);
    try{ if(gain) gain.gain.setTargetAtTime(0,ctx.currentTime,.02); var o=osc; if(o) setTimeout(function(){ try{ o.stop(); o.disconnect(); }catch(e){} },120); }catch(e){}
    osc=null; lights(false,false);
  }
  function play(side){
    if(!ensure()) return;
    stop();
    var t=ctx.currentTime, out;
    osc=ctx.createOscillator(); gain=ctx.createGain(); osc.type='sine'; gain.gain.setValueAtTime(0,t); gain.gain.linearRampToValueAtTime(.18,t+.05);
    osc.connect(gain);
    if(side==='left'||side==='right'){
      if(ctx.createStereoPanner){ out=ctx.createStereoPanner(); out.pan.value=side==='left'?-1:1; gain.connect(out); out.connect(ctx.destination); }
      else{ out=ctx.createChannelMerger(2); gain.connect(out,0,side==='left'?0:1); out.connect(ctx.destination); }
    }else gain.connect(ctx.destination);
    if(side==='sweep'){ osc.frequency.setValueAtTime(100,t); osc.frequency.exponentialRampToValueAtTime(10000,t+6); timer=setTimeout(stop,6200); }
    else{ osc.frequency.value=440; timer=setTimeout(stop,1800); }
    osc.start();
    lights(side==='left'||side==='both'||side==='sweep', side==='right'||side==='both'||side==='sweep');
    setMsg($('auMsg'), side==='sweep'?'Playing a 6-second sweep…':'Playing a tone…');
  }
  var b=st.querySelectorAll('[data-s]');
  for(var i=0;i<b.length;i++) b[i].addEventListener('click',function(){ var s=this.getAttribute('data-s'); if(s==='stop'){ stop(); setMsg($('auMsg'),''); } else play(s); });
  cleanups.push(function(){ stop(); try{ ctx&&ctx.close(); }catch(e){} });
}

/* ───────────── 7. MICROPHONE ───────────── */
function tMic(st){
  st.innerHTML="<div class='dc-actions'><button class='btn btn-primary' id='mcStart' type='button'>🎙️ Start microphone</button><button class='btn btn-secondary' id='mcRec' type='button' disabled>⏺ Record 5 s and play back</button></div>"
    +"<div class='dc-meter'><i id='mcLvl'></i></div><canvas class='dc-wave' id='mcWave'></canvas><div class='dc-msg' id='mcMsg'>Tap start, then speak.</div><div id='mcOut'></div>"
    +"<p class='dc-note'>The sound is processed on this device only and is never uploaded. If the bar doesn't move when you talk, check the microphone permission and that nothing else is muting it.</p>";
  var stream=null, ctx=null, an=null, raf=0, url=null, heard=false;
  cleanups.push(function(){ cancelAnimationFrame(raf); if(stream) stopStream(stream); try{ ctx&&ctx.close(); }catch(e){} if(url) URL.revokeObjectURL(url); });
  function loop(){
    var cv=$('mcWave'); if(!cv) return;
    var d=window.devicePixelRatio||1, W=cv.width=Math.round(cv.clientWidth*d), H=cv.height=Math.round(cv.clientHeight*d), g=cv.getContext('2d'), buf=new Uint8Array(an.fftSize), acc=getComputedStyle(document.documentElement).getPropertyValue('--accent')||'#F5A623';
    (function f(){
      an.getByteTimeDomainData(buf);
      var s=0,i,v; g.clearRect(0,0,W,H); g.strokeStyle=acc.trim()||'#F5A623'; g.lineWidth=2*d; g.beginPath();
      for(i=0;i<buf.length;i++){ v=(buf[i]-128)/128; s+=v*v; var x=i/(buf.length-1)*W, y=H/2+v*H/2; if(i) g.lineTo(x,y); else g.moveTo(x,y); }
      g.stroke();
      var rms=Math.sqrt(s/buf.length), lv=$('mcLvl'); if(lv) lv.style.width=Math.min(100,rms*350)+'%';
      if(rms>.03 && !heard){ heard=true; setMsg($('mcMsg'),'✅ The microphone is picking up sound.','ok'); }
      raf=requestAnimationFrame(f);
    })();
  }
  $('mcStart').addEventListener('click',function(){
    var m=media(); if(!m){ setMsg($('mcMsg'),"This browser can't access the microphone (it needs a secure https page).",'bad'); return; }
    if(stream) return;
    m.getUserMedia({audio:true}).then(function(s){
      stream=s; var AC=window.AudioContext||window.webkitAudioContext; ctx=new AC(); if(ctx.resume) ctx.resume();
      an=ctx.createAnalyser(); an.fftSize=1024; ctx.createMediaStreamSource(s).connect(an);
      $('mcStart').disabled=true; $('mcRec').disabled=false; setMsg($('mcMsg'),'Listening… say something.'); loop();
    }).catch(function(e){ setMsg($('mcMsg'),micErr(e),'bad'); });
  });
  $('mcRec').addEventListener('click',function(){
    if(!stream) return;
    if(typeof MediaRecorder==='undefined'){ setMsg($('mcMsg'),"Recording isn't supported here, but the live meter above still works.",'bad'); return; }
    var chunks=[], rec, btn=this;
    try{ rec=new MediaRecorder(stream); }catch(e){ setMsg($('mcMsg'),"Recording isn't supported here.",'bad'); return; }
    rec.ondataavailable=function(e){ if(e.data&&e.data.size) chunks.push(e.data); };
    rec.onstop=function(){
      if(url) URL.revokeObjectURL(url);
      url=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType||'audio/webm'}));
      $('mcOut').innerHTML="<audio controls style='width:100%' src='"+url+"'></audio>";
      var a=$('mcOut').querySelector('audio'); try{ var p=a.play(); if(p&&p.catch) p.catch(function(){}); }catch(e){}
      setMsg($('mcMsg'),'Playing back your recording. If it sounds clear, the mic works.','ok'); btn.disabled=false;
    };
    btn.disabled=true; rec.start(); var left=5; setMsg($('mcMsg'),'Recording… '+left+' s');
    var iv=setInterval(function(){ left--; if(left>0) setMsg($('mcMsg'),'Recording… '+left+' s'); else clearInterval(iv); },1000);
    cleanups.push(function(){ clearInterval(iv); });
    later(function(){ try{ rec.stop(); }catch(e){} },5000);
  });
}

/* ───────────── 8. CAMERA ───────────── */
function tCamera(st){
  st.innerHTML="<div class='dc-actions'><button class='btn btn-primary' id='cmStart' type='button'>📷 Start camera</button><button class='btn btn-secondary' id='cmFlip' type='button' disabled>🔄 Switch camera</button><button class='btn btn-ghost' id='cmMirror' type='button' disabled>↔ Mirror</button></div>"
    +"<video class='dc-video' id='cmVid' playsinline muted autoplay></video><div class='dc-msg' id='cmMsg'>Tap start to see what the camera sees.</div>"
    +"<p class='dc-note'>The picture stays on this device and is never recorded or uploaded. Look for blur, dark patches, colour tints or lines across the image. Use Switch camera to test front and back lenses.</p>";
  var stream=null, facing='user', mirror=false, vid=$('cmVid');
  cleanups.push(function(){ if(stream) stopStream(stream); });
  function start(){
    var m=media(); if(!m){ setMsg($('cmMsg'),"This browser can't access the camera (it needs a secure https page).",'bad'); return; }
    if(stream){ stopStream(stream); stream=null; }
    m.getUserMedia({video:{facingMode:{ideal:facing}},audio:false}).then(function(s){
      stream=s; vid.srcObject=s; var p=vid.play(); if(p&&p.catch) p.catch(function(){});
      var set=s.getVideoTracks()[0].getSettings?s.getVideoTracks()[0].getSettings():{};
      vid.style.transform=(facing==='user'&&mirror)?'scaleX(-1)':'none';
      setMsg($('cmMsg'),'✅ Camera working'+(set.width?' · '+set.width+'×'+set.height:'')+(set.frameRate?' · '+Math.round(set.frameRate)+' fps':''),'ok');
      $('cmFlip').disabled=false; $('cmMirror').disabled=false; $('cmStart').textContent='📷 Restart camera';
    }).catch(function(e){ setMsg($('cmMsg'),micErr(e),'bad'); });
  }
  $('cmStart').addEventListener('click',start);
  $('cmFlip').addEventListener('click',function(){ facing=facing==='user'?'environment':'user'; start(); });
  $('cmMirror').addEventListener('click',function(){ mirror=!mirror; vid.style.transform=mirror?'scaleX(-1)':'none'; });
}

/* ───────────── 9. MOTION SENSORS & VIBRATION ───────────── */
function tSensors(st){
  st.innerHTML="<div class='dc-actions'><button class='btn btn-primary' id='snGo' type='button'>🧭 Start sensors</button><button class='btn btn-secondary' id='snVib' type='button'>📳 Vibrate</button></div>"
    +"<div class='dc-tilt'><b id='snBall'></b></div>"
    +"<table class='dc-table'><tbody><tr><td>Tilt (front/back)</td><td id='snB'>–</td></tr><tr><td>Tilt (left/right)</td><td id='snG'>–</td></tr><tr><td>Compass direction</td><td id='snA'>–</td></tr><tr><td>Acceleration x / y / z</td><td id='snAcc'>–</td></tr><tr><td>Rotation speed</td><td id='snRot'>–</td></tr><tr><td>Screen orientation</td><td id='snOri'>–</td></tr></tbody></table>"
    +"<div class='dc-msg' id='snMsg'></div>"
    +"<p class='dc-note'>Tilt and shake the device: the dot should roll and the numbers should change. Laptops and desktops usually have no motion sensors, and iPhone Safari doesn't support vibration, so those results are normal.</p>";
  var got=false, attached=false;
  function ori(){ var o=screen.orientation&&screen.orientation.type; $('snOri').textContent=o||(window.innerWidth>window.innerHeight?'landscape':'portrait'); }
  ori(); on(window,'resize',ori);
  function f1(v){ return v==null?'–':v.toFixed(1); }
  function attach(){
    if(attached) return; attached=true;
    on(window,'deviceorientation',function(e){
      if(e.beta==null && e.gamma==null) return; got=true;
      $('snB').textContent=f1(e.beta)+'°'; $('snG').textContent=f1(e.gamma)+'°'; $('snA').textContent=f1(e.alpha)+'°';
      var bx=Math.max(-90,Math.min(90,e.gamma||0))/90, by=Math.max(-90,Math.min(90,e.beta||0))/90, b=$('snBall');
      b.style.left=(50+bx*44)+'%'; b.style.top=(50+by*44)+'%';
    });
    on(window,'devicemotion',function(e){
      var a=e.accelerationIncludingGravity, r=e.rotationRate; if(!a && !r) return; got=true;
      if(a) $('snAcc').textContent=f1(a.x)+' / '+f1(a.y)+' / '+f1(a.z);
      if(r) $('snRot').textContent=f1(r.alpha)+' / '+f1(r.beta)+' / '+f1(r.gamma)+' °/s';
    });
    later(function(){ setMsg($('snMsg'), got?'✅ Sensors are sending data.':'No sensor data arrived. This device may not have motion sensors, or the browser blocks them.', got?'ok':'bad'); },2500);
    setMsg($('snMsg'),'Listening… move the device.');
  }
  $('snGo').addEventListener('click',function(){
    var D=window.DeviceMotionEvent;
    if(D && typeof D.requestPermission==='function'){
      D.requestPermission().then(function(r){ if(r==='granted') attach(); else setMsg($('snMsg'),'Motion access was denied.','bad'); }).catch(function(){ setMsg($('snMsg'),'Could not ask for motion access.','bad'); });
    }else attach();
  });
  $('snVib').addEventListener('click',function(){
    if(navigator.vibrate){ navigator.vibrate([200,100,200]); setMsg($('snMsg'),'Sent a vibration. Did you feel it? (Some browsers ignore it in silent mode.)'); }
    else setMsg($('snMsg'),"Vibration isn't supported in this browser or device.",'bad');
  });
}

/* ───────────── 10. DEVICE INFO, BATTERY & REFRESH RATE ───────────── */
function snapshot(){
  var nav=navigator, c=nav.connection||nav.mozConnection||nav.webkitConnection, rows=[];
  rows.push(['Screen',screen.width+' × '+screen.height+' px']);
  rows.push(['Window',window.innerWidth+' × '+window.innerHeight+' px']);
  rows.push(['Pixel density',(window.devicePixelRatio||1)+'x ('+Math.round(screen.width*(window.devicePixelRatio||1))+' × '+Math.round(screen.height*(window.devicePixelRatio||1))+' physical)']);
  rows.push(['Colour depth',screen.colorDepth+'-bit']);
  var gamut='sRGB'; try{ if(matchMedia('(color-gamut: rec2020)').matches) gamut='Rec.2020'; else if(matchMedia('(color-gamut: p3)').matches) gamut='Display P3'; }catch(e){}
  rows.push(['Colour range',gamut+(matchMedia&&matchMedia('(dynamic-range: high)').matches?' · HDR':'')]);
  rows.push(['Touch points',String(nav.maxTouchPoints||0)]);
  rows.push(['System',(nav.userAgentData&&nav.userAgentData.platform)||nav.platform||'Unknown']);
  rows.push(['CPU threads',nav.hardwareConcurrency?String(nav.hardwareConcurrency):'Not shared by browser']);
  rows.push(['Memory',nav.deviceMemory?'about '+nav.deviceMemory+' GB':'Not shared by browser']);
  rows.push(['Language',nav.language||'Unknown']);
  rows.push(['Network',(nav.onLine?'Online':'Offline')+(c&&c.effectiveType?' · '+c.effectiveType:'')+(c&&c.downlink?' · ~'+c.downlink+' Mbps':'')]);
  try{ var cv=document.createElement('canvas'), gl=cv.getContext('webgl')||cv.getContext('experimental-webgl'), ex=gl&&gl.getExtension('WEBGL_debug_renderer_info'); rows.push(['Graphics',ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):(gl?'Hidden by browser':'WebGL unavailable')]); }catch(e){}
  return rows;
}
function measureHz(cb){
  var t=[], last=0, n=0;
  (function f(ts){
    if(last) t.push(ts-last); last=ts;
    if(++n<80) requestAnimationFrame(f);
    else{
      t.sort(function(a,b){ return a-b; });
      var hz=1000/t[Math.floor(t.length/2)], std=[30,48,50,60,72,75,90,100,120,144,165,240], best=std[0];
      std.forEach(function(s){ if(Math.abs(s-hz)<Math.abs(best-hz)) best=s; });
      cb(best);
    }
  })(performance.now());
}
function tInfo(st){
  var rows=snapshot();
  function draw(){ st.innerHTML="<table class='dc-table'><tbody>"+rows.map(function(r){ return "<tr><td>"+h(r[0])+"</td><td>"+h(r[1])+"</td></tr>"; }).join('')+"</tbody></table><div class='dc-actions'><button class='btn btn-secondary' id='inCopy' type='button'>📋 Copy these details</button></div><p class='dc-note'>Some details are hidden by browsers for privacy, so a blank or approximate value is normal. Nothing here leaves your device.</p>";
    $('inCopy').addEventListener('click',function(){ var b=this; copyText(rows.map(function(r){ return r[0]+': '+r[1]; }).join('\n'),function(){ b.textContent='✓ Copied'; setTimeout(function(){ b.textContent='📋 Copy these details'; },1500); }); }); }
  rows.push(['Refresh rate','Measuring…']); rows.push(['Battery','Checking…']); draw();
  var ri=rows.length-2, bi=rows.length-1;
  measureHz(function(hz){ rows[ri][1]='about '+hz+' Hz'; if($('inCopy')) draw(); });
  if(navigator.getBattery){
    navigator.getBattery().then(function(b){ rows[bi][1]=Math.round(b.level*100)+'% · '+(b.charging?'charging':'not charging'); if($('inCopy')) draw(); }).catch(function(){ rows[bi][1]='Not available'; if($('inCopy')) draw(); });
  }else{ rows[bi][1]='Not shared by this browser (Safari and Firefox hide it)'; draw(); }
}

/* ───────────── hub + test shell ───────────── */
var TESTS=[
  {id:'keyboard',icon:'⌨️',name:'Keyboard Test',desc:'Press every key and watch it light up green',g:'Input',run:tKeyboard},
  {id:'touch',icon:'👆',name:'Touch Screen Test',desc:'Drag across a grid and test multi-touch',g:'Input',run:tTouch},
  {id:'mouse',icon:'🖱️',name:'Mouse & Touchpad Test',desc:'Clicks, double-click, scroll and side buttons',g:'Input',run:tMouse},
  {id:'deadpixel',icon:'🟥',name:'Dead Pixel Test',desc:'Full-screen solid colours to spot faulty pixels',g:'Screen',run:tDead},
  {id:'quality',icon:'🌈',name:'Screen Quality Test',desc:'Gradients, shades, sharpness and backlight bleed',g:'Screen',run:tQuality},
  {id:'audio',icon:'🔊',name:'Speaker Test',desc:'Left, right, both and a frequency sweep',g:'Sound & camera',run:tAudio},
  {id:'mic',icon:'🎙️',name:'Microphone Test',desc:'Live level meter with record and playback',g:'Sound & camera',run:tMic},
  {id:'camera',icon:'📷',name:'Camera Test',desc:'Live preview for front and back cameras',g:'Sound & camera',run:tCamera},
  {id:'sensors',icon:'🧭',name:'Motion & Vibration Test',desc:'Tilt, shake, compass and vibration motor',g:'Device',run:tSensors},
  {id:'info',icon:'📋',name:'Device Info',desc:'Screen size, refresh rate, battery and more',g:'Device',run:tInfo}
];
var GROUPS=['Input','Screen','Sound & camera','Device'];
function byId(id){ for(var i=0;i<TESTS.length;i++) if(TESTS[i].id===id) return TESTS[i]; return null; }
/* Admin switches: each test can be paused on its own (flag dctest_<id>). Admins are never affected. Fails open if the helper is missing. */
function flagOn(id){ try{ return typeof ksNewOn==='function' ? !!ksNewOn('dctest_'+id) : true; }catch(e){ return true; } }
function vis(){ return TESTS.filter(function(t){ return flagOn(t.id); }); }
function badge(id){ var r=res[id]; return r?(r.s==='pass'?"<span class='dc-badge ok'>✓ Working</span>":"<span class='dc-badge bad'>⚠ Problem</span>"):''; }
function copyText(text,done){
  function fb(){ try{ var t=document.createElement('textarea'); t.value=text; t.style.cssText='position:fixed;opacity:0'; document.body.appendChild(t); t.select(); document.execCommand('copy'); document.body.removeChild(t); done&&done(); }catch(e){} }
  try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ done&&done(); },fb); } else fb(); }catch(e){ fb(); }
}
function watch(){
  if(obs) return;
  try{ obs=new MutationObserver(function(){ if(!$('dcRoot')){ runCleanups(); closeOverlay(); curTest=null; } }); obs.observe(appEl2(),{childList:true}); }catch(e){}
}
function hub(){
  if(window.__dcOpen){ var want=window.__dcOpen; window.__dcOpen=null; if(byId(want)) return open(want); } /* opened from search */
  runCleanups(); closeOverlay(); curTest=null;
  var shown=vis(), done=0; shown.forEach(function(t){ if(res[t.id]) done++; });
  var sc=screen.width+'×'+screen.height, tp=navigator.maxTouchPoints||0;
  appEl2().innerHTML="<div class='page-wrap dc' id='dcRoot'>"
    +"<div class='back-row'><button class='back-btn' onclick=\"go('apps')\">← Apps</button></div>"
    +"<div class='page-header'><div><div class='section-label'>📱 Device Check</div><h2>Test your phone, tablet or laptop</h2></div></div>"
    +"<div class='dc-chips'><span class='dc-pill'>Screen <b>"+sc+"</b></span><span class='dc-pill'>Touch <b>"+(tp?tp+' points':'none')+"</b></span><span class='dc-pill'>Density <b>"+(window.devicePixelRatio||1)+"x</b></span></div>"
    +"<div class='dc-progress'>"+done+" of "+shown.length+" tests checked · everything runs on your device, nothing is uploaded</div>"
    +"<div class='dc-hubtop'><button class='btn btn-secondary' onclick=\"__dc.report(this)\">📋 Copy report</button><button class='btn btn-ghost' onclick=\"__dc.clear()\">↺ Clear results</button></div>"
    +(shown.length?'':"<div class='dc-msg'>The site admin has turned these tests off for now. Please check back later.</div>")
    +GROUPS.map(function(g){
      var inG=shown.filter(function(t){ return t.g===g; }); if(!inG.length) return '';
      return "<div class='dc-gh'>"+g+"</div><div class='apps-grid'>"+inG.map(function(t){
        return "<div class='app-card' onclick=\"__dc.open('"+t.id+"')\"><div class='app-card-left'><div class='app-icon'>"+t.icon+"</div><div><div class='app-name'>"+t.name+badge(t.id)+"</div><div class='app-desc'>"+t.desc+"</div></div></div><div class='app-arrow'>→</div></div>";
      }).join('')+"</div>";
    }).join('')
    +"</div>";
  watch(); window.scrollTo(0,0);
}
function open(id){
  var t=byId(id); if(!t) return hub();
  if(!flagOn(id)){ try{ if(typeof ksAlert==='function') ksAlert('The site admin has turned this off for now.'); }catch(e){} return hub(); }
  runCleanups(); closeOverlay(); curTest=id;
  appEl2().innerHTML="<div class='page-wrap dc' id='dcRoot'>"
    +"<div class='back-row'><button class='back-btn' onclick=\"__dc.home()\">← Device Check</button></div>"
    +"<div class='inner-card'><h2>"+t.icon+" "+t.name+"</h2><p class='subtitle'>"+t.desc+"</p>"
    +"<div id='dcStage'></div>"
    +"<div class='dc-verdict' id='dcVerdict'><span>Did it work as expected?</span><button class='btn btn-primary' onclick=\"__dc.mark('pass')\">✅ Works fine</button><button class='btn btn-secondary' onclick=\"__dc.mark('fail')\">⚠️ Found a problem</button></div>"
    +"</div></div>";
  watch(); window.scrollTo(0,0);
  try{ t.run($('dcStage')); }catch(e){ $('dcStage').innerHTML="<div class='dc-msg bad'>This test couldn't start on this browser.</div>"; }
}
function mark(s){
  if(!curTest) return;
  res[curTest]={s:s,t:Date.now()}; save();
  $('dcVerdict').innerHTML="<span>"+(s==='pass'?'✅ Saved as working.':'⚠️ Saved as a problem. Include it in your report if you contact a seller or repair shop.')+"</span><button class='btn btn-primary' onclick=\"__dc.home()\">← All tests</button>";
}
function report(btn){
  var L=['Alio Device Check · '+new Date().toLocaleString('en-GB'),''];
  snapshot().forEach(function(r){ L.push(r[0]+': '+r[1]); });
  L.push('');
  vis().forEach(function(t){ L.push(t.name+': '+(res[t.id]?(res[t.id].s==='pass'?'Working':'Problem'):'Not tested')); });
  copyText(L.join('\n'),function(){ if(btn){ var o=btn.textContent; btn.textContent='✓ Copied'; setTimeout(function(){ btn.textContent=o; },1500); } });
}
function clear(){ res={}; save(); hub(); }

window.__dc={open:open,home:hub,mark:mark,report:report,clear:clear};
window.renderDeviceCheck=hub;
window.addEventListener('pagehide',function(){ runCleanups(); closeOverlay(); });
})();
