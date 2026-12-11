/* ===== Schriftliche Subtraktion: Ergänzen mit Übertrag (eigenes Beispiel 7352 − 2816) ===== */
const S = [7352, 2816], SN = 4;
const gs = (o) => G(S, "−", { n: SN, ...o });
const SR = { 0: 6, 1: 3, 2: 5, 3: 4 }, SK = { 1: 1, 3: 1 };
const steps = [
  { eyebrow: "Überblick", title: "Das lernst du hier", dur: 9000, html: () => `
    ${say("Große Zahlen subtrahierst du schriftlich. So geht es Schritt für Schritt.", false)}
    <div class="boxes">
      <div class="ibox"><span class="inum">1</span><b>Untereinander schreiben</b>Einer unter Einer, Zehner unter Zehner …</div>
      <div class="ibox"><span class="inum">2</span><b>Ergänzen</b>Du rechnest von unten nach oben: Wie viel fehlt noch?</div>
      <div class="ibox"><span class="inum">3</span><b>Übertrag</b>Geht es nicht, rechnest du bis zur nächsten 10 und schreibst einen Übertrag.</div>
    </div>` },
  { eyebrow: "Schritt 1 · Untereinander schreiben", title: "Die obere Zahl", dur: 9000, html: () => `
    ${gs({ rows: 1, nwRow: 0 })}
    ${say("Schreibe die Zahl, von der du abziehst, in die Kästchen. Jede Ziffer bekommt ein eigenes Kästchen. Oben stehen die Stellen T, H, Z und E.")}` },
  { eyebrow: "Schritt 1 · Untereinander schreiben", title: "Einer unter Einer", dur: 9000, html: () => `
    ${gs({ ops: false, nwRow: 1 })}
    ${say("Die Zahl, die du abziehst, kommt genau darunter: <b>Einer unter Einer</b>, Zehner unter Zehner …")}` },
  { eyebrow: "Schritt 2 · Das Rechenzeichen", title: "Das Minuszeichen", dur: 7000, html: () => `
    ${gs({ nwOp: true })}
    ${say("Vergiss das <b>Minuszeichen</b> nicht. Es steht links vor der unteren Zahl.")}` },
  { eyebrow: "Schritt 3 · Der Strich", title: "Strich mit dem Lineal", dur: 9000, html: () => `
    ${gs({ line: true, nwLine: true })}
    ${say("Ziehe mit dem Lineal einen <b>Strich</b>. Lass darüber <b>eine Zeile frei</b> für den Übertrag.")}` },
  { eyebrow: "So rechnest du", title: "Ergänzen: von unten nach oben", dur: 12000, html: () => `
    ${say("Du rechnest nicht „oben minus unten“. Du fragst: <b>Unten plus wie viel ist oben?</b>")}
    ${nw("9 − 4 = ?", "div", "math", 0)}
    ${nw("4 + <span class=\"res\">5</span> = 9", "div", "math", 1)}
    ${nw("Also ist 9 − 4 = 5. Die Zahl, die fehlt, ist das Ergebnis.", "div", "rule", 2)}` },
  { eyebrow: "Schritt 4 · Die Einer", title: "Beginne rechts", dur: 10000, html: () => `
    ${gs({ line: true, cur: 0 })}
    ${say("Unten steht 6, oben steht 2. Frage: 6 plus wie viel ist 2? <b>Das geht nicht</b>, denn 6 ist schon größer als 2.")}
    ${nw("6 + ? = 2 &nbsp;✘", "div", "math")}` },
  { eyebrow: "Schritt 4 · Die Einer", title: "Bis zur 12 rechnen", dur: 12000, html: () => `
    ${gs({ line: true, cur: 0, res: { 0: 6 }, car: { 1: 1 }, nwRes: [0], nwCar: [1] })}
    <div class="math">6 + <span class="res">6</span> = 12</div>
    ${say("Dann rechnest du bis <b>12</b>: 6 + 6 = 12. Schreibe die <b>6</b> unter den Strich. Für die 10, die du dazugenommen hast, schreibst du eine <b>1 als Übertrag</b> in die Zehnerspalte.")}` },
  { eyebrow: "Schritt 5 · Die Zehner", title: "Der Übertrag gehört nach unten", dur: 11000, html: () => `
    ${gs({ line: true, cur: 1, res: { 0: 6, 1: 3 }, car: { 1: 1 }, nwRes: [1] })}
    ${say("Rechne erst unten zusammen: 1 + 1 = 2. Dann ergänzen: 2 plus wie viel ist 5?")}
    ${nw("1 + 1 = 2 · 2 + 3 = 5 → schreibe 3", "div", "math small")}` },
  { eyebrow: "Schritt 5 · Die Hunderter", title: "Wieder ein Übertrag", dur: 11000, html: () => `
    ${gs({ line: true, cur: 2, res: { 0: 6, 1: 3, 2: 5 }, car: SK, nwRes: [2], nwCar: [3] })}
    ${say("8 plus wie viel ist 3? Geht nicht. Also bis 13: 8 + 5 = 13. Schreibe 5, Übertrag 1.")}
    ${nw("8 + 5 = 13 → schreibe 5, Übertrag 1", "div", "math small")}` },
  { eyebrow: "Schritt 5 · Die Tausender", title: "Die letzte Spalte", dur: 9000, html: () => `
    ${gs({ line: true, cur: 3, res: SR, car: SK, nwRes: [3] })}
    ${say("Unten zusammen: 2 + 1 = 3. Dann 3 plus wie viel ist 7?")}
    ${nw("2 + 1 = 3 · 3 + 4 = 7 → schreibe 4", "div", "math small")}` },
  { eyebrow: "Schritt 6 · Fertig", title: "Doppelt unterstreichen", dur: 9000, html: () => `
    ${gs({ line: true, res: SR, car: SK, dbl: true, nwDbl: true })}
    ${say("Alles gerechnet. Unterstreiche das Ergebnis <b>doppelt</b>.")}
    ${nw("<b>Ergebnis:</b> 7352 − 2816 = 4536", "div", "rule")}` },
  { eyebrow: "Kontrolle", title: "Stimmt das Ergebnis?", dur: 10000, html: () => `
    ${G([4536, 2816], "+", { n: 4, line: true, res: { 0: 2, 1: 5, 2: 3, 3: 7 }, car: { 1: 1, 3: 1 }, dbl: true, nwRes: [0, 1, 2, 3] })}
    ${say("Mach die Probe mit Plus: Ergebnis + untere Zahl muss die obere Zahl geben.")}
    ${nw("4536 + 2816 = 7352 ✔", "div", "math small")}` },
  { eyebrow: "Merke", title: "Die Regeln", dur: 12000, html: () => `
    ${G(S, "−", { n: SN, line: true, res: SR, car: SK, dbl: true })}
    ${nw("<b>Merke:</b> Stellengerecht untereinander schreiben. Rechts beginnen. Von unten nach oben ergänzen. Geht es nicht, rechne bis zur nächsten 10 und schreibe 1 als Übertrag in die nächste Spalte. Der Übertrag wird dort zur unteren Zahl dazugezählt.", "div", "rule")}` },
  { eyebrow: "Achtung · Nullen oben", title: "Verschieden lang und mit Nullen", dur: 10000, html: () => `
    ${G([6004, 357], "−", { n: 4, nwRow: 1 })}
    ${say("357 rückt <b>nach rechts</b>: Einer unter Einer. Oben stehen zwei Nullen. Das ist kein Problem, du ergänzt einfach bis zur 10.")}` },
  { eyebrow: "Achtung · Nullen oben", title: "Ergänzen bis zur 10", dur: 13000, html: () => `
    ${G([6004, 357], "−", { n: 4, line: true, res: { 0: 7, 1: 4, 2: 6, 3: 5 }, car: { 1: 1, 2: 1, 3: 1 }, dbl: true, nwRes: [0, 1, 2, 3], nwCar: [1, 2, 3] })}
    ${nw("7 + 7 = 14 · 6 + 4 = 10 · 4 + 6 = 10 · 1 + 5 = 6", "div", "math small")}
    ${say("Bei den Tausendern steht unten nur der Übertrag 1. Also 1 plus wie viel ist 6? Das sind 5.")}` },
  { eyebrow: "Profi · Zwei Zahlen abziehen", title: "Erst unten zusammenzählen", dur: 12000, html: () => `
    ${G([853, 214, 325], "−", { n: 3, line: true, cur: 0, res: { 0: 4 }, car: { 1: 1 }, nwRes: [0], nwCar: [1] })}
    ${say("Ziehst du zwei Zahlen ab, addierst du zuerst die unteren Ziffern: 4 + 5 = 9. Dann ergänzen: 9 plus wie viel ist 3? Geht nicht, also bis 13: 9 + 4 = 13.")}` },
  { eyebrow: "Profi · Zwei Zahlen abziehen", title: "Weiter wie immer", dur: 11000, html: () => `
    ${G([853, 214, 325], "−", { n: 3, line: true, res: { 0: 4, 1: 1, 2: 3 }, car: { 1: 1 }, dbl: true, nwRes: [1, 2] })}
    ${nw("1 + 2 + 1 = 4 · 4 + 1 = 5 &nbsp;&nbsp; 2 + 3 = 5 · 5 + 3 = 8", "div", "math small")}
    ${say("Ergebnis: 853 − 214 − 325 = 314.")}` },
  { eyebrow: "Zusammenfassung", title: "Das Wichtigste", dur: 12000, html: () => `
    <div class="boxes">
      <div class="ibox"><span class="inum">1</span><b>Aufschreiben</b>Einer unter Einer. Minus und Strich nicht vergessen.</div>
      <div class="ibox"><span class="inum">2</span><b>Ergänzen</b>Rechts beginnen. Unten plus wie viel ist oben?</div>
      <div class="ibox"><span class="inum">3</span><b>Übertrag</b>Geht es nicht? Bis zur nächsten 10 rechnen und 1 in die nächste Spalte schreiben.</div>
    </div>` }
];

/* ===== Übungen: jedes Mal neue Zahlen ===== */
const subOk = (nums, minCar) => { const C = calcSub(nums); return C.result > 0 && carries(C.cols) >= minCar; };
const EX = [
  () => { const a = zahl(2), b = zahl(2); ensure(subOk([a, b], 1)); return exercise("−", [a, b], "Zweistellige Zahlen"); },
  () => { const a = zahl(3), b = zahl(3); ensure(subOk([a, b], 1) && a - b >= 100); return exercise("−", [a, b], "Dreistellige Zahlen"); },
  () => { const a = zahl(4), b = zahl(rnd(2, 3)); ensure(subOk([a, b], 1)); return exercise("−", [a, b], "Verschieden lange Zahlen"); },
  () => { const a = zahl(4), b = zahl(4); ensure(subOk([a, b], 2) && a - b >= 1000); return exercise("−", [a, b], "Vierstellige Zahlen"); },
  () => { const L = rnd(3, 4), s = String(zahl(L)).split(""); s[rnd(1, L - 2)] = "0"; if (L === 4 && rnd(0, 1)) s[2] = "0"; const a = +s.join(""), b = zahl(L - 1); ensure(subOk([a, b], 2)); return exercise("−", [a, b], "Mit Null in der oberen Zahl"); },
  () => { const a = zahl(3), b = zahl(3), c = zahl(rnd(2, 3)); ensure(subOk([a, b, c], 1) && a - b - c >= 50); return exercise("−", [a, b, c], "Zwei Zahlen abziehen"); }
];
startApp({ key: "mathe5-subtraktion", steps, exercises: EX });
