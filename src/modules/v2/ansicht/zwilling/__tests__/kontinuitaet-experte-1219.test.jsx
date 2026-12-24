// ============================================================
//  C2-KONTINUITAET-EXPERTE (compte 2, lot F38 = P-D de docs/plan-1217/audit/AUDIT-09-10.md, 19.12.2026) —
//  clé concept:v2_kontinuitaet_experte_1219 :
//   ① AUS (absente, « aus », « AN », « true », « », « ein ») : Steuerung, Szenarien, Modi, Strategie et Büro à l'octet, même
//     avec ?v2zfrage / ?v2zmodus dans l'adresse (elle n'est pas lue) ; rien n'est écrit dans l'adresse ;
//   ② concept 10.1 : la question et le mode reviennent par l'adresse ; valeur inconnue ignorée ; les autres paramètres restent ;
//   ③ concept 10.6 : la recherche couvre tous les réglages (onglets présents, quatre choix, pupitre, questions) ;
//   ④ concept 10.3 / 10.7 mode expert : versions, règles, lecture et délai, objets du calcul ;
//   ⑤ concept 10.7 données concurrentes : Büro et Strategie, deux lectures comparées, ce qui reste valable ;
//   ⑥ règles : rem/1px, aucun <select>, une seule lecture serveur, aucune écriture.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_STEUERUNG, V2_ECRAN_SZENARIEN, V2_ECRAN_MODI, V2_ZWILLING_SUITE, V2_ZWILLING_ECHT, V2_AUDIT_ZWILLING } from "../schalter.js";
import { V2Steuerung, V2Szenarien, V2Modi, StrategieEcht } from "../V2Zwilling.jsx";
import { BueroEcht } from "../BueroEcht.jsx";
import { steuerungWahl, fragenListe, fragenMitAudit, FRAGEN, MODI } from "../modell.js";
import { V2_KONTINUITAET, v2KontinuitaetAn, FRAGE_PARAM, MODUS_PARAM, wertAusSuche, startAusAdresse, adresseMerken, einstellungenKatalog,
  einstellungenSuchen, fachBild, FACH, leseAlter, bueroUnterschied, bueroObjekte, strategieUnterschied, strategieObjekte, zwillingSchluessel } from "../kontinuitaet.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const ALT_WINDOW = globalThis.window;
afterEach(() => { schalterLeserSetzen(null); if (ALT_WINDOW === undefined) delete globalThis.window; else globalThis.window = ALT_WINDOW; });

const BASIS = { [V2_ECRAN_STEUERUNG]: "an", [V2_ECRAN_SZENARIEN]: "an", [V2_ECRAN_MODI]: "an", [V2_ZWILLING_SUITE]: "an", [V2_ZWILLING_ECHT]: "an", [V2_AUDIT_ZWILLING]: "an" };
const TABS = [["ziele", "Ziele"], ["glieder", "Glieder"], ["fristen", "Fristen"], ["szenarien", "Szenarien"], ["vergleich", "Vergleich"], ["autonomie", "Selbstständigkeit"], ["schwellen", "Schwellen"], ["uebersicht", "Übersicht"], ["verlauf", "Verlauf"], ["einstellen", "Einstellen"], ["planspiel", "Digitaler Zwilling"]];

/** Une fausse fenêtre : location + history.replaceState qui réécrit l'adresse (aucun rechargement). */
function fenster(href = "https://app.test/zwilling?tab=1#oben") {
  const f = { schreiben: [], history: { state: { s: 1 }, replaceState(st, _t, url) { f.schreiben.push(url); f.location = loc(new URL(url, f.location.href).href); } } };
  const loc = (u) => { const x = new URL(u); return { href: x.href, origin: x.origin, pathname: x.pathname, search: x.search, hash: x.hash }; };
  f.location = loc(href);
  return f;
}
const STAND = { weeks: [{ monday: "2026-12-14", rows: [] }], sd: null, verf: null };
const alle = () => [r(h(V2Steuerung, { tabs: TABS, zuTab: () => {} })), r(h(V2Szenarien)), r(h(V2Modi)), r(h(StrategieEcht, { stand: STAND, heute: "2026-12-16" })),
  r(h(BueroEcht, { porten: { lesen: () => new Promise(() => {}) } }))].join("\n");

describe("① clé AUS : à l'octet, l'adresse n'est ni lue ni écrite", () => {
  it.each([[undefined], ["aus"], ["AN"], ["true"], [""], ["ein"]])("valeur %s = clé absente", (v) => {
    globalThis.window = fenster();
    schalterLeserSetzen(() => BASIS);
    const ohne = alle();
    globalThis.window = fenster(`https://app.test/zwilling?${FRAGE_PARAM}=neu&${MODUS_PARAM}=karte`);
    schalterLeserSetzen(() => (v === undefined ? BASIS : { ...BASIS, [V2_KONTINUITAET]: v }));
    expect(v2KontinuitaetAn()).toBe(false);
    expect(alle()).toBe(ohne);
    expect(adresseMerken(FRAGE_PARAM, "ziel", globalThis.window)).toBe(false);
    expect(globalThis.window.schreiben).toEqual([]);
  });
  it("sans aucune clé V2 : rien du tout, même avec la clé du lot seule", () => {
    schalterLeserSetzen(() => ({ [V2_KONTINUITAET]: "an" }));
    expect(r(h(V2Steuerung, { tabs: TABS }))).toBe("");
    expect(r(h(V2Szenarien))).toBe("");
    expect(r(h(V2Modi))).toBe("");
  });
});

describe("② concept 10.1 : le retour restitue la question et le mode", () => {
  const AN = () => schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
  it("wertAusSuche : seulement une valeur connue", () => {
    const ids = FRAGEN.map((f) => f.id);
    expect(wertAusSuche("?v2zfrage=neu&x=1", FRAGE_PARAM, ids)).toBe("neu");
    expect(wertAusSuche("v2zfrage=neu", FRAGE_PARAM, ids)).toBe("neu");
    expect(wertAusSuche("?v2zfrage=%3Cscript%3E", FRAGE_PARAM, ids)).toBe(null);
    expect(wertAusSuche("", FRAGE_PARAM, ids)).toBe(null);
    expect(wertAusSuche(null, FRAGE_PARAM, null)).toBe(null);
  });
  it("adresseMerken : pose, remplace, retire ; garde les autres paramètres et le #, l'état de l'historique", () => {
    AN();
    const f = fenster();
    expect(adresseMerken(FRAGE_PARAM, "neu", f)).toBe(true);
    expect(f.location.search).toBe("?tab=1&v2zfrage=neu");
    expect(f.location.hash).toBe("#oben");
    expect(adresseMerken(FRAGE_PARAM, "neu", f)).toBe(false);          // déjà là : pas d'écriture
    expect(adresseMerken(MODUS_PARAM, "karte", f)).toBe(true);
    expect(adresseMerken(FRAGE_PARAM, null, f)).toBe(true);
    expect(f.location.search).toBe("?tab=1&v2zmodus=karte");
    expect(adresseMerken(FRAGE_PARAM, null, f)).toBe(false);
    expect(f.schreiben.length).toBe(3);
    expect(adresseMerken(FRAGE_PARAM, "x", { location: f.location })).toBe(false);   // sans history : rien, ne lève pas
    expect(startAusAdresse(MODUS_PARAM, MODI.map((x) => x.id), f)).toBe("karte");
    expect(startAusAdresse(MODUS_PARAM, MODI.map((x) => x.id), null)).toBe(null);
  });
  it("Szenarien rouvert avec ?v2zfrage=neu : la réponse « neue Baustelle » est déjà ouverte, le bouton est pressé", () => {
    AN();
    globalThis.window = fenster(`https://app.test/z?${FRAGE_PARAM}=neu`);
    const html = r(h(V2Szenarien));
    expect(html).toContain('data-anker="v2.szenarien.neu"');
    expect(html).toMatch(/aria-pressed="true" data-frage="neu"/);
    expect(html).toContain('data-fachleute="neu"');
    globalThis.window = fenster(`https://app.test/z?${FRAGE_PARAM}=plaene`);
    expect(r(h(V2Szenarien))).toContain('data-anker="v2.szenarien.plaene"');
    globalThis.window = fenster(`https://app.test/z?${FRAGE_PARAM}=gibtsnicht`);
    expect(r(h(V2Szenarien))).not.toMatch(/aria-pressed="true"/);
  });
  it("Digitaler Zwilling rouvert avec ?v2zmodus=karte : le mode Karte, pas Unternehmen", () => {
    AN();
    globalThis.window = fenster(`https://app.test/z?${MODUS_PARAM}=karte`);
    const html = r(h(V2Modi));
    expect(html).toContain('data-modus="karte"');
    expect(html).not.toContain('data-modus="unternehmen"');
    expect(html).toContain('data-fachleute="modus-karte"');
    globalThis.window = fenster(`https://app.test/z?${MODUS_PARAM}=szenarien&${FRAGE_PARAM}=neu`);
    const z = r(h(V2Modi));
    expect(z).toContain('data-anker="v2.szenarien.neu"');
  });
});

describe("③ concept 10.6 : chercher dans tous les réglages de la Zwilling-Steuerung", () => {
  const kat = () => einstellungenKatalog(TABS, steuerungWahl(TABS), fragenMitAudit(fragenListe(true), true));
  it("le catalogue : chaque onglet présent, le pupitre, chaque question Szenarien", () => {
    const k = kat();
    expect(k.filter((e) => e.art === "reiter").map((e) => e.tab)).toEqual(TABS.map(([t]) => t));
    expect(k.filter((e) => e.art === "pult").length).toBe(1);
    expect(k.filter((e) => e.art === "frage").length).toBe(9);
    expect(einstellungenKatalog(TABS.filter(([t]) => t !== "szenarien"), [], FRAGEN).some((e) => e.art === "frage")).toBe(false);
  });
  it("les mots trouvent l'onglet par son choix : Vertretung → Glieder et Einstellen ; Stufe → Selbstständigkeit et pupitre", () => {
    const k = kat();
    expect(einstellungenSuchen(k, "Vertretung").filter((e) => e.art === "reiter").map((e) => e.tab)).toEqual(["glieder", "einstellen"]);
    const stufe = einstellungenSuchen(k, "stufe").map((e) => e.id);
    expect(stufe).toContain("reiter:autonomie");
    expect(stufe).toContain("pult");
    expect(einstellungenSuchen(k, "selbststaendigkeit").map((e) => e.id)).toEqual(["reiter:autonomie"]);
    expect(einstellungenSuchen(k, "FRIST").map((e) => e.id)).toContain("reiter:fristen");
    expect(einstellungenSuchen(k, "baustelle neue").map((e) => e.id)).toEqual(["frage:neu"]);
    expect(einstellungenSuchen(k, "   ")).toEqual([]);
    expect(einstellungenSuchen(k, "zzzz")).toEqual([]);
  });
  it("l'écran : la recherche sous les quatre choix, un vrai champ de recherche, pas de <select>", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
    const html = r(h(V2Steuerung, { tabs: TABS, zuTab: () => {} }));
    expect(html).toContain('data-anker="v2.steuerung.suche"');
    expect(html).toContain('type="search"');
    expect(html).toContain("Alle Einstellungen durchsuchen");
    expect(html).not.toMatch(/<select/);
  });
});

describe("④ concept 10.3 / 10.7 : le volet « Für Fachleute »", () => {
  it("chaque question et chaque mode calculé a son volet : versions, règles, lecture, objets, Rechenkern", () => {
    for (const id of [...fragenMitAudit(fragenListe(true), true).map((f) => f.id), "modus-unternehmen", "modus-karte"]) {
      const b = fachBild(id, { schluessel: [["k", true]], jetzt: new Date("2026-12-19T09:30:00Z") });
      expect(b, id).not.toBe(null);
      expect(b.kern.length, id).toBeGreaterThan(0);
      expect(b.regeln.some((x) => x.includes("nicht gemessen")), id).toBe(true);
      expect(b.versionen).toEqual(["k: an"]);
    }
    expect(fachBild("gibtsnicht")).toBe(null);
    expect(Object.keys(FACH).length).toBe(11);
  });
  it("l'exercice : aucune lecture, l'heure du calcul (Berlin), les objets du ch. 09", () => {
    const b = fachBild("plaene", { jetzt: new Date("2026-12-19T09:30:00Z") });
    expect(b.lesen).toEqual(["Keine Lesung: Übung auf erfundenen Daten, im Browser gerechnet um 10:30."]);
    expect(b.objekte).toEqual(["Einsätze: A, B, C", "Personen: R-A, R-B, R-C, S1, S2", "Fahrzeuge: V-A, V-B (werkstatt), V-R", "Unterkünfte: H-C · 1 Platz",
      "Optionen: E-A, E-B, V-L, Bett-C", "Pläne: P0, P1, P2"]);
    expect(fachBild("neu").objekte.some((x) => x.startsWith("Optionen"))).toBe(false);
  });
  it("Büro : l'heure de lecture et son délai ; sans lecture « nicht gelesen » ; objets = compteurs, aucun titre ni nom", () => {
    const g = new Date("2026-12-19T09:00:00Z");
    expect(fachBild("buero", { gelesen: g, jetzt: new Date("2026-12-19T09:05:30Z") }).lesen).toEqual(["Gelesen um 10:00 · vor 5 Min."]);
    expect(fachBild("buero", { jetzt: g }).lesen).toEqual(["nicht gelesen"]);
    expect(fachBild("buero").objekte).toEqual(["nicht gelesen"]);
    expect(leseAlter(g, g)).toBe("gerade eben");
    expect(leseAlter(null, g)).toBe("nicht gelesen");
    const o = bueroObjekte({ profile: [{ profil: "a", konten: [{ id: "k1", name: "Name Geheim" }] }, { profil: "b", konten: [{ id: "k1" }, { id: "k2" }] }], offen: [{ id: 1, titel: "Titel Geheim" }] });
    expect(o).toEqual(["Offene Punkte: 1", "Profile: 2", "Konten: 2"]);
    expect(bueroObjekte({ fehler: true })).toEqual(["nicht gelesen"]);
  });
  it("Strategie : semaines lues, postes ouverts, fonctions, options", () => {
    const rr = { gelesen: true, abdeckung: { gelesen: [1], soll: [1, 2] }, stand: { offenePosten: 3 }, funktionen: ["R"], ergebnis: { optionen: [{ label: "Einstellung" }] } };
    expect(strategieObjekte(rr)).toEqual(["Wochen gelesen: 1 von 2", "Offene Posten im Plan: 3", "Funktionen: R", "Optionen: Einstellung"]);
    expect(strategieObjekte({ gelesen: false })).toEqual(["nicht gelesen"]);
  });
  it("la version : l'état des sept clés lues par les écrans du Zwilling", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
    const s = zwillingSchluessel();
    expect(s.length).toBe(7);
    expect(s.every(([, a]) => a === true)).toBe(true);
    schalterLeserSetzen(() => ({}));
    expect(zwillingSchluessel().every(([, a]) => a === false)).toBe(true);
  });
  it("à l'écran : replié (<details>), sous la réponse, après la question métier", () => {
    schalterLeserSetzen(() => ({ ...BASIS, [V2_KONTINUITAET]: "an" }));
    globalThis.window = fenster(`https://app.test/z?${FRAGE_PARAM}=plaene`);
    const html = r(h(V2Szenarien));
    expect(html).toMatch(/<details class="v2e-karte" data-anker="v2.fachleute" data-fachleute="plaene"><summary>Für Fachleute<\/summary>/);
    expect(html.indexOf('data-anker="v2.szenarien.plaene"')).toBeLessThan(html.indexOf('data-fachleute="plaene"'));
    expect(html).toContain("concept:v2_kontinuitaet_experte_1219: an");
  });
});

describe("⑤ concept 10.7 : données concurrentes — deux lectures comparées", () => {
  const PROFILE = [{ profil: "einsatzleiter", konten: [{ id: "k1", name: "Eins" }, { id: "k2", name: "Zwei" }], vertretung: "chefin" }, { profil: "chefin", konten: [{ id: "k5", name: "Fünf" }] }];
  const ALT = { profile: PROFILE, offen: [{ id: "f1", titel: "Ersatz einplanen", frist: "2026-12-21", profile: ["einsatzleiter"], inhaber: [] }, { id: "f2", titel: "Nachweis prüfen", frist: null, profile: ["chefin"], inhaber: [] }] };
  const NEU = { profile: PROFILE, offen: [{ id: "f1", titel: "Ersatz einplanen", frist: "2026-12-20", profile: ["einsatzleiter"], inhaber: [] }, { id: "f3", titel: "Fahrzeug melden", frist: "2026-12-22", profile: ["einsatzleiter"], inhaber: [] }] };
  it("Büro : nouveau, plus ouvert, échéance avancée ; inchangé compté", () => {
    const u = bueroUnterschied(ALT, NEU);
    expect(u.neu).toEqual(["Fahrzeug melden"]);
    expect(u.erledigt).toEqual(["Nachweis prüfen"]);
    expect(u.frist).toEqual([{ id: "f1", titel: "Ersatz einplanen", vorher: "2026-12-21", jetzt: "2026-12-20" }]);   // C2-CORRIGE-DELTA-N (D-3) : + l'id du fait
    expect(u.gleich).toBe(0);
    expect(u.leer).toBe(false);
    expect(u.gueltig).toBe(null);
  });
  it("Büro : pour l'absence choisie, ce qui garde sa place (les décisions restées valables)", () => {
    expect(bueroUnterschied(ALT, NEU, ["k1"]).gueltig).toEqual({ bleibt: 1, geaendert: 1 });   // f1 übernommen (k2) des deux côtés ; f3 nouveau
    expect(bueroUnterschied(ALT, ALT, ["k1", "k2"])).toMatchObject({ leer: true, gleich: 2, gueltig: { bleibt: 1, geaendert: 0 } });
  });
  it("Büro : une lecture manquante ou échouée → aucune comparaison inventée", () => {
    expect(bueroUnterschied(null, NEU)).toBe(null);
    expect(bueroUnterschied(ALT, { fehler: true })).toBe(null);
  });
  const R = (offen, min, wochen = 1) => ({ gelesen: true, abdeckung: { gelesen: Array(wochen).fill(0), soll: [0, 0] }, stand: { offenePosten: offen }, funktionen: ["R"],
    ergebnis: { basisText: `${offen} offen`, optionen: [{ id: "einstellung-1", label: "Einstellung", gewonnenMinuten: min }] } });
  it("Strategie : mêmes saisies, plan changé → ce qui a changé et l'option qui ne vaut plus", () => {
    const u = strategieUnterschied({ r: R(3, 480), eingabe: "x" }, { r: R(4, 600, 2), eingabe: "x" });
    expect(u.eingabe).toBe(false);
    expect(u.plan).toEqual(["Offene Posten: 3 → 4", "Wochen gelesen: 1 → 2", "Ohne Option: 3 offen → 4 offen"]);
    expect(u.optionen).toEqual([{ label: "Einstellung", vorher: 480, jetzt: 600, bleibt: false }]);
    expect(strategieUnterschied({ r: R(3, 480), eingabe: "x" }, { r: R(3, 480), eingabe: "x" })).toMatchObject({ leer: true });
  });
  it("Strategie : saisies changées → dit, pas comparé ; un calcul non lu → null", () => {
    expect(strategieUnterschied({ r: R(3, 480), eingabe: "x" }, { r: R(3, 480), eingabe: "y" })).toEqual({ eingabe: true });
    expect(strategieUnterschied(null, { r: R(3, 480), eingabe: "x" })).toBe(null);
    expect(strategieUnterschied({ r: { gelesen: false }, eingabe: "x" }, { r: R(3, 480), eingabe: "x" })).toBe(null);
  });
});

describe("⑥ règles des sources", () => {
  const d = "src/modules/v2/ansicht/zwilling";
  it("rem et 1px seulement, pas de <select>, Std. jamais h", () => {
    const src = ["Kontinuitaet.jsx", "kontinuitaet.js"].map((f) => lies(`${d}/${f}`)).join("\n");
    expect(src.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    expect(src).not.toMatch(/<select/);
    expect(src).not.toMatch(/\d+ h\b/);
  });
  it("aucune lecture serveur de plus, aucune écriture ; Büro garde sa seule lecture", () => {
    const src = ["Kontinuitaet.jsx", "kontinuitaet.js"].map((f) => lies(`${d}/${f}`)).join("\n");
    expect(src.split("searchParams.delete(").join("")).not.toMatch(/supabase|fetch\(|\.rpc\(|localStorage|\.insert\(|\.update\(|\.upsert\(|\.delete\(/);
    expect((lies(`${d}/BueroEcht.jsx`).match(/supabase\.rpc\(/g) || []).length).toBe(1);
  });
  it("les crochets dans les hôtes passent tous par la clé", () => {
    const v = lies(`${d}/V2Zwilling.jsx`), b = lies(`${d}/BueroEcht.jsx`);
    expect((v.match(/<EinstellungenSuche|<Fachleute|<StrategieUnterschied/g) || []).length).toBe(5);
    expect((v.match(/v2KontinuitaetAn\(\) \?|v2KontinuitaetAn\(\) &&|kont && /g) || []).length).toBe(4);
    expect((b.match(/kont \? <>|!audit && (um && )?kont \?/g) || []).length).toBe(4);   // 24.12 : le quatrième, la même suite passée à bueroAnsicht1224.jsx, sous la même clé
  });
});
