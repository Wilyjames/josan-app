import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  01.10.2026 · MISSION E2b — LA CHAÎNE : UN HOMME, DEUX SCHICHTEN DE PART
//  ET D'AUTRE DU 1er OCTOBRE, ET TOUTES LES SURFACES.
//
//  La mission : « les huit surfaces (Lohn-Monat, Verlauf, Nachweis, AZK, CSV,
//  DATEV, Gesamt, Statistik, coût de planification) disent le même montant
//  pour chaque Schicht. Un mutant qui ne câble que la paie doit rougir le
//  banc. » P-E2B-Muster travaille mardi 29.09 et jeudi 01.10, 100 SI, huit
//  heures nettes chacun ; son Grundlohn passe de 15,00 à 16,50 € au 01.10.
//  Attendu : 136,00 € (8 × 17,00) puis 148,00 € (8 × 18,50), partout.
//
//  Mutants joués à la main pendant la mission (scratchpad `mut.py`) :
//  `nurlohn` (rateFor ignore le jour : seule `lohnVoll` est câblée),
//  `herkunft` (satzHerkunft ignore le jour), `heute` (taux du jour du calcul).
//  Chacun rougit ce banc ; les comptes sont au rapport de la mission.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import {
  berechneLohnMonat, maVerlauf, maMonatDetail, csvMonat, csvDatev, csvLohnGesamt, datevZeilen,
} from "../logic.js";
import { nachweisMonat } from "../nachweis.js";
import { buildGeld } from "../../../lib/geld.js";
import { geldLinie } from "../../../lib/lohn.js";
import { scoreBeitraege } from "../../einsatzsteuerung/logic.js";
import { konditionenAnwenden } from "../konditionen.js";
import { welt, einsaetzeVon, SD, MA_A } from "./e2b-welt.js";

const VERSION = [{ id: "g1", mitarbeiterId: MA_A.id, art: "grundlohn", wert: 16.5, gueltigAb: "2026-10-01" }];
const ZWEI = ["28.09-04.10.26_0_1_0", "28.09-04.10.26_0_3_0"];
const EINS = einsaetzeVon(welt()).filter((e) => ZWEI.includes(e.id));
const ERWARTET = { "2026-09": 136, "2026-10": 148 };
const kopf = (csv) => csv.split(/\r?\n/)[0].split(";");
const wert = (csv, col) => +csv.trim().split(/\r?\n/).find((l) => l.includes(MA_A.name)).split(";")[kopf(csv).indexOf(col)].replace(",", ".");

afterEach(() => { konditionenAnwenden(null); });

const flaechen = (monat) => {
  const res = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: {}, monat });
  const nw = nachweisMonat({ monat, name: MA_A.name, sd: SD, einsaetze: EINS, kategorien: [] });
  const verlauf = maVerlauf({ einsaetze: EINS, sd: SD, konfig: {}, name: MA_A.name, periode: "monat" });
  const detail = maMonatDetail({ einsaetze: EINS, sd: SD, konfig: {}, name: MA_A.name, monat });
  const geld = buildGeld({ ...welt(), weeks: welt().weeks }, null, {});
  const e = EINS.find((x) => x.date.toISOString && `${x.date.getFullYear()}-${String(x.date.getMonth() + 1).padStart(2, "0")}` === monat);
  const plan = scoreBeitraege(MA_A.name, { sd: SD }, { datum: e.date, funktion: e.funktion })
    .beitraege.find((b) => b.code === "satz").wert;
  return {
    "Lohn-Monat": geldLinie(res.rows[0].brutto),
    Verlauf: verlauf.rows.find((r) => r.key === monat).brutto,
    "Detail (PDF)": geldLinie(detail[0].L.brutto),
    Nachweis: nw.lohnkosten.gesamt,
    CSV: wert(csvMonat(res, SD, null), "Brutto"),
    DATEV: geldLinie(datevZeilen(res, SD).filter((z) => z.name === MA_A.name).reduce((s, z) => s + (+z.betrag || 0), 0)),
    "DATEV-Datei": csvDatev(res, SD, null).includes(ERWARTET[monat].toFixed(2).replace(".", ",")) ? ERWARTET[monat] : null,
    Gesamt: wert(csvLohnGesamt(res, SD, null, { abgerechnet: {} }), "Brutto"),
    Statistik: geld.lohnBy[e.id],
    "Planung (Satz × 8 h)": geldLinie(plan * 8),
    "AZK-Stunden": nw.azk.ist,
  };
};

describe("E2b KETTE : deux Schichten, toutes les surfaces, le même euro", () => {
  for (const monat of ["2026-09", "2026-10"]) {
    it(`${monat} : ${ERWARTET[monat]},00 € sur chaque surface, 8 h au compte-temps`, () => {
      konditionenAnwenden(VERSION);
      const f = flaechen(monat);
      const { "AZK-Stunden": azk, ...geldFlaechen } = f;
      expect(azk).toBe(8);
      const falsch = Object.entries(geldFlaechen).filter(([, v]) => v !== ERWARTET[monat]);
      expect(falsch, "les surfaces qui disent un autre montant").toEqual([]);
    });
  }

  it("sans version, les deux Schichten valent 136,00 € partout (le monde d'hier)", () => {
    konditionenAnwenden([]);
    for (const monat of ["2026-09", "2026-10"]) {
      const falsch = Object.entries(flaechen(monat))
        .filter(([k, v]) => k !== "AZK-Stunden" && k !== "DATEV-Datei" && v !== 136);
      expect(falsch, monat).toEqual([]);
    }
  });
});
