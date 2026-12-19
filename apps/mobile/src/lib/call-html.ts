import type { Theme } from './theme';

export type CallInfo = { agentId: string; name: string; title: string; company: string; persona: 'hr' | 'manager' };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const ICON = {
  phone: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
  mic: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg>',
  micOff: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M19 11h-2c0 .7-.15 1.36-.4 1.97l1.48 1.48A6.9 6.9 0 0 0 19 11zM15 11V5a3 3 0 0 0-5.94-.6L15 10.35zM4.27 3 3 4.27l6 6V11a3 3 0 0 0 4.33 2.69l1.52 1.52A5 5 0 0 1 7 11H5a7 7 0 0 0 6 6.9V21h2v-3.1a6.9 6.9 0 0 0 3.32-1.37L19.73 21 21 19.73z"/></svg>',
  cc: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M19 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1zm7 0h-1.5v-.5h-2v3h2V13H18v1a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1z"/></svg>',
};

export function callHtml(c: CallInfo, t: Theme): string {
  const initials = c.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const first = c.name.split(' ')[0];
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap"><style>
*{box-sizing:border-box;margin:0;font-family:'Plus Jakarta Sans',-apple-system,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
html,body{height:100%;background:radial-gradient(120% 70% at 50% 30%, ${t.okBg} 0%, ${t.bg} 70%);color:${t.ink};overflow:hidden}
body{display:flex;flex-direction:column;align-items:center;padding:calc(28px + env(safe-area-inset-top)) 22px calc(26px + env(safe-area-inset-bottom))}
.who{text-align:center;margin-top:8px}
.badge{display:inline-block;margin-bottom:10px;padding:5px 12px;border-radius:999px;background:#fff4e0;color:#9a5b00;font-size:13px;font-weight:700;letter-spacing:.2px}
.name{font-size:30px;font-weight:800;letter-spacing:-.3px}
.title{font-size:16px;color:${t.mute};margin-top:6px;line-height:1.4}
.state{margin-top:14px;font-size:17px;font-weight:600;color:${t.mute};font-variant-numeric:tabular-nums}
.stage{flex:1;display:flex;align-items:center;justify-content:center;width:100%}
.orb{position:relative;width:170px;height:170px}
.ring{position:absolute;inset:0;border-radius:50%;background:${t.ok};opacity:0}
.av{position:absolute;inset:0;border-radius:50%;background:${t.card};border:4px solid ${t.ok};display:flex;align-items:center;justify-content:center;font-size:56px;font-weight:800;color:${t.ok};box-shadow:0 12px 40px ${t.ok}33;transition:transform .25s}
.speaking .ring{animation:ripple 1.6s ease-out infinite}.speaking .ring.r2{animation-delay:.5s}.speaking .ring.r3{animation-delay:1s}
.speaking .av{transform:scale(1.04)}
.listening .av{animation:breathe 3s ease-in-out infinite}
@keyframes ripple{0%{transform:scale(1);opacity:.35}100%{transform:scale(1.9);opacity:0}}
@keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(.97)}}
.cap{min-height:64px;max-width:340px;text-align:center;font-size:17px;line-height:1.45;color:${t.ink};opacity:.85;margin-bottom:18px;display:none}
.cap.on{display:block}
.err{color:${t.bad};font-size:15px;text-align:center;margin-bottom:14px;min-height:20px}
.bar{display:flex;align-items:flex-start;justify-content:center;gap:34px}
.b{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:13px;color:${t.mute}}
.c{width:72px;height:72px;border-radius:50%;border:0;display:flex;align-items:center;justify-content:center;background:${t.card};color:${t.ink};box-shadow:0 4px 14px #0002}
.c.on{background:${t.ink};color:${t.onInk}}
.c.call{width:80px;height:80px;background:${t.ok};color:#fff}
.c.hang{width:80px;height:80px;background:${t.bad};color:#fff}.c.hang svg{transform:rotate(135deg)}
.c:active{transform:scale(.92)}
.note{color:${t.mute};font-size:12px;text-align:center;margin-top:18px}
</style></head><body>
<div class="who"><div class="badge">AI-generated persona</div><div class="name">${esc(c.name)}</div><div class="title">${esc(c.title)}<br>${esc(c.company)}</div><div id="state" class="state">Tap call to start</div></div>
<div class="stage"><div id="orb" class="orb"><div class="ring"></div><div class="ring r2"></div><div class="ring r3"></div><div class="av">${esc(initials)}</div></div></div>
<div id="cap" class="cap"></div>
<div id="err" class="err"></div>
<div id="bar" class="bar"></div>
<div class="note">You are talking to an AI-generated persona built from hirist data, not a real employee.</div>
<script type="module">
const send = (m) => { const s = JSON.stringify(m); if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s); else if (window.parent !== window) window.parent.postMessage(s, '*'); };
const $ = (id) => document.getElementById(id);
const ICON = ${JSON.stringify(ICON)};
let conv = null, muted = false, cc = false, started = 0, tick = null, live = false;
const btn = (id, cls, icon, label) => '<div class="b"><button id="' + id + '" class="c ' + cls + '" aria-label="' + label + '">' + icon + '</button>' + label + '</div>';
function bar() {
  $('bar').innerHTML = live
    ? btn('mute', muted ? 'on' : '', muted ? ICON.micOff : ICON.mic, muted ? 'Unmute' : 'Mute') + btn('end', 'hang', ICON.phone, 'End') + btn('cc', cc ? 'on' : '', ICON.cc, 'Captions')
    : btn('call', 'call', ICON.phone, started ? 'Call again' : 'Call ${esc(first)}') + btn('close', '', '<span style="font-size:30px">&times;</span>', 'Close');
  $('call') && ($('call').onclick = start);
  $('close') && ($('close').onclick = () => send({ type: 'close' }));
  $('end') && ($('end').onclick = () => conv && conv.endSession());
  $('mute') && ($('mute').onclick = () => { muted = !muted; conv && conv.setMicMuted(muted); bar(); });
  $('cc') && ($('cc').onclick = () => { cc = !cc; $('cap').classList.toggle('on', cc); bar(); });
}
const clock = () => { const s = Math.floor((Date.now() - started) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const mode = (m) => { $('orb').className = 'orb ' + m; };
async function start() {
  $('err').textContent = ''; $('state').textContent = 'Calling...'; mode('listening');
  try {
    await navigator.mediaDevices.getUserMedia({ audio: true });
    const { Conversation } = await import('https://esm.sh/@elevenlabs/client@1.44.0');
    conv = await Conversation.startSession({
      agentId: ${JSON.stringify(c.agentId)},
      onConnect: () => { live = true; started = Date.now(); clearInterval(tick); tick = setInterval(() => { $('state').textContent = clock(); }, 1000); $('state').textContent = '0:00'; bar(); send({ type: 'connected' }); },
      onDisconnect: () => { live = false; clearInterval(tick); $('state').textContent = started ? 'Call ended · ' + clock() : 'Call ended'; mode(''); bar(); send({ type: 'ended' }); conv = null; },
      onMessage: (m) => { if (m.source !== 'user' && m.role !== 'user') $('cap').textContent = m.message; },
      onModeChange: ({ mode: md }) => mode(md === 'speaking' ? 'speaking' : 'listening'),
      onError: () => { $('err').textContent = 'The line dropped. Try calling again.'; },
    });
  } catch (e) {
    mode(''); $('state').textContent = 'Not connected';
    $('err').textContent = e && e.name === 'NotAllowedError' ? 'Allow microphone access to talk.' : 'Could not connect the call. Try again.';
    send({ type: 'error', detail: String(e && (e.message || e)) });
  }
}
bar();
</script></body></html>`;
}
