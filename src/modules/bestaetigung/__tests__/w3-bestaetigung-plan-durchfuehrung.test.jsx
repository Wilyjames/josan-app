// ============================================================
//  W3 · 27.10.2026 — « LA BESTÄTIGUNG BUGUE ÉNORMÉMENT ».
//
//  Audit sur Staging (comptes de rôle + p-vt2609-m03, téléphone), un banc
//  par défaut mesuré :
//   ① la barre du bas « Wochenplan bestätigen (n) » confirmait une semaine
//     À VENIR non envoyée, que la carte refusait (porte « Plan senden ») ;
//   ② sur cette même semaine, « Bestätigen / Ablehnen » étaient gris sans un
//     mot — clic mort ;
//   ③ sur une Schicht passée, les deux boutons étaient actifs et le clic
//     finissait en toast d'erreur « Die Schicht ist vorbei » ;
//   ④ l'en-tête disait « 1 Einsätze · 0:00 h » pour une Schicht de 6 h encore
//     à confirmer ;
//   ⑤ « Kein Bestellung » (remarque de la Dispo) comptait comme un salarié :
//     37 « nicht bestätigt » au lieu de 36, et une relance pour personne ;
//   ⑥ « Alle erinnern » relançait des hommes à qui la semaine à venir n'a
//     pas été envoyée — ils ne peuvent pas confirmer ;
//   ⑦ une semaine SANS Schicht affichait « Alle eingeplanten Mitarbeiter
//     haben ihre Woche bestätigt » ;
//   ⑧ Durchführung : « Alle offenen als durchgeführt bestätigen (0) » actif,
//     le clic ne faisait rien ;
//   ⑨ la Lage saluait « Guten Morgen » à 00:36, sous « Schöne Nacht ».
//
//  DONNÉES INVENTÉES : « Baustelle Muster », personnes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SchichtBestaetigung, { SPERRE } from "../components/SchichtBestaetigung.jsx";
import { standProPerson } from "../logic.js";
import { unbestaetigteZeilen } from "../rueck.js";
import { schichtFreigegeben } from "../../einsatzsteuerung/planSenden.js";
import { geplanteSchicht } from "../../../lib/woche.js";
import { grussFuer } from "../../../lib/assistent/lesart.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const APP = lies("../../../legacy/App.jsx");
const BOARD = lies("../components/UnbestaetigtBoard.jsx");
const DF = lies("../../durchfuehrung/components/DurchfuehrungBoard.jsx");

const TAG = "19.10-25.10.26";
const woche = () => ({
  tag: TAG, monday: "2026-10-19",
  blocks: [{
    titles: ["Baustelle Muster", "Baustelle Muster"],
    days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }],
    pers: [
      { perDay: [{ gemeldet: "Anna Muster" }, { gemeldet: "Anna Muster" }] },
      { perDay: [{ gemeldet: "Kein Bestellung" }, { gemeldet: "Kein Bestellung" }] },
    ],
  }],
});
const EINSATZ = { id: "x", tag: 0, block: 0, baustelle: "Baustelle Muster", name: "Anna Muster", wirk: { zaehlt: true } };
const karte = (sperre, st = "offen", busy = !!sperre) => renderToStaticMarkup(
  createElement(SchichtBestaetigung, { e: EINSATZ, status: { st, sperre }, busy, onAntwort: () => {} }));

describe("W3 · Mitarbeiter — la carte dit pourquoi elle ne répond pas", () => {
  it("② semaine non envoyée : pas de bouton mort, la raison est écrite", () => {
    const html = karte("plan");
    expect(html).toContain(SPERRE.plan);
    expect(html).not.toContain("bestaetigung.ja");
    expect(html).not.toContain("bestaetigung.nein");
  });
  it("③ Schicht passée : pas de bouton que la porte refuse, la raison est écrite", () => {
    const html = karte("vorbei", "offen", false);   // passée : `busy` est faux, la raison suffit
    expect(html).toContain(SPERRE.vorbei);
    expect(html).not.toContain("✓ Bestätigen");
  });
  it("le simple « busy » (geste en cours, vue empruntée) garde les boutons, inertes", () => {
    const html = karte(null, "offen", true);
    expect(html).toContain("bestaetigung.ja");
    expect(html).toMatch(/disabled=""/);
    expect(html).not.toContain("bst-sperre");
  });
  it("App : la carte reçoit la raison (plan / vorbei) avec son statut, sa ligne épinglée ne bouge pas", () => {
    expect(APP).toContain('const bst={...best.statusVon(e),sperre:!wocheFreigegeben?"plan":!selbstAntwortErlaubt(e,week.monday)?"vorbei":null};');
    expect(APP).toContain("<SchichtBestaetigung e={e} status={bst} busy={bstBusy||nurLesen||!wocheFreigegeben} onAntwort={antworte}/>");
  });
  it("① la barre du bas obéit à la même porte « Plan senden », et le geste aussi", () => {
    expect(APP).toMatch(/<button className="cbtn" disabled=\{bstBusy\|\|!wocheFreigegeben\}[^>]*onClick=\{wocheOk\}>/);
    expect(APP).toMatch(/const wocheOk=async\(\)=>\{\s*if\(nurLesen\)return sperrHinweis\(\); if\(!wocheFreigegeben\)return toast/);
    expect(APP).toMatch(/const antworte=async\(e2,status,grund\)=>\{\s*if\(nurLesen\)return sperrHinweis\(\); if\(!wocheFreigegeben\)return toast/);
  });
  it("④ l'en-tête compte les heures PLANIFIÉES, Schicht à confirmer comprise", () => {
    expect(APP).toContain("const total=eins.filter(geplanteSchicht).reduce((s,e)=>s+e.net,0);");
    expect(geplanteSchicht({ wirk: { zaehlt: false }, unbestaetigt: true })).toBe(true);
    expect(geplanteSchicht({ wirk: { zaehlt: false } })).toBe(false);   // annulée : pas d'heures
  });
});

describe("W3 · Disposition — le board ne compte que des salariés, et ne relance que qui peut répondre", () => {
  it("⑤ « Kein Bestellung » n'est ni une ligne à relancer ni un Stand", () => {
    const zeilen = unbestaetigteZeilen(woche(), new Map());
    expect(zeilen.map((z) => z.name)).toEqual(["Anna Muster"]);
    expect(standProPerson(woche(), new Map()).map((p) => p.name)).toEqual(["Anna Muster"]);
  });
  it("⑥ la semaine à venir non envoyée n'est pas « freigegeben » ; le board relance par ce juge", () => {
    const w = { tag: "02.11-08.11.26", monday: "2026-11-01T23:00:00.000Z" };
    expect(schichtFreigegeben({ ...w, name: "Anna Muster", waState: {}, heute: "2026-10-27" })).toBe(false);
    expect(BOARD).toMatch(/const zuErinnern = ub\.zeilen\.filter\(\(z\) => z\.wartend > 0 && frei\(z\.name\)\)/);
    expect(BOARD).toMatch(/\{z\.wartend > 0 && \(!frei\(z\.name\) \? <span[^>]*ub-erst-senden/);
  });
  it("⑦ une semaine sans Schicht ne se dit pas « tout confirmé »", () => {
    expect(BOARD).toContain('{personen.length ? <>✓ {tt("Alle eingeplanten Mitarbeiter haben ihre Woche bestätigt.")}</> : tt("Keine Schichten in dieser Woche")}');
  });
  it("⑧ Durchführung : « (0) » n'est pas un bouton actif, et la raison est écrite", () => {
    expect(DF).toContain('disabled={df.busy || !machbareOffene.length}');
    expect(DF).toContain("Alle offenen Schichten liegen in einem abgeschlossenen Monat — einzeln mit Grund erfassen.");
  });
});

describe("W3 · Projektmanager — la Lage salue comme la barre du haut", () => {
  it("⑨ avant 5 h : « Schöne Nacht », puis les trois autres inchangés", () => {
    expect(grussFuer(new Date(2026, 9, 27, 0, 36))).toBe("Schöne Nacht");
    expect(grussFuer(new Date(2026, 9, 27, 5, 0))).toBe("Guten Morgen");
    expect(grussFuer(new Date(2026, 9, 27, 14, 0))).toBe("Guten Tag");
    expect(grussFuer(new Date(2026, 9, 27, 19, 0))).toBe("Guten Abend");
  });
});
