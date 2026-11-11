// ============================================================
//  mod-tutorial-1111 · F1 — L'HÔTE OUVRE LA VUE DU CHAPITRE, ET LE VÉRIFIE.
//
//  MESURÉ le 11.11.2026 en jouant les 82 chapitres dans le monde d'exercice
//  (vite + Playwright) : l'entrée de tête d'une Zentrale du menu regroupé
//  ouvre son onglet le plus urgent (`zentraleZiel`, App.jsx), pas la vue
//  nommée. « Fahrzeugliste » (chapitre « fp-fahrzeuge ») ouvrait « TÜV &
//  Wartung » : quatre étapes sur quatre « nicht auf dem Bildschirm ».
//
//  COMPORTEMENT : on joue l'ouverture, battement par battement, sur un écran
//  de poche qui se conduit comme l'app (le menu mène à l'onglet urgent,
//  l'onglet de la Zentrale mène à sa vue, l'amorce porte la vue montrée).
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { sichtOeffnen, zentraleReiter, gezeigteSicht, fuehrungsAngebot, profilZeile, SICHT_GEDULD } from "../../modules/tutorial/hostGesten.js";
import { sichtAnker } from "../../lib/tutorial/welt.js";
import { element, dokument } from "./taschen-dom.js";

/** L'app de poche : `menueZiel` est la vue où l'entrée du menu mène VRAIMENT. */
function app({ menue = "fzliste", menueZiel = "fzliste", zentrale = "fuhrpark", glieder = [], team = [], amorce = true, start = "lage", goVerweigert = [] } = {}) {
  const welt = { view: start };
  const go = (v) => { if (!goVerweigert.includes(v)) welt.view = v; };
  const els = [];
  const eintrag = element({ "data-anker": "menue-eintrag-" + menue, "data-zentrale": zentrale }, { onClick: () => go(menueZiel) });
  els.push(eintrag);
  const anstoss = element({ "data-anker": "tutorial.anstoss", "data-sicht": start });
  const reiter = {};
  const neu = (v, anker) => {
    const el = element({ "data-anker": anker }, { onClick: () => go(v) });
    reiter[v] = el; return el;
  };
  const band = [...glieder.map((v) => neu(v, `zentrale.${zentrale}.${v}`)), ...team.map((v) => neu(v, `zentrale.${zentrale}.team.${v}`))];
  const doc = dokument(els);
  // L'écran se refait après chaque toucher : la bande n'existe que sur une vue de la Zentrale.
  const malen = () => {
    const inZentrale = [...glieder, ...team].includes(welt.view);
    for (const [v, el] of Object.entries(reiter)) { if (welt.view === v) el.attrs["aria-current"] = "page"; else delete el.attrs["aria-current"]; }
    anstoss.attrs["data-sicht"] = welt.view;
    doc.elemente = [eintrag, ...(amorce ? [anstoss] : []), ...(inZentrale ? [element({ "data-anker": "zentrale." + zentrale }, { tag: "section" }), ...band] : [])];
  };
  malen();
  return { doc, welt, eintrag, reiter, malen };
}

/** Joue l'ouverture comme l'hôte : un battement, puis l'écran se refait. */
function spielen(a, sicht, { profil = "fuhrpark", hoechstens = 40 } = {}) {
  const stand = {};
  const folge = [];
  for (let i = 0; i < hoechstens; i++) {
    const r = sichtOeffnen(a.doc, stand, { anker: sichtAnker(profil, sicht), sicht });
    folge.push(r);
    a.malen();
    if (r === "offen") break;
  }
  return folge;
}

describe("F1 · l'entrée de tête d'une Zentrale mène à un autre onglet : l'hôte touche le bon", () => {
  it("« Fahrzeugliste » ouvrait « TÜV & Wartung » : la vue du chapitre est ouverte AVANT que le lecteur parte", () => {
    const a = app({ menue: "fzliste", menueZiel: "fzwartung", glieder: ["fzliste", "fzzuord", "fzwartung"] });
    const folge = spielen(a, "fzliste");
    expect(folge[folge.length - 1]).toBe("offen");
    expect(a.welt.view, "le lecteur partirait sur un autre écran que celui du chapitre").toBe("fzliste");
    expect(a.eintrag.klicks).toBe(1);
    expect(a.reiter.fzliste.klicks).toBe(1);
    expect(a.reiter.fzwartung.klicks).toBe(0);
  });
  it("un écran rangé sous « Team » s'ouvre par son onglet de Team", () => {
    const a = app({ menue: "msgs", menueZiel: "wa", zentrale: "kommunikation", glieder: ["wa", "unbest"], team: ["msgs", "showroom"] });
    const folge = spielen(a, "msgs", { profil: "einsatzleiter" });
    expect(folge[folge.length - 1]).toBe("offen");
    expect(a.welt.view).toBe("msgs");
    expect(a.reiter.msgs.klicks).toBe(1);
  });
  it("quand le menu mène droit à la vue, rien d'autre n'est touché", () => {
    const a = app({ menue: "fzzuord", menueZiel: "fzzuord", glieder: ["fzliste", "fzzuord"] });
    const folge = spielen(a, "fzzuord");
    expect(folge).toEqual(["getippt", "offen"]);
    expect(a.reiter.fzzuord.klicks).toBe(0);
    expect(a.reiter.fzliste.klicks).toBe(0);
  });
  it("l'onglet du Mitarbeiter : touché une fois, la vue confirmée par l'amorce", () => {
    const tab = element({ "data-anker": "ma-tab-plan" });
    const anstoss = element({ "data-anker": "tutorial.anstoss", "data-sicht": "heute" });
    tab.click = () => { tab.klicks += 1; anstoss.attrs["data-sicht"] = "plan"; };
    const doc = dokument([tab, anstoss]);
    const stand = {};
    expect(sichtOeffnen(doc, stand, { anker: sichtAnker("mitarbeiter", "plan"), sicht: "plan" })).toBe("getippt");
    expect(sichtOeffnen(doc, stand, { anker: "ma-tab-plan", sicht: "plan" })).toBe("offen");
    expect(tab.klicks).toBe(1);
  });
});

describe("F1 · jamais de boucle, jamais d'attente sans fin", () => {
  it("l'entrée absente : « fehlt », et rien n'est touché", () => {
    const doc = dokument([element({ "data-anker": "menue-eintrag-lage" })]);
    const stand = {};
    for (let i = 0; i < 5; i++) expect(sichtOeffnen(doc, stand, { anker: "menue-eintrag-antr", sicht: "antr" })).toBe("fehlt");
    expect(doc.elemente[0].klicks).toBe(0);
  });
  it("la vue refusée (droit absent) : chaque élément touché UNE fois, puis le lecteur part quand même", () => {
    const a = app({ menue: "fzliste", menueZiel: "fzwartung", glieder: ["fzliste", "fzwartung"], goVerweigert: ["fzliste"] });
    const folge = spielen(a, "fzliste");
    expect(folge[folge.length - 1]).toBe("offen");
    expect(folge.length).toBeLessThanOrEqual(SICHT_GEDULD + 2);
    expect(a.eintrag.klicks).toBe(1);
    expect(a.reiter.fzliste.klicks).toBe(1);
  });
  it("sans amorce (drapeau fermé) et sans bande : comme avant, le lecteur part au battement suivant", () => {
    const a = app({ menue: "konto", menueZiel: "konto", amorce: false });
    expect(spielen(a, "konto", { profil: "master" })).toEqual(["getippt", "offen"]);
  });
  it("sans amorce mais avec la bande : l'onglet de la vue se touche encore", () => {
    const a = app({ menue: "fzliste", menueZiel: "fzwartung", glieder: ["fzliste", "fzwartung"], amorce: false });
    const folge = spielen(a, "fzliste");
    expect(folge[folge.length - 1]).toBe("offen");
    expect(a.welt.view).toBe("fzliste");
  });
  it("un document qui jette ne casse rien", () => {
    const boese = { querySelector: () => { throw new Error("x"); }, querySelectorAll: () => { throw new Error("x"); } };
    expect(sichtOeffnen(boese, {}, { anker: "a", sicht: "s" })).toBe("fehlt");
    expect(zentraleReiter(boese, "s")).toBeNull();
    expect(gezeigteSicht(boese)).toBeNull();
  });
});

describe("F1 · l'onglet de la Zentrale se reconnaît à son ancre entière", () => {
  it("ni la section, ni la nav « team », ni une vue qui finit pareil", () => {
    const doc = dokument([
      element({ "data-anker": "zentrale.fuhrpark" }), element({ "data-anker": "zentrale.fuhrpark.team" }),
      element({ "data-anker": "zentrale.fuhrpark.xfzliste" }), element({ "data-anker": "zentrale.fuhrpark.team.x.fzliste" }),
    ]);
    expect(zentraleReiter(doc, "fzliste")).toBeNull();
    expect(zentraleReiter(doc, "")).toBeNull();
    const r = element({ "data-anker": "zentrale.fuhrpark.fzliste" });
    doc.elemente.push(r);
    expect(zentraleReiter(doc, "fzliste")).toBe(r);
  });
});

describe("F2 · la fin d'une visite ne propose pas ce qui ne s'ouvrirait pas", () => {
  const hier = [{ id: "ma-plan" }], eigene = [{ id: "ma-plan" }, { id: "ma-heute" }];
  it("session prête : les chapitres de l'écran et « Alle Kapitel »", () => {
    expect(fuehrungsAngebot({ bereit: true, hier, eigene, weitere: [] })).toEqual({ ueben: hier, alle: true });
    expect(fuehrungsAngebot({ bereit: true, hier: [], eigene: [], weitere: [{ profil: "lohn" }] })).toEqual({ ueben: [], alle: true });
    expect(fuehrungsAngebot({ bereit: true, hier: [], eigene: [], weitere: [] })).toEqual({ ueben: [], alle: false });
  });
  it("Mitarbeiter en première installation : ni bouton mort « Alle Kapitel », ni Übungsmodus", () => {
    expect(fuehrungsAngebot({ bereit: false, hier, eigene, weitere: [] })).toEqual({ ueben: [], alle: false });
  });
});

describe("F1/F2 · l'hôte passe bien par ces gestes", () => {
  const host = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tutorial/TutorialHost.jsx"), "utf8");
  it("l'ouverture de la vue et l'offre de fin viennent de hostGesten.js", () => {
    expect(host).toMatch(/sichtOeffnen\(document, oeffnung\.current, \{ anker, sicht: k\.sicht \}\)/);
    expect(host).toMatch(/fuehrungsAngebot\(\{ bereit,/);
    expect(host).not.toMatch(/setTimeout\(\(\) => setSpielt\(k\), 600\);\s*\} else if \(versuche > 60\)/);
  });
});

// ============================================================
//  F6 — LE PROFIL DU MITARBEITER S'OUVRE PAR LE MENU DE L'AVATAR.
//  MESURÉ le 11.11.2026 : au téléphone la barre n'a pas d'onglet « Profil »
//  (`ma-tab-profil` absent : 15 s d'attente, puis la liste des chapitres) ;
//  sur grand écran `ma-tab-profil` ouvre le MENU de l'avatar, et le chapitre
//  se jouait sur « Plan », par-dessus le menu. Après correction, « Deine
//  Verfügbarkeit » se joue en entier sur le Profil, à 360 px comme à 1280.
// ============================================================

/** L'app du Mitarbeiter de poche. `breit` : la barre latérale porte « Profil » (qui ouvre le menu). */
function maApp({ breit = false, tab = "plan" } = {}) {
  const welt = { tab, menu: false };
  const tabs = ["heute", "plan", "stunden"].map((t) => element({ "data-anker": "ma-tab-" + t }, { onClick: () => { welt.tab = t; } }));
  const seitlich = element({ "data-anker": "ma-tab-profil" }, { onClick: () => { welt.menu = true; } });
  const knopf = element({ "data-anker": "ma-kopf-menu" }, { onClick: () => { welt.menu = true; } });
  const zeile = element({ "data-anker": "ma-avatar" }, { onClick: () => { welt.menu = false; welt.tab = "profil"; } });
  const menu = element({ "data-anker": "ma-kopf-gesten" }, { tag: "div" });
  menu.querySelector = (sel) => (sel === '[data-anker="ma-avatar"]' ? zeile : null);
  const doc = dokument([]);
  const malen = () => {
    for (const t of tabs) { if (t.attrs["data-anker"] === "ma-tab-" + welt.tab) t.attrs["aria-current"] = "page"; else delete t.attrs["aria-current"]; }
    if (welt.tab === "profil") seitlich.attrs["aria-current"] = "page"; else delete seitlich.attrs["aria-current"];
    doc.elemente = [...tabs, ...(breit ? [seitlich] : []), knopf, ...(welt.menu ? [menu] : [])];
  };
  malen();
  return { doc, welt, malen, knopf, zeile, seitlich };
}

describe("F6 · le Profil du Mitarbeiter : par le menu de l'avatar, comme une personne", () => {
  it("au téléphone (pas d'onglet « Profil ») : le menu s'ouvre, sa ligne « Profil » se touche, le chapitre part sur le Profil", () => {
    const a = maApp({ breit: false, tab: "plan" });
    const folge = spielen(a, "profil", { profil: "mitarbeiter" });
    expect(folge[folge.length - 1]).toBe("offen");
    expect(a.welt.tab).toBe("profil");
    expect(a.welt.menu, "le menu reste ouvert sous le lecteur").toBe(false);
    expect(a.knopf.klicks).toBe(1);
    expect(a.zeile.klicks).toBe(1);
  });
  it("sur grand écran (« Profil » ouvre le menu) : la ligne « Profil » se touche ensuite, une fois", () => {
    const a = maApp({ breit: true, tab: "heute" });
    const folge = spielen(a, "profil", { profil: "mitarbeiter" });
    expect(folge[folge.length - 1]).toBe("offen");
    expect(a.welt.tab).toBe("profil");
    expect(a.welt.menu).toBe(false);
    expect(a.seitlich.klicks).toBe(1);
    expect(a.zeile.klicks).toBe(1);
  });
  it("un autre onglet du Mitarbeiter ne passe jamais par le menu", () => {
    const a = maApp({ breit: false, tab: "heute" });
    expect(spielen(a, "stunden", { profil: "mitarbeiter" })).toEqual(["getippt", "offen"]);
    expect(a.knopf.klicks).toBe(0);
    expect(a.welt.tab).toBe("stunden");
  });
  it("ni menu ni onglet : « fehlt », et le menu n'est touché qu'une fois s'il ne s'ouvre pas", () => {
    expect(sichtOeffnen(dokument([]), {}, { anker: "ma-tab-profil", sicht: "profil" })).toBe("fehlt");
    const stumm = element({ "data-anker": "ma-kopf-menu" });
    const doc = dokument([stumm]); const stand = {};
    expect(sichtOeffnen(doc, stand, { anker: "ma-tab-profil", sicht: "profil" })).toBe("getippt");
    for (let i = 0; i < 4; i++) expect(sichtOeffnen(doc, stand, { anker: "ma-tab-profil", sicht: "profil" })).toBe("fehlt");
    expect(stumm.klicks).toBe(1);
    expect(profilZeile(doc)).toBeNull();
  });
  it("au bureau, une vue nommée « profil » ne déclenche pas ce chemin", () => {
    const knopf = element({ "data-anker": "ma-kopf-menu" });
    expect(sichtOeffnen(dokument([knopf]), {}, { anker: "menue-eintrag-profil", sicht: "profil" })).toBe("fehlt");
    expect(knopf.klicks).toBe(0);
  });
});
