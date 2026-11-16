// ============================================================
//  LAUF 4 · D-IDEM ㉔ · PORTE `durchfuehrungRepository.setzen`
//  (fiche confiée par A, venue de K4)
//  CE QUE LE SECOND GESTE POURRAIT DOUBLER : le constat « nicht durchgeführt »
//  d'une Schicht — qui commande la PAIE — sa ligne de Verlauf, sa cloche, et
//  le point de fiabilité −5 posé au Mitarbeiter (cascade `bewertungEinmalig`).
//  LE GESTE : le même constat envoyé deux fois (double clic, F5, rejeu).
//
//  MESURÉ À LA POSE DE CE BANC (tête 39f14f7cc) : VERT DÈS LE PREMIER JEU.
//  La porte est un CONSTAT D'ÉTAT, pas une création : le second envoi
//  retrouve le même statut, le même motif et la même note
//  (`src/modules/durchfuehrung/repository.js:285-289`, « unveraendert ») et
//  rend l'entrée sans écrire, sans tracer, sans sonner. Le second envoi est
//  donc IGNORÉ — c'est la forme (a) décidée par A, obtenue sans clef
//  d'appelant parce que l'état EST la clef. Aucun correctif n'est posé :
//  on ne corrige pas une porte qui tient. Le mutant (retirer la garde
//  « unveraendert ») fait rougir trois clauses, dont ② et ③ — ce banc mord.
//
//  À blanc : MEM, mode démo, aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { notationRepository } from "../../modules/notation/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { monde, journal, deuxFois } from "./_didem-banc.js";

const PORTE = "durchfuehrungRepository.setzen";
const ACTE = { tag: "KW48", name: "Anna", maId: "m1", schichtKey: "b0:t0:p0",
  status: "nicht_durchgefuehrt", grundId: "krank", notiz: "", akteur: "Einsatzleitung",
  baustelle: "Kaiserslautern Hbf" };

const punkte = async () => ((await notationRepository.uebersicht()).bewertungEreignisse || [])
  .filter((e) => e && e.refTabelle === "durchfuehrung" && !e.zurueckgenommen);

describe(`LAUF 4 · D-IDEM ㉔ · ${PORTE} — le même constat, deux fois`, () => {
  beforeEach(() => monde());

  it("① un seul envoi pose le constat, une ligne de Verlauf et un point −5", async () => {
    await durchfuehrungRepository.setzen({ ...ACTE });
    expect((await journal("durchfuehrung", "durchfuehrung_nicht_durchgefuehrt")).length).toBe(1);
    expect((await punkte()).length).toBe(1);
  });

  it("② le second envoi est IGNORÉ : il rend l'entrée marquée « unveraendert »", async () => {
    const { deux } = await deuxFois(durchfuehrungRepository.setzen, ACTE);
    expect(deux && deux.unveraendert, `${PORTE} : le second envoi n'a pas été reconnu`).toBe(true);
  });

  it("③ LA TRACE ne double pas : une seule ligne au Verlauf pour un seul constat", async () => {
    await deuxFois(durchfuehrungRepository.setzen, ACTE);
    const j = await journal("durchfuehrung", "durchfuehrung_nicht_durchgefuehrt");
    expect(j.length, `${PORTE} : ${j.length} lignes pour un seul constat`).toBe(1);
  });

  it("④ LA PAIE ne double pas : le magasin garde l'horodatage du PREMIER envoi, un seul point −5", async () => {
    await durchfuehrungRepository.setzen({ ...ACTE });
    const S1 = JSON.stringify(await sGet("state:durchfuehrung", {}));
    await durchfuehrungRepository.setzen({ ...ACTE });
    expect(JSON.stringify(await sGet("state:durchfuehrung", {})), "le rejeu a réécrit le magasin").toBe(S1);
    expect((await punkte()).length, "deux points −5 pour une seule absence").toBe(1);
  });

  it("⑤ une seule cloche chez la concernée", async () => {
    await deuxFois(durchfuehrungRepository.setzen, ACTE);
    const l = (await notificationsRepository.list({ art: "ma", id: "m1" }))
      .filter((n) => n.id === "durchfuehrung:KW48:b0:t0:p0");
    expect(l).toHaveLength(1);
  });

  it("⑥ RIEN DE LÉGITIME N'EST REFUSÉ : une CORRECTION (autre motif) passe et se trace", async () => {
    await durchfuehrungRepository.setzen({ ...ACTE });
    const r = await durchfuehrungRepository.setzen({ ...ACTE, grundId: "nicht_erschienen" });
    expect(r && r.unveraendert, "une correction a été prise pour un rejeu").toBeFalsy();
  });
});
