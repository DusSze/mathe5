"""Baut die Mathe-5-Seiten aus den Bausteinen. Aufruf: python3 build.py <Zielordner>"""
import sys, os
SRC = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
rd = lambda f: open(os.path.join(SRC, f), encoding="utf-8").read()
BTN = ('\n<!-- App-Navigation -->\n<a href="../index.html" id="app-zurueck" aria-label="Zur Übersicht" '
       'style="position:fixed;left:10px;bottom:10px;z-index:99999;background:#1f5fbf;color:#fff;'
       'font:600 14px system-ui,sans-serif;padding:8px 12px;border-radius:999px;text-decoration:none;'
       'box-shadow:0 2px 8px rgba(0,0,0,.25);opacity:.85">&#8592; Übersicht</a>'
       '<style>@media print{#app-zurueck{display:none!important}}</style>\n')
os.makedirs(os.path.join(OUT, "rechnen"), exist_ok=True)
def write(name, html):
    open(os.path.join(OUT, "rechnen", name), "w", encoding="utf-8").write(html)
css = rd("common.css") + "\n" + rd("grid.css")
for slug, title, sym, js in [("schriftliche-addition", "Schriftliche Addition", "+", "add.js"),
                             ("schriftliche-subtraktion", "Schriftliche Subtraktion", "−", "sub.js")]:
    h = rd("page.html").replace("__CSS__", css).replace("__TITLE__", title).replace("__SYM__", sym)
    h = h.replace("__JS__", rd("engine.js") + "\n" + rd("schriftlich.js") + "\n" + rd(js)).replace("__NAV__", BTN)
    write(slug + ".html", h)
gcss = rd("gn.css") + "\n" + rd("grid.css") + "\n" + rd("gn_extra.css")
for slug, lv, badge, title in [("gn-mindeststandard", "M", '<span class="badge" style="background:#f39200">Mindeststandard</span>', "Gelingensnachweis Rechnen Mindest"),
                               ("gn-regelstandard", "R", '<span class="badge">Regelstandard</span>', "Gelingensnachweis Rechnen")]:
    h = rd("gn_page.html").replace("__CSS__", gcss).replace("__TITLE__", title).replace("__BADGE__", badge)
    js = rd("schriftlich.js") + f'\nconst LEVEL = "{lv}", MIN = 20;\n' + rd("gn_tasks.js") + "\n" + rd("gn_engine.js")
    write(slug + ".html", h.replace("__JS__", js).replace("__NAV__", BTN))
print("ok")
