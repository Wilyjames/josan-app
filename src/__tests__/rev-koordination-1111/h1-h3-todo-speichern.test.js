// ============================================================
//  REV-KOORDINATION 1111 · H1–H3 (signalés par l'audit todo) — la porte
//  `todoSpeichern` sur le vrai magasin (kv mémoire). DONNÉES INVENTÉES.
//   H1 : une édition partielle (sans `beschreibung`) gardait-elle la description ? non → oui.
//   H2 : un statut changé par cette porte laissait-il sa ligne au Verlauf ? non → oui.
//   H3 : deux « übernehmen » simultanés — le second écrasait le porteur en silence → « Schon übernommen ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { koordinationRepository as R } from "../../modules/koordination/repository.js";
import { fuerAbteilungUebernehmen } from "../../modules/todo/teamAufgabe.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(null); });
afterEach(() => setVerlaufAkteur(null));

const neu = () => R.todoSpeichern({ besitzerRolle: "lohn", titel: "Lohnzettel prüfen", beschreibung: "Bitte bis Freitag", quelle: "zugewiesen", status: "offen" });

describe("H1 · édition partielle", () => {
  it("un patch { id, titel, besitzerRolle } garde la description", async () => {
    const t = await neu();
    const u = await R.todoSpeichern({ id: t.id, besitzerRolle: "lohn", titel: "Lohnzettel prüfen (neu)" });
    expect(u.beschreibung).toBe("Bitte bis Freitag");
    expect(u.titel).toBe("Lohnzettel prüfen (neu)");
  });
  it("une description vidée EXPRÈS s'efface", async () => {
    const t = await neu();
    const u = await R.todoSpeichern({ id: t.id, besitzerRolle: "lohn", titel: "X", beschreibung: "" });
    expect(u.beschreibung).toBeNull();
  });
});

describe("H2 · le statut changé par todoSpeichern entre au Verlauf", () => {
  it("offen → in_arbeit (übernehmen) laisse { von, nach, wer, ts }", async () => {
    setVerlaufAkteur({ name: "L. Muster", drole: "lohn" });
    const t = await neu();
    const u = await R.todoSpeichern({ ...t, ...fuerAbteilungUebernehmen(t, { kontoId: "k-1", name: "L. Muster", drole: "lohn" }) });
    expect(u.status).toBe("in_arbeit");
    expect(u.statusVerlauf).toHaveLength(1);
    expect(u.statusVerlauf[0]).toMatchObject({ von: "offen", nach: "in_arbeit", wer: "L. Muster", rolle: "lohn" });
    expect(u.statusVerlauf[0].ts).toBeTruthy();
  });
  it("une édition sans changement de statut n'ajoute rien", async () => {
    const t = await neu();
    const u = await R.todoSpeichern({ id: t.id, besitzerRolle: "lohn", titel: "Y" });
    expect(u.statusVerlauf || []).toHaveLength(0);
  });
});

describe("H3 · deux übernehmen sur la même lecture", () => {
  it("le second lit « Schon übernommen », le premier porteur reste", async () => {
    const t = await neu();   // les deux écrans ont lu cette version (sans porteur)
    await R.todoSpeichern({ ...t, ...fuerAbteilungUebernehmen(t, { kontoId: "k-1", name: "Erste", drole: "lohn" }) });
    await expect(R.todoSpeichern({ ...t, ...fuerAbteilungUebernehmen(t, { kontoId: "k-2", name: "Zweite", drole: "lohn" }) }))
      .rejects.toThrow("Schon übernommen");
    const { todos } = await R.uebersicht();
    expect(todos[0]).toMatchObject({ besitzerId: "k-1", besitzerName: "Erste" });
  });
  it("une réattribution à une personne (statut « zugewiesen ») passe", async () => {
    const t = await neu();
    const a = await R.todoSpeichern({ ...t, ...fuerAbteilungUebernehmen(t, { kontoId: "k-1", name: "Erste", drole: "lohn" }) });
    const b = await R.todoSpeichern({ ...a, besitzerId: "k-2", besitzerName: "Zweite", status: "zugewiesen" });
    expect(b.besitzerId).toBe("k-2");
  });
  it("le même porteur qui réécrit sa tâche passe", async () => {
    const t = await neu();
    const a = await R.todoSpeichern({ ...t, ...fuerAbteilungUebernehmen(t, { kontoId: "k-1", name: "Erste", drole: "lohn" }) });
    const b = await R.todoSpeichern({ ...a, unteraufgaben: [{ titel: "Teil 1" }] });
    expect(b.unteraufgaben).toHaveLength(1);
  });
});
