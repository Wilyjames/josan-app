// C2-NICHT-GELESEN P9 (22.12.2026, compte 2) — banc de fix:v2_tafel_nachweis_1221. Données INVENTÉES. TZ=UTC et Europe/Berlin.
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { v2LnNachweisLaden } from "../../../../../lib/v2Zufuhr.js";
import * as FW from "../../../../zwillingRegler/leitstand/fristenWirken.js";
import { berlinMinuten } from "../../../kern/zeit.js";
import { tafelBild } from "../../tafel/tafelWelt.js";
import { verlustTafelBild } from "../../tafelVerlust1221/verlustQuelle1221.js";
import { TAFEL_NACHWEIS_SCHALTER as K, tafelNachweisAn, wocheVon, nachweisAus, fristText } from "../nachweisQuelle1221.js";

const ECHT = "concept:v2_echte_daten_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

const TAG = "09.11-15.11.26", MO = "2026-11-09", WOCHE = wocheVon("2026-11-18");   // semaine de la Lage : 16. – 22.11 ; les Schichten du 09. – 15. y sont dues (7 Tage)
/** Lundi à vendredi, 07:00–15:00, une Sakra ; `d` modifie un jour. */
const woche = (jeTag = {}, funktion = "SAKRA") => ({ tag: TAG, monday: `${MO}T00:00:00.000Z`, blocks: [{ addr: "Strecke", titles: Array(7).fill("Baustelle Nord"),
  days: Array.from({ length: 7 }, (_, d) => (d < 5 ? { uhrzeit: "07:00-15:00", kunde: "K", status: "", ln: "", ...(jeTag[d] || {}) } : {})),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d < 5 ? { funktion, gemeldet: "Anna Beispiel" } : {})) }] }] });
const k = (d) => `${TAG}|0|${d}`;
const G = (pruefTs, mehr = {}) => ({ st: "geprueft", pruefTs, fileId: "f", ...mehr });
const laden = (ln, { w = woche(), index = [TAG], fristen = [], frisch = () => true, lesen, wochen } = {}) => v2LnNachweisLaden({ ...WOCHE, frisch, fristen,
  lesen: lesen || (async () => ln), plan: { planungRepository: { listWeeks: async () => index }, wochenLesen: wochen || (async (t) => t.map(() => w)) } });
const T = (iso) => Date.parse(iso) / 60000;

describe("la porte v2LnNachweisLaden", () => {
  it("chaque Schicht Sakra : la date d'acceptation, ou null ; refusé, en attente : null", async () => {
    const r = await laden({ [k(0)]: G("2026-11-12T09:00:00Z"), [k(1)]: { st: "hochgeladen", ts: "2026-11-11T09:00:00Z", fileId: "f" }, [k(2)]: { st: "abgelehnt", pruefTs: "2026-11-12T09:00:00Z", fileId: "f" }, [k(3)]: { st: "excel", ts: "2026-11-13T09:00:00Z", fileId: "f" } });
    expect(r.ln).toEqual({ [k(0)]: { am: T("2026-11-12T09:00:00Z"), ohneDatum: false }, [k(1)]: { am: null, ohneDatum: false }, [k(2)]: { am: null, ohneDatum: false }, [k(3)]: { am: T("2026-11-13T09:00:00Z"), ohneDatum: false }, [k(4)]: { am: null, ohneDatum: false } });
  });
  it("période couverte par une pièce voisine acceptée, ou par la « box » acceptée", async () => {
    const r = await laden({ [k(0)]: G("2026-11-12T09:00:00Z", { zeitraum: { von: "2026-11-09", bis: "2026-11-11" } }), [`${TAG}|0|box`]: { bestaetigt: true, tage: [4], ts: "2026-11-16T09:00:00Z" } });
    expect([0, 1, 2, 3, 4].map((d) => r.ln[k(d)].am)).toEqual([T("2026-11-12T09:00:00Z"), T("2026-11-12T09:00:00Z"), T("2026-11-12T09:00:00Z"), null, T("2026-11-16T09:00:00Z")]);
  });
  it("accepté sans date (geprueft sans Prüfung, Haken im Plan) → ohneDatum ; sans fonction Sakra : aucune entrée", async () => {
    const r = await laden({ [k(0)]: G("") }, { w: woche({ 1: { ln: "x" } }) });
    expect(r.ln[k(0)]).toEqual({ am: null, ohneDatum: true }); expect(r.ln[k(1)]).toEqual({ am: null, ohneDatum: true }); expect(r.ln[k(2)].ohneDatum).toBe(false);
    expect((await laden({}, { w: woche({}, "Fahrer") })).ln).toEqual({});
  });
  it("la Frist réglée vaut, sinon 7 Tage ; une autre unité ou une Frist éteinte ne vaut pas", async () => {
    const f = (o) => [{ art: "relance", element: "ln_nachweis", portee: "firma", portee_ref: "", wert: 14, einheit: "tage", aktiv: true, ...o }];
    expect((await laden({}, { fristen: f() })).frist).toEqual({ tage: 14, gesetzt: true, gelesen: true });
    for (const x of [[], f({ aktiv: false }), f({ einheit: "stunden" })]) expect((await laden({}, { fristen: x })).frist).toEqual({ tage: 7, gesetzt: false, gelesen: true });
  });
  it("lecture pure, seules les semaines utiles ; non lu → null", async () => {
    const wochen = vi.fn(async (t) => t.map(() => woche()));
    await laden({}, { index: ["19.10-25.10.26", TAG, "16.11-22.11.26", "23.11-29.11.26", TAG], wochen });
    expect(wochen).toHaveBeenCalledWith([TAG, "16.11-22.11.26"], { basis: false, werfen: true });
    expect(await laden(null)).toBe(null);
    expect(await laden({}, { frisch: () => false })).toBe(null);
    expect(await laden({}, { index: null })).toBe(null);
    expect(await laden({}, { wochen: async () => [null] })).toBe(null);
    expect(await laden({}, { lesen: async () => { throw new Error("42501"); } })).toBe(null);
    expect(await v2LnNachweisLaden({})).toBe(null);
  });
});

describe("la ligne « Nachweis im Zeitraum »", () => {
  const F = { tage: 7, gesetzt: false, gelesen: true };
  const roh = (ln, frist = F, w = woche()) => ({ weeks: [w], ln: Object.fromEntries([0, 1, 2, 3, 4].map((d) => [k(d), { am: null, ohneDatum: false, ...(ln[d] || {}) }])), frist });
  const Q = { verdikte: [], kopie: false, jetzt: berlinMinuten("2026-11-18", "16:00"), stand: "2026-11-18", quellen: {}, gelesenAm: berlinMinuten("2026-11-18", "16:00") };   // mercredi 16:00 : lundi, mardi, mercredi dus
  const zeile = (b, key = "nachweis") => b.zeilen.find((z) => z.key === key);
  it("à temps ÷ dû ; en retard et manquant comptent au dénominateur ; le reste « noch nicht fällig »", () => {
    const r = nachweisAus(roh({ 0: { am: berlinMinuten("2026-11-12", "10:00") }, 1: { am: berlinMinuten("2026-11-18", "09:00") } }), WOCHE);
    expect(r.leistungen).toHaveLength(5);
    const z = zeile(verlustTafelBild({ ...Q, ...r }));
    expect(z).toMatchObject({ zustand: "gemessen", zaehler: "8 Std.", nenner: "24 Std.", nichtFaellig: "16 Std. noch nicht fällig" });
    expect(z.satz).toContain("Annahme: 7 Tage, in Einstellen änderbar");
  });
  it("accepté sans date, sans heure : hors du compte, et dit ; hors semaine, storniert : absent", () => {
    const r = nachweisAus(roh({ 0: { ohneDatum: true } }, F, woche({ 1: { uhrzeit: "" }, 2: { status: "Storniert" } })), WOCHE);
    expect(r.leistungen).toHaveLength(2);
    expect(r.nachweisText).toBe("Annahme: 7 Tage, in Einstellen änderbar · 1 angenommen ohne Datum, nicht gezählt · 1 ohne lesbare Uhrzeit, nicht gezählt");
    expect(nachweisAus(roh({}, { ...F, tage: 30 }), WOCHE).leistungen).toEqual([]);
  });
  it("rien de dû : pas de pourcentage inventé ; non lu → null et « nicht gelesen »", () => {
    expect(zeile(verlustTafelBild({ ...Q, leistungen: [] })).quote).not.toMatch(/\d/);
    for (const x of [null, {}, { weeks: [], ln: null, frist: F }, { weeks: [null], ln: {}, frist: F }]) expect(nachweisAus(x, WOCHE)).toBe(null);
    expect(zeile(tafelBild(Q)).zustand).toBe("nicht_gelesen");
  });
  it("seule la ligne « Nachweis » change ; la ligne en pour-cent aussi", () => {
    const r = nachweisAus(roh({}), WOCHE), a = tafelBild(Q), b = tafelBild({ ...Q, ...r });
    expect(b.zeilen.filter((z) => z.key !== "nachweis")).toEqual(a.zeilen.filter((z) => z.key !== "nachweis"));
    expect(b.prozente.find((z) => z.key === "nachweis")).toEqual(zeile(b));
  });
  it("le texte de la Frist", () => {
    expect(fristText({ tage: 14, gesetzt: true, gelesen: true })).toBe("Frist: 14 Tage nach der Schicht");
    expect(fristText({ tage: 7, gesetzt: false, gelesen: false })).toBe("Annahme: 7 Tage, Einstellung nicht gelesen");
  });
});

describe("la clé", () => {
  it("« an » strict et données réelles ; AUS : la Frist absente du catalogue (même objet)", () => {
    karte({ [K]: "an", [ECHT]: "an" }); expect(tafelNachweisAn()).toBe(true);
    for (const c of [{}, { [K]: "an" }, { [K]: "AN", [ECHT]: "an" }, { [ECHT]: "an" }]) { karte(c); expect(tafelNachweisAn()).toBe(false); }
    karte({}); expect(FW.fristenKatalog()).toBe(FW.FRISTEN_KATALOG);
    expect(FW.LN_NACHWEIS_SCHALTER).toBe(K);
  });
  it("AN : une seule Frist de plus, réglable (geste existant : aucun refus local)", async () => {
    const { pruefen } = await import("../../../../planspiel1215/gesten/fristen.js");
    const [f] = FW.LN_FRISTEN;
    expect(f).toMatchObject({ art: "relance", element: "ln_nachweis", einheit: "tage", hier: 7 });
    expect(pruefen({ art: f.art, element: f.element, wert: 10, einheit: f.einheit })).toBe("");
  });
});
