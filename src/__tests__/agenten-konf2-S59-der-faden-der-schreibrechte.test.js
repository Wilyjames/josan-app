// ============================================================
//  S59 · CONFIRMATION KONF2 — « Das Defizit und das entzogene Recht »
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S59.confirm.json)
//
//  D'OU VIENT CE BANC. La confirmation a l'ecran du 05.09 (voie5) rend ROUGE
//  sur les DEUX lignes de `repariert[]` de 59.fix.json — et le mesureur a joue
//  le geste jusqu'au bout, depuis une baseline verifiee :
//    · case « statistiker » de la ligne « Kosten-Zuordnung » (VERWALTUNG >
//      Stammdaten > Rechte) lue checked=true, decochee, RELUE checked=false ;
//    · bascule de profil vers Statistiker, STATISTIK > Kosten-Zuordnung :
//      « nbSelects=9, tousDisabled=false, nbResetChips=0 » — les neuf
//      selecteurs restent ARMES pendant le retrait ;
//    · ecriture forcee, dialogue « Kostenmodell aendern? » confirme :
//      « toastApres=[], valeurApres=pauschal_umsatz » — la liste garde le
//      mot que la maison n'a pas enregistre.
//
//  ET LE BANC DE LA VAGUE ETAIT VERT. `modules/statistik/__tests__/
//  agenten-szenario-s59-entzogenes-recht.test.js` — 9 mesures, vertes ce soir
//  encore — tient les deux moities du correctif : `KostenInventar` desarme ses
//  selecteurs QUAND ON LUI PASSE la matrice reglee, et `rollenWacheGeregelt`
//  refuse les quatre portes d'argent en la lisant lui-meme dans les Stammdaten.
//  Le cablage etait donc juste, et il ne servait a rien.
//
//  LES DEUX DEFAUTS QUE LA CONFIRMATION A TROUVES, ET QUI VIVAIENT ENTRE LES
//  DEUX BANCS :
//
//   ① LE FIL S'ARRETAIT A L'HOTE. `App.jsx` monte `<StatistikBereich>` —
//     SEUL hote du composant dans toute l'app — sans `schreibRechte`, a la
//     difference de ses deux voisins du meme bloc (`UnbestaetigtBoard`,
//     `DispoChatFaeden`) qui le recoivent mot pour mot. La prop retombait donc
//     sur son defaut `null`, `darfSchreiben("kosten", drole, null)` sur la
//     liste GRAVEE (roles.js : master, chefin, statistiker) — et la matrice de
//     Stammdaten etait DECORATIVE sur ces quatre ecrans, quoi que le propriétaire y
//     decoche. C'est la cellule « le droit retire agit A L'ECRAN » du tableau
//     d'impact, et c'est aussi pourquoi le mesureur a lu neuf selecteurs armes
//     ET zero chip « ↺ » : `nbResetChips=0` n'etait pas la preuve du retrait,
//     c'etait l'inventaire deja au standard.
//
//   ② L'ECRAN NE REPRENAIT PAS SON MOT APRES UN REFUS. Le `<select>` de
//     `KostenInventar` est CONTROLE (`value={gestellt}`), mais le navigateur
//     peint le choix de l'homme AVANT que React reponde. Quand la porte refuse
//     — droit retire, ou mois clos — le magasin ne bouge pas, `gestellt` non
//     plus, React ne voit aucun changement de `value` et ne repeint RIEN. La
//     liste montrait « Umsatz-Pauschale » pendant que la maison comptait
//     toujours « Tage-Pauschale ». L'auteur avait deja ecrit ce geste six
//     lignes plus haut pour le « non » du dialogue, avec la raison exacte ; il
//     manquait au refus, qui vient d'ailleurs mais se lit pareil. Le toast
//     d'erreur passe et s'efface — le mensonge, lui, restait jusqu'au
//     rechargement, et c'est LUI que le mesureur a lu (« valeur persistee »).
//
//  CE BANC NE TOUCHE AUCUNE BASE : magasin memoire (`MEM` + `setDemo`), les
//  vraies fonctions de l'ecran et de la porte, aucun DOM, aucun mock.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sSet } from "../lib/storage.js";
import { STAMMDATEN_KEY } from "../lib/lohnsaetze.js";
import { setVerlaufAkteur, verlaufListe } from "../lib/verlauf.js";
import { darfSchreiben, DROLE_LABEL } from "../lib/roles.js";
import { statistikRepository } from "../modules/statistik/repository.js";
import KostenInventar from "../modules/statistik/components/KostenInventar.jsx";

// On lit la SOURCE des deux ecrans : le defaut ① est un cablage d'hote, le
// defaut ② une branche qui ne s'atteint qu'avec un vrai `change` de navigateur
// (pas de jsdom dans cette maison). On ne lit que la PRESENCE et l'ORDRE des
// gestes, jamais une mise en page — meme retenue que le banc S38.
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const KI = readFileSync(
  new URL("../modules/statistik/components/KostenInventar.jsx", import.meta.url), "utf8");

/** L'EXPRESSION EXACTE que `App.jsx` evalue pour nourrir la prop — recopiee
 *  ici pour que le banc juge la VALEUR qui voyage, pas seulement le texte. */
const ausApp = (data) => (data && data.stammdaten && data.stammdaten.schreibrechte) || null;

// La surcharge que le propriétaire pose en decochant « statistiker » sur la ligne
// « Kosten-Zuordnung » : master + chefin restent (unentziehbar, Q9).
const OHNE_STATISTIKER = { kosten: ["master", "chefin"] };

/** L'inventaire tel que le mesureur l'a lu — trois categories suffisent a
 *  juger le selecteur et le chip « ↺ ».
 *
 *  ATTENTION AU REGLAGE, il porte une mesure a lui seul : le banc de la vague
 *  posait `{ material: "direkt" }` — or `KOSTENMODELL_STANDARD.material` VAUT
 *  « direkt » (logic.js). La ligne etait donc AU STANDARD, aucun chip « ↺ »
 *  n'a jamais ete rendu, et son `expect(...).not.toContain("ki-reset")`
 *  passait A VIDE. C'est aussi ce qui rend la lecture `nbResetChips=0` de la
 *  sonde muette : zero chip n'est pas la preuve d'un droit retire, c'est
 *  l'etat d'un inventaire que personne n'a regle. Ici le materiel part en
 *  « pauschal_umsatz » : la ligne SORT du standard, elle porte donc vraiment
 *  un chip — et sa disparition sous le retrait devient une mesure. */
const ST = {
  alleKosten: [
    { id: "k1", kategorie: "material", betrag: 62, datum: "2026-09-02" },
    { id: "k2", kategorie: "kraftstoff", betrag: 214.2, datum: "2026-09-02" },
    { id: "k3", kategorie: "sonstige", betrag: 20.8, datum: "2026-09-02" },
  ],
  einstellungen: { kostenmodell: { material: "pauschal_umsatz" } },
};

const rendu = (schreibRechte) => renderToStaticMarkup(createElement(KostenInventar, {
  st: ST, drole: "statistiker", akteur: "Georg Winter", schreibRechte }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

// ============================================================
//  ① L'HOTE PASSE LA MATRICE — sans quoi les quatre ecrans jugent a vide
// ============================================================
describe("① S59 — le seul hote de StatistikBereich passe les Schreibrechte", () => {
  it("le montage porte `schreibRechte`, dans la graphie de ses deux voisins", () => {
    const i = APP.indexOf("<StatistikBereich");
    expect(i).toBeGreaterThan(-1);
    const montage = APP.slice(i, APP.indexOf("/>", i) + 2);
    // Le profil ET la matrice : l'un sans l'autre ne decide rien.
    expect(montage).toMatch(/drole=\{drole\}/);
    expect(montage.replace(/\s+/g, "")).toContain(
      "schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null}");
  });

  it("il n'y a QU'UN hote — un second montage qui oublierait la prop rouvrirait le trou", () => {
    expect((APP.match(/<StatistikBereich/g) || []).length).toBe(1);
  });

  it("la maison n'a qu'une graphie pour lire cette matrice — au moins trois montages la partagent", () => {
    const serre = APP.replace(/\s+/g, "");
    const combien = serre.split(
      "schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null}").length - 1;
    expect(combien).toBeGreaterThanOrEqual(3);
  });
});

// ============================================================
//  ② LA VALEUR QUI VOYAGE — ce que l'ecran fait de ce que l'hote lui donne
// ============================================================
describe("② S59 — la prop est le SEUL arbitre entre la liste gravee et la matrice", () => {
  it("l'expression d'App.jsx rend la surcharge quand le propriétaire l'a posee, `null` sinon", () => {
    expect(ausApp({ stammdaten: { schreibrechte: OHNE_STATISTIKER } })).toEqual(OHNE_STATISTIKER);
    // Aucune surcharge enregistree : la maison retombe sur son standard —
    // jamais sur « personne » (doctrine de la porte voisine).
    expect(ausApp({ stammdaten: {} })).toBeNull();
    expect(ausApp({})).toBeNull();
    expect(ausApp(undefined)).toBeNull();
  });

  it("MEME PROFIL, MEME ECRAN, DEUX REPONSES — c'est la prop qui tranche", () => {
    // Ce que l'hote donnait AVANT le correctif : rien. Le Statistiker passe,
    // parce que la liste gravee le porte.
    expect(darfSchreiben("kosten", "statistiker", null)).toBe(true);
    // Ce que l'hote donne MAINTENANT quand le droit est decoche.
    expect(darfSchreiben("kosten", "statistiker", OHNE_STATISTIKER)).toBe(false);
    // La Geschaeftsfuehrung garde la main pendant tout le retrait.
    expect(darfSchreiben("kosten", "chefin", OHNE_STATISTIKER)).toBe(true);
  });

  it("les neuf selecteurs et le chip « ↺ » suivent la valeur que l'hote transmet", () => {
    const avant = rendu(ausApp({ stammdaten: {} }));                                  // l'ancien montage
    const pendant = rendu(ausApp({ stammdaten: { schreibrechte: OHNE_STATISTIKER } })); // le nouveau
    // Ce que le mesureur a lu : selecteurs armes, et le chip « ↺ » de la
    // ligne reglee BIEN PRESENT — il faut qu'il existe pour que sa
    // disparition prouve quelque chose.
    expect(avant).toMatch(/class="jw inp ki-wahl"/);
    expect(avant).not.toMatch(/class="jw inp ki-wahl"><button[^>]*disabled/);
    expect(avant).toContain("ki-reset");
    // Ce que le tableau d'impact demande : selecteurs desarmes, chip parti.
    expect(pendant).toMatch(/class="jw inp ki-wahl"><button[^>]*disabled/);
    expect(pendant).not.toContain("ki-reset");
    // Retirer le droit d'ECRIRE n'aveugle pas : les chiffres restent lisibles.
    expect(pendant).toContain("KOSTEN-INVENTAR");
    expect(pendant).toMatch(/297,00/);
  });
});

// ============================================================
//  ③ L'ECRAN REPREND SON MOT QUAND LA PORTE REFUSE
// ============================================================
describe("③ S59 — un refus ne laisse pas le mauvais mot sur la liste", () => {
  const aendern = KI.slice(KI.indexOf("const aendern ="), KI.indexOf("const aufStandard ="));

  it("le `catch` repose la valeur du magasin sur le champ AVANT de dire l'erreur", () => {
    const bloc = aendern.slice(aendern.indexOf("catch (e)"));
    expect(bloc).toMatch(/if \(feld\) feld\.value = gestellt;/);
    // L'ordre compte : reprendre le mot, puis nommer le refus.
    expect(bloc.indexOf("feld.value = gestellt")).toBeLessThan(bloc.indexOf("toast(e.message"));
  });

  it("le « non » du dialogue garde le sien — deux refus, un seul geste, deux fois", () => {
    expect((aendern.match(/feld\.value = gestellt/g) || []).length).toBe(2);
  });

  it("`aufStandard` part d'un BOUTON : il n'affiche aucun choix, il n'a rien a reprendre", () => {
    const auf = KI.slice(KI.indexOf("const aufStandard ="), KI.indexOf("return (", KI.indexOf("const aufStandard =")));
    expect(auf).not.toMatch(/feld/);
    expect(auf).toMatch(/toast\(e\.message, "err"\)/);
  });
});

// ============================================================
//  ④ LE MOT DU REFUS — ce que la sonde doit pouvoir lire au toast
// ============================================================
describe("④ S59 — le refus se lit, et il se nomme", () => {
  it("la porte refuse le geste force et NOMME le profil refuse", async () => {
    await sSet(STAMMDATEN_KEY, { schreibrechte: OHNE_STATISTIKER });
    // Le geste exact de la sonde : un <select> debloque, un dialogue confirme,
    // puis `setzen({kategorie, wirkung, akteur, drole, monat})`.
    await expect(statistikRepository.kostenmodellSetzen({
      kategorie: "kfz", wirkung: "pauschal_umsatz", akteur: "Georg Winter", drole: "statistiker",
    })).rejects.toThrow(`Keine Schreibrechte für Kosten: ${DROLE_LABEL.statistiker}`);
  });

  it("ZERO ECRITURE derriere le refus — ni magasin, ni journal", async () => {
    await sSet(STAMMDATEN_KEY, { schreibrechte: OHNE_STATISTIKER });
    await expect(statistikRepository.kostenmodellSetzen({
      kategorie: "kfz", wirkung: "pauschal_umsatz", akteur: "Georg Winter", drole: "statistiker",
    })).rejects.toThrow(/Schreibrechte/);
    const uebersicht = await statistikRepository.uebersicht();
    expect(uebersicht.einstellungen.kostenmodell.kfz).toBeUndefined();
    expect(await verlaufListe("statistik")).toHaveLength(0);
  });

  it("le droit rendu, le MEME geste passe — session vivante, aucune reconnexion", async () => {
    await sSet(STAMMDATEN_KEY, { schreibrechte: OHNE_STATISTIKER });
    await expect(statistikRepository.kostenmodellSetzen({
      kategorie: "kfz", wirkung: "pauschal_umsatz", akteur: "Georg Winter", drole: "statistiker",
    })).rejects.toThrow(/Schreibrechte/);
    await sSet(STAMMDATEN_KEY, { schreibrechte: { kosten: ["master", "chefin", "statistiker"] } });
    const e = await statistikRepository.kostenmodellSetzen({
      kategorie: "kfz", wirkung: "pauschal_umsatz", akteur: "Georg Winter", drole: "statistiker" });
    expect(e.kostenmodell.kfz).toBe("pauschal_umsatz");
  });
});
