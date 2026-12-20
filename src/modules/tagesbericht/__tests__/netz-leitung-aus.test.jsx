// ============================================================
//  NETZ · « Entscheidungen des Motors » — clé client netz:leitung_bildschirm_1201 (M9, 01.12, lot netz-leitung-entscheid).
//  Rendu serveur de « Vorschläge des Netzes » :
//   ① clé AUS (absente, "aus", sans carte) : le rendu d'hier À L'OCTET (= le rendu AN privé du seul bloc replié) ; aucun
//      appel au dépôt de l'écran ;
//   ② clé AN : le bloc replié (Leitung seule ; le Büro ne le voit jamais), aucune lecture au montage ;
//   ③ la clé est dans ETAT-CIBLE.md (client seul, aucune ligne JSON) ; la clé serveur netz:leitung_entscheid_1201 dans
//      ETAT-CIBLE.json, AUS (null), avec sa fiche.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { NETZ_LEITUNG_SCHALTER } from "../schalter.js";

const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
const V = [{ id: "11111111-1111-4111-8111-111111111111", tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: "arbeitsunfall:u1",
  quelle: "glocke:arbeitsunfall", draht_id: "S07", stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" }];
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall", frist_werktage: 0 }] }];
const lRepo = () => ({ lesen: vi.fn(), entscheiden: vi.fn() });
const html = (karte, p = {}) => {
  schalterLeserSetzen(karte === null ? null : () => karte);
  return renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: true, modelle: M, start: V, startStand: { lauf: "x" },
    jetzt: Date.parse("2026-12-02T10:00:00Z"), ...p }));
};
const BLOCK = /<div data-anker="tagesbericht\.netz\.leitung">.*?<\/div><\/div>/;
afterEach(() => { schalterLeserSetzen(null); });

describe("NETZ · Entscheidungen des Motors — clé client netz:leitung_bildschirm_1201", () => {
  it("① AUS : le rendu d'hier à l'octet, aucun appel", () => {
    expect(NETZ_LEITUNG_SCHALTER).toBe("netz:leitung_bildschirm_1201");
    const r = lRepo();
    const aus = html(KARTE, { leitungRepo: r });
    expect(html({ ...KARTE, [NETZ_LEITUNG_SCHALTER]: "aus" }, { leitungRepo: r })).toBe(aus);
    expect(html(KARTE)).toBe(aus);
    expect(html(null)).toBe(html(null, { leitungRepo: r }));
    expect(aus).not.toMatch(/Entscheidungen des Motors|tagesbericht\.netz\.leitung/);
    const an = html({ ...KARTE, [NETZ_LEITUNG_SCHALTER]: "an" }, { leitungRepo: r });
    expect(an).toMatch(BLOCK);
    expect(an.replace(BLOCK, "")).toBe(aus);
    // la clé seule, sans « Vorschläge des Netzes » : rien
    expect(html({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", [NETZ_LEITUNG_SCHALTER]: "an" }, { leitungRepo: r }))
      .toBe(html({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" }, { leitungRepo: r }));
    for (const f of Object.values(r)) expect(f).not.toHaveBeenCalled();
  });

  it("② AN : le bloc replié pour la Leitung seule ; le Büro ne le voit pas ; aucune lecture", () => {
    const r = lRepo();
    const an = html({ ...KARTE, [NETZ_LEITUNG_SCHALTER]: "an" }, { leitungRepo: r });
    expect(an).toMatch(/<button type="button" class="tb-knopf" aria-expanded="false"[^>]*>Entscheidungen des Motors<\/button>/);
    const buero = html({ ...KARTE, [NETZ_LEITUNG_SCHALTER]: "an" }, { darfEntscheiden: false, leitungRepo: r });
    expect(buero).not.toMatch(/Entscheidungen des Motors/);
    for (const f of Object.values(r)) expect(f).not.toHaveBeenCalled();
  });

  it("③ clés : client dans ETAT-CIBLE.md (aucune ligne JSON) ; serveur dans ETAT-CIBLE.json, AUS, avec sa fiche", () => {
    const d = path.join(process.cwd(), "docs", "schalter");
    const ziel = JSON.parse(fs.readFileSync(path.join(d, "ETAT-CIBLE.json"), "utf8"));
    expect(ziel.eintraege.filter((x) => x.cle === NETZ_LEITUNG_SCHALTER)).toEqual([]);
    expect(fs.readFileSync(path.join(d, "ETAT-CIBLE.md"), "utf8")).toContain("`netz:leitung_bildschirm_1201`");
    const e = ziel.eintraege.filter((x) => x.cle === "netz:leitung_entscheid_1201");
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ quelle: "read_from", prod: null, staging: null, valeur_ein: "an",
      fiche: "docs/schalter/netz-leitung-entscheid-1201.md", migration: "20261201004200_netz_leitung_entscheid.sql" });
    expect(fs.existsSync(path.join(process.cwd(), e[0].fiche))).toBe(true);
  });
});
