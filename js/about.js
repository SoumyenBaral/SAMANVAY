const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
$("cf").addEventListener("submit", e => {
  e.preventDefault();
  const n = $("n").value.trim(), m = $("m").value.trim(), t = $("t").value.trim();
  const okM = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);
  $("e-n").textContent = n.length >= 2 ? "" : "Enter your name so we know who to reply to.";
  $("e-m").textContent = okM ? "" : "Enter a valid email address, for example name@college.edu.";
  $("e-t").textContent = t.length >= 15 ? "" : "Write at least 15 characters about your event and what you need.";
  $("done").innerHTML = "";
  if(n.length < 2 || !okM || t.length < 15) return;
  $("done").innerHTML = `<p class="ok">Thank you, ${esc(n)}. Your message is ready to send. This demo does not deliver mail yet, so please write to us at the address on this page.</p>`;
  $("cf").reset();
});
