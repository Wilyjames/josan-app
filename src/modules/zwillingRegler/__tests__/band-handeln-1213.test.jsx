// ============================================================
//  Z1 · Fähigkeit 9 « Handeln » (13.12.2026) — BANC DE LA MEILLEURE ACTION DE LA BANDE QUI PART SEULE
//  (clé zwilling:band_handeln_1213 ; règle : lib/ketten/eineHand.js, seuil HAND_NOETIG_SAMMEL = 3, décision Z1).
//   ① AUS = hier : la bande rend la même chose, aucun appel (seule main, Verlauf)
//   ② sous le seuil, sans ligne, sans seule main → un clic seulement
//   ③ niveau ≥ 3 + écriture du module + inverse sûr → part UNE fois, Verlauf écrit, « Rückgängig » offert
//   ④ sans inverse sûr → jamais seule ; domaines interdits (paie, absences, santé, accident, Lohn-Prüfassistent) → jamais
//   ⑤ Übung / démo → jamais
//   ⑥ l'état réel : BAND_HANDLUNGEN est vide → aucun écran ne gagne la capacité 9 ; le clic « Zuerst » n'écrit rien
//   ⑦ les lignes eig=true du catalogue ne sont pas touchées
//  Les « écritures du module » de ③ sont des DOUBLURES de banc : elles prouvent le mécanisme, pas un écran réel.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});

import { HAND_NOETIG_SAMMEL } from "../../../lib/ketten/eineHand.js";
import { REGEL_AUSLOESER } from "../etape5/regelAusloeser.js";
import { MODUL_KARTE } from "../etape5/modulKarte.js";
import { MODUL_BAND_SCHALTER } from "../etape5/schalter.js";
import ZwillingModulBand from "../etape5/ZwillingModulBand.jsx";
import { _einmalJeTabVergessen } from "../../../lib/dokument/einmalJeTab.js";
import {
  BAND_HANDELN_SCHALTER, BAND_HANDELN_STUFE, BAND_HANDLUNGEN, BAND_HANDELN_VERLAUF, BAND_HANDELN_NIE_VIEW, BAND_HANDELN_NIE_REGEL,
  bandHandelnPruefen, bandHandelnAusfuehren, bandHandelnVerboten, bandHandelnViews, handStufeFuerZeile, bandHandelnSchluessel,
} from "../verhalten/bandHandeln.js";
import { bandHandelnLauf, bandHandelnAn } from "../verhalten/useBandHandeln.js";
import { faehigkeitenJeAnsicht } from "../verhalten/faehigkeiten.js";
import { ZWILLING_GESCHUETZT } from "../../../lib/entscheidungen.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const KAT = REGEL_AUSLOESER.ln_fehlt.id;   // ligne eig=false, domaine leistung
const fall = (id, x = {}) => ({ id, regel: "ln_fehlt", schwere: "orange", impakt: "geld", text: "LN fehlt", ursache: "Kein LN.",
  ziel: "ln", anker: "ln.x", anzahl: 1, beleg: {}, nichtGemessen: false, ...x });
const handMit = (stufe, katalog_id = KAT) => ({ an: true, kette: {}, modell: { testmodell: { katalog_id, stufe, grenze: null } }, dauerauftrag: null });

/** Doublure : l'écriture du module et son inverse, comptées. */
function doublure({ ohneUmkehr = false, views = ["ln"] } = {}) {
  const spur = { schreiben: [], umkehren: [] };
  const handlung = { views, quelle: "banc", text: "LN anfordern (Banc)", schreiben: async (f) => { spur.schreiben.push(f.id); } };
  if (!ohneUmkehr) handlung.umkehren = async (f) => { spur.umkehren.push(f.id); };
  return { spur, handlungen: { ln_fehlt: handlung } };
}
const basis = (x = {}) => ({ an: true, bandAn: true, uebung: false, view: "ln", schutz: null, fakt: fall("ln_fehlt:a"), ...x });

beforeEach(() => { KARTE.an = new Set(); _einmalJeTabVergessen(); });

describe("① AUS = hier", () => {
  it("clé absente : la bande rend exactement la même chose qu'avec la seule clé de la bande", () => {
    KARTE.an = new Set([MODUL_BAND_SCHALTER]);
    expect(bandHandelnAn()).toBe(false);
    const vorher = r(h(ZwillingModulBand, { view: "ln", drole: "chefin", faelle: [fall("ln_fehlt:a")], an: true }));
    expect(vorher).toContain('data-geste="beste-aktion"');
    expect(vorher).not.toContain("gehandelt");
    expect(vorher).not.toContain("Rückgängig");
    KARTE.an = new Set([MODUL_BAND_SCHALTER, BAND_HANDELN_SCHALTER]);
    expect(r(h(ZwillingModulBand, { view: "ln", drole: "chefin", faelle: [fall("ln_fehlt:a")], an: true }))).toBe(vorher);   // rien n'est parti : rien de plus
  });
  it("clé absente : aucun appel (ni seule main, ni Verlauf, ni écriture)", async () => {
    const { spur, handlungen } = doublure();
    const lesen = vi.fn(async () => handMit(4)); const verlauf = vi.fn(async () => ({})); const hat = vi.fn(async () => false);
    expect(await bandHandelnLauf({ ...basis(), an: false, handlungen, lesen, verlauf, hat })).toBe(null);
    expect(await bandHandelnLauf({ ...basis(), bandAn: false, handlungen, lesen, verlauf, hat })).toBe(null);
    expect(lesen).not.toHaveBeenCalled(); expect(verlauf).not.toHaveBeenCalled(); expect(hat).not.toHaveBeenCalled();
    expect(spur.schreiben).toEqual([]);
  });
});

describe("② sous le seuil → un clic", () => {
  it("le seuil est celui de la seule main (niveau 3, décision Z1)", () => {
    expect(BAND_HANDELN_STUFE).toBe(HAND_NOETIG_SAMMEL);
    expect(BAND_HANDELN_STUFE).toBe(3);
  });
  it("niveaux 1 et 2 : wartet auf Ja ; ligne absente : ohne Zeile ; seule main éteinte : rien", async () => {
    const { spur, handlungen } = doublure();
    for (const s of [1, 2]) expect(bandHandelnPruefen({ ...basis(), handlungen, hand: handMit(s) })).toMatchObject({ darf: false, grund: "stufe", stufe: s });
    expect(bandHandelnPruefen({ ...basis(), handlungen, hand: handMit(4, "andere0000") })).toMatchObject({ darf: false, grund: "ohne_zeile" });
    expect(bandHandelnPruefen({ ...basis(), handlungen, hand: null })).toMatchObject({ darf: false, grund: "eine_hand_aus" });
    expect(bandHandelnPruefen({ ...basis(), handlungen, hand: { ...handMit(4), an: false } })).toMatchObject({ darf: false, grund: "eine_hand_aus" });
    const verlauf = vi.fn(async () => ({}));
    for (const s of [1, 2]) expect(await bandHandelnLauf({ ...basis(), handlungen, lesen: async () => handMit(s), verlauf, hat: async () => false })).toBe(null);
    expect(await bandHandelnLauf({ ...basis(), handlungen, lesen: async () => null, verlauf, hat: async () => false })).toBe(null);
    expect(spur.schreiben).toEqual([]); expect(verlauf).not.toHaveBeenCalled();
  });
  it("fait non mesuré ou sans id : rien", () => {
    const { handlungen } = doublure();
    expect(bandHandelnPruefen({ ...basis({ fakt: fall("x", { nichtGemessen: true }) }), handlungen, hand: handMit(4) }).darf).toBe(false);
    expect(bandHandelnPruefen({ ...basis({ fakt: fall("") }), handlungen, hand: handMit(4) }).darf).toBe(false);
  });
  it("handStufeFuerZeile lit kette, modell et dauerauftrag de la seule main, rien d'autre", () => {
    expect(handStufeFuerZeile({ an: true, kette: { "x#1": { katalog_id: KAT, stufe: 3 } } }, KAT)).toBe(3);
    expect(handStufeFuerZeile({ an: true, kette: {}, dauerauftrag: { katalog_id: KAT, stufe: 4 } }, KAT)).toBe(4);
    expect(handStufeFuerZeile({ an: false, kette: { "x#1": { katalog_id: KAT, stufe: 3 } } }, KAT)).toBe(null);
    expect(handStufeFuerZeile(null, KAT)).toBe(null);
  });
});

describe("③ niveau ≥ 3 + écriture + inverse → une fois, Verlauf, Rückgängig", () => {
  it("niveau 3 et 4 : part via l'écriture du module, une ligne au Verlauf, puis Rückgängig (une fois)", async () => {
    for (const s of [3, 4]) {
      _einmalJeTabVergessen();
      const { spur, handlungen } = doublure();
      const verlauf = vi.fn(async (e) => ({ ...e, id: "v1" }));
      const erg = await bandHandelnLauf({ ...basis(), handlungen, lesen: async () => handMit(s), verlauf, hat: async () => false, profil: "chefin" });
      expect(erg).toBeTruthy();
      expect(spur.schreiben).toEqual(["ln_fehlt:a"]);
      expect(verlauf).toHaveBeenCalledTimes(1);
      expect(verlauf.mock.calls[0][0]).toMatchObject({ aktion: BAND_HANDELN_VERLAUF.gehandelt, ref: "ln_fehlt:a", domaene: "zwilling",
        details: { view: "ln", regel: "ln_fehlt", katalog_id: KAT, stufe: s, schluessel: bandHandelnSchluessel("ln", fall("ln_fehlt:a")) } });
      expect(typeof erg.rueckgaengig).toBe("function");
      expect(await erg.rueckgaengig()).toEqual({ zurueck: true });
      expect(spur.umkehren).toEqual(["ln_fehlt:a"]);
      expect(verlauf.mock.calls[1][0]).toMatchObject({ aktion: BAND_HANDELN_VERLAUF.zurueck, ref: "ln_fehlt:a" });
      expect(await erg.rueckgaengig()).toEqual({ zurueck: false, grund: "schon" });
      expect(spur.umkehren).toHaveLength(1);
    }
  });
  it("une seule fois par fait : même onglet (einmalJeTab) et après rechargement (Verlauf)", async () => {
    const { spur, handlungen } = doublure();
    const verlauf = vi.fn(async (e) => e);
    const lauf = (x = {}) => bandHandelnLauf({ ...basis(), handlungen, lesen: async () => handMit(3), verlauf, hat: async () => false, ...x });
    expect(await lauf()).toBeTruthy();
    expect(await lauf()).toBe(null);
    expect(spur.schreiben).toEqual(["ln_fehlt:a"]);
    _einmalJeTabVergessen();   // nouvel onglet : le Verlauf le sait
    const schluessel = bandHandelnSchluessel("ln", fall("ln_fehlt:a"));
    expect(await lauf({ hat: async (k) => k === schluessel })).toBe(null);
    _einmalJeTabVergessen();   // Verlauf illisible : on ne part pas
    expect(await lauf({ hat: async () => { throw new Error("nicht gelesen"); } })).toBe(null);
    expect(spur.schreiben).toEqual(["ln_fehlt:a"]);
    expect(await lauf({ fakt: fall("ln_fehlt:b") })).toBeTruthy();   // un autre fait : le sien
    expect(spur.schreiben).toEqual(["ln_fehlt:a", "ln_fehlt:b"]);
  });
  it("écriture en échec : pas de Verlauf, pas de Rückgängig ; sans Verlauf : rien ne part", async () => {
    const { handlungen } = doublure();
    handlungen.ln_fehlt.schreiben = async () => { throw new Error("refus"); };
    const verlauf = vi.fn(async (e) => e);
    expect(await bandHandelnLauf({ ...basis(), handlungen, lesen: async () => handMit(4), verlauf, hat: async () => false })).toBe(null);
    expect(verlauf).not.toHaveBeenCalled();
    _einmalJeTabVergessen();
    const d = doublure();
    const p = bandHandelnPruefen({ ...basis(), handlungen: d.handlungen, hand: handMit(4) });
    expect(await bandHandelnAusfuehren(p, { view: "ln", fakt: fall("ln_fehlt:a"), verlauf: null })).toEqual({ lief: false, grund: "ohne_verlauf" });
    expect(d.spur.schreiben).toEqual([]);
  });
  it("une action hors de ses écrans reste un clic", () => {
    const { handlungen } = doublure({ views: ["ln"] });
    expect(bandHandelnPruefen({ ...basis({ view: "postfach" }), handlungen, hand: handMit(4) })).toMatchObject({ darf: false, grund: "nur_klick" });
  });
});

describe("④ sans inverse sûr, domaines interdits → jamais", () => {
  it("sans inverse : jamais seule, même au niveau 4, et sans aucun appel", async () => {
    const { spur, handlungen } = doublure({ ohneUmkehr: true });
    const lesen = vi.fn(async () => handMit(4));
    expect(bandHandelnPruefen({ ...basis(), handlungen, hand: handMit(4) })).toMatchObject({ darf: false, grund: "ohne_rueckweg" });
    expect(await bandHandelnLauf({ ...basis(), handlungen, lesen, verlauf: vi.fn(), hat: async () => false })).toBe(null);
    expect(lesen).not.toHaveBeenCalled(); expect(spur.schreiben).toEqual([]);
    expect(bandHandelnViews(handlungen)).toEqual([]);
  });
  it("paie (toute vue de paie, schutz lohn), absences, santé, accident, Lohn-Prüfassistent : jamais, même au niveau 4", async () => {
    const lohnViews = Object.entries(MODUL_KARTE).filter(([, m]) => m.schutz === "lohn").map(([v]) => v);
    expect(lohnViews.length).toBeGreaterThan(0);
    const verboten = [...lohnViews, "abwesenheiten", "urlaubverw", "medizinisch", "arbeitsunfall", "lohnpruefung", "lohn_pruefassistent"];
    for (const v of verboten) expect(BAND_HANDELN_NIE_VIEW.includes(v) || bandHandelnVerboten({ view: v }), v).toBe(true);
    for (const v of verboten) {
      const { spur, handlungen } = doublure({ views: [v] });
      const schutz = MODUL_KARTE[v] ? MODUL_KARTE[v].schutz || null : null;
      const lesen = vi.fn(async () => handMit(4));
      expect(bandHandelnPruefen({ ...basis({ view: v, schutz }), handlungen, hand: handMit(4) }), v).toMatchObject({ darf: false, grund: "geschuetzt" });
      expect(await bandHandelnLauf({ ...basis({ view: v, schutz }), handlungen, lesen, verlauf: vi.fn(), hat: async () => false })).toBe(null);
      expect(lesen).not.toHaveBeenCalled(); expect(spur.schreiben).toEqual([]);
      expect(bandHandelnViews(handlungen), v).toEqual([]);
    }
    for (const regel of ZWILLING_GESCHUETZT) expect(BAND_HANDELN_NIE_REGEL, regel).toContain(regel);
    // schutz « lohn » seul suffit, quelle que soit la vue
    const { handlungen } = doublure();
    expect(bandHandelnPruefen({ ...basis({ schutz: "lohn" }), handlungen, hand: handMit(4) }).grund).toBe("geschuetzt");
    // les règles de paie, d'absence, d'accident : jamais, même sur un écran permis
    for (const regel of ["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen", "arbeitsunfall_gemeldet", "krank_offen", "vorsorge_faellig"]) {
      const hd = { [regel]: { views: ["ln"], schreiben: async () => {}, umkehren: async () => {} } };
      const kat = REGEL_AUSLOESER[regel] ? REGEL_AUSLOESER[regel].id : "x";
      expect(bandHandelnPruefen({ ...basis({ fakt: fall("f", { regel }) }), handlungen: hd, hand: handMit(4, kat) }).grund, regel).toBe("geschuetzt");
      expect(bandHandelnViews(hd), regel).toEqual([]);
    }
  });
});

describe("⑤ Übung / démo → jamais", () => {
  it("uebung vrai (ou non dit) : rien, aucun appel, même au niveau 4 avec inverse", async () => {
    const { spur, handlungen } = doublure();
    const lesen = vi.fn(async () => handMit(4));
    expect(bandHandelnPruefen({ ...basis({ uebung: true }), handlungen, hand: handMit(4) }).grund).toBe("uebung");
    expect(bandHandelnPruefen({ ...basis({ uebung: undefined }), handlungen, hand: handMit(4) }).grund).toBe("uebung");
    expect(await bandHandelnLauf({ ...basis({ uebung: true }), handlungen, lesen, verlauf: vi.fn(), hat: async () => false })).toBe(null);
    expect(lesen).not.toHaveBeenCalled(); expect(spur.schreiben).toEqual([]);
  });
});

describe("⑥ l'état réel : aucun écran ne gagne la capacité 9", () => {
  it("BAND_HANDLUNGEN est vide ; aucune vue n'a d'action exécutable", () => {
    expect(Object.keys(BAND_HANDLUNGEN)).toEqual([]);
    expect(bandHandelnViews()).toEqual([]);
  });
  it("le clic « Zuerst » de la bande n'écrit rien : il ouvre l'ancre (go)", () => {
    const band = lies("src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx");
    expect(band).toContain('data-geste="beste-aktion" onClick={() => gehe(s.beste)}');
    expect(band).toContain("const gehe = (e) => { if (typeof go === \"function\") go(view, e && e.anker ? { anker: e.anker } : undefined); };");
  });
  it("aucune ligne du catalogue d'une règle de la bande n'est rattachée à la seule main (kette / modell / dauerauftrag)", () => {
    const mig = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f.endsWith(".sql")).map((f) => lies(`supabase/migrations/${f}`)).join("\n");
    const anker = new Set([...mig.matchAll(/\{"art":"(?:kette|modell)","element":"[^"]+","id":"([0-9a-f]{10})"/g)].map((m) => m[1]));
    expect(anker.size).toBeGreaterThan(50);
    anker.add("eb9e8e1432");   // la ligne du Dauerauftrag
    for (const [regel, a] of Object.entries(REGEL_AUSLOESER)) expect(anker.has(a.id), regel).toBe(false);
  });
  it("le monde réel, clé allumée : rien ne part, aucune lecture de la seule main", async () => {
    KARTE.an = new Set([MODUL_BAND_SCHALTER, BAND_HANDELN_SCHALTER]);
    const lesen = vi.fn(async () => handMit(4));
    for (const regel of Object.keys(REGEL_AUSLOESER)) {
      expect(await bandHandelnLauf({ ...basis({ fakt: fall(`${regel}:x`, { regel }) }), lesen, verlauf: vi.fn(), hat: async () => false })).toBe(null);
    }
    expect(lesen).not.toHaveBeenCalled();
  });
  it("faehigkeiten : Handeln n'est coché sur aucun écran (✓ seulement là où ce banc prouve une action exécutable)", () => {
    const M = faehigkeitenJeAnsicht();
    const views = new Set(bandHandelnViews());
    for (const [v, z] of Object.entries(M)) expect(z.handeln.da, v).toBe(views.has(v));
  });
});

describe("⑦ catalogue", () => {
  it("les lignes eig=true restent telles quelles ; le code n'écrit pas le catalogue", () => {
    const kat = JSON.parse(lies("docs/ZWILLING-1213/KATALOG-1213.json"));
    const eig = kat.filter((z) => z.eig === true);
    expect(eig.length).toBeGreaterThan(0);
    for (const f of ["src/modules/zwillingRegler/verhalten/bandHandeln.js", "src/modules/zwillingRegler/verhalten/useBandHandeln.js"]) {
      const s = lies(f);
      expect(s).not.toMatch(/KATALOG-1213|zwilling_katalog|zwilling_autonomie_setzen|writeFile/);
    }
    for (const [regel, a] of Object.entries(REGEL_AUSLOESER)) if (a.eig) expect(kat.find((z) => z.id === a.id).eig, regel).toBe(true);
  });
});
