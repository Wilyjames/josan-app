// ============================================================
//  E3 · BANC DE RENDU — CE QUE L'ÉCRAN LN-DOSSIER A SOUS LES YEUX.
//  Update 11 ; clause 228 (le rendu est une exigence) ; clause 232 (les
//  ancres et la recette au registre F7) ; clause 249 (la saisie patiente).
//
//  UN BANC N'EST PAS UN NAVIGATEUR. Il rend en `react-dom/server` : il
//  prouve la STRUCTURE — les ancres, les refus qui disent pourquoi, les
//  états nommés — jamais un pixel ni une largeur. La mesure de la
//  responsivité vit dans le bloc de styles et dans le sweep visuel, pas
//  ici, et ce banc ne prétend pas le contraire.
//
//  CE QU'IL TIENT :
//   ① les ancres stables de la recette F7 sont présentes ;
//   ② l'état « pas encore mesuré » se DIT — une file vide et une file non
//      lue ne s'écrivent pas pareil (`null ≠ []`) ;
//   ③ tout contrôle qui refuse porte SA RAISON dans `title` (S38) ;
//   ④ un statut se lit dans sa PASTILLE, jamais dans la couleur du bouton ;
//   ⑤ la table étapes ↔ statuts est RENDUE, comme le concept l'exige ;
//   ⑥ la lecture du PDF ne part pas toute seule au chargement.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { lnKey } from "../logic.js";
import LnDossier from "../components/LnDossier.jsx";

const TAG = "28.09-04.10.26";
const MONTAG = "2026-09-28";
const K = (bi, d) => lnKey(TAG, bi, d);

const leer = () => ({ uhrzeit: "", kunde: "", anr: "", status: "", ln: "", re: "", pers: [] });
const voll = (o) => ({ ...leer(), ...o });

const WOCHE = {
  tag: TAG, monday: MONTAG,
  blocks: [{
    titles: ["Probebau Nord", "Probebau Nord", "", "", "", "", ""],
    days: [
      voll({ uhrzeit: "06:00-14:00", kunde: "Musterbahn AG", anr: "A-9001" }),
      voll({ uhrzeit: "06:00-14:00", kunde: "Musterbahn AG", anr: "A-9001" }),
      leer(), leer(), leer(), leer(), leer(),
    ],
  }],
};

const LN_STATE = { [K(0, 0)]: { st: "hochgeladen", fileId: "f-1", fname: "probe.pdf",
  ts: "2026-10-01T09:00:00Z" } };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setActiveLang("de");
});

const rendre = (props = {}) => renderToStaticMarkup(createElement(LnDossier, props));

describe("E3 rendu ① · les ancres de la recette (registre F7)", () => {
  const html = rendre({ weeks: [WOCHE], lnState: LN_STATE, rechnungen: [] });

  it("le socle tient : l'écran rend quelque chose", () => {
    expect(html.length).toBeGreaterThan(200);
  });

  it("les ancres du cadre sont là", () => {
    for (const a of ["lnd-schirm", "lnd-kopf", "lnd-filter", "lnd-file", "lnd-dossier",
      "lnd-schritte", "lnd-klassisch"]) {
      expect(html, `ancre manquante: ${a}`).toContain(`data-anker="${a}"`);
    }
  });

  it("chaque état du cycle a son filtre ancré — les quatre neufs compris", () => {
    for (const s of ["entwurf", "angefordert", "eingereicht", "rueckgabe_erhalten",
      "in_korrektur", "abgelehnt", "akzeptiert", "archiviert"]) {
      expect(html, `filtre manquant: ${s}`).toContain(`data-anker="lnd-filter-${s}"`);
    }
  });

  it("la file porte au moins une entrée ancrée pour la Baustelle du monde", () => {
    expect(html).toContain('data-anker="lnd-file-eintrag"');
    expect(html).toContain("Probebau Nord");
  });
});

describe("E3 rendu ①bis · les ancres du dossier ouvert", () => {
  // Le dossier ne se monte qu'après un choix. Le rendu serveur ne clique pas :
  // on mesure donc ce que l'écran rend AVANT le choix (l'état vide, nommé), et
  // ce banc-ci nomme les ancres qui n'existent qu'après — pour qu'un jour où
  // elles disparaîtraient, la liste soit au moins écrite quelque part.
  const NACH_WAHL = ["lnd-dossier-kopf", "lnd-dossier-status", "lnd-checkliste",
    "lnd-tage", "lnd-versionen", "lnd-leser", "lnd-entscheidung",
    "lnd-phase-wahl", "lnd-grund", "lnd-phase-setzen", "lnd-phase-zurueck"];

  it("l'écran sans choix montre son état vide ancré, et rien du dossier", () => {
    const html = rendre({ weeks: [WOCHE], lnState: LN_STATE });
    expect(html).toContain('data-anker="lnd-dossier-leer"');
    for (const a of NACH_WAHL) expect(html).not.toContain(`data-anker="${a}"`);
  });

  it("le champ du motif passe son ancre par `ankerName` — sinon elle est écrasée", () => {
    // `GeduldigesFeld` pose `data-anker` APRÈS avoir étalé le reste de ses
    // props : un `data-anker="…"` glissé dans les props serait remplacé par
    // `undefined` et l'ancre quitterait la page en silence. Mesuré ici sur la
    // SOURCE, faute de pouvoir cliquer en rendu serveur.
    const src = readFileSync(new URL("../components/LnDossier.jsx", import.meta.url), "utf8");
    expect(src).toContain('ankerName="lnd-grund"');
    expect(src).not.toContain('<GeduldigesFeld className="inp" data-anker');
  });
});

describe("E3 rendu ② · « pas encore mesuré » se DIT, et ce n'est pas « vide »", () => {
  it("sans plan ni Nachweis chargés, l'écran nomme la lecture qui n'a pas eu lieu", () => {
    const html = rendre({});
    expect(html).toContain('data-anker="lnd-leer-ungemessen"');
    expect(html).toContain("Noch nicht gemessen");
    // Le piège : sans cette phrase, un écran non alimenté se lirait comme
    // « aucun Leistungsnachweis à traiter ».
    expect(html).not.toContain('data-anker="lnd-file-leer"');
  });

  it("avec un plan SANS chantier, l'écran dit que la file est vide — c'est autre chose", () => {
    const html = rendre({ weeks: [{ tag: TAG, monday: MONTAG, blocks: [] }], lnState: {} });
    expect(html).toContain('data-anker="lnd-file-leer"');
    expect(html).not.toContain('data-anker="lnd-leer-ungemessen"');
  });

  it("le compteur d'un filtre dit « nicht gemessen » tant que rien n'est lu", () => {
    const html = rendre({});
    expect(html).toContain("nicht gemessen");
  });
});

describe("E3 rendu ③ · tout refus dit POURQUOI (S38)", () => {
  it("sans hôte pour Klassisch, le bouton reste visible, grisé, avec sa raison", () => {
    const html = rendre({ weeks: [WOCHE], lnState: LN_STATE });
    expect(html).toContain('data-anker="lnd-klassisch"');
    expect(html).toMatch(/data-anker="lnd-klassisch"[^>]*disabled/);
    expect(html).toContain("ohne Ziel eingebunden");
  });

  it("aucun bouton désactivé ne reste MUET : chaque `disabled` porte un title non vide", () => {
    const html = rendre({});
    const boutons = html.match(/<button[^>]*disabled[^>]*>/g) || [];
    expect(boutons.length, "aucun bouton désactivé à mesurer").toBeGreaterThan(0);
    for (const b of boutons) {
      expect(b, `bouton désactivé sans motif: ${b}`).toMatch(/title="[^"]+"/);
    }
  });
});

describe("E3 rendu ④ · un statut vit dans sa PASTILLE, jamais dans un bouton", () => {
  const html = rendre({ weeks: [WOCHE], lnState: LN_STATE });

  it("la carte de la file porte une pastille de statut", () => {
    expect(html).toMatch(/class="lnd-chip lnd-chip-(gruen|orange|rot|blau|grau)"/);
  });

  it("le bouton de la file reste NEUTRE : aucune classe de statut sur lui", () => {
    const cartes = html.match(/<button[^>]*class="lnd-karte[^"]*"/g) || [];
    expect(cartes.length).toBeGreaterThan(0);
    for (const c of cartes) {
      expect(c, `un statut peint sur le bouton: ${c}`).not.toMatch(/lnd-chip-/);
    }
  });
});

describe("E3 rendu ⑤ · la table étapes ↔ statuts est RENDUE", () => {
  const html = rendre({ weeks: [WOCHE], lnState: LN_STATE });

  it("chaque ligne de la table est ancrée", () => {
    expect(html).toContain('data-anker="lnd-schritt"');
    const lignes = (html.match(/data-anker="lnd-schritt"/g) || []).length;
    expect(lignes).toBeGreaterThanOrEqual(10);
  });

  it("la table nomme ses portes — un lecteur sait QUI écrit quoi", () => {
    expect(html).toContain("lnDossierRepository.phaseSetzen");
    expect(html).toContain("lnRepository.einreichen");
  });
});

describe("E3 rendu ⑥ · la lecture du PDF ne part pas toute seule", () => {
  it("au chargement, aucune page n'est peinte, et l'écran le DIT", () => {
    const html = rendre({ weeks: [WOCHE], lnState: LN_STATE });
    expect(html).not.toContain('data-anker="lnd-seite"');
    // Un dossier choisi montrerait le message ; sans choix, le panneau n'est
    // même pas monté — les deux cas sont légitimes, aucun ne peint.
    expect(html).not.toMatch(/<img[^>]*class="lnd-seite"/);
  });
});
