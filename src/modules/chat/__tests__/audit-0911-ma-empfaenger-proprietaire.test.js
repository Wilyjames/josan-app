// ============================================================
//  AUDIT FONCTIONS 09.11 ③ · DÉCISION DE PROPRIETAIRE (relayée par A o72v/nuu5) :
//  « le menu ET le routage disent la même chose » —
//   Gespräch et Sonstiges → Verwaltung + Geschäftsführung + Einsatzleitung ;
//   Krankmeldung → Verwaltung + Lohn ; Tausch reste à la Disposition (texte corrigé).
//  ① la table : destinataires et libellés ; le FIL reste celui du serveur ;
//  ② les cloches d'un nouvel Antrag atteignent ces destinataires (en plus de Q-144) ;
//  ③ le menu MA lit la table : plus aucun « an … » écrit en dur ;
//  ④ les autres demandes ne changent pas.
//  Mutants : vider EINREICHEN_EMPFAENGER → ① ② ROUGES ; remettre un « an … » en dur au menu → ③ ROUGE.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { einreichenAbteilung, einreichenAbteilungLabel, einreichenEmpfaenger } from "../einreichenZiel.js";
import { antragGlockenEmpfaenger, antragZiel } from "../../antraege/logic.js";

describe("③ · les destinataires des demandes MA (Proprietaire 09.11.2026)", () => {
  it("① table : Krank → Verwaltung + Lohn ; Gespräch/Sonstiges → Verwaltung + GF + EL ; le fil reste Verwaltung", () => {
    expect(einreichenEmpfaenger("krank")).toEqual(["verwaltung", "lohn"]);
    expect(einreichenEmpfaenger("gespraech")).toEqual(["verwaltung", "chefin", "einsatzleitung"]);
    expect(einreichenEmpfaenger("sonstiges")).toEqual(["verwaltung", "chefin", "einsatzleitung"]);
    for (const a of ["krank", "gespraech", "sonstiges"]) expect(einreichenAbteilung(a)).toBe("verwaltung");
    expect(einreichenAbteilungLabel("krank")).toBe("Verwaltung & Lohnbuchhaltung");
    expect(einreichenAbteilungLabel("gespraech")).toBe("Verwaltung, Geschäftsführung & Einsatzleitung");
    expect(antragZiel("sonstige").kommtAn).toBe("Verwaltung, Geschäftsführung & Einsatzleitung");
    expect(einreichenAbteilungLabel("schicht_tausch")).toBe("Disposition");
  });
  it("② les cloches : Lohn pour la Krank, GF et EL pour Gespräch et Sonstiges", () => {
    expect(antragGlockenEmpfaenger("krank")).toEqual(expect.arrayContaining(["verwaltung", "lohn"]));
    for (const t of ["gespraech", "sonstige"]) expect(antragGlockenEmpfaenger(t)).toEqual(expect.arrayContaining(["verwaltung", "chefin", "einsatzleiter"]));
  });
  it("③ le menu MA lit la table : aucun destinataire écrit en dur", () => {
    const src = readFileSync(join(process.cwd(), "src/modules/ma-einreichen/MaC2Einreichen.jsx"), "utf8");
    expect(src).not.toMatch(/>(?:[^<{]* · )?an (Einsatzleitung|Geschäftsführung|Verwaltung|Lohnbuchhaltung|Disposition)</);
    for (const art of ["gespraech", "sonstiges", "schicht_tausch"]) expect(src).toContain(`einreichenAbteilungLabel("${art}")`);
    // J2 · 13.12 (Z1 f) : la Krankmeldung nomme TOUS les profils que sa cloche atteint — krankEmpfaengerText, calculé
    // depuis antragGlockenEmpfaenger("krank") (qui lit cette même table) ; toujours rien d'écrit en dur.
    expect(src).toContain("krankEmpfaengerText()");
    const app = readFileSync(join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).not.toContain("Geht direkt an die Verwaltung.");
    expect(app).toContain("tt(krankEmpfaengerText())");   // J2 13.12 (décision Z1, Z1ANTRAGMODAL) : la modale nomme les profils que la cloche atteint
  });
  it("④ les autres demandes ne changent pas", () => {
    expect(einreichenEmpfaenger("urlaub")).toEqual(["verwaltung"]);
    expect(einreichenEmpfaenger("vorschuss")).toEqual(["lohn"]);
    expect(einreichenEmpfaenger("schicht_tausch")).toEqual(["disposition"]);
    expect(antragGlockenEmpfaenger("vorschuss")).not.toContain("einsatzleiter");
  });
});
