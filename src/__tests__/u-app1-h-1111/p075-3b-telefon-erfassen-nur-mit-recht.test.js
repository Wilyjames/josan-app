// P075-3, clause (b) (parcours 075, QM › Anträge) — « ☎ Abwesenheit erfassen » était offert au QM ; « Erfassen » levait
// « Keine Berechtigung … Abwesenheiten » (le serveur refuse déjà : aucun interrupteur). Correctif du Lot C 5643109239 :
// la section ne se rend qu'avec l'écriture « abwesenheit ». Ce banc lit la vraie ligne et juge sa garde.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "../lot-c-app-1111/_app.js";
import { darfSchreiben } from "../../lib/roles.js";

const z = zeile('<Sec anker="verwaltung-abwesenheit-telefonisch"');
const garde = /^\s*\{(.*)&&<Sec anker="verwaltung-abwesenheit-telefonisch"/.exec(z);
const offen = (drole) => ausfuehren(`return !!(${garde[1]});`, { darfSchreiben, drole, schreibRechteAktuell: () => null });

describe("P075-3 (b) — la saisie téléphonique ne s'offre qu'avec l'écriture Abwesenheit", () => {
  it("la section porte une garde", () => { expect(garde).not.toBeNull(); });
  it("QM : pas de saisie ; ceux qui écrivent l'Abwesenheit : la saisie reste", () => {
    expect(offen("qm")).toBe(false);
    for (const d of ["chefin", "verwaltung", "einsatzleiter"]) expect(offen(d)).toBe(darfSchreiben("abwesenheit", d, null));
    expect(["chefin", "verwaltung", "einsatzleiter"].some((d) => offen(d))).toBe(true);
  });
});
