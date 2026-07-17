/* ============================================================
   app.js — lógica de gamificación (progreso, XP, insignias, racha)
   Estado persistente en localStorage. Sin backend.
   ============================================================ */

const LV = {
  mango: { solid:"#FF9F45", tint:"#FFEEDD", ink:"#B5641A", shadow:"rgba(255,159,69,.28)" },
  lima:  { solid:"#5FA800", tint:"#EAF6DC", ink:"#3C7A1E", shadow:"rgba(95,168,0,.26)" },
  cielo: { solid:"#2FA7C8", tint:"#E1F4FA", ink:"#1E7A93", shadow:"rgba(47,167,200,.26)" },
  uva:   { solid:"#8A5CE0", tint:"#F0E9FD", ink:"#6B3FC0", shadow:"rgba(138,92,224,.26)" },
  rosa:  { solid:"#E84C8A", tint:"#FDE6F0", ink:"#B7285A", shadow:"rgba(232,76,138,.26)" },
  coral: { solid:"#F0553F", tint:"#FFE7E1", ink:"#C23A26", shadow:"rgba(240,85,63,.26)" },
};

const KEY = "tejer.progreso.v1";
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let state = load();
let openId = null;
let firstPaint = true; // solo la carga inicial usa reveal animado

function load(){
  try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; }
}
function persistLocal(){ localStorage.setItem(KEY, JSON.stringify(state)); }
function persist(){ persistLocal(); cloudSaveDebounced(); }
function done(){ return state.done || (state.done = {}); }
function retos(){ return state.retos || (state.retos = {}); }

/* ---------- cálculos ---------- */
const allLessons = () => CURRICULUM.flatMap(l => l.lecciones);
const totalItems = () => allLessons().length + CURRICULUM.length; // lecciones + retos
function completedItems(){
  const d = Object.keys(done()).filter(k=>done()[k]).length;
  const r = Object.keys(retos()).filter(k=>retos()[k]).length;
  return d + r;
}
function xp(){
  const d = Object.keys(done()).filter(k=>done()[k]).length;
  const r = Object.keys(retos()).filter(k=>retos()[k]).length;
  return d*XP_LECCION + r*XP_RETO;
}
function rango(){
  const x = xp(); let name = RANGOS[0].nombre;
  RANGOS.forEach(rg => { if(x >= rg.min) name = rg.nombre; });
  return name;
}
function levelComplete(lv){
  return lv.lecciones.every(l => done()[l.id]) && !!retos()[lv.reto.id];
}
function levelUnlocked(i){
  if(i === 0) return true;
  return levelComplete(CURRICULUM[i-1]);
}
function levelProgress(lv){
  const total = lv.lecciones.length + 1;
  const got = lv.lecciones.filter(l=>done()[l.id]).length + (retos()[lv.reto.id]?1:0);
  return got/total;
}

/* ---------- racha ---------- */
function todayStr(){ const d=new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; }
function yesterdayStr(){ const d=new Date(); d.setDate(d.getDate()-1); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; }
function bumpStreak(){
  const s = state.streak || { count:0, last:null };
  const t = todayStr();
  if(s.last === t){ /* ya contó hoy */ }
  else if(s.last === yesterdayStr()){ s.count += 1; s.last = t; }
  else { s.count = 1; s.last = t; }
  state.streak = s;
}

/* ---------- render ---------- */
function render(){
  renderPath();
  renderBadges();
  renderStats();
}

function renderStats(){
  const total = totalItems(), comp = completedItems();
  const frac = total ? comp/total : 0;
  document.getElementById("progText").textContent = `${comp} / ${total}`;
  document.getElementById("progFill").style.width = `${Math.round(frac*100)}%`;
  document.getElementById("xpText").textContent = `${xp()} XP`;
  document.getElementById("rango").textContent = rango();
  document.getElementById("streak").textContent = (state.streak?.count||0);
  const C = 2*Math.PI*15;
  document.getElementById("xpArc").style.strokeDashoffset = C*(1-frac);
}

function lvVars(color){
  const c = LV[color];
  return `--lv-solid:${c.solid};--lv-tint:${c.tint};--lv-ink:${c.ink};--lv-shadow:${c.shadow}`;
}

function renderPath(){
  const host = document.getElementById("path");
  host.innerHTML = "";
  CURRICULUM.forEach((lv, i) => {
    const unlocked = levelUnlocked(i);
    const complete = levelComplete(lv);
    const prog = levelProgress(lv);
    if(openId === null && unlocked && !complete) openId = lv.id; // auto-abrir el activo

    const el = document.createElement("section");
    el.className = "level reveal" + (unlocked?"":" locked") + (openId===lv.id?" open":"");
    el.setAttribute("style", lvVars(lv.color));

    const stateChip = complete
      ? `<span class="chip completo">Completo ✓</span>`
      : unlocked ? `<span class="chip abierto">En progreso</span>`
                 : `<span class="chip bloqueado">🔒 Bloqueado</span>`;

    const lessonsHTML = lv.lecciones.map(l => `
      <div class="lesson ${done()[l.id]?'done':''}" data-lesson="${l.id}">
        <div class="check" role="checkbox" tabindex="0" aria-checked="${!!done()[l.id]}" aria-label="Marcar ${l.titulo}">✓</div>
        <div class="l-main">
          <div class="l-t">${l.titulo}</div>
          <div class="l-d">${l.desc}</div>
          <a class="video-link" href="${l.video}" target="_blank" rel="noopener">▶ Ver tutorial</a>
        </div>
      </div>`).join("");

    const retoDone = !!retos()[lv.reto.id];
    el.innerHTML = `
      <div class="inner">
        <div class="lhead" data-toggle="${lv.id}" ${unlocked?'':'data-locked="1"'}>
          <div class="badge-sticker">${unlocked?lv.sticker:'🔒'}</div>
          <div class="meta">
            <div class="kicker">Nivel ${i}</div>
            <h3>${lv.titulo}</h3>
            <div class="lema">${lv.lema}</div>
          </div>
          <div class="state">
            ${stateChip}
            <div class="mini-bar"><i style="width:${Math.round(prog*100)}%"></i></div>
          </div>
          <div class="chev">▾</div>
        </div>
        <div class="lbody">
          <div class="lbody-inner">
            ${lessonsHTML}
            <div class="reto ${retoDone?'done':''}">
              <div class="rt">🏆 ${lv.reto.titulo}</div>
              <div class="rd">${lv.reto.desc}</div>
              <button class="reto-btn" data-reto="${lv.reto.id}">${retoDone?'Reto logrado':'Marcar reto como logrado'}</button>
            </div>
          </div>
        </div>
      </div>`;
    host.appendChild(el);
  });
  if(!firstPaint){ host.querySelectorAll(".level").forEach(l => l.classList.add("in")); }
  bindPath();
}

function renderBadges(){
  const host = document.getElementById("badges");
  host.innerHTML = "";
  CURRICULUM.forEach(lv => {
    const unlocked = levelComplete(lv);
    const el = document.createElement("div");
    el.className = "badge" + (unlocked?" unlocked":"");
    el.setAttribute("style", lvVars(lv.color));
    el.dataset.badge = lv.id;
    el.innerHTML = `<div class="em">${lv.sticker}</div><div class="bn">${lv.titulo}</div>`;
    host.appendChild(el);
  });
}

function renderResources(){
  const ins = document.getElementById("resInsumos");
  const tal = document.getElementById("resTalleres");
  const card = r => `<a class="res-card" href="${r.url}" target="_blank" rel="noopener">
      <div class="rn">${r.nombre} <span>↗</span></div><div class="rdet">${r.detalle}</div></a>`;
  ins.innerHTML = RECURSOS.insumos.map(card).join("");
  tal.innerHTML = RECURSOS.talleres.map(card).join("");
  const cursos = document.getElementById("cursos");
  if(cursos){
    cursos.innerHTML = CURSOS.map(c => `<a class="course-card" href="${c.url}" target="_blank" rel="noopener">
        <span class="cc-play">▶</span>
        <span class="cc-main"><span class="cc-n">${c.nombre}</span><span class="cc-d">${c.detalle}</span></span>
        <span class="cc-arrow">↗</span></a>`).join("");
  }
}

/* ---------- interacción ---------- */
function bindPath(){
  document.querySelectorAll("[data-toggle]").forEach(h => {
    h.addEventListener("click", (e) => {
      if(e.target.closest(".lesson") || e.target.closest(".reto")) return;
      const id = h.dataset.toggle;
      if(h.dataset.locked){ toast("🔒", "Completa el nivel anterior para desbloquearlo"); return; }
      openId = (openId === id) ? null : id;
      // toggle sin re-render completo
      document.querySelectorAll(".level").forEach(l => l.classList.remove("open"));
      if(openId){ h.closest(".level").classList.add("open"); }
    });
  });
  document.querySelectorAll(".lesson").forEach(row => {
    const check = row.querySelector(".check");
    const act = () => toggleLesson(row.dataset.lesson);
    check.addEventListener("click", act);
    check.addEventListener("keydown", e => { if(e.key==="Enter"||e.key===" "){ e.preventDefault(); act(); }});
  });
  document.querySelectorAll("[data-reto]").forEach(b => {
    b.addEventListener("click", () => toggleReto(b.dataset.reto));
  });
}

function findLevelByLesson(id){ return CURRICULUM.find(lv => lv.lecciones.some(l=>l.id===id)); }
function findLevelByReto(id){ return CURRICULUM.find(lv => lv.reto.id===id); }

function toggleLesson(id){
  const lv = findLevelByLesson(id);
  const before = levelComplete(lv);
  const turningOn = !done()[id];
  done()[id] = turningOn;
  if(turningOn) bumpStreak();
  persist();
  openId = lv.id;
  render();
  if(turningOn){
    if(!before && levelComplete(lv)) celebrateBadge(lv);
    else toast("✨", `+${XP_LECCION} XP · ${lv.titulo}`);
  }
}

function toggleReto(id){
  const lv = findLevelByReto(id);
  const before = levelComplete(lv);
  const turningOn = !retos()[id];
  retos()[id] = turningOn;
  if(turningOn) bumpStreak();
  persist();
  openId = lv.id;
  render();
  if(turningOn){
    if(!before && levelComplete(lv)) celebrateBadge(lv);
    else toast("🏆", `¡Reto logrado! +${XP_RETO} XP`);
  }
}

/* ---------- celebración ---------- */
let toastTimer;
function toast(em, msg){
  const t = document.getElementById("toast");
  t.querySelector(".em").textContent = em;
  document.getElementById("toastMsg").textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove("show"), 2600);
}
function celebrateBadge(lv){
  const idx = CURRICULUM.indexOf(lv);
  const next = CURRICULUM[idx+1];
  toast(lv.sticker, `¡Insignia desbloqueada: ${lv.titulo}!${next?` Nivel ${idx+1} listo →`:' ¡Terminaste la ruta!'}`);
  const badge = document.querySelector(`.badge[data-badge="${lv.id}"]`);
  if(badge && window.gsap && !reduce){
    gsap.fromTo(badge, {scale:.6, rotate:-12}, {scale:1, rotate:0, duration:.9, ease:"elastic.out(1,.5)"});
    gsap.fromTo(badge.querySelector(".em"), {scale:1.6}, {scale:1, duration:.7, ease:"back.out(2)"});
  }
}

/* ---------- reveals al scroll ---------- */
function initReveals(){
  const items = document.querySelectorAll(".reveal");
  if(reduce){ items.forEach(i=>i.classList.add("in")); return; }
  if(window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
    items.forEach(el => {
      ScrollTrigger.create({ trigger: el, start: "top 88%", once: true,
        onEnter: () => el.classList.add("in") });
    });
  } else {
    const io = new IntersectionObserver((es)=>{
      es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }});
    }, { threshold: .12 });
    items.forEach(i=>io.observe(i));
  }
}

/* ---------- reset ---------- */
document.getElementById("resetBtn").addEventListener("click", () => {
  if(confirm("¿Reiniciar todo tu progreso? Esto no se puede deshacer.")){
    localStorage.removeItem(KEY);
    state = {}; openId = null;
    render();
    if(supa && cloudUser) cloudSaveNow(); // limpia también en la nube
    toast("🧶", "Progreso reiniciado. ¡A tejer de nuevo!");
  }
});

/* ============================================================
   Guardado en la nube (Supabase) — opcional, con respaldo offline
   ============================================================ */
let supa = null, cloudUser = null, cloudTimer = null;

function initCloud(){
  const cfg = window.SUPA;
  if(!(cfg && cfg.url && cfg.anon && window.supabase)) return; // sin claves -> solo local
  supa = window.supabase.createClient(cfg.url, cfg.anon);
  document.getElementById("authBtn").hidden = false;
  wireAuthUI();
  supa.auth.onAuthStateChange((_e, session) => handleSession(session));
  supa.auth.getSession().then(({ data }) => handleSession(data.session));
}

async function handleSession(session){
  cloudUser = session ? session.user : null;
  updateAuthUI();
  if(cloudUser){
    await pullAndMerge();
    subscribeRealtime();
  }
}

function unionMap(x = {}, y = {}){
  const keys = new Set([...Object.keys(x), ...Object.keys(y)]);
  const out = {};
  keys.forEach(k => { if(x[k] || y[k]) out[k] = true; });
  return out;
}
function mergeStates(a, b){
  if(!b) return a;
  const sa = a.streak, sb = b.streak;
  return {
    done: unionMap(a.done, b.done),
    retos: unionMap(a.retos, b.retos),
    streak: (sa && sb) ? (sa.count >= sb.count ? sa : sb) : (sa || sb),
  };
}

async function pullAndMerge(){
  try{
    const { data } = await supa.from("progress").select("data").eq("user_id", cloudUser.id).maybeSingle();
    state = mergeStates(state, data ? data.data : null);
    persistLocal();
    openId = null;
    render();
    await cloudSaveNow(); // deja ambos lados iguales
  }catch(e){ console.warn("pull", e); }
}

function cloudSaveNow(){
  if(!supa || !cloudUser) return Promise.resolve();
  return supa.from("progress").upsert({ user_id: cloudUser.id, data: state, updated_at: new Date().toISOString() });
}
function cloudSaveDebounced(){
  if(!supa || !cloudUser) return;
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(cloudSaveNow, 700);
}

function subscribeRealtime(){
  try{
    supa.channel("prog-" + cloudUser.id)
      .on("postgres_changes",
        { event: "*", schema: "public", table: "progress", filter: "user_id=eq." + cloudUser.id },
        (payload) => {
          const remote = payload.new && payload.new.data;
          if(!remote) return;
          state = mergeStates(state, remote);
          persistLocal();
          render();
        })
      .subscribe();
  }catch(e){ /* realtime opcional */ }
}

function updateAuthUI(){
  const btn = document.getElementById("authBtn");
  const authView = document.getElementById("authView");
  const userView = document.getElementById("userView");
  if(cloudUser){
    btn.classList.add("on"); btn.textContent = "✓";
    document.getElementById("userEmail").textContent = cloudUser.email || "tu cuenta";
    authView.hidden = true; userView.hidden = false;
  }else{
    btn.classList.remove("on"); btn.textContent = "☁︎";
    authView.hidden = false; userView.hidden = true;
  }
}

function wireAuthUI(){
  const modal = document.getElementById("authModal");
  const open = () => { updateAuthUI(); modal.hidden = false; };
  const close = () => { modal.hidden = true; };
  document.getElementById("authBtn").addEventListener("click", open);
  document.getElementById("authClose").addEventListener("click", close);
  modal.addEventListener("click", e => { if(e.target === modal) close(); });

  const creds = () => ({
    email: document.getElementById("authEmail").value.trim(),
    password: document.getElementById("authPass").value,
    msg: document.getElementById("authMsg"),
  });
  const valid = (email, password, msg) => {
    if(!/^\S+@\S+\.\S+$/.test(email)){ msg.className = "auth-msg err"; msg.textContent = "Escribe un correo válido."; return false; }
    if((password || "").length < 6){ msg.className = "auth-msg err"; msg.textContent = "La contraseña debe tener al menos 6 caracteres."; return false; }
    return true;
  };

  document.getElementById("authSignin").addEventListener("click", async () => {
    const { email, password, msg } = creds();
    if(!valid(email, password, msg)) return;
    msg.className = "auth-msg"; msg.textContent = "Entrando…";
    const { error } = await supa.auth.signInWithPassword({ email, password });
    if(error){ msg.className = "auth-msg err"; msg.textContent = "Correo o contraseña incorrectos."; }
    else { document.getElementById("authModal").hidden = true; }
  });

  document.getElementById("authSignup").addEventListener("click", async () => {
    const { email, password, msg } = creds();
    if(!valid(email, password, msg)) return;
    msg.className = "auth-msg"; msg.textContent = "Creando tu cuenta…";
    const { data, error } = await supa.auth.signUp({ email, password });
    if(error){ msg.className = "auth-msg err"; msg.textContent = error.message; }
    else if(data.session){ document.getElementById("authModal").hidden = true; } // confirmación desactivada
    else { msg.className = "auth-msg ok"; msg.textContent = "Cuenta creada. Revisa tu correo para confirmar y luego entra."; }
  });

  document.getElementById("authOut").addEventListener("click", async () => {
    await supa.auth.signOut();
    document.getElementById("authModal").hidden = true;
    toast("👋", "Sesión cerrada. Tu progreso queda en este dispositivo.");
  });
}

/* ---------- init ---------- */
renderResources();
render();
initReveals();
firstPaint = false; // a partir de aquí, los re-renders se muestran sin animación de entrada
initCloud();
