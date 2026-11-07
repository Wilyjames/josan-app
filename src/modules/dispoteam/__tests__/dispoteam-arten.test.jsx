// ============================================================
//  06.11.2026 · DISPO-TEAM — SECHS ARTEN STATT ZWEI.
//  Inhaber (06.11) : « il doit y avoir plus d'options, pas seulement
//  Empfehlung » ; « seuls la Geschäftsführung, le Teamleiter et l'Admin
//  peuvent DONNER une Aufgabe ». Rot auf c8c924263, grün hier.
//  Alle Namen und Adressen sind ERFUNDEN (example.test).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { todoFehler } from "../../koordination/logic.js";
import { einladungRuht } from "../../notifications/components/PushEinladung.jsx";
import { dispoNachrichtenRepository } from "../repository.js";
import DispoTeamPanel from "../components/DispoTeamPanel.jsx";
import {
  NACHRICHTEN_KEY, nachrichtBauen, anzeigeArt, aufgabeGueltig, composerArten, nachrichtAlsAufgabe, faden, istUngelesen,
  ungelesenJeAbsender, antwortSetzen, verweisAufloesen, verweisKandidaten, teamGruppen, teamListe, dmGlocke, AUFGABE_GEBER,
} from "../logic.js";
import { praesenzLeeren } from "../praesenzSpeicher.js";

const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const P = {
  tl: { email: "tom.leiter@example.test", name: "Tom Leiter", drole: "teamleiter", id: "k-tom" },
  lo: { email: "lea.lohn@example.test", name: "Lea Lohn", drole: "lohn", id: "k-lea" },
  ei: { email: "eva.einsatz@example.test", name: "Eva Einsatz", drole: "einsatzleiter", id: "k-eva" },
};
const TOM = { email: "tom.leiter@example.test", name: "Tom Leiter", drole: "teamleiter", kontoId: "k-tom" };
const LEA = { email: "lea.lohn@example.test", name: "Lea Lohn", drole: "lohn", kontoId: "k-lea" };
const EVA = { email: "eva.einsatz@example.test", name: "Eva Einsatz", drole: "einsatzleiter", kontoId: "k-eva" };
const anEva = [{ email: EVA.email, id: "k-eva" }];
const T0 = Date.parse("2026-11-06T10:00:00Z");
const DATA = {
  weeks: [{ tag: "2026-11-02", monday: "2026-11-02T00:00:00.000Z", blocks: [{ titles: ["Bahnhof Musterstadt", "Bahnhof Musterstadt", "", "", "", "", ""], days: [] }] }],
  stammdaten: { mitarbeiter: [{ id: "m-1", name: "Max Beispiel" }] },
};
const panel = (ich, msgs, start, extra = {}) => mal(<DispoTeamPanel ich={ich} dispoProfiles={P} dispoMsgs={msgs} praesenz={{}} start={start} onListe={() => {}} onClose={() => {}} data={DATA} {...extra} />);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Tom Leiter", rolle: "Teamleiter", drole: "teamleiter" });
  praesenzLeeren();
});

describe("die sechs Arten — je ein Banc", () => {
  it("Nachricht : wie bisher", () => {
    const m = nachrichtBauen({ von: TOM, an: anEva, text: "Hallo" });
    expect(m.art).toBeUndefined();
    expect(anzeigeArt(m, P)).toBe("nachricht");
  });

  it("Frage : Ja/Nein vorgegeben, bis zu vier eigene, eine Antwort, änderbar bis gesehen", () => {
    const f = nachrichtBauen({ id: "f1", von: TOM, an: anEva, art: "frage", text: "Kommst du morgen?" });
    expect(f.antworten).toEqual(["Ja", "Nein"]);
    expect(nachrichtBauen({ von: TOM, an: anEva, art: "frage", text: "?", antworten: ["A", "B", "C", "D", "E"] }).antworten).toEqual(["A", "B", "C", "D"]);
    let l = antwortSetzen([f], "f1", "Ja", EVA, "2026-11-06T15:42:00Z");
    expect(l[0].antwort).toMatchObject({ wert: "Ja", von: EVA.email });
    expect(antwortSetzen([f], "f1", "Ja", TOM)[0].antwort).toBeUndefined();   // der Fragende antwortet nicht sich selbst
    expect(ungelesenJeAbsender(l, TOM)[EVA.email]).toBe(1);                    // die Antwort kommt beim Fragenden als Ungelesenes an
    l = antwortSetzen(l, "f1", "Nein", EVA);
    expect(l[0].antwort.wert).toBe("Nein");
    const gesehen = [{ ...l[0], antwort: { ...l[0].antwort, gesehen: "x" } }];
    expect(antwortSetzen(gesehen, "f1", "Ja", EVA)[0].antwort.wert).toBe("Nein");
    expect(ungelesenJeAbsender(gesehen, TOM)[EVA.email]).toBeUndefined();
    const h = panel(TOM, [{ ...l[0], antwort: { wert: "Ja", am: "2026-11-06T15:42:00", von: EVA.email } }], EVA.email);
    expect(h).toContain("Ja · 15:42");
  });

  it("Aufgabe : ein Teamleiter gibt sie — derselbe Weg wie die Empfehlung (koordinationRepository), offen → erledigt", async () => {
    const { nachricht } = await dispoNachrichtenRepository.senden({ id: "a1", von: TOM, vonName: "Tom Leiter", an: anEva, art: "aufgabe", titel: "Tor 3 prüfen", faellig: "2026-11-07T09:00" });
    expect(nachricht.text).toBe("Tor 3 prüfen");   // ein alter Leser zeigt den Titel
    expect(aufgabeGueltig(nachricht, P)).toBe(true);
    setVerlaufAkteur({ name: "Eva Einsatz", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    const auftrag = nachrichtAlsAufgabe(nachricht, { drole: "einsatzleiter", name: "Eva Einsatz", vonDrole: "teamleiter", dispoProfiles: P });
    expect(todoFehler(auftrag)).toBe(null);
    expect(auftrag.prioritaet).toBe("wichtig");
    expect(nachrichtAlsAufgabe({ ...nachricht, dringend: true }, { drole: "einsatzleiter", dispoProfiles: P }).prioritaet).toBe("kritisch");
    const t = await koordinationRepository.todoSpeichern(auftrag);
    expect((await koordinationRepository.uebersicht()).todos.filter((x) => x.clientRequestId === "dm-aufg-a1")).toHaveLength(1);
    let r = await dispoNachrichtenRepository.aufgabeVermerken("a1", t.id);
    expect(r.liste.find((m) => m.id === "a1").aufgabe).toMatchObject({ id: t.id, status: "offen" });
    r = await dispoNachrichtenRepository.aufgabeErledigt("a1", EVA);   // 06.11 (P2C mn10) : nur Empfänger oder Geber
    expect(r.liste.find((m) => m.id === "a1").aufgabe.status).toBe("erledigt");
    expect(panel(TOM, r.liste, EVA.email)).toContain("erledigt");
  });

  it("Empfehlung : wie bisher, « als Aufgabe übernehmen » bleibt allen offen (auch Lohn)", () => {
    const e = nachrichtBauen({ id: "e1", von: LEA, an: anEva, art: "empfehlung", titel: "Plan prüfen", text: "x" });
    expect(anzeigeArt(e, P)).toBe("empfehlung");
    expect(panel(EVA, [e], LEA.email)).toContain("Als Aufgabe übernehmen");
  });

  it("Verweis : Kandidaten nur aus geladenen Daten ; die Karte öffnet das Ziel ; ein gelöschtes Objekt : « nicht mehr vorhanden », ohne Absturz", () => {
    const k = verweisKandidaten({ data: DATA }, "musterstadt");
    expect(k.map((x) => x.typ)).toEqual(["baustelle", "schicht", "schicht"]);
    expect(verweisKandidaten({ data: DATA }, "max")[0]).toMatchObject({ typ: "mitarbeiter", id: "m-1" });
    const da = verweisAufloesen(k[0], { data: DATA });
    expect(da).toMatchObject({ da: true, ziel: { view: "plan", objekt: { art: "kasten", bi: 0 } } });
    const weg = verweisAufloesen({ typ: "mitarbeiter", id: "m-9", label: "Alt Mann" }, { data: DATA });
    expect(weg).toMatchObject({ da: false, ziel: null });
    expect(verweisAufloesen({ typ: "baustelle", id: "2026-11-02|7", tag: "2026-11-02", bi: 7, label: "Abgebaut" }, { data: DATA }).da).toBe(false);
    expect(verweisAufloesen({ typ: "schicht", id: "2026-11-02|0|4", tag: "2026-11-02", bi: 0, tagIdx: 4, label: "Fr" }, { data: DATA }).da).toBe(false);
    expect(verweisAufloesen({ typ: "fahrzeug", id: "f1", label: "MZ-AB 1" }, {}).da).toBe(null);   // nicht geladen : man weiß es nicht
    const m = nachrichtBauen({ id: "v1", von: TOM, an: anEva, art: "verweis", verweis: { typ: "mitarbeiter", id: "m-9", label: "Alt Mann" } });
    expect(m.text).toBe("Verweis: Alt Mann");
    const h = panel(EVA, [m, nachrichtBauen({ id: "v2", von: TOM, an: anEva, art: "verweis", verweis: k[0] })], TOM.email);
    expect(h).toContain("nicht mehr vorhanden");
    expect(h).toContain('data-anker="dispoteam.verweis.baustelle"');
  });

  it("Erinnerung : vor sichtbarAb unsichtbar und nicht ungelesen ; danach sichtbar und ungelesen ; der Absender sieht « geplant für »", () => {
    const m = nachrichtBauen({ id: "r1", von: TOM, an: anEva, art: "erinnerung", text: "Zählerstand", sichtbarAb: "2026-11-06T12:00:00Z" });
    expect(faden([m], EVA, TOM, T0)).toHaveLength(0);
    expect(istUngelesen(m, EVA, T0)).toBe(false);
    expect(faden([m], TOM, EVA, T0)).toHaveLength(1);
    const nach = Date.parse("2026-11-06T12:01:00Z");
    expect(faden([m], EVA, TOM, nach)).toHaveLength(1);
    expect(istUngelesen(m, EVA, nach)).toBe(true);
    // für mich selbst, im Faden eines Kollegen
    const s = nachrichtBauen({ id: "r2", von: TOM, an: [{ email: TOM.email, id: "k-tom" }], art: "erinnerung", text: "Eva anrufen", sichtbarAb: "2026-11-06T12:00:00Z", kontext: EVA.email });
    expect(faden([s], TOM, EVA, T0)).toHaveLength(1);
    expect(istUngelesen(s, TOM, T0)).toBe(false);
    expect(istUngelesen(s, TOM, nach)).toBe(true);
    expect(ungelesenJeAbsender([s], TOM, nach)[EVA.email]).toBe(1);
    const zukunft = nachrichtBauen({ id: "r3", von: TOM, an: anEva, art: "erinnerung", text: "x", sichtbarAb: new Date(Date.now() + 864e5).toISOString() });
    const h = panel(TOM, [zukunft], EVA.email);
    expect(h).toContain("geplant für");
    expect(h).toContain("Erinnerung absagen");
    expect(panel(EVA, [zukunft], TOM.email)).not.toContain('data-anker="dispoteam.nachricht.r3"');
  });

  it("Erinnerung (Teil C) : die Glocke ist sofort beim Server geplant (sichtbarAb), in der Glocke erst zur Zeit ; absagen zieht sie zurück", async () => {
    const zukunft = new Date(Date.now() + 864e5).toISOString();
    const r = await dispoNachrichtenRepository.senden({ id: "r4", von: TOM, an: anEva, art: "erinnerung", text: "x", sichtbarAb: zukunft });
    expect(r.glocke).toBe(true);
    const roh = (await notificationsRepository.meldungenVomTyp(["dispo_nachricht"])).find((n) => n.id === "dm:r4:konto:k-eva");
    expect(roh).toMatchObject({ sichtbarAb: zukunft, titel: "Erinnerung von Tom Leiter" });   // 06.11 (P2C MJ1) : der volle Name
    const beiEva = () => notificationsRepository.list({ art: "dispo", drole: "einsatzleiter", kontoId: "k-eva" });
    expect((await beiEva()).some((n) => n.id === "dm:r4:konto:k-eva")).toBe(false);   // vor der Zeit : nicht in der Glocke
    expect((await dispoNachrichtenRepository.erinnerungAbsagen("r4", EVA)).gesetzt).toBe(false);
    const a = await dispoNachrichtenRepository.erinnerungAbsagen("r4", TOM);
    expect(a.gesetzt).toBe(true);
    expect((await sGet(NACHRICHTEN_KEY, [])).some((m) => m.id === "r4")).toBe(false);
    expect((await notificationsRepository.meldungenVomTyp(["dispo_nachricht"])).some((n) => n.id === "dm:r4:konto:k-eva")).toBe(false);
  });

  it("Erinnerung (Teil C) : nach der Zeit erscheint die Glocke", async () => {
    const r = await dispoNachrichtenRepository.senden({ id: "r5", von: TOM, an: anEva, art: "erinnerung", text: "x", sichtbarAb: new Date(Date.now() - 60000).toISOString() });
    expect(r.glocke).toBe(true);
    const l = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter", kontoId: "k-eva" });
    expect(l.some((n) => n.id === "dm:r5:konto:k-eva")).toBe(true);
  });
});

describe("Aufgabe : nur Geschäftsführung, Teamleiter, Administrator", () => {
  it("die eine Liste", () => {
    expect([...AUFGABE_GEBER].sort()).toEqual(["chefin", "master", "teamleiter"]);
    expect(composerArten("teamleiter")).toContain("aufgabe");
    expect(composerArten("lohn")).not.toContain("aufgabe");
    expect(composerArten("lohn")).toHaveLength(5);
  });

  it("ein Lohn-Profil sieht den Knopf « Aufgabe » nicht ; ein Teamleiter sieht ihn", () => {
    expect(panel(LEA, [], EVA.email)).not.toContain('data-anker="dispoteam.art.aufgabe"');
    expect(panel(LEA, [], EVA.email)).toContain('data-anker="dispoteam.art.verweis"');
    expect(panel(TOM, [], EVA.email)).toContain('data-anker="dispoteam.art.aufgabe"');
  });

  it("eine von Lohn GEFÄLSCHTE Aufgabe : als Nachricht gezeigt, keine Checkbox, keine Aufgabe, im Verlauf « aufgabe_abgelehnt »", async () => {
    const forged = { id: "x1", from: LEA.email, fromId: "k-lea", to: [EVA.email], toIds: ["k-eva"], art: "aufgabe", titel: "Gefälscht", text: "Gefälscht", ts: "2026-11-06T09:00:00Z", readBy: [] };
    expect(aufgabeGueltig(forged, P)).toBe(false);
    expect(anzeigeArt(forged, P)).toBe("nachricht");
    expect(() => nachrichtAlsAufgabe(forged, { drole: "einsatzleiter", dispoProfiles: P })).toThrow();
    const h = panel(EVA, [forged], LEA.email);
    expect(h).toContain("Gefälscht");
    expect(h).not.toContain('type="checkbox" disabled=""');
    expect(h).toContain('data-art="nachricht"');
    await dispoNachrichtenRepository.aufgabeAbgelehnt("x1");
    await new Promise((r) => setTimeout(r, 0));
    const spur = JSON.stringify(MEM);
    expect(spur).toContain("aufgabe_abgelehnt");
  });
});

describe("Verträglichkeit", () => {
  it("ein alter Eintrag (ohne neue Felder) zeigt sich wie vorher ; eine unbekannte Art zeigt ihren Text", () => {
    const alt = { id: "o1", from: TOM.email, to: [EVA.email], cc: [], text: "alt (Showroom)", ts: "2026-11-02T10:00:00Z", readBy: [] };
    const fremd = { ...alt, id: "o2", art: "umfrage2027", text: "aus der Zukunft" };
    expect(anzeigeArt(alt, P)).toBe("nachricht");
    expect(anzeigeArt(fremd, P)).toBe("nachricht");
    const h = panel(EVA, [alt, fremd], TOM.email);
    expect(h).toContain("alt (Showroom)");
    expect(h).toContain("aus der Zukunft");
    expect((h.match(/data-art="nachricht"/g) || []).length).toBe(2);
  });

  it("jeder neue Typ trägt einen Text — ein älterer Client zeigt mindestens ihn", () => {
    for (const e of [
      { art: "frage", text: "Frage?" }, { art: "aufgabe", titel: "T" }, { art: "verweis", verweis: { typ: "mitarbeiter", id: "m-1", label: "Max" } },
      { art: "erinnerung", text: "R", sichtbarAb: "2026-11-07T08:00:00Z" },
    ]) expect(nachrichtBauen({ von: TOM, an: anEva, ...e }).text).toBeTruthy();
  });
});

describe("Dringend", () => {
  it("eine ungelesene dringende Nachricht hebt die Zeile an den Kopf der Gespräche ; die Blase trägt die Marke", () => {
    const team = teamListe({ dispoProfiles: P, praesenz: {}, ich: EVA.email });
    const msgs = [
      { id: "d1", from: LEA.email, to: [EVA.email], text: "älter, dringend", ts: "2026-11-06T08:00:00Z", readBy: [], dringend: true },
      { id: "d2", from: TOM.email, to: [EVA.email], text: "neuer", ts: "2026-11-06T09:00:00Z", readBy: [] },
    ];
    expect(teamGruppen({ team, msgs, ich: EVA }).gespraeche.map((k) => k.email)).toEqual([LEA.email, TOM.email]);
    expect(teamGruppen({ team, msgs: msgs.map((m) => ({ ...m, dringend: false })), ich: EVA }).gespraeche.map((k) => k.email)).toEqual([TOM.email, LEA.email]);
    expect(panel(EVA, msgs, LEA.email)).toContain("dt-blase dt-dringend");
  });
});

describe("A · Push : jede Art erzeugt eine dispo_nachricht, kurzer Titel, Dringend = kritisch", () => {
  it("die Titel", () => {
    const basis = { id: "n", from: TOM.email, fromName: "Tom Leiter" };
    const titel = (art, opt) => dmGlocke({ ...basis, art }, "k-eva", opt).titel;
    expect(titel(undefined)).toBe("Neue Nachricht von Tom Leiter");
    expect(titel("frage")).toBe("Neue Frage von Tom Leiter");
    expect(titel("aufgabe")).toBe("Neue Aufgabe von Tom Leiter");
    expect(titel("empfehlung")).toBe("Neue Empfehlung von Tom Leiter");
    expect(titel("verweis")).toBe("Neuer Verweis von Tom Leiter");
    expect(titel("erinnerung")).toBe("Erinnerung von Tom Leiter");
    expect(titel("frage", { art: "antwort", wer: "Eva" })).toBe("Antwort von Eva");
    expect(titel("umfrage2027")).toBe("Neue Nachricht von Tom Leiter");
    const n = dmGlocke({ ...basis, art: "frage", text: "geheim", dringend: true }, "k-eva");
    expect(n).toMatchObject({ typ: "dispo_nachricht", an: "konto:k-eva", prioritaet: "kritisch" });
    expect(JSON.stringify(n)).not.toContain("geheim");
    expect(dmGlocke(basis, "k-eva").prioritaet).toBe("wichtig");
  });

  it("die Antwort klingelt beim Fragenden ; der Verlauf nennt die Art, nie den Text", async () => {
    await dispoNachrichtenRepository.senden({ id: "f9", von: TOM, vonName: "Tom Leiter", an: anEva, art: "frage", text: "Geheime Frage?" });
    const r = await dispoNachrichtenRepository.antworten("f9", "Ja", { email: EVA.email, id: "k-eva", name: "Eva Einsatz" });
    expect(r.gesetzt).toBe(true);
    const glocken = await notificationsRepository.list({ art: "dispo", drole: "teamleiter", kontoId: "k-tom" });
    expect(JSON.stringify(glocken)).toContain("Antwort von Eva");
    await new Promise((x) => setTimeout(x, 0));
    const spur = JSON.stringify(Object.entries(MEM).filter(([k]) => /eventlog|verlauf/i.test(k)));
    expect(spur).toContain("dispo_nachricht_gesendet");
    expect(spur).toContain("dispo_frage_beantwortet");
    expect(spur).not.toContain("Geheime Frage");
  });
});

describe("B · die Einladung im Fenster ruht 7 Tage", () => {
  it("eigener Schlüssel, eigene Ruhe", () => {
    const key = "josan.push.dispoteam.spaeter";
    const vorher = globalThis.window;
    const speicher = new Map();
    globalThis.window = { localStorage: { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) } };
    window.localStorage.setItem(key, String(T0));
    expect(einladungRuht(T0 + 6 * 864e5, key, 7)).toBe(true);
    expect(einladungRuht(T0 + 8 * 864e5, key, 7)).toBe(false);
    globalThis.window = vorher;
  });
});
