// AUDIT2-1113 · A2-outils-08 · moyenne — un dossier gardé, ouvert par lien, se montrait à un profil que la
// liste filtre. Rouge sur ee18 (pas de garde) ; vert : sous `smart:dossier_link_sicht` = ein, même règle que la liste.
import { describe, it, expect } from "vitest";
import * as D from "../../../modules/smart/components/DossierSchirm.jsx";

const akte = { id: "d1", profile: ["teamleiter"], weitergegebenAn: [], fakt: { besitzer: "einsatzleiter" } };

describe("A2-outils-08 · le lien suit la règle de la liste", () => {
  it("EIN : bloqué hors règle, ouvert dans la règle ; AUS : rien ne change", () => {
    expect(typeof D.dossierLinkGesperrt, "aucune garde du lien").toBe("function");
    const ein = { [D.DOSSIER_LINK_SCHALTER]: "ein" };
    expect(D.dossierLinkGesperrt(akte, "lohn", ein)).toBe(true);
    expect(D.dossierLinkGesperrt(akte, "teamleiter", ein)).toBe(false);
    expect(D.dossierLinkGesperrt(akte, "einsatzleiter", ein)).toBe(false);
    expect(D.dossierLinkGesperrt(akte, "chefin", ein)).toBe(false);
    expect(D.dossierLinkGesperrt(akte, "lohn", {})).toBe(false);
    expect(D.dossierLinkGesperrt(null, "lohn", ein)).toBe(false);
    expect(D.DOSSIER_LINK_SCHALTER).toBe("smart:dossier_link_sicht");
  });
});
