# usage: python3 mut7.py <worktree> <mutant-id>  — applique UN mutant (remplacement exact, unique) sur cb83d208b
import sys, pathlib, glob
W = pathlib.Path(sys.argv[1]); m = sys.argv[2]
PS = "src/modules/einsatzsteuerung/planSenden.js"; UF = "src/modules/verwaltung/urlaubFreigabenLesen.js"; ST = "src/lib/sitzung-tot.js"
EW = "src/modules/bestaetigung/erinnerungenWoche.js"
SQL = glob.glob(str(W / "supabase/migrations/20261106150200_*.sql"))[0]
M = {
 # repris du T6
 "MU1": (PS, "const roh = e && (e.zellName || e.name);\n    if (!roh) continue;\n    if (stammdaten", "const roh = e && e.name;\n    if (!roh) continue;\n    if (stammdaten"),
 "MU3": (UF, "  const vorher = zaehler();\n  const v = await fn();\n  const tot = sitzungTot() || zaehler() !== vorher;",
             "  const vorher = zaehler(); const totV = sitzungTot();\n  const v = await fn();\n  const tot = totV || zaehler() !== vorher;"),
 # tour 7
 "N1": (PS, "    if (stammdaten && !zelleHatEmpfaenger(e, stammdaten)) continue;   //  MJ1", "    //  MJ1"),
 "N2": (PS, "  if (e.maId && String(e.maId).trim()) return true;\n  return !!(", "  if (e.maId && String(e.maId).trim()) return true;\n  return false && !!("),
 "N3": (PS, "  if (e.maId && String(e.maId).trim()) return true;\n", ""),
 "N4": (PS, "...[...ficheName.values()].map((f) => wKey(week.tag, f))], stammdaten || {}));", "...[...ficheName.values()].map((f) => wKey(week.tag, f))], null));"),
 "N5": (PS, "return !!name && personHatEmpfaenger(eins, name, stammdaten) && waSchluesselImText", "return !!name && waSchluesselImText"),
 "N6": (PS, "if (stammdaten && !zelleHatEmpfaenger(e, stammdaten)) { out.set(`${week.tag}_${e.block}_${e.tag}_${e.pi}`, \"ohneAkte\"); continue; }", "if (stammdaten && !zelleHatEmpfaenger(e, stammdaten)) continue;"),
 "N7": (ST, "  meldungen += 1;\n", ""),
 "N8": (UF, "const tot = sitzungTot() || zaehler() !== vorher;", "const tot = sitzungTot();"),
 "N9": (PS, "a = await sitzungsLesung(\"state:antraege\", () => sGet(\"state:antraege\", []));", "a = await sGet(\"state:antraege\", []);"),
 "N10": (PS, "await (lesen ? l(week.tag) : sitzungsLesung(\"state:conf2\", () => l(week.tag)))", "await l(week.tag)"),
 "N11": (EW, "    if (f && f.id) ids.add(String(f.id).trim());", "    void f;"),
 "N12": (PS, "return alle.some((k) => !gehen.has(k)) ? \"inApp\" : null;", "return null;"),
 # SQL
 "S5": (SQL, "select 1 from abw a where a.aid = '' and a.nk <> ''", "select 1 from abw a where a.nk <> ''"),
 "S7": (SQL, "select a.von, a.bis, a.aid, a.nk from public.bestaetigung_abwesenheiten(p_antraege, p_freigaben) a\n", "select a.von, a.bis, a.aid, a.nk from public.bestaetigung_abwesenheiten(p_antraege, p_freigaben) a where a.gueltig\n"),
 "S8": (SQL, "         public.bestaetigung_name_norm(f.v ->> 'name'),", "         public.namens_schluessel(coalesce(f.v ->> 'name', '')),"),
 "S9": (SQL, "           public.bestaetigung_name_norm(x.name) as zk", "           public.namens_schluessel(x.name) as zk"),
}
f, a, b = M[m]; p = pathlib.Path(f) if f.startswith("/") else W / f; s = p.read_text()
assert s.count(a) == 1, (m, s.count(a)); p.write_text(s.replace(a, b)); print("applied", m)
