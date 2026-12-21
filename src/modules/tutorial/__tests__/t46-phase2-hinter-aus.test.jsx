// ============================================================
//  BANC T46 · LA PHASE 2 VIT DERRIÈRE SON INTERRUPTEUR, ET ÉTEINTE ELLE NE SE
//  VOIT PAS. (12.11.2026 ; concept travail/concepts/T46.md.)
//
//  LE BANC QUE LE CONCEPT DEMANDE : « AUS = page actuelle à l'identique ».
//  Il le tient au pied de la lettre : éteinte, la rangée d'anneaux rend la
//  chaîne vide, l'invitation rend la chaîne vide, et l'amorce d'écran rend
//  EXACTEMENT le même balisage qu'avec un stockage qui ignore la phase 2.
//
//  CE QUE CE BANC ÉTABLIT AUSSI, et qui est une PREUVE À RENDRE :
//   ① `App.jsx:615` dit « sous drapeau FERMÉ … Fermé, elle rend null partout ».
//     C'est faux depuis le 05.11.2026 : `lib/tutorial/sichtRegister.js`
//     (`integriertAktiv`) rend `true` dès qu'un stockage ne dit pas « 0 ».
//     Le concept T46 se fonde sur ce commentaire périmé.
//   ② La vue « Alle Profile » existe DÉJÀ (Wortlaut 360, `TutorialStart.jsx`),
//     en service et sans interrupteur. Elle n'est pas refaite, et elle n'est
//     pas mise derrière un interrupteur : cela la retirerait.
//  C'est pourquoi la phase 2 prend SA clé, `josan:tutorial:phase2`, éteinte.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PHASE2_KEY, phase2Aktiv, modulRinge, einladungStand, einladungMerken } from "../../tutorial-integriert/phase2.js";
import { ModulRingReihe } from "../TutorialStart.jsx";
import TutorialEinladung from "../../tutorial-integriert/TutorialEinladung.jsx";
import TutorialAnstoss from "../../tutorial-integriert/TutorialAnstoss.jsx";
import { integriertAktiv, INTEGRIERT_KEY } from "../../../lib/tutorial/sichtRegister.js";
import { ANGEBOTEN_KEY } from "../../../lib/tutorial/welt.js";
import { ERLAUBTE_PREFIXE } from "../../diagnose/sammler.js";

const WURZEL = process.cwd();
const lesen = (rel) => fs.readFileSync(path.resolve(WURZEL, rel), "utf8");

function speicher(inhalt = {}) {
  const m = new Map(Object.entries(inhalt));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, m };
}
const verweigert = { getItem() { throw new Error("nein"); }, setItem() { throw new Error("nein"); } };

const KAPITEL = [
  { id: "k1", modul: "Wochenplan", minuten: 2, titel: "A", sicht: "plan", schritte: [] },
  { id: "k2", modul: "Wochenplan", minuten: 1, titel: "B", sicht: "plan", schritte: [] },
  { id: "k3", modul: "Material", minuten: 3, titel: "C", sicht: "material", schritte: [] },
];
const AN = () => speicher({ [PHASE2_KEY]: "1" });

describe("T46 · l'interrupteur : ÉTEINT par défaut, et seul un « 1 » l'ouvre", () => {
  it("absent, vide, « 0 », autre chose, stockage illisible, pas de stockage : ÉTEINT", () => {
    expect(phase2Aktiv(speicher())).toBe(false);
    expect(phase2Aktiv(speicher({ [PHASE2_KEY]: "" }))).toBe(false);
    expect(phase2Aktiv(speicher({ [PHASE2_KEY]: "0" }))).toBe(false);
    expect(phase2Aktiv(speicher({ [PHASE2_KEY]: "ja" }))).toBe(false);
    expect(phase2Aktiv(verweigert)).toBe(false);
    expect(phase2Aktiv(null)).toBe(false);
  });
  it("« 1 » écrit exprès : ALLUMÉ", () => {
    expect(phase2Aktiv(AN())).toBe(true);
  });
  it("la clé vit sous le préfixe béni du schéma, et ce n'est PAS celle de la phase 1", () => {
    expect(PHASE2_KEY.startsWith("josan:tutorial:")).toBe(true);
    expect(ERLAUBTE_PREFIXE).toContain("josan:tutorial:");
    expect(PHASE2_KEY).not.toBe(INTEGRIERT_KEY);
  });
  it("PREUVE ① : `josan:tutorial:integriert` est OUVERT par défaut — le commentaire d'App.jsx:615 est périmé", () => {
    expect(integriertAktiv(speicher())).toBe(true);
    expect(integriertAktiv(null)).toBe(true);
    expect(integriertAktiv(speicher({ [INTEGRIERT_KEY]: "0" }))).toBe(false);
    const app = lesen("src/legacy/App.jsx").split("\n").slice(609, 618).join("\n");
    expect(app, "la ligne que le concept cite parle encore d'un drapeau fermé").toContain("FERM");
  });
});

describe("T46 · l'anneau par module", () => {
  it("ÉTEINT : aucune donnée d'anneau, et la rangée ne rend rien du tout", () => {
    expect(modulRinge(KAPITEL, null, { aktiv: false })).toEqual([]);
    expect(modulRinge(KAPITEL, null, {})).toEqual([]);
    expect(renderToStaticMarkup(createElement(ModulRingReihe, { ringe: modulRinge(KAPITEL, null, { aktiv: false }) }))).toBe("");
    expect(renderToStaticMarkup(createElement(ModulRingReihe, {}))).toBe("");
  });
  it("ALLUMÉ : un anneau par module, dans l'ordre, avec son compte", () => {
    const ringe = modulRinge(KAPITEL, { gemessen: true, stand: { k1: { stand: "gesehen" } } }, { aktiv: true });
    expect(ringe.map((r) => r.modul)).toEqual(["Wochenplan", "Material"]);
    expect(ringe[0].von).toBe(2);
    expect(ringe[1].von).toBe(1);
    const html = renderToStaticMarkup(createElement(ModulRingReihe, { ringe }));
    expect(html).toContain('data-anker="tutorial.modul-ringe"');
    expect((html.match(/data-anker="tutorial\.modul-ring"/g) || []).length).toBe(2);
    expect(html).toContain('data-modul="Wochenplan"');
    expect(html).toContain('data-modul="Material"');
  });
  it("un progrès ILLISIBLE se dit, au lieu d'afficher un anneau à zéro", () => {
    const ringe = modulRinge(KAPITEL, { gemessen: false }, { aktiv: true });
    expect(ringe.every((r) => r.gemessen === false)).toBe(true);
    const html = renderToStaticMarkup(createElement(ModulRingReihe, { ringe }));
    expect(html).not.toContain("tut-ring");
    expect(html).toContain("nicht lesen");
  });
  it("aucun chapitre : rien, jamais une rangée vide", () => {
    expect(modulRinge([], null, { aktiv: true })).toEqual([]);
    expect(modulRinge(null, null, { aktiv: true })).toEqual([]);
  });
});

describe("T46 · l'invitation de la première fois", () => {
  it("ÉTEINTE : jamais d'invitation, quoi qu'il y ait dans le stockage", () => {
    expect(einladungStand(speicher(), { aktiv: false, profil: "master", kapitel: KAPITEL })).toBeNull();
    expect(einladungStand(speicher(), { profil: "master", kapitel: KAPITEL })).toBeNull();
    expect(renderToStaticMarkup(createElement(TutorialEinladung, { stand: null }))).toBe("");
  });
  it("ALLUMÉE et jamais proposée : une invitation, avec le nombre de chapitres et les minutes", () => {
    const stand = einladungStand(AN(), { aktiv: true, profil: "master", kapitel: KAPITEL });
    expect(stand).toBeTruthy();
    expect(stand.anzahl).toBe(3);
    expect(stand.minuten).toBe(6);
    const html = renderToStaticMarkup(createElement(TutorialEinladung, { stand, name: "master" }));
    expect(html).toContain('data-anker="tutorial.einladung"');
    expect(html).toContain('data-anker="tutorial.einladung-ja"');
    expect(html).toContain('data-anker="tutorial.einladung-weg"');
  });
  it("une seule fois par appareil : après « Nicht jetzt », plus jamais", () => {
    const s = AN();
    expect(einladungStand(s, { aktiv: true, profil: "master", kapitel: KAPITEL })).toBeTruthy();
    expect(einladungMerken(s)).toBe(true);
    expect(s.m.get(ANGEBOTEN_KEY)).toBe("1");
    expect(einladungStand(s, { aktiv: true, profil: "master", kapitel: KAPITEL })).toBeNull();
  });
  it("on n'invite pas à l'aveugle : stockage illisible, sans profil, sans chapitre → rien", () => {
    expect(einladungStand(verweigert, { aktiv: true, profil: "master", kapitel: KAPITEL })).toBeNull();
    expect(einladungStand(null, { aktiv: true, profil: "master", kapitel: KAPITEL })).toBeNull();
    expect(einladungStand(AN(), { aktiv: true, profil: "", kapitel: KAPITEL })).toBeNull();
    expect(einladungStand(AN(), { aktiv: true, profil: "master", kapitel: [] })).toBeNull();
    expect(einladungMerken(verweigert)).toBe(false);
  });
});

describe("T46 · ÉTEINT = la page d'aujourd'hui, au caractère près", () => {
  const rendre = (lager) => renderToStaticMarkup(createElement(TutorialAnstoss, {
    profil: "master", sicht: "stamm", speicher: lager, onOeffnen: () => {},
  }));

  it("l'amorce d'un écran rend EXACTEMENT le même balisage, éteinte et sans la phase 2", () => {
    const ohne = rendre(speicher());                       // la phase 2 n'existe pas dans ce stockage
    const aus = rendre(speicher({ [PHASE2_KEY]: "0" }));   // elle existe et elle est éteinte
    expect(ohne).toBe(aus);
    expect(ohne).not.toContain("tutorial.einladung");
    expect(ohne).toContain('data-anker="tutorial.anstoss"');
  });

  it("ALLUMÉE, l'invitation s'ajoute À CÔTÉ du bouton d'aide, sans le remplacer", () => {
    const an = rendre(AN());
    expect(an).toContain('data-anker="tutorial.einladung"');
    expect(an).toContain('data-anker="tutorial.anstoss"');
  });

  it("ALLUMÉE mais déjà proposée : on retombe sur la page d'aujourd'hui", () => {
    const s = speicher({ [PHASE2_KEY]: "1", [ANGEBOTEN_KEY]: "1" });
    expect(rendre(s)).toBe(rendre(speicher()));
  });

  it("la phase 1 ferme toujours tout : son « 0 » rend l'amorce muette, allumée ou non", () => {
    expect(rendre(speicher({ [INTEGRIERT_KEY]: "0" }))).toBe("");
    expect(rendre(speicher({ [INTEGRIERT_KEY]: "0", [PHASE2_KEY]: "1" }))).toBe("");
  });
});

describe("T46 · le manque que ce lot comble (rouge mot pour mot sur la base @bcf6e6d236)", () => {
  it("l'anneau par module est posé", () => {
    expect(lesen("src/modules/tutorial/TutorialStart.jsx")).toContain('data-anker="tutorial.modul-ring"');
  });
  it("l'invitation est montée sur l'amorce d'écran, et elle porte son ancre", () => {
    expect(lesen("src/modules/tutorial-integriert/TutorialAnstoss.jsx")).toContain("<TutorialEinladung");
    expect(lesen("src/modules/tutorial-integriert/TutorialEinladung.jsx")).toContain('data-anker="tutorial.einladung"');
  });
  it("l'interrupteur de la phase 2 a son fichier", () => {
    expect(fs.existsSync(path.resolve(WURZEL, "src/modules/tutorial-integriert/phase2.js"))).toBe(true);
  });
});

describe("T46 · PREUVE ② : la vue « Alle Profile » existe déjà, et on n'y touche pas", () => {
  it("elle est dans TutorialStart.jsx, en service, sans interrupteur", () => {
    const q = lesen("src/modules/tutorial/TutorialStart.jsx");
    expect(q).toContain('data-anker="tutorial.alle-profile"');
    expect(q).toContain('data-anker="tutorial.profil-gruppe"');
    // Elle ne lit NI l'interrupteur de la phase 1, NI celui de la phase 2.
    expect(q).not.toContain("integriertAktiv");
    expect(q).not.toContain("phase2Aktiv");
  });
  it("l'hôte la remplit pour les profils qui ont tous les droits", () => {
    const h = lesen("src/modules/tutorial/TutorialHost.jsx");
    expect(h).toContain('const ALLES_SEHEN = ["master", "chefin"]');
    expect(h).toContain("weitere");
  });
});
