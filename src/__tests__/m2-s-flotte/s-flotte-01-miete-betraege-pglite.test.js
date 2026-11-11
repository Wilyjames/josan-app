// ============================================================
//  M2.s-flotte · S-FLOTTE-01 (11.11.2026) — Mietmaterial : les montants ne
//  partent du serveur que vers les profils d'argent (miete.js MIETE_GELD_ROLLEN).
//  Migration 20261111422000, interrupteur AUS = app_state_lesematrix.scharf.
//
//  ① AVANT (sans la migration) : la faute — dix profils Dispo que l'écran
//    prive des euros les reçoivent par la porte REST.
//  ② APRÈS, interrupteur AUS : rien ne change, octet pour octet, 16 rôles.
//  ③ APRÈS, interrupteur AN : les dix ne lisent plus la ligne ; leur part
//    (app_state_eigen_lesen) n'a plus aucun montant de Miete ; les cinq
//    profils d'argent et le Mitarbeiter lisent comme avant.
//  ④ AN : qui écrivait écrit encore (par sa part), les montants cachés
//    restent au serveur ; qui n'écrivait pas n'écrit toujours pas.
//  ⑤ Le droit nommé donne exactement MIETE_GELD_ROLLEN sur les droits de prod.
//  ⑥ Retour : AUS, tout redevient comme avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, KONTEN, DROLES } from "../droits-fuites/_basis.js";
import { MIETE_GELD_ROLLEN } from "../../modules/material/miete.js";

const MIG = "20261111422000_s_flotte_miete_betraege_nur_geldprofile.sql";
// 422200 (S-FLOTTE-08) exige 422000 : le monde « avant » les retire toutes deux
const MIG_KAUTION = "20261111422200_s_flotte_miete_kaution_stand_nur_geldprofile.sql";
const KEY = "state:material";
const OHNE_GELD = DROLES.filter((d) => !MIETE_GELD_ROLLEN.includes(d));
const SCHREIBER = ["master", "chefin", "teamleiter", "einsatzleiter", "fuhrpark", "verwaltung", "material"];   // app_state_schreibbar('state:material'), droits de prod

const MAT = {
  inventar: [{ id: "m1", name: "Bohrer", preis: 99, bestand: 5 }],
  bewegungen: [{ id: "bw0", artikelId: "m1", empfaengerId: "anna-a", maId: "anna-a", menge: 1, baustelle: "BS1" }],
  rueckgaben: [], verbrauch: [], nichtErhalten: [],
  audit: [
    { id: "au1", aktion: "miete_angelegt", zielId: "mi1", wer: "X", vorher: null,
      nachher: { id: "mi1", bezeichnung: "Bagger", preis: 120.5, nebenkosten: [{ id: "nk1", art: "lieferung", betrag: 80.25 }] } },
    { id: "au2", aktion: "miete_rueckgabe_bestaetigt", zielId: "mi1", vorher: { status: "im_einsatz" }, nachher: { status: "zurueckgegeben", endkosten: 920.75, tage: 7 } },
    { id: "au3", aktion: "miete_rueckgabe_zurueckgenommen", zielId: "mi1", vorher: { rueckgabeIst: "2026-11-01", endkosten: 920.75 }, nachher: { status: "im_einsatz" } },
    { id: "au4", aktion: "artikel_geaendert", zielId: "m1", vorher: { preis: 90 }, nachher: { preis: 99 } },
  ],
  miete: [{ id: "mi1", bezeichnung: "Bagger", menge: 1, vermieter: { name: "Verleih" }, baustelle: "BS1", preisArt: "tag", preis: 120.5, endkosten: 920.75,
    nebenkosten: [{ id: "nk1", art: "lieferung", betrag: 80.25, notiz: "Anfahrt" }], status: "zurueckgegeben", verlauf: [{ art: "angelegt" }] }],
  vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, geloeschteStammdaten: {},
};
/** Les montants de la Miete présents dans un texte JSON (les trois nombres semés). */
const geld = (t) => ["120.5", "920.75", "80.25"].filter((n) => String(t || "").includes(n));

async function welt(ohne) {
  const db = await basisAufbauen({ ohne });
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(MAT)]);
  return db;
}
const rest = (db, name) => als(db, name, async () => {
  const r = await db.query("select value from public.app_state where key = $1", [KEY]);
  return r.rows.length ? r.rows[0].value : null;
});
const teil = (db, name) => als(db, name, async () => (await db.query("select public.app_state_eigen_lesen($1) w", [KEY])).rows[0].w);
const scharf = (db, an) => db.query("update public.app_state_lesematrix set scharf = $1 where grundschluessel = $2", [an, KEY]);

describe("S-FLOTTE-01 · montants de la Miete : le serveur suit MIETE_GELD_ROLLEN", () => {
  let alt, neu, vorher = {}, maVorher;
  beforeAll(async () => {
    alt = await welt([MIG, MIG_KAUTION]);
    neu = await welt([]);
    for (const n of Object.keys(KONTEN)) vorher[n] = await rest(alt, n);
    maVorher = await teil(alt, "ma");
  }, 240000);
  afterAll(async () => { await alt?.close(); await neu?.close(); });

  it("① AVANT : les dix profils sans euro à l'écran reçoivent les trois montants par REST (la faute)", () => {
    expect(OHNE_GELD).toHaveLength(10);
    for (const n of OHNE_GELD) expect(geld(vorher[n]), n).toEqual(["120.5", "920.75", "80.25"]);
    expect(vorher.ma, "le Mitarbeiter ne lit pas la ligne").toBeNull();
    expect(geld(maVorher.value), "sa part n'a pas de Miete").toEqual([]);
  });

  it("② APRÈS, AUS : la lecture REST des 16 rôles et la part du Mitarbeiter sont identiques à l'avant", async () => {
    expect((await neu.query("select scharf from public.app_state_lesematrix where grundschluessel = $1", [KEY])).rows).toEqual([{ scharf: false }]);
    for (const n of Object.keys(KONTEN)) expect(await rest(neu, n), n).toBe(vorher[n]);
    expect(await teil(neu, "ma")).toEqual(maVorher);
  });

  it("⑤ le droit nommé = exactement MIETE_GELD_ROLLEN (droits de production)", async () => {
    const recht = (await neu.query("select permission from public.app_state_lesematrix where grundschluessel = $1", [KEY])).rows[0].permission;
    const mit = [];
    for (const n of DROLES) if (await als(neu, n, async () => (await neu.query("select public.app_state_lese_recht($1) r", [recht])).rows[0].r)) mit.push(n);
    expect(mit.sort()).toEqual([...MIETE_GELD_ROLLEN].sort());
    expect(await als(neu, "ma", async () => (await neu.query("select public.app_state_lese_recht($1) r", [recht])).rows[0].r)).toBe(false);
  });

  it("③ AN : dix profils sans la ligne, part sans montant de Miete ; cinq profils d'argent et le Mitarbeiter comme avant", async () => {
    await scharf(neu, true);
    for (const n of OHNE_GELD) {
      expect(await rest(neu, n), n + " REST").toBeNull();
      const t = await teil(neu, n);
      expect(geld(t.value), n + " part").toEqual([]);
      const w = JSON.parse(t.value);
      // tout le reste est là : la Miete sans ses euros, l'inventaire, le journal
      expect(w.miete[0]).toMatchObject({ id: "mi1", bezeichnung: "Bagger", baustelle: "BS1", preisArt: "tag", status: "zurueckgegeben" });
      expect(w.miete[0].nebenkosten).toEqual([{ id: "nk1", art: "lieferung", notiz: "Anfahrt" }]);
      expect(w.inventar).toEqual(MAT.inventar);
      expect(w.audit.map((a) => a.id)).toEqual(["au1", "au2", "au3", "au4"]);
      expect(w.audit[3], "un journal qui n'est pas de la Miete reste entier").toEqual(MAT.audit[3]);
      expect(w.audit[1].nachher).toEqual({ status: "zurueckgegeben", tage: 7 });
    }
    for (const n of MIETE_GELD_ROLLEN) expect(await rest(neu, n), n).toBe(vorher[n]);
    expect(await rest(neu, "ma")).toBeNull();
    expect(await teil(neu, "ma")).toEqual(maVorher);
  });

  it("④ AN : l'écriture par part garde les montants cachés ; les droits d'écriture ne bougent pas", async () => {
    const ergebnis = {};
    for (const n of DROLES) {
      const t = await teil(neu, n);
      const w = JSON.parse(t.value);
      w.miete[0].notiz = "gesehen von " + n;
      ergebnis[n] = await code(als(neu, n, () => neu.query("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), t.version])));
      const voll = JSON.parse((await neu.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
      expect(voll.miete[0], n).toMatchObject({ preis: 120.5, endkosten: 920.75 });
      expect(voll.miete[0].nebenkosten, n).toEqual(MAT.miete[0].nebenkosten);
      expect(voll.audit.slice(0, 4), n).toEqual(MAT.audit);
      if (SCHREIBER.includes(n)) expect(voll.miete[0].notiz, n).toBe("gesehen von " + n);
    }
    expect(Object.keys(ergebnis).filter((n) => ergebnis[n] === "ok").sort()).toEqual([...SCHREIBER].sort());
    for (const n of DROLES.filter((d) => !SCHREIBER.includes(d))) expect(ergebnis[n], n).toBe("42501");
    // la porte REST d'un profil qui ne lit plus la ligne ne touche aucune ligne (pas d'écriture à l'aveugle)
    const blind = await als(neu, "teamleiter", async () => (await neu.query("update public.app_state set value = '{}', version = version + 1 where key = $1 returning key", [KEY])).rows.length);
    expect(blind).toBe(0);
  });

  it("⑥ RETOUR : AUS, la lecture REST redevient celle de tous les profils Dispo", async () => {
    await scharf(neu, false);
    for (const n of OHNE_GELD) expect(geld(await rest(neu, n)), n).toEqual(["120.5", "920.75", "80.25"]);
  });
});
