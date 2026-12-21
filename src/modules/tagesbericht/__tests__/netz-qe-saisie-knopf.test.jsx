// ============================================================
//  NETZ · « Q-E anlegen » — clé netz:qe_saisie_1202 côté CLIENT (M9, 02.12, lot netz-qe-saisie). Rendu serveur d'« Abläufe » :
//   ① clé AUS (absente, « aus », « ja », lecteur en panne, sans carte) : l'onglet d'hier À L'OCTET (= le rendu AN privé du
//      seul bloc), aucun appel ;
//   ② clé AN + Leitung : le bouton, son libellé exact, les classes de l'écran ; AN sans Leitung : rien ;
//   ③ la clé : schalterAn, seul « an » allume ; ETAT-CIBLE.md la cite côté client ; la ligne serveur de ETAT-CIBLE.json reste.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { QE_SAISIE_SCHALTER, qeSaisieAn } from "../schalter.js";
import { QE_TEXT } from "../qeSaisie.js";

const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }];
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall", frist_werktage: 0 }] }];
const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };
const repoMit = () => ({ lesen: vi.fn(), schreiben: vi.fn(), qeAnlegen: vi.fn() });
const html = (karte, p = {}) => {
  schalterLeserSetzen(karte === null ? null : typeof karte === "function" ? karte : () => karte);
  return renderToStaticMarkup(createElement(AblaufVerwaltung, { heute: "2026-12-02", ich: { name: "x", drole: "chefin" }, repo: repoMit(),
    gesten: {}, stamm: {}, netz: false, leitstand: false, start: { modelle: M, funktionen: F, laufend: [] }, ...p }));
};
const BLOCK = /<section class="tb-ablauf" aria-label="Q-E anlegen" data-anker="tagesbericht\.ablauf\.qe">.*?<\/section>/;
afterEach(() => schalterLeserSetzen(null));

describe("NETZ · Q-E anlegen — la clé côté client", () => {
  it("① AUS : l'onglet d'hier à l'octet, aucun appel", () => {
    expect(QE_SAISIE_SCHALTER).toBe("netz:qe_saisie_1202");
    const r = repoMit();
    const aus = html(KARTE, { repo: r });
    for (const k of [{ ...KARTE, [QE_SAISIE_SCHALTER]: "aus" }, { ...KARTE, [QE_SAISIE_SCHALTER]: "ja" }, { ...KARTE, [QE_SAISIE_SCHALTER]: true },
      () => { throw new Error("panne"); }, null]) expect(html(k, { repo: r })).toBe(aus);
    expect(aus).not.toMatch(/Q-E|tagesbericht\.ablauf\.qe/);
    const an = html({ ...KARTE, [QE_SAISIE_SCHALTER]: "an" }, { repo: r });
    expect(an).toMatch(BLOCK);
    expect(an.replace(BLOCK, "")).toBe(aus);
    for (const f of Object.values(r)) expect(f).not.toHaveBeenCalled();
  });

  it("② AN + Leitung : le bouton ; AN sans Leitung : rien", () => {
    const an = html({ ...KARTE, [QE_SAISIE_SCHALTER]: "an" });
    expect(QE_TEXT.knopf).toBe("Q-E anlegen (12 Aufgaben, 5 Abläufe, 3 Ergänzungen)");
    expect(an).toContain('<button type="button" class="tb-knopf" data-qe-geste="frage">Q-E anlegen (12 Aufgaben, 5 Abläufe, 3 Ergänzungen)</button>');
    expect(html({ ...KARTE, [QE_SAISIE_SCHALTER]: "an" }, { leitung: false })).toBe(html(KARTE));
    expect(html(KARTE, { qe: true, leitung: false })).toBe(html(KARTE));
    expect(html(KARTE, { qe: true })).toMatch(BLOCK);
    expect(html({ ...KARTE, [QE_SAISIE_SCHALTER]: "an" }, { qe: false })).toBe(html(KARTE));
  });

  it("③ la clé : seul « an » ; ETAT-CIBLE.md (client) et ETAT-CIBLE.json (serveur, AUS, sa fiche)", () => {
    for (const [k, v] of [[null, false], [{}, false], [{ [QE_SAISIE_SCHALTER]: "aus" }, false], [{ [QE_SAISIE_SCHALTER]: "an" }, true]]) {
      schalterLeserSetzen(k === null ? null : () => k);
      expect(qeSaisieAn()).toBe(v);
    }
    const md = fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.md"), "utf8");
    expect(md).toMatch(/`netz:qe_saisie_1202`.*qeSaisieAn/);
    const json = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.json"), "utf8"));
    const e = json.eintraege.filter((x) => x.cle === QE_SAISIE_SCHALTER);
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ quelle: "read_from", prod: null, staging: null, valeur_ein: "an", fiche: "docs/schalter/netz-qe-saisie-1202.md" });
    const fiche = fs.readFileSync(path.join(process.cwd(), e[0].fiche), "utf8");
    expect(fiche).not.toMatch(/jwt|request\.jwt|set_config/i);
  });
});
