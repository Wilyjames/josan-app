// ============================================================
//  ZWILLING · LOT L « Das Netz lernt » (M10, 03.12 ; clé zwilling:lernen_1203, AUS). Mini-rendu sans DOM ; DONNÉES INVENTÉES.
//   ① (a) délais : seuil 5 EXACT (4 → rien, 5 → la médiane), bornes 0…30 (R4), égal = rien (Frist 0 + médiane 0), Lohn / Geld
//      proposé et marqué « Lohn/Geld – nur Vorschlag, Leitung entscheidet », archivé / inconnu ignoré, illisible
//   ② (b) escalade : < 80 % dans le délai → Erinnerung → Vertretung → Leitung ; Lohn / Geld → Erinnerung seulement
//   ③ (c) étapes déplaçables : critères 1–4 (fonction, garde-fous, cible par mot / voisin, preuve), minFaelle 0, plafond
//   ④ garde-fous : catalogue, fonction Lohn, mots (Lohn, Geld, Wochenplan)
//   ⑤ rendu : AUS = rien ; AN (Leitung) : la carte, médiane / n / source ; clic → entwurfOeffnen reçoit LE brouillon ; sans
//      écouteur → « nicht verfügbar » ; 0 appel neuf, 0 écriture ; mesure illisible → « nicht gelesen »
//   ⑥ schalter et rôle
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { entwurfAbonnieren, entwurfAktuell, _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { LERNEN_SCHALTER, lernenAn, lernenDarf, lernenSichtbar, fristVorschlaege, eskalationVorschlaege, verschiebbareSchritte, schrittSchutz,
  lernSicht, fristZeile, LERN_TEXT } from "../zwillingLernen.js";
import { VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";
import { LM, LF, LMESS } from "./_zwilling-lernen-daten.js";

const mit = (schritte) => ({ ...LMESS, schritte });
const S1 = (n, median_wt = 5, extra = {}) => ({ ablauf_id: "baustelle_vorbereiten", nr: 1, funktion_id: "einsatzleitung", n, median_wt, mit_frist: n, im_soll: n, ...extra });
const ids = (r) => r.liste.map((z) => `${z.ablaufId}#${z.nr}`);

describe("① (a) délais depuis la médiane mesurée", () => {
  it("le jeu : quatre propositions (24.12 : dès le premier cas), triées par cas ; médiane, n, source", () => {
    const r = fristVorschlaege({ messung: LMESS, modelle: LM });
    expect(r.gelesen).toBe(true);
    expect(ids(r)).toEqual(["baustelle_vorbereiten#1", "monatsabschluss_lohn#1", "auslagen#3", "baustelle_vorbereiten#3"]);
    expect(r.liste.map((z) => [z.alt, z.neu])).toEqual([[3, 5], [2, 4], [2, 1], [2, 6]]);
    expect(fristZeile(r.liste[0])).toBe("Baustelle vorbereiten · 1. Verkehrsschilder bestellen: Frist 3 Werktage → 5 Werktage (Median 5 Werktage aus 9 erledigten Schritten, letzte 30 Tage)");
    expect(r.liste[0].entwurf).toEqual({ art: "frist", ablaufId: "baustelle_vorbereiten", nr: 1, signal: null, wert: 5, quelle: "lernen",
      beleg: { median_wt: 5, n: 9, tage: 30 }, alt: 3 });
    expect(Object.isFrozen(r.liste[0].entwurf)).toBe(true);
  });
  it("Lohn / Geld (réponse M3 n° 3) : le délai est proposé, marqué lohnGeld ; les autres non", () => {
    const r = fristVorschlaege({ messung: LMESS, modelle: LM, funktionen: LF });
    expect(r.liste.map((z) => [`${z.ablaufId}#${z.nr}`, z.lohnGeld])).toEqual([["baustelle_vorbereiten#1", false], ["monatsabschluss_lohn#1", true], ["auslagen#3", true], ["baustelle_vorbereiten#3", false]]);
    expect(LERN_TEXT.lohn_marke).toBe("Lohn/Geld – nur Vorschlag, Leitung entscheidet");
  });
  it("plus de seuil (ordre du 24.12, hier 5) : 0 cas → rien ; 1 cas → la médiane, « aus 1 erledigten Schritt »", () => {
    expect(fristVorschlaege({ messung: mit([S1(0)]), modelle: LM }).liste).toEqual([]);
    const r = fristVorschlaege({ messung: mit([S1(1)]), modelle: LM });
    expect(r.liste.map((z) => [z.beleg.n, z.neu])).toEqual([[1, 5]]);
    expect(fristZeile(r.liste[0])).toContain("aus 1 erledigten Schritt,");
  });
  it("bornes du serveur (R4 M3) : médiane 0 → 0 ; médiane 40 → 30 ; égale au délai actuel → rien ; médiane absente → rien", () => {
    expect(fristVorschlaege({ messung: mit([S1(6, 0)]), modelle: LM }).liste[0].neu).toBe(0);
    const zwei0 = fristVorschlaege({ messung: mit([{ ...S1(6, 0), nr: 2, funktion_id: "verwaltung" }]), modelle: LM }).liste;   // Unterlagen ablegen : Frist 2
    expect(zwei0.map((z) => [z.alt, z.neu])).toEqual([[2, 0]]);
    expect(fristZeile(zwei0[0])).toContain("Frist 2 Werktage → 0 Werktage (Median 0 Werktage aus 6");
    const M0 = [{ id: "null_frist", name: "Sofort", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Ablegen", frist_werktage: 0 }] }];
    expect(fristVorschlaege({ messung: mit([{ ...S1(6, 0), ablauf_id: "null_frist" }]), modelle: M0 }).liste).toEqual([]);   // Frist 0 + médiane 0 : égal = rien
    expect(fristVorschlaege({ messung: mit([{ ...S1(6, 2), ablauf_id: "null_frist" }]), modelle: M0 }).liste.map((z) => [z.alt, z.neu])).toEqual([[0, 2]]);
    expect(fristVorschlaege({ messung: mit([S1(6, 40)]), modelle: LM }).liste[0].neu).toBe(30);
    expect(fristZeile(fristVorschlaege({ messung: mit([S1(6, 1)]), modelle: LM }).liste[0])).toContain("(Median 1 Werktag aus 6 erledigten Schritten");   // singulier, nominatif
    expect(fristVorschlaege({ messung: mit([S1(6, 3)]), modelle: LM }).liste).toEqual([]);
    expect(fristVorschlaege({ messung: mit([S1(6, null)]), modelle: LM }).liste).toEqual([]);
  });
  it("Ablauf archivé, inconnu, étape inconnue : ignorés ; plafond 5 + « weitere »", () => {
    expect(fristVorschlaege({ messung: mit([{ ...S1(9), ablauf_id: "alt" }, { ...S1(9), ablauf_id: "x" }, { ...S1(9), nr: 9 }]), modelle: LM }).liste).toEqual([]);
    const viele = Array.from({ length: 8 }, (_, i) => ({ id: `a${i}`, name: `A${i}`, schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "T", frist_werktage: 1 }] }));
    const r = fristVorschlaege({ messung: mit(viele.map((m) => ({ ...S1(6, 3), ablauf_id: m.id }))), modelle: viele });
    expect([r.liste.length, r.weitere]).toEqual([5, 3]);
  });
  it("mesure illisible (null, erreur, forme inconnue) : gelesen faux, aucune proposition", () => {
    for (const m of [null, undefined, {}, { fehler: "x" }, { tage: 30 }, { tage: "30", schritte: [] }, "x"])
      expect(fristVorschlaege({ messung: m, modelle: LM }), JSON.stringify(m)).toEqual({ gelesen: false, liste: [], weitere: 0 });
  });
});

describe("② (b) brouillons d'escalade", () => {
  it("< 80 % dans le délai, dès le premier cas avec délai ; Lohn / Geld : Erinnerung seulement (jamais au-delà du 1er palier)", () => {
    const r = eskalationVorschlaege({ messung: LMESS, modelle: LM, funktionen: LF });
    expect(ids(r)).toEqual(["baustelle_vorbereiten#3", "auslagen#3", "monatsabschluss_lohn#1", "baustelle_vorbereiten#1"]);
    expect(r.liste.map((z) => [z.anteil, z.paliers])).toEqual([[0, ["erinnerung", "vertretung", "leitung"]], [17, ["erinnerung"]], [25, ["erinnerung"]], [33, ["erinnerung", "vertretung", "leitung"]]]);
    expect(r.liste[3].entwurf).toMatchObject({ art: "eskalation", ablaufId: "baustelle_vorbereiten", nr: 1, wert: ["erinnerung", "vertretung", "leitung"], quelle: "lernen" });
    for (const z of r.liste) if (z.schutz.includes("paie") || z.schutz.includes("geld")) expect(z.entwurf.wert).toEqual(["erinnerung"]);
  });
  it("80 % pile : rien ; aucun cas avec délai : rien", () => {
    expect(eskalationVorschlaege({ messung: mit([S1(5, 5, { mit_frist: 5, im_soll: 4 })]), modelle: LM }).liste).toEqual([]);
    expect(eskalationVorschlaege({ messung: mit([S1(5, 5, { mit_frist: 0, im_soll: 0 })]), modelle: LM }).liste).toEqual([]);
    expect(eskalationVorschlaege({ messung: mit([S1(5, 5, { mit_frist: 5, im_soll: 3 })]), modelle: LM }).liste.map((z) => z.anteil)).toEqual([60]);
  });
});

describe("③ (c) étapes déplaçables (indice, partagé avec l'Entlastung)", () => {
  it("le jeu : Verkehrsschilder → Sicherung (mot), Übergabe vorbereiten → Fuhrpark (voisin) ; preuve mesurée", () => {
    const r = verschiebbareSchritte({ modelle: LM, funktionen: LF, messung: LMESS });
    expect(ids(r)).toEqual(["baustelle_vorbereiten#1", "fahrzeugwechsel#1"]);
    expect(r.liste.map((z) => [z.nach, z.grund])).toEqual([["sicherung", "wort"], ["fuhrpark_uebergabe", "nachbar"]]);
    expect(r.liste[0].beleg).toEqual({ n: 9, median_wt: 5, mit_frist: 9, im_soll: 3, tage: 30, von_offen: 14, von_ueberfaellig: 6, von_median_wt: 3,
      nach_offen: 1, nach_ueberfaellig: 0, nach_median_wt: 1 });
    expect(r.liste[1].entwurf).toMatchObject({ art: "traeger", ablaufId: "fahrzeugwechsel", nr: 1, wert: "fuhrpark_uebergabe", alt: "einsatzleitung", quelle: "lernen" });
  });
  it("exclus : Wochenplan / planen, Lohn (catalogue), Geld (mot, même avec un voisin Fuhrpark), archivé, aucun cas", () => {
    const r = verschiebbareSchritte({ modelle: LM, funktionen: LF, messung: LMESS, max: 50 });
    for (const x of ["baustelle_vorbereiten#3", "monatsabschluss_lohn#1", "auslagen#1", "auslagen#3", "alt#1"]) expect(ids(r)).not.toContain(x);
    const keiner = verschiebbareSchritte({ modelle: LM, funktionen: LF, messung: mit([{ ...LMESS.schritte[1], n: 0 }]) });
    expect(keiner.liste).toEqual([]);
  });
  it("minFaelle 0 : toutes les étapes candidates, la preuve quand elle existe ; sans mesure : gelesen faux", () => {
    const M2 = [...LM, { id: "transport", name: "Transport", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Transporter anfragen", frist_werktage: 2 }] }];
    const r = verschiebbareSchritte({ modelle: M2, funktionen: LF, messung: null, minFaelle: 0 });
    expect(r.gelesen).toBe(false);
    expect(ids(r)).toEqual(["baustelle_vorbereiten#1", "fahrzeugwechsel#1", "transport#1"]);
    expect(r.liste[2]).toMatchObject({ nach: "fuhrpark_uebergabe", grund: "wort", beleg: { n: null } });
    expect(verschiebbareSchritte({ modelle: M2, funktionen: LF, messung: null })).toEqual({ gelesen: false, liste: [], weitere: 0 });
  });
  it("aucune fonction cible active : rien ; une autre fonction source / cible : paramétrable", () => {
    expect(verschiebbareSchritte({ modelle: LM, funktionen: LF.filter((f) => f.id === "einsatzleitung"), messung: LMESS }).liste).toEqual([]);
    expect(verschiebbareSchritte({ modelle: LM, funktionen: [...LF.filter((f) => f.id !== "sicherung"), { id: "sicherung", name: "S", archiviert_am: "2026-01-01" }], messung: LMESS }).liste.map((z) => z.nach))
      .toEqual(["fuhrpark_uebergabe"]);
    expect(verschiebbareSchritte({ modelle: LM, funktionen: LF, messung: LMESS, nach: ["sicherung"] }).liste.map((z) => z.ablaufId)).toEqual(["baustelle_vorbereiten"]);
  });
});

describe("④ garde-fous", () => {
  it("catalogue (paie / geld), fonction Lohn, mots Lohn / Geld / Wochenplan ; rien pour une étape ordinaire", () => {
    expect(schrittSchutz({ ablaufId: "monatsabschluss_lohn", nr: 1, modell: LM[2], schritt: LM[2].schritte[0] })).toContain("paie");
    expect(schrittSchutz({ ablaufId: "x", nr: 1, schritt: { funktion_id: "personal_lohn", titel: "Liste" } })).toEqual(["paie"]);
    expect(schrittSchutz({ ablaufId: "x", nr: 1, modell: { name: "Vorschuss" }, schritt: { funktion_id: "verwaltung", titel: "prüfen" } })).toEqual(["paie"]);
    expect(schrittSchutz({ ablaufId: "x", nr: 1, schritt: { funktion_id: "verwaltung", titel: "Kosten erstatten" } })).toEqual(["geld"]);
    expect(schrittSchutz({ ablaufId: "x", nr: 1, schritt: { funktion_id: "einsatzleitung", titel: "Wochenplan freigeben" } })).toEqual(["plan"]);
    expect(schrittSchutz({ ablaufId: "fahrzeugwechsel", nr: 1, modell: LM[1], schritt: LM[1].schritte[0], funktionen: LF })).toEqual([]);
  });
});

function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name];
    if (a && a.error) return { data: null, error: a.error };
    return { data: a === undefined ? {} : a, error: null }; } };
}
const LESEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
const AN = { netz: true, leitung: true, steuerung: true, echt: true, messung: true };
const KARTE = (r) => r.finde((k) => k.props && k.props["data-cockpit"] === "lernen");
const knopf = (r, art, i = 0) => r.finde((k) => k.tag === "button" && k.props["data-lern-geste"] === art)[i];
const LEITUNG_ICH = { drole: "chefin" };
const text = (n) => (n.text !== undefined ? n.text : (n.kinder || []).map(text).join(""));
beforeEach(() => { zuruecksetzen(); _bancEntwurfZuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancEntwurfZuruecksetzen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("⑤ rendu", () => {
  const zwei = async ({ karte = { ...KARTE_NETZ, [LERNEN_SCHALTER]: "an" }, ich = LEITUNG_ICH, an = AN, messung = LMESS } = {}) => {
    schalterLeserSetzen(() => karte);
    const c = client({ ...LESEN, netz_messung: messung }); _bancNetzClientSetzen(c);
    const el = createElement(NetzCockpit, { modelle: LM, funktionen: LF, laufend: [], an, ich, jetzt: JETZT });
    zeichnen(el); await ruhe(); await ruhe();
    return { c, el, r: zeichnen(el) };
  };
  it("AUS (clé absente / « aus » / hors Leitung / sans la mesure) : aucune carte, les mêmes lectures", async () => {
    for (const fall of [{ karte: { ...KARTE_NETZ } }, { karte: { ...KARTE_NETZ, [LERNEN_SCHALTER]: "aus" } }, { ich: { drole: "einsatzleiter" } },
      { an: { ...AN, messung: false } }]) {
      zuruecksetzen();
      const { c, r } = await zwei(fall);
      expect(KARTE(r).length, JSON.stringify(fall)).toBe(0);
      expect(c.rufe.map(([n]) => n).sort(), JSON.stringify(fall)).toEqual(fall.an ? Object.keys(LESEN).sort() : [...Object.keys(LESEN), "netz_messung"].sort());
    }
  });
  it("AN (Leitung) : la carte, trois listes ; médiane, n, source affichées ; aucune lecture de plus", async () => {
    const { c, r } = await zwei();
    expect(KARTE(r).length).toBe(1);
    expect(c.rufe.map(([n]) => n).sort()).toEqual([...Object.keys(LESEN), "netz_messung"].sort());
    const t = r.allesText();
    expect(t).toContain(LERN_TEXT.titel);
    expect(t).toContain("Frist 3 Werktage → 5 Werktage (Median 5 Werktage aus 9 erledigten Schritten, letzte 30 Tage)");
    expect(t).toContain("Entwurf: Erinnerung → Vertretung → Leitung");
    expect(t).toContain("Einsatzleitung → Sicherung (passt zu Sicherung)");
    expect(r.finde((k) => k.tag === "button" && k.props["data-lern-geste"]).map((k) => k.props["data-lern-geste"]))
      .toEqual(["frist", "frist", "frist", "frist", "eskalation", "eskalation", "eskalation", "eskalation", "wandern", "wandern"]);
    expect(text(KARTE(r)[0])).toContain("Median 5 Werktage aus 9");
    const marken = r.finde((k) => k.props && k.props["data-lern-schutz"] !== undefined);   // l'étiquette Lohn / Geld : Monatsabschluss · 1 et Auslagen · 3
    expect(marken.length).toBe(2);
    expect(text(marken[0])).toBe(`🔒 ${LERN_TEXT.lohn_marke}`);
    expect(text(KARTE(r)[0])).not.toMatch(/baustelle_vorbereiten|einsatzleitung|fuhrpark_uebergabe|personal_lohn|Stufe|Signal/);   // aucun id, aucun mot technique
  });
  it("clic avec le lot R à l'écoute : entwurfOeffnen reçoit LE brouillon ; message « geöffnet » ; 0 appel, 0 écriture", async () => {
    const { c, el, r: r0 } = await zwei();
    const gehoert = vi.fn(); const weg = entwurfAbonnieren(gehoert);
    const vorher = c.rufe.length;
    knopf(r0, "frist").props.onClick(); let r = zeichnen(el);
    expect(gehoert).toHaveBeenCalledTimes(1);
    expect(entwurfAktuell()).toEqual(lernSicht({ messung: LMESS, modelle: LM, funktionen: LF }).fristen.liste[0].entwurf);
    expect(r.finde((k) => k.props && k.props["data-lern-meldung"] === "geoeffnet").length).toBe(1);
    knopf(r, "wandern", 1).props.onClick(); r = zeichnen(el);
    expect(entwurfAktuell()).toMatchObject({ art: "traeger", ablaufId: "fahrzeugwechsel", nr: 1, wert: "fuhrpark_uebergabe" });
    knopf(r, "eskalation", 1).props.onClick(); zeichnen(el);
    expect(entwurfAktuell()).toMatchObject({ art: "eskalation", ablaufId: "auslagen", nr: 3, wert: ["erinnerung"] });
    expect(c.rufe.length).toBe(vorher);
    weg();
  });
  it("clic sans écouteur (lot R éteint) : « Simulieren ist nicht verfügbar », rien gardé, 0 appel", async () => {
    const { c, el, r: r0 } = await zwei();
    const vorher = c.rufe.length;
    knopf(r0, "frist").props.onClick(); const r = zeichnen(el);
    expect(r.finde((k) => k.props && k.props["data-lern-meldung"] === "nicht_verfuegbar").length).toBe(1);
    expect(r.allesText()).toContain(LERN_TEXT.nicht_verfuegbar);
    expect(entwurfAktuell()).toBeNull();
    expect(c.rufe.length).toBe(vorher);
  });
  it("mesure illisible : « nicht gelesen », aucune proposition ; trop peu mesuré : dit", async () => {
    const a = await zwei({ messung: { error: { code: "42501", message: "x" } } });
    expect(a.r.finde((k) => k.props && k.props["data-lern-nicht-gelesen"] !== undefined).length).toBe(1);
    expect(a.r.finde((k) => k.tag === "button" && k.props["data-lern-geste"]).length).toBe(0);
    zuruecksetzen();
    const b = await zwei({ messung: mit([S1(0)]) });
    expect(b.r.allesText()).toContain(LERN_TEXT.zu_wenig);
    zuruecksetzen();
    const c = await zwei({ messung: mit([{ ...S1(6, 2), nr: 2, funktion_id: "verwaltung" }]) });   // Unterlagen ablegen : médiane = délai, 100 %, pas l'Einsatzleitung
    expect(c.r.allesText()).toContain(LERN_TEXT.nichts);
  });
});

describe("⑥ schalter et rôle", () => {
  it("lernenAn : « an » ET tagesbericht:netz ; lernenDarf : la Leitung (istAdmin) ; lernenSichtbar : les deux", () => {
    expect(LERNEN_SCHALTER).toBe("zwilling:lernen_1203");
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [LERNEN_SCHALTER]: "an" }));
    expect(lernenAn()).toBe(true);
    expect(lernenSichtbar({ drole: "chefin" })).toBe(true);
    expect(lernenSichtbar({ drole: "einsatzleiter" })).toBe(false);
    expect(lernenSichtbar(null)).toBe(false);
    for (const k of [null, { ...KARTE_NETZ }, { ...KARTE_NETZ, [LERNEN_SCHALTER]: "AN" }, { ...KARTE_NETZ, "tagesbericht:netz": "aus", [LERNEN_SCHALTER]: "an" }]) {
      schalterLeserSetzen(k === null ? null : () => k);
      expect(lernenAn(), JSON.stringify(k)).toBe(false);
    }
    expect(lernenDarf("master")).toBe(true);
    expect(lernenDarf("ma")).toBe(false);
  });
});
