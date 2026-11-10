// ============================================================
//  LOT K 5 (11.11.2026) — LES AUTRES SURFACES QUI MONTRENT UN CHIFFRE DE PAIE,
//  CHACUNE COMPARÉE AU LOHN-MONAT (la référence : `lohnMonatRechner`, la recette
//  de LohnBereich.jsx) SUR LE MONDE DU BANC A0 — et sur ce monde avec un mois
//  ROUVERT, le seul cas que A0 ne portait pas (Ausgleich).
//
//  TROIS MONDES :
//   · « A0 »        : personne n'a rouvert de mois ;
//   · « OKT ROUVERT » : octobre rouvert, P-K-TZ payé 1 000,00 € (recalcul 1 120,00 €)
//                     → novembre : Ausgleich +120,00 €, Brutto 630,00 → 750,00 € ;
//   · « SEP ROUVERT » : septembre rouvert, P-K-VZ payé 40,00 € de moins que le recalcul
//                     → octobre : Ausgleich +40,00 € pour P-K-VZ.
//
//  CE QUE LE BANC TRANCHE (entrée → avant → après/attendu) :
//   ① Lohn › Büro « Baustelle € » ...... OKT ROUVERT, nov., P-K-TZ : 630,00 → 750,00   FAUTE corrigée
//   ② mois précédent du Prüfassistent .. SEP ROUVERT, oct. : Σ sans les 40,00 → avec    FAUTE corrigée
//   ③ Mitarbeiter-Verlauf (écran/CSV) .. OKT ROUVERT, nov., P-K-TZ : 630,00 → 750,00   FAUTE corrigée
//   ④ carte jumelle des catégories ..... identique à celle du Lohn-Monat                 pas d'écart
//   ⑤ coût par Baustelle (Statistik) ... Σ = Brutto − AZK-Geld − Ausgleich              écart VOULU (ni l'un ni l'autre n'a de chantier)
//   ⑥ tableau LN-Abgleich (script) ..... même Brutto sur A0                              pas d'écart ; il simule la réouverture : VOULU
//   ⑦ sous-vue « Lohn-Monat » (App.jsx)  OKT ROUVERT, nov. : 630,00 contre 750,00       FAUTE NON CORRIGÉE ICI (App.jsx hors lot)
// ============================================================
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, maVerlauf, csvVerlauf, lohnkostenJeBaustelle } from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente, lohnAusgleichBauer, ausgleichArgument, lohnMonatMitAusgleich, lohnEinsaetzeAus, lohnMonatKonfig } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer, azkKategorienJeMaBauer } from "../azkAuszahlungMonat.js";
import { lohnMonatRechner, lohnMonatZeileRechner, geldMonateVon } from "../lohnMonatRezept.js";
import { lohnMonatEinheitlich } from "../einheit.js";
import { kategorienVerlauf } from "../nachweis.js";
import { mitarbeiterVerlaufDokument } from "../export.js";
import { lnAbgleichVergleich } from "../lnAbgleichVergleich.js";
import { emptyBlock } from "../../../lib/woche.js";
import { normSd, ZUSCHLAG_DEF } from "../../../lib/lohn.js";
import { namensSchluessel } from "../../../lib/format.js";
import { SD, E, VZ, TZ, ANTRAEGE, AZK_KORREKTUR, KONFIG, MONATE, lager, referenz, zeile, cents, oktoberWiederGeoeffnet, monatWiederGeoeffnet } from "./lot-k-welt.js";

const LEUTE = [VZ, TZ];
const sepVzBrutto = zeile(referenz({})("2026-09"), VZ).brutto;
const WELTEN = { "A0": {}, "OKT ROUVERT": oktoberWiederGeoeffnet(1000), "SEP ROUVERT": monatWiederGeoeffnet("2026-09", { [VZ.id]: Math.round((sepVzBrutto - 40) * 100) / 100 }) };
const faelle = Object.keys(WELTEN).flatMap((w) => MONATE.map((m) => [w, m]));
const kat = kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd: SD, einsaetze: E });
const azk = azkAuszahlungBauer({ sd: SD, einsaetze: E, kategorienJeMaFuer: kat, ist: {}, azkEinstellungen: [], azkKorrekturen: AZK_KORREKTUR, merk: {} });
/** Le bâtisseur de l'Ausgleich comme `useLohnAusgleich` le monte (mêmes arguments que le MonatTab). */
const ausgleichFuer = (abschluesse, k = kat, a = azk) => lohnAusgleichBauer({ abschluesse, altQuellen: { antraege: ANTRAEGE, verwaltung: {}, ...(a.quellen || {}) },
  einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, statusMap: null, kategorienJeMaFuer: k, befund: null, sonderfaelle: undefined, azkAuszahlungFuer: a });

describe("LOT K 5 ⓪ — le socle : ce que les mondes « rouverts » changent à la référence", () => {
  it("OKT ROUVERT : novembre, P-K-TZ passe de 630,00 à 750,00 € (+120,00 € d'Ausgleich)", () => {
    expect(zeile(referenz(WELTEN.A0)("2026-11"), TZ).brutto).toBe(630);
    const A = zeile(referenz(WELTEN["OKT ROUVERT"])("2026-11"), TZ);
    expect([A.ausgleich, A.brutto]).toEqual([120, 750]);
  });
  it("SEP ROUVERT : octobre, P-K-VZ reçoit +40,00 €", () => {
    const ohne = zeile(referenz(WELTEN.A0)("2026-10"), VZ), mit = zeile(referenz(WELTEN["SEP ROUVERT"])("2026-10"), VZ);
    expect(mit.ausgleich).toBe(40);
    expect(cents(mit.brutto)).toBe(cents(ohne.brutto) + 4000);
  });
  it("le bâtisseur de l'écran rend le même mois que la recette hors écran", () => {
    for (const [w, m] of faelle) {
      const res = berechneLohnMonat(lohnMonatArgumente({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat: m, statusMap: null, kategorienJeMaFuer: kat, azkAuszahlungFuer: azk, ausgleichFuer: ausgleichFuer(WELTEN[w]) }));
      expect(JSON.stringify(res.summe), `${w} ${m}`).toBe(JSON.stringify(referenz(WELTEN[w])(m).summe));
    }
  });
});

describe("LOT K 5 ① — Lohn › Büro, « Gesamtübersicht », colonne « Baustelle € »", () => {
  // le calcul de BueroTab.jsx : la carte jumelle (useAzkAuszahlungBuero), son AZK-Geld, et désormais l'Ausgleich du même bâtisseur
  const katB = azkKategorienJeMaBauer({ antraege: ANTRAEGE, schulungen: [], sd: SD, einsaetze: E });
  const azkB = azkAuszahlungBauer({ sd: SD, einsaetze: E, kategorienJeMaFuer: katB, ist: {}, azkEinstellungen: [], azkKorrekturen: AZK_KORREKTUR, merk: {} });
  const buero = (abschluesse, monat, mitAusgleich = true) => { const argumente = { einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat, statusMap: null, befund: null, sonderfaelle: undefined, kategorienJeMa: katB(monat), azkAuszahlungJeMa: azkB(monat) };
    const ohne = berechneLohnMonat(argumente); return mitAusgleich ? lohnMonatMitAusgleich(ohne, argumente, ausgleichFuer(abschluesse, katB, azkB)) : ohne; };
  it.each(faelle)("%s · %s : le Brutto de chaque personne est celui du Lohn-Monat", (w, m) => {
    const ref = referenz(WELTEN[w])(m), b = buero(WELTEN[w], m);
    for (const ma of LEUTE) expect((zeile(b, ma) || {}).brutto, ma.name).toBe((zeile(ref, ma) || {}).brutto);
    expect(b.summe.brutto).toBe(ref.summe.brutto);
  });
  it("AVANT le lot K (sans l'Ausgleich) : OKT ROUVERT, novembre, P-K-TZ montrait 630,00 € pour 750,00 € payés", () => {
    expect(zeile(buero(WELTEN["OKT ROUVERT"], "2026-11", false), TZ).brutto).toBe(630);
    expect(zeile(buero(WELTEN["OKT ROUVERT"], "2026-11"), TZ).brutto).toBe(750);
    const ohne = buero(WELTEN.A0, "2026-11", false);
    expect(lohnMonatMitAusgleich(ohne, { monat: "2026-11" }, ausgleichFuer(WELTEN.A0, katB, azkB)), "sans Ausgleich : le même objet, aucun second calcul").toBe(ohne);
  });
});

describe("LOT K 5 ② — le mois précédent du Prüfassistent (comparaison de masse salariale)", () => {
  // LohnBereich.jsx, `vormonatRes` / `vormonate` : l'appel en toutes lettres + `ausgleichArgument`
  const vormonat = (abschluesse, m, mitAusgleich = true) => berechneLohnMonat({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat: m, statusMap: null, ...(mitAusgleich ? ausgleichArgument(ausgleichFuer(abschluesse), m) : {}),
    kategorienJeMa: kat(m), befund: null, sonderfaelle: undefined, azkAuszahlungJeMa: azk(m) });
  it.each(faelle)("%s · %s : le Brutto du mois est celui du Lohn-Monat", (w, m) => {
    expect(vormonat(WELTEN[w], m).summe.brutto).toBe(referenz(WELTEN[w])(m).summe.brutto);
  });
  it("AVANT : SEP ROUVERT, octobre vu depuis novembre — 40,00 € de moins que ce que le Lohn-Monat d'octobre paie", () => {
    const ref = referenz(WELTEN["SEP ROUVERT"])("2026-10").summe.brutto;
    expect(cents(vormonat(WELTEN["SEP ROUVERT"], "2026-10", false).summe.brutto)).toBe(cents(ref) - 4000);
  });
});

describe("LOT K 5 ③ — le Mitarbeiter-Verlauf (vue Monat, CSV, PDF)", () => {
  const verlauf = (abschluesse, ma, mitAusgleich = true) => {
    const kategorien = kategorienVerlauf({ ma, antraege: ANTRAEGE, schulungen: [], feiertage: SD.zuschlaege.feiertage, einsaetze: E, sd: SD });
    return maVerlauf({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, name: ma.name, periode: "monat", kategorien,
      monatsZeile: lohnMonatZeileRechner({ ma, einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, antraege: ANTRAEGE, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: AZK_KORREKTUR,
        ...(mitAusgleich ? { ausgleichFuer: ausgleichFuer(abschluesse) } : {}) }),
      geldMonate: geldMonateVon({ einsaetze: E, kategorien, name: ma.name, bis: "2026-11" }) });
  };
  it.each(faelle.flatMap(([w, m]) => LEUTE.map((ma) => [w, m, ma])))("%s · %s · %o : Brutto, Ausgleich et Auszahlung du Lohn-Monat", (w, m, ma) => {
    const A = zeile(referenz(WELTEN[w])(m), ma);
    const g = verlauf(WELTEN[w], ma).rows.find((x) => x.key === m) || null;
    if (!A) { expect(g).toBeNull(); return; }
    expect(g.brutto, "Brutto").toBe(A.brutto);
    expect(g.ausgleich || 0, "Ausgleich").toBe(A.ausgleich || 0);
    expect(g.auszahlung, "Auszahlung (sans Abzüge ici)").toBe(Math.round((A.brutto + (A.vma || 0)) * 100) / 100);
  });
  it("AVANT : OKT ROUVERT, novembre, P-K-TZ — 630,00 € au Verlauf, 750,00 € au Lohn-Monat", () => {
    expect(verlauf(WELTEN["OKT ROUVERT"], TZ, false).rows.find((x) => x.key === "2026-11").brutto).toBe(630);
    expect(verlauf(WELTEN["OKT ROUVERT"], TZ).rows.find((x) => x.key === "2026-11").brutto).toBe(750);
  });
  it("le CSV porte la colonne « AusgleichVormonat » quand la période en a, et ses colonnes font le Brutto", () => {
    const csv = (v) => { const [kopf, ...z] = csvVerlauf(v).trim().split(/\r?\n/).map((l) => l.split(";")); return z.map((l) => Object.fromEntries(kopf.map((k, i) => [k, String(l[i] ?? "").replace(/^"|"$/g, "")]))); };
    const zahl = (s) => Number(String(s).replace(",", "."));
    const z = csv(verlauf(WELTEN["OKT ROUVERT"], TZ));
    const nov = z.find((l) => /2026-11|November 2026/.test(l.Zeitraum));
    expect(zahl(nov.AusgleichVormonat)).toBe(120);
    for (const l of z) expect(cents(zahl(l.Grundlohn) + zahl(l.Zuschlaege) + zahl(l.AbwesenheitBezahlt) + zahl(l.AZK || 0) + zahl(l.AusgleichVormonat || 0)), l.Zeitraum).toBe(cents(zahl(l.Brutto)));
    expect(zahl(z.find((l) => l.Zeitraum === "Summe").AusgleichVormonat)).toBe(120);
    // sans mois rouvert : aucune colonne, le fichier d'hier
    expect(Object.keys(csv(verlauf(WELTEN.A0, TZ))[0])).not.toContain("AusgleichVormonat");
    expect(Object.keys(verlauf(WELTEN.A0, TZ).summe)).not.toContain("ausgleich");
  });
  it("le PDF porte la colonne « Ausgleich Vormonat » juste avant le Gesamt, seulement quand la période en a", () => {
    const tabelle = (v) => mitarbeiterVerlaufDokument({ name: TZ.name, periode: "monat", verlauf: v, detail: [], konfig: KONFIG }).bloecke.map((b) => b).find((b) => b && Array.isArray(b.kopf) && b.kopf.includes("Gesamt"));
    const mit = tabelle(verlauf(WELTEN["OKT ROUVERT"], TZ));
    expect(mit.kopf.slice(-2)).toEqual(["Ausgleich Vormonat", "Gesamt"]);
    expect(mit.zeilen.every((z) => z.length === mit.kopf.length) && mit.summe.length === mit.kopf.length).toBe(true);
    expect(tabelle(verlauf(WELTEN.A0, TZ)).kopf).not.toContain("Ausgleich Vormonat");
  });
});

describe("LOT K 5 ④ — la carte jumelle des catégories (Büro, Statistik) est celle du Lohn-Monat", () => {
  it.each(MONATE)("%s : azkKategorienJeMaBauer = kategorienJeMaBauer, entrée pour entrée", (m) => {
    const a = kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: { schulungen: [] }, sd: SD, einsaetze: E })(m);
    const b = azkKategorienJeMaBauer({ antraege: ANTRAEGE, schulungen: [], sd: SD, einsaetze: E })(m);
    expect(JSON.stringify([...b])).toBe(JSON.stringify([...a]));
  });
});

describe("LOT K 5 ⑤ — le coût par Baustelle (Statistik) : écart VOULU et nommé", () => {
  it.each(faelle)("%s · %s : Σ Baustellen + absences + plancher = Brutto − AZK-Geld − Ausgleich", (w, m) => {
    const res = referenz(WELTEN[w])(m);
    const k = lohnkostenJeBaustelle({ einsaetze: E, sd: SD, konfig: KONFIG, vonMonat: m, bisMonat: m, kategorienJeMa: kat(m) });
    expect(cents(k.summe.gesamt)).toBe(cents(res.summe.brutto) - cents(res.summe.azkAuszahlung || 0) - cents(res.summe.ausgleich || 0));
  });
});

describe("LOT K 5 ⑥ — le tableau LN-Abgleich (script hors écran, sur une sauvegarde)", () => {
  // le monde A0 écrit comme une sauvegarde (plan:week), lu par les DEUX : le tableau et la recette commune
  const lundi = (iso) => { const d = new Date(iso + "T00:00:00Z"); const wd = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - wd); return { mo: d, wd }; };
  const zelle = (ma) => ({ funktion: "100 SI", gemeldet: ma.name, abgerechnet: "", auto: "", maId: ma.id });
  const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
  const KEYS = { "plan:index": [] };
  for (const e of E) {
    const { mo, wd } = lundi(e.date); const tag = "LK-" + mo.toISOString().slice(0, 10);
    if (!KEYS["plan:week:" + tag]) { KEYS["plan:index"].push(tag); KEYS["plan:week:" + tag] = { tag, monday: mo.toISOString(), blocks: [] }; }
    const b = { ...emptyBlock(), titles: Array(7).fill(e.baustelle) };
    b.days[wd].uhrzeit = `${e.von}-${e.bis}`; b.days[wd].status = "Erfolgreich";
    b.pers = [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === wd ? zelle(LEUTE.find((x) => x.name === e.name)) : leer())) }];
    KEYS["plan:week:" + tag].blocks.push(b);
  }
  const SD_ROH = { mitarbeiter: [VZ, TZ], loehne: { [VZ.id]: { std: 15 }, [TZ.id]: { std: 14 } }, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF, feiertage: [...ZUSCHLAG_DEF.feiertage, "2026-10-15"] }, vertragStunden: {} };
  KEYS["app:stammdaten"] = SD_ROH; KEYS["state:lohnkonfig"] = KONFIG; KEYS["state:antraege"] = ANTRAEGE; KEYS["state:azkkorrektur"] = AZK_KORREKTUR; KEYS["state:buero"] = [];
  it("A0, sans mois payé : son « Brutto neu » est le Brutto du Lohn-Monat, personne par personne", () => {
    const erg = lnAbgleichVergleich({ keys: KEYS, monate: MONATE, bezahltAlt: [] });
    const sd = normSd(SD_ROH);
    const weeks = KEYS["plan:index"].map((t) => KEYS["plan:week:" + t]);
    const rechne = lohnMonatRechner({ einsaetze: lohnEinsaetzeAus({ weeks, stammdaten: sd }), sd, konfig: lohnMonatKonfig(KONFIG, null), statusMap: null, lager: lager({}) });
    let verglichen = 0;
    for (const m of MONATE) for (const A of rechne(m).rows) {
      const z = erg.zeilen.find((x) => x.monat === m && x.bereich === "baustelle" && namensSchluessel(x.name) === namensSchluessel(A.name));
      expect(z, `${m} ${A.name}`).toBeTruthy();
      expect(cents(z.bruttoNeu), `${m} ${A.name}`).toBe(cents(A.brutto)); verglichen++;
    }
    expect(verglichen).toBeGreaterThanOrEqual(4);
    // et la recette sur la sauvegarde rend bien le monde A0 (mêmes Brutto que la référence du banc)
    for (const m of MONATE) for (const ma of LEUTE) expect((zeile(rechne(m), ma) || {}).brutto, `${m} ${ma.name}`).toBe((zeile(referenz({})(m), ma) || {}).brutto);
  });
});

describe("LOT K 5 ⑦ — la sous-vue « Lohn-Monat » de l'App (legacy) : FAUTE NOMMÉE, non corrigée ici", () => {
  // App.jsx l. 16438 passe `lohnMonatArgumente` SANS `ausgleichFuer` ; App.jsx est hors du lot K.
  const sousVue = (m, mit = null) => lohnMonatEinheitlich(lohnMonatArgumente({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat: m, statusMap: null, kategorienJeMaFuer: kat, azkAuszahlungFuer: azk, ...(mit ? { ausgleichFuer: mit } : {}) }));
  it.each(MONATE)("A0 · %s : identique au Lohn-Monat", (m) => {
    for (const ma of LEUTE) expect(((sousVue(m).karte[namensSchluessel(ma.name)]) || {}).brutto).toBe((zeile(referenz({})(m), ma) || {}).brutto);
  });
  it("OKT ROUVERT, novembre, P-K-TZ : la sous-vue dit 630,00 €, le Lohn-Monat paie 750,00 € — et il suffit de lui passer `ausgleichFuer`", () => {
    const ref = zeile(referenz(WELTEN["OKT ROUVERT"])("2026-11"), TZ).brutto;
    expect(sousVue("2026-11").karte[namensSchluessel(TZ.name)].brutto, "l'écart d'aujourd'hui").toBe(630);
    expect(ref).toBe(750);
    expect(sousVue("2026-11", ausgleichFuer(WELTEN["OKT ROUVERT"])).karte[namensSchluessel(TZ.name)].brutto, "la correction, une ligne dans App.jsx").toBe(750);
  });
});
