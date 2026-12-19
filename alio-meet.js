/* alio-meet.js — Alio Meet: free video meetings for up to 6 people.
   Loaded automatically the first time someone opens the Meet page. Keep it in the same folder as index.html.
   Video and voice go directly between the people in the meeting (WebRTC) and are never recorded or stored.
   Firestore only carries the connection handshake, the member list and the meeting chat, all of which delete themselves.

   ┌─ OPTIONAL BUT RECOMMENDED: a free "relay" (TURN) server ─────────────────────────────────────────────┐
   │ Most calls connect directly. On some phone networks and strict Wi-Fi they cannot, and a relay fixes   │
   │ that. Sign up for a free TURN account (for example at metered.ca), then paste what they give you into │
   │ the three lines below. Leave them empty and Alio Meet still works, just not for everyone.             │
   └──────────────────────────────────────────────────────────────────────────────────────────────────────┘ */
var MEET_TURN_URLS = [];      /* example: ['turn:YOUR-HOST:80','turn:YOUR-HOST:443','turns:YOUR-HOST:443?transport=tcp'] */
var MEET_TURN_USER = '';      /* the username they give you */
var MEET_TURN_PASS = '';      /* the password / credential they give you */

(function(){
'use strict';
if(window.ksMeetReady) return;

var MAX=6, MEET_MAX_H=8, CHAT_TTL_H=24, HB_MS=12000, STALE_UI_MS=45000;
var ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}];
if(MEET_TURN_URLS.length&&MEET_TURN_USER&&MEET_TURN_PASS) ICE.push({urls:MEET_TURN_URLS,username:MEET_TURN_USER,credential:MEET_TURN_PASS});

/* ───────── small helpers ───────── */
function R(){ return window.KSFirebase&&window.KSFirebase.raw; }
function me(){ return window.currentUser?currentUser.uid:null; }
function $(id){ return document.getElementById(id); }
function esc(s){ return escapeHTML(String(s==null?'':s)); }
function ms(t){ return t&&t.toMillis?t.toMillis():(typeof t==='number'?t:0); }
function hrs(h){ return new Date(Date.now()+h*3600e3); }
function myName(){ var u=window.currentUser; return String((u&&(u.displayName||(u.email||'').split('@')[0]))||'Alio user').slice(0,100); }
function myPhoto(){ var p=window.currentUser&&currentUser.photoDataUrl; try{ p=ksSafePic(p); }catch(e){} return (typeof p==='string'&&p.length<=30000)?p:''; }
function rid(){ var a=new Uint8Array(8); crypto.getRandomValues(a); return Array.prototype.map.call(a,function(b){return b.toString(16).padStart(2,'0');}).join(''); }
var ALPHA='abcdefghjkmnpqrstuvwxyz23456789';
function newCode(){ var a=new Uint8Array(12); crypto.getRandomValues(a); var s=''; for(var i=0;i<12;i++){ s+=ALPHA[a[i]%ALPHA.length]; if(i===3||i===7) s+='-'; } return s; }
function parseCode(t){ t=String(t||'').trim(); var m=/[?&]mjoin=([a-z0-9-]+)/i.exec(t); if(m) t=m[1]; t=t.toLowerCase().replace(/[^a-z0-9]/g,''); return t.length===12?t.slice(0,4)+'-'+t.slice(4,8)+'-'+t.slice(8):null; }
function linkFor(code){ return location.origin+location.pathname+'?mjoin='+code; }
function mRef(c){ var r=R(); return r.doc(r.db,'meetings',c); }
function sub(c,n,id){ var r=R(); return id?r.doc(r.db,'meetings',c,n,id):r.collection(r.db,'meetings',c,n); }
function fmtDur(s){ s=Math.max(0,Math.floor(s)); var h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0'); }
function toast(msg,sticky){ var h=$('mtToasts'); if(!h){ h=document.createElement('div'); h.id='mtToasts'; h.className='mt-toasts'; document.body.appendChild(h); } var t=document.createElement('div'); t.className='mt-toast'; t.textContent=msg; h.appendChild(t); setTimeout(function(){ t.classList.add('out'); setTimeout(function(){ t.remove(); },300); },sticky?7000:3200); }
function copyText(t){ try{ if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function(){toast('Copied');}).catch(function(){ fallbackCopy(t); }); }catch(e){} fallbackCopy(t); }
function fallbackCopy(t){ var a=document.createElement('textarea'); a.value=t; a.style.cssText='position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); toast('Copied'); }catch(e){ toast('Could not copy'); } a.remove(); }
function hue(s){ var h=0; for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))%360; return h; }
function initials(n){ var p=String(n||'?').trim().split(/\s+/); return ((p[0]||'?')[0]+(p[1]?p[1][0]:'')).toUpperCase(); }
function supported(){ return !!(window.RTCPeerConnection&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia); }

/* ───────── call state ───────── */
var S=null;   /* the meeting you are in right now (null when not in one) */
var L=null;   /* the lobby (pre-join preview) */

function newState(code){
  return {code:code,sid:rid(),meet:null,people:{},peers:{},tiles:{},unsubs:[],mic:false,cam:false,hand:false,
    audioTrack:null,videoTrack:null,screenTrack:null,facing:'user',localStream:null,pinned:null,speaker:null,
    levels:{},analysers:{},chat:[],unread:0,panel:null,joined:false,q:'good',poor:0,autoAudio:false,
    sigBuf:[],sigN:0,leaving:false,ended:false,hb:null,tick:null,wake:null,minimized:false,joinedMs:Date.now(),claimT:null,seenNames:{}};
}
function outVideo(){ return S&&(S.screenTrack||S.videoTrack)||null; }
function isHost(){ return !!(S&&S.meet&&S.meet.hostUid===me()); }
function perm(k){ return isHost()||!(S&&S.meet&&S.meet.perms)||S.meet.perms[k]!==false; }

/* ───────── camera & microphone ───────── */
async function getLocalMedia(wantCam){
  var md=navigator.mediaDevices, out={audio:null,video:null,errs:[]};
  var A={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
  var V={width:{ideal:640},height:{ideal:360},frameRate:{ideal:24,max:30},facingMode:'user'};
  try{ var s=await md.getUserMedia({audio:A,video:wantCam?V:false}); out.audio=s.getAudioTracks()[0]||null; out.video=s.getVideoTracks()[0]||null; return out; }catch(e){ out.errs.push(e&&e.name); }
  try{ var a=await md.getUserMedia({audio:A}); out.audio=a.getAudioTracks()[0]||null; }catch(e){ out.errs.push(e&&e.name); }
  if(wantCam){ try{ var v=await md.getUserMedia({video:V}); out.video=v.getVideoTracks()[0]||null; }catch(e){ out.errs.push(e&&e.name); } }
  return out;
}
function stopTrack(t){ try{ if(t) t.stop(); }catch(e){} }

function codecPrefs(tr){
  if(!tr.setCodecPreferences||!window.RTCRtpReceiver||!RTCRtpReceiver.getCapabilities) return;
  var caps=RTCRtpReceiver.getCapabilities('video'); if(!caps) return;
  var rank=function(c){ var m=(c.mimeType||'').toLowerCase(); return m==='video/vp8'?0:m==='video/h264'?1:(m==='video/rtx'||m==='video/red'||m==='video/ulpfec')?2:3; };
  tr.setCodecPreferences(caps.codecs.slice().sort(function(a,b){ return rank(a)-rank(b); }));
}

/* ───────── connections between people ───────── */
function ensurePeer(u){
  var pr=S.people[u]; if(!pr||u===me()) return null;
  var p=S.peers[u]; if(p&&p.sid===pr.sid) return p;
  if(p) closePeer(u);
  var pc=new RTCPeerConnection({iceServers:ICE,iceCandidatePoolSize:2});
  p={uid:u,sid:pr.sid,pc:pc,polite:me()<u,making:false,ignore:false,pend:[],stream:new MediaStream(),q:Promise.resolve(),iceBuf:[],iceT:null,dt:null};
  S.peers[u]=p;
  p.aT=pc.addTransceiver('audio',{direction:'sendrecv'});
  p.vT=pc.addTransceiver('video',{direction:'sendrecv'});
  try{ codecPrefs(p.vT); }catch(e){}
  if(S.audioTrack) p.aT.sender.replaceTrack(S.audioTrack).catch(function(){});
  var ov=outVideo(); if(ov) p.vT.sender.replaceTrack(ov).catch(function(){});
  pc.ontrack=function(e){
    if(!p.stream.getTracks().some(function(t){return t.id===e.track.id;})) p.stream.addTrack(e.track);
    if(e.track.kind==='audio') watchAudio(u,p.stream);
    UI.tiles(); var v=S.tiles[u]&&S.tiles[u].querySelector('video'); if(v) v.play().catch(function(){});
  };
  pc.onicecandidate=function(e){
    if(!e.candidate) return; p.iceBuf.push(e.candidate.toJSON());
    if(!p.iceT) p.iceT=setTimeout(function(){ p.iceT=null; var a=p.iceBuf; p.iceBuf=[]; sendSig(u,'ice',a); },250);
  };
  pc.onnegotiationneeded=async function(){
    try{ p.making=true; await pc.setLocalDescription(); var d=pc.localDescription; sendSig(u,'desc',{type:d.type,sdp:d.sdp}); }
    catch(e){} finally{ p.making=false; }
  };
  pc.oniceconnectionstatechange=function(){
    var st=pc.iceConnectionState;
    if(st==='connected'||st==='completed'){ clearTimeout(p.dt); tune(); UI.tiles(); }
    else if(st==='failed'){ try{ pc.restartIce(); }catch(e){} }
    else if(st==='disconnected'){ clearTimeout(p.dt); p.dt=setTimeout(function(){ var s=pc.iceConnectionState; if(s!=='connected'&&s!=='completed'){ try{ pc.restartIce(); }catch(e){} } },4000); }
  };
  tune();
  return p;
}
function closePeer(u){
  var p=S&&S.peers[u]; if(!p) return;
  clearTimeout(p.iceT); clearTimeout(p.dt);
  try{ p.pc.onicecandidate=p.pc.ontrack=p.pc.onnegotiationneeded=p.pc.oniceconnectionstatechange=null; p.pc.close(); }catch(e){}
  delete S.peers[u]; delete S.analysers[u]; delete S.levels[u];
}
function sendSig(to,kind,data){
  var r=R(); if(!r||!S) return;
  S.sigN++;
  r.addDoc(sub(S.code,'signals'),{from:me(),to:to,fs:S.sid,kind:kind,data:JSON.stringify(data),n:S.sigN,at:r.serverTimestamp(),expiresAt:hrs(1)}).catch(function(){});
}
function onSignals(snap){
  snap.docChanges().forEach(function(ch){
    if(ch.type!=='added') return;
    var d=ch.doc.data(); d.id=ch.doc.id; d.t=Date.now(); S.sigBuf.push(d);
  });
  drain();
}
function drain(){
  if(!S) return; var r=R(), keep=[];
  S.sigBuf.sort(function(a,b){ return a.fs===b.fs?a.n-b.n:a.t-b.t; });
  S.sigBuf.forEach(function(s){
    var pr=S.people[s.from];
    if(!pr||pr.sid!==s.fs){
      if(Date.now()-s.t>15000){ r.deleteDoc(sub(S.code,'signals',s.id)).catch(function(){}); } else keep.push(s);
      return;
    }
    var p=ensurePeer(s.from); if(!p) return;
    r.deleteDoc(sub(S.code,'signals',s.id)).catch(function(){});
    var msg; try{ msg=JSON.parse(s.data); }catch(e){ return; }
    p.q=p.q.then(function(){ return handleSig(p,s.kind,msg); }).catch(function(){});
  });
  S.sigBuf=keep;
}
async function handleSig(p,kind,msg){
  var pc=p.pc;
  if(kind==='desc'){
    var collision=msg.type==='offer'&&(p.making||pc.signalingState!=='stable');
    p.ignore=!p.polite&&collision; if(p.ignore) return;
    if(collision){ await Promise.all([pc.setLocalDescription({type:'rollback'}),pc.setRemoteDescription(msg)]); }
    else await pc.setRemoteDescription(msg);
    var q=p.pend; p.pend=[]; for(var i=0;i<q.length;i++){ try{ await pc.addIceCandidate(q[i]); }catch(e){} }
    if(msg.type==='offer'){ await pc.setLocalDescription(); var d=pc.localDescription; sendSig(p.uid,'desc',{type:d.type,sdp:d.sdp}); }
  }else if(kind==='ice'){
    for(var j=0;j<msg.length;j++){
      if(pc.remoteDescription&&pc.remoteDescription.type){ try{ await pc.addIceCandidate(msg[j]); }catch(e){ if(!p.ignore){} } }
      else p.pend.push(msg[j]);
    }
  }
}

/* picks sensible video quality for the number of people, so six-person calls stay smooth */
function tune(){
  if(!S) return;
  var others=Object.keys(S.peers).length, sharing=!!S.screenTrack;
  var br=sharing?1200000:others<=1?900000:others===2?550000:others===3?380000:260000;
  var down=sharing?1:others>=4?2:1;
  Object.keys(S.peers).forEach(function(u){
    var p=S.peers[u];
    try{ var sp=p.vT.sender.getParameters(); if(!sp.encodings||!sp.encodings.length) sp.encodings=[{}]; sp.encodings[0].maxBitrate=br; sp.encodings[0].scaleResolutionDownBy=down; if(sharing) sp.degradationPreference='maintain-resolution'; p.vT.sender.setParameters(sp).catch(function(){}); }catch(e){}
    try{ var ap=p.aT.sender.getParameters(); if(!ap.encodings||!ap.encodings.length) ap.encodings=[{}]; ap.encodings[0].maxBitrate=32000; p.aT.sender.setParameters(ap).catch(function(){}); }catch(e){}
  });
  if(S.videoTrack&&!sharing){ try{ S.videoTrack.applyConstraints({width:{ideal:others>=4?320:640},height:{ideal:others>=4?180:360},frameRate:{ideal:others>=4?15:24}}).catch(function(){}); }catch(e){} }
}
function applyOut(){
  var t=outVideo(); if(!S) return;
  Object.keys(S.peers).forEach(function(u){ S.peers[u].vT.sender.replaceTrack(t).catch(function(){}); });
  S.localStream=new MediaStream(t?[t]:[]);
  tune(); UI.tiles();
}

/* watches connection quality; if it is really bad for a while it drops the video so the voice stays clear */
async function qualityTick(){
  if(!S||!S.joined) return;
  var worst=0, any=false;
  for(var u in S.peers){
    var p=S.peers[u]; if(p.pc.connectionState==='closed') continue;
    try{
      var st=await p.pc.getStats(), loss=0, rtt=0;
      st.forEach(function(x){ if(x.type==='remote-inbound-rtp'&&x.kind==='video'){ loss=Math.max(loss,x.fractionLost||0); rtt=Math.max(rtt,x.roundTripTime||0); } if(x.type==='candidate-pair'&&x.nominated&&x.currentRoundTripTime) rtt=Math.max(rtt,x.currentRoundTripTime); });
      any=true; var bad=loss>0.15||rtt>0.9?2:(loss>0.05||rtt>0.45)?1:0; worst=Math.max(worst,bad);
    }catch(e){}
  }
  if(!any){ S.q='good'; UI.net(); return; }
  S.q=worst===2?'poor':worst===1?'fair':'good'; S.poor=worst===2?S.poor+1:0;
  if(S.poor>=3&&S.cam&&!S.autoAudio&&!S.screenTrack){ S.autoAudio=true; await setCam(false,true); toast('Poor connection. Video switched off so you can still be heard.',true); }
  UI.net();
}

/* ───────── audio levels (who is speaking) ───────── */
var actx=null;
function watchAudio(u,stream){
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)(); if(actx.state==='suspended') actx.resume().catch(function(){});
    if(!stream.getAudioTracks().length) return;
    var src=actx.createMediaStreamSource(stream), an=actx.createAnalyser(); an.fftSize=256; src.connect(an);
    S.analysers[u]={an:an,buf:new Uint8Array(an.fftSize)};
  }catch(e){}
}
function levelsTick(){
  if(!S) return; var best=null, bv=0;
  Object.keys(S.analysers).forEach(function(u){
    var a=S.analysers[u]; a.an.getByteTimeDomainData(a.buf); var s=0; for(var i=0;i<a.buf.length;i++){ var v=(a.buf[i]-128)/128; s+=v*v; }
    var lv=Math.sqrt(s/a.buf.length); if(u===me()&&!S.mic) lv=0; S.levels[u]=lv;
    if(lv>0.04&&lv>bv){ bv=lv; best=u; }
  });
  if(best&&best!==S.speaker){ S.spk=(S.spk&&S.spk.u===best)?{u:best,n:S.spk.n+1}:{u:best,n:1}; if(S.spk.n>=2){ S.speaker=best; UI.layout(); } } else if(best) S.spk=null;
  UI.speaking();
}

/* ───────── your mic, camera and screen ───────── */
async function setMic(on,forced){
  if(!S) return;
  if(on&&!perm('mic')){ toast('The host has turned microphones off for now.'); return; }
  if(on&&!S.audioTrack){
    try{ var s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); S.audioTrack=s.getAudioTracks()[0]; Object.keys(S.peers).forEach(function(u){ S.peers[u].aT.sender.replaceTrack(S.audioTrack).catch(function(){}); }); watchAudio(me(),new MediaStream([S.audioTrack])); }
    catch(e){ toast('Microphone is blocked. Allow it in your browser settings and try again.',true); return; }
  }
  S.mic=!!on; if(S.audioTrack) S.audioTrack.enabled=S.mic;
  pushState({mic:S.mic}); UI.controls(); UI.tiles();
  if(forced) toast('The host muted you.');
}
async function setCam(on,auto){
  if(!S) return;
  if(on&&!perm('cam')){ toast('The host has turned cameras off for now.'); return; }
  if(on){
    if(!S.videoTrack){
      try{ var s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:360},frameRate:{ideal:24,max:30},facingMode:S.facing}}); S.videoTrack=s.getVideoTracks()[0]; }
      catch(e){ toast('Camera is blocked or busy. Check your browser settings.',true); return; }
    }
    S.autoAudio=false;
  }else{ stopTrack(S.videoTrack); S.videoTrack=null; }
  S.cam=!!on; applyOut(); pushState({cam:S.cam}); UI.controls();
}
async function flipCam(){
  if(!S||!S.cam) return; S.facing=S.facing==='user'?'environment':'user';
  stopTrack(S.videoTrack); S.videoTrack=null;
  try{ var s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:360},facingMode:{ideal:S.facing}}}); S.videoTrack=s.getVideoTracks()[0]; }
  catch(e){ S.facing=S.facing==='user'?'environment':'user'; S.cam=false; toast('Could not switch camera.'); }
  applyOut(); pushState({cam:S.cam}); UI.controls();
}
async function startShare(){
  if(!S) return;
  if(!perm('screen')){ toast('The host has turned screen sharing off for now.'); return; }
  var other=Object.keys(S.people).filter(function(u){ return u!==me()&&S.people[u].sharing&&S.people[u].alive; })[0];
  if(other){ toast('Someone is already sharing their screen.'); return; }
  try{
    var s=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:15,max:20},width:{max:1920}},audio:false});
    S.screenTrack=s.getVideoTracks()[0]; try{ S.screenTrack.contentHint='detail'; }catch(e){}
    S.screenTrack.onended=function(){ stopShare(); };
    applyOut(); pushState({sharing:true}); UI.controls(); UI.layout();
  }catch(e){ if(e&&e.name!=='NotAllowedError') toast('Could not start screen sharing.'); }
}
function stopShare(){
  if(!S||!S.screenTrack) return; var t=S.screenTrack; S.screenTrack=null; t.onended=null; stopTrack(t);
  applyOut(); pushState({sharing:false}); UI.controls(); UI.layout();
}
function pushState(o){
  var r=R(); if(!r||!S||!S.joined) return;
  r.updateDoc(sub(S.code,'people',me()),o).catch(function(){});
}
function sendReaction(e){
  if(!perm('react')){ toast('Reactions are turned off by the host.'); return; }
  pushState({react:e+'|'+Date.now()}); UI.float(e);
}
function toggleHand(){ S.hand=!S.hand; pushState({hand:S.hand}); UI.controls(); UI.tiles(); }

/* ───────── joining, staying in, and leaving a meeting ───────── */
function personDoc(){
  var r=R();
  return {name:myName(),photo:myPhoto(),sid:S.sid,joinedAt:r.serverTimestamp(),lastSeen:r.serverTimestamp(),mic:S.mic,cam:S.cam,hand:false,sharing:false,react:'',expiresAt:hrs(MEET_MAX_H+1)};
}
async function evictStale(code,meet){
  /* if the meeting looks full, free up places held by people whose app has closed */
  var r=R(), snap=await r.getDocs(sub(code,'people')), pp={}, ref=0;
  snap.forEach(function(d){ pp[d.id]=d.data(); ref=Math.max(ref,ms(d.data().lastSeen)); });
  var done=0;
  for(var u in meet.slots){
    var pr=pp[u], gone=!pr||(Date.now()-ms(pr.lastSeen)>90000&&ref-ms(pr.lastSeen)>90000)||(Date.now()-ms(pr.lastSeen)>120000);
    if(!gone) continue;
    var b=r.writeBatch(r.db), up={lastEvict:u}; up['slots.'+u]=r.deleteField();
    b.update(mRef(code),up); if(pr) b.delete(sub(code,'people',u));
    try{ await b.commit(); done++; delete meet.slots[u]; if(Object.keys(meet.slots).length<MAX) break; }catch(e){}
  }
  return done;
}
/* returns {ok:true} or {ok:false,msg} */
async function doJoin(code,opts){
  var r=R(), u=me(); opts=opts||{};
  try{
    var b=r.writeBatch(r.db);
    if(opts.create){
      var nm=myName(), ev={}; ev[u]=nm; var sl={}; sl[u]=true;
      b.set(mRef(code),{hostUid:u,hostName:nm,title:String(opts.title||'Alio Meet').slice(0,60),status:'live',max:MAX,perms:{cam:true,mic:true,screen:true,chat:true,react:true},slots:sl,everUids:[u],everNames:ev,removedUids:[],lastEvict:'',createdAt:r.serverTimestamp(),endedAt:null,expiresAt:hrs(MEET_MAX_H+24)});
    }else{
      var snap=await r.getDoc(mRef(code)); if(!snap.exists()) return {ok:false,msg:'This meeting does not exist or has already been deleted.'};
      var m=snap.data();
      if(m.status!=='live') return {ok:false,msg:'This meeting has ended.'};
      if(m.slots&&m.slots[u]){ /* already listed (for example after a refresh): take the place over */
        var del={}; del['slots.'+u]=r.deleteField(); try{ var bb=r.writeBatch(r.db); bb.update(mRef(code),del); bb.delete(sub(code,'people',u)); await bb.commit(); delete m.slots[u]; }catch(e){}
      }
      if(Object.keys(m.slots||{}).length>=MAX){ await evictStale(code,m); }
      if(Object.keys(m.slots||{}).length>=MAX) return {ok:false,msg:'This meeting is full (6 people maximum).'};
      var up={}; up['slots.'+u]=true; up.everUids=r.arrayUnion(u); up['everNames.'+u]=myName();
      b.update(mRef(code),up);
      if(opts.inviteId) b.delete(r.doc(r.db,'meetInvites',opts.inviteId));
    }
    b.set(sub(code,'people',u),personDoc());
    await b.commit();
    return {ok:true};
  }catch(e){
    var removed=false; try{ var s2=await r.getDoc(mRef(code)); removed=s2.exists()&&(s2.data().removedUids||[]).indexOf(u)>=0; }catch(x){}
    if(removed) return {ok:false,msg:'The host removed you from this meeting. Only the host can invite you back in.'};
    return {ok:false,msg:(e&&e.code==='permission-denied')?'You cannot join this meeting right now. It may be full, ended, or turned off.':'Could not join. Please check your connection and try again.'};
  }
}
function startListeners(){
  var r=R(), u=me(), c=S.code;
  S.unsubs.push(r.onSnapshot(mRef(c),onMeet,function(){ /* lost access or deleted */ if(S&&!S.leaving) endLocal('This meeting is no longer available.'); }));
  S.unsubs.push(r.onSnapshot(sub(c,'people'),onPeople,function(){ if(S&&!S.leaving&&S.joined) checkKicked(); }));
  S.unsubs.push(r.onSnapshot(r.query(sub(c,'signals'),r.where('to','==',u)),onSignals,function(){}));
  S.unsubs.push(r.onSnapshot(r.query(sub(c,'cmds'),r.where('to','==',u)),onCmds,function(){}));
  S.unsubs.push(r.onSnapshot(r.query(sub(c,'chat'),r.orderBy('at'),r.limit(300)),onChat,function(){}));
  S.hb=setInterval(heartbeat,HB_MS);
  S.tick=setInterval(function(){ levelsTick(); },400);
  S.qt=setInterval(qualityTick,4000);
  S.clock=setInterval(function(){ UI.clock(); },1000);
}
function heartbeat(){
  var r=R(); if(!S||!S.joined||S.leaving) return;
  r.updateDoc(sub(S.code,'people',me()),{lastSeen:r.serverTimestamp()}).catch(function(e){
    if(!S||S.leaving) return;
    if(e&&(e.code==='not-found'||e.code==='permission-denied')) checkKicked();
  });
}
var rejoining=false;
async function checkKicked(){
  if(!S||S.leaving||rejoining) return; rejoining=true;
  try{
    var r=R(), snap=await r.getDoc(mRef(S.code));
    if(!snap.exists()||snap.data().status!=='live'){ endLocal(snap.exists()?'The meeting has ended.':'This meeting is no longer available.'); return; }
    var m=snap.data();
    if((m.removedUids||[]).indexOf(me())>=0&&!(m.slots&&m.slots[me()])){ endLocal('The host removed you from this meeting.'); return; }
    var pd=await r.getDoc(sub(S.code,'people',me()));
    if(!pd.exists()||!(m.slots&&m.slots[me()])){
      S.sid=rid(); var res=await doJoin(S.code,{});
      if(res.ok){ S.joined=true; Object.keys(S.peers).forEach(closePeer); toast('Reconnected'); } else endLocal(res.msg);
    }
  }catch(e){} finally{ rejoining=false; }
}
function onMeet(snap){
  if(!S) return;
  if(!snap.exists()){ if(!S.leaving) endLocal('This meeting is no longer available.'); return; }
  var m=snap.data(), old=S.meet; S.meet=m;
  if(m.status==='ended'&&!S.leaving){ endLocal('The meeting was ended by the host.'); return; }
  if(old&&old.hostUid!==m.hostUid){ toast(m.hostUid===me()?'You are now the host.':(m.hostName||'Someone')+' is now the host.'); }
  if(old&&m.perms&&!isHost()){
    if(m.perms.mic===false&&S.mic) setMic(false);
    if(m.perms.cam===false&&S.cam) setCam(false);
    if(m.perms.screen===false&&S.screenTrack) stopShare();
  }
  if(S.joined&&m.slots&&!m.slots[me()]&&!S.leaving){
    if((m.removedUids||[]).indexOf(me())>=0){ endLocal('The host removed you from this meeting.'); return; }
    checkKicked();
  }
  UI.header(); UI.panel(); UI.controls();
  maybeClaimHost();
}
function onPeople(snap){
  if(!S) return;
  var o={}, ref=0, oldIds=Object.keys(S.people);
  snap.forEach(function(d){ var v=d.data(); v.uid=d.id; o[d.id]=v; ref=Math.max(ref,ms(v.lastSeen)); });
  Object.keys(o).forEach(function(u){ var v=o[u]; var t=ms(v.lastSeen)||ref; v.alive=(u===me())||(ref-t<=STALE_UI_MS); S.seenNames[u]=v.name; });
  /* reactions from others */
  Object.keys(o).forEach(function(u){
    if(u===me()) return; var rc=o[u].react, was=S.people[u]&&S.people[u].react;
    if(rc&&rc!==was&&S.joined){ var parts=rc.split('|'); if(Date.now()-Number(parts[1]||0)<6000) UI.float(parts[0]); }
    if(S.people[u]&&o[u].hand&&!S.people[u].hand&&S.joined) toast('✋ '+o[u].name+' raised a hand');
  });
  var before=S.people; S.people=o;
  if(S.joined){
    oldIds.forEach(function(u){ if(u!==me()&&!(o[u]&&o[u].alive)&&before[u]&&before[u].alive) toast((before[u].name||'Someone')+' left'); });
    Object.keys(o).forEach(function(u){ if(u!==me()&&o[u].alive&&!(before[u]&&before[u].alive)&&oldIds.length) toast((o[u].name||'Someone')+' joined'); });
  }
  Object.keys(o).forEach(function(u){ if(u!==me()&&o[u].alive) ensurePeer(u); });
  Object.keys(S.peers).forEach(function(u){ var v=o[u]; if(!v||!v.alive||v.sid!==S.peers[u].sid) closePeer(u); });
  if(S.sharingUid&&!(o[S.sharingUid]&&o[S.sharingUid].sharing)) S.sharingUid=null;
  S.sharingUid=null; Object.keys(o).forEach(function(u){ if(o[u].alive&&o[u].sharing) S.sharingUid=u; });
  drain(); tune(); UI.tiles(); UI.panel(); UI.header();
  sweepGhosts(); maybeClaimHost();
}
/* anyone in the meeting tidies up places held by people whose app silently closed */
var sweeping=false;
async function sweepGhosts(){
  if(sweeping||!S||!S.joined||!S.meet||S.leaving) return;
  var r=R(), ghost=null, ref=0; Object.keys(S.people).forEach(function(u){ ref=Math.max(ref,ms(S.people[u].lastSeen)); });
  Object.keys(S.people).forEach(function(u){ var v=S.people[u]; if(u!==me()&&ref-ms(v.lastSeen)>85000&&Date.now()-ms(v.lastSeen)>85000) ghost=u; });
  if(!ghost||!(S.meet.slots&&S.meet.slots[ghost])) return;
  sweeping=true;
  try{ var b=r.writeBatch(r.db), up={lastEvict:ghost}; up['slots.'+ghost]=r.deleteField(); b.update(mRef(S.code),up); b.delete(sub(S.code,'people',ghost)); await b.commit(); }catch(e){}
  setTimeout(function(){ sweeping=false; },8000);
}
/* if the host's app closed, the person who has been here longest becomes host */
function maybeClaimHost(){
  if(!S||!S.joined||!S.meet||S.leaving||S.claimT) return;
  var h=S.meet.hostUid; if(h===me()) return;
  var hp=S.people[h]; if(hp&&hp.alive) return;
  var alive=Object.keys(S.people).filter(function(u){ return S.people[u].alive&&u!==h; }).sort(function(a,b){ return (ms(S.people[a].joinedAt)||Infinity)-(ms(S.people[b].joinedAt)||Infinity)||(a<b?-1:1); });
  if(alive[0]!==me()) return;
  S.claimT=setTimeout(async function(){
    S.claimT=null; if(!S||S.leaving) return;
    var hp2=S.people[S.meet.hostUid]; if(hp2&&hp2.alive) return;
    try{ await R().updateDoc(mRef(S.code),{hostUid:me(),hostName:myName()}); }catch(e){}
  },6000);
}
function onCmds(snap){
  var r=R();
  snap.docChanges().forEach(function(ch){
    if(ch.type!=='added') return; var d=ch.doc.data();
    r.deleteDoc(sub(S.code,'cmds',ch.doc.id)).catch(function(){});
    if(Date.now()-ms(d.at)>60000&&ms(d.at)) return;
    if(d.kind==='mute') setMic(false,true);
    else if(d.kind==='cam'){ setCam(false); toast('The host turned your camera off.'); }
    else if(d.kind==='stopshare'){ stopShare(); toast('The host stopped your screen sharing.'); }
  });
}
function onChat(snap){
  if(!S) return; var a=[];
  snap.forEach(function(d){ var v=d.data(); v.id=d.id; a.push(v); });
  var had=S.chat.length; S.chat=a;
  if(S.panel!=='chat'&&a.length>had&&had>0){ S.unread+=a.slice(had).filter(function(m){return m.uid!==me();}).length; }
  UI.chat(); UI.controls();
}
async function sendChat(text){
  var r=R(); text=String(text||'').trim().slice(0,500); if(!text||!S) return false;
  if(!perm('chat')){ toast('Chat is turned off by the host.'); return false; }
  try{ await r.addDoc(sub(S.code,'chat'),{uid:me(),name:myName(),text:text,at:r.serverTimestamp(),expiresAt:hrs(CHAT_TTL_H)}); return true; }
  catch(e){ toast('Could not send. Please try again.'); return false; }
}
/* host-only actions */
async function hostCmd(to,kind){ var r=R(); try{ await r.addDoc(sub(S.code,'cmds'),{to:to,kind:kind,at:r.serverTimestamp(),expiresAt:hrs(0.2)}); }catch(e){ toast('Could not do that.'); } }
async function kick(u){
  var r=R(), b=r.writeBatch(r.db), up={lastEvict:u,removedUids:r.arrayUnion(u)}; up['slots.'+u]=r.deleteField();
  b.update(mRef(S.code),up); b.delete(sub(S.code,'people',u));
  try{ await b.commit(); toast('Removed'); }catch(e){ toast('Could not remove this person.'); }
}
async function giveHost(u){ try{ await R().updateDoc(mRef(S.code),{hostUid:u,hostName:(S.people[u]&&S.people[u].name)||'Someone'}); toast('Host changed'); }catch(e){ toast('Could not change host.'); } }
async function setPerm(k,v){ var m=Object.assign({},(S.meet&&S.meet.perms)||{}); m[k]=!!v; try{ await R().updateDoc(mRef(S.code),{perms:{cam:m.cam!==false,mic:m.mic!==false,screen:m.screen!==false,chat:m.chat!==false,react:m.react!==false}}); }catch(e){ toast('Could not change that setting.'); } }
async function muteAll(){ Object.keys(S.people).forEach(function(u){ if(u!==me()&&S.people[u].alive) hostCmd(u,'mute'); }); toast('Everyone was muted'); }
async function endForAll(){ try{ await R().updateDoc(mRef(S.code),{status:'ended',endedAt:R().serverTimestamp(),expiresAt:hrs(24)}); }catch(e){ toast('Could not end the meeting.'); } }
async function renameMeet(t){ t=String(t||'').trim().slice(0,60); if(!t) return; try{ await R().updateDoc(mRef(S.code),{title:t}); }catch(e){} }
async function inviteUser(uidTo){
  var r=R(), id=S.code+'_'+uidTo;
  try{ await r.setDoc(r.doc(r.db,'meetInvites',id),{code:S.code,to:uidTo,from:me(),fromName:myName(),title:(S.meet&&S.meet.title)||'Alio Meet',at:r.serverTimestamp(),expiresAt:hrs(2)}); return true; }
  catch(e){ return false; }
}

/* leaving: tidy up our place, hand over hosting if needed, release camera and microphone */
async function leave(){
  if(!S||S.leaving) return; S.leaving=true; var s=S, r=R(), u=me();
  try{
    if(s.joined&&r){
      var others=Object.keys(s.people).filter(function(x){ return x!==u&&s.people[x].alive; });
      var up={}; up['slots.'+u]=r.deleteField();
      if(s.meet&&s.meet.hostUid===u&&others.length){ others.sort(function(a,b){ return (ms(s.people[a].joinedAt)||Infinity)-(ms(s.people[b].joinedAt)||Infinity); }); up.hostUid=others[0]; up.hostName=s.people[others[0]].name||'Someone'; }
      var last=!others.length;
      var b=r.writeBatch(r.db), b2=null;
      var up2=Object.assign({},up); if(last){ up2.status='ended'; up2.endedAt=r.serverTimestamp(); up2.expiresAt=hrs(24); }
      b.update(mRef(s.code),up2); b.delete(sub(s.code,'people',u));
      try{ await b.commit(); }catch(e){ b2=r.writeBatch(r.db); b2.update(mRef(s.code),up); b2.delete(sub(s.code,'people',u)); try{ await b2.commit(); }catch(x){ try{ await r.deleteDoc(sub(s.code,'people',u)); }catch(y){} } }
    }
  }catch(e){}
  teardown();
}
function teardown(){
  var s=S; if(!s) return;
  s.unsubs.forEach(function(f){ try{ f(); }catch(e){} });
  clearInterval(s.hb); clearInterval(s.tick); clearInterval(s.qt); clearInterval(s.clock); clearTimeout(s.claimT);
  Object.keys(s.peers).forEach(closePeer);
  [s.audioTrack,s.videoTrack,s.screenTrack].forEach(stopTrack);
  try{ if(s.wake) s.wake.release(); }catch(e){}
  try{ if(actx&&actx.state!=='closed'){ actx.close(); } }catch(e){} actx=null;
  S=null; UI.destroy();
}
function endLocal(msg){
  if(!S) return; var s=S; if(!s.leaving){ s.leaving=true; var r=R(); try{ r.deleteDoc(sub(s.code,'people',me())).catch(function(){}); }catch(e){} }
  teardown(); UI.ended(msg);
}

/* ═══════════════════════════ USER INTERFACE ═══════════════════════════ */
var UI={};
var IC={
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  micoff:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M3 3l18 18"/>',
  cam:'<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3z"/>',
  camoff:'<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3zM3 3l18 18"/>',
  screen:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  hand:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-4a1.5 1.5 0 0 1 3 0v7a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.5 13.5a1.5 1.5 0 0 1 2.4-1.8L8 14"/>',
  chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  leave:'<path d="M3 14c5-5 13-5 18 0l-2 3-4-1.5V13a10 10 0 0 0-6 0v2.5L5 17z"/>',
  flip:'<path d="M3 8a8 8 0 0 1 14-3l2 2M21 4v4h-4M21 16a8 8 0 0 1-14 3l-2-2M3 20v-4h4"/>'
};
function ico(n){ return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>'; }
function safePic(p){ return (typeof p==='string'&&p.length<=300000&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(p))?p:''; }
function avHTML(name,photo,size){
  var pic=safePic(photo), sz=size?'width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*.38)+'px;':'';
  return pic?'<span class="mt-avc" style="'+sz+'"><img alt="" src="'+pic+'"></span>':'<span class="mt-avc" style="'+sz+'background:hsl('+hue(String(name))+' 42% 36%)">'+esc(initials(name))+'</span>';
}

UI.css=function(){
  if($('mt-css')) return; var s=document.createElement('style'); s.id='mt-css';
  s.textContent=`
.mt-incall #ksBottomBar,.mt-incall #ksBbarHandle{display:none!important}
.mt-incall body{overflow:hidden}
.mt-root,.mt-lobby{position:fixed;inset:0;z-index:1900;background:#0b0e14;color:#e8ecf4;display:flex;flex-direction:column;box-sizing:border-box}
.mt-root *,.mt-lobby *{box-sizing:border-box}
.mt-root button,.mt-lobby button{font:inherit;color:inherit;cursor:pointer}
.mt-top{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 8px}
.mt-ttl{min-width:0}.mt-ttl b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mt-ttl span{font-size:12px;color:#8b95ab}
.mt-topr{display:flex;gap:8px;align-items:center;flex:none}
.mt-chip{background:#161b26;border:1px solid #232a3a;border-radius:20px;padding:5px 11px;font-size:12.5px;color:#c9d1e3;white-space:nowrap}
.mt-chip.good::before,.mt-chip.fair::before,.mt-chip.poor::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:#22c55e}
.mt-chip.fair::before{background:#f59e0b}.mt-chip.poor::before{background:#ef4444}
.mt-ib{background:#161b26;border:1px solid #232a3a;border-radius:10px;width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;color:#c9d1e3}
.mt-body{flex:1;min-height:0;display:flex;gap:12px;padding:0 12px 8px}
.mt-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
.mt-stagewrap{position:relative;flex:1;min-height:0}
.mt-stage{position:absolute;inset:0;display:flex}
.mt-strip{display:flex;gap:10px;overflow-x:auto;height:112px;flex:none;padding-bottom:2px}
.mt-tile{position:relative;background:#171d2b;border-radius:14px;overflow:hidden;flex:none;border:2px solid transparent}
.mt-stage .mt-tile{flex:1;width:100%;height:100%}
.mt-strip .mt-tile{width:170px;height:100%}
.mt-tile video{width:100%;height:100%;object-fit:cover;display:block;background:#000}
.mt-tile.mt-sharing video{object-fit:contain}
.mt-tile.mt-mirror video{transform:scaleX(-1)}
.mt-tile.novid video{visibility:hidden}
.mt-av{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:#171d2b}
.mt-tile.novid .mt-av{display:flex}
.mt-avc{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;overflow:hidden;color:#fff;font-weight:700;flex:none;width:76px;height:76px;font-size:28px}
.mt-avc img{width:100%;height:100%;object-fit:cover}
.mt-strip .mt-avc{width:44px;height:44px;font-size:17px}
.mt-nm{position:absolute;left:8px;bottom:8px;max-width:calc(100% - 16px);background:rgba(10,13,20,.72);border-radius:8px;padding:3px 8px;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;gap:6px;align-items:center}
.mt-pin{position:absolute;right:8px;top:8px;background:rgba(10,13,20,.65);border:0;border-radius:8px;width:28px;height:28px;font-size:14px;opacity:0;transition:opacity .15s}
.mt-tile:hover .mt-pin,.mt-tile.pinned .mt-pin{opacity:1}
.mt-tile.mt-speak{border-color:#2f6bff}
.mt-banner{position:absolute;left:50%;top:10px;transform:translateX(-50%);background:#2f6bff;color:#fff;border-radius:20px;padding:6px 14px;font-size:13px;z-index:2;display:none}
.mt-fl{position:absolute;bottom:14px;font-size:34px;pointer-events:none;animation:mtfl 2.6s ease-out forwards;z-index:3}
@keyframes mtfl{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:1}100%{transform:translateY(-220px) scale(1.2);opacity:0}}
.mt-side{display:none;width:350px;flex:none;background:#131824;border:1px solid #232a3a;border-radius:14px;flex-direction:column;min-height:0;overflow:hidden}
.mt-side.open{display:flex}
.mt-sh{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-bottom:1px solid #232a3a;gap:8px}
.mt-tabs{display:flex;gap:4px}.mt-tabs button{background:none;border:0;padding:7px 12px;border-radius:9px;color:#8b95ab;font-size:14px}.mt-tabs button.on{background:#1f2738;color:#fff}
.mt-sb{flex:1;min-height:0;display:flex;flex-direction:column}
.mt-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
.mt-msg{max-width:92%;font-size:14px;line-height:1.35;word-break:break-word}.mt-msg small{display:block;color:#8b95ab;font-size:11.5px;margin-bottom:2px}
.mt-msg div{background:#1f2738;border-radius:12px;padding:8px 11px;display:inline-block}
.mt-msg.mine{align-self:flex-end;text-align:right}.mt-msg.mine div{background:#2f6bff;color:#fff}
.mt-note{font-size:11.5px;color:#8b95ab;padding:4px 12px;text-align:center}
.mt-cin{display:flex;gap:8px;padding:10px;border-top:1px solid #232a3a}
.mt-cin input,.mt-modal input[type=text]{flex:1;min-width:0;background:#0f1320;border:1px solid #2a3248;color:#fff;border-radius:10px;padding:10px 12px;font:inherit;font-size:14px}
.mt-btn{background:#1f2738;border:1px solid #2a3248;border-radius:10px;padding:9px 14px;font-size:14px}
.mt-btn.pri{background:#2f6bff;border-color:#2f6bff;color:#fff}.mt-btn.dan{background:#ef4444;border-color:#ef4444;color:#fff}.mt-btn:disabled{opacity:.5}
.mt-ppl{flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.mt-ppl h4{margin:12px 0 4px;font-size:12px;color:#8b95ab;text-transform:uppercase;letter-spacing:.06em}
.mt-pr{display:flex;align-items:center;gap:10px;padding:6px 4px}
.mt-pr .mt-avc{width:36px;height:36px;font-size:14px}.mt-pn{flex:1;min-width:0;font-size:14px}.mt-pn b{font-weight:600}.mt-pn small{display:block;color:#8b95ab;font-size:11.5px}
.mt-pn i{font-style:normal;font-size:10.5px;background:#2f6bff33;color:#9db8ff;border-radius:6px;padding:1px 6px;margin-left:5px}
.mt-pa{display:flex;gap:4px;flex:none}.mt-pa button{background:#1f2738;border:1px solid #2a3248;border-radius:8px;width:30px;height:30px;font-size:14px;padding:0}
.mt-row{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0}
.mt-sw{display:flex;justify-content:space-between;align-items:center;padding:6px 2px;font-size:14px}
.mt-sw input{width:18px;height:18px;accent-color:#2f6bff}
.mt-bar{display:flex;justify-content:center;gap:10px;padding:8px 10px calc(12px + env(safe-area-inset-bottom));flex-wrap:wrap}
.mt-cb{display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;color:#c9d1e3;font-size:11.5px;position:relative}
.mt-cb .mt-ci{width:48px;height:48px;border-radius:50%;background:#1f2738;display:flex;align-items:center;justify-content:center}
.mt-cb.off .mt-ci{background:#3a1f26;color:#ff8a8a}.mt-cb.on .mt-ci{background:#2f6bff;color:#fff}
.mt-cb.leave .mt-ci{background:#ef4444;color:#fff}
.mt-bd{position:absolute;top:-2px;right:-2px;background:#ef4444;color:#fff;border-radius:10px;font-size:10.5px;min-width:18px;height:18px;display:flex;align-items:center;justify-content:center;padding:0 4px}
.mt-react{position:absolute;bottom:92px;left:50%;transform:translateX(-50%);background:#161b26;border:1px solid #2a3248;border-radius:30px;padding:8px 12px;display:none;gap:6px;z-index:4}
.mt-react.open{display:flex}.mt-react button{background:none;border:0;font-size:26px;padding:2px 4px}
.mt-modalbg{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:1950;display:flex;align-items:center;justify-content:center;padding:16px}
.mt-modal{background:#131824;border:1px solid #232a3a;border-radius:16px;padding:18px;width:100%;max-width:420px;max-height:86vh;overflow:auto;color:#e8ecf4}
.mt-modal h3{margin:0 0 6px;font-size:18px}.mt-modal p{color:#9aa5bd;font-size:13.5px;margin:6px 0}
.mt-lobby{align-items:center;justify-content:center;overflow:auto;padding:16px}
.mt-lcard{width:100%;max-width:520px;display:flex;flex-direction:column;gap:12px}
.mt-prev{position:relative;aspect-ratio:16/10;background:#171d2b;border-radius:16px;overflow:hidden}
.mt-prev video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}
.mt-prev .mt-av{display:flex}.mt-prev.hasv .mt-av{display:none}
.mt-pill{position:fixed;right:14px;bottom:calc(92px + env(safe-area-inset-bottom));z-index:1800;background:#2f6bff;color:#fff;border:0;border-radius:30px;padding:10px 16px;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.35);cursor:pointer}
.mt-toasts{position:fixed;top:calc(12px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2100;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;width:92%;max-width:420px}
.mt-toast{background:#1f2738;color:#fff;border-radius:12px;padding:9px 14px;font-size:13.5px;box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .3s}.mt-toast.out{opacity:0}
@media(max-width:900px){
 .mt-side{position:fixed;left:0;right:0;bottom:0;height:70%;z-index:5;border-radius:18px 18px 0 0;width:auto}
 .mt-strip{height:92px}.mt-strip .mt-tile{width:128px}
 .mt-cb span.lb{display:none}.mt-cb .mt-ci{width:44px;height:44px}.mt-bar{gap:7px}
 .mt-react{bottom:76px}
}
.mt-page{max-width:880px;margin:0 auto;padding:8px 4px 40px}
.mt-hero{background:linear-gradient(135deg,var(--accent,#2f6bff),#7c3aed);color:#fff;border-radius:20px;padding:26px 22px}
.mt-hero h1{margin:0 0 6px;font-size:1.7rem}.mt-hero p{margin:0;opacity:.92;max-width:520px}
.mt-act{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:16px 0}
@media(max-width:640px){.mt-act{grid-template-columns:1fr}}
.mt-card{background:var(--surface,#fff);border:1px solid var(--border,#ddd);border-radius:16px;padding:16px}
.mt-card h3{margin:0 0 8px}.mt-card input{width:100%;margin:6px 0 10px}
.mt-sv{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--border,#ddd)}.mt-sv:last-child{border:0}
.mt-sv .mt-svt{flex:1;min-width:0}.mt-sv b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mt-sv small{color:var(--muted,#777)}
.mt-live{background:#22c55e22;color:#16a34a;border-radius:8px;padding:1px 8px;font-size:11.5px;margin-left:6px}
.mt-small{font-size:12.5px;color:var(--muted,#777);margin-top:10px}
`; document.head.appendChild(s);
};

/* ───── building the call screen ───── */
UI.build=function(){
  UI.css(); UI.destroy(true);
  var d=document.createElement('div'); d.id='mtCall'; d.className='mt-root';
  d.innerHTML='<div class="mt-top"><div class="mt-ttl"><b id="mtTitle"></b><span id="mtCode"></span></div><div class="mt-topr"><span class="mt-chip" id="mtClock">0:00</span><span class="mt-chip good" id="mtNet">Good</span><button class="mt-ib" id="mtMin" title="Minimise" aria-label="Minimise">▾</button></div></div>'
   +'<div class="mt-body"><div class="mt-main"><div class="mt-stagewrap"><div class="mt-banner" id="mtBan">You are sharing your screen</div><div id="mtStage" class="mt-stage"></div><div id="mtFloat"></div></div><div id="mtStrip" class="mt-strip"></div></div>'
   +'<aside id="mtSide" class="mt-side"></aside></div><div class="mt-react" id="mtReact"></div><div class="mt-bar" id="mtBar"></div>';
  document.body.appendChild(d);
  document.documentElement.classList.add('mt-incall');
  d.addEventListener('click',onClick);
  $('mtBar').addEventListener('click',onBar);
  $('mtMin').onclick=function(){ minimise(true); };
  var re=$('mtReact'); ['👍','👏','❤️','😂','😮','🎉'].forEach(function(e){ var b=document.createElement('button'); b.textContent=e; b.onclick=function(){ sendReaction(e); re.classList.remove('open'); }; re.appendChild(b); });
  if(window.innerWidth>900) S.panel='chat';
  UI.header(); UI.controls(); UI.openPanel(S.panel);
};
UI.destroy=function(keepClass){
  var c=$('mtCall'); if(c) c.remove(); var p=$('mtPill'); if(p) p.remove();
  if(!keepClass) document.documentElement.classList.remove('mt-incall');
};
function minimise(on){
  if(!S) return; S.minimized=on; var c=$('mtCall'); if(!c) return;
  c.style.display=on?'none':''; document.documentElement.classList.toggle('mt-incall',!on);
  var p=$('mtPill'); if(p) p.remove();
  if(on){ p=document.createElement('button'); p.id='mtPill'; p.className='mt-pill'; p.onclick=function(){ minimise(false); }; document.body.appendChild(p); UI.clock(); }
  else { UI.tiles(); }
}
UI.header=function(){
  if(!S||!S.meet||!$('mtTitle')) return;
  $('mtTitle').textContent=S.meet.title||'Alio Meet';
  var n=Object.keys(S.people).filter(function(u){return S.people[u].alive;}).length;
  $('mtCode').textContent=S.code+' · '+n+' of '+MAX+' here';
  var b=$('mtBan'); if(b) b.style.display=S.screenTrack?'block':'none';
};
UI.clock=function(){
  if(!S) return; var t=ms(S.meet&&S.meet.createdAt)||S.joinedMs, s=(Date.now()-t)/1000;
  var el=$('mtClock'); if(el) el.textContent=fmtDur(s);
  var p=$('mtPill'); if(p) p.textContent='📹 In a meeting · '+fmtDur(s)+' · Return';
  if(S.meet&&s>MEET_MAX_H*3600&&isHost()&&!S.autoEnded){ S.autoEnded=true; endForAll(); }
};
UI.net=function(){ var n=$('mtNet'); if(!n||!S) return; n.className='mt-chip '+S.q; n.textContent=S.q==='good'?'Good':S.q==='fair'?'Unstable':'Poor connection'; };

/* ───── tiles ───── */
function mkTile(u){
  var t=document.createElement('div'); t.className='mt-tile novid'; t.dataset.u=u;
  t.innerHTML='<video playsinline autoplay></video><div class="mt-av"></div><div class="mt-nm"></div><button class="mt-pin" title="Pin" aria-label="Pin">📌</button>';
  var v=t.querySelector('video'); v.muted=(u===me()); v.setAttribute('playsinline','');
  t.querySelector('.mt-pin').onclick=function(e){ e.stopPropagation(); S.pinned=S.pinned===u?null:u; UI.layout(); UI.tiles(); };
  t.ondblclick=function(){ try{ if(document.fullscreenElement) document.exitFullscreen(); else if(t.requestFullscreen) t.requestFullscreen(); }catch(e){} };
  return t;
}
function info(u){
  if(u===me()) return {name:myName(),photo:myPhoto(),mic:S.mic,cam:S.cam||!!S.screenTrack,hand:S.hand,sharing:!!S.screenTrack};
  var p=S.people[u]||{}; return {name:p.name||'Guest',photo:p.photo,mic:p.mic,cam:p.cam||p.sharing,hand:p.hand,sharing:p.sharing};
}
function updTile(u){
  var t=S.tiles[u]; if(!t) return; var i=info(u), v=t.querySelector('video');
  var stream=u===me()?S.localStream:(S.peers[u]&&S.peers[u].stream);
  if(stream&&v.srcObject!==stream) v.srcObject=stream;
  var show=i.cam&&(u===me()?!!outVideo():!!(stream&&stream.getVideoTracks().length));
  t.classList.toggle('novid',!show); t.classList.toggle('mt-sharing',!!i.sharing);
  t.classList.toggle('mt-mirror',u===me()&&!S.screenTrack); t.classList.toggle('pinned',S.pinned===u);
  var key=i.name+'|'+(i.photo||'').length; var av=t.querySelector('.mt-av'); if(av.dataset.k!==key){ av.dataset.k=key; av.innerHTML=avHTML(i.name,i.photo); }
  var nm=t.querySelector('.mt-nm'); nm.textContent=''; var s=document.createElement('span'); s.textContent=i.name+(u===me()?' (You)':''); nm.appendChild(s);
  if(!i.mic){ var m=document.createElement('span'); m.textContent='🔇'; nm.appendChild(m); }
  if(i.hand){ var h=document.createElement('span'); h.textContent='✋'; nm.appendChild(h); }
  if(i.sharing){ var sh=document.createElement('span'); sh.textContent='🖥️'; nm.appendChild(sh); }
  if(v.paused&&v.srcObject) v.play().catch(function(){});
}
UI.tiles=function(){
  if(!S||!$('mtStage')) return;
  var ids=[me()].concat(Object.keys(S.people).filter(function(u){ return u!==me()&&S.people[u].alive; }));
  Object.keys(S.tiles).forEach(function(u){ if(ids.indexOf(u)<0){ S.tiles[u].remove(); delete S.tiles[u]; } });
  ids.forEach(function(u){ if(!S.tiles[u]) S.tiles[u]=mkTile(u); updTile(u); });
  UI.layout();
};
UI.layout=function(){
  if(!S||!$('mtStage')) return; var stage=$('mtStage'), strip=$('mtStrip'), ids=Object.keys(S.tiles); if(!ids.length) return;
  var others=ids.filter(function(u){ return u!==me(); }), main;
  if(S.sharingUid&&S.tiles[S.sharingUid]) main=S.sharingUid;
  else if(S.pinned&&S.tiles[S.pinned]) main=S.pinned;
  else if(!others.length) main=me();
  else main=(S.speaker&&S.speaker!==me()&&S.tiles[S.speaker])?S.speaker:(S.main&&S.main!==me()&&S.tiles[S.main]?S.main:others[0]);
  S.main=main;
  ids.forEach(function(u){ var t=S.tiles[u], want=u===main?stage:strip; if(t.parentNode!==want){ want.appendChild(t); var v=t.querySelector('video'); if(v&&v.srcObject) v.play().catch(function(){}); } });
  strip.style.display=ids.length>1?'flex':'none'; UI.header();
};
UI.speaking=function(){
  if(!S) return; Object.keys(S.tiles).forEach(function(u){ var on=(S.levels[u]||0)>0.04&&info(u).mic; S.tiles[u].classList.toggle('mt-speak',!!on); });
};
UI.float=function(e){
  var f=$('mtFloat'); if(!f) return; var s=document.createElement('span'); s.className='mt-fl'; s.textContent=e; s.style.left=(8+Math.random()*80)+'%'; f.appendChild(s); setTimeout(function(){ s.remove(); },2700);
};

/* ───── control bar ───── */
UI.controls=function(){
  var bar=$('mtBar'); if(!bar||!S) return;
  var canShare=!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia)&&!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  var n=Object.keys(S.people).filter(function(u){return S.people[u].alive;}).length;
  function b(act,icon,label,cls,badge){ return '<button class="mt-cb '+(cls||'')+'" data-act="'+act+'" aria-label="'+label+'"><span class="mt-ci">'+ico(icon)+'</span><span class="lb">'+label+'</span>'+(badge?'<span class="mt-bd">'+badge+'</span>':'')+'</button>'; }
  bar.innerHTML=b('mic',S.mic?'mic':'micoff','Mic',S.mic?'':'off')+b('cam',S.cam?'cam':'camoff','Cam',S.cam?'':'off')
    +(('ontouchstart' in window)&&S.cam?b('flip','flip','Flip',''):'')
    +(canShare?b('share','screen','Share',S.screenTrack?'on':''):'')
    +b('react','smile','React','')+b('hand','hand','Hand',S.hand?'on':'')
    +b('chat','chat','Chat',S.panel==='chat'?'on':'',S.unread||0)+b('people','users','People',S.panel==='people'?'on':'',n)
    +b('leave','leave','Leave','leave');
};
function onBar(e){
  var el=e.target.closest('[data-act]'); if(!el||!S) return; var a=el.dataset.act;
  if(a!=='react') $('mtReact').classList.remove('open');
  if(a==='mic') setMic(!S.mic); else if(a==='cam') setCam(!S.cam); else if(a==='flip') flipCam();
  else if(a==='share') S.screenTrack?stopShare():startShare();
  else if(a==='react') $('mtReact').classList.toggle('open');
  else if(a==='hand') toggleHand();
  else if(a==='chat'||a==='people') UI.openPanel(S.panel===a?null:a);
  else if(a==='leave') leaveAsk();
}
function leaveAsk(){
  var others=Object.keys(S.people).filter(function(u){ return u!==me()&&S.people[u].alive; });
  if(!(isHost()&&others.length)){ leave().then(function(){ UI.ended(null); }); return; }
  modal('<h3>Leave the meeting?</h3><p>You are the host. If you leave, the person who has been here longest becomes host. Or end the meeting for everyone.</p><div class="mt-row"><button class="mt-btn pri" data-m="leave">Leave meeting</button><button class="mt-btn dan" data-m="end">End for everyone</button><button class="mt-btn" data-m="x">Stay</button></div>',function(v,close){
    if(v==='x') return close();
    close(); if(v==='end'){ endForAll().then(function(){}); } else leave().then(function(){ UI.ended(null); });
  });
}
function modal(html,onPick){
  var bg=document.createElement('div'); bg.className='mt-modalbg'; bg.innerHTML='<div class="mt-modal">'+html+'</div>';
  document.body.appendChild(bg);
  function close(){ bg.remove(); }
  bg.addEventListener('click',function(e){ if(e.target===bg) return close(); var m=e.target.closest('[data-m]'); if(m&&onPick) onPick(m.dataset.m,close,m); });
  return {el:bg,close:close};
}
function onClick(e){
  var el=e.target.closest('[data-a]'); if(!el||!S) return; var a=el.dataset.a, u=el.dataset.u;
  if(a==='tabchat') UI.openPanel('chat'); else if(a==='tabppl') UI.openPanel('people'); else if(a==='sidex') UI.openPanel(null);
  else if(a==='copy') copyText(linkFor(S.code)); else if(a==='sendlink') sendLinkPicker(S.code,(S.meet&&S.meet.title)||'Alio Meet');
  else if(a==='invite') inviteSheet(); else if(a==='mute') hostCmd(u,'mute'); else if(a==='camoff') hostCmd(u,'cam'); else if(a==='stopsh') hostCmd(u,'stopshare');
  else if(a==='give') ksAsk('Make '+((S.people[u]&&S.people[u].name)||'this person')+' the host? You will stay in the meeting as a regular member.',function(){ giveHost(u); },{title:'Change host',okText:'Make host',danger:false});
  else if(a==='kick') ksAsk('Remove '+((S.people[u]&&S.people[u].name)||'this person')+' from the meeting? You can invite them back later.',function(){ kick(u); },{title:'Remove person',okText:'Remove',danger:true});
  else if(a==='muteall') muteAll(); else if(a==='endall') ksAsk('End the meeting for everyone?',function(){ endForAll(); },{title:'End meeting',okText:'End for everyone',danger:true});
  else if(a==='reinvite'){ inviteUser(u).then(function(ok){ toast(ok?'Invitation sent':'Could not send the invitation.'); }); }
  else if(a==='rename'){ var t=$('mtRn'); if(t) renameMeet(t.value).then(function(){ toast('Renamed'); }); }
}

/* ───── side panel ───── */
UI.openPanel=function(p){
  if(!S) return; S.panel=p; var side=$('mtSide'); if(!side) return;
  side.classList.toggle('open',!!p); if(!p){ UI.controls(); return; }
  var n=Object.keys(S.people).filter(function(u){return S.people[u].alive;}).length;
  side.innerHTML='<div class="mt-sh"><div class="mt-tabs"><button data-a="tabchat" class="'+(p==='chat'?'on':'')+'">Chat</button><button data-a="tabppl" class="'+(p==='people'?'on':'')+'">People ('+n+')</button></div><button class="mt-ib" data-a="sidex" aria-label="Close">✕</button></div><div class="mt-sb" id="mtSb"></div>';
  var sb=$('mtSb');
  if(p==='chat'){
    S.unread=0;
    sb.innerHTML='<div class="mt-msgs" id="mtMsgs"></div><div class="mt-note">Meeting chat is deleted automatically within 48 hours.</div><div class="mt-cin"><input type="text" id="mtChatIn" maxlength="500" placeholder="Message everyone" autocomplete="off"><button class="mt-btn pri" id="mtChatSend">Send</button></div>';
    var inp=$('mtChatIn'), go=function(){ var v=inp.value; if(!v.trim()) return; inp.value=''; sendChat(v).then(function(ok){ if(!ok) inp.value=v; }); };
    $('mtChatSend').onclick=go; inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); go(); } };
    UI.chat();
  }else{ sb.innerHTML='<div class="mt-ppl" id="mtPpl"></div>'; UI.panel(); }
  UI.controls();
};
UI.chat=function(){
  var box=$('mtMsgs'); if(!box||!S||S.panel!=='chat') return; var stick=box.scrollTop+box.clientHeight>=box.scrollHeight-40;
  box.textContent='';
  if(!S.chat.length){ var e=document.createElement('div'); e.className='mt-note'; e.style.margin='auto'; e.textContent='No messages yet.'; box.appendChild(e); }
  S.chat.forEach(function(m){
    var d=document.createElement('div'); d.className='mt-msg'+(m.uid===me()?' mine':''); var sm=document.createElement('small'), tx=document.createElement('div');
    var t=ms(m.at); sm.textContent=(m.uid===me()?'You':m.name||'Someone')+(t?' · '+new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''); tx.textContent=m.text; d.appendChild(sm); d.appendChild(tx); box.appendChild(d);
  });
  if(stick) box.scrollTop=box.scrollHeight;
};
UI.panel=function(){
  if(!S) return; var tb=document.querySelector('[data-a="tabppl"]'); if(tb) tb.textContent='People ('+Object.keys(S.people).filter(function(u){return S.people[u].alive;}).length+')';
  if(S.panel!=='people') return; var box=$('mtPpl'); if(!box) return;
  var host=isHost(), alive=Object.keys(S.people).filter(function(u){ return S.people[u].alive; });
  alive.sort(function(a,b){ return (a===S.meet.hostUid?-1:b===S.meet.hostUid?1:0)||(ms(S.people[a].joinedAt)-ms(S.people[b].joinedAt)); });
  var h='<div class="mt-row"><button class="mt-btn" data-a="copy">🔗 Copy link</button><button class="mt-btn" data-a="sendlink">📨 Send in chat</button>'+(host?'<button class="mt-btn pri" data-a="invite">➕ Invite someone</button>':'')+'</div><h4>In this meeting</h4>';
  alive.forEach(function(u){
    var p=S.people[u], isMe=u===me(), isH=u===S.meet.hostUid;
    h+='<div class="mt-pr">'+avHTML(p.name,p.photo,36)+'<div class="mt-pn"><b>'+esc(p.name||'Guest')+'</b>'+(isH?'<i>Host</i>':'')+(isMe?'<i>You</i>':'')+'<small>'+(p.mic?'🎙️':'🔇')+' '+(p.cam?'📷':'📷✕')+(p.hand?' ✋':'')+(p.sharing?' 🖥️':'')+'</small></div>';
    if(host&&!isMe) h+='<div class="mt-pa"><button data-a="mute" data-u="'+u+'" title="Mute">🔇</button><button data-a="camoff" data-u="'+u+'" title="Turn camera off">📷</button>'+(p.sharing?'<button data-a="stopsh" data-u="'+u+'" title="Stop sharing">🖥️</button>':'')+'<button data-a="give" data-u="'+u+'" title="Make host">👑</button><button data-a="kick" data-u="'+u+'" title="Remove">⛔</button></div>';
    h+='</div>';
  });
  if(host){
    var P=S.meet.perms||{};
    h+='<h4>Meeting settings</h4><div class="mt-row"><input type="text" id="mtRn" maxlength="60" value="'+esc(S.meet.title||'')+'" style="flex:1;min-width:0;background:#0f1320;border:1px solid #2a3248;color:#fff;border-radius:10px;padding:8px 10px"><button class="mt-btn" data-a="rename">Rename</button></div>';
    [['mic','Allow microphones'],['cam','Allow cameras'],['screen','Allow screen sharing'],['chat','Allow chat'],['react','Allow reactions']].forEach(function(x){
      h+='<label class="mt-sw"><span>'+x[1]+'</span><input type="checkbox" data-perm="'+x[0]+'" '+(P[x[0]]!==false?'checked':'')+'></label>';
    });
    h+='<div class="mt-row"><button class="mt-btn" data-a="muteall">🔇 Mute everyone</button><button class="mt-btn dan" data-a="endall">End for everyone</button></div>';
    var rem=(S.meet.removedUids||[]).filter(function(u){ return !(S.meet.slots&&S.meet.slots[u]); });
    if(rem.length){ h+='<h4>Removed people</h4>'; rem.forEach(function(u){ h+='<div class="mt-pr"><div class="mt-pn"><b>'+esc((S.meet.everNames&&S.meet.everNames[u])||S.seenNames[u]||'Someone')+'</b><small>Removed. Inviting them lets them join again.</small></div><div class="mt-pa"><button data-a="reinvite" data-u="'+u+'" title="Invite again" style="width:auto;padding:0 10px">Invite</button></div></div>'; }); }
  }
  box.innerHTML=h;
  box.querySelectorAll('[data-perm]').forEach(function(c){ c.onchange=function(){ setPerm(c.dataset.perm,c.checked); }; });
};

/* ───── ending screen ───── */
UI.ended=function(msg){
  UI.css(); var old=$('mtEnd'); if(old) old.remove();
  var d=document.createElement('div'); d.id='mtEnd'; d.className='mt-modalbg';
  d.innerHTML='<div class="mt-modal" style="text-align:center"><h3>'+esc(msg?'Meeting over':'You left the meeting')+'</h3><p>'+esc(msg||'Your camera and microphone are off. Nothing was recorded.')+'</p><div class="mt-row" style="justify-content:center"><button class="mt-btn pri" id="mtEndOk">Back to Alio Meet</button></div></div>';
  document.body.appendChild(d); $('mtEndOk').onclick=function(){ d.remove(); try{ if(window.curPage==='meet') go('meet'); else go('meet'); }catch(e){} };
};

/* ───── inviting people (host) ───── */
function inviteSheet(){
  var m=modal('<h3>Invite someone</h3><p>Type their Alio username or paste their account ID. If they are using Alio, they will see an invitation they can accept or decline. This also works for someone you removed earlier.</p><div class="mt-row"><input type="text" id="mtInvIn" placeholder="Username or account ID" autocomplete="off" style="flex:1;min-width:0"><button class="mt-btn pri" id="mtInvGo">Find</button></div><div id="mtInvOut"></div><p style="font-size:12px">Email addresses are private in Alio, so people cannot be found by email. Ask them for their username.</p><h4 style="margin:12px 0 4px;font-size:12px;color:#8b95ab">YOUR CHATS</h4><div id="mtInvList"></div><div class="mt-row"><button class="mt-btn" data-m="x">Close</button></div>',function(v,close,el){
    if(v==='x') return close();
    if(v==='inv'){ el.disabled=true; inviteUser(el.dataset.u).then(function(ok){ el.textContent=ok?'Invited ✓':'Failed'; if(!ok) el.disabled=false; }); }
  });
  var out=$('mtInvOut'), list=$('mtInvList');
  function row(u,name,pic,sub){ return '<div class="mt-pr">'+avHTML(name,pic,36)+'<div class="mt-pn"><b>'+esc(name)+'</b><small>'+esc(sub||'')+'</small></div><div class="mt-pa"><button data-m="inv" data-u="'+esc(u)+'" style="width:auto;padding:0 12px">Invite</button></div></div>'; }
  var rows=[]; try{
    if(typeof dmChats!=='undefined') dmChats.forEach(function(c){ if(c.status!=='accepted'||c.blockedBy) return; var u=(c.members||[]).filter(function(x){return x!==me();})[0]; if(!u||S.meet.slots[u]) return; var p=dmPerson(u); rows.push(row(u,p.name||'Alio user',p.pic,p.username?'@'+p.username:'')); });
  }catch(e){}
  list.innerHTML=rows.length?rows.join(''):'<p>No chats yet.</p>';
  $('mtInvGo').onclick=async function(){
    var q=$('mtInvIn').value.trim().replace(/^@/,''); if(!q) return; out.innerHTML='<p>Searching…</p>'; var r=R(), K=window.KSFirebase, uidFound=null, prof=null;
    try{
      if(q.indexOf('@')>0){ out.innerHTML='<p>Emails cannot be searched. Please use the username.</p>'; return; }
      if(/^[A-Za-z0-9]{20,40}$/.test(q)){ var s=await r.getDoc(r.doc(r.db,'publicProfiles',q)); if(s.exists()){ uidFound=q; prof=s.data(); } }
      if(!uidFound&&K&&K.lookupUsername){ var f=await K.lookupUsername(q); if(f&&f.uid){ uidFound=f.uid; prof=f.profile; } }
    }catch(e){ out.innerHTML='<p>Search failed. Please try again.</p>'; return; }
    if(!uidFound){ out.innerHTML='<p>No one found with that username or ID.</p>'; return; }
    if(uidFound===me()){ out.innerHTML='<p>That is you.</p>'; return; }
    if(S.meet.slots&&S.meet.slots[uidFound]){ out.innerHTML='<p>They are already in the meeting.</p>'; return; }
    out.innerHTML=row(uidFound,(prof&&prof.displayName)||'Alio user',prof&&prof.photoDataUrl,prof&&prof.username?'@'+prof.username:'');
  };
  $('mtInvIn').onkeydown=function(e){ if(e.key==='Enter') $('mtInvGo').click(); };
}
/* send the meeting link into your Alio chats / groups */
function sendLinkPicker(code,title){
  var K=window.KSFirebase; if(!K) return; var rows=[];
  try{
    if(typeof dmChats!=='undefined') dmChats.forEach(function(c){ if(c.status!=='accepted'||c.blockedBy) return; var u=(c.members||[]).filter(function(x){return x!==me();})[0]; if(u) rows.push({t:'dm',id:u,name:dmPerson(u).name}); });
    if(typeof gcGroups!=='undefined') gcGroups.forEach(function(x){ rows.push({t:'gc',id:x.id,name:'👥 '+(x.name||'Group')}); });
  }catch(e){}
  var m=modal('<h3>Send meeting link to…</h3><div id="mtSl" style="max-height:50vh;overflow:auto"></div><div class="mt-row"><button class="mt-btn" data-m="x">Close</button></div>',function(v,close){ if(v==='x') close(); });
  var box=$('mtSl'); if(!rows.length){ box.innerHTML='<p>No chats to send to yet.</p>'; return; }
  rows.forEach(function(r){
    var b=document.createElement('button'); b.className='mt-btn'; b.style.cssText='width:100%;text-align:left;margin:3px 0'; b.textContent=r.name; box.appendChild(b);
    b.onclick=function(){ if(b.disabled) return; b.disabled=true; var text='Join my Alio Meet "'+title+'": '+linkFor(code); var p=r.t==='dm'?K.dmSend(r.id,text):K.gcSend(r.id,text); p.then(function(){ b.textContent=r.name+'  ✓ Sent'; }).catch(function(){ b.disabled=false; toast('Could not send.'); }); };
  });
}

/* ───── lobby: preview before joining ───── */
async function openLobby(code,opts){
  opts=opts||{}; UI.css();
  if(!me()){ try{ ksAlert('Please sign in to use Alio Meet.','ok'); go('auth'); }catch(e){} return; }
  if(!supported()){ try{ ksAlert('Your browser cannot do video calls. Please use an up-to-date Chrome, Edge, Safari or Firefox.'); }catch(e){} return; }
  if(S){ if(S.code===code){ minimise(false); } else toast('Leave your current meeting first.'); return; }
  if(L) closeLobby();
  var d=document.createElement('div'); d.id='mtLobby'; d.className='mt-lobby'; document.body.appendChild(d);
  document.documentElement.classList.add('mt-incall');
  d.innerHTML='<div class="mt-lcard"><div class="mt-modal" style="margin:auto;text-align:center"><p>Getting ready…</p></div></div>';
  L={code:code,opts:opts,audio:null,video:null,mic:true,cam:true,el:d};
  var meet=null;
  if(!opts.create){
    try{ var snap=await R().getDoc(mRef(code)); if(!snap.exists()){ return lobbyMsg('This meeting does not exist or has been deleted.'); } meet=snap.data(); }
    catch(e){ return lobbyMsg('Could not open this meeting. Check your connection and the link, then try again.'); }
    if(meet.status!=='live') return lobbyMsg('This meeting has ended.');
    if((meet.removedUids||[]).indexOf(me())>=0&&!opts.inviteId) return lobbyMsg('The host removed you from this meeting. Only the host can invite you back in.');
  }
  var title=opts.create?(opts.title||'Alio Meet'):(meet.title||'Alio Meet');
  var count=meet?Object.keys(meet.slots||{}).length:0;
  d.innerHTML='<div class="mt-lcard"><div><h2 style="margin:0 0 2px">'+esc(title)+'</h2><div style="color:#8b95ab;font-size:13px">'+(opts.create?'You are the host. Check your camera and microphone, then start.':'Hosted by '+esc(meet.hostName||'someone')+' · '+count+' of '+MAX+' in the meeting')+'</div></div>'
   +'<div class="mt-prev" id="mtPrev"><video playsinline autoplay muted></video><div class="mt-av">'+avHTML(myName(),myPhoto())+'</div></div>'
   +'<div class="mt-row" style="justify-content:center"><button class="mt-cb" id="mtLm" data-t="mic"><span class="mt-ci">'+ico('mic')+'</span><span class="lb">Mic</span></button><button class="mt-cb" id="mtLc" data-t="cam"><span class="mt-ci">'+ico('cam')+'</span><span class="lb">Camera</span></button></div>'
   +'<div id="mtLmsg" style="color:#f59e0b;font-size:13px;text-align:center;min-height:18px"></div>'
   +'<div class="mt-row" style="justify-content:center"><button class="mt-btn" id="mtLx">Cancel</button><button class="mt-btn pri" id="mtLj" style="min-width:150px">'+(opts.create?'Start meeting':'Join now')+'</button></div>'
   +'<div style="color:#8b95ab;font-size:12px;text-align:center">Your video and voice go straight to the others and are never recorded. Meeting chat is deleted within 48 hours.</div></div>';
  $('mtLx').onclick=closeLobby;
  var lm=$('mtLm'), lc=$('mtLc');
  function paint(){
    lm.classList.toggle('off',!L.mic||!L.audio); lm.querySelector('.mt-ci').innerHTML=ico(L.mic&&L.audio?'mic':'micoff');
    lc.classList.toggle('off',!L.cam||!L.video); lc.querySelector('.mt-ci').innerHTML=ico(L.cam&&L.video?'cam':'camoff');
    var prev=$('mtPrev'); if(prev){ var v=prev.querySelector('video'); var on=L.cam&&L.video; prev.classList.toggle('hasv',!!on); if(on&&v.srcObject!==L.stream) v.srcObject=L.stream; }
    var msg=[]; if(!L.audio) msg.push('Microphone is blocked or missing. Others will not hear you.'); if(!L.video) msg.push('Camera is blocked or missing. You will join with video off.');
    $('mtLmsg').textContent=msg.join(' ');
  }
  var media=await getLocalMedia(true); if(!L||L.code!==code) { stopTrack(media.audio); stopTrack(media.video); return; }
  L.audio=media.audio; L.video=media.video; L.stream=new MediaStream(media.video?[media.video]:[]); paint();
  lm.onclick=async function(){
    if(!L.audio){ var m2=await getLocalMedia(false); if(L&&m2.audio){ L.audio=m2.audio; L.mic=true; } else toast('Microphone is blocked. Allow it in your browser settings.',true); }
    else L.mic=!L.mic; if(L) paint();
  };
  lc.onclick=async function(){
    if(!L.video){ var m3=await navigator.mediaDevices.getUserMedia({video:true}).catch(function(){return null;}); if(L&&m3){ L.video=m3.getVideoTracks()[0]; L.stream=new MediaStream([L.video]); L.cam=true; } else toast('Camera is blocked. Allow it in your browser settings.',true); }
    else L.cam=!L.cam; if(L) paint();
  };
  $('mtLj').onclick=async function(){
    var btn=$('mtLj'); btn.disabled=true; btn.textContent='Joining…';
    var st=newState(code); st.mic=!!(L.mic&&L.audio); st.cam=!!(L.cam&&L.video);
    st.audioTrack=L.audio; st.videoTrack=st.cam?L.video:null; if(!st.cam&&L.video) stopTrack(L.video);
    if(st.audioTrack) st.audioTrack.enabled=st.mic;
    S=st; var res=await doJoin(code,{create:opts.create,title:opts.title,inviteId:opts.inviteId});
    if(!res.ok){ S=null; if(!L){ stopTrack(st.audioTrack); stopTrack(st.videoTrack); return; } if(!st.cam&&L.video){ /* camera was stopped above; ask again next time */ L.video=null; L.stream=new MediaStream(); } btn.disabled=false; btn.textContent=opts.create?'Start meeting':'Join now'; $('mtLmsg').textContent=res.msg; paint(); return; }
    var l=L; L=null; l.el.remove();
    enterCall();
  };
}
function lobbyMsg(msg){
  var d=L&&L.el; if(!d) return; d.innerHTML='<div class="mt-modal" style="margin:auto;text-align:center"><h3>Alio Meet</h3><p>'+esc(msg)+'</p><div class="mt-row" style="justify-content:center"><button class="mt-btn pri" id="mtLmx">OK</button></div></div>';
  $('mtLmx').onclick=closeLobby;
}
function closeLobby(){
  if(!L) return; stopTrack(L.audio); stopTrack(L.video); if(L.el) L.el.remove(); L=null;
  if(!S) document.documentElement.classList.remove('mt-incall');
}
function enterCall(){
  S.joined=true; S.joinedMs=Date.now(); S.localStream=new MediaStream(outVideo()?[outVideo()]:[]);
  UI.build(); startListeners();
  if(S.audioTrack) watchAudio(me(),new MediaStream([S.audioTrack]));
  UI.tiles();
  try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(w){ if(S) S.wake=w; else w.release(); }).catch(function(){}); }catch(e){}
  if(location.search.indexOf('mjoin')>=0){ try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} }
}

/* ═══════════════════════════ THE MEET PAGE ═══════════════════════════ */
function fmtDate(t){ var v=ms(t); return v?new Date(v).toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''; }
window.renderMeet=function renderMeet(){
  UI.css(); var signed=!!me();
  var back='<button class="btn btn-ghost" onclick="go(\'home\')" style="margin-bottom:10px">← Home</button>';
  var h='<div class="mt-page">'+back+'<div class="mt-hero"><h1>📹 Alio Meet</h1><p>Free video meetings for up to 6 people. No downloads, no recording. Start one, share the link, and talk.</p></div>';
  if(!supported()) h+='<div class="mt-card" style="margin-top:16px"><h3>Your browser can\'t do video calls</h3><p>Please use an up-to-date Chrome, Edge, Safari or Firefox.</p></div>';
  else if(!signed) h+='<div class="mt-card" style="margin-top:16px"><h3>Sign in to start or join a meeting</h3><p class="mt-small">A free Alio account is needed so people in the meeting can see who is who.</p><button class="btn btn-primary" onclick="go(\'auth\')">Sign in</button></div>';
  else{
    if(S) h+='<div class="mt-card" style="margin-top:16px"><h3>You are in a meeting</h3><p class="mt-small">'+esc((S.meet&&S.meet.title)||'Alio Meet')+'</p><button class="btn btn-primary" id="mtRet">Return to meeting</button></div>';
    h+='<div class="mt-act"><div class="mt-card"><h3>Start a meeting</h3><input class="ks-input" id="mtNewTitle" maxlength="60" placeholder="Meeting name (optional)"><button class="btn btn-primary" id="mtStart" style="width:100%">📹 Start a meeting</button></div>'
      +'<div class="mt-card"><h3>Join with a link or code</h3><input class="ks-input" id="mtJoinIn" placeholder="Paste the link or code"><button class="btn btn-primary" id="mtJoin" style="width:100%">Join</button><div id="mtJoinErr" class="mt-small" style="color:#ef4444"></div></div></div>'
      +'<div class="mt-card"><h3>Your recent meetings</h3><div id="mtSaved"><p class="mt-small">Loading…</p></div><div class="mt-small">Meetings and their chat are deleted automatically, at most 48 hours after they end. Video and voice are never recorded.</div></div>';
  }
  h+='</div>'; appEl.innerHTML=h;
  if(!signed||!supported()) return;
  var rt=$('mtRet'); if(rt) rt.onclick=function(){ minimise(false); };
  $('mtStart').onclick=function(){ openLobby(newCode(),{create:true,title:$('mtNewTitle').value.trim()||'Alio Meet'}); };
  var jin=$('mtJoinIn'), go2=function(){ var c=parseCode(jin.value); if(!c){ $('mtJoinErr').textContent='That does not look like a meeting link or code.'; return; } $('mtJoinErr').textContent=''; openLobby(c); };
  $('mtJoin').onclick=go2; jin.onkeydown=function(e){ if(e.key==='Enter') go2(); };
  var it=window.__ksMeetIntent; window.__ksMeetIntent=null; if(it==='join') setTimeout(function(){ jin.focus(); },50); else if(it==='start') setTimeout(function(){ $('mtNewTitle').focus(); },50);
  loadSaved();
};
async function loadSaved(){
  var box=$('mtSaved'); if(!box) return; var r=R();
  try{
    var snap=await r.getDocs(r.query(r.collection(r.db,'meetings'),r.where('everUids','array-contains',me()),r.limit(30)));
    var a=[]; snap.forEach(function(d){ var v=d.data(); v.id=d.id; a.push(v); });
    a.sort(function(x,y){ return ms(y.createdAt)-ms(x.createdAt); });
    if(!$('mtSaved')) return;
    if(!a.length){ box.innerHTML='<p class="mt-small">No recent meetings yet.</p>'; return; }
    box.innerHTML=''; 
    a.forEach(function(m){
      var live=m.status==='live'&&Date.now()-ms(m.createdAt)<MEET_MAX_H*3600e3, n=Object.keys(m.slots||{}).length;
      var d=document.createElement('div'); d.className='mt-sv';
      d.innerHTML='<div class="mt-svt"><b></b><small></small></div>';
      var b=d.querySelector('b'); b.textContent=m.title||'Alio Meet'; if(live){ var l=document.createElement('span'); l.className='mt-live'; l.textContent='Live'; b.appendChild(l); }
      d.querySelector('small').textContent='Host: '+(m.hostName||'?')+' · '+fmtDate(m.createdAt)+' · '+(m.everUids||[]).length+' joined';
      var btn=document.createElement('button'); btn.className='btn '+(live?'btn-primary':'btn-ghost'); btn.style.cssText='padding:7px 14px;font-size:13px';
      btn.textContent=live?(n?'Rejoin':'Open'):'Details'; btn.onclick=function(){ if(live) openLobby(m.id); else showDetails(m); };
      d.appendChild(btn); box.appendChild(d);
    });
  }catch(e){ if($('mtSaved')) $('mtSaved').innerHTML='<p class="mt-small">Could not load your meetings.</p>'; }
}
async function showDetails(m){
  var r=R(), names=Object.keys(m.everNames||{}).map(function(k){ return m.everNames[k]; });
  var dur=m.endedAt?fmtDur((ms(m.endedAt)-ms(m.createdAt))/1000):'';
  var mo=modal('<h3>'+esc(m.title||'Alio Meet')+'</h3><p>'+esc(fmtDate(m.createdAt))+(dur?' · '+dur+' long':'')+'<br>Host: '+esc(m.hostName||'?')+'<br>People: '+esc(names.join(', ')||'none')+'</p><h4 style="margin:12px 0 4px;font-size:12px;color:#8b95ab">CHAT</h4><div id="mtDc" style="max-height:40vh;overflow:auto;font-size:13.5px"><p>Loading…</p></div><p style="font-size:12px">This record and its chat are deleted automatically, at most 48 hours after the meeting ended.</p><div class="mt-row"><button class="mt-btn" data-m="x">Close</button></div>',function(v,close){ if(v==='x') close(); });
  try{
    var s=await r.getDocs(r.query(sub(m.id,'chat'),r.orderBy('at'),r.limit(300))), box=$('mtDc'); if(!box) return; box.textContent='';
    if(s.empty){ box.innerHTML='<p>No chat messages (or they were already deleted).</p>'; return; }
    s.forEach(function(d){ var v=d.data(), p=document.createElement('div'); p.style.margin='4px 0'; var b=document.createElement('b'); b.textContent=(v.name||'Someone')+': '; p.appendChild(b); p.appendChild(document.createTextNode(v.text||'')); box.appendChild(p); });
  }catch(e){ var bx=$('mtDc'); if(bx) bx.innerHTML='<p>Chat is no longer available.</p>'; }
}

/* ═══════════════════════════ KEEPING CALLS HEALTHY ═══════════════════════════ */
window.addEventListener('pagehide',function(){ if(S&&S.joined&&!S.leaving) leave(); });
document.addEventListener('visibilitychange',function(){
  if(!S||!S.joined||document.hidden) return; heartbeat();
  try{ if(navigator.wakeLock&&!(S.wake&&!S.wake.released)) navigator.wakeLock.request('screen').then(function(w){ if(S) S.wake=w; }).catch(function(){}); }catch(e){}
  Object.keys(S.peers).forEach(function(u){ var st=S.peers[u].pc.iceConnectionState; if(st==='failed'||st==='disconnected'){ try{ S.peers[u].pc.restartIce(); }catch(e){} } });
  UI.tiles();
});
window.addEventListener('online',function(){ if(!S||!S.joined) return; heartbeat(); Object.keys(S.peers).forEach(function(u){ try{ S.peers[u].pc.restartIce(); }catch(e){} }); toast('Back online'); });
window.addEventListener('offline',function(){ if(S&&S.joined) toast('You are offline. Trying to reconnect…',true); });
document.addEventListener('keydown',function(e){
  if(!S||!S.joined||S.minimized||e.ctrlKey||e.metaKey||e.altKey) return; var t=e.target&&e.target.tagName; if(t==='INPUT'||t==='TEXTAREA') return;
  if(e.key==='m'||e.key==='M') setMic(!S.mic); else if(e.key==='v'||e.key==='V') setCam(!S.cam);
});

window.ksMeet={
  open:function(code,opts){ return openLobby(code,opts); },
  start:function(title){ return openLobby(newCode(),{create:true,title:title||'Alio Meet'}); },
  inCall:function(){ return !!S; },
  parseCode:parseCode
};
window.ksMeetReady=true;
})();
