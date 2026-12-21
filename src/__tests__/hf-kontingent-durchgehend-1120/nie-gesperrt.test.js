// ============================================================
//  HF 20.11 · ⑤ JAMAIS BLOQUÉ (clés AN, blocage AN) — à la cellule ET à la porte d'écriture :
//   · la tolérance (pile +15 %, et +10 %) ;
//   · une personne SANS contrat, même à 40 h ;
//   · un retrait (les heures baissent), même d'une personne déjà au-delà ;
//   · un geste qui n'ajoute pas d'heures (renommer un titre, une note) dans une semaine déjà au-delà ;
//   · un nom inconnu des Stammdaten (la porte des personnes le juge).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { kontingentZelle, _kontingentFreigabenLeeren, _kontingentRegelungLokalLeeren } from "../../lib/planung/vertragsKontingent.js";
import { kontingentSchreibTor, _durchgehendFuerBank } from "../../lib/planung/kontingentDurchgehend.js";
import { NAME, OHNE, MI, woche, mitMittwoch, kasten, SD, karte, TAG, MONTAG } from "./_welt.js";

let lesungen = 0;
beforeEach(() => { schalterLeserSetzen(() => karte()); _kontingentFreigabenLeeren(); _kontingentRegelungLokalLeeren(); lesungen = 0;
  _durchgehendFuerBank({ lesen: async () => { lesungen += 1; return []; }, sd: null }); });
afterEach(() => { schalterLeserSetzen(null); });
const tor = (alt, neu) => kontingentSchreibTor({ alt, neu, sd: SD() });
const zelle = (week, wert = NAME, bi = 1) => kontingentZelle({ week, bi, pi: 0, d: MI, feld: "gemeldet", wert, sd: SD(), drole: "teamleiter", recht: () => false });

describe("⑤ jamais bloqué", () => {
  it("la tolérance : +10 % et pile +15 %", async () => {
    for (const mi of ["07:00-10:00", "07:00-10:30"]) {   // 11 h (+10 %), 11,5 h (+15 %)
      expect(zelle(woche(mi)).erlaubt, mi).toBe(true);
      expect(await tor(woche(mi), mitMittwoch(woche(mi))), mi).toBe(null);
    }
    expect(lesungen).toBe(0);
  });
  it("sans contrat : 40 h passent (cellule et porte)", async () => {
    const alt = { tag: TAG, monday: MONTAG.toISOString(), blocks: [kasten({ 0: "07:00-17:00", 1: "07:00-17:00", 2: "07:00-17:00", 3: "07:00-17:00" })] };
    const neu = JSON.parse(JSON.stringify(alt));
    for (let d = 0; d < 4; d++) neu.blocks[0].pers[0].perDay[d].gemeldet = OHNE;
    expect(await tor(alt, neu)).toBe(null);
    expect(zelle(neu, OHNE, 0).erlaubt).toBe(true);
  });
  it("un retrait d'une personne déjà au-delà : écrit", async () => {
    const ueber = mitMittwoch(woche("07:00-11:00"));   // 12 h
    const weniger = JSON.parse(JSON.stringify(ueber)); weniger.blocks[0].pers[0].perDay[1].gemeldet = "";
    expect(await tor(ueber, weniger)).toBe(null);
    expect(zelle(ueber, "").erlaubt).toBe(true);
  });
  it("un geste qui n'ajoute pas d'heures dans une semaine déjà au-delà : écrit", async () => {
    const ueber = mitMittwoch(woche("07:00-11:00"));
    const titel = JSON.parse(JSON.stringify(ueber)); titel.blocks[1].titles[MI] = "Musterstadt Nord";
    expect(await tor(ueber, titel)).toBe(null);
    expect(await tor(ueber, JSON.parse(JSON.stringify(ueber)))).toBe(null);
  });
  it("un nom inconnu des Stammdaten : la porte du quota ne le juge pas", async () => {
    expect(await tor(woche("07:00-11:00"), mitMittwoch(woche("07:00-11:00"), "Fremd Testname"))).toBe(null);
  });
});
