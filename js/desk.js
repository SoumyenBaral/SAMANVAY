const EVENTS = {
  "Rath Yatra, Puri": ["Grand Road north", "Grand Road south", "Gundicha Temple", "Parking, Chakratirtha"],
  "Mukteshwar Dance Festival, Bhubaneswar": ["Main stage", "Entry gate", "Seating blocks", "Vendor lane"],
  "University convocation": ["Auditorium", "Registration desk", "Parking", "Dining area"],
  "State sports meet": ["Stadium gate A", "Track and field", "Athlete village", "Medical post"]
};
const TEAM = {"Medical":"Medical team","Crowd surge":"Crowd control","Fire or safety":"Fire and safety","Lost child or person":"Help desk","Vendor or supply":"Logistics","Venue fault":"Venue crew"};
const NEXT = {reported:["dispatched","Dispatch team"], dispatched:["onscene","Mark on scene"], onscene:["resolved","Mark resolved"]};
const LABEL = {reported:"Reported", dispatched:"Dispatched", onscene:"On scene", resolved:"Resolved"};
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clock = t => new Date(t).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit", second:"2-digit"});
let incidents = [], filter = "all", seq = 0;

function add(o, ago = 0){ const t = Date.now() - ago * 1000; incidents.unshift({id:++seq, ev:$("ev").value, ...o, status:"reported", t, tDispatch:null}); }
function advance(id){
  const i = incidents.find(x => x.id === id), n = NEXT[i.status]; if(!n) return;
  i.status = n[0]; if(n[0] === "dispatched") i.tDispatch = Date.now(); render();
}
function render(){
  const list = incidents.filter(i => i.ev === $("ev").value);
  const open = list.filter(i => i.status !== "resolved"), done = list.filter(i => i.status === "resolved"), d = list.filter(i => i.tDispatch);
  $("s-open").textContent = open.length; $("s-done").textContent = done.length;
  $("s-avg").textContent = d.length ? Math.round(d.reduce((a,i) => a + (i.tDispatch - i.t), 0) / d.length / 1000) + " s" : "–";
  const q = $("q").value.trim().toLowerCase();
  const shown = list.filter(i => (!q || (i.type + " " + i.zone + " " + i.desc).toLowerCase().includes(q)) && (filter === "all" || (filter === "open" && i.status !== "resolved") || (filter === "done" && i.status === "resolved") || (filter === "high" && i.sev === "high")));
  $("board").innerHTML = shown.length ? shown.map(i => {
    const n = NEXT[i.status];
    return `<article class="inc ${i.sev} ${i.status === "resolved" ? "done" : ""}">
      <div class="row"><span>${esc(i.type)} · ${esc(i.zone)}</span><span>${LABEL[i.status]}</span></div>
      <p style="margin:.3rem 0">${esc(i.desc)}</p>
      <small>Routed to ${TEAM[i.type]} · reported ${clock(i.t)}${i.tDispatch ? " · dispatched " + clock(i.tDispatch) : ""}${i.status !== "resolved" ? ` · <b class="wait" data-t="${i.t}"></b>` : ""}</small>
      ${n ? `<button type="button" data-id="${i.id}">${n[1]}</button>` : ""}</article>`;
  }).join("") : `<p class="empty">No incidents match this filter. Report one using the form to see it routed here.</p>`;
}
$("ev").innerHTML = Object.keys(EVENTS).map(k => `<option>${k}</option>`).join("");
function zones(){ $("zone").innerHTML = EVENTS[$("ev").value].map(z => `<option>${z}</option>`).join(""); }
$("ev").addEventListener("change", () => { zones(); render(); });
$("form").addEventListener("submit", e => {
  e.preventDefault();
  const type = $("type").value, desc = $("desc").value.trim();
  $("e-type").textContent = type ? "" : "Choose what kind of incident this is.";
  $("e-desc").textContent = desc.length >= 8 ? "" : "Describe what is happening in at least 8 characters so responders know what to expect.";
  if(!type || desc.length < 8) return;
  add({type, zone:$("zone").value, sev:$("sev").value, desc}); $("form").reset(); zones(); render();
});
document.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => {
  filter = c.dataset.f; document.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === c)); render();
}));
$("q").addEventListener("input", render);
$("board").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if(b) advance(+b.dataset.id); });
/* Seed incidents so the board opens with something to work on */
zones(); $("ev").value = "Rath Yatra, Puri";
add({type:"Crowd surge", zone:"Grand Road north", sev:"high", desc:"Crowd pushing at barricade near the chariot, people at the front are being squeezed"}, 150);
add({type:"Medical", zone:"Gundicha Temple", sev:"med", desc:"Elderly devotee feeling faint, needs water and a stretcher"}, 90);
add({type:"Vendor or supply", zone:"Parking, Chakratirtha", sev:"low", desc:"Water tanker waiting at gate, no one assigned to unload"}, 30);
advance(incidents[2].id); render();
function tick(){ document.querySelectorAll(".wait").forEach(el => { const s = Math.max(0, Math.floor((Date.now() - el.dataset.t) / 1000)); el.textContent = "waiting " + Math.floor(s / 60) + "m " + String(s % 60).padStart(2, "0") + "s"; }); }
setInterval(tick, 1000); tick();
