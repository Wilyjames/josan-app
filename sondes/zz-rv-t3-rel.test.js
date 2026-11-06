// SONDE T3 jetable — chemins relationnels (ma_dokumente → cloches / erinnerungen). DONNÉES INVENTÉES.
import { it, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { basisAufbauen, als, DROLES } from "./_basis.js";
const OUT = "/tmp/claude-0/-home-user-josan-app/924d47fe-9cef-56dd-8315-ab7e5fe27af1/scratchpad/sondes-t3-rel.json";
const R = {}; let db; const q = async (t, p) => (await db.query(t, p)).rows;
beforeAll(async () => {
  db = await basisAufbauen({ ohne: process.env.DF_ROT === "1" ? Object.values((await import("./_basis.js")).DF) : [] });
  const m = (await q("insert into public.mitarbeiter (name, source_key) values ('Bert Brandt', 'ma:bert-b') returning id"))[0].id;
  const t = (await q("insert into public.dokument_typen (name, kategorie, voraussetzung_fuer_funktionen) values ('AUDITG25', 'medizinisch', '{}') returning id"))[0].id;
  await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + 30)", [m, t]);
  R.pruefen = (await q("select public.dokumente_ablauf_pruefen() r"))[0].r;
  await q("update public.erinnerungen set naechste_am = now() - interval '1 day'");
  try { R.verarb = (await q("select public.erinnerungen_verarbeiten() r"))[0].r; } catch (e) { R.verarbErr = e.message; }
  try { await q("update public.erinnerungen set naechste_am = now() - interval '1 day'"); R.verarb2 = (await q("select public.erinnerungen_verarbeiten() r"))[0].r; } catch (e) { R.verarbErr2 = e.message; }
}, 1800000);
afterAll(async () => { fs.writeFileSync(OUT + (process.env.DF_ROT === "1" ? ".rot" : ""), JSON.stringify(R, null, 1)); await db.close(); });
it("rel", async () => {
  R.notifAll = await q("select n.typ, n.titel, n.text, n.quelle_id, n.an, p.drole from public.notifications n left join public.profiles p on p.id = n.empfaenger_id where n.text like '%AUDITG25%' or n.titel like '%AUDITG25%'");
  for (const n of [...DROLES, "ma"]) {
    R[n] = await als(db, n, async () => {
      const o = {};
      for (const [k, sql] of [["notif", "select typ, text, ref_tabelle, ref_id is not null as ref from public.notifications where text like '%AUDITG25%'"],
        ["glocke", "select typ, text from public.glocke_meldungen(null) where text like '%AUDITG25%'"],
        ["erinn", "select typ, ref_tabelle, naechste_am::date::text, stufe from public.erinnerungen"],
        ["evl", "select typ, tabelle, aktion, payload from public.event_log where payload::text like '%AUDITG25%' or payload::text like '%ablauf_am%'"]]) {
        try { o[k] = await q(sql); } catch (e) { o[k] = "ERR " + e.code; }
      }
      return o;
    });
  }
});
