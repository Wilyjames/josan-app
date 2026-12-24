// ============================================================
//  K-HEUTE-BUERO (décision D9, 19.12.2026) — banc de concept:v2_heute_buero_1219.
//  ① AUS (clé absente, « aus », vide ; et clé AN avec concept:v2_echte_daten_1217 AUS) : l'accueil Lage est identique à
//    l'octet à l'« AVANT » CALCULÉ = Lage.jsx de l'arbre moins une liste FERMÉE de blocs (chacun trouvé exactement 1 fois),
//    pour chaque profil ;
//  ② AN + echte AN : chefin, master, einsatzleiter → Josan dit d'abord les comptes EXACTS du monde de banc ; une source
//    manquante → « nicht gelesen » (jamais 0) ; aucun montant, aucun motif, aucun id, aucune ville ;
//    les autres profils et le Mitarbeiter : rien de neuf (octet = avant) ;
//  ③ contre-épreuves : chacune ROUGE (compte faux, montant glissé, MA qui voit la phrase, un octet changé en AUS).
//  Monde de banc INVENTÉ (aucune personne réelle). Aucune paie lue, aucun PGlite, aucun réseau.
// ============================================================
import { basisOrdner } from "../../../../../__tests__/_basisDatei.js";
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { writeFileSync, unlinkSync, existsSync } from "node:fs";
import { join } from "node:path";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../../../../lib/rechteSpeicher.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { leserAus } from "../../../anschluss/sicht.js";
import { v2LageFuerLeser } from "../../../anschluss/lageTor.js";
import Lage from "../../../../smart/components/Lage.jsx";
import { LAGE_JSX_S5, ohneS5 } from "../../../../../__tests__/smart-lage-1223/_platz.js";
import { vorMa3Zeilen } from "../../../../../__tests__/_ma3-nicht-gelesen-1223.js";
import { lageFuer } from "../../../../../lib/smart/lage.js";
import { HeuteBueroAnsicht, heuteBueroDazu, HeuteBuero } from "../HeuteBuero.jsx";
import { offeneSchichtenHeute, wartendeAntraege, heuteBueroTeile, HEUTE_BUERO_PROFILE } from "../zaehlen.js";
import { V2_HEUTE_BUERO, heuteBueroAn } from "../schalter.js";
import { _ladephaseSetzen } from "../../../../../lib/ladephase.js";

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../../../../..");
const LAGE_PFAD = join(WURZEL, "src/modules/smart/components/Lage.jsx");
const VORHER_PFAD = join(WURZEL, "src/modules/smart/components/Lage__vorher_hb1219.jsx");
const ECHT = "concept:v2_echte_daten_1217";

// ---------- « avant » calculé : arbre moins la liste FERMÉE des blocs du lot ----------
const BLOECKE = [
  { nachher: "{heuteBueroDazu(drole, (drole === \"chefin\" || drole === \"master\") && leitstandAn()", vorher: "{(drole === \"chefin\" || drole === \"master\") && leitstandAn()" },
  { nachher: "onGehZu={onGehZu} /> : null)}{/* Z1 étape 3", vorher: "onGehZu={onGehZu} /> : null}{/* Z1 étape 3" },
  { nachher: "import { heuteBueroDazu } from \"../../v2/ansicht/heuteBuero/HeuteBuero.jsx\";   // K-HEUTE-BUERO (D9) : concept:v2_heute_buero_1219 + concept:v2_echte_daten_1217 (AUS : l'élément tel quel) — import en bas\n", vorher: "" },
];
const anzahl = (s, t) => s.split(t).length - 1;
function vorherQuelle() {
  let s = ohneS5(vorMa3Zeilen("Lage.jsx", readFileSync(LAGE_PFAD, "utf8")), LAGE_JSX_S5);   // S5-LAGE (23.12, clé AUS) : liste fermée, défaite d'abord
  for (const b of BLOECKE) { if (anzahl(s, b.nachher) !== 1) throw new Error(`bloc trouvé ${anzahl(s, b.nachher)} fois : NON PROUVÉ`); s = s.replace(b.nachher, b.vorher); }
  return s;
}
let LageVorher = null;
const BASIS = basisOrdner();   // C2 22.12 : la copie d'avant hors de src/ (outil commun : un parcours de src/ en parallèle ne la voit plus)
beforeAll(async () => {
  const p = BASIS.datei(VORHER_PFAD.slice(WURZEL.length + 1), vorherQuelle());
  LageVorher = (await import(/* @vite-ignore */ p)).default;
});
afterAll(() => BASIS.weg());

import { JETZT, HEUTE, BLOCKS, WEEKS, ANTRAEGE, STAND, ERWARTET_SCHICHTEN, ERWARTET_ANTRAEGE } from "./_bank.js";

// ---------- profils, droits, clés ----------
const ALLE_PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const ANDERE = [...ALLE_PROFILE.filter((p) => !HEUTE_BUERO_PROFILE.includes(p)), "mitarbeiter", null];
const rechte = (drole, { plan = true, antr = true } = {}) => {
  const r = DROLE_ZU_ROLLE[drole] || "mitarbeiter";
  setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: "ansicht.lage" }, ...(plan ? [{ rolle: r, permission: "ansicht.plan" }] : []), ...(antr ? [{ rolle: r, permission: "ansicht.antr" }] : [])]);
};
const alsProfil = (drole, opt) => { akteurLeserSetzen(() => ({ name: "Bank", drole })); rechte(drole, opt); };
const karte = (k) => _readFromFuerBank(k);
const AUS_KARTEN = [
  ["clé absente", {}],
  ["clé « aus »", { [V2_HEUTE_BUERO]: "aus" }],
  ["clé vide", { [V2_HEUTE_BUERO]: "" }],
  ["clé absente, echte AN", { [ECHT]: "an" }],
  ["clé « aus », echte AN", { [V2_HEUTE_BUERO]: "aus", [ECHT]: "an" }],
  ["clé vide, echte AN", { [V2_HEUTE_BUERO]: "", [ECHT]: "an" }],
  ["clé AN, echte AUS", { [V2_HEUTE_BUERO]: "an" }],
  ["clé AN, echte « aus »", { [V2_HEUTE_BUERO]: "an", [ECHT]: "aus" }],
];
const AN = { [V2_HEUTE_BUERO]: "an", [ECHT]: "an" };
const welt = { jetzt: "2026-12-16T10:00:00", problemSchichten: [], lnFehlt: [], schichtUnbestaetigt: [] };
const props = (drole, L = Lage) => createElement(L, { lage: lageFuer(drole || "einsatzleiter", welt, { jetzt: "2026-12-16T10:00:00", erlaubt: ["lage", "plan"] }), drole, name: "Bank Muster", jetzt: "2026-12-16T10:00:00" });
const rendu = (drole) => renderToStaticMarkup(props(drole));
const renduVorher = (drole) => renderToStaticMarkup(props(drole, LageVorher));
const SATZ_RE = /<p class="sx-satz" role="status" data-anker="lage\.heute\.buero">[\s\S]*?<\/p>/;
const ohneSatz = (h) => h.replace(SATZ_RE, "");
const satzText = (h) => { const m = SATZ_RE.exec(h); return m ? m[0].replace(/<[^>]+>/g, "") : null; };
const zahlenStimmen = (t, s, a) => t === `Wily: ${s} ${s === 1 ? "Schicht heute offen" : "Schichten heute offen"} · ${a} ${a === 1 ? "Antrag wartet" : "Anträge warten"}`;
// aucun montant (chiffre décimal, €, EUR, « Betrag », « Lohn »), aucun motif, aucun id technique, aucune ville/Baustelle
const VERBOTEN = [/\d+[.,]\d{2}/, /€|EUR\b/i, /Betrag|Lohn|Stundensatz/i, /krank|Grippe|Familienfeier|urlaub|Abwesend|Grund/i, /\bp00\d\b|MA-00\d|a-(ein|gen|abg)-\d|v2-|v2·|engagement/i, /Baustelle|Nord|Süd|West|Ost|Mitte/];
const sauber = (t) => VERBOTEN.every((r) => !r.test(t));

afterEach(() => { karte(null); _appStandLeeren(); akteurLeserSetzen(null); setRechteZeilen(null); vi.useRealTimers(); });
const melden = () => { karte(AN); appStandMelden(STAND(), { an: () => true }); };

describe("① AUS : l'accueil est identique à l'octet à l'avant calculé, pour chaque profil", () => {
  it("les blocs du lot sont trouvés exactement 1 fois chacun ; l'avant n'a plus aucune trace du lot", () => {
    const s = ohneS5(vorMa3Zeilen("Lage.jsx", readFileSync(LAGE_PFAD, "utf8")), LAGE_JSX_S5);
    for (const b of BLOECKE) expect(anzahl(s, b.nachher), b.nachher.slice(0, 40)).toBe(1);
    expect(vorherQuelle()).not.toMatch(/heuteBuero/);
  });
  for (const [name, k] of AUS_KARTEN) it(`${name} → heuteBueroAn() faux et rendu = avant, ${ALLE_PROFILE.length + 2} profils`, () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
    karte(k); appStandMelden(STAND(), { an: () => true });
    expect(heuteBueroAn()).toBe(false);
    let n = 0;
    for (const p of [...ALLE_PROFILE, "mitarbeiter", null]) {
      alsProfil(p);
      const a = rendu(p), v = renduVorher(p);
      expect(a.length).toBeGreaterThan(200);
      expect(a, String(p)).toBe(v);
      expect(a).not.toContain("lage.heute.buero");
      n += 1;
    }
    expect(n).toBe(ALLE_PROFILE.length + 2);
  });
  it("AUS : la porte rend l'élément reçu, même objet (aucun hook, aucun calcul)", () => {
    for (const [, k] of AUS_KARTEN) { karte(k); const el = createElement("i", null, "x"); for (const p of [...HEUTE_BUERO_PROFILE, ...ANDERE]) expect(heuteBueroDazu(p, el)).toBe(el); expect(heuteBueroDazu("chefin", null)).toBe(null); }
  });
});

describe("② AN + echte AN : Wily dit d'abord les comptes réels du jour", () => {
  it("le monde de banc : 2 Schichten aujourd'hui avec un poste ouvert, 2 Anträge eingereicht", () => {
    expect(ERWARTET_SCHICHTEN).toBe(2); expect(ERWARTET_ANTRAEGE).toBe(2);
  });
  for (const p of HEUTE_BUERO_PROFILE) it(`${p} : texte d'ouverture = comptes exacts ; le reste de l'accueil = avant`, () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
    melden(); alsProfil(p);
    expect(heuteBueroAn()).toBe(true);
    const L = leserAus({ profil: p });
    expect(offeneSchichtenHeute(v2LageFuerLeser(STAND(), { heute: HEUTE, leser: L }), HEUTE)).toBe(ERWARTET_SCHICHTEN);
    expect(wartendeAntraege(STAND(), L)).toBe(ERWARTET_ANTRAEGE);
    const a = rendu(p), v = renduVorher(p);
    const t = satzText(a);
    expect(t).toBe(`Wily: ${ERWARTET_SCHICHTEN} Schichten heute offen · ${ERWARTET_ANTRAEGE} Anträge warten`);
    expect(zahlenStimmen(t, ERWARTET_SCHICHTEN, ERWARTET_ANTRAEGE)).toBe(true);
    expect(sauber(t)).toBe(true);
    expect(ohneSatz(a)).toBe(v);   // seule nouveauté : la phrase de Josan
    expect(anzahl(a, "lage.heute.buero")).toBe(1);
  });
  it("source manquante → « nicht gelesen », jamais 0 (rien relayé ; sans droit Anträge ; sans droit plan ; semaine sans aujourd'hui ; antraege absent)", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
    karte(AN);
    // (a0) 23.12.2026 : l'app vient de s'ouvrir, la première lecture court encore
    alsProfil("chefin"); _ladephaseSetzen(JETZT.getTime ? JETZT.getTime() : new Date(JETZT).getTime());
    let t = satzText(rendu("chefin"));
    expect(t).toBe("Wily: Offene Schichten heute werden geladen … · Wartende Anträge werden geladen …");
    // (a) rien relayé (appStand vide)
    _ladephaseSetzen(0);
    t = satzText(rendu("chefin"));
    expect(t).toBe("Wily: Offene Schichten heute nicht gelesen · Wartende Anträge nicht gelesen");
    // (b) relayé, droit plan mais pas Anträge
    appStandMelden(STAND(), { an: () => true }); alsProfil("master", { antr: false });
    t = satzText(rendu("master"));
    expect(t).toBe(`Wily: ${ERWARTET_SCHICHTEN} Schichten heute offen · Wartende Anträge nicht gelesen`);
    // (c) droit Anträge mais pas plan
    alsProfil("einsatzleiter", { plan: false });
    t = satzText(rendu("einsatzleiter"));
    expect(t).toBe(`Wily: Offene Schichten heute nicht gelesen · ${ERWARTET_ANTRAEGE} Anträge warten`);
    // (d) aujourd'hui hors de la semaine lue (lundi suivant)
    vi.setSystemTime(new Date("2026-12-21T09:00:00.000Z")); alsProfil("chefin");
    t = satzText(rendu("chefin"));
    expect(t).toMatch(/^Wily: Offene Schichten heute nicht gelesen · 2 Anträge warten$/);
    // (e) antraege non relayé (null)
    _appStandLeeren(); vi.setSystemTime(JETZT); appStandMelden({ ...STAND(), antraege: null }, { an: () => true });
    t = satzText(rendu("chefin"));
    expect(t).toBe(`Wily: ${ERWARTET_SCHICHTEN} Schichten heute offen · Wartende Anträge nicht gelesen`);
    for (const x of [t]) expect(x).not.toMatch(/\b0\b/);
  });
  it("pur : un plan d'équipe illisible ou le Wochenplan non lu → null ; aucune Schicht ouverte aujourd'hui → 0 (un vrai 0, lu)", () => {
    const L = leserAus({ profil: "chefin", rollen: () => ["chefin"] });
    const lage = v2LageFuerLeser(STAND(), { heute: HEUTE, leser: L });
    expect(offeneSchichtenHeute(lage, HEUTE)).toBe(2);
    expect(offeneSchichtenHeute({ ...lage, quellen: { ...lage.quellen, Wochenplan: "nicht gelesen" } }, HEUTE)).toBe(null);
    expect(offeneSchichtenHeute({ ...lage, verdikte: lage.verdikte.map((v) => { const x = { ...v }; delete x.planTeams; delete x.detail; delete x.planZahl; return x; }) }, HEUTE)).toBe(null);   // planZahl (24.12, JUMEAU-2) : le compte du plan, lu lui aussi
    expect(offeneSchichtenHeute(null, HEUTE)).toBe(null);
    expect(offeneSchichtenHeute(lage, "kein-tag")).toBe(null);
    const voll = { ...STAND(), weeks: [{ ...WEEKS[0], blocks: [BLOCKS[0]] }] }; voll.week = voll.weeks[0];
    expect(offeneSchichtenHeute(v2LageFuerLeser(voll, { heute: HEUTE, leser: L }), HEUTE)).toBe(0);
    expect(wartendeAntraege({ antraege: [] }, L)).toBe(0);
    expect(wartendeAntraege({ antraege: null }, L)).toBe(null);
    expect(wartendeAntraege({ antraege: ANTRAEGE }, leserAus({ profil: "chefin", rollen: () => [] }))).toBe(null);
    expect(heuteBueroTeile({ schichten: 1, antraege: 1 }).map((x) => x.text)).toEqual(["Schicht heute offen", "Antrag wartet"]);
  });
  it("autres profils et Mitarbeiter : rien de neuf (octet = avant) ; aucune ville, aucun id, aucun motif, aucun montant dans la phrase", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
    melden();
    let n = 0;
    for (const p of ANDERE) { alsProfil(p); const a = rendu(p); expect(a, String(p)).toBe(renduVorher(p)); expect(a).not.toContain("lage.heute.buero"); n += 1; }
    expect(n).toBe(ANDERE.length);
    const html = renderToStaticMarkup(createElement(HeuteBueroAnsicht, { schichten: 2, antraege: 2 }));
    expect(sauber(html.replace(/<[^>]+>/g, ""))).toBe(true);
  });
  it("Mitarbeiter : l'onglet Heute du MA (josan.ma_heute) n'est pas touché par ce lot — la porte refuse « mitarbeiter » et null", () => {
    karte(AN);
    const el = createElement("i");
    expect(heuteBueroDazu("mitarbeiter", el)).toBe(el); expect(heuteBueroDazu(null, el)).toBe(el); expect(heuteBueroDazu(undefined, el)).toBe(el);
  });
});

describe("③ contre-épreuves (chacune doit être ROUGE)", () => {
  it("compte faux : la phrase rendue avec 3 au lieu de 2 Schichten est refusée par le contrôle", () => {
    const t = renderToStaticMarkup(createElement(HeuteBueroAnsicht, { schichten: ERWARTET_SCHICHTEN + 1, antraege: ERWARTET_ANTRAEGE })).replace(/<[^>]+>/g, "");
    expect(zahlenStimmen(t, ERWARTET_SCHICHTEN, ERWARTET_ANTRAEGE)).toBe(false);
    expect(() => expect(t).toBe(`Wily: ${ERWARTET_SCHICHTEN} Schichten heute offen · ${ERWARTET_ANTRAEGE} Anträge warten`)).toThrow();
  });
  it("montant glissé dans le texte : refusé", () => {
    const t = "Wily: 2 Schichten heute offen · 2 Anträge warten · 1.234,56 €";
    expect(sauber(t)).toBe(false);
    expect(sauber("Wily: 2 Schichten heute offen · 2 Anträge warten (Grippe)")).toBe(false);
    expect(sauber("Wily: 2 Schichten heute offen in Baustelle Nord")).toBe(false);
    expect(sauber("Wily: 2 Schichten heute offen · p001")).toBe(false);
  });
  it("profil MA qui voit la phrase : une porte cassée (sans contrôle de profil) est détectée", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
    melden(); alsProfil("mitarbeiter");
    const kaputt = (el) => createElement("div", null, createElement(HeuteBuero), el);   // la porte SANS fuerProfil
    const html = renderToStaticMarkup(kaputt(createElement("i")));
    expect(html).toContain("lage.heute.buero");
    expect(() => expect(html).not.toContain("lage.heute.buero")).toThrow();
  });
  it("un octet changé en AUS : l'égalité à l'avant devient rouge", () => {
    karte({}); alsProfil("chefin");
    const a = rendu("chefin"), v = renduVorher("chefin");
    expect(a).toBe(v);
    const i = Math.floor(v.length / 2); const v2 = v.slice(0, i) + (v[i] === "x" ? "y" : "x") + v.slice(i + 1);
    expect(a === v2).toBe(false);
    expect(() => expect(a).toBe(v2)).toThrow();
  });
  it("un bloc absent ou doublé rend l'avant NON PROUVÉ (contrôle de la liste fermée)", () => {
    const s = readFileSync(LAGE_PFAD, "utf8");
    expect(anzahl(s + BLOECKE[2].nachher, BLOECKE[2].nachher)).toBe(2);
    expect(anzahl(s.replace(BLOECKE[0].nachher, ""), BLOECKE[0].nachher)).toBe(0);
  });
});
