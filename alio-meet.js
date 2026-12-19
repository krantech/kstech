/* alio-meet.js — Alio Meet: free video meetings for up to 6 people.
   Loaded automatically the first time someone opens the Meet page. Keep it in the same folder as index.html.
   Video and voice go directly between the people in the meeting (WebRTC) and are never recorded or stored.
   Firestore only carries the connection handshake, the member list and the meeting chat, all of which delete themselves.

   ┌─ RECOMMENDED: a free "relay" (TURN) server ─────────────────────────────────────────────────────────┐
   │ Most calls connect directly. On some Wi-Fi networks and phone networks they cannot (the router blocks │
   │ devices from talking to each other), and a relay fixes that.                                           │
   │ BEST: paste your Cloudflare Worker address on the MEET_TURN_WORKER line below (see alio-turn-worker.js).│
   │ Or use Metered (metered.ca): paste its app name and API key on the two lines after it.                │
   └──────────────────────────────────────────────────────────────────────────────────────────────────────┘ */
var MEET_TURN_WORKER = 'https://alio-meet-turn.ksankar0805.workers.dev/';    /* e.g. 'https://alio-turn.YOURNAME.workers.dev/'  (Cloudflare Worker that hands out relay details to signed-in users) */
var MEET_TURN_APP = '';       /* your Metered app name, e.g. 'kstech'  (the part before .metered.live) */
var MEET_TURN_KEY = '';       /* your Metered API key */
/* Advanced (use these instead if your provider gives a fixed username and password): */
var MEET_TURN_URLS = [];      /* example: ['turn:YOUR-HOST:80','turn:YOUR-HOST:443','turns:YOUR-HOST:443?transport=tcp'] */
var MEET_TURN_USER = '';
var MEET_TURN_PASS = '';

(function(){
'use strict';
if(window.ksMeetReady) return;

var MEET_HERO="<svg class=\"mt-hero\" viewBox=\"0 0 640 400\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"\"><g class=\"s\"><ellipse cx=\"320\" cy=\"374\" rx=\"250\" ry=\"9\" fill=\"var(--ink)\" fill-opacity=\".07\" stroke=\"none\"/><path d=\"M124 96 C 210 8 440 8 524 54\" stroke-dasharray=\"3 8\" stroke-opacity=\".45\"/><path d=\"M300 320 L290 364 M340 320 L350 364 M258 364 H382\"/><rect x=\"130\" y=\"56\" width=\"380\" height=\"264\" rx=\"24\" class=\"pn\"/><path d=\"M130 94 H510\"/><circle cx=\"156\" cy=\"75\" r=\"4.5\"/><circle cx=\"173\" cy=\"75\" r=\"4.5\"/><circle cx=\"190\" cy=\"75\" r=\"4.5\"/><rect x=\"432\" y=\"66\" width=\"62\" height=\"18\" rx=\"9\"/><circle cx=\"446\" cy=\"75\" r=\"3.5\" fill=\"#ff4d5e\" stroke=\"none\"/><path d=\"M458 75 H482\" stroke-opacity=\".55\"/><rect x=\"146\" y=\"106\" width=\"167\" height=\"80\" rx=\"14\" fill=\"var(--a1)\" fill-opacity=\".2\" stroke-opacity=\".55\"/><path d=\"M195.5 186 C195.5 166 211.5 161 229.5 161 C247.5 161 263.5 166 263.5 186\" fill=\"var(--ink)\" fill-opacity=\".1\"/><circle cx=\"229.5\" cy=\"142\" r=\"16\" fill=\"var(--panel)\"/><path d=\"M212.5 139 C206.5 122 221.5 115 229.5 120 C237.5 115 252.5 122 246.5 139\" fill=\"var(--ink)\" fill-opacity=\".14\"/><circle cx=\"214.5\" cy=\"130\" r=\"4.2\" fill=\"var(--ink)\" fill-opacity=\".14\"/><circle cx=\"222.5\" cy=\"123\" r=\"4.2\" fill=\"var(--ink)\" fill-opacity=\".14\"/><circle cx=\"232.5\" cy=\"122\" r=\"4.2\" fill=\"var(--ink)\" fill-opacity=\".14\"/><circle cx=\"242.5\" cy=\"129\" r=\"4.2\" fill=\"var(--ink)\" fill-opacity=\".14\"/><circle cx=\"223.5\" cy=\"142\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"235.5\" cy=\"142\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><path d=\"M224.5 149 Q229.5 153.5 234.5 149\"/><path d=\"M256.5 170 L269.5 152\"/><circle cx=\"270.5\" cy=\"147\" r=\"5\" fill=\"var(--panel)\"/><path d=\"M280.5 139 q5 6 0 12 M285.5 135 q8 10 0 20\" stroke-opacity=\".7\"/><rect x=\"327\" y=\"106\" width=\"167\" height=\"80\" rx=\"14\" fill=\"var(--a2)\" fill-opacity=\".2\" stroke-opacity=\".55\"/><path d=\"M376.5 186 C376.5 166 392.5 161 410.5 161 C428.5 161 444.5 166 444.5 186\" fill=\"var(--ink)\" fill-opacity=\".1\"/><circle cx=\"410.5\" cy=\"142\" r=\"16\" fill=\"var(--panel)\"/><path d=\"M393.5 144 C388.5 118 432.5 118 427.5 144 L430.5 168 M393.5 144 L390.5 168\" fill=\"none\"/><path d=\"M395.5 135 Q410.5 123 425.5 133\" fill=\"var(--ink)\" fill-opacity=\".14\"/><circle cx=\"404.5\" cy=\"142\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"416.5\" cy=\"142\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><path d=\"M405.5 149 Q410.5 153.5 415.5 149\"/><rect x=\"146\" y=\"198\" width=\"167\" height=\"80\" rx=\"14\" fill=\"var(--a3)\" fill-opacity=\".2\" stroke-opacity=\".55\"/><path d=\"M195.5 278 C195.5 258 211.5 253 229.5 253 C247.5 253 263.5 258 263.5 278\" fill=\"var(--ink)\" fill-opacity=\".1\"/><circle cx=\"229.5\" cy=\"234\" r=\"16\" fill=\"var(--panel)\"/><path d=\"M213.5 229 C210.5 212 248.5 212 245.5 229\" fill=\"var(--ink)\" fill-opacity=\".14\"/><circle cx=\"222.5\" cy=\"234\" r=\"6.2\"/><circle cx=\"236.5\" cy=\"234\" r=\"6.2\"/><path d=\"M228.5 234 h2\"/><circle cx=\"222.5\" cy=\"234\" r=\"1.4\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"236.5\" cy=\"234\" r=\"1.4\" fill=\"var(--ink)\" stroke=\"none\"/><path d=\"M224.5 242 Q229.5 246.5 234.5 242\"/><rect x=\"327\" y=\"198\" width=\"167\" height=\"80\" rx=\"14\" fill=\"var(--a4)\" fill-opacity=\".2\" stroke-opacity=\".55\"/><path d=\"M376.5 278 C376.5 258 392.5 253 410.5 253 C428.5 253 444.5 258 444.5 278\" fill=\"var(--ink)\" fill-opacity=\".1\"/><circle cx=\"410.5\" cy=\"234\" r=\"16\" fill=\"var(--panel)\"/><path d=\"M394.5 229 C391.5 212 429.5 212 426.5 229\" fill=\"var(--ink)\" fill-opacity=\".14\"/><path d=\"M424.5 221 C446.5 220 446.5 245 433.5 248\" fill=\"none\"/><circle cx=\"404.5\" cy=\"234\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"416.5\" cy=\"234\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><path d=\"M405.5 241 Q410.5 245.5 415.5 241\"/><rect x=\"222\" y=\"286\" width=\"196\" height=\"28\" rx=\"14\" class=\"pn\"/><rect x=\"239\" y=\"292\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M236 300 q6 9 12 0\"/><rect x=\"263\" y=\"294\" width=\"11\" height=\"12\" rx=\"3\"/><path d=\"M274 297.500 l6 -3 v11 l-6 -3z\"/><circle cx=\"320\" cy=\"300\" r=\"12\" fill=\"#ff4d5e\" stroke=\"none\"/><path d=\"M313 302 q7 -6 14 0\" stroke=\"#fff\" stroke-width=\"2.6\"/><circle cx=\"366\" cy=\"296\" r=\"3.2\"/><circle cx=\"375\" cy=\"297\" r=\"2.6\"/><path d=\"M360 307 q6 -9 12 0 M371 306 q4 -6 9 0\"/><circle cx=\"391\" cy=\"300\" r=\"1.5\" fill=\"var(--ink)\"/><circle cx=\"398\" cy=\"300\" r=\"1.5\" fill=\"var(--ink)\"/><circle cx=\"405\" cy=\"300\" r=\"1.5\" fill=\"var(--ink)\"/></g><g class=\"mt-fl s\"><g transform=\"translate(20 96)\"><path d=\"M16 0 H80 a16 16 0 0 1 16 16 V40 a16 16 0 0 1 -16 16 H44 L28 72 V56 H16 a16 16 0 0 1 -16 -16 V16 a16 16 0 0 1 16 -16 Z\" class=\"pn\"/><circle cx=\"30\" cy=\"28\" r=\"4.2\" fill=\"var(--a1)\" stroke=\"none\"/><circle cx=\"48\" cy=\"28\" r=\"4.2\" fill=\"var(--a1)\" stroke=\"none\"/><circle cx=\"66\" cy=\"28\" r=\"4.2\" fill=\"var(--a1)\" stroke=\"none\"/></g></g><g class=\"mt-fl2 s\"><g transform=\"translate(524 48) rotate(8)\"><rect width=\"60\" height=\"60\" rx=\"18\" fill=\"var(--a1)\" stroke=\"none\"/><rect x=\"13\" y=\"22\" width=\"22\" height=\"16\" rx=\"5\" fill=\"#fff\" stroke=\"none\"/><path d=\"M37 26 l10 -5 v18 l-10 -5z\" fill=\"#fff\" stroke=\"none\"/></g><path d=\"M600 40 l9 -7 M606 56 l12 -2 M592 24 l2 -10\" stroke-opacity=\".8\"/></g><g class=\"mt-fl s\"><g transform=\"translate(530 168)\"><rect width=\"66\" height=\"54\" rx=\"16\" class=\"pn\"/><circle cx=\"26\" cy=\"19\" r=\"6.5\" fill=\"var(--a2)\" fill-opacity=\".5\"/><path d=\"M13 41 q13 -17 26 0\" fill=\"var(--a2)\" fill-opacity=\".25\"/><circle cx=\"46\" cy=\"22\" r=\"5\" fill=\"var(--a1)\" fill-opacity=\".5\"/><path d=\"M38 41 q8 -12 16 0\" fill=\"var(--a1)\" fill-opacity=\".25\"/></g></g><g class=\"s\"><g transform=\"translate(22 204)\"><rect width=\"86\" height=\"76\" rx=\"14\" class=\"pn\"/><path d=\"M0 24 H86\"/><path d=\"M26 -6 V6 M60 -6 V6\"/><circle cx=\"17.0\" cy=\"39\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"34.5\" cy=\"39\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"52.0\" cy=\"39\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"69.5\" cy=\"39\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"17.0\" cy=\"52\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"34.5\" cy=\"52\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"52.0\" cy=\"52\" r=\"7.5\" fill=\"var(--a4)\" fill-opacity=\".45\" stroke=\"none\"/><circle cx=\"52.0\" cy=\"52\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"69.5\" cy=\"52\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"17.0\" cy=\"65\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"34.5\" cy=\"65\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"52.0\" cy=\"65\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/><circle cx=\"69.5\" cy=\"65\" r=\"1.8\" fill=\"var(--ink)\" stroke=\"none\"/></g></g><g class=\"s\"><path d=\"M70 340 h34 l-4 24 h-26z\" class=\"pn\"/><path d=\"M87 340 C66 322 68 298 87 290 C96 310 96 326 87 340z\" fill=\"var(--a3)\" fill-opacity=\".32\"/><path d=\"M87 340 C108 326 116 306 108 290 C92 298 84 322 87 340z\" fill=\"var(--a3)\" fill-opacity=\".32\"/><path d=\"M87 340 C78 330 70 326 60 326 C62 338 74 340 87 340z\" fill=\"var(--a3)\" fill-opacity=\".32\"/></g><g class=\"mt-fl2 s\"><g transform=\"translate(516 258)\"><rect width=\"108\" height=\"36\" rx=\"18\" class=\"pn\"/><rect x=\"16\" y=\"12\" width=\"19\" height=\"12\" rx=\"6\"/><rect x=\"26\" y=\"12\" width=\"19\" height=\"12\" rx=\"6\"/><path d=\"M58 18 H92\" stroke-opacity=\".5\"/></g></g><g class=\"s\"><g transform=\"translate(540 332)\"><rect width=\"30\" height=\"32\" rx=\"7\" fill=\"var(--a1)\" fill-opacity=\".28\"/><path d=\"M30 8 h6 a8 8 0 0 1 0 16 h-6\"/><path d=\"M10 -6 q-4 -6 0 -12 M20 -6 q-4 -6 0 -12\" stroke-opacity=\".5\"/></g></g><g class=\"mt-tw\"><path d=\"M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z\" transform=\"translate(88 58) scale(1.1)\" fill=\"var(--a1)\"/></g><g class=\"mt-tw2\"><path d=\"M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z\" transform=\"translate(616 120) scale(0.8)\" fill=\"var(--a2)\"/></g><g class=\"mt-tw2\"><path d=\"M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z\" transform=\"translate(150 26) scale(0.7)\" fill=\"var(--a2)\"/></g><g class=\"mt-tw\"><path d=\"M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z\" transform=\"translate(18 186) scale(0.7)\" fill=\"var(--a1)\"/></g><g class=\"mt-tw\"><path d=\"M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z\" transform=\"translate(620 330) scale(0.7)\" fill=\"var(--a1)\"/></g><g class=\"mt-tw2\"><path d=\"M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z\" transform=\"translate(470 22) scale(0.8)\" fill=\"var(--a1)\"/></g><g class=\"mt-tw\"><path d=\"M0,-10 C1,-3 3,-1 10,0 C3,1 1,3 0,10 C-1,3 -3,1 -10,0 C-3,-1 -1,-3 0,-10Z\" transform=\"translate(610 226) scale(0.55)\" fill=\"var(--a4)\"/></g><g class=\"s\" stroke-opacity=\".55\"><path d=\"M196 36 h10 M201 31 v10\"/><path d=\"M568 104 h9 M572.500 99.500 v9\"/><circle cx=\"52\" cy=\"332\" r=\"4\"/><circle cx=\"604\" cy=\"300\" r=\"3.5\"/><path d=\"M60 270 h8 M64 266 v8\" /></g></svg>", MEET_BDW="<svg class=\"mt-bd wide\" viewBox=\"0 0 1000 640\" preserveAspectRatio=\"xMidYMid slice\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"translate(70 90) rotate(-10) scale(1.5)\" opacity=\".24\"><rect x=\"-13\" y=\"-9\" width=\"18\" height=\"18\" rx=\"5\"/><path d=\"M5 -3 L14 -8 V8 L5 3Z\"/></g><g transform=\"translate(165 175) rotate(0) scale(1.2)\" opacity=\".55\"><path d=\"M0,-11 C1,-3 3,-1 11,0 C3,1 1,3 0,11 C-1,3 -3,1 -11,0 C-3,-1 -1,-3 0,-11Z\" fill=\"var(--a1)\" fill-opacity=\".9\" stroke=\"none\"/></g><g transform=\"translate(55 265) rotate(0) scale(1.3)\" opacity=\".24\"><circle cx=\"-9\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"-9\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"-9\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/></g><g transform=\"translate(135 345) rotate(8) scale(1.4)\" opacity=\".24\"><path d=\"M-13 -10 H13 a4 4 0 0 1 4 4 V6 a4 4 0 0 1 -4 4 H0 L-9 15 V10 H-13 a4 4 0 0 1 -4 -4 V-6 a4 4 0 0 1 4 -4Z\"/><path d=\"M-6 -2 h.1 M0 -2 h.1 M6 -2 h.1\" stroke-width=\"3\"/></g><g transform=\"translate(48 440) rotate(0) scale(1.2)\" opacity=\".24\"><path d=\"M-7 0 H7 M0 -7 V7\"/></g><g transform=\"translate(165 490) rotate(-8) scale(1.3)\" opacity=\".24\"><path d=\"M0 10 C-18 -2 -10 -16 0 -7 C10 -16 18 -2 0 10Z\"/></g><g transform=\"translate(66 565) rotate(0) scale(1.2)\" opacity=\".24\"><circle r=\"6\"/><circle r=\"13\"/></g><g transform=\"translate(215 596) rotate(0) scale(1.2)\" opacity=\".24\"><path d=\"M-20 0 q5 -8 10 0 t10 0 t10 0 t10 0\"/></g><g transform=\"translate(930 76) rotate(-6) scale(1.4)\" opacity=\".24\"><rect x=\"-17\" y=\"-6\" width=\"19\" height=\"12\" rx=\"6\"/><rect x=\"-2\" y=\"-6\" width=\"19\" height=\"12\" rx=\"6\"/></g><g transform=\"translate(850 160) rotate(0) scale(1.2)\" opacity=\".24\"><circle r=\"6\"/><circle r=\"13\"/></g><g transform=\"translate(950 250) rotate(0) scale(1.3)\" opacity=\".55\"><path d=\"M0,-11 C1,-3 3,-1 11,0 C3,1 1,3 0,11 C-1,3 -3,1 -11,0 C-3,-1 -1,-3 0,-11Z\" fill=\"var(--a1)\" fill-opacity=\".9\" stroke=\"none\"/></g><g transform=\"translate(880 340) rotate(10) scale(1.4)\" opacity=\".24\"><rect x=\"-4\" y=\"-13\" width=\"8\" height=\"16\" rx=\"4\"/><path d=\"M-10 -3 a10 10 0 0 0 20 0 M0 7 v6 M-5 13 h10\"/></g><g transform=\"translate(955 430) rotate(0) scale(1.3)\" opacity=\".24\"><circle cx=\"-9\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"-9\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"-9\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/></g><g transform=\"translate(862 505) rotate(6) scale(1.4)\" opacity=\".24\"><path d=\"M-14 -2 L14 -12 L6 12 L0 3Z M0 3 L14 -12\"/></g><g transform=\"translate(944 572) rotate(0) scale(1.2)\" opacity=\".24\"><path d=\"M-7 0 H7 M0 -7 V7\"/></g><g transform=\"translate(790 606) rotate(0) scale(1.0)\" opacity=\".55\"><path d=\"M0,-11 C1,-3 3,-1 11,0 C3,1 1,3 0,11 C-1,3 -3,1 -11,0 C-3,-1 -1,-3 0,-11Z\" fill=\"var(--a1)\" fill-opacity=\".9\" stroke=\"none\"/></g><g transform=\"translate(300 38) rotate(0) scale(1)\" opacity=\".24\"><path d=\"M-7 0 H7 M0 -7 V7\"/></g><g transform=\"translate(500 28) rotate(0) scale(1.2)\" opacity=\".24\"><path d=\"M-20 0 q5 -8 10 0 t10 0 t10 0 t10 0\"/></g><g transform=\"translate(700 40) rotate(0) scale(0.9)\" opacity=\".55\"><path d=\"M0,-11 C1,-3 3,-1 11,0 C3,1 1,3 0,11 C-1,3 -3,1 -11,0 C-3,-1 -1,-3 0,-11Z\" fill=\"var(--a1)\" fill-opacity=\".9\" stroke=\"none\"/></g><g transform=\"translate(380 612) rotate(0) scale(1)\" opacity=\".24\"><path d=\"M-7 0 H7 M0 -7 V7\"/></g><g transform=\"translate(600 610) rotate(0) scale(1.1)\" opacity=\".24\"><circle cx=\"-9\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"-9\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"-9\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/></g></svg>", MEET_BDT="<svg class=\"mt-bd tall\" viewBox=\"0 0 400 800\" preserveAspectRatio=\"xMidYMid slice\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"translate(30 104) rotate(-10) scale(1.2)\" opacity=\".24\"><rect x=\"-13\" y=\"-9\" width=\"18\" height=\"18\" rx=\"5\"/><path d=\"M5 -3 L14 -8 V8 L5 3Z\"/></g><g transform=\"translate(372 104) rotate(-6) scale(1.2)\" opacity=\".24\"><rect x=\"-17\" y=\"-6\" width=\"19\" height=\"12\" rx=\"6\"/><rect x=\"-2\" y=\"-6\" width=\"19\" height=\"12\" rx=\"6\"/></g><g transform=\"translate(200 30) rotate(0) scale(1)\" opacity=\".24\"><path d=\"M-7 0 H7 M0 -7 V7\"/></g><g transform=\"translate(50 560) rotate(8) scale(1.3)\" opacity=\".24\"><path d=\"M-13 -10 H13 a4 4 0 0 1 4 4 V6 a4 4 0 0 1 -4 4 H0 L-9 15 V10 H-13 a4 4 0 0 1 -4 -4 V-6 a4 4 0 0 1 4 -4Z\"/><path d=\"M-6 -2 h.1 M0 -2 h.1 M6 -2 h.1\" stroke-width=\"3\"/></g><g transform=\"translate(346 556) rotate(10) scale(1.3)\" opacity=\".24\"><rect x=\"-4\" y=\"-13\" width=\"8\" height=\"16\" rx=\"4\"/><path d=\"M-10 -3 a10 10 0 0 0 20 0 M0 7 v6 M-5 13 h10\"/></g><g transform=\"translate(128 606) rotate(-8) scale(1.3)\" opacity=\".24\"><path d=\"M0 10 C-18 -2 -10 -16 0 -7 C10 -16 18 -2 0 10Z\"/></g><g transform=\"translate(206 566) rotate(0) scale(1.1)\" opacity=\".55\"><path d=\"M0,-11 C1,-3 3,-1 11,0 C3,1 1,3 0,11 C-1,3 -3,1 -11,0 C-3,-1 -1,-3 0,-11Z\" fill=\"var(--a1)\" fill-opacity=\".9\" stroke=\"none\"/></g><g transform=\"translate(292 616) rotate(6) scale(1.3)\" opacity=\".24\"><path d=\"M-14 -2 L14 -12 L6 12 L0 3Z M0 3 L14 -12\"/></g><g transform=\"translate(44 668) rotate(0) scale(1.2)\" opacity=\".24\"><circle cx=\"-9\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"-9\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"-9\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"0\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"-9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"0\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9\" cy=\"9\" r=\"1.6\" fill=\"currentColor\" stroke=\"none\"/></g><g transform=\"translate(354 672) rotate(0) scale(1.2)\" opacity=\".24\"><circle r=\"6\"/><circle r=\"13\"/></g><g transform=\"translate(200 696) rotate(0) scale(1.2)\" opacity=\".24\"><path d=\"M-20 0 q5 -8 10 0 t10 0 t10 0 t10 0\"/></g><g transform=\"translate(110 744) rotate(0) scale(1.1)\" opacity=\".24\"><path d=\"M-7 0 H7 M0 -7 V7\"/></g><g transform=\"translate(300 748) rotate(0) scale(1)\" opacity=\".55\"><path d=\"M0,-11 C1,-3 3,-1 11,0 C3,1 1,3 0,11 C-1,3 -3,1 -11,0 C-3,-1 -1,-3 0,-11Z\" fill=\"var(--a1)\" fill-opacity=\".9\" stroke=\"none\"/></g><g transform=\"translate(40 774) rotate(0) scale(0.9)\" opacity=\".24\"><circle r=\"6\"/><circle r=\"13\"/></g><g transform=\"translate(366 776) rotate(0) scale(1)\" opacity=\".24\"><path d=\"M-7 0 H7 M0 -7 V7\"/></g></svg>";  /* Meet home doodle (vector, theme-aware) */
var MAX=6, MEET_MAX_H=8, CHAT_TTL_H=48, KEEP_H=48, HB_MS=12000, STALE_UI_MS=45000;
var ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}];
if(MEET_TURN_URLS.length&&MEET_TURN_USER&&MEET_TURN_PASS) ICE.push({urls:MEET_TURN_URLS,username:MEET_TURN_USER,credential:MEET_TURN_PASS});
var hasRelay=ICE.length>3, icePromise=null;
/* fetch fresh relay details from Metered (once per page load); never blocks a call for more than a couple of seconds */
function loadIce(){
  if(icePromise) return icePromise;
  var p=loadIce0(); icePromise=p; p.then(function(v){ if(!v&&icePromise===p) icePromise=null; }); return p;
}
function loadIce0(){
  var viaWorker=MEET_TURN_WORKER?(async function(){
    var u=window.currentUser; if(!u||!u.getIdToken) return false;
    var tok=await u.getIdToken();
    var r=await fetch(MEET_TURN_WORKER,{method:'POST',headers:{'Authorization':'Bearer '+tok}}); if(!r.ok) throw new Error('turn '+r.status);
    var j=await r.json(); var list=j&&j.iceServers; if(!Array.isArray(list)||!list.length) return false;
    list.forEach(function(x){ if(x&&x.urls) ICE.push(x); }); hasRelay=true; return true;
  })().catch(function(){ return false; }):Promise.resolve(false);
  if(!MEET_TURN_APP||!MEET_TURN_KEY) return viaWorker;
  return viaWorker.then(function(ok){ return ok||fetch('https://'+MEET_TURN_APP+'.metered.live/api/v1/turn/credentials?apiKey='+encodeURIComponent(MEET_TURN_KEY))
    .then(function(r){ if(!r.ok) throw new Error('turn '+r.status); return r.json(); })
    .then(function(list){ if(Array.isArray(list)&&list.length){ list.forEach(function(x){ if(x&&x.urls) ICE.push(x); }); hasRelay=true; return true; } return false; })
    .catch(function(){ return false; }); });
}
function wait(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }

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
    sigBuf:[],sigN:0,sigOut:0,sigFail:0,sigIn:0,sigErr:'',leaving:false,ended:false,hb:null,tick:null,wake:null,minimized:false,joinedMs:Date.now(),claimT:null,seenNames:{}};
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
  /* One side (the one with the larger id) always makes the first offer and the other only answers. Both sides never offer at once,
     so every pair of people ends up with exactly one audio and one video line. This also keeps each handshake message small. */
  var caller=me()>u;
  p={uid:u,sid:pr.sid,pc:pc,polite:me()<u,caller:caller,making:false,ignore:false,pend:[],stream:new MediaStream(),q:Promise.resolve(),iceBuf:[],iceT:null,dt:null,aT:null,vT:null,born:Date.now(),warned:false,cands:{host:0,srflx:0,relay:0,prflx:0}};
  S.peers[u]=p;
  if(caller){
    p.aT=pc.addTransceiver('audio',{direction:'sendrecv'});
    p.vT=pc.addTransceiver('video',{direction:'sendrecv'});
    try{ codecPrefs(p.vT); }catch(e){}
    attachOut(p);
  }
  pc.ontrack=function(e){
    if(!p.stream.getTracks().some(function(t){return t.id===e.track.id;})) p.stream.addTrack(e.track);
    if(e.track.kind==='audio') watchAudio(u,p.stream);
    UI.tiles(); var v=S.tiles[u]&&S.tiles[u].querySelector('video'); if(v) v.play().catch(function(){});
  };
  pc.onicecandidate=function(e){
    if(!e.candidate) return; try{ var ct=e.candidate.type||(/ typ (\w+)/.exec(e.candidate.candidate)||[])[1]; if(ct&&p.cands[ct]!=null) p.cands[ct]++; }catch(x){} p.iceBuf.push(e.candidate.toJSON());
    if(!p.iceT) p.iceT=setTimeout(function(){ p.iceT=null; var a=p.iceBuf; p.iceBuf=[]; sendSig(u,'ice',a); },250);
  };
  pc.onnegotiationneeded=async function(){
    if(!p.aT) return;   /* the answering side waits for the other person's offer */
    try{ p.making=true; await pc.setLocalDescription(); var d=pc.localDescription; sendSig(u,'desc',{type:d.type,sdp:d.sdp}); }
    catch(e){} finally{ p.making=false; }
  };
  pc.oniceconnectionstatechange=function(){
    var st=pc.iceConnectionState;
    if(st==='connected'||st==='completed'){ clearTimeout(p.dt); tune(); }
    else if(st==='failed'){ try{ pc.restartIce(); }catch(e){} }
    else if(st==='disconnected'){ clearTimeout(p.dt); p.dt=setTimeout(function(){ var s=pc.iceConnectionState; if(s!=='connected'&&s!=='completed'){ try{ pc.restartIce(); }catch(e){} } },4000); }
    UI.tiles();
  };
  tune();
  return p;
}
/* give the connection our current microphone and camera/screen */
function attachOut(p){
  if(p.aT&&S.audioTrack) p.aT.sender.replaceTrack(S.audioTrack).catch(function(){});
  var ov=outVideo(); if(p.vT&&ov) p.vT.sender.replaceTrack(ov).catch(function(){});
}
function closePeer(u){
  var p=S&&S.peers[u]; if(!p) return;
  clearTimeout(p.iceT); clearTimeout(p.dt);
  try{ p.pc.onicecandidate=p.pc.ontrack=p.pc.onnegotiationneeded=p.pc.oniceconnectionstatechange=null; p.pc.close(); }catch(e){}
  delete S.peers[u]; delete S.analysers[u]; delete S.levels[u];
}
function sendSig(to,kind,data){
  var r=R(); if(!r||!S) return;
  S.sigN++; var st=S;
  r.addDoc(sub(S.code,'signals'),{from:me(),to:to,fs:S.sid,kind:kind,data:JSON.stringify(data),n:S.sigN,at:r.serverTimestamp(),expiresAt:hrs(1)})
    .then(function(){ st.sigOut++; })
    .catch(function(e){
      st.sigFail++; st.sigErr=(e&&(e.code||e.message))||'error';
      try{ console.warn('Alio Meet: connection message was refused',e); }catch(x){}
      if(S===st&&!st.sigWarned){ st.sigWarned=true; toast(e&&e.code==='permission-denied'?'Alio could not send connection messages (permission denied). The owner needs to publish the latest Firestore rules.':'Alio could not send connection messages. Please check your internet.',true); }
    });
}
function onSignals(snap){
  snap.docChanges().forEach(function(ch){
    if(ch.type!=='added') return;
    var d=ch.doc.data(); d.id=ch.doc.id; d.t=Date.now(); S.sigBuf.push(d); S.sigIn++;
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
    if(msg.type==='offer'){
      if(!p.aT||!p.vT){
        pc.getTransceivers().forEach(function(t){
          var k=t.receiver&&t.receiver.track&&t.receiver.track.kind;
          if(k==='audio'&&!p.aT) p.aT=t; else if(k==='video'&&!p.vT) p.vT=t;
        });
        try{ if(p.aT) p.aT.direction='sendrecv'; if(p.vT){ p.vT.direction='sendrecv'; try{ codecPrefs(p.vT); }catch(e){} } }catch(e){}
        attachOut(p); tune();
      }
      await pc.setLocalDescription(); var d=pc.localDescription; sendSig(p.uid,'desc',{type:d.type,sdp:d.sdp});
    }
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
    if(!p.vT||!p.aT) return; try{ var sp=p.vT.sender.getParameters(); if(!sp.encodings||!sp.encodings.length) sp.encodings=[{}]; sp.encodings[0].maxBitrate=br; sp.encodings[0].scaleResolutionDownBy=down; if(sharing) sp.degradationPreference='maintain-resolution'; p.vT.sender.setParameters(sp).catch(function(){}); }catch(e){}
    try{ var ap=p.aT.sender.getParameters(); if(!ap.encodings||!ap.encodings.length) ap.encodings=[{}]; ap.encodings[0].maxBitrate=32000; p.aT.sender.setParameters(ap).catch(function(){}); }catch(e){}
  });
  if(S.videoTrack&&!sharing){ try{ S.videoTrack.applyConstraints({width:{ideal:others>=4?320:640},height:{ideal:others>=4?180:360},frameRate:{ideal:others>=4?15:24}}).catch(function(){}); }catch(e){} }
}
function applyOut(){
  var t=outVideo(); if(!S) return;
  Object.keys(S.peers).forEach(function(u){ var pv=S.peers[u].vT; if(pv) pv.sender.replaceTrack(t).catch(function(){}); });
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
  for(var w in S.peers){ var pw=S.peers[w], sw=pw.pc.iceConnectionState; if(sw==='connected'||sw==='completed') continue;
    var age=Date.now()-pw.born; if(age>14000&&!pw.retried){ pw.retried=true; try{ pw.pc.restartIce(); }catch(e){} }
    if(age>24000&&!pw.warned){ pw.warned=true; toast('Still trying to connect to '+((S.people[w]&&S.people[w].name)||'someone')+'. '+(hasRelay?'Open ⋮ → Connection details to see what is failing.':'The network is blocking direct calls and no relay server is set up yet. Open ⋮ → Connection details for help.'),true); } }
  UI.tiles();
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
    try{ var s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); S.audioTrack=s.getAudioTracks()[0]; Object.keys(S.peers).forEach(function(u){ var pa=S.peers[u].aT; if(pa) pa.sender.replaceTrack(S.audioTrack).catch(function(){}); }); watchAudio(me(),new MediaStream([S.audioTrack])); }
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
      b.set(mRef(code),{hostUid:u,hostName:nm,title:String(opts.title||'Alio Meet').slice(0,60),status:'live',max:MAX,perms:{cam:true,mic:true,screen:true,chat:true,react:true},slots:sl,everUids:[u],everNames:ev,removedUids:[],lastEvict:'',createdAt:r.serverTimestamp(),endedAt:null,expiresAt:hrs(MEET_MAX_H+KEEP_H)});
    }else{
      var snap=await r.getDoc(mRef(code)); if(!snap.exists()) return {ok:false,msg:'This meeting has not started yet, or it has been deleted. Ask the host to start it, then try the link again.'};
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
  S.unsubs.push(r.onSnapshot(r.query(sub(c,'signals'),r.where('to','==',u)),onSignals,function(e){ if(S){ S.sigErr=(e&&e.code)||'listen-error'; if(!S.lisWarned){ S.lisWarned=true; toast('Alio cannot receive connection messages ('+S.sigErr+'). The owner needs to publish the latest Firestore rules.',true); } } }));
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
async function endForAll(){ try{ await R().updateDoc(mRef(S.code),{status:'ended',endedAt:R().serverTimestamp(),expiresAt:hrs(KEEP_H)}); }catch(e){ toast('Could not end the meeting.'); } }
async function renameMeet(t){ t=String(t||'').trim().slice(0,60); if(!t) return; try{ await R().updateDoc(mRef(S.code),{title:t}); }catch(e){} }
async function inviteUser(uidTo){
  var r=R(), id=S.code+'_'+uidTo;
  try{ await r.setDoc(r.doc(r.db,'meetInvites',id),{code:S.code,to:uidTo,from:me(),fromName:myName(),title:(S.meet&&S.meet.title)||'Alio Meet',at:r.serverTimestamp(),expiresAt:hrs(2)}); try{ if(window.KSFirebase.pushNotify) window.KSFirebase.pushNotify({t:'meet',id:id}); }catch(x){} return true; }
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
      var up2=Object.assign({},up); if(last){ up2.status='ended'; up2.endedAt=r.serverTimestamp(); up2.expiresAt=hrs(KEEP_H); }
      b.update(mRef(s.code),up2); b.delete(sub(s.code,'people',u));
      try{ await b.commit(); }catch(e){ b2=r.writeBatch(r.db); b2.update(mRef(s.code),up); b2.delete(sub(s.code,'people',u)); try{ await b2.commit(); }catch(x){ try{ await r.deleteDoc(sub(s.code,'people',u)); }catch(y){} } }
    }
  }catch(e){}
  teardown();
  setTimeout(sweepExpired,4000);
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
  more:'<circle cx="5" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="19" cy="12" r="1.9" fill="currentColor"/>',
  dots:'<circle cx="12" cy="5" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="19" r="1.9" fill="currentColor"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  send:'<path d="M21 3L3 10.5l7 2.5 2.5 7z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  pulse:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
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
.mt-st{position:absolute;left:50%;top:12px;transform:translateX(-50%);max-width:88%;background:rgba(10,13,20,.78);color:#f3d58a;border-radius:14px;padding:5px 12px;font-size:12.5px;text-align:center;display:none;z-index:2}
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
.mt-bar{display:flex;justify-content:center;gap:22px;padding:8px 10px calc(12px + env(safe-area-inset-bottom));flex-wrap:wrap}
.mt-cb{display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:0;color:#c9d1e3;font-size:11.5px;position:relative}
.mt-cb .mt-ci{width:48px;height:48px;border-radius:50%;background:#1f2738;display:flex;align-items:center;justify-content:center}
.mt-cb.off .mt-ci{background:#3a1f26;color:#ff8a8a}.mt-cb.on .mt-ci{background:#2f6bff;color:#fff}
.mt-cb.leave .mt-ci{background:#ef4444;color:#fff;width:68px;border-radius:26px}
.mt-bd{position:absolute;top:-2px;right:-2px;background:#ef4444;color:#fff;border-radius:10px;font-size:10.5px;min-width:18px;height:18px;display:flex;align-items:center;justify-content:center;padding:0 4px}
.mt-topl{display:flex;align-items:center;gap:10px;min-width:0}
.mt-menu2{position:absolute;z-index:6;background:#161b26;border:1px solid #2a3248;border-radius:18px;padding:6px;box-shadow:0 18px 50px rgba(0,0,0,.55);width:min(320px,92vw);max-height:70vh;overflow:auto}
.mt-menu2[hidden]{display:none}
#mtKeb{left:12px;top:calc(56px + env(safe-area-inset-top))}
#mtMore{left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom))}
.mt-emo{display:flex;justify-content:space-between;padding:6px 8px 8px;border-bottom:1px solid #2a3248;margin-bottom:4px}
.mt-emo button{background:none;border:0;font-size:26px;padding:3px 5px;border-radius:10px}.mt-emo button:active{background:#1f2738}
.mt-mi{display:flex;align-items:center;gap:13px;width:100%;padding:11px 12px;border:0;background:none;border-radius:12px;text-align:left;position:relative}
.mt-mi:hover:not(:disabled){background:#1f2738}.mt-mi:disabled{opacity:.5;cursor:default}
.mt-mic{flex:none;width:30px;height:30px;display:flex;align-items:center;justify-content:center;color:#9db8ff}
.mt-mi.dan .mt-mic,.mt-mi.dan b{color:#ff8a8a}
.mt-mt{flex:1;min-width:0}.mt-mt b{display:block;font-size:14.5px;font-weight:600}.mt-mt small{display:block;font-size:12px;color:#8b95ab;margin-top:2px;line-height:1.3}
.mt-bd2{background:#ef4444;color:#fff;border-radius:10px;font-size:11px;min-width:20px;height:20px;display:flex;align-items:center;justify-content:center;padding:0 6px}
.mt-bd2:empty{display:none}
.mt-msep{height:1px;background:#2a3248;margin:5px 8px}
.mt-flip{position:absolute;right:8px;top:8px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(10,13,20,.62);display:none;align-items:center;justify-content:center;z-index:2;color:#fff}
.mt-tile.me .mt-pin{right:52px}
.mt-strip .mt-flip{width:28px;height:28px}.mt-strip .mt-flip svg{width:16px;height:16px}
button.mt-chip{font:inherit;cursor:pointer}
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
 .mt-cb .mt-ci{width:48px;height:48px}.mt-bar{gap:18px}
 #mtMore{bottom:calc(88px + env(safe-area-inset-bottom))}
}
/* ── Meet home ── */
.mt-home{max-width:980px;margin:0 auto;min-height:calc(100vh - 150px);min-height:calc(100dvh - 150px);display:flex;flex-direction:column;padding:6px 6px 34px;box-sizing:border-box}
html body #app .mt-home h2.mt-h{display:flex!important;align-items:center;justify-content:center;gap:.6rem;margin:6px 0 0!important;padding:0!important;background:none!important;border:0!important;text-transform:none!important;font-size:inherit!important;line-height:1!important;-webkit-text-fill-color:initial!important;color:var(--text)!important;flex-wrap:nowrap;letter-spacing:0}
.mt-h .alio-wm{--wm-h:46px}
/* flat one-colour Alio wordmark: white on dark themes, near-black on light themes (same method as the app's footer and splash) */
html body .mt-h .alio-wm{background:#fff!important;-webkit-mask:var(--alio-wm-url) center/100% 100% no-repeat;mask:var(--alio-wm-url) center/100% 100% no-repeat;filter:none!important}
html[data-theme="light"] body .mt-h .alio-wm{background:#1D1D1F!important}
html body.theme-clarity .mt-h .alio-wm{background:var(--cl-wm)!important}
@media(max-width:520px){.mt-h .alio-wm{--wm-h:40px}}
html body #app .mt-meet{font-family:'Instrument Serif','Cormorant Garamond',Georgia,serif!important;font-style:italic;font-weight:400;font-size:clamp(2.5rem,8vw,3.3rem);line-height:1;letter-spacing:.005em;color:var(--text)!important;-webkit-text-fill-color:var(--text)!important;position:relative;top:-1px;text-transform:none!important}
.mt-core{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(14px,3vh,26px);padding:0 0 4vh}
.mt-home.has-rec .mt-core{justify-content:flex-start;padding-top:clamp(10px,3vh,30px)}
/* Meet home: card with a faint doodle backdrop + a vector hero illustration. Colours follow the theme. */
.mt-home{position:relative;isolation:isolate;max-width:1060px;padding:10px 16px 34px;border-radius:28px;border:1px solid color-mix(in srgb,var(--text) 9%,transparent);background:radial-gradient(120% 70% at 50% 18%,color-mix(in srgb,var(--accent) 11%,transparent),transparent 70%);--ink:#e9edff;--panel:#0e1527;--a1:#5b9bff;--a2:#a78bfa;--a3:#34d399;--a4:#fbbf24}
html[data-theme="light"] .mt-home{--ink:#1d1d1f;--panel:#ffffff;--a1:#2f6bff;--a2:#8b5cf6;--a3:#10b981;--a4:#f59e0b;background:radial-gradient(120% 70% at 50% 18%,color-mix(in srgb,var(--accent) 9%,transparent),transparent 70%),#fbfbfe}
.mt-bdwrap{position:absolute;inset:0;z-index:-1;border-radius:28px;overflow:hidden;pointer-events:none}
.mt-bd{position:absolute;inset:0;width:100%;height:100%;color:var(--ink)}
.mt-bd.tall{display:none}
@media(max-aspect-ratio:1/1){.mt-bd.wide{display:none}.mt-bd.tall{display:block}}
.mt-art{width:min(660px,100%);flex:none;line-height:0;user-select:none;-webkit-user-select:none;pointer-events:none}
.mt-hero{width:100%;height:auto;display:block;overflow:visible}
.mt-hero .s,.mt-hero .s *{stroke-linecap:round;stroke-linejoin:round}
.mt-hero .s{fill:none;stroke:var(--ink);stroke-width:2}
.mt-hero .pn{fill:var(--panel)}
.mt-tag{margin:0;max-width:360px;text-align:center;color:var(--muted);font-size:.95rem;line-height:1.45}
.mt-home.has-rec .mt-tag{display:none}
@keyframes mtfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes mttw{0%,100%{opacity:1}50%{opacity:.35}}
.mt-fl{animation:mtfl 6s ease-in-out infinite}.mt-fl2{animation:mtfl 7.5s ease-in-out -2s infinite}
.mt-tw{animation:mttw 3.4s ease-in-out infinite}.mt-tw2{animation:mttw 4.6s ease-in-out -1.5s infinite}
@media(prefers-reduced-motion:reduce){.mt-fl,.mt-fl2,.mt-tw,.mt-tw2{animation:none}}
.mt-core{gap:clamp(12px,2.4vh,22px)}
.mt-newwrap{position:relative;display:flex;justify-content:center}
.mt-new{display:inline-flex;align-items:center;gap:11px;height:62px;padding:0 32px 0 26px;border-radius:999px;border:0;background:var(--accent);color:#fff;font-family:inherit;font-weight:700;font-size:1.15rem;line-height:1;box-shadow:0 14px 34px color-mix(in srgb,var(--accent) 36%,transparent);cursor:pointer;transition:transform .15s,box-shadow .2s}
.mt-new:hover{transform:translateY(-1px)}.mt-new:active{transform:scale(.97)}
.mt-menu{position:absolute;top:calc(100% + 12px);left:50%;transform:translateX(-50%);width:min(330px,90vw);background:var(--surface);border:1px solid var(--border);border-radius:22px;padding:8px;box-shadow:0 24px 64px rgba(0,0,0,.38);z-index:30;animation:mtpop .16s ease-out}
.mt-menu[hidden]{display:none}
@keyframes mtpop{from{opacity:0;transform:translateX(-50%) translateY(-6px) scale(.97)}to{opacity:1;transform:translateX(-50%)}}
.mt-menu button{display:flex;align-items:center;gap:14px;width:100%;padding:15px 16px;border:0;background:none;color:var(--text);font-family:inherit;font-weight:600;font-size:.98rem;line-height:1.2;border-radius:15px;cursor:pointer;text-align:left}
.mt-menu button:hover,.mt-menu button:focus-visible{background:var(--surface2,rgba(127,127,127,.14));outline:0}
.mt-menu svg{flex:none;color:var(--accent)}
.mt-retpill{height:44px;padding:0 20px;border-radius:999px;border:1px solid var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--text);font-family:inherit;font-weight:600;cursor:pointer}
.mt-recwrap{width:100%;max-width:560px;display:flex;flex-direction:column;align-items:center;gap:12px}
.mt-recwrap[hidden]{display:none}
.mt-recpill{display:inline-flex;align-items:center;gap:10px;height:48px;padding:0 22px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-family:inherit;font-weight:600;font-size:.95rem;line-height:1;cursor:pointer}
.mt-recpill svg{transition:transform .2s}.mt-recpill.open svg{transform:rotate(180deg)}
.mt-reclist{width:100%;display:flex;flex-direction:column;gap:8px}.mt-reclist[hidden]{display:none}
.mt-rrow{background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden}
.mt-rhead{display:flex;align-items:center;gap:12px;width:100%;padding:13px 16px;border:0;background:none;color:var(--text);text-align:left;cursor:pointer;font-family:inherit}
.mt-rt{flex:1;min-width:0}.mt-rt b{display:block;font-size:.97rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mt-rt small{color:var(--muted);font-size:.8rem}
.mt-rhead svg{flex:none;color:var(--muted);transition:transform .2s}.mt-rrow.open .mt-rhead svg{transform:rotate(180deg)}
.mt-rbody{padding:0 16px 14px}.mt-rbody[hidden]{display:none}.mt-rinfo{color:var(--muted);font-size:.85rem;margin-bottom:10px;line-height:1.45}.mt-rbtns{display:flex;gap:8px;flex-wrap:wrap}
.mt-rnote{margin-top:10px;color:var(--muted);font-size:.78rem;line-height:1.4}
.mt-live{background:#22c55e22;color:#16a34a;border-radius:8px;padding:1px 8px;font-size:11.5px;margin-left:8px;font-weight:600}
.mt-note2{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;max-width:380px;color:var(--text)}.mt-note2 span{color:var(--muted);font-size:.92rem;line-height:1.5}
.mt-sheetbg{position:fixed;inset:0;z-index:2100;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px}
.mt-sheet{width:100%;max-width:420px;background:var(--surface,#fff);color:var(--text,#111);border:1px solid var(--border);border-radius:24px;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.mt-sheet h3{margin:0 0 6px;font-size:1.2rem;color:var(--text)}.mt-sheet p{margin:0 0 14px;color:var(--muted);font-size:.92rem;line-height:1.5}
.mt-in{width:100%;box-sizing:border-box;height:48px;border-radius:14px;border:1px solid var(--border);background:var(--bg2,var(--surface2,transparent));color:var(--text);padding:0 14px;font-family:inherit;font-size:1rem}
.mt-srow{display:flex;gap:10px;justify-content:flex-end;margin-top:16px}.mt-srow.wrap{justify-content:flex-start;flex-wrap:wrap;margin-top:12px}
.mt-sbtn{height:44px;padding:0 20px;border-radius:999px;border:1px solid var(--border);background:var(--surface2,transparent);color:var(--text);font-weight:600;font-family:inherit;font-size:.92rem;cursor:pointer}
.mt-sbtn.pri{background:var(--accent);border-color:var(--accent);color:#fff}
.mt-err{color:#ef4444;font-size:.85rem;min-height:18px;margin-top:6px}
/* the app's bottom bar and the assistant button never sit on top of Meet (they beat the app's own !important rules) */
html:root:root:root:root:root:root:root:root:is(.mt-incall,:has(.mt-home)) :is(#ksBottomBar,#obsidianBottomNav,#ksBbarHandle,#ksChatFab){display:none!important}
html:root:root:root:root:root:root:root:has(.mt-home) body{padding-bottom:0!important}
/* readable dialogs inside the call, whatever the app theme does to buttons and panels */
html:root:root:root .mt-modal{background:#131824!important;color:#e8ecf4!important;border:1px solid #2a3248!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:0 24px 70px rgba(0,0,0,.6)!important;text-shadow:none!important}
html:root:root:root .mt-modal h3,html:root:root:root .mt-modal h4,html:root:root:root .mt-modal b{color:#f4f6fb!important}
html:root:root:root .mt-modal p,html:root:root:root .mt-modal small{color:#aab4cb!important}
html:root:root:root .mt-modal .mt-btn,html:root:root:root .mt-root .mt-btn,html:root:root:root .mt-lobby .mt-btn{background:#1f2738!important;color:#f1f4fb!important;border:1px solid #38466a!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;text-shadow:none!important}
html:root:root:root .mt-btn.pri{background:#2f6bff!important;border-color:#2f6bff!important;color:#fff!important}
html:root:root:root .mt-btn.dan{background:#ef4444!important;border-color:#ef4444!important;color:#fff!important}
html:root:root:root .mt-modal input[type=text]{background:#0f1320!important;color:#fff!important;border:1px solid #38466a!important}
html:root:root:root .mt-modal .mt-pa button{background:#1f2738!important;color:#f1f4fb!important;border:1px solid #38466a!important}
html:root:root:root .mt-root,html:root:root:root .mt-lobby{color:#e8ecf4!important}
html:root:root:root .mt-cb,html:root:root:root .mt-chip,html:root:root:root .mt-ib,html:root:root:root .mt-menu2,html:root:root:root .mt-menu2 button{color:#e8ecf4!important}
html:root:root:root .mt-menu2 small{color:#9aa5bd!important}
html:root:root:root .mt-menu2{background:#161b26!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html:root:root:root .mt-mi.dan b,html:root:root:root .mt-mi.dan .mt-mic{color:#ff8a8a!important}
html:root:root:root .mt-mic{color:#9db8ff!important}
html:root:root:root .mt-cb.on .mt-ci,html:root:root:root .mt-cb.leave .mt-ci{color:#fff!important}
html:root:root:root .mt-cb.off .mt-ci{color:#ff9a9a!important}
`; document.head.appendChild(s);
};

/* ───── building the call screen ───── */
UI.build=function(){
  UI.css(); UI.destroy(true);
  var d=document.createElement('div'); d.id='mtCall'; d.className='mt-root';
  d.innerHTML='<div class="mt-top"><div class="mt-topl"><button class="mt-ib" id="mtKebBtn" title="Meeting menu" aria-label="Meeting menu" aria-haspopup="true">'+ico('dots')+'</button><div class="mt-ttl"><b id="mtTitle"></b><span id="mtCode"></span></div></div><div class="mt-topr"><span class="mt-chip" id="mtClock">0:00</span><button class="mt-chip good" id="mtNet" title="Connection details">Good</button><button class="mt-ib" id="mtMin" title="Minimise" aria-label="Minimise">▾</button></div></div>'
   +'<div class="mt-menu2" id="mtKeb" hidden></div>'
   +'<div class="mt-body"><div class="mt-main"><div class="mt-stagewrap"><div class="mt-banner" id="mtBan">You are sharing your screen</div><div id="mtStage" class="mt-stage"></div><div id="mtFloat"></div></div><div id="mtStrip" class="mt-strip"></div></div>'
   +'<aside id="mtSide" class="mt-side"></aside></div><div class="mt-menu2 mt-more" id="mtMore" hidden></div><div class="mt-bar" id="mtBar"></div>';
  document.body.appendChild(d);
  document.documentElement.classList.add('mt-incall');
  d.addEventListener('click',onClick);
  $('mtBar').addEventListener('click',onBar);
  $('mtMin').onclick=function(){ minimise(true); };
  $('mtNet').onclick=function(){ diagModal(); };
  $('mtKebBtn').onclick=function(e){ e.stopPropagation(); toggleMenu('mtKeb'); };
  $('mtMore').addEventListener('click',onMore); $('mtKeb').addEventListener('click',onKeb);
  d.addEventListener('mousedown',closeMenusOutside,true); d.addEventListener('touchstart',closeMenusOutside,true);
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
  t.innerHTML='<video playsinline autoplay></video><div class="mt-av"></div><div class="mt-st"></div><div class="mt-nm"></div><button class="mt-pin" title="Pin" aria-label="Pin">📌</button>'+(u===me()?'<button class="mt-flip" title="Flip camera" aria-label="Flip camera">'+ico('flip')+'</button>':'');
  if(u===me()){ t.classList.add('me'); t.querySelector('.mt-flip').onclick=function(e){ e.stopPropagation(); flipCam(); }; }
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
  var fl=t.querySelector('.mt-flip'); if(fl) fl.style.display=(S.cam&&!S.screenTrack&&(('ontouchstart' in window)||navigator.maxTouchPoints>1))?'flex':'none';
  var st=t.querySelector('.mt-st'), pp=u!==me()&&S.peers[u], ice=pp?pp.pc.iceConnectionState:'', ok=!pp||ice==='connected'||ice==='completed';
  var msg=ok?'':(ice==='failed'||(Date.now()-pp.born>20000&&ice!=='disconnected')?'Cannot connect yet. Open ⋮ → Connection details.':ice==='disconnected'?'Reconnecting…':'Connecting…');
  if(st.textContent!==msg) st.textContent=msg; st.style.display=msg?'block':'none';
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

/* ───── control bar: mic, camera, more (⋯), leave ───── */
function canShareScreen(){ return !!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia)&&!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent); }
function peopleN(){ return Object.keys(S.people).filter(function(u){return S.people[u].alive;}).length; }
UI.controls=function(){
  var bar=$('mtBar'); if(!bar||!S) return;
  function b(act,icon,label,cls,badge){ return '<button class="mt-cb '+(cls||'')+'" data-act="'+act+'" aria-label="'+label+'"><span class="mt-ci">'+ico(icon)+'</span><span class="lb">'+label+'</span>'+(badge?'<span class="mt-bd">'+badge+'</span>':'')+'</button>'; }
  var moreOn=S.hand||!!S.screenTrack||S.panel;
  bar.innerHTML=b('mic',S.mic?'mic':'micoff','Mic',S.mic?'':'off')+b('cam',S.cam?'cam':'camoff','Camera',S.cam?'':'off')
    +b('more','more','More',moreOn?'on':'',S.unread||0)+b('leave','leave','Leave','leave');
  UI.more(); UI.kebab();
};
function toggleMenu(id){
  var el=$(id); if(!el) return; var open=el.hidden;
  closeMenus(); if(open){ el.hidden=false; if(id==='mtMore') UI.more(); else UI.kebab(); }
}
function closeMenus(){ ['mtMore','mtKeb'].forEach(function(i){ var e=$(i); if(e) e.hidden=true; }); }
function closeMenusOutside(e){
  var m=$('mtMore'), k=$('mtKeb'); if((!m||m.hidden)&&(!k||k.hidden)) return;
  if(e.target.closest&&e.target.closest('#mtMore,#mtKeb,#mtKebBtn,[data-act="more"]')) return;
  closeMenus();
}
UI.more=function(){
  var m=$('mtMore'); if(!m||!S||m.hidden) return;
  var cs=canShareScreen(), sharing=!!S.screenTrack, n=peopleN();
  var h='<div class="mt-emo">'+['👍','👏','❤️','😂','😮','🎉'].map(function(e){ return '<button data-mo="react" data-e="'+e+'" aria-label="React '+e+'">'+e+'</button>'; }).join('')+'</div>';
  function it(act,icon,label,note,cls,badge,dis){ return '<button class="mt-mi '+(cls||'')+'" data-mo="'+act+'"'+(dis?' disabled':'')+'><span class="mt-mic">'+ico(icon)+'</span><span class="mt-mt"><b>'+label+'</b>'+(note?'<small>'+note+'</small>':'')+'</span>'+(badge?'<span class="mt-bd2">'+badge+'</span>':'')+'</button>'; }
  h+=it('hand','hand',S.hand?'Lower hand':'Raise hand','',S.hand?'on':'');
  h+=it('chat','chat','Chat','',S.panel==='chat'?'on':'',S.unread||0);
  h+=it('people','users','People','',S.panel==='people'?'on':'',n);
  if(cs){
    if(!perm('screen')&&!sharing) h+=it('share','screen','Share screen','Turned off by the host','',0,true);
    else h+=it('share','screen',sharing?'Stop sharing':'Share screen','',sharing?'on':'');
  }else h+=it('share','screen','Share screen','Not available on phones and tablets. Use a computer.','',0,true);
  m.innerHTML=h;
};
function onMore(e){
  var el=e.target.closest('[data-mo]'); if(!el||!S||el.disabled) return; var a=el.dataset.mo;
  if(a==='react'){ sendReaction(el.dataset.e); closeMenus(); return; }
  closeMenus();
  if(a==='hand') toggleHand();
  else if(a==='chat'||a==='people') UI.openPanel(S.panel===a?null:a);
  else if(a==='share') S.screenTrack?stopShare():startShare();
}
/* the ⋮ meeting menu (top left). The host sees the host controls, everyone else sees meeting information. */
UI.kebab=function(){
  var m=$('mtKeb'); if(!m||!S||m.hidden) return; var host=isHost();
  function it(k,icon,label,note,cls){ return '<button class="mt-mi '+(cls||'')+'" data-k="'+k+'"><span class="mt-mic">'+ico(icon)+'</span><span class="mt-mt"><b>'+label+'</b>'+(note?'<small>'+note+'</small>':'')+'</span></button>'; }
  var h=it('info','info','Meeting information','Name, code, host and link')+it('copy','link','Copy meeting link','');
  if(host){
    h+=it('sendlink','send','Send link in Alio chat','')+it('invite','plus','Invite someone','By username or account ID')+'<div class="mt-msep"></div>'
      +it('settings','gear','Meeting settings','Rename, permissions, removed people')+it('muteall','mic','Mute everyone','')+it('endall','leave','End meeting for everyone','','dan');
  }
  h+='<div class="mt-msep"></div>'+it('diag','pulse','Connection details','Use this if video or sound does not arrive');
  m.innerHTML=h;
};
function onKeb(e){
  var el=e.target.closest('[data-k]'); if(!el||!S) return; var k=el.dataset.k; closeMenus();
  if(k==='info') infoModal(); else if(k==='copy') copyText(linkFor(S.code));
  else if(k==='sendlink') sendLinkPicker(S.code,(S.meet&&S.meet.title)||'Alio Meet');
  else if(k==='invite') inviteSheet(); else if(k==='settings') settingsModal(); else if(k==='diag') diagModal();
  else if(k==='muteall') ksAsk('Mute everyone in the meeting?',function(){ muteAll(); },{title:'Mute everyone',okText:'Mute everyone',danger:false});
  else if(k==='endall') ksAsk('End the meeting for everyone?',function(){ endForAll(); },{title:'End meeting',okText:'End for everyone',danger:true});
}
function onBar(e){
  var el=e.target.closest('[data-act]'); if(!el||!S) return; var a=el.dataset.act;
  if(a!=='more') closeMenus();
  if(a==='mic') setMic(!S.mic); else if(a==='cam') setCam(!S.cam);
  else if(a==='more') toggleMenu('mtMore');
  else if(a==='leave') leaveAsk();
}
/* leaving always asks first, so nobody drops out of a meeting by a stray tap */
function leaveAsk(){
  if(!S||$('mtLeaveAsk')) return;
  var others=Object.keys(S.people).filter(function(u){ return u!==me()&&S.people[u].alive; });
  var host=isHost()&&others.length;
  var m=modal('<h3>Leave the meeting?</h3><p>'+(host?'You are the host. If you leave, the person who has been here longest becomes host. Or end the meeting for everyone.':'Your camera and microphone will be turned off. You can join again with the same link.')+'</p><div class="mt-row"><button class="mt-btn dan" data-m="leave">Leave meeting</button>'+(host?'<button class="mt-btn dan" data-m="end">End for everyone</button>':'')+'<button class="mt-btn pri" data-m="x">Stay in meeting</button></div>',function(v,close){
    if(v==='x') return close();
    close(); if(v==='end'){ endForAll().then(function(){}); } else leave().then(function(){ UI.ended(null); });
  });
  m.el.id='mtLeaveAsk';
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

/* ───── meeting information, settings and connection details ───── */
function infoModal(){
  var m=S.meet||{}, n=peopleN(), t=ms(m.createdAt)||S.joinedMs;
  modal('<h3>'+esc(m.title||'Alio Meet')+'</h3><p>Host: <b>'+esc(m.hostName||'?')+'</b><br>Started: '+esc(fmtDate(t))+'<br>People here now: '+n+' of '+MAX+'<br>Code: '+esc(S.code)+'</p><p style="word-break:break-all">'+esc(linkFor(S.code))+'</p><p style="font-size:12px">Nothing is recorded. Meeting details and chat are deleted automatically 48 hours after the meeting ends.</p><div class="mt-row"><button class="mt-btn" data-m="copy">Copy link</button><button class="mt-btn pri" data-m="x">Close</button></div>',function(v,close){ if(v==='copy') copyText(linkFor(S.code)); else close(); });
}
function settingsModal(){
  if(!isHost()) return; var m=S.meet||{}, P=m.perms||{};
  var h='<h3>Meeting settings</h3><div class="mt-row"><input type="text" id="mtRn" maxlength="60" value="'+esc(m.title||'')+'" style="flex:1;min-width:0"><button class="mt-btn" data-m="rename">Rename</button></div><h4 style="margin:12px 0 4px;font-size:12px">WHAT PEOPLE CAN DO</h4>';
  [['mic','Use microphones'],['cam','Use cameras'],['screen','Share their screen'],['chat','Send chat messages'],['react','Send reactions']].forEach(function(x){ h+='<label class="mt-sw"><span>'+x[1]+'</span><input type="checkbox" data-perm="'+x[0]+'" '+(P[x[0]]!==false?'checked':'')+'></label>'; });
  var rem=(m.removedUids||[]).filter(function(u){ return !(m.slots&&m.slots[u]); });
  if(rem.length){ h+='<h4 style="margin:12px 0 4px;font-size:12px">REMOVED PEOPLE</h4>'; rem.forEach(function(u){ h+='<div class="mt-pr"><div class="mt-pn"><b>'+esc((m.everNames&&m.everNames[u])||S.seenNames[u]||'Someone')+'</b><small>Inviting them lets them join again.</small></div><div class="mt-pa"><button data-m="reinvite" data-u="'+esc(u)+'" style="width:auto;padding:0 10px">Invite</button></div></div>'; }); }
  h+='<div class="mt-row" style="margin-top:12px"><button class="mt-btn pri" data-m="x">Done</button></div>';
  var mo=modal(h,function(v,close,el){
    if(v==='x') return close();
    if(v==='rename'){ var t=mo.el.querySelector('#mtRn'); if(t) renameMeet(t.value).then(function(){ toast('Renamed'); }); }
    else if(v==='reinvite'){ inviteUser(el.dataset.u).then(function(ok){ toast(ok?'Invitation sent':'Could not send the invitation.'); }); }
  });
  mo.el.querySelectorAll('[data-perm]').forEach(function(c){ c.onchange=function(){ setPerm(c.dataset.perm,c.checked); }; });
}
async function diagModal(){
  if(!S) return; var st=S;
  var mo=modal('<h3>Connection details</h3><div id="mtDg"><p>Checking…</p></div><div class="mt-row"><button class="mt-btn" data-m="copy">Copy report</button><button class="mt-btn pri" data-m="x">Close</button></div>',function(v,close){ if(v==='x') return close(); if(v==='copy') copyText(mo.report||''); });
  var lines=[], out=[], any=false, bad=false;
  lines.push('Relay server: '+(hasRelay?'set up':'NOT set up'));
  lines.push('Handshake messages: sent '+st.sigOut+', failed '+st.sigFail+', received '+st.sigIn+(st.sigErr?', last error '+st.sigErr:''));
  lines.push('Page: '+location.host+' · '+(navigator.userAgent.match(/(Chrome|Firefox|Safari|Edg)\/[\d.]+/)||[''])[0]);
  var ids=Object.keys(st.peers);
  if(!ids.length) lines.push('No other people connected yet.');
  for(var i=0;i<ids.length;i++){
    var u=ids[i], p=st.peers[u], nm=(st.people[u]&&st.people[u].name)||'Someone', route='';
    try{
      var stats=await p.pc.getStats(), sel=null, byId={}; stats.forEach(function(x){ byId[x.id]=x; });
      stats.forEach(function(x){ if(x.type==='transport'&&x.selectedCandidatePairId) sel=byId[x.selectedCandidatePairId]; });
      if(!sel) stats.forEach(function(x){ if(x.type==='candidate-pair'&&(x.nominated||x.state==='succeeded')&&!sel) sel=x; });
      if(sel){ var lc=byId[sel.localCandidateId]; route=lc?(lc.candidateType==='relay'?'through the relay':lc.candidateType==='host'?'directly on the local network':'directly over the internet'):''; }
    }catch(e){}
    var ice=p.pc.iceConnectionState; if(ice!=='connected'&&ice!=='completed') bad=true; else any=true;
    lines.push(nm+': '+ice+(route?' ('+route+')':'')+' · candidates found: local '+p.cands.host+', internet '+p.cands.srflx+', relay '+p.cands.relay);
  }
  var tip='';
  if(st.sigFail||/permission/.test(st.sigErr)) tip='Connection messages are being refused. The owner must publish the latest Firestore rules.';
  else if(ids.length&&bad&&!hasRelay) tip='The call cannot find a path between the two devices. This is common when the Wi-Fi router blocks devices from talking to each other, or the internet provider shares one address between many homes. The fix is a free relay server: the owner adds one in alio-meet.js (see the notes at the top of that file).';
  else if(ids.length&&bad&&hasRelay) tip='A relay server is set up but the call still cannot connect. The relay details may be wrong or its free allowance may be used up. Ask the owner to check them.';
  else if(ids.length&&any) tip='Connected. If you still cannot see or hear someone, ask them to check their own camera and microphone permissions.';
  mo.report=lines.join('\n')+(tip?'\n'+tip:'');
  var box=mo.el.querySelector('#mtDg'); if(!box) return;
  box.innerHTML=lines.map(function(l){ return '<p style="font-size:13px;margin:4px 0">'+esc(l)+'</p>'; }).join('')+(tip?'<p style="margin-top:10px"><b>'+esc(tip)+'</b></p>':'');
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
  var h='<h4>In this meeting</h4>';
  alive.forEach(function(u){
    var p=S.people[u], isMe=u===me(), isH=u===S.meet.hostUid;
    h+='<div class="mt-pr">'+avHTML(p.name,p.photo,36)+'<div class="mt-pn"><b>'+esc(p.name||'Guest')+'</b>'+(isH?'<i>Host</i>':'')+(isMe?'<i>You</i>':'')+'<small>'+(p.mic?'🎙️':'🔇')+' '+(p.cam?'📷':'📷✕')+(p.hand?' ✋':'')+(p.sharing?' 🖥️':'')+'</small></div>';
    if(host&&!isMe) h+='<div class="mt-pa"><button data-a="mute" data-u="'+u+'" title="Mute">🔇</button><button data-a="camoff" data-u="'+u+'" title="Turn camera off">📷</button>'+(p.sharing?'<button data-a="stopsh" data-u="'+u+'" title="Stop sharing">🖥️</button>':'')+'<button data-a="give" data-u="'+u+'" title="Make host">👑</button><button data-a="kick" data-u="'+u+'" title="Remove">⛔</button></div>';
    h+='</div>';
  });
  box.innerHTML=h;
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
/* send the meeting invite into your Alio chats / groups (uses the app's own picker: profile pictures, multi-select, confirm step) */
function sendLinkPicker(code,title){ openShare(code,title); }

/* ───── lobby: preview before joining ───── */
async function openLobby(code,opts){
  opts=opts||{}; UI.css(); try{ loadIce(); }catch(e){}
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
    try{ var snap=await R().getDoc(mRef(code)); if(!snap.exists()){ return lobbyMsg('This meeting has not started yet, or it has been deleted. Ask the host to start it, then try the link again.'); } meet=snap.data(); }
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
async function enterCall(){
  try{ await Promise.race([loadIce(),wait(2500)]); }catch(e){}
  if(!S) return;
  S.joined=true; S.joinedMs=Date.now(); S.localStream=new MediaStream(outVideo()?[outVideo()]:[]);
  UI.build(); startListeners();
  if(S.audioTrack) watchAudio(me(),new MediaStream([S.audioTrack]));
  UI.tiles();
  try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(w){ if(S) S.wake=w; else w.release(); }).catch(function(){}); }catch(e){}
  if(location.search.indexOf('mjoin')>=0){ try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} }
}

/* ═══════════════════════════ THE MEET PAGE ═══════════════════════════ */
function fmtDate(t){ var v=ms(t); return v?new Date(v).toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''; }
function fontLink(){
  if($('mt-font')) return; var l=document.createElement('link'); l.id='mt-font'; l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap'; document.head.appendChild(l);
}
function svg(inner,sz){ return '<svg viewBox="0 0 24 24" width="'+(sz||22)+'" height="'+(sz||22)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inner+'</svg>'; }
var HI={
  camplus:'<rect x="2" y="5.5" width="14" height="13" rx="3"/><path d="M16 10.2l5.2-3v9.6L16 13.8"/><path d="M9 9.4v5.2M6.4 12h5.2"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  keys:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
  chev:'<path d="M6 9l6 6 6-6"/>',
  back:'<path d="M15 5l-7 7 7 7"/>'
};
/* a small sheet used on the Meet home (follows the app's colours) */
function sheet(html,onPick){
  var bg=document.createElement('div'); bg.className='mt-sheetbg'; bg.innerHTML='<div class="mt-sheet" role="dialog" aria-modal="true">'+html+'</div>';
  document.body.appendChild(bg);
  function close(){ bg.remove(); document.removeEventListener('keydown',esck); }
  function esck(e){ if(e.key==='Escape') close(); }
  document.addEventListener('keydown',esck);
  bg.addEventListener('mousedown',function(e){ if(e.target===bg) close(); });
  bg.addEventListener('click',function(e){ var m=e.target.closest('[data-s]'); if(m&&onPick) onPick(m.dataset.s,close,m,bg); });
  var f=bg.querySelector('input'); if(f) setTimeout(function(){ try{ f.focus(); }catch(e){} },60);
  return {el:bg,close:close};
}
function cleanTitle(t){ return String(t||'').replace(/["\u201c\u201d]/g,"'").trim().slice(0,60)||'Alio Meet'; }
function shareText(code,title){ return 'Join my Alio Meet "'+cleanTitle(title)+'": '+linkFor(code); }
function openShare(code,title){
  if(typeof window.ksMultiSend==='function'){ window.ksMultiSend({title:'Send meeting invite to…',text:shareText(code,title)}); }
  else copyText(linkFor(code));
}
function sheetInstant(){
  sheet('<h3>Start an instant meeting</h3><p>Name it if you like. You will see a preview of your camera and microphone before anyone joins.</p><input class="mt-in" id="mtSn" maxlength="60" placeholder="Meeting name (optional)" autocomplete="off"><div class="mt-srow"><button class="mt-sbtn" data-s="x">Cancel</button><button class="mt-sbtn pri" data-s="go">Start meeting</button></div>',function(v,close,el,bg){
    if(v==='x') return close();
    if(v==='go'){ var t=bg.querySelector('#mtSn').value.trim()||'Alio Meet'; close(); openLobby(newCode(),{create:true,title:t}); }
  }).el.querySelector('#mtSn').onkeydown=function(e){ if(e.key==='Enter') this.closest('.mt-sheet').querySelector('[data-s=go]').click(); };
}
function sheetLink(){
  var code=newCode(), box=sheet('',null), card=box.el.querySelector('.mt-sheet');
  function step1(){
    card.innerHTML='<h3>Create a meeting link</h3><p>Get a link to share now. The meeting begins when you start it, and anyone who opens the link before that is asked to wait.</p><input class="mt-in" id="mtLn" maxlength="60" placeholder="Meeting name (optional)" autocomplete="off"><div class="mt-srow"><button class="mt-sbtn" data-s="x">Cancel</button><button class="mt-sbtn pri" data-s="mk">Create link</button></div>';
    var i=card.querySelector('#mtLn'); i.focus(); i.onkeydown=function(e){ if(e.key==='Enter') card.querySelector('[data-s=mk]').click(); };
  }
  function step2(title){
    card.innerHTML='<h3>Your meeting link</h3><p>Share it with the people you want to talk to. You can start the meeting whenever you are ready.</p><div class="mt-linkbox"><input class="mt-in" id="mtLk" readonly value="'+esc(linkFor(code))+'"></div><div class="mt-srow wrap"><button class="mt-sbtn" data-s="copy">Copy link</button><button class="mt-sbtn" data-s="share">Send in Alio chat</button></div><div class="mt-srow"><button class="mt-sbtn" data-s="x">Close</button><button class="mt-sbtn pri" data-s="start">Start now</button></div>';
    card.querySelector('#mtLk').onfocus=function(){ this.select(); };
    card._title=title;
  }
  step1();
  box.el.addEventListener('click',function(e){
    var m=e.target.closest('[data-s]'); if(!m) return; var v=m.dataset.s;
    if(v==='x') box.close();
    else if(v==='mk'){ step2(card.querySelector('#mtLn').value.trim()||'Alio Meet'); }
    else if(v==='copy') copyText(linkFor(code));
    else if(v==='share') openShare(code,card._title);
    else if(v==='start'){ var t=card._title; box.close(); openLobby(code,{create:true,title:t}); }
  });
}
function sheetJoin(){
  sheet('<h3>Join with a link or code</h3><p>Paste the meeting link or type the code you were given.</p><input class="mt-in" id="mtJn" placeholder="Meeting link or code" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="mt-err" id="mtJe"></div><div class="mt-srow"><button class="mt-sbtn" data-s="x">Cancel</button><button class="mt-sbtn pri" data-s="go">Join</button></div>',function(v,close,el,bg){
    if(v==='x') return close();
    if(v==='go'){ var c=parseCode(bg.querySelector('#mtJn').value); if(!c){ bg.querySelector('#mtJe').textContent='That does not look like a meeting link or code.'; return; } close(); openLobby(c); }
  }).el.querySelector('#mtJn').onkeydown=function(e){ if(e.key==='Enter') this.closest('.mt-sheet').querySelector('[data-s=go]').click(); };
}
window.renderMeet=function renderMeet(){
  UI.css(); fontLink(); var signed=!!me(), ok=supported(), hasRec=false;
  try{ hasRec=localStorage.getItem('ks_meet_rec')==='1'; }catch(e){}
  var h='<div class="mt-home'+(hasRec?' has-rec':'')+'" id="mtHome"><div class="mt-bdwrap">'+MEET_BDW+MEET_BDT+'</div><h2 class="mt-h"><span class="alio-wm alio-wm-md" role="img" aria-label="Alio"></span><span class="mt-meet">Meet</span></h2><div class="mt-core" id="mtCore"><div class="mt-art">'+MEET_HERO+'</div>'+(hasRec?'':'<p class="mt-tag">Free video meetings. Nothing is recorded.</p>')+'';
  if(!ok) h+='<div class="mt-note2"><b>Your browser cannot do video calls</b><span>Please use an up-to-date Chrome, Edge, Safari or Firefox.</span></div>';
  else if(!signed) h+='<div class="mt-note2"><b>Sign in to start or join a meeting</b><span>A free Alio account lets people in the meeting see who is who.</span><button class="mt-new" onclick="go(\'auth\')"><span>Sign in</span></button></div>';
  else{
    if(S) h+='<button class="mt-retpill" id="mtRet">Return to your meeting</button>';
    h+='<div class="mt-newwrap"><button class="mt-new" id="mtNew" aria-haspopup="true" aria-expanded="false">'+svg(HI.camplus,26)+'<span>New</span></button>'
      +'<div class="mt-menu" id="mtMenu" role="menu" hidden>'
      +'<button role="menuitem" data-act="instant">'+svg(HI.camplus)+'<span>Start an instant meeting</span></button>'
      +'<button role="menuitem" data-act="link">'+svg(HI.link)+'<span>Create a meeting link</span></button>'
      +'<button role="menuitem" data-act="join">'+svg(HI.keys)+'<span>Join with a link or code</span></button></div></div>'
      +'<div class="mt-recwrap" id="mtRec" hidden><button class="mt-recpill" id="mtRecBtn" aria-expanded="false"><span id="mtRecLbl">Your recent meetings</span>'+svg(HI.chev,18)+'</button><div class="mt-reclist" id="mtRecList" hidden></div></div>';
  }
  h+='</div></div>'; appEl.innerHTML=h;
  if(!signed||!ok) return;
  var rt=$('mtRet'); if(rt) rt.onclick=function(){ minimise(false); };
  var nb=$('mtNew'), menu=$('mtMenu');
  function closeMenu(){ menu.hidden=true; nb.setAttribute('aria-expanded','false'); document.removeEventListener('mousedown',outside,true); document.removeEventListener('keydown',escm); }
  function outside(e){ if(!menu.contains(e.target)&&!nb.contains(e.target)) closeMenu(); }
  function escm(e){ if(e.key==='Escape') closeMenu(); }
  nb.onclick=function(){ if(!menu.hidden) return closeMenu(); menu.hidden=false; nb.setAttribute('aria-expanded','true'); setTimeout(function(){ document.addEventListener('mousedown',outside,true); document.addEventListener('keydown',escm); },0); };
  menu.onclick=function(e){ var b=e.target.closest('[data-act]'); if(!b) return; closeMenu(); var a=b.dataset.act; if(a==='instant') sheetInstant(); else if(a==='link') sheetLink(); else sheetJoin(); };
  var it=window.__ksMeetIntent; window.__ksMeetIntent=null; if(it==='join') setTimeout(sheetJoin,80); else if(it==='start') setTimeout(sheetInstant,80);
  loadSaved();
};
async function loadSaved(){
  var r=R(), home=$('mtHome'); if(!home) return;
  try{
    var snap=await r.getDocs(r.query(r.collection(r.db,'meetings'),r.where('everUids','array-contains',me()),r.limit(30)));
    var a=[]; snap.forEach(function(d){ var v=d.data(); v.id=d.id; a.push(v); });
    a.sort(function(x,y){ return ms(y.createdAt)-ms(x.createdAt); });
    var nowT=Date.now(), old=a.filter(function(x){ var e=ms(x.expiresAt); return e&&e<nowT; });
    if(old.length){ a=a.filter(function(x){ return old.indexOf(x)<0; }); }
    setTimeout(sweepExpired,1500);
    if(!$('mtHome')) return;
    try{ localStorage.setItem('ks_meet_rec',a.length?'1':'0'); }catch(e){}
    home.classList.toggle('has-rec',a.length>0);
    if(!a.length) return;
    $('mtRec').hidden=false; $('mtRecLbl').textContent='Your recent meetings ('+a.length+')';
    var list=$('mtRecList'), pill=$('mtRecBtn'); list.textContent='';
    pill.onclick=function(){ var open=list.hidden; list.hidden=!open; pill.setAttribute('aria-expanded',open?'true':'false'); pill.classList.toggle('open',open); };
    a.forEach(function(m){
      var live=m.status==='live'&&Date.now()-ms(m.createdAt)<MEET_MAX_H*3600e3, n=Object.keys(m.slots||{}).length;
      var row=document.createElement('div'); row.className='mt-rrow';
      row.innerHTML='<button class="mt-rhead" aria-expanded="false"><span class="mt-rt"><b></b><small></small></span>'+svg(HI.chev,18)+'</button><div class="mt-rbody" hidden><div class="mt-rinfo"></div><div class="mt-rbtns"></div></div>';
      var b=row.querySelector('b'); b.textContent=m.title||'Alio Meet'; if(live){ var l=document.createElement('span'); l.className='mt-live'; l.textContent='Live'; b.appendChild(l); }
      row.querySelector('small').textContent=fmtDate(m.createdAt);
      var dur=m.endedAt?fmtDur((ms(m.endedAt)-ms(m.createdAt))/1000):'';
      row.querySelector('.mt-rinfo').textContent='Host: '+(m.hostName||'?')+' · '+(m.everUids||[]).length+' joined'+(dur?' · '+dur+' long':'')+(live?' · '+n+' in the meeting now':'');
      var bt=row.querySelector('.mt-rbtns');
      if(live){ var j=document.createElement('button'); j.className='mt-sbtn pri'; j.textContent=n?'Rejoin':'Open'; j.onclick=function(){ openLobby(m.id); }; bt.appendChild(j); }
      var dt=document.createElement('button'); dt.className='mt-sbtn'; dt.textContent='Details'; dt.onclick=function(){ showDetails(m); }; bt.appendChild(dt);
      var dl=document.createElement('button'); dl.className='mt-sbtn'; dl.textContent='Download'; dl.onclick=function(){ downloadMeeting(m,dl); }; bt.appendChild(dl);
      var note=document.createElement('div'); note.className='mt-rnote'; note.textContent=(m.endedAt?'Deleted automatically on '+delDate(m)+'.':'Deleted automatically 48 hours after it ends.')+' Download it to keep a copy.'; row.querySelector('.mt-rbody').appendChild(note);
      var head=row.querySelector('.mt-rhead'), body=row.querySelector('.mt-rbody');
      head.onclick=function(){
        var open=body.hidden;
        list.querySelectorAll('.mt-rrow').forEach(function(x){ x.querySelector('.mt-rbody').hidden=true; x.querySelector('.mt-rhead').setAttribute('aria-expanded','false'); x.classList.remove('open'); });
        if(open){ body.hidden=false; head.setAttribute('aria-expanded','true'); row.classList.add('open'); }
      };
      list.appendChild(row);
    });
  }catch(e){}
}
function safeName(t){ return String(t||'Alio Meet').replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,40)||'Alio Meet'; }
function delDate(m){ var e=ms(m.expiresAt); return e?new Date(e).toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''; }
async function loadChat(m){
  var r=R(), out=[];
  var s=await r.getDocs(r.query(sub(m.id,'chat'),r.orderBy('at'),r.limit(1000)));
  s.forEach(function(d){ out.push(d.data()); }); return out;
}
/* saves everything we know about a meeting (details, people and the full chat) as a text file on the person's own device */
function exportMeeting(m,msgs){
  var names=Object.keys(m.everNames||{}).map(function(k){ return m.everNames[k]; });
  var dur=m.endedAt?fmtDur((ms(m.endedAt)-ms(m.createdAt))/1000):'';
  var L=['ALIO MEET','=========','','Meeting: '+(m.title||'Alio Meet'),'Date: '+(ms(m.createdAt)?new Date(ms(m.createdAt)).toLocaleString():''),
    m.endedAt?'Ended: '+new Date(ms(m.endedAt)).toLocaleString():'Status: still running','Length: '+(dur||'-'),'Host: '+(m.hostName||'-'),
    'People ('+names.length+'): '+(names.join(', ')||'-'),'Meeting code: '+m.id,'','CHAT','----'];
  if(!msgs||!msgs.length) L.push('(no chat messages)');
  else msgs.forEach(function(c){ var t=ms(c.at); L.push('['+(t?new Date(t).toLocaleString([],{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'}):'')+'] '+(c.name||'Someone')+': '+(c.text||'')); });
  L.push('','Saved from Alio Meet on '+new Date().toLocaleString()+'. Alio deletes meeting records and chat automatically 48 hours after the meeting ends, so this file is your own copy.');
  var blob=new Blob([L.join('\r\n')],{type:'text/plain;charset=utf-8'}), a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download='Alio Meet - '+safeName(m.title)+' - '+new Date(ms(m.createdAt)||Date.now()).toISOString().slice(0,10)+'.txt';
  document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1500);
}
async function downloadMeeting(m,btn){
  var old=btn&&btn.textContent; if(btn){ btn.disabled=true; btn.textContent='Preparing…'; }
  try{ var msgs=[]; try{ msgs=await loadChat(m); }catch(e){} exportMeeting(m,msgs); if(btn) btn.textContent='Downloaded ✓'; }
  catch(e){ if(btn) btn.textContent='Could not download'; }
  if(btn) setTimeout(function(){ btn.disabled=false; btn.textContent=old; },2500);
}
async function showDetails(m){
  var names=Object.keys(m.everNames||{}).map(function(k){ return m.everNames[k]; });
  var dur=m.endedAt?fmtDur((ms(m.endedAt)-ms(m.createdAt))/1000):'', chat=[];
  var when=m.endedAt?'Deleted automatically on '+delDate(m)+'.':'Deleted automatically 48 hours after the meeting ends.';
  var mo=modal('<h3>'+esc(m.title||'Alio Meet')+'</h3><p>'+esc(fmtDate(m.createdAt))+(dur?' · '+dur+' long':'')+'<br>Host: '+esc(m.hostName||'?')+'<br>People: '+esc(names.join(', ')||'none')+'</p><h4 style="margin:12px 0 4px;font-size:12px;color:#8b95ab">CHAT</h4><div id="mtDc" style="max-height:40vh;overflow:auto;font-size:13.5px"><p>Loading…</p></div><p style="font-size:12px;margin-top:10px">'+esc(when)+' Download a copy now if you want to keep it.</p><div class="mt-row"><button class="mt-btn" data-m="x">Close</button><button class="mt-btn pri" data-m="dl" id="mtDl">Download</button></div>',function(v,close,el){ if(v==='x') close(); else if(v==='dl'){ exportMeeting(m,chat); el.textContent='Downloaded ✓'; } });
  try{
    chat=await loadChat(m); var box=$('mtDc'); if(!box) return; box.textContent='';
    if(!chat.length){ box.innerHTML='<p>No chat messages (or they were already deleted).</p>'; return; }
    chat.forEach(function(v){ var p=document.createElement('div'); p.style.margin='4px 0'; var b=document.createElement('b'); b.textContent=(v.name||'Someone')+': '; p.appendChild(b); p.appendChild(document.createTextNode(v.text||'')); box.appendChild(p); });
  }catch(e){ var bx=$('mtDc'); if(bx) bx.innerHTML='<p>Chat is no longer available.</p>'; }
}
/* housekeeping (replaces Firebase TTL, which needs a paid plan).
   Only ever touches Alio Meet data: meetings/{code} and its chat / people / signals / cmds, and meetInvites.
   Never reads or deletes anything else (no notes, catalog, DMs, chats, profiles).
   Runs when someone opens Meet or leaves a meeting, at most once every 10 minutes. */
var lastSweep=0;
async function emptySub(id,name){
  var r=R(), ok=true;
  for(var round=0;round<6;round++){
    var s=await r.getDocs(r.query(sub(id,name),r.limit(200)));
    if(s.empty) break;
    var docs=[]; s.forEach(function(d){ docs.push(d.ref||sub(id,name,d.id)); });
    var fails=0;
    for(var k=0;k<docs.length;k++){ try{ await r.deleteDoc(docs[k]); }catch(e){ fails++; } }
    if(fails){ ok=false; break; }
    if(docs.length<200) break;
  }
  return ok;
}
async function mineIn(id,name){
  var r=R();
  try{
    var s=await r.getDocs(r.query(sub(id,name),r.where('to','==',me()),r.limit(100)));
    var docs=[]; s.forEach(function(d){ docs.push(d.ref||sub(id,name,d.id)); });
    for(var k=0;k<docs.length;k++){ try{ await r.deleteDoc(docs[k]); }catch(e){} }
  }catch(e){}
}
async function purgeMeeting(id){
  var r=R();
  try{
    await mineIn(id,'signals'); await mineIn(id,'cmds');
    var a=await emptySub(id,'chat'), b=await emptySub(id,'people');
    if(a&&b) await r.deleteDoc(mRef(id));   /* the meeting record goes last, only once its chat and people are gone */
  }catch(e){}
}
async function sweepInvites(){
  var r=R(), now=Date.now();
  var fields=['to','from'];
  for(var f=0;f<fields.length;f++){
    try{
      var s=await r.getDocs(r.query(r.collection(r.db,'meetInvites'),r.where(fields[f],'==',me()),r.limit(50)));
      var docs=[]; s.forEach(function(d){ var e=ms(d.data().expiresAt); if(e&&e<now) docs.push(d.ref||r.doc(r.db,'meetInvites',d.id)); });
      for(var k=0;k<docs.length;k++){ try{ await r.deleteDoc(docs[k]); }catch(e){} }
    }catch(e){}
  }
}
async function sweepOld(list){
  for(var i=0;i<list.length&&i<5;i++) await purgeMeeting(list[i].id);
}
async function sweepExpired(){
  var r=R(); if(!r||!me()) return;
  if(Date.now()-lastSweep<10*60e3) return; lastSweep=Date.now();
  try{
    var snap=await r.getDocs(r.query(r.collection(r.db,'meetings'),r.where('everUids','array-contains',me()),r.limit(100)));
    var old=[]; snap.forEach(function(d){ var v=d.data(); v.id=d.id; var e=ms(v.expiresAt); if(e&&e<Date.now()) old.push(v); });
    await sweepOld(old);
  }catch(e){}
  await sweepInvites();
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
