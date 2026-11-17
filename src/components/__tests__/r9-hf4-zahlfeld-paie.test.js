// ============================================================
//  R9 · HF4 (17.11.2026, M6.DIAG ; demande CTRL 8ket) — zahlfeld:illisible_zurueck
//  sur le BUILD de hf/1118 (build de prod local + monde de banc PGlite + Playwright,
//  sonde p068) : Lohn › Nachweis › AZK-Korrektur, champ « Stunden (±) », compte
//  Geschäftsführung, motif rempli (le bouton ne dépend plus que du champ).
//  Scénario : preuves-1111/p068-azk-r9-hf4.szenario.mjs. Aucun clic sur le bouton.
//  « Rien d'autre n'est écrit » = l'EMPREINTE de toute la base (chaque table de
//  public, nombre de lignes + md5 ; chaque clé de app_state) ne bouge pas entre
//  le focus et 2,5 s après le blur — ni dans une fenêtre témoin de même durée.
//   AN  · A : vide au focus, « 7:30 », blur → le champ revient VIDE, bouton gris ;
//         B : « 2 » au focus, « 2:30 », blur → le champ revient à « 2 » ;
//         aucune table ne bouge ; state:azkkorrektur sans ligne.
//   AUS · témoin (le défaut de p068) : A garde « 7 » et ROUVRE le bouton (+7 h au clic).
//  NB : le build se garde dans BANK_TMP/josan-p068-dist-azk-r9-hf4-szenario-mjs ;
//  lancer avec un BANK_TMP propre après un changement de code.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spielen } from "../../__tests__/preuves-1111/p068-_lauf.js";

const SZ = "azk-r9-hf4.szenario.mjs";
let AN; let AUS; const vorher = process.env.R9_SCHALTER;
beforeAll(() => {
  process.env.R9_SCHALTER = "an"; AN = spielen(SZ);
  process.env.R9_SCHALTER = "aus"; AUS = spielen(SZ);
}, 1800000);
afterAll(() => { if (vorher === undefined) delete process.env.R9_SCHALTER; else process.env.R9_SCHALTER = vorher; });

describe("R9 · HF4 sous zahlfeld:illisible_zurueck = an (build hf/1118)", () => {
  it("témoin : la clé est posée", () => expect(AN.schalter).toBe("an"));
  it("A · vide au focus, « 7:30 » puis blur → le champ revient vide, le bouton reste gris", () => {
    expect(AN.A, JSON.stringify(AN)).toMatchObject({ feld: "", knopfAus: true });
  });
  it("B · « 2 » au focus, « 2:30 » puis blur → le champ revient à « 2 »", () => {
    expect(AN.B0.feld).toBe("2");
    expect(AN.B.feld, JSON.stringify(AN)).toBe("2");
  });
  it("rien d'autre n'est écrit : aucune table, aucune clé de app_state ne bouge (A et B) ; pas de bruit de fond", () => {
    expect(AN.tabellen).toBeGreaterThan(100);
    expect(AN.geaendertA).toEqual([]); expect(AN.geaendertB).toEqual([]);
    expect(AN.bruitA).toEqual([]); expect(AN.bruitB).toEqual([]);
    expect(AN.azkZeilen).toBe(0);
  });
});

describe("R9 · témoin AUS (le défaut de p068, gardé sous AUS)", () => {
  it("A garde le préfixe « 7 » et rouvre le bouton : un clic bucherait +7 h", () => {
    expect(AUS.schalter).toBeNull();
    expect(AUS.A, JSON.stringify(AUS)).toMatchObject({ feld: "7", knopfAus: false });
  });
  it("sans clic, AUS n'écrit rien non plus (le danger est le clic, pas le blur)", () => {
    expect(AUS.geaendertA).toEqual([]); expect(AUS.geaendertB).toEqual([]);
  });
});
