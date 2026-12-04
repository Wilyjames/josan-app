// ============================================================
//  ZWILLING · lot R (M10 03.12) — LES BROUILLONS EXACTS DES AUTRES LOTS, reçus par la carte « Einstellung testen ».
//  Formes recopiées À LA LETTRE des appels `entwurfNeu(...)` du lot L (m10/zw-lernen-1203 @84c5244a03, zwillingLernen.js :
//  fristVorschlaege, eskalationVorschlaege — ESKALATION_VOLL ["erinnerung","vertretung","leitung"] et ESKALATION_SCHUTZ
//  ["erinnerung"] pour une étape Lohn / Geld —, verschiebbareSchritte) et de l'Entlastung QV-2 (art « traeger », quelle
//  « entlastung »). Décision M10 (03.12) : une chaîne d'escalade PAR ÉTAPE règle le geste « erinnern » de cette étape par la
//  Steuerung (1 nom : Stufe 1 ; jusqu'à « leitung » : Stufe 2 ; garde-fou : 1 ; paie : la règle du serveur) ; les jours par palier
//  ne changent pas ; déjà en vigueur : « Schon so eingestellt », 0 écriture. Mini-rendu sans DOM. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement } = await import("react");
  return { default: (p) => createElement("josan-wahl", p, p.children) };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzRegelTest from "../components/NetzRegelTest.jsx";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { entwurfNeu, entwurfOeffnen, entwurfAktuell, _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { REJEU_TEXT } from "../rejeuReglage.js";

const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "sicherung", name: "Sicherung" }, { id: "verwaltung", name: "Verwaltung" },
  { id: "lohn_buchhaltung", name: "Lohnbuchhaltung" }];
const M = [
  { id: "baustelle", name: "Baustelle", version: 5, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Absicherung prüfen", frist_werktage: 2 },
    { nr: 2, funktion_id: "verwaltung", titel: "Melden", frist_werktage: 1 }] },
  { id: "lohnlauf", name: "Lohnlauf", version: 2, schritte: [{ nr: 1, funktion_id: "lohn_buchhaltung", titel: "Vormerken", frist_werktage: 3 }] },
  { id: "rechnung", name: "Rechnung", version: 1, schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Rechnung stellen", frist_werktage: 2 }] },
];
const offen = (i, ablauf, nr, funktion) => ({ id: uid(i), ablauf_id: ablauf, nr, anlass: `pt_${String(i).padStart(12, "0")}`, signal: null, herkunft: "dossier",
  funktion_id: funktion, traeger_da: true, frist: "2026-11-09", eroeffnet_am: "2026-11-05T08:00:00Z", stand: "offen", geschlossen_am: null, durch_motor: false, grund: null, vorschlag_id: null });
const verlauf = (alles = false) => ({
  format: 2, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: true, testmodus: false, ...(alles ? { alles: true } : {}) },
  einstellungen: { version: 9, werte: { ...STANDARD, testmodus: false, stufe_max: 3 } },
  stufen: [{ art: "schritt", element: "rechnung#1", aktion: "erinnern", stufe: 0 }],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })) })),
  schutz: { "ablauf:baustelle": null, "schritt:baustelle#1": null, "schritt:baustelle#2": null, "ablauf:lohnlauf": "paie", "schritt:lohnlauf#1": "paie",
    "ablauf:rechnung": "geld", "schritt:rechnung#1": "geld" },
  stand: "fedcba9876543210fedcba9876543210", feiertage: [],
  funktionen: F.map((f) => ({ id: f.id, ohne_traeger: [], ohne_vertretung: [] })), gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [],
  vorgaenge: [...[0, 1, 2].map((i) => offen(500 + i, "baustelle", 1, "einsatzleitung")), ...[3, 4, 5].map((i) => offen(500 + i, "baustelle", 2, "verwaltung")),
    offen(510, "lohnlauf", 1, "lohn_buchhaltung"), offen(511, "rechnung", 1, "verwaltung")],
});
const VERS = { liste: [], ablaeufe: M.map((m) => ({ id: m.id, version: m.version })) };

// ---- les brouillons, À LA LETTRE des lots L et QV-2 ----
const L_FRIST = () => entwurfNeu({ art: "frist", ablaufId: "baustelle", nr: 1, wert: 5, quelle: "lernen", alt: 2, beleg: { median_wt: 5, n: 12, tage: 30 } });
// R4 du lot L (@d4168d8f02) : une Frist de 0 (même jour ouvré) — borne serveur 0–30
const L_FRIST0 = () => entwurfNeu({ art: "frist", ablaufId: "baustelle", nr: 1, wert: 0, quelle: "lernen", alt: 2, beleg: { median_wt: 0, n: 8, tage: 30 } });
const L_ESK_VOLL = (ablaufId = "baustelle", nr = 2) => entwurfNeu({ art: "eskalation", ablaufId, nr, wert: ["erinnerung", "vertretung", "leitung"], quelle: "lernen",
  beleg: { n: 9, mit_frist: 9, im_soll: 3, anteil: 33, tage: 30 } });
const L_ESK_SCHUTZ = (ablaufId = "lohnlauf", nr = 1) => entwurfNeu({ art: "eskalation", ablaufId, nr, wert: ["erinnerung"], quelle: "lernen",
  beleg: { n: 7, mit_frist: 7, im_soll: 2, anteil: 29, tage: 30 } });
const L_TRAEGER = () => entwurfNeu({ art: "traeger", ablaufId: "baustelle", nr: 1, wert: "sicherung", quelle: "lernen", alt: "einsatzleitung",
  beleg: { n: 12, median_wt: 4, tage: 30, von_ueberfaellig: 3, grund: "wort" } });
const QV2_TRAEGER = () => entwurfNeu({ art: "traeger", ablaufId: "baustelle", nr: 1, wert: "sicherung", quelle: "entlastung", alt: "einsatzleitung",
  beleg: { n: 12, median_wt: 4, tage: 30 } });

const repos = (v) => ({
  verlaufRepo: { verlauf: vi.fn(async () => v) },
  reglageRepo: { versionen: vi.fn(async () => VERS), anwenden: vi.fn(async () => ({ version: 1, ablauf_id: "baustelle", ablauf_version: 6 })), zurueck: vi.fn() },
  steuerungRepo: { simulationMelden: vi.fn(async () => ({ simulation_id: "sim-9", version: 9 })), anwenden: vi.fn(async () => ({ version: 10 })) },
});
const schreib = (p) => p.reglageRepo.anwenden.mock.calls.length + p.reglageRepo.zurueck.mock.calls.length + p.steuerungRepo.simulationMelden.mock.calls.length + p.steuerungRepo.anwenden.mock.calls.length;
const geste = (r, g) => r.finde((k) => k.tag === "button" && k.props["data-regel-geste"] === g)[0];
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
/** monte la carte, tend le brouillon, attend la lecture, clique « Simulieren ». */
async function empfangen(entwurf, v = verlauf()) {
  const p = repos(v);
  const el = createElement(NetzRegelTest, { modelle: M, funktionen: F, ...p });
  zeichnen(el);
  expect(entwurf).not.toBe(null);
  expect(entwurfOeffnen(entwurf)).toBe(true);
  await ruhe(); zeichnen(el); await ruhe(); let r = zeichnen(el);
  const lesen = p.verlaufRepo.verlauf.mock.calls.length + p.reglageRepo.versionen.mock.calls.length;
  await geste(r, "simulieren").props.onClick(); r = zeichnen(el);
  expect(p.verlaufRepo.verlauf.mock.calls.length + p.reglageRepo.versionen.mock.calls.length).toBe(lesen);   // Simulieren : 0 appel
  expect(schreib(p)).toBe(0);
  return { p, el, r };
}

beforeEach(() => { zuruecksetzen(); _bancEntwurfZuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancEntwurfZuruecksetzen(); delete globalThis.window; });

describe("lot L — (a) Frist", () => {
  it("la médiane mesurée : diff, preuve, motif proposé ; Übernehmen = 1 appel netz_reglage_anwenden", async () => {
    const { p, el, r } = await empfangen(L_FRIST());
    expect(attr(r, "data-regel-ergebnis", "frist").length).toBe(1);
    expect(r.allesText()).toContain("Frist · Schritt 1 (Baustelle): 2 → 5 Werktage");
    expect(r.allesText()).toContain("Median gemessen: 5 Werktage · 12 Fälle · letzte 30 Tage");
    await geste(r, "uebernehmen").props.onClick(); zeichnen(el);
    expect(schreib(p)).toBe(1);
    expect(p.reglageRepo.anwenden.mock.calls[0][0]).toMatchObject({ entwurf: { art: "frist", ablauf_id: "baustelle", nr: 1, wert: 5, quelle: "lernen" }, ablaufVersion: 5 });
    expect(entwurfAktuell()).toBe(null);
  });
});

describe("lot L — (a') Frist 0 (R4 du lot L : borne 0–30 comme le serveur)", () => {
  it("reçue telle quelle : champ 0–30 à 0, diff 2 → 0, rejouée ; Übernehmen = 1 appel avec wert 0", async () => {
    const { p, el, r } = await empfangen(L_FRIST0());
    const feld = attr(r, "data-regel-zahl", "frist")[0];
    expect([feld.props.value, feld.props.min, feld.props.max]).toEqual(["0", 0, 30]);
    expect(r.allesText()).toContain("Frist (Werktage, 0–30)");
    expect(attr(r, "data-regel-ergebnis", "frist").length).toBe(1);
    expect(r.allesText()).toContain("Frist · Schritt 1 (Baustelle): 2 → 0 Werktage");
    expect(r.allesText()).toContain("Median gemessen: 0 Werktage · 8 Fälle · letzte 30 Tage");
    await geste(r, "uebernehmen").props.onClick(); zeichnen(el);
    expect(schreib(p)).toBe(1);
    expect(p.reglageRepo.anwenden.mock.calls[0][0]).toMatchObject({ entwurf: { art: "frist", ablauf_id: "baustelle", nr: 1, wert: 0, quelle: "lernen" }, ablaufVersion: 5 });
  });
});

describe("lot L — (b) Eskalation par étape (noms seuls)", () => {
  it("ESKALATION_VOLL sur une étape libre : « erinnern » de l'étape en Stufe 2 par la Steuerung ; paliers lus, inchangés ; 2 appels", async () => {
    const v = verlauf();
    const { p, el, r } = await empfangen(L_ESK_VOLL(), v);
    expect(attr(r, "data-regel-kette").map((k) => r.text(k)).join("")).toContain("Erinnerung → Vertretung → Leitung");
    expect(attr(r, "data-regel-ergebnis", "eskalation").length).toBe(1);
    expect(r.allesText()).toContain("Erinnern · Schritt 2 (Baustelle): Stufe 1 → 2 (Erinnerung → Vertretung → Leitung)");
    const p0 = v.einstellungen.werte.paliers;
    expect(r.allesText()).toContain(`Erinnerung nach ${p0.erinnerung}, Vertretung nach ${p0.vertretung}, Leitung nach ${p0.leitung} Werktagen — gilt für alle Abläufe (bleibt unverändert).`);
    await geste(r, "uebernehmen").props.onClick(); zeichnen(el);
    expect(p.reglageRepo.anwenden).not.toHaveBeenCalled();
    expect(p.steuerungRepo.simulationMelden.mock.calls[0][0]).toMatchObject({ werte: {}, stufen: [{ art: "schritt", element: "baustelle#2", aktion: "erinnern", stufe: 2 }],
      version: 9, ergebnis: { verlauf_stand: v.stand, verlauf_tage: 28, art: "eskalation" } });
    expect(p.steuerungRepo.anwenden.mock.calls[0][0]).toMatchObject({ werte: {}, stufen: [{ art: "schritt", element: "baustelle#2", aktion: "erinnern", stufe: 2 }],
      version: 9, simulation: "sim-9" });
    expect(schreib(p)).toBe(2);
    expect(entwurfAktuell()).toBe(null);
  });
  it("ESKALATION_SCHUTZ sur une étape Lohn : la règle du serveur (paie 0 tant que « alle Abläufe » n'est pas décidé) — dit, 0 écriture", async () => {
    const { p, r } = await empfangen(L_ESK_SCHUTZ());
    expect(attr(r, "data-regel-fehler", "nicht-verfuegbar").map((k) => r.text(k))).toEqual([REJEU_TEXT.kette_lohn]);
    expect(geste(r, "uebernehmen")).toBeUndefined();
    expect(schreib(p)).toBe(0);
  });
  it("ESKALATION_SCHUTZ sur une étape Lohn sous « alle Abläufe » : Stufe 1 est déjà le niveau effectif — « Schon so eingestellt », 0 écriture", async () => {
    const { p, r } = await empfangen(L_ESK_SCHUTZ(), verlauf(true));
    expect(attr(r, "data-regel-fehler", "gleich").map((k) => r.text(k))).toEqual([REJEU_TEXT.schon_so]);
    expect(geste(r, "uebernehmen")).toBeUndefined();
    expect(schreib(p)).toBe(0);
  });
  it("ESKALATION_VOLL sur une étape Geld (Erinnern à 0) : plafond garde-fou → Stufe 1 (dit) ; ESKALATION_SCHUTZ là : idem", async () => {
    for (const e of [L_ESK_VOLL("rechnung", 1), L_ESK_SCHUTZ("rechnung", 1)]) {
      zuruecksetzen(); _bancEntwurfZuruecksetzen();
      const { p, el, r } = await empfangen(e);
      expect(r.allesText()).toContain("Erinnern · Schritt 1 (Rechnung): Stufe 0 → 1");
      if (e.wert.length > 1) expect(r.allesText()).toContain(REJEU_TEXT.kette_schutz);
      await geste(r, "uebernehmen").props.onClick(); zeichnen(el);
      expect(p.steuerungRepo.anwenden.mock.calls[0][0].stufen).toEqual([{ art: "schritt", element: "rechnung#1", aktion: "erinnern", stufe: 1 }]);
    }
  });
});

describe("lot L — (c) Träger / QV-2 « Entlastung »", () => {
  it("L : einsatzleitung → sicherung, charge par fonction, « geändert » ; Übernehmen = 1 appel", async () => {
    const { p, el, r } = await empfangen(L_TRAEGER());
    expect(r.allesText()).toContain("Träger · Schritt 1 (Baustelle): Einsatzleitung → Sicherung");
    expect(r.allesText()).toContain("Einsatzleitung: Schritte 3 → 0 · offen 3 → 0");
    expect(r.allesText()).toContain(REJEU_TEXT.neu_einstufen);
    await geste(r, "uebernehmen").props.onClick(); zeichnen(el);
    expect(p.reglageRepo.anwenden.mock.calls).toHaveLength(1);
    expect(p.reglageRepo.anwenden.mock.calls[0][0].entwurf).toEqual({ art: "traeger", ablauf_id: "baustelle", nr: 1, wert: "sicherung", quelle: "lernen" });
    expect(schreib(p)).toBe(1);
  });
  it("R1 (revue M3) : Träger d'une étape Lohn ou Geld — « nicht verfügbar », ni Übernehmen ni écriture", async () => {
    for (const [ablaufId, wert] of [["lohnlauf", "verwaltung"], ["rechnung", "sicherung"]]) {
      zuruecksetzen(); _bancEntwurfZuruecksetzen();
      const { p, r } = await empfangen(entwurfNeu({ art: "traeger", ablaufId, nr: 1, wert, quelle: "entlastung", alt: "x", beleg: { n: 3, median_wt: 2, tage: 30 } }));
      expect(attr(r, "data-regel-fehler", "nicht-verfuegbar").map((k) => r.text(k))).toEqual([REJEU_TEXT.traeger_schutz]);
      expect(geste(r, "uebernehmen")).toBeUndefined();
      expect(schreib(p)).toBe(0);
    }
  });
  it("M10 (04.12) F1 (revue M3) : Träger VERS une fonction d'un client (Rechnung) — la carte dit « Abgelehnt », ni Übernehmen ni écriture", async () => {
    zuruecksetzen(); _bancEntwurfZuruecksetzen();
    const { p, r } = await empfangen(entwurfNeu({ art: "traeger", ablaufId: "baustelle", nr: 1, wert: "rechnungswesen", quelle: "hand", alt: "einsatzleitung" }));
    const k = attr(r, "data-regel-abgelehnt", "");
    expect(k.map((x) => r.text(x))).toEqual([REJEU_TEXT.traeger_geschuetzt]);
    expect(r.text(k[0])).toMatch(/^Abgelehnt/);
    expect(r.allesText()).not.toContain(REJEU_TEXT.simuliert);
    expect(attr(r, "data-regel-ergebnis").length).toBe(0);
    expect(geste(r, "uebernehmen")).toBeUndefined();
    expect(schreib(p)).toBe(0);
  });
  it("QV-2 : quelle « entlastung » dite ; Verwerfen = 0 appel, brouillon vidé ; Übernehmen porte quelle « entlastung »", async () => {
    let { p, el, r } = await empfangen(QV2_TRAEGER());
    expect(attr(r, "data-regel-quelle", "entlastung").length).toBe(1);
    expect(r.allesText()).toContain("Vorschlag: Entlastung Einsatzleitung");
    geste(r, "verwerfen").props.onClick(); zeichnen(el);
    expect(schreib(p)).toBe(0);
    expect(entwurfAktuell()).toBe(null);
    zuruecksetzen(); _bancEntwurfZuruecksetzen();
    ({ p, el, r } = await empfangen(QV2_TRAEGER()));
    expect(attr(r, "data-regel-grund")[0].props.value).toBe("Entlastung Einsatzleitung: Median gemessen: 4 Werktage · 12 Fälle · letzte 30 Tage");
    await geste(r, "uebernehmen").props.onClick(); zeichnen(el);
    expect(p.reglageRepo.anwenden.mock.calls[0][0].entwurf).toMatchObject({ art: "traeger", wert: "sicherung", quelle: "entlastung" });
  });
});
