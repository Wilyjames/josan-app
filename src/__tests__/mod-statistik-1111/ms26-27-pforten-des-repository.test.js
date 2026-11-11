// mod-statistik 26 · 27 (11.11.2026) — DEUX PORTES DU MAGASIN STATISTIK. Monde inventé.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { statistikRepository } from "../../modules/statistik/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Probe MS26", rolle: "Statistiker" }); });
const schliessen = async (monat) => { await abschlussRepository.schliessen({ monat, akteur: "Chefin", rolle: "master" }); expect(await abschlussRepository.istGeschlossen(monat)).toBe(true); };
const SETZEN = { nr: "RE-MS26", akteur: "Probe MS26", drole: "statistiker" };

describe("mod-statistik 26 · un Leistungszeitraum ne traverse pas un mois clos", () => {
  it("15.08 → 15.10 avec SEPTEMBRE clos : refusé (l'Erlös entrerait dans le mois payé)", async () => {
    await schliessen("2026-09");
    await expect(statistikRepository.rechnungZeitraumSetzen({ ...SETZEN, von: "2026-08-15", bis: "2026-10-15" }))
      .rejects.toThrow(/2026-09 ist abgeschlossen/);        // ROUGE avant : accepté
  });
  it("sortir d'une période qui traversait un mois clos est refusé aussi (ancienne période)", async () => {
    await schliessen("2026-09");
    await expect(statistikRepository.rechnungZeitraumSetzen({ ...SETZEN, von: "2026-11-01", bis: "2026-11-30", grund: "Korrektur",
      vorher: { von: "2026-08-15", bis: "2026-10-15", akzeptiert: true } })).rejects.toThrow(/2026-09 ist abgeschlossen/);
    await expect(statistikRepository.rechnungZeitraumZuruecksetzen({ ...SETZEN, grund: "Korrektur",
      vorher: { von: "2026-08-15", bis: "2026-10-15", akzeptiert: true } })).rejects.toThrow(/2026-09 ist abgeschlossen/);
  });
  it("témoins : aucun mois clos entre les bornes → accepté ; un mois clos HORS de la période ne gêne pas", async () => {
    await schliessen("2026-07");
    const neu = await statistikRepository.rechnungZeitraumSetzen({ ...SETZEN, von: "2026-08-15", bis: "2026-10-15" });
    expect(neu).toMatchObject({ von: "2026-08-15", bis: "2026-10-15", akzeptiert: true });
  });
  it("les bornes restent gardées comme avant (mois de « bis » clos)", async () => {
    await schliessen("2026-10");
    await expect(statistikRepository.rechnungZeitraumSetzen({ ...SETZEN, von: "2026-08-15", bis: "2026-10-15" })).rejects.toThrow(/2026-10 ist abgeschlossen/);
  });
});

describe("mod-statistik 27 · supprimer un id qui n'est pas un coût propre ne touche à rien", () => {
  it("la décision de Zuordnung d'une position de la Verwaltung survit, rien n'est journalisé", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-verwaltung-1", status: "manuell", baustelle: "BAU-MS27", akteur: "Probe MS26", drole: "statistiker" });
    const vorher = (await statistikRepository.uebersicht()).zuordnungen["kp-verwaltung-1"];
    expect(vorher).toBeTruthy();
    await expect(statistikRepository.eigeneKostenLoeschen("kp-verwaltung-1", "Probe MS26", { drole: "statistiker", grund: "Versehen" }))
      .rejects.toThrow(/gibt es nicht/);                     // ROUGE avant : la décision disparaissait
    expect((await statistikRepository.uebersicht()).zuordnungen["kp-verwaltung-1"]).toEqual(vorher);
    expect((await verlaufListe("statistik")).some((x) => x.aktion === "eigene_kosten_geloescht")).toBe(false);
  });
  it("témoins : un vrai coût propre part à la corbeille ; le second clic rend sa réponse sans erreur", async () => {
    const k = await statistikRepository.eigeneKostenSpeichern({ kategorie: "leasing", bezeichnung: "Probe", betrag: 100, datum: "2026-10-05", akteur: "Probe MS26", drole: "statistiker" });
    await statistikRepository.eigeneKostenLoeschen(k.id, "Probe MS26", { drole: "statistiker", grund: "doppelt" });
    expect((await sGet("state:statistik", null)).papierkorb.map((x) => x.id)).toEqual([k.id]);
    expect(await statistikRepository.eigeneKostenLoeschen(k.id, "Probe MS26", { drole: "statistiker", grund: "doppelt" })).toEqual({ id: k.id, papierkorb: true });
  });
});
