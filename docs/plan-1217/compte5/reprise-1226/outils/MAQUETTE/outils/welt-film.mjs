// Monde inventé : ce que le journal écrit quand on enregistre un Ersatz, un Schaden, un Tankbeleg ; et une décision d'Antrag.
import { NEUE } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/woche.mjs";
export const weltFilm = () => async (db) => {
  const vor = (min) => new Date(Date.now() - min * 6e4).toISOString(), n = (i) => NEUE[i].name; let k = 0;
  const z = async (domaene, aktion, name, rolle, ref, details, min) => { const id = `film-${++k}`; await db.query(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, grund, payload, demo, idempotenz_key, quelle_key)
    values ($1, $2, $3, $4, null, $5, $6, $7, null, null, null, $8::jsonb, false, $9, 'verlauf')`, [vor(min), `${domaene}.${aktion}`, domaene, aktion, name, rolle, ref, JSON.stringify({ id, details }), "verlauf:" + id]); };
  await z("plan", "schicht_getauscht", "Einsatzleitung (Übung)", "einsatzleiter", null, `${n(2)} → ${n(5)}`, 95);
  await z("material", "schaden_gemeldet", n(1), "mitarbeiter", null, "Handlampe", 70);
  await z("kraftstoff", "tankbeleg_eingereicht", n(3), "mitarbeiter", null, "Beleg (Übung)", 50);
  const r = (await db.query("select value from public.app_state where key = 'state:antraege'")).rows[0], a = typeof r.value === "string" ? JSON.parse(r.value) : r.value; const u = a.find((x) => x.typ === "urlaub"); u.status = "genehmigt"; u.entschieden = vor(35);
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:antraege'", [JSON.stringify(a)]);
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const key of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [key]).catch(() => {});
  return `welt-film : ${k} Zeilen im Verlauf, 1 Antrag entschieden`;
};
