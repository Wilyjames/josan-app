// ============================================================
//  AUDIT PAIE (06.11.2026) · volet RESTE ④ — Büro : le fichier dit-il le même
//  total que l'écran Büro, pour le même mois ?
//  Écran (BueroTab.jsx:360) = bueroAbwesenheitDazu(bueroLohnMonat(…), bueroKategorienJeMa(…))
//  DATEV Büro (BueroTab.jsx:527) = bueroCsvDatev(MÊME objet) ; Nachweis Büro Excel
//  (NachweisTab.jsx:280) = bueroNachweisModell(nachweisMonat(kategorienAusDaten(…))).
//  Décision F1 (b, Inhaber 16:10Z, buero.js:1198) : un jour d'absence payé du
//  Büro vaut le Soll/Tag du MA (20 h/semaine → 4 h), pas 8 h.
//  P-Ina, Teilzeit Büro 20 h/sem., 20 €/h, 2 jours validés (4 h) + 2 jours Urlaub
//  genehmigt en octobre 2026. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu, bueroDatevZeilen, bueroCsvDatev, bueroNachweisStundenProTag } from "../../buero.js";
import { readFileSync } from "node:fs";
import { kategorienAusDaten, nachweisAufteilung, nachweisMonat } from "../../nachweis.js";
import { bueroNachweisModell } from "../../bueroNachweisExcel.js";

const MONAT = "2026-10";
const INA = { id: "i1", name: "P-Ina", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01", vertrag: "vollzeit_168" };
const SD = { mitarbeiter: [INA], loehne: { i1: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: {} };
const KONFIG = { i1: { modus: "stunden", stundenWoche: 20 } };
const EINTRAEGE = [
  { id: "b1", maId: "i1", datum: "2026-10-05", stunden: 4, von: "08:00", bis: "12:00", geprueft: true },
  { id: "b2", maId: "i1", datum: "2026-10-06", stunden: 4, von: "08:00", bis: "12:00", geprueft: true },
  { id: "b3", maId: "i1", datum: "2026-10-07", stunden: 4, von: "08:00", bis: "12:00", geprueft: false },
];
const ANTRAEGE = [{ id: "u1", typ: "urlaub", status: "genehmigt", name: "P-Ina", maId: "i1", von: "2026-10-12", bis: "2026-10-13" }];

const schirm = bueroAbwesenheitDazu(bueroLohnMonat(EINTRAEGE, SD, MONAT, KONFIG), SD, MONAT,
  bueroKategorienJeMa({ sd: SD, monat: MONAT, eintraege: EINTRAEGE, antraege: ANTRAEGE, konfig: KONFIG }));
const schirmStunden = schirm.i1.stunden + ((schirm.i1.abwesenheit && schirm.i1.abwesenheit.stunden) || 0);

describe("AUDIT reste ④ · Büro : fichiers = écran", () => {
  it("témoin : l'écran paie 2 × 4 h + 2 × 4 h Urlaub = 16 h · 320 €", () => {
    expect(schirmStunden).toBe(16);
    expect(schirm.i1.betrag).toBe(320);
  });
  it("témoin : DATEV Büro = écran (heures et €)", () => {
    const z = bueroDatevZeilen(schirm, SD, MONAT);
    expect(z.reduce((s, x) => s + x.betrag, 0)).toBe(schirm.i1.betrag);
    expect(z.reduce((s, x) => s + x.stunden, 0)).toBe(schirmStunden);
    expect(bueroCsvDatev(schirm, SD, MONAT)).toMatch(/320,00/);
  });
  it("Nachweis Büro (Excel) : les heures d'Urlaub = celles payées (2 × 4 h)", () => {
    // 06.11.2026 · lot lohn-buero (B.lohn) — le banc rejoue NachweisTab.jsx:80, qui passe désormais `stundenProTag` (bueroNachweisStundenProTag).
    const kats = kategorienAusDaten({ monat: MONAT, ma: INA, antraege: ANTRAEGE, schulungen: [], buero: EINTRAEGE, feiertage: [], einsaetze: [], sd: SD, stundenProTag: bueroNachweisStundenProTag(INA, KONFIG.i1) });
    const auf = nachweisAufteilung({ monat: MONAT, name: INA.name, kategorien: kats, einsaetze: [] });
    const n = nachweisMonat({ monat: MONAT, name: INA.name, sd: SD, einsaetze: [], kategorien: auf.bueroKategorien, sollStunden: 86.67 });
    const m = bueroNachweisModell(n);
    expect(m.zellen.I7, "case 999").toBe(8);
    expect(m.zellen.K5, "case Urlaub (J5/K5)").toBe(8);   // mesuré : 16 (8 h par jour, NachweisTab.jsx:72 sans stundenProTag)
  });
});

describe("L-M10 · l'écran passe la règle au moteur", () => {
  it("NachweisTab.jsx donne `stundenProTag` de la fiche Büro à kategorienAusDaten", () => {
    const src = readFileSync(new URL("../../components/NachweisTab.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/stundenProTag: bueroNachweisStundenProTag\(ma, konfigImMonat\(quellen\.bkonfig, monat\)\[ma\.id\]\)/);
    expect(bueroNachweisStundenProTag({ id: "x", einsatzbereich: "baustelle" }, KONFIG.i1), "chantier : 8 h comme avant").toBeUndefined();
  });
});
