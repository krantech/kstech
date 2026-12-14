/* Alio Editor — front end. Everything runs in the browser: preview on a canvas, export with MediaRecorder.
   Projects live in memory for now; AlioEditor.snapshot() returns the project data so drafts can be saved to the backend later. */
(function(){
'use strict';
if(window.AlioEditor) return;
var RATIOS={'9:16':[9,16],'16:9':[16,9],'1:1':[1,1],'4:5':[4,5],'3:4':[3,4]};
var FILTERS=[['Original',''],['Bright','brightness(1.2) contrast(1.05)'],['Story','contrast(1.15) saturate(1.3) sepia(.15)'],['Natural','saturate(1.08) contrast(1.03)'],['Warm','sepia(.25) saturate(1.3) hue-rotate(-10deg)'],['Dark','brightness(.78) contrast(1.2)'],['Cool','saturate(1.1) hue-rotate(15deg) brightness(1.03)'],['Vivid','saturate(1.7) contrast(1.1)'],['Mono','grayscale(1)'],['Noir','grayscale(1) contrast(1.4) brightness(.9)'],['Fade','contrast(.85) brightness(1.1) saturate(.8)'],['Vintage','sepia(.5) contrast(.9) brightness(1.05)'],['Dream','blur(.6px) brightness(1.1) saturate(1.2)'],['Punch','contrast(1.35) saturate(1.4)']];
var COLORS=['#000000','#ffffff','#ef4444','#f59e0b','#22c55e','#3b82f6','#8b5cf6','#ec4899','#14b8a6','#64748b'];
var STICKERS=['😀','😂','😍','🔥','✨','💯','🎉','❤️','👍','😎','🎬','⭐','👀','🙌','💥','🌈'];
var TSTYLES=['Classic','Bold','Outline','Box','Neon'];
var IC={add:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',edit:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',text:'<path d="M5 6h14M12 6v13M9 19h6"/>',sticker:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.5 2.2 2.2 3.5 2.2s2.5-.7 3.5-2.2M9 9.5h.01M15 9.5h.01"/>',filter:'<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',audio:'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',canvas:'<rect x="4" y="6" width="16" height="12" rx="2"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',undo:'<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>',redo:'<path d="M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3"/>',play:'<path d="M7 5l12 7-12 7z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',split:'<path d="M12 3v18M7 7l-3 3 3 3M17 7l3 3-3 3"/>',trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 012-2h10"/>',rot:'<path d="M20 12a8 8 0 11-3-6.2M20 4v5h-5"/>',flip:'<path d="M12 3v18M8 7L3 17h5zM16 7l5 10h-5z"/>',photo:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',color:'<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>'};
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>';}

var M={}, S, hist=[], hi=0, root, cv, cx, tl, tab='add', raf=0, last=0, uid=0, progUntil=0, EX=null, X={res:720,fps:30,q:1}, AC=null, MON=null, DEST=null, lock=null, lastLab='';
function id(){return 'i'+(++uid);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function $(s){return root.querySelector(s);}
function fmt(t){t=Math.max(0,t);var m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+(s<10?'0':'')+s+'.'+Math.floor((t*10)%10);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function len(c){return Math.max(.1,(c.out-c.in)/c.speed);}
function total(){var s=0;S.clips.forEach(function(c){s+=len(c);});return s;}
function at(t){var s=0,n=S.clips.length;for(var i=0;i<n;i++){var c=S.clips[i],l=len(c);if(t<s+l||i===n-1)return{c:c,i:i,off:clamp(t-s,0,l),s:s};s+=l;}return null;}
function dims(r,short){var q=RATIOS[r],w,h;if(q[0]<=q[1]){w=short;h=short*q[1]/q[0];}else{h=short;w=short*q[0]/q[1];}return[Math.round(w/2)*2,Math.round(h/2)*2];}
function selClip(){return S.sel&&S.sel.type==='clip'?S.clips.filter(function(c){return c.id===S.sel.id;})[0]:null;}
function selText(){return S.sel&&S.sel.type==='text'?S.texts.filter(function(t){return t.id===S.sel.id;})[0]:null;}
function toast(m){var d=document.createElement('div');d.className='aed-toast';d.textContent=m;root.appendChild(d);setTimeout(function(){d.remove();},1800);}

/* ── history ── */
function snap(){return JSON.stringify({ratio:S.ratio,clips:S.clips,texts:S.texts,music:S.music});}
function commit(){hist=hist.slice(0,hi+1);hist.push(snap());if(hist.length>80)hist.shift();hi=hist.length-1;ui();}
function restore(js){var o=JSON.parse(js);S.ratio=o.ratio;S.clips=o.clips;S.texts=o.texts;S.music=o.music;if(S.sel&&!selClip()&&!selText())S.sel=null;setRatio();ui();}
function undo(){if(hi>0){hi--;restore(hist[hi]);}}
function redo(){if(hi<hist.length-1){hi++;restore(hist[hi]);}}
function setRatio(){var d=dims(S.ratio,540);cv.width=d[0];cv.height=d[1];}

/* ── drawing ── */
function render(ctx,w,h,t){
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
  var a=at(t);
  if(a){
    var c=a.c,m=M[c.mid];ctx.save();ctx.translate(w/2,h/2);ctx.rotate(c.rot*Math.PI/180);ctx.scale(c.flip?-1:1,1);
    var f=c.filter||'none';
    if(c.kind==='color'){ctx.filter=f;ctx.fillStyle=c.color;var s=Math.max(w,h)*1.6;ctx.fillRect(-s,-s,2*s,2*s);}
    else if(m){var el=m.el,sw=el.videoWidth||el.naturalWidth,sh=el.videoHeight||el.naturalHeight;
      if(sw&&sh){var q=(c.rot%180)?h:w,r=(c.rot%180)?w:h,k=Math.min(q/sw,r/sh);ctx.filter=f;ctx.drawImage(el,-sw*k/2,-sh*k/2,sw*k,sh*k);}}
    ctx.restore();
  }
  S.texts.forEach(function(x){if(t<x.start||t>=x.start+x.dur)return;drawText(ctx,w,h,x);});
  ctx.restore();
}
function drawText(ctx,w,h,x){
  var px=x.size/100*h,lines=String(x.text).split('\n');
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.filter='none';
  ctx.font=(x.style==='Classic'?'600':'800')+' '+px+'px system-ui,-apple-system,Segoe UI,Roboto,"Apple Color Emoji","Noto Color Emoji",sans-serif';
  lines.forEach(function(l,i){
    var cxp=x.x*w,cyp=x.y*h+(i-(lines.length-1)/2)*px*1.2;
    if(x.style==='Box'){var tw=ctx.measureText(l).width;ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(cxp-tw/2-px*.3,cyp-px*.62,tw+px*.6,px*1.24);}
    if(x.style==='Outline'){ctx.lineWidth=px*.16;ctx.strokeStyle='#000';ctx.lineJoin='round';ctx.strokeText(l,cxp,cyp);}
    if(x.style==='Neon'){ctx.shadowColor=x.color;ctx.shadowBlur=px*.5;}
    else if(x.style==='Classic'||x.style==='Bold'){ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=px*.12;ctx.shadowOffsetY=px*.04;}
    ctx.fillStyle=x.color;ctx.fillText(l,cxp,cyp);
  });
  ctx.restore();
}

/* ── playback ── */
function ensureNode(m){ /* route a media element through the audio graph (needed for export) */
  if(m.kind==='image'||m.node||!AC) return;
  try{m.node=AC.createMediaElementSource(m.el);m.node.connect(MON);m.node.connect(DEST);}catch(e){}
}
function sync(t,playing){
  var a=at(t);
  S.clips.forEach(function(c){
    var m=M[c.mid];if(!m||m.kind!=='video')return;var el=m.el;
    if(!a||a.c!==c){if(!el.paused)el.pause();return;}
    var want=c.in+a.off*c.speed;
    el.playbackRate=clamp(c.speed,.0625,16);el.volume=clamp(c.vol,0,1);
    if(Math.abs(el.currentTime-want)>(playing?.35:.04)){try{el.currentTime=want;}catch(e){}}
    if(playing&&el.paused)el.play().catch(function(){});
    if(!playing&&!el.paused)el.pause();
  });
  if(S.music&&M[S.music.mid]){
    var ma=M[S.music.mid].el,w=t-S.music.start;ma.volume=clamp(S.music.vol,0,1);
    if(w>=0&&w<(ma.duration||0)){
      if(Math.abs(ma.currentTime-w)>(playing?.35:.04)){try{ma.currentTime=w;}catch(e){}}
      if(playing&&ma.paused)ma.play().catch(function(){});
      if(!playing&&!ma.paused)ma.pause();
    }else if(!ma.paused)ma.pause();
  }
}
function play(){if(!total())return toast('Add a photo, video or colour first');if(S.t>=total()-.05)S.t=0;S.playing=true;last=performance.now();ui(true);}
function pause(){S.playing=false;Object.keys(M).forEach(function(k){if(M[k].kind!=='image'&&!M[k].el.paused)M[k].el.pause();});ui(true);}
function seek(t){S.t=clamp(t,0,total());sync(S.t,false);labels();}
function tick(now){
  raf=requestAnimationFrame(tick);
  if(S.playing){
    S.t+=(now-last)/1000;var tot=total();
    if(S.t>=tot){S.t=tot;pause();if(EX)finishExport();}
    else sync(S.t,true);
    progUntil=performance.now()+80;tl.scrollLeft=S.t*pps();
    labels();
  }
  last=now;
  render(cx,cv.width,cv.height,S.t);
  if(EX){render(EX.ctx,EX.w,EX.h,S.t);var p=total()?S.t/total():0,b=$('.aed-bar i');if(b)b.style.width=Math.round(p*100)+'%';var pl=$('.aed-pl');if(pl)pl.textContent=Math.round(p*100)+'%';}
}
function pps(){return 64;}
function labels(){var s=fmt(S.t)+' / '+fmt(total());if(s!==lastLab){lastLab=s;var e=$('.time');if(e)e.textContent=s;}}

/* ── adding things ── */
function mk(o){return{id:id(),kind:o.kind,mid:o.mid||'',color:o.color||'',in:o.in||0,out:o.out,speed:1,vol:1,rot:0,flip:0,filter:''};}
function insert(c){var i=S.sel&&S.sel.type==='clip'?S.clips.indexOf(selClip()):-1;S.clips.splice(i<0?S.clips.length:i+1,0,c);S.sel={type:'clip',id:c.id};}
function addFiles(files){
  var jobs=[];
  Array.prototype.forEach.call(files,function(f){
    var url=URL.createObjectURL(f),mid=id();
    if(/^video/.test(f.type))jobs.push(new Promise(function(res){var v=document.createElement('video');v.preload='auto';v.playsInline=true;v.setAttribute('playsinline','');v.src=url;
      v.onloadedmetadata=function(){M[mid]={el:v,kind:'video',name:f.name};res(mk({kind:'video',mid:mid,out:isFinite(v.duration)?v.duration:10}));};v.onerror=function(){res(null);};}));
    else if(/^image/.test(f.type))jobs.push(new Promise(function(res){var im=new Image();im.onload=function(){M[mid]={el:im,kind:'image',name:f.name,url:url};res(mk({kind:'image',mid:mid,out:3}));};im.onerror=function(){res(null);};im.src=url;}));
  });
  Promise.all(jobs).then(function(a){a=a.filter(Boolean);if(!a.length)return toast('Could not open that file');a.forEach(insert);commit();seek(S.t);});
}
function addMusic(f){var url=URL.createObjectURL(f),mid=id(),a=new Audio();a.preload='auto';a.src=url;a.onloadedmetadata=function(){M[mid]={el:a,kind:'audio',name:f.name};S.music={mid:mid,start:0,vol:1,name:f.name};S.sel={type:'music'};commit();};}
function addText(txt,size,style){var x={id:id(),text:txt||'Your text',start:S.t,dur:3,x:.5,y:.5,size:size||8,color:'#ffffff',style:style||'Bold'};S.texts.push(x);S.sel={type:'text',id:x.id};commit();}

/* ── clip actions ── */
function split(){var a=at(S.t),c=a&&a.c;if(!c||a.off<.15||a.off>len(c)-.15)return toast('Move the playhead inside a clip to split');
  var p=c.in+a.off*c.speed,n=JSON.parse(JSON.stringify(c));n.id=id();n.in=p;c.out=p;S.clips.splice(a.i+1,0,n);commit();}
function del(){var c=selClip(),x=selText();
  if(c){S.clips.splice(S.clips.indexOf(c),1);S.sel=null;}else if(x){S.texts.splice(S.texts.indexOf(x),1);S.sel=null;}else if(S.sel&&S.sel.type==='music'){S.music=null;S.sel=null;}else return;
  commit();seek(S.t);}
function dup(){var c=selClip();if(!c)return;var n=JSON.parse(JSON.stringify(c));n.id=id();S.clips.splice(S.clips.indexOf(c)+1,0,n);S.sel={type:'clip',id:n.id};commit();}

/* ── UI ── */
function tlHTML(){
  var h='',s=0,tot=total();
  S.clips.forEach(function(c){var l=len(c),m=M[c.mid],st='left:'+s*pps()+'px;width:'+l*pps()+'px';
    var bg=c.kind==='color'?'background:'+c.color:(m&&m.url?'background-image:url('+m.url+')':'');
    h+='<div class="aed-clip'+(S.sel&&S.sel.id===c.id?' on':'')+'" data-a="selc" data-id="'+c.id+'" style="'+st+'"><div class="aed-cb'+(c.kind==='video'?' v':'')+'" style="'+bg+'">'+(c.kind==='video'?'▶ ':'')+fmt(l)+(c.speed!==1?' · '+c.speed+'x':'')+'</div></div>';s+=l;});
  var tr='',x2='';
  S.texts.forEach(function(x){tr+='<div class="aed-chip'+(S.sel&&S.sel.id===x.id?' on':'')+'" data-a="selt" data-id="'+x.id+'" style="left:'+x.start*pps()+'px;width:'+Math.max(30,x.dur*pps())+'px">'+esc(x.text)+'</div>';});
  if(S.music){var md=M[S.music.mid]&&M[S.music.mid].el.duration||5;x2='<div class="aed-chip m'+(S.sel&&S.sel.type==='music'?' on':'')+'" data-a="selm" style="left:'+S.music.start*pps()+'px;width:'+Math.max(40,md*pps())+'px">♪ '+esc(S.music.name||'Music')+'</div>';}
  return '<div class="aed-row" style="width:'+tot*pps()+'px">'+h+'</div><div class="aed-row sm" style="width:'+tot*pps()+'px">'+tr+'</div><div class="aed-row sm" style="width:'+Math.max(tot,1)*pps()+'px">'+x2+'</div>';
}
function sl(label,k,min,max,step,val,suf){return '<div class="aed-sl"><label>'+label+'</label><input type="range" data-i="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><span data-lab="'+k+'">'+(+val).toFixed(step<1?(step<.1?2:1):0)+(suf||'')+'</span></div>';}
function btn(a,i,l,x){return '<button class="aed-b'+(x&&x.on?' on':'')+(x&&x.dng?' dng':'')+'" data-a="'+a+'"'+(x&&x.v!=null?' data-v="'+esc(x.v)+'"':'')+'>'+ic(i)+'<span>'+l+'</span></button>';}
function filePick(id2,accept,multi){return '<input type="file" id="'+id2+'" accept="'+accept+'"'+(multi?' multiple':'')+' hidden>';}
function panel(){
  var c=selClip(),x=selText(),h='';
  if(tab==='add'){
    h='<div class="aed-r">'+btn('pickmedia','photo','Photo / Video')+btn('pickcolor','color','Colour')+btn('pickmusic','audio','Music')+'</div>'
     +'<h4 style="margin:12px 0 6px;font-size:12px;color:#8a93a6">MATERIALS</h4><div class="aed-r">'+COLORS.map(function(k){return '<button class="aed-sw" data-a="addcolor" data-v="'+k+'" style="background:'+k+'"></button>';}).join('')+'</div>'
     +filePick('aed-f1','image/*,video/*',true)+filePick('aed-f2','audio/*',false);
  }else if(tab==='edit'){
    if(!c)h='<div class="aed-hint">Tap a clip on the timeline to edit it.</div><div class="aed-r">'+btn('split','split','Split')+'</div>';
    else{
      h='<div class="aed-r">'+btn('split','split','Split')+btn('dup','copy','Duplicate')+btn('rot','rot','Rotate')+btn('flip','flip','Flip')+btn('del','trash','Delete',{dng:1})+'</div>';
      var m=M[c.mid];
      if(c.kind==='video'){h+=sl('Speed','speed',.25,4,.25,c.speed,'x')+sl('Volume','vol',0,1,.05,c.vol)+sl('Start','in',0,(m.el.duration||c.out).toFixed(1),.1,c.in,'s')+sl('End','out',0,(m.el.duration||c.out).toFixed(1),.1,c.out,'s');}
      else h+=sl('Duration','dur',.5,15,.5,c.out,'s');
    }
  }else if(tab==='text'){
    h=x?'<input class="aed-txt" data-i="ttext" value="'+esc(x.text)+'" placeholder="Type your text">'
        +'<div class="aed-r">'+TSTYLES.map(function(s){return '<button class="aed-pill'+(x.style===s?' on':'')+'" data-a="tstyle" data-v="'+s+'">'+s+'</button>';}).join('')+'</div>'
        +'<div class="aed-r" style="margin-top:8px">'+COLORS.concat(['#ffd60a','#ff5ea8']).map(function(k){return '<button class="aed-sw'+(x.color===k?' on':'')+'" data-a="tcolor" data-v="'+k+'" style="background:'+k+'"></button>';}).join('')+'</div>'
        +sl('Size','tsize',3,30,1,x.size)+sl('Starts','tstart',0,Math.max(total(),1).toFixed(1),.1,x.start,'s')+sl('Length','tdur',.5,15,.5,x.dur,'s')
        +'<div class="aed-r">'+btn('del','trash','Delete',{dng:1})+'</div>'
        :'<input class="aed-txt" id="aed-nt" placeholder="Type your text…"><div class="aed-r">'+TSTYLES.map(function(s){return '<button class="aed-pill" data-a="newtext" data-v="'+s+'">Add · '+s+'</button>';}).join('')+'</div>';
  }else if(tab==='sticker'){
    h='<div class="aed-r" style="flex-wrap:wrap;overflow:visible">'+STICKERS.map(function(e){return '<button class="aed-emo" data-a="addsticker" data-v="'+e+'">'+e+'</button>';}).join('')+'</div>';
  }else if(tab==='filter'){
    var cur=c?c.filter:(S.clips[0]?S.clips[0].filter:'');
    h='<div class="aed-hint">'+(c?'Applies to the selected clip.':'Applies to every clip. Select a clip to change just one.')+'</div><div class="aed-r">'+FILTERS.map(function(f){return '<button class="aed-pill'+(f[1]===cur?' on':'')+'" data-a="filter" data-v="'+esc(f[1])+'">'+f[0]+'</button>';}).join('')+'</div>';
  }else if(tab==='audio'){
    h='<div class="aed-r">'+btn('pickmusic','audio','Add music')+(S.music?btn('del','trash','Remove',{dng:1}):'')+'</div>'+filePick('aed-f2','audio/*',false)
     +(S.music?'<div class="aed-hint">♪ '+esc(S.music.name||'')+'</div>'+sl('Volume','mvol',0,1,.05,S.music.vol)+sl('Starts at','mstart',0,Math.max(total(),1).toFixed(1),.1,S.music.start,'s'):'<div class="aed-hint">Add a song or sound from your phone.</div>');
  }else if(tab==='canvas'){
    h='<div class="aed-r">'+Object.keys(RATIOS).map(function(r){return '<button class="aed-pill'+(S.ratio===r?' on':'')+'" data-a="ratio" data-v="'+r+'">'+r+'</button>';}).join('')+'</div>';
  }
  return h;
}
function ui(light){
  if(!root)return;
  var pb=$('.aed-play');if(pb)pb.innerHTML=ic(S.playing?'pause':'play');
  if(light)return;
  $('.aed-in').innerHTML=tlHTML();$('.aed-in').style.width=Math.max(total(),1)*pps()+'px';
  $('.aed-panel').innerHTML=panel();
  root.querySelectorAll('.aed-tool').forEach(function(b){b.classList.toggle('on',b.dataset.v===tab);});
  $('[data-a="undo"]').disabled=hi<=0;$('[data-a="redo"]').disabled=hi>=hist.length-1;
  $('.aed-empty').style.display=S.clips.length?'none':'flex';
  labels();
}
function build(){
  root=document.createElement('div');root.className='aed';root.setAttribute('role','dialog');root.setAttribute('aria-label','Alio Editor');
  var tools=[['add','Add'],['edit','Edit'],['text','Text'],['sticker','Stickers'],['filter','Filters'],['audio','Audio'],['canvas','Canvas']];
  root.innerHTML='<div class="aed-top"><button class="aed-ib" data-a="close" aria-label="Close">'+ic('x')+'</button><span class="sp"></span>'
   +'<button class="aed-ib" data-a="undo" aria-label="Undo">'+ic('undo')+'</button><button class="aed-ib" data-a="redo" aria-label="Redo">'+ic('redo')+'</button>'
   +'<button class="aed-exp" data-a="export">Export</button></div>'
   +'<div class="aed-pv"><canvas></canvas><div class="aed-empty"><b>Start your video</b><span>Tap Add to pick photos, videos or a colour.</span></div></div>'
   +'<div class="aed-side"><div class="aed-ctl"><button class="aed-play" data-a="play" aria-label="Play">'+ic('play')+'</button><span class="time">0:00.0 / 0:00.0</span><span class="sp"></span><button class="aed-ib" data-a="full" aria-label="Full screen">'+ic('full')+'</button></div>'
   +'<div class="aed-tlw"><div class="aed-tl"><div class="aed-in"></div></div><div class="aed-ph"></div></div>'
   +'<div class="aed-panel"></div>'
   +'<div class="aed-tools">'+tools.map(function(t){return '<button class="aed-tool" data-a="tab" data-v="'+t[0]+'">'+ic(t[0])+'<span>'+t[1]+'</span></button>';}).join('')+'</div></div>';
  document.body.appendChild(root);
  cv=$('canvas');cx=cv.getContext('2d');tl=$('.aed-tl');
  root.addEventListener('click',onClick);
  root.addEventListener('input',function(e){var t=e.target;if(t.dataset&&t.dataset.i)slide(t,false);});
  root.addEventListener('change',function(e){var t=e.target;
    if(t.id==='aed-f1'&&t.files.length){addFiles(t.files);t.value='';}
    else if(t.id==='aed-f2'&&t.files.length){addMusic(t.files[0]);t.value='';}
    else if(t.dataset&&t.dataset.i)slide(t,true);});
  tl.addEventListener('scroll',function(){if(performance.now()<progUntil)return;if(S.playing&&!EX)pause();if(EX)return;seek(tl.scrollLeft/pps());});
  var drag=false;
  cv.addEventListener('pointerdown',function(e){if(selText()){drag=true;cv.setPointerCapture(e.pointerId);moveText(e);}});
  cv.addEventListener('pointermove',function(e){if(drag)moveText(e);});
  cv.addEventListener('pointerup',function(){if(drag){drag=false;commit();}});
  document.addEventListener('keydown',onKey);
}
function moveText(e){var x=selText();if(!x)return;var r=cv.getBoundingClientRect();x.x=clamp((e.clientX-r.left)/r.width,0,1);x.y=clamp((e.clientY-r.top)/r.height,0,1);}
function onKey(e){if(!root)return;var tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA')return;
  if(e.key===' '){e.preventDefault();S.playing?pause():play();}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();}
  else if(e.key==='Delete'||e.key==='Backspace')del();}
function slide(t,done){
  var k=t.dataset.i,v=t.type==='range'?parseFloat(t.value):t.value,c=selClip(),x=selText(),lab=null;
  if(c){
    if(k==='speed')c.speed=v;else if(k==='vol')c.vol=v;
    else if(k==='in')c.in=Math.min(v,c.out-.2);else if(k==='out')c.out=Math.max(v,c.in+.2);
    else if(k==='dur')c.out=v;
  }
  if(x){if(k==='ttext')x.text=v||' ';else if(k==='tsize')x.size=v;else if(k==='tstart')x.start=v;else if(k==='tdur')x.dur=v;}
  if(S.music){if(k==='mvol')S.music.vol=v;else if(k==='mstart')S.music.start=v;}
  lab=root.querySelector('[data-lab="'+k+'"]');if(lab&&t.type==='range')lab.textContent=(+v).toFixed(+t.step<1?(+t.step<.1?2:1):0)+(k==='speed'?'x':(/^(in|out|dur|tstart|tdur|mstart)$/.test(k)?'s':''));
  $('.aed-in').innerHTML=tlHTML();$('.aed-in').style.width=Math.max(total(),1)*pps()+'px';sync(S.t,false);labels();
  if(done)commit();
}
function onClick(e){
  var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,v=b.dataset.v,c=selClip(),x=selText();
  switch(a){
    case 'close':closeEd();break;
    case 'undo':undo();break;case 'redo':redo();break;
    case 'play':S.playing?pause():play();break;
    case 'full':var pv=$('.aed-pv');(pv.requestFullscreen||pv.webkitRequestFullscreen||function(){}).call(pv);break;
    case 'tab':tab=v;ui();break;
    case 'pickmedia':$('#aed-f1').click();break;
    case 'pickmusic':$('#aed-f2').click();break;
    case 'pickcolor':case 'addcolor':insert(mk({kind:'color',color:v||COLORS[5],out:3}));commit();seek(S.t);break;
    case 'selc':S.sel={type:'clip',id:b.dataset.id};tab=tab==='add'?'edit':tab;ui();break;
    case 'selt':S.sel={type:'text',id:b.dataset.id};tab='text';ui();break;
    case 'selm':S.sel={type:'music'};tab='audio';ui();break;
    case 'split':split();break;case 'del':del();break;case 'dup':dup();break;
    case 'rot':if(c){c.rot=(c.rot+90)%360;commit();}break;
    case 'flip':if(c){c.flip=c.flip?0:1;commit();}break;
    case 'newtext':var i=$('#aed-nt');addText(i&&i.value.trim()||'Your text',8,v);break;
    case 'tstyle':if(x){x.style=v;commit();}break;
    case 'tcolor':if(x){x.color=v;commit();}break;
    case 'addsticker':addText(v,16,'Classic');break;
    case 'filter':if(c)c.filter=v;else S.clips.forEach(function(k){k.filter=v;});commit();break;
    case 'ratio':S.ratio=v;setRatio();commit();break;
    case 'export':openExport();break;
    case 'xo':X[b.dataset.k]=+v;exportSheet();break;
    case 'xgo':startExport();break;
    case 'xclose':var m=$('.aed-m');if(m)m.remove();break;
    case 'xcancel':cancelExport();break;
  }
}

/* ── export ── */
function openExport(){if(!total())return toast('Add something to export first');pause();X.res=innerWidth<760?720:1080;exportSheet();}
function exportSheet(){
  var m=$('.aed-m');if(!m){m=document.createElement('div');m.className='aed-m';root.appendChild(m);}
  var d=dims(S.ratio,X.res),rec=innerWidth<760?720:1080;
  function chips(k,arr,lab){return '<div class="aed-r">'+arr.map(function(o){return '<button class="aed-pill'+(X[k]===o[0]?' on':'')+'" data-a="xo" data-k="'+k+'" data-v="'+o[0]+'">'+o[1]+(lab&&o[0]===rec?' · Recommended':'')+'</button>';}).join('')+'</div>';}
  m.innerHTML='<div class="aed-sheet"><h3>Export video</h3><h4>Resolution</h4>'+chips('res',[[480,'480p'],[720,'720p'],[1080,'1080p']],true)
   +'<h4>Frame rate</h4>'+chips('fps',[[24,'24 fps'],[30,'30 fps'],[60,'60 fps']])+'<h4>Quality</h4>'+chips('q',[[0,'Small file'],[1,'Balanced'],[2,'Best']])
   +'<div class="aed-hint" style="margin-top:10px">'+d[0]+' × '+d[1]+' · '+fmt(total())+' long · saves to your device</div>'
   +'<div class="aed-note">Exporting runs live on your device, so it takes about as long as the video itself. Keep this tab open and your screen on until it finishes.</div>'
   +'<button class="aed-go" data-a="xgo">Start export</button><button class="aed-go alt" data-a="xclose">Cancel</button></div>';
}
function startExport(){
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){return toast('This browser cannot export video. Try Chrome.');}
  AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();
  if(!DEST){DEST=AC.createMediaStreamDestination();MON=AC.createGain();MON.connect(AC.destination);}
  MON.gain.value=0;Object.keys(M).forEach(function(k){ensureNode(M[k]);});
  var d=dims(S.ratio,X.res),ec=document.createElement('canvas');ec.width=d[0];ec.height=d[1];
  var stream=ec.captureStream(X.fps);DEST.stream.getAudioTracks().forEach(function(t){stream.addTrack(t);});
  var mime=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].filter(function(t){return MediaRecorder.isTypeSupported(t);})[0]||'';
  var bps=Math.round(d[0]*d[1]*X.fps*[.05,.09,.15][X.q]),chunks=[],rec;
  try{rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:bps}:{videoBitsPerSecond:bps});}catch(e){MON.gain.value=1;return toast('Could not start the exporter');}
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};
  EX={ctx:ec.getContext('2d'),w:d[0],h:d[1],rec:rec,chunks:chunks,mime:mime,cancel:false};
  rec.onstop=function(){var ex=EX;EX=null;MON.gain.value=1;window.onbeforeunload=null;if(lock){try{lock.release();}catch(e){}lock=null;}
    var m=$('.aed-m');if(!m)return;
    if(ex.cancel){m.remove();return;}
    var type=(ex.mime||'video/webm').split(';')[0],blob=new Blob(ex.chunks,{type:type}),url=URL.createObjectURL(blob),ext=type.indexOf('mp4')>-1?'mp4':'webm';
    m.innerHTML='<div class="aed-sheet"><h3>Your video is ready</h3><video src="'+url+'" controls playsinline style="width:100%;max-height:40vh;border-radius:12px;background:#000"></video>'
      +'<a class="aed-go" download="alio-video.'+ext+'" href="'+url+'">Save to device</a><button class="aed-go alt" data-a="xclose">Done</button></div>';};
  window.onbeforeunload=function(){return 'Your video is still exporting.';};
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(function(l){lock=l;}).catch(function(){});}catch(e){}
  $('.aed-m').innerHTML='<div class="aed-sheet"><h3>Exporting… <span class="aed-pl">0%</span></h3><div class="aed-bar"><i></i></div>'
    +'<div class="aed-note">Keep this tab open and your screen on. Leaving or locking the phone will stop the export.</div><button class="aed-go alt" data-a="xcancel">Cancel export</button></div>';
  S.t=0;sync(0,false);
  setTimeout(function(){if(!EX)return;rec.start(500);S.playing=true;last=performance.now();ui(true);},400);
}
function finishExport(){if(EX&&EX.rec.state!=='inactive')setTimeout(function(){try{EX.rec.stop();}catch(e){}},300);}
function cancelExport(){if(!EX)return;EX.cancel=true;pause();try{EX.rec.stop();}catch(e){}}

/* ── open / close ── */
function open(){
  if(root)return;
  S={ratio:'9:16',clips:[],texts:[],music:null,sel:null,t:0,playing:false};tab='add';hist=[];hi=0;
  build();setRatio();hist=[snap()];ui();last=performance.now();raf=requestAnimationFrame(tick);
}
function closeEd(){
  if(S.clips.length&&!confirm('Close the editor? Your project will be lost. (Saving drafts is coming soon.)'))return;
  if(EX)cancelExport();pause();cancelAnimationFrame(raf);document.removeEventListener('keydown',onKey);
  Object.keys(M).forEach(function(k){try{M[k].el.removeAttribute('src');if(M[k].el.load)M[k].el.load();}catch(e){}});M={};
  root.remove();root=null;
}
window.AlioEditor={open:open,close:closeEd,snapshot:function(){return S?{ratio:S.ratio,clips:S.clips,texts:S.texts,music:S.music}:null;}};
})();
