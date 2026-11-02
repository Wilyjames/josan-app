// ============================================================
//  16.08 · TEST 22 · DÉFAUT n°188 — TROIS MOIS DE PLAN ÉTAIENT
//  INATTEIGNABLES DANS LE LOHN-MONAT.
//
//  Le TEST 22 demande de planifier sur plusieurs semaines et un CHANGEMENT
//  D'ANNÉE, puis de vérifier « numéros de semaine · passage d'année ·
//  semaines à cheval sur deux mois · Wochen-Übersicht · tenue quand le plan
//  devient gros ».
//
//  Semaine créée : `KW 53 · 28.12-03.01.27` — numéro ISO correct (2026 a
//  bien 53 semaines, le 1er janvier 2026 étant un jeudi), sept jours justes
//  (28 MO · 29 DI · 30 MI · 31 DO · 01 FR · 02 SA · 03 SO), à cheval sur
//  deux mois ET deux années. Un chantier y a été posé de part et d'autre de
//  la bascule : mercredi 30.12.2026 et vendredi 01.01.2027.
//
//  MESURE, écran Lohn-Monat, APRÈS RECHARGEMENT COMPLET :
//      barre de mois : August 2026 → Februar 2027, puis « › » DÉSACTIVÉ
//      plan réel     : 2026-08:12 · 2026-12:1 · 2027-01:1 · 2027-02:4 · 2027-03:2
//
//  Décembre 2026, janvier 2027 et mars 2027 portent des journées et sont
//  inatteignables. Donc aussi **inexportables** : l'export DATEV et le CSV
//  portent sur le mois AFFICHÉ.
//
//  CAUSE, famille (i) — une porte de trop. La barre se construisait sur les
//  Einsätze QUI COMPTENT (`wirk.zaehlt`), et une Schicht NON CONFIRMÉE vaut
//  `zaehlt:false` depuis le Stichtag du 04.08. Le filtre de PAIE servait
//  donc aussi de filtre de NAVIGATION — deux questions différentes :
//    « quels mois existent dans le plan ? »  et  « combien paie-t-on ? »
//
//  Le calcul garde `wirk.zaehlt` : AUCUN MONTANT NE CHANGE. Seule la liste
//  des mois s'appuie désormais sur ce qui est planifié.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, allEinsaetze, geplanteSchicht, setBestaetigungsTor,
  BESTAETIGUNG_PFLICHT_AB } from "../lib/woche.js";
import { monthKey } from "../lib/dates.js";
import { dayDate, isoDay } from "../lib/dates.js";

const PERDAY = () => Array.from({ length: 7 },
  () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));

/** La semaine du passage d'année, telle que créée en production. */
function jahreswechselWoche() {
  const b = emptyBlock();
  b.titles[2] = "P-TEST22-JAHRESWECHSEL"; b.titles[4] = "P-TEST22-JAHRESWECHSEL";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", status: "" };   // Mi 30.12.2026
  b.days[4] = { ...b.days[4], uhrzeit: "07:00-15:00", status: "" };   // Fr 01.01.2027
  b.pers = [{ perDay: PERDAY() }];
  for (const d of [2, 4])
    b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "T4-MA-STORNO", abgerechnet: "", auto: "" };
  return { tag: "28.12-03.01.27", monday: new Date(2026, 11, 28).toISOString(), blocks: [b] };
}

const daten = () => ({ stammdaten: { mitarbeiter: [{ id: "ma-1", name: "T4-MA-STORNO" }] },
  weeks: [jahreswechselWoche()] });

/** Les deux listes, telles qu'elles vivent dans LohnMonatView. */
const datiert = (d) => allEinsaetze(d).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }));
const monateAlt = (d) => [...new Set(datiert(d).filter((e) => e.date && e.wirk.zaehlt)
  .map((e) => monthKey(e.date)))].sort();
const monateNeu = (d) => [...new Set(datiert(d).filter((e) => e.date && geplanteSchicht(e))
  .map((e) => monthKey(e.date)))].sort();

describe("n°188 · UNIT — la semaine à cheval sur deux années", () => {
  it("① les deux journées tombent bien de part et d'autre du 1er janvier", () => {
    const e = datiert(daten()).filter((x) => x.date);
    // isoDay, pas toISOString : les dates du plan sont LOCALES, et
    // toISOString les décale d'un jour en UTC+1 (piège payé ici même).
    const tage = e.map((x) => isoDay(x.date)).sort();
    expect(tage).toEqual(["2026-12-30", "2027-01-01"]);
  });

  it("② et donc dans DEUX mois et DEUX années", () => {
    const monate = [...new Set(datiert(daten()).map((x) => monthKey(x.date)))].sort();
    expect(monate).toEqual(["2026-12", "2027-01"]);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la porte de confirmation et la barre des mois.
//  Sens 1 (porte → navigation) : brancher le Stichtag ne doit PAS faire
//    disparaître un mois de la barre.
//  Sens 2 (navigation → calcul) : le calcul, lui, garde son filtre — les
//    montants ne bougent pas d'un centime.
// ------------------------------------------------------------
describe("n°188 · KETTE — la porte de confirmation ne ferme plus la barre des mois", () => {
  it("③ ⭐ le défaut d'origine, REJOUÉ : porte branchée, les deux mois s'effacent", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB });
    try {
      const d = daten();
      expect(datiert(d).every((e) => !e.wirk.zaehlt),
        "rien n'est confirmé, donc rien ne compte").toBe(true);
      expect(monateAlt(d), "l'ancienne barre devenait VIDE").toEqual([]);
    } finally { setBestaetigungsTor(null); }
  });

  it("④ ⭐ la nouvelle barre les garde — on peut y aller et constater", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB });
    try {
      expect(monateNeu(daten())).toEqual(["2026-12", "2027-01"]);
    } finally { setBestaetigungsTor(null); }
  });

  it("⑤ ⭐ et le CALCUL ne bouge pas : ce qui ne compte pas ne compte toujours pas", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB });
    try {
      const zaehlend = datiert(daten()).filter((e) => e.date && e.wirk.zaehlt);
      expect(zaehlend, "aucun montant n'est créé par la correction").toEqual([]);
    } finally { setBestaetigungsTor(null); }
  });

  it("⑥ porte débranchée, les deux listes disent la même chose", () => {
    setBestaetigungsTor(null);
    const d = daten();
    expect(monateNeu(d)).toEqual(monateAlt(d));
    expect(monateNeu(d)).toEqual(["2026-12", "2027-01"]);
  });

  it("⑦ ⭐ un mois dont TOUT est annulé n'ouvre pas de mois — on n'a pas trop ouvert", () => {
    const w = jahreswechselWoche();
    w.blocks[0].days[2].status = "Storniert";
    w.blocks[0].days[4].status = "Storniert";
    const d = { stammdaten: { mitarbeiter: [] }, weeks: [w] };
    expect(monateNeu(d), "annulé n'est pas planifié").toEqual([]);
  });

  it("⑧ une Schicht NON CONFIRMÉE ouvre son mois — c'est tout l'objet du correctif", () => {
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB });
    try {
      const e = datiert(daten())[0];
      expect(e.wirk.zaehlt, "elle ne compte pas").toBe(false);
      expect(e.unbestaetigt, "mais elle est prévue").toBe(true);
      expect(geplanteSchicht(e)).toBe(true);
    } finally { setBestaetigungsTor(null); }
  });
});
