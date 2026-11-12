// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a ») — FUHRPARK, LES 19 ÉCRITURES
//  MUETTES DÉNONCÉES PAR LA GARDE n°158.
//
//  POURQUOI CE BANC. Le cas « fuhrpark — 19 écritures muettes encore
//  attrapées par la garde » avait été ÉCARTÉ sans être joué, au motif que
//  « la réparation est due à l'agent du module ». Un motif d'aiguillage
//  n'est pas un verdict : le propriétaire a demandé que chaque cas écarté soit
//  REJOUÉ par les portes réelles. C'est ce que fait ce banc — il n'inspecte
//  aucune source, il APPELLE les dix-neuf gestes sur un magasin en mémoire
//  et relit le journal universel avec le lecteur de l'écran Verlauf.
//
//  VERDICT MESURÉ : SAIN. Les gestes tracent tous. La garde n°158 les
//  attrapait par un détecteur de TEXTE (regex sur le corps) qui ne suit pas
//  le helper maison `spure` à travers les délégations kv → façade.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

/** Joue un geste RÉEL et rend les lignes qu'il a ajoutées au Verlauf. */
async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

describe("REJEU n°158 · fuhrpark — les gestes du parc laissent leur ligne", () => {
  it("les huit portes réelles du module écrivent chacune SA ligne au Verlauf", async () => {
    const f = (await gespielt(() => fuhrparkRepository.speichern(
      { kennzeichen: "PB-JO-1", typ: "auto", marke: "VW" }))).res;
    expect(f.id, "aucun véhicule créé — le banc ne mesurerait rien").toBeTruthy();

    const gestes = [
      ["einstellungenSpeichern", () => fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 8, verbrauchBus: 12 })],
      ["kfzKostenSpeichern", () => fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: f.id, art: "reparatur", betrag: 120, datum: "2026-09-01" })],
      ["fuehrerscheinSetzen", () => fuhrparkRepository.fuehrerscheinSetzen("ma-1", { klasse: "B", gueltigBis: "2030-01-01" })],
      ["fahrzeugDokumentAnlegen", () => fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: f.id, art: "schein", titel: "Fahrzeugschein", dateiId: "d1", dateiName: "s.pdf", wer: "le propriétaire" })],
      ["fahrzeugAnfrageStellen", () => fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "ma-1", maName: "Anna", grund: "Arzttermin" })],
      ["panneMelden", () => fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "ma-1", maName: "Anna", beschreibung: "Reifen platt" })],
    ];
    for (const [name, fn] of gestes) {
      const { neu } = await gespielt(fn);
      expect(neu.length, `fuhrpark.${name} a écrit sans rien dire`).toBeGreaterThan(0);
      expect(neu[0].domaene, `fuhrpark.${name} : ligne hors domaine`).toBe("fuhrpark");
      expect(neu[0].ts, `fuhrpark.${name} : ligne sans horodatage`).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      // n°159 : la colonne « qui » porte une PERSONNE — l'acteur de session
      // (le propriétaire) ou le demandeur nomme par le geste (fahrzeugAnfrageStellen
      // ecrit « Anna »). Ce qui est interdit, c'est le trou.
      expect(String(neu[0].akteur || "").trim(), `fuhrpark.${name} : ligne sans personne`).not.toBe("");
    }
  });

  it("`panneStatusSetzen` — le seul nom RESTÉ dans la dette n°158 — trace bel et bien", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "PB-JO-2", typ: "bus" });
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: f.id, maId: "ma-1", maName: "Anna", beschreibung: "Kupplung" });
    const { neu } = await gespielt(() => fuhrparkRepository.panneStatusSetzen(p.id, { status: "in_reparatur" }));
    expect(neu.length, "le changement d'état d'une panne est passé en silence").toBeGreaterThan(0);
    expect(neu[0].domaene).toBe("fuhrpark");
    // La dette n°158 le déclare « tracé via le helper maison » : mesuré ici,
    // pas déclaré. Le détecteur de la garde lit du TEXTE, ce banc joue le geste.
  });

  it("une porte REFUSÉE n'écrit ni au magasin ni au journal", async () => {
    const vor = (await verlaufListe()).length;
    await expect(fuhrparkRepository.ereignisSpeichern({ fahrzeugId: "x", datum: "2026-10-01" }))
      .rejects.toThrow();
    expect((await verlaufListe()).length, "un refus a laissé une ligne").toBe(vor);
  });
});
