const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const ggT = (a, b) => (b ? ggT(b, a % b) : a);
const ensure = c => { if (!c) throw "retry"; };
const tryGen = gen => { for (let i = 0; i < 20000; i++) { try { return gen(); } catch (e) { if (e !== "retry") throw e; } } throw new Error("keine Aufgabe"); };
const num = n => (n < 0 ? "−" + (-n) : "" + n);
const dec = (x, d = 2) => { const s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace(".", ","); return s.startsWith("-") ? "−" + s.slice(1) : s; };
/* ===== Engine wie in der Q1-App: Erklärung + Vormachen / Selbst rechnen / Neue Aufgabe ===== */
let BX = [];
const fmtNum = x => Number.isInteger(x) ? num(x) : dec(x, 2).replace(/,?0+$/, "");
const B = (ans, o = {}) => { BX.push({ ans, tol: o.tol ?? (Number.isInteger(ans) ? 1e-9 : 6e-4), shown: o.shown ?? fmtNum(ans), w: o.w, z: o.z, s: o.s }); return "⟦" + (BX.length - 1) + "⟧"; };
const vecB = arr => vec(arr.map(x => B(x)));
/* Übungsaufgabe bauen: gen liefert { title, q, steps: [{ t, say, m, how, tips, choice }], done } */
const makeEx = gen => tryGen(() => { BX = []; const T = gen(); T.boxes = BX; return T; });

function startApp(APP) {
  const $ = id => document.getElementById(id);
  const stage = $("stage"), prog = $("progress"), prev = $("prev"), next = $("next"), playBtn = $("play");
  const steps = APP.steps, key = "q1anim-" + APP.key;
  const LINK = APP.target; /* nur Erklärung: Übungen liegen auf der Seite APP.target */
  if (LINK) APP.exercises = [() => ({ title: "", q: "", steps: [], done: "" })];
  let mode = "erkl", cur = 0, timer = null, task = null, solved = [], gi = Math.floor(Math.random() * APP.exercises.length);
  const newTask = () => { gi = (gi + 1) % APP.exercises.length; task = makeEx(APP.exercises[gi]); solved = []; cur = 0; };
  window.__task = () => task;

  /* ---------- Darstellung ---------- */
  const inputHTML = i => `<input class="box${task.boxes[i].w ? " w" : ""}${task.boxes[i].s ? " s" : ""}" data-i="${i}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ergebnis">`;
  const fill = (h, live) => (h || "").replace(/⟦(\d+)⟧/g, (_, i) => live ? inputHTML(+i) : `<span class="hl">${task.boxes[+i].shown}</span>`);
  const nSteps = () => task.steps.length;
  const isLive = j => mode === "ueben" && j === cur && !solved[j];

  function renderEx(animate) {
    const n = nSteps(), s = cur > 0 ? task.steps[cur - 1] : null;
    let head = cur === 0 ? `<p class="eyebrow">${mode === "vor" ? "Vormachen" : "Selbst rechnen"} · Aufgabe</p><h2>${task.title}</h2>`
      : `<p class="eyebrow">${mode === "vor" ? "Vormachen" : "Selbst rechnen"} · Schritt ${cur} von ${n}</p><h2>${s.t}</h2>${s.say ? `<p class="say">${s.say}</p>` : ""}`;
    let body = `<div class="exq">${task.q}</div><div class="exlist">`;
    task.steps.forEach((st, k) => {
      const j = k + 1; if (j > cur) return;
      const live = isLive(j), fresh = animate && j === cur ? " ani" : "";
      body += `<div class="exstep${j === cur ? " now" : ""}${fresh}" style="--d:.15s"><div class="exh"><span class="exn">${j}</span>${st.t}</div>` +
        (st.m && (j === cur || !st.short) ? `<div class="exm">${fill(st.m, live)}</div>` : "") +
        (st.short && j < cur ? `<div class="exshort">${st.short}</div>` : "") +
        (st.how && !live && j === cur ? `<div class="exhow">${fill(st.how, false)}</div>` : "") +
        (st.choice && !live && (j === cur || !st.short) ? `<div class="verdict ${st.choice.cls || "info"}">${st.choice.opts[st.choice.ans]}</div>` : "") + `</div>`;
    });
    body += `</div>`;
    if (mode === "ueben" && cur === 0) body += `<div class="actions"><button class="btn primary" id="go" type="button">Los geht's ▶</button></div>`;
    if (mode === "ueben" && cur > 0 && !solved[cur]) {
      const tl = s.tips && s.tips.length ? `<button class="link" id="tip" type="button" data-n="0">Tipp 1 anzeigen</button>` : "";
      if (s.choice) body += `<div class="actions"><div class="choices">${s.choice.opts.map((o, i) => `<button class="btn choice" data-c="${i}" type="button">${o}</button>`).join("")}</div>${tl}</div>`;
      else if (/⟦\d+⟧/.test(s.m || "")) body += `<div class="actions"><button class="btn primary" id="check" type="button">Prüfen</button>${tl}<button class="link" id="show" type="button">Lösung zeigen</button></div>`;
      else body += `<div class="actions"><button class="btn primary" id="go" type="button">Verstanden, weiter ▶</button></div>`;
      body += `<div id="tips"></div><div id="out"></div>`;
    }
    if (cur === n && (mode === "vor" || solved[n])) body += `<div class="fin-card${animate ? " ani" : ""}" style="--d:.4s"><h3>${mode === "ueben" ? "Super, geschafft! 🎉" : "Fertig!"}</h3>${task.done}
      <div class="actions"><button class="btn primary" id="again2" type="button">🎲 Neue Aufgabe</button>${mode === "vor" ? `<button class="btn ghost" id="toUeben" type="button">✏️ Jetzt selbst rechnen</button>` : ""}</div></div>`;
    stage.innerHTML = head + body;
    prog.innerHTML = Array.from({ length: n + 1 }, (_, i) => `<button type="button" data-go="${i}" ${i === cur ? 'aria-current="step"' : ""} class="${i < cur ? "done" : ""}" ${mode === "ueben" ? "disabled" : ""}>${i === 0 ? "▶" : i}</button>`).join("");
    if (animate && cur > 0) setTimeout(() => { const el = stage.querySelector(".exstep.now"); if (el) { const r = el.getBoundingClientRect(); const over = r.bottom - window.innerHeight + 140; if (over > 0) window.scrollBy({ top: over, behavior: "smooth" }); } }, 100);
    const first = stage.querySelector("input.box"); if (first && animate && mode === "ueben") setTimeout(() => first.focus({ preventScroll: true }), 500);
  }
  function renderErkl(animate) {
    const s = steps[cur];
    stage.innerHTML = `<p class="eyebrow">${s.eyebrow}</p><h2>${s.title}</h2>${s.html()}<button class="replay" type="button" id="again">Animation nochmal abspielen</button>` +
      (cur === steps.length - 1 ? (LINK ? `<div class="actions"><a class="btn primary" href="${LINK}#vor" style="text-decoration:none">👀 Beispiel vormachen lassen</a><a class="btn ghost" href="${LINK}#ueben" style="text-decoration:none">✏️ Selbst rechnen</a></div>`
        : `<div class="actions"><button class="btn primary" id="toVor" type="button">👀 Beispiel vormachen lassen</button><button class="btn ghost" id="toUeben" type="button">✏️ Selbst rechnen</button></div>`) : "");
    prog.innerHTML = steps.map((_, i) => `<button type="button" data-go="${i}" ${i === cur ? 'aria-current="step"' : ""} class="${i < cur ? "done" : ""}" aria-label="Schritt ${i + 1}">${i + 1}</button>`).join("");
    try { localStorage.setItem(key, cur); } catch (e) {}
  }
  function render(animate = true) {
    stage.className = animate ? "anim" : "";
    document.querySelectorAll("#modes [data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === mode));
    $("controls").style.display = mode === "ueben" ? "none" : "";
    const last = mode === "erkl" ? steps.length - 1 : nSteps();
    prev.disabled = cur === 0;
    next.textContent = cur === last ? (mode === "erkl" ? "Von vorne" : "Neue Aufgabe") : "Weiter";
    if (mode === "erkl") renderErkl(animate); else renderEx(animate);
  }
  function setMode(m, fresh) { stopPlay(); if (m !== "erkl" && (fresh || mode === "erkl" || !task || (m === "ueben" && mode === "vor"))) newTask(); if (m === "ueben" && mode === "vor") { solved = []; } mode = m; cur = m === "ueben" ? 1 : 0; render(); $("card").scrollIntoView({ block: "start", behavior: "smooth" }); }
  function go(i) {
    const last = mode === "erkl" ? steps.length - 1 : nSteps();
    if (i > last) { if (mode === "erkl") i = 0; else { newTask(); i = 0; } }
    cur = Math.max(0, i); render();
  }

  /* ---------- Prüfen ---------- */
  function parse(s) {
    s = s.replace(/[−–]/g, "-").replace(/[\s\u202F]+/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".").replace(/°$/, "");
    if (s === "") return null;
    let m = s.match(/^([+-]?)(\d+(?:\.\d+)?|\.\d+)(?:\/(\d+(?:\.\d+)?))?$/);
    if (!m) { m = s.match(/^\((-?\d+(?:\.\d+)?)\)$/); return m ? Number(m[1]) : NaN; }
    const v = Number(m[2]) / (m[3] ? Number(m[3]) : 1);
    return m[1] === "-" ? -v : v;
  }
  function advance() { if (cur < nSteps()) { cur++; render(); } else render(false); }
  function check() {
    let empty = 0, wrong = 0;
    stage.querySelectorAll("input.box").forEach(inp => {
      inp.classList.remove("ok", "bad"); const b = task.boxes[+inp.dataset.i]; let v = parse(inp.value); if (v === null && b.z) v = 0; if (v === null) { empty++; return; }
      const ok = !isNaN(v) && Math.abs(v - b.ans) <= b.tol;
      inp.classList.add(ok ? "ok" : "bad"); if (!ok) wrong++;
    });
    const out = $("out");
    if (!wrong && !empty) { out.innerHTML = `<div class="fb ok">Richtig! ✓</div>`; solved[cur] = true; setTimeout(advance, 800); }
    else if (wrong) out.innerHTML = `<div class="fb no">Die orangen Kästchen stimmen noch nicht. Rechne noch einmal nach oder schau dir einen Tipp an.</div>`;
    else out.innerHTML = `<div class="fb no">Bisher alles richtig. Fülle noch die leeren Kästchen aus.</div>`;
  }
  function choose(btn) {
    const s = task.steps[cur - 1], i = +btn.dataset.c;
    if (i === s.choice.ans) { btn.classList.add("right"); stage.querySelectorAll(".choice").forEach(b => b.disabled = true); $("out").innerHTML = `<div class="fb ok">Richtig! ✓</div>`; solved[cur] = true; setTimeout(advance, 800); }
    else { btn.classList.add("wrong"); $("out").innerHTML = `<div class="fb no">${s.choice.why || "Das stimmt noch nicht. Schau dir den Tipp an."}</div>`; }
  }
  function showTip(btn) {
    const t = task.steps[cur - 1].tips, n = +btn.dataset.n; if (n >= t.length) return;
    $("tips").insertAdjacentHTML("beforeend", `<div class="hint">💡 <b>Tipp ${n + 1}:</b> ${fill(t[n], false)}</div>`);
    btn.dataset.n = n + 1; if (n + 1 >= t.length) { btn.textContent = "Alle Tipps angezeigt"; btn.disabled = true; } else btn.textContent = `Tipp ${n + 2} anzeigen`;
  }

  /* ---------- Abspielen ---------- */
  function schedule() {
    clearTimeout(timer);
    const last = mode === "erkl" ? steps.length - 1 : nSteps();
    if (cur >= last) { timer = setTimeout(stopPlay, 100); return; }
    const d = mode === "erkl" ? (steps[cur].dur || 10000) : 6500;
    timer = setTimeout(() => { go(cur + 1); schedule(); }, d);
  }
  function startPlay() { const last = mode === "erkl" ? steps.length - 1 : nSteps(); if (cur >= last) { if (mode === "vor") newTask(); cur = 0; } playBtn.textContent = "⏸ Pause"; playBtn.setAttribute("aria-pressed", "true"); render(); schedule(); }
  function stopPlay() { clearTimeout(timer); timer = null; playBtn.textContent = "▶ Automatisch abspielen"; playBtn.setAttribute("aria-pressed", "false"); }

  playBtn.addEventListener("click", () => (timer ? stopPlay() : startPlay()));
  prev.addEventListener("click", () => { stopPlay(); cur > 0 && go(cur - 1); });
  next.addEventListener("click", () => { stopPlay(); go(cur + 1); });
  prog.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b && !b.disabled) { stopPlay(); go(+b.dataset.go); } });
  if (!LINK) $("modes").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    if (b.id === "newTask") { stopPlay(); if (mode === "erkl") mode = "ueben"; newTask(); cur = mode === "ueben" ? 1 : 0; render(); } else setMode(b.dataset.mode); });
  stage.addEventListener("click", e => {
    const id = e.target.id;
    if (id === "again") { stage.className = ""; void stage.offsetWidth; stage.className = "anim"; }
    if (id === "toVor") setMode("vor");
    if (id === "toUeben") setMode("ueben", mode === "vor");
    if (id === "again2") { newTask(); cur = mode === "ueben" ? 1 : 0; render(); }
    if (id === "go") { solved[cur] = true; advance(); }
    if (id === "check") check();
    if (id === "show") { solved[cur] = true; render(false); setTimeout(advance, 1600); }
    if (id === "tip") showTip(e.target);
    const c = e.target.closest(".choice"); if (c && !c.disabled) choose(c);
  });
  stage.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("input.box")) check(); });
  document.addEventListener("keydown", e => {
    if (e.target.matches("input, select") || mode === "ueben") return;
    if (e.key === "ArrowRight") next.click();
    if (e.key === "ArrowLeft" && cur > 0) prev.click();
  });
  try { const s0 = parseInt(localStorage.getItem(key), 10); if (s0 >= 0 && s0 < steps.length) cur = s0; } catch (e) {}
  render();
}

