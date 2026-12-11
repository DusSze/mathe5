/* ===== Schriftlich rechnen: Karo-Raster, Rechnung Spalte für Spalte ===== */
const PVN = ["E", "Z", "H", "T", "ZT", "HT", "M"];
const NAME = ["Einer", "Zehner", "Hunderter", "Tausender", "Zehntausender", "Hunderttausender", "Millionen"];
/* Zahl mit schmalem Abstand ab 5 Stellen: 42 053 */
const fz = n => { const s = String(n); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : s; };
const say = (t, isNew = true) => `<p class="lead ${isNew ? "nw" : ""}">${t}</p>`;
const nw = (html, tag = "div", cls = "", k = 0) => `<${tag} class="nw ${cls}" style="--k:${k}">${html}</${tag}>`;
const op = s => `<span class="op">${s}</span>`;
const res = s => `<span class="res">${s}</span>`;

/* G: schriftliche Rechnung im Karo-Raster.
   nums: Zahlen (oben die erste), sign "+" oder "−".
   o.n Spalten · o.rows wie viele Zahlen zu sehen sind · o.ops Rechenzeichen zeigen · o.line Strich und Übertragszeile
   o.res / o.car: {Spalte: Inhalt}, Spalte 0 = Einer · o.cur: Spalte markieren · o.dbl: doppelt unterstrichen
   neu (bewegt sich): o.nwRow (Zeile), o.nwOp, o.nwLine, o.nwRes [Spalten], o.nwCar [Spalten], o.nwDbl
   o.left: Zahlen falsch linksbündig (nur für die Auswahl „Welche ist richtig?“) */
function G(nums, sign, o = {}) {
  const n = o.n || Math.max(...nums.map(x => String(x).length));
  const rows = nums.slice(0, o.rows ?? nums.length), ops = o.ops ?? true;
  const cur = c => (o.cur === c ? " cur" : "");
  const has = (arr, c) => (arr || []).includes(c);
  let h = `<span class="cg" style="--n:${n + 1}" role="img" aria-label="${nums.map(fz).join(` ${sign} `)}">`;
  if (o.head !== false) { h += `<span class="c hd"></span>`; for (let c = n - 1; c >= 0; c--) h += `<span class="c hd${cur(c)}">${PVN[c]}</span>`; }
  rows.forEach((x, r) => {
    const s = String(x), isNew = o.nwRow === r;
    h += `<span class="c sg${(o.nwOp && r > 0) || (isNew && ops) ? " nw" : ""}">${r > 0 && ops ? sign : ""}</span>`;
    for (let c = n - 1; c >= 0; c--) {
      const idx = o.left ? n - 1 - c : s.length - 1 - c;
      const d = idx >= 0 && idx < s.length ? s[idx] : "";
      h += `<span class="c${cur(c)}${isNew ? " nw" : ""}" style="--k:${n - 1 - c}">${d}</span>`;
    }
  });
  if (o.line) {
    h += `<span class="c car"></span>`;
    for (let c = n - 1; c >= 0; c--) { const v = o.car?.[c]; h += `<span class="c car${cur(c)}${has(o.nwCar, c) ? " nw" : ""}">${v ?? ""}</span>`; }
    const top = ` top${o.nwLine ? " nwl" : ""}${o.dbl ? " dbl" : ""}${o.nwDbl ? " nwd" : ""}`;
    h += `<span class="c${top}"></span>`;
    for (let c = n - 1; c >= 0; c--) { const v = o.res?.[c]; h += `<span class="c rs${top}${cur(c)}${has(o.nwRes, c) ? " nw" : ""}">${v ?? ""}</span>`; }
  }
  return h + `</span>`;
}

const zahl = len => rnd(10 ** (len - 1), 10 ** len - 1);
const dig = (x, c) => { const s = String(x); return c < s.length ? +s[s.length - 1 - c] : null; };

/* Rechnung Spalte für Spalte (eine Methode: Addition mit Übertrag, Subtraktion durch Ergänzen mit Übertrag) */
function calcAdd(nums) {
  const L = Math.max(...nums.map(x => String(x).length)), total = nums.reduce((a, b) => a + b, 0), cols = [];
  let cin = 0;
  for (let c = 0; c < L; c++) {
    const parts = nums.map(x => dig(x, c)).filter(d => d !== null), s = parts.reduce((a, b) => a + b, 0) + cin;
    cols.push({ c, parts, cin, s, d: s % 10, nc: Math.floor(s / 10) });
    cin = Math.floor(s / 10);
  }
  return { cols, result: total, n: String(total).length, lead: cin };
}
function calcSub(nums) {
  const [top, ...subs] = nums, L = String(top).length, result = top - subs.reduce((a, b) => a + b, 0), cols = [];
  let cin = 0;
  for (let c = 0; c < L; c++) {
    const parts = subs.map(x => dig(x, c)).filter(d => d !== null), b = parts.reduce((a, x) => a + x, 0) + cin, t = dig(top, c);
    const k = b <= t ? 0 : Math.ceil((b - t) / 10), target = t + 10 * k, d = target - b;
    cols.push({ c, parts, cin, b, t, k, target, d, nc: k, lead0: c >= String(result).length });
    cin = k;
  }
  return { cols, result, n: L };
}
const carries = cols => cols.filter(x => x.nc > 0).length;

/* Übungsaufgabe für die Engine: Schritt 1 Aufschreiben, dann jede Spalte, dann Ergebnis */
function exercise(sign, nums, title) {
  const isAdd = sign === "+", C = isAdd ? calcAdd(nums) : calcSub(nums), n = Math.max(C.n, ...nums.map(x => String(x).length));
  const q = nums.map(fz).join(` ${sign} `), steps = [];
  const lens = nums.map(x => String(x).length), same = lens.every(l => l === lens[0]);
  /* Schritt 1 */
  if (!same) {
    const right = G(nums, sign, { n }), wrong = G(nums, sign, { n, left: true }), ans = rnd(0, 1);
    steps.push({ t: "Stellengerecht untereinander schreiben", say: "Welche Rechnung ist richtig aufgeschrieben?",
      choice: { opts: ans ? [wrong, right] : [right, wrong], ans, cls: "ok", why: "Schau auf die Einer. Sie müssen ganz rechts genau untereinander stehen." },
      short: "Einer unter Einer, Zehner unter Zehner …" });
  } else {
    const ans = rnd(0, 1), o = ["Rechts bei den Einern", "Links bei der größten Stelle"];
    steps.push({ t: "Wo fängst du an?", say: "Die Zahlen stehen schon stellengerecht untereinander. Mit welcher Spalte beginnst du?",
      m: `<div class="exgrid">${G(nums, sign, { n, line: true })}</div>`,
      choice: { opts: ans ? [o[1], o[0]] : o, ans, cls: "ok", why: "Du beginnst immer rechts bei den Einern, weil der Übertrag nach links weiterwandert." },
      short: "Du beginnst rechts bei den Einern." });
  }
  const R = {}, K = {};
  C.cols.forEach((x, i) => {
    const last = i === C.cols.length - 1, c = x.c, rr = { ...R }, kk = { ...K };
    let how, tips, say, short;
    if (isAdd) {
      const sumTxt = x.parts.join(" + ") + (x.cin ? ` + ${x.cin}` : "");
      rr[c] = B(x.d);
      if (!last) kk[c + 1] = B(x.nc, { z: true, s: true, shown: x.nc ? String(x.nc) : "" });
      else if (x.nc) rr[c + 1] = B(x.nc);
      say = (i === 0 ? "Beginne rechts. Addiere alle Einer." : `Addiere alle ${NAME[c]}${x.cin ? " und den Übertrag" : ""}.`) +
        (last && x.nc ? " Das ist die letzte Spalte: Ein Übertrag kommt ganz nach vorn ins Ergebnis." : last ? "" : " Schreibe die Ziffer unter den Strich. Gibt es einen Übertrag, kommt er klein in die nächste Spalte. Kein Übertrag? Dann bleibt das kleine Kästchen leer.");
      how = `${sumTxt} = ${x.s} → schreibe ${x.d}` + (x.nc ? (last ? `, die ${x.nc} kommt ganz nach vorn` : `, Übertrag ${x.nc}`) : "");
      short = `${NAME[c]}: ${how}`;
      tips = [`Rechne: ${sumTxt} = ?` + (x.cin ? ` Die ${x.cin} ist der Übertrag aus der Spalte davor.` : ""),
        x.s > 9 ? `${sumTxt} = ${x.s}. Die ${x.d} kommt unter den Strich, die ${x.nc} ${last ? "ganz nach vorn" : "ist der Übertrag"}.` : `${sumTxt} = ${x.s}. Das ist nicht größer als 9: Schreibe ${x.d}${last ? "" : ". Kein Übertrag"}.`];
    } else {
      const under = x.parts.length + (x.cin ? 1 : 0);
      const lower = x.parts.concat(x.cin ? [x.cin] : []).join(" + ");
      rr[c] = B(x.d, x.lead0 ? { z: true, shown: "" } : {});
      if (!last) kk[c + 1] = B(x.nc, { z: true, s: true, shown: x.nc ? String(x.nc) : "" });
      const pre = under > 1 ? `${lower} = ${x.b}. ` : under === 0 ? "Unten steht nichts, also 0. " : "";
      const core = x.k ? `${x.b} + ? = ${x.t} geht nicht. ${x.b} + ${x.d} = ${x.target}` : `${x.b} + ${x.d} = ${x.t}`;
      how = pre + core + (x.lead0 ? " → ganz vorne schreibst du keine 0" : ` → schreibe ${x.d}`) + (x.k ? `, Übertrag ${x.k}` : "");
      short = `${NAME[c]}: ${how}`;
      say = (under > 1 ? "Addiere zuerst die unteren Ziffern" + (x.cin ? " und den Übertrag" : "") + ". " : x.cin ? "Denk an den Übertrag: Er gehört zur unteren Zahl. " : "") +
        `Ergänze dann von unten nach oben bis zur oberen Ziffer.` + (last ? "" : " Musst du über 10 gehen, schreibe den Übertrag klein in die nächste Spalte. Kein Übertrag? Dann bleibt das kleine Kästchen leer.");
      tips = [`${under > 1 ? `Unten zusammen: ${lower} = ${x.b}. ` : ""}Frage: ${x.b} + ? = ${x.t}`,
        x.k ? `${x.b} ist größer als ${x.t}. Rechne bis ${x.target}: ${x.b} + ${x.d} = ${x.target}. Schreibe ${x.d}, Übertrag ${x.k}.`
          : x.lead0 ? `${x.b} + 0 = ${x.t}. Ganz vorne schreibst du keine 0. Lass das Kästchen leer.` : `${x.b} + ${x.d} = ${x.t}. Kein Übertrag.`];
    }
    const lab = `${NAME[c]} ${isAdd ? "addieren" : "subtrahieren"}`;
    steps.push({ t: lab, say, m: `<div class="exgrid">${G(nums, sign, { n, line: true, res: rr, car: kk, cur: c })}</div>`, how: `<div class="math small">${how}</div>`, tips, short });
    R[c] = x.lead0 ? "" : x.d; K[c + 1] = x.nc ? x.nc : "";
    if (isAdd && last && x.nc) R[c + 1] = x.nc;
  });
  steps.push({ t: "Ergebnis doppelt unterstreichen", say: "Fertig gerechnet! Unterstreiche das Ergebnis doppelt und schreibe es auf.",
    m: `<div class="exgrid">${G(nums, sign, { n, line: true, res: R, car: K, dbl: true })}</div><div class="math small">${q} = ${B(C.result, { w: true, shown: fz(C.result) })}</div>`,
    tips: ["Lies die Ziffern unter dem Strich von links nach rechts."], short: `Ergebnis: ${q} = ${fz(C.result)}` });
  return { title, q: `<div class="math">${q}</div>`, steps, done: `<div class="math small">${q} = ${fz(C.result)}</div>` };
}
