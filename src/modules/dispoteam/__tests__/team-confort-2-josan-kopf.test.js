// ============================================================
//  10.11.2026 · TEAM CONFORT 2 — Josan reste à portée pendant qu'on écrit.
//  le propriétaire : « Bouton Josan : au téléphone, il est masqué tant qu'une conversation est ouverte.
//  C'est voulu, mais on n'y a plus accès pendant qu'on écrit. »
//  DÉCISION : le rond flottant reste masqué (il couvrait l'envoi) ; l'en-tête du fil porte une
//  entrée « Josan » qui ouvre le MÊME tiroir, sans quitter le fil.
//   ① l'entrée actionne le bouton de la maison (même onClick → même tiroir), et rien d'autre ;
//   ② elle est dans l'en-tête du fil, avec son nom allemand et sa cible de 44 px ;
//   ③ elle n'est montrée QUE là où le rond est masqué : chaque règle qui masque le rond quand
//      un fil est ouvert a sa jumelle (même @media, mêmes conditions) qui montre l'entrée —
//      et hors de ces règles elle est cachée (pas de doublon au bureau) ;
//   ④ le masquage du rond n'a pas bougé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { josanVomKopf, JOSAN_KNOPF } from "../komm/josanKopf.js";
import { SMART_ANKER } from "../../smart/anker.js";

const lies = (p) => fs.readFileSync(path.resolve("src/modules/dispoteam/komm", p), "utf8");
const css = lies("kommRahmen.css").replace(/\/\*[\s\S]*?\*\//g, "");
const jsx = lies("KommTeam.jsx");

/** Les règles d'un bloc @media (ou hors média) : [{ media, selektor, regel }]. */
function regeln(text) {
  const aus = []; let i = 0, media = "";
  const lesen = (bis) => {
    while (i < text.length) {
      const auf = text.indexOf("{", i), zu = text.indexOf("}", i);
      if (zu >= 0 && (auf < 0 || zu < auf)) { i = zu + 1; if (bis) return; continue; }
      if (auf < 0) return;
      const kopf = text.slice(i, auf).trim(); i = auf + 1;
      if (kopf.startsWith("@media")) { const alt = media; media = kopf.replace(/\s+/g, ""); lesen(true); media = alt; }
      else if (kopf.startsWith("@")) { let tiefe = 1; while (i < text.length && tiefe) { if (text[i] === "{") tiefe++; else if (text[i] === "}") tiefe--; i++; } }
      else { const ende = text.indexOf("}", i); aus.push({ media, selektor: kopf, regel: text.slice(i, ende).trim() }); i = ende + 1; }
    }
  };
  lesen(false);
  return aus;
}
const alle = regeln(css);
const FIL = '#komm-maquette .app[data-view="thread"]';

describe("① l'entrée actionne le bouton Josan de la maison", () => {
  it("elle vise le même ancre que le rond flottant", () => {
    expect(JOSAN_KNOPF).toBe('[data-anker="' + SMART_ANKER.KNOPF + '"]');
  });
  it("un clic sur le bouton — et un seul ; true", () => {
    let klicks = 0; const gefragt = [];
    const doc = { querySelector: (s) => { gefragt.push(s); return { click: () => { klicks++; } }; } };
    expect(josanVomKopf(doc)).toBe(true);
    expect([klicks, gefragt]).toEqual([1, [JOSAN_KNOPF]]);
  });
  it("sans bouton (profil sans Josan), sans document, ou si le clic casse : false, jamais d'exception", () => {
    expect(josanVomKopf({ querySelector: () => null })).toBe(false);
    expect(josanVomKopf(null)).toBe(false);
    expect(josanVomKopf({ querySelector: () => ({ click: () => { throw new Error("x"); } }) })).toBe(false);
  });
});

describe("② dans l'en-tête du fil", () => {
  const kopf = jsx.slice(jsx.indexOf('<header className="chead" id="chead"'), jsx.indexOf("</header>", jsx.indexOf('<header className="chead" id="chead"')));
  const wo = kopf.indexOf('data-anker="team.kopf.josan"');
  const knopf = wo < 0 ? "" : kopf.slice(kopf.lastIndexOf("<button", wo), kopf.indexOf("</button>", wo));
  it("un bouton de l'en-tête, entre les actions existantes (avant Suchen et le menu)", () => {
    expect(knopf).not.toBe("");
    expect(kopf.indexOf("team.kopf.josan")).toBeLessThan(kopf.indexOf("team.kopf.suchen"));
    expect(kopf.indexOf("team.kopf.suchen")).toBeLessThan(kopf.indexOf("team.kopf.menue"));
  });
  it("un vrai bouton, nommé en allemand, qui appelle josanVomKopf", () => {
    expect(knopf).toContain('type="button"');
    expect(knopf).toContain('aria-label={tt("Josan öffnen")}');
    expect(knopf).toContain('className="ib km-josan-kopf"');
    expect(knopf).toMatch(/onClick=\{\(\) => \{ josanVomKopf\(\); \}\}/);
  });
  it("une cible de 44 px au moins", () => {
    const basis = alle.find((r) => !r.media && r.selektor.endsWith("#chead .ib.km-josan-kopf"));
    expect(basis).toBeTruthy();
    for (const k of ["width:44px", "min-width:44px", "height:44px", "min-height:44px"]) expect(basis.regel).toContain(k);
  });
});

describe("③ visible seulement là où le rond flottant est masqué", () => {
  const masque = alle.filter((r) => r.selektor.includes(JOSAN_KNOPF) && r.selektor.includes(FIL) && /display:none/.test(r.regel) && r.selektor.trim().endsWith(JOSAN_KNOPF));
  const montre = alle.filter((r) => r.selektor.includes(".km-josan-kopf") && /display:inline-flex/.test(r.regel));
  it("hors de toute règle : cachée (bureau, liste)", () => {
    const basis = alle.find((r) => !r.media && r.selektor.endsWith("#chead .ib.km-josan-kopf"));
    expect(basis.regel).toMatch(/^display:none/);
  });
  it("deux règles masquent le rond quand un fil est ouvert (MJ-K2b, §58) — toutes sous @media", () => {
    expect(masque.map((r) => r.media).sort()).toEqual(["@media(max-height:430px)", "@media(max-width:760px)"]);
  });
  it("chacune a sa jumelle : même @media, mêmes conditions (fil ouvert, plein écran s'il y a lieu), et le rond présent", () => {
    expect(montre.length).toBe(masque.length);
    for (const m of masque) {
      const z = montre.find((r) => r.media === m.media);
      expect([m.media, !!z]).toEqual([m.media, true]);
      expect(z.selektor).toContain(":has(" + FIL + ")");
      expect(z.selektor).toContain("body:has(" + JOSAN_KNOPF + ")");
      expect(z.selektor.includes("html[data-komm-voll]")).toBe(m.selektor.includes("html[data-komm-voll]"));
    }
  });
  it("aucune autre règle ne la montre", () => {
    const sonst = alle.filter((r) => r.selektor.includes(".km-josan-kopf") && /display:(?!none)/.test(r.regel) && !montre.includes(r));
    expect(sonst).toEqual([]);
  });
});

describe("④ le masquage du rond n'a pas bougé", () => {
  it("les deux règles d'origine, mot pour mot", () => {
    expect(css).toContain('@media (max-height:430px){\n  body:has(#komm-maquette .app[data-view="thread"]) [data-anker="josan-knopf"]{display:none}\n}');
    expect(css).toContain('html[data-komm-voll] body:has(#komm-maquette .app[data-view="thread"]) [data-anker="josan-knopf"]{display:none}');
  });
});
