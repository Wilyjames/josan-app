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
//  BANC ROUGE, sans correctif : Durchführung commande la paie (OUI de M3) et
//  le remède touche à la clé de position (M6). Ne pas fusionner tel quel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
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
const einsatz = (w, name, bi) => weekEinsaetze(w).find((x) => x.name === name && x.block === bi);
const konstat = (w, name, bi) => {
  const e = einsatz(w, name, bi);
  return { tag: w.tag, name, schichtKey: dsKey(e), status: "durchgefuehrt", akteur: "Erfunden, Dispo", rolle: "einsatzplaner",
    baustelle: e.baustelle, schichtDatum: "2026-11-18" };
};
const lesen = async (w, name, bi) => statusVon(await sGet(DURCH_KEY, {}), w.tag, name, dsKey(einsatz(w, name, bi)));
// le geste du collègue, tel que App.jsx le joue après son écriture du plan (delPersonenZeile / dupB)
const reindex = async (fn, w, ...arg) => {
  const r = fn({ weekTag: w.tag, speicher: { [DURCH_KEY]: await sGet(DURCH_KEY, {}) } }, ...arg);
  await sSet(DURCH_KEY, (r.speicher || r)[DURCH_KEY]);   // la duplication rend la carte nue, la rangée effacée { speicher }
};

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("DURCH-1 — le constat arrive après la renumérotation", () => {
  it("rangée effacée au-dessus : « durchgeführt » de Berta doit rester sur SA Schicht", async () => {
    const vorher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    const geste = konstat(vorher, B, 0);                                   // board du Disponent 1 : clé b0:t2:p1
    await reindex(nachZeilenLoeschungReindexieren, vorher, 0, 0);          // le Disponent 2 efface la rangée d'Anton
    await durchfuehrungRepository.setzen(geste);                           // le constat du Disponent 1 arrive ensuite
    const nachher = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [B])]);
    expect(await lesen(nachher, B, 0)).toBe("durchgefuehrt");
  });

  it("Kasten dupliqué devant : le constat ne doit pas se poser sur la Schicht voisine", async () => {
    const frueh = () => kasten("ERFUNDEN-NORD", 2, "06:00-14:00", [B]);
    const spaet = () => kasten("ERFUNDEN-NORD", 2, "14:00-22:00", [B]);
    const vorn = () => kasten("ERFUNDEN-SUED", 2, "07:00-15:00", [A]);
    const vorher = woche([vorn(), frueh(), spaet()]);
    const geste = konstat(vorher, B, 2);                                   // « durchgeführt » pour la Spätschicht (b2)
    await reindex(nachDuplikationReindexieren, vorher, 0);                 // le Disponent 2 duplique le Kasten 0
    await durchfuehrungRepository.setzen(geste);
    const nachher = woche([vorn(), vorn(), frueh(), spaet()]);
    const st = { spaet: await lesen(nachher, B, 3), frueh: await lesen(nachher, B, 2) };
    expect(st).toEqual({ spaet: "durchgefuehrt", frueh: "offen" });
  });

  it("témoin : sans geste du collègue entre les deux, le constat tient", async () => {
    const w = woche([kasten("ERFUNDEN-NORD", 2, "07:00-15:00", [A, B])]);
    await durchfuehrungRepository.setzen(konstat(w, B, 0));
    expect(await lesen(w, B, 0)).toBe("durchgefuehrt");
  });
});
