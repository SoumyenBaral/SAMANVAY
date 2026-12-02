/* ---------- Demo data: zones with capacity per event ---------- */
const DATA = {
  "Rath Yatra, Puri": [["Grand Road north",9000],["Grand Road south",9000],["Gundicha Temple",6000],["Parking, Chakratirtha",4000]],
  "Mukteshwar Dance Festival, Bhubaneswar": [["Main stage",2500],["Entry gate",1200],["Seating blocks",2000],["Vendor lane",800]],
  "University convocation": [["Auditorium",1500],["Registration desk",400],["Parking",600],["Dining area",700]],
  "State sports meet": [["Stadium gate A",3000],["Track and field",5000],["Athlete village",1500],["Medical post",200]]
};
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const now = () => new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit", second:"2-digit"});
const rnd = (a, b) => a + Math.random() * (b - a);
let paused = false, S = {}, alerts = {}, logs = {};

/* Build state per event: each zone starts at 35 to 70 percent of capacity */
Object.entries(DATA).forEach(([ev, zs]) => {
  S[ev] = zs.map(([name, cap]) => ({name, cap, pct:rnd(35, 70), hold:false, divert:false, crit:false}));
  alerts[ev] = []; logs[ev] = [];
});
$("ev").innerHTML = Object.keys(DATA).map(k => `<option>${k}</option>`).join("");
const cur = () => $("ev").value;
const level = p => p >= 90 ? "critical" : p >= 75 ? "busy" : "normal";
const WORD = {normal:"Normal", busy:"Busy", critical:"Critical"};

function log(ev, text){ logs[ev].unshift([now(), text]); logs[ev] = logs[ev].slice(0, 40); }

/* ---------- Simulation tick: crowds drift, controls push them down ---------- */
function tick(){
  Object.keys(S).forEach(ev => S[ev].forEach(z => {
    let d = rnd(-2.5, 4.5);
    if(z.hold) d -= 4.5;
    if(z.divert) d -= 2.5;
    z.pct = Math.min(100, Math.max(5, z.pct + d));
    const c = z.pct >= 90;
    if(c && !z.crit){ alerts[ev].unshift({zone:z.name, t:now(), open:true}); log(ev, `Auto alert: ${z.name} reached critical level`); }
    if(!c && z.crit && z.pct < 75){
      alerts[ev].filter(a => a.zone === z.name && a.open).forEach(a => a.open = false);
      log(ev, `${z.name} back under control`); z.crit = false;
    }
    if(c) z.crit = true;
  }));
  render();
}

/* ---------- Render ---------- */
function render(){
  const ev = cur(), zs = S[ev];
  $("zones").innerHTML = zs.map((z, i) => {
    const p = Math.round(z.pct), l = level(z.pct);
    return `<article class="zone ${l}"><h3><span>${esc(z.name)}</span><span>${WORD[l]}</span></h3>
      <div>${Math.round(z.cap * z.pct / 100).toLocaleString()} of ${z.cap.toLocaleString()} people (${p}%)</div>
      <div class="meter" role="img" aria-label="${p} percent full"><i style="width:${p}%"></i></div>
      <div class="acts"><button type="button" data-i="${i}" data-k="hold" aria-pressed="${z.hold}">Hold entry</button>
      <button type="button" data-i="${i}" data-k="divert" aria-pressed="${z.divert}">Divert flow</button></div></article>`;
  }).join("");
  const open = alerts[ev].filter(a => a.open);
  $("st-crowd").textContent = Math.round(zs.reduce((a, z) => a + z.cap * z.pct / 100, 0)).toLocaleString();
  $("st-crit").textContent = zs.filter(z => z.pct >= 90).length;
  $("st-hold").textContent = zs.filter(z => z.hold).length;
  $("st-alert").textContent = open.length;
  $("alerts").innerHTML = alerts[ev].length ? alerts[ev].slice(0, 6).map(a =>
    `<div class="alert ${a.open ? "" : "ok"}"><b>${esc(a.zone)}</b> – ${a.open ? "needs action" : "resolved"}<br><small>raised ${a.t}</small></div>`).join("")
    : `<p class="empty">No alerts yet. An alert appears when a zone passes 90 percent full.</p>`;
  $("log").innerHTML = logs[ev].length ? logs[ev].map(l => `<li><small>${l[0]}</small> ${esc(l[1])}</li>`).join("")
    : `<li class="empty">Actions you take will be recorded here with a time-stamp.</li>`;
}

/* ---------- Controls: hold entry and divert flow ---------- */
$("zones").addEventListener("click", e => {
  const b = e.target.closest("button[data-k]"); if(!b) return;
  const z = S[cur()][+b.dataset.i], k = b.dataset.k;
  z[k] = !z[k];
  log(cur(), `${z[k] ? (k === "hold" ? "Held entry at" : "Started diverting flow from") : (k === "hold" ? "Released entry at" : "Stopped diverting flow from")} ${z.name}`);
  render();
});

/* ---------- Broadcast form with validation ---------- */
$("bf").addEventListener("submit", e => {
  e.preventDefault();
  const m = $("msg").value.trim();
  $("e-msg").textContent = m.length >= 8 ? "" : "Write a message of at least 8 characters so teams know what to do.";
  if(m.length < 8) return;
  log(cur(), `Broadcast to ${$("aud").value}: ${m}`);
  $("msg").value = ""; render();
});

/* ---------- Clock, pause, event switch, theme ---------- */
$("ev").addEventListener("change", render);
$("pause").addEventListener("click", () => {
  paused = !paused;
  $("pause").textContent = paused ? "Resume updates" : "Pause updates";
  $("live").classList.toggle("paused", paused);
});
setInterval(() => { $("clock").textContent = now(); if(!paused) tick(); }, 3000);
$("clock").textContent = now();
/* Seed: push one zone high so the demo opens with something to control */
S["Rath Yatra, Puri"][0].pct = 88; log("Rath Yatra, Puri", "Control room opened"); render();
