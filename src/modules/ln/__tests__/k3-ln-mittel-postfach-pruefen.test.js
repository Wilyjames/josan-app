// ============================================================
//  K3-LN-MITTEL · 30.10.2026 (Paket LN-POSTFACH / LN mittel, Audit 13).
//
//  13-M1 — « Korrektur anfordern » envoyait d'office un motif fabriqué ; sans
//  zone ni Pflichtangabe ouverte, il ne disait que « Der Manager hat einen
//  Mangel festgestellt. ». Le manager NOMME le manque : un champ prérempli,
//  l'envoi seulement après confirmation, et jamais avec un champ vide (la
//  porte : « Ohne genannten Mangel wird keine Korrektur angefordert »).
//
//  13-M2 — « Annehmen » s'ouvrait dès UNE signature et acceptait sans un mot
//  sur les zones et les obligations papier encore ouvertes. Elles sont
//  nommées avant, la confirmation est demandée, et le motif de l'annahme le
//  porte au Verlauf (`dokumentSpur`, champ `grund`).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { offenVorAnnahme, annahmeGrund } from "../postfach.js";
import LnPruefDialog from "../components/LnPruefDialog.jsx";

const SRC = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const dossier = ({ offenImApp = [], papierZonen = [], papier = false, offenePflicht = [], gemessen = true } = {}) => ({
  id: "dok-1", dokumentId: "dok-1", offenePflicht,
  nachweise: { papier, digital: true, vollstaendigkeit: { gemessen, offenImApp, papierZonen } },
});

describe("13-M2 — avant d'accepter, ce qui reste ouvert est nommé", () => {
  it("zones de l'app, obligations papier sans retour papier, Pflichtangaben", () => {
    expect(offenVorAnnahme(dossier({ offenImApp: ["Bauüberwacher"], papierZonen: ["Name in Druckschrift"], offenePflicht: ["Stunden"] })))
      .toEqual(["Unterschrift fehlt: Bauüberwacher", "Papierpflicht ohne Papier-Rückgabe: Name in Druckschrift", "Pflichtangabe fehlt: Stunden"]);
    // le retour papier établit les obligations papier : elles ne sont plus ouvertes
    expect(offenVorAnnahme(dossier({ papierZonen: ["Name in Druckschrift"], papier: true }))).toEqual([]);
    expect(offenVorAnnahme(dossier())).toEqual([]);
    // une complétude non mesurée n'est pas « rien d'ouvert » : elle le dit
    expect(offenVorAnnahme(dossier({ gemessen: false }))).toEqual(["Vollständigkeit nicht gemessen"]);
  });

  it("le motif de l'annahme porte les points ouverts, et rien quand rien n'est ouvert", () => {
    expect(annahmeGrund(["Unterschrift fehlt: Bauüberwacher"]))
      .toBe("Angenommen trotz offener Punkte: Unterschrift fehlt: Bauüberwacher");
    expect(annahmeGrund([])).toBe("");
  });

  it("le bouton « Annehmen » passe par la liste et la confirmation", () => {
    const JSX = SRC("src/modules/ln/components/LnPostfach.jsx");
    expect(JSX).toContain("const offen = offenVorAnnahme(d); if (offen.length) setPruefDialog({ art: \"annehmen\"");
    const html = renderToStaticMarkup(createElement(LnPruefDialog, {
      wert: { art: "annehmen", offen: ["Unterschrift fehlt: Bauüberwacher"] }, setWert: () => {}, laeuft: false,
      onAnnehmen: () => {}, onKorrektur: () => {} }));
    expect(html).toContain('data-anker="ln-postfach.pruef-dialog"');
    expect(html).toContain("Unterschrift fehlt: Bauüberwacher");
    expect(html).toContain('data-anker="ln-postfach.annehmen-bestaetigen"');
    expect(html).toContain('data-anker="ln-postfach.pruef-abbrechen"');
  });
});

describe("13-M1 — la Korrektur nomme SON manque", () => {
  it("le bouton ouvre le champ prérempli au lieu d'envoyer le motif fabriqué", () => {
    const JSX = SRC("src/modules/ln/components/LnPostfach.jsx");
    expect(JSX).not.toContain("von: wer, grund: korrekturGrund(d) }), \"Korrektur angefordert\")}>");
    expect(JSX).toContain("setPruefDialog({ art: \"korrektur\", id: d.id, dokumentId: d.dokumentId, grund: korrekturGrund(d) })");
  });

  it("sans manque connu, le champ s'ouvre VIDE : plus de motif inventé (K3-COCKPIT-10, 6525714125)", () => {
    const JSX = SRC("src/modules/ln/components/LnPostfach.jsx");
    expect(JSX).not.toContain('return tt("Der Manager hat einen Mangel festgestellt.");');
    const ende = JSX.slice(JSX.indexOf("const korrekturGrund = (d) => {"));
    expect(ende.slice(0, ende.indexOf("};"))).toMatch(/return "";/);
  });

  it("le champ porte le motif proposé ; un champ vide n'envoie rien", () => {
    const mk = (grund) => renderToStaticMarkup(createElement(LnPruefDialog, {
      wert: { art: "korrektur", grund }, setWert: () => {}, laeuft: false, onAnnehmen: () => {}, onKorrektur: () => {} }));
    const voll = mk("Seite 2 fehlt");
    expect(voll).toContain('data-anker="ln-postfach.korrektur-text"');
    expect(voll).toContain("Seite 2 fehlt");
    expect(voll).toMatch(/data-anker="ln-postfach\.korrektur-senden"(?![^>]*disabled)/);
    const leer = mk("   ");
    expect(leer).toMatch(/<button[^>]*disabled=""[^>]*data-anker="ln-postfach\.korrektur-senden"|<button[^>]*data-anker="ln-postfach\.korrektur-senden"[^>]*disabled=""/);
    expect(leer).toContain("Ohne genannten Mangel wird keine Korrektur angefordert");
  });

  it("zeilenneutral : les lignes relevées de LnPostfach.jsx ne bougent pas", () => {
    // le dialogue vit dans son propre fichier ; LnPostfach ne change qu'en place
    const JSX = SRC("src/modules/ln/components/LnPostfach.jsx");
    expect(JSX.split("\n").findIndex((l) => l.includes('data-anker="ln-postfach.annehmen"')) + 1).toBe(679);
    expect(JSX.split("\n").findIndex((l) => l.includes('data-anker="ln-postfach.korrektur"')) + 1).toBe(692);
  });
});
