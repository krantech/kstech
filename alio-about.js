/* alio-about.js — About, Privacy Policy, Terms of Use and Community Guidelines pages.
   Loaded automatically by index.html the first time someone opens one of these pages (with the Alio loading screen).
   Keep this file in the same folder as index.html. */
const LEGAL_UPDATED='19 December 2026';
const LEGAL_PAGES=[
  {id:'about',label:'About',icon:'ℹ️'},
  {id:'privacy',label:'Privacy Policy',icon:'🔒'},
  {id:'terms',label:'Terms of Use',icon:'📜'},
  {id:'guidelines',label:'Community Guidelines',icon:'🛡️'}
];
function legalMail(){ return "<a href='mailto:"+EMAIL+"'>"+EMAIL+"</a>"; }
function legalTabsHTML(active){
  return "<div class='legal-tabs'>"+LEGAL_PAGES.map(function(p){
    return "<button class='btn "+(p.id===active?'btn-primary':'btn-ghost')+" legal-tab' onclick=\"go('"+p.id+"')\">"+p.icon+" "+p.label+"</button>";
  }).join('')+"</div>";
}
function legalFooterLinks(){
  return "<span class='legal-footer-links'>"
    +"<a onclick=\"go('about')\">About</a> · <a onclick=\"go('privacy')\">Privacy Policy</a> · <a onclick=\"go('terms')\">Terms of Use</a> · <a onclick=\"go('guidelines')\">Community Guidelines</a>"
    +"</span>";
}
function legalJump(id){
  var el=document.getElementById('lg-'+id);
  if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
}
/* Shared layout for Privacy / Terms / Guidelines */
function legalShell(active,title,intro,glance,sections){
  var toc=sections.map(function(s,i){
    return "<button class='legal-toc-item' onclick=\"legalJump('"+s.id+"')\"><span>"+(i+1)+".</span> "+s.title+"</button>";
  }).join('');
  var body=sections.map(function(s,i){
    return "<div class='about-card legal-sec' id='lg-"+s.id+"'><h3>"+(i+1)+". "+s.title+"</h3>"+s.body+"</div>";
  }).join('');
  appEl.innerHTML=
    "<section class='about-hero'><div class='section-label'>"+LEGAL_PAGES.filter(function(p){return p.id===active;})[0].icon+" Legal</div>"
    +"<h2 class='section-title'>"+title+"</h2>"
    +"<p class='legal-meta'>Last updated: "+LEGAL_UPDATED+"</p>"
    +legalTabsHTML(active)+"</section>"
    +"<div class='about-block'>"
    +"<div class='about-card'><p>"+intro+"</p></div>"
    +(glance?"<div class='about-card legal-glance'><h3>At a glance</h3>"+glance+"</div>":"")
    +"<div class='about-card'><h3>Contents</h3><div class='legal-toc'>"+toc+"</div></div>"
    +body
    +"<div class='about-card'><h3>Questions?</h3><p>Email "+legalMail()+" and we will get back to you. Alio is a one-person project, so replies can take a little time.</p>"
    +"<div class='about-links-row'><button class='btn btn-secondary' onclick=\"go('home')\">← Back to Home</button></div></div>"
    +"</div>";
}

/* ───────────────────────── ABOUT ───────────────────────── */
// Explains the badge system to users. Badge names and descriptions are read live, so
// anything the admin edits in Admin → Badges shows up here automatically.
function aboutBadgesHTML(){
  try{ if(typeof ksStartBadgeTypes==='function') ksStartBadgeTypes(); }catch(e){}
  var rows='';
  try{
    rows=KS_BADGE_TYPE_DEFS.map(function(x){
      var t=ksBadgeType(x.id);
      return '<li style="display:flex;gap:10px;align-items:flex-start;margin-bottom:8px"><span style="width:22px;height:22px;flex:none;display:inline-flex;margin-top:1px">'+ksBadgeSVG(t.color,t.tick).replace('<svg','<svg style="width:22px;height:22px"')+'</span><span><strong>'+escapeHTML(t.name)+'</strong> — '+escapeHTML(t.text)+'</span></li>';
    }).join('');
  }catch(e){ rows=''; }
  var blue='<span style="width:22px;height:22px;flex:none;display:inline-flex;margin-top:1px">'+ksOfficialBadgeSVG().replace('<svg','<svg style="width:22px;height:22px"')+'</span>';
  return "<div class='about-card'>"
    +"<h3>Badges</h3>"
    +"<p>Badges are small marks that appear next to a name in the Community, on profiles, on leaderboards and in Messages (also called <strong>Alio Chat</strong>; they are the same thing: the in-app chat area under the speech-bubble icon). They help you recognise who is who. Badges cannot be switched on by users themselves. All badges, including Verified, are given, changed and removed only by the Alio team. The Team, Helper, Contributor and Trusted badges are for people who are part of Alio's work or community in some way, while Verified simply shows that an account has been verified by Alio.</p>"
    +"<ul style='list-style:none;padding-left:0'>"
    +"<li style='display:flex;gap:10px;align-items:flex-start;margin-bottom:8px'>"+blue+"<span><strong>Official Alio</strong> — the special metallic gold badge with a soft glow. It belongs only to the official Alio account, and messages and posts from it are written by the Alio team.</span></li>"
    +rows
    +"</ul>"
    +"<p><strong>About the Verified badge.</strong> The blue Verified badge is an official Alio badge that the Alio team gives to accounts it has verified. Unlike the Team, Helper, Contributor and Trusted badges, it does not make the person part of the Alio team or brand: a verified account is a regular user. It does not mean the account speaks for or is endorsed by Alio or KS Tech, and Alio makes no promise about a verified account or what it posts. How an account can get this badge may change in the future.</p>"
    +"<p><strong>Think you deserve one of Alio's own badges?</strong> If you believe your work or contribution to Alio deserves a certain type of badge, contact the KS Tech team at <a href='mailto:"+EMAIL+"'>"+EMAIL+"</a> and explain why. The team will review your request. A request is not a guarantee, and every decision is made by the team.</p>"
    +"<p><strong>Tap any badge</strong> to see what it means, along with a personal note from the team if one was added.</p>"
    +"<p><strong>If you receive or lose a badge,</strong> the Alio team may send you a short message in <strong>Messages</strong> from the official Alio account to let you know. You can reply in that chat if you have a question.</p>"
    +"</div>";
}
function renderAbout(){
  appEl.innerHTML=`
  <section class='about-hero'>
    <div class='section-label'>ℹ️ About</div>
    <h2 class='section-title'>About Alio</h2>
    ${legalTabsHTML('about')}
  </section>
  <div class='about-block'>

    <div class='about-card'>
      <h3>Messages and Alio Chat are the same thing</h3>
      <p>In Alio, <strong>Messages</strong> is also known as <strong>Alio Chat</strong>. They are two names for the same feature: your one-to-one chats, group chats and official messages from the Alio team. Wherever these pages say &ldquo;Messages&rdquo;, they mean Alio Chat.</p>
    </div>

    <div class='about-card'>
      <h3>What Alio is</h3>
      <p>Alio is a free collection of everyday tools in one place, a product of KS Tech. It is made for people who want quick, clean tools that simply work — without ads, pop-ups or being tracked.</p>
      <ul>
        <li><strong>Apps</strong> — calculators, converters, text and date tools, timers and other utilities.</li>
        <li><strong>Games</strong> — simple games you can play in your browser, including Chess (against a bot or a friend online), Hatchlings and Card Quest, whose progress is saved to your account when you are signed in.</li>
        <li><strong>Health Hub</strong> — breathing, heart-rate, hydration and similar helper tools for general wellbeing information.</li>
        <li><strong>Fun</strong> — curiosity tools such as your age on Mars or your weight on other planets.</li>
        <li><strong>Science Solver &amp; Alio Assistant</strong> — optional AI helpers (see below).</li>
        <li><strong>PDF Toolkit</strong> — merge, split, compress and edit PDFs directly in your browser.</li>
        <li><strong>Notes &amp; To-do, QR &amp; Barcode, Device Check, Life Stats and Leaderboard</strong> — extra everyday tools, personal stats and game rankings. Notes and To-do work without an account; if you sign in, they can sync to your account so they follow you to other devices.</li>
        <li><strong>Catalog &amp; Jams</strong> — a personal library of saved texts (such as prompts or disclaimers). If you are signed in, it syncs to your account. You can send a Catalog text to someone in a chat, or share a Catalog with up to 20 people in a Jam.</li>
        <li><strong>Alio Meet</strong> — free video meetings for up to 6 people, with screen sharing on computers, chat, hand raising and reactions. It needs a free account. Video and voice go directly between the people in the meeting and are never recorded or stored by Alio. Meeting chat deletes itself within 48 hours.</li>
        <li><strong>Also from KS Tech:</strong> SoftBooks, another app made by the same owner.</li>
        <li><strong>Community, Messages &amp; Notifications</strong> — an optional social area that needs a free account, including one-to-one chats and group chats. Every Community post carries a flair (a topic label that Alio can suggest for you), chats support emoji reactions, and an in-app Notifications tab keeps you up to date. You can also turn on optional push alerts, which reach your phone or computer even when Alio is closed (Settings → Notifications). A small green dot can show when someone is online; you can switch it off in Settings → Privacy &amp; Profile.</li>
      </ul>
    </div>

    <div class='about-card'>
      <h3>Who is behind it</h3>
      <p>Alio is a product of KS Tech, an independent project created, owned and run by <strong class='ks-builder-link' onclick='builderAsk()'>Kiran Sankar</strong> (referred to in our policies as "the Owner", "we" or "us"). It is built and maintained by one person, with the assistance of AI tools along the way.</p>
      <p>Because it is a one-person project, new features arrive in updates, things can occasionally break, and replies to emails can take time. We would rather be upfront about that than pretend to be a large company.</p>
      <div class='about-links-row'>
        <button class='btn btn-primary' onclick="window.open(IG,'_blank')">📸 Official Instagram</button>
        <button class='btn btn-secondary' onclick="window.open('https://whatsapp.com/channel/0029Vb9kG4R4SpkHOizNRB22','_blank')">💬 WhatsApp channel</button>
        <button class='btn btn-secondary' onclick="window.open(IG_PERSONAL,'_blank')">👤 Personal Instagram</button>
        <a class='btn btn-ghost' href='mailto:${EMAIL}'>✉️ Email</a>
      </div>
    </div>

    <div class='about-card'>
      <h3>Do I need an account?</h3>
      <p>It depends on what you want to do:</p>
      <ul>
        <li><strong>No account needed:</strong> calculators and converters, text and date tools, games, health tools, fun tools, the PDF Toolkit, the Science Solver and Alio Assistant, and sending feedback.</li>
        <li><strong>Free account needed:</strong> Alio Meet (video meetings), the Community (posting, replying, reacting), Messages (one-to-one chats, group chats and emoji reactions), Catalog Jams and sending Catalog texts in chat, cloud sync of Notes, To-do and Catalog, Notifications (including optional push alerts), usernames, leaderboards and follows, the online status dot, privacy and profile settings, saving your game progress, and saving your settings and preferences to your account so they follow you to other devices.</li>
      </ul>
      <p><strong>How sign-up works:</strong> tap Sign In / Sign Up, then either continue with Google or enter your name, email and a password. Once signed in you can add a profile picture, choose a username, and manage or delete your account from Settings → Account. Signing in again on another device brings your saved settings with you.</p>
    </div>

    ${aboutBadgesHTML()}

    <div class='about-card'>
      <h3>Our principles</h3>
      <ul>
        <li><strong>No ads in the tools.</strong> Alio does not show advertising inside its tools or pages. The only exception is the optional Ad panel, which you open on purpose and which stays hidden unless the team switches it on.</li>
        <li><strong>No selling of your data.</strong> We do not sell or rent your personal information to anyone.</li>
        <li><strong>No advertising or third-party tracking.</strong> We do not use advertising cookies, tracking pixels or third-party analytics. Alio only counts <strong>visits</strong> in its own database (no IP address; guests stay anonymous, and if you are signed in the record includes your account ID), so we can see how many people use it and which tools are used most and least. You can turn this off in the Privacy Policy, and it is off automatically if your browser sends a Do Not Track signal.</li>
        <li><strong>Your device first.</strong> Calculators, health tools, games and PDF tools work inside your own browser. What you type into them is not sent to us. The exceptions are things you choose to use: Notes, To-do and Catalog are saved to our servers if you are signed in and sync is on, anything you post or send in the Community or Messages is stored on our servers, and the AI features send your text to Google.</li>
        <li><strong>Accounts only where needed.</strong> You do not need an account to use the tools, games, health and PDF features. You need a free account for the Community, Messages, Notifications, leaderboards and follows, privacy and profile settings, and for saving your settings to your account. Notes &amp; To-do work without an account and then stay only in your browser. If you sign in, they can sync to your account (see the Privacy Policy).</li>
        <li><strong>Clear rules.</strong> Our policies are written in plain language and kept up to date. If something changes, we update the date at the top of the page.</li>
      </ul>
    </div>

    <div class='about-card'>
      <h3>How it is built and hosted</h3>
      <p>Alio is a web app that can also be installed on your phone or computer from your browser. The installed app is the same website with the same rules and privacy practices.</p>
      <ul>
        <li><strong>Hosting:</strong> GitHub Pages.</li>
        <li><strong>Accounts and community data:</strong> Google Firebase (Authentication and Cloud Firestore).</li>
        <li><strong>AI features:</strong> Google's Gemini API.</li><li><strong>Push alerts (optional):</strong> Firebase Cloud Messaging, a small sender service hosted on Cloudflare Workers, and the push service built into your browser or phone. Only used if you turn push alerts on.</li><li><strong>Notes, To-do and Catalog sync, Jams and group chats:</strong> if you are signed in, your notes, tasks, note folders, recycled notes, Catalog texts and categories are saved to Cloud Firestore under your account. Only your own account can read them. Jams and group chats are stored in Cloud Firestore and can be read by their members.</li><li><strong>Alio Meet:</strong> the meeting list, live member list, chat and invitations are stored in Cloud Firestore and can be read by the people in that meeting. Video and voice are sent directly between participants and not stored. To connect people across different networks, the call may use free STUN or relay (TURN) servers, which see technical connection data such as IP addresses but cannot read the video or voice.</li><li><strong>Leaderboards, follows and privacy:</strong> if you are signed in, your username, game scores and points, saved game progress, follow connections and online status are stored in Cloud Firestore. Leaderboard entries (which show your picture) are public; you can hide yourself, make your profile private or switch off the online dot in Settings → Privacy &amp; Profile.</li>
        <li><strong>Feedback form:</strong> the FormSubmit email relay service.</li>
        <li><strong>Fonts, Firebase libraries and PDF library:</strong> Google Fonts, Google's gstatic servers and Cloudflare's cdnjs.</li>
      </ul>
      <p>The <a onclick="go('privacy')">Privacy Policy</a> explains exactly what each of these receives.</p>
    </div>

    <div class='about-card'>
      <h3>About the AI features</h3>
      <p>The Science Solver and the Alio Assistant button are optional and use a third-party AI service. AI can be wrong, so always double-check important answers. They may occasionally be unavailable. You can switch the assistant button off in Settings.</p>
    </div>

    <div class='about-card'>
      <h3>Getting around</h3>
      <ul>
        <li>Tap the ⚙️ <strong>Settings</strong> icon to change theme, colours, text size and other options, manage your account, or send feedback.</li>
        <li>Use the 🔍 search icon to find any tool, setting or page quickly.</li>
        <li>Found a bug or want a new tool? Use the feedback box in Settings, or email us.</li>
      </ul>
    </div>

    <div class='about-card'>
      <h3>Legal information</h3>
      <p>Everything you need to know about how Alio handles your information and what the rules are:</p>
      <div class='about-links-row'>
        <button class='btn btn-secondary' onclick="go('privacy')">🔒 Privacy Policy</button>
        <button class='btn btn-secondary' onclick="go('terms')">📜 Terms of Use</button>
        <button class='btn btn-secondary' onclick="go('guidelines')">🛡️ Community Guidelines</button>
      </div>
    </div>

    <div class='about-card'>
      <h3>Credits and licences</h3>
      <p>Hatchlings uses free-to-use pixel creature sprites from the "Monsters Creatures Fantasy" pack and painted egg artwork from the "eggz" pack. Both are used under the free licences that came with each pack, and credit goes to their original creators. The painted illustrations signed "quartxio" belong to their artist. Card Quest uses character tiles from Tiny Dungeon by Kenney (kenney.nl, CC0), and its enemies also reuse the creature sprites above. Everything else in these games is drawn in code for Alio.</p>
    </div>

    <div class='about-card'>
      <h3>Contact</h3>
      <p>General questions, feedback, privacy requests, reports and appeals all go to one address: <a href='mailto:${EMAIL}'>${EMAIL}</a>. Please write from the email address linked to your account if your message is about your account.</p>
    </div>

  </div>`;
}

/* ───────────────────────── PRIVACY POLICY ───────────────────────── */
function renderPrivacy(){
  var glance="<ul>"
    +"<li>Most tools run <strong>entirely in your browser</strong>. What you type into calculators, health tools, games and PDF tools is not sent to us. <strong>Exception:</strong> if you are signed in, your Notes, To-do and Catalog are synced to your account (section 3).</li>"
    +"<li>You do <strong>not</strong> need an account for the tools. An account is needed only for the Community, Messages (also called <strong>Alio Chat</strong>; they are the same thing: the in-app chat area under the speech-bubble icon) and group chats, Catalog Jams, leaderboards, follows, saved game progress and syncing settings, Notes, To-do and Catalog. If you create one, we store your email, name, profile picture and settings, plus anything you choose to post or send.</li>"
    +"<li>We have <strong>no ads in the tools (only the optional Ad panel you open on purpose), no advertising cookies and no third-party analytics</strong>. We only count <strong>visits</strong> (section 2), which you can switch off, and we <strong>never sell</strong> your data.</li>"
    +"<li>Some features rely on <strong>trusted third parties</strong> (Google Firebase, Google Gemini, GitHub Pages, Cloudflare, FormSubmit). This page lists exactly what each one receives.</li>"
    +"<li>If you have an account, a small <strong>green dot</strong> can show other signed-in users that you are online. You can switch it off in Settings → Privacy &amp; Profile.</li>"
    +"<li><strong>Alio Meet video calls</strong> are sent directly between participants and are <strong>never recorded or stored</strong> by us. Meeting chat and meeting records are deleted automatically 48 hours after the meeting ends (section 12). You can download your own copy before then.</li>"
    +"<li><strong>Push alerts are optional</strong> and off until you turn them on. If you do, a device address is saved with your account so alerts can reach that device (section 3).</li>"
    +"<li>Messages are <strong>not end-to-end encrypted</strong>. Do not share passwords, bank details or other highly sensitive information in a chat.</li>"
    +"<li>You can <strong>delete your account</strong> in Settings, or email us to remove anything left over.</li>"
    +"</ul>";
  var S=[];

  S.push({id:'who',title:'Who we are and what this covers',body:
    "<p>Alio, a product of KS Tech, is operated by <strong>Kiran Sankar</strong> (the \"Owner\", \"we\", \"us\"). For the purposes of data-protection laws, we are the controller of the personal information described in this policy.</p>"
    +"<p>This policy applies to the Alio website, the installed (PWA) version of the app, and the features inside it. It does not cover other websites we link to, such as Instagram or the separate services listed under Other Services, which have their own policies.</p>"
    +"<p>Contact for anything privacy-related: "+legalMail()+".</p>"});

  S.push({id:'noaccount',title:'Using Alio without an account',body:
    "<p>You can use most of Alio without signing up. In that case:</p>"
    +"<ul>"
    +"<li><strong>Tools run in your browser.</strong> Calculators, converters, text tools, timers, games, health tools and the PDF Toolkit process what you enter on your own device. Your numbers, text, dates, health entries and PDF files are not uploaded to us. Notes, To-do and Catalog also stay on your device when you are not signed in. The Cycle Tracker, for example, keeps its data only in your open browser tab and it disappears when you refresh.</li>"
    +"<li><strong>We do not know who you are.</strong> We do not ask for your name or email, and we do not build an advertising or behavioural profile of you. The only record we keep about a visitor without an account is the anonymous visit record described below.</li>"
    +"<li><strong>Technical data is handled by our hosts.</strong> Like every website, the servers that deliver Alio to you (see section 7) receive standard technical information such as your IP address, browser type and the time of the request. We do not use it to identify you.</li>"
    +"<li><strong>Feedback.</strong> If you send feedback without an account, only the message you write is sent (see section 7).</li>"
        +"<li><strong>Visit counting.</strong> To see how many people use Alio and where visitors come from (for example a social media post), we save a small record in our own database (Google Firestore), at most one per day for each visitor. It contains: a random visitor ID made up on your device, the date, which sections of the app you opened and how many times, the website you came from (if any), your device type (phone, tablet or computer), your browser name and language, your time zone (a rough sign of your region), your operating system family (for example Android or Windows), your screen size, whether your device is in light or dark mode, the connection type your browser reports (for example 4g), a campaign tag if the link you used had one (for example utm_source), the first screen you opened, and whether you were using the installed app. We never record your exact location, and we do not use fingerprinting or advertising trackers. <strong>If you are not signed in, the record is anonymous</strong> and is not linked to you. <strong>If you are signed in, the record also includes your account ID</strong>, so the Owner can see which account a visit belongs to, and can connect the visits made from your device to your account (including earlier visits from the same device made before you signed in). The Owner can then see the name and email address already on your account, as for any account. The Owner uses these records only to understand how Alio is used (for example which tools are opened most and least, and busy times) and to look after signed-in accounts. The record does <strong>not</strong> contain your IP address, exact location, anything you type into a tool, or anything you write in the Community or Messages. We do not use it for advertising, we do not share it, and we do not use it to follow you on other sites. Only Alio administrators can read these records. They are not deleted automatically on a fixed schedule: they are kept until the Owner deletes them, which is done by hand from the admin dashboard, and you can ask us to delete the records linked to your account. The random ID is kept in your browser's local storage so we can tell new visitors from returning ones. You can switch counting off at any time (see below), which also removes the ID from your device, and it is off automatically if your browser sends a Do Not Track signal. Admins are not counted.</li>"
    +"<li><strong>Your choice.</strong> Counting is switched off automatically if your browser sends a Do Not Track or Global Privacy Control signal. You can also switch it off or on yourself with the button below. Switching it off stops the counting and removes the random ID from your device.</li>"
    +"</ul>"
    +(typeof ksStatsUI==='function'?ksStatsUI():"")});

  S.push({id:'collect',title:'Information we collect when you have an account',body:
    "<p>You only need an account for the Community, Messages and group chats, Catalog Jams, leaderboards, follows, saved game progress, and syncing your settings and your Notes, To-do and Catalog. If you create one, the following is stored in Google Cloud Firestore and Firebase Authentication:</p>"
    +"<h4>Account information</h4>"
    +"<ul>"
    +"<li>Your <strong>email address</strong> and <strong>display name</strong>, and an optional <strong>profile picture</strong>.</li>"
    +"<li>If you sign in with Google, we receive your name, email address and profile picture from Google.</li>"
    +"<li>If you sign in with email and password, your password is handled by Firebase Authentication. <strong>We never see or store your password.</strong></li>"
    +"<li>A unique account ID (UID) created by Firebase.</li>"
    +"</ul>"
    +"<h4>Settings</h4>"
    +"<ul><li>Your display preferences (such as theme, colours, text size, layout, the Quick launch shortcuts you pin and assistant-button position) and the last section you visited, so they follow you across devices.</li></ul>"
    +"<h4>Sign-out of other devices</h4>"
    +"<ul><li>If you use <em>Log out of all other devices</em>, the time you did so is saved on your account so your other devices know to sign out.</li></ul>"
    +"<h4>Public profile</h4>"
    +"<ul><li>Your display name, profile picture and optional username are stored in a public profile so Community posts always show your current details. When you choose a profile picture, you can crop, zoom and rotate it on your device first; only the final small picture is saved, never the original photo.</li></ul>"
    +"<h4>Customization</h4>"
    +"<ul><li>If you are signed in, your Customization Studio settings are saved to your account so they follow you between devices: colours, fonts, layout, the apps you switched off in Manage apps, and the background picture if you set one. They are private to your account and are not shown to other users.</li></ul>"
    +"<h4>Notes, To-do and Catalog (cloud sync)</h4>"
    +"<ul>"
    +"<li>If you are signed in and sync is switched on, the content of your <strong>notes, to-do tasks, note folders, recycled notes, Catalog texts and Catalog categories</strong> is saved to Cloud Firestore under your account, with the time of your last edit, so it can follow you across devices. This is the actual text you write, so <strong>do not keep passwords, card or bank details or other highly sensitive information in Notes or Catalog</strong>. A copy also stays on your device.</li>"
    +"<li>Under our security rules only your own account can read this data; other users and administrators cannot browse it through the app. It is not end-to-end encrypted, though, so the Owner as administrator of the Firebase project and Google as the host may technically be able to access stored data.</li>"
    +"<li>When you delete a note, task or Catalog text, the content is removed and only a small empty marker remains so your other devices can delete it too.</li>"
    +"<li>If you are not signed in, Notes, To-do and Catalog stay only on your device.</li>"
    +"</ul>"
    +"<h4>Catalog sharing and Jams</h4>"
    +"<ul>"
    +"<li><strong>Sending a Catalog text in a chat:</strong> a copy of that text is stored on our servers under a random ID, and the chat message carries that ID. Any signed-in person who has the ID can open the copy. It is not listed anywhere. Only the sender (or an administrator) can delete it.</li>"
    +"<li><strong>Jams:</strong> a Jam is a Catalog shared by up to 20 people. We store its name, the account IDs of its members and hosts, its permission settings, an invite code and the texts inside it. Everyone in a Jam can read its texts, and the hosts decide who can add, edit or delete. Content you add to a Jam is visible to the other members.</li>"
    +"</ul>"
    +"<h4>Community</h4>"
    +"<ul><li>Posts, replies, reactions, and edits you make, together with the time they were created.</li><li>Every post carries a <strong>flair</strong> (a topic label such as Games or Introduction). You can choose it yourself, or Alio can suggest one from the words in your post. That suggestion is worked out on your own device; your text is not sent anywhere else for it.</li></ul>"
    +"<h4>Game points, leaderboards and follows</h4>"
    +"<ul>"
    +"<li>Your best result in each game and the points it earns, so leaderboards can rank you. Leaderboard entries show your username, display name and picture and are public, unless you choose to hide yourself in Settings → Privacy &amp; Profile.</li>"
    +"<li>Which QUANTUM RUSH characters you have unlocked with coins and which one you picked, so they follow your account. This is not shown on leaderboards.</li>"
    +"<li>Your <strong>progress in Hatchlings and Card Quest</strong> (for example creatures, habitats, decks and unlocks, saved as a small block of game data) and how many coins you have spent in the games. Coins are your game points, and one balance is shared across Quantum Rush, Hatchlings and Card Quest. This is not shown to other users.</li>"
    +"<li>If you play <strong>Chess against a friend</strong>: the game code, both players\' account IDs and display names, the moves, the clock and any draw or rematch request, so the two of you can play. Only the two players can play in the game, but the game is not private: any signed-in person who knows the six-letter game code can open and read it. Your count of wins against the Chess bot is kept on your device and your Chess leaderboard points are stored with your other game points.</li>"
    +"<li>Whether you are online right now: a time stamp refreshed about once a minute while Alio is open on your screen, and removed when you leave or hide the app. If your phone or browser closes Alio before it can be removed, the last time stamp may stay stored until you next open Alio or delete your account, and other people stop seeing the dot after a couple of minutes anyway. Other signed-in users see this as a green dot on your picture unless you switch it off in Settings → Privacy &amp; Profile. If you switch it off, your time stamp is kept in a separate record that only administrators can read, so administrators can still see whether you are online.</li>"
    +"<li><strong>Group chats</strong> (if you create or join one): the group's name and picture, its member and admin account IDs, its settings, invite links and invitations, and the messages sent in it. Everyone in a group can read its messages. Group messages are not end-to-end encrypted, and members may copy, forward or screenshot what you send.</li>"
    +"<li>Who you follow, who follows you, and any follow requests (if your profile is private). A private profile shows your posts only to approved followers.</li>"
    +"</ul>"
    +"<h4>Messages</h4>"
    +"<ul>"
    +"<li><strong>Official messages</strong> between you and the Alio team, and whether a chat has been opened or muted.</li>"
    +"<li><strong>User-to-user chats:</strong> the messages, the chat status (request, accepted, declined), block status, read markers, and the emoji reactions people add to messages (one emoji per person per message, visible to the people in that chat).</li>"
    +"<li>When the team sends the same message to many users at once, each person receives it as a normal official message in their own inbox.</li>"
    +"</ul>"
    +"<h4>Notifications</h4>"
    +"<ul><li>Your in-app Notifications tab is built from information already described above: follow requests and new followers, Community posts from people you follow, replies to your posts and comments, official messages sent to your inbox, announcements, and notifications the team sends to all registered users. Team notifications are stored once and can be read by any signed-in user. We do not store which notifications you have read or deleted on our servers; that is kept only on your device.</li></ul>"
    +"<h4>Push alerts (optional)</h4>"
    +"<ul>"
    +"<li>Push alerts are <strong>off until you turn them on</strong> in Settings → Notifications and allow them in your browser or phone. If you do, your browser or phone gets a private device address from Firebase Cloud Messaging. We save it in Cloud Firestore together with your account ID, the alert types you chose (announcements, messages, replies, requests), a short part of your browser's description (its user agent) and the time it was last refreshed, so alerts can be sent to that device.</li>"
    +"<li>When something happens that you may want to hear about, the app asks our sender, a small service hosted on Cloudflare Workers, to send the alert. The sender receives your sign-in token (to confirm who is asking), the kind of event and a reference to it and, for a team message sent to many users, the text of that message. It looks up the device addresses of the people who should be alerted and passes the alert to Google's Firebase Cloud Messaging and your device's own push service (for example Apple, Google, Mozilla or Microsoft), which deliver it.</li>"
    +"<li>An alert can appear on your lock screen or desktop, so anyone who can see your screen may be able to read it. Alerts for a chat you have muted are not sent. You can turn push off at any time (see section 9).</li>"
    +"</ul>"
    +"<h4>Safety and moderation</h4>"
    +"<ul>"
    +"<li><strong>Reports</strong> you submit: the reason, any details you write, and, if you choose, up to the last 15 messages of the chat you are reporting.</li>"
    +"<li><strong>Warnings, suspensions and bans</strong> applied to an account: account ID, email address, reason, type, dates, and a log of the action taken.</li>"
    +"</ul>"
    +"<h4>PDF Toolkit history</h4>"
    +"<ul><li>When you are signed in and merge PDFs, we store only the <strong>file names and page count</strong> of the merge. Your PDF files themselves are never uploaded.</li></ul>"
    +"<h4>What we do not collect</h4>"
    +"<ul><li>We do not collect your precise location, contacts, phone number, payment details, or government ID, and we do not ask for them.</li></ul>"});

  S.push({id:'device',title:'Information stored on your device',body:
    "<p>Alio saves some things in your browser's local storage so the app feels consistent. This stays on your device unless stated otherwise:</p>"
    +"<ul>"
    +"<li>Display preferences (theme, colours, text size, layout, simple mode, Reduce motion and similar options).</li>"
    +"<li>A random visitor ID used for visit counting (see section 2). On its own it is not linked to you, but if you are signed in the Owner can connect it to your account. You can switch it off.</li>"
    +"<li>Your favourite and recently used tools, the Quick launch shortcuts you pin, and recent searches.</li>"
    +"<li>Handwriting Maker drawings and typing history.</li>"
    +"<li>Notes, To-do and Catalog: your notes, note folders, recycled notes, tasks, Catalog texts and view settings are saved in this browser's local storage. If you are <strong>not signed in</strong>, they stay only on this device: they are not uploaded and are not available elsewhere, and clearing site data deletes them. If you <strong>are signed in</strong>, they are also synced to your account (see section 3). The Backup button exports a file you keep yourself.</li>"
    +"<li>Your push alert choices for this device (whether alerts are on and which types you picked), and a short note of the last alert this device received, which the test button in Settings uses.</li>"
    +"<li>Customization settings (also saved to your account when you are signed in), a draft from the Customization Studio if you choose <em>Save draft</em> (kept only on this device, including any draft background picture, until you delete it or clear your site data), dismissed announcements, the time you last opened Notifications, which notifications you swiped away or deleted, and sidebar state.</li>"
    +"<li>If you use more than one account, a short list of the accounts saved on this device (each one's name and email, up to six) so you can switch between them. Each saved account's sign-in is kept in your browser's storage by Firebase Authentication.</li>"
    +"<li>An offline copy of the app so the installed version can open quickly (service worker cache).</li>"
    +"</ul>"
    +"<p><strong>Cookies.</strong> Alio does not set advertising or tracking cookies. Visit counting uses local storage, not a cookie (see section 2). Firebase Authentication uses your browser's storage to keep you signed in. If you are signed in, display preferences are also synced to your account.</p>"
    +"<p><strong>Your control.</strong> You can clear this data at any time through your browser's site-data settings. Logging out of an account removes it from the saved accounts list on this device, but does not clear other data stored on the device.</p>"});

  S.push({id:'newfeat',title:'Sign-up questions, view-once messages and the Ad panel',body:
    "<ul>"
    +"<li><strong>Sign-up questions.</strong> When you first sign in, we may ask a few optional multiple-choice questions, for example how you found Alio, what you mainly use it for, who you are (such as student or professional), which device you use and what we should improve. You can skip any question or all of them. Your answers are saved with your account ID in our database (Google Firestore), can be read only by the Alio admins, and are used to understand and improve Alio. They are deleted when you delete your account.</li>"
    +"<li><strong>View-once messages.</strong> In one-to-one chats you can send a text that the other person can open only once. The text is stored in a separate record that only the receiver can read, and it is deleted when they open it or when you delete the message. The chat keeps only a placeholder and an opened mark. The other person could still copy it by screenshot or photograph, so use it only with people you trust.</li>"
    +"<li><strong>Ad panel (optional).</strong> When the team switches it on, the Ad panel lets you choose to watch ads. We record which ads your account finished watching, so rewards can be given later. Businesses and people who submit an ad give us the brand name, headline, description, link and an optional image, which is stored in our database and reviewed by the team before it is shown. We do not sell your data to advertisers and we do not share who you are with them.</li>"
    +"<li><strong>Alio Help bot.</strong> The Alio Help bot in Alio Chat runs on your device. The conversation is kept only in your browser's local storage on that device, is not sent to us, and can be cleared from the bot's menu.</li>"
    +"<li><strong>Sub admins.</strong> Sub admins are regular members the Alio admins have trusted to help moderate. They can see the same Community content as other members, reports and moderation items, and messages people send to the Alio team. They can see basic account details such as your name, username, user ID and email address in the staff tools, so they can help people and moderate. They cannot read private chats between members or change your account details.</li>"
    +"</ul>"});

  S.push({id:'use',title:'How we use your information and why',body:
    "<p>We use your information only to run Alio:</p>"
    +"<ul>"
    +"<li>to create and secure your account and sync your settings (needed to provide the service you asked for);</li>"
    +"<li>to show your profile, posts and messages to the people they are meant for;</li>"
    +"<li>to keep the community safe: handling reports, issuing warnings, suspending or banning accounts, and preventing repeat abuse (our legitimate interest in running a safe service);</li>"
    +"<li>to reply to your emails, feedback and requests;</li>"
    +"<li>to send the push alerts you choose to turn on;</li>"
    +"<li>to count visits (anonymous for guests, linked to the account ID when signed in) and understand how many people use Alio and which parts they use (our legitimate interest in improving the service; you can switch this off);</li>"
    +"<li>to protect the security of the service and to meet legal obligations.</li>"
    +"</ul>"
    +"<p>We do <strong>not</strong> use your information for advertising, for advertising or behavioural profiling, or for automated decisions with legal effect, and we do not sell it.</p>"
    +"<p>Where the law requires a legal basis (for example under the GDPR), we rely on: <em>contract</em> (providing the account features), <em>legitimate interests</em> (security, moderation, preventing abuse and anonymous usage statistics), <em>consent</em> (optional features such as a profile picture, push alerts or sending a report with messages), and <em>legal obligation</em>. Where Indian law relies on your consent, we ask for it when you create an account or use an optional feature. You can withdraw consent at any time by removing the content or deleting your account.</p>"});

  S.push({id:'see',title:'Who can see your information',body:
    "<ul>"
    +"<li><strong>Everyone, including people who are not signed in:</strong> your display name, username, profile picture, Community posts, replies and reactions (posts on a private profile are shown only to approved followers), and your leaderboard entries unless you have hidden yourself.</li>"
    +"<li><strong>Other signed-in users:</strong> can find you in Messages only by typing your exact username. There is no browsable list of all users; people who appear on leaderboards (unless hidden) or in Community posts are visible as described above. Other signed-in users can also see a green dot on your picture while you are online, unless you have switched it off.</li>"
    +"<li><strong>People you message:</strong> the messages you send them.</li>"
    +"<li><strong>Alio administrators</strong> (the Owner and any administrators the Owner appoints): your email address, display name, profile picture, account ID and synced settings; official messages; reports and any messages you attach to them; warnings, bans and the moderation log; your PDF merge history (file names and page counts); your online status (even if you switched the green dot off); and your saved game progress. Administrators <strong>cannot browse private user-to-user chats, group chats, or your synced Notes, To-do and Catalog</strong> through the app; they only see messages a participant chooses to include in a report.</li>"
    +"<li><strong>Group chat and Jam members:</strong> everything sent or added in that group chat or Jam.</li>"
    +"<li><strong>Our service providers</strong> (section 7), only as needed to deliver the service.</li>"
    +"<li><strong>Authorities</strong>, if we are legally required to disclose information, or where needed to protect the safety of users or the site.</li>"
    +"</ul>"
    +"<p>Your email address and settings are never shown to other users.</p>"
    +"<p><strong>Messages are not end-to-end encrypted.</strong> They are stored on Google's servers in readable form and protected in transit (HTTPS) and at rest by Google. Security rules only let the people in a chat or group open it, but the Owner, as administrator of the Firebase project, and Google, as the host, may technically be able to access stored data. Never share passwords, card or bank details, ID numbers or other highly sensitive information in a chat.</p>"});

  S.push({id:'third',title:'Third-party services we use',body:
    "<p>Alio relies on the following services. Each receives only what is needed for its job, and each has its own privacy policy.</p>"
    +"<h4>Google Firebase (Authentication and Cloud Firestore)</h4>"
    +"<p>Stores and secures account, community, message and moderation data, and handles sign-in (including optional Google Sign-In). The Firebase libraries are loaded from Google's servers (gstatic.com), which receive your IP address when they are fetched. <a href='https://firebase.google.com/support/privacy' target='_blank' rel='noopener'>Firebase privacy information</a></p>"
    +"<h4>Push alert delivery (optional)</h4>"
    +"<p>Only if you turn push alerts on. Firebase Cloud Messaging and the push service built into your browser or device (for example from Google, Apple, Mozilla or Microsoft) deliver the alerts, and can see technical data such as your IP address and your device address. A small sender service hosted on Cloudflare Workers receives the information described in section 3 to build and send each alert. <a href='https://www.cloudflare.com/privacypolicy/' target='_blank' rel='noopener'>Cloudflare privacy policy</a></p>"
    +"<h4>GitHub Pages</h4>"
    +"<p>Hosts the website. As the web host, GitHub receives standard request data such as your IP address. <a href='https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement' target='_blank' rel='noopener'>GitHub privacy statement</a></p>"
    +"<h4>Google Gemini API (AI features)</h4>"
    +"<p>When you use the Science Solver or the Alio Assistant, the text you type (and, for the assistant, a short portion of the recent conversation) is sent to Google's Gemini API to generate a reply. We do not attach your name, email or account ID to these requests. Google may process and retain this content under its own terms, so <strong>do not enter personal, confidential or sensitive information</strong> into AI features. <a href='https://policies.google.com/privacy' target='_blank' rel='noopener'>Google Privacy Policy</a></p>"
    +"<h4>FormSubmit (feedback form)</h4>"
    +"<p>When you send feedback from the app, your message is passed through the FormSubmit email-relay service to our inbox. Only the text you write is sent, but FormSubmit, like any service, can see technical data such as your IP address. Do not put sensitive information in feedback.</p>"
    +"<h4>Google Fonts</h4>"
    +"<p>The fonts used by the site are loaded from Google's servers, which receive your IP address when they are fetched.</p>"
    +"<h4>Cloudflare cdnjs</h4>"
    +"<p>The library that powers the PDF Toolkit is loaded from Cloudflare's cdnjs network, which receives your IP address when it is fetched. Your PDF files are not sent there. <a href='https://www.cloudflare.com/privacypolicy/' target='_blank' rel='noopener'>Cloudflare privacy policy</a></p>"
    +"<h4>Alio Meet connection helpers (STUN and relay servers)</h4>"
    +"<p>Alio Meet uses free STUN servers from Google and Cloudflare to help devices find each other, and may use a relay (TURN) server when a direct connection is impossible. They receive technical data such as your IP address, but video and voice are encrypted between participants, so they cannot read them. <a href='https://policies.google.com/privacy' target='_blank' rel='noopener'>Google Privacy Policy</a> · <a href='https://www.cloudflare.com/privacypolicy/' target='_blank' rel='noopener'>Cloudflare privacy policy</a></p>"
    +"<h4>YouTube</h4>"
    +"<p>If a tutorial video is shown in a help box, it is loaded from YouTube, which may collect data under Google's policy once the video loads.</p>"
    +"<h4>Instagram, WhatsApp and other links</h4>"
    +"<p>Buttons that open Instagram, the KS Tech WhatsApp channel or other websites take you out of Alio. We do not send those services any of your Alio account information. Once you open or join them, their own terms and privacy policies apply to you.</p>"});

  S.push({id:'keep',title:'How long we keep information',body:
    "<ul>"
    +"<li><strong>Account and profile data:</strong> for as long as your account exists.</li>"
    +"<li><strong>Posts, replies and messages:</strong> until you or an administrator deletes them (see section 9 for what happens when an account is deleted).</li>"
    +"<li><strong>Reports and moderation records:</strong> only as long as reasonably needed to handle them and to prevent repeat abuse.</li>"
    +"<li><strong>Ban records</strong> (account ID, email address, reason, dates): while the ban is in force, and afterwards for a reasonable period to stop evasion.</li>"
    +"<li><strong>Visit records:</strong> kept until the Owner deletes them. There is no automatic deletion schedule.</li>"
    +"<li><strong>Push alert device addresses:</strong> until you turn push alerts off or log out on that device, or delete your account from it. Addresses saved from your other devices stay until you do the same there, or ask us to remove them.</li>"
    +"<li><strong>PDF merge history:</strong> until you or an administrator deletes it.</li>"
    +"<li><strong>Online status:</strong> removed when you leave Alio. If that cannot happen, the last time stamp stays until you next open Alio or delete your account.</li>"
    +"<li><strong>Synced Notes, To-do and Catalog:</strong> for as long as your account exists, until you delete the items (see section 3 for what stays behind as a marker). <strong>Shared Catalog texts, Jams and group chats:</strong> until the sender, the group or Jam owner, or an administrator deletes them.</li>"
    +"<li><strong>Game scores and saved game progress:</strong> for as long as your account exists, unless you ask us to erase them.</li>"
    +"<li><strong>Chess friend matches:</strong> the game code, both players\' account IDs and display names, the moves and the clock are stored in Firestore. Each match is marked to expire about six days after it was created, but the actual removal depends on a clean-up setting and may not be immediate. A player can also delete a match.</li>"
    +"<li><strong>Feedback emails:</strong> in the Owner's mailbox until no longer needed.</li>"
    +"<li><strong>Alio Meet:</strong> meeting chat and meeting records are deleted automatically 48 hours after the meeting ends. Video and voice are never stored.</li>"
    +"<li><strong>Backups:</strong> Google may keep short-lived backup copies of deleted data for a limited time before they are permanently removed.</li>"
    +"</ul>"});

  S.push({id:'delete',title:'Deleting your account and your choices',body:
    "<p>You are in control of your information:</p>"
    +"<ul>"
    +"<li><strong>Edit:</strong> change your name, picture and username from Settings → Account.</li>"
    +"<li><strong>Delete posts and messages:</strong> you can delete your own Community posts and replies. In user-to-user chats you can delete any message just for yourself, or delete your own messages for everyone, at any time.</li>"
    +"<li><strong>Delete your account:</strong> use <em>Delete My Account</em> in Settings → Account.</li>"
    +"</ul>"
    +"<p><strong>What account deletion removes automatically:</strong> your sign-in account, your private profile (email, settings, picture), your public profile, your username, your online status and the push alert address of the device you delete from.</p>"
    +"<p><strong>What it does not remove automatically:</strong> Community posts and replies you wrote, official messages, your synced Notes, To-do and Catalog items, Catalog texts you shared in chats, Jams you own or belong to, your messages in group chats, copies of user-to-user chats held by the other person, PDF merge history, game scores and saved game progress, follows, push alert addresses saved from your other devices (log out of them or turn alerts off there first), and any warning, report or ban records. To avoid anything staying behind, delete your posts, replies, notes, shared Catalog texts and group messages <em>before</em> deleting your account. Or simply email "+legalMail()+" and ask us to erase what remains. We will do so within 30 days, except for records we must keep to enforce a ban or comply with the law.</p>"
    +"<p>Uninstalling the app or clearing your browser data does not delete your account or the data stored with it.</p>"});

  S.push({id:'rights',title:'Your rights',body:
    "<p>Alio is run from India. We follow the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023, and we also honour comparable rights under laws such as the EU/UK GDPR and the California CCPA where they apply to you. For everyone, where reasonably possible, you can ask:</p>"
    +"<ul>"
    +"<li>to know what we hold about you and get a copy;</li>"
    +"<li>to correct inaccurate information;</li>"
    +"<li>to have your information deleted;</li>"
    +"<li>to restrict or object to certain uses, and to withdraw consent;</li>"
    +"<li>to receive your information in a portable format;</li>"
    +"<li>to raise a grievance with us, or to complain to the Data Protection Board of India or your local data-protection authority.</li>"
    +"</ul>"
    +"<p>To make a request, email "+legalMail()+" from the address linked to your account so we can verify it is you. We do not charge for this. <strong>Grievance contact:</strong> Kiran Sankar, "+legalMail()+". We aim to acknowledge requests and complaints within 7 days and to resolve them within 30 days. We do not sell or share personal information for advertising.</p>"});

  S.push({id:'meet',title:'Alio Meet (video meetings)',body:
    "<p>Alio Meet lets signed-in people hold video meetings with up to 6 participants. This section explains what it handles.</p>"
    +"<h4>Video and voice</h4>"
    +"<ul>"
    +"<li>Your camera and microphone are used only after you allow them in your browser and join a meeting, and they are switched off when you leave.</li>"
    +"<li>Video and voice travel <strong>directly between the participants' devices</strong> (peer-to-peer, encrypted in transit). Alio does not record them, does not store them and cannot listen in.</li>"
    +"<li>To make this work, your device exchanges technical connection data (such as IP addresses) with the other participants and with free STUN servers (Google, Cloudflare). If a direct connection is impossible, the call may be passed through a relay (TURN) server that forwards the encrypted media but cannot read it. Participants can see each other's network address in the usual way for peer-to-peer calls.</li>"
    +"<li>Another participant could record their own screen or call. Only join meetings with people you trust.</li>"
    +"</ul>"
    +"<h4>What is stored in Cloud Firestore</h4>"
    +"<ul>"
    +"<li><strong>The meeting:</strong> its secret code, name, the host, who joined (account IDs and display names), the host's settings (for example whether chat or cameras are allowed), who the host removed, and the start and end times.</li>"
    +"<li><strong>Who is in the call right now:</strong> your display name, a small copy of your profile picture, whether your microphone, camera or screen sharing is on, whether your hand is raised, and a time stamp refreshed while you are in the call.</li>"
    +"<li><strong>Connection messages</strong> between two participants that set up the call. They are private to those two people.</li>"
    +"<li><strong>Meeting chat messages:</strong> your name, the text and the time. Only people who joined that meeting can read them. Chat is not end-to-end encrypted, so do not share sensitive information.</li>"
    +"<li><strong>Invitations:</strong> when a host invites you by username or account ID, a short-lived record (the host's name, the meeting name and code) is created for you. You can accept or decline it.</li>"
    +"</ul>"
    +"<h4>Who can see it</h4>"
    +"<p>Only people who joined the meeting can read its chat. The meeting code works like a private key: anyone with the link can try to join, up to the 6-person limit, unless the host removed them. Meetings and meeting chats are not browsable from the Alio admin dashboard.</p>"
    +"<h4>How long it is kept</h4>"
    +"<p>Meeting chat messages are scheduled for deletion <strong>48 hours</strong> after they are sent, and the meeting record <strong>48 hours</strong> after the meeting ends. Alio hides records from the app once their 48 hours are over and then removes them from the database. This clean-up runs when someone from the meeting next opens Alio Meet, so removal can be later than 48 hours if nobody opens it. It only affects meeting data, never your notes, catalog or personal chats. Connection messages are removed within hours, and the live member list is removed when you leave. Your recent meetings list therefore only shows meetings from the last couple of days, and you can download a copy of a meeting's details and chat to your own device before it is deleted.</p>"
    +"<p>Questions or concerns about a meeting: "+legalMail()+".</p>"});

  S.push({id:'children',title:"Children and age",body:
    "<p><strong>Anyone can use the tools.</strong> The calculators, games, health tools, fun tools and PDF tools need no account, so there is no age limit for using them, and Alio is meant to be safe for all ages.</p>"
    +"<p><strong>Accounts, Community and Messages.</strong> These let people interact with others, so they are meant for people who are mature enough to use them responsibly. In India a person under 18 is legally a minor. If you are under 18, you may create an account only with the knowledge and permission of a parent or legal guardian, who is responsible for your use of Alio.</p>"
    +"<p>We do not build advertising profiles of any user, including children, and apart from the optional Ad panel (which shows only ads the team has reviewed) we do not show advertising. The visit counts (section 2) hold no IP address and are never used for advertising. We do not knowingly keep an account created by a minor without a parent's or guardian's permission. A parent or guardian can email "+legalMail()+" at any time to ask for a child's account and data to be corrected or removed, and we will act on it. If we learn that an account was made without the required permission, we may delete it.</p>"});

  S.push({id:'security',title:'Security',body:
    "<p>We take reasonable steps to protect your information: data is sent over HTTPS, Firebase security rules control who can read or change each record, administrator access is restricted, and passwords are handled by Firebase Authentication rather than by us.</p>"
    +"<p>No online service can promise perfect security. Use a strong, unique password, and do not share sensitive information in public posts or chats. If a breach affecting your personal information occurs, we will notify you and the relevant authorities as required by law.</p>"
    +"<p><strong>Sensitive information:</strong> Community posts are public. Messages are not end-to-end encrypted. Health, financial or personal details you type into the tools stay in your browser, but anything you post or send, and anything you keep in Notes, To-do or Catalog while signed in, is stored on our servers.</p>"});

  S.push({id:'transfers',title:'International transfers',body:
    "<p>Our service providers, especially Google and GitHub, operate globally. Your information may be processed on servers in countries other than your own, including the United States. These providers apply their own safeguards to protect data wherever it is processed.</p>"});

  S.push({id:'changes',title:'Changes to this policy',body:
    "<p>We may update this policy when features or services change. The \"Last updated\" date at the top shows the latest version. For significant changes, we will post an announcement inside the app. If you keep using Alio after a change, you accept the updated policy, except where the law requires us to ask for your consent again.</p>"});

  legalShell('privacy','Privacy Policy',
    "This policy explains in plain language what information Alio handles, why, who can see it, and the choices you have. We have tried to keep it complete and honest, so it is long. The summary below gives you the key points.",
    glance,S);
}

/* ───────────────────────── TERMS OF USE ───────────────────────── */
function renderTerms(){
  var glance="<ul>"
    +"<li>Alio is <strong>free</strong> and provided <strong>\"as is\"</strong>, with no guarantees.</li>"
    +"<li>Health, science, finance and AI tools are for <strong>general information only</strong>, not professional advice.</li>"
    +"<li>You are responsible for what you post and send, and must follow the <a onclick=\"go('guidelines')\">Community Guidelines</a>.</li>"
    +"<li>Anyone can use the tools. If you are <strong>under 18</strong>, you need a parent or guardian's permission to create an account.</li>"
    +"<li>We can change, pause or remove features, and can suspend accounts that break the rules. This includes switching off individual options (for example editing or deleting posts or messages, or a single game mode) for all users, at any time and without notice.</li>"
    +"</ul>";
  var S=[];

  S.push({id:'agree',title:'Agreement to these terms',body:
    "<p>These Terms of Use (\"Terms\") are a legal agreement between you and Kiran Sankar (the \"Owner\", \"we\", \"us\"), who operates Alio, a product of KS Tech. By using Alio, whether on the website or as an installed app, you agree to these Terms. When you create an account or sign in, you also agree to the <a onclick=\"go('privacy')\">Privacy Policy</a> and the <a onclick=\"go('guidelines')\">Community Guidelines</a>, which form part of these Terms.</p>"
    +"<p>If you do not agree, please do not use Alio.</p>"});

  S.push({id:'eligible',title:'Who can use Alio',body:
    "<p>Alio is made to be suitable for all ages. <strong>Anyone can use the tools</strong> that do not need an account, with no age limit.</p>"
    +"<p><strong>Accounts.</strong> A free account is needed for the Community, Messages (also called <strong>Alio Chat</strong>; they are the same thing: the in-app chat area under the speech-bubble icon) and group chats, Catalog Jams, leaderboards, follows, saved game progress and syncing your settings, Notes, To-do and Catalog. In India a person under 18 is a minor. If you are under 18, you may create an account only with the knowledge and permission of a parent or legal guardian, who is responsible for your use of Alio. By creating an account you confirm that you meet this condition, that you are able to accept these Terms (or have a parent or guardian's permission to do so), and that you are not banned from Alio.</p>"
    +"<p><strong>When you need to sign up.</strong> You do not need to sign up to use the tools, games, health, fun, science and PDF features. You must sign up to post, reply or react in the Community, to send or receive Messages, to see Notifications (and use push alerts), to appear on leaderboards or use follows, to manage your privacy and profile settings, and to save your settings to your account. <strong>Notes &amp; To-do work without an account</strong>, and then they are stored only in this browser on this device. If you sign in, they can sync to your account, but you should still keep your own backups.</p>"});

  S.push({id:'service',title:'The service',body:
    "<p>Alio provides free online tools and an optional community. It is an independent, actively developed project. We may add, change, pause or remove features, the design, or even the name and web address of the service at any time, with or without notice. Administrators can switch individual features off. We do not guarantee that Alio will be available at all times, error-free, or that it will always remain free.</p>"
    +"<p>You are responsible for your own device, browser and internet connection, and for keeping copies of anything important. Data you enter into tools that run in your browser is not saved by us, except content you choose to sync to your account (such as Notes, To-do and Catalog) or post or send. Sync can fail or be paused, so keep your own backups of anything important.</p>"});

  S.push({id:'account',title:'Your account',body:
    "<ul>"
    +"<li>An account is needed only for the Community, Messages and group chats, Catalog Jams, leaderboards, follows, saved game progress and syncing your settings, Notes, To-do and Catalog. You can sign up with Google or with your email and a password.</li>"
    +"<li>Give accurate information and keep it up to date.</li>"
    +"<li>Keep your password secure. You are responsible for activity on your account.</li>"
    +"<li>Tell us promptly at "+legalMail()+" if you think someone else is using your account.</li>"
    +"<li>You can stay signed in to up to six accounts on one device and switch between them. Only add accounts that belong to you.</li>"
    +"<li>Anyone who uses your device can switch to an account saved on it, so on a shared device use <em>Log out of all accounts</em> when you finish. <em>Log out of all other devices</em> signs your account out elsewhere. It is a convenience and does not replace keeping your password secure.</li>"
    +"<li>You can delete your account at any time in Settings → Account. See the Privacy Policy for what is removed.</li>"
    +"</ul>"});

  S.push({id:'use',title:'Acceptable use',body:
    "<p>You agree not to:</p>"
    +"<ul>"
    +"<li>break any law, or infringe anyone's rights, including copyright and privacy;</li>"
    +"<li>harass, threaten, bully, defraud, impersonate or spam others;</li>"
    +"<li>post or send illegal, hateful, sexually explicit or violent content;</li>"
    +"<li>upload viruses or other harmful code, or try to damage, overload or disrupt Alio;</li>"
    +"<li>probe, hack, scrape or bypass the security of Alio, its database or its rules, or use bots or automated tools to access it;</li>"
    +"<li>get around a warning, suspension, ban, rate limit or feature restriction, including by creating new accounts;</li>"
    +"<li>make false or abusive reports;</li>"
    +"<li>use the AI features to produce harmful or unlawful content;</li>"
    +"<li>copy, resell or present Alio or its tools as your own.</li>"
    +"</ul>"});

  S.push({id:'content',title:'Your content',body:
    "<p>You keep ownership of what you post or send (\"your content\"). By posting it, you give us a non-exclusive, worldwide, royalty-free licence to store, display, and transmit it as needed to run Alio, for as long as it remains on the service. Public content (such as Community posts and your public profile) can be seen by anyone.</p>"
    +"<p>You promise that you have the right to share your content and that it follows these Terms and the Community Guidelines. You are solely responsible for your content. We do not endorse it and are not responsible for it. We may remove content or restrict accounts that break the rules, but we are not obliged to monitor everything.</p>"
    +"<p>If you delete your content, we will remove it from the service, but other people may already have seen, copied or saved it, and short-lived backups may remain for a limited time.</p>"});

  S.push({id:'community',title:'Community, messages and moderation',body:
    "<p>The Community, Messages and reporting features are governed by the <a onclick=\"go('guidelines')\">Community Guidelines</a>. Notifications and messages sent by the team, messages marked \"Official\", and posts from the Alio account (special Alio badge) come from the Alio team, and can be changed or removed only by the team through the admin dashboard. The team may also give an account a badge with an optional short note, and may remove it at any time. The blue Verified badge is an official Alio badge showing that the Alio team has verified an account. It does not make that person part of the Alio team or brand, and it does not mean Alio or KS Tech endorses, vouches for or is responsible for that account. Every Community post must carry a flair (a topic label). Alio may suggest one from your text, but you can change it before posting and you are responsible for choosing a fitting one; posts with a misleading flair may be re-labelled or removed. While you use Alio, a green online dot may show on your picture to other signed-in users, and you can switch it off in Settings → Privacy &amp; Profile. Administrators have an admin dashboard that is separate from their personal accounts. Moderation decisions are made by people at the Owner's discretion and can include removing content, warnings, suspensions and permanent bans.</p>"});

  S.push({id:'adpanel',title:'Ad panel, rewards and sub admins',body:
    "<ul>"
    +"<li><strong>Optional.</strong> The Ad panel is a separate area you open on purpose, and it may be switched off or changed at any time. Watching ads is voluntary. Rewards, if any, are decided by us, may change or end without notice, have no cash value and cannot be sold or transferred. We may remove watch records or rewards gained by cheating, automation or abuse.</li>"
    +"<li><strong>Submitting an ad.</strong> You must own or have permission to use everything you submit, and it must be honest, legal and suitable for all ages. No scams, adult content, hate, weapons, drugs, gambling, misleading claims or malware. We review every ad and may reject or remove any ad at any time, without giving a reason. Submitting an ad does not guarantee it will be shown, and this version of Alio does not process payments.</li>"
    +"<li><strong>View-once messages.</strong> A view-once message is meant to be seen one time, but Alio cannot stop screenshots, screen recordings, photographs of the screen or copying by hand, and browsers do not allow a website to block them. We do not promise that a view-once message cannot be saved or shared by the person who receives it. Only send what you are comfortable with the receiver keeping, and never use it to send anything harmful or unlawful.</li>"
    +"<li><strong>Sub admins.</strong> Some members may be appointed as Sub admins and shown with a Sub admin badge. They act for the Alio team within limited powers, and their moderation decisions can be appealed in the same way as ours. Only the Alio admins appoint or remove them.</li>"
    +"</ul>"});

  S.push({id:'sync',title:'Notes, To-do, Catalog, Jams and group chats',body:
    "<p><strong>Sync.</strong> If you are signed in, Notes, To-do and Catalog can sync to your account. Sync is a convenience, not a backup service: it can fail, be delayed, be paused or be switched off, and items may be lost or overwritten if a bug or conflict occurs. Keep your own copies of anything important (for example with the Backup button).</p>"
    +"<p><strong>Sharing.</strong> A Catalog text you send in a chat is stored as a copy that any signed-in person with its ID can open. A Jam is shared with its members (up to 20), and its hosts decide who may add, edit or delete. A group chat is shared with its members. Only share what you are happy for every recipient and member to see and keep, and you are responsible for what you share. These features are covered by the <a onclick=\"go('guidelines')\">Community Guidelines</a>, and we may remove shared content or restrict accounts that break the rules.</p>"});

  S.push({id:'meet',title:'Alio Meet (video meetings)',body:
    "<p>Alio Meet is a free feature for video meetings of up to 6 people. It needs a free account. By using it you agree to the following, in addition to the rest of these Terms and the <a onclick=\"go('guidelines')\">Community Guidelines</a>:</p>"
    +"<ul>"
    +"<li><strong>You are responsible for what you show and say.</strong> Do not show, share or say anything illegal, harassing, hateful, sexual or harmful, and do not use Meet to harm, threaten or deceive anyone.</li>"
    +"<li><strong>Do not record or capture other people</strong> (video, voice, screen or chat) without their permission, and do not share what you see in a meeting without the permission of the people in it.</li>"
    +"<li><strong>The host runs the meeting.</strong> The host can mute people, turn off cameras, screen sharing, microphones, chat or reactions, remove people, invite people, pass hosting to someone else and end the meeting. A removed person can join again only if the host invites them. Hosting passes automatically to the person who has been there longest if the host's connection is lost.</li>"
    +"<li><strong>Keep your link private.</strong> Anyone who has a meeting link can try to join. Share it only with people you want in the meeting.</li>"
    +"<li><strong>No recording or storage by Alio.</strong> Meeting chat and records are deleted automatically 48 hours after a meeting ends.</li>"
    +"<li><strong>Not for emergencies or critical use.</strong> Call quality depends on your devices and networks, and some networks block calls. Meet is provided as is and may be limited, changed or switched off at any time. Do not rely on it for emergencies, medical, legal or other critical situations.</li>"
    +"<li><strong>Misuse can lead to action</strong> under the Suspension and ending section, including loss of access to Meet or to your account.</li>"
    +"</ul>"});

  S.push({id:'push',title:'Push alerts',body:
    "<p>Push alerts are optional and off by default. You turn them on in Settings → Notifications and allow them in your browser or phone (on iPhone and iPad, Alio must first be added to your Home Screen). You can choose which types you receive and switch them off at any time, in Alio or in your device settings.</p>"
    +"<p>Alerts depend on third-party services and on your device, so they may be delayed, may not arrive, or may stop working, and we do not promise delivery. Do not rely on them for anything urgent or safety-related. An alert may be visible on your lock screen or to others who can see your screen. We may change or pause push alerts at any time. See the <a onclick=\"go('privacy')\">Privacy Policy</a> for what is stored and who receives it.</p>"});

  S.push({id:'points',title:'Game points, leaderboards and following',body:
    "<p>Game points, coins and leaderboards are just for fun. Coins are simply your game points, which you can spend on QUANTUM RUSH characters, in Hatchlings (eggs and habitats) and in Card Quest (heroes); one coin balance is shared across these games. Chess wins against the bot give points; matches against a friend do not. In friend matches you must play fair: do not use illegal moves, tricks or outside help, and do not harass your opponent; we may end a match or remove users who do. Game progress is saved to your account and may be lost or reset if a bug, an update or a cheating clean-up requires it. Coins and progress have no cash value and nothing is promised for ranking highly. Leaderboard entries are public, but you can hide yourself in Settings → Privacy &amp; Profile. You can follow other users and they can follow you; a private profile requires follow requests to be approved. We may remove or reset scores that look faked or obtained by cheating, and may remove follows or accounts used for harassment or spam, as set out in the <a onclick=\"go('guidelines')\">Community Guidelines</a>.</p>"});

  S.push({id:'ai',title:'AI features',body:
    "<p>The Science Solver and Alio Assistant use a third-party AI service. Their answers are generated automatically and <strong>may be inaccurate, incomplete or out of date</strong>. Check anything important with a reliable source or a qualified professional. Do not enter personal, confidential or sensitive information. Availability is not guaranteed, and use of the AI service is also subject to the provider's terms.</p>"});

  S.push({id:'info',title:'Health, science, finance and informational tools',body:
    "<p>All tools on Alio are provided for general information, education and convenience only. In particular:</p>"
    +"<ul>"
    +"<li><strong>Health tools</strong> (such as BMI, heart rate, heart zones, breathing, hydration, eye timer and cycle tracker) do not provide medical advice, diagnosis or treatment. Results are estimates. The Cycle Tracker is not a method of contraception or fertility planning. Talk to a qualified health professional about any health concern, and never ignore professional advice because of something you saw here.</li>"
    +"<li><strong>Financial calculators</strong> (such as EMI and the financial calculator) give estimates only. Your lender's or bank's figures may differ. This is not financial advice.</li>"
    +"<li><strong>Science and AI answers</strong> may contain mistakes.</li>"
    +"<li><strong>Fun tools</strong> (such as Life in Numbers, Age on Mars and What If calculators) are for entertainment and use averages or simplified models.</li>"
    +"</ul>"
    +"<p>In an emergency, contact your local emergency services immediately.</p>"});

  S.push({id:'ip',title:'Intellectual property',body:
    "<p>Alio, including its design, code, name, logo and original content, belongs to the Owner or its licensors and is protected by law. We give you a limited, personal, non-exclusive, non-transferable licence to use Alio for your own non-commercial use, in line with these Terms. Third-party libraries, trademarks and brand names belong to their respective owners.</p>"
    +"<p>If you send us feedback or ideas, we may use them freely without any obligation or payment to you.</p>"});

  S.push({id:'links',title:'Third-party services and links',body:
    "<p>Alio relies on and links to third-party services (for example Google, GitHub, Cloudflare, Instagram, WhatsApp and the other platforms listed under Other Services). We do not control them and are not responsible for their content, availability or practices. Separate services offered by the Owner may have their own terms and privacy policies.</p>"});

  S.push({id:'warranty',title:'No warranties',body:
    "<p>Alio is provided <strong>\"as is\"</strong> and <strong>\"as available\"</strong>. To the fullest extent permitted by law, we make no promises, express or implied, about accuracy, reliability, availability, fitness for a particular purpose, or non-infringement.</p>"});

  S.push({id:'liability',title:'Limitation of liability',body:
    "<p>To the fullest extent permitted by law, the Owner is not liable for any indirect, incidental, special or consequential loss, or for loss of data, profits or opportunities, arising from your use of (or inability to use) Alio, from content or messages posted by users, or from decisions you make based on the tools or AI answers. If we are found liable for any reason, our total liability is limited to the amount you paid to use Alio, which is zero, since it is free.</p>"
    +"<p>Nothing in these Terms excludes or limits liability that cannot be excluded by law, including liability for fraud, or for death or personal injury caused by negligence, or any mandatory consumer rights you have under the law of your country.</p>"});

  S.push({id:'ending',title:'Suspension and ending',body:
    "<p>We may suspend, restrict or end your access, with or without notice, if you break these Terms or the Community Guidelines, if we must do so for legal or security reasons, or if we discontinue a feature or the service. You may stop using Alio and delete your account at any time. Sections that by their nature should continue (such as content licence, disclaimers, limitation of liability and governing law) survive the end of your use.</p>"});

  S.push({id:'changes',title:'Changes to these Terms',body:
    "<p>We may update these Terms from time to time. The \"Last updated\" date above shows the latest version. For significant changes we will post an announcement in the app. By continuing to use Alio after changes take effect, you accept the updated Terms. If you do not agree, stop using Alio and delete your account.</p>"});

  S.push({id:'law',title:'Governing law and disputes',body:
    "<p>These Terms are governed by the laws of India, including the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023, without regard to conflict-of-law rules. Subject to any mandatory consumer-protection rules that apply to you, the courts in India have jurisdiction over any dispute arising from your use of Alio. If you have a problem, please email "+legalMail()+" first so we can try to resolve it informally.</p>"});

  S.push({id:'general',title:'General',body:
    "<ul>"
    +"<li><strong>Whole agreement:</strong> these Terms, the Privacy Policy and the Community Guidelines are the complete agreement between you and us about Alio.</li>"
    +"<li><strong>If part is invalid:</strong> the rest stays in force.</li>"
    +"<li><strong>No waiver:</strong> if we do not enforce a rule immediately, we have not given up the right to do so later.</li>"
    +"<li><strong>Transfer:</strong> you may not transfer your account or rights to anyone else. We may transfer ours if the project is handed to another owner.</li>"
    +"<li><strong>No partnership:</strong> using Alio does not make you our employee, agent or partner.</li>"
    +"</ul>"});

  legalShell('terms','Terms of Use',
    "Please read these Terms carefully. They set out the rules for using Alio and what you can and cannot expect from it.",
    glance,S);
}

/* ───────────────────────── COMMUNITY GUIDELINES ───────────────────────── */
function renderGuidelines(){
  var glance="<ul>"
    +"<li>Be respectful. No harassment, hate, threats, spam, scams or impersonation.</li>"
    +"<li>Posts and profiles are <strong>public</strong>. Messages (also called <strong>Alio Chat</strong>; they are the same thing) are <strong>not end-to-end encrypted</strong>.</li>"
    +"<li>You can block anyone and report anything with the 🚩 Report button.</li>"
    +"<li>Breaking the rules can lead to content removal, a warning, a suspension or a permanent ban.</li>"
    +"</ul>";
  var S=[];

  S.push({id:'scope',title:'Purpose and scope',body:
    "<p>The Alio Community is meant to be a friendly place. These guidelines apply to Community posts, replies, profile names and pictures, usernames, leaderboards, follows and Messages (user-to-user chats, group chats and official messages), and anything shared through Catalog texts and Jams. They are part of the <a onclick=\"go('terms')\">Terms of Use</a>.</p>"
    +"<p><strong>Account required.</strong> You can use Alio's tools without an account, but you must sign up (free) to post or reply in the Community or to use Messages. Under-18s need a parent or guardian's permission for an account, as explained in the Terms of Use.</p>"});

  S.push({id:'rules',title:'What is not allowed',body:
    "<ul>"
    +"<li>Harassment, bullying, threats or hate towards any person or group.</li>"
    +"<li>Spam, scams, phishing, or repeated unwanted messages.</li>"
    +"<li>Impersonating another person, the Alio team, or an administrator.</li>"
    +"<li>Illegal content, and sexually explicit or graphically violent content.</li>"
    +"<li>Sharing other people's private information (for example addresses, phone numbers or private photos) without permission.</li>"
    +"<li>Trying to get around a warning, suspension or ban, including by creating a new account.</li>"
    +"<li>Making knowingly false or abusive reports.</li>"
    +"<li>Cheating the leaderboards (for example by submitting fake scores), or using follows and follow requests to harass or spam people.</li>"
    +"<li>Choosing a misleading flair on purpose to get attention or to spam a topic.</li>"
    +"<li>Using someone's online status to pester, pressure or keep watch on them. Seeing that a person is online does not mean they owe you a reply.</li>"
    +"</ul>"
    +"<p>Please also think before sharing your own personal details. Posts are public, and messages are not end-to-end encrypted. Never share passwords, card or bank details, or ID numbers.</p>"});

  S.push({id:'profiles',title:'Usernames and profiles',body:
    "<p>Usernames are unique, between 3 and 20 characters, and may contain lowercase letters, numbers and underscores. Names that suggest official status, such as \"admin\", \"support\", \"moderator\", \"staff\" or \"official\", are reserved. Your display name, username and picture are public and must follow the rules above. Other users can find you in Messages only by typing your exact username.</p>"});

  S.push({id:'leaderboards',title:'Leaderboards and following',body:
    "<ul>"
    +"<li><strong>Leaderboards are public.</strong> They show your username, display name and picture and your game points. Tapping a picture opens that person's profile. You can hide yourself in Settings → Privacy &amp; Profile.</li>"
    +"<li><strong>Flairs:</strong> every Community post needs a flair. Alio may suggest one for you, but you are responsible for the one you post with.</li>"
    +"<li><strong>Online status:</strong> a green dot on a picture means that person is using Alio right now. Anyone can switch it off in Settings → Privacy &amp; Profile.</li>"
    +"<li><strong>Following:</strong> you can follow other users. If a profile is private, the person must approve your request first, and only approved followers see their posts. Do not send repeated follow requests to someone who has declined.</li>"
    +"<li>Usernames and pictures shown on leaderboards must follow the rules above. Fake or abusive scores can be removed.</li>"
    +"</ul>"});

  S.push({id:'messages',title:'Messages and requests',body:
    "<ul>"
    +"<li><strong>Requests:</strong> the first message you send to someone goes to their Requests tab. You can send up to 3 messages until they respond. If they accept, the chat moves to their main Chats tab. If they decline or block you, you cannot send more.</li>"
    +"<li><strong>Group chats:</strong> everyone in a group can read what is sent in it, and members can copy or screenshot it. The same rules apply as in one-to-one chats. Do not add people to groups, or send them invite links, if they have not agreed or if it is meant to annoy them. Group admins can manage the group, and we may remove content, groups or accounts that break the rules.</li>"
    +"<li><strong>View-once messages:</strong> the text disappears after the other person opens it, but they can still screenshot or photograph it. Never use view-once to send anything that breaks these guidelines.</li>"
    +"<li><strong>Catalog texts and Jams:</strong> a Catalog text you send in a chat can be opened by anyone who has its ID, and a Jam is visible to all its members (up to 20). Only share texts you are happy for others to see, and do not use them to share anything that breaks these guidelines.</li>"
    +"<li><strong>Blocking:</strong> you can block anyone at any time. A blocked chat accepts no new messages.</li>"
    +"<li><strong>Editing and deleting:</strong> you can edit your own messages for 30 minutes after sending them (they then show \"edited\"). You can delete a message for yourself, or delete your own message for everyone, at any time. The other person may already have seen or saved it.</li>"
    +"<li><strong>Official messages:</strong> messages marked ✔ Official come from the Alio team and do not show which individual administrator wrote them. You can reply only inside a chat that the team has opened, and the team may mute a chat. In these official chats you can edit your own replies for 30 minutes after sending them, but you cannot delete them. Regular users cannot start a chat with an administrator account. Administrators also have ordinary personal accounts that work like any other user's account, shown with an Admin tag; the admin dashboard is separate from that personal account.</li>"
    +"<li><strong>Official Alio posts and badges:</strong> posts from the Alio account (special Alio badge) can be edited, pinned or deleted only by the team from the admin dashboard, not from the Community post menu. A team badge (Helper, Contributor, Trusted or Team) means the team gave that account the badge, for the reason written in its note if one is shown. The blue Verified badge is an official Alio badge showing that the Alio team has verified an account. It does not make that person part of the Alio team or brand, and does not mean Alio vouches for what they post. None of these badges is the same as Alio's own special badge, and any of them can be changed or removed at any time.</li>"
    +"<li><strong>Reactions and notifications:</strong> you can react to a message with any emoji and tap your reaction again to remove it. Do not use reactions to harass or mock anyone. Notifications from the team (and messages sent to many users at once) are official and cannot be replied to unless the team has opened a chat with you.</li>"
    +"<li><strong>Privacy:</strong> private user-to-user chats and group chats cannot be browsed by administrators. See the <a onclick=\"go('privacy')\">Privacy Policy</a> for details.</li>"
    +"</ul>"});

  S.push({id:'meetings',title:'Video meetings (Alio Meet)',body:
    "<p>Meetings are live and private, so please be extra considerate:</p>"
    +"<ul>"
    +"<li>Treat everyone with respect. No harassment, bullying, hate, threats, nudity, sexual content or graphic violence on camera, in a shared screen or in the meeting chat.</li>"
    +"<li>Do not record, screenshot or share other people's video, voice or chat without their permission.</li>"
    +"<li>Do not share meeting links publicly if the meeting is meant to be private, and do not bring people into a meeting who the host removed.</li>"
    +"<li>Hosts are responsible for their meetings. Hosts can mute people, turn off cameras and screen sharing, remove people and end the meeting. Please follow the host's requests.</li>"
    +"<li>Do not use Meet for spam, scams, impersonation or anything illegal.</li>"
    +"<li>If someone behaves badly in a meeting, leave and tell us. Meeting chats delete themselves 48 hours after the meeting, so report as soon as you can with the date and time, the meeting name and, if you can, the person's username: "+legalMail()+".</li>"
    +"</ul>"});

  S.push({id:'reporting',title:'Reporting',body:
    "<p>Use the 🚩 <strong>Report</strong> button in a chat or on a profile. You choose a reason and can add details. When you report from a chat, the last 15 messages are included by default so we can see what happened. You can untick this before sending. Reports go only to the Alio administrators, and the person you report is not told who reported them. Only report in good faith. Messages in a report are copied as you submitted them and are not independently verified.</p>"
    +"<p>Reports are not an emergency service. If someone is in danger, contact your local emergency services.</p>"});

  S.push({id:'moderation',title:'How we moderate',body:
    "<p>Alio is a one-person project. Reports are read by a person, so there is <strong>no guaranteed response time and no guarantee of any particular outcome</strong>. We do not routinely monitor private chats. We can review public content, remove content, and use the tools described below at our discretion. We cannot review everything, we cannot verify who anyone really is, and we are not responsible for what users write.</p>"});

  S.push({id:'enforcement',title:'Warnings, suspensions and bans',body:
    "<p>If rules are broken, we may, with or without earlier warning:</p>"
    +"<ul>"
    +"<li>remove the content;</li>"
    +"<li>send a warning, which is shown in the app until you acknowledge it;</li>"
    +"<li>temporarily suspend the account;</li>"
    +"<li>ban the account permanently.</li>"
    +"</ul>"
    +"<p>While suspended or banned, you cannot post, reply, send messages or change your public profile. A ban applies to the account and to the email address linked to it. To enforce it, we store your account ID, email address, the reason and the dates. Deleting your account or creating a new one does not lift a ban, and trying to avoid one may extend it.</p>"});

  S.push({id:'appeals',title:'Appeals',body:
    "<p>If you think a decision was a mistake, email "+legalMail()+" from the address you signed up with, and explain why. We may review it, but we cannot promise to reverse any decision. Moderation decisions are made by people, can be wrong, and are final at the Owner's discretion.</p>"});

  S.push({id:'safety',title:'Your safety',body:
    "<p>If someone bothers you, block them, report them, and tell us. If you are ever in danger, contact your local emergency services first. Where the law requires, or where it is needed to protect someone's safety, we may share relevant information with the authorities.</p>"});

  S.push({id:'changes',title:'Changes to these guidelines',body:
    "<p>We may update these guidelines as Alio grows. The \"Last updated\" date shows the latest version, and significant changes will be announced in the app.</p>"});

  legalShell('guidelines','Community Guidelines',
    "These guidelines keep the Alio Community and Messages friendly and safe for everyone. Please read them before you post or message.",
    glance,S);
}
