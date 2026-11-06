// ============================================================
//  06.11.2026 · DISPO-TEAM — die Korrekturen der Relecture P2C
//  (origin/coord/preuves-dt-p1, PREUVE-P2C.md, be898dab8). Rot auf e4b6ac099.
//  B1 : EINE Funktion der Namen ; eine Funktionsadresse ist nie ein Name.
//  MJ1 : Glocke und Push mit dem VOLLEN Namen.
//  MJ2 : die Aufgabe EINMAL, beim Senden, durch den Geber (M5 stirbt).
//  MJ3 : notify plant nur für die Disposition.
//  mn2 : senden / gelesen / aufgabeVermerken über den Unterschied (M9 stirbt).
//  mn10 : abhaken nur Empfänger oder Geber.
//  Alle Namen und Adressen sind ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { dispoNachrichtenRepository } from "../nachrichtenRepository.js";
import { NACHRICHTEN_KEY, dmGlocke, vorname, anzeigeName } from "../logic.js";
import { dispoIch } from "../../chat/logic.js";
import { dispoName, personName, dispoVorname, GEMEINSAMES_KONTO } from "../../../lib/roles.js";

const TOM = { email: "tom.leiter@example.test", kontoId: "k-tom", id: "k-tom" };
const EVA = { email: "eva.einsatz@example.test", kontoId: "k-eva", id: "k-eva" };
const P = {
  "tom.leiter@example.test": { email: TOM.email, name: "Tom Leiter", drole: "teamleiter", id: "k-tom" },
  "eva.einsatz@example.test": { email: EVA.email, name: "Eva Einsatz", drole: "einsatzleiter", id: "k-eva" },
};

let lesungen = 0, einschub = null;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Tom Leiter", rolle: "Teamleiter", drole: "teamleiter" });
  lesungen = 0; einschub = null;
  let wert;
  // Ein anderes Gerät schreibt GENAU zwischen der ersten und der zweiten Lesung (einschub).
  Object.defineProperty(MEM, NACHRICHTEN_KEY, { configurable: true, enumerable: true,
    get: () => { lesungen += 1; if (einschub && lesungen === 2) { const x = einschub; einschub = null; wert = [...(wert || []), x]; } return wert; },
    set: (v) => { wert = v; } });
});

describe("B1 · eine Funktionsadresse ist nie ein Name — « von Verwaltung / Dispo / Master » nirgends", () => {
  const adressen = ["verwaltung@example.test", "dispo@example.test", "master@josan.local", "lohn@example.test", "qm@example.test", "chef@example.test"];
  for (const a of adressen) {
    it(a, () => {
      const titel = dmGlocke({ id: "x", from: a, fromName: "" }, "k").titel;
      const alle = [titel, dispoIch(a, {}).name, dispoName(a, {}, null), anzeigeName({ email: a }), vorname("", a), personName(a, {}),
        dispoVorname(a, {}) || dispoName(a, {}, null)];   // das zweite : der Akteur des Verlaufs (App.jsx 1350)
      for (const x of alle) expect(x).not.toMatch(/Verwaltung|Dispo|Master|Lohn|Qm|Chef/);
      expect(titel).toBe("Neue Nachricht von " + GEMEINSAMES_KONTO);
    });
  }
  it("mit einem Namen im Profil : dieser Name", () => {
    const Q = { "verwaltung@example.test": { email: "verwaltung@example.test", name: "Vera Wald" } };
    expect(dispoIch("verwaltung@example.test", Q).name).toBe("Vera Wald");
    expect(dispoName("verwaltung@example.test", Q, null)).toBe("Vera Wald");
  });
  it("eine persönliche Adresse : der Name aus ihr ; nie die Adresse", () => {
    expect(personName("anna.meier@example.test", {})).toBe("Anna Meier");
    expect(personName("x@example.test", {}, "x@example.test")).toBe("X.");
  });
});

describe("MJ1 · die Glocke nennt den VOLLEN Namen", () => {
  it("« Neue Nachricht von Anna Meier »", () => {
    expect(dmGlocke({ id: "x", from: "anna.meier@example.test", fromName: "Anna Meier" }, "k").titel).toBe("Neue Nachricht von Anna Meier");
    expect(dmGlocke({ id: "x", from: "anna.meier@example.test" }, "k").titel).toBe("Neue Nachricht von Anna Meier");
  });
});

describe("MJ2 · die Aufgabe EINMAL, beim Senden, durch den Geber", () => {
  it("senden legt sie an (Geber), vermerkt sie, ein zweites Senden derselben Id legt keine zweite an", async () => {
    const auftrag = { drole: "einsatzleiter", name: "Eva Einsatz", vonDrole: "teamleiter", dispoProfiles: P };
    const r = await dispoNachrichtenRepository.senden({ id: "a1", von: TOM, vonName: "Tom Leiter", an: [{ email: EVA.email, id: "k-eva" }], art: "aufgabe", titel: "Tor 3 prüfen", aufgabeFuer: auftrag });
    expect(r.aufgabe && r.aufgabe.id).toBeTruthy();
    expect(r.liste.find((m) => m.id === "a1").aufgabe.id).toBe(r.aufgabe.id);
    await dispoNachrichtenRepository.senden({ id: "a1", von: TOM, vonName: "Tom Leiter", an: [{ email: EVA.email, id: "k-eva" }], art: "aufgabe", titel: "Tor 3 prüfen", aufgabeFuer: auftrag });
    expect((await koordinationRepository.uebersicht()).todos.filter((x) => x.clientRequestId === "dm-aufg-a1")).toHaveLength(1);
  });
  it("ein Geber ohne Recht : keine Aufgabe (die Nachricht steht, aufgabeFehler)", async () => {
    const Q = { ...P, "tom.leiter@example.test": { ...P["tom.leiter@example.test"], drole: "lohn" } };
    const r = await dispoNachrichtenRepository.senden({ id: "a2", von: TOM, vonName: "Tom Leiter", an: [{ email: EVA.email, id: "k-eva" }], art: "aufgabe", titel: "x",
      aufgabeFuer: { drole: "einsatzleiter", dispoProfiles: Q } });
    expect(r.aufgabeFehler).toBe(true);
    expect((await koordinationRepository.uebersicht()).todos.filter((x) => x.clientRequestId === "dm-aufg-a2")).toHaveLength(0);
  });
  it("das Fenster des EMPFÄNGERS legt keine Aufgabe an (kein todoSpeichern(nachrichtAlsAufgabe) im Panel)", () => {
    const src = fs.readFileSync("src/modules/dispoteam/components/DispoTeamPanel.jsx", "utf8");
    expect(src).not.toMatch(/todoSpeichern\(nachrichtAlsAufgabe/);
    expect(src).toMatch(/aufgabeFuer: \{ drole: kollege\.drole/);
  });
});

describe("MJ3 · notify plant nur für die Disposition", () => {
  it("sichtbarAb wird für einen Nicht-Dispo-Absender verworfen", () => {
    const src = fs.readFileSync("supabase/functions/notify/index.ts", "utf8");
    expect(src).toMatch(/const sichtbarRoh = absender\.role === "disposition" \? clean\(b\?\.sichtbarAb\) : "";/);
  });
});

describe("mn2 · der Unterschied, nie die ganze Liste aus einem alten Bild", () => {
  const fremd = { id: "fremd", from: "x@example.test", to: [EVA.email], text: "dazwischen", ts: "2026-11-06T10:00:00Z", readBy: [] };
  const basis = [{ id: "m1", from: TOM.email, fromId: "k-tom", to: [EVA.email], toIds: ["k-eva"], text: "a", ts: "2026-11-06T09:00:00Z", readBy: [] }];
  for (const [name, lauf] of [
    ["senden", () => dispoNachrichtenRepository.senden({ id: "m2", von: TOM, an: [{ email: EVA.email, id: "k-eva" }], text: "b" })],
    ["gelesen", () => dispoNachrichtenRepository.gelesen(EVA, ["m1"])],
    ["aufgabeVermerken", () => dispoNachrichtenRepository.aufgabeVermerken("m1", "t-1")],
  ]) {
    it(name + " : eine Nachricht eines anderen Geräts, zwischen Lesen und Schreiben, bleibt", async () => {
      await sSet(NACHRICHTEN_KEY, basis);
      lesungen = 0; einschub = fremd;
      await lauf();
      expect((await sGet(NACHRICHTEN_KEY, [])).map((m) => m.id)).toContain("fremd");
    });
  }
});

describe("mn10 · abhaken : nur Empfänger oder Geber", () => {
  it("ein Dritter hakt nicht ab", async () => {
    await sSet(NACHRICHTEN_KEY, [{ id: "a3", from: TOM.email, fromId: "k-tom", to: [EVA.email], toIds: ["k-eva"], art: "aufgabe", titel: "x", text: "x", ts: "2026-11-06T09:00:00Z", readBy: [], aufgabe: { id: "t-3", status: "offen" } }]);
    expect((await dispoNachrichtenRepository.aufgabeErledigt("a3", { email: "cy@example.test", id: "k-cy" })).gesetzt).toBe(false);
    expect((await dispoNachrichtenRepository.aufgabeErledigt("a3", EVA)).gesetzt).toBe(true);
  });
});

describe("mn1 · die Aufgabe nach der SERVER-Lesung (dispo_team_konten), nicht nach dem Register", () => {
  it("ein gefälschtes `from` oder ein selbst gesetztes Profil zählt nicht, wenn die Server-Lesung da ist", async () => {
    const { aufgabeGueltig, anzeigeArt } = await import("../logic.js");
    const gefaelscht = { id: "f", art: "aufgabe", from: "clara.chef@example.test", fromId: "k-lea", to: [EVA.email], titel: "x", text: "x" };
    const Q = { lea: { email: "lea@example.test", id: "k-lea", drole: "chefin" } };   // im Register selbst auf chefin gesetzt
    const konten = [{ id: "k-lea", email: "lea@example.test", drole: "lohn", aktiv: true }, { id: "k-clara", email: "clara.chef@example.test", drole: "chefin", aktiv: true }];
    expect(aufgabeGueltig(gefaelscht, Q)).toBe(true);           // ohne Server-Lesung : das Register (wie bisher)
    expect(aufgabeGueltig(gefaelscht, Q, konten)).toBe(false);   // mit : das Konto k-lea ist « lohn »
    expect(anzeigeArt(gefaelscht, Q, konten)).toBe("nachricht");
    expect(aufgabeGueltig(gefaelscht, Q, [...konten].reverse()), "die Reihenfolge der Lesung ändert nichts").toBe(false);
    expect(aufgabeGueltig({ ...gefaelscht, fromId: "k-clara" }, Q, konten)).toBe(true);
    expect(aufgabeGueltig({ ...gefaelscht, fromId: "k-clara" }, Q, [{ ...konten[1], aktiv: false }])).toBe(false);
  });
});
