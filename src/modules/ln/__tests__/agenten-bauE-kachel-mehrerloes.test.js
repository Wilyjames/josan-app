// ============================================================
//  BAU-E · 04.09.2026 — LA TUILE QUI ANNONÇAIT DE L'ARGENT SANS RIEN DIRE.
//
//  CE QUI ÉTAIT MESURÉ (audit-bestaetigung-kacheln-2026-09-04.md, ligne C-4,
//  section C) : `LnPruefPanel.jsx:113`-`129`, bloc « Mehrerlöspotenzial » —
//  « carte par Baustelle : "≈ montant €" ou "N h" — gearbeitet, aber von
//  keinem LN gedeckt » ; ce qui manque = « les Schichten réellement
//  travaillées qui composent l'estimation » ; verdict : « Le chiffre est une
//  boîte noire. »
//
//  LA DÉCISION DE LA SESSION, ET POURQUOI ELLE DIFFÈRE DES DEUX AUTRES BLOCS
//  DU MÊME PANNEAU : les cartes « prioritaet » et « scores » résument un LN —
//  un objet qui VIT quelque part, donc `onOeffnen`. Le Mehrerlöspotenzial ne
//  résume AUCUN objet : `mehrerloesPotenzial()` agrège des Schichten que
//  précisément aucun LN ne couvre. Il n'existe pas d'écran où « ce potentiel »
//  habite. Sa porte est donc le CALCUL, en LECTURE (`gefahr: false`,
//  `okLabel: tt("Schließen")`) : les raisons, les heures, le produit
//  heures × taux, et la phrase qui rappelle que ce n'est qu'une estimation.
//
//  Ce banc mesure les deux moitiés de la règle (2) de le propriétaire :
//   ① CE QUI EST RENDU — role="button", tabIndex, classe `klickbar` (rendu
//      serveur : c'est ce que la personne reçoit vraiment) ;
//   ② CE QUI EST ÉCRIT — Enter/Espace (par `klickbar()`), le `stopPropagation`
//      des boutons internes du fichier, et la forme de la boîte de lecture.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { bisNaechsteFunktion } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { setActiveLang } from "../../../i18n.js";
import LnPruefPanel from "../components/LnPruefPanel.jsx";

const MODULES = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const lies = (p) => readFileSync(join(MODULES, p), "utf8");
const PANEL = lies("ln/components/LnPruefPanel.jsx");

beforeEach(() => setActiveLang("de"));

// Une Schicht réussie, aucun LN accepté en face : c'est EXACTEMENT le cas que
// `mehrerloesPotenzial()` remonte — 8 h non couvertes sur « Baustelle A ».
const ALLE_WOCHEN = [{
  title: "Baustelle A", statusLabel: "Erfolgreich",
  dd: new Date(2026, 8, 1), stunden: 8,
}];

const rendre = (props = {}) => renderToStaticMarkup(createElement(LnPruefPanel, {
  liste: [], alleWochen: ALLE_WOCHEN, stundensatz: 45, ...props,
}));

describe("C-4 · la tuile Mehrerlöspotenzial est rendue OUVRABLE", () => {
  it("le bloc existe bien dans le rendu — sinon le reste ne mesure rien", () => {
    const html = rendre();
    expect(html).toContain("Gearbeitet, aber von keinem LN gedeckt");
    expect(html, "8 h × 45 € = 360 €").toContain("360");
  });

  // La balise ouvrante de la tuile : de sa classe jusqu'au premier « > ».
  const tuile = (html) => {
    const j = html.indexOf('class="kf-item orange klickbar"');
    expect(j, "la tuile Mehrerlöspotenzial n'est pas rendue klickbar").toBeGreaterThan(0);
    return html.slice(j, html.indexOf(">", j));
  };

  it("elle porte role=button ET tabIndex — souris et clavier, pas l'un des deux", () => {
    const html = rendre();
    const ouverture = tuile(html);
    expect(ouverture).toContain('role="button"');
    expect(ouverture).toContain('tabindex="0"');
    expect(html.indexOf("Baustelle A"), "et c'est bien LA tuile de la Baustelle")
      .toBeGreaterThan(html.indexOf('class="kf-item orange klickbar"'));
  });

  it("la classe `klickbar` accompagne le geste — curseur et focus se voient", () => {
    // `.kf-item.klickbar` (styles.js:3961-3963) : cursor pointer, bord ambre au
    // survol, contour au focus clavier. Sans la classe, la porte est invisible.
    expect(rendre()).toContain('class="kf-item orange klickbar"');
  });

  it("sans taux horaire, la tuile s'ouvre quand même (heures au lieu d'euros)", () => {
    const html = rendre({ stundensatz: 0 });
    expect(tuile(html), "une tuile muette parce qu'il manque un paramètre reste muette")
      .toContain('role="button"');
    expect(html).toContain("8 h");
  });
});

describe("C-4 · la porte est une boîte de LECTURE, et elle nomme les chiffres", () => {
  it("`frage` est importé et la tuile appelle `potenzialLesen`", () => {
    expect(PANEL).toContain('import { frage } from "../../../lib/frage.js";');
    expect(PANEL).toContain("klickbar(() => potenzialLesen(p))");
  });

  it("`gefahr: false` EXPLICITE — sans lui, FrageHost:42 peint la boîte en rouge", () => {
    const i = PANEL.indexOf("const potenzialLesen = (p) => frage({");
    expect(i).toBeGreaterThan(0);
    const bloc = PANEL.slice(i, PANEL.indexOf("});", i));
    expect(bloc).toContain("gefahr: false");
    expect(bloc, "une lecture ne se confirme pas : un seul bouton")
      .toContain('okLabel: tt("Schließen")');
    expect(bloc, "rien d'irréversible n'est annoncé : on ne lit qu'un calcul")
      .not.toMatch(/unwiderruflich|endgültig|rückgängig gemacht/);
  });

  it("la boîte montre CE QUI COMPOSE l'estimation, pas seulement son total", () => {
    const i = PANEL.indexOf("const potenzialLesen = (p) => frage({");
    const bloc = PANEL.slice(i, PANEL.indexOf("});", i));
    expect(bloc, "les raisons nommées par le calcul (`gruende`)").toContain("p.gruende");
    expect(bloc, "les heures retenues").toContain("p.stunden");
    expect(bloc, "le nombre de Schichten").toContain("p.anzahl");
    expect(bloc, "le produit heures × taux, écrit en toutes lettres")
      .toContain("euro(stundensatz)");
    expect(bloc, "et la phrase qui rappelle que c'est une estimation")
      .toContain("nie ein gesicherter Erlös");
  });
});

describe("C-4 · le clavier et le stopPropagation — lus dans le code", () => {
  it("`klickbar()` donne role=button, tabIndex, Enter ET Espace", () => {
    const LOGIC = lies("koordination/logic.js");
    const i = LOGIC.indexOf("export function klickbar(");
    const bloc = bisNaechsteFunktion(LOGIC, i);
    expect(bloc).toContain('role: "button"');
    expect(bloc).toContain("tabIndex: 0");
    expect(bloc).toContain('e.key === "Enter"');
    expect(bloc).toContain('e.key === " "');
    expect(bloc, "sinon l'Espace fait défiler la page sous la boîte")
      .toContain("e.preventDefault()");
  });

  it("les boutons internes du panneau coupent toujours la propagation", () => {
    expect(PANEL, "sans stopPropagation, un clic sur « öffnen » ouvrirait deux fois")
      .toContain("onClick={(ev) => { ev.stopPropagation(); onOeffnen(f.e); }}");
  });

  it("les tuiles à cible LN gardent leur porte `onOeffnen` — rien n'a régressé", () => {
    expect(PANEL).toContain("klickbar(() => onOeffnen(e))");
    expect(PANEL).toContain("klickbar(() => onOeffnen(f.e))");
    expect(PANEL, "sans onOeffnen, elles ne prétendent pas s'ouvrir")
      .toContain("...(onOeffnen ? klickbar(() => onOeffnen(e)) : {})");
  });
});
