// ============================================================
//  M2.fautes-serveur · lot « cloche » (12.11.2026) — public.glocke_meldungen rendait
//  à TOUT profil de bureau TOUTES les cloches de la table, avec leurs euros.
//
//  FAUTE (20261111423100_s_komm_glocke_meldungen_adressen_index.sql, l.23/41/47/64-66) :
//   SECURITY DEFINER ; porte app_state_lesbar('state:notifv2') ; v_alle := glocke_buero() ;
//   « (v_alle or …) ». L'Einsatzleitung, la Verwaltung… recevaient ainsi les cloches
//   « Kraftstoff-Freigabe: 45,00 € » (dispo:kraftstoff), « Lohnabzug … € » (dispo:lohn),
//   « … ausgezahlt » (dépassement de la Wochenschätzung) — des montants que ni la RLS de
//   la table (notifications_select : ses lignes), ni celle des tables Kraftstoff
//   (kraftstoff.select) ne leur ouvrent. Indépendant du masque 422100.
//  CORRECTIF : migration M2 (interrupteur read_from["glocke:kraftstoff_geld_buero"] = "ein").
//   EIN : une session de bureau SANS la vue des montants (ni kraftstoff.select, ni profil
//   actif parmi master/chefin/statistiker/lohn/kraftstoff/fuhrpark = postfachBetraegeSichtbar)
//   ne reçoit plus les cloches Kraftstoff (typ kraftstoff_* / tankbeleg_*, quelle_id ks-*)
//   qui ne sont pas à elle. Ses propres cloches, et toutes les autres familles : inchangées.
//   AUS (absent ou autre valeur) : la fonction rend exactement ce qu'elle rendait.
//  Monde : TOUTES les migrations de l'arbre ; « vorher » = le même monde SANS la migration.
//  Sans la migration, ① et ③ sont ROUGES (② et les témoins sont verts avant comme après) ; avec, tout est vert. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, KONTEN, DROLES } from "../droits-fuites/_basis.js";
import { postfachBetraegeSichtbar } from "../../modules/dateien/postfachGeld.js";

const MIG = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).find((f) => /_m2_glocke_kraftstoff_geld_buero\.sql$/.test(f)) || "(absente)";
const SCHALTER = "glocke:kraftstoff_geld_buero";
// les profils qui VOIENT les montants côté client — ils ne doivent pas bouger
const SEHEN = DROLES.filter((d) => postfachBetraegeSichtbar(d));
// les profils de bureau qui n'ont ni la vue des montants ni kraftstoff.select (mesuré ci-dessous)
const OHNE = ["einsatzleiter", "verwaltung", "unterkunft", "fahrgemeinschaft", "projektmanager", "material"];
const KS = ["ks-frei:t1", "ks-schaetzung:KW46:anna", "ks-lohnabzug:l1", "ks-beleg-mahnung:b1:1"];

async function welt(ohne) {
  const db = await basisAufbauen({ ohne });
  const s = (n) => KONTEN[n].sub;
  await db.query(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id) values
    ($1, 'dispo:kraftstoff', 'kraftstoff_freigabe', 'info', 'Kraftstoff-Freigabe: 4.711,17 €', 'Anna — Vorschlag 40,00 € → freigegeben 4.711,17 €.', 'ks-frei:t1'),
    ($1, 'dispo:kraftstoff', 'kraftstoff_ueber_schaetzung', 'info', 'Kraftstoff über der Wochenschätzung', 'Anna · KW46: 4.722,27 € ausgezahlt', 'ks-schaetzung:KW46:anna'),
    ($2, 'dispo:lohn', 'kraftstoff_lohnabzug', 'info', 'Lohnabzug 4.733,37 €', 'Bert', 'ks-lohnabzug:l1'),
    ($1, 'dispo:kraftstoff', 'tankbeleg_mahnung', 'info', 'Tankbeleg fehlt', 'gesendet 4.744,47 €', 'ks-beleg-mahnung:b1:1'),
    ($3, 'dispo:einsatzleiter', 'tankbeleg_anfordern', 'info', 'Beleg anfordern', 'an dich', 'ks-eigen:el1'),
    ($1, 'dispo:kraftstoff', 'plan_hinweis', 'info', 'Planhinweis', 'ohne Geld', 'plan:x1')`,
  [s("kraftstoff"), s("lohn"), s("einsatzleiter")]);
  return db;
}
const schalter = (db, wert) => (wert == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER])
  : db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value", [SCHALTER, wert]));
const meldungen = (db, n) => als(db, n, async () => (await db.query("select quelle_id, titel, text from public.glocke_meldungen(null) order by quelle_id")).rows);
const ids = (rows) => rows.map((r) => r.quelle_id);
const geld = (rows) => /4\.7\d\d,\d\d/.test(JSON.stringify(rows));

describe("lot cloche · glocke_meldungen ne rend plus les euros Kraftstoff au bureau sans la vue des montants", () => {
  let alt, neu; const vorher = {};
  beforeAll(async () => {
    alt = await welt([MIG]);
    neu = await welt([]);
    for (const n of Object.keys(KONTEN)) vorher[n] = await meldungen(alt, n);
  }, 300000);
  afterAll(async () => { await alt?.close(); await neu?.close(); });

  it("⓪ la faute, AVANT : l'Einsatzleitung et la Verwaltung reçoivent les cloches Kraftstoff des autres, avec leurs euros", () => {
    for (const n of ["einsatzleiter", "verwaltung"]) {
      expect(ids(vorher[n]), n).toEqual(expect.arrayContaining(KS));
      expect(geld(vorher[n]), n).toBe(true);
    }
  });

  it("① EIN : les profils sans la vue des montants ne reçoivent plus aucune cloche Kraftstoff des autres, ni aucun de leurs euros", async () => {
    await schalter(neu, "ein");
    for (const n of OHNE) {
      const r = await meldungen(neu, n);
      for (const k of KS) expect(ids(r), `${n} ${k}`).not.toContain(k);
      expect(geld(r), n).toBe(false);
      expect(ids(r), `${n} : les autres familles restent`).toContain("plan:x1");
    }
  });

  it("② EIN : sa PROPRE cloche Kraftstoff reste à l'Einsatzleitung", async () => {
    await schalter(neu, "ein");
    expect(ids(await meldungen(neu, "einsatzleiter"))).toContain("ks-eigen:el1");
  });

  it("③ EIN : rien d'autre ne change pour ces profils (seules les cloches Kraftstoff des autres partent)", async () => {
    await schalter(neu, "ein");
    for (const n of OHNE) {
      // partent : les cloches ks-* qui ne sont pas à elle (ks-eigen:el1 est à l'Einsatzleitung seule)
      const erwartet = vorher[n].filter((z) => !z.quelle_id.startsWith("ks-") || (n === "einsatzleiter" && z.quelle_id === "ks-eigen:el1"));
      expect(await meldungen(neu, n), n).toEqual(erwartet);
    }
  });

  it("④ témoin EIN : les profils qui voient les montants (client) ou portent kraftstoff.select ne bougent pas d'une ligne", async () => {
    await schalter(neu, "ein");
    const zeugen = DROLES.filter((d) => !OHNE.includes(d));
    expect(zeugen).toEqual(expect.arrayContaining(SEHEN));
    expect(zeugen).toEqual(expect.arrayContaining(["teamleiter", "qm", "lnb"]));   // kraftstoff.select : décision métier non prise, ils ne bougent pas
    for (const n of [...zeugen, "ma"]) expect(await meldungen(neu, n), n).toEqual(vorher[n]);
  });

  it("⑤ AUS (absent, « an », « true », « EIN ») : chaque profil reçoit exactement ce qu'il recevait avant", async () => {
    for (const w of [null, "an", "true", "EIN"]) {
      await schalter(neu, w);
      for (const n of Object.keys(KONTEN)) expect(await meldungen(neu, n), `${n} ${w}`).toEqual(vorher[n]);
    }
  });

  it("⑥ la liste du serveur suit le client : OHNE = bureau sans kraftstoff.select ni postfachBetraegeSichtbar", async () => {
    const gemessen = [];
    for (const d of DROLES) {
      const a = await als(neu, d, async () => (await neu.query("select public.authorize('kraftstoff.select') a")).rows[0].a);
      if (!a && !postfachBetraegeSichtbar(d)) gemessen.push(d);
    }
    expect(gemessen.sort()).toEqual([...OHNE].sort());
  });
});
