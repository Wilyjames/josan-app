// ============================================================
//  M2.s-flotte · S-FLOTTE-08 (11.11.2026) — l'état de la Kaution
//  (miete[].kautionErstattet, journal miete_kaution_*) ne part, comme ses
//  montants (S-FLOTTE-01), qu'aux profils mieteGeldSicht.
//  Migration 20261111422400 : GREFFE sur la règle du lot J 109100 (geld_sicht_abgleichen),
//  même interrupteur read_from["geld_sicht.material"] (remplace 422000/422200, jamais posées).
//  ① sans 422400, interrupteur EIN : l'état part encore (la faute) ;
//  ② avec, AUS : lecture identique pour les 16 rôles ;
//  ③ avec, EIN : ni état ni montant de Kaution aux profils sans material.miete_geld|schreiben.material ;
//    les autres lisent la ligne entière ; le reste du journal intact ;
//  ④ EIN : une écriture par part ne perd pas l'état ; ⑤ retour AUS : la règle part, lecture d'avant.
//  DONNÉES INVENTÉES. Les champs suivent mieteKaution.js de M1 (m1/c-material-1111).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, KONTEN, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261111422400_s_flotte_miete_kaution_stand_geld_sicht_greffe.sql";
const KEY = "state:material";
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
const schalter = (db, an) => db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "geld_sicht.material": an ? "ein" : "aus" })]);
// qui lit la ligne entière EIN (droit du lot J) : jugé par la base, pas par une liste copiée
const gruppen = async (db) => { const geld = [], ohne = []; for (const n of DROLES) ((await rest(db, n)) === null ? ohne : geld).push(n); return { geld, ohne }; };

describe("S-FLOTTE-08 · état de la Kaution (greffe sur lot J)", () => {
  let alt, neu; const vorher = {}; let G;
  beforeAll(async () => {
    alt = await welt([MIG]);
    neu = await welt([]);
    for (const n of Object.keys(KONTEN)) vorher[n] = { rest: await rest(alt, n), teil: await teil(alt, n) };
  }, 240000);
  afterAll(async () => { await alt?.close(); await neu?.close(); });

  it("① sans 422400, EIN : le montant est retiré mais l'état de la Kaution part encore (la faute)", async () => {
    await schalter(alt, true);
    const { ohne } = await gruppen(alt);
    expect(ohne.length).toBeGreaterThan(0);
    for (const n of ohne) {
      const t = (await teil(alt, n)).value;
      expect(t.includes("500.25"), n).toBe(false);
      expect(t.includes(MARKE), n).toBe(true);
    }
    await schalter(alt, false);
  });

  it("② avec, AUS : la lecture REST des 16 rôles et la part du Mitarbeiter sont identiques", async () => {
    // AUS, aucun profil Dispo ne lit par sa part (la ligne lui est visible) : seule la porte REST compte.
    for (const n of Object.keys(KONTEN)) expect(await rest(neu, n), n).toBe(vorher[n].rest);
    expect(await teil(neu, "ma")).toEqual(vorher.ma.teil);
  });

  it("②b AUS : 422400 ne change RIEN — spec et matrice de state:material identiques, geld_sicht_abgleichen() n'écrit rien, part de chaque rôle identique", async () => {
    const etat = async (db) => ({
      spec: (await db.query("select spec from public.app_state_eigen_spec where grundschluessel = $1", [KEY])).rows[0]?.spec ?? null,
      matrix: (await db.query("select grundschluessel, permission, scharf from public.app_state_lesematrix where grundschluessel = $1", [KEY])).rows,
    });
    expect(await etat(neu)).toEqual(await etat(alt));
    const r = (await neu.query("select public.geld_sicht_abgleichen() r")).rows[0].r;
    expect(r.material).toBe(false);
    expect(r.geaendert).toEqual({ material_zeile: 0, material_spec: 0, vorschuss_zeile: 0, vorschuss_spec: 0 });
    expect(await etat(neu)).toEqual(await etat(alt));
    for (const n of Object.keys(KONTEN)) {
      expect(await rest(neu, n), n).toBe(vorher[n].rest);
      expect(await teil(neu, n), n).toEqual(vorher[n].teil);
    }
  });
  it("③ avec, EIN : ni état ni montant aux profils sans le droit ; les autres lisent tout", async () => {
    await schalter(neu, true);
    G = await gruppen(neu);
    expect(G.ohne.length).toBeGreaterThan(0); expect(G.geld.length).toBeGreaterThan(0);
    expect(G.geld).toEqual(G.geld.filter((n) => vorher[n].rest !== null));
    for (const n of G.ohne) {
      expect(await rest(neu, n), n).toBeNull();
      const w = JSON.parse((await teil(neu, n)).value);
      expect(stand(JSON.stringify(w)), n).toBe(false);
      expect(w.miete[0]).toMatchObject({ id: "mi1", status: "zurueckgegeben", rueckgabeIst: "2026-11-01" });
      expect(w.miete[0].kautionErstattet).toBeUndefined();
      expect(w.audit, "les lignes de Kaution retirées, le reste du journal entier").toEqual([MAT.audit[2]]);
    }
    for (const n of G.geld) expect(stand(await rest(neu, n)), n).toBe(true);
  });

  it("④ EIN : un profil sans le droit qui écrit sa part ne perd pas l'état de la Kaution", async () => {
    const wer = G.ohne.includes("teamleiter") ? "teamleiter" : G.ohne[0];
    const t = await teil(neu, wer);
    const w = JSON.parse(t.value); w.miete[0].notiz = "gesehen";
    expect(await code(als(neu, wer, () => neu.query("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), t.version])))).toBe("ok");
    const voll = JSON.parse((await neu.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
    expect(voll.miete[0].kautionErstattet).toEqual(MAT.miete[0].kautionErstattet);
    expect(voll.miete[0].notiz).toBe("gesehen");
    // « entfernen » remet les lignes retirées depuis la valeur du serveur : rien ne se perd
    expect([...voll.audit].sort((x, y) => x.id.localeCompare(y.id))).toEqual(MAT.audit);
  });
  it("⑤ RETOUR AUS : la règle (greffe comprise) quitte la spec, la lecture REST redevient celle d'avant", async () => {
    await schalter(neu, false);
    const spec = (await neu.query("select spec from public.app_state_eigen_spec where grundschluessel = $1", [KEY])).rows[0].spec;
    expect(spec.ohne).toBeUndefined(); expect(spec.schreiben).toBeUndefined();
    for (const n of DROLES) expect((await rest(neu, n)) === null, n).toBe(vorher[n].rest === null);
  });
});
