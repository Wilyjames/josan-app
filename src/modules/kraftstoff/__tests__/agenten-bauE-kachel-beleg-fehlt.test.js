// ============================================================
//  BAU-E · 04.09.2026 — LE CHIP ROUGE QUI ACCUSAIT SANS OUVRIR DE PORTE.
//
//  CE QUI ÉTAIT MESURÉ (audit-bestaetigung-kacheln-2026-09-04.md, ligne C-5,
//  section C) : `MitAutoRecap.jsx:93`-`101` (`.kf-recap-z`) — « ligne Schicht +
//  chips "freigegeben" / "Beleg fehlt" / montant » ; ce qui manque = « la
//  Kraftstoff-Anfrage et son Tankbeleg (LeitstandAnfragen / LeitstandBelege) » ;
//  verdict : « Vue "LESEN" assumée, mais un "Beleg fehlt" rouge sans porte
//  oblige à chercher de mémoire. »
//
//  CE QUE LES PROPS DISENT (et qui décide de la porte) : le composant reçoit
//  `weeks`, `anfragen`, `startIso` — AUCUN `goto`. Son unique montage
//  (`legacy/App.jsx:8027`, segment « Woche » de KraftstoffView) n'en passe pas
//  davantage, et App.jsx est hors du périmètre de cette session. La porte
//  construite ici est donc :
//   ① `onBeleg(anfrage, zeile)` — facultative, prête pour le jour où l'écran
//      passera son goto vers le Leitstand des Belege ;
//   ② à défaut, la BOÎTE DE LECTURE : le nom du Mitarbeiter, sa Schicht (jour,
//      date, heure, Baustelle) et ce qui manque — `gefahr: false`, un seul
//      bouton « Schließen ».
//
//  Le chip « Beleg da » (gris) reste MUET, et c'est voulu : il n'annonce aucun
//  problème, il n'y a rien à aller chercher.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { bisNaechsteFunktion } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { setActiveLang } from "../../../i18n.js";
import MitAutoRecap from "../components/MitAutoRecap.jsx";

const MODULES = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const lies = (p) => readFileSync(join(MODULES, p), "utf8");
const RECAP = lies("kraftstoff/components/MitAutoRecap.jsx");

beforeEach(() => setActiveLang("de"));

// Une semaine minimale : un bloc, un jour (lundi), un homme AVEC voiture.
const WEEK = {
  tag: "KW36", monday: "2026-08-31",
  blocks: [{
    titles: ["Baustelle A"],
    days: [{ uhrzeit: "06:00-14:00", kunde: "Kunde A" }],
    pers: [{ perDay: [{ gemeldet: "Max Mustermann", auto: "x", funktion: "Bauhelfer" }] }],
  }],
};
// L'Anfrage libérée de CETTE Schicht, sans Tankbeleg : le cas « Beleg fehlt ».
const ANFRAGEN = [{
  id: "a1", schichtId: "KW36_0_0_0", status: "angenommen",
  betragFreigegeben: 60, beleg: null,
}];

const rendre = (props = {}) => renderToStaticMarkup(createElement(MitAutoRecap, {
  weeks: [WEEK], anfragen: ANFRAGEN, startIso: "2026-08-31", ...props,
}));

// La balise ouvrante du chip rouge : de sa classe jusqu'au premier « > ».
const chip = (html) => {
  const j = html.indexOf('class="kf-chip rot klickbar"');
  expect(j, "le chip « Beleg fehlt » n'est pas rendu klickbar").toBeGreaterThan(0);
  return html.slice(j, html.indexOf(">", j));
};

describe("C-5 · le chip « Beleg fehlt » est rendu OUVRABLE", () => {
  it("la ligne et son chip rouge existent — sinon le reste ne mesure rien", () => {
    const html = rendre();
    expect(html).toContain("Max Mustermann");
    expect(html).toContain("Beleg fehlt");
  });

  it("il porte role=button ET tabIndex — souris et clavier, pas l'un des deux", () => {
    const ouverture = chip(rendre());
    expect(ouverture).toContain('role="button"');
    expect(ouverture).toContain('tabindex="0"');
  });

  it("la classe `klickbar` accompagne le geste", () => {
    expect(rendre()).toContain('class="kf-chip rot klickbar"');
  });

  it("avec `onBeleg`, le chip ANNONCE où il mène (le Leitstand des Belege)", () => {
    const ouverture = chip(rendre({ onBeleg: () => {} }));
    expect(ouverture).toContain('title="Leitstand (Anfragen &amp; Belege)"');
    expect(ouverture).toContain('role="button"');
  });

  it("« Beleg da » reste muet : rien à aller chercher, aucune fausse porte", () => {
    const html = rendre({ anfragen: [{ ...ANFRAGEN[0], beleg: { status: "da" } }] });
    expect(html).toContain("Beleg da");
    expect(html).not.toContain('class="kf-chip grau klickbar"');
    expect(html, "et plus aucun chip rouge").not.toContain('class="kf-chip rot klickbar"');
  });
});

describe("C-5 · les deux portes, dans l'ordre — lues dans le code", () => {
  it("`onBeleg` d'abord : la prop existe et le chip la préfère", () => {
    expect(RECAP).toContain("onBeleg = null");
    expect(RECAP).toContain("<AnfrageChips z={z} onBeleg={onBeleg} />");
    const i = RECAP.indexOf("const belegOeffnen = (ev) => {");
    expect(i).toBeGreaterThan(0);
    const bloc = RECAP.slice(i, RECAP.indexOf("};", i));
    expect(bloc).toContain("if (onBeleg) { onBeleg(a, z); return; }");
    expect(bloc, "et la lecture n'arrive qu'ensuite").toContain("belegLesen();");
  });

  it("la boîte de lecture nomme le Mitarbeiter, la Schicht et CE QUI MANQUE", () => {
    const i = RECAP.indexOf("const belegLesen = () => frage({");
    expect(i).toBeGreaterThan(0);
    const bloc = RECAP.slice(i, RECAP.indexOf("});", i));
    expect(bloc, "le nom").toContain("z.name");
    expect(bloc, "le jour et la date de la Schicht").toContain("DAYS_S[z.tag]");
    expect(bloc, "la Baustelle").toContain("z.baustelle");
    expect(bloc, "l'heure").toContain("z.uhrzeit");
    expect(bloc, "le montant libéré de l'Anfrage").toContain("a.betragFreigegeben");
    expect(bloc, "et ce qui manque, nommé").toContain('tt("Tankbeleg")');
  });

  it("`gefahr: false` EXPLICITE — sans lui, FrageHost:42 peint la boîte en rouge", () => {
    const i = RECAP.indexOf("const belegLesen = () => frage({");
    const bloc = RECAP.slice(i, RECAP.indexOf("});", i));
    expect(bloc).toContain("gefahr: false");
    expect(bloc).toContain('okLabel: tt("Schließen")');
    expect(bloc, "on ne confirme rien : on lit").not.toMatch(/unwiderruflich|endgültig/);
  });
});

describe("C-5 · clavier et stopPropagation — lus dans le code", () => {
  it("le composant emploie la forme unique de la maison, pas un onClick nu", () => {
    expect(RECAP).toContain('import { klickbar } from "../../koordination/logic.js";');
    expect(RECAP).toContain("{...klickbar(belegOeffnen)}");
  });

  it("`klickbar()` donne Enter ET Espace, avec preventDefault", () => {
    const LOGIC = lies("koordination/logic.js");
    const i = LOGIC.indexOf("export function klickbar(");
    const bloc = bisNaechsteFunktion(LOGIC, i);
    expect(bloc).toContain('role: "button"');
    expect(bloc).toContain("tabIndex: 0");
    expect(bloc).toContain('e.key === "Enter"');
    expect(bloc).toContain('e.key === " "');
    expect(bloc).toContain("e.preventDefault()");
  });

  it("le chip coupe la propagation, et survit à l'appel clavier SANS événement", () => {
    const i = RECAP.indexOf("const belegOeffnen = (ev) => {");
    const bloc = RECAP.slice(i, RECAP.indexOf("};", i));
    expect(bloc, "sans garde, `klickbar` au clavier appelle sans argument → TypeError")
      .toContain("if (ev && ev.stopPropagation) ev.stopPropagation();");
  });
});
