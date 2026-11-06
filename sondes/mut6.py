# usage: python3 mut6.py <worktree> <mutant-id>  — applique UN mutant (remplacement exact, unique)
import sys, pathlib
W = pathlib.Path(sys.argv[1]); m = sys.argv[2]
PS = "src/modules/einsatzsteuerung/planSenden.js"; UF = "src/modules/verwaltung/urlaubFreigabenLesen.js"
M = {
 "MU1": (PS, "const roh = e && (e.zellName || e.name);\n    if (!roh) continue;\n    if (!an.some", "const roh = e && e.name;\n    if (!roh) continue;\n    if (!an.some"),
 "MU2": (PS, "schreibbar.forEach((k) => { ws[k] = now; });", "add.forEach((a) => { ws[wKey(week.tag, a.name)] = now; }); ficheName.forEach((f) => { ws[wKey(week.tag, f)] = now; });"),
 "MU3": (UF, "  let roh;\n  try { roh = await lesen(VERWALTUNG_SCHLUESSEL, null); }\n  catch { return { stand: \"fehler\", freigaben: null }; }\n  if (sitzungTot()) {",
             "  let roh; const totVorher = sitzungTot();\n  try { roh = await lesen(VERWALTUNG_SCHLUESSEL, null); }\n  catch { return { stand: \"fehler\", freigaben: null }; }\n  if (totVorher) {"),
 "MU4": (PS, "if (f === undefined && freigabenStand !== \"fehler\") {", "if (f === undefined) {"),
 "MU5": (PS, "return planAusschluss({ antraege: Array.isArray(a) ? a : [], freigaben: f, monday });", "return abwesenheitsPruefer({ antraege: Array.isArray(a) ? a : [], freigaben: f || null, monday });"),
 "MU6": (UF, "    try { melden(VERWALTUNG_SCHLUESSEL, { status: 401, message: \"Sitzung abgelaufen\" }); } catch { /* le registre ne casse pas la lecture */ }\n", ""),
 "MU7": (PS, "if (!an.some((n) => gleicherName(e.name, n))) draussen.add", "if (!an.includes(e.name)) draussen.add"),
 "MU8": (PS, "waSchluesselSchreibbar(week, einsaetze, add.map((a) => a.name),", "waSchluesselSchreibbar(week, einsaetze, names,"),
}
f, a, b = M[m]; p = W / f; s = p.read_text()
assert s.count(a) == 1, (m, s.count(a)); p.write_text(s.replace(a, b)); print("applied", m)
