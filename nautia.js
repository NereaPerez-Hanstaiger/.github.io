/* ─────────────────────────────────────────────────────────────
   Nautia · asistente IA de nereaperez.com
   Chat de texto + voz sobre ElevenLabs Agents.
   Se carga con: <script type="module" src="nautia.js"></script>
   ───────────────────────────────────────────────────────────── */
const SDK_URL = "https://cdn.jsdelivr.net/npm/@elevenlabs/client@1.38.0/+esm";
let sdk = null; // se carga solo cuando el visitante escribe o habla

const AGENT_ID = "agent_8501m8v5c2qkfc287a9m5ss5fb49";
const AVATAR   = "nautia.webp";
const EMAIL    = "nperez028@gmail.com";
const BOOKING  = "https://calendar.app.google/8oPYqBC1Hq3PvBhb9"; // agenda de Google: llamada de 30 min

/* ───────── Textos ES / EN ───────── */
const TXT = {
  es: {
    status: "Asistente IA de Nerea · en línea",
    teaser: "Hola, soy Nautia. ¿Te ayudo?",
    greeting: "¡Hola! Soy Nautia, la asistente virtual de Nerea Pérez 🌊<br>Puedo contarte su experiencia en ingeniería naval, gestión de proyectos e IA. ¿Qué te gustaría saber?",
    chips: [
      ["¿Qué servicios ofrece?",  "¿Qué servicios ofrece Nerea?"],
      ["Proyectos destacados",    "¿Cuáles son los proyectos más destacados de Nerea?"],
      ["Master Check",            "¿Qué es Master Check?"],
      ["Contactar con Nerea",     "Quiero contactar con Nerea."]
    ],
    placeholder: "Escribe tu pregunta...",
    disclaimer: "Asistente con IA · las conversaciones pueden registrarse",
    voiceGreeting: "Hola, soy Nautia, la asistente virtual de Nerea Pérez. ¿En qué te puedo ayudar?",
    voiceResume: "Te escucho. ¿En qué más te puedo ayudar?",
    connecting: "Conectando con Nautia…",
    listening: "Te escucho…",
    speaking: "Nautia está hablando…",
    hangup: "Colgar",
    mic: "Hablar con Nautia",
    send: "Enviar",
    open: "Abrir chat con Nautia",
    close: "Cerrar chat",
    micDenied: "Para hablar con Nautia necesito permiso para usar tu micrófono. También puedes escribirme aquí abajo.",
    error: `Ahora mismo no puedo conectar. Inténtalo de nuevo en un momento o escribe a Nerea a <a href="mailto:${EMAIL}">${EMAIL}</a>.`,
    ended: "La conversación ha terminado. Si quieres seguir, escríbeme de nuevo.",
    bookCall: "Reservar llamada con Nerea",
    bookTitle: "Llamada con Nerea",
    bookSub: "30 min · Google Meet · eliges tú el hueco",
    bookBtn: "Ver huecos disponibles",
    bookHead: "Reservar una llamada de 30 min con Nerea"
  },
  en: {
    status: "Nerea's AI assistant · online",
    teaser: "Hi, I'm Nautia. Can I help?",
    greeting: "Hi! I'm Nautia, Nerea Pérez's virtual assistant 🌊<br>I can tell you about her experience in naval engineering, project management and AI. What would you like to know?",
    chips: [
      ["What services?",       "What services does Nerea offer?"],
      ["Key projects",         "What are Nerea's most notable projects?"],
      ["Master Check",         "What is Master Check?"],
      ["Contact Nerea",        "I'd like to get in touch with Nerea."]
    ],
    placeholder: "Type your question...",
    disclaimer: "AI assistant · conversations may be recorded",
    voiceGreeting: "Hi, I'm Nautia, Nerea Pérez's virtual assistant. How can I help you?",
    voiceResume: "I'm listening. How else can I help?",
    connecting: "Connecting to Nautia…",
    listening: "Listening…",
    speaking: "Nautia is speaking…",
    hangup: "Hang up",
    mic: "Talk to Nautia",
    send: "Send",
    open: "Open chat with Nautia",
    close: "Close chat",
    micDenied: "To talk with Nautia I need permission to use your microphone. You can also type below.",
    error: `I can't connect right now. Please try again in a moment or email Nerea at <a href="mailto:${EMAIL}">${EMAIL}</a>.`,
    ended: "The conversation has ended. Write again if you'd like to continue.",
    bookCall: "Book a call with Nerea",
    bookTitle: "Call with Nerea",
    bookSub: "30 min · Google Meet · pick the slot that suits you",
    bookBtn: "See available slots",
    bookHead: "Book a 30-min call with Nerea"
  }
};
const L = () => (document.documentElement.lang || "es").startsWith("en") ? "en" : "es";
const t = (k) => TXT[L()][k];

/* ───────── Estilos ───────── */
const CSS = `
.gal-root{--g-bg:#0A1220;--g-panel:#0C1626;--g-head:#13223B;--g-bubble:#172A4C;--g-gold:#C9A55A;--g-gold-2:#E1C27E;
  --g-text:#EDE9E3;--g-muted:#7F8DA1;--g-line:rgba(201,165,90,.22);--g-green:#3DDC97;
  position:fixed;right:24px;bottom:24px;z-index:9999;font-family:Inter,system-ui,sans-serif;color:var(--g-text);
  -webkit-font-smoothing:antialiased}
.gal-root *{box-sizing:border-box}
.gal-launch{width:76px;height:76px;border-radius:50%;padding:0;border:3px solid var(--g-gold);background:var(--g-panel);
  cursor:pointer;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 6px rgba(201,165,90,.08);
  transition:transform .25s cubic-bezier(.4,0,.2,1),box-shadow .25s;display:block}
.gal-launch:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 14px 36px rgba(0,0,0,.5),0 0 0 8px rgba(201,165,90,.14)}
.gal-launch img{width:100%;height:100%;object-fit:cover;display:block}
.gal-launch:focus-visible,.gal-root button:focus-visible,.gal-input:focus-visible{outline:2px solid var(--g-gold-2);outline-offset:3px}
.gal-teaser{position:absolute;right:92px;bottom:16px;display:flex;align-items:center;gap:12px;white-space:nowrap;
  background:#F4EFE6;color:#0B1322;font-size:15px;font-weight:500;padding:12px 14px 12px 18px;border-radius:14px;
  box-shadow:0 10px 30px rgba(0,0,0,.35);opacity:0;transform:translateX(8px);pointer-events:none;transition:opacity .35s,transform .35s}
.gal-teaser.show{opacity:1;transform:none;pointer-events:auto}
.gal-teaser span.line{width:34px;height:1px;background:var(--g-gold)}
.gal-teaser button{border:0;background:none;color:#6b7280;font-size:16px;line-height:1;cursor:pointer;padding:2px 4px}
.gal-teaser .gal-tx{cursor:pointer}
.gal-panel{position:absolute;right:0;bottom:92px;width:370px;max-height:min(620px,calc(100vh - 130px));display:flex;flex-direction:column;
  background:var(--g-panel);border:1px solid var(--g-line);border-radius:22px;overflow:hidden;
  box-shadow:0 24px 60px rgba(0,0,0,.55);opacity:0;transform:translateY(12px) scale(.98);transform-origin:bottom right;
  pointer-events:none;transition:opacity .28s cubic-bezier(.4,0,.2,1),transform .28s cubic-bezier(.4,0,.2,1)}
.gal-root.open .gal-panel{opacity:1;transform:none;pointer-events:auto}
.gal-root.open .gal-teaser{display:none}
.gal-head{display:flex;align-items:center;gap:14px;padding:18px 18px 16px;background:linear-gradient(180deg,#152643,#111E35);
  border-bottom:1px solid var(--g-line)}
.gal-head .av{width:54px;height:54px;border-radius:50%;border:2px solid var(--g-gold);overflow:hidden;flex:none;position:relative}
.gal-head .av img{width:100%;height:100%;object-fit:cover}
.gal-head h3{margin:0;font-family:"Playfair Display",Georgia,serif;font-weight:400;font-size:23px;letter-spacing:.2px;color:var(--g-text)}
.gal-head p{margin:3px 0 0;font-size:13px;color:#79D8B4;display:flex;align-items:center;gap:7px}
.gal-head p i{width:8px;height:8px;border-radius:50%;background:var(--g-green);box-shadow:0 0 0 3px rgba(61,220,151,.15)}
.gal-x{margin-left:auto;align-self:flex-start;width:32px;height:32px;border-radius:50%;border:1px solid var(--g-line);background:transparent;
  color:var(--g-muted);cursor:pointer;font-size:18px;line-height:1;transition:color .2s,border-color .2s}
.gal-x:hover{color:var(--g-text);border-color:var(--g-gold)}
.gal-calbar{display:flex;align-items:center;gap:9px;padding:10px 18px;border-bottom:1px solid var(--g-line);
  background:rgba(201,165,90,.07);color:var(--g-gold-2);font-size:13.5px;font-weight:500;text-decoration:none;transition:background .2s}
.gal-calbar:hover{background:rgba(201,165,90,.16)}
.gal-calbar svg{width:16px;height:16px;flex:none}
.gal-calbar em{margin-left:auto;font-style:normal;transition:transform .2s}
.gal-calbar:hover em{transform:translateX(3px)}
.gal-body>*{flex-shrink:0}
.gal-book{align-self:flex-start;width:88%;border:1px solid rgba(201,165,90,.45);border-radius:16px;overflow:hidden;
  background:linear-gradient(160deg,#1A2E52,#122140);animation:galIn .3s cubic-bezier(.4,0,.2,1)}
.gal-book .top{display:flex;align-items:center;gap:12px;padding:14px 15px 12px}
.gal-book .ic{width:40px;height:40px;flex:none;border-radius:12px;background:rgba(201,165,90,.14);color:var(--g-gold-2);display:grid;place-items:center}
.gal-book .ic svg{width:20px;height:20px}
.gal-book b{display:block;font-family:"Playfair Display",Georgia,serif;font-weight:400;font-size:17px;color:var(--g-text)}
.gal-book small{display:block;margin-top:2px;font-size:12.5px;color:#9FB0C6}
.gal-book a{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 12px 12px;height:42px;border-radius:999px;
  background:var(--g-gold);color:#0B1322;font-weight:600;font-size:14px;text-decoration:none;transition:background .2s}
.gal-book a:hover{background:var(--g-gold-2)}
.gal-body{flex:1;overflow-y:auto;padding:18px 16px 8px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth;
  scrollbar-width:thin;scrollbar-color:rgba(201,165,90,.25) transparent}
.gal-msg{max-width:86%;padding:12px 15px;border-radius:16px;font-size:14.5px;line-height:1.55;word-wrap:break-word;
  animation:galIn .28s cubic-bezier(.4,0,.2,1)}
.gal-msg.ai{align-self:flex-start;background:var(--g-bubble);border-top-left-radius:6px}
.gal-msg.me{align-self:flex-end;background:var(--g-gold);color:#0B1322;border-top-right-radius:6px;font-weight:500}
.gal-msg.note{align-self:center;max-width:94%;background:transparent;border:1px dashed var(--g-line);color:var(--g-muted);font-size:13px;text-align:center}
.gal-msg a{color:var(--g-gold-2);text-decoration:underline;text-underline-offset:2px}
.gal-msg.me a{color:#0B1322}
.gal-msg a.gal-cta{display:inline-block;margin-top:6px;padding:7px 12px;border-radius:999px;border:1px solid var(--g-gold);text-decoration:none;font-weight:500}
.gal-chips{display:flex;flex-wrap:wrap;gap:8px;padding:2px 0 6px;animation:galIn .35s .05s both}
.gal-chip{border:1px solid rgba(201,165,90,.55);background:transparent;color:var(--g-gold-2);font:inherit;font-size:13.5px;
  padding:8px 14px;border-radius:999px;cursor:pointer;transition:background .2s,color .2s}
.gal-chip:hover{background:var(--g-gold);color:#0B1322}
.gal-typing{align-self:flex-start;display:flex;gap:5px;padding:14px 16px;background:var(--g-bubble);border-radius:16px;border-top-left-radius:6px}
.gal-typing span{width:7px;height:7px;border-radius:50%;background:var(--g-gold);opacity:.4;animation:galDot 1.2s infinite}
.gal-typing span:nth-child(2){animation-delay:.15s}.gal-typing span:nth-child(3){animation-delay:.3s}
.gal-foot{border-top:1px solid var(--g-line);padding:14px 16px 10px;background:var(--g-bg)}
.gal-row{display:flex;align-items:center;gap:10px}
.gal-input{flex:1;min-width:0;height:46px;border-radius:999px;border:1px solid transparent;background:#111C2E;color:var(--g-text);
  font:inherit;font-size:14.5px;padding:0 18px;transition:border-color .2s}
.gal-input::placeholder{color:#6F7E93}
.gal-input:focus{outline:none;border-color:rgba(201,165,90,.45)}
.gal-act{width:46px;height:46px;flex:none;border-radius:50%;border:0;background:var(--g-gold);color:#0B1322;cursor:pointer;
  display:grid;place-items:center;transition:transform .2s,background .2s}
.gal-act:hover{background:var(--g-gold-2);transform:scale(1.05)}
.gal-act svg{width:20px;height:20px}
.gal-disc{margin:10px 0 0;text-align:center;font-size:11.5px;color:var(--g-muted)}
.gal-call{display:none;align-items:center;gap:14px}
.gal-root.voice .gal-call{display:flex}
.gal-root.voice .gal-row{display:none}
.gal-orb{width:46px;height:46px;border-radius:50%;overflow:hidden;border:2px solid var(--g-gold);flex:none;position:relative}
.gal-orb img{width:100%;height:100%;object-fit:cover}
.gal-root.voice[data-mode="speaking"] .gal-orb{animation:galPulse 1.4s infinite}
.gal-root.voice[data-mode="listening"] .gal-orb{box-shadow:0 0 0 4px rgba(61,220,151,.25)}
.gal-call .st{flex:1;font-size:14px;color:var(--g-text)}
.gal-call .st small{display:block;color:var(--g-muted);font-size:12px;margin-top:2px}
.gal-hang{height:42px;padding:0 16px;border-radius:999px;border:0;background:#C2453D;color:#fff;font:inherit;font-weight:600;font-size:13.5px;
  cursor:pointer;display:flex;align-items:center;gap:8px;transition:background .2s}
.gal-hang:hover{background:#D9544B}
.gal-hang svg{width:16px;height:16px}
@keyframes galIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes galDot{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-3px)}}
@keyframes galPulse{0%{box-shadow:0 0 0 0 rgba(201,165,90,.55)}70%{box-shadow:0 0 0 12px rgba(201,165,90,0)}100%{box-shadow:0 0 0 0 rgba(201,165,90,0)}}
@media (max-width:560px){
  .gal-root{right:14px;bottom:14px}
  .gal-launch{width:66px;height:66px}
  .gal-panel{position:fixed;left:10px;right:10px;bottom:92px;width:auto;max-height:calc(100dvh - 110px)}
  .gal-teaser{right:78px;bottom:12px;font-size:14px}
}
@media (prefers-reduced-motion:reduce){.gal-root *{animation:none!important;transition:none!important}}
`;

/* ───────── Iconos ───────── */
const ICON_MIC  = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v4"/><path d="M8 21h8"/></svg>`;
const ICON_SEND = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>`;
const ICON_CAL  = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M3 9.5h18"/><path d="M8 2.5v4"/><path d="M16 2.5v4"/><path d="M8.5 15l2.2 2.2 4.8-4.7"/></svg>`;
const ICON_HANG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 9c-3.3 0-6.3.9-8.6 2.4-.6.4-.8 1.2-.4 1.8l1.6 2.3c.4.6 1.2.8 1.8.5l2.4-1.2c.5-.3.8-.8.8-1.4V12c1.6-.4 3.2-.4 4.8 0v1.4c0 .6.3 1.1.8 1.4l2.4 1.2c.6.3 1.4.1 1.8-.5l1.6-2.3c.4-.6.2-1.4-.4-1.8C18.3 9.9 15.3 9 12 9z"/></svg>`;

/* ───────── Estructura ───────── */
const style = document.createElement("style");
style.textContent = CSS;
document.head.appendChild(style);

const root = document.createElement("div");
root.className = "gal-root";
root.innerHTML = `
  <div class="gal-panel" role="dialog" aria-label="Nautia">
    <div class="gal-head">
      <div class="av"><img src="${AVATAR}" alt=""></div>
      <div><h3>Nautia</h3><p><i></i><span data-g="status"></span></p></div>
      <button class="gal-x" type="button" data-g-aria="close">×</button>
    </div>
    <a class="gal-calbar" href="${BOOKING}" target="_blank" rel="noopener">${ICON_CAL}<span data-g="bookHead"></span><em>→</em></a>
    <div class="gal-body" aria-live="polite"></div>
    <div class="gal-foot">
      <form class="gal-row">
        <input class="gal-input" type="text" autocomplete="off" maxlength="600">
        <button class="gal-act" type="button"></button>
      </form>
      <div class="gal-call">
        <div class="gal-orb"><img src="${AVATAR}" alt=""></div>
        <div class="st"><span data-g-call></span><small>Nautia · IA</small></div>
        <button class="gal-hang" type="button">${ICON_HANG}<span data-g="hangup"></span></button>
      </div>
      <p class="gal-disc" data-g="disclaimer"></p>
    </div>
  </div>
  <div class="gal-teaser"><span class="gal-tx">👋 <span data-g="teaser"></span></span><span class="line"></span><button type="button" aria-label="×">×</button></div>
  <button class="gal-launch" type="button" data-g-aria="open"><img src="${AVATAR}" alt="Nautia"></button>`;
document.body.appendChild(root);

const $ = (s) => root.querySelector(s);
const body = $(".gal-body"), input = $(".gal-input"), act = $(".gal-act"), form = $(".gal-row");
const teaser = $(".gal-teaser"), callTxt = $("[data-g-call]");

/* ───────── Utilidades de mensajes ───────── */
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function format(text) {
  let h = esc(text.replace(/\[[^\]\n]{1,24}\]\s*/g, "").trim()); // quita etiquetas de audio tipo [cálido]
  h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  h = h.replace(/(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, (u) =>
    /calendar\.app\.google/.test(u)
      ? "" // el enlace de la agenda se muestra como tarjeta
      : `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, "")}</a>`);
  h = h.replace(/(^|[\s(])((?:www\.)?(?:linkedin\.com|nereaperez\.com)[^\s<),;]*)/g, (m, p, u) =>
    `${p}<a href="https://${u.replace(/\.$/, "")}" target="_blank" rel="noopener">${u}</a>`);
  h = h.replace(/([\w.+-]+@[\w-]+\.[\w.]+[a-z])/gi, '<a href="mailto:$1">$1</a>');
  return h.replace(/\n/g, "<br>");
}
function add(role, html) {
  const d = document.createElement("div");
  d.className = "gal-msg " + role;
  d.innerHTML = html;
  body.appendChild(d);
  body.scrollTop = body.scrollHeight;
  return d;
}
/* Tarjeta para reservar llamada (la muestra Nautia con su herramienta "mostrar_agenda") */
let lastCard = null;
function showBooking() {
  if (lastCard && lastCard === body.lastElementChild) return;   // no repetirla seguida
  const d = document.createElement("div");
  d.className = "gal-book";
  d.innerHTML = `<div class="top"><div class="ic">${ICON_CAL}</div><div><b>${t("bookTitle")}</b><small>${t("bookSub")}</small></div></div>
    <a href="${BOOKING}" target="_blank" rel="noopener">${t("bookBtn")} →</a>`;
  typing(false);
  body.appendChild(d);
  body.scrollTop = body.scrollHeight;
  lastCard = d;
}
let typingEl = null;
function typing(on) {
  if (on && !typingEl) {
    typingEl = document.createElement("div");
    typingEl.className = "gal-typing";
    typingEl.innerHTML = "<span></span><span></span><span></span>";
    body.appendChild(typingEl);
    body.scrollTop = body.scrollHeight;
  } else if (!on && typingEl) { typingEl.remove(); typingEl = null; }
}

/* ───────── Pantalla inicial (saludo + chips) ───────── */
let started = false;   // el visitante ya ha escrito algo
function renderIntro() {
  body.innerHTML = "";
  add("ai", t("greeting"));
  const chips = document.createElement("div");
  chips.className = "gal-chips";
  t("chips").forEach(([label, q]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "gal-chip"; b.textContent = label;
    b.onclick = () => sendText(q);
    chips.appendChild(b);
  });
  body.appendChild(chips);
}
function applyLang() {
  root.querySelectorAll("[data-g]").forEach((el) => (el.textContent = t(el.dataset.g)));
  root.querySelectorAll("[data-g-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.gAria)));
  input.placeholder = t("placeholder");
  updateAct();
  if (!started) renderIntro();
}

/* ───────── Botón dorado: micro o enviar ───────── */
function updateAct() {
  const hasText = input.value.trim().length > 0;
  act.innerHTML = hasText ? ICON_SEND : ICON_MIC;
  act.setAttribute("aria-label", hasText ? t("send") : t("mic"));
}
input.addEventListener("input", updateAct);
act.addEventListener("click", () => (input.value.trim() ? form.requestSubmit() : startVoice()));
form.addEventListener("submit", (e) => { e.preventDefault(); const v = input.value.trim(); if (v) sendText(v); });

/* ───────── Conexión con ElevenLabs ───────── */
let conv = null, kind = null, connecting = null, userSpoke = false;

function callbacks() {
  return {
    onMessage: ({ message, source, role }) => {
      const who = role || (source === "ai" ? "agent" : "user");
      if (who === "user") {
        userSpoke = true;
        if (kind === "voice") { started = true; add("me", esc(message)); }
        return;
      }
      if (!userSpoke) return;           // el saludo ya está en pantalla
      typing(false);
      add("ai", format(message));
      if (/calendar\.app\.google/.test(message)) showBooking();
    },
    onModeChange: ({ mode }) => {
      root.dataset.mode = mode;
      if (kind === "voice") callTxt.textContent = mode === "speaking" ? t("speaking") : t("listening");
    },
    onDisconnect: (d) => {
      const wasVoice = kind === "voice";
      if (d && d.reason === "error") { console.warn("[Nautia]", d.message); add("note", t("error")); }
      conv = null; kind = null; typing(false);
      root.classList.remove("voice");
      if (wasVoice) input.focus({ preventScroll: true });
    },
    onError: (msg) => { console.warn("[Nautia]", msg); }
  };
}

async function connect(mode) {
  if (conv && kind === mode) return conv;
  if (connecting) await connecting.catch(() => {});
  if (conv) { const old = conv; conv = null; kind = null; try { await old.endSession(); } catch {} }
  userSpoke = false;
  const lang = L();
  const opts = {
    agentId: AGENT_ID,
    connectionType: "websocket",
    stripAudioTags: true,
    overrides: { agent: { language: lang } },
    clientTools: {
      mostrar_agenda: () => { showBooking(); return "Botón de reserva mostrado en el chat."; }
    },
    ...callbacks()
  };
  if (mode === "text") {
    opts.textOnly = true;
    opts.overrides.conversation = { textOnly: true };
    opts.overrides.agent.firstMessage = "";
  } else {
    opts.textOnly = false;
    opts.overrides.agent.firstMessage = started ? t("voiceResume") : t("voiceGreeting");
  }
  if (!sdk) sdk = await import(SDK_URL);
  connecting = sdk.Conversation.startSession(opts);
  try {
    conv = await connecting; kind = mode;
    return conv;
  } finally { connecting = null; }
}

async function sendText(text) {
  if (!started) { started = true; const c = body.querySelector(".gal-chips"); if (c) c.remove(); }
  add("me", esc(text));
  input.value = ""; updateAct();
  typing(true);
  try {
    const c = await connect(kind === "voice" ? "voice" : "text");
    userSpoke = true;
    c.sendUserMessage(text);
  } catch (e) {
    console.warn("[Nautia]", e);
    typing(false);
    add("note", t("error"));
  }
}

async function startVoice() {
  root.classList.add("voice");
  root.dataset.mode = "connecting";
  callTxt.textContent = t("connecting");
  try {
    await navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => s.getTracks().forEach((tr) => tr.stop()));
  } catch {
    root.classList.remove("voice");
    add("note", t("micDenied"));
    return;
  }
  try {
    await connect("voice");
    callTxt.textContent = t("listening");
  } catch (e) {
    console.warn("[Nautia]", e);
    root.classList.remove("voice");
    add("note", t("error"));
  }
}
async function hangUp() {
  const c = conv; conv = null; kind = null;
  root.classList.remove("voice");
  if (c) try { await c.endSession(); } catch {}
}
$(".gal-hang").addEventListener("click", hangUp);

/* ───────── Abrir / cerrar ───────── */
function store(k, v) { try { v === undefined ? (v = sessionStorage.getItem(k)) : sessionStorage.setItem(k, v); return v; } catch { return null; } }
function hideTeaser() { teaser.classList.remove("show"); store("galTeaser", "1"); }
function open() {
  root.classList.add("open"); hideTeaser();
  setTimeout(() => input.focus({ preventScroll: true }), 250);
}
function close() { root.classList.remove("open"); if (kind === "voice") hangUp(); }
$(".gal-launch").addEventListener("click", () => (root.classList.contains("open") ? close() : open()));
$(".gal-x").addEventListener("click", close);
teaser.querySelector(".gal-tx").addEventListener("click", open);
teaser.querySelector("button").addEventListener("click", hideTeaser);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("open")) close(); });

/* ───────── Idioma: sigue al botón ES / EN de la web ───────── */
new MutationObserver(applyLang).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
applyLang();

/* Teaser: aparece una vez por visita, a los 4 s */
if (!store("galTeaser")) setTimeout(() => { if (!root.classList.contains("open")) teaser.classList.add("show"); }, 4000);
