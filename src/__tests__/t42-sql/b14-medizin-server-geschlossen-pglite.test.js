// ============================================================
//  A.mig · 14.11.2026 · train 42 · B14 (« documents médicaux : nom de l'examinateur et note masqués sans
//  droit santé ») — PREUVE CÔTÉ SERVEUR, AUCUNE MIGRATION (feu CTRL 17:31Z).
//  Le masque B14 du client (medizinSicht.js, droit personal.gesundheit_lesen) cache pruefung.wer,
//  pruefung.notiz et notiz des pièces médicales. Ce banc prouve que le SERVEUR ne les envoie déjà pas :
//  20261106120500 (droits-fuites B2, en prod) réserve toute pièce médicale de state:verwaltung à
//  dokumente.medizinisch.select (administrator, geschaeftsfuehrung, verwaltung en prod).
//  Monde : toutes les migrations, droits de PRODUCTION (rollenrechte-produktion.json).
//   ① QM, Lohn, Einsatzleiter, Teamleiter : ni la ligne REST, ni la part « dispo » ne portent une pièce
//      médicale, ni son nom d'examinateur, ni sa note ; une pièce de type INTROUVABLE est cachée aussi ;
//   ② Verwaltung, GF (chefin), master : la ligne entière, examinateur et note compris ;
//   ③ une pièce ORDINAIRE garde son examinateur et sa note pour tous (rien de trop n'est retiré) ;
//   ④ contre-épreuve : dans un monde SANS 20261106120500, le QM lit l'examinateur et la note (le banc mord).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DF, DF_140300, MIT_140300 } from "../droits-fuites/_basis.js";

const VK = "state:verwaltung";
const PRUEFER = "Pruefer-B14-Probe", BEFUND = "Befund-B14-Probe", DOKNOTIZ = "Notiz-B14-Probe";
const FREI_PRUEFER = "Pruefer-Frei-Probe", FREI_NOTIZ = "Vermerk-Frei-Probe";
const TYPEN = [
  { id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch" },
  { id: "t-eh", name: "Erste Hilfe", kategorie: "sonstiges" },
];
const DOKS = [
  { id: "med-b14", mitarbeiterId: "anna-a", typId: "t-g25", ablaufAm: "2027-06-01", notiz: DOKNOTIZ,
    pruefung: { status: "unklar", am: "2026-11-01", wer: PRUEFER, notiz: BEFUND } },
  { id: "med-b14-weg", mitarbeiterId: "anna-a", typId: "t-unbekannt", ablaufAm: "2027-06-01",
    pruefung: { status: "geprueft", wer: `${PRUEFER}-2`, notiz: `${BEFUND}-2` } },
  { id: "frei-b14", mitarbeiterId: "anna-a", typId: "t-eh", ablaufAm: "2027-06-01",
    pruefung: { status: "geprueft", wer: FREI_PRUEFER, notiz: FREI_NOTIZ } },
];
const WERT = { dokumentTypen: TYPEN, maDokumente: DOKS, urlaubKonto: {}, kostenPositionen: [], schulungen: [] };
const GEHEIM = [PRUEFER, BEFUND, DOKNOTIZ, "med-b14"];
const OHNE_MED = ["qm", "lohn", "einsatzleiter", "teamleiter"];
const MIT_MED = ["verwaltung", "chefin", "master"];

let db;
const setzen = (d) => d.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value; insert into public.app_state (key, value, version) values ($2, $3, 1) on conflict (key) do update set value = excluded.value",
  [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "anna" }] }), VK, JSON.stringify(WERT)]).catch(async () => {
  await d.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "anna" }] })]);
  await d.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [VK, JSON.stringify(WERT)]);
});
/** tout ce que ce profil reçoit de state:verwaltung : la ligne REST et la part « dispo » */
const empfang = (d, wer) => als(d, wer, async () => {
  const rest = (await d.query("select value from public.app_state where key = $1", [VK])).rows.map((x) => x.value).join("");
  let teil = "";
  try { const r = (await d.query("select public.app_state_eigen_lesen($1) r", [VK])).rows[0].r; teil = JSON.stringify(r); } catch { teil = ""; }
  return { rest, teil, alles: rest + teil };
});

beforeAll(async () => { db = await basisAufbauen(); await setzen(db); }, 1800000);
afterAll(async () => { if (db) await db.close(); });

describe("B14 · le serveur n'envoie pas le nom de l'examinateur ni la note d'une pièce médicale sans le droit", () => {
  it("le décor porte bien les secrets (lecture sans RLS)", async () => {
    const v = (await db.query("select value from public.app_state where key = $1", [VK])).rows[0].value;
    for (const s of GEHEIM) expect(v, s).toContain(s);
  });
  for (const wer of OHNE_MED) {
    it(`① ${wer} : ni ligne REST ni part ne portent la pièce médicale, son examinateur, sa note ; la pièce de type introuvable est cachée`, async () => {
      const e = await empfang(db, wer);
      expect(e.rest, `${wer} : la ligne entière n'est pas lisible`).toBe("");
      for (const s of [...GEHEIM, `${PRUEFER}-2`, `${BEFUND}-2`, "med-b14-weg"]) expect(e.alles.includes(s), `${wer} reçoit « ${s} »`).toBe(false);
    });
  }
  for (const wer of MIT_MED) {
    it(`② ${wer} : la ligne entière, examinateur et note compris`, async () => {
      const e = await empfang(db, wer);
      for (const s of GEHEIM) expect(e.alles, `${wer} : ${s}`).toContain(s);
    });
  }
  it("③ une pièce ORDINAIRE garde son examinateur et sa note pour les profils sans droit santé", async () => {
    for (const wer of OHNE_MED) {
      const e = await empfang(db, wer);
      expect(e.teil, `${wer} : la part existe`).toContain("frei-b14");
      expect(e.teil, `${wer} : examinateur ordinaire`).toContain(FREI_PRUEFER);
      expect(e.teil, `${wer} : note ordinaire`).toContain(FREI_NOTIZ);
    }
  });
  it("④ contre-épreuve : sans 20261106120500 (et 140300 qui l exige), le QM lit l'examinateur et la note (le banc mord)", async () => {
    const alt = await basisAufbauen({ ohne: [DF.B2, ...(MIT_140300 ? [DF_140300] : [])] });   // 140300 exige B2 : retirée avec elle
    try {
      await setzen(alt);
      const e = await empfang(alt, "qm");
      expect(GEHEIM.some((s) => e.alles.includes(s)), "sans B2, au moins un secret médical passe").toBe(true);
    } finally { await alt.close(); }
  }, 1800000);
});
