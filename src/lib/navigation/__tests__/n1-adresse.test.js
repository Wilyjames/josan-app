// ============================================================
//  CLAUSE 407, LOT N1 — CHAQUE ENDROIT A UNE ADRESSE. (Concept
//  docs/KONZEPT-NAVIGATION-2026-10-07.md §3.1 ; clause 417 : 1A, 2B.)
//
//  Deux étages. Le premier joue la logique pure : un endroit s'écrit et se
//  relit à l'identique, la semaine se compte en KW ISO (le passage d'année
//  compris), un nom ne finit jamais dans une adresse, un chemin étranger ne
//  se devine pas. Le second lit l'hôte : la coque écrit et relit l'adresse,
//  passe par `go` (une adresse n'est pas un droit), laisse au mode client
//  son propre piège, et les deux écrans qui tiennent une chose ouverte (le
//  Wochenplan, la porte de la phase C) la déclarent.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeEach } from "vitest";
import {
  adresseBauen, adresseLesen, adresseNormal, akteObjekt, akteSchluessel,
  empreinte, idZurEmpreinte, kwSegment, wocheAusSegment, WOCHEN_SICHTEN,
} from "../adresse.js";
import { ortMelden, ortStand, ortAbonnieren, ortZuruecksetzen } from "../ort.js";
import auto from "../../../i18n.auto.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");

const WEEKS = [
  { tag: "29.12-04.01.26", monday: "2025-12-29T00:00:00.000Z", blocks: [{}, {}] },
  { tag: "05.10-11.10.26", monday: "2026-10-05T00:00:00.000Z", blocks: [{}, {}, {}, {}] },
];

describe("N1 · étage 1 : l'adresse, logique pure", () => {
  it("la semaine se compte en KW ISO, année du jeudi comprise", () => {
    expect(kwSegment("2026-10-05T00:00:00.000Z")).toBe("kw41-2026");
    // Le lundi 29.12.2025 ouvre la KW 1 de 2026 : l'année est celle du jeudi.
    expect(kwSegment("2025-12-29T00:00:00.000Z")).toBe("kw1-2026");
    expect(kwSegment("pas une date")).toBe("");
    expect(wocheAusSegment(WEEKS, "kw41-2026")).toBe(1);
    expect(wocheAusSegment(WEEKS, "kw1-2026")).toBe(0);
    expect(wocheAusSegment(WEEKS, "kw42-2026")).toBe(-1);
    expect(wocheAusSegment(WEEKS, "kw41")).toBe(-1);
  });

  it("un écran de semaine porte sa semaine ; un autre écran ne la porte pas", () => {
    expect(adresseBauen({ view: "plan", montag: WEEKS[1].monday })).toBe("/plan/kw41-2026");
    expect(adresseBauen({ view: "lage", montag: WEEKS[1].monday })).toBe("/lage");
    expect(WOCHEN_SICHTEN).toContain("plan");
    expect(WOCHEN_SICHTEN).not.toContain("lage");
  });

  it("l'endroit s'écrit et se relit à l'identique, chose ouverte comprise", () => {
    const faelle = [
      { view: "plan", montag: WEEKS[1].monday, objekt: { art: "kasten", bi: 3 } },
      { view: "projekte", objekt: { art: "akte", kw: "kw41-2026", bi: 2 } },
      { view: "lage", objekt: { art: "dossier", id: "lohn_ist_abweichung:12" } },
      { view: "datencenter" },
    ];
    for (const f of faelle) {
      const pfad = adresseBauen(f);
      const gelesen = adresseLesen(pfad);
      expect(gelesen, pfad).not.toBeNull();
      expect(gelesen.view).toBe(f.view);
      expect(adresseNormal(gelesen)).toBe(pfad);
    }
    expect(adresseBauen(faelle[0])).toBe("/plan/kw41-2026/kasten-3");
    expect(adresseBauen(faelle[1])).toBe("/projekte/akte-kw41-2026-2");
  });

  it("un nom n'entre jamais dans une adresse : le dossier ne s'écrit que par son empreinte", () => {
    // La clé d'une décision peut finir sur le nom d'un homme (entscheidungen.js,
    // `norm(o.name)` en dernier recours). TÉMOIN : écrire l'id tel quel
    // mettrait « piotr » dans la barre du navigateur.
    const id = "lohn_ist_abweichung:piotr nowak";
    const pfad = adresseBauen({ view: "lage", objekt: { art: "dossier", id } });
    expect(pfad.toLowerCase()).not.toContain("piotr");
    expect(pfad).toMatch(/^\/lage\/dossier-[0-9a-z]{1,8}$/);
    const e = adresseLesen(pfad).objekt.empreinte;
    expect(e).toBe(empreinte(id));
    expect(idZurEmpreinte(["autre:1", id], e)).toBe(id);
    expect(idZurEmpreinte(["autre:1"], e)).toBeNull();
  });

  it("un chemin qui n'est pas une adresse de la maison ne se devine pas", () => {
    for (const p of ["/", "", "/sw.js", "/assets/index-x.js", "/plan/kw41-2026/kasten-3/plus", "/plan/inconnu", "/Plan", "/plan/kasten-1/kw41-2026"]) {
      expect(adresseLesen(p), p).toBeNull();
    }
    // La requête et le dièse ne font pas partie de l'endroit (`?notif=`, retour de connexion).
    expect(adresseLesen("/lage?notif=12#type=recovery")).toEqual({ view: "lage", kw: null, objekt: null });
    expect(adresseBauen({ view: "../etc" })).toBe("/");
  });

  it("l'Akte passe de sa clé `<weekTag>|<bi>` à l'adresse et retour", () => {
    const o = akteObjekt(WEEKS, "05.10-11.10.26|2");
    expect(o).toEqual({ art: "akte", kw: "kw41-2026", bi: 2 });
    expect(akteSchluessel(WEEKS, o)).toBe("05.10-11.10.26|2");
    expect(akteObjekt(WEEKS, "01.01-07.01.20|2")).toBeNull();
    expect(akteSchluessel(WEEKS, { art: "akte", kw: "kw42-2026", bi: 1 })).toBeNull();
  });
});

describe("N1 · étage 1 bis : la chose ouverte déclarée par un écran", () => {
  beforeEach(() => ortZuruecksetzen());
  it("un écran déclare et retire ; l'auditeur reçoit un état figé", () => {
    const vu = [];
    const aus = ortAbonnieren((s) => vu.push(s));
    ortMelden("kasten", 3);
    ortMelden("kasten", 3); // rien de neuf, rien d'envoyé
    ortMelden("kasten", null);
    aus();
    ortMelden("kasten", 1);
    expect(vu.map((s) => s.kasten)).toEqual([3, null]);
    expect(Object.isFrozen(ortStand())).toBe(true);
    // `0` est un Kasten (le premier), pas une absence.
    ortMelden("kasten", 0);
    expect(ortStand().kasten).toBe(0);
  });
});

describe("N1 · étage 2 : l'hôte écrit, relit et juge par `go`", () => {
  const APP = lire("legacy/App.jsx");
  const TOR = lire("modules/phasec/PhaseCTor.jsx");

  it("la coque écrit l'adresse (pushState) et la relit au montage et au Retour", () => {
    expect(APP).toMatch(/import \{[^}]*adresseBauen[^}]*\} from "\.\.\/lib\/navigation\/adresse\.js"/);
    expect(APP).toMatch(/window\.history\.pushState\(\{josanOrt:pfad\}/);
    expect(APP).toMatch(/window\.addEventListener\("popstate",an\)/);
    expect(APP).toMatch(/ortAnwendenRef\.current\(adresseLesen\(window\.location\.pathname\)\)/);
  });

  it("après une relecture, le geste suivant POSE une entrée au lieu de remplacer", () => {
    // TÉMOIN, vu au navigateur le 07.10 : sans ce drapeau, le premier geste
    // après un chargement sur une adresse remplaçait l'entrée, et Retour
    // depuis un dossier quittait la page au lieu de revenir au Wochenplan.
    const anwenden = APP.slice(APP.indexOf("const ortAnwenden=(a)=>{"), APP.indexOf("const ortAnwendenRef="));
    expect(anwenden).toMatch(/ortGeschrieben\.current=true;/);
  });

  it("une adresse n'est pas un droit : la relecture passe par `go`", () => {
    expect(APP).toMatch(/if\(a\.view!==view&&!go\(a\.view\)\)/);
  });

  it("le mode client garde son piège : ses entrées d'historique ne sont pas relues", () => {
    expect(APP).toMatch(/if\(e&&e\.state&&e\.state\.kundenmodus\)return;/);
  });

  it("le Wochenplan et la porte de la phase C déclarent leur chose ouverte", () => {
    expect(APP).toMatch(/ortMelden\("kasten",openBi\)/);
    expect(APP).toMatch(/if\(planZiel&&planZiel\.zu\)\{setOpenBi\(null\);return;\}/);
    expect(TOR).toMatch(/ortMelden\("phasec", ziel\)/);
    // La ligne d'abonnement que garde le banc c5 reste telle quelle.
    expect(TOR).toMatch(/phaseCHostSetzen\(setZiel\)/);
  });

  it("la liste des écrans de semaine de la coque est celle de l'adresse", () => {
    const m = /\{(\[[^\]]+\])\.includes\(view\)&&week&&<WeekPicker/.exec(APP);
    expect(m).not.toBeNull();
    expect(JSON.parse(m[1])).toEqual([...WOCHEN_SICHTEN]);
  });

  it("« Link kopieren » porte son ancre et ses mots dans les cinq langues", () => {
    // Au bout de la ligne du fil : dans la barre du haut, il la faisait
    // déborder de 22 px à 1024 px (mesuré au navigateur, clause 403).
    expect(lire("modules/navigation/NavFaden.jsx")).toMatch(/data-anker="nav\.link-kopieren"/);
    expect(APP).toMatch(/onLink=\{linkKopieren\}/);
    expect(APP).not.toMatch(/className="mbt[^"]*" data-anker="nav\.link-kopieren"/);
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      for (const k of ["Link kopieren", "Link kopiert", "Nicht mehr vorhanden", "Diese Woche ist nicht mehr vorhanden."]) {
        expect(auto[lang][k], `${lang}: ${k}`).toBeTruthy();
      }
    }
  });
});
