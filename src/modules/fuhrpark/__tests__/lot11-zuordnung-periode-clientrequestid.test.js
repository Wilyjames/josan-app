// ------------------------------------------------------------
//  LOT 11 (Drehbuch 11.12) — UN DOUBLE ENVOI N'EST PAS DEUX PÉRIODES.
//
//  `zuordnungPeriodeSpeichern` : deux appels en vol (double clic) ou un
//  rejeu (file hors-ligne, F5 pendant l'envoi) posaient une SECONDE période
//  pour le même geste — la seconde fermait la première à son `von` et se
//  posait derrière. Décision (coordinateur, délégation de le propriétaire) : clé
//  d'envoi `clientRequestId`, l'idiome de la maison (`panneMelden`,
//  `ereignisSpeichern`) — le second appel rend le résultat du premier sans
//  rien ajouter. Deux envois DÉLIBÉRÉS portent deux clés.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const tag = (t) => berlinTagPlus(berlinTag(new Date()), t);

const basis = () => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "P-L11 1", name: "Lot11", typ: "auto",
    status: "verfuegbar", tuevBis: tag(300), mitarbeiterId: null }],
  zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
  dokumente: [], protokolle: [], fahrzeugAnfragen: [], einstellungen: {},
  fuehrerscheine: { "MA-EINS": { nummer: "FS-1", klassen: ["B"], gueltigBis: tag(900) } },
});

const arg = (extra = {}) => ({ fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
  mitarbeiterName: "Anna", von: tag(0), bis: null, akteur: "Fuhrpark-Manager", ...extra });

const spuren = async () => (await verlaufListe("fuhrpark") || [])
  .filter((e) => e.aktion === "zuordnung_periode_gespeichert");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, basis());
});

describe("Lot 11 — zuordnungPeriodeSpeichern : une clé d'envoi, une période", () => {
  it("① deux appels EN VOL avec la même clé posent UNE période", async () => {
    const [a, b] = await Promise.all([
      fuhrparkRepository.zuordnungPeriodeSpeichern(arg({ clientRequestId: "r-l11-a" })),
      fuhrparkRepository.zuordnungPeriodeSpeichern(arg({ clientRequestId: "r-l11-a" })),
    ]);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.zuordnungen.length, "une période, pas deux").toBe(1);
    expect(S.zuordnungen[0].bis, "la période posée reste ouverte").toBeNull();
    expect(b, "le second rend le résultat du premier").toEqual(a);
    expect((await spuren()).length, "une trace au journal").toBe(1);
  });

  it("② un REJEU après coup (même clé) rend la même chose sans rien ajouter", async () => {
    const a = await fuhrparkRepository.zuordnungPeriodeSpeichern(arg({ clientRequestId: "r-l11-b" }));
    const vorher = await sGet(FUHRPARK_KEY, null);
    const b = await fuhrparkRepository.zuordnungPeriodeSpeichern(arg({ clientRequestId: "r-l11-b" }));
    const nachher = await sGet(FUHRPARK_KEY, null);
    expect(b).toEqual(a);
    expect(nachher.zuordnungen, "rien de touché").toEqual(vorher.zuordnungen);
    expect((await spuren()).length).toBe(1);
  });

  it("③ deux envois DÉLIBÉRÉS (deux clés) restent deux gestes", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern(arg({ clientRequestId: "r-l11-c1" }));
    await fuhrparkRepository.zuordnungPeriodeSpeichern(arg({ clientRequestId: "r-l11-c2",
      von: tag(1) }));
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.zuordnungen.length).toBe(2);
  });
});
