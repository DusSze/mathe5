const M = (s) => `<span class="math">${s}</span>`;
const E = `<span class="op">=</span>`;
const TXT = (s) => `<span class="op" style="font-size:20px">${s}</span>`;
const F = (n, d) => `${n}/${d}`; /* wird hier nicht gebraucht, die Auswertung ruft es nur bei Brüchen auf */

const TZ = [
  { name: "Ich kann Zahlen in die Stellenwerttafel eintragen und ablesen.", input: "INPUT Stellenwerttafel", ab: "AB Stellenwerttafel" },
  { name: "Ich kann die Fachbegriffe der Addition und Subtraktion anwenden.", input: "INPUT Fachbegriffe", ab: "AB Fachbegriffe" },
  { name: "Ich kann Aufgaben mit Klammern richtig berechnen.", input: "INPUT Rechnen mit Klammern", ab: "AB Rechnen mit Klammern" },
  { name: "Ich kann mit den Rechengesetzen vorteilhaft rechnen.", input: "INPUT Rechengesetze", ab: "AB Rechengesetze" },
  { name: "Ich kann schriftlich addieren.", input: "INPUT Schriftliche Addition", ab: "AB Schriftliche Addition", app: true },
  { name: "Ich kann schriftlich subtrahieren.", input: "INPUT Schriftliche Subtraktion", ab: "AB Schriftliche Subtraktion", app: true },
  { name: "Ich kann Sachaufgaben lösen.", input: "", ab: "Vermischte Übungen" }
];
const RULES = [
  "Stellenwerttafel: Von rechts nach links stehen Einer (E), Zehner (Z), Hunderter (H), Tausender (T), Zehntausender (ZT), Hunderttausender (HT). Ein leeres Feld zwischen zwei Ziffern ist eine 0.",
  "Addition: 1. Summand + 2. Summand = Wert der Summe. Subtraktion: Minuend − Subtrahend = Differenz.",
  "Klammern rechnest du zuerst. Sonst rechnest du von links nach rechts.",
  "Bei Plusaufgaben darfst du tauschen und Klammern setzen. Suche Zahlen, die zusammen eine glatte Zahl (10, 100, …) ergeben, und rechne sie zuerst.",
  "Schriftlich addieren: Einer unter Einer schreiben, rechts beginnen. Ist eine Spalte größer als 9, kommt der Übertrag in die nächste Spalte.",
  "Schriftlich subtrahieren: Einer unter Einer schreiben, rechts beginnen, von unten nach oben ergänzen. Geht es nicht, bis zur nächsten 10 rechnen und 1 als Übertrag in die nächste Spalte schreiben.",
  "Sachaufgaben: Lies genau. Kommt etwas dazu, rechnest du plus. Geht etwas weg, rechnest du minus. Schreibe einen Antwortsatz."
];

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const P = (arr) => arr[Math.floor(Math.random() * arr.length)];
const SH = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NAMES = ["Lena", "Ali", "Emre", "Sophie", "Noah", "Elif", "Ben", "Lara", "Yusuf", "Hannah", "Can", "Amira", "Luca", "Zeynep", "Finn", "Leonie", "Jonas", "Ayla", "Mats", "Nele", "Deniz", "Paul", "Sara", "Milan", "Ronja", "Ilyas", "Emma"];
let nameBag = [];
const NM = () => { if (!nameBag.length) nameBag = SH(NAMES); return nameBag.pop(); };
const Z = (len) => R(10 ** (len - 1), 10 ** len - 1);
const until = (gen, ok) => { for (let i = 0; i < 5000; i++) { const v = gen(); if (ok(v)) return v; } throw new Error("keine Aufgabe"); };
const N = (v, unit = "") => ({ t: "num", v, unit });
const SEL = (v, opts) => ({ t: "sel", v, opts });
const BEGRIFFE = ["1. Summand", "2. Summand", "Wert der Summe", "Minuend", "Subtrahend", "Differenz"];
const swt = (cols, rows) => `<table class="swt"><tr><th></th>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>${rows.map((r, i) => `<tr><td class="lbl">${"ab"[i]})</td>${r.map((d) => `<td>${d}</td>`).join("")}</tr>`).join("")}</table>`;
const carryCount = (C) => C.cols.filter((x) => x.nc > 0).length;
const howAdd = (nums) => { const C = calcAdd(nums); return C.cols.map((x, i) => `${NAME[x.c]}: ${x.parts.join(" + ")}${x.cin ? " + " + x.cin : ""} = ${x.s}${i === C.cols.length - 1 ? "" : x.nc ? ", Übertrag " + x.nc : ""}`).join(" · "); };
const howSub = (nums) => calcSub(nums).cols.filter((x) => !x.lead0).map((x) => `${NAME[x.c]}: ${x.b} + ${x.d} = ${x.target}${x.k ? ", Übertrag " + x.k : ""}`).join(" · ");
const gridSol = (nums, sign) => { const isAdd = sign === "+", C = isAdd ? calcAdd(nums) : calcSub(nums), n = C.n, res = {}, car = {};
  C.cols.forEach((x, i) => { res[x.c] = x.lead0 ? "" : x.d; if (x.nc && (i < C.cols.length - 1)) car[x.c + 1] = x.nc; else if (x.nc) res[x.c + 1] = x.nc; });
  return `<div class="gwrap">${G(nums, sign, { n, line: true, res, car, dbl: true })}</div>`; };

function makeTasks() {
  nameBag = [];
  const T = [], RG = LEVEL === "R";
  /* 1 Stellen ablesen */
  { const len = RG ? 6 : 4, z = until(() => Z(len), (v) => new Set(String(v)).size >= len - 1), s = String(z);
    const c1 = RG ? 3 : 2, c2 = RG ? 4 : 3, d = (c) => +s[s.length - 1 - c];
    T.push({ tz: 0, title: "Stellen ablesen", lead: `Schau dir die Zahl <b>${fz(z)}</b> an.`,
      items: [{ q: TXT(`Ziffer bei den ${NAME[c1]}n:`), a: N(d(c1)) }, { q: TXT(`Ziffer bei den ${NAME[c2]}n:`), a: N(d(c2)) }],
      tips: ["Zähle von rechts: Einer, Zehner, Hunderter, Tausender, Zehntausender, Hunderttausender.", `Schreibe die Zahl in eine Stellenwerttafel: ${swt(PVN.slice(0, len).reverse(), [s.split("")])}`],
      sol: [[`Stellenwerttafel`, swt(PVN.slice(0, len).reverse(), [s.split("")])], [`${NAME[c1]}`, `${d(c1)}`], [`${NAME[c2]}`, `${d(c2)}`]] }); }
  /* 2 Zahl aus der Stellenwerttafel */
  { const len = RG ? 6 : 4, cols = PVN.slice(0, len).reverse();
    const mk = () => until(() => { const a = String(Z(len)).split(""); a[R(1, len - 2)] = "0"; if (RG) a[R(1, len - 2)] = "0"; return a; }, (a) => a.filter((x) => x === "0").length >= 1);
    const r1 = mk(), r2 = mk(), show = (r) => r.map((d) => (d === "0" ? "" : d));
    T.push({ tz: 0, title: "Zahl aus der Stellenwerttafel", lead: "Schreibe die Zahlen aus der Stellenwerttafel auf.",
      story: swt(cols, [show(r1), show(r2)]),
      items: [{ q: TXT("Zahl:"), a: N(+r1.join("")) }, { q: TXT("Zahl:"), a: N(+r2.join("")) }],
      tips: ["Ein leeres Feld zwischen zwei Ziffern bedeutet: Hier steht eine <b>0</b>.", `Bei a) fängt die Zahl mit ${r1[0]} an und hat ${len} Stellen.`],
      sol: [["a) leere Felder sind Nullen", fz(+r1.join(""))], ["b) leere Felder sind Nullen", fz(+r2.join(""))]] }); }
  /* 3 Fachbegriffe */
  { const a = Z(RG ? 3 : 2) + 100, b = Z(2), m = Z(3) + 200, s = Z(2), ia = R(0, 2), is = R(3, 5);
    const addV = [a, b, a + b], subV = [m, s, m - s];
    T.push({ tz: 1, title: "Fachbegriffe", lead: "Wie heißt die Zahl? Wähle den richtigen Fachbegriff.",
      story: `a) ${a} + ${b} = ${a + b}<br>b) ${m} − ${s} = ${m - s}`,
      items: [{ q: TXT(`Die Zahl ${addV[ia]} ist der/die/das`), a: SEL(BEGRIFFE[ia], BEGRIFFE) }, { q: TXT(`Die Zahl ${subV[is - 3]} ist der/die/das`), a: SEL(BEGRIFFE[is], BEGRIFFE) }],
      tips: ["Plus: <b>1. Summand + 2. Summand = Wert der Summe</b>.", "Minus: <b>Minuend − Subtrahend = Differenz</b>."],
      sol: [["Addition", `${a} (1. Summand) + ${b} (2. Summand) = ${a + b} (Wert der Summe)`], ["Subtraktion", `${m} (Minuend) − ${s} (Subtrahend) = ${m - s} (Differenz)`]] }); }
  /* 4 Text als Rechenterm */
  { const m = Z(3), s = until(() => Z(2), (v) => v < m - 10), a1 = Z(2), sum = a1 + Z(2) + (RG ? 0 : 0), b1 = Z(RG ? 3 : 2), b2 = Z(2);
    const itB = RG ? { q: TXT(`Der 1. Summand ist ${a1}, der Wert der Summe ist ${sum}. 2. Summand:`), a: N(sum - a1) }
      : { q: TXT(`Der 1. Summand ist ${b1}, der 2. Summand ist ${b2}. Wert der Summe:`), a: N(b1 + b2) };
    T.push({ tz: 1, title: "Text als Rechenterm", lead: "Schreibe den Text im Heft als Rechenterm und berechne den fehlenden Wert.",
      items: [{ q: TXT(`Der Minuend ist ${m}, der Subtrahend ist ${s}. Differenz:`), a: N(m - s) }, itB],
      tips: ["Minuend − Subtrahend = Differenz. 1. Summand + 2. Summand = Wert der Summe.", `a) ${m} − ${s} = ?`, RG ? `b) ${a1} + ? = ${sum}. Rechne ${sum} − ${a1}.` : `b) ${b1} + ${b2} = ?`],
      sol: [["a)", `${m} − ${s} = ${m - s}`], ["b)", RG ? `${a1} + ? = ${sum}, also ${sum} − ${a1} = ${sum - a1}` : `${b1} + ${b2} = ${b1 + b2}`]] }); }
  /* 5 Klammern zuerst */
  { const b = R(11, 39), c = R(11, 29), a = until(() => R(60, 99), (v) => v > b + c);
    const p = R(10, 60), q = R(20, 60), r = until(() => R(5, 40), (v) => v < q);
    const it2 = RG ? (() => { const x = R(20, 70), y = R(10, 40), u = R(20, 45), w = until(() => R(5, 19), (v) => v < u); return { q: M(`${x} + ${y} − (${u} − ${w}) ${E}`), a: N(x + y - (u - w)), s: [`zuerst die Klammer: ${u} − ${w} = ${u - w}`, `${x} + ${y} − ${u - w} = ${x + y - (u - w)}`] }; })()
      : { q: M(`${p} + (${q} − ${r}) ${E}`), a: N(p + q - r), s: [`zuerst die Klammer: ${q} − ${r} = ${q - r}`, `${p} + ${q - r} = ${p + q - r}`] };
    T.push({ tz: 2, title: "Klammern zuerst", lead: "Berechne. Denk an die Klammerregel.",
      items: [{ q: M(`${a} − (${b} + ${c}) ${E}`), a: N(a - b - c) }, { q: it2.q, a: it2.a }],
      tips: ["Was in der <b>Klammer</b> steht, rechnest du <b>zuerst</b>.", `a) Zuerst ${b} + ${c} = ${b + c}. Dann ${a} − ${b + c}.`],
      sol: [["a) zuerst die Klammer", `${b} + ${c} = ${b + c}`], ["a) dann", `${a} − ${b + c} = ${a - b - c}`], ["b) " + it2.s[0], it2.s[1]]] }); }
  /* 6 Mit und ohne Klammer / Klammern setzen */
  if (!RG) {
    const a = R(60, 99), b = R(20, 39), c = until(() => R(5, 15), (v) => v < b);
    T.push({ tz: 2, title: "Mit und ohne Klammer", lead: "Berechne beide Aufgaben. Vergleiche.",
      items: [{ q: M(`${a} − ${b} − ${c} ${E}`), a: N(a - b - c) }, { q: M(`${a} − (${b} − ${c}) ${E}`), a: N(a - (b - c)) }],
      tips: ["Ohne Klammer rechnest du von <b>links nach rechts</b>.", `Mit Klammer zuerst ${b} − ${c} = ${b - c}.`],
      sol: [["a) von links nach rechts", `${a} − ${b} = ${a - b}, dann ${a - b} − ${c} = ${a - b - c}`], ["b) zuerst die Klammer", `${b} − ${c} = ${b - c}, dann ${a} − ${b - c} = ${a - b + c}`]] });
  } else {
    const mk = () => until(() => { const a = R(60, 99), b = R(20, 45), c = R(10, 25), d = R(3, 12); return [a, b, c, d]; }, ([a, b, c, d]) => b > c && a - b - c - d > 0 && c > d);
    const opts = ([a, b, c, d]) => [[`${a} − (${b} − ${c}) + ${d}`, a - b + c + d], [`${a} − ${b} − (${c} + ${d})`, a - b - c - d], [`${a} − (${b} − ${c} + ${d})`, a - b + c - d]];
    const v1 = mk(), o1 = opts(v1), k1 = R(0, 2), v2 = until(mk, (v) => v[0] !== v1[0]), o2 = opts(v2), k2 = until(() => R(0, 2), (k) => k !== k1);
    const [a, b, c, d] = v1, [e, f, g, h] = v2;
    T.push({ tz: 2, title: "Klammern setzen", lead: "Wo müssen die Klammern stehen, damit das Ergebnis stimmt? Wähle aus.",
      story: `a) ${a} − ${b} − ${c} + ${d} = <b>${o1[k1][1]}</b><br>b) ${e} − ${f} − ${g} + ${h} = <b>${o2[k2][1]}</b>`,
      items: [{ q: TXT("So stimmt es:"), a: SEL(o1[k1][0], o1.map((o) => o[0])) }, { q: TXT("So stimmt es:"), a: SEL(o2[k2][0], o2.map((o) => o[0])) }],
      tips: ["Rechne jede Möglichkeit im Heft aus: Klammer zuerst, dann von links nach rechts.", `a) ${o1.map((o) => `${o[0]} = ${o[1]}`).join("<br>")}`],
      sol: [["a)", `${o1[k1][0]} = ${o1[k1][1]}`], ["b)", `${o2[k2][0]} = ${o2[k2][1]}`]] });
  }
  /* 7 Vorteilhaft: welche Zahlen zuerst? */
  { const y = until(() => R(11, 47), (v) => v % 10 !== 0), z = (10 - (y % 10)) % 10 + 10 * R(0, 2), x = until(() => R(21, 69), (v) => (v + y) % 10 !== 0 && (v + z) % 10 !== 0);
    const zz = z || 10, pairs = [`${y} + ${zz}`, `${x} + ${y}`, `${x} + ${zz}`];
    T.push({ tz: 3, title: "Vorteilhaft rechnen", lead: `Rechne geschickt: <b>${x} + ${y} + ${zz}</b>`,
      items: [{ q: TXT("Welche Zahlen rechnest du zuerst zusammen?"), a: SEL(pairs[0], SH(pairs)) }, { q: M(`${x} + ${y} + ${zz} ${E}`), a: N(x + y + zz) }],
      tips: ["Suche zwei Zahlen, deren <b>Einer zusammen 10</b> ergeben.", `${y} + ${zz} = ${y + zz}. Das ist eine glatte Zahl.`],
      sol: [["a) zusammen eine glatte Zahl", `${y} + ${zz} = ${y + zz}`], ["b) dann", `${x} + ${y + zz} = ${x + y + zz}`]] }); }
  /* 8 Vorteilhaft: mehrere Zahlen */
  { const mkPair = (lo, hi, to) => { const a = R(lo, hi); return [a, to - a]; };
    let nums, sumTxt;
    if (RG) { const [a, b] = mkPair(110, 380, 100 * R(4, 5)), [c, d] = mkPair(12, 38, 50), e = R(11, 29); nums = SH([a, c, b, d, e]); sumTxt = `(${a} + ${b}) + (${c} + ${d}) + ${e} = ${a + b} + ${c + d} + ${e}`; }
    else { const [a, b] = mkPair(12, 38, 100), [c, d] = mkPair(41, 69, 100); nums = [a, c, d, b]; sumTxt = `(${a} + ${b}) + (${c} + ${d}) = ${a + b} + ${c + d}`; }
    const tot = nums.reduce((s, v) => s + v, 0);
    const [p, q] = mkPair(3, 9, 30), w = R(11, 29);
    T.push({ tz: 3, title: "Geschickt zusammenfassen", lead: "Vertausche und fasse geschickt zusammen.",
      items: [{ q: M(`${nums.join(" + ")} ${E}`), a: N(tot) }, { q: M(`${p} + ${w} + ${q} ${E}`), a: N(p + q + w) }],
      tips: ["Bei Plus darfst du die Zahlen <b>tauschen</b>. Suche Paare, die eine glatte Zahl ergeben.", `a) ${sumTxt}`, `b) ${p} + ${q} = ${p + q}`],
      sol: [["a) Paare bilden", `${sumTxt} = ${tot}`], ["b) tauschen", `${p} + ${q} + ${w} = ${p + q} + ${w} = ${p + q + w}`]] }); }
  /* 9 Schriftlich addieren */
  { const pa = RG ? () => [Z(4), Z(3), Z(4)] : () => [Z(R(3, 4)), Z(3)], pb = RG ? () => [Z(5), Z(3), Z(4)] : () => [Z(3), Z(2), Z(3)];
    const A1 = until(pa, (v) => carryCount(calcAdd(v)) >= 2), A2 = until(pb, (v) => carryCount(calcAdd(v)) >= 2);
    const s1 = A1.reduce((s, v) => s + v, 0), s2 = A2.reduce((s, v) => s + v, 0);
    T.push({ tz: 4, title: "Schriftlich addieren", lead: "Rechne schriftlich im Heft. Schreibe stellengerecht untereinander.",
      items: [{ q: M(`${A1.map(fz).join(" + ")} ${E}`), a: N(s1) }, { q: M(`${A2.map(fz).join(" + ")} ${E}`), a: N(s2) }],
      tips: ["Einer unter Einer! Beginne rechts und denk an den Übertrag.", `a) ${howAdd(A1)}`, `b) ${howAdd(A2)}`],
      sol: [["a)", gridSol(A1, "+")], ["b)", gridSol(A2, "+")]] }); }
  /* 10 Schriftlich subtrahieren */
  { const zero = (len) => { const a = String(Z(len)).split(""); a[R(1, len - 2)] = "0"; return +a.join(""); };
    const pa = RG ? () => [zero(4), Z(3)] : () => [Z(3), Z(R(2, 3))], pb = RG ? () => [Z(4), Z(3), Z(3)] : () => [Z(4), Z(3)];
    const ok = (v) => { const C = calcSub(v); return C.result > 0 && carryCount(C) >= 1; };
    const S1 = until(pa, ok), S2 = until(pb, (v) => ok(v) && calcSub(v).result > 99);
    const d1 = calcSub(S1).result, d2 = calcSub(S2).result;
    T.push({ tz: 5, title: "Schriftlich subtrahieren", lead: "Rechne schriftlich im Heft. Schreibe stellengerecht untereinander.",
      items: [{ q: M(`${S1.map(fz).join(" − ")} ${E}`), a: N(d1) }, { q: M(`${S2.map(fz).join(" − ")} ${E}`), a: N(d2) }],
      tips: ["Einer unter Einer! Beginne rechts und ergänze von unten nach oben.", `a) ${howSub(S1)}`, `b) ${howSub(S2)}`],
      sol: [["a)", gridSol(S1, "−")], ["b)", gridSol(S2, "−")]] }); }
  /* 11 Sachaufgabe Plus */
  if (!RG) {
    const nm = NM(), d1 = R(320, 780), d2 = R(250, 690);
    T.push({ tz: 6, title: "Die Urlaubsfahrt", lead: "Lies genau. Rechne im Heft.",
      story: `Familie ${nm === "Ben" ? "Berg" : "Wolf"} fährt in den Urlaub. Am ersten Tag fährt sie ${d1} km, am zweiten Tag ${d2} km.<br><b>Wie weit ist das Urlaubsziel entfernt?</b>`,
      items: [{ q: TXT("Entfernung:"), a: N(d1 + d2, "km") }],
      tips: ["Die beiden Strecken kommen zusammen: Rechne <b>plus</b>.", `${d1} + ${d2} = ?`],
      sol: [["beide Tage zusammen", `${d1} + ${d2} = ${d1 + d2}`], ["Antwort", `Das Urlaubsziel ist ${d1 + d2} km entfernt.`]] });
  } else {
    const t = [R(1050, 1990), R(1200, 2900), R(450, 980), R(3100, 6900)], lab = ["Säugetiere", "Vögel", "Lurche", "Fische"];
    const sum3 = t[0] + t[1] + t[2], all = sum3 + t[3];
    T.push({ tz: 6, title: "Tiere im Zoo", lead: "Lies genau. Rechne schriftlich im Heft.",
      story: `In einem Zoo leben ${fz(t[0])} Säugetiere, ${fz(t[1])} Vögel, ${t[2]} Lurche und ${fz(t[3])} Fische.<br>a) <b>Wie viele Säugetiere, Vögel und Lurche sind es zusammen?</b><br>b) <b>Wie viele Tiere leben insgesamt im Zoo?</b>`,
      items: [{ q: TXT("Ergebnis:"), a: N(sum3, "Tiere") }, { q: TXT("Ergebnis:"), a: N(all, "Tiere") }],
      tips: ["Alle Tiere kommen zusammen: Rechne <b>plus</b>, schriftlich untereinander.", `a) ${t.slice(0, 3).map(fz).join(" + ")} = ?`, `b) Nimm dein Ergebnis aus a) und rechne + ${fz(t[3])}.`],
      sol: [["a)", `${t.slice(0, 3).map(fz).join(" + ")} = ${fz(sum3)}`], ["b)", `${fz(sum3)} + ${fz(t[3])} = ${fz(all)}`], ["Antwort", `Im Zoo leben insgesamt ${fz(all)} Tiere.`]] });
  }
  /* 12 Sachaufgabe Minus */
  if (!RG) {
    const a = R(105, 149), b = R(95, 139), pay = (Math.floor((a + b) / 50) + 1) * 50;
    T.push({ tz: 6, title: "Der Klassenausflug", lead: "Lies genau. Rechne im Heft.",
      story: `Die Klasse 5 macht einen Ausflug. Der Eintritt kostet ${a} €, der Bus kostet ${b} €.<br>a) <b>Wie viel kostet der Ausflug zusammen?</b><br>b) Die Lehrerin bezahlt mit ${pay} €. <b>Wie viel Wechselgeld bekommt sie?</b>`,
      items: [{ q: TXT("Ergebnis:"), a: N(a + b, "€") }, { q: TXT("Ergebnis:"), a: N(pay - a - b, "€") }],
      tips: ["a) Beides zusammen: <b>plus</b>. b) Vom bezahlten Geld geht der Preis weg: <b>minus</b>.", `a) ${a} + ${b} = ?`, `b) ${pay} − ${a + b} = ?`],
      sol: [["a) zusammen", `${a} + ${b} = ${a + b}`], ["b) Wechselgeld", `${pay} − ${a + b} = ${pay - a - b}`], ["Antwort", `Der Ausflug kostet ${a + b} €. Die Lehrerin bekommt ${pay - a - b} € zurück.`]] });
  } else {
    const st = R(180, 260), o1 = R(60, 130), i1 = R(80, 180), i2 = R(40, 90), o2 = R(90, 150);
    const n1 = st - o1 + i1, n2 = n1 + i2 - o2;
    T.push({ tz: 6, title: "Im Zug", lead: "Lies genau. Rechne Schritt für Schritt im Heft.",
      story: `Im Zug sitzen ${st} Fahrgäste. An der ersten Station steigen ${o1} aus und ${i1} ein. An der zweiten Station steigen ${i2} ein und ${o2} aus.<br>a) <b>Wie viele Fahrgäste sind nach der ersten Station im Zug?</b><br>b) <b>Wie viele sind es nach der zweiten Station?</b>`,
      items: [{ q: TXT("Ergebnis:"), a: N(n1, "Fahrgäste") }, { q: TXT("Ergebnis:"), a: N(n2, "Fahrgäste") }],
      tips: ["Aussteigen heißt <b>minus</b>, einsteigen heißt <b>plus</b>.", `a) ${st} − ${o1} + ${i1} = ?`, `b) ${n1} + ${i2} − ${o2} = ?`],
      sol: [["a) erste Station", `${st} − ${o1} + ${i1} = ${n1}`], ["b) zweite Station", `${n1} + ${i2} − ${o2} = ${n2}`], ["Antwort", `Nach der zweiten Station sind ${n2} Fahrgäste im Zug.`]] });
  }
  /* 13 Fehler finden (nur Regelstandard) */
  if (RG) {
    const wrongCarry = (nums) => { const [top, ...subs] = nums, L = String(top).length, res = {}; let v = "";
      for (let c = 0; c < L; c++) { const b = subs.map((x) => dig(x, c) ?? 0).reduce((s, x) => s + x, 0), t = dig(top, c); const d = b <= t ? t - b : t + 10 - b; res[c] = d; v = d + v; } return { res, v: +v }; };
    const wrongFlip = (nums) => { const [top, sub] = nums, L = String(top).length, res = {}; let v = "";
      for (let c = 0; c < L; c++) { const d = Math.abs(dig(top, c) - (dig(sub, c) ?? 0)); res[c] = d; v = d + v; } return { res, v: +v }; };
    const A = until(() => [Z(4), Z(3)], (v) => carryCount(calcSub(v)) >= 2 && wrongCarry(v).v !== calcSub(v).result);
    const B = until(() => [Z(3), Z(3)], (v) => v[0] > v[1] + 99 && carryCount(calcSub(v)) >= 1 && wrongFlip(v).v !== calcSub(v).result);
    const wa = wrongCarry(A), wb = wrongFlip(B), n1 = NM(), n2 = NM();
    const show = (nums, w) => `<span class="gwrap">${G(nums, "−", { n: String(nums[0]).length, line: true, res: w.res, dbl: true })}</span>`;
    T.push({ tz: 5, title: "Fehler finden", lead: "In jeder Rechnung steckt ein Fehler. Rechne richtig und trage das richtige Ergebnis ein.",
      story: `<div class="fehler"><div>a) So rechnet ${n1}:<br>${show(A, wa)}</div><div>b) So rechnet ${n2}:<br>${show(B, wb)}</div></div>`,
      items: [{ q: TXT(`Richtig: ${fz(A[0])} − ${A[1]} =`), a: N(calcSub(A).result) }, { q: TXT(`Richtig: ${B[0]} − ${B[1]} =`), a: N(calcSub(B).result) }],
      tips: [`a) ${n1} hat etwas vergessen. Schau in die Zeile über dem Strich.`, `b) ${n2} hat bei jeder Spalte einfach die kleinere von der größeren Ziffer abgezogen. Ergänze immer <b>von unten nach oben</b>.`],
      sol: [[`a) ${n1} hat den Übertrag vergessen`, gridSol(A, "−")], [`b) ${n2} hat oben und unten vertauscht`, gridSol(B, "−")]] });
  }
  return T;
}
