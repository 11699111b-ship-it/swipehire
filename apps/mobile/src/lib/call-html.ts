import type { Theme } from './theme';

export type CallInfo = { agentId: string; name: string; title: string; company: string; persona: 'hr' | 'manager' };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

export function callHtml(c: CallInfo, t: Theme): string {
  const initials = c.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<style>
*{box-sizing:border-box;margin:0;font-family:-apple-system,system-ui,sans-serif}
html,body{height:100%;background:${t.bg};color:${t.ink}}
body{display:flex;flex-direction:column;padding:20px 18px calc(18px + env(safe-area-inset-bottom))}
.top{display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:12px}
.av{width:112px;height:112px;border-radius:56px;background:${t.okBg};border:3px solid ${t.ok};display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:800;color:${t.ok};transition:transform .2s}
.av.speaking{animation:pulse 1s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 ${t.ok}66}70%{box-shadow:0 0 0 22px ${t.ok}00}100%{box-shadow:0 0 0 0 ${t.ok}00}}
.name{font-size:24px;font-weight:800;margin-top:10px}
.title{font-size:15px;color:${t.mute};text-align:center}
.status{margin-top:8px;font-size:15px;font-weight:700;color:${t.ok}}
.log{flex:1;overflow-y:auto;margin:18px 0 12px;display:flex;flex-direction:column;gap:10px}
.m{max-width:86%;padding:10px 14px;border-radius:16px;font-size:16px;line-height:1.4}
.ai{background:${t.card};border:1px solid ${t.line};align-self:flex-start}
.user{background:${t.ink};color:${t.onInk};align-self:flex-end}
.hint{color:${t.mute};font-size:14px;text-align:center;line-height:1.5;padding:0 8px}
.row{display:flex;gap:12px}
button{flex:1;height:58px;border-radius:29px;border:2px solid ${t.line};background:${t.card};color:${t.ink};font-size:17px;font-weight:700}
.go{background:${t.ok};border-color:${t.ok};color:#fff}
.end{background:${t.bad};border-color:${t.bad};color:#fff}
.err{color:${t.bad};font-size:14px;text-align:center;margin-bottom:8px}
.note{color:${t.mute};font-size:12px;text-align:center;margin-top:10px}
</style></head><body>
<div class="top"><div id="av" class="av">${esc(initials)}</div><div class="name">${esc(c.name)}</div>
<div class="title">${esc(c.title)} · ${esc(c.company)}</div><div id="status" class="status">Ready when you are</div></div>
<div id="log" class="log"><p class="hint">${c.persona === 'hr' ? 'Ask about the company, pay band and process, which other roles here fit you, or say "let\'s do an HR screening".' : 'Ask what the job really involves and what to improve to get it, or say "let\'s do a mock interview".'}</p></div>
<div id="err" class="err"></div>
<div class="row" id="controls"><button class="go" id="start">Start call</button></div>
<div class="note">AI practice persona built from hirist data, not a real employee.</div>
<script type="module">
const send = (m) => { const s = JSON.stringify(m); if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s); else if (window.parent !== window) window.parent.postMessage(s, '*'); };
const $ = (id) => document.getElementById(id);
const log = (text, who) => { const hint = document.querySelector('.hint'); if (hint) hint.remove(); const d = document.createElement('div'); d.className = 'm ' + who; d.textContent = text; $('log').appendChild(d); $('log').scrollTop = 1e9; };
let conv = null, muted = false;
const controls = (live) => { $('controls').innerHTML = live ? '<button id="mute">Mute</button><button class="end" id="end">End call</button>' : '<button class="go" id="start">Start call</button><button id="close">Close</button>'; bind(); };
function bind() {
  $('start') && ($('start').onclick = start);
  $('close') && ($('close').onclick = () => send({ type: 'close' }));
  $('end') && ($('end').onclick = async () => { await conv?.endSession(); });
  $('mute') && ($('mute').onclick = () => { muted = !muted; conv?.setMicMuted(muted); $('mute').textContent = muted ? 'Unmute' : 'Mute'; });
}
async function start() {
  $('err').textContent = ''; $('status').textContent = 'Connecting...';
  try {
    await navigator.mediaDevices.getUserMedia({ audio: true });
    const { Conversation } = await import('https://esm.sh/@elevenlabs/client@1.44.0');
    conv = await Conversation.startSession({
      agentId: ${JSON.stringify(c.agentId)},
      onConnect: () => { $('status').textContent = 'Connected'; controls(true); send({ type: 'connected' }); },
      onDisconnect: () => { $('status').textContent = 'Call ended'; $('av').classList.remove('speaking'); controls(false); send({ type: 'ended' }); conv = null; },
      onMessage: (m) => log(m.message, (m.source === 'user' || m.role === 'user') ? 'user' : 'ai'),
      onModeChange: ({ mode }) => { $('status').textContent = mode === 'speaking' ? 'Speaking...' : 'Listening'; $('av').classList.toggle('speaking', mode === 'speaking'); },
      onError: (e) => { $('err').textContent = 'Something went wrong in the call. Try again.'; send({ type: 'error', detail: String(e && (e.message || e)) }); },
    });
  } catch (e) {
    $('status').textContent = 'Not connected';
    $('err').textContent = e && e.name === 'NotAllowedError' ? 'Allow microphone access to talk.' : 'Could not start the call: ' + (e && e.message || e);
    send({ type: 'error', detail: String(e && (e.message || e)) });
  }
}
bind();
</script></body></html>`;
}
