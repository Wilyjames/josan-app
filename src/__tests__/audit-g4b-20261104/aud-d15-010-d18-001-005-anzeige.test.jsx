// ============================================================
//  AUDIT G4b · 04.11.2026 — trois mots faux à l'écran / au fichier.
//  AUD-D15-010 (QUESTION → vérifié par le code) : « JOS-QM-FB-IBK-001
//    [object Object] KW … » — PhaseCSchirme passait l'OBJET de l'Aktenregister
//    (`kontrollAkte`) comme `akte` ; KontrolleVorbereiten l'affichait par
//    clean(), lib/kontrolle.js l'écrivait dans `felder.akte` et `akte` du bogen.
//  AUD-D18-001 : « Josan_Dokumentation_Qualit-tsmanagement_Tag_… » (l'Umlaut
//    devenait « - »).
//  AUD-D18-005 : l'en-tête de la Checkliste disait « Vorlage V1.0 ·
//    TEMPLATE_LEER » (nom interne du fichier source). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../lib/woche.js";
import * as K from "../../lib/kontrolle.js";
import KontrolleVorbereiten from "../../modules/projekte/components/KontrolleVorbereiten.jsx";
import { dokuDateiname } from "../../modules/dokumentation/logic.js";
import * as C from "../../lib/checkliste.js";

function wochen() {
  const b = emptyBlock();
  b.titles[0] = "AUDIT Strecke";
  for (const d of [0, 1]) b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:00", kunde: "AUDIT Kunde", sid: `s-aud-${d}` };
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p()];
  b.pers[0].perDay[0] = { gemeldet: "Anna Beispiel", funktion: "150 SA" };
  return [{ tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}
const AKTE = { nummer: "AKTE-2099-0007", titel: "AUDIT", baustellen: [] };

describe("AUD-D15-010 · l'Akte du Kontrollbogen est un numéro, jamais « [object Object] »", () => {
  it("lib/kontrolle.js : un objet de l'Aktenregister donne son numéro", () => {
    const v = K.kontrolleVorbereiten({ week: wochen()[0], bi: 0, tage: [0], umfang: K.UMFANG_SCHICHT, vorbereitetVon: "AUDIT Dispo", akte: AKTE });
    expect(JSON.stringify(v)).not.toContain("[object Object]");
    expect(v.entwurf ? v.entwurf.akte : v.akte).toBe("AKTE-2099-0007");
  });
  it("l'en-tête de l'écran : le numéro", () => {
    const html = renderToStaticMarkup(createElement(KontrolleVorbereiten, { week: wochen()[0], bi: 0, startTag: 0, akte: AKTE, akteur: "AUDIT Dispo" }));
    expect(html).not.toContain("[object Object]");
    expect(html).toContain("AKTE-2099-0007");
  });
  it("l'hôte (PhaseCSchirme) passe le numéro, pas l'objet", () => {
    const src = readFileSync(new URL("../../modules/phasec/PhaseCSchirme.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/akte=\{kontrollAkte\}/);
  });
});

describe("AUD-D18-001 · le nom du fichier garde ses Umlaute, translittérés", () => {
  it("Qualitätsmanagement → Qualitaetsmanagement", () => {
    const n = dokuDateiname({ abteilungId: "qualitaet", spanne: { art: "tag", schluessel: "2026-11-04" } });
    expect(n).toBe("Josan_Dokumentation_Qualitaetsmanagement_Tag_2026-11-04.pdf");
    expect(dokuDateiname({ abteilungId: "Geschäftsführung", spanne: { art: "tag", schluessel: "2026-11-04" } }))
      .toContain("Geschaeftsfuehrung");
  });
});

describe("AUD-D18-005 · l'en-tête de la Checkliste dit la référence du formulaire", () => {
  it("« JOS-QM-CL-BAU-001 V1.0 », sans TEMPLATE_LEER à l'écran", () => {
    expect(C.checklisteVorlageAnzeige()).toBe("JOS-QM-CL-BAU-001 V1.0");
    const src = readFileSync(new URL("../../modules/projekte/components/Checkliste.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/\{tt\("Vorlage"\)\} \{CHECKLISTE_VORLAGE_VERSION\}/);
    expect(src).toContain("checklisteVorlageAnzeige()");
  });
});
