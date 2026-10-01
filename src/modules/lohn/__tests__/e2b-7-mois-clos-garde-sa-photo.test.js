// ============================================================
//  01.10.2026 · MISSION E2b, APPELANT 7 : la clôture du mois
//  (`abschluss/logic.js#schnappschuss`, `abweichungZumSchnappschuss`,
//  `abschlussVermerk`) et la porte des Konditionen (`lohnRepository`).
//
//  MESURÉ AVANT D'ÉCRIRE : la Durchführung (`durchfuehrung/abschluss.js`
//  l. 245, `logic.js` l. 326) ne calcule aucun euro, elle NOMME `lohnVoll`
//  dans deux commentaires ; ce qui relit la paie d'un mois clos, c'est la
//  photo de la clôture comparée au recalcul d'aujourd'hui.
//
//  LA RÈGLE, VÉRIFIÉE : un mois CLOS garde la photo de sa clôture. Deux
//  moitiés, et ce banc prouve les deux :
//   · STRUCTURELLE — une version datée APRÈS le mois ne touche aucun de ses
//     jours : `lohnVoll` lit la date de la Schicht. Le recalcul de septembre
//     après une version d'octobre redonne la photo, écart 0,00 ;
//   · À LA PORTE — une version (ou sa reprise) qui VAUDRAIT pendant un mois
//     clos est refusée en nommant le mois et la sortie. La porte d'E2 ne
//     regardait que le mois de la date d'effet : une version au 15.08 (août
//     ouvert) se posait sur un septembre clos et le réécrivait. Mesuré rouge
//     avant le correctif (mutant `moisclos2` ci-dessous), vert après.
//
//  DEUX ÉTAGES : UNIT, `konditionGeschlossenerMonat` (pure) ; KETTE, la porte
//  jouée contre le magasin MEM, puis la photo comparée au recalcul.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { _resetDemo as meldungenZuruecksetzen } from "../../notifications/repository.js";
import { schnappschuss, abweichungZumSchnappschuss, abschlussVermerk } from "../../abschluss/logic.js";
import { berechneLohnMonat } from "../logic.js";
import { konditionenAnwenden, konditionGeschlossenerMonat } from "../konditionen.js";
import { lohnRepository, KONDITION_AENDERT_GESCHLOSSENEN_MONAT, RUECKNAHME_AENDERT_GESCHLOSSENEN_MONAT }
  from "../repository.js";
import { welt, einsaetzeVon, SD, MA_A } from "./e2b-welt.js";

const g = (gueltigAb, wert = 16.5, id = undefined) =>
  ({ ...(id ? { id } : {}), mitarbeiterId: MA_A.id, art: "grundlohn", wert, gueltigAb });

describe("E2b ⑦ UNIT : le mois clos qu'une version changerait", () => {
  it("dans le mois clos, avant lui sans suite, ou avant lui avec une suite qui le couvre", () => {
    expect(konditionGeschlossenerMonat([], g("2026-09-15"), ["2026-09"])).toBe("2026-09");
    expect(konditionGeschlossenerMonat([], g("2026-08-15"), ["2026-09"])).toBe("2026-09");
    expect(konditionGeschlossenerMonat([g("2026-09-20", 17, "s")], g("2026-08-15"), ["2026-09"]),
      "la suivante commence au milieu du mois clos : il change encore").toBe("2026-09");
    expect(konditionGeschlossenerMonat([g("2026-09-01", 17, "s")], g("2026-08-15"), ["2026-09"]),
      "la suivante commence le 1er : septembre n'est plus touché").toBe("");
    expect(konditionGeschlossenerMonat([], g("2026-10-01"), ["2026-09"]), "après le mois clos").toBe("");
    expect(konditionGeschlossenerMonat([], g("2026-08-15"), []), "aucun mois clos").toBe("");
  });
  it("une autre série ne compte pas comme « suivante »", () => {
    const fremd = { id: "f", mitarbeiterId: "e2b-b", art: "grundlohn", wert: 9, gueltigAb: "2026-09-01" };
    expect(konditionGeschlossenerMonat([fremd], g("2026-08-15"), ["2026-09"])).toBe("2026-09");
  });
});

describe("E2b ⑦ KETTE : la porte et la photo", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false);
    setVerlaufAkteur({ name: "Lohn Beispiel", drole: "lohn" }); setSchreibRechteAktuell(null);
    meldungenZuruecksetzen();
    konditionenAnwenden([]);
  });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); konditionenAnwenden(null); });

  const EINS = einsaetzeVon(welt());
  const sept = () => berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: {}, monat: "2026-09" });
  const schliessen = async (monat, snap) => sSet("state:monatsabschluss", {
    [monat]: { status: "geschlossen", ts: "2026-10-01T08:00:00.000Z", akteur: "Lohn Beispiel", schnappschuss: snap } });
  const setzen = (k) => lohnRepository.konditionenSetzen({ drole: "lohn", kondition: k });

  it("une version d'octobre après la clôture de septembre : septembre redonne sa photo, écart 0,00", async () => {
    const snap = schnappschuss({ monat: "2026-09", lohnRes: sept() });
    await schliessen("2026-09", snap);
    await setzen(g("2026-10-01"));
    const jetzt = sept();
    const abw = abweichungZumSchnappschuss(snap, jetzt);
    expect(abw.differenz).toBe(0);
    expect(abw.auffaellig).toBe(false);
    const v = abschlussVermerk({ status: "geschlossen", schnappschuss: snap }, jetzt);
    expect(v.differenz, "le DATEV et le CSV écrivent « 0.00 »").toBe(0);
  });

  it("une version DANS le mois clos est refusée (porte d'E2, inchangée)", async () => {
    await schliessen("2026-09", null);
    await expect(setzen(g("2026-09-15"))).rejects.toThrow(/2026-09 ist geschlossen/);
  });

  it("une version d'AOÛT (ouvert) qui vaudrait en septembre (clos) est refusée, et rien n'est écrit", async () => {
    await schliessen("2026-09", null);
    const satz = KONDITION_AENDERT_GESCHLOSSENEN_MONAT.replace("{monat}", "2026-09");
    await expect(setzen(g("2026-08-15"))).rejects.toThrow(satz);
    expect(await lohnRepository.konditionen()).toEqual([]);
  });

  it("une version d'août BORNÉE par une suite au 01.09 passe : septembre n'est pas touché", async () => {
    await setzen(g("2026-09-01", 17));
    await schliessen("2026-09", null);
    const rec = await setzen(g("2026-08-10", 16));
    expect(rec.gueltigAb).toBe("2026-08-10");
  });

  it("la reprise d'une version qui couvre septembre est refusée en nommant le mois", async () => {
    const v = await setzen(g("2026-08-01"));
    await schliessen("2026-09", null);
    await expect(lohnRepository.konditionenZuruecknehmen({ id: v.id, grund: "Irrtum", drole: "lohn" }))
      .rejects.toThrow(RUECKNAHME_AENDERT_GESCHLOSSENEN_MONAT.replace("{monat}", "2026-09"));
  });

  it("le refus nomme sa sortie, dans les mots de la maison", () => {
    expect(KONDITION_AENDERT_GESCHLOSSENEN_MONAT).toMatch(/Monat wieder öffnen/);
    expect(KONDITION_AENDERT_GESCHLOSSENEN_MONAT).toMatch(/späteres Gültig ab/);
    expect(RUECKNAHME_AENDERT_GESCHLOSSENEN_MONAT).toMatch(/Monat wieder öffnen/);
  });
});
