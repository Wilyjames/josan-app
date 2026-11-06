// 03.11.2026 · Dispo-Team — die reine Logik : Präsenz aus dem privaten Realtime-
// Kanal (eine Person = ein Eintrag, keine Adresse im Kanal), Faden, Lesen,
// Zusammenführen, Empfehlung → Aufgabe, Glocke nur an das Konto.
import { describe, it, expect } from "vitest";
import {
  praesenzNutzlast, praesenzAusKanal, kontoIdVon, teamListe, nachrichtBauen, nachrichtFehler, faden, istUngelesen,
  ungelesenJeAbsender, zuMarkieren, gelesenSetzen, gelesenVom, nachrichtenZusammenfuehren,
  empfehlungAlsAufgabe, aufgabeVermerkt, dmGlocke, initialen, vorname, zeitLabel, kennungen, istVon,
} from "../logic.js";
import { todoFehler } from "../../koordination/logic.js";

const T0 = Date.parse("2026-11-03T09:00:00Z");
const annie = { email: "Annie@Josan.app", name: "Annie Kunz", drole: "chefin", kontoId: "k-annie" };
const thierry = { email: "thierry@josan.app", name: "Thierry", drole: "einsatzleiter", kontoId: "k-thierry" };
const profiles = { "annie@josan.app": { email: "annie@josan.app", drole: "chefin", name: "Annie Kunz" },
  "thierry@josan.app": { email: "thierry@josan.app", drole: "einsatzleiter", name: "Thierry" },
  "medard@josan.app": { email: "medard@josan.app", drole: "lohn", name: "Medard" },
  "master@josan.local": { email: "master@josan.local", drole: "master", name: "Wilfrid" } };
const seit = (ms) => new Date(T0 + ms).toISOString();

describe("Präsenz (privater Realtime-Kanal, nichts geschrieben)", () => {
  it("die Nutzlast trägt NUR Name, Schirm, seit — keine Adresse, kein Streuwert", () => {
    const n = praesenzNutzlast(annie, "plan", seit(0));
    expect(Object.keys(n).sort()).toEqual(["ansicht", "name", "seit"]);
    expect(n).toMatchObject({ name: "Annie Kunz", ansicht: "plan" });
    expect(JSON.stringify(n).toLowerCase()).not.toContain("annie@josan.app");
    // ein Name, der eine Adresse ist, geht nicht in den Kanal
    expect(praesenzNutzlast({ email: "x@y.de", name: "x@y.de" }).name).toBe("");
  });
  it("presenceState → je Person EIN Eintrag (zwei Tabs), Zuordnung über Konto, sonst über den eindeutigen Namen", () => {
    const mitKonto = { ...profiles, "thierry@josan.app": { ...profiles["thierry@josan.app"], id: "k-thierry" } };
    const state = {
      "k-annie": [praesenzNutzlast(annie, "plan", seit(5000)), praesenzNutzlast(annie, "lohn", seit(0))],   // über den Namen « Annie Kunz »
      "k-thierry": [praesenzNutzlast({ name: "T." }, "msgs", seit(7000))],                                  // über das Konto im Register
      "k-fremd": [praesenzNutzlast({ name: "Fremd" }, "x", seit(1))],                                       // keine Zuordnung
    };
    const p = praesenzAusKanal(state, mitKonto);
    expect(p.map((x) => x.email)).toEqual(["annie@josan.app", "", "thierry@josan.app"]);
    expect(p[0]).toMatchObject({ kontoId: "k-annie", sitzungen: 2, seit: seit(0) });
    expect(p[1]).toMatchObject({ kontoId: "k-fremd", name: "Fremd" });
    expect(kontoIdVon({ personen: p }, "THIERRY@josan.app")).toBe("k-thierry");
    expect(kontoIdVon({ personen: p }, "medard@josan.app")).toBe(null);
    // zwei Einträge mit demselben Namen : keine Zuordnung über den Namen
    const zwei = { a: { email: "a@x.de", name: "Alex" }, b: { email: "b@x.de", name: "alex" } };
    expect(praesenzAusKanal({ k1: [{ name: "Alex" }] }, zwei)[0].email).toBe("");
    // mein eigenes Konto kenne ich
    expect(praesenzAusKanal({ "k-ich": [{ name: "?" }] }, {}, { email: "ich@x.de", kontoId: "k-ich" })[0].email).toBe("ich@x.de");
  });
  it("teamListe : ohne mich, online zuerst (auch ohne Adresse, mit Namen), offline mit « zuletzt » (Tab), Zähler je Kollege", () => {
    const personen = praesenzAusKanal({
      "k-annie": [praesenzNutzlast(annie, "plan", seit(0))],
      "k-master": [praesenzNutzlast({ name: "Wilfrid" }, "cockpit", seit(0))],
      "k-fremd": [praesenzNutzlast({ name: "Fremd" }, "x", seit(9))],
    }, profiles, { email: "master@josan.local", kontoId: "k-master" });
    const t = teamListe({ dispoProfiles: profiles, praesenz: { personen, zuletzt: { "thierry@josan.app": T0 - 3000000 } },
      ich: "master@josan.local", ungelesen: { "thierry@josan.app": 2 } });
    expect(t.online.map((k) => k.email || k.kennung)).toEqual(["annie@josan.app", "konto:k-fremd"]);
    expect(t.online[1]).toMatchObject({ name: "Fremd", online: true });
    expect(t.offline.map((k) => k.email)).toEqual(["thierry@josan.app", "medard@josan.app"]);
    expect(t.offline[0]).toMatchObject({ zuletzt: T0 - 3000000, ungelesen: 2, online: false });
    expect(teamListe({ dispoProfiles: profiles, ich: "master@josan.local" }).online).toEqual([]);
    // ungelesen, das nur das Konto des Absenders kennt, zählt bei seiner Zeile
    const mitId = { ...profiles, "medard@josan.app": { ...profiles["medard@josan.app"], id: "k-medard" } };
    const m = teamListe({ dispoProfiles: mitId, ich: "master@josan.local", ungelesen: { "k-medard": 1, "medard@josan.app": 2 } });
    expect(m.offline.find((k) => k.email === "medard@josan.app")).toMatchObject({ id: "k-medard", ungelesen: 3 });
  });
});

describe("Adressierung über das Konto (state:dispoprofiles trägt id, 20261103140100)", () => {
  const ICH = { email: "master@josan.local", kontoId: "k-master" };
  const ANNIE = { email: "annie@josan.app", id: "k-annie" };
  const alt = nachrichtBauen({ id: "alt", von: "annie@josan.app", an: ["master@josan.local"], text: "per Adresse", ts: "2026-11-03T08:00:00Z" });
  const neu = nachrichtBauen({ id: "neu", von: ANNIE, an: [{ email: "master@josan.local", id: "k-master" }], text: "per Konto", ts: "2026-11-03T09:00:00Z" });
  const nurId = { id: "nurid", fromId: "k-annie", toIds: ["k-master"], to: [], cc: [], text: "nur Konto", ts: "2026-11-03T10:00:00Z", readBy: ["k-annie"] };
  it("eine neue Nachricht trägt Konto UND Adresse (der Showroom liest die Adresse)", () => {
    expect(neu).toMatchObject({ from: "annie@josan.app", fromId: "k-annie", to: ["master@josan.local"], toIds: ["k-master"] });
    expect(neu.readBy).toEqual(["annie@josan.app", "k-annie"]);
    expect(kennungen(ICH)).toEqual(["k-master", "master@josan.local"]);
    expect(istVon(nurId, ANNIE)).toBe(true);
    expect(istVon(alt, ANNIE)).toBe(true);
  });
  it("EIN Faden zeigt beide : per Adresse und per Konto (auch nur per Konto)", () => {
    expect(faden([nurId, neu, alt], ICH, ANNIE).map((m) => m.id)).toEqual(["alt", "neu", "nurid"]);
    expect(faden([nurId, neu, alt], "master@josan.local", "annie@josan.app").map((m) => m.id)).toEqual(["alt", "neu"]);
  });
  it("ungelesen, zu markieren, gelesen-Vermerk und Quittung über beide Kennungen", () => {
    expect(ungelesenJeAbsender([alt, neu, nurId], ICH)).toEqual({ "annie@josan.app": 2, "k-annie": 1 });
    expect(zuMarkieren([alt, neu, nurId], ICH, ANNIE)).toEqual(["alt", "neu", "nurid"]);
    const g = gelesenSetzen([alt, neu, nurId], ICH, ["alt", "nurid"]);
    expect(g[0].readBy).toEqual(["annie@josan.app", "master@josan.local", "k-master"]);
    expect(g[1]).toBe(neu);
    expect(ungelesenJeAbsender(g, ICH)).toEqual({ "annie@josan.app": 1 });
    expect(gelesenVom(g[2], { email: "master@josan.local", id: "k-master" })).toBe(true);
    expect(gelesenVom(nurId, { email: "x@y.de", id: "k-annie" })).toBe(true);   // nur das Konto steht da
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
    expect(g).toMatchObject({ an: "konto:k-thierry", titel: "Neue Empfehlung von Annie Kunz", ziel: { dispoTeam: "annie@josan.app" } });   // 06.11 (P2C MJ1) : der volle Name
    expect(JSON.stringify(g)).not.toContain("Lücken");
    expect(dmGlocke(e, "")).toBe(null);
    expect(dmGlocke({ ...e, art: undefined }, "k").titel).toBe("Neue Nachricht von Annie Kunz");
  });
  it("Initialen, Vorname, Zeit", () => {
    expect(initialen("Annie Kunz")).toBe("AK");
    expect(initialen("", "leo.ln@josan.app")).toBe("LL");
    expect(vorname("", "medard@example.test")).toBe("Medard");   // 06.11.2026 : nameAusEmail, jamais la partie brute de l'e-mail
    expect(zeitLabel(T0 - 5 * 60000, T0)).toBe("vor 5 Min.");
    expect(zeitLabel(T0 - 10000, T0)).toBe("gerade eben");
  });
});
