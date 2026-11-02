// ============================================================
//  12.08 · DÉFAUT n°107 — LA FICHE ANNONÇAIT MOINS QUE LE PROFIL NE PEUT.
//
//  S-049 : « l'Einsatzleitung voit-elle les logements ? — décision du 08.08 :
//  oui ». **Mesuré à l'écran : oui.** En profil Einsatzleitung, la section
//  « UNTERKUNFT & FAHRTEN » est là, avec `Unterkunft` et `Fahrgemeinschaft`.
//  La matrice applique bien la décision.
//
//  Mais la FICHE qu'on lit AVANT de choisir son profil s'était arrêtée à
//  l'état d'avant :
//
//      🧭 Einsatzleitung — Cockpit · Planung · Bilanz · WhatsApp ·
//                          Mitteilungen · Anträge (nur Urlaub/Krank/Tausch)
//
//  Ni logements ni covoiturage. Celui qui choisit son profil ignore qu'il aura
//  la main sur les lits et les trajets ; celui qui cherche « qui s'occupe des
//  logements ? » ne pensera pas à l'Einsatzleitung — alors que la décision du
//  08.08 en fait justement ses « deux satellites d'exploitation ».
//
//  Miroir du S-087 : là, le libellé annonçait PLUS que la règle. Ici, moins.
//
//  Ce banc ne garde pas UNE phrase : il garde la RÈGLE — une fiche ne promet
//  rien que le profil n'ait, et ne tait pas ses domaines principaux.
// ============================================================
import { describe, it, expect } from "vitest";
import { DROLE_DESC, DISPO_ALLOW, DROLE_LABEL } from "../lib/roles.js";

/** Les vues qui portent un nom de métier reconnaissable dans une fiche. */
const SICHTBAR = {
  unterkunft: /Unterkunft|Unterkünfte/i,
  fahrgemeinschaft: /Fahrgemeinschaft/i,
  material: /Material/i,
  ln: /Leistungsnachweis|LN/i,
  projekte: /Projekt/i,
  fuel: /Kraftstoff/i,
};

describe("n°107 · la fiche d'un profil dit ce qu'il peut vraiment", () => {
  it("① le cas mesuré : l'Einsatzleitung annonce enfin ses deux satellites", () => {
    const d = DROLE_DESC.einsatzleiter;
    expect(d).toMatch(/Unterkunft/);
    expect(d).toMatch(/Fahrgemeinschaft/);
  });

  it("② …et la matrice les lui donnait déjà — c'est bien la fiche qui était en retard", () => {
    expect(DISPO_ALLOW.einsatzleiter).toContain("unterkunft");
    expect(DISPO_ALLOW.einsatzleiter).toContain("fahrgemeinschaft");
  });

  it("③ aucune fiche ne PROMET un domaine que son profil n'a pas", () => {
    const menteurs = [];
    for (const [drole, desc] of Object.entries(DROLE_DESC)) {
      const views = DISPO_ALLOW[drole] || [];
      if (drole === "chefin") continue;            // « voller Zugriff » — pas une liste
      for (const [view, re] of Object.entries(SICHTBAR))
        if (re.test(desc) && !views.includes(view))
          menteurs.push(`${DROLE_LABEL[drole] || drole} annonce « ${view} » sans l'avoir`);
    }
    expect(menteurs, menteurs.join(" · ")).toEqual([]);
  });

  it("④ les profils DÉDIÉS nomment leur propre métier", () => {
    expect(DROLE_DESC.unterkunft).toMatch(/Unterkünfte/);
    expect(DROLE_DESC.fahrgemeinschaft).toMatch(/Fahrgemeinschaft/);
    expect(DROLE_DESC.lnb).toMatch(/Leistungsnachweise/);
    expect(DROLE_DESC.material).toMatch(/Material/);
    expect(DROLE_DESC.projektmanager).toMatch(/Projekte/);
    expect(DROLE_DESC.kraftstoff).toMatch(/Kraftstoff/);
  });

  it("⑤ chaque profil de la matrice a une fiche — aucun ne se présente muet", () => {
    for (const drole of Object.keys(DISPO_ALLOW)) {
      if (drole === "master") continue;            // l'Administrateur n'en a pas besoin
      expect(DROLE_DESC[drole], drole).toBeTruthy();
    }
  });

  it("⑥ la décision du 08.08 tient dans les deux sens : profils à part ET satellites", () => {
    // « le unterkunft doit etre un profil a part … le fahrgemeinschaft
    //   doit egalement etre un profil a part » — et ils restent accessibles à
    //   l'Einsatzleitung, dont ils sont les satellites d'exploitation.
    expect(DISPO_ALLOW.unterkunft).toContain("unterkunft");
    expect(DISPO_ALLOW.fahrgemeinschaft).toContain("fahrgemeinschaft");
    expect(DISPO_ALLOW.einsatzleiter).toContain("unterkunft");
  });
});
