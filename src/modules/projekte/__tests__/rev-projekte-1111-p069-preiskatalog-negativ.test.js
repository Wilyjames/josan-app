// P069 (repris par la revue projekte 11.11, VERT) — était ROUGE : le Preiskatalog enregistre un prix de vente de « -10 » €/h, et un champ vidé sans valeur réécrit le catalogue et ajoute une ligne au Verlauf — à verdir par la correction dans src/modules/projekte/repository.js (katalogSetzen)
//
// Parcours 069 (Geschäftsführung · Projekte › Preiskatalog), joué en local à
// 390 px : Kunde « DB InfraGO », cellule 150 → « -10 », sortie du champ →
// aucun message, state:kundenkataloge = { "150": -10 } (prix de vente
// négatif, qui devient le défaut de chaque projet du Kunde : Erlös et marge
// faux). Cellule 175 → « abc » (le champ se vide) → une écriture identique
// du catalogue (version +1) et une ligne « katalog_preis » au Verlauf pour
// un changement qui n'a pas eu lieu.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository } from "../repository.js";
import { KATALOG_KEY } from "../logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo();
  setVerlaufAkteur({ drole: "chefin", name: "GF (erfunden)" }); });
afterEach(() => setVerlaufAkteur(null));

describe("Parcours 069 · Preiskatalog — prix négatif et écriture à vide", () => {
  it("un prix de vente négatif est refusé et n'entre pas au catalogue", async () => {
    let fehler = null;
    try { await projekteRepository.katalogSetzen("P069 Kunde", "150", "-10", "GF (erfunden)"); } catch (e) { fehler = e; }
    expect(fehler, "« -10 » €/h a été enregistré").toBeTruthy();
    expect(((await sGet(KATALOG_KEY, {}))["P069 Kunde"] || {})["150"]).toBeUndefined();
  });

  it("vider une cellule déjà vide n'écrit rien et ne raconte rien au Verlauf", async () => {
    await projekteRepository.katalogSetzen("P069 Kunde", "100", "45.5", "GF (erfunden)");
    const vorher = JSON.stringify(await sGet(KATALOG_KEY, {}));
    const spurenVorher = (await verlaufListe("projekte")).length;
    await projekteRepository.katalogSetzen("P069 Kunde", "175", "", "GF (erfunden)");
    expect(JSON.stringify(await sGet(KATALOG_KEY, {}))).toBe(vorher);
    expect((await verlaufListe("projekte")).length, "une ligne de Verlauf pour rien").toBe(spurenVorher);
  });

  it("témoin vert : 45,5 €/h s'enregistre", async () => {
    await projekteRepository.katalogSetzen("P069 Kunde", "100", "45.5", "GF (erfunden)");
    expect((await sGet(KATALOG_KEY, {}))["P069 Kunde"]["100"]).toBe(45.5);
  });
});
