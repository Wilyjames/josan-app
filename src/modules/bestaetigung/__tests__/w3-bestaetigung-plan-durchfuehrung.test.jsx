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
const APP = quelle();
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
  // 03.11. DESIGN PLAN (Inhaber : derselbe Knopf dreimal) : « Wochenplan bestätigen » steht nur noch in
  // « Deine Woche » (MaWocheKalender) — dieselbe Geste wocheOk, dieselbe Sperre ; die Leiste unten nennt
  // den Grund (cbar-plan-sperre), sie trägt keinen zweiten Knopf.
  it("① die Wochen-Geste gehorcht derselben Tür « Plan senden » — oben in « Deine Woche », nicht doppelt unten", () => {
    expect(APP).not.toMatch(/<button className="cbtn" disabled=\{bstBusy\|\|!wocheFreigegeben\}/);
    expect(APP).toMatch(/aktion=\{akt\} busy=\{bstBusy\|\|nurLesen\|\|!wocheFreigegeben\}[^]*onAktion=\{akt\.art==="bestaetigen"\?wocheOk/);
    expect(APP).toContain('data-testid="cbar-plan-sperre"');
    expect(APP).toMatch(/const wocheOk=async\(\)=>\{\s*if\(nurLesen\)return sperrHinweis\(\); if\(!wocheFreigegeben\)return toast/);
    expect(APP).toMatch(/const antworte=async\(e2,status,grund\)=>\{\s*if\(nurLesen\)return sperrHinweis\(\); if\(!wocheFreigegeben\)return toast/);
  });
  it("④ l'en-tête compte les heures PLANIFIÉES, Schicht à confirmer comprise", () => {
    expect(APP).toContain("const total=eins.filter(e=>geplanteSchicht(e)&&(e.wirk.zaehlt||!istGeleistet({...e,date:dayDate(week.monday,e.tag)},new Date()))).reduce((s,e)=>s+e.net,0);");   // 11.11.2026 (lot C, P008-1) : une Schicht à confirmer compte toujours ; FINIE et jamais confirmée, elle ne compte plus (comme Stunden)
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
    // 04.11.2026 · AUD-D05-G2-008 : le même juge, plus « une absence accordée n'attend pas de réponse ».
    expect(BOARD).toMatch(/const zuErinnern = ub\.zeilen\.filter\(\(z\) => z\.wartend > 0 && nochWartend\(z\)\.length > 0 && frei\(z\.name\)\)/);
    // audit 10.11 (ln m4) : qui a déjà confirmé (bureau, WhatsApp) n'est pas « vorher kann er nicht bestätigen »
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

// ------------------------------------------------------------
//  W3b · 27.10.2026 — Projektmanager : « Preis €/h » saisi, « Verbraucht »
//  restait à 0,00 € jusqu'au rechargement. Mesuré sur Staging : l'écriture
//  du projet partait, puis `aendern` attendait son `logEreignis` derrière
//  TRENTE `zugriff_verweigert` identiques (le planFolger d'un profil sans
//  droit « dateien », un refus par brouillon, tous dans la même seconde) —
//  la marque anti-doublon se posait APRÈS une lecture, donc tous passaient.
//  Et les heures des candidats parlent allemand : « 335,6 h ».
// ------------------------------------------------------------
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { zugriffVerweigert, EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { nachtragKandidaten, zahlDe } from "../../projekte/logic.js";
import { nachtragErkennen } from "../../projekte/nachtrag.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

describe("W3b · un refus simultané s'écrit UNE fois, et les heures se lisent en allemand", () => {
  it("trente refus identiques dans la même minute → une seule ligne au Verlauf", async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    const jetzt = new Date("2026-10-27T00:23:21Z");
    const auftrag = { domaene: "dateien", porte: "nachfuehren", rolle: "projektmanager", grund: "Keine Berechtigung" };
    const r = await Promise.all(Array.from({ length: 30 }, () => zugriffVerweigert(auftrag, jetzt)));
    expect(r.filter(Boolean)).toHaveLength(1);
    const log = await sGet(EVENTLOG_KEY, []);
    expect(log.filter((e) => e.aktion === "zugriff_verweigert")).toHaveLength(1);
  });
  it("« 335,6 h », pas « 335.6 h » — dans le texte ET dans la quantité affichée", () => {
    expect(zahlDe(335.6)).toBe("335,6");
    expect(zahlDe(5)).toBe("5");
    const f = nachtragErkennen({ plan: { stunden: 5 }, ist: { stunden: 340.6 } });
    const m = f.funde.find((x) => x.art === "mehrstunden");
    expect(m.text).toBe("340,6 h geleistet, 5 h vereinbart");
    expect(m.menge).toBe("335,6 h");
    const k = nachtragKandidaten({ projekt: { id: "p", preise: {}, sollStunden: { 100: 5 }, sollMaterial: [] },
      ist: { stunden: { 100: 67.31 }, material: {} } });
    expect(k.find((x) => x.ref === "st:100").betreff).toBe("Funktion 100: 67,31 h geleistet, 5 h vereinbart");
  });
});

// ------------------------------------------------------------
//  W3b · 27.10.2026 — le téléphone du Mitarbeiter en mode SOMBRE à 360 px.
//  Mesuré (contraste texte/fond calculé sur Staging) : cinq textes sous 3:1.
// ------------------------------------------------------------
describe("W3b · Mitarbeiter en sombre : ce qui se lit, se lit", () => {
  const CSS = lies("../../../styles.js");
  it("la barre grisée (« Diese Woche keine Einsätze ») porte l'encre, pas du blanc sur gris (2,6:1)", () => {
    expect(CSS).toContain(".cbtn:disabled{background:${C.slate2};box-shadow:none;color:${C.ink}}");
  });
  it("« Freie Tage » et les soldes verts de Stunden suivent le jeton du thème (C.green = 2,9:1 en sombre)", () => {
    expect(CSS).toContain(".fs-l{font-size:var(--fs-sm);font-weight:900;color:var(--green)}");
    expect(APP).toContain('color:restA.unbekannt?C.muted:rest<5?kvFarbe(C.amber):"var(--green)"');
    expect(APP).toContain('style={{color:saldo>=0?"var(--green)":kvFarbe(C.red)}}');
  });
  it("Notfall : le titre se lit en sombre, et « 112 » est blanc sur rouge (il était vert foncé, 2,1:1)", () => {
    expect(CSS).toContain("[data-theme=dark] .notfall b{color:var(--tx-body)}");
    expect(APP).toContain('<a href="tel:112" className="btn-wa" style={{background:C.red,color:"#fff"}}>112</a>');
  });
  it("Profil : les lignes « Meine Angaben », absences, heures ne figent plus C.slate en ligne", () => {
    const i = APP.indexOf('{tt("Meine Angaben")}');
    const bloc = APP.slice(i - 400, i + 2600);
    expect(bloc).not.toContain("C.slate");
    expect(bloc).toContain('"var(--tx-muted)"');
  });
});
