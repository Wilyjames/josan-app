# usage: python3 mut8.py <worktree> <id> — applique UN mutant (remplacement exact, unique) sur 1b37d2c48
import sys, pathlib, glob
W = pathlib.Path(sys.argv[1]); m = sys.argv[2]
PS = "src/modules/einsatzsteuerung/planSenden.js"
SQL = glob.glob(str(W / "supabase/migrations/20261106150200_*.sql"))[0]
M = {
 "T1": (PS, "  return !!ficheFuer(stammdaten, e.name, eins || [e]);\n}", "  if (e.maId && String(e.maId).trim()) return true;\n  return !!ficheFuer(stammdaten, e.name, eins || [e]);\n}"),
 "T2": (PS, "  if (o && stammdaten && String(o).split(\",\").includes(zellId(e)) && zelleHatEmpfaenger(e, stammdaten, eins)) return null;\n", ""),
 "T3": (PS, " Object.assign(ws, verwaist); return ws; });", " return ws; });"),
 "T4": (PS, "  return { ...Object.fromEntries(keys.map((k) => [k, t])), ...waVerwaist(week, eins, keys, stammdaten) };", "  return { ...Object.fromEntries(keys.map((k) => [k, t])) };"),
 "T5": (PS, "    if (ws && aktuell(e)) continue;", "    if (false && ws && aktuell(e)) continue;"),
 "T6": (PS, "    return !(am && am > t);", "    return true;"),
 "T7": (PS, "    || einsaetze.some((e) => gleicherName(e.name, n) && !waZelleGesendet(ws, week, e, stammdaten, einsaetze)));", "    || false);"),
 "T8": (PS, "    const gesendet = waZelleGesendet(ws, week, kanon[i], stammdaten, kanon);", "    const gesendet = ws[wKey(week.tag, e.name)];"),
 "T9": (PS, "\n    && (eins || []).filter((e) => e && gleicherName(e.name, name)).every((e) => !zelleHatEmpfaenger(e, stammdaten || {}, eins) || !!waZelleGesendet(ws, week, e, stammdaten, eins));", ";"),
 "T10": (PS, "      for (const x of k.namen) if (!out.some((y) => namensSchluessel(y) === namensSchluessel(x))) out.push(x);", "      { for (const x of k.namen) out.push(x); break; }"),
 "T11": (PS, "  const kanon = stammdaten ? personenKanon(einsaetze, stammdaten).eins : einsaetze;", "  const kanon = einsaetze;"),
 "T12": (PS, " && zelleHatEmpfaenger(e, stammdaten, eins)) return null;", ") return null;"),
 "T13": (PS, "      && !zelleHatEmpfaenger(e, stammdaten, eins)).map(zellId);", ").map(zellId);"),
 "Q1": (SQL, "       and position(',' || ('b' || e.bi || ':t' || e.d || ':p' || e.pi) || ',' in ',' || coalesce(p_wa ->> ('ohne:' || e.wk), '') || ',') = 0\n", ""),
 "Q2": (SQL, "public.bestaetigung_trim(x.ma_zelle) as zid", "coalesce(btrim(x.ma_zelle), '') as zid"),
 "Q3": (SQL, "position(',' || ('b' || e.bi || ':t' || e.d || ':p' || e.pi) || ',' in ',' || coalesce(p_wa ->> ('ohne:' || e.wk), '') || ',') = 0", "position(('b' || e.bi || ':t' || e.d || ':p' || e.pi) in coalesce(p_wa ->> ('ohne:' || e.wk), '')) = 0"),
 "Q4": (SQL, "\\u3000\\ufeff]+|[\\t\\n", "\\u3000\\ufeff]+|[\\n"),
 "Q5": (SQL, "left(public.bestaetigung_trim(a.v ->> 'von'), 10) as von_t", "left(btrim(coalesce(a.v ->> 'von', '')), 10) as von_t"),
 "Q6": (SQL, "public.bestaetigung_trim(f.v ->> 'mitarbeiterId'),", "btrim(coalesce(f.v ->> 'mitarbeiterId', '')),"),
}
f, a, b = M[m]; p = pathlib.Path(f) if f.startswith("/") else W / f; s = p.read_text()
assert s.count(a) == 1, (m, s.count(a)); p.write_text(s.replace(a, b)); print("applied", m)
