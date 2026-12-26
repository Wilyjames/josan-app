// ============================================================
//  Z1 · Fähigkeit 9 « Handeln » (13.12.2026) — BANC DE LA MEILLEURE ACTION DE LA BANDE QUI PART SEULE
//  (clé zwilling:band_handeln_1213 ; règle : lib/ketten/eineHand.js, seuil HAND_NOETIG_SAMMEL = 3, décision Z1).
//   ① AUS = hier : la bande rend la même chose, aucun appel (seule main, Verlauf)
//   ② sous le seuil, sans ligne, sans seule main → un clic seulement
//   ③ niveau ≥ 3 + écriture du module + inverse sûr → part UNE fois, Verlauf écrit, « Rückgängig » offert
//   ④ sans inverse sûr → jamais seule ; domaines interdits (paie, absences, santé, accident, Lohn-Prüfassistent) → jamais
//   ⑤ Übung / démo → jamais
//   ⑥ l'état réel : UNE action reliée (ln_unterschrift_fehlt, écran ln) → seul ln gagne la capacité 9 ; le clic « Zuerst » n'écrit rien
//      (tour 3, accord Z1 : l'assertion « BAND_HANDLUNGEN est vide » d'hier devient « exactement cette entrée »)
//   ⑦ les lignes eig=true du catalogue ne sont pas touchées
//   ⑧ l'action RÉELLE « Unterschrift anfordern » : part seule au niveau ≥ 3 (clé 'band' de la seule main), reste un clic
//      en dessous, sans écran ouvert, sans droit, ou si la Glocke existe déjà ; Rückgängig retire ce qu'elle a posé
//   ⑨ l'action RÉELLE « LN anfordern » (accord Z1 ②, 740500) : première demande seule, au niveau ≥ 3 ; une demande
//      ouverte (relance) → reste un clic ; Rückgängig = erledigen (@rueckweg de la porte)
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
import { bandKontextSetzen, _bandKontextLeeren } from "../verhalten/bandKontext.js";
import { LN_UNTERSCHRIFT, LN_UNTERSCHRIFT_KATALOG, LN_FEHLT, LN_FEHLT_KATALOG, LN_FEHLT_GRUND } from "../verhalten/bandHandlungLn.js";
import { unterschriftAnfordern, unterschriftGlocken } from "../../ln/unterschriftAnfordern.js";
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

beforeEach(() => { KARTE.an = new Set(); _einmalJeTabVergessen(); _bandKontextLeeren(); });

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
  it("23.12.2026 : l'action seule reste « Zwilling » et dit la session ; Rückgängig (un clic) nomme la personne", async () => {
    const { handlungen } = doublure();
    const verlauf = vi.fn(async (e) => e);
    const erg = await bandHandelnLauf({ ...basis(), handlungen, lesen: async () => handMit(3), verlauf, hat: async () => false, person: () => "Anna Beispiel" });
    expect(verlauf.mock.calls[0][0]).toMatchObject({ akteur: "Zwilling", details: { sitzung: "Anna Beispiel" } });
    expect(verlauf.mock.calls[0][0].details).not.toHaveProperty("ueber");
    await erg.rueckgaengig();
    expect(verlauf.mock.calls[1][0]).toMatchObject({ aktion: BAND_HANDELN_VERLAUF.zurueck, akteur: "Anna Beispiel", details: { ueber: "Mein digitaler Zwilling" } });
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

describe("⑥ l'état réel : seul l'écran ln gagne la capacité 9", () => {
  it("BAND_HANDLUNGEN = exactement « Unterschrift anfordern » et « LN anfordern » ; seule la vue ln a une action exécutable", () => {
    expect(Object.keys(BAND_HANDLUNGEN)).toEqual(["ln_unterschrift_fehlt", "ln_fehlt"]);
    expect(BAND_HANDLUNGEN.ln_unterschrift_fehlt).toBe(LN_UNTERSCHRIFT);
    expect(BAND_HANDLUNGEN.ln_fehlt).toBe(LN_FEHLT);
    expect(bandHandelnViews()).toEqual(["ln"]);
  });
  it("la ligne de l'action (ebf8ef5cfe) est une « aktion » eig=false, rattachée art='band' par la migration 740400", () => {
    const kat = JSON.parse(lies("docs/ZWILLING-1213/KATALOG-1213.json"));
    const z = kat.find((x) => x.id === LN_UNTERSCHRIFT_KATALOG);
    expect(z).toMatchObject({ art: "aktion", eig: false });
    const mig = lies("supabase/migrations/20261213740400_zwilling_band_eine_hand.sql");
    expect(mig).toMatch(/select 'band', 'ln_unterschrift_fehlt', k\.id, true/);
    expect(mig).toMatch(/where k\.id = 'ebf8ef5cfe' and k\.herkunft is distinct from 'inhaberin'/);
  });
  it("le clic « Zuerst » de la bande n'écrit rien : il ouvre l'ancre (go)", () => {
    const band = lies("src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx");
    expect(band).toContain('data-geste="beste-aktion" onClick={() => gehe(s.beste)}');
    expect(band).toContain("const gehe = (e) => { if (typeof go === \"function\") go((e && e.sicht) || view, e && e.anker ? { anker: e.anker } : undefined); };");
  });
  it("aucune ligne du catalogue d'une règle de la bande n'est rattachée à la seule main (kette / modell / dauerauftrag)", () => {
    // n°66 (C3 NP-1220) : une migration dont le NOM est de la paie n'est jamais lue (exclue par le nom AVANT la lecture, comptée : 79).
    const alleSql = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f.endsWith(".sql"));
    const ohneLohn = alleSql.filter((f) => !/lohn/i.test(f));
    expect(alleSql.length - ohneLohn.length, "migrations de paie exclues par le nom (limite déclarée, n°66)").toBe(92);   // + 1 : 20261226010500_lohnkosten_ein_monat_nach_dem_anderen_1226 (les Kosten mois par mois ; ne nomme pas zwilling, relu)   // + 1 : 20261224020000_planung_lohn_angekuendigt_1225 (Z4 : ein angekündigter Auftrag wartet auf ein Ja ; ordnet keine Zeile zu)   // + 1 : 20261224019900_planung_lohn_nebenan_1225 (COORD : « seulement proposition » pour les Abläufe d'à côté) ; elle nomme le catalogue, elle est donc lue ci-dessous   // + 1 : 20261224017000_mein_feiertagslohn_1225 (MA-3, ne nomme pas zwilling)   // + 1 : 20261224015600_lohnpfaendung_lesen_1224 (Z4 : qui lit une Pfändung ; aucune ligne du catalogue)   // + 1 : 20261224015400_lohnkosten_server_abschluss_1224 (Z4 : un magasin de plus dans la liste lue ; aucune ligne du catalogue)   // + 1 : 20261224012000_lohnpfaendung_schreibmatrix_1224 (Z4 : une ligne dans la matrice d'écriture ; aucune ligne du catalogue)   // + 1 : 20261224011300_material_lohnabzug_1224 (A4, retenue du Material : ses propres tables et portes, rien de ce que cet essai cherche)   // + 1 : 20261224009200_lohnkosten_server_rechnen_1224 (relue par Z3 : aucune ligne du catalogue)   // + 1 : 20261224003700_lohn_freigegeben_frage_1224 (A6, paie lot 2 : une question, oui ou non ; aucune ligne du catalogue)   // + 1 : 20261224000600_lohn_auszahlung_1224 (h108), relue par Z5 : aucune ligne du catalogue   // + 1 : 20261223638000_dossier_lohn_einmal_1223 (SRV2) : elle crée netz_teile_lohn_schritt_1223 et rien de ce que cet essai cherche   // 81 depuis 20261223520400_verlauf_lohnsaetze_1223 (lecture du Verlauf, aucun calcul ; attend le Chef) ; 80 depuis 20261223460000_lohn_feiertag_namen_1223 (P7, 23.12), qui ne touche pas le catalogue (24.12 : 520400 sort de la tête, ordre du Chef)
    const mig = [...ohneLohn, "20261224019900_planung_lohn_nebenan_1225.sql"].map((f) => lies(`supabase/migrations/${f}`)).join("\n");
    const anker = new Set([...mig.matchAll(/\{"art":"(?:kette|modell)","element":"[^"]+","id":"([0-9a-f]{10})"/g)].map((m) => m[1]));
    expect(anker.size).toBeGreaterThan(50);
    anker.add("eb9e8e1432");   // la ligne du Dauerauftrag
    for (const [regel, a] of Object.entries(REGEL_AUSLOESER)) expect(anker.has(a.id), regel).toBe(false);
  });
  it("le monde réel, clé allumée, aucun écran du module ouvert : rien ne part, aucune lecture de la seule main", async () => {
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

// ⑧ ---------------------------------------------------------------------------------------------------------------------
const DOSSIER = { id: "d-1", wurzel: "w-1", version: 2, dokumentId: "dok-1", aktion: { code: "unterschrift_anfordern" } };
const DOKUMENT = { id: "dok-1", wurzel: "w-1" };
const EMPF = [{ an: "profil-a", name: "Sakra A" }, { an: "profil-b", name: "Sakra B" }];
const handBand = (stufe, katalog_id = LN_UNTERSCHRIFT_KATALOG) => ({ an: true, kette: {}, modell: {}, dauerauftrag: null,
  band: { ln_unterschrift_fehlt: { katalog_id, stufe, grenze: null } } });
const unterschriftFall = () => fall("ln_unterschrift_fehlt:d-1", { regel: "ln_unterschrift_fehlt", text: "Unterschrift oder Seite fehlt" });
/** Le module réel (unterschriftAnfordern, unterschriftGlocken) ; seuls la boîte aux Glocken et les destinataires sont doublés. */
function modulDoublure({ schon = [] } = {}) {
  const kasten = [...schon];
  const repo = {
    meldungenVomTyp: vi.fn(async () => kasten.slice()),
    sende: vi.fn(async (g) => { kasten.push(g); return true; }),
    zurueckziehenAlle: vi.fn(async (ids) => { const weg = new Set(ids); for (let i = kasten.length - 1; i >= 0; i--) if (weg.has(kasten[i].id)) kasten.splice(i, 1); return { entfernt: ids.length }; }),
  };
  return { kasten, repo, module: { unterschriftAnfordern, unterschriftGlocken, dokumentEmpfaenger: () => EMPF, einsaetzeDesDokuments: () => [], repo } };
}
const lnOffen = (x = {}) => bandKontextSetzen("ln", "ln_unterschrift_fehlt", (f) => (f.id === "ln_unterschrift_fehlt:d-1"
  ? { dossier: DOSSIER, dokument: DOKUMENT, data: {}, text: "Leistungsnachweis: Baustelle X · v2\nUnterschrift fehlt", ...x } : null));

describe("⑧ l'action réelle « Unterschrift anfordern »", () => {
  const lauf = (m, x = {}) => bandHandelnLauf({ an: true, bandAn: true, uebung: false, view: "ln", schutz: null, fakt: unterschriftFall(),
    verlauf: vi.fn(async () => ({})), hat: async () => false, ctx: { module: m.module }, ...x });

  it("niveau 3 : part seule (les Glocken du module, ids déterministes), une ligne au Verlauf, Rückgängig les retire", async () => {
    lnOffen();
    const m = modulDoublure();
    const verlauf = vi.fn(async () => ({}));
    const erg = await lauf(m, { lesen: async () => handBand(3), verlauf });
    expect(erg).not.toBe(null);
    expect(erg.pruefung).toMatchObject({ darf: true, stufe: 3, katalog_id: LN_UNTERSCHRIFT_KATALOG });
    expect(erg.grenze).toMatch(/Push-Nachricht.*nicht zurückholen/);   // accord Z1 : la limite est dite à l'écran
    expect(m.kasten.map((g) => g.id)).toEqual(["ln-unterschrift:w-1:v2:profil-a", "ln-unterschrift:w-1:v2:profil-b"]);
    expect(m.kasten.every((g) => g.typ === "ln_unterschrift_angefordert")).toBe(true);
    expect(verlauf).toHaveBeenCalledWith(expect.objectContaining({ aktion: BAND_HANDELN_VERLAUF.gehandelt, details: expect.objectContaining({ katalog_id: LN_UNTERSCHRIFT_KATALOG, stufe: 3 }) }));
    expect(await erg.rueckgaengig()).toEqual({ zurueck: true });
    expect(m.kasten).toEqual([]);
    expect(m.repo.zurueckziehenAlle).toHaveBeenCalledWith(["ln-unterschrift:w-1:v2:profil-a", "ln-unterschrift:w-1:v2:profil-b"]);
    expect(await erg.rueckgaengig()).toMatchObject({ zurueck: false, grund: "schon" });
  });
  it("niveaux 1 et 2 : reste un clic — rien n'est envoyé", async () => {
    for (const s of [1, 2]) {
      _einmalJeTabVergessen(); lnOffen();
      const m = modulDoublure();
      expect(await lauf(m, { lesen: async () => handBand(s) })).toBe(null);
      expect(m.repo.sende).not.toHaveBeenCalled();
    }
  });
  it("le niveau est celui de la ligne de l'ACTION : une autre ligne, ou la clé 'band' absente → ohne Zeile", async () => {
    lnOffen();
    const m = modulDoublure();
    expect(await lauf(m, { lesen: async () => handBand(4, "0000000000") })).toBe(null);
    expect(await lauf(m, { lesen: async () => ({ an: true, kette: {}, modell: {} }) })).toBe(null);
    expect(m.repo.sende).not.toHaveBeenCalled();
  });
  it("écran LN fermé, ou résolveur sans ce dossier (pas le droit, pas de document) : aucun appel, reste un clic", async () => {
    const m = modulDoublure();
    const lesen = vi.fn(async () => handBand(4));
    expect(await lauf(m, { lesen })).toBe(null);
    const weg = bandKontextSetzen("ln", "ln_unterschrift_fehlt", () => null);
    expect(await lauf(m, { lesen })).toBe(null);
    weg();
    expect(lesen).not.toHaveBeenCalled();
    expect(m.repo.sende).not.toHaveBeenCalled();
  });
  it("une Glocke de même id existe déjà (envoyée à la main) : rien ne part, rien n'est retiré", async () => {
    lnOffen();
    const m = modulDoublure({ schon: [{ id: "ln-unterschrift:w-1:v2:profil-b", typ: "ln_unterschrift_angefordert" }] });
    expect(await lauf(m, { lesen: async () => handBand(4) })).toBe(null);
    expect(m.repo.sende).not.toHaveBeenCalled();
    expect(m.repo.zurueckziehenAlle).not.toHaveBeenCalled();
    expect(m.kasten).toHaveLength(1);
  });
  it("envoi interrompu : ce qui est parti est retiré, pas de Verlauf, pas de Rückgängig", async () => {
    lnOffen();
    const m = modulDoublure();
    let n = 0;
    m.repo.sende = vi.fn(async (g) => { if (++n === 2) throw new Error("netz"); m.kasten.push(g); return true; });
    const verlauf = vi.fn(async () => ({}));
    expect(await lauf(m, { lesen: async () => handBand(4), verlauf })).toBe(null);
    expect(m.kasten).toEqual([]);
    expect(verlauf).not.toHaveBeenCalled();
  });
  it("une seule fois par fait (onglet), et jamais en Übung", async () => {
    lnOffen();
    const m = modulDoublure();
    expect(await lauf(m, { lesen: async () => handBand(3) })).not.toBe(null);
    expect(await lauf(m, { lesen: async () => handBand(3) })).toBe(null);
    _einmalJeTabVergessen();
    const m2 = modulDoublure();
    expect(await lauf(m2, { lesen: async () => handBand(4), uebung: true })).toBe(null);
    expect(m2.repo.sende).not.toHaveBeenCalled();
  });
  it("LnPostfach inscrit les entrées de SON bouton (même dossier, document, données, texte), droit « korrektur » exigé", () => {
    const src = lies("src/modules/ln/components/LnPostfach.jsx");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(src).toContain('bandKontextSetzen("ln", "ln_unterschrift_fehlt", (fakt) =>');
    expect(src).toContain("!rechte.korrektur.darf) return null;");
    expect(src).toContain("x.aktion.code === AKTION.UNTERSCHRIFT_ANFORDERN");
    expect(src).toContain("return dokument ? { dossier: d, dokument, data, text: anfrageVon(d) } : null;");
  });
  it("la trace « Vom Zwilling erledigt » dit la limite à côté de « Rückgängig » (accord Z1)", () => {
    const band = lies("src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx");
    expect(band).toContain('{h.grenze ? <span className="zmb-fall-m" data-geste="rueckgaengig-grenze" style={GRENZE_STIL}>{" "}{tt(h.grenze)}</span> : null}');
    expect(LN_UNTERSCHRIFT.grenze).toBe("Rückgängig entfernt die Glocke in der App; eine Push-Nachricht, die schon angezeigt wurde, lässt sich nicht zurückholen.");
  });
});

// ⑨ ---------------------------------------------------------------------------------------------------------------------
const BOX = { key: "KW50|2", bi: 2, title: "Baustelle Nord · Gleis 3", needsLn: true };
const handFehlt = (stufe, katalog_id = LN_FEHLT_KATALOG) => ({ an: true, kette: {}, modell: {}, dauerauftrag: null,
  band: { ln_fehlt: { katalog_id, stufe, grenze: null } } });
const fehltFall = () => fall("ln_fehlt:s-17", { regel: "ln_fehlt", baustelle: "Baustelle Nord · Gleis 3", tag: "2026-12-09" });
/** L'écran Zeitraum doublé : la box du fait, sa porte (mgmt.lnAnfordern), la file des demandes ; l'inverse est la porte erledigen. */
function zeitraumDoublure({ offen = false, mahnungen = 0 } = {}) {
  const anfragen = offen ? [{ key: BOX.key, status: "offen", mahnungen: 0 }] : [];
  const spur = { angefordert: 0, erledigt: [] };
  const anfordern = vi.fn(async () => { spur.angefordert++; const e = { id: "anf-1", key: BOX.key, status: "offen", mahnungen }; anfragen.push(e); return e; });
  const lnAnfrage = { erledigen: vi.fn(async ({ key, grund }) => { const a = anfragen.find((x) => x.key === key && x.status === "offen"); if (!a) return { geaendert: 0 }; a.status = "erledigt"; spur.erledigt.push(grund); return { geaendert: 1 }; }) };
  const weg = bandKontextSetzen("ln", "ln_fehlt", (f) => (f.id === "ln_fehlt:s-17" && !anfragen.some((a) => a.key === BOX.key && a.status === "offen")
    ? { box: BOX, offen: () => anfragen.some((a) => a.key === BOX.key && a.status === "offen"), anfordern } : null));
  return { anfragen, spur, anfordern, lnAnfrage, weg };
}

describe("⑨ l'action réelle « LN anfordern » (première demande seule)", () => {
  const lauf = (z, x = {}) => bandHandelnLauf({ an: true, bandAn: true, uebung: false, view: "ln", schutz: null, fakt: fehltFall(),
    verlauf: vi.fn(async () => ({})), hat: async () => false, ctx: { lnAnfrage: z.lnAnfrage }, ...x });

  it("niveau 3 : la porte du bouton part une fois, une ligne au Verlauf ; Rückgängig = erledigen avec son motif", async () => {
    const z = zeitraumDoublure();
    const verlauf = vi.fn(async () => ({}));
    const erg = await lauf(z, { lesen: async () => handFehlt(3), verlauf });
    expect(erg).not.toBe(null);
    expect(erg.pruefung).toMatchObject({ darf: true, stufe: 3, katalog_id: LN_FEHLT_KATALOG });
    expect(z.anfordern).toHaveBeenCalledTimes(1);
    expect(erg.grenze).toMatch(/schließt die Anforderung.*Push-Nachricht.*nicht zurückholen/);
    expect(verlauf).toHaveBeenCalledWith(expect.objectContaining({ aktion: BAND_HANDELN_VERLAUF.gehandelt, details: expect.objectContaining({ katalog_id: LN_FEHLT_KATALOG, stufe: 3 }) }));
    expect(await erg.rueckgaengig()).toEqual({ zurueck: true });
    expect(z.lnAnfrage.erledigen).toHaveBeenCalledWith({ key: BOX.key, grund: LN_FEHLT_GRUND });
    expect(z.anfragen[0].status).toBe("erledigt");
    z.weg();
  });
  it("niveaux 1 et 2 : reste un clic — rien n'est demandé", async () => {
    for (const st of [1, 2]) {
      _einmalJeTabVergessen();
      const z = zeitraumDoublure();
      expect(await lauf(z, { lesen: async () => handFehlt(st) })).toBe(null);
      expect(z.anfordern).not.toHaveBeenCalled();
      z.weg();
    }
  });
  it("une demande déjà ouverte sur la box (ce serait une relance) : rien ne part, aucune lecture de la seule main", async () => {
    const z = zeitraumDoublure({ offen: true });
    const lesen = vi.fn(async () => handFehlt(4));
    expect(await lauf(z, { lesen })).toBe(null);
    expect(lesen).not.toHaveBeenCalled();
    expect(z.anfordern).not.toHaveBeenCalled();
    z.weg();
  });
  it("si la porte rend malgré tout une relance (course), Rückgängig le dit impossible — aucun faux retour", async () => {
    const z = zeitraumDoublure({ mahnungen: 1 });
    const erg = await lauf(z, { lesen: async () => handFehlt(4) });
    expect(erg).not.toBe(null);
    expect(await erg.rueckgaengig()).toMatchObject({ zurueck: false, grund: "fehler" });
    expect(z.lnAnfrage.erledigen).not.toHaveBeenCalled();
    z.weg();
  });
  it("niveau de la ligne de l'ACTION seulement ; écran Zeitraum fermé : rien", async () => {
    const z = zeitraumDoublure();
    expect(await lauf(z, { lesen: async () => handFehlt(4, REGEL_AUSLOESER.ln_fehlt.id) })).toBe(null);
    z.weg();
    const lesen = vi.fn(async () => handFehlt(4));
    expect(await lauf(z, { lesen })).toBe(null);
    expect(lesen).not.toHaveBeenCalled();
    expect(z.anfordern).not.toHaveBeenCalled();
  });
  it("useLnManagement (hooks.js) inscrit LA box du fait et la porte du bouton ; première demande seule ; LnManagementView intouché", () => {
    const src = lies("src/modules/ln/hooks.js");
    const L = src.split("\n");
    const i = L.findIndex((l) => l.includes('bandKontextSetzen("ln", "ln_fehlt"'));
    expect(i).toBeGreaterThan(0);
    expect(L[i]).toMatch(/^  \}, \[liste, alleWochenListe, boxen,.*\]\); useEffect\(\(\) => bandKontextSetzen/);   // sur la ligne d'hier, hors du useMemo
    expect(L[i]).toContain('a.key === box.key && a.status === "offen"');
    expect(L[i]).toContain("if (treffer.length !== 1 || offen(treffer[0])) return null;");
    expect(L[i]).toContain("anfordern: () => ergebnis.lnAnfordern(box)");
    expect(L[i]).toContain("return ergebnis;");
    expect(src).toContain("lnAnfordern: lnAnfordernEinmal,");
    expect(lies("src/modules/ln/components/BoxKarte.jsx")).toContain("onClick={() => mgmt.lnAnfordern(box)}");
    expect(lies("src/modules/ln/components/LnManagementView.jsx")).not.toContain("bandKontext");
  });
});

