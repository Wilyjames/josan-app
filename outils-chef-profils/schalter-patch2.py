# Patch LOCAL (jamais committé) du monde de banc : exécute les ein_sql EXACTS du dossier A.schalter (valeurs "an"/"ein"/portes c15),
# puis loggue chaque beweis_sql. Fichier : $SCHALTER_SQL (JSON [{nr,ein,beweis,erwartet}]).
import sys
p=sys.argv[1]; s=open(p).read()
anker='  const n = (await db.query("select count(*)::int n, sum(octet_length(value))::bigint b from public.app_state")).rows[0];'
if 'SCHALTER_SQL' in s: sys.exit(0)
assert anker in s, "anker"
neu='''  if (process.env.SCHALTER_SQL) { const L = JSON.parse((await import("node:fs")).readFileSync(process.env.SCHALTER_SQL, "utf8")); let ok = 0; const ko = [];
    for (const e of L) { try { for (const q of e.ein.split(/;\\s*(?=update|insert|delete|select|$)/i).map((x) => x.trim()).filter(Boolean)) await db.query(q); const w = (await db.query(e.beweis)).rows[0]; const v = w ? Object.values(w)[0] : "∅"; if (String(v) === String(e.erwartet)) ok++; else ko.push(e.nr + "=" + v); } catch (err) { ko.push(e.nr + "!" + String(err.message).slice(0, 60)); } }
    log("SCHALTER_SQL: " + ok + "/" + L.length + " EIN" + (ko.length ? " — KO " + ko.join(" ; ") : "")); }
'''
s=s.replace(anker, neu+anker); open(p,'w').write(s)
