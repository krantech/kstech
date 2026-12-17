/* Alio PLUS — new features in one file (loaded by index.html).
   Contains: feature-flag entries, first-time questions (onboarding), Ad panel (watch + advertise + admin review),
   extra visitor details, and the admin's sign-up-answers dropdown.
   Everything here reads/writes Firestore through window.KSFirebase.raw and is guarded by admin feature flags. */
(function(){
'use strict';
var W=window;
function R(){ return W.KSFirebase&&W.KSFirebase.raw; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function me(){ try{ return currentUser||null; }catch(e){ return null; } }
function isAdm(){ try{ return !!communityIsAdmin(); }catch(e){ return false; } }
function flags(){ try{ return liveFeatureFlags||{}; }catch(e){ return {}; } }
function on(k){ return flags()[k]!==false; }            /* normal flags: on unless an admin switched them off */
function onStrict(k){ return flags()[k]===true; }        /* ad_panel: OFF until an admin switches it on */
function alertMsg(m){ try{ ksAlert(m); }catch(e){ alert(m); } }

/* ───────────── Feature flags (so every new feature can be paused from the dashboard) ───────────── */
try{
  FEATURE_CATALOG.push({group:'New features', items:[
    {key:'sub_admins',         label:'Sub admins',                 desc:'Turn OFF to pause every sub admin power and hide the Sub admin badge. Admins are never affected.'},
    {key:'msg_view_once',      label:'View-once messages',         desc:'The "1" button in Alio Chat that sends a message that can be opened only once'},
    {key:'ai_solver_thread',   label:'Science Solver chat thread', desc:'Follow-up questions in the Science Solver. OFF = one question at a time, as before'},
    {key:'onboarding_quiz',    label:'First-time questions',       desc:'The short, skippable questions new accounts see once (answers are visible only to admins)'},
    {key:'help_bot',           label:'Help bot',                   desc:'The guided help bot at the top of the Help Centre'},
    {key:'ad_panel',           label:'Ad panel (master switch)',   desc:'OFF by default. When ON, people can open the Ad panel to watch ads and advertisers can submit them'},
    {key:'ad_submit',          label:'Ad panel: advertiser upload',desc:'Lets people and companies submit ads for review (needs the Ad panel switched on)'},
    {key:'stats_visits_extra', label:'Extra visitor details',      desc:'Adds system, screen size, theme, connection type and campaign tag to visitor stats (no IPs, no fingerprints)'},
    {key:'home_alio_card',     label:'Alio editor card on Home',   desc:'The Alio card in the Home category grid'}
  ]});
}catch(e){}

/* Ad panel starts OFF: the first time an admin opens the app, write ad_panel=false so the toggle shows OFF. */
var seeded=false;
setInterval(function(){
  if(seeded||!isAdm()||!W.KSFirebase||!W.KSFirebase.setFeatureFlag) return;
  var f=flags(); if(typeof liveFeatureFlags==='undefined'||liveFeatureFlags===null) return;
  seeded=true;
  if(f.ad_panel===undefined){ try{ W.KSFirebase.setFeatureFlag('ad_panel',false); }catch(e){} }
},2500);

/* ───────────── CSS ───────────── */
var st=document.createElement('style');
st.textContent=
'.kp-ov{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;-webkit-tap-highlight-color:transparent}'
+'.kp-card{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:var(--bg,#fff);color:var(--text,#111);border-radius:20px 20px 0 0;padding:20px 18px calc(22px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px rgba(0,0,0,.25)}'
+'@media(min-width:700px){.kp-ov{align-items:center}.kp-card{border-radius:20px}}'
+'.kp-card h3{margin:0 0 4px;font-family:Sora,sans-serif;font-size:19px}.kp-sub{color:var(--muted);font-size:13px;margin:0 0 14px;line-height:1.5}'
+'.kp-bar{height:4px;border-radius:4px;background:var(--surface2,#eee);margin:0 0 16px;overflow:hidden}.kp-bar i{display:block;height:100%;background:var(--accent);transition:width .25s}'
+'.kp-opt{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:12px 14px;margin:0 0 8px;border:1.5px solid var(--border);border-radius:14px;background:var(--surface,transparent);color:inherit;font:500 14.5px/1.3 inherit;font-family:inherit;cursor:pointer}'
+'.kp-opt.sel{border-color:var(--accent);background:var(--surface2)}.kp-opt b{display:inline-flex;width:20px;height:20px;border-radius:50%;border:1.5px solid var(--muted);flex:0 0 auto;align-items:center;justify-content:center;font-size:12px;color:#fff}.kp-opt.sel b{background:var(--accent);border-color:var(--accent)}'
+'.kp-row{display:flex;gap:8px;margin-top:12px}.kp-row .btn{flex:1}.kp-link{background:none;border:0;color:var(--muted);font:500 13px inherit;font-family:inherit;padding:10px 4px;cursor:pointer;text-decoration:underline}'
+'.kp-full{position:fixed;inset:0;z-index:99990;background:var(--bg,#fff);color:var(--text,#111);overflow:auto;padding:0 0 40px}'
+'.kp-top{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;background:var(--bg,#fff);border-bottom:1px solid var(--border)}.kp-top h2{margin:0;font-size:17px;font-family:Sora,sans-serif;flex:1}'
+'.kp-tabs{display:flex;gap:6px;padding:12px 14px 0}.kp-tab{flex:1;padding:9px 6px;border-radius:12px;border:1.5px solid var(--border);background:transparent;color:inherit;font:600 13px inherit;font-family:inherit;cursor:pointer}.kp-tab.on{background:var(--accent);border-color:var(--accent);color:#fff}'
+'.kp-body{padding:14px;max-width:640px;margin:0 auto}.kp-ad{border:1px solid var(--border);border-radius:16px;overflow:hidden;margin:0 0 12px;background:var(--surface,transparent)}'
+'.kp-ad img{display:block;width:100%;max-height:200px;object-fit:cover;background:var(--surface2)}.kp-ad .in{padding:12px 14px}.kp-brand{font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}.kp-ad h4{margin:3px 0 4px;font-size:16px}.kp-ad p{margin:0 0 10px;font-size:13.5px;line-height:1.5;color:var(--muted)}'
+'.kp-pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;background:var(--surface2)}.kp-pill.ok{background:#d9f3e3;color:#12683a}.kp-pill.no{background:#fbdcdc;color:#9b1c1c}.kp-pill.wait{background:#fdf0cf;color:#8a5a00}'
+'.kp-note{padding:12px 14px;border-radius:14px;background:var(--surface2);font-size:13px;line-height:1.5;color:var(--muted);margin:0 0 14px}'
+'.kp-count{font-family:Sora,sans-serif;font-size:42px;font-weight:700;text-align:center;margin:8px 0}'
+'.hu-onb{margin:14px 0;border:1px solid var(--border);border-radius:14px;padding:0 14px}.hu-onb summary{cursor:pointer;padding:12px 0;font-weight:600;font-size:14px}.hu-onb dl{margin:0 0 12px}.hu-onb dt{font-size:12px;color:var(--muted);margin-top:10px}.hu-onb dd{margin:2px 0 0;font-size:14px;word-break:break-word}';
document.head.appendChild(st);
function overlay(html,id){
  var o=document.createElement('div'); o.className='kp-ov'; if(id) o.id=id;
  o.innerHTML='<div class="kp-card" role="dialog" aria-modal="true">'+html+'</div>';
  document.body.appendChild(o); return o;
}

/* ───────────── Extra visitor details (legal, anonymous, no fingerprinting) ───────────── */
W.ksVisitExtras=function(){
  if(!on('stats_visits_extra')) return null;
  var out={}, ua=navigator.userAgent||'';
  out.os=/Android/i.test(ua)?'Android':/iPhone|iPad|iPod/i.test(ua)?'iOS':/CrOS/i.test(ua)?'ChromeOS':/Windows/i.test(ua)?'Windows':/Mac OS X|Macintosh/i.test(ua)?'macOS':/Linux/i.test(ua)?'Linux':'Other';
  try{ out.scr=Math.round(screen.width)+'x'+Math.round(screen.height); if(out.scr.length>12) out.scr=''; }catch(e){}
  try{ out.cs=(W.matchMedia&&W.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'; }catch(e){}
  try{ var c=navigator.connection||navigator.mozConnection; if(c&&c.effectiveType&&String(c.effectiveType).length<=8) out.net=c.effectiveType; }catch(e){}
  try{ var q=new URLSearchParams(location.search), p=[]; ['utm_source','utm_medium','utm_campaign'].forEach(function(k){ var v=q.get(k); if(v) p.push(v.replace(/[^\w\-.]/g,'').slice(0,24)); }); if(p.length) out.utm=p.join('/').slice(0,80); }catch(e){}
  try{ out.land=(location.hash||'/').replace(/[^\w#\/\-]/g,'').slice(0,40); }catch(e){}
  return out;
};

/* ───────────── First-time questions ───────────── */
var ONB_V=1;
var ONB=[
 {id:'q1',q:'How did you find out about Alio?',multi:false,o:['A friend or family member','Social media','Search engine (Google, etc.)','A community or group chat','School or college','Somewhere else']},
 {id:'q2',q:'What will you use Alio for the most?',sub:'Pick all that apply',multi:true,o:['Notes & to-do','Calculators & tools','PDF tools','Health & wellness','Games','Community & chat','Science help']},
 {id:'q3',q:'Which best describes you?',multi:false,o:['Student','Working professional','Teacher or tutor','Developer or creator','Just exploring']},
 {id:'q4',q:'Which device do you use Alio on most?',multi:false,o:['Phone','Laptop or desktop','Tablet']},
 {id:'q5',q:'Do you plan to install Alio as an app?',multi:false,o:['Already installed','Yes, soon','Maybe later','No, I will use the website']},
 {id:'q6',q:'What should we improve or add first?',multi:false,o:['More tools','Better design','Faster speed','More games','Community features','Something else']},
 {id:'q7',q:'How often do you think you will use Alio?',multi:false,o:['Every day','A few times a week','Now and then','Just taking a look']}
];
var onbState=null, onbChecking=false, onbDone={};
function onbKey(u){ return 'ks_onb_'+u; }
function onbCheck(){
  var u=me(), r=R();
  if(!u||!r||onbChecking||onbDone[u.uid]||onbState) return;
  if(!on('onboarding_quiz')) return;
  try{ if(localStorage.getItem(onbKey(u.uid))==='1'){ onbDone[u.uid]=true; return; } }catch(e){}
  onbChecking=true;
  r.getDoc(r.doc(r.db,'onboarding',u.uid)).then(function(s){
    onbChecking=false; onbDone[u.uid]=true;
    if(s.exists()){ try{ localStorage.setItem(onbKey(u.uid),'1'); }catch(e){} return; }
    if(me()&&me().uid===u.uid) onbShow(u.uid);
  }).catch(function(){ onbChecking=false; });
}
setInterval(onbCheck,2500);
function onbShow(uid){
  onbState={uid:uid,i:0,a:{}};
  var o=overlay('','ksOnbOv'); onbDraw();
  return o;
}
function onbDraw(){
  var ov=document.getElementById('ksOnbOv'); if(!ov||!onbState) return;
  var s=onbState, q=ONB[s.i], cur=s.a[q.id]||[], last=s.i===ONB.length-1;
  var h='<div class="kp-bar"><i style="width:'+Math.round(((s.i)/ONB.length)*100)+'%"></i></div>'
   +'<h3>'+esc(q.q)+'</h3><p class="kp-sub">'+esc(q.sub||'Question '+(s.i+1)+' of '+ONB.length+'. Every question is optional.')+'</p>';
  q.o.forEach(function(t,ix){ h+='<button type="button" class="kp-opt'+(cur.indexOf(t)!==-1?' sel':'')+'" data-i="'+ix+'"><b>'+(cur.indexOf(t)!==-1?'✓':'')+'</b>'+esc(t)+'</button>'; });
  h+='<div class="kp-row"><button type="button" class="btn" id="kpSkipQ" style="background:var(--surface2);color:inherit">Skip</button><button type="button" class="btn btn-primary" id="kpNext">'+(last?'Finish':'Next')+'</button></div>'
   +'<div style="text-align:center"><button type="button" class="kp-link" id="kpSkipAll">Skip all questions</button></div>'
   +'<p class="kp-sub" style="text-align:center;margin:6px 0 0;font-size:12px">Only the Alio admins can see your answers. They help us improve Alio.</p>';
  ov.firstChild.innerHTML=h;
  [].forEach.call(ov.querySelectorAll('.kp-opt'),function(b){ b.onclick=function(){
    var t=q.o[+b.getAttribute('data-i')], a=s.a[q.id]||[];
    if(q.multi){ var p=a.indexOf(t); if(p===-1) a.push(t); else a.splice(p,1); s.a[q.id]=a; onbDraw(); }
    else { s.a[q.id]=[t]; setTimeout(onbNext,140); onbDraw(); }
  }; });
  document.getElementById('kpNext').onclick=onbNext;
  document.getElementById('kpSkipQ').onclick=function(){ delete s.a[q.id]; onbNext(); };
  document.getElementById('kpSkipAll').onclick=function(){ s.a={}; onbSave(true); };
}
function onbNext(){
  var s=onbState; if(!s) return;
  if(s.i<ONB.length-1){ s.i++; onbDraw(); } else onbSave(false);
}
function onbSave(skipped){
  var s=onbState, r=R(); if(!s||!r) return;
  var a={}, any=false;
  ONB.forEach(function(q){ var v=s.a[q.id]; if(v&&v.length){ a[q.id]=v.join(', ').slice(0,200); any=true; } });
  var done=function(){ try{ localStorage.setItem(onbKey(s.uid),'1'); }catch(e){} var ov=document.getElementById('ksOnbOv'); if(ov) ov.remove(); onbState=null; };
  r.setDoc(r.doc(r.db,'onboarding',s.uid),{uid:s.uid,v:ONB_V,a:a,skipped:!any,createdAt:r.serverTimestamp()}).then(done).catch(function(){ done(); });
}
/* Admin: collapsed "Sign-up answers" dropdown inside a user's profile */
W.ksOnbAdminHTML=function(uid){
  if(!isAdm()) return '';
  return '<details class="hu-onb" ontoggle="ksOnbToggle(this,\''+esc(uid)+'\')"><summary>Sign-up answers</summary><div class="hu-onb-body"><p class="kp-sub">Loading…</p></div></details>';
};
W.ksOnbToggle=function(det,uid){
  if(!det.open||det.getAttribute('data-loaded')||!isAdm()) return;
  det.setAttribute('data-loaded','1');
  var body=det.querySelector('.hu-onb-body'), r=R(); if(!r) return;
  r.getDoc(r.doc(r.db,'onboarding',uid)).then(function(s){
    if(!s.exists()){ body.innerHTML='<p class="kp-sub">This person has not been asked yet.</p>'; return; }
    var d=s.data(), a=d.a||{}, h='<dl>';
    ONB.forEach(function(q){ h+='<dt>'+esc(q.q)+'</dt><dd>'+(a[q.id]?esc(a[q.id]):'<span style="color:var(--muted)">Skipped</span>')+'</dd>'; });
    h+='</dl>';
    var t=d.createdAt&&d.createdAt.toDate?d.createdAt.toDate().toLocaleString():'';
    body.innerHTML=(d.skipped?'<p class="kp-sub">They skipped every question.</p>':'')+h+(t?'<p class="kp-sub" style="font-size:12px">Answered '+esc(t)+'</p>':'');
  }).catch(function(){ body.innerHTML='<p class="kp-sub">Could not load the answers.</p>'; });
};

/* ───────────── Ad panel ───────────── */
W.ksAdsLive=function(){ return onStrict('ad_panel'); };
W.ksAdsVisible=function(){ return !!me()&&(onStrict('ad_panel')||isAdm()); };
var adsTab='watch', adsCache=null, adsSeen={}, adsMine=null, adsBusy=false;
W.ksAdsOpen=function(){
  if(!W.ksAdsVisible()) return;
  var old=document.getElementById('ksAdsOv'); if(old) old.remove();
  var o=document.createElement('div'); o.id='ksAdsOv'; o.className='kp-full';
  o.innerHTML='<div class="kp-top"><button class="back-btn" onclick="ksAdsClose()">← Back</button><h2>📺 Ad panel</h2></div><div id="ksAdsTabs" class="kp-tabs"></div><div class="kp-body" id="ksAdsBody"></div>';
  document.body.appendChild(o); adsTab='watch'; adsCache=null; adsMine=null; adsLoadSeen().then(adsDraw);
};
W.ksAdsClose=function(){ var o=document.getElementById('ksAdsOv'); if(o) o.remove(); };
function adsLoadSeen(){
  var r=R(), u=me(); if(!r||!u) return Promise.resolve();
  return r.getDocs(r.query(r.collection(r.db,'adViews'),r.where('uid','==',u.uid),r.limit(500))).then(function(s){ adsSeen={}; s.forEach(function(d){ adsSeen[d.data().adId]=true; }); }).catch(function(){});
}
function adsDraw(){
  var t=document.getElementById('ksAdsTabs'), b=document.getElementById('ksAdsBody'); if(!t||!b) return;
  var tabs=[['watch','Watch'],['advertise','Advertise'],['mine','My ads']];
  if(!on('ad_submit')) tabs=[['watch','Watch']];
  t.innerHTML=tabs.map(function(x){ return '<button class="kp-tab'+(adsTab===x[0]?' on':'')+'" onclick="ksAdsTab(\''+x[0]+'\')">'+x[1]+'</button>'; }).join('');
  if(adsTab==='watch') adsDrawWatch(b); else if(adsTab==='advertise') adsDrawForm(b); else adsDrawMine(b);
}
W.ksAdsTab=function(x){ adsTab=x; adsDraw(); };
function adsDrawWatch(b){
  var r=R(); if(!r) return;
  var n=Object.keys(adsSeen).length;
  var head=(W.ksAdsLive()?'':'<div class="kp-note">Preview: the Ad panel is switched off for everyone except admins.</div>')
    +'<div class="kp-note" style="text-align:center">Watch ads to earn rewards. Rewards are coming soon, and every ad you finish is already counted.<div class="kp-count">'+n+'</div>ads watched</div>';
  b.innerHTML=head+'<p class="kp-sub">Loading ads…</p>';
  var go=function(list){
    var h=head;
    if(!list.length) h+='<p class="kp-sub" style="text-align:center">No ads right now. Check back soon.</p>';
    list.forEach(function(a){
      h+='<div class="kp-ad">'+(a.img&&/^data:image\//.test(a.img)?'<img alt="" src="'+esc(a.img)+'">':'')+'<div class="in"><div class="kp-brand">'+esc(a.brand)+'</div><h4>'+esc(a.title)+'</h4>'+(a.body?'<p>'+esc(a.body)+'</p>':'')
        +(adsSeen[a.id]?'<span class="kp-pill ok">Watched ✓</span>':'<button class="btn btn-primary" style="width:100%" onclick="ksAdsWatch(\''+esc(a.id)+'\')">Watch (10 s)</button>')+'</div></div>';
    });
    b.innerHTML=h;
  };
  if(adsCache) return go(adsCache);
  r.getDocs(r.query(r.collection(r.db,'ads'),r.where('status','==','approved'),r.limit(40))).then(function(s){
    adsCache=[]; s.forEach(function(d){ var x=d.data(); x.id=d.id; adsCache.push(x); }); go(adsCache);
  }).catch(function(){ b.innerHTML=head+'<p class="kp-sub">Could not load ads. Please try again.</p>'; });
}
W.ksAdsWatch=function(id){
  var a=(adsCache||[]).filter(function(x){ return x.id===id; })[0], r=R(), u=me(); if(!a||!r||!u) return;
  var left=10, claimed=false;
  var o=overlay('<div class="kp-brand">'+esc(a.brand)+'</div><h3>'+esc(a.title)+'</h3>'+(a.img&&/^data:image\//.test(a.img)?'<img alt="" style="width:100%;border-radius:12px;max-height:240px;object-fit:cover;margin:6px 0" src="'+esc(a.img)+'">':'')
    +(a.body?'<p class="kp-sub">'+esc(a.body)+'</p>':'')+'<div class="kp-row"><button class="btn btn-primary" id="kpClaim" disabled>Keep watching… 10</button></div>'
    +(/^https:\/\//.test(a.link||'')?'<div style="text-align:center"><a class="kp-link" id="kpVisit" href="'+esc(a.link)+'" target="_blank" rel="noopener noreferrer nofollow">Visit '+esc(a.brand)+'</a></div>':'')
    +'<div style="text-align:center"><button class="kp-link" id="kpCloseAd">Close</button></div>','ksAdWatchOv');
  var btn=o.querySelector('#kpClaim');
  var tm=setInterval(function(){
    if(!document.getElementById('ksAdWatchOv')){ clearInterval(tm); return; }
    if(document.hidden) return;            /* the clock only runs while this screen is actually in view */
    left--; if(left>0){ btn.textContent='Keep watching… '+left; return; }
    clearInterval(tm); btn.disabled=false; btn.textContent='Done: count this ad';
  },1000);
  o.querySelector('#kpCloseAd').onclick=function(){ clearInterval(tm); o.remove(); };
  btn.onclick=function(){
    if(claimed||left>0) return; claimed=true; btn.disabled=true;
    r.setDoc(r.doc(r.db,'adViews',u.uid+'_'+id),{uid:u.uid,adId:id,createdAt:r.serverTimestamp()}).then(function(){
      adsSeen[id]=true; o.remove(); adsDraw();
    }).catch(function(){ claimed=false; btn.disabled=false; alertMsg('Could not count this ad. Please try again.'); });
  };
};
function adsDrawForm(b){
  b.innerHTML='<div class="kp-note">Promote your business or project here. Every ad is reviewed by the Alio team before it is shown. Payments are not part of this version.</div>'
   +'<label class="field-label">Brand or company</label><input class="ks-input" id="adBrand" maxlength="60" placeholder="e.g. Sunrise Bakery">'
   +'<label class="field-label" style="margin-top:12px">Headline</label><input class="ks-input" id="adTitle" maxlength="80" placeholder="A short, clear headline">'
   +'<label class="field-label" style="margin-top:12px">Description (optional)</label><textarea class="ks-input" id="adBody" rows="3" maxlength="300" style="resize:vertical"></textarea>'
   +'<label class="field-label" style="margin-top:12px">Link (must start with https://)</label><input class="ks-input" id="adLink" maxlength="300" inputmode="url" placeholder="https://example.com">'
   +'<label class="field-label" style="margin-top:12px">Image (optional)</label><input type="file" id="adImg" accept="image/jpeg,image/png,image/webp" class="ks-input" style="padding:10px"><div id="adImgInfo" class="kp-sub" style="margin-top:6px"></div>'
   +'<button class="btn btn-primary" style="width:100%;margin-top:14px" id="adSend">Submit for review</button><div id="adMsg" class="kp-sub" style="margin-top:10px"></div>';
  var data='';
  document.getElementById('adImg').onchange=function(e){
    var f=e.target.files&&e.target.files[0], info=document.getElementById('adImgInfo'); data=''; if(!f) return;
    adsCompress(f).then(function(d){ data=d; info.textContent='Image ready ('+Math.round(d.length/1024)+' KB).'; }).catch(function(){ info.textContent='That image could not be used. Try a different one.'; });
  };
  document.getElementById('adSend').onclick=function(){
    var r=R(), u=me(), m=document.getElementById('adMsg'); if(!r||!u||adsBusy) return;
    var brand=document.getElementById('adBrand').value.trim(), title=document.getElementById('adTitle').value.trim(), body=document.getElementById('adBody').value.trim(), link=document.getElementById('adLink').value.trim();
    if(!brand||!title){ m.textContent='Please add a brand and a headline.'; return; }
    if(!/^https:\/\/[^\s]+\.[^\s]+$/.test(link)){ m.textContent='Please add a valid link that starts with https://'; return; }
    adsBusy=true; m.textContent='Submitting…';
    r.addDoc(r.collection(r.db,'ads'),{uid:u.uid,brand:brand,title:title,body:body,link:link,img:data,status:'pending',createdAt:r.serverTimestamp()}).then(function(){
      adsBusy=false; adsMine=null; adsTab='mine'; adsDraw();
    }).catch(function(){ adsBusy=false; m.textContent='Could not submit. Check your connection and try again.'; });
  };
}
function adsCompress(file){
  return new Promise(function(res,rej){
    var fr=new FileReader(); fr.onerror=rej;
    fr.onload=function(){ var im=new Image(); im.onerror=rej; im.onload=function(){
      var s=Math.min(1,720/Math.max(im.width,im.height)), w=Math.max(1,Math.round(im.width*s)), h=Math.max(1,Math.round(im.height*s));
      var c=document.createElement('canvas'); c.width=w; c.height=h; var x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,w,h); x.drawImage(im,0,0,w,h);
      var q=.8, d=c.toDataURL('image/jpeg',q); while(d.length>200000&&q>.3){ q-=.1; d=c.toDataURL('image/jpeg',q); }
      d.length>240000?rej(new Error('big')):res(d);
    }; im.src=fr.result; };
    fr.readAsDataURL(file);
  });
}
function adsDrawMine(b){
  var r=R(), u=me(); if(!r||!u) return;
  var go=function(list){
    var h='';
    if(!list.length) h='<p class="kp-sub" style="text-align:center">You have not submitted any ads yet.</p>';
    list.forEach(function(a){
      var pill=a.status==='approved'?'<span class="kp-pill ok">Live</span>':a.status==='rejected'?'<span class="kp-pill no">Not approved</span>':'<span class="kp-pill wait">In review</span>';
      h+='<div class="kp-ad"><div class="in"><div class="kp-brand">'+esc(a.brand)+' · '+pill+'</div><h4>'+esc(a.title)+'</h4><button class="kp-link" onclick="ksAdsDel(\''+esc(a.id)+'\')">Delete</button></div></div>';
    });
    b.innerHTML=h;
  };
  if(adsMine) return go(adsMine);
  b.innerHTML='<p class="kp-sub">Loading…</p>';
  r.getDocs(r.query(r.collection(r.db,'ads'),r.where('uid','==',u.uid),r.limit(30))).then(function(s){ adsMine=[]; s.forEach(function(d){ var x=d.data(); x.id=d.id; adsMine.push(x); }); go(adsMine); }).catch(function(){ b.innerHTML='<p class="kp-sub">Could not load your ads.</p>'; });
}
W.ksAdsDel=function(id){
  var r=R(); if(!r) return;
  ksAsk('Delete this ad?',function(){ r.deleteDoc(r.doc(r.db,'ads',id)).then(function(){ adsMine=null; adsCache=null; adsDraw(); }).catch(function(){ alertMsg('Could not delete.'); }); },{okText:'Delete',danger:true,title:'Delete ad'});
};
/* Admin: review queue */
var adminAdsFilter='pending';
W.renderAdminAdsPanel=function(el){
  var r=R(); if(!r||!isAdm()){ el.innerHTML='<p class="kp-sub">Only admins can review ads.</p>'; return; }
  el.innerHTML='<div class="kp-note">'+(W.ksAdsLive()?'The Ad panel is <b>ON</b> for everyone.':'The Ad panel is <b>OFF</b>. Switch on “Ad panel (master switch)” in Feature Flags to open it to everyone. Only admins can preview it.')+'</div><div id="adAdm"><p class="kp-sub">Loading…</p></div>';
  r.getDocs(r.query(r.collection(r.db,'ads'),r.orderBy('createdAt','desc'),r.limit(100))).then(function(s){
    var list=[]; s.forEach(function(d){ var x=d.data(); x.id=d.id; list.push(x); }); W.__ksAdList=list; adminAdsDraw();
  }).catch(function(){ document.getElementById('adAdm').innerHTML='<p class="kp-sub">Could not load ads.</p>'; });
};
function adminAdsDraw(){
  var box=document.getElementById('adAdm'); if(!box) return;
  var all=W.__ksAdList||[], list=all.filter(function(a){ return adminAdsFilter==='all'||a.status===adminAdsFilter; });
  var h='<div class="kp-tabs" style="padding:0 0 12px">'+['pending','approved','rejected','all'].map(function(f){ return '<button class="kp-tab'+(adminAdsFilter===f?' on':'')+'" onclick="ksAdminAdsFilter(\''+f+'\')">'+f[0].toUpperCase()+f.slice(1)+'</button>'; }).join('')+'</div>';
  if(!list.length) h+='<p class="kp-sub" style="text-align:center">Nothing here.</p>';
  list.forEach(function(a){
    h+='<div class="kp-ad">'+(a.img&&/^data:image\//.test(a.img)?'<img alt="" src="'+esc(a.img)+'">':'')+'<div class="in"><div class="kp-brand">'+esc(a.brand)+' · '+esc(a.status)+'</div><h4>'+esc(a.title)+'</h4>'+(a.body?'<p>'+esc(a.body)+'</p>':'')
     +'<p style="word-break:break-all">'+esc(a.link)+'</p><p style="font-size:12px">By '+esc(a.uid)+'</p>'
     +'<div class="kp-row" style="flex-wrap:wrap">'+(a.status!=='approved'?'<button class="btn btn-primary" onclick="ksAdminAdSet(\''+esc(a.id)+'\',\'approved\')">Approve</button>':'')
     +(a.status!=='rejected'?'<button class="btn" style="background:var(--surface2);color:inherit" onclick="ksAdminAdSet(\''+esc(a.id)+'\',\'rejected\')">Reject</button>':'')
     +'<button class="btn" style="background:var(--surface2);color:inherit" onclick="ksAdminAdViews(\''+esc(a.id)+'\',this)">Views</button>'
     +'<button class="btn" style="background:var(--surface2);color:#c0392b" onclick="ksAdminAdDel(\''+esc(a.id)+'\')">Delete</button></div></div></div>';
  });
  box.innerHTML=h;
}
W.ksAdminAdsFilter=function(f){ adminAdsFilter=f; adminAdsDraw(); };
W.ksAdminAdSet=function(id,status){
  var r=R(); if(!r||!isAdm()) return;
  r.updateDoc(r.doc(r.db,'ads',id),{status:status}).then(function(){ (W.__ksAdList||[]).forEach(function(a){ if(a.id===id) a.status=status; }); adsCache=null; adminAdsDraw(); }).catch(function(){ alertMsg('Could not update this ad.'); });
};
W.ksAdminAdDel=function(id){
  var r=R(); if(!r||!isAdm()) return;
  ksAsk('Delete this ad for good?',function(){ r.deleteDoc(r.doc(r.db,'ads',id)).then(function(){ W.__ksAdList=(W.__ksAdList||[]).filter(function(a){ return a.id!==id; }); adsCache=null; adminAdsDraw(); }).catch(function(){ alertMsg('Could not delete.'); }); },{okText:'Delete',danger:true,title:'Delete ad'});
};
W.ksAdminAdViews=function(id,btn){
  var r=R(); if(!r||!isAdm()) return; btn.disabled=true;
  r.getDocs(r.query(r.collection(r.db,'adViews'),r.where('adId','==',id),r.limit(1000))).then(function(s){ btn.disabled=false; btn.textContent=s.size+(s.size>=1000?'+':'')+' views'; }).catch(function(){ btn.disabled=false; btn.textContent='Error'; });
};
})();

/* ───────────── PDF tools that run fully in the browser: Sign, Redact, Compare ───────────── */
(function(){
var W=window;
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
var MY={sign:1,redact:1,compare:1};
try{ FEATURE_CATALOG[FEATURE_CATALOG.length-1].items.push(
  {key:'pdftool_sign',label:'PDF tool: Sign PDF',desc:'Add a drawn or typed signature to a PDF'},
  {key:'pdftool_redact',label:'PDF tool: Redact',desc:'Black out sensitive areas of a PDF'},
  {key:'pdftool_compare',label:'PDF tool: Compare',desc:'Compare the text of two PDFs'}); }catch(e){}
function mark(){ try{ PDF_TOOLS.forEach(function(t){ if(MY[t.id]){ t.impl=true; delete t.needs; } }); PDF_TOOLS.forEach(function(t){ if(t.id==='sign') t.desc='Add your signature to a PDF.'; if(t.id==='redact') t.desc='Black out sensitive areas for good.'; if(t.id==='compare') t.desc='See what changed between two PDFs.'; }); }catch(e){} }
mark();
var orig=W.renderPdfWorkspace;
W.renderPdfWorkspace=function(id){
  if(!MY[id]) return orig.apply(this,arguments);
  try{ ksLoadPdfLibs(); }catch(e){}
  try{ pdfTeardown(); }catch(e){}
  var tool=PDF_TOOLS.find(function(t){ return t.id===id; }); if(!tool) return orig.apply(this,arguments);
  try{ pdfCurrentToolId=id; }catch(e){}
  var paused=false; try{ paused=isPdfToolBlocked(id); }catch(e){}
  appEl.innerHTML='<div class="page-wrap pdf-page-wrap"><div class="back-row"><button class="back-btn" onclick="renderPdfTools()">← All PDF Tools</button></div>'
   +'<div class="page-header"><div><div class="section-label">'+tool.icon+' '+esc(tool.name)+'</div><h2 style="font-size:1.3rem">'+esc(tool.desc)+'</h2></div></div>'
   +'<div class="inner-card" id="kxBox">'+(paused?pdfPausedHtml(tool):'')+'</div></div>';
  if(!paused) T[id](document.getElementById('kxBox'));
};
function libs(){ return (W.ksLoadPdfLibs?W.ksLoadPdfLibs():Promise.resolve(false)).then(function(ok){
  var p=W.pdfjsLib; if(!ok||!p||!W.PDFLib) throw new Error('lib');
  if(!p.__kpw){ p.__kpw=1; try{ p.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob(["importScripts('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js');"],{type:'text/javascript'})); }catch(e){} }
  return true; }); }
function readBuf(f){ return new Promise(function(res,rej){ var r=new FileReader(); r.onload=function(){ res(r.result); }; r.onerror=rej; r.readAsArrayBuffer(f); }); }
function openDoc(f){ return libs().then(function(){ return readBuf(f); }).then(function(b){ return W.pdfjsLib.getDocument({data:new Uint8Array(b.slice(0))}).promise.then(function(d){ return {pdf:d,buf:b}; }); }); }
function drawPage(pdf,n,cv,maxW){
  return pdf.getPage(n).then(function(pg){
    var v1=pg.getViewport({scale:1}), s=Math.min(2,maxW/v1.width), v=pg.getViewport({scale:s});
    cv.width=Math.floor(v.width); cv.height=Math.floor(v.height);
    return pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise.then(function(){ return {w:v1.width,h:v1.height}; });
  });
}
function save(bytes,name){ var b=new Blob([bytes],{type:'application/pdf'}), a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },3000); }
function msg(el,t,bad){ el.innerHTML='<div style="padding:10px 12px;border-radius:10px;background:var(--surface2);font-size:13px;'+(bad?'color:#c0392b':'')+'">'+t+'</div>'; }
var BT='style="padding:10px 14px;border-radius:12px;border:1.5px solid var(--border);background:transparent;color:inherit;font:600 13px inherit;font-family:inherit;cursor:pointer"';
var T={};

/* ── SIGN ── */
T.sign=function(box){
  var S={pdf:null,buf:null,page:1,sig:null,pos:null,pw:0,ph:0,mode:'draw'};
  box.innerHTML='<input type="file" id="kxF" accept=".pdf,application/pdf" class="ks-input" style="padding:10px"><p style="color:var(--muted);font-size:12px;margin:6px 0 0">Your file never leaves your device. This adds a visual signature; it is not a certified digital signature.</p><div id="kxW"></div>';
  document.getElementById('kxF').onchange=function(e){ var f=e.target.files[0]; if(!f) return; var w=document.getElementById('kxW'); msg(w,'Opening…');
    openDoc(f).then(function(o){ S.pdf=o.pdf; S.buf=o.buf; S.page=1; S.pos=null; ui(); }).catch(function(){ msg(w,'That file could not be opened. Is it a valid, unlocked PDF?',true); }); };
  function ui(){
    var w=document.getElementById('kxW'), n=S.pdf.numPages;
    w.innerHTML='<h4 style="margin:16px 0 6px;font-size:14px">1. Make your signature</h4>'
     +'<div style="display:flex;gap:8px;margin-bottom:8px"><button id="kxMd" '+BT+'>✍️ Draw</button><button id="kxMt" '+BT+'>⌨️ Type</button></div>'
     +'<div id="kxSigBox"></div>'
     +'<h4 style="margin:16px 0 6px;font-size:14px">2. Tap the page where it should go</h4>'
     +'<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><button id="kxPv" '+BT+'>←</button><span style="font-size:13px" id="kxPn"></span><button id="kxNx" '+BT+'>→</button><label style="margin-left:auto;font-size:12px;color:var(--muted)">Size <input type="range" id="kxSz" min="10" max="60" value="30"></label></div>'
     +'<div style="position:relative;max-width:100%;overflow:auto;border:1px solid var(--border);border-radius:10px"><canvas id="kxCv" style="display:block;max-width:100%;cursor:crosshair"></canvas><div id="kxMk" style="position:absolute;pointer-events:none;border:2px dashed #2f7cf6;display:none"></div></div>'
     +'<button class="btn btn-primary" id="kxGo" style="margin-top:14px;width:100%">Add signature &amp; download</button><div id="kxMsg" style="margin-top:10px"></div>';
    document.getElementById('kxMd').onclick=function(){ S.mode='draw'; sigUi(); };
    document.getElementById('kxMt').onclick=function(){ S.mode='type'; sigUi(); };
    document.getElementById('kxPv').onclick=function(){ if(S.page>1){ S.page--; S.pos=null; show(); } };
    document.getElementById('kxNx').onclick=function(){ if(S.page<n){ S.page++; S.pos=null; show(); } };
    document.getElementById('kxSz').oninput=function(){ mk(); };
    var cv=document.getElementById('kxCv');
    cv.onclick=function(e){ var r=cv.getBoundingClientRect(); S.pos={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}; mk(); };
    document.getElementById('kxGo').onclick=apply;
    sigUi(); show();
  }
  function sigUi(){
    var b=document.getElementById('kxSigBox');
    if(S.mode==='draw'){
      b.innerHTML='<canvas id="kxSg" width="600" height="200" style="width:100%;max-width:360px;height:auto;aspect-ratio:3/1;border:1.5px dashed var(--border);border-radius:12px;touch-action:none;background:#fff"></canvas><div><button '+BT+' id="kxClr" style="margin-top:6px">Clear</button></div>';
      var c=document.getElementById('kxSg'), x=c.getContext('2d'), d=false; x.lineWidth=5; x.lineCap='round'; x.lineJoin='round'; x.strokeStyle='#111'; S.sig=null;
      function pt(e){ var r=c.getBoundingClientRect(); return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]; }
      c.onpointerdown=function(e){ d=true; var p=pt(e); x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(p[0]+.1,p[1]+.1); x.stroke(); try{ c.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); };
      c.onpointermove=function(e){ if(!d) return; var p=pt(e); x.lineTo(p[0],p[1]); x.stroke(); e.preventDefault(); };
      c.onpointerup=c.onpointercancel=function(){ d=false; S.sig=c; mk(); };
      document.getElementById('kxClr').onclick=function(){ x.clearRect(0,0,c.width,c.height); S.sig=null; mk(); };
    } else {
      b.innerHTML='<input class="ks-input" id="kxTx" maxlength="40" placeholder="Type your name" style="max-width:360px"><canvas id="kxSg" width="600" height="200" style="display:block;width:100%;max-width:360px;height:auto;aspect-ratio:3/1;margin-top:8px;border:1.5px dashed var(--border);border-radius:12px;background:#fff"></canvas>';
      var tx=document.getElementById('kxTx'), c2=document.getElementById('kxSg');
      tx.oninput=function(){ var x=c2.getContext('2d'); x.clearRect(0,0,600,200); var t=tx.value.trim(); if(!t){ S.sig=null; mk(); return; } var sz=110; x.fillStyle='#111'; x.textBaseline='middle'; do{ x.font='italic '+sz+'px "Segoe Script","Brush Script MT","Snell Roundhand",cursive'; sz-=6; }while(x.measureText(t).width>570&&sz>24); x.fillText(t,14,104); S.sig=c2; mk(); };
      S.sig=null;
    }
  }
  function show(){
    var cv=document.getElementById('kxCv'); document.getElementById('kxPn').textContent='Page '+S.page+' of '+S.pdf.numPages;
    drawPage(S.pdf,S.page,cv,720).then(function(d){ S.pw=d.w; S.ph=d.h; mk(); });
  }
  function mk(){
    var m=document.getElementById('kxMk'), cv=document.getElementById('kxCv'); if(!m||!cv) return;
    if(!S.pos||!S.sig){ m.style.display='none'; return; }
    var r=cv.getBoundingClientRect(), w=r.width*(+document.getElementById('kxSz').value/100), h=w/3;
    m.style.display='block'; m.style.width=w+'px'; m.style.height=h+'px'; m.style.left=(S.pos.x*r.width-w/2)+'px'; m.style.top=(S.pos.y*r.height-h/2)+'px';
  }
  function apply(){
    var out=document.getElementById('kxMsg');
    if(!S.sig){ msg(out,'Create your signature first.',true); return; }
    if(!S.pos){ msg(out,'Tap the page to choose where the signature goes.',true); return; }
    msg(out,'Adding signature…');
    var url=S.sig.toDataURL('image/png'), PL=W.PDFLib;
    PL.PDFDocument.load(S.buf,{ignoreEncryption:false}).then(function(doc){
      return doc.embedPng(url).then(function(img){
        var pg=doc.getPage(S.page-1), sz=pg.getSize(), w=sz.width*(+document.getElementById('kxSz').value/100), h=w/3;
        pg.drawImage(img,{x:S.pos.x*sz.width-w/2,y:sz.height-S.pos.y*sz.height-h/2,width:w,height:h});
        return doc.save();
      });
    }).then(function(bytes){ save(bytes,'signed.pdf'); msg(out,'✅ Done. Your signed PDF was downloaded.'); }).catch(function(){ msg(out,'Could not sign this PDF. It may be protected or damaged.',true); });
  }
};

/* ── REDACT (flattens every page to an image so hidden text is truly gone) ── */
T.redact=function(box){
  var S={pdf:null,page:1,boxes:{},pw:1,ph:1};
  box.innerHTML='<input type="file" id="kxF" accept=".pdf,application/pdf" class="ks-input" style="padding:10px"><p style="color:var(--muted);font-size:12px;margin:6px 0 0">Draw boxes over what you want hidden. When you save, every page is turned into a picture, so the covered text cannot be recovered. The result is no longer searchable. Works on your device only.</p><div id="kxW"></div>';
  document.getElementById('kxF').onchange=function(e){ var f=e.target.files[0]; if(!f) return; var w=document.getElementById('kxW'); msg(w,'Opening…');
    openDoc(f).then(function(o){ if(o.pdf.numPages>40){ msg(w,'Please use a PDF with 40 pages or fewer for redaction.',true); return; } S.pdf=o.pdf; S.page=1; S.boxes={}; ui(); }).catch(function(){ msg(w,'That file could not be opened. Is it a valid, unlocked PDF?',true); }); };
  function ui(){
    var w=document.getElementById('kxW'), n=S.pdf.numPages;
    w.innerHTML='<div style="display:flex;gap:8px;align-items:center;margin:14px 0 8px"><button id="kxPv" '+BT+'>←</button><span style="font-size:13px" id="kxPn"></span><button id="kxNx" '+BT+'>→</button><button id="kxUn" '+BT+' style="margin-left:auto">Undo box</button></div>'
     +'<div style="position:relative;max-width:100%;overflow:auto;border:1px solid var(--border);border-radius:10px"><canvas id="kxCv" style="display:block;max-width:100%;touch-action:none;cursor:crosshair"></canvas><canvas id="kxOv" style="position:absolute;left:0;top:0;pointer-events:none"></canvas></div>'
     +'<button class="btn btn-primary" id="kxGo" style="margin-top:14px;width:100%">Redact &amp; download</button><div id="kxMsg" style="margin-top:10px"></div>';
    document.getElementById('kxPv').onclick=function(){ if(S.page>1){ S.page--; show(); } };
    document.getElementById('kxNx').onclick=function(){ if(S.page<n){ S.page++; show(); } };
    document.getElementById('kxUn').onclick=function(){ var a=S.boxes[S.page]; if(a&&a.length){ a.pop(); paint(); } };
    var cv=document.getElementById('kxCv'), st=null, cur=null;
    function p(e){ var r=cv.getBoundingClientRect(); return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))]; }
    cv.onpointerdown=function(e){ st=p(e); cur=null; try{ cv.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); };
    cv.onpointermove=function(e){ if(!st) return; var q=p(e); cur=[Math.min(st[0],q[0]),Math.min(st[1],q[1]),Math.abs(q[0]-st[0]),Math.abs(q[1]-st[1])]; paint(cur); e.preventDefault(); };
    cv.onpointerup=cv.onpointercancel=function(){ if(st&&cur&&cur[2]>.005&&cur[3]>.005){ (S.boxes[S.page]=S.boxes[S.page]||[]).push(cur); } st=null; cur=null; paint(); };
    document.getElementById('kxGo').onclick=apply; show();
  }
  function show(){ var cv=document.getElementById('kxCv'); document.getElementById('kxPn').textContent='Page '+S.page+' of '+S.pdf.numPages;
    drawPage(S.pdf,S.page,cv,720).then(function(){ paint(); }); }
  function paint(cur){
    var cv=document.getElementById('kxCv'), ov=document.getElementById('kxOv'); if(!cv||!ov) return;
    ov.width=cv.width; ov.height=cv.height; ov.style.width=cv.getBoundingClientRect().width+'px'; ov.style.height=cv.getBoundingClientRect().height+'px';
    var x=ov.getContext('2d'); x.fillStyle='rgba(0,0,0,.82)'; (S.boxes[S.page]||[]).forEach(function(b){ x.fillRect(b[0]*ov.width,b[1]*ov.height,b[2]*ov.width,b[3]*ov.height); });
    if(cur){ x.fillStyle='rgba(220,40,40,.45)'; x.fillRect(cur[0]*ov.width,cur[1]*ov.height,cur[2]*ov.width,cur[3]*ov.height); }
  }
  function apply(){
    var out=document.getElementById('kxMsg'), total=0; Object.keys(S.boxes).forEach(function(k){ total+=S.boxes[k].length; });
    if(!total){ msg(out,'Draw at least one box over something you want to hide.',true); return; }
    var PL=W.PDFLib, n=S.pdf.numPages, i=1;
    PL.PDFDocument.create().then(function(doc){
      function next(){
        if(i>n) return doc.save();
        msg(out,'Redacting page '+i+' of '+n+'…');
        var c=document.createElement('canvas');
        return S.pdf.getPage(i).then(function(pg){
          var v1=pg.getViewport({scale:1}), s=Math.min(2.2,2000/Math.max(v1.width,v1.height)), v=pg.getViewport({scale:s});
          c.width=Math.floor(v.width); c.height=Math.floor(v.height);
          var x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
          return pg.render({canvasContext:x,viewport:v}).promise.then(function(){
            x.fillStyle='#000'; (S.boxes[i]||[]).forEach(function(b){ x.fillRect(Math.floor(b[0]*c.width)-1,Math.floor(b[1]*c.height)-1,Math.ceil(b[2]*c.width)+2,Math.ceil(b[3]*c.height)+2); });
            return doc.embedJpg(c.toDataURL('image/jpeg',.9));
          }).then(function(img){ var p=doc.addPage([v1.width,v1.height]); p.drawImage(img,{x:0,y:0,width:v1.width,height:v1.height}); i++; });
        }).then(next);
      }
      return next();
    }).then(function(bytes){ save(bytes,'redacted.pdf'); msg(out,'✅ Done. Redacted PDF downloaded. Open it and check every covered area before sharing.'); }).catch(function(){ msg(out,'Could not redact this PDF.',true); });
  }
};

/* ── COMPARE (text of two PDFs, line by line) ── */
T.compare=function(box){
  box.innerHTML='<label class="field-label">First PDF (original)</label><input type="file" id="kxA" accept=".pdf,application/pdf" class="ks-input" style="padding:10px">'
   +'<label class="field-label" style="margin-top:12px">Second PDF (changed)</label><input type="file" id="kxB" accept=".pdf,application/pdf" class="ks-input" style="padding:10px">'
   +'<p style="color:var(--muted);font-size:12px;margin:8px 0 0">Compares the text only (not images or layout). Scanned PDFs have no text to compare. Your files stay on your device.</p>'
   +'<button class="btn btn-primary" id="kxGo" style="margin-top:14px;width:100%">Compare</button><div id="kxMsg" style="margin-top:12px"></div>';
  function lines(f){
    return openDoc(f).then(function(o){ var all=[],n=o.pdf.numPages,i=1;
      function nx(){ if(i>n) return all; var pn=i++; return o.pdf.getPage(pn).then(function(pg){ return pg.getTextContent(); }).then(function(tc){
        var cur='',y=null; tc.items.forEach(function(it){ var yy=it.transform?Math.round(it.transform[5]):0; if(y!==null&&Math.abs(yy-y)>3){ if(cur.trim()) all.push({p:pn,t:cur.trim().replace(/\s+/g,' ')}); cur=''; } y=yy; cur+=it.str+(it.hasEOL?' ':''); });
        if(cur.trim()) all.push({p:pn,t:cur.trim().replace(/\s+/g,' ')}); return nx(); }); }
      return nx(); });
  }
  function diff(a,b){
    var n=a.length,m=b.length,dp=[],i,j; for(i=0;i<=n;i++){ dp.push(new Uint16Array(m+1)); }
    for(i=n-1;i>=0;i--) for(j=m-1;j>=0;j--) dp[i][j]=a[i].t===b[j].t?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
    var out=[]; i=0; j=0;
    while(i<n&&j<m){ if(a[i].t===b[j].t){ i++; j++; } else if(dp[i+1][j]>=dp[i][j+1]){ out.push({k:'-',p:a[i].p,t:a[i].t}); i++; } else { out.push({k:'+',p:b[j].p,t:b[j].t}); j++; } }
    while(i<n){ out.push({k:'-',p:a[i].p,t:a[i].t}); i++; } while(j<m){ out.push({k:'+',p:b[j].p,t:b[j].t}); j++; }
    return out;
  }
  document.getElementById('kxGo').onclick=function(){
    var fa=document.getElementById('kxA').files[0], fb=document.getElementById('kxB').files[0], out=document.getElementById('kxMsg');
    if(!fa||!fb){ msg(out,'Choose both PDFs first.',true); return; }
    msg(out,'Reading both files…');
    Promise.all([lines(fa),lines(fb)]).then(function(r){
      if(r[0].length>2500||r[1].length>2500){ msg(out,'These PDFs are too long to compare here. Try fewer pages.',true); return; }
      if(!r[0].length&&!r[1].length){ msg(out,'Neither PDF has readable text (they may be scans).',true); return; }
      var d=diff(r[0],r[1]);
      if(!d.length){ msg(out,'✅ No text differences found.'); return; }
      var add=d.filter(function(x){ return x.k==='+'; }).length, rem=d.length-add;
      var h='<div style="padding:10px 12px;border-radius:10px;background:var(--surface2);font-size:13px;margin-bottom:10px"><b>'+d.length+'</b> differences: <span style="color:#1a7f45">'+add+' added</span>, <span style="color:#c0392b">'+rem+' removed</span></div>';
      d.slice(0,400).forEach(function(x){ h+='<div style="padding:7px 10px;margin:4px 0;border-radius:8px;font-size:13px;line-height:1.45;word-break:break-word;background:'+(x.k==='+'?'rgba(40,160,90,.14)':'rgba(220,60,60,.14)')+'"><span style="font-weight:700;margin-right:6px">'+(x.k==='+'?'+':'−')+'</span><span style="opacity:.6;font-size:11px;margin-right:6px">'+(x.k==='+'?'second':'first')+' · p.'+x.p+'</span>'+esc(x.t)+'</div>'; });
      if(d.length>400) h+='<p style="font-size:12px;color:var(--muted)">Showing the first 400 differences.</p>';
      out.innerHTML=h;
    }).catch(function(){ msg(out,'One of the files could not be read. Are both valid, unlocked PDFs?',true); });
  };
};
})();

/* ───────────── Staff desk PIN (sub admins) + admin "Sub admins" manager ─────────────
   Each sub admin sets their own PIN/password the first time. Only a salted PBKDF2 hash is stored (subSecurity/{uid}),
   so nobody, admins included, can read it back; admins can reset it. 5 wrong tries in a row removes the sub admin access.
   Note: like the admin PIN, this is a screen lock for the app. It is not a server-side lock. */
(function(){
var W=window;
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function R(){ return W.KSFirebase&&W.KSFirebase.raw; }
function hex(b){ return Array.prototype.map.call(new Uint8Array(b),function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); }
function unhex(h){ var a=new Uint8Array(h.length/2); for(var i=0;i<a.length;i++) a[i]=parseInt(h.substr(i*2,2),16); return a; }
function hashPin(pin,saltHex){
  var enc=new TextEncoder();
  return crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']).then(function(k){
    return crypto.subtle.deriveBits({name:'PBKDF2',salt:unhex(saltHex),iterations:150000,hash:'SHA-256'},k,256); }).then(hex);
}
function shell(inner){ appEl.innerHTML='<section class="admin-pin-shell" id="ksSubShell">'+inner+'</section>'; }
function msg(t,bad){ var e=document.getElementById('ksSubMsg'); if(e){ e.textContent=t; e.style.color=bad?'#FF5A5A':'var(--muted)'; } }
var T0=new Date('2000-01-01T00:00:00Z');
function noteHTML(){ return '<ul style="text-align:left;font-size:13px;color:var(--muted);line-height:1.55;margin:0 0 14px;padding-left:18px">'
  +'<li>You enter it every time you open the Staff desk, and again after 20 minutes. Each browser tab asks separately.</li>'
  +'<li><b>Wrong tries are limited.</b> 3 wrong in a row pauses you for 5 minutes. One more wrong try pauses you for 20 minutes. One more after that removes your sub admin access.</li>'
  +'<li>Forgot it? Ask an admin to reset it. Admins cannot read your PIN, they can only reset it.</li></ul>'; }
function ms(x){ return x&&x.toMillis?x.toMillis():(x&&x.toDate?x.toDate().getTime():0); }
W.ksSubGate=function(){
  var r=R(), u=(typeof currentUser!=='undefined')?currentUser:null;
  if(!r||!u){ shell('<p style="color:var(--muted)">Connecting…</p>'); setTimeout(function(){ if(curPage==='admin') renderAdmin(); },600); return; }
  shell('<p style="color:var(--muted)">Checking your security settings…</p>');
  r.getDoc(r.doc(r.db,'subSecurity',u.uid)).then(function(s){
    if(!s.exists()) return drawSetup(u);
    var d=s.data();
    if((d.n||0)>=5) return revoked(u);
    if(ms(d.lockUntil)>Date.now()) return drawLocked(u,d);
    drawEnter(u,d);
  }).catch(function(){ shell('<div class="admin-pin-icon">⚠️</div><p style="color:var(--muted);margin-bottom:16px">Could not reach the database.</p><button class="btn btn-secondary" onclick="ksSubGate()">Retry</button>'); });
};
function revoked(u){
  var r=R(); try{ r.deleteDoc(r.doc(r.db,'subAdmins',u.uid)).catch(function(){}); }catch(e){}
  shell('<div class="admin-pin-icon">🚫</div><h2 class="section-title" style="margin-bottom:8px">Sub admin access removed</h2>'
   +'<p style="color:var(--muted);line-height:1.6;margin:0 0 16px">Your sub admin access was automatically removed because the PIN or password was entered wrong 5 times.<br><br>For more information, or if you think this was a mistake, please contact the Alio admins.</p>'
   +'<button class="btn btn-secondary" onclick="go(\'home\')">← Back home</button>');
}
function drawSetup(u){
  shell('<div class="admin-pin-icon">🛡️</div><h2 class="section-title" style="margin-bottom:8px">Set your Staff desk PIN</h2>'
   +'<p style="color:var(--muted);font-size:13.5px;margin:0 0 12px">Choose a PIN or password (at least 6 characters) that only you know.</p>'+noteHTML()
   +'<input class="ks-input" id="ksSubP1" type="password" autocomplete="new-password" placeholder="New PIN or password" style="margin-bottom:8px">'
   +'<input class="ks-input" id="ksSubP2" type="password" autocomplete="new-password" placeholder="Repeat it">'
   +'<button class="btn btn-primary" id="ksSubGo" style="width:100%;margin-top:12px">Save and open Staff desk</button><p id="ksSubMsg" style="font-size:13px;margin-top:10px"></p>'
   +'<button class="btn btn-ghost" style="margin-top:6px" onclick="go(\'home\')">← Back home</button>');
  var go=document.getElementById('ksSubGo');
  go.onclick=function(){
    var a=document.getElementById('ksSubP1').value, b=document.getElementById('ksSubP2').value;
    if(a.length<6){ msg('Use at least 6 characters.',true); return; }
    if(a!==b){ msg('The two entries do not match.',true); return; }
    go.disabled=true; msg('Saving…');
    var salt=hex(crypto.getRandomValues(new Uint8Array(16))), r=R();
    hashPin(a,salt).then(function(h){
      var bt=r.writeBatch(r.db);
      bt.set(r.doc(r.db,'subSecret',u.uid),{h:h});
      bt.set(r.doc(r.db,'subSecurity',u.uid),{s:salt,n:0,lockUntil:T0,unlockedUntil:T0,at:r.serverTimestamp()});
      return bt.commit();
    }).then(function(){ return attempt(u,{s:salt,n:0},a); })
     .catch(function(){ go.disabled=false; msg('Could not save. Check your connection and try again.',true); });
  };
}
function tip(n){
  if(n>=4) return '<b style="color:#FF5A5A">Final try. A wrong PIN now removes your sub admin access.</b>';
  if(n===3) return '<b style="color:#FF5A5A">A wrong PIN now locks you for 20 minutes.</b>';
  if(n>0) return '<b style="color:#FF5A5A">'+(3-n)+' '+((3-n)===1?'try':'tries')+' left before a 5-minute pause.</b>';
  return '';
}
function drawEnter(u,d){
  var n=d.n||0;
  shell('<div class="admin-pin-icon">🔒</div><h2 class="section-title" style="margin-bottom:8px">Staff desk</h2>'
   +'<p style="color:var(--muted);font-size:13.5px;margin:0 0 12px">Enter your PIN or password. '+tip(n)+'</p>'
   +'<input class="ks-input" id="ksSubP1" type="password" autocomplete="current-password" placeholder="PIN or password">'
   +'<button class="btn btn-primary" id="ksSubGo" style="width:100%;margin-top:12px">Unlock</button><p id="ksSubMsg" style="font-size:13px;margin-top:10px"></p>'
   +'<button class="btn btn-ghost" style="margin-top:6px" onclick="go(\'home\')">← Back home</button>');
  var inp=document.getElementById('ksSubP1'), go=document.getElementById('ksSubGo'), busy=false;
  setTimeout(function(){ try{ inp.focus(); }catch(e){} },50);
  function submit(){ if(busy||!inp.value) return; busy=true; go.disabled=true; msg('Checking…'); attempt(u,d,inp.value).catch(function(){ busy=false; go.disabled=false; msg('Something went wrong. Check your connection and your device clock, then try again.',true); }); }
  go.onclick=submit; inp.onkeydown=function(e){ if(e.key==='Enter') submit(); };
}
var lockTimer=null;
function drawLocked(u,d){
  var until=ms(d.lockUntil), n=d.n||0;
  shell('<div class="admin-pin-icon">⏳</div><h2 class="section-title" style="margin-bottom:8px">Staff desk paused</h2>'
   +'<p style="color:var(--muted);line-height:1.6;margin:0 0 10px">Too many wrong tries. You cannot enter your PIN until the timer ends.</p>'
   +'<div id="ksSubCd" style="font:700 34px Sora,sans-serif;margin:8px 0 12px"></div>'
   +'<p style="color:var(--muted);font-size:13px;margin:0 0 14px">'+(n>=4?'After this, you get one final try. A wrong PIN then removes your sub admin access.':'After this, you get one try. A wrong PIN then pauses you for 20 minutes.')+'</p>'
   +'<button class="btn btn-ghost" onclick="go(\'home\')">← Back home</button>');
  clearInterval(lockTimer);
  function tick(){ var el=document.getElementById('ksSubCd'); if(!el||curPage!=='admin'){ clearInterval(lockTimer); return; }
    var left=Math.max(0,until-Date.now()); if(left<=0){ clearInterval(lockTimer); ksSubGate(); return; }
    var m=Math.floor(left/60000), s=Math.floor(left/1000)%60; el.textContent=m+':'+(s<10?'0':'')+s; }
  tick(); lockTimer=setInterval(tick,500);
}
/* One try = a counted guess (written to the server in one batch) + an unlock request the server accepts only if the guess is right. */
function attempt(u,d,pin){
  var r=R();
  return hashPin(pin,d.s).then(function(k){
    var n=(d.n||0)+1, upd={n:n};
    if(n===3) upd.lockUntil=new Date(Date.now()+5.5*60000);
    if(n===4) upd.lockUntil=new Date(Date.now()+20.5*60000);
    var bt=r.writeBatch(r.db);
    bt.set(r.doc(r.db,'subGuess',u.uid),{g:k,gat:r.serverTimestamp()});
    bt.update(r.doc(r.db,'subSecurity',u.uid),upd);
    return bt.commit().then(function(){
      return r.updateDoc(r.doc(r.db,'subSecurity',u.uid),{n:0,lockUntil:T0,unlockedUntil:new Date(Date.now()+20*60000)}).then(function(){ return true; },function(){ return false; });
    });
  }).then(function(ok){
    if(ok){ adminMarkUnlocked(); renderAdmin(); return; }
    return r.getDoc(r.doc(r.db,'subSecurity',u.uid)).then(function(s){
      var d2=s.data()||{}; if((d2.n||0)>=5) return revoked(u);
      if(ms(d2.lockUntil)>Date.now()) return drawLocked(u,d2);
      drawEnter(u,d2); msg('That is not right.',true);
    });
  });
}

/* Admin: Sub admins manager */
W.renderAdminSubsPanel=function(el){
  var r=R(); if(!r||!communityIsAdmin()){ el.innerHTML='<p class="admin-empty">Only admins can manage sub admins.</p>'; return; }
  el.innerHTML='<div class="admin-card"><div class="admin-card-head"><h3>🛡️ Sub admins</h3><button class="btn btn-ghost" style="padding:6px 12px;font-size:12px" onclick="adminRenderPanel()">🔄 Refresh</button></div>'
   +'<p style="font-size:13px;color:var(--sub);line-height:1.55;margin:8px 0 14px">To add one, open <b>Users</b>, pick a person and tap <b>Make sub admin</b>. Every sub admin sets their own PIN the first time they open the Staff desk. You cannot read their PIN (only a scrambled version is stored), but you can reset it or remove their access.</p><div id="ksSubList"><p class="admin-empty">Loading…</p></div></div>';
  r.getDocs(r.collection(r.db,'subAdmins')).then(function(s){
    var ids=[]; s.forEach(function(d){ ids.push(d.id); });
    return Promise.all(ids.map(function(id){ return r.getDoc(r.doc(r.db,'subSecurity',id)).then(function(x){ return {id:id,sec:x.exists()?x.data():null}; }).catch(function(){ return {id:id,sec:null}; }); }));
  }).then(function(list){
    var box=document.getElementById('ksSubList'); if(!box) return;
    if(!list.length){ box.innerHTML='<p class="admin-empty">No sub admins yet.</p>'; return; }
    box.innerHTML=list.map(function(x){
      var p=adminPerson(x.id), sec=x.sec, n=sec?(sec.n||0):0;
      var lk=sec&&ms(sec.lockUntil)>Date.now();
      var st=!sec?'<span style="color:#e8a317">⏳ PIN not set yet</span>':(n>=5?'<span style="color:#FF5A5A">🚫 Locked out (5 wrong tries)</span>':(lk?'<span style="color:#FF5A5A">⏳ Paused after '+n+' wrong tries</span>':(n?'<span style="color:#e8a317">🔒 PIN set · '+n+' wrong '+(n===1?'try':'tries')+'</span>':'<span style="color:#2fbf71">✅ PIN set</span>')));
      var when=sec&&sec.at&&sec.at.toDate?(' · set '+sec.at.toDate().toLocaleDateString()):'';
      return '<div class="ks-chat-row" style="cursor:default;align-items:center">'+adminAvatarHTML(p,42)
        +'<div style="min-width:0;flex:1"><div style="font-weight:700;word-break:break-word">'+esc(p.name)+'</div><div style="font-size:12.5px;color:var(--sub)">'+st+esc(when)+'</div></div>'
        +'<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">'
        +'<button class="btn btn-ghost" style="padding:6px 10px;font-size:12px" onclick="ksSubOpen(\''+esc(x.id)+'\')">Profile</button>'
        +(sec?'<button class="btn btn-ghost" style="padding:6px 10px;font-size:12px" onclick="ksSubReset(\''+esc(x.id)+'\')">Reset PIN</button>':'')
        +'<button class="btn btn-ghost" style="padding:6px 10px;font-size:12px;color:#FF5A5A" onclick="ksSubRemove(\''+esc(x.id)+'\')">Remove</button></div></div>';
    }).join('');
  }).catch(function(){ var box=document.getElementById('ksSubList'); if(box) box.innerHTML='<p class="admin-empty" style="color:#FF5A5A">Could not load sub admins.</p>'; });
};
function wipe(r,uid){ return Promise.all(['subSecurity','subSecret','subGuess'].map(function(c){ return r.deleteDoc(r.doc(r.db,c,uid)).catch(function(){}); })); }
W.ksSubOpen=function(uid){ adminSetView('users'); setTimeout(function(){ try{ huOpen(uid); }catch(e){} },80); };
W.ksSubReset=function(uid){
  var r=R(); if(!r||!communityIsAdmin()) return;
  ksAsk('Reset this sub admin\'s PIN? They will be asked to set a new one the next time they open the Staff desk.',function(){
    wipe(r,uid).then(function(){ adminRenderPanel(); }).catch(function(){ ksAlert('Could not reset the PIN.'); });
  },{okText:'Reset PIN',title:'Reset PIN?'});
};
W.ksSubRemove=function(uid){
  var r=R(); if(!r||!communityIsAdmin()) return;
  ksAsk('Remove this person as a sub admin? Their badge and powers end immediately.',function(){
    r.deleteDoc(r.doc(r.db,'subAdmins',uid)).then(function(){ return wipe(r,uid).catch(function(){}); }).then(function(){ adminRenderPanel(); }).catch(function(){ ksAlert('Could not remove them.'); });
  },{okText:'Remove',danger:true,title:'Remove sub admin?'});
};
})();

/* ───────────── Hold-to-confirm buttons (e.g. Delete my account) ─────────────
   Hold a .ks-hold button: a progress bar fills inside it. Let go early and it cancels. Finish and it runs the function named in data-hold. */
(function(){
var cur=null;
function stop(reset){ if(!cur) return; cancelAnimationFrame(cur.raf); if(reset){ cur.b.style.setProperty('--p',0); } cur=null; }
function start(b,e){
  if(cur||b.disabled||b.getAttribute('aria-disabled')==='true') return;
  var ms=+b.getAttribute('data-ms')||1600, t0=performance.now();
  cur={b:b,raf:0};
  (function step(now){
    if(!cur||cur.b!==b) return;
    var p=Math.min(1,(now-t0)/ms); b.style.setProperty('--p',p);
    if(p>=1){ var fn=b.getAttribute('data-hold'); stop(false); setTimeout(function(){ b.style.setProperty('--p',0); },250); try{ if(navigator.vibrate) navigator.vibrate(20); }catch(_){} if(fn&&typeof window[fn]==='function') window[fn](); return; }
    cur.raf=requestAnimationFrame(step);
  })(t0);
}
document.addEventListener('pointerdown',function(e){ var b=e.target.closest&&e.target.closest('.ks-hold'); if(b&&(e.button===0||e.pointerType==='touch')) start(b,e); },true);
['pointerup','pointercancel','pointerleave','dragstart'].forEach(function(n){ document.addEventListener(n,function(){ stop(true); },true); });
document.addEventListener('contextmenu',function(e){ if(e.target.closest&&e.target.closest('.ks-hold')) e.preventDefault(); },true);
document.addEventListener('keydown',function(e){ if((e.key===' '||e.key==='Enter')&&!e.repeat){ var b=e.target.closest&&e.target.closest('.ks-hold'); if(b){ e.preventDefault(); start(b,e); } } },true);
document.addEventListener('keyup',function(e){ if(e.key===' '||e.key==='Enter') stop(true); },true);
document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('.ks-hold')){ e.preventDefault(); e.stopPropagation(); } },true);
})();


/* ───────────── Gliding pill: the highlight slides from the old choice to the new one ─────────────
   When you tap a pill in any tab / category row, a copy of the old highlight glides across to the new one. It is measured on screen at the moment
   of the tap, so it always lines up exactly with the real pill. */
(function(){
var SEL='.ks-chip,.ks-nchip,.calc-tab,.dm-tab,.dm-chip,.admin-tab,.ctab,.csort,.unit-chip,.auth-tab,.hwfc-seg-btn,.cbar-filter,.cfb-cp-tab,.csp-chip,.admin-ff-chip,.badge-type-chip,.csp-chip';
function isAct(el){ return /(^|\s)(active|on|sel|selected)(\s|$)/.test(el.className||''); }
var from=null;
document.addEventListener('pointerdown',function(e){
  var b=e.target.closest&&e.target.closest(SEL); from=null; if(!b||!b.parentElement||isAct(b)) return;
  var par=b.parentElement, act=null; [].forEach.call(par.children,function(k){ if(!act&&k.matches(SEL)&&isAct(k)) act=k; });
  if(!act) return;
  var cs=getComputedStyle(act), bg=cs.backgroundColor;
  if(!bg||bg==='rgba(0, 0, 0, 0)'||bg==='transparent'){ var cb=getComputedStyle(b); bg=(cb.backgroundColor&&cb.backgroundColor!=='rgba(0, 0, 0, 0)')?cb.backgroundColor:'var(--accent)'; }
  from={r:act.getBoundingClientRect(),bg:bg,br:cs.borderRadius,sh:cs.boxShadow,key:par.className,txt:b.textContent.trim()};
},true);
document.addEventListener('click',function(){
  if(!from) return; var f=from; from=null, n=0;
  var n=0;
  (function find(){
    var el=null; document.querySelectorAll(SEL).forEach(function(k){ if(!el&&k.textContent.trim()===f.txt&&k.parentElement&&k.parentElement.className===f.key&&isAct(k)) el=k; });
    if(el) run(el,f); else if(n++<18) requestAnimationFrame(find);
  })();
},true);
function run(el,f){
  var r=el.getBoundingClientRect(); if(!r.width||!r.height) return;
  var dx=f.r.left-r.left, dy=f.r.top-r.top; if(Math.abs(dx)<3&&Math.abs(dy)<3) return;
  var g=document.createElement('span'); g.setAttribute('aria-hidden','true');
  g.style.cssText='position:fixed;pointer-events:none;z-index:2147483000;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;border-radius:'+f.br+';background:'+f.bg+';box-shadow:'+(f.sh&&f.sh!=='none'?f.sh:'none')+';transform-origin:0 0;opacity:.78;will-change:transform';
  document.body.appendChild(g);
  var prev=el.style.cssText; el.style.setProperty('background','transparent','important'); el.style.setProperty('box-shadow','none','important'); el.style.setProperty('border-color','transparent','important');
  var a=g.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+(f.r.width/r.width)+','+(f.r.height/r.height)+')',opacity:.9},{transform:'translate(0,0) scale(1,1)',opacity:.78}],{duration:380,easing:'cubic-bezier(.3,1.25,.55,1)'});
  var done=function(){ try{ g.remove(); }catch(e){} el.style.cssText=prev; };
  a.onfinish=done; a.oncancel=done; setTimeout(done,700);
}
})();

/* ───────────── Toggles: pick a look per setting, and squash on every tap ───────────── */
(function(){
var LOOKS=['stretch','glow','tick','soft','ghost','square','labelled','status'];
function hash(s){ var h=0; for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); }
function pick(el){
  var scope=el.closest('.admin-card,.admin-shell,#adminPanelBody'); if(scope) return 'glow';
  if(/danger|warn/.test(el.className)) return 'status';
  var row=el.closest('.settings-row,.set-row,.ks-acc-row,li,.row,div')||el.parentElement, txt=(row&&row.textContent||'').replace(/\s+/g,' ').trim().slice(0,48);
  return LOOKS[hash(txt||el.id||'x')%LOOKS.length];
}
function assign(){ document.querySelectorAll('.ks-switch:not([data-tg])').forEach(function(el){ el.setAttribute('data-tg',pick(el)); }); }
var q=0; function sched(){ if(q) return; q=setTimeout(function(){ q=0; assign(); },160); }
['click','pointerup','keyup','transitionend'].forEach(function(n){ document.addEventListener(n,sched,true); });
window.addEventListener('popstate',sched); setTimeout(assign,600); setInterval(function(){ if(!document.hidden&&document.querySelector('.ks-switch:not([data-tg])')) assign(); },3000);
document.addEventListener('click',function(e){
  var s=e.target.closest&&e.target.closest('.ks-switch'); if(!s) return;
  s.classList.remove('ks-tg-go'); void s.offsetWidth; s.classList.add('ks-tg-go'); setTimeout(function(){ s.classList.remove('ks-tg-go'); },520);
},true);
})();

/* ───────────── Search: the nav search button grows into the search bar, in place ───────────── */
(function(){
var css=document.createElement('style');
css.textContent='.ks-nsb{position:fixed;z-index:2147482000;display:flex;align-items:center;gap:8px;box-sizing:border-box;padding:0 8px 0 12px;border-radius:999px;background:var(--surface,#1b1f2a);border:1px solid var(--border,rgba(127,127,127,.35));box-shadow:0 8px 30px rgba(0,0,0,.3);color:var(--text,#fff);overflow:hidden;transition:left .38s cubic-bezier(.22,1,.36,1),width .38s cubic-bezier(.22,1,.36,1)}'
 +'.ks-nsb svg{width:18px;height:18px;flex:none;opacity:.75}.ks-nsb input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:500 15px/1 inherit;font-family:inherit;opacity:0;transition:opacity .2s .12s}.ks-nsb.open input{opacity:1}'
 +'.ks-nsb button{flex:none;width:28px;height:28px;border-radius:50%;border:0;background:var(--surface2,rgba(127,127,127,.2));color:inherit;cursor:pointer;font-size:14px;opacity:0;transition:opacity .2s .12s}.ks-nsb.open button{opacity:1}'
 +'html.usp-in-nav .usp-input-row,html.usp-in-nav .usp-search-row,html.usp-in-nav .usp-head{display:none!important}'
 +'html.usp-in-nav .usp-overlay{align-items:flex-start!important;justify-content:flex-start!important}'
 +'html.usp-in-nav .usp-panel{animation:none!important;transform:none!important;max-height:calc(100vh - var(--ksnsb-b,70px) - 16px)!important;border-radius:18px!important}';
document.head.appendChild(css);
var bar=null, docked=false;
function ov(){ return document.querySelector('.usp-overlay'); }
document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-usp-open]'); if(b){ var r=b.getBoundingClientRect(); setTimeout(function(){ dock(r); },0); } },true);
function dock(r){
  var o=ov(); if(!o||o.hidden||bar) return;
  var panel=o.querySelector('.usp-panel'), real=o.querySelector('input'); if(!panel||!real) return;
  var W=Math.min(560,innerWidth-24), left=Math.max(12,Math.min(r.right-W,innerWidth-W-12)), top=Math.max(8,r.top), h=Math.max(40,r.height);
  bar=document.createElement('div'); bar.className='ks-nsb';
  bar.style.cssText='left:'+r.left+'px;top:'+top+'px;width:'+r.width+'px;height:'+h+'px';
  bar.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="text" placeholder="Search tools, people, help…" aria-label="Search" autocomplete="off" spellcheck="false"><button type="button" aria-label="Close search">✕</button>';
  document.body.appendChild(bar);
  document.documentElement.classList.add('usp-in-nav'); docked=true;
  document.documentElement.style.setProperty('--ksnsb-b',(top+h+10)+'px');
  o.style.paddingTop=(top+h+10)+'px'; panel.style.width=W+'px'; panel.style.marginLeft=left+'px'; panel.style.marginTop='0';
  var inp=bar.querySelector('input');
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ bar.style.left=left+'px'; bar.style.width=W+'px'; bar.classList.add('open'); setTimeout(function(){ try{ inp.focus(); }catch(e){} },120); }); });
  inp.addEventListener('input',function(){ real.value=inp.value; real.dispatchEvent(new Event('input',{bubbles:true})); });
  inp.addEventListener('keydown',function(e){ if(['ArrowDown','ArrowUp','Enter','Tab'].indexOf(e.key)!==-1){ real.dispatchEvent(new KeyboardEvent('keydown',{key:e.key,code:e.code,bubbles:true,cancelable:true})); if(e.key!=='Tab') e.preventDefault(); } });
  bar.querySelector('button').onclick=function(){ var c=o.querySelector('[data-usp-close]'); if(c) c.click(); else document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); };
  new MutationObserver(function(){ if(o.classList.contains('usp-closing')||o.hidden) undock(o,panel,r); }).observe(o,{attributes:true,attributeFilter:['class','hidden']});
}
function undock(o,panel,r){
  if(!bar||!docked) return; docked=false; var b=bar; bar=null;
  b.classList.remove('open'); b.style.left=r.left+'px'; b.style.width=r.width+'px';
  setTimeout(function(){ try{ b.remove(); }catch(e){} document.documentElement.classList.remove('usp-in-nav'); o.style.paddingTop=''; panel.style.width=''; panel.style.marginLeft=''; panel.style.marginTop=''; },340);
}
})();
