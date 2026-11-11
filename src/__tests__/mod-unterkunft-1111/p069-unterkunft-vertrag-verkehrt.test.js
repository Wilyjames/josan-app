// P069 (corrigée par rev-unterkunft ; était ROUGE VOULU) : « Anlegen » d'une Unterkunft avec Vertrag bis < von enregistre la maison avec cette période impossible, et « Verträge & Zahlungen » propose de la reprendre — à verdir par la correction dans src/modules/unterkunft/anlegenMitVertrag.js
//
// Parcours 069 (Geschäftsführung · Unterkunft › 🏠 Unterkünfte), joué en local :
// Name, Adresse, Baustelle, €/Monat 1.250,50, VERTRAG VON 01.12.2026, BIS
// 01.11.2026 → « Anlegen » → toast « Unterkunft angelegt — Vertrag NICHT
// angelegt: Vertragsende liegt vor dem Beginn ». La maison est pourtant écrite
// avec vertragsBeginn 2026-12-01 / vertragsEnde 2026-11-01 ; sous « 📄 Verträge
// & Zahlungen » une ligne « aus Hausdaten » montre « 2026-12-01 – 2026-11-01 »
// avec « Als Vertrag übernehmen », qui refuse à son tour. Le formulaire reste
// rempli (la maison existe déjà) : l'utilisateur ne sait plus ce qui est posé.
//
// Attendu : la période fausse se refuse AVANT d'écrire la maison (rien n'est
// posé, le formulaire reste à corriger) ; une maison ancienne qui porterait
// déjà une telle période ne donne pas de proposition de contrat.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { unterkunftMitVertragAnlegen, vertraegeAusHausdaten, vertragAusFiche } from "../../modules/unterkunft/anlegenMitVertrag.js";
import { unterkunftRepository, unterkunftVertragRepository } from "../../modules/unterkunft/repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const FICHE = { name: "P069 Haus Rheinblick", adresse: "Rheinstraße 5, 76185 Karlsruhe", baustelle: "P069-BS",
  plaetze: 4, kostenMonat: 1250.5, vertragsBeginn: "2099-12-01", vertragsEnde: "2099-11-01", eigentuemer: "" };

const haeuser = async () => {
  const l = await unterkunftRepository.liste();
  return (Array.isArray(l) ? l : (l && l.unterkuenfte) || []).filter((u) => u && u.name === FICHE.name);
};

describe("Parcours 069 · Unterkunft — Vertragsende vor dem Beginn", () => {
  it("la période fausse est refusée, et AUCUNE maison n'est écrite", async () => {
    let fehler = null; let r = null;
    try { r = await unterkunftMitVertragAnlegen(FICHE, "banc"); } catch (e) { fehler = e; }
    expect(String(fehler && fehler.message), "la maison a été écrite sans refus").toMatch(/Vertragsende liegt vor dem Beginn/);
    expect(r).toBeNull();
    expect(await haeuser()).toEqual([]);
    expect(await unterkunftVertragRepository.liste()).toEqual([]);
  });

  it("la fiche ne décrit pas de contrat quand Ende < Beginn (pas de « Als Vertrag übernehmen » voué au refus)", () => {
    expect(vertragAusFiche(FICHE)).toBeNull();
    const u = { id: "uk-p069", status: "Aktiv", belegungen: [], ...FICHE, kostenMonat: 1250.5 };
    expect(vertraegeAusHausdaten([u], [])).toEqual([]);
  });

  it("témoin vert : une période juste pose la maison et son contrat", async () => {
    const r = await unterkunftMitVertragAnlegen({ ...FICHE, vertragsEnde: "2100-01-31" }, "banc");
    expect(r.vertragFehler).toBeNull();
    expect(r.vertrag && r.vertrag.von).toBe("2099-12-01");
    expect((await haeuser()).length).toBe(1);
  });
});
