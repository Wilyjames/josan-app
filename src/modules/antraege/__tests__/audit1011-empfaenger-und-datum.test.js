// AUDIT 10.11.2026 · URLAUB m4 — destinataires contradictoires (titre « an Verwaltung & Lohnbuchhaltung »,
// texte « Geht sofort als dringend an die Einsatzleitung ») et date ISO dans la carte (« Krank 2026-11-10 »).
// ROUGE sur d0102ce0b3.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { detailZumZeigen } from "../logic.js";
import { antragZeile } from "../../dispoteam/komm/kommRubriken.js";

const S = readFileSync(new URL("../../ma-einreichen/MaC2Einreichen.jsx", import.meta.url), "utf8");

describe("Urlaub m4 · le texte dit les mêmes destinataires que le titre", () => {
  it("① Krankmeldung : le texte nomme les destinataires du routage, plus « an die Einsatzleitung » seul", () => {
    expect(S).not.toContain("Geht sofort als dringend an die Einsatzleitung");
    // J2 · 13.12 (Z1 f) : la feuille nomme désormais TOUS les profils que la cloche atteint (krankEmpfaengerText :
    // antragGlockenEmpfaenger("krank") + ANTRAG_ZIELE.krank) — plus large que le fil, jamais « an die Einsatzleitung » seul.
    expect(S).toContain('"Geht sofort an " + krankEmpfaengerText()');
  });
  it("② Gespräch et Sonstiges : « Kommt bei » + le libellé du routage", () => {
    expect(S).not.toContain("Kommt bei der Geschäftsführung unter");
    expect(S).toContain('"Kommt bei " + einreichenAbteilungLabel("gespraech")');
    expect(S).toContain('"Kommt bei " + einreichenAbteilungLabel("sonstiges")');
  });
});

describe("Urlaub m4 · la date du detail se montre à l'allemande", () => {
  it("③ detailZumZeigen : « Krank 2026-11-10 » → « Krank 10.11.2026 » (le magasin garde l'ISO)", () => {
    expect(detailZumZeigen("Krank 2026-11-10 – 2026-11-12 · Grippe")).toBe("Krank 10.11.2026 – 12.11.2026 · Grippe");
  });
  it("④ la ligne de la palette Kommunikation aussi", () => {
    const z = antragZeile({ id: "k", typ: "krank", name: "MA-B", erstellt: "2026-11-10T08:00:00Z", von: "2026-11-10", bis: "2026-11-10", detail: "Krank 2026-11-10", status: "eingereicht" });
    expect(z.pv).toBe("Krank 10.11.2026");
  });
});

describe("Urlaub m4 · les deux cartes d'App.jsx passent par detailZumZeigen", () => {
  it("⑤ Anträge (Dispo) et la liste MA", () => {
    const A = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(A.match(/\{d\.art\?tt\(d\.art\):""\}\{detailZumZeigen\(d\.text\)\}/g) || []).toHaveLength(2);
    expect(A).not.toContain('{d.art?tt(d.art):""}{d.text}');
  });
});
