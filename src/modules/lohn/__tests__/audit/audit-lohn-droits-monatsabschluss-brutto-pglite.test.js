// ============================================================
//  AUDIT PAIE (06.11.2026) · volet DROITS — le brut PAR PERSONNE de la photo du
//  mois clos, lu par tous.
//  Règle (20261027040400, ordre de la coordination 27.10) : le « Verdienst € »
//  par personne ne se lit que par lohn.betraege_lesen (master, chefin, lohn) ;
//  le Mitarbeiter ne voit AUCUN montant ; QCM C3 (Inhaber 30.10) : l'EL voit
//  heures et totaux, pas le salaire de chacun.
//  La projection de state:monatsabschluss retire jeMitarbeiter[].{brutto,
//  abzuege,auszahlung} — mais la photo écrite par abschluss/logic.js#schnappschuss
//  porte DEPUIS LE 04.11 (LN-ABGLEICH) aussi :
//    · jeMitarbeiter[].azkEinbehalten / ausgleich (€ par personne) ;
//    · bereitsAusgezahlt.jeMitarbeiter[].brutto (le brut de chacun, hérité à la
//      re-clôture d'un mois rouvert) ;
//  aucun de ces chemins n'est dans la liste « ohne ».
//  ② la table miroir monatsabschluesse.daten porte l'entrée ENTIÈRE et se lit par
//  abschluss.select (EL, TL, LN, QM, Statistiker).
//  BANC ROUGE tant qu'un de ces profils lit un brut par personne. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../../../../__tests__/w4/_r32.js";
import { setzen, U } from "../../../../__tests__/w4/_ma-schreiben.js";
import { schnappschuss } from "../../../abschluss/logic.js";

const MONAT = "2026-10";
const LOHN_RES = { summe: { mitarbeiter: 2, count: 4, netMin: 18600, grund: 7000, zuschlagSum: 777.77, brutto: 7777.77, abzuege: 0, auszahlung: 7777.77 },
  rows: [{ maId: "anna-a", name: "Anna Arndt", netMin: 9600, brutto: 3456.78, abzuege: 0, auszahlung: 3456.78, azkAufbauEuro: 234.56, azkAufbauStunden: 12, ausgleich: 98.76 },
    { maId: "bert-b", name: "Bert Brandt", netMin: 9000, brutto: 4320.99, abzuege: 0, auszahlung: 4320.99 }] };
// 1re clôture, puis réouverture et 2e clôture : la photo hérite `bereitsAusgezahlt`
const erste = schnappschuss({ monat: MONAT, lohnRes: LOHN_RES });
const zweite = schnappschuss({ monat: MONAT, lohnRes: LOHN_RES, vorher: erste });
const WERT = { [MONAT]: { monat: MONAT, status: "geschlossen", von: "Lohnbüro", geschlossenAm: "2026-11-02T10:00:00Z", schnappschuss: zweite } };
const PRO_PERSON = /3456\.78|4320\.99|234\.56|98\.76/;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const liest = (sub, rolle) => als(sub, rolle, async () => {
  const z = await q("select value from public.app_state where key = 'state:monatsabschluss'");
  if (z.length) return z[0].value;
  const p = (await q("select public.app_state_eigen_lesen('state:monatsabschluss') r"))[0].r;
  return p ? p.value : "";
});

beforeAll(async () => {
  db = await r32Base();
  // le miroir comme le rattrapage écrit de 20261029190000 le propose
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"monatsabschluss":"an"}'::jsonb)
                  on conflict (key) do update set value = public.app_config.value || '{"monatsabschluss":"an"}'::jsonb`);
  await setzen(db, "state:monatsabschluss", WERT);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT droits · brut par personne de la photo du mois", () => {
  it("témoin : la photo porte bien les montants par personne", () => {
    expect(JSON.stringify(WERT)).toMatch(PRO_PERSON);
    expect(zweite.bereitsAusgezahlt.jeMitarbeiter.map((j) => j.brutto)).toEqual([3456.78, 4320.99]);
  });
  for (const [wer, rolle] of [["anna", "mitarbeiter"], ["einsatzleiter", "einsatzleiter"], ["kraftstoff", "kraftstoff"], ["teamleiter", "teamleiter"]]) {
    it(`① ${wer} ne lit aucun montant par personne dans state:monatsabschluss`, async () => {
      const v = await liest(U[wer], rolle);
      expect(v, "la part doit exister (statut du mois)").toMatch(/geschlossen/);
      expect(v.match(new RegExp(PRO_PERSON.source, "g")) || []).toEqual([]);
    }, 120000);
  }
  it("② l'Einsatzleiter ne lit pas le brut par personne dans la table miroir monatsabschluesse", async () => {
    const miroir = (await q("select daten::text d from public.monatsabschluesse where monat = $1", [MONAT]))[0];
    const r = await als(U.einsatzleiter, "einsatzleiter", () => q("select daten::text d from public.monatsabschluesse where monat = $1", [MONAT]));
    expect(miroir, "le miroir doit être rempli (interrupteur kv_spiegel.monatsabschluss = an)").toBeTruthy();
    const gesehen = r.map((x) => x.d || "").join("");
    expect(gesehen.match(new RegExp(PRO_PERSON.source, "g")) || [], `miroir ${miroir ? "rempli" : "vide"}`).toEqual([]);
  }, 120000);
});
