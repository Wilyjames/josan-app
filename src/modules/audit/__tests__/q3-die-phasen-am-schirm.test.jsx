// ============================================================
//  07.10.2026 · Q3 — LES TROIS PHASES À L'ÉCRAN, EN TÊTE DE LA QM-ÜBERSICHT.
//
//  ORDRE DE LE PROPRIÉTAIRE : « le QM übersicht doit etre mieux optimiser » et « son
//  profil devrait etre orienté en trois phase ».
//
//  DEUX ÉTAGES, COMME LA MAISON LE FAIT. UNIT : ce que la bande rend, lu dans
//  le balisage rendu par React, sans DOM vivant. CASCADE : ce que la feuille
//  décide à une largeur donnée, par le résolveur hors ligne — parce qu'une
//  grille à trois colonnes qui retomberait à une sur l'écran du bureau
//  raterait précisément la demande.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT : un banc n'est pas un navigateur.
//  Aucun rectangle n'est mesuré ici. La lecture au navigateur, à 2 560 et à
//  430, reste à faire et ne se remplace par rien.
//
//  MONDE INVENTÉ : aucune source ne porte de fait, aucun nom de personne ni
//  de chantier n'entre dans ce banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import QmUebersicht from "../components/QmUebersicht.jsx";
import { QM_PHASEN } from "../qmLage.js";
import { css } from "../../../styles.js";
import { resolveur } from "../../../__tests__/_kaskade.js";

const JETZT = "2026-10-07T08:00:00.000Z";

/** Un monde où toutes les sources ont répondu et où rien n'est ouvert. */
const welt = () => ({
  jetzt: JETZT,
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [],
  unterkunftFehlt: [], berichtKritisch: [], todosBlockiert: [],
  einweisungFehlt: [], akten: [],
});

const rendu = (w) => renderToStaticMarkup(
  <QmUebersicht welt={w} profil="qm" onGehZu={() => {}} />);

describe("Q3 · UNIT — la bande des phases est rendue, et elle est nommée", () => {
  const html = rendu(welt());

  it("elle porte son ancre, et les trois phases portent la leur", () => {
    expect(html).toContain('data-anker="qm.phasen"');
    const phasen = [...html.matchAll(/data-anker="qm\.phase"/g)];
    expect(phasen).toHaveLength(3);
    for (const p of QM_PHASEN)
      expect(html, `la phase « ${p.code} » doit être nommée dans le balisage`)
        .toContain(`data-phase="${p.code}"`);
  });

  it("chaque phase porte son compte dans une PASTILLE, jamais dans sa phrase", () => {
    // La règle de la maison : « une phrase qui porte un nombre n'est pas une
    // clé de dictionnaire ». Les phrases des trois phases sont traduites ;
    // aucune ne doit contenir de chiffre.
    const comptes = [...html.matchAll(/data-anker="qm\.phase\.offen"/g)];
    expect(comptes).toHaveLength(3);
    for (const p of QM_PHASEN)
      expect(p.satz, `la phrase de « ${p.code} » ne doit porter aucun nombre`)
        .not.toMatch(/\d/);
  });

  it("une phase sans rien d'ouvert le DIT, au lieu de montrer une liste vide", () => {
    expect(html).toContain('data-anker="qm.phase.leer"');
  });

  it("la bande vient AVANT les six espaces : c'est le sens même du lot", () => {
    const iPhasen = html.indexOf('data-anker="qm.phasen"');
    const iRaeume = html.indexOf('data-anker="qm.raeume"');
    expect(iPhasen).toBeGreaterThan(-1);
    expect(iRaeume).toBeGreaterThan(-1);
    expect(iPhasen).toBeLessThan(iRaeume);
  });

  it("les six espaces sont TOUJOURS rendus : la phase est une lecture de plus", () => {
    expect([...html.matchAll(/data-anker="qm\.raum"/g)]).toHaveLength(6);
  });

  it("un monde non lu ne rend aucune phase, et surtout pas trois zéros", () => {
    const vide = renderToStaticMarkup(<QmUebersicht welt={null} profil="qm" />);
    expect(vide).toContain('data-anker="qm.ungelesen"');
    expect(vide).not.toContain('data-anker="qm.phasen"');
  });
});

describe("Q3 · CASCADE — la bande tient trois colonnes là où il y a la place", () => {
  const R = resolveur(css);
  const HTML = { tag: "html", classes: [], attrs: {} };
  const el = (classes, tag = "div") => ({ tag, classes, attrs: {} });
  const pile = (...suite) => [HTML, el(["shell"]), el(["main"]), el(["content"]), ...suite];
  const bande = (breite) => R.rechnen(pile(el(["qmu"]), el(["qmu-phasen"], "ol")),
    { breite, thema: "hell", media: "screen" });
  const schirm = (breite) => R.rechnen(pile(el(["qmu"])),
    { breite, thema: "hell", media: "screen" });

  it("c'est une grille qui se replie seule, et sa piste ne déborde jamais", () => {
    const v = R.wert(bande(2560), "grid-template-columns");
    expect(R.wert(bande(2560), "display")).toBe("grid");
    // min(100%,300px) : sur un téléphone de 320 px la piste suit le
    // conteneur au lieu de le faire déborder. C'est le défaut classique d'un
    // minmax fixe, et il se corrige ici, pas dans une media query de plus.
    expect(v).toMatch(/repeat\(auto-fit,minmax\(min\(100%,\s*300px\),1fr\)\)/);
    expect(R.wert(bande(430), "grid-template-columns")).toBe(v);
  });

  it("l'écran du Qualitätsmanagement cesse d'être bridé à 1 080 px sur un grand écran", () => {
    // Sans cela, trois colonnes de 340 px seraient sous la piste minimale et
    // la bande retomberait à une colonne sur l'écran même où le propriétaire en
    // demande trois.
    expect(R.px(schirm(1440), "max-width")).toBe(1080);
    expect(R.px(schirm(1500), "max-width")).toBe(1680);
    expect(R.px(schirm(2560), "max-width")).toBe(2040);
  });

  it("À L'IMPRESSION, le plafond de l'écran ne suit pas la fenêtre", () => {
    // Même garde que pour `.content` le matin même : ces règles visent
    // l'écran, et une feuille imprimée n'a pas de fenêtre à remplir.
    const papier = R.rechnen(pile(el(["qmu"])), { breite: 2560, thema: "hell", media: "print" });
    expect(R.px(papier, "max-width")).toBe(1080);
  });

  it("aucune couleur en dur dans le bloc, et aucun accent grave", () => {
    const a = css.indexOf("LES TROIS PHASES DU CHANTIER, EN TETE");
    const z = css.indexOf("fin LES TROIS PHASES DU CHANTIER");
    expect(a, "le bloc doit être dans la feuille").toBeGreaterThan(0);
    expect(z).toBeGreaterThan(a);
    const bloc = css.slice(a, z);
    expect(bloc, "une couleur en dur ne se règle plus par le thème").not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(bloc, "styles.js est un gabarit : un accent grave le termine").not.toContain("`");
    expect(bloc, "pas un seul !important").not.toContain("!important");
  });
});
