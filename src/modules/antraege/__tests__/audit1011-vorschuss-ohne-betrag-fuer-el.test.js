// ============================================================
//  AUDIT 10.11.2026 · ÉCRANS M2 — G40 (le propriétaire 09.11) : « l'Einsatzleitung ne
//  voit EN AUCUN CAS les salaires ». Mesuré : Anträge › VORSCHÜSSE, profil
//  Einsatzleitung → « 💶 Vorschuss — [MA] · 300,00 € ». Elle voit qu'un
//  Vorschuss existe (n°96), jamais son montant. ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { vorschussBetragSichtbar, sichtbarTyp } from "../logic.js";
import { antragSuchQuellen } from "../sucheQuellen.js";

const V = { id: "v1", typ: "vorschuss", name: "MA-A", betrag: 300, status: "beantragt", grund: "Vorschuss auf den nächsten Lohn" };
const text = (q, a) => [...q[0].felder(a), JSON.stringify(q[0].zeile(a))].join(" | ");

describe("Écrans M2 · Vorschuss : l'Einsatzleitung voit la demande, jamais le montant", () => {
  it("① elle voit toujours que le Vorschuss existe (n°96)", () => {
    expect(sichtbarTyp("einsatzleiter", "vorschuss")).toBe(true);
  });
  it("② le montant : Einsatzleitung non ; GF, Lohn, Admin, Verwaltung oui (rien retiré)", () => {
    expect(vorschussBetragSichtbar("einsatzleiter")).toBe(false);
    for (const r of ["chefin", "lohn", "master", "verwaltung"]) expect(vorschussBetragSichtbar(r), r).toBe(true);
  });
  it("③ la recherche ne trouve ni ne montre « 300 » pour elle", () => {
    const el = antragSuchQuellen({ antraege: [V], typen: ["vorschuss"], mitBetrag: vorschussBetragSichtbar("einsatzleiter") });
    expect(text(el, V)).not.toMatch(/300/);
    const lohn = antragSuchQuellen({ antraege: [V], typen: ["vorschuss"], mitBetrag: vorschussBetragSichtbar("lohn") });
    expect(text(lohn, V)).toMatch(/300/);
  });
  it("④ carte, corbeille, boîte de décision et cloche passent par la garde", () => {
    const S = readFileSync(new URL("../components/SonstigeAntraegeBereich.jsx", import.meta.url), "utf8");
    expect(S.match(/euro\(a\.betrag\)/g).length).toBe(4);   // 11.11.2026 (P095-Q1) : un 4e affichage — les anciens Vorschuss en lecture seule — passe par la MÊME garde
    expect(S.match(/vorschussBetragSichtbar\(drole\)[^\n]{0,40}euro\(a\.betrag\)/g).length).toBe(4);
    const R = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(R).toMatch(/vorschussBetragSichtbar\(drole\) \? \{\} : \{ text:/);
  });
});
