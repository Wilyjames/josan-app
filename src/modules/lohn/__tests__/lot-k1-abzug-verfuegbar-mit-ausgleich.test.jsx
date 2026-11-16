// ============================================================
//  LOT K 1 (11.11.2026) · D-c — « VERFÜGBAR » D'UNE RETENUE = LE BRUTTO QUE LE
//  LOHN-MONAT PAIE, AUSGLEICH D'UN MOIS ROUVERT COMPRIS.
//
//  entrée → obtenu → attendu (P-K-TZ, novembre, 40 h × 14,00 € + 5 h versées du compte = 630,00 €) :
//   · octobre rouvert, payé 1 000,00 €, recalculé 1 120,00 € → Ausgleich +120,00 €
//       Lohn-Monat 750,00 € · « verfügbar » AVANT 630,00 € · APRÈS 750,00 €
//   · octobre rouvert, payé 1 200,00 € → Ausgleich −80,00 €
//       Lohn-Monat 550,00 € · « verfügbar » AVANT 630,00 € (80,00 € de trop) · APRÈS 550,00 €
//   · avec 100,00 € de Vorschuss déjà coupés et 50,50 € de carburant confirmés : 550,00 − 150,50 = 399,50 €
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { berechneLohnMonat } from "../logic.js";
import { kategorienJeMaBauer } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { abzugVerfuegbar } from "../abzugVerfuegbar.js";
import { useLohnAusgleich } from "../useLohnAusgleich.js";
import { SD, E, TZ, VZ, ANTRAEGE, AZK_KORREKTUR, KONFIG, referenz, zeile, oktoberWiederGeoeffnet } from "./lot-k-welt.js";

const NOV = "2026-11";
const kat = kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd: SD, einsaetze: E });
const azk = azkAuszahlungBauer({ sd: SD, einsaetze: E, kategorienJeMaFuer: kat, ist: {}, azkEinstellungen: [], azkKorrekturen: AZK_KORREKTUR, merk: {} });
/** L'appel d'AVANT (LohnabzuegeTab.jsx l. 315, a/paie-1011) : les arguments à la main, sans Ausgleich. */
const vorher = (monat) => berechneLohnMonat({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat, statusMap: null, befund: null, sonderfaelle: undefined,
  kategorienJeMa: kat(monat), azkAuszahlungJeMa: azk(monat) });

/** Le hook de l'écran, joué avec un cache rempli comme l'écran le remplit. */
function hookMit(abschluesse) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, staleTime: Infinity } } });
  qc.setQueryData(["antraege", "lohn"], ANTRAEGE);
  qc.setQueryData(["verwaltung", "uebersicht"], {});
  qc.setQueryData(["abschluss"], abschluesse);
  let fuer = null;
  const Sonde = () => { fuer = useLohnAusgleich({ sd: SD, einsaetze: E, konfig: KONFIG, ist: {}, statusMap: null, kategorienJeMaFuer: kat, befund: null, sonderfaelle: undefined, azkAuszahlungFuer: azk }); return null; };
  renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /></QueryClientProvider>);
  return fuer;
}
/** Le calcul de l'écran APRÈS — mot pour mot `verfuegbarFuer` (LohnabzuegeTab.jsx) : l'appel d'avant + la carte du hook. */
const nachher = (abschluesse, monat) => { const ag = hookMit(abschluesse)(monat);
  return berechneLohnMonat({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat, statusMap: null, befund: null, sonderfaelle: undefined, ...(ag && ag.jeMa ? { ausgleichJeMa: ag.jeMa } : {}),
    kategorienJeMa: kat(monat), azkAuszahlungJeMa: azk(monat) }); };

describe("LOT K 1 · socle : sans mois rouvert, rien ne change", () => {
  it("novembre, P-K-TZ : 630,00 € des deux côtés, et le même « verfügbar »", () => {
    const ref = zeile(referenz({})(NOV), TZ);
    expect(ref.brutto).toBe(630);
    expect(zeile(nachher({}, NOV), TZ).brutto).toBe(630);
    expect(abzugVerfuegbar({ name: TZ.name, monat: NOV, zeilen: nachher({}, NOV).rows })).toBe(630);
    expect(abzugVerfuegbar({ name: TZ.name, monat: NOV, zeilen: vorher(NOV).rows })).toBe(630);
  });
});

describe("LOT K 1 · octobre rouvert : « verfügbar » suit le Lohn-Monat", () => {
  it.each([[1000, 120, 750], [1200, -80, 550]])("payé %s € → Ausgleich %s € → Lohn-Monat et « verfügbar » %s €", (bezahlt, ausgleich, brutto) => {
    const ab = oktoberWiederGeoeffnet(bezahlt);
    const ref = zeile(referenz(ab)(NOV), TZ);
    expect([ref.ausgleich, ref.brutto], "la référence (recette commune)").toEqual([ausgleich, brutto]);
    // AVANT : l'écran des Abzüge ne voyait pas l'Ausgleich
    expect(abzugVerfuegbar({ name: TZ.name, monat: NOV, zeilen: vorher(NOV).rows }), "avant le lot K").toBe(630);
    // APRÈS : le même Brutto que le Lohn-Monat
    const res = nachher(ab, NOV);
    expect(zeile(res, TZ).brutto).toBe(ref.brutto);
    expect(abzugVerfuegbar({ name: TZ.name, monat: NOV, zeilen: res.rows })).toBe(brutto);
    expect(JSON.stringify(res.summe), "le mois entier est celui de la référence").toBe(JSON.stringify(referenz(ab)(NOV).summe));
  });
  it("ce qui est déjà retenu ce mois-là se soustrait : 550,00 − 100,00 (Vorschuss) − 50,50 (carburant confirmé) = 399,50 €", () => {
    const res = nachher(oktoberWiederGeoeffnet(1200), NOV);
    const vorschuesse = [
      { typ: "vorschuss", name: TZ.name, abzuege: [{ monat: NOV, betrag: 100 }, { monat: "2026-10", betrag: 30 }] },
      { typ: "vorschuss", name: VZ.name, abzuege: [{ monat: NOV, betrag: 999 }] },
      { typ: "tausch", name: TZ.name, abzuege: [{ monat: NOV, betrag: 999 }] }];
    const kraftstoff = [{ status: "bestaetigt", maName: TZ.name, monat: NOV, betrag: 50.5 }, { status: "storniert", maName: TZ.name, monat: NOV, betrag: 40 },
      { status: "bestaetigt", maName: TZ.name, monat: "2026-10", betrag: 40 }];
    expect(abzugVerfuegbar({ name: TZ.name, monat: NOV, zeilen: res.rows, vorschuesse, kraftstoff })).toBe(399.5);
    expect(abzugVerfuegbar({ name: " p-k-tz ", monat: NOV + "-15", zeilen: res.rows, vorschuesse, kraftstoff }), "nom de la cellule, date du mois").toBe(399.5);
  });
  it("jamais sous zéro ; sans ligne de paie ce mois-là : null (aucun plafond inventé)", () => {
    const res = nachher(oktoberWiederGeoeffnet(1200), NOV);
    expect(abzugVerfuegbar({ name: TZ.name, monat: NOV, zeilen: res.rows, vorschuesse: [{ typ: "vorschuss", name: TZ.name, abzuege: [{ monat: NOV, betrag: 900 }] }] })).toBe(0);
    expect(abzugVerfuegbar({ name: "P-K-NIEMAND", monat: NOV, zeilen: res.rows })).toBeNull();
    expect(abzugVerfuegbar({ name: TZ.name, monat: "", zeilen: res.rows })).toBeNull();
  });
  it("tant que les Abschlüsse ne sont pas lus, aucun Ausgleich n'est inventé", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
    let fuer = null;
    const Sonde = () => { fuer = useLohnAusgleich({ sd: SD, einsaetze: E, konfig: KONFIG, ist: {}, kategorienJeMaFuer: kat, azkAuszahlungFuer: azk }); return null; };
    renderToStaticMarkup(<QueryClientProvider client={qc}><Sonde /></QueryClientProvider>);
    expect(fuer(NOV)).toBeNull();
  });
});
