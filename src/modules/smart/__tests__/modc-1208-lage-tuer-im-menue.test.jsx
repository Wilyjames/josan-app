// ============================================================
//  M3 · 08.12.2026 · audit modC — « Wartet auf dein Ja » (Lage, G2) ouvrait le
//  Josan-Assistent sans regarder le menu VIVANT : la matrice retire la vue
//  « assistent » au profil → le bouton restait, `go` refusait (« nicht
//  freigegeben »). Désormais la ligne reste (le brouillon existe), sans porte.
//  Sans table : la porte, comme avant. CAS INVENTÉS.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { lageFuer } from "../../../lib/smart/lage.js";
import { DISPO_ALLOW, ansichtenVon } from "../../../lib/roles.js";
import { STUFE } from "../../../lib/assistent/auftraege.js";
import Lage from "../components/Lage.jsx";
import { lageSichtErlaubt } from "../lageTuer.js";

const JETZT = "2026-11-12T08:00:00.000Z";
afterEach(() => { _readFromFuerBank({}); setRechteZeilen(null); });
const ENTWURF = { id: "auf-1", titel: "Entwurf: Erinnern", stufe: STUFE.VORBEREITEN, stand: "offen", zeit: "2026-11-10T07:00:00.000Z", person: "Person A" };
const rendu = () => renderToStaticMarkup(createElement(Lage, {
  lage: lageFuer("einsatzleiter", null, { jetzt: JETZT, quellen: { auftraege: [ENTWURF] } }),
  drole: "einsatzleiter", jetzt: JETZT, relaisLaden: () => null, radarLaden: () => [], onGehZu: () => {},
}));

describe("audit modC · la Lage n'ouvre que ce que le menu ouvre", () => {
  it("sans table : la porte vers l'assistant est là", () => {
    _readFromFuerBank({ "josan.handeln": "ein" });
    const html = rendu();
    expect(html).toContain('data-anker="start.entwurf"');
    expect(html).toContain('data-anker="start.entwurf.oeffnen"');
  });
  it("la matrice retire « assistent » : la ligne reste, sans porte", () => {
    _readFromFuerBank({ "josan.handeln": "ein" });
    setRechteZeilen([...DISPO_ALLOW.einsatzleiter.filter((v) => v !== "assistent").map((v) => ({ rolle: "einsatzleiter", permission: "ansicht." + v })), { rolle: "administrator", permission: "ansicht.assistent" }]);   // la vue est semée (un autre profil la garde) : la matrice la retire à l'Einsatzleitung
    expect(ansichtenVon("einsatzleiter")).not.toContain("assistent");
    expect(lageSichtErlaubt("einsatzleiter", "assistent")).toBe(false);
    const html = rendu();
    expect(html).toContain('data-anker="start.entwurf"');
    expect(html).not.toContain('data-anker="start.entwurf.oeffnen"');
    const zeile = html.slice(html.indexOf('data-anker="start.entwurf"'), html.indexOf("</li>", html.indexOf('data-anker="start.entwurf"')));
    expect(zeile).not.toContain("sx-chevron");   // pas de flèche sur une ligne qui n'ouvre rien
  });
});
