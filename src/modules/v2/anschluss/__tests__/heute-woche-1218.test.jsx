// ============================================================
//  V2-MZ · LOT C · E (E1-396, concept 10.7 « Chargement ») — Mein Zwilling (« heute ») pendant que le Wochenplan montre une
//  autre semaine : jamais les verdicts de l'autre semaine sous « heute » ; la semaine de heute chargée → calcul sur elle ;
//  pas chargée → la dernière valeur datée si le contexte est identique (même jour, même lecteur), sinon « nicht gelesen ».
//  Clé concept:v2_warum_1218 AUS → le chemin d'avant (la semaine montrée).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
// I163j (C2-WACHE-TRANSITIF, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_ECRAN_MZ } from "../../ansicht/mz/schalter.js";
import { V2_WARUM } from "../../ansicht/warum/schalter.js";
import { V2_ECHTE_DATEN } from "../schalter.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { echteVerdikte, _laufLeeren } from "../echt.js";
import { heuteStand, heuteVerdikte, letzter, standText, FEHLT_TEXT } from "../heuteDatiert.js";
import { aktuellerLeser } from "../sicht.js";
import { V2MeinZwilling } from "../../ansicht/mz/V2MeinZwilling.jsx";
import { echtStand, echtWoche } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "80b7e6fb5a";   // reprise/pose-1217-l au départ du Lot C
const amBasis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); _appStandLeeren(); _laufLeeren(); });

const HEUTE = "2026-12-16";   // mercredi de KW51
const w52 = () => ({ ...echtWoche(), tag: "KW52-2026", monday: "2026-12-21T11:00:00.000Z" });
const beide = () => { const s = echtStand(); const b = w52(); return { ...s, weeks: [s.weeks[0], b], week: b }; };   // le plan montre KW52
const nur52 = () => { const s = echtStand(); const b = w52(); return { ...s, weeks: [b], week: b }; };              // KW51 plus chargée
const ids = (s, heute = HEUTE) => echteVerdikte(s, { heute }).map((v) => v.id);
const MIN = Date.UTC(2026, 11, 16, 20, 0) / 60000;   // Mi 16.12. 21:00 à Berlin
const AN = { [V2_ECRAN_MZ]: "an", [V2_ECHTE_DATEN]: "an" };
const mz = () => r(h(V2MeinZwilling, { profile: ["einsatzleiter"], daten: { heute: HEUTE }, jetzt: 0 }));

describe("① la règle (pure)", () => {
  it("gleich : la semaine montrée contient heute → l'état tel quel (même objet)", () => {
    const s = echtStand();
    expect(heuteStand(s, HEUTE)).toMatchObject({ art: "gleich", stand: s, von: "2026-12-14" });
  });
  it("heute : le plan montre KW52, KW51 est chargée → l'état sur KW51 (même objet à chaque appel)", () => {
    const s = beide();
    const a = heuteStand(s, HEUTE), b = heuteStand(s, HEUTE);
    expect(a.art).toBe("heute");
    expect(a.von).toBe("2026-12-14");
    expect(a.stand.week).toBe(s.weeks[0]);
    expect(a.stand).toBe(b.stand);
    expect(s.week).toBe(s.weeks[1]);   // l'état de l'app n'est pas touché
  });
  it("fehlt : KW51 pas chargée ; ohne : pas d'état ou pas de jour", () => {
    expect(heuteStand(nur52(), HEUTE).art).toBe("fehlt");
    expect(heuteStand(null, HEUTE).art).toBe("ohne");
    expect(heuteStand(echtStand(), "").art).toBe("ohne");
  });
  it("la dernière valeur datée : même lecteur et même jour seulement ; autre semaine jamais réétiquetée", () => {
    const L = {}, L2 = {};
    const rechnen = (s) => ids(s);
    const a = heuteVerdikte(beide(), HEUTE, L, rechnen, { am: MIN });
    expect(a.art).toBe("heute");
    expect(a.daten).toEqual(ids(echtStand()));
    expect(a.daten.some((id) => ids(nur52()).includes(id))).toBe(false);
    const b = heuteVerdikte(nur52(), HEUTE, L, rechnen);
    expect(b.art).toBe("behalten");
    expect(b.daten).toEqual(a.daten);
    expect(b.grund).toContain(`Letzter gelesener Stand von heute (${standText(MIN)})`);
    expect(heuteVerdikte(nur52(), HEUTE, L2, rechnen)).toEqual({ daten: [], grund: FEHLT_TEXT, art: "fehlt" });   // autre lecteur
    expect(heuteVerdikte(nur52(), "2026-12-17", L, rechnen)).toEqual({ daten: [], grund: FEHLT_TEXT, art: "fehlt" });   // autre jour
    expect(letzter(L, HEUTE).am).toBe(MIN);
  });
  it("standText : heure de Berlin ; minute inconnue : « Zeit nicht gemessen »", () => {
    expect(standText(MIN)).toBe("Mi 16.12., 21:00");
    expect(standText(null)).toBe("Zeit nicht gemessen");
  });
});

describe("② Mein Zwilling, données réelles", () => {
  it("clé warum AUS : le chemin d'avant (la semaine montrée par le plan)", () => {
    karte(AN); alsProfil("einsatzleiter");
    const s = beide();
    appStandMelden(s, { an: () => true });
    const html = mz();
    const gezeigt = echteVerdikte(s, { heute: HEUTE }).filter((v) => v.zustand !== "bereit").map((v) => v.id);
    expect(gezeigt.length).toBeGreaterThan(0);
    for (const id of gezeigt) expect(html).toContain(`data-verdikt-id="${id}"`);
  });
  it("clé warum AN, plan sur KW52, KW51 chargée : les verdicts de KW51 sous « heute », aucun de KW52", () => {
    karte({ ...AN, [V2_WARUM]: "an" }); alsProfil("einsatzleiter");
    const s = beide();
    appStandMelden(s, { an: () => true });
    const html = mz();
    const k51 = echteVerdikte(echtStand(), { heute: HEUTE }).filter((v) => v.zustand !== "bereit").map((v) => v.id);
    expect(k51.length).toBeGreaterThan(0);
    for (const id of k51) expect(html).toContain(`data-verdikt-id="${id}"`);
    for (const id of ids(s)) if (!k51.includes(id)) expect(html).not.toContain(`data-verdikt-id="${id}"`);
  });
  it("clé warum AN, KW51 plus chargée : la dernière valeur datée (même lecteur), dite à relire", () => {
    karte({ ...AN, [V2_WARUM]: "an" }); alsProfil("einsatzleiter");
    appStandMelden(echtStand(), { an: () => true });
    const L = aktuellerLeser();
    const vorher = mz();
    const k51 = [...vorher.matchAll(/data-verdikt-id="([^"]+)"/g)].map((m) => m[1]);
    expect(k51.length).toBeGreaterThan(0);
    appStandMelden(nur52(), { an: () => true });
    expect(aktuellerLeser()).toBe(L);
    const html = mz();
    for (const id of k51) expect(html).toContain(`data-verdikt-id="${id}"`);
    expect(html).toMatch(/Letzter gelesener Stand von heute \(\w\w \d\d\.\d\d\., \d\d:\d\d\)/);
    expect(html).toContain("Erneut prüfen");
    for (const id of ids(nur52())) expect(html).not.toContain(`data-verdikt-id="${id}"`);
  });
  it("clé warum AN, KW51 jamais lue par ce lecteur : « nicht gelesen », aucun verdict d'une autre semaine", () => {
    karte({ ...AN, [V2_WARUM]: "an" }); alsProfil("einsatzleiter");
    appStandMelden(nur52(), { an: () => true });
    const html = mz();
    expect(html).toContain("Die Woche von heute ist gerade nicht geladen");
    expect(html).not.toMatch(/data-verdikt-id="/);
  });
});

describe("③ hôtes : lignes existantes complétées", () => {
  it("EchtAnsicht.jsx et V2MeinZwilling.jsx : même nombre de lignes que la base", () => {
    for (const p of ["src/modules/v2/anschluss/EchtAnsicht.jsx", "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx"]) expect(lies(p).split("\n").length, p).toBe(amBasis(p).split("\n").length);
  });
  it("heuteDatiert.js : aucun stockage, aucune écriture, aucune paie ; inscrit à la porte (LAUF_LESER)", () => {
    const s = lies("src/modules/v2/anschluss/heuteDatiert.js");
    expect(s).not.toMatch(/localStorage|sessionStorage|indexedDB|supabase|fetch\(|\/lohn|lohn\.js|woche\.js/i);
    expect(lies("src/modules/v2/anschluss/sicht.js")).toMatch(/LAUF_LESER = Object\.freeze\(\[[^\]]*"heuteDatiert\.js"/);
  });
});
