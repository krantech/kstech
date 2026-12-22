/* Alio Help — the help bot that lives inside Alio Chat.
   Runs entirely on the device (no AI cost, nothing sent anywhere). The conversation is kept only in this browser's
   local storage, so it costs no database space. It answers from a built-in guide plus the full Help Centre (help-content.js). */
(function(){
'use strict';
var W=window, NAME='Alio Help', EMAIL='contactkstech@gmail.com', STORE='ks_bot_v1_', MAXM=80;
function me(){ try{ return currentUser||null; }catch(e){ return null; } }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function botOn(){ try{ return ksFlagOn('help_bot'); }catch(e){ return true; } }
function norm(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9\s']/g,' ').replace(/\s+/g,' ').trim(); }

/* ── storage ── */
var st=null, stUid=null;
function load(){
  var u=me(); if(!u) return null;
  if(st&&stUid===u.uid) return st;
  stUid=u.uid; st={m:[],last:0,seen:0};
  try{ var r=JSON.parse(localStorage.getItem(STORE+u.uid)||'null'); if(r&&r.m) st=r; }catch(e){}
  return st;
}
function save(){ var u=me(); if(!u||!st) return; try{ if(st.m.length>MAXM) st.m=st.m.slice(-MAXM); localStorage.setItem(STORE+u.uid,JSON.stringify(st)); }catch(e){} }
function push(role,text,chips){ var s=load(); if(!s) return; var now=Date.now(); s.m.push({r:role,t:text,at:now}); s.last=now; if(chips) s.chips=chips; save(); }

/* ── knowledge ── */
var MENU=[
 {l:'🔑 Account & sign-in',  q:['i cant sign in','forgot password','my data is missing on another device','change my username','delete my account']},
 {l:'💬 Chat & messages',    q:['messages not sending','no notifications','what is view once','someone is bothering me','what is a sub admin']},
 {l:'🌐 Community',          q:['my post wont send','what are badges','report a post','what is a sub admin']},
 {l:'🧰 Tools & PDF',        q:['which pdf tools work','pdf stuck','what tools does alio have','what is alio cut']},
 {l:'🔬 Science Solver & AI',q:['science solver follow up','assistant daily limit']},
 {l:'📱 App & install',      q:['install alio','does it work offline','alio is slow or blank','a feature disappeared']},
 {l:'🔒 Privacy & ads',      q:['what data does alio collect','turn off visit counting','are there ads','what are the first questions']},
 {l:'✉️ Talk to the team',   q:['contact the team','report a bug','suggest a feature','whats new']}
];
var TOPICS=[
 {id:'signin',t:'I can\'t sign in',k:'sign in login log in cant password wrong google error cannot access account locked',a:"Let's fix sign-in step by step:\n1. Check your internet connection.\n2. Use the same method you signed up with (Google, or email and password).\n3. Retype your email carefully and check caps lock.\n4. Forgot your password? Use “Forgot password” on the sign-in screen, then check your spam folder for the email.\n5. Google sign-in uses a pop-up. Allow pop-ups for Alio, or try another browser.\n6. Update your browser and turn off extensions that block scripts.\nStill stuck? Tell me exactly what message you see.",ids:['q101']},
 {id:'forgot',t:'Forgot password',k:'forgot password reset password lost password change password',a:"On the sign-in screen tap “Forgot password”, enter your email and follow the link we send. If nothing arrives in a few minutes, check spam or junk. Accounts created with Google do not have an Alio password: just use “Continue with Google”.",ids:['q101']},
 {id:'sync',t:'My data is missing on another device',k:'sync data missing another device lost notes disappeared different phone',a:"Your account data follows you when you are signed in with the same account on every device. Check you are signed in to the same account (your name is shown in the profile menu), refresh the page and give it a moment to load. Things saved only on one device while signed out stay on that device.",ids:['q158','q103']},
 {id:'username',t:'Change my username',k:'change username username name handle rename display name picture photo profile',a:"Your display name and picture can be edited from your profile. An existing username is changed in Settings → Account. Usernames are 3–20 letters, numbers or underscores, and your username, name and picture are public.",ids:[]},
 {id:'delete',t:'Delete my account',k:'delete account remove account close account erase data',a:"You can delete your account from Settings → Account. This removes your account and the data stored with it, and it cannot be undone. Please read the confirmation carefully before you continue.",ids:['q107']},
 {id:'msgsend',t:'Messages not sending',k:'message not sending send failed stuck chat cant message cant send undelivered',a:"Try these in order:\n1. Check your connection.\n2. You need a username before you can start chats (set one in Alio Chat).\n3. The first message to someone is a message request. They need to accept it before you can keep chatting.\n4. If the person blocked you, messages cannot be sent.\n5. Refresh the page and try again.\nIf it still fails, tell me what happens when you tap Send.",ids:[]},
 {id:'notif',t:'I\'m not getting notifications',k:'notification notifications push alerts not working no sound badge banner',a:"Check these:\n1. Allow notifications for Alio in your browser or phone settings.\n2. On iPhone, notifications work after you add Alio to the Home Screen.\n3. Turn off Do Not Disturb and battery saver for Alio.\n4. Check notification settings inside Alio (Settings).\n5. Sign out and in again to refresh the connection.",ids:['q121','q122']},
 {id:'viewonce',t:'What is view once',k:'view once one time disappearing message self destruct temporary secret',a:"View once lets you send a text that can be opened only one time. In Alio Chat tap the “1” button next to Send before sending. The other person taps the message, reads it, and it is gone when they close it. It works in one-to-one chats only. Screenshots cannot be blocked, so only send what you trust the person with.",ids:['q174']},
 {id:'bother',t:'Someone is bothering me',k:'harass harassment bully bullying spam abuse report block unsafe creepy rude threat',a:"I'm sorry that is happening. You can:\n1. Block the person from the chat menu (⋮).\n2. Report the message or profile so the team can review it.\n3. Do not share personal details with people you do not know.\nIf you feel unsafe or someone threatens you, tell a trusted adult and the local authorities as well.",ids:['q137','q138','q140']},
 {id:'subadmin',t:'What is a sub admin',k:'sub admin subadmin moderator staff mod helper purple',a:"A sub admin is a regular member the Alio admins have chosen to help look after the community. They carry a small “Sub admin” badge. They can moderate posts and replies, give a few badges, handle moderation, post announcements and help people in Alio Chat. They can see basic account details (name, username, user ID, email) in the staff tools. They cannot change app settings or edit other people's accounts, and they cannot read private chats between members. Only the admins appoint or remove them.",ids:['q175','q176']},
 {id:'badges',t:'What are badges',k:'badge badges verified tick blue tick trusted contributor helper team official',a:"Badges are small marks next to a name. Verified, Trusted, Contributor, Helper and Team are given by the Alio team. A purple-teal “Sub admin” badge shows a member who helps moderate. The official Alio badge marks Alio's own account. A badge does not automatically mean the person works at Alio.",ids:['q134']},
 {id:'postfail',t:'My post won\'t send',k:'post reply community cant post wont post comment failed not showing missing',a:"Check these:\n1. You must be signed in and have a username.\n2. Check your connection, then try again.\n3. Posts have a length limit, so shorten it if it is long.\n4. If your account is restricted by moderation, posting is paused until it ends.\n5. The admins can also pause Community for a while.\nYou can edit or delete your own post from its ⋮ menu.",ids:[]},
 {id:'reportpost',t:'Report a post',k:'report post reply content inappropriate flag report user',a:"Open the ⋮ menu on the post or reply and choose Report, then pick the reason. The team (admins and sub admins) reviews reports. Reporting does not tell the other person who reported them.",ids:['q138','q140']},
 {id:'pdfstuck',t:'My PDF will not process',k:'pdf stuck not working error fails merge split compress cant open password protected large slow frozen',a:"Try these:\n1. Make sure it is a real, unlocked PDF. Password-protected PDFs cannot be processed here.\n2. Very large files can run out of memory on a phone. Try fewer pages or a laptop.\n3. Wait for the progress to finish and keep the tab open.\n4. Refresh and try again, or use a different browser.\nAll PDF work happens on your device and your file is never uploaded.",ids:['q160','q65']},
 {id:'pdftools',t:'Which PDF tools work',k:'pdf tools list available ready coming soon sign redact compare convert word excel ocr unlock protect',dyn:'pdftools',ids:['q63']},
 {id:'tools',t:'What tools does Alio have',k:'tools list apps what can alio do features calculators games health devtools catalog',dyn:'tools',ids:[]},
 {id:'cut',t:'What is Alio Cut',k:'alio cut video editor photo editor edit video trim filter music export capcut',a:"Alio Cut is Alio's built-in video and photo editor. You can trim and split clips, add text, filters and music, and export the result, all in your browser. Open it from the Alio Cut card on the home page.",ids:['q178']},
 {id:'solver',t:'Science Solver follow-ups',k:'science solver follow up followup chat thread conversation remember ask again maths physics chemistry',a:"The Science Solver is now a chat. Ask a question, then keep asking follow-ups: it remembers the conversation while you stay in the app. Tap “Start a new chat” to begin again. Nothing is saved, so it starts fresh on your next visit.",ids:['q177']},
 {id:'ailimit',t:'Assistant daily limit',k:'ai limit daily limit too many requests assistant not answering gemini quota wait',a:"The Alio Assistant and the Science Solver use Google Gemini AI, and each person has a daily limit so everyone can use them. If you hit the limit or see “too many requests”, wait a little and try again later. Short, clear questions use less of your limit.",ids:[]},
 {id:'install',t:'Install Alio',k:'install app home screen pwa add to home screen download android iphone ios desktop',a:"Alio installs like an app:\n• Android / Chrome: open the browser menu and choose Install app or Add to Home screen.\n• iPhone / iPad: open Alio in Safari, tap Share, then Add to Home Screen.\n• Desktop Chrome or Edge: use the install icon in the address bar.",ids:['q9']},
 {id:'offline',t:'Does it work offline',k:'offline no internet without internet airplane mode',a:"Many tools work offline once Alio has loaded at least once, because they run on your device. Anything that needs the internet, such as Alio Chat, Community and the AI features, needs a connection.",ids:['q10']},
 {id:'slow',t:'Alio is slow or blank',k:'slow blank white screen not loading loading stuck freezing lag crash broken page',a:"Try these:\n1. Refresh the page, or close and reopen the app.\n2. Check your internet connection.\n3. Update your browser, or try another one.\n4. Close other heavy tabs and free some phone storage.\n5. Turn off extensions that block scripts.\nIf only one tool is broken, tell me which one and what happens.",ids:['q154','q155']},
 {id:'missing',t:'A feature disappeared',k:'feature missing disappeared gone vanished paused unavailable turned off cant find',a:"The Alio team can pause a feature for a while (for maintenance or fixes), and it comes back when it is switched on again. Check What's New in Settings, then refresh the page. If it stays gone for long, tell the team.",ids:['q156','q172']},
 {id:'privacy',t:'What data does Alio collect',k:'privacy data collect collection tracking visitor cookies information personal stored ip address',a:"Alio keeps what you need to run your account, plus anonymous visit counts. A visit can record the day, device type, browser, operating system family, language, time zone, screen size, light or dark mode, connection type, campaign tag and first screen. Alio does not use advertising trackers, does not fingerprint your device and does not record your exact location. The Privacy Policy lists everything.",ids:['q149','q182']},
 {id:'visits',t:'Turn off visit counting',k:'turn off visit counting opt out tracking analytics do not track stop counting',a:"You can turn visit counting off in Settings → Privacy Policy, and Do Not Track is respected.",ids:['q150']},
 {id:'ads',t:'Are there ads',k:'ads advertisement advertising ad panel rewards watch earn promote sponsor',a:"Alio's tools and pages have no ads. The only exception is the optional Ad panel, a separate place you open on purpose to watch ads for rewards later. It stays hidden unless the team switches it on.",ids:['q148','q180']},
 {id:'onboarding',t:'What are the first questions',k:'first questions onboarding survey sign up questions asked skip welcome why asked',a:"New accounts see a few short multiple-choice questions once, like how you found Alio and what you will use it for. Every question is optional: skip each one, or tap “Skip all questions”. Only the Alio admins can see the answers, and they help improve Alio.",ids:['q179']},
 {id:'contact',t:'Contact the team',k:'contact team human support email help talk person admin feedback complain',a:"Sorry I could not fix it. You can reach the Alio team here:\n• Email: "+EMAIL+"\n• In the app: Settings → Help & Feedback\nWhen you write, tell us what you tried to do, what happened instead, and which device and browser you use. Screenshots help.",ids:[],acts:[{l:'✉️ Email the team',h:'mailto'}]},
 {id:'bug',t:'Report a bug',k:'bug broken error problem issue glitch not working report bug crash',a:"Thank you for telling us. Please email "+EMAIL+" or use Settings → Help & Feedback with: which page or tool, what you did, what you expected, what happened, and your device and browser. A screenshot makes it much faster to fix.",ids:['q162','q165']},
 {id:'suggest',t:'Suggest a feature',k:'suggest feature request idea suggestion add wish improve',a:"We love ideas. Send yours to "+EMAIL+" or use Settings → Help & Feedback. Say what you want to do and why it would help.",ids:['q164']},
 {id:'new',t:'What\'s new',k:'whats new what is new updates changelog latest release changes',a:"Open Settings → What's New to see the latest changes.",ids:['q166']},
 {id:'stafftip',t:'Sub admin Staff desk',k:'staff desk pin sub admin pin staff pin',a:"The Staff desk is for sub admins only. It is protected by a PIN or password that the sub admin sets the first time. Three wrong tries pause it for 5 minutes, one more wrong try pauses it for 20 minutes, and one more after that removes the sub admin access. If you are a sub admin and forgot it, ask an admin to reset it.",ids:[]},
 {id:'thanks',t:'Thanks',k:'thanks thank you thx ty cheers great awesome perfect',a:"You are welcome! 😊 Anything else I can help with?",ids:[]},
 {id:'hello',t:'Hello',k:'hi hello hey hii yo good morning good evening good afternoon sup',a:"Hi! 👋 I'm Alio Help. Tell me what is going wrong, or pick a topic below.",ids:[]},
 {id:'bye',t:'Bye',k:'bye goodbye see you later cya',a:"Bye for now! I'm always here in Alio Chat if you need me. 👋",ids:[]},
 {id:'who',t:'Who are you',k:'who are you what are you are you a bot are you human are you ai name',a:"I'm Alio Help, a built-in helper bot. I work on your device from a guide written by the Alio team, so I am not the AI Assistant and I do not send your messages anywhere. For things I cannot solve, I will point you to the team.",ids:[]}
];
var TOPIC_BY_ID={}; TOPICS.forEach(function(t){ TOPIC_BY_ID[t.id]=t; });
/* menu questions → topics */
var Q2T={'i cant sign in':'signin','forgot password':'forgot','my data is missing on another device':'sync','change my username':'username','delete my account':'delete','messages not sending':'msgsend','no notifications':'notif','what is view once':'viewonce','someone is bothering me':'bother','what is a sub admin':'subadmin','my post wont send':'postfail','what are badges':'badges','report a post':'reportpost','which pdf tools work':'pdftools','pdf stuck':'pdfstuck','what tools does alio have':'tools','what is alio cut':'cut','science solver follow up':'solver','assistant daily limit':'ailimit','install alio':'install','does it work offline':'offline','alio is slow or blank':'slow','a feature disappeared':'missing','what data does alio collect':'privacy','turn off visit counting':'visits','are there ads':'ads','what are the first questions':'onboarding','contact the team':'contact','report a bug':'bug','suggest a feature':'suggest','whats new':'new'};

/* ── Help Centre (FAQ) search ── */
var faq=null, faqTried=false;
function loadFaq(cb){
  if(W.ALIO_HELP){ buildFaq(); return cb&&cb(); }
  if(faqTried){ return cb&&cb(); } faqTried=true;
  var s=document.createElement('script'); s.src='help-content.js?v=1'; s.onload=function(){ buildFaq(); cb&&cb(); }; s.onerror=function(){ cb&&cb(); }; document.head.appendChild(s);
}
function plain(h){ var d=document.createElement('div'); d.innerHTML=String(h||'').replace(/<\/(p|div|h\d)>/gi,'\n').replace(/<li[^>]*>/gi,'• ').replace(/<\/li>/gi,'\n').replace(/<br\s*\/?>/gi,'\n'); return (d.textContent||'').replace(/\n{3,}/g,'\n\n').trim(); }
var STOP={}; 'a an the is are am i you me my we to of in on for it its be do does how what why when where can could should would will with and or but if so at as by this that there any some have has had get got just not no please help want need like about from up out into'.split(' ').forEach(function(w){ STOP[w]=1; });
function toks(s){ return norm(s).split(' ').filter(function(w){ return w.length>1&&!STOP[w]; }); }
function stem(w){ return w.replace(/(ing|ed|es|s)$/,'').replace(/e$/,''); }
function buildFaq(){
  if(faq||!W.ALIO_HELP) return; faq=[];
  (W.ALIO_HELP.categories||[]).forEach(function(c){ (c.items||[]).forEach(function(it){
    var qt=toks(it.q).map(stem), at=toks(plain(it.a)).map(stem), set={}; qt.forEach(function(w){ set[w]=3; }); at.forEach(function(w){ if(!set[w]) set[w]=1; });
    faq.push({id:it.id,q:it.q,a:it.a,cat:c.title,w:set});
  }); });
}
function faqSearch(text,n){
  if(!faq) return []; var q=toks(text).map(stem); if(!q.length) return [];
  var df={}; faq.forEach(function(f){ q.forEach(function(w){ if(f.w[w]) df[w]=(df[w]||0)+1; }); });
  var out=[];
  faq.forEach(function(f){ var s=0,hit=0; q.forEach(function(w){ if(f.w[w]){ hit++; s+=f.w[w]*Math.log(1+faq.length/(df[w]||1)); } }); if(hit){ s*=(0.55+0.45*hit/q.length); out.push({f:f,s:s,hit:hit}); } });
  out.sort(function(a,b){ return b.s-a.s; }); return out.slice(0,n||4);
}
function topicSearch(text){
  var n=norm(text), tk=toks(text).map(stem), best=null, bs=0, bh=0, df={};
  function keys(t){ var o={}; norm(t.k+' '+t.t).split(' ').forEach(function(w){ if(w.length>1&&!STOP[w]) o[stem(w)]=1; }); return o; }
  var K=TOPICS.map(keys); K.forEach(function(o){ for(var w in o) df[w]=(df[w]||0)+1; });
  TOPICS.forEach(function(t,i){
    var s=0, hit=0;
    tk.forEach(function(w){ if(K[i][w]===1){ hit++; s+=6/df[w]; } });
    s*=0.4+0.6*hit/(tk.length||1);
    if(n===norm(t.t)){ s+=50; hit=99; }
    if(s>bs){ bs=s; best=t; bh=hit; }
  });
  return bs>=2.5?{t:best,s:bs,hit:bh}:null;
}

/* ── dynamic answers built from the live app ── */
function dyn(kind){
  try{
    if(kind==='pdftools'){
      var ready=PDF_TOOLS.filter(function(t){ return t.impl; }).map(function(t){ return t.icon+' '+t.name; });
      var soon=PDF_TOOLS.filter(function(t){ return !t.impl; }).map(function(t){ return t.name; });
      return 'Ready to use right now:\n'+ready.join(', ')+'.'+(soon.length?'\n\nStill coming soon: '+soon.join(', ')+'. Some of these need a server, so they will arrive later.':'')+'\n\nAll PDF work runs on your device. Your files are not uploaded.';
    }
    if(kind==='tools'){
      var by={}; ksCatalog().forEach(function(c){ by[c.grp]=(by[c.grp]||0)+1; });
      var parts=Object.keys(by).map(function(g){ return g+' ('+by[g]+')'; });
      return 'Alio has '+Object.keys(by).reduce(function(a,g){ return a+by[g]; },0)+' tools and games in these groups:\n'+parts.join(', ')+'.\n\nUse the search bar at the top to find any tool by name or by what you want to do.';
    }
  }catch(e){}
  return '';
}

/* ── answering ── */
function mainChips(){ return MENU.map(function(m){ return {l:m.l,menu:m.l}; }); }
function topicReply(t){
  var txt=t.dyn?dyn(t.dyn):t.a, chips=[], extra='';
  if(!txt) txt=t.a||'I do not have that yet.';
  var d=t.ids&&t.ids.length&&faq?faq.filter(function(f){ return f.id===t.ids[0]; })[0]:null;
  if(d && !t.a){ extra=plain(d.a).slice(0,600); }
  if(t.ids&&t.ids.length) chips.push({l:'📖 Read the full guide',help:t.ids[0]});
  (t.acts||[]).forEach(function(a){ chips.push({l:a.l,act:a.h}); });
  if(t.id!=='contact'&&t.id!=='thanks'&&t.id!=='hello'&&t.id!=='bye'&&t.id!=='who'){ chips.push({l:'👍 That solved it',say:'thanks'}); chips.push({l:'Not yet',say:'contact the team'}); }
  chips.push({l:'🏠 Main menu',menu:'main'});
  return {text:txt+(extra?'\n\n'+extra:''),chips:chips};
}
function answer(raw){
  var n=norm(raw);
  if(!n) return {text:'Type a question or pick a topic below.',chips:mainChips()};
  if(/^(menu|main menu|start|start over|home|options|topics)$/.test(n)) return {text:'What do you need help with?',chips:mainChips()};
  var menu=MENU.filter(function(m){ return norm(m.l.replace(/[^\w\s&]/g,''))===norm(raw.replace(/[^\w\s&]/g,'')) || norm(m.l)===n; })[0];
  if(menu) return {text:'Okay. What is happening?',chips:menu.q.map(function(q){ var t=TOPIC_BY_ID[Q2T[q]]; return {l:t?t.t:q,say:q}; }).concat([{l:'🏠 Main menu',menu:'main'}])};
  var qk=Q2T[n]||Q2T[norm(raw).replace(/'/g,'')]; if(qk) return topicReply(TOPIC_BY_ID[qk]);
  var tIt=TOPICS.filter(function(t){ return norm(t.t)===n||norm(t.t).replace(/'/g,'')===n.replace(/'/g,''); })[0]; if(tIt) return topicReply(tIt);
  var tm=topicSearch(raw);
  var fs=faqSearch(raw,4), top=fs[0];
  if(tm && (!top || tm.hit>=top.hit)) return topicReply(tm.t);
  if(top && top.s>=3.2 && top.hit*2>=toks(raw).length){
    var f=top.f, body=plain(f.a); if(body.length>720) body=body.slice(0,700).replace(/\s+\S*$/,'')+'…';
    var chips=[{l:'📖 Read the full guide',help:f.id}];
    fs.slice(1,3).forEach(function(o){ chips.push({l:o.f.q.length>40?o.f.q.slice(0,38)+'…':o.f.q,faqid:o.f.id}); });
    chips.push({l:'👍 That solved it',say:'thanks'}); chips.push({l:'Not yet',say:'contact the team'});
    return {text:f.q+'\n\n'+body,chips:chips};
  }
  if(tm) return topicReply(tm.t);
  return {text:"I'm not sure I understood that. Try describing the problem in a few words (for example “PDF will not open” or “no notifications”), or pick a topic below. You can also reach the team directly.",chips:mainChips().concat([{l:'✉️ Contact the team',say:'contact the team'}])};
}

/* ── UI (uses the normal Alio Chat look) ── */
function timeAgo(ms){ try{ return communityTimeAgo(ms); }catch(e){ return ''; } }
W.ksBotRowHTML=function(pos){
  if(!botOn()||!me()) return '';
  var s=load(); if(!s) return '';
  var recent=!s.last||(Date.now()-s.last<7*864e5);           /* quiet for a week → it slides down the list, like any chat */
  if((pos==='top')!==recent) return '';
  var last=s.m.length?s.m[s.m.length-1]:null;
  var prev=last?((last.r==='u'?'You: ':'')+String(last.t).replace(/\s+/g,' ').slice(0,70)):'Hi! Ask me anything about Alio.';
  return '<div class="ks-chat-row" onclick="ksBotOpen()"><div class="ks-bot-av">🤖</div>'
   +'<div class="ks-chat-main"><div class="ks-chat-name">'+esc(NAME)+' <span class="ks-bot-tag">BOT</span></div><div class="ks-chat-prev">'+esc(prev)+'</div></div>'
   +'<div style="text-align:right"><div class="ks-chat-time">'+(s.last?esc(timeAgo(s.last)):'')+'</div></div></div>';
};
W.ksBotOpen=function(){
  if(!me()){ try{ sessionStorage.setItem('ks_bot_go','1'); }catch(e){} go('auth'); return; }
  dmView='bot';
  if(curPage==='inbox') renderUserInbox(); else go('inbox');
};
W.ksBotRender=function(){
  var s=load(); if(!s){ dmView='hub'; return renderUserInbox(); }
  appEl.innerHTML='<section class="ks-msgr"><div class="ks-msgr-shell">'
    +'<div class="ks-msgr-top"><button class="ks-msgr-back" onclick="dmBack()" aria-label="Back to messages">←</button>'
    +'<div class="ks-chat-head"><div style="display:flex;align-items:center;gap:12px;flex:1;min-width:0"><div class="ks-bot-av" style="width:42px;height:42px;font-size:21px">🤖</div>'
    +'<div style="min-width:0"><div class="ks-chat-name">'+esc(NAME)+' <span class="ks-bot-tag">BOT</span></div><div style="font-size:11.5px;color:var(--sub)">Automated helper · answers instantly</div></div></div>'
    +'<button class="ks-kebab" aria-label="Options" onclick="ksBotMenu(this)">⋮</button></div></div>'
    +'<div class="ks-chat-msgs" id="botMsgs"></div>'
    +'<div id="botChips" class="ks-bot-chips"></div>'
    +'<div class="ks-chat-compose" id="botCompose"><textarea class="ks-input" id="botInput" rows="1" maxlength="300" placeholder="Describe your problem…" oninput="ksGrow(this)" onkeydown="if(event.key===\'Enter\'&&!event.shiftKey){event.preventDefault();ksBotSend();}"></textarea>'
    +'<button class="ks-msgr-send" id="botSend" onmousedown="event.preventDefault()" onclick="ksBotSend()" aria-label="Send">'+(typeof ALIO_SEND_SVG!=='undefined'?ALIO_SEND_SVG:'➤')+'</button></div></div></section>';
  loadFaq();
  if(!s.m.length){
    var n=''; try{ var p=dmPerson(me().uid); n=(p&&p.name)?' '+String(p.name).split(' ')[0]:''; }catch(e){}
    push('b','Hi'+n+'! 👋 I\'m Alio Help, the helper bot inside Alio Chat. Tell me what is going wrong in a few words, or pick a topic below. I can walk you through fixes for sign-in, chat, Community, PDF tools, notifications, privacy and more. This chat stays on your device.',mainChips());
  }
  draw(true);
};
function draw(bottom){
  var box=document.getElementById('botMsgs'), ch=document.getElementById('botChips'), s=load(); if(!box||!s) return;
  var html='', prevDay='';
  s.m.forEach(function(m){
    var d=new Date(m.at), day=d.toDateString();
    if(day!==prevDay){ prevDay=day; html+='<div class="ks-msgr-day">'+esc(d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}))+'</div>'; }
    var body=esc(m.t).replace(/\n/g,'<br>');
    html+='<div class="ks-bubble'+(m.r==='b'?' in':'')+'"><div>'+body+'</div><div class="ks-bubble-meta"><span>'+esc(d.toLocaleTimeString('en-GB',{hour:'numeric',minute:'2-digit'}))+'</span></div></div>';
  });
  if(typing) html+='<div class="ks-bubble in"><div class="ks-bot-dots"><i></i><i></i><i></i></div></div>';
  box.innerHTML=html; if(bottom!==false) box.scrollTop=box.scrollHeight;
  var chips=(!typing&&s.chips)?s.chips:[];
  ch.innerHTML=chips.map(function(c,i){ return '<button type="button" class="ks-bot-chip" data-i="'+i+'">'+esc(c.l)+'</button>'; }).join('');
  [].forEach.call(ch.querySelectorAll('.ks-bot-chip'),function(b){ b.onclick=function(){ chip(chips[+b.getAttribute('data-i')]); }; });
}
var typing=false;
function chip(c){
  if(!c) return;
  if(c.help){ try{ ksOpenHelp(c.help); }catch(e){ location.href='help.html#'+c.help; } return; }
  if(c.act==='mailto'){ location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent('Alio help request'); return; }
  if(c.menu){ say(c.menu==='main'?'main menu':c.menu,c.l); return; }
  if(c.faqid){ var f=(faq||[]).filter(function(x){ return x.id===c.faqid; })[0]; if(f){ push('u',f.q); respond({text:f.q+'\n\n'+plain(f.a).slice(0,700),chips:[{l:'📖 Read the full guide',help:f.id},{l:'👍 That solved it',say:'thanks'},{l:'Not yet',say:'contact the team'},{l:'🏠 Main menu',menu:'main'}]}); } return; }
  say(c.say||c.l,c.l);
}
function say(text,label){ var s=load(); if(!s) return; push('u',label||text); s.chips=null; respond(answer(text)); }
function respond(r){
  typing=true; draw(true);
  setTimeout(function(){ typing=false; push('b',r.text,r.chips); if(dmView==='bot'&&document.getElementById('botMsgs')) draw(true); },380+Math.min(700,r.text.length*3));
}
W.ksBotSend=function(){
  var i=document.getElementById('botInput'); if(!i) return; var t=i.value.trim(); if(!t) return; i.value=''; try{ ksGrow(i); }catch(e){}
  loadFaq(function(){ say(t,t); }); if(!faq&&!W.ALIO_HELP) { /* faq still loading: the callback above answers when ready */ }
};
W.ksBotMenu=function(btn){
  ksPopOpen(btn,[{label:'🗑️ Clear this chat',danger:true,run:function(){ ksAsk('Clear this chat? It only deletes the conversation from this device.',function(){ var s=load(); if(s){ s.m=[]; s.last=0; s.chips=null; save(); } ksBotRender(); },{okText:'Clear',danger:true,title:'Clear chat'}); }}],false);
};

/* ── open from the Help Centre (index.html?bot=1) ── */
(function(){
  try{ if(/[?&]bot=1/.test(location.search)){ sessionStorage.setItem('ks_bot_go','1'); history.replaceState(null,'',location.pathname+location.hash); } }catch(e){}
  var tries=0, iv=setInterval(function(){
    var go1=false; try{ go1=sessionStorage.getItem('ks_bot_go')==='1'; }catch(e){}
    if(!go1||++tries>80){ if(!go1) clearInterval(iv); if(tries>80) clearInterval(iv); return; }
    if(typeof authReady==='undefined'||!authReady||typeof go!=='function') return;
    if(!me()){ if(tries===1||curPage!=='auth'){ try{ go('auth'); }catch(e){} } return; }
    clearInterval(iv); try{ sessionStorage.removeItem('ks_bot_go'); }catch(e){} ksBotOpen();
  },700);
})();

var css=document.createElement('style');
css.textContent='.ks-bot-av{width:46px;height:46px;border-radius:50%;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-size:23px;background:linear-gradient(135deg,#6f8cff,#8b6cff);box-shadow:inset 0 0 0 2px rgba(255,255,255,.18)}'
 +'.ks-bot-tag{display:inline-block;vertical-align:middle;margin-left:4px;padding:1px 6px;border-radius:6px;font:800 9.5px/1.5 Inter,system-ui,sans-serif;letter-spacing:.08em;background:var(--surface2);color:var(--muted)}'
 +'.ks-bot-chips{display:flex;gap:8px;overflow-x:auto;padding:8px 12px;-webkit-overflow-scrolling:touch;scrollbar-width:none}.ks-bot-chips:empty{display:none}.ks-bot-chips::-webkit-scrollbar{display:none}'
 +'.ks-bot-chip{flex:0 0 auto;max-width:78vw;padding:9px 14px;border-radius:999px;border:1.5px solid var(--border);background:var(--surface,transparent);color:inherit;font:600 13.5px/1.2 inherit;font-family:inherit;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ks-bot-chip:active{background:var(--surface2)}'
 +'.ks-bot-dots{display:inline-flex;gap:4px;padding:4px 2px}.ks-bot-dots i{width:7px;height:7px;border-radius:50%;background:var(--muted);opacity:.5;animation:ksbd 1s infinite}.ks-bot-dots i:nth-child(2){animation-delay:.15s}.ks-bot-dots i:nth-child(3){animation-delay:.3s}@keyframes ksbd{0%,80%,100%{transform:translateY(0);opacity:.35}40%{transform:translateY(-4px);opacity:1}}';
document.head.appendChild(css);
})();
