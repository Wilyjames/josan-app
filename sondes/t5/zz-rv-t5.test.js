// SONDE contre-relecture T4 (jetable). DONNÉES INVENTÉES.
import { it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { basisAufbauen, als, DF_ALLE } from "./_basis.js";
const R = {}; let db; const q = async (t, p) => (await db.query(t, p)).rows;
it("t4", async () => {
  db = await basisAufbauen({ ohne: process.env.DF_ROT === "1" ? DF_ALLE : [] });
  const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "bert-b", name: "Bert Brandt" }] });
  await q("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify({ verwaltung: "an", verwaltung_dokumente: "an" })]);
  const heute = (await q("select (current_date + 30)::text d"))[0].d;
  await setzen("state:verwaltung", { dokumentTypen: [
      { id: "t-med", name: "MEDTYP-G25", kategorie: "medizinisch" },
      { id: "t-ohne", name: "OHNEKAT-Attest" },
      { id: "t-frei", name: "FREITYP-Sipo", kategorie: "schein" }],
    maDokumente: [{ id: "d1", mitarbeiterId: "bert-b", typId: "t-med", ablaufAm: heute },
      { id: "d2", mitarbeiterId: "bert-b", typId: "t-ohne", ablaufAm: heute },
      { id: "d3", mitarbeiterId: "bert-b", typId: "t-frei", ablaufAm: heute }] });
  try { R.angleichen = (await q("select public.kv_spiegel_angleichen('verwaltung', true) r"))[0].r; } catch (e) { R.angleichenErr = e.message.slice(0, 200); }
  R.typen = await q("select name, kategorie::text from public.dokument_typen where name like '%TYP%' or name like 'OHNEKAT%' order by 1");
  R.nDok = (await q("select count(*)::int n from public.ma_dokumente"))[0].n;
  if (R.nDok === 0) { // miroir muet : on pose à la main, comme le ferait le miroir (kategorie absente → 'sonstiges')
    const m = (await q("insert into public.mitarbeiter (name, source_key) values ('Bert Brandt','ma:bert-b') returning id"))[0].id;
    for (const [n, k] of [["MEDTYP-G25", "medizinisch"], ["OHNEKAT-Attest", "sonstiges"], ["FREITYP-Sipo", "schein"]]) {
      const t = (await q("insert into public.dokument_typen (name, kategorie) values ($1, $2::public.dokument_kategorie) returning id", [n, k]))[0].id;
      await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + 30)", [m, t]);
    }
    R.manuel = true; R.typen = await q("select name, kategorie::text from public.dokument_typen where name like '%TYP%' or name like 'OHNEKAT%' order by 1");
  }
  R.pruefen = (await q("select public.dokumente_ablauf_pruefen() r"))[0].r;
  R.elTexte = await q(`select n.text from public.notifications n join public.profiles p on p.id = n.empfaenger_id where p.drole = 'einsatzleiter' and n.typ = 'dokument_ablauf' order by 1`);
  for (const w of ["teamleiter", "einsatzleiter", "qm", "verwaltung"]) R["erinn_" + w] = await als(db, w, async () => (await q("select count(*)::int n from public.erinnerungen where ref_tabelle = 'ma_dokumente'"))[0].n);
  R.audit_tl = await als(db, "teamleiter", async () => (await q("select count(*)::int n from public.event_log where tabelle = 'ma_dokumente'"))[0].n);
  R.audit_tl_ohnekat = await als(db, "teamleiter", async () => (await q("select count(*)::int n from public.event_log e join public.dokument_typen t on t.id::text = e.payload ->> 'typ_id' where e.tabelle = 'ma_dokumente' and t.name like 'OHNEKAT%'"))[0].n);
  // garde
  const g = async () => { try { await q("update public.waechter_uhr set aktiv = true where id = 1"); const a = (await q("select aktiv from public.waechter_uhr where id = 1"))[0]; await q("update public.waechter_uhr set aktiv = false where id = 1"); return "ok " + JSON.stringify(a); } catch (e) { return e.code; } };
  R.garde_avec = await g();
  const def = (await q("select pg_get_functiondef('public.dokumente_ablauf_pruefen()'::regprocedure) d"))[0].d;
  await db.exec(def.replace("-- DROITS-FUITES Ma-2 (06.11.2026)", "-- (repère retiré)"));
  R.garde_sans = await g();
  await db.exec(def.replace("case when r.typ_frei then r.typ_name else 'Ein Nachweis' end", "r.typ_name").replace("'Ein Nachweis läuft in '", "r.typ_name || ' läuft in '"));
  R.garde_repere_garde_texte_revenu = await g();
  fs.writeFileSync(path.join(process.env.RV_OUT || os.tmpdir(), "t5-" + (process.env.TAG||"x")) + (process.env.DF_ROT === "1" ? "-rot" : "") + ".json", JSON.stringify(R, null, 1));
  await db.close();
}, 1800000);
