// ============================================================
//  M2.s-flotte · S-FLOTTE-08 (11.11.2026) — l'état de la Kaution
//  (miete[].kautionErstattet, journal miete_kaution_*) ne part, comme ses
//  montants (S-FLOTTE-01), qu'aux profils mieteGeldSicht.
//  Migration 20261111422200, même interrupteur que 422000 (lesematrix.scharf).
//  ① sans 422200, interrupteur AN : l'état part encore (la faute) ;
//  ② avec, AUS : lecture identique pour les 16 rôles ;
//  ③ avec, AN : ni état ni montant de Kaution aux 10 profils sans euro ;
//    les 5 profils d'argent lisent tout ; le reste du journal intact ;
//  ④ AN : une écriture par part ne perd pas l'état.
//  DONNÉES INVENTÉES. Les champs suivent mieteKaution.js de M1 (m1/c-material-1111).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, KONTEN, DROLES } from "../droits-fuites/_basis.js";
import { MIETE_GELD_ROLLEN } from "../../modules/material/miete.js";

const MIG = "20261111422200_s_flotte_miete_kaution_stand_nur_geldprofile.sql";
const KEY = "state:material";
const OHNE_GELD = DROLES.filter((d) => !MIETE_GELD_ROLLEN.includes(d));
const MARKE = "2026-11-03";   // date de remboursement : le témoin de l'état
const MAT = {
  inventar: [], bewegungen: [], rueckgaben: [], verbrauch: [], nichtErhalten: [],
  audit: [
    { id: "a1", aktion: "miete_kaution_erstattet", zielId: "mi1", wer: "M", ts: "2026-11-03T10:00:00Z", vorher: { kautionErstattet: null }, nachher: { kautionErstattet: { am: MARKE, von: "M" } } },
    { id: "a2", aktion: "miete_kaution_offen", zielId: "mi1", wer: "M", grund: "Irrtum", vorher: { kautionErstattet: { am: MARKE, von: "M" } }, nachher: { kautionErstattet: null } },
    { id: "a3", aktion: "miete_archiviert", zielId: "mi0", wer: "M", vorher: { archiv: null }, nachher: { archiv: { art: "storniert" } } },
  ],
  miete: [{ id: "mi1", bezeichnung: "Bagger", baustelle: "BS1", preisArt: "tag", preis: 120.5, status: "zurueckgegeben", rueckgabeIst: "2026-11-01",
    nebenkosten: [{ id: "nk1", art: "kaution", betrag: 500.25 }], kautionErstattet: { am: MARKE, von: "M", ts: "2026-11-03T10:00:00Z" } }],
  vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, geloeschteStammdaten: {},
};
const stand = (t) => String(t || "").includes(MARKE) || String(t || "").includes("500.25");

async function welt(ohne) {
  const db = await basisAufbauen({ ohne });
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(MAT)]);
  return db;
}
const teil = (db, n) => als(db, n, async () => (await db.query("select public.app_state_eigen_lesen($1) w", [KEY])).rows[0].w);
const rest = (db, n) => als(db, n, async () => (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0]?.value ?? null);
const scharf = (db, an) => db.query("update public.app_state_lesematrix set scharf = $1 where grundschluessel = $2", [an, KEY]);

describe("S-FLOTTE-08 · état de la Kaution", () => {
  let alt, neu; const vorher = {};
  beforeAll(async () => {
    alt = await welt([MIG]);
    neu = await welt([]);
    for (const n of Object.keys(KONTEN)) vorher[n] = { rest: await rest(alt, n), teil: await teil(alt, n) };
  }, 240000);
  afterAll(async () => { await alt?.close(); await neu?.close(); });

  it("① sans 422200, AN : le montant est retiré mais l'état de la Kaution part encore (la faute)", async () => {
    await scharf(alt, true);
    for (const n of OHNE_GELD) {
      const t = (await teil(alt, n)).value;
      expect(t.includes("500.25"), n).toBe(false);
      expect(t.includes(MARKE), n).toBe(true);
    }
    await scharf(alt, false);
  });

  it("② avec, AUS : la lecture REST des 16 rôles et la part du Mitarbeiter sont identiques", async () => {
    // AUS, aucun profil Dispo ne lit par sa part (la ligne lui est visible) : seule la porte REST compte.
    for (const n of Object.keys(KONTEN)) expect(await rest(neu, n), n).toBe(vorher[n].rest);
    expect(await teil(neu, "ma")).toEqual(vorher.ma.teil);
  });

  it("③ avec, AN : ni état ni montant aux 10 profils sans euro ; les 5 d'argent lisent tout", async () => {
    await scharf(neu, true);
    for (const n of OHNE_GELD) {
      expect(await rest(neu, n), n).toBeNull();
      const w = JSON.parse((await teil(neu, n)).value);
      expect(stand(JSON.stringify(w)), n).toBe(false);
      expect(w.miete[0]).toMatchObject({ id: "mi1", status: "zurueckgegeben", rueckgabeIst: "2026-11-01" });
      expect(w.miete[0].kautionErstattet).toBeUndefined();
      expect(w.audit, "les lignes de Kaution retirées, le reste du journal entier").toEqual([MAT.audit[2]]);
    }
    for (const n of MIETE_GELD_ROLLEN) expect(stand(await rest(neu, n)), n).toBe(true);
  });

  it("④ AN : un profil sans euro qui écrit sa part ne perd pas l'état de la Kaution", async () => {
    const t = await teil(neu, "teamleiter");
    const w = JSON.parse(t.value); w.miete[0].notiz = "gesehen";
    expect(await code(als(neu, "teamleiter", () => neu.query("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), t.version])))).toBe("ok");
    const voll = JSON.parse((await neu.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
    expect(voll.miete[0].kautionErstattet).toEqual(MAT.miete[0].kautionErstattet);
    expect(voll.miete[0].notiz).toBe("gesehen");
    // « entfernen » remet les lignes retirées depuis la valeur du serveur : rien ne se perd
    expect([...voll.audit].sort((x, y) => x.id.localeCompare(y.id))).toEqual(MAT.audit);
  });
});
