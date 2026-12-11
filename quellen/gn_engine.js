let TASKS = makeTasks();
// Ungefährer Notenschlüssel (wie im Gelingensnachweis Mathe 7)
const BANDS = [
  { n: 1, g: "sehr gut", min: 85 },
  { n: 2, g: "gut", min: 69 },
  { n: 3, g: "befriedigend", min: 53 },
  { n: 4, g: "ausreichend", min: 37.5 },
  { n: 5, g: "mangelhaft", min: 19 },
  { n: 6, g: "ungenügend", min: 0 }
];
const PER_ITEM = 2;
const NEXT_HINT = /Mindest/.test(document.title) ? "Probiere jetzt den Gelingensnachweis im Regelstandard." : "Probiere zur Übung noch Aufgaben aus dem Expertenstandard.";
const newSt = () => TASKS.map(() => ({ tips: 0, tries: 0, solShown: false, solved: false, vals: {}, pts: null, first: null, pend: {}, kzTry: {}, cap: 2 }));
const S = { cur: -1, name: "", st: newSt(), end: 0, timerId: null, timeUp: false };
const stage = document.getElementById("stage"), prog = document.getElementById("progress"), ctr = document.getElementById("controls");
const prevB = document.getElementById("prev"), nextB = document.getElementById("next");
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const num = (s) => { s = String(s || "").trim().replace(/[\s\u202F]+/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."); return s === "" || isNaN(+s) ? null : +s; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sum = (a) => a.reduce((x, y) => x + y, 0);
const maxOf = (i) => TASKS[i].items.length * PER_ITEM;
const ptsOf = (i) => (S.st[i].pts ? sum(S.st[i].pts) : 0);
const MAX = TASKS.reduce((s, t) => s + t.items.length * PER_ITEM, 0);
const fmtPct = (p) => String(Math.round(p * 10) / 10).replace(".", ",");

function startTimer() {
  S.end = Date.now() + MIN * 60 * 1000;
  document.getElementById("timer").hidden = false;
  const tick = () => {
    const left = Math.max(0, S.end - Date.now()), m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000);
    document.getElementById("clock").textContent = `${m}:${String(s).padStart(2, "0")}`;
    document.getElementById("timer").classList.toggle("low", left < 3 * 60000);
    if (left === 0 && !S.timeUp) { S.timeUp = true; clearInterval(S.timerId); if (S.cur >= 0 && S.cur < TASKS.length) render(); }
  };
  tick(); S.timerId = setInterval(tick, 1000);
}

function renderStart() {
  prog.hidden = true; ctr.hidden = true;
  stage.innerHTML = `
    <p class="eyebrow">Selbstständige Überprüfung · ca. ${MIN} Minuten</p>
    <h2>Kannst du addieren und subtrahieren?</h2>
    <p class="lead">Hier prüfst du selbst, ob du die Teilziele des Materialpakets „Rechnen“ schon sicher kannst. Es gibt ${TASKS.length} Aufgaben und insgesamt <b>${MAX} Punkte</b>.</p>
    <ol class="rules">
      <li>Lege dein <b>Heft</b> und einen <b>Stift</b> bereit. Rechne jede Aufgabe zuerst im Heft.</li>
      <li>Trage dein Ergebnis in die Kästchen ein. Bei manchen Aufgaben <b>wählst du die richtige Antwort aus</b>.</li>
      <li>Drücke <b>„Prüfen“</b>. <b>Gezählt wird nur dein erstes Prüfen.</b> Jede Teilaufgabe gibt bis zu 2 Punkte:
        richtig = 2 Punkte, falsch = 0 Punkte.</li>
      <li>Danach darfst du weiter üben: nochmal rechnen, <b>Tipps</b> ansehen, Lösung ansehen. Ein Tipp <b>vor</b> dem ersten Prüfen kostet Punkte (dann höchstens 1 Punkt pro Teilaufgabe).</li>
      <li>🎲 <b>Jedes Mal neue Aufgaben:</b> Bei jedem Start bekommst du andere Zahlen und Namen. Du kannst den Gelingensnachweis also so oft machen, wie du willst, und dich immer wieder überprüfen.</li>
      <li>Am Ende siehst du deine Punkte, eine <b>ungefähre Note</b> und ob du <b>bestanden</b> hättest (ab Note 4). Du siehst auch, was richtig und was falsch war. <b>Zeige die Auswertung deiner Lehrkraft.</b></li>
    </ol>
    <div class="legend">
      <span style="--c:var(--good)">volle Punkte</span>
      <span style="--c:var(--fill)">Teilpunkte</span>
      <span style="--c:var(--bad-bg);--b:var(--bad)">0 Punkte</span>
    </div>
    <label class="name">Dein Name <input id="nm" autocomplete="off" placeholder="Vorname" value="${esc(S.name)}"></label>
    <button class="btn go" id="go" type="button">Los geht's (die Zeit läuft)</button>`;
  document.getElementById("go").onclick = () => { S.name = document.getElementById("nm").value.trim(); startTimer(); go(0); };
}

function ansHTML(a, key, v) {
  const val = (k) => esc(v[key + k] ?? "");
  if (a.t === "sel") return `<select class="box sel" data-k="${key}v" aria-label="Antwort auswählen"><option value="">– wählen –</option>${a.opts.map((o) => `<option${v[key + "v"] === o ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
  if (a.t === "num") return `<input class="box wide" inputmode="numeric" data-k="${key}v" value="${val("v")}" aria-label="Ergebnis"> <span class="unit">${a.unit || ""}</span>`;
  return `<span class="ans"><input class="box n" inputmode="numeric" data-k="${key}n" value="${val("n")}" aria-label="Zähler"><span class="barline"></span><input class="box d" inputmode="numeric" data-k="${key}d" value="${val("d")}" aria-label="Nenner"></span>${a.unit ? ` <span class="unit">${a.unit}</span>` : ""}${a.after ? ` <span class="math">${a.after}</span>` : ""}`;
}

function dotClass(i) {
  const st = S.st[i];
  if (st.pts === null) return st.solShown ? "sol" : "";
  const p = ptsOf(i);
  return p === maxOf(i) ? "ok1" : p > 0 ? "help" : "sol";
}

function renderProgress() {
  prog.hidden = false;
  prog.innerHTML = TASKS.map((t, i) => `<button type="button" data-i="${i}" class="${dotClass(i)}" ${i === S.cur ? 'aria-current="step"' : ""} aria-label="Aufgabe ${i + 1}">${i + 1}</button>`).join("")
    + `<button type="button" data-i="${TASKS.length}" ${S.cur === TASKS.length ? 'aria-current="step"' : ""} aria-label="Auswertung" style="width:auto;padding:0 10px;border-radius:16px">Auswertung</button>`;
  prog.querySelectorAll("button").forEach((b) => b.onclick = () => go(+b.dataset.i));
}

function render() {
  if (S.cur === TASKS.length) return renderEnd();
  const t = TASKS[S.cur], st = S.st[S.cur], locked = st.solved || st.solShown;
  renderProgress(); ctr.hidden = false;
  prevB.disabled = S.cur === 0;
  nextB.textContent = S.cur === TASKS.length - 1 ? "Zur Auswertung" : "Weiter";
  const letters = "abc";
  stage.innerHTML = `
    ${S.timeUp ? `<div class="timeup">⏰ Die ${MIN} Minuten sind um. Mach diese Aufgabe fertig und geh dann zur Auswertung.</div>` : ""}
    <p class="eyebrow">Aufgabe ${S.cur + 1} von ${TASKS.length} · ${TZ[t.tz].rep ? "Wiederholung" : "Teilziel " + (t.tz + 1)} · ${maxOf(S.cur)} Punkte</p>
    <h2>${t.title}</h2>
    <p class="lead">${t.lead}</p>
    ${t.story ? `<div class="story">${t.story}</div>` : ""}
    <div class="items">
      ${itemsHTML(t, st)}
    </div>
    <div class="actions">
      <button class="btn primary" id="chk" type="button" ${locked ? "disabled" : ""}>${st.pts === null ? "Prüfen" : "Nochmal prüfen"}</button>
      <button class="link" id="tip" type="button" ${locked || st.tips >= t.tips.length ? "disabled" : ""}>${st.tips >= t.tips.length ? "Alle Tipps angezeigt" : `Tipp ${st.tips + 1} anzeigen`}</button>
      ${!locked && (st.tips >= t.tips.length || st.tries >= 2) ? `<button class="link" id="showsol" type="button">Lösung ansehen</button>` : ""}
    </div>
    ${st.pts === null && !locked ? `<p class="cap">Gezählt wird dein erstes Prüfen.${st.tips > 0 ? " Du hast schon einen Tipp genommen: höchstens 1 Punkt pro Teilaufgabe." : ""}</p>` : ""}
    <div id="fb">${st.pts !== null && !locked ? `<div class="fb pts">Deine Punkte für diese Aufgabe: <b>${ptsOf(S.cur)} von ${maxOf(S.cur)}</b>. Jetzt kannst du in Ruhe weiter üben.</div>` : ""}</div>
    <div class="tips">${t.tips.slice(0, st.tips).map((h, k) => `<div class="hint">💡 <b>Tipp ${k + 1}:</b> ${h}</div>`).join("")}</div>
    ${st.solShown ? solHTML(t) : ""}`;
  stage.querySelectorAll("input, select").forEach((inp) => {
    if (locked) inp.disabled = true;
    inp.oninput = inp.onchange = () => { st.vals[inp.dataset.k] = inp.value; };
    inp.onkeydown = (e) => { if (e.key === "Enter") check(); };
  });
  stage.querySelectorAll(".item.kz.done input").forEach((inp) => { inp.disabled = true; });
  if (locked) { if (st.solved) { markItems(true); const ko = {}; Object.keys(st.pend).forEach((j) => { ko[j] = "ok"; }); markKz(ko); } showDone(); }
  document.getElementById("chk").onclick = check;
  document.getElementById("tip").onclick = () => { st.tips++; render(); const h = stage.querySelectorAll(".hint"); h[h.length - 1]?.classList.add("pop"); };
  const ss = document.getElementById("showsol");
  if (ss) ss.onclick = () => {
    if (st.pts === null) { st.pts = t.items.map(() => 0); st.first = t.items.map(() => null); }
    st.solShown = true; render();
  };
  if (!locked) stage.querySelector("input")?.focus({ preventScroll: true });
}

// Teilantworten mit cont:true stehen in derselben Zeile wie die vorige (z. B. erst ungekürzt, dann gekürzt)
function rowsOf(t) {
  const rows = [];
  t.items.forEach((it, j) => { if (it.cont && rows.length) rows[rows.length - 1].push(j); else rows.push([j]); });
  return rows;
}
function itemsHTML(t, st) {
  const rows = rowsOf(t), letters = "abc";
  return rows.map((r, ri) => `<div class="item${r.some((j) => t.items[j].cap) ? " hascap" : ""}" id="row${ri}">${rows.length > 1 ? `<span class="lbl">${letters[ri]})</span>` : ""}${r.map((j, k) => {
    const it = t.items[j];
    return (k ? ` <span class="math"><span class="op">${it.sep || "="}</span></span> ` : `${it.q} `)
      + `<span class="aw" id="it${j}">${ansHTML(it.a, "i" + j, st.vals)}${it.cap ? `<span class="awcap">${it.cap}</span>` : ""}</span>`;
  }).join("")}</div>${r.filter((j) => st.pend[j]).map((j) => kzHTML(t, st, j)).join("")}`).join("");
}
// Kürz-Zeile: das eigene, noch nicht vollständig gekürzte Ergebnis wird übernommen und weiter gekürzt
// Es können mehrere Kürz-Zeilen nacheinander entstehen, bis vollständig gekürzt ist.
function kzHTML(t, st, j) {
  const steps = st.pend[j], u = t.items[j].a.unit, last = steps.length - 1;
  return steps.map((pv, s) => `<div class="item kz${s < last ? " done" : ""}" id="kzrow${j}_${s}"><span class="kzt">✂️ Kürze weiter:</span> <span class="math">${F(pv.n, pv.d)} <span class="op">=</span></span> <span class="aw" id="kw${j}_${s}">${ansHTML({ t: "frac", unit: u }, `k${j}_${s}`, st.vals)}</span></div>`).join("");
}

function solHTML(t) {
  return `<div class="sol"><h3>So geht's, Schritt für Schritt</h3><ol class="steps">${t.sol.map((s, k) => `<li style="--k:${k}"><span class="num">${k + 1}</span><span class="txt">${s[0]}</span>${s[1].startsWith("<span class=\"math") ? s[1] : `<span>${s[1]}</span>`}</li>`).join("")}</ol></div>`;
}

function judge(a, v, key) {
  if (a.t === "sel") { const x = v[key + "v"] || ""; return x === "" ? "empty" : x === a.v ? "ok" : "wrong"; }
  if (a.t === "num") { const x = num(v[key + "v"]); return x === null ? "empty" : Math.abs(x - a.v) < 1e-9 ? "ok" : "wrong"; }
  const n = num(v[key + "n"]); let d = num(v[key + "d"]);
  if (a.int && n !== null && d === null) d = 1;
  if (n === null || d === null) return "empty";
  if (d === 0 || !Number.isInteger(n) || !Number.isInteger(d)) return "wrong";
  if (n * a.d !== d * a.n) return "wrong";
  if (a.raw) return n === a.n && d === a.d ? "ok" : "notraw";
  return gcd(n, d) === 1 ? "ok" : "kuerzen";
}

function fmtAns(a, v, key) {
  if (a.t === "sel") { const x = v[key + "v"] || ""; return x === "" ? "–" : esc(x); }
  if (a.t === "num") { const x = String(v[key + "v"] ?? "").trim(); return x === "" ? "–" : `${esc(x)} ${a.unit || ""}`; }
  const n = String(v[key + "n"] ?? "").trim(), d = String(v[key + "d"] ?? "").trim();
  if (n === "" && d === "") return "–";
  return (d === "" ? esc(n) : F(esc(n), esc(d))) + (a.unit ? " " + a.unit : "");
}
function fmtSol(a) {
  if (a.t === "sel") return esc(a.v);
  if (a.t === "num") return `${fz(a.v)} ${a.unit || ""}`;
  if (a.int && !a.raw) return String(a.n / a.d);
  return F(a.n, a.d) + (a.int ? ` = ${a.n / a.d}` : "") + (a.unit ? " " + a.unit : "");
}

function markItems(allOk, res) {
  const t = TASKS[S.cur];
  t.items.forEach((it, j) => {
    const el = document.getElementById("it" + j);
    el.classList.remove("ok", "no");
    if (allOk || res[j] === "ok") el.classList.add("ok"); else if (res[j] !== "empty") el.classList.add("no");
  });
  rowsOf(t).forEach((r, ri) => {
    const row = document.getElementById("row" + ri);
    row.classList.remove("ok", "no");
    if (allOk || r.every((j) => res[j] === "ok")) row.classList.add("ok");
    else if (r.some((j) => res[j] !== "ok" && res[j] !== "empty")) row.classList.add("no");
  });
}

function showDone() {
  const st = S.st[S.cur], p = ptsOf(S.cur), m = maxOf(S.cur);
  let txt;
  if (st.solved && p === m) txt = `Super! Alles richtig. 🎉 <b>${p} von ${m} Punkten.</b>`;
  else if (st.solved) txt = `Richtig! Jetzt hast du es geschafft. 👍 Beim ersten Prüfen gab es <b>${p} von ${m} Punkten</b>.`;
  else txt = `Schau dir die Lösung genau an und schreibe sie ins Heft. Punkte: <b>${p} von ${m}</b>.`;
  document.getElementById("fb").innerHTML = `<div class="fb ${st.solved ? "ok" : "no"} pop">${txt}</div>`;
}

function markKz(kres) {
  const st = S.st[S.cur];
  Object.keys(kres).forEach((j) => {
    const s = st.pend[j].length - 1;
    const el = document.getElementById(`kw${j}_${s}`), row = document.getElementById(`kzrow${j}_${s}`);
    if (!el) return;
    el.classList.remove("ok", "no"); row.classList.remove("ok", "no");
    if (kres[j] === "ok") { el.classList.add("ok"); row.classList.add("ok"); } else if (kres[j] !== "empty") { el.classList.add("no"); row.classList.add("no"); }
  });
}

function check() {
  const t = TASKS[S.cur], st = S.st[S.cur];
  const res = t.items.map((it, j) => judge(it.a, st.vals, "i" + j));
  // Kürz-Zeilen, die schon vor diesem Prüfen da waren
  const kres = {}, kkey = (j) => `k${j}_${st.pend[j].length - 1}`;
  Object.keys(st.pend).forEach((j) => { if (res[j] !== "ok") kres[j] = judge(t.items[j].a, st.vals, kkey(j)); });
  if (res.some((r) => r === "empty") || Object.values(kres).some((r) => r === "empty")) {
    markItems(false, res); markKz(kres);
    document.getElementById("fb").innerHTML = `<div class="fb no pop">Fülle zuerst alle Kästchen aus.</div>`; return;
  }
  st.tries++;
  let first = false, newKz = false;
  if (st.pts === null) {
    first = true;
    st.cap = st.tips > 0 ? 1 : 2;
    st.pts = res.map((r) => (r === "ok" ? st.cap : r === "kuerzen" || r === "notraw" ? 1 : 0));
    st.first = t.items.map((it, j) => ({ txt: fmtAns(it.a, st.vals, "i" + j), r: res[j] }));
  }
  // Richtiges, aber nicht vollständig gekürztes Ergebnis: in eine neue Zeile übernehmen
  let moreKz = false;
  t.items.forEach((it, j) => {
    if (res[j] === "kuerzen" && !st.pend[j]) {
      st.pend[j] = [{ n: num(st.vals["i" + j + "n"]), d: num(st.vals["i" + j + "d"]) ?? 1 }];
      newKz = true;
    }
  });
  // Kürz-Zeilen auswerten: noch nicht fertig gekürzt → nächste Zeile; falsch gekürzt → keine volle Punktzahl mehr
  Object.keys(kres).forEach((j) => {
    const fromFirst = st.first[j] && st.first[j].r === "kuerzen";
    if (kres[j] === "wrong") st.kzTry[j] = "bad";
    if (kres[j] === "kuerzen") {
      const k = kkey(j);
      st.pend[j].push({ n: num(st.vals[k + "n"]), d: num(st.vals[k + "d"]) });
      moreKz = true;
    }
    if (kres[j] === "ok" && fromFirst && st.kzTry[j] !== "bad") st.pts[j] = st.cap;
  });
  const eff = res.map((r, j) => (r === "ok" || kres[j] === "ok" ? "ok" : r));
  if (eff.every((r) => r === "ok")) { st.solved = true; render(); return; }
  render();
  markItems(false, eff); markKz(kres);
  let msg;
  const rawStep = t.items.some((it, j) => res[j] === "notraw" && it.a.step);
  if (newKz) msg = "Dein Ergebnis stimmt! ✂️ <b>Hier kannst du aber noch weiter kürzen.</b> Dein Ergebnis steht in der neuen Zeile darunter. Kürze dort weiter.";
  else if (moreKz) msg = "Gut, schon weiter gekürzt! ✂️ <b>Das kannst du aber noch weiter kürzen.</b> Dein Ergebnis steht in der nächsten Zeile. Kürze dort weiter, bis es nicht mehr geht.";
  else if (Object.values(kres).includes("wrong")) msg = "Beim Kürzen ist etwas schiefgegangen. Teile <b>Zähler und Nenner durch dieselbe Zahl</b>.";
  else if (res.includes("kuerzen")) msg = "Fast! Dein Ergebnis stimmt. <b>Hier kannst du aber noch weiter kürzen.</b> Kürze so lange, bis es nicht mehr geht.";
  else if (rawStep) msg = "Der Wert stimmt. Im <b>ersten Kästchen</b> soll aber das Ergebnis <b>noch ohne Kürzen</b> stehen. Gekürzt wird erst im zweiten Kästchen.";
  else if (t.items.some((it, j) => res[j] === "notraw" && it.a.ext)) msg = "Der Wert stimmt, aber du sollst genau auf den <b>angegebenen Nenner</b> erweitern. Nimm Zähler und Nenner mit derselben Zahl mal.";
  else if (res.includes("notraw")) msg = "Der Wert stimmt, aber beim Kehrwert sollst du nur <b>Zähler und Nenner tauschen</b>.";
  else msg = "Die orange markierten Ergebnisse stimmen noch nicht. Rechne im Heft nach oder hol dir einen Tipp.";
  const p = ptsOf(S.cur), m = maxOf(S.cur);
  const extra = newKz || moreKz ? `<br>Wenn du richtig bis zum Ende kürzt, bekommst du die volle Punktzahl.`
    : first ? `<br><b>Punkte: ${p} von ${m}.</b> Du kannst jetzt weiter üben, die Punkte bleiben so.` : `<br>Deine Punkte: ${p} von ${m}.`;
  document.getElementById("fb").innerHTML = `<div class="fb no pop">${msg}${extra}</div>`;
}

function bandOf(pct) { return BANDS.find((b) => pct >= b.min - 1e-9); }

function renderEnd() {
  renderProgress(); ctr.hidden = false; prevB.disabled = false; nextB.textContent = "Nochmal von vorn";
  clearInterval(S.timerId);
  const got = TASKS.reduce((s, t, i) => s + ptsOf(i), 0);
  const pct = got / MAX * 100, band = bandOf(pct), passed = band.n <= 4;
  const verdict = {
    1: "Sehr gut! Du kannst das Thema sicher. 🎉",
    2: "Gut! Du kannst fast alles. Schau dir deine Fehler unten noch einmal an.",
    3: "Befriedigend. Das Wichtigste sitzt. Mit etwas Übung wirst du noch besser.",
    4: "Ausreichend: knapp bestanden. Arbeite die markierten Teilziele noch einmal durch.",
    5: "Noch nicht bestanden. Wiederhole die markierten Teilziele und versuche es danach noch einmal.",
    6: "Noch nicht bestanden. Wiederhole die Inputs und Arbeitsblätter unten und versuche es danach noch einmal."
  }[band.n];
  // Notenschlüssel in Punkten
  const rows = BANDS.map((b, k) => {
    const lo = Math.ceil(b.min / 100 * MAX - 1e-9);
    const hi = k === 0 ? MAX : Math.ceil(BANDS[k - 1].min / 100 * MAX - 1e-9) - 1;
    return { b, lo, hi };
  });
  // Teilziele
  const perTZ = TZ.map((z, k) => {
    const idx = TASKS.map((t, i) => (t.tz === k ? i : -1)).filter((i) => i >= 0);
    const g = sum(idx.map(ptsOf)), m = sum(idx.map(maxOf));
    const open = idx.every((i) => S.st[i].pts === null);
    const q = g / m;
    const level = open ? "open" : q >= 0.85 ? "ok1" : q >= 0.5 ? "help" : "sol";
    return { z, idx, g, m, level };
  });
  const label = { ok1: "Kann ich sicher", help: "Fast sicher", sol: "Muss ich noch üben", open: "Nicht bearbeitet" };
  const todo = perTZ.filter((p) => p.level !== "ok1");
  const letters = "abc";
  const nrOf = (i, j) => { const rows = rowsOf(TASKS[i]); const ri = rows.findIndex((r) => r.includes(j)); return `${i + 1}${rows.length > 1 ? letters[ri] : ""}`; };
  // Rückmeldung pro Teilziel: was üben, mit Merkregel und Material
  const fbCards = todo.map((p, k) => {
    const wrong = [...new Set(p.idx.flatMap((i) => TASKS[i].items.map((it, j) => (S.st[i].pts && S.st[i].pts[j] < PER_ITEM) || !S.st[i].pts ? nrOf(i, j) : null).filter(Boolean)))];
    const rule = RULES[TZ.indexOf(p.z)] || "";
    return `<div class="tzcard ${p.level}" style="--k:${k}">
      <div class="tzhead"><span class="pill ${p.level}">${label[p.level]}</span><span class="tzpts">${p.g}/${p.m} Punkte</span></div>
      <b>${p.z.name}</b>
      ${wrong.length ? `<div class="cap">Noch nicht richtig: Aufgabe ${wrong.join(", ")}</div>` : ""}
      <div class="tzrule">📌 ${rule}</div>
      ${p.z.rep ? `<div class="tzdo">👉 Übe Kürzen und Erweitern im <b>${p.z.ab}</b>. Schau dir bei Fehlern die Merkregeln der anderen Teilziele noch einmal an.</div>` : (p.z.input ? `<div class="tzdo">👉 Schau dir den <b>${p.z.input}</b> an${p.z.app ? " (zuerst die Erklärseite in der Mathe-5-App mit „Vormachen“ und „Selbst rechnen“)" : ""} und übe danach im <b>${p.z.ab}</b>.</div>` : `<div class="tzdo">👉 Übe mit den <b>${p.z.ab}</b>.</div>`)}
    </div>`;
  }).join("");
  const kuerzFehler = TASKS.reduce((s, t, i) => s + (S.st[i].first || []).filter((f, j) => f && (f.r === "kuerzen" || (f.r === "notraw" && t.items[j].a.step))).length, 0);
  const strong = perTZ.filter((p) => p.level === "ok1");
  const ov = TASKS.map((t, i) => { const rows = rowsOf(t); return t.items.map((it, j) => {
    const ri = rows.findIndex((r) => r.includes(j));
    const st = S.st[i], f = st.first ? st.first[j] : null, p = st.pts ? st.pts[j] : 0;
    const sym = !st.pts ? "–" : p === PER_ITEM ? "✔" : p > 0 ? "◐" : "✘";
    const cls = !st.pts ? "open" : p === PER_ITEM ? "ok1" : p > 0 ? "help" : "sol";
    const note = !f ? (st.solShown ? "Lösung angesehen" : "nicht bearbeitet") : f.r === "kuerzen" ? (p === PER_ITEM ? "in der Kürz-Zeile richtig weitergekürzt" : "nicht vollständig gekürzt") : f.r === "notraw" ? (it.a.step ? "schon gekürzt" : it.a.ext ? "falscher Nenner" : "nicht getauscht") : st.tips && p === 1 && f.r === "ok" ? "mit Tipp" : "";
    const aufg = it.cont ? `<span class="cap">↳ ${it.cap || "gekürzt"}</span>`
      : (t.story ? t.title : it.q.replace(/<span class="op">=<\/span>\s*<\/span>$/, "</span>")) + (it.cap ? ` <div class="cap">${it.cap}</div>` : "");
    return `<tr class="${cls}"><td class="nr">${i + 1}${rows.length > 1 ? letters[ri] : ""}</td><td class="aufg">${aufg}</td><td>${f ? f.txt : "–"}${note ? `<div class="cap">${note}</div>` : ""}</td><td>${fmtSol(it.a)}</td><td class="pt"><span class="sym ${cls}">${sym}</span> ${p}/${PER_ITEM}</td></tr>`;
  }).join(""); }).join("");
  const usedMin = S.end ? Math.min(MIN, Math.round((MIN * 60000 - Math.max(0, S.end - Date.now())) / 60000)) : 0;
  stage.innerHTML = `
    <p class="eyebrow">Auswertung${S.name ? " von " + esc(S.name) : ""}</p>
    <div class="grade ${passed ? "pass" : "fail"} pop">
      <div class="gl"><span class="big">${got} / ${MAX}</span><span class="cap">Punkte · ${fmtPct(pct)} %</span></div>
      <div class="gr"><span class="note">${band.g} (${band.n})</span><span class="pf">${passed ? "✔ Bestanden" : "✘ Noch nicht bestanden"}</span></div>
    </div>
    <h2 style="margin-top:14px">${verdict}</h2>
    <span class="meter"><i id="mtr"></i></span>
    <p class="cap">Ungefähre Note nach einem üblichen Notenschlüssel. Bestanden ist ab Note 4 (ausreichend).</p>

    <h3 class="sub">${todo.length ? "Das solltest du dir noch einmal anschauen" : "Alle Teilziele sicher!"}</h3>
    ${todo.length ? `<div class="tzcards">${fbCards}</div>` : `<div class="todo"><b>Super!</b> Du kannst alle Teilziele sicher. ${NEXT_HINT}</div>`}
    ${kuerzFehler ? `<div class="todo">✂️ <b>Tipp zum Kürzen:</b> Bei ${kuerzFehler} ${kuerzFehler === 1 ? "Teilaufgabe" : "Teilaufgaben"} hat das Kürzen nicht gepasst. Teile Zähler und Nenner durch dieselbe Zahl. Probiere 2, 3, 5 … so lange, bis es nicht mehr geht.</div>` : ""}
    ${strong.length && todo.length ? `<div class="strong"><b>Das kannst du schon sicher:</b><ul>${strong.map((p) => `<li>✔ ${p.z.name}</li>`).join("")}</ul></div>` : ""}

    <h3 class="sub">Deine Aufgaben im Überblick</h3>
    <div class="tw"><table class="res ov">
      <thead><tr><th>Nr.</th><th>Aufgabe</th><th>Deine Antwort</th><th>Richtig ist</th><th>Punkte</th></tr></thead>
      <tbody>${ov}</tbody>
    </table></div>

    <h3 class="sub">Deine Teilziele</h3>
    <div class="tw"><table class="res">
      <thead><tr><th>Teilziel</th><th>Punkte</th><th>Ergebnis</th></tr></thead>
      <tbody>${perTZ.map((p) => `<tr><td>${p.z.name}</td><td>${p.g}/${p.m}</td><td><span class="pill ${p.level}">${label[p.level]}</span></td></tr>`).join("")}</tbody>
    </table></div>

    <h3 class="sub">Notenschlüssel</h3>
    <div class="tw"><table class="res key">
      <thead><tr><th>Note</th><th>Prozent</th><th>Punkte</th></tr></thead>
      <tbody>${rows.map((r) => `<tr class="${r.b.n === band.n ? "me" : ""}"><td>${r.b.g} (${r.b.n})</td><td>ab ${fmtPct(r.b.min)} %</td><td>${r.lo}–${r.hi}</td></tr>`).join("")}</tbody>
    </table></div>
    <p class="stamp">Bearbeitet am ${new Date().toLocaleDateString("de-DE")} · Zeit: ca. ${usedMin} min · Zeige diese Seite deiner Lehrkraft.</p>`;
  requestAnimationFrame(() => setTimeout(() => { const m = document.getElementById("mtr"); if (m) m.style.width = pct + "%"; }, 60));
}

function go(i) { S.cur = Math.max(0, Math.min(TASKS.length, i)); render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
prevB.onclick = () => go(S.cur - 1);
nextB.onclick = () => {
  if (S.cur === TASKS.length) { TASKS = makeTasks(); S.st = newSt(); S.timeUp = false; clearInterval(S.timerId); document.getElementById("timer").hidden = true; S.cur = -1; renderStart(); return; }
  go(S.cur + 1);
};
renderStart();
