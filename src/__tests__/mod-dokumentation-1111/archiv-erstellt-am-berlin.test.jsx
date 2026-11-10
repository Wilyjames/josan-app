// ============================================================
//  mod-dokumentation 9 (11.11.2026) — « ERSTELLT AM » DE L'ARCHIVE SE LISAIT
//  EN UTC.
//
//  `archivEintragBauen` écrit `erstelltAm` en ISO (UTC) ; le tableau coupait
//  les dix premiers caractères. Une pièce produite à 00 h 30 (heure de la
//  maison) le 12.11 s'affichait « 11.11.2026 » — la veille, pendant une heure
//  l'hiver et deux l'été. S110-4 a nommé Berlin pour le Kopf de la pièce
//  (« Datenstand ») ; la liste d'archive, elle, était restée en UTC.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArchivTabelle } from "../../modules/dokumentation/components/DokumentationBereich.jsx";

const eintrag = (erstelltAm) => ({ id: "DOK-2026-EL-0001-v1", nummer: "DOK-2026-EL-0001", version: 1, art: "tag", schluessel: "2026-11-12",
  variante: "", erstelltAm, von: "Nina Kessler", stand: "vorlaeufig", unterschied: ["Version 1"], dateiId: "f1" });
const html = (erstelltAm) => renderToStaticMarkup(createElement(ArchivTabelle, { archiv: [eintrag(erstelltAm)], oeffnen: () => {} }));

describe("Archiv der Dokumentationen — « Erstellt am » est le jour de Berlin", () => {
  it("23:30 UTC le 11.11 (00:30 à Berlin, heure d'hiver) : le 12.11.2026", () => {
    const h = html("2026-11-11T23:30:00.000Z");
    expect(h).toContain("12.11.2026");
    expect(h).not.toContain("11.11.2026");
  });

  it("22:30 UTC le 30.06 (00:30 à Berlin, heure d'été) : le 01.07.2026", () => {
    expect(html("2026-06-30T22:30:00.000Z")).toContain("01.07.2026");
  });

  it("en plein jour, rien ne change ; une date illisible ne casse rien", () => {
    expect(html("2026-11-11T10:00:00.000Z")).toContain("11.11.2026");
    expect(() => html("")).not.toThrow();
    expect(() => html(undefined)).not.toThrow();
  });
});
