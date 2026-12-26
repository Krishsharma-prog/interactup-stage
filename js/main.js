import { Booth, LENGTH } from "./booth.js";
import { advice } from "./analysis.js";
import { LINKS, TOPICS, CIRCLES, QUESTIONS, match, EVENTS, PARTNER, proposal } from "./data.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window: keep going without history */ } },
};
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelectorAll("[data-link]").forEach((a) => { a.href = LINKS[a.dataset.link]; a.target = "_blank"; a.rel = "noopener"; });

/* Stage: loaded after the page is readable. If it fails, the CSS backdrop stays. */
let stage = { energy() {}, aim() {} };
import("./stage.js").then(({ createStage }) => {
  stage = createStage($("#hall"), { still: calm });
  $("#hero").classList.add("lit");
  if (!calm) $("#hero").addEventListener("pointermove", (e) => {
    if (e.pointerType !== "touch") stage.aim((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  });
}).catch((e) => console.info("3D hall unavailable, showing the still backdrop.", e.message));

/* Booth */
let lang = store.get("iu.lang", "en"), topic = "", cheer = 0;
if (!TOPICS[lang]) lang = "en";
function nextTopic() {
  const pool = TOPICS[lang].filter((t) => t !== topic);
  topic = pool[Math.floor(Math.random() * pool.length)];
  $("#topic").textContent = topic; $("#topic").lang = lang;
}
function setLang(l) {
  lang = l; store.set("iu.lang", l);
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === l));
  nextTopic();
}
const booth = new Booth({
  onState(s, x = {}) {
    $("#booth").dataset.state = s;
    const busy = s !== "idle";
    $("#idle").hidden = busy || !$("#result").hidden; $("#busy").hidden = !busy;
    $("#note").textContent = x.error || "";
    if (s === "asking") { $("#clock").textContent = "…"; $("#say").textContent = "Allow the microphone to begin"; }
    if (s === "count") { $("#clock").textContent = x.left; $("#say").textContent = "Stay quiet while we measure the room"; if (x.left === 3) $("#stop").focus(); }
    if (s === "live") { $("#clock").textContent = x.left; if (x.left === LENGTH) $("#say").textContent = "Speak now"; if (x.left === 10) $("#say").textContent = "Ten seconds left. Bring it to a close."; }
    $("#stop").textContent = s === "live" ? "Finish early" : "Cancel";
    if (s !== "live") stage.energy(0.05);
  },
  onLevel(v) { stage.energy(0.06 + v); $("#meter i").style.transform = `scaleX(${v.toFixed(3)})`; },
  onDone(r) {
    clearTimeout(cheer);
    stage.energy(1.3); cheer = setTimeout(() => stage.energy(0.05), 3200);
    showResult(r);
    if (!r.timer && r.spoke >= 2) {
      const runs = store.get("iu.runs", []);
      runs.push({ d: new Date().toLocaleDateString("en-CA"), share: +r.share.toFixed(2), longest: +r.longest.toFixed(1), steady: +r.steadiness.toFixed(2) });
      store.set("iu.runs", runs.slice(-30));
    }
    drawRuns();
  },
});
function showResult(r) {
  const box = $("#result");
  box.hidden = false; $("#idle").hidden = true;
  if (r.timer) box.innerHTML = `<h3 tabindex="-1">You spoke for the full crowd</h3><p>The timer ran for ${Math.round(r.total)} seconds without the microphone, so there is nothing to measure. Use the mic next time to see your pauses.</p>`;
  else {
    const n = 60, step = r.samples.length / n, max = Math.max(...r.samples, 0.0001);
    const bars = Array.from({ length: n }, (_, i) => {
      const a = Math.floor(i * step), b = Math.max(a + 1, Math.floor((i + 1) * step));
      const h = Math.max(...r.samples.slice(a, b)) / max, on = r.on.slice(a, b).some(Boolean);
      return `<i class="${on ? "" : "gap"}" style="height:${Math.max(6, h * 100).toFixed(0)}%"></i>`;
    }).join("");
    box.innerHTML = `<h3 tabindex="-1">Here's how that went</h3>
      <div class="wave" role="img" aria-label="Your volume over ${Math.round(r.total)} seconds, with ${r.pauses.length} pauses">${bars}</div>
      <dl><div><dt>Time speaking</dt><dd>${Math.round(r.share * 100)}%</dd></div><div><dt>Longest pause</dt><dd>${r.longest.toFixed(1)}s</dd></div><div><dt>Steady volume</dt><dd>${Math.round(r.steadiness * 100)}%</dd></div></dl>
      <p>${esc(advice(r))}</p>`;
  }
  box.insertAdjacentHTML("beforeend", `<div class="row"><button class="btn dark" id="again">Try another topic</button><a class="btn line" href="#circles">Find a circle to practise with</a></div>`);
  $("#again").onclick = () => { box.hidden = true; $("#idle").hidden = false; nextTopic(); $("#mic").focus(); };
  box.querySelector("h3").focus({ preventScroll: true });
}
function drawRuns() {
  const runs = store.get("iu.runs", []);
  $("#runs").hidden = !runs.length;
  if (!runs.length) return;
  $("#runcount").textContent = `${runs.length} ${runs.length === 1 ? "talk" : "talks"} on ${new Set(runs.map((r) => r.d)).size === 1 ? "one day" : new Set(runs.map((r) => r.d)).size + " days"}`;
  $("#runbars").innerHTML = runs.slice(-14).map((r) => `<i style="height:${Math.max(8, r.share * 100)}%" title="${esc(r.d)}: speaking ${Math.round(r.share * 100)}% of the time"></i>`).join("");
}
document.querySelectorAll("[data-lang]").forEach((b) => (b.onclick = () => setLang(b.dataset.lang)));
$("#shuffle").onclick = nextTopic;
$("#mic").onclick = () => { $("#result").hidden = true; booth.start(true); };
$("#timer").onclick = () => { $("#result").hidden = true; booth.start(false); };
$("#stop").onclick = () => (booth.state === "live" ? booth.finish() : booth.cancel());
$("#forget").onclick = () => { store.set("iu.runs", []); drawRuns(); $("#mic").focus(); };
addEventListener("pagehide", () => booth.state !== "idle" && booth.cancel());
setLang(lang); drawRuns();

/* Circles */
const ans = { for: "student", want: "speak", how: "small" };
$("#quiz").innerHTML = QUESTIONS.map((q) => `<fieldset><legend>${q.q}</legend>${Object.entries(q.a).map(([k, v]) => `<label class="chip"><input type="radio" name="${q.id}" value="${k}" ${ans[q.id] === k ? "checked" : ""}><span>${v}</span></label>`).join("")}</fieldset>`).join("");
function drawMatch() {
  const [a, b, c] = match(ans);
  const why = [];
  if (a.want.includes(ans.want)) why.push("your goal");
  if (a.how.includes(ans.how)) why.push("the setting you like");
  $("#match").innerHTML = `<p class="small">Start here</p><h3>${esc(a.name)}</h3><p>${esc(a.what)}</p><p class="small">It fits ${why.join(" and ")}.</p>
    <a class="btn gold" href="${LINKS.site}" target="_blank" rel="noopener">Apply on interactup.in</a>
    <p class="also">Also worth a look: ${esc(b.name)}, ${esc(c.name)}</p>`;
}
$("#quiz").onchange = (e) => { ans[e.target.name] = e.target.value; drawMatch(); };
drawMatch();
let group = "All";
const groups = ["All", ...new Set(CIRCLES.map((c) => c.group))];
$("#filter").innerHTML = groups.map((g) => `<button class="tab" data-g="${g}">${g}</button>`).join("");
function drawCircles() {
  document.querySelectorAll("[data-g]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.g === group));
  $("#all").innerHTML = CIRCLES.filter((c) => group === "All" || c.group === group).map((c) => `<li><h4>${esc(c.name)}${c.paid ? ' <b class="paid">Paid</b>' : ""}</h4><p>${esc(c.what)}</p></li>`).join("");
}
$("#filter").onclick = (e) => { if (e.target.dataset.g) { group = e.target.dataset.g; drawCircles(); } };
drawCircles();

/* Competitions */
$("#events").innerHTML = EVENTS.map((e) => `<li><p class="kind">${esc(e.kind)}</p><h3>${esc(e.name)}</h3><p>${esc(e.what)}</p><p class="gain">${esc(e.gain)}</p></li>`).join("");

/* Partner documents */
let mode = "college", edited = false;
const picks = { college: ["Campus competitions", "Campus live projects"], company: ["Market and youth research"] }, cities = ["Mumbai"], text = { org: "", person: "" };
function drawForm() {
  const p = PARTNER[mode];
  document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === mode));
  const box = (name, v, on) => `<label class="chip"><input type="checkbox" name="${name}" value="${esc(v)}" ${on ? "checked" : ""}><span>${esc(v)}</span></label>`;
  $("#partner").innerHTML = `<h3>${p.title}</h3><p>${p.intro}</p>
    <label class="field">${p.org}<input id="org" value="${esc(text.org)}" autocomplete="organization" maxlength="80"></label>
    <label class="field">${p.person}<input id="person" value="${esc(text.person)}" autocomplete="name" maxlength="80"></label>
    <fieldset><legend>${p.pick}</legend>${Object.keys(p.options).map((o) => box("pick", o, picks[mode].includes(o))).join("")}</fieldset>
    ${p.cities ? `<fieldset><legend>Where?</legend>${p.cities.map((o) => box("city", o, cities.includes(o))).join("")}</fieldset>` : ""}`;
  drawLetter();
}
const drawLetter = () => { edited = false; $("#letter").value = proposal(mode, { ...text, picks: picks[mode], cities }); };
$("#partner").oninput = (e) => {
  const t = e.target;
  if (t.id === "org" || t.id === "person") text[t.id] = t.value;
  else { const a = t.name === "pick" ? picks[mode] : cities; t.checked ? a.push(t.value) : a.splice(a.indexOf(t.value), 1); }
  $("#told").textContent = edited ? "Your answers changed, so the letter was rewritten." : "";
  drawLetter();
};
$("#letter").oninput = () => { edited = true; };
document.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => { mode = b.dataset.mode; $("#told").textContent = ""; drawForm(); }));
document.querySelectorAll("[data-goto]").forEach((a) => a.addEventListener("click", () => { mode = a.dataset.goto; drawForm(); }));
$("#copy").onclick = async () => {
  try { await navigator.clipboard.writeText($("#letter").value); $("#told").textContent = "Copied."; }
  catch { $("#letter").select(); $("#told").textContent = "Press Ctrl+C to copy the selected text."; }
};
$("#share").onclick = () => open("https://wa.me/?text=" + encodeURIComponent($("#letter").value), "_blank", "noopener");
drawForm();

/* Menu on small screens */
$("#menu").onclick = () => { const o = $("#nav").classList.toggle("open"); $("#menu").setAttribute("aria-expanded", o); };
$("#nav").onclick = (e) => { if (e.target.closest("a")) { $("#nav").classList.remove("open"); $("#menu").setAttribute("aria-expanded", false); } };
