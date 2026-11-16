// ============================================================
//  REV-KOORDINATION 1111 · L2-1 — « VERKNÜPFEN » DEPUIS UN ÉCRAN PÉRIMÉ NE DÉFAIT PAS
//  UNE RÉATTRIBUTION. BerichtLeser rattache un rapport à une tâche existante avec
//  `berichtAufgabeVerweis(b, ziel)`, `ziel` étant la tâche TELLE QUE L'ÉCRAN LA TIENT.
//  Le renvoi portait titre, besitzerRolle et besitzerId : si la Geschäftsführung a
//  confié la tâche à une autre Abteilung entre-temps, le rattachement la ramenait à
//  l'ancienne (et sonnait « Aufgabe zugewiesen » chez elle). Depuis rev-koordination 3
//  la porte conserve ce qu'on ne nomme pas et juge la tâche qui en résulte : le renvoi
//  ne nomme plus que l'id et le lien. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { koordinationRepository as R } from "../../modules/koordination/repository.js";
import { berichtAufgabeVerweis } from "../../modules/koordination/logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "GF (erfunden)", rolle: "chefin" }); });

describe("L2-1 · le rattachement ne nomme que l'id et le lien", () => {
  it("une réattribution faite entre-temps reste", async () => {
    const veraltet = await R.todoSpeichern({ besitzerRolle: "material", titel: "Lager (erfunden)", quelle: "zugewiesen", zugewiesenVon: "chefin" });
    await R.todoSpeichern({ id: veraltet.id, besitzerRolle: "fuhrpark", titel: "Lager neu (erfunden)" });   // autre profil, autre onglet
    const b = await R.berichtSpeichern({ abteilung: "material", titel: "Lage (erfunden)" });
    await R.todoSpeichern(berichtAufgabeVerweis(b, veraltet));   // l'écran tient encore l'ancienne tâche
    const nach = (await R.uebersicht()).todos.find((x) => x.id === veraltet.id);
    expect(nach.besitzerRolle).toBe("fuhrpark");
    expect(nach.titel).toBe("Lager neu (erfunden)");
    expect(nach.refTabelle).toBe("berichte");
    expect(nach.refId).toBe(b.id);
  });
  it("le renvoi ne porte ni titre ni porteur ; les refus d'avant restent", () => {
    const v = berichtAufgabeVerweis({ id: "b1" }, { id: "t1", titel: "T", besitzerRolle: "lohn" });
    expect(v).toEqual({ id: "t1", refTabelle: "berichte", refId: "b1" });
    expect(berichtAufgabeVerweis({ id: "b1" }, { id: "t1", titel: "T" })).toBe(null);
    expect(berichtAufgabeVerweis({ id: "b1" }, { id: "t1" })).toBe(null);
  });
});
