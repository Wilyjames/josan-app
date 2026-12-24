// ============================================================
//  BANC · SMART lot C — L'ÉCRAN DU CATALOGUE REND CE QUE LA TABLE DIT.
//
//  07.10.2026, concept V2 §4.1. Le banc ne remplace pas le navigateur (il ne
//  dira jamais « PASS » pour un écran) : il mesure ce qu'un rendu statique
//  peut prouver, et c'est déjà beaucoup — qu'aucun bouton n'apparaisse sans
//  porte, qu'une phrase interdite nomme son porteur, qu'une phrase non
//  branchée le dise, et que le Mitarbeiter ne voie pas le bureau.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import KatalogSchirm from "../components/KatalogSchirm.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { katalogFuer, saetzeVonDomaene, MA_PROFIL } from "../../../lib/smart/katalog.js";

const html = (props) => renderToStaticMarkup(createElement(KatalogSchirm, props));

describe("CHAÎNE · l'écran du catalogue", () => {
  it("porte son ancre, ses groupes et les phrases du profil", () => {
    const h = html({ profil: "lohn" });
    expect(h).toContain('data-anker="katalog"');
    expect(h).toContain('data-anker="katalog-suche"');
    expect(h).toContain('data-anker="katalog-domaene-lohn"');
    expect(h).toContain("Welche Ist-Zeiten fehlen noch?");
  });

  it("sans porte, aucune phrase n'est un bouton", () => {
    const h = html({ profil: "lohn" });
    expect(h).not.toContain("kat-klick");
  });

  it("avec une porte, les phrases autorisées deviennent des boutons, les interdites non", () => {
    const h = html({ profil: "lohn", onFrage: () => {} });
    const boutons = (h.match(/kat-klick/g) || []).length;
    expect(boutons).toBe(katalogFuer("lohn").erlaubt.length);
  });

  it("une phrase interdite reste visible et nomme qui la peut", () => {
    const h = html({ profil: "material" });
    expect(h).toContain("kat-gesperrt");
    expect(h).toContain("Das kann:");
    expect(h).toContain("Lohnbuchhaltung");
  });

  it("une phrase que le code ne sait pas lire le dit", () => {
    const h = html({ profil: "chefin" });
    expect(h).toContain("noch nicht lesbar");
  });

  it("le Mitarbeiter voit ses phrases, et le bureau reste fermé mais nommé", () => {
    const h = html({ profil: MA_PROFIL, onFrage: () => {} });
    expect(h).toContain("Was ist heute meine Schicht?");
    const boutons = (h.match(/kat-klick/g) || []).length;
    expect(boutons).toBe(saetzeVonDomaene("mitarbeiter").length);
    expect(h).toContain("kat-gesperrt");
  });

  it("un profil inconnu ne reçoit aucun bouton, et l'écran ne se vide pas en silence", () => {
    const h = html({ profil: "hausmeister", onFrage: () => {} });
    expect(h).not.toContain("kat-klick");
    expect(h).toContain("Das kann:");
  });

  it("clé AN : plus une phrase « noch nicht lesbar », les ordres compris (S1 24.12) ; AUS : l'écran d'hier", () => {
    const aus = html({ profil: "chefin" });
    schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }));
    try { const an = html({ profil: "chefin" }); expect(an).not.toContain("noch nicht lesbar"); expect(an).toContain("Kopiere eine Woche auf die folgende."); } finally { schalterLeserSetzen(null); }
    expect(html({ profil: "chefin" })).toBe(aus);
  });
});
