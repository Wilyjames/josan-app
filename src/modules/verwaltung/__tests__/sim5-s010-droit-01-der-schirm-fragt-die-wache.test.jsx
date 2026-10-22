// ============================================================
//  SIM5 · S010-DROIT-01 — LE REGISTRE DES DOKUMENTTYPEN DEMANDE A LA GARDE
//  QU'IL POUSSE, ET IL LE DIT AVANT LE CLIC.
//
//  LA DECISION (coordination du 22.10.2026, 07 h, selon la recommandation
//  posee par O4 en `SOLL-TO-DECIDE-S010-DROIT-01` ; CONSIGNES-SIM5 §0 bis) :
//  AUCUN droit ne bouge — creer un Dokumenttyp reste a master, chefin et
//  verwaltung, comme aujourd'hui. Ce qui change est l'ECRAN :
//
//   (b) `DokumentTypen` (VerwaltungBereich.jsx) interroge LUI-MEME la garde
//       qu'il pousse — `torWache("verwaltung")`, src/lib/torwache.js:66-86 —
//       au lieu d'offrir « ＋ Typ », « Speichern », la bascule Pflicht et la
//       corbeille a tout profil qui a le droit de VOIR l'ecran (DISPO_ALLOW,
//       roles.js:339). Le refus s'affiche A DEMEURE, en toutes lettres,
//       AVANT le clic, au lieu d'un toast de trois secondes apres coup.
//       Famille « une porte insatisfaisable est un mur ».
//
//   (c) HORS SESSION et pour un NON-PROFIL, l'ecran se tait exactement comme
//       la garde (torwache.js:70-78) — sinon les bancs, les semis et l'ecran
//       du Mitarbeiter perdent un ecran entier.
//
//  POURQUOI LA GARDE ET PAS UNE SECONDE LISTE. Le refus affiche est le mot
//  EXACT que `torWache` redige (« Keine Berechtigung: Rolle „…“ darf im
//  Bereich „…“ nicht schreiben ») : une seule source de verite. La clause ⑥
//  le prouve la ou une liste recopiee se trahit — la surcharge des Stammdaten
//  (`setSchreibRechteAktuell`, roles.js:1859-1861) peut retirer « verwaltung »
//  du domaine « verwaltung », et l'ecran doit suivre la garde, pas la matrice
//  figee.
//
//  LE CAS REEL : `qm` (Qualitätsmanagement) VOIT « dokumente » dans son menu
//  (DISPO_ALLOW) et n'ecrit PAS le domaine « verwaltung »
//  (SCHREIB_BEREICHE.verwaltung.standard). C'est le seul profil de la maison
//  dans ce cas, et c'est lui que la clause ② monte.
//
//  LE BANC MONTE L'ECRAN (renderToStaticMarkup), il ne lit pas une intention.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import {
  DISPO_ALLOW, SCHREIB_BEREICHE, DROLE_LABEL, darfSchreiben, setSchreibRechteAktuell,
} from "../../../lib/roles.js";
import { torWache } from "../../../lib/torwache.js";
import { DokumentTypen } from "../components/VerwaltungBereich.jsx";

/** Le geste que cet ecran pousse en premier : celui du bouton « Speichern ».
 *  C'est la porte que la garde juge (verwaltung/repository.js:3561 — ni `je`,
 *  ni `ohneWache` pour elle). */
const PORTE = "dokumentTypSpeichern";

/** Un seul type au registre : assez pour que la ligne porte sa bascule
 *  Pflicht, son ✎ et sa corbeille 🗑 — et pour que l'etat vide (« mit ＋ Typ
 *  anlegen ») ne vienne pas brouiller la lecture du « ＋ ». */
const TYP = {
  id: "SIM5-DROIT-01", name: "SIM5 Übungsschein", kategorie: "schein",
  pflicht: false, voraussetzungFuerFunktionen: [], warnungTage: "",
};

const vwAttrappe = () => ({
  dokumentTypen: [TYP],
  dokumentTypenPapierkorb: [],
  maDokumente: [],
  dokumentTypSpeichern: async () => {},
  dokumentTypLoeschen: async () => {},
  dokumentTypPflichtUmschalten: async () => {},
  dokumentTypWiederherstellen: async () => {},
  dokumentTypEndgueltigLoeschen: async () => {},
});

/** L'ecran monte, dans l'etat ou la session le trouve. */
const schirm = () => renderToStaticMarkup(createElement(DokumentTypen, {
  vw: vwAttrappe(), toast: null, einstellungen: null,
  akteur: "Verwaltung", rolle: "verwaltung", darfRueckweg: false,
}));

/** Les QUATRE gestes d'ecriture que la decision nomme, lus par leur ancre ou
 *  par leur signe — jamais par un mot de phrase, qui se traduit. */
const ACTIONS = {
  "＋ Typ": (m) => m.includes("＋"),
  "bascule Pflicht": (m) => m.includes('data-anker="verwaltung.verwaltung.dokument-typ-pflicht-umschalten"'),
  "corbeille 🗑": (m) => m.includes('data-anker="verwaltung.verwaltung.dokument-typ-loeschen"'),
  "✎ (le seul autre chemin vers « Speichern »)": (m) => m.includes(">✎<"),
};

const actionsVues = (m) => Object.keys(ACTIONS).filter((k) => ACTIONS[k](m));

/** LES MOTS DE L'ECRAN, pas sa graphie de balises. Le libelle du domaine
 *  s'ecrit « Personalakte & Verwaltung » : HTML l'ecrit « &amp; », et une
 *  comparaison faite sur le markup brut dirait « le mot manque » alors qu'il
 *  est la, lettre pour lettre, sous les yeux. On relit donc le markup comme
 *  un navigateur le rend. Aucune assertion n'est affaiblie : c'est la MEME
 *  phrase, cherchee la ou elle se lit. */
const worte = (m) => String(m)
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#x27;/g, "'")
  .replace(/&amp;/g, "&");

/** Le mot EXACT de la garde, pour la session posee a l'instant. */
const wortDerWache = () => torWache("verwaltung")(PORTE);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("SIM5 · S010-DROIT-01 — l'ecran du registre interroge la garde qu'il pousse", () => {
  it("① sous « verwaltung », qui ECRIT le domaine : les quatre gestes sont la, et aucun refus", () => {
    setVerlaufAkteur({ name: "Verwaltung SIM5", rolle: "Verwaltung", drole: "verwaltung" });
    expect(darfSchreiben("verwaltung", "verwaltung", null), "la matrice en vigueur").toBe(true);
    expect(wortDerWache(), "la garde laisse passer").toBeNull();

    const m = schirm();
    expect(actionsVues(m), "les quatre gestes d'ecriture").toEqual(Object.keys(ACTIONS));
    expect(m).not.toContain("Keine Berechtigung");
  });

  it("② sous « qm », qui VOIT l'ecran sans l'ECRIRE : le refus est a demeure, et aucun geste d'ecriture", () => {
    expect(DISPO_ALLOW.qm, "qm voit bien « dokumente »").toContain("dokumente");
    expect(SCHREIB_BEREICHE.verwaltung.standard, "…et n'ecrit pas ce domaine").not.toContain("qm");

    setVerlaufAkteur({ name: "QM SIM5", rolle: "Qualitätsmanagement", drole: "qm" });
    const refus = wortDerWache();
    expect(refus, "la garde refuse bien ce profil").toBe(
      `Keine Berechtigung: Rolle „${DROLE_LABEL.qm}“`
      + ` darf im Bereich „${SCHREIB_BEREICHE.verwaltung.label}“ nicht schreiben`);

    const m = schirm();
    // LE MOT EXACT DE LA GARDE, dans l'ecran, avant le clic.
    expect(worte(m), "le refus s'affiche A DEMEURE, en toutes lettres").toContain(refus);
    // …ET AUCUN des quatre gestes. « Speichern » n'a pas de ligne propre ici :
    // il ne vit que dans le formulaire, et les DEUX seules portes qui
    // l'ouvrent (« ＋ Typ » et « ✎ ») sont fermees.
    expect(actionsVues(m), "aucun geste d'ecriture offert").toEqual([]);
    expect(m, "pas de bouton « Speichern » non plus").not.toContain("btn-prim fp-einst-btn");
    // A DEMEURE veut dire DEUX choses, et les deux se mesurent : la phrase est
    // posee dans le corps de la section, AVANT le registre (pas un toast qui
    // passe), et elle porte une graphie que la maison PEINT deja
    // (`.hint.orange`, styles.js:5240, les deux themes) — pas une classe
    // inventee ici, que personne ne verrait.
    expect(m, "le refus porte son ancre de sonde").toContain('data-testid="verwaltung-schreibwache-refus"');
    expect(m, "…et la graphie d'avertissement de la maison").toContain('class="hint orange"');
    expect(m.indexOf('data-testid="verwaltung-schreibwache-refus"'),
      "le refus se lit AVANT le registre, pas apres").toBeLessThan(m.indexOf("<table"));
  });

  it("③ HORS SESSION, l'ecran se tait exactement comme la garde (torwache.js:70-78)", () => {
    setVerlaufAkteur(null);
    expect(wortDerWache(), "la garde se tait hors session").toBeNull();

    const m = schirm();
    expect(m, "aucun refus affiche").not.toContain("Keine Berechtigung");
    expect(actionsVues(m), "les bancs et les semis gardent leur ecran").toEqual(Object.keys(ACTIONS));
  });

  it("④ pour un NON-PROFIL (« mitarbeiter »), l'ecran se tait aussi — la matrice ne parle que des profils de la Dispo", () => {
    setVerlaufAkteur({ name: "Alice Muster", rolle: "Mitarbeiter", drole: "mitarbeiter" });
    expect(wortDerWache(), "la garde se tait devant un non-profil").toBeNull();

    const m = schirm();
    expect(m).not.toContain("Keine Berechtigung");
    expect(actionsVues(m)).toEqual(Object.keys(ACTIONS));
  });

  it("⑤ le refus n'est pas une phrase recopiee : c'est mot pour mot ce que la garde redige, pour CHAQUE profil refuse", () => {
    const refuses = Object.keys(DISPO_ALLOW).filter((r) => !darfSchreiben("verwaltung", r, null));
    expect(refuses.length, "la maison a bien des profils refuses").toBeGreaterThan(0);
    for (const r of refuses) {
      setVerlaufAkteur({ name: "SIM5", rolle: DROLE_LABEL[r] || r, drole: r });
      const refus = wortDerWache();
      expect(refus, `la garde refuse ${r}`).toBeTruthy();
      const m = schirm();
      expect(worte(m), `l'ecran dit le mot de la garde pour ${r}`).toContain(refus);
      expect(actionsVues(m), `aucun geste d'ecriture pour ${r}`).toEqual([]);
    }
  });

  it("⑥ la SURCHARGE des Stammdaten decide aussi de l'ecran : « verwaltung » retire du domaine perd ses gestes", () => {
    // Ce que seule la garde sait : `stammdaten.schreibrechte` peut retirer
    // « verwaltung » du domaine « verwaltung » (master et chefin, eux, sont
    // indecochables, Q9). Un ecran qui lirait la matrice FIGEE resterait vert
    // ici — c'est le piege que cette clause ferme.
    setVerlaufAkteur({ name: "Verwaltung SIM5", rolle: "Verwaltung", drole: "verwaltung" });
    setSchreibRechteAktuell({ verwaltung: ["master", "chefin"] });
    const refus = wortDerWache();
    expect(refus, "la garde suit la surcharge").toBeTruthy();

    const m = schirm();
    expect(worte(m), "l'ecran suit la garde, pas la matrice figee").toContain(refus);
    expect(actionsVues(m)).toEqual([]);

    // …et la surcharge levee, l'ecran revient tel quel.
    setSchreibRechteAktuell(null);
    expect(actionsVues(schirm())).toEqual(Object.keys(ACTIONS));
  });
});
