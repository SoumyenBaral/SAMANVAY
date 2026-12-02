const $ = id => document.getElementById(id);

/* ---------- Hero feed: gentle live rotation of sample events ---------- */
const sample = [["hi","Barricade breach, Grand Road north","Crowd control"],["ok","Lost child reunited at help desk","Help desk"],["","Water point refilled, Gundicha","Logistics"],["hi","Faint devotee, medical on the way","Medical team"],["ok","Sound check cleared, main stage","Venue crew"]];
let hf = [sample[0], sample[2], sample[1]], k = 3;
function heroRender(fresh){
  $("heroFeed").innerHTML = hf.map((r, i) => `<div class="fi ${fresh && i === 0 ? "new" : ""}"><span class="dot ${r[0]}" aria-hidden="true"></span><span>${r[1]}</span><small>${r[2]}</small></div>`).join("");
}
heroRender(false);
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
  setInterval(() => { hf.unshift(sample[k++ % sample.length]); hf = hf.slice(0, 3); heroRender(true); }, 4500);
}
