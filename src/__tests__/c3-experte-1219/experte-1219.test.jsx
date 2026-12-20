// ============================================================
//  BANC K-EXPERTE (compte 3, 19.12.2026) — concept:v2_experte_1219, « Wie gerechnet » sous un verdict réel (concept §10.7 l. 822).
//   ① la clé : seulement "an", et seulement avec concept:v2_echte_daten_1217 AN ;
//   ② AUS = EchtWochenplan à l'octet : rendu AUS calculé DANS ce test (clé absente / "aus" / "AN" / "" / echte AUS) ; et AN
//      privé du seul volet <details data-v2-experte> = AUS, au même instant ;
//   ③ le contenu : versions, règles, lectures, objets — aucun id, aucun nom, aucune empreinte, aucun montant, aucun motif ;
//      dates TT.MM.JJJJ, « Std. » ; non lu → « Wie gerechnet: nicht gelesen » ; source sans droit → « nicht erlaubt », sans heure ;
//   ④ les sources : pas de lookbehind, pas de px, pas de <select>, hôte non épinglé, aucun import du Planspiel ni de la vue MA ;
//   ⑤ la fiche et la ligne du plan.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2_ECHTE_DATEN } from "../../modules/v2/anschluss/schalter.js";
import { appStandMelden, appStandZeiten, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { EchtWochenplan } from "../../modules/v2/anschluss/EchtAnsicht.jsx";
import { lauf, echteVerdikte, funktionR2 } from "../../modules/v2/anschluss/echt.js";
import { echtStand, PERSONEN } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { V2_WARUM } from "../../modules/v2/ansicht/warum/schalter.js";
import { FALL_PARAM } from "../../modules/v2/ansicht/warum/adresse.js";
import { fallLink } from "../../modules/v2/ansicht/warum/modell.js";
import { V2_EXPERTE, v2ExperteAn } from "../../modules/v2/ansicht/experte/schalter.js";
import { expertenSicht, zeitText, alterText } from "../../modules/v2/ansicht/experte/modell.js";
import { Experte } from "../../modules/v2/ansicht/experte/Experte.jsx";
import { SCHLUESSEL } from "../../modules/v2/pilot/plan.js";

const WURZEL = path.resolve(__dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
const VORHER = globalThis.window;
const fenster = (search = "") => ({ location: { origin: "https://app.example", pathname: "/", search, href: `https://app.example/${search}` }, history: { state: null, replaceState: () => {} } });
const text = (html) => html.replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
const ALLES = { darf: { plan: true, fuhrpark: true, unterkunft: true, material: true, verwaltung: true, antraege: true } };
const JETZT = 29_000_000;   // une minute epoch fixe (≈ 20.02.2025) : le modèle n'a pas d'horloge
const UHR = JETZT - 12;      // lecture il y a 12 min

beforeEach(() => { _appStandLeeren(); alsProfil("einsatzleiter"); });
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); rechteLeeren(); if (VORHER === undefined) delete globalThis.window; else globalThis.window = VORHER; });

/** Le Wochenplan réel, verdict `ziel` ouvert par ?v2fall= (concept:v2_warum_1218), avec la carte `k` en plus. */
function wochenplan(k) {
  const s = structuredClone(echtStand());
  appStandMelden(s, { an: () => true });
  const ziel = echteVerdikte(s, { heute: "2026-12-16" })[0];
  globalThis.window = fenster(`?${FALL_PARAM}=${encodeURIComponent(fallLink(ziel))}`);
  karte({ [V2_ECHTE_DATEN]: "an", [V2_WARUM]: "an", ...k });
  return r(h(EchtWochenplan));
}
const OHNE = (html) => html.replace(/<details data-v2-experte="">[\s\S]*?<\/details>/g, "");

describe("① la clé", () => {
  it("seulement \"an\" ; et seulement avec echte_daten AN", () => {
    for (const w of [undefined, "aus", "AN", "", "1", true]) {
      karte({ [V2_ECHTE_DATEN]: "an", ...(w === undefined ? {} : { [V2_EXPERTE]: w }) });
      expect(v2ExperteAn(), String(w)).toBe(false);
    }
    karte({ [V2_EXPERTE]: "an" });
    expect(v2ExperteAn()).toBe(false);
    karte({ [V2_EXPERTE]: "an", [V2_ECHTE_DATEN]: "aus" });
    expect(v2ExperteAn()).toBe(false);
    karte({ [V2_EXPERTE]: "an", [V2_ECHTE_DATEN]: "an" });
    expect(v2ExperteAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("karte kaputt"); });
    expect(v2ExperteAn()).toBe(false);
  });
});

describe("② AUS = l'écran d'avant, à l'octet (calculé dans ce test)", () => {
  it("clé absente / aus / AN / \"\" : même rendu ; aucun volet", () => {
    const aus = wochenplan({});
    expect(aus).toContain("data-warum=");   // le verdict est bien ouvert : la place du volet existe
    expect(aus).not.toContain("data-v2-experte");
    for (const w of ["aus", "AN", "", "true"]) expect(wochenplan({ [V2_EXPERTE]: w }), w).toBe(aus);
  });
  it("AN : exactement un volet « Wie gerechnet », fermé ; AN sans ce volet = AUS", () => {
    const aus = wochenplan({});
    const an = wochenplan({ [V2_EXPERTE]: "an" });
    expect(an).not.toBe(aus);
    expect(an.match(/data-v2-experte/g)).toHaveLength(1);
    expect(an).toMatch(/<details data-v2-experte=""><summary>Wie gerechnet<\/summary>/);
    expect(OHNE(an)).toBe(aus);
  });
  it("echte_daten AUS : la clé seule ne rend rien", () => {
    const s = structuredClone(echtStand());
    appStandMelden(s, { an: () => true });
    karte({ [V2_ECHTE_DATEN]: "aus", [V2_WARUM]: "an" });
    const aus = r(h(EchtWochenplan));
    karte({ [V2_ECHTE_DATEN]: "aus", [V2_WARUM]: "an", [V2_EXPERTE]: "an" });
    expect(r(h(EchtWochenplan))).toBe(aus);
  });
});

/** le résultat lu et la première Schicht. */
function gelesen() {
  const s = structuredClone(echtStand());
  appStandMelden(s, { an: () => true, jetzt: () => UHR });
  const l = lauf(s, { heute: "2026-12-16" });
  return { l, id: l.a.eingabe.bedarfe[0].engagementId, zeiten: appStandZeiten() };
}
const alleZeilen = (x) => x.teile.flatMap((t) => [t.titel, ...t.zeilen]).join("\n");

describe("③ le contenu", () => {
  it("quatre parties ; versions datées TT.MM.JJJJ hh:mm ; âge « vor 12 Min. » ; règles ; nombres", () => {
    const { l, id, zeiten } = gelesen();
    const x = expertenSicht(l, id, { zeiten, jetzt: JETZT, L: ALLES, funktion: funktionR2 });
    expect(x.gelesen).toBe(true);
    expect(x.teile.map((t) => t.titel)).toEqual(["Fassungen", "Lesezeiten", "Regeln", "Gerechnet mit"]);
    const f = x.teile[0].zeilen;
    expect(f[0]).toBe("Woche 14.12.2026 – 20.12.2026");
    expect(f).toContain(`Wochenplan: gelesen · Fassung vom ${zeitText(UHR)}`);
    expect(zeitText(UHR)).toMatch(/^\d{2}\.\d{2}\.\d{4} \d{2}:\d{2}$/);
    expect(x.teile[1].zeilen).toContain("Wochenplan: gelesen vor 12 Min.");
    const rg = x.teile[2].zeilen;
    expect(rg[0]).toBe("Ruhezeit zwischen zwei Schichten derselben Person: 11 Std.");
    expect(rg).toContain("Abwesenheiten: nur ob jemand abwesend ist, nie warum");
    const o = x.teile[3].zeilen;
    expect(o[0]).toBe("Posten der Schicht: 2 (1 × 100 SI, 1 × 150 SA)");
    expect(o[1]).toMatch(/^Personen gelesen: \d+ · auf dieser Schicht eingeplant: \d+$/);
    expect(o[2]).toMatch(/^Geprüft: Personal/);
  });
  it("aucun id, aucun nom, aucune empreinte, aucun montant, aucun motif ; aucune date sans année", () => {
    const { l, zeiten } = gelesen();
    for (const b of l.a.eingabe.bedarfe) {
      const t = alleZeilen(expertenSicht(l, b.engagementId, { zeiten, jetzt: JETZT, L: ALLES, funktion: funktionR2 }));
      expect(t).not.toContain("KW51-2026");
      expect(t).not.toContain(b.engagementId);
      expect(t).not.toMatch(/fp-|v2-[0-9a-f]{6}|[0-9a-f]{8}-[0-9a-f]{4}-/i);
      for (const [name, rid] of PERSONEN) { expect(t).not.toContain(name); expect(t).not.toMatch(new RegExp(`\\b${rid}\\b`)); }
      expect(t).not.toMatch(/€|EUR|Lohn|Urlaub|Krank|krank/);
      expect(t).not.toMatch(/\d{1,2}\.\d{1,2}\.(\D|$)/);   // jamais « 14.12. » sans l'année
      expect(t).not.toMatch(/\bh\b|Stunden\b/);            // « Std. »
    }
  });
  it("source sans droit : « nicht erlaubt », sans heure ni âge", () => {
    const { l, id, zeiten } = gelesen();
    const x = expertenSicht(l, id, { zeiten, jetzt: JETZT, L: { darf: { plan: true } }, funktion: funktionR2 });
    const f = x.teile[0].zeilen;
    expect(f).toContain("Wochenplan: gelesen · Fassung vom " + zeitText(UHR));
    expect(f).toContain("Fahrzeuge: nicht erlaubt");
    expect(x.teile[1].zeilen.join("\n")).not.toContain("Fahrzeuge");
  });
  it("non lu → « Wie gerechnet: nicht gelesen » (rien d'inventé) ; Schicht inconnue de même", () => {
    expect(expertenSicht(null, "x")).toEqual({ gelesen: false, text: "Wie gerechnet: nicht gelesen" });
    expect(expertenSicht({ gelesen: false }, "x").text).toBe("Wie gerechnet: nicht gelesen");
    const { l } = gelesen();
    expect(expertenSicht(l, "gibt-es-nicht").gelesen).toBe(false);
    expect(r(h(Experte, { l: null, engagementId: "x" }))).toBe('<p class="v2e-leise" data-v2-experte="">Wie gerechnet: nicht gelesen</p>');
  });
  it("sans heure de lecture : « Lesezeit nicht erfasst » ; alterText", () => {
    const { l, id } = gelesen();
    const x = expertenSicht(l, id, { zeiten: {}, jetzt: JETZT, L: ALLES, funktion: funktionR2 });
    expect(x.teile[0].zeilen.join("\n")).toContain("Lesezeit nicht erfasst");
    expect([alterText(12), alterText(180), alterText(3 * 1440), alterText(-1), alterText(NaN)]).toEqual(["vor 12 Min.", "vor 3 Std.", "vor 3 Tagen", "", ""]);
  });
  it("le volet ouvert : quatre blocs, texte sans id ni nom", () => {
    const { l, id, zeiten } = gelesen();
    const html = r(h(Experte, { l, engagementId: id, zeiten, jetzt: JETZT, L: ALLES, funktion: funktionR2, offen: true }));
    expect(html.match(/class="v2e-block"/g)).toHaveLength(4);
    expect(html).toContain("<details data-v2-experte=\"\" open=\"\">");
    const t = text(html);
    expect(t).not.toContain("KW51-2026");
    for (const [name] of PERSONEN) expect(t).not.toContain(name);
  });
});

const QUELLEN = ["src/modules/v2/ansicht/experte/schalter.js", "src/modules/v2/ansicht/experte/modell.js", "src/modules/v2/ansicht/experte/Experte.jsx"];
describe("④ les sources", () => {
  it("pas de lookbehind, pas de px (sauf 1px), pas de <select>, aucun style inline, aucun import Planspiel / vue MA / paie", () => {
    for (const p of QUELLEN) {
      const s = lies(p);
      expect(s, p).not.toMatch(/\(\?<[=!]/);
      expect(s.replace(/\b1px\b/g, ""), p).not.toMatch(/\d+px/);
      expect(s, p).not.toMatch(/<select|style=\{/);
      expect(s, p).not.toMatch(/planspiel|Planspiel|MeinZwilling|ZwillingModulBand|lohn|Lohn|supabase/);
    }
  });
  it("hôte : EchtAnsicht.jsx seul importe le volet ; le rendu passe par v2ExperteAn()", () => {
    const host = lies("src/modules/v2/anschluss/EchtAnsicht.jsx");
    expect(host).toMatch(/\{v2ExperteAn\(\) \? <Experte l=\{lauf\(stand, \{ heute: heuteIso\(\) \}\)\}/);
    expect(host.match(/<Experte /g)).toHaveLength(1);
  });
});

describe("⑤ fiche et plan", () => {
  it("fiche complète ; une ligne dans plan.js", () => {
    const f = lies("docs/schalter/concept-v2-experte-1219.md");
    expect(f.startsWith("# `concept:v2_experte_1219` — ")).toBe(true);
    for (const m of ["**Profil**", "**Rückweg**", "**Standardwerte**", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(m);
    expect(SCHLUESSEL.filter((z) => z.key === V2_EXPERTE)).toHaveLength(1);
  });
});
