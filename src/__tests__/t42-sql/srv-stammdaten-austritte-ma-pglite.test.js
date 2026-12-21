// AUDIT APP · lot SRV (28.11.2026) — app:stammdaten · le Mitarbeiter ne lit plus le REGISTRE DES SORTIS des autres.
//
// MESURÉ EN PROD (lecture seule, 28.11.2026 ~11:15Z, quatre comptes Mitarbeiter simulés) : la part MA de
// app:stammdaten (app_state_eigen_lesen, et la porte kv_tabellen_lesen que le client appelle) porte l'objet
// `austritte` ENTIER : pour chaque homme sorti, `satz` (le taux horaire du jour du départ), `steuerklasse`,
// `vertrag`, `personalnr`, `datevPersonalnr`. 26 sorties, dont 4 avec un taux. La règle « *fremd » ne couvre que
// `mitarbeiter[*]` ; LOT L (20261111111920) a retiré `noten`/`loehne` des autres, pas `austritte`.
// CORRECTIF (20261128260000) : sous le même interrupteur read_from["stammdaten_ma_fremd_ohne"] = "ein" (EIN en
// prod), une sortie d'un AUTRE ne garde que `name` et `datum` (ce que lisent austrittsDatum / funktionsliste) ;
// la sienne reste entière. Banc de COMPORTEMENT, monde aux droits de PRODUCTION. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../m2-s-droits/_welt.js";

const KEY = "app:stammdaten";
const WERT = {
  mitarbeiter: [
    { id: KONTEN.ma.maId, name: KONTEN.ma.name, tel: "491700000001" },
    { id: "carl-c", name: "Carl Christ", tel: "491700000003" },
  ],
  austritte: {
    "dora-d": { name: "Dora Dietz", datum: "2026-10-31", satz: 17.5, steuerklasse: 1, vertrag: "vollzeit", personalnr: "P-9", datevPersonalnr: "D-9" },
    [KONTEN.ma.maId]: { name: KONTEN.ma.name, datum: "2026-03-31", satz: 15, steuerklasse: 3, vertrag: "minijob", personalnr: "P-1" },
  },
};
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const portes = {
  teil: async () => { const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [KEY]); return r && JSON.parse(r.value); },
  viele: async () => { const [{ r }] = await q("select public.app_state_eigen_viele_lesen(array[$1]::text[]) r", [KEY]); return r && r[KEY] && JSON.parse(r[KEY].value); },
  tuer: async () => { const z = await q("select value from public.kv_tabellen_lesen(array[$1]::text[])", [KEY]); return z[0] && z[0].value && JSON.parse(z[0].value); },
};

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("update public.app_state_ma_schalter set einzig = true, teil_scharf = true, feld_scharf = true, lesen_scharf = true");
  await db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('stammdaten_ma_fremd_ohne','ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KEY, JSON.stringify(WERT)]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("SRV · app:stammdaten · austritte des autres sans taux ni données de paie", () => {
  it("par chaque porte, la sortie d'un AUTRE ne garde que name et datum", async () => {
    for (const [porte, lesen] of Object.entries(portes)) {
      const w = await als(db, "ma", lesen);
      expect(w, porte).toBeTruthy();
      expect(w.austritte["dora-d"], porte).toEqual({ name: "Dora Dietz", datum: "2026-10-31" });
    }
  });

  it("sa propre sortie reste entière ; le reste de la fiche ne bouge pas", async () => {
    const w = await als(db, "ma", portes.teil);
    expect(w.austritte[KONTEN.ma.maId].satz).toBe(15);
    expect(w.mitarbeiter.map((m) => m.id)).toEqual([KONTEN.ma.maId, "carl-c"]);
  });

  it("le Profil « Speichern » (sa part relue, son tel changé, renvoyée) ne touche pas le registre en base", async () => {
    const w = await als(db, "ma", portes.teil);
    w.mitarbeiter.find((m) => m.id === KONTEN.ma.maId).tel = "491700000099";
    const [{ v }] = await q("select version v from public.app_state where key = $1", [KEY]);
    await als(db, "ma", () => q("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), v]));
    const [{ value }] = await q("select value from public.app_state where key = $1", [KEY]);
    const neu = JSON.parse(value);
    expect(neu.mitarbeiter.find((m) => m.id === KONTEN.ma.maId).tel).toBe("491700000099");
    expect(neu.austritte).toEqual(WERT.austritte);
  });

  it("témoin : la Geschäftsführung lit le registre entier", async () => {
    const z = await als(db, "chefin", () => q("select value from public.app_state where key = $1", [KEY]));
    expect(JSON.parse(z[0].value).austritte["dora-d"].satz).toBe(17.5);
  });

  it("AUS : l'interrupteur coupé, le registre passe comme avant (aucun changement de comportement sans bascule)", async () => {
    await db.query("update public.app_config set value = value || jsonb_build_object('stammdaten_ma_fremd_ohne','aus') where key = 'read_from'");
    try {
      const w = await als(db, "ma", portes.teil);
      expect(w.austritte["dora-d"].satz).toBe(17.5);
    } finally {
      await db.query("update public.app_config set value = value || jsonb_build_object('stammdaten_ma_fremd_ohne','ein') where key = 'read_from'");
    }
  });
});
