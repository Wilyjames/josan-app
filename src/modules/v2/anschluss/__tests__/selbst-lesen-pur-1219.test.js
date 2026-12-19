// fix:v2_selbst_lesen_1219 — partie PURE (aucun rendu, aucun module qui tire la paie : selbstLesen.js, appStand.js,
// schalter.js, schalterKarte.js seulement). AN sans Wochenplan : sources non-paie lues et déposées hors du plan ;
// aucune écriture ; aucune source de paie ; AUS : rien lu, rien déposé, appStand() identique.
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStand, appStandSelbst, appStandMelden, appStandZeiten, appStandVersion, _appStandLeeren } from "../appStand.js";
import { selbstLesen, selbstMelden, sdOhnePaie, antraegeOhneMotiv, paieSchluessel, _selbstLeeren, SELBST_SCHLUESSEL, V2_SELBST_LESEN, NICHT_SELBST, NEU_LESEN_MS } from "../selbstLesen.js";

const ECHT = "concept:v2_echte_daten_1217";
const PAIE = /lohn|gehalt|stundensatz|verg(ue|ü)tung|zuschl|entgelt|tarif|abrechnung/i;
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _selbstLeeren(); });
const an = () => schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_SELBST_LESEN]: "an" }));

/** Un stockage simulé : sGet / sSet espionnés ; les Stammdaten portent des champs de paie qui ne doivent jamais passer. */
function speicher() {
  const db = {
    "app:stammdaten": { lohnsaetze: { A: 99 }, firma: { iban: "DE00FIRMA", lohnart: "LA1" }, mitarbeiter: [{ id: "p1", name: "Person A", kuerzel: "A", stundenlohn: 17.5, lohnGruppe: "L3", gehalt: 3000,
      svNummer: "SV-4711", sv: "SV-X", brutto: 4100, netto: 2700, satz: 21.5, krankenkasse: "KK-Muster", bic: "BIC-MUSTER", vertrag: { stundensatz: 23.5, iban: "DE00VERTRAG" },
      firma: { iban: "DE00MAFIRMA", lohnart: "LA2" }, gesperrteFunktionen: ["SAKRA", { x: 1 }, "Kran wegen Rückenleiden (Attest 12/26)", "150 SA", "100 SI"] }] },
    "state:verf": { p1: { "2026-12-15": "ja" } },
    "state:antraege": [{ id: "a1", maId: "p1", von: "2026-12-15", bis: "2026-12-16", status: "genehmigt", typ: "krank", art: "krank", grund: "Grippe", notiz: "Notiz-X", kategorie: "Kat-Y" },
      { id: "a2", name: "Person A", von: "2026-12-18", status: "offen", typ: "urlaub", grund: "Hochzeit" },
      { id: "a3", maId: "p1", von: "2026-12-20", status: "genehmigt", typ: "sonstiges", grund: "Arzt" }, { maId: "p1", von: "2026-12-21", typ: "krank", deletedAt: "x" },
      { maId: "p1", von: "2026-12-22", status: "genehmigt (Hochzeit)", typ: "urlaub" }, { maId: "p1", von: "", status: "genehmigt", typ: "krank" }, { maId: "p1", status: "genehmigt", typ: "krank" }],
    "state:qualis": [{ name: "Person A", quali: "SAKRA" }],
    "state:lohnsaetze": { p1: 17.5 },
  };
  return { db, sGet: vi.fn(async (k, d) => (k in db ? db[k] : d)), sSet: vi.fn(async () => true) };
}

describe("AN, Wochenplan jamais ouvert", () => {
  it("les sources non-paie sont lues et déposées hors du plan (appStand() reste null)", async () => {
    an();
    const st = speicher();
    const v0 = appStandVersion();
    await selbstMelden(st.sGet, { sofort: true });
    expect(appStand()).toBe(null);
    const s = appStandSelbst();
    expect(s.selbst).toBe(true);
    expect(s.weeks).toBe(null);
    expect(s.sd).toEqual({ mitarbeiter: [{ id: "p1", name: "Person A", kuerzel: "A", gesperrteFunktionen: ["150", "100"] }] });
    expect(s.verf).toBe(st.db["state:verf"]);
    expect(s.antraege).toEqual([{ maId: "p1", von: "2026-12-15", bis: "2026-12-16", status: "genehmigt", typ: "abwesend" },
      { maId: "", von: "2026-12-18", bis: "2026-12-18", status: "offen", typ: "abwesend", name: "Person A" },
      { maId: "p1", von: "2026-12-22", bis: "2026-12-22", status: "", typ: "abwesend" }]);   // (b) statut hors liste → "" ; (c) sans date valide → écarté
    expect(s.qualis).toBe(st.db["state:qualis"]);
    expect(appStandVersion()).toBe(v0 + 1);
    for (const f of ["sd", "verf", "antraege", "qualis"]) expect(Number.isInteger(appStandZeiten()[f]), f).toBe(true);   // « Stand hh:mm », plus « nicht gemessen »
    expect(appStandZeiten().weeks).toBe(undefined);
    expect(NICHT_SELBST.map((x) => x.quelle)).toEqual(["Wochenplan", "Vertretungsplan"]);
  });
  it("une lecture par 5 minutes ; « sofort » passe la limite ; une erreur = non lu, jamais inventé", async () => {
    an();
    const st = speicher();
    let t = 1_000_000;
    await selbstMelden(st.sGet, { jetzt: () => t });
    const n = st.sGet.mock.calls.length;
    t += NEU_LESEN_MS - 1;
    expect(selbstMelden(st.sGet, { jetzt: () => t })).toBe(false);
    expect(st.sGet.mock.calls.length).toBe(n);
    await selbstMelden(async () => { throw new Error("netz"); }, { sofort: true, jetzt: () => t });
    expect(appStandSelbst().sd).toBe(null);
  });
  it("le plan ouvert ensuite garde la main : appStand() = le plan, sans marque « selbst »", async () => {
    an();
    await selbstMelden(speicher().sGet, { sofort: true });
    appStandMelden({ weeks: [], sd: { mitarbeiter: [] }, verf: {}, antraege: [], qualis: [], week: null });
    expect(appStand().selbst).toBe(undefined);
  });
});

describe("K-REVUE-2 · contre-épreuves R1 / R2 : rien de la paie ni du motif dans l'état", () => {
  it("R1 : svNummer, sv, brutto, netto, satz, krankenkasse, bic, vertrag.stundensatz, firma.iban (et le reste) ABSENTS de appStandSelbst", async () => {
    an();
    await selbstMelden(speicher().sGet, { sofort: true });
    const j = JSON.stringify(appStandSelbst());
    for (const k of ["svNummer", "\"sv\"", "brutto", "netto", "\"satz\"", "krankenkasse", "bic", "vertrag", "stundensatz", "firma", "iban", "lohnart", "lohnsaetze", "stundenlohn", "lohnGruppe", "gehalt"]) expect(j, k).not.toContain(k);
    for (const v of ["SV-4711", "4100", "2700", "21.5", "KK-Muster", "BIC-MUSTER", "23.5", "DE00", "LA1", "LA2", "17.5", "3000"]) expect(j, v).not.toContain(v);
    expect(Object.keys(appStandSelbst().sd)).toEqual(["mitarbeiter"]);
    for (const m of appStandSelbst().sd.mitarbeiter) for (const k of Object.keys(m)) expect(["id", "name", "kuerzel", "gesperrteFunktionen"]).toContain(k);
  });
  it("R2 : art « krank » et grund « Grippe » (ni notiz, kategorie, typ d'origine) ABSENTS de l'état", async () => {
    an();
    await selbstMelden(speicher().sGet, { sofort: true });
    const j = JSON.stringify(appStandSelbst());
    for (const v of ["krank", "Grippe", "Hochzeit", "Arzt", "Notiz-X", "Kat-Y", "urlaub", "sonstiges", "\"art\"", "\"grund\"", "notiz", "kategorie", "deletedAt"]) expect(j, v).not.toContain(v);
    for (const a of appStandSelbst().antraege) for (const k of Object.keys(a)) expect(["maId", "von", "bis", "status", "typ", "name"]).toContain(k);
    expect(antraegeOhneMotiv(null)).toBe(null);
  });
  it("K-REVUE-2 (a) : gesperrteFunktionen = CODES connus seulement ; « Rückenleiden », « Attest », le texte d'origine absents", async () => {
    an();
    await selbstMelden(speicher().sGet, { sofort: true });
    const j = JSON.stringify(appStandSelbst());
    for (const v of ["Rückenleiden", "Attest", "Kran wegen", "12/26", "150 SA", "100 SI"]) expect(j, v).not.toContain(v);
    expect(appStandSelbst().sd.mitarbeiter[0].gesperrteFunktionen).toEqual(["150", "100"]);   // un libellé connu donne bien son code
  });
  it("K-REVUE-2 (b) (c) : « genehmigt (Hochzeit) » → statut \"\" ; « Hochzeit » absent ; une entrée sans date valide est écartée", async () => {
    an();
    await selbstMelden(speicher().sGet, { sofort: true });
    const j = JSON.stringify(appStandSelbst());
    expect(j).not.toContain("Hochzeit");
    for (const a of appStandSelbst().antraege) { expect(["", "offen", "eingereicht", "rueckfrage", "genehmigt", "abgelehnt", "storniert"]).toContain(a.status); expect(a.von).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
    expect(appStandSelbst().antraege.length).toBe(3);
  });
});

describe("aucune écriture", () => {
  it("sSet jamais appelé, quelle que soit la clé", async () => {
    for (const karte of [{ [ECHT]: "an", [V2_SELBST_LESEN]: "an" }, { [ECHT]: "an" }, {}]) {
      schalterLeserSetzen(() => karte);
      const st = speicher();
      await selbstMelden(st.sGet, { sofort: true });
      expect(st.sSet).not.toHaveBeenCalled();
      _selbstLeeren(); _appStandLeeren();
    }
  });
});

describe("aucune source de paie lue", () => {
  it("clés demandées = liste fermée non-paie ; state:lohnsaetze jamais demandée", async () => {
    an();
    const st = speicher();
    await selbstMelden(st.sGet, { sofort: true });
    const keys = st.sGet.mock.calls.map((c) => c[0]).sort();
    expect(keys).toEqual(["app:stammdaten", "state:antraege", "state:qualis", "state:verf"]);
    for (const k of keys) expect(PAIE.test(k), k).toBe(false);
    expect(Object.values(SELBST_SCHLUESSEL).some(paieSchluessel)).toBe(false);
    expect(paieSchluessel("state:lohnsaetze")).toBe(true);
  });
  it("les champs de paie des Stammdaten ne passent pas", () => {
    const sd = sdOhnePaie(speicher().db["app:stammdaten"]);
    expect(JSON.stringify(sd)).not.toMatch(PAIE);
    expect(sd.mitarbeiter[0]).toEqual({ id: "p1", name: "Person A", kuerzel: "A", gesperrteFunktionen: ["150", "100"] });
    expect(sdOhnePaie(null)).toBe(null);
    expect(sdOhnePaie({ mitarbeiter: "x" })).toBe(null);
  });
  it("selbstLesen sans porte : tout null, rien demandé", async () => {
    expect(await selbstLesen({})).toEqual({ sd: null, verf: null, antraege: null, qualis: null });
  });
});

describe("AUS", () => {
  it("clé absente ou ≠ an (ou données réelles AUS) : rien lu, rien déposé, appStand() inchangé", async () => {
    for (const karte of [{}, { [ECHT]: "an" }, { [ECHT]: "an", [V2_SELBST_LESEN]: "aus" }, { [V2_SELBST_LESEN]: "an" }]) {
      schalterLeserSetzen(() => karte);
      const st = speicher();
      const v0 = appStandVersion();
      expect(selbstMelden(st.sGet, { sofort: true })).toBe(false);
      expect(st.sGet).not.toHaveBeenCalled();
      expect(appStandSelbst()).toBe(null);
      expect(appStand()).toBe(null);
      expect(appStandVersion()).toBe(v0);
      expect(appStandZeiten()).toEqual({});
    }
  });
});
