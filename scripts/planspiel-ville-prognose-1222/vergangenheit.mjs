// C4-PROGNOSE · un passé INVENTÉ mais vraisemblable pour le banc (scripts/planspiel-abnahme-1222/bank.mjs) : woche.mjs date toutes les réponses
// des dernières 72 heures ; une relecture « ce qu'on savait ce lundi-là » a besoin de dates propres à chaque Schicht. Base PGlite locale seulement.
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
/** « 251222 » ou autre : le lundi vient de la semaine elle-même (state:ln porte les jours). */
export async function vergangenheitSetzen(db, { jetzt = Date.now() } = {}) {
  const q = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; };
  const w = (k, v) => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]);
  const [conf2, wa, durch, ln, anwesen] = await Promise.all(["conf2", "wa", "durchfuehrung", "ln", "anwesen"].map((k) => q("state:" + k)));
  // le jour et l'heure de début de chaque poste : lus de la présence (ts = jour et heure du début) ; sinon de la forme du poste
  const beginn = new Map(); for (const [id, a] of Object.entries(anwesen || {})) { const m = /^(.+)_(\d+)_(\d+)_(\d+)$/.exec(id); if (m && a.ts) beginn.set(`${m[1]}|${m[2]}|${m[3]}`, Date.parse(a.ts)); }
  const montag = new Map(); for (const [k, t] of beginn) { const [tag, , d] = k.split("|"); montag.set(tag, t - Number(d) * 86400000); }
  const H = 3600000, zahl = { zusage: 0, absage: 0, stumm: 0, nicht: 0, ln: 0 };
  for (const [wk, x] of Object.entries(conf2 || {})) {
    const tag = wk.slice(0, wk.indexOf("_")), mo = montag.get(tag);
    for (const [s, r] of Object.entries(x.schichten || {})) {
      const [, b, d] = /^b(\d+):t(\d+):p(\d+)$/.exec(s) || []; if (mo == null) continue;
      const t = beginn.get(`${tag}|${b}|${d}`) ?? mo + Number(d) * 86400000, z = hash(wk + s), vorbei = t < jetzt; wa[wk] = new Date(mo - 96 * H).toISOString();
      const D = durch[wk] && durch[wk].schichten;
      if (vorbei && z < 0.05) { delete x.schichten[s]; if (D) delete D[s]; zahl.stumm += 1; continue; }
      if (vorbei && z < 0.1) { x.schichten[s] = { st: "abgelehnt", ts: new Date(t - (6 + 60 * hash(s + wk)) * H).toISOString(), quelle: "app", grund: "Termin (erfunden)" }; if (D) delete D[s]; zahl.absage += 1; continue; }
      const ts = t - (z < 0.35 ? 2 + 20 * hash(s + wk) : 40 + 50 * hash(s + wk)) * H;
      if (ts > jetzt) { delete x.schichten[s]; zahl.stumm += 1; continue; }
      r.ts = new Date(ts).toISOString(); zahl.zusage += 1;
      if (D && D[s]) { D[s].ts = new Date(t + 10 * H).toISOString(); if (z > 0.96) { D[s].st = "nicht_durchgefuehrt"; zahl.nicht += 1; } }
    }
  }
  for (const id of Object.keys(anwesen || {})) delete anwesen[id];   // la présence du banc confirmerait même les Schichten perdues
  for (const [k, r] of Object.entries(ln || {})) { const [tag, b, d] = k.split("|"), t = beginn.get(`${tag}|${b}|${d}`); if (t == null) continue; r.ts = new Date(t + 20 * H).toISOString(); const p = t + (hash(k) < 0.12 ? 9 : 2) * 24 * H; if (r.geprueftAm) { if (p < jetzt) r.geprueftAm = new Date(p).toISOString(); else { delete r.geprueftAm; r.st = "hochgeladen"; } } zahl.ln += 1; }
  await Promise.all([w("state:conf2", conf2), w("state:wa", wa), w("state:durchfuehrung", durch), w("state:ln", ln), w("state:anwesen", anwesen), w("state:ist", {})]);
  // des décisions inventées, prises deux jours avant (journal de l'app) : des Schichten qui ont eu lieu, une qui a été refusée, une à venir
  const ab = jetzt - 26 * 86400000, alle = [...beginn].filter(([, t]) => t > ab).sort((x, y) => x[1] - y[1]), je = new Map();
  for (const [wk, x] of Object.entries(conf2 || {})) for (const [s, r] of Object.entries(x.schichten || {})) { const [, b, d, pi] = /^b(\d+):t(\d+):p(\d+)$/.exec(s) || [], k = `${wk.slice(0, wk.indexOf("_"))}|${b}|${d}`; if (!je.has(k)) je.set(k, []); je.get(k).push({ pi, nein: r.st === "abgelehnt" }); }
  const vorbei = alle.filter(([k, t]) => t < jetzt - 86400000 && je.has(k)), mitNein = vorbei.filter(([k]) => je.get(k).some((x) => x.nein)).slice(0, 4), ohne = vorbei.filter(([k]) => !je.get(k).some((x) => x.nein)).slice(-4), kommt = [...je.keys()].map((k) => { const [tag, , d] = k.split("|"); return [k, montag.has(tag) ? montag.get(tag) + Number(d) * 86400000 : 0]; }).filter(([, t]) => t > jetzt + 36 * H).slice(0, 1);
  let nr = 0; const zeile = async (k, t, stunden, mitPosten = true) => { nr += 1; await db.query("insert into public.event_log (typ, quelle_key, domaene, aktion, akteur_name, rolle, ref_text, nachher, payload, am) values ('szenario_uebernommen', 'verlauf', 'system', 'szenario_uebernommen', 'Erfundene Leitung', 'Geschäftsführung', $1, 'ganz', $2, $3)",
    [`plan-erfunden-${nr}`, JSON.stringify({ id: `ev-erfunden-${nr}`, details: { titel: "Ausfall ersetzen (erfunden)", ...(stunden == null ? {} : { erwartetStunden: stunden }), schritte: [{ art: "plan.besetzen", stand: "erledigt", ...(mitPosten ? { posten: `${k}|${je.get(k)[0].pi}` } : {}) }] } }), new Date(Math.min(jetzt - H, t - 48 * H)).toISOString()]); };
  for (const [k, t] of [...mitNein, ...ohne, ...kommt]) await zeile(k, t, 15);
  if (ohne[0]) await zeile(...ohne[0], 7.5, false);
  zahl.entscheidungen = nr;
  const zeilen = (await db.query("select montag::text as montag, max(stunden) as basis from public.zwilling_kette_woche group by montag order by montag")).rows;
  for (const z of zeilen) { let h = Number(z.basis) || 450; for (let g = 1; g <= 7; g += 1) { if (g > 1) h = Math.max(0, h - Math.round(20 * hash(z.montag + g)) / 1); await db.query("update public.zwilling_kette_woche set stunden = $3 where montag = $1 and glied = $2", [z.montag, g, h]); } }
  return { ...zahl, wochen: zeilen.length };
}
