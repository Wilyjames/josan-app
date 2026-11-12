// F1 (lot K 5 ⑦) — la sous-vue « Lohn-Monat / Lohn-Grundlage » de l'App calcule le mois SANS l'Ausgleich d'un
// mois rouvert : 630,00 € quand le Lohn-Monat paie 750,00 €. DECISIONS-1111 : ce qui touche un montant de paie
// se livre derrière un interrupteur AUS. Ici : `lohn_grundlage_ausgleich`.
//   AUS (défaut) : l'écran d'aujourd'hui (630,00 €), aucune lecture de plus ;  EIN : le Brutto du Lohn-Monat (750,00 €).
import { describe, it, expect } from "vitest";
import { zeile, block, ausfuehren } from "./_app.js";
import { lohnMonatEinheitlich } from "../../modules/lohn/einheit.js";
import { kategorienJeMaBauer, lohnMonatArgumente, lohnAusgleichBauer } from "../../modules/lohn/lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../../modules/lohn/azkAuszahlungMonat.js";
import { GRUNDLAGE_AUSGLEICH_SCHALTER, grundlageAusgleichAn, grundlageAusgleichArgument } from "../../modules/lohn/grundlageAusgleich.js";
import { namensSchluessel } from "../../lib/format.js";
import { SD, E, TZ, ANTRAEGE, AZK_KORREKTUR, KONFIG, referenz, zeile as lohnZeile, oktoberWiederGeoeffnet } from "../../modules/lohn/__tests__/lot-k-welt.js";

// le monde inventé du lot K : octobre rouvert (payé 1 000,00 €, recalculé 1 120,00 €)
const OKT = oktoberWiederGeoeffnet(1000);
const kat = kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd: SD, einsaetze: E });
const azk = azkAuszahlungBauer({ sd: SD, einsaetze: E, kategorienJeMaFuer: kat, ist: {}, azkEinstellungen: [], azkKorrekturen: AZK_KORREKTUR, merk: {} });
// ce que `useGrundlageAusgleich` rend : null quand l'interrupteur est AUS, sinon le bâtisseur du Lohn-Monat
const hakenErgebnis = (karte) => (grundlageAusgleichAn(karte)
  ? lohnAusgleichBauer({ abschluesse: OKT, altQuellen: { antraege: ANTRAEGE, verwaltung: {}, ...(azk.quellen || {}) }, einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, statusMap: null,
    kategorienJeMaFuer: kat, befund: null, sonderfaelle: undefined, azkAuszahlungFuer: azk })
  : null);

// la vraie ligne de l'App : `const einheit=useMemo(()=>lohnMonatEinheitlich(lohnMonatArgumente({…})), […]);`
const code = block("const einheit=useMemo(()=>lohnMonatEinheitlich(lohnMonatArgumente({einsaetze:lmqEins,", "befund,lmq.sonderfaelle,lmq.azkAuszahlungFuer");
function sousVue(karte) {
  let deps = null;
  const einheit = ausfuehren(`${code}\nreturn einheit;`, { useMemo: (f, d) => { deps = d; return f(); }, lohnMonatEinheitlich, lohnMonatArgumente, grundlageAusgleichArgument,
    lmqEins: E, sd: SD, kfg: KONFIG, ist: {}, mk: "2026-11", befund: null, ausgleichK: hakenErgebnis(karte),
    lmq: { statusMap: null, kategorienJeMaFuer: kat, sonderfaelle: undefined, azkAuszahlungFuer: azk } });
  return { brutto: einheit.karte[namensSchluessel(TZ.name)].brutto, deps };
}

describe("LOT C · F1 — l'Ausgleich d'un mois rouvert dans la Lohn-Grundlage, derrière son interrupteur", () => {
  it("témoin : le Lohn-Monat paie 750,00 € en novembre (octobre rouvert)", () => {
    expect(lohnZeile(referenz(OKT)("2026-11"), TZ).brutto).toBe(750);
  });
  it("AUS (défaut : interrupteur absent, ou toute autre valeur) : l'écran d'aujourd'hui — 630,00 €", () => {
    for (const karte of [{}, null, { [GRUNDLAGE_AUSGLEICH_SCHALTER]: "aus" }, { [GRUNDLAGE_AUSGLEICH_SCHALTER]: "1" }, { anderes: "ein" }]) {
      expect(grundlageAusgleichAn(karte)).toBe(false);
      expect(sousVue(karte).brutto).toBe(630);
    }
  });
  it("EIN : le Brutto que le Lohn-Monat paie — 750,00 €", () => {
    const karte = { [GRUNDLAGE_AUSGLEICH_SCHALTER]: "ein" };
    expect(grundlageAusgleichAn(karte)).toBe(true);
    expect(sousVue(karte).brutto).toBe(750);
  });
  it("le calcul suit le bâtisseur (dépendance de la mémoire) ; AUS n'ajoute aucun argument", () => {
    expect(sousVue({}).deps).toContain(null);
    expect(grundlageAusgleichArgument(false, () => null)).toEqual({});
    expect(grundlageAusgleichArgument(true, null)).toEqual({});
    const f = () => null;
    expect(grundlageAusgleichArgument(true, f)).toEqual({ ausgleichFuer: f });
  });
  it("l'hôte ne lit le bâtisseur que par le crochet à interrupteur", () => {
    const z = zeile("const ausgleichK=useGrundlageAusgleich({");
    expect(z).toContain("einsaetze:lmq.einsaetze,konfig:kfg,ist,statusMap:lmq.statusMap,kategorienJeMaFuer:lmq.kategorienJeMaFuer,befund,sonderfaelle:lmq.sonderfaelle,azkAuszahlungFuer:lmq.azkAuszahlungFuer}");
  });
});
