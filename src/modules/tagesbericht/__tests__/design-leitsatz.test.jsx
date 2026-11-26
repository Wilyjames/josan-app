// ============================================================
//  TAGESBERICHT · DESIGN TB.2 lot 4 — R1 du k97p M3 (L4) : les bancs qui gardent ce que le lot 4 promet.
//  Le Leitsatz (konstanten.js LEITSATZ, une constante, pas un texte de personne), rendu sur la démo de la maison :
//   ① clé tagesbericht:design AUS (absente, « aus », « AN » majuscules, ou sans le module) : Mein (sa saisie, 4 vues,
//      lecture d'un autre) et Team gardent le Leitsatz d'HIER, EN HAUT, une fois, sans tb-leitsatz-fuss ni data-design.
//      Ce cas ne compare pas deux rendus du même commit (① de design-tag-zwei) : il fixe la place d'hier — un
//      designLesen qui ignorerait la clé (mutant M3) le passe en bas et rougit ici.
//   ② clé AN, Team : sans la bande, UN Leitsatz, tb-leitsatz-fuss, dernier enfant de .tb-modul (après le tabpanel),
//      aucun dans la ligne de titre (mutant M4 : doublon). Design lot 7 (n° 2) : AVEC la bande aussi, UN Leitsatz en
//      bas — la bande porte la phrase du Ressort (TEAM_SATZ), jamais le Leitsatz (hier : en haut, dans la bande).
//   ⑤ Design lot 7 (n° 2) : la phrase annoncée à la bande (zentrale.satz) — AN : jamais le Leitsatz (Team, et Mein sans
//      fonction) ; AUS : le Leitsatz d'hier.
//   ③ clé AN, Mein : sa saisie (Tag, KW, Monat, Jahr, avec et sans la bande) et la lecture d'un autre (4 vues) —
//      UN Leitsatz, tb-leitsatz-fuss, dernier enfant de .tb-modul, après le panneau (mutants M2 : fuss en haut).
//   ④ NIT1 du k97p M3 (L4) : Ziele + Zielgespräch + Übergabe allumées, aucun avertissement React « unique key » —
//      lecture d'un autre et profil sans nurLesen ({nachPanel} était un tableau sans key), sa propre saisie ({oben} et
//      {unten} de la charpente du lot 5, NIT-C du verdict L5/L6 : le même défaut, là où la vue propre passe depuis R1) ;
//      clé AUS : aucun non plus.
//  Lecture d'une personne DANS Team (liestPerson) : non joignable en rendu serveur (un clic) — gardé par le harnais
//  Chromium des verdicts, pas ici.
//  Aucune personne réelle : la démo (noms inventés, uuid inventés).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false, band: [] }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: (view, x) => { if (x && x.zentrale) D.band.push(x.zentrale.satz); }, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: () => ({ angaben: null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import { LEITSATZ } from "../konstanten.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam, { TEAM_SATZ } from "../components/TagesberichteTeam.jsx";

const HEUTE = "2026-11-25";
const M = "tagesbericht:modul", DS = "tagesbericht:design";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const AUS = {
  "sans clé design": { [M]: "an" },
  "« aus »": { [M]: "an", [DS]: "aus" },
  "« AN » majuscules": { [M]: "an", [DS]: "AN" },
  "design sans le module": { [DS]: "an" },
};
const AN = { [M]: "an", [DS]: "an" };
const ANSICHTEN = ["tag", "kw", "monat", "jahr"];

function rendern(el, band = false) {
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  D.bandAn = band; D.band = [];
  try { return renderToStaticMarkup(el); } finally { D.bandAn = false; }
}
const mein = (ansicht, band = false) => rendern(<MeinTagesbericht heute={HEUTE} ansicht={ansicht} />, band);
const lesen = (ansicht) => rendern(<MeinTagesbericht heute={HEUTE} ansicht={ansicht} profil={DEMO_PROFILE.ben} nurLesen bandMelden={false} />);
const team = (start, band = false) => rendern(<TagesberichteTeam heute={HEUTE} start={start} />, band);
const TEAM_REITER = ["cockpit", "kalender", "lesen", "stamm"];

const vorkommen = (h, s) => h.split(s).length - 1;
// le Leitsatz est-il le DERNIER enfant de div.tb-modul (le rendu se ferme sur lui) ?
const FUSS_AM_ENDE = new RegExp('<p class="tb-leitsatz tb-leitsatz-fuss">' + LEITSATZ.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "</p></div>$");
const leitsatzPos = (h) => h.indexOf(LEITSATZ);

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-25T10:00:00Z")); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
afterEach(() => { vi.useRealTimers(); karte(undefined); });

describe("① clé design AUS : le Leitsatz d'hier, en haut, une fois", () => {
  it.each(Object.keys(AUS))("carte %s : Mein (4 vues, lecture d'un autre) et Team", (name) => {
    karte(AUS[name]);
    const faelle = {
      ...Object.fromEntries(ANSICHTEN.map((a) => ["mein " + a, mein(a)])),
      ...Object.fromEntries(ANSICHTEN.map((a) => ["lesen " + a, lesen(a)])),
      ...Object.fromEntries(TEAM_REITER.map((r) => ["team " + r, team(r)])),
    };
    for (const [n, h] of Object.entries(faelle)) {
      expect(h.length, n).toBeGreaterThan(400);
      expect(h, n).not.toContain("data-design");
      expect(h, n).not.toContain("tb-leitsatz-fuss");
      expect(h, n).not.toContain("tb-zwei");
      expect(vorkommen(h, LEITSATZ), n).toBe(1);
      // en HAUT : avant la tablist et avant le panneau (Mein : <p class="tb-leitsatz"> ; Team : dans la ligne de titre)
      expect(leitsatzPos(h), n).toBeLessThan(h.indexOf('role="tablist"'));
      expect(leitsatzPos(h), n).toBeLessThan(h.indexOf('role="tabpanel"'));
      if (n.startsWith("team")) expect(h, n).toMatch(/<p class="tb-kopf-unter"[^>]*><strong>[^<]*<\/strong> · <span class="tb-leitsatz">/);
      else expect(h, n).toContain(`<p class="tb-leitsatz">${LEITSATZ}</p>`);
    }
    // Mein sous la bande : la bande porte titre et onglets ; le Leitsatz de la page reste celui d'hier (en tête)
    const band = mein("tag", true);
    expect(band, "mein band").not.toContain("tb-leitsatz-fuss");
    expect(band, "mein band").toContain(`<p class="tb-leitsatz">${LEITSATZ}</p>`);
  });
});

describe("② clé design AN, Team : le Leitsatz en bas une fois, aucun avec la bande", () => {
  it.each(TEAM_REITER)("onglet %s", (r) => {
    karte(AN);
    const h = team(r);
    expect(h).toContain('data-design="ja"');
    expect(vorkommen(h, LEITSATZ)).toBe(1);
    expect(h).toMatch(FUSS_AM_ENDE);
    expect(leitsatzPos(h)).toBeGreaterThan(h.indexOf('role="tabpanel"'));
    // la ligne de titre se tait sur le Leitsatz
    expect(h).toMatch(/<p class="tb-kopf-unter"[^>]*><strong>[^<]*<\/strong><\/p>/);
    expect(h).not.toContain('<span class="tb-leitsatz">');
    // avec la bande (lot 7, n° 2) : la bande porte la phrase du Ressort, l'écran rend le Leitsatz EN BAS, une fois
    const b = team(r, true);
    expect(b).toContain('data-design="ja"');
    expect(b, "les onglets du Team passent à la bande").not.toContain('aria-label="Bereiche"');
    expect(vorkommen(b, LEITSATZ), "bande").toBe(1);
    expect(b, "bande").toMatch(FUSS_AM_ENDE);
    expect(D.band.length, "bande annoncée").toBeGreaterThan(0);
    expect(D.band.every((x) => x === TEAM_SATZ), "bande : la phrase du Ressort").toBe(true);
  });
});

describe("③ clé design AN, Mein : le Leitsatz en bas, dernier enfant, une fois", () => {
  it.each(ANSICHTEN)("vue %s : sa saisie (sans et avec la bande) et la lecture d'un autre", (a) => {
    karte(AN);
    for (const [n, h] of [["eigen", mein(a)], ["eigen band", mein(a, true)], ["lesen", lesen(a)]]) {
      expect(vorkommen(h, LEITSATZ), n).toBe(1);
      expect(h, n).toMatch(FUSS_AM_ENDE);
      expect(h, n).not.toContain(`<p class="tb-leitsatz">`);
      // après le panneau (la charpente .tb-zwei de sa saisie, le tabpanel/region de la lecture)
      const panel = n === "lesen" ? h.lastIndexOf('role="tabpanel"') : h.indexOf('class="tb-zwei-arbeit"');
      expect(panel, n).toBeGreaterThan(0);
      expect(leitsatzPos(h), n).toBeGreaterThan(panel);
    }
    expect(lesen(a)).not.toContain("tb-zwei");
    expect(mein(a)).toContain('class="tb-zwei"');
  });
});

describe("④ NIT1 (L4) : aucun avertissement React « unique key »", () => {
  const ALLES = { "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an", "tagesbericht:uebergabe": "an" };
  it.each([["AN", { ...AN, ...ALLES }], ["AUS", { [M]: "an", ...ALLES }]])("clé design %s : sa saisie et la lecture d'un autre, 4 vues", (_n, k) => {
    karte(k);
    // chaque rendu à part : React ne redit pas deux fois le même avertissement dans un module, et le rendu serveur
    // le donne à chaque appel — on compte donc par écran
    const warnungen = (rendre) => {
      const fehler = [];
      const spion = vi.spyOn(console, "error").mockImplementation((...a) => { fehler.push(a.map(String).join(" ")); });
      try { rendre(); } finally { spion.mockRestore(); }
      return fehler.filter((f) => /unique "key"|unique key/i.test(f));
    };
    for (const a of ANSICHTEN) {
      expect(warnungen(() => lesen(a)), "lecture d'un autre · " + a).toEqual([]);
      expect(warnungen(() => mein(a)), "sa saisie · " + a).toEqual([]);
      // un profil sans nurLesen passe aussi par designLesen : Ziele, Zielgespräch et Übergabe, les trois (nachPanel)
      expect(warnungen(() => rendern(<MeinTagesbericht heute={HEUTE} ansicht={a} profil={DEMO_PROFILE.ben} bandMelden={false} />)), "profil sans nurLesen · " + a).toEqual([]);
    }
  });
});

describe("⑤ lot 7 (n° 2) : la phrase de la bande n'est jamais le Leitsatz sous la clé", () => {
  it("clé AN : Team et Mein (sans fonction ce jour-là) annoncent une phrase, pas le Leitsatz", () => {
    karte(AN);
    team("cockpit", true);
    expect(D.band.length).toBeGreaterThan(0);
    expect(D.band).not.toContain(LEITSATZ);
    for (const a of ANSICHTEN) {
      // avant le Stamm de la démo (START 2026-01-01) : aucune fonction portée, la sous-ligne est vide — hier, la bande disait alors le Leitsatz
      const h = rendern(<MeinTagesbericht heute="2025-12-29" ansicht={a} />, true);
      expect(D.band.length, a).toBeGreaterThan(0);
      expect(D.band, a).not.toContain(LEITSATZ);
      expect(D.band.every((x) => typeof x === "string" && x.length > 0), a).toBe(true);
      expect(vorkommen(h, LEITSATZ), a).toBe(1);
      expect(h, a).toMatch(FUSS_AM_ENDE);
    }
  });
  it.each(Object.keys(AUS))("clé AUS (%s) : Team annonce le Leitsatz d'hier", (name) => {
    karte(AUS[name]);
    team("cockpit", true);
    expect(D.band.length).toBeGreaterThan(0);
    expect(D.band.every((x) => x === LEITSATZ)).toBe(true);
    // Mein avant le Stamm (aucune fonction) : la bande disait le Leitsatz — le cas que la clé AN corrige
    rendern(<MeinTagesbericht heute="2025-12-29" ansicht="tag" />, true);
    expect(D.band).toContain(LEITSATZ);
  });
});
