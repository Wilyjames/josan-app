// V2-TERRAIN · V2Modi (essai, 19.12.2026) — hotfix7 masquait V2Modi en entier sous concept:v2_echte_daten_1217 AN, donc
// aussi la vue RÉELLE (F28 reel.js, concept:v2_zwilling_reel_1219). Désormais, sous echte AN : seulement les modes réels
// « Unternehmen » et « Karte und Abhängigkeiten » (si zwilling_reel AN) ; les parties copie (Szenarien, bandeau Übung,
// modèles fictifs) restent masquées ; zwilling_reel AUS → rien, comme hotfix7.
//   ① echte AN + reel AN + plan lu, toutes les clés V2 AN, 6 profils : 0 trace de la copie, vue réelle, 2 boutons seulement
//   ② echte AN + reel AN, plan pas chargé : « nicht gelesen », 0 trace
//   ③ echte AN + reel AUS : rien rendu
//   ④ echte AUS : le rendu montre l'exercice (22.12 : la comparaison à l'octet avec la base figée 7b38b5827d est retirée)
//   ⑤ source : le mode « szenarien » ne peut pas s'afficher sous echte AN
// TZ : UTC et Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2Modi } from "../V2Zwilling.jsx";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechteLokal1219.js";   // I166f : copie sans paie (I160h) — _rechte.js atteint lohnKontoProfile.js et lève sous paie-garde.wache
import { _laufLeeren } from "../../../anschluss/echt.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";

const WURZEL = process.cwd();
const DOSSIER = path.join(WURZEL, "src/modules/v2/ansicht/zwilling/__tests__/__fixtures__/modi-aus-octet-7b38b5827d");
const KARTE = JSON.parse(fs.readFileSync(path.join(DOSSIER, "karte.json"), "utf8"));
const ECHT = "concept:v2_echte_daten_1217";
const REEL = "concept:v2_zwilling_reel_1219";
const karte = ({ echt, reel }) => { const k = {}; for (const s of KARTE) k[s] = "an"; k[ECHT] = echt ? "an" : "aus"; k[REEL] = reel ? "an" : "aus"; schalterLeserSetzen(() => k); };
const SPUR = /erfunden|Kopie|Übung|Baustellen? [ABC](?![\p{L}\d])|v2·36cd|data-v2-erfunden/u;
const PROFILE = ["chefin", "einsatzleiter", "teamleiter", "verwaltung", "disposition", "fuhrpark"];
const knoepfe = (html) => [...html.matchAll(/data-modus-wahl="([a-z]+)"/g)].map((m) => m[1]);

beforeEach(() => { _laufLeeren(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-15T09:00:00Z")); });
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); _appStandLeeren(); vi.useRealTimers(); });

describe("① echte AN + zwilling_reel AN + plan lu : la vue réelle, rien de la copie", () => {
  it("la carte figée contient les clés en jeu", () => { for (const k of [ECHT, REEL, "concept:v2_ecran_modi_1218", "concept:v2_ecran_szenarien_1218"]) expect(KARTE).toContain(k); });
  it.each(PROFILE)("%s", (p) => {
    alsProfil(p); karte({ echt: true, reel: true }); appStandMelden(echtStand());
    const html = r(h(V2Modi));
    expect(html).toContain('data-anker="v2.modi"');
    expect(html).not.toMatch(SPUR);
    expect(knoepfe(html)).toEqual(["unternehmen", "karte"]);
    expect(html).toMatch(/data-modus="unternehmen" data-echt="(|verweigert)"/);
  });
});

describe("② echte AN + zwilling_reel AN, plan pas chargé", () => {
  it("« nicht gelesen », 0 trace", () => {
    alsProfil("chefin"); karte({ echt: true, reel: true });
    const html = r(h(V2Modi));
    expect(html).toContain('data-echt="nicht-gelesen"');
    expect(html).not.toMatch(SPUR);
  });
});

describe("③ echte AN + zwilling_reel AUS : rien (hotfix7)", () => {
  it("rendu vide", () => {
    alsProfil("chefin"); karte({ echt: true, reel: false }); appStandMelden(echtStand());
    expect(r(h(V2Modi))).toBe("");
  });
});

describe("④ echte AUS", () => {
  // 22.12 (C2-GARDES-RETRAIT-4, point 2) : la comparaison à l'octet avec la base figée 7b38b5827d est retirée (elle bloquait toute évolution voulue).
  it("le rendu AUS montre bien l'exercice (preuve que ① masque quelque chose)", () => {
    karte({ echt: false, reel: false });
    expect(r(h(V2Modi))).toContain("data-v2-erfunden");
  });
});

describe("⑤ source : le mode « szenarien » est fermé sous echte AN", () => {
  it("garde sur la liste des boutons et sur le rendu du mode", () => {
    const q = fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx"), "utf8");
    expect(q).toMatch(/const sichtbar = kopieGesperrt\(\) \? MODI\.filter\(\(x\) => x\.id === "unternehmen" \|\| x\.id === "karte" \|\| \(org && x\.id === "organisation"\)\) : MODI;/);   // c3 V2-PROFILE15 : « organisation » seulement sous org (clé concept:v2_profile15_ecran_1220 AN + echte AN + profil du bureau) ; « szenarien » reste fermé
    expect(q).toMatch(/const org = kopieGesperrt\(\) && v2Profile15EcranAn\(\) && organisationErlaubt\(\);/);
    expect(q).toMatch(/\{sichtbar\.map\(\(x\) => <button/);
    expect(q).toMatch(/\{modus === "szenarien" && !kopieGesperrt\(\) \?/);
    expect(q).toMatch(/if \(kopieGesperrt\(\) && !v2ZwillingReelAn\(\)\) return null;/);
  });
});
