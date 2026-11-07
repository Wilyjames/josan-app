// ============================================================
//  LOHN-OUVERTS · L-D7 (07.11.2026) — l'Einsatzleiter lit les clés de SUIVI
//  Lohn (statuts, fichiers, heures), SANS € par personne (QCM C3 b,
//  Inhaber 30.10 ; 20261031138200 : « sans euro par personne (restent tels
//  quels) : … state:lohnfreigabe … »).
//  CE QUI A CHANGÉ DEPUIS : L-M8 (paie-reelle, fusionné le 07.11) fait écrire
//  par `lohnRepository.freigeben` le Brutto libéré DANS chaque Freigabe
//  (`brutto`). La clé de suivi porte donc désormais un euro par personne —
//  lu en entier par l'EL (lohn.select) et, miroir allumé, par la table
//  lohn_kv_eintraege (app_state_lesbar).
//  Le banc : la Freigabe est produite par la VRAIE porte (magasin en mémoire),
//  posée telle quelle en base PGlite, puis lue comme l'EL. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo } from "../../../../lib/storage.js";
import { setActiveLang } from "../../../../i18n.js";
import { statusWirkung } from "../../../../lib/lohn.js";
import { berechneLohnMonat } from "../../logic.js";
import { r32Base } from "../../../../__tests__/w4/_r32.js";
import { setzen, U } from "../../../../__tests__/w4/_ma-schreiben.js";
import { eigenSchluessel } from "../../../../lib/kvEigen.js";

vi.mock("../../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { lohnRepository, LOHN_FREIGABE_KEY } = await import("../../repository.js");

const MONAT = "2026-09";
const MA = { id: "anna-a", name: "Anna Arndt", personalnr: "P-7701", steuerklasse: 1, vertrag: "vollzeit_168" };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 23.17 } } };
const schicht = (tag) => ({ id: `ld7-${tag}`, date: new Date(2026, 8, tag), name: MA.name, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00", status: "", wirk: statusWirkung("") });

let db, WERT, BRUTTO;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Ce que le client lit : la ligne entière si la matrice l'ouvre, sinon sa part. */
const liest = (wer) => als(U[wer], wer, async () => {
  const z = await q("select value from public.app_state where key = $1", [LOHN_FREIGABE_KEY]);
  if (z.length) return String(z[0].value);
  const p = (await q("select public.app_state_eigen_lesen($1) r", [LOHN_FREIGABE_KEY]))[0].r;
  return p ? String(p.value) : "";
});

beforeAll(async () => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de");
  const res = berechneLohnMonat({ einsaetze: [8, 9, 10].map(schicht), sd: SD, konfig: {}, monat: MONAT });
  await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA.id, name: MA.name, akteur: "Lea Lohnfrau",
    drole: "lohn", stammdaten: SD, lohnRes: res });
  WERT = await lohnRepository.freigaben();
  BRUTTO = Object.values(WERT)[0].brutto;
  db = await r32Base();
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"lohnfreigabe":"an"}'::jsonb)
                  on conflict (key) do update set value = public.app_config.value || '{"lohnfreigabe":"an"}'::jsonb`);
  await setzen(db, LOHN_FREIGABE_KEY, WERT);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const betragIn = (s) => s.includes(`"brutto":${BRUTTO}`) || s.includes(`"brutto": ${BRUTTO}`);

describe("L-D7 · l'EL suit la Freigabe sans lire le Brutto de la personne", () => {
  it("témoin : la porte écrit bien un Brutto par personne (L-M8)", () => {
    expect(BRUTTO).toBeGreaterThan(0);
    expect(betragIn(JSON.stringify(WERT))).toBe(true);
  });
  it("Einsatzleiter : le statut « freigegeben » se lit, le Brutto non", async () => {
    const v = await liest("einsatzleiter");
    expect(v, "la part de suivi doit rester lisible").toMatch(/freigegeben/);
    expect(betragIn(v), "l'EL lit un € par personne dans state:lohnfreigabe").toBe(false);
  }, 120000);
  it("Einsatzleiter : la table miroir lohn_kv_eintraege ne lui donne pas le Brutto non plus", async () => {
    const zeilen = await als(U.einsatzleiter, "einsatzleiter",
      () => q("select daten::text d from public.lohn_kv_eintraege where quelle = $1", [LOHN_FREIGABE_KEY]));
    expect(zeilen.some((z) => betragIn(z.d))).toBe(false);
  }, 120000);
  for (const wer of ["lohn", "chefin", "master"]) {
    it(`${wer} (lohn.betraege_lesen) lit la Freigabe entière, Brutto compris`, async () => {
      expect(betragIn(await liest(wer))).toBe(true);
    }, 120000);
  }
  it("client : state:lohnfreigabe se lit par la part (kvEigen = app_state_eigen_spec)", () => {
    expect(eigenSchluessel(LOHN_FREIGABE_KEY)).toBe(true);
  });
});
