// ============================================================
//  AUDIT D'UN DOMAINE · smart · 11.11.2026 — S6 : « 1 Dossier wartet », pas « 1 Dossiers warten ».
//  Banc de COMPORTEMENT (la fonction est jouée, le composant monté) ; monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DossierListe from "../../modules/smart/components/DossierListe.jsx";

const rendu = (C, p) => renderToStaticMarkup(createElement(C, p));

describe("S6 · une Lösung à confirmer se dit au singulier", () => {
  const liste = (n) => ({ gelesen: true, offen: [], aufgeschoben: [], erledigt: [],
    zahlen: { offen: n, aufgeschoben: 0, erledigt: 0, loesungFestgestellt: n } });
  it("un dossier", () => {
    const html = rendu(DossierListe, { liste: liste(1) });
    expect(html).toContain("Dossier wartet auf die Bestätigung seiner Lösung.");
    expect(html).not.toContain("Dossiers warten");
  });
  it("plusieurs dossiers", () => {
    expect(rendu(DossierListe, { liste: liste(2) })).toContain("Dossiers warten auf die Bestätigung ihrer Lösung.");
  });
});
