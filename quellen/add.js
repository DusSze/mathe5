/* ===== Schriftliche Addition: Erklärung (eigenes Beispiel 2568 + 1375) ===== */
const A = [2568, 1375], AN = 4;
const ga = (o) => G(A, "+", { n: AN, ...o });
const AR = { 0: 3, 1: 4, 2: 9, 3: 3 }, AK = { 1: 1, 2: 1 };
const steps = [
  { eyebrow: "Überblick", title: "Das lernst du hier", dur: 9000, html: () => `
    ${say("Große Zahlen addierst du schriftlich. So geht es Schritt für Schritt.", false)}
    <div class="boxes">
      <div class="ibox"><span class="inum">1</span><b>Untereinander schreiben</b>Einer unter Einer, Zehner unter Zehner …</div>
      <div class="ibox"><span class="inum">2</span><b>Von rechts rechnen</b>Du beginnst immer bei den Einern.</div>
      <div class="ibox"><span class="inum">3</span><b>Übertrag</b>Ist eine Spalte größer als 9, wandert der Zehner in die nächste Spalte.</div>
    </div>` },
  { eyebrow: "Schritt 1 · Untereinander schreiben", title: "Die erste Zahl", dur: 9000, html: () => `
    ${ga({ rows: 1, nwRow: 0 })}
    ${say("Schreibe die erste Zahl in die Kästchen. Jede Ziffer bekommt ein eigenes Kästchen. Oben stehen die Stellen: <b>T</b>ausender, <b>H</b>underter, <b>Z</b>ehner, <b>E</b>iner.")}` },
  { eyebrow: "Schritt 1 · Untereinander schreiben", title: "Einer unter Einer", dur: 9000, html: () => `
    ${ga({ ops: false, nwRow: 1 })}
    ${say("Die zweite Zahl kommt genau darunter: <b>Einer unter Einer</b>, Zehner unter Zehner, Hunderter unter Hunderter …")}` },
  { eyebrow: "Schritt 2 · Das Rechenzeichen", title: "Das Pluszeichen", dur: 7000, html: () => `
    ${ga({ nwOp: true })}
    ${say("Vergiss das <b>Pluszeichen</b> nicht. Es steht links vor der unteren Zahl.")}` },
  { eyebrow: "Schritt 3 · Der Strich", title: "Strich mit dem Lineal", dur: 9000, html: () => `
    ${ga({ line: true, nwLine: true })}
    ${say("Ziehe mit dem Lineal einen <b>Strich</b>. Lass darüber <b>eine Zeile frei</b>. Dort schreibst du gleich den Übertrag hin.")}` },
  { eyebrow: "Schritt 4 · Die Einer", title: "Beginne rechts", dur: 9000, html: () => `
    ${ga({ line: true, cur: 0 })}
    ${say("Du beginnst immer <b>rechts bei den Einern</b>. Addiere die beiden Ziffern.")}
    ${nw("8 + 5 = 13", "div", "math")}` },
  { eyebrow: "Schritt 4 · Die Einer", title: "13 ist größer als 9", dur: 11000, html: () => `
    ${ga({ line: true, cur: 0, res: { 0: 3 }, car: { 1: 1 }, nwRes: [0], nwCar: [1] })}
    <div class="math">8 + 5 = 13</div>
    ${say("13 sind 1 Zehner und 3 Einer. Die <b>3</b> schreibst du unter den Strich. Die <b>1</b> ist der <b>Übertrag</b>: Sie kommt klein in die Zehnerspalte.")}` },
  { eyebrow: "Schritt 5 · Die Zehner", title: "Denk an den Übertrag", dur: 10000, html: () => `
    ${ga({ line: true, cur: 1, res: { 0: 3, 1: 4 }, car: { 1: 1, 2: 1 }, nwRes: [1], nwCar: [2] })}
    ${say("Addiere die Zehner <b>und den Übertrag</b>.")}
    ${nw("6 + 7 + 1 = 14 → schreibe 4, Übertrag 1", "div", "math small")}` },
  { eyebrow: "Schritt 5 · Die Hunderter", title: "Kein Übertrag", dur: 9000, html: () => `
    ${ga({ line: true, cur: 2, res: { 0: 3, 1: 4, 2: 9 }, car: AK, nwRes: [2] })}
    ${say("5 + 3 + 1 = 9. Das ist nicht größer als 9. Es gibt <b>keinen Übertrag</b>.")}
    ${nw("5 + 3 + 1 = 9 → schreibe 9", "div", "math small")}` },
  { eyebrow: "Schritt 5 · Die Tausender", title: "Die letzte Spalte", dur: 8000, html: () => `
    ${ga({ line: true, cur: 3, res: AR, car: AK, nwRes: [3] })}
    ${say("Zum Schluss die Tausender.")}
    ${nw("2 + 1 = 3 → schreibe 3", "div", "math small")}` },
  { eyebrow: "Schritt 6 · Fertig", title: "Doppelt unterstreichen", dur: 9000, html: () => `
    ${ga({ line: true, res: AR, car: AK, dbl: true, nwDbl: true })}
    ${say("Alles addiert. Unterstreiche das Ergebnis <b>doppelt</b>.")}
    ${nw("<b>Ergebnis:</b> 2568 + 1375 = 3943", "div", "rule")}` },
  { eyebrow: "Merke", title: "Die Regeln", dur: 12000, html: () => `
    ${G(A, "+", { n: AN, line: true, res: AR, car: AK, dbl: true })}
    ${nw("<b>Merke:</b> Stellengerecht untereinander schreiben. Rechenzeichen und Strich nicht vergessen. Rechts bei den Einern beginnen. Ist eine Spalte größer als 9, kommt der Übertrag in die nächste Spalte.", "div", "rule")}` },
  { eyebrow: "Achtung · Verschieden lange Zahlen", title: "Die kürzere Zahl rückt nach rechts", dur: 10000, html: () => `
    ${G([3047, 586], "+", { n: 4, nwRow: 1 })}
    ${say("586 hat nur 3 Stellen. Sie rückt <b>nach rechts</b>, damit die <b>Einer unter den Einern</b> stehen. Vorne bleibt das Kästchen leer.")}` },
  { eyebrow: "Achtung · Verschieden lange Zahlen", title: "Rechnen wie immer", dur: 11000, html: () => `
    ${G([3047, 586], "+", { n: 4, line: true, res: { 0: 3, 1: 3, 2: 6, 3: 3 }, car: { 1: 1, 2: 1 }, dbl: true, nwRes: [0, 1, 2, 3], nwCar: [1, 2] })}
    ${say("Wo unten nichts steht, rechnest du einfach mit der oberen Ziffer weiter.")}
    ${nw("7 + 6 = 13 · 4 + 8 + 1 = 13 · 0 + 5 + 1 = 6 · 3", "div", "math small")}` },
  { eyebrow: "Profi · Drei Zahlen", title: "Drei Zahlen addieren", dur: 11000, html: () => `
    ${G([478, 356, 289], "+", { n: 4, line: true, cur: 0, res: { 0: 3 }, car: { 1: 2 }, nwRes: [0], nwCar: [1] })}
    ${say("Bei drei Zahlen addierst du alle Ziffern einer Spalte. 8 + 6 + 9 = 23. Der Übertrag ist diesmal <b>2</b>.")}` },
  { eyebrow: "Profi · Drei Zahlen", title: "Weiter wie immer", dur: 11000, html: () => `
    ${G([478, 356, 289], "+", { n: 4, line: true, res: { 0: 3, 1: 2, 2: 1, 3: 1 }, car: { 1: 2, 2: 2 }, dbl: true, nwRes: [1, 2, 3], nwCar: [2] })}
    ${nw("7 + 5 + 8 + 2 = 22 · 4 + 3 + 2 + 2 = 11", "div", "math small")}
    ${say("Bei den Hundertern kommt 11 heraus. Die 1 vorne kommt ganz nach links ins Ergebnis.")}` },
  { eyebrow: "Zusammenfassung", title: "Das Wichtigste", dur: 12000, html: () => `
    <div class="boxes">
      <div class="ibox"><span class="inum">1</span><b>Aufschreiben</b>Einer unter Einer. Plus und Strich nicht vergessen.</div>
      <div class="ibox"><span class="inum">2</span><b>Rechnen</b>Rechts beginnen. Spalte für Spalte nach links.</div>
      <div class="ibox"><span class="inum">3</span><b>Übertrag</b>Größer als 9? Die Zehnerziffer kommt klein in die nächste Spalte.</div>
    </div>` }
];

/* ===== Übungen: jedes Mal neue Zahlen ===== */
const EX = [
  () => { const a = zahl(3), b = zahl(3); ensure(carries(calcAdd([a, b]).cols) >= 1); return exercise("+", [a, b], "Zwei dreistellige Zahlen"); },
  () => { const a = zahl(4), b = zahl(rnd(2, 3)); ensure(carries(calcAdd([a, b]).cols) >= 1); return exercise("+", pick([[a, b], [b, a]]), "Verschieden lange Zahlen"); },
  () => { const a = zahl(4), b = zahl(4); ensure(a + b < 10000 && carries(calcAdd([a, b]).cols) >= 2); return exercise("+", [a, b], "Zwei vierstellige Zahlen"); },
  () => { const a = zahl(3), b = zahl(3), c = zahl(rnd(2, 3)); ensure(carries(calcAdd([a, b, c]).cols) >= 2); return exercise("+", [a, b, c], "Drei Zahlen"); },
  () => { const a = zahl(5), b = zahl(4); ensure(carries(calcAdd([a, b]).cols) >= 2); return exercise("+", [a, b], "Große Zahlen"); }
];
startApp({ key: "mathe5-addition", steps, exercises: EX });
