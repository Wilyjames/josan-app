// ============================================================
//  M8.planung · nuit 21.11.2026 · DURCH-1 — UN CONSTAT DE DURCHFÜHRUNG POSÉ SUR
//  UNE POSITION PÉRIMÉE SE PERD, OU SE POSE SUR UNE AUTRE SCHICHT.
//
//  Même famille que CONF2-1. `state:durchfuehrung` nomme une Schicht par sa
//  POSITION (`b<bi>:t<d>:p<pi>`, logic.js `dsKey`). La rangée effacée
//  (`nachZeilenLoeschungReindexieren`) et le Kasten dupliqué
//  (`nachDuplikationReindexieren`) renumérotent ce qui est DÉJÀ écrit. Un
//  constat calculé AVANT le geste d'un collègue et écrit APRÈS (board pas
//  encore relu, second Disponent) garde l'ancienne clé — et, à la différence
//  de conf2, l'entrée ne porte AUCUNE empreinte : `statusVon` la rend telle
//  quelle pour la Schicht qui occupe aujourd'hui cette position.
//
//  REMÈDE (OUI de M3, 607w ; les clés ne bougent pas, décision M6 de CONF2-1) :
//  le board joint au geste l'empreinte de sa ligne (`planRefVon`) ; la porte
//  (`durchfuehrung/planTor.js`) relit la semaine DU MAGASIN et écrit sous la
//  clé du moment ; introuvable ou ambiguë : refus, rien d'écrit. Sous
//  l'interrupteur `durchfuehrung:plan_tor_1121` (AUS = l'app d'hier). Le banc
//  écrit donc le plan AU MAGASIN (`planDerDispo`) et prend la ligne du board.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze, packWeek } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { durchPlanTorSetzen, planRefVon, DURCH_PLAN_TOR_SCHALTER } from "../../modules/durchfuehrung/planTor.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { DURCH_KEY, dsKey, statusVon } from "../../modules/durchfuehrung/logic.js";
import { nachZeilenLoeschungReindexieren } from "../../lib/schichtSpeicher.js";
import { nachDuplikationReindexieren } from "../../lib/baustelleCascade.js";

const A = "Erfunden, Anton", B = "Erfunden, Berta";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (name, d) => ({ perDay: Array(7).fill(null).map((_, i) => (i === d ? { ...leer(), funktion: "300 SAS", gemeldet: name } : leer())) });
function kasten(titel, d, uhrzeit, namen) {
  const b = emptyBlock();
  b.titles[d] = titel;
  b.days[d] = { ...b.days[d], uhrzeit, kunde: "Erfunden" };
  for (const n of namen) b.pers.push(zeile(n, d));
  return b;
}
const woche = (blocks) => ({ tag: "16.11-22.11.26", monday: new Date(2026, 10, 16).toISOString(), blocks });
/** La Disposition enregistre la semaine : le plan du magasin, celui que la porte relit. */
const planDerDispo = (w) => sSet("plan:week:" + w.tag, packWeek(w));
const einsatz = (w, name, bi) => weekEinsaetze(w).find((x) => x.name === name && x.block === bi);
/** La ligne du board (`arbeitsliste`) : l'Einsatz, sa clé, sa date. */
const zeileVon = (w, name, bi) => { const e = einsatz(w, name, bi); return { ...e, schichtKey: dsKey(e), datum: dayDate(w.monday, e.tag) }; };
const konstat = (w, name, bi) => {
  const z = zeileVon(w, name, bi);
  return { tag: w.tag, name, schichtKey: z.schichtKey, status: "durchgefuehrt", akteur: "Erfunden, Dispo", rolle: "einsatzplaner",
    baustelle: z.baustelle, schichtDatum: "2026-11-18", planRef: planRefVon(z) };   // comme DurchfuehrungBoard `setze`
};
const lesen = async (w, name, bi) => statusVon(await sGet(DURCH_KEY, {}), w.tag, name, dsKey(einsatz(w, name, bi)));
// le geste du collègue, tel que App.jsx le joue après son écriture du plan (delPersonenZeile / dupB)
const reindex = async (fn, w, ...arg) => {
  const r = fn({ weekTag: w.tag, speicher: { [DURCH_KEY]: await sGet(DURCH_KEY, {}) } }, ...arg);
  await sSet(DURCH_KEY, (r.speicher || r)[DURCH_KEY]);   // la duplication rend la carte nue, la rangée effacée { speicher }
};

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; durchPlanTorSetzen(true); });   // interrupteur durchfuehrung:plan_tor_1121 EIN
afterEach(() => { durchPlanTorSetzen(null); schalterLeserSetzen(null); });

describe("DURCH-1 — le constat arrive après la renumérotation", () => {
  it("rangée effacée au-dessus : « durchgeführt » de Berta doit rester sur SA Schicht", async () => {
    const vorher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await planDerDispo(vorher);
    const geste = konstat(vorher, B, 0);                                   // board du Disponent 1 : clé b0:t2:p1
    await reindex(nachZeilenLoeschungReindexieren, vorher, 0, 0);          // le Disponent 2 efface la rangée d'Anton
    const nachher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [B])]);
    await planDerDispo(nachher);
    await durchfuehrungRepository.setzen(geste);                           // le constat du Disponent 1 arrive ensuite
    expect(await lesen(nachher, B, 0)).toBe("durchgefuehrt");
  });

  it("Kasten dupliqué devant : le constat ne doit pas se poser sur la Schicht voisine", async () => {
    const frueh = () => kasten("ERFUNDEN-NORD", 2, "06:00-14:00", [B]);
    const spaet = () => kasten("ERFUNDEN-NORD", 2, "14:00-22:00", [B]);
    const vorn = () => kasten("ERFUNDEN-SUED", 2, "07:00-15:00", [A]);
    const vorher = woche([vorn(), frueh(), spaet()]);
    await planDerDispo(vorher);
    const geste = konstat(vorher, B, 2);                                   // « durchgeführt » pour la Spätschicht (b2)
    await reindex(nachDuplikationReindexieren, vorher, 0);                 // le Disponent 2 duplique le Kasten 0
    const nachher = woche([vorn(), vorn(), frueh(), spaet()]);
    await planDerDispo(nachher);
    await durchfuehrungRepository.setzen(geste);
    const st = { spaet: await lesen(nachher, B, 3), frueh: await lesen(nachher, B, 2) };
    expect(st).toEqual({ spaet: "durchgefuehrt", frueh: "offen" });
  });

  it("témoin : sans geste du collègue entre les deux, le constat tient", async () => {
    const w = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await planDerDispo(w);
    await durchfuehrungRepository.setzen(konstat(w, B, 0));
    expect(await lesen(w, B, 0)).toBe("durchgefuehrt");
  });

  it("geste de masse « Alle als durchgeführt » : la ligne suit sa Schicht", async () => {
    const vorher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await planDerDispo(vorher);
    const z = zeileVon(vorher, B, 0);
    const zeilen = [{ ...z, maId: null, gesehen: "offen", planRef: planRefVon(z) }];   // comme DurchfuehrungBoard `alleBestaetigen`
    await reindex(nachZeilenLoeschungReindexieren, vorher, 0, 0);
    const nachher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [B])]);
    await planDerDispo(nachher);
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: vorher.tag, eintraege: zeilen, akteur: "Erfunden, Dispo" });
    expect(res.anzahl).toBe(1);
    expect(await lesen(nachher, B, 0)).toBe("durchgefuehrt");
    expect(Object.keys((await sGet(DURCH_KEY, {}))[Object.keys(await sGet(DURCH_KEY, {}))[0]].schichten)).toEqual(["b0:t2:p0"]);
  });

  it("introuvable : la Schicht a changé d'horaire entre le board et le constat — refus, rien d'écrit", async () => {
    const vorher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await planDerDispo(vorher);
    const geste = konstat(vorher, B, 0);
    const z = zeileVon(vorher, B, 0);
    await planDerDispo(woche([kasten("ERFUNDEN-NORD", 2, "19:00-03:00", [A, B])]));
    const davor = JSON.stringify(await sGet(DURCH_KEY, {}));
    await expect(durchfuehrungRepository.setzen(geste)).rejects.toThrow("Der Plan wurde geändert — bitte neu ansehen");
    await expect(durchfuehrungRepository.alleDurchgefuehrt({ tag: vorher.tag, eintraege: [{ ...z, planRef: planRefVon(z) }], akteur: "Erfunden, Dispo" }))
      .rejects.toThrow("Der Plan wurde geändert — bitte neu ansehen");
    expect(JSON.stringify(await sGet(DURCH_KEY, {}))).toBe(davor);
  });

  it("ambiguë : deux Schichten jumelles, aucune à l'ancienne clé — refus, rien d'écrit", async () => {
    const zwilling = () => kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [B]);
    const vorn = () => kasten("ERFUNDEN-SUED", 2, "07:00-15:00", [A]);
    const vorher = woche([vorn(), vorn(), vorn(), zwilling()]);
    await planDerDispo(vorher);
    const geste = konstat(vorher, B, 3);                                   // clé b3:t2:p0
    await planDerDispo(woche([vorn(), zwilling(), zwilling()]));            // b3 n'existe plus, b1 et b2 se valent
    await expect(durchfuehrungRepository.setzen(geste)).rejects.toThrow("Der Plan wurde geändert — bitte neu ansehen");
    expect(await sGet(DURCH_KEY, {})).toEqual({});
  });

  it("semaine illisible au magasin, ou geste sans empreinte (autre appelant) : la porte ne juge pas, le geste passe comme hier", async () => {
    const w = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await durchfuehrungRepository.setzen(konstat(w, B, 0));                // aucun plan au magasin
    expect(await lesen(w, B, 0)).toBe("durchgefuehrt");
    await planDerDispo(woche([kasten("ERFUNDEN-NORD", 2, "19:00-03:00", [A, B])]));
    await durchfuehrungRepository.setzen({ ...konstat(w, A, 0), planRef: undefined });   // Zeiterfassung, démo : pas d'empreinte
    expect(await lesen(w, A, 0)).toBe("durchgefuehrt");
  });
});

describe("DURCH-1 — TÉMOIN de l'interrupteur durchfuehrung:plan_tor_1121", () => {
  const szene = async () => {
    const vorher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await planDerDispo(vorher);
    const z = zeileVon(vorher, B, 0);
    await planDerDispo(woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [B])]));
    return { vorher, z };
  };
  const schichtenNach = async (vorher, z) => {
    await durchfuehrungRepository.setzen({ tag: vorher.tag, name: B, schichtKey: z.schichtKey, status: "durchgefuehrt", akteur: "Erfunden, Dispo",
      rolle: "einsatzplaner", baustelle: z.baustelle, schichtDatum: "2026-11-18", planRef: planRefVon(z) });
    const S = await sGet(DURCH_KEY, {});
    return Object.keys(S[Object.keys(S)[0]].schichten);
  };
  for (const wert of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`carte ${JSON.stringify(wert) ?? "absente"} → AUS : aucune empreinte jointe, la clé du geste (l'app d'hier)`, async () => {
      durchPlanTorSetzen(null);
      schalterLeserSetzen(() => (wert === undefined ? {} : { [DURCH_PLAN_TOR_SCHALTER]: wert }));
      const { vorher, z } = await szene();
      expect(planRefVon(z)).toBeUndefined();
      expect(await schichtenNach(vorher, z)).toEqual(["b0:t2:p1"]);
    });
  }
  it("carte \"an\" → EIN : l'empreinte voyage, la clé du moment", async () => {
    durchPlanTorSetzen(null);
    schalterLeserSetzen(() => ({ [DURCH_PLAN_TOR_SCHALTER]: "an" }));
    const { vorher, z } = await szene();
    expect(planRefVon(z)).toEqual({ snap: { d: "2026-11-18", u: "07:00-15:00", b: "ERFUNDEN-NORD", t: "", f: "300 SAS" }, maId: null });
    expect(await schichtenNach(vorher, z)).toEqual(["b0:t2:p0"]);
  });
  it("carte illisible (le lecteur lève) → AUS", async () => {
    durchPlanTorSetzen(null);
    schalterLeserSetzen(() => { throw new Error("Karte unlesbar"); });
    const { vorher, z } = await szene();
    expect(await schichtenNach(vorher, z)).toEqual(["b0:t2:p1"]);
  });
});
