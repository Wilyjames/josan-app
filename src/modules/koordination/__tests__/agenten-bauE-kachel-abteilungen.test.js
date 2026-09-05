// ============================================================
//  BAU-E · 04.09.2026 — LE TABLEAU QUI NOMMAIT LE PROBLÈME ET LAISSAIT
//  CHERCHER.
//
//  CE QUI ÉTAIT MESURÉ (audit-bestaetigung-kacheln-2026-09-04.md, ligne C-16,
//  section C) : `TeamleiterBereich.jsx:645`-`676` — « ÜBERWACHUNG — ALLE
//  ABTEILUNGEN », « ligne par Abteilung : compteurs offen / überfällig /
//  kritisch / erledigt » ; ce qui manque = « la liste des Aufgaben de cette
//  Abteilung (aujourd'hui : filtre manuel dans "ALLE AUFGABEN") » ;
//  recommandation : « `onClick` → onglet "ALLE AUFGABEN" avec le filtre
//  Abteilung pré-posé ».
//
//  CE QUE LE COMPOSANT REÇOIT, ET CE QUI EN DÉCOULE. `TeamleiterBereich`
//  reçoit bien un `goto` (App.jsx:2451) — mais `UeberwachungTab` ne l'avait
//  jamais reçu, et `go(view, wi)` ne transporte pas de filtre. Les deux
//  moitiés sont donc construites DANS ce fichier, sans toucher App.jsx :
//   ① la vue `todosall` par `goto`, quand le profil l'a
//      (`istErreichbar("todosall")` — master, chefin, teamleiter dans
//      `roles.js` DISPO_ALLOW), le filtre Abteilung posé d'avance par l'état
//      de `TeamleiterBereich`, qui reste monté d'une vue à l'autre
//      (App.jsx:2447 : les quatre vues rendent le MÊME élément) ;
//   ② à défaut — profil sans la vue, ligne « — » qui n'est pas une Abteilung,
//      ou composant monté sans `goto` — la BOÎTE DE LECTURE avec les chiffres
//      de la ligne (`gefahr: false`, un seul bouton « Schließen »).
//
//  Dans les deux cas la ligne s'ouvre : c'est ce que ce banc rend, au clavier
//  comme à la souris.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { klickbar } from "../logic.js";
import { UeberwachungTab } from "../components/TeamleiterBereich.jsx";

const lis = (rel) => readFileSync(
  new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "utf8");
const TL = lis("../components/TeamleiterBereich.jsx");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
});

// Deux Abteilungen, dont une en retard : exactement ce que le tableau agrège.
const HIER = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const TODOS = [
  { id: "t1", titel: "A", besitzerRolle: "lnb", status: "offen",
    prioritaet: "kritisch", deadline: HIER },
  { id: "t2", titel: "B", besitzerRolle: "lnb", status: "erledigt" },
  { id: "t3", titel: "C", besitzerRolle: "material", status: "offen" },
];
const KO = { todos: TODOS, todoOrganisationAkzeptieren: async () => {},
  todoOrganisationZurueckziehen: async () => {} };

const rendre = (props = {}) => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: queryClient },
  createElement(UeberwachungTab, {
    ko: KO, toast: null, akteur: "teamleiter", ...props,
  })));

/** La balise ouvrante de la PREMIÈRE ligne du tableau des Abteilungen. */
const zeile = (html) => {
  const j = html.indexOf('<tr class="klickbar"');
  expect(j, "aucune ligne d'Abteilung n'est rendue klickbar").toBeGreaterThan(0);
  return html.slice(j, html.indexOf(">", j));
};

describe("C-16 · chaque ligne d'Abteilung est rendue OUVRABLE", () => {
  it("le tableau existe et porte bien une ligne par Abteilung", () => {
    const html = rendre();
    expect(html).toContain("ÜBERWACHUNG — ALLE ABTEILUNGEN");
    expect(html.match(/<tr class="klickbar"/g) || [],
      "deux Abteilungen dans les todos = deux lignes").toHaveLength(2);
  });

  it("la ligne porte role=button ET tabIndex — souris et clavier", () => {
    const ouverture = zeile(rendre());
    expect(ouverture).toContain('role="button"');
    expect(ouverture).toContain('tabindex="0"');
  });

  it("la classe `klickbar` accompagne le geste (styles.js `tr.klickbar`)", () => {
    expect(rendre()).toContain('<tr class="klickbar"');
  });

  it("elle s'ouvre AUSSI sans `goto` — la boîte de lecture, jamais rien de muet", () => {
    // Aucun `onAbteilung`, `istErreichbar` au défaut `() => false` : c'est le
    // montage le plus pauvre possible, et la ligne s'ouvre quand même.
    const ouverture = zeile(rendre());
    expect(ouverture, "une ligne muette faute de goto reste une ligne muette")
      .toContain('role="button"');
  });

  it("les compteurs de la ligne sont bien ceux de l'Abteilung", () => {
    const html = rendre();
    // lnb : 1 offen · 1 überfällig · 1 kritisch · 1 erledigt.
    // 05.09.2026 — la cellule porte désormais le LIBELLÉ DE SA COLONNE
    // (`data-lbl`) : sous 620 px le tableau devient des cartes nommées
    // (langue de design premium, §9.2 — cinq colonnes sur 360 px poussaient
    // la page hors de l'écran). Aucune cellule n'est ajoutée ni déplacée, et
    // la règle que ce banc porte — le compteur de la ligne est celui de
    // l'Abteilung, aligné à droite en chiffres tabulaires — est inchangée.
    expect(html).toMatch(/<td class="r mono" data-lbl="offen">1<\/td>/);
    expect(html).toMatch(/<td class="r mono" data-lbl="kritisch">1<\/td>/);
  });
});

describe("C-16 · les deux portes, dans l'ordre — lues dans le code", () => {
  it("① `goto` vers `todosall`, gardé par le droit du profil", () => {
    const i = TL.indexOf("const abteilungOeffnen = (r, z) => {");
    expect(i).toBeGreaterThan(0);
    const bloc = TL.slice(i, TL.indexOf("  };", i));
    expect(bloc).toContain('istErreichbar("todosall")');
    expect(bloc, "« — » n'est pas une Abteilung : pas de filtre bidon")
      .toContain("KOORD_ROLLEN.includes(r)");
    expect(bloc, "et la lecture n'arrive qu'ensuite").toContain("abteilungLesen(r, z);");
  });

  it("le filtre voyage : la rolle cliquée devient la valeur de départ d'ALLE AUFGABEN", () => {
    expect(TL, "l'état vit dans le composant d'écran, qui reste monté d'une vue à l'autre")
      .toContain('const [todosRolle, setTodosRolle] = useState("");');
    expect(TL).toContain('onAbteilung={(r) => { setTodosRolle(r); goto("todosall"); }}');
    expect(TL).toContain("<AlleAufgaben ko={ko} toast={toast} akteur={akteur} startRolle={todosRolle} />");
    expect(TL, "et AlleAufgaben le lit comme valeur de départ de son filtre")
      .toContain('const [fRolle, setFRolle] = useState(startRolle || "");');
  });

  it("② la boîte de lecture nomme l'Abteilung et TOUS les chiffres de la ligne", () => {
    const i = TL.indexOf("const abteilungLesen = (r, z) => frage({");
    expect(i).toBeGreaterThan(0);
    const bloc = TL.slice(i, TL.indexOf("  });", i));
    expect(bloc).toContain("titel: rolleLabel(r)");
    expect(bloc).toContain("z.offen");
    expect(bloc).toContain("z.ueberfaellig");
    expect(bloc).toContain("z.kritisch");
    expect(bloc).toContain("z.erledigt");
    expect(bloc, "`gefahr: false` explicite — sinon FrageHost:42 peint en rouge")
      .toContain("gefahr: false");
    expect(bloc).toContain('okLabel: tt("Schließen")');
  });
});

describe("C-16 · le clavier — joué pour de vrai", () => {
  it("`klickbar()` ouvre à Enter ET à Espace, et coupe le défilement", () => {
    let ouvert = 0;
    const p = klickbar(() => { ouvert += 1; });
    expect(p.role).toBe("button");
    expect(p.tabIndex).toBe(0);
    p.onClick();
    let defaultAbgewehrt = 0;
    const ev = (key) => ({ key, preventDefault: () => { defaultAbgewehrt += 1; } });
    p.onKeyDown(ev("Enter"));
    p.onKeyDown(ev(" "));
    p.onKeyDown(ev("a"));
    expect(ouvert, "clic + Enter + Espace = trois ouvertures, « a » n'en est pas une").toBe(3);
    expect(defaultAbgewehrt, "sans preventDefault, l'Espace fait défiler la page").toBe(2);
  });

  it("la ligne emploie la forme unique de la maison, pas un onClick nu", () => {
    expect(TL).toContain("{...klickbar(() => abteilungOeffnen(r, z))}");
  });
});
