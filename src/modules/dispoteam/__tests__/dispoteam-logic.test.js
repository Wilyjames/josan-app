// 03.11.2026 · Dispo-Team — die reine Logik : Präsenz (TTL, eigene Sitzung,
// eine Person = ein Eintrag), Faden, Lesen, Zusammenführen, Empfehlung → Aufgabe,
// Glocke nur an das Konto.
import { describe, it, expect } from "vitest";
import {
  PRAESENZ_TTL_MS, praesenzNachSchlag, praesenzNachAbschied, praesenzJePerson, sitzungenLebend,
  zuletztGesehen, kontoIdVon, teamListe, nachrichtBauen, nachrichtFehler, faden, istUngelesen,
  ungelesenJeAbsender, zuMarkieren, gelesenSetzen, gelesenVom, nachrichtenZusammenfuehren,
  empfehlungAlsAufgabe, aufgabeVermerkt, dmGlocke, initialen, vorname, zeitLabel,
} from "../logic.js";
import { todoFehler } from "../../koordination/logic.js";

const T0 = Date.parse("2026-11-03T09:00:00Z");
const annie = { email: "Annie@Josan.app", name: "Annie Kunz", drole: "chefin", kontoId: "k-annie" };
const thierry = { email: "thierry@josan.app", name: "Thierry", drole: "einsatzleiter", kontoId: "k-thierry" };

describe("Präsenz", () => {
  it("ein Schlag setzt die Sitzung mit TTL 90 s und einen Merkzettel je E-Mail", () => {
    const { wert, geaendert } = praesenzNachSchlag({}, "sz-1", annie, T0);
    expect(geaendert).toBe(true);
    expect(wert["sz-1"]).toMatchObject({ email: "annie@josan.app", drole: "chefin", kontoId: "k-annie", bis: T0 + PRAESENZ_TTL_MS });
    expect(wert["z:annie@josan.app"]).toMatchObject({ zuletzt: T0, kontoId: "k-annie" });
  });
  it("ein Schlag ohne Neues schreibt nicht, bis der Eintrag bald abläuft", () => {
    const a = praesenzNachSchlag({}, "sz-1", annie, T0).wert;
    expect(praesenzNachSchlag(a, "sz-1", annie, T0 + 30000).geaendert).toBe(false);
    const spaeter = praesenzNachSchlag(a, "sz-1", annie, T0 + 61000);
    expect(spaeter.geaendert).toBe(true);
    expect(spaeter.wert["sz-1"].seit).toBe(a["sz-1"].seit);   // « seit » bleibt
  });
  it("abgelaufen nach 90 s ; der Merkzettel bleibt", () => {
    const a = praesenzNachSchlag({}, "sz-1", annie, T0).wert;
    expect(sitzungenLebend(a, T0 + PRAESENZ_TTL_MS - 1)).toHaveLength(1);
    expect(sitzungenLebend(a, T0 + PRAESENZ_TTL_MS + 1)).toHaveLength(0);
    const b = praesenzNachSchlag(a, "sz-2", thierry, T0 + PRAESENZ_TTL_MS + 5);
    expect(b.wert["sz-1"]).toBeUndefined();             // der Tote fällt beim nächsten Schlag
    expect(zuletztGesehen(b.wert)["annie@josan.app"].zuletzt).toBe(T0);
  });
  it("zwei Tabs derselben Person = ein Eintrag, frühestes « seit », eigene Sitzung ausblendbar", () => {
    let w = praesenzNachSchlag({}, "sz-1", annie, T0).wert;
    w = praesenzNachSchlag(w, "sz-2", annie, T0 + 5000).wert;
    w = praesenzNachSchlag(w, "sz-3", thierry, T0 + 7000).wert;
    const p = praesenzJePerson(w, T0 + 8000);
    expect(p.map((x) => x.email)).toEqual(["annie@josan.app", "thierry@josan.app"]);
    expect(p[0].sitzungen).toBe(2);
    expect(p[0].seit).toBe(new Date(T0).toISOString());
    expect(praesenzJePerson(w, T0 + 8000, { ohneSitzung: "sz-3" }).map((x) => x.email)).toEqual(["annie@josan.app"]);
  });
  it("Abschied : die Sitzung fällt sofort, « zuletzt » = jetzt", () => {
    const a = praesenzNachSchlag({}, "sz-1", annie, T0).wert;
    const { wert } = praesenzNachAbschied(a, "sz-1", T0 + 10000);
    expect(sitzungenLebend(wert, T0 + 10001)).toHaveLength(0);
    expect(zuletztGesehen(wert)["annie@josan.app"].zuletzt).toBe(T0 + 10000);
    expect(praesenzNachAbschied(wert, "sz-1", T0).geaendert).toBe(false);
  });
  it("das Konto kommt aus der Sitzung oder dem Merkzettel ; sonst null", () => {
    const a = praesenzNachSchlag({}, "sz-1", annie, T0).wert;
    expect(kontoIdVon(a, "ANNIE@josan.app", T0)).toBe("k-annie");
    expect(kontoIdVon(a, "annie@josan.app", T0 + 999999)).toBe("k-annie");
    expect(kontoIdVon(a, "niemand@josan.app", T0)).toBe(null);
  });
  it("teamListe : ohne mich, online zuerst, offline mit « zuletzt », Zähler je Kollege", () => {
    let w = praesenzNachSchlag({}, "sz-1", annie, T0).wert;
    w = praesenzNachSchlag(w, "sz-2", { email: "master@josan.local", name: "Wilfrid", drole: "master" }, T0).wert;
    w = praesenzNachAbschied(praesenzNachSchlag(w, "sz-3", thierry, T0 - 3600000).wert, "sz-3", T0 - 3000000).wert;
    const profiles = { "annie@josan.app": { email: "annie@josan.app", drole: "chefin", name: "Annie Kunz" },
      "thierry@josan.app": { email: "thierry@josan.app", drole: "einsatzleiter", name: "Thierry" },
      "medard@josan.app": { email: "medard@josan.app", drole: "lohn", name: "Medard" },
      "master@josan.local": { email: "master@josan.local", drole: "master", name: "Wilfrid" } };
    const t = teamListe({ dispoProfiles: profiles, praesenz: w, ich: "master@josan.local", jetzt: T0 + 1000, ungelesen: { "thierry@josan.app": 2 } });
    expect(t.online.map((k) => k.email)).toEqual(["annie@josan.app"]);
    expect(t.offline.map((k) => k.email)).toEqual(["thierry@josan.app", "medard@josan.app"]);
    expect(t.offline[0]).toMatchObject({ zuletzt: T0 - 3000000, ungelesen: 2, online: false });
  });
});

describe("Nachrichten", () => {
  const m1 = nachrichtBauen({ id: "a", von: "annie@josan.app", vonName: "Annie", an: ["master@josan.local"], text: "Hallo", ts: "2026-11-03T09:00:00Z" });
  const m2 = nachrichtBauen({ id: "b", von: "master@josan.local", vonName: "Wilfrid", an: "annie@josan.app", text: "Hi", ts: "2026-11-03T09:01:00Z" });
  const m3 = nachrichtBauen({ id: "c", von: "thierry@josan.app", an: ["master@josan.local"], text: "anderes", ts: "2026-11-03T08:00:00Z" });
  const alt = { id: "d", from: "annie@josan.app", to: ["master@josan.local", "medard@josan.app"], cc: [], text: "alt (Showroom)", ts: "2026-11-02T10:00:00Z", readBy: ["annie@josan.app"] };

  it("die Form bleibt die des Showrooms, neue Felder optional", () => {
    expect(m1).toEqual({ id: "a", from: "annie@josan.app", fromName: "Annie", to: ["master@josan.local"], cc: [], text: "Hallo", ts: "2026-11-03T09:00:00Z", readBy: ["annie@josan.app"] });
    const e = nachrichtBauen({ von: "a@x", an: "b@x", art: "empfehlung", titel: "Plan prüfen", text: "bitte", bezug: { view: "plan", titel: "Einsatzplanung" }, dateiId: "f1", dateiName: "p.pdf" });
    expect(e).toMatchObject({ art: "empfehlung", titel: "Plan prüfen", bezug: { view: "plan", titel: "Einsatzplanung" }, dateiId: "f1", dateiName: "p.pdf" });
    expect(nachrichtBauen({ von: "a@x", an: "b@x", dateiId: "f2" }).dateiName).toBe("Datei");
  });
  it("Fehler : Empfänger, leerer Text, Empfehlung ohne Titel", () => {
    expect(nachrichtFehler({ from: "a@x", to: [], text: "x" })).toBe("Empfänger wählen");
    expect(nachrichtFehler({ from: "a@x", to: ["b@x"], text: " " })).toBe("Nachricht eingeben");
    expect(() => nachrichtBauen({ von: "a@x", an: "b@x", art: "empfehlung", text: "x" })).toThrow("Titel der Empfehlung fehlt");
  });
  it("der Faden : nur die beiden, beide Richtungen, älteste oben ; alte Nachrichten mit CC/mehreren An zählen", () => {
    const f = faden([m2, m3, m1, alt], "master@josan.local", "annie@josan.app");
    expect(f.map((m) => m.id)).toEqual(["d", "a", "b"]);
  });
  it("ungelesen je Absender, markieren beim Öffnen, Quittung", () => {
    const l = [m1, m2, m3, alt];
    expect(ungelesenJeAbsender(l, "master@josan.local")).toEqual({ "annie@josan.app": 2, "thierry@josan.app": 1 });
    const ids = zuMarkieren(l, "master@josan.local", "annie@josan.app");
    expect(ids.sort()).toEqual(["a", "d"]);
    const n = gelesenSetzen(l, "Master@josan.local", ids);
    expect(n[2]).toBe(l[2]);                           // unberührt = dasselbe Objekt
    expect(istUngelesen(n[0], "master@josan.local")).toBe(false);
    expect(gelesenVom(n[0], "master@josan.local")).toBe(true);
    expect(gelesenVom(m2, "annie@josan.app")).toBe(false);
  });
  it("Zusammenführen : neue Nachricht eines anderen bleibt, meine kommt dazu, Vermerke vereinigt", () => {
    const basis = [m1];
    const server = [m1, m3];                               // Thierry hat inzwischen geschrieben
    const meins = [...gelesenSetzen(basis, "master@josan.local", ["a"]), m2];   // ich lese a, schreibe b
    const z = nachrichtenZusammenfuehren(server, basis, meins);
    expect(z.map((m) => m.id)).toEqual(["a", "c", "b"]);
    expect(z[0].readBy.sort()).toEqual(["annie@josan.app", "master@josan.local"]);
    // gleichzeitig hat Medard « a » gelesen : beide Vermerke bleiben
    const server2 = [{ ...m1, readBy: [...m1.readBy, "medard@josan.app"] }];
    const z2 = nachrichtenZusammenfuehren(server2, basis, gelesenSetzen(basis, "master@josan.local", ["a"]));
    expect(z2[0].readBy.sort()).toEqual(["annie@josan.app", "master@josan.local", "medard@josan.app"]);
    // ausdrücklich gelöscht
    expect(nachrichtenZusammenfuehren([m1, m3], [m1, m3], [m3]).map((m) => m.id)).toEqual(["c"]);
    // ein Wechsel der Welt (Demo) : nichts wird doppelt
    expect(nachrichtenZusammenfuehren([m1], [], [m1]).map((m) => m.id)).toEqual(["a"]);
  });
});

describe("Empfehlung → Aufgabe, Glocke", () => {
  const e = nachrichtBauen({ id: "e1", von: "annie@josan.app", vonName: "Annie Kunz", an: "thierry@josan.app", art: "empfehlung",
    titel: "Wochenplan KW45 prüfen", text: "Zwei Lücken am Freitag.", bezug: { view: "plan", titel: "Einsatzplanung" }, dateiId: "f9", dateiName: "kw45.pdf" });
  it("die Aufgabe des Empfängers besteht die Prüfung der Koordination", () => {
    const t = empfehlungAlsAufgabe(e, { drole: "einsatzleiter", name: "Thierry", vonDrole: "chefin" });
    expect(todoFehler(t)).toBe(null);
    expect(t).toMatchObject({ titel: "Wochenplan KW45 prüfen", besitzerRolle: "einsatzleiter", quelle: "zugewiesen",
      zugewiesenVon: "chefin", clientRequestId: "dm-empf-e1", dateien: [{ dateiId: "f9", name: "kw45.pdf" }] });
    expect(t.beschreibung).toContain("Bezug: Einsatzplanung");
    expect(() => empfehlungAlsAufgabe({ ...e, art: undefined }, { drole: "x" })).toThrow();
    const v = aufgabeVermerkt([e], "e1", "t-1", "2026-11-03T10:00:00Z");
    expect(v[0].aufgabe).toEqual({ id: "t-1", am: "2026-11-03T10:00:00Z" });
  });
  it("die Glocke geht nur an konto:<id>, ohne den Text ; ohne Konto keine Glocke", () => {
    const g = dmGlocke(e, "k-thierry");
    expect(g).toMatchObject({ an: "konto:k-thierry", titel: "Neue Empfehlung von Annie", ziel: { dispoTeam: "annie@josan.app" } });
    expect(JSON.stringify(g)).not.toContain("Lücken");
    expect(dmGlocke(e, "")).toBe(null);
    expect(dmGlocke({ ...e, art: undefined }, "k").titel).toBe("Neue Nachricht von Annie");
  });
  it("Initialen, Vorname, Zeit", () => {
    expect(initialen("Annie Kunz")).toBe("AK");
    expect(initialen("", "leo.ln@josan.app")).toBe("LL");
    expect(vorname("", "medard@josan.app")).toBe("medard");
    expect(zeitLabel(T0 - 5 * 60000, T0)).toBe("vor 5 Min.");
    expect(zeitLabel(T0 - 10000, T0)).toBe("gerade eben");
  });
});
