// ============================================================
//  V2-RECETTE · RALLUMAGE R0–R2 (19.12.2026, ordre COORD après hotfix7) — docs/plan-1217/RALLUMAGE-V2-1219.md.
//  Chaque écran des paquets R0, R1 et R2 avec TOUTES leurs clés AN, concept:v2_echte_daten_1217 AN et un LECTEUR RÉEL
//  (état de l'app déposé par appStandMelden, portes de lecture injectées comme dans l'app) :
//   ① R0 (moteurs sans écran) : aucun module du paquet n'importe une copie de démonstration (transitif) ;
//   ② R1 + R2, lecteur réel : le contenu lu est là, 0 trace de copie (« erfunden », « Kopie » mot entier,
//      « Baustelle A/B/C », l'id de copie v2·36cd) ;
//   ③ R1 + R2, lecteur en échec ou rien de déposé : « nicht gelesen », jamais la copie, jamais 0 ;
//   ④ Josan (concept:v2_assistent_1218, R2) sur l'état réel : 0 « Kopie » dans les réponses ;
//   ⑤ « aucun € » : un montant PIÉGÉ (4711 €) dans les données réelles ; hors GELD_PROFILE, 0 montant visible sur
//      chaque écran R0–R2 ; contre-épreuve : le profil Geld le voit là où l'écran le montre (le piège atteint l'écran).
//  Clés posées : R0 + R1 + R2 + echte_daten + les deux écrans hôtes (Lage, Dossier) + fix:v2_namen_verdikt_1219 +
//  fix:v2_geld_sicht_1218 (la règle d'argent existante). R3 reste AUS. DONNÉES INVENTÉES (_echtWelt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12 06:55) : la liste complète, appliquée AVANT toute lecture
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement as h } from "react";
import { zeichnen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../../anschluss/appStand.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../anschluss/__tests__/_rechte.js";
import { GELD_PROFILE } from "../../anschluss/sicht.js";
import { v2Antworten } from "../../anschluss/assistent.js";
import { V2LageKopf } from "../../ansicht/V2LageKopf.jsx";
import { V2Dossier } from "../../ansicht/V2Dossier.jsx";
import { V2Selbst } from "../../ansicht/V2Selbst.jsx";
import { V2Ausfuehrung } from "../../ansicht/ausfuehrung/V2Ausfuehrung.jsx";

const WURZEL = path.resolve(__dirname, "../../../../..");
const R0 = ["concept:v2_dossier_1216", "concept:v2_gedaechtnis_1216", "concept:v2_l0_1216", "concept:v2_personal_1216", "concept:v2_propagation_1216",
  "concept:v2_resilienz_1216", "concept:v2_ressourcen_1216", "concept:v2_szenario_1216", "concept:v2_zeit_1216", "concept:v2_ziel_1216",
  "concept:v2_ausfuehrung_1216", "concept:v2_quellen_1218", "concept:v2_modell_1218"];
const R1 = ["concept:v2_dossier_1218", "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218", "concept:v2_ueberwachung_1218",
  "concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217"];
const R2 = ["concept:v2_lage_kopf_details_1218", "concept:v2_lage_gesten_1218", "concept:v2_libellen_1218", "concept:v2_bedingungen_libell_1218",
  "concept:v2_signale_1218", "concept:v2_signal_zustaende_1218", "concept:v2_assistent_1218", "concept:v2_quellen_zeit_1218", "concept:v2_warum_1218"];
const R3 = ["concept:v2_zwilling_suite_1218", "concept:v2_ergebnis_1218", "concept:v2_krise_voll_1218", "concept:v2_vergleich_tranche_1218", "concept:v2_ecran_stadt_1217"];
const BASIS = ["concept:v2_echte_daten_1217", "concept:v2_ecran_lage_1217", "concept:v2_ecran_dossier_1217", "fix:v2_namen_verdikt_1219", "fix:v2_geld_sicht_1218"];
const KARTE = Object.freeze({ ...Object.fromEntries([...R0, ...R1, ...R2, ...BASIS].map((k) => [k, "an"])), ...Object.fromEntries(R3.map((k) => [k, "aus"])) });

// la règle « 0 trace » du banc visuel (RALLUMAGE §3) ; le CSS est retiré avant (ses noms de classe ne sont pas du texte vu)
const ohneCss = (t) => String(t).replace(/<style[\s\S]*?<\/style>/g, "").replace(/\.[a-z0-9-]+(?:[ >:.#[\]=a-z0-9-"]*)\{[^}]*\}/gi, "");
const SPUR = /erfunden|(?<![\p{L}])Kopie(?![\p{L}])|Baustelle [ABC](?![\p{L}\d])|v2·36cd/u;
const spuren = (t) => [...ohneCss(t).matchAll(new RegExp(`.{0,40}(?:${SPUR.source}).{0,40}`, "gu"))].map((m) => m[0]);
const BETRAG = /4[.\s]?711/;
const betraege = (t) => [...ohneCss(t).matchAll(/.{0,40}4[.\s]?711.{0,20}/gu)].map((m) => m[0]);

// le lecteur réel : l'état de l'app (Wochenplan, Stammdaten, Verfügbarkeit, Qualis) + un Antrag avec un montant piégé
const STAND = () => echtStand({ antraege: [{ id: "a-4711", typ: "vorschuss", betrag: 4711, text: "Vorschuss 4711 €" }] });
// les portes serveur injectées (même forme que l'app) : un dossier dont les textes portent le montant piégé
const DOSSIER = { id: "ent-0000000000004711", objekt: "Fahrzeugkauf 4711 €", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja",
  mandat: { ziel: "Budget 4711 €", kostenGrenze: 4711 }, optionen: [{ id: "var-a", name: "Kaufen für 4711 €" }], entschieden_am: "2026-12-18T20:05:00Z",
  diagnose: { quellen: { wochenplan: "gelesen", fuhrpark: "nicht gelesen" }, versionen: { wochenplan: "v12" }, fehlendeLesung: ["fuhrpark"] }, auftrag: null };
const SEITE = { global: 3, darf: true, bereiche: [{ bereich: "planung", stufe: null, wirksam: 3 }, { bereich: "geld", stufe: 1, wirksam: 1 }] };
const FAELLE = { tage: 1, von: "2026-12-18", bis: "2026-12-18", bereiche: { planung: { losgeschickt: 1, versuche: 5, beantwortet: null, geschlossen: null } } };
const nein = async () => { throw new Error("nicht erreichbar"); };
const ausfDienste = (gut) => ({ rpc: gut ? async () => [DOSSIER] : async () => ({ fehler: true, code: "" }),   // la porte de l'app ne lève jamais : { fehler }
  gesteVon: () => null, ja: async () => ({}), nein: async () => ({}), rueckgaengig: async () => ({}), auftragLesen: async () => null });
const selbstPorten = (gut) => (gut ? { lesen: async () => SEITE, heute: async () => null, setzen: async () => ({}), faelle: async () => FAELLE } : { lesen: nein, heute: nein, setzen: nein, faelle: nein });

const ECRANS = (gut) => ({
  "Lage (R2 : Kopf, Gesten, Libellen, Bedingungen, Signale, Quellen-Zeit)": () => h(V2LageKopf, {}),
  "Dossier (R2 : Warum ; R1 : Speicher)": () => h(V2Dossier, {}),
  "Selbstständigkeit (R1 : Selbst, Fälle, Überwachung)": () => h(V2Selbst, { porten: selbstPorten(gut) }),
  "Ausführung (R1 : Ausführung, drei Fragen)": () => h(V2Ausfuehrung, { dienste: ausfDienste(gut), adresse: "" }),
});
// STABIL (B 19.12, 1 échec sur 3 en Berlin) : un nombre FIXE de tours ne suffit pas sous charge (portes async). On redessine jusqu'à ce
// que le texte soit STABLE (3 tours identiques, au moins 6 tours) ou que `bis(t)` soit vrai ; au plus 60 tours, sinon on rend le dernier
// texte (la contre-épreuve rougit alors, sans attente infinie). « 0 montant » n'est donc jamais jugé sur un écran pas encore chargé.
async function text(el, bis = null) {
  zeichnen(el);
  let t = "", vorher = null, gleich = 0;
  for (let i = 0; i < 60; i += 1) {
    await ruhe();
    t = zeichnen(el).allesText();
    if (bis && bis(t)) break;
    gleich = t === vorher ? gleich + 1 : 0; vorher = t;
    if (!bis && i >= 5 && gleich >= 2) break;
  }
  abbauen(); return t;
}
function welt(profil, gut) {
  schalterLeserSetzen(() => KARTE);
  alsProfil(profil);
  _appStandLeeren();
  if (gut) appStandMelden(STAND(), { an: () => true });
}
afterEach(() => { abbauen(); _appStandLeeren(); schalterLeserSetzen(null); rechteLeeren(); });

describe("RALLUMAGE R0 · moteurs sans écran", () => {
  const DIRS = ["dossier", "gedaechtnis", "l0", "personal", "propagation", "resilienz", "ressourcen", "szenario", "zeit", "ziel", "ausfuehrung", "quellen/stempel.js", "modell"];
  const V2 = path.join(WURZEL, "src/modules/v2");
  const alle = (p) => (fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((n) => (n === "__tests__" ? [] : alle(path.join(p, n)))) : /\.jsx?$/.test(p) ? [p] : []);
  const importe = (f) => [...fs.readFileSync(f, "utf8").matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)].map((m) => {
    const b = path.resolve(path.dirname(f), m[1]);
    return [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js")].find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) || null;
  }).filter(Boolean);
  // une copie de démonstration = des DONNÉES inventées : un fichier dont le nom le dit, ou qui écrit la copie (Baustelle A/B/C,
  // « erfunden », v2·36cd). Le mot « Kopie » seul n'en est pas une (dossier/identitaet.js : la copie d'un objet) ; ce qu'un
  // moteur de R0 laisse voir est jugé à l'écran et dans Josan (② à ④).
  const DATEN = /erfunden|Baustelle [ABC](?![\p{L}\d])|v2·36cd/u;
  const istKopie = (f) => /kopie|fiktiv|tranche172|kriseWelt|_echtWelt/i.test(path.basename(f)) || DATEN.test(fs.readFileSync(f, "utf8").replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ""));
  it("le paquet compte 13 clés, et aucune n'est d'un autre paquet", () => {
    expect(R0).toHaveLength(13); expect(R1).toHaveLength(6); expect(R2).toHaveLength(9);
    expect(new Set([...R0, ...R1, ...R2, ...R3]).size).toBe(33);
  });
  it("aucun module de R0 n'atteint une copie de démonstration (imports transitifs)", () => {
    const start = DIRS.flatMap((d) => alle(path.join(V2, d)));
    expect(start.length).toBeGreaterThan(40);
    const vu = new Set(start), weg = [...start], treffer = [];
    const paie = (f) => { const r = path.relative(WURZEL, f).split(path.sep).join("/"); return /^lohn/i.test(path.basename(f)) || PAIE_NAME.test(r); };
    const spion = vi.spyOn(fs, "readFileSync");   // PAIE : contre-épreuve — le parcours n'ouvre AUCUN fichier de paie
    let gelesen;
    try {
      while (weg.length) {
        const f = weg.pop();
        if (paie(f)) continue;   // PAIE : exclu AVANT toute lecture (ni lu, ni suivi)
        if (istKopie(f)) treffer.push(path.relative(WURZEL, f));
        for (const i of importe(f)) if (!vu.has(i)) { vu.add(i); weg.push(i); }
      }
      gelesen = spion.mock.calls.map(([f]) => path.relative(WURZEL, String(f)).split(path.sep).join("/"));
    } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(40);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f))).toEqual([]);
    expect(treffer).toEqual([]);
  });
  it("contre-épreuve : le même détecteur voit une copie", () => {
    expect(SPUR.test("Übung auf erfundenen Daten")).toBe(true);
    expect(SPUR.test("nur auf der Kopie")).toBe(true);
    expect(SPUR.test("Baustelle B")).toBe(true);
    expect(SPUR.test("Baustelle Berlin · Kopieren")).toBe(false);
    expect(DATEN.test("Baustelle C")).toBe(true);
    expect(DATEN.test("Kopie: Original braucht art und id")).toBe(false);
  });
});

describe("RALLUMAGE R1 + R2 · lecteur réel, toutes les clés AN", () => {
  for (const [name, el] of Object.entries(ECRANS(true))) {
    it(`${name} : contenu lu, 0 trace de copie`, async () => {
      welt("einsatzleiter", true);
      const t = await text(el());
      expect(ohneCss(t).length).toBeGreaterThan(200);
      expect(spuren(t)).toEqual([]);
    });
  }
  it("Lage : les Einsätze RÉELS de la semaine (Baustelle Nord, Süd, Ost, West), comptés", async () => {
    welt("einsatzleiter", true);
    const t = ohneCss(await text(ECRANS(true)["Lage (R2 : Kopf, Gesten, Libellen, Bedingungen, Signale, Quellen-Zeit)"]()));
    for (const b of ["Baustelle Nord", "Baustelle Süd", "Baustelle Ost", "Baustelle West"]) expect(t).toContain(b);
    expect(t).toContain("Einsätze dieser Woche: 5");
  });
  it("Ausführung : le dossier lu à la source et les trois questions (Versprochen, Getan, Belegt durch)", async () => {
    welt("chefin", true);
    const t = ohneCss(await text(ECRANS(true)["Ausführung (R1 : Ausführung, drei Fragen)"]()));
    expect(t).toContain("Fahrzeugkauf");
    expect(t).toMatch(/Versprochen: Ziel: /);
    expect(t).toContain("Belegt durch: gelesen: wochenplan (v12) · nicht gelesen: fuhrpark");
  });
});

describe("RALLUMAGE R1 + R2 · lecteur en échec ou rien déposé : « nicht gelesen », jamais la copie", () => {
  for (const [name, el] of Object.entries(ECRANS(false))) {
    it(`${name} : 0 trace de copie`, async () => {
      welt("einsatzleiter", false);
      expect(spuren(await text(el()))).toEqual([]);
    });
  }
  it("Lage : « nicht gelesen », jamais 0 Einsätze", async () => {
    welt("einsatzleiter", false);
    const t = ohneCss(await text(ECRANS(false)["Lage (R2 : Kopf, Gesten, Libellen, Bedingungen, Signale, Quellen-Zeit)"]()));
    expect(t).toContain("nicht gelesen");
    expect(t).not.toMatch(/Einsätze dieser Woche: 0/);
  });
  it("Ausführung : « Entscheidungen nicht gelesen »", async () => {
    welt("einsatzleiter", false);
    expect(ohneCss(await text(ECRANS(false)["Ausführung (R1 : Ausführung, drei Fragen)"]()))).toContain("nicht gelesen");
  });
});

describe("RALLUMAGE R2 · Josan (concept:v2_assistent_1218) sur l'état réel", () => {
  const FRAGEN = ["Was ist diese Woche nicht möglich?", "Wer ist doppelt eingeplant?", "Sollen wir mehr Fahrzeuge kaufen?", "Lohnt es sich zu investieren?",
    "Sollen wir Personal einstellen?", "Wie sieht die Woche aus?"];
  const s = STAND();
  const W = { data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, qualis: s.qualis, antraege: s.antraege, jetzt: Date.parse("2026-12-16T10:00:00Z") };
  for (const f of FRAGEN) {
    it(`« ${f} » : réponse mesurée, 0 trace de copie`, () => {
      welt("einsatzleiter", true);
      const a = v2Antworten({ text: f }, W);
      expect(a.gemessen).toBe(true);
      expect(spuren(JSON.stringify(a))).toEqual([]);
    });
  }
  it("rien de lu : « nicht gelesen », 0 trace", () => {
    welt("einsatzleiter", false);
    const a = v2Antworten({ text: "Wie sieht die Woche aus?" }, {});
    expect(a.gemessen).toBe(false);
    expect(a.kopf).toContain("nicht gelesen");
    expect(spuren(JSON.stringify(a))).toEqual([]);
  });
});

describe("RALLUMAGE R0–R2 · « aucun € » hors GELD_PROFILE (montant piégé 4711 €)", () => {
  const OHNE_GELD = ["einsatzleiter", "teamleiter", "verwaltung", "fuhrpark", "disposition"].filter((p) => !GELD_PROFILE.includes(p));
  it("le piège : GELD_PROFILE est celui de la règle, les profils testés n'en sont pas", () => {
    expect([...GELD_PROFILE]).toEqual(["chefin", "statistiker", "projektmanager"]);
    expect(OHNE_GELD).toHaveLength(5);
  });
  for (const profil of OHNE_GELD) {
    for (const [name, el] of Object.entries(ECRANS(true))) {
      it(`${profil} · ${name} : 0 montant`, async () => {
        welt(profil, true);
        expect(betraege(await text(el()))).toEqual([]);
      });
    }
    it(`${profil} · Josan : 0 montant`, () => {
      welt(profil, true);
      const s = STAND();
      const a = v2Antworten({ text: "Lohnt es sich zu investieren?" }, { data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, qualis: s.qualis, antraege: s.antraege, jetzt: Date.parse("2026-12-16T10:00:00Z") });
      expect(betraege(JSON.stringify(a))).toEqual([]);
    });
  }
  it("contre-épreuve : le profil Geld (chefin) voit le montant piégé sur l'Ausführung — le piège atteint l'écran", async () => {
    welt("chefin", true);
    expect(betraege(await text(ECRANS(true)["Ausführung (R1 : Ausführung, drei Fragen)"](), (t) => betraege(t).length > 0)).length).toBeGreaterThan(0);
  });
});
