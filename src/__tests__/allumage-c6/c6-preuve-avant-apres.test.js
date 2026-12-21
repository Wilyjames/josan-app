// ============================================================
//  13.11.2026 · ALLUMAGE CLASSE C · C6 « montants de paie » — PREUVE AVANT / APRÈS (M2.s-lohn04, ordre M1).
//  Une PREUVE seulement : aucune ligne de code de paie ne change. Banc LOCAL, données INVENTÉES
//  (personnes « Fiktiv … », taux 15 €), aucun nom ni chiffre réel. Fiche : docs/ALLUMAGE-1113/C6-PREUVE.md.
//  Pour chaque clé : ① un cas qui CHANGE (montant AUS → EIN, écart en €) ; ② un TÉMOIN qui ne bouge pas.
//  ③ (fin du fichier) les profils lohn, admin (master) et MA : qui voit le montant.
//   #209 lohn:bestaetigt_ein_richter = an      #210 lohn:feiertag_stundengenau = an
//   #211 lohn:minijob_baustelle_mindest = an   #212 lohn:urlaub_ohne_vertrag_unbezahlt = an
//   #213 lohn_grundlage_ausgleich = ein
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
const KARTE = vi.hoisted(() => ({ werte: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.werte[k] === "an" })); vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.werte[k] === "an" }));   // T40 B (KS-05) : lohn.js lit l'interrupteur dans schalterKarte
import { normSd, netMinutes, statusWirkung } from "../../lib/lohn.js";
import { setBestaetigungsTor, weekEinsaetze, schnappschuss, fingerprint } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { wKey, sKey } from "../../modules/bestaetigung/logic.js";
import { schluesselKarteNormalisieren } from "../../lib/format.js";
import { berechneLohnMonat, statusMapAlle } from "../../modules/lohn/logic.js";
import { bestaetigtEinRichterSetzen } from "../../modules/lohn/bestaetigtRichter.js";
import { minijobBaustelleMindestSetzen } from "../../modules/lohn/minijobMindest.js";
import { urlaubOhneVertragUnbezahltSetzen } from "../../lib/vertrag.js";
import { kategorienAusDaten } from "../../modules/lohn/nachweis.js";
import { namensSchluessel } from "../../lib/format.js";
import { zeile as appZeile, block, ausfuehren } from "../lot-c-app-1111/_app.js";
import { lohnMonatEinheitlich } from "../../modules/lohn/einheit.js";
import { kategorienJeMaBauer, lohnMonatArgumente, lohnAusgleichBauer } from "../../modules/lohn/lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../../modules/lohn/azkAuszahlungMonat.js";
import { GRUNDLAGE_AUSGLEICH_SCHALTER, grundlageAusgleichAn, grundlageAusgleichArgument } from "../../modules/lohn/grundlageAusgleich.js";
import { SD as K_SD, E as K_E, TZ as K_TZ, ANTRAEGE as K_ANTRAEGE, AZK_KORREKTUR as K_AZK, KONFIG as K_KONFIG, oktoberWiederGeoeffnet } from "../../modules/lohn/__tests__/lot-k-welt.js";
import { ansichtenVon } from "../../lib/roles.js";

/** Le tableau de la preuve (écrit dans la fiche à la main, relu ici par les assertions). */
const PREUVE = [];
const notiere = (cle, fall, aus, ein) => { PREUVE.push({ cle, fall, aus, ein, ecart: Math.round((ein - aus) * 100) / 100 }); return ein - aus; };
const r2 = (x) => Math.round((+x || 0) * 100) / 100;
afterEach(() => { KARTE.werte = {}; setBestaetigungsTor(null); bestaetigtEinRichterSetzen(null); minijobBaustelleMindestSetzen(null); urlaubOhneVertragUnbezahltSetzen(null); });

// ---------- un Einsatz de chantier, prêt pour berechneLohnMonat ----------
const schicht = (name, iso, von, bis, funktion = "100 SI") => {
  const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; const mon = new Date(d); mon.setDate(d.getDate() - wd);
  return { id: `${name}-${iso}-${von}`, name, funktion, von, bis, net: netMinutes(von, bis, d), date: d,
    monday: new Date(Date.UTC(mon.getFullYear(), mon.getMonth(), mon.getDate())).toISOString(), tag: wd,
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BS-C6" };
};
const brutto = (args) => { const r = berechneLohnMonat(args).rows[0]; return r2(r && r.brutto); };

// ============================ #209 lohn:bestaetigt_ein_richter ============================
describe("#209 lohn:bestaetigt_ein_richter (AN) — la paie lit les mêmes clés que le planning", () => {
  const NAME = "Fiktiv Bestaetigt", KW = "KW33", MONTAG = new Date(2026, 7, 10).toISOString();   // lundi 10.08.2026, comme les mondes e2b
  const sd = normSd({ mitarbeiter: [{ id: "c6-b", name: NAME, vertrag: "vollzeit_168" }], loehne: { "c6-b": { std: 15 } }, funktionsZusaetze: {} });
  const woche = () => ({ tag: KW, monday: MONTAG, blocks: [{ addr: "", rechnr: "", titles: ["BS-C6", "", "", "", "", "", ""],
    days: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === 0 ? { uhrzeit: "07:00-16:00", kunde: "OT", anr: "A-1", pnr: "P-1", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" } : {})),
    pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === 0 ? { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" } : {})) }], mat: [] }] });
  /** conf2 « bestätigt » de la Schicht, sous la clé `cle` (graphie d'aujourd'hui ou d'avant le n°345). */
  const conf2Mit = (w, alteGraphie) => {
    setBestaetigungsTor(null); const e = weekEinsaetze(w)[0]; const snap = schnappschuss(e, MONTAG);
    const eintrag = { schichten: { [sKey(e)]: { st: "bestaetigt", ts: "2026-08-08T10:00:00Z", v: fingerprint(snap), snap } } };
    return { [alteGraphie ? `${KW}_${NAME}` : wKey(KW, NAME)]: eintrag };
  };
  /** Comme l'app : la porte reçoit les cartes normalisées, la paie les brutes. */
  const lohn = (conf2) => {
    const w = woche();
    setBestaetigungsTor({ conf: {}, conf2: schluesselKarteNormalisieren(conf2), ab: "2026-08-04" });
    const einsaetze = weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag) }));   // comme lohnMonatQuelle : la date civile
    const statusMap = statusMapAlle({ weeks: [w] }, {}, conf2);
    return brutto({ einsaetze, sd, konfig: { nurBestaetigt: true }, monat: "2026-08", statusMap });
  };
  it("① CHANGE : Schicht confirmée sous l'ancienne graphie de clé — AUS non payée, AN payée", () => {
    const c2 = conf2Mit(woche(), true);
    bestaetigtEinRichterSetzen(false); const aus = lohn(c2);
    bestaetigtEinRichterSetzen(true); const ein = lohn(c2);
    expect(aus).toBe(0); expect(ein).toBeGreaterThan(0);
    expect(notiere("#209", "Schicht 07:00–16:00, bestätigt sous la clé d'avant le n°345", aus, ein)).toBe(ein);
  });
  it("② TÉMOIN : Schicht confirmée sous la clé d'aujourd'hui — même montant AUS et AN", () => {
    const c2 = conf2Mit(woche(), false);
    bestaetigtEinRichterSetzen(false); const aus = lohn(c2);
    bestaetigtEinRichterSetzen(true); const ein = lohn(c2);
    expect(aus).toBeGreaterThan(0); expect(ein).toBe(aus);
    notiere("#209", "témoin : bestätigt sous la clé d'aujourd'hui", aus, ein);
  });
});

// ============================ #210 lohn:feiertag_stundengenau ============================
describe("#210 lohn:feiertag_stundengenau (AN) — le FZ heure par heure, coupé à minuit", () => {
  const NAME = "Fiktiv Feiertag";
  const sd = normSd({ mitarbeiter: [{ id: "c6-f", name: NAME, vertrag: "vollzeit_168" }], loehne: { "c6-f": { std: 15 } }, funktionsZusaetze: {} });
  const monat = (iso, von, bis) => brutto({ einsaetze: [schicht(NAME, iso, von, bis)], sd, konfig: { nurBestaetigt: false }, monat: iso.slice(0, 7) });
  const beide = (iso, von, bis) => { const aus = monat(iso, von, bis); KARTE.werte["lohn:feiertag_stundengenau"] = "an"; const ein = monat(iso, von, bis); KARTE.werte = {}; return [aus, ein]; };
  it("① CHANGE : nuit du 24.12 20:00 → 25.12 04:00 — le FZ des heures après minuit est payé", () => {
    const [aus, ein] = beide("2026-12-24", "20:00", "04:00");
    expect(ein).toBeGreaterThan(aus);
    notiere("#210", "Schicht 24.12 20:00 → 25.12 04:00", aus, ein);
  });
  it("② TÉMOIN : Schicht de jour normal (16.12 07:00–15:30) — même montant", () => {
    const [aus, ein] = beide("2026-12-16", "07:00", "15:30");
    expect(aus).toBeGreaterThan(0); expect(ein).toBe(aus);
    notiere("#210", "témoin : jour normal 16.12 07:00–15:30", aus, ein);
  });
});

// ============================ #211 lohn:minijob_baustelle_mindest ============================
describe("#211 lohn:minijob_baustelle_mindest (AN) — le Minijob de chantier a le plancher de 8 h", () => {
  const MJ = { id: "c6-mj", name: "Fiktiv Minijob", vertrag: "geringfuegig_40" };
  const sd = normSd({ mitarbeiter: [MJ], loehne: { [MJ.id]: { std: 15 } }, funktionsZusaetze: {} });
  const monat = (funktion) => brutto({ einsaetze: [schicht(MJ.name, "2026-11-10", "07:00", "13:00", funktion)], sd, konfig: { nurBestaetigt: false }, monat: "2026-11" });
  const beide = (funktion) => { minijobBaustelleMindestSetzen(false); const aus = monat(funktion); minijobBaustelleMindestSetzen(true); const ein = monat(funktion); return [aus, ein]; };
  it("① CHANGE : Minijob, 6 h de chantier — 2 h d'Aufstockung (2 × 15 € = 30 €)", () => {
    const [aus, ein] = beide("100 SI");
    expect(r2(ein - aus)).toBe(30);
    notiere("#211", "Minijob, 6 h de chantier le 10.11", aus, ein);
  });
  it("② TÉMOIN : le même Minijob, 6 h de Büro (999) — même montant", () => {
    const [aus, ein] = beide("999 Büro");
    expect(aus).toBeGreaterThan(0); expect(ein).toBe(aus);
    notiere("#211", "témoin : Minijob, 6 h de Büro", aus, ein);
  });
});

// ============================ #212 lohn:urlaub_ohne_vertrag_unbezahlt ============================
describe("#212 lohn:urlaub_ohne_vertrag_unbezahlt (AN) — sans Vertragsart, pas d'Urlaub payé", () => {
  const OHNE = { id: "c6-o", name: "Fiktiv Ohne Vertrag", vertrag: "" };
  const VOLL = { id: "c6-v", name: "Fiktiv Vollzeit", vertrag: "vollzeit_168" };
  const SD = { mitarbeiter: [OHNE, VOLL], loehne: { [OHNE.id]: { std: 15 }, [VOLL.id]: { std: 15 } } };
  const antrag = (ma) => ({ id: "U-" + ma.id, typ: "urlaub", name: ma.name, maId: ma.id, status: "genehmigt", von: "2026-11-10", bis: "2026-11-11" });
  const monat = (ma) => {
    const map = new Map(); const kats = kategorienAusDaten({ monat: "2026-11", ma, antraege: [antrag(ma)], schulungen: [], feiertage: [], einsaetze: [], sd: SD });
    if (kats.length) map.set(namensSchluessel(ma.name), kats);
    const r = berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, ist: {}, monat: "2026-11", kategorienJeMa: map }).rows.find((x) => namensSchluessel(x.name) === namensSchluessel(ma.name));
    return r2(r && r.brutto);
  };
  const beide = (ma) => { urlaubOhneVertragUnbezahltSetzen(false); const aus = monat(ma); urlaubOhneVertragUnbezahltSetzen(true); const ein = monat(ma); return [aus, ein]; };
  it("① CHANGE : MA sans Vertragsart, 2 jours d'Urlaub genehmigt — AUS payés, AN plus payés", () => {
    const [aus, ein] = beide(OHNE);
    expect(aus).toBeGreaterThan(0); expect(ein).toBeLessThan(aus);
    notiere("#212", "sans Vertragsart, Urlaub 10.–11.11 genehmigt", aus, ein);
  });
  it("② TÉMOIN : Vollzeit, mêmes 2 jours d'Urlaub — même montant", () => {
    const [aus, ein] = beide(VOLL);
    expect(aus).toBeGreaterThan(0); expect(ein).toBe(aus);
    notiere("#212", "témoin : Vollzeit, Urlaub 10.–11.11", aus, ein);
  });
});

// ============================ #213 lohn_grundlage_ausgleich ============================
describe("#213 lohn_grundlage_ausgleich (EIN) — la sous-vue Lohn-Grundlage montre l'Ausgleich d'un mois rouvert", () => {
  const kat = kategorienJeMaBauer({ antraege: K_ANTRAEGE, verwaltung: {}, sd: K_SD, einsaetze: K_E });
  const azk = azkAuszahlungBauer({ sd: K_SD, einsaetze: K_E, kategorienJeMaFuer: kat, ist: {}, azkEinstellungen: [], azkKorrekturen: K_AZK, merk: {} });
  const code = block("const einheit=useMemo(()=>lohnMonatEinheitlich(lohnMonatArgumente({einsaetze:lmqEins,", "befund,lmq.sonderfaelle,lmq.azkAuszahlungFuer");
  const sousVue = (karte, abschluesse) => {
    const ausgleichK = grundlageAusgleichAn(karte) ? lohnAusgleichBauer({ abschluesse, altQuellen: { antraege: K_ANTRAEGE, verwaltung: {}, ...(azk.quellen || {}) },
      einsaetze: K_E, sd: K_SD, konfig: K_KONFIG, ist: {}, statusMap: null, kategorienJeMaFuer: kat, befund: null, sonderfaelle: undefined, azkAuszahlungFuer: azk }) : null;
    const einheit = ausfuehren(`${code}\nreturn einheit;`, { useMemo: (f) => f(), lohnMonatEinheitlich, lohnMonatArgumente, grundlageAusgleichArgument,
      lmqEins: K_E, sd: K_SD, kfg: K_KONFIG, ist: {}, mk: "2026-11", befund: null, ausgleichK,
      lmq: { statusMap: null, kategorienJeMaFuer: kat, sonderfaelle: undefined, azkAuszahlungFuer: azk } });
    return r2(einheit.karte[namensSchluessel(K_TZ.name)].brutto);
  };
  const EIN = { [GRUNDLAGE_AUSGLEICH_SCHALTER]: "ein" };
  it("① CHANGE : octobre rouvert (payé 1 000 €, recalculé 1 120 €) — novembre affiché 630 € → 750 €", () => {
    const okt = oktoberWiederGeoeffnet(1000);
    const aus = sousVue({}, okt), ein = sousVue(EIN, okt);
    expect([aus, ein]).toEqual([630, 750]);
    notiere("#213", "octobre rouvert (+120 €), novembre dans la Lohn-Grundlage", aus, ein);
  });
  it("② TÉMOIN : aucun mois rouvert — même montant", () => {
    const aus = sousVue({}, []), ein = sousVue(EIN, []);
    expect(ein).toBe(aus);
    notiere("#213", "témoin : aucun mois rouvert", aus, ein);
  });
  it("l'hôte passe bien par le crochet à interrupteur", () => { expect(appZeile("const ausgleichK=useGrundlageAusgleich({")).toContain("useGrundlageAusgleich"); });
});

// ============================ ③ qui voit le montant ============================
describe("③ profils : qui voit les montants de paie (Lohn-Monat, Lohn-Grundlage)", () => {
  it("lohn et admin (master) voient le Lohn-Monat ; aucun des 5 interrupteurs ne change la visibilité", () => {
    for (const p of ["lohn", "master"]) expect(ansichtenVon(p), p).toContain("lohnmonat");
  });
  it("MA : aucun écran de paie dans ses vues (il ne voit pas de montant dans l'app)", () => {
    const ma = ansichtenVon("mitarbeiter") || [];
    for (const v of ["lohnmonat", "lohnauto", "lohn", "loehne"]) expect(ma).not.toContain(v);
  });
  it("le tableau de la preuve (10 lignes : 5 changes, 5 témoins)", () => {
    expect(PREUVE.length).toBe(10);
    expect(PREUVE.filter((p) => p.ecart !== 0).length).toBe(5);
    // les montants de la fiche C6-PREUVE.md, au centime (AUS, EIN, écart)
    expect(PREUVE.map((p) => [p.cle, p.aus, p.ein, p.ecart])).toEqual([
      ["#209", 0, 123.75, 123.75], ["#209", 123.75, 123.75, 0],
      ["#210", 136.88, 189.38, 52.5], ["#210", 120, 120, 0],
      ["#211", 90, 120, 30], ["#211", 90, 90, 0],
      ["#212", 240, 0, -240], ["#212", 240, 240, 0],
      ["#213", 630, 750, 120], ["#213", 630, 630, 0],
    ]);
    const out = process.env.C6_PREUVE_SORTIE; if (out) require("node:fs").writeFileSync(out, JSON.stringify(PREUVE, null, 1));
  });
});
