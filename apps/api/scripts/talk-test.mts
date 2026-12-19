// Usage: tsx --env-file=.env scripts/talk-test.mts <agentId> "first user line" ["second line" ...]
const [agentId, ...lines] = process.argv.slice(2);
const ws = new WebSocket(`wss://api.elevenlabs.io/v1/convai/conversation?agent_id=${agentId}`);
const out: string[] = [];
let pending = [...lines];
let timer: NodeJS.Timeout;
const finish = (why: string) => { console.log(out.join("\n")); console.log(`-- end: ${why}`); ws.close(); process.exit(0); };
const idle = () => { clearTimeout(timer); timer = setTimeout(() => (pending.length ? next() : finish("done")), 25000); };
const next = () => { const text = pending.shift()!; out.push(`USER: ${text}`); ws.send(JSON.stringify({ type: "user_message", text })); idle(); };
ws.onopen = () => { ws.send(JSON.stringify({ type: "conversation_initiation_client_data" })); idle(); };
ws.onmessage = (e) => {
  const m = JSON.parse(String(e.data));
  if (m.type === "ping") ws.send(JSON.stringify({ type: "pong", event_id: m.ping_event.event_id }));
  else if (m.type === "agent_response") { out.push(`AGENT: ${m.agent_response_event.agent_response}`); if (pending.length) setTimeout(next, 1500); else idle(); }
  else if (m.type === "error" || m.type === "client_error") { out.push(`ERROR: ${JSON.stringify(m).slice(0, 300)}`); }
};
ws.onclose = (e) => finish(`closed ${e.code} ${e.reason}`);
setTimeout(() => finish("timeout"), 170_000);
