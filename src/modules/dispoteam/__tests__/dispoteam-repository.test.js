// 03.11.2026 · Dispo-Team — die Magazine in der Demo-Welt (MEM) : Schlag und
// Abschied, Senden ohne Überschreiben, Gelesen, Glocke nur an das Konto, die
// Empfehlung wird über die bestehende Koordination zur Aufgabe.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { dispoPraesenzRepository, dispoNachrichtenRepository } from "../repository.js";
import { PRAESENZ_KEY, NACHRICHTEN_KEY, sitzungenLebend, empfehlungAlsAufgabe } from "../logic.js";

const ANNIE = { email: "annie@josan.app", name: "Annie", drole: "chefin", kontoId: "k-annie" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Annie", rolle: "Geschäftsführung", drole: "chefin" });
});

describe("Präsenz-Magazin", () => {
  it("Schlag, zweiter Schlag ohne Schreibung, Abschied", async () => {
    const r = await dispoPraesenzRepository.schlagen(ANNIE);
    expect(r.gesetzt).toBe(true);
    expect(sitzungenLebend(await sGet(PRAESENZ_KEY, {}))).toHaveLength(1);
    expect((await dispoPraesenzRepository.schlagen(ANNIE)).unveraendert).toBe(true);
    await dispoPraesenzRepository.verlassen();
    const nach = await dispoPraesenzRepository.lesen();
    expect(sitzungenLebend(nach)).toHaveLength(0);
    expect(nach["z:annie@josan.app"].kontoId).toBe("k-annie");
  });
});

describe("Nachrichten-Magazin", () => {
  it("zwei gleichzeitige Absender : keine Nachricht geht verloren", async () => {
    await Promise.all([
      dispoNachrichtenRepository.senden({ id: "a", von: "annie@josan.app", an: "thierry@josan.app", text: "eins" }),
      dispoNachrichtenRepository.senden({ id: "b", von: "thierry@josan.app", an: "annie@josan.app", text: "zwei" }),
    ]);
    expect((await sGet(NACHRICHTEN_KEY, [])).map((m) => m.id).sort()).toEqual(["a", "b"]);
  });
  it("der Showroom (uebernehmen) überschreibt keine fremde Nachricht", async () => {
    const alt = [{ id: "s1", from: "annie@josan.app", to: ["thierry@josan.app"], cc: [], text: "x", ts: "2026-11-01T10:00:00Z", readBy: ["annie@josan.app"] }];
    await sSet(NACHRICHTEN_KEY, alt);
    await dispoNachrichtenRepository.senden({ id: "fremd", von: "medard@josan.app", an: "annie@josan.app", text: "dazwischen" });
    const neu = [...alt, { id: "s2", from: "annie@josan.app", to: ["thierry@josan.app"], cc: [], text: "y", ts: "2026-11-01T10:05:00Z", readBy: ["annie@josan.app"] }];
    const z = await dispoNachrichtenRepository.uebernehmen(alt, neu);
    expect(z.map((m) => m.id)).toEqual(["s1", "fremd", "s2"]);
    expect((await sGet(NACHRICHTEN_KEY, [])).map((m) => m.id)).toEqual(["s1", "fremd", "s2"]);
  });
  it("gelesen setzt nur meinen Vermerk ; die Glocke geht an konto:<id> des Empfängers, wenn er bekannt ist", async () => {
    // Thierry war online → sein Konto ist bekannt
    await sSet(PRAESENZ_KEY, { "sz-t": { email: "thierry@josan.app", name: "Thierry", drole: "einsatzleiter", kontoId: "k-thierry", seit: "x", bis: Date.now() + 60000 } });
    const r = await dispoNachrichtenRepository.senden({ id: "g1", von: "annie@josan.app", vonName: "Annie", an: "thierry@josan.app", text: "geheim" });
    expect(r.glocke).toBe(true);
    const beiThierry = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter", kontoId: "k-thierry" });
    const g = beiThierry.find((n) => n.id === "dm:g1:konto:k-thierry");
    expect(g).toMatchObject({ an: "konto:k-thierry", titel: "Neue Nachricht von Annie" });
    expect(JSON.stringify(g)).not.toContain("geheim");
    // ein anderer Träger desselben Profils und das Administrator-Profil sehen sie nicht
    expect((await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter", kontoId: "k-anders" })).some((n) => n.id === g.id)).toBe(false);
    expect((await notificationsRepository.list({ art: "dispo", drole: "master" })).some((n) => n.id === g.id)).toBe(false);
    // unbekanntes Konto : keine Glocke
    expect((await dispoNachrichtenRepository.senden({ id: "g2", von: "annie@josan.app", an: "medard@josan.app", text: "x" })).glocke).toBe(false);
    const l = await dispoNachrichtenRepository.gelesen("thierry@josan.app", ["g1"]);
    expect(l.liste.find((m) => m.id === "g1").readBy).toEqual(["annie@josan.app", "thierry@josan.app"]);
  });
  it("Empfehlung → Aufgabe über koordinationRepository, einmal je Empfehlung, vermerkt", async () => {
    const { nachricht } = await dispoNachrichtenRepository.senden({ id: "e1", von: "annie@josan.app", vonName: "Annie", an: "thierry@josan.app",
      art: "empfehlung", titel: "Plan KW45 prüfen", text: "Freitag ist dünn.", bezug: { view: "plan", titel: "Einsatzplanung" } });
    setVerlaufAkteur({ name: "Thierry", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    const auftrag = empfehlungAlsAufgabe(nachricht, { drole: "einsatzleiter", name: "Thierry", vonDrole: "chefin" });
    const t1 = await koordinationRepository.todoSpeichern(auftrag);
    const t2 = await koordinationRepository.todoSpeichern(auftrag);   // Doppelklick
    expect(t2.id).toBe(t1.id);
    const todos = (await koordinationRepository.uebersicht()).todos.filter((t) => t.clientRequestId === "dm-empf-e1");
    expect(todos).toHaveLength(1);
    expect(todos[0]).toMatchObject({ besitzerRolle: "einsatzleiter", quelle: "zugewiesen", titel: "Plan KW45 prüfen" });
    const v = await dispoNachrichtenRepository.aufgabeVermerken("e1", t1.id);
    expect(v.liste.find((m) => m.id === "e1").aufgabe.id).toBe(t1.id);
  });
  it("ohne das Recht « nachrichten » schweigt der Schlag ; die Nachrichten behalten ihr Recht von gestern", async () => {
    const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
    setSchreibRechteAktuell({ nachrichten: ["lohn"] });
    try {
      expect((await dispoNachrichtenRepository.senden({ id: "x", von: "annie@josan.app", an: "b@x", text: "x" })).nachricht.id).toBe("x");
      expect((await dispoPraesenzRepository.schlagen(ANNIE)).still).toBe(true);
      expect(await sGet(PRAESENZ_KEY, null)).toBe(null);
    } finally { setSchreibRechteAktuell(null); }
  });
});
