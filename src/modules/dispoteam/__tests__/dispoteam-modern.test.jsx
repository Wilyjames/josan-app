// ============================================================
//  06.11.2026 · DISPO-TEAM — TEIL 4 : « une messagerie moderne » (Inhaber).
//  Rot auf 6e4e87ca9 (modern.js, Haken, Reaktionen, Status fehlen), grün danach.
//  4.1 Haken · 4.2 aktiv/abwesend · 4.3 Status · 4.4 Emojis/Reaktionen ·
//  4.5 schreibt…, Zitat, Tage, kein Bearbeiten/Löschen.
//  Alle Namen und Adressen sind ERFUNDEN (example.test).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { dispoNachrichtenRepository, REAKTION_GLOCKE } from "../nachrichtenRepository.js";
import DispoTeamPanel from "../components/DispoTeamPanel.jsx";
import { Haken } from "../components/Moderne.jsx";
import { NACHRICHTEN_KEY, nachrichtBauen, nachrichtenZusammenfuehren, praesenzNutzlast, praesenzAusKanal, teamListe, gelesenSetzen } from "../logic.js";
import {
  zuzustellen, zugestelltSetzen, hakenStand, quittungText, aktivZustand, anwesenheit, AKTIV_GRENZE_MS,
  statusBauen, statusGueltig, statusSetzen, statusVon, STATUS_MAX, STATUS_SCHNELL, reaktionUmschalten, reaktionenListe,
  neueReaktionen, reaktionGlocke, nurEmojis, offeneReaktionen, reaktionsMarken, statusSpeichern, tagTrenner, mitTagen, zitatBauen, schreibtGerade, SCHREIBT_TAKT_MS, SCHREIBT_AUS_MS,
} from "../modern.js";
import { EMOJIS, emojiSuche, EMOJI_GRUPPEN } from "../emojiTabelle.js";
import { schreibtMelden, schreibtSenderSetzen, schreibtEmpfangen, schreibtJetzt, praesenzLeeren } from "../praesenzSpeicher.js";

const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const L = (h, m, tag = 6) => new Date(2026, 10, tag, h, m).toISOString();   // lokale Uhrzeit
const IDA = { email: "ida@example.test", id: "k-ida" };
const BEN = { email: "ben@example.test", id: "k-ben" };
const an = (id, von, nach, extra = {}) => ({ id, from: von.email, fromId: von.id, to: [nach.email], toIds: [nach.id], text: "x " + id, ts: L(9, 0), readBy: [von.id, von.email], ...extra });

let schreibungen = 0;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Ida", rolle: "Disposition", drole: "einsatzleiter" });
  praesenzLeeren();
  schreibungen = 0;
  let wert;
  Object.defineProperty(MEM, NACHRICHTEN_KEY, { configurable: true, enumerable: true, get: () => wert, set: (v) => { schreibungen += 1; wert = v; } });
});

// ------------------------------------------------------------
describe("4.1 · Haken : einer, zwei graue, zwei blaue, Uhr, « ! »", () => {
  it("ein grauer, solange kein Gerät des Empfängers sie hat ; zwei graue nach der Zustellung ; blau gelesen", () => {
    const m = an("a", IDA, BEN);
    expect(hakenStand(m, BEN)).toBe("gesendet");
    const [z] = zugestelltSetzen([m], BEN, ["a"], L(15, 42));
    expect(hakenStand(z, BEN)).toBe("zugestellt");
    const [g] = gelesenSetzen([z], BEN, ["a"], L(15, 44));
    expect(hakenStand(g, BEN)).toBe("gelesen");
    expect(quittungText(g, BEN)).toBe("Zugestellt 15:42 · Gelesen 15:44");
  });
  it("alte Nachrichten ohne zugestellt : ein Haken — oder zwei blaue, wenn gelesen", () => {
    expect(hakenStand({ id: "alt", from: IDA.email, to: [BEN.email], readBy: [IDA.email] }, BEN)).toBe("gesendet");
    expect(hakenStand({ id: "alt", from: IDA.email, to: [BEN.email], readBy: [IDA.email, BEN.email] }, BEN)).toBe("gelesen");
  });
  it("Uhr in der Warteschlange, « ! » und « erneut senden » beim Fehler", () => {
    const m = an("a", IDA, BEN);
    expect(mal(<Haken m={m} kollege={BEN} lokal="wartet" />)).toContain('data-haken="wartet"');
    const f = mal(<Haken m={m} kollege={BEN} lokal="fehler" />);
    expect(f).toContain('data-haken="fehler"');
    expect(f).toContain("erneut senden");
    expect(mal(<Haken m={zugestelltSetzen([m], BEN, ["a"])[0]} kollege={BEN} />)).toContain('data-haken="zugestellt"');
  });
  it("zuzustellen : nur an mich, nicht von mir, ohne meinen Vermerk — und danach nichts mehr", () => {
    // « 5 » : eine Notiz an mich selbst — von mir, also nichts zuzustellen.
    const l = [an("1", BEN, IDA), an("2", IDA, BEN), an("3", BEN, IDA), an("4", BEN, { email: "cy@example.test", id: "k-cy" }), an("5", IDA, IDA)];
    expect(zuzustellen(l, IDA)).toEqual(["1", "3"]);
    const z = zugestelltSetzen(l, IDA, ["1", "3"], L(10, 0));
    expect(z[1]).toBe(l[1]);   // die anderen bleiben dieselben Objekte
    expect(z[0].zugestellt).toEqual({ "k-ida": L(10, 0) });
    expect(zuzustellen(z, IDA)).toEqual([]);
  });
  it("der EMPFÄNGER schreibt EINMAL für alle neuen Nachrichten — und gar nicht, wenn nichts neu ist", async () => {
    await sSet(NACHRICHTEN_KEY, [an("1", BEN, IDA), an("2", BEN, IDA), an("3", BEN, IDA)]);
    schreibungen = 0;
    const r = await dispoNachrichtenRepository.zustellen(IDA, L(11, 0));
    expect(r.zahl).toBe(3);
    expect(schreibungen).toBe(1);
    expect((await sGet(NACHRICHTEN_KEY, [])).every((m) => m.zugestellt["k-ida"] === L(11, 0))).toBe(true);
    await dispoNachrichtenRepository.zustellen(IDA);
    expect(schreibungen).toBe(1);
  });
  it("zugestellt und eine Reaktion gleichzeitig von zwei Geräten : beide bleiben (Feld für Feld)", async () => {
    const m = an("a", BEN, IDA);
    await sSet(NACHRICHTEN_KEY, [m]);
    await Promise.all([
      dispoNachrichtenRepository.zustellen(IDA, L(12, 0)),
      dispoNachrichtenRepository.reagieren("a", "👍", { email: "ben@example.test", id: "k-ben" }),
    ]);
    const [x] = await sGet(NACHRICHTEN_KEY, []);
    expect(x.zugestellt).toEqual({ "k-ida": L(12, 0) });
    expect(x.reaktionen).toEqual({ "👍": ["k-ben"] });
    // Ein altes Bild ohne zugestellt überschreibt den Vermerk nicht.
    const zus = nachrichtenZusammenfuehren([x], [m], [{ ...m, text: m.text }]);
    expect(zus[0].zugestellt).toEqual({ "k-ida": L(12, 0) });
  });
});

// ------------------------------------------------------------
describe("4.2 · aktiv / abwesend / offline über den bestehenden Kanal", () => {
  it("aktiv : sichtbar und eine Geste < 5 min ; abwesend : 5 min ohne Geste oder Tab verborgen", () => {
    expect(aktivZustand({ sichtbar: true, letzte: 0, jetzt: AKTIV_GRENZE_MS - 1 })).toBe("aktiv");
    expect(aktivZustand({ sichtbar: true, letzte: 0, jetzt: AKTIV_GRENZE_MS })).toBe("abwesend");
    expect(aktivZustand({ sichtbar: false, letzte: 0, jetzt: 1 })).toBe("abwesend");
  });
  it("die Nutzlast trägt den Zustand nur, wenn abwesend — kein neuer Kanal, keine Adresse", () => {
    expect(praesenzNutzlast({ name: "Ida" }, "plan", "s")).toEqual({ name: "Ida", ansicht: "plan", seit: "s" });
    expect(praesenzNutzlast({ name: "Ida" }, "plan", "s", { zustand: "abwesend", abwesendSeit: L(15, 10) }))
      .toEqual({ name: "Ida", ansicht: "plan", seit: "s", zustand: "abwesend", abwesendSeit: L(15, 10) });
  });
  it("zwei Sitzungen : eine aktiv → aktiv ; beide abwesend → abwesend seit der jüngsten", () => {
    const P = { b: { email: "ben@example.test", id: "k-ben", name: "Ben" } };
    const eins = praesenzAusKanal({ "k-ben": [{ name: "Ben", zustand: "abwesend", abwesendSeit: L(15, 0) }, { name: "Ben" }] }, P);
    expect(eins[0].zustand).toBe("aktiv");
    const zwei = praesenzAusKanal({ "k-ben": [{ name: "Ben", zustand: "abwesend", abwesendSeit: L(15, 0) }, { name: "Ben", zustand: "abwesend", abwesendSeit: L(15, 10) }] }, P);
    expect(zwei[0]).toMatchObject({ zustand: "abwesend", abwesendSeit: L(15, 10) });
    const t = teamListe({ dispoProfiles: P, praesenz: { personen: zwei }, ich: "ida@example.test" });
    expect(anwesenheit(t.online[0]).text).toBe("abwesend seit 15:10");
  });
  it("der Kopf : « aktiv », « abwesend seit 15:10 », « zuletzt heute 12:45 »", () => {
    const jetzt = Date.parse(L(16, 0));
    expect(anwesenheit({ online: true, zustand: "aktiv" }, jetzt)).toEqual({ stufe: "aktiv", text: "aktiv" });
    expect(anwesenheit({ online: true, zustand: "abwesend", abwesendSeit: L(15, 10) }, jetzt)).toEqual({ stufe: "abwesend", text: "abwesend seit 15:10" });
    expect(anwesenheit({ online: false, zuletzt: Date.parse(L(12, 45)) }, jetzt)).toEqual({ stufe: "offline", text: "zuletzt heute 12:45" });
  });
});

// ------------------------------------------------------------
describe("4.3 · Status-Text : 80 Zeichen, ein Emoji, eine Dauer, nur mein Eintrag", () => {
  const jetzt = Date.parse(L(10, 0));
  it("Dauer : 1 Stunde, heute, bis ich es ändere ; abgelaufen = weg, ohne Schreibung", () => {
    const s1 = statusBauen({ text: "Im Termin", emoji: "📅", dauer: "stunde" }, jetzt);
    expect(Date.parse(s1.bis) - jetzt).toBe(3600000);
    expect(statusGueltig(s1, jetzt + 3599999)).toMatchObject({ text: "Im Termin" });
    expect(statusGueltig(s1, jetzt + 3600000)).toBe(null);
    expect(new Date(statusBauen({ text: "x", dauer: "heute" }, jetzt).bis).getHours()).toBe(23);
    expect(statusBauen({ text: "x", dauer: "offen" }, jetzt).bis).toBe(null);
    expect(statusBauen({ text: "a".repeat(200) }, jetzt).text).toHaveLength(STATUS_MAX);
    expect(STATUS_SCHNELL.map((s) => s.text)).toEqual(["Im Termin", "Auf Baustelle", "Pause", "Krank", "Urlaub"]);
  });
  it("niemand setzt den Status eines anderen : nur MEIN Eintrag ändert sich", () => {
    const P = { ida: { email: "ida@example.test", name: "Ida" }, ben: { email: "ben@example.test", name: "Ben", status: { text: "Pause" } } };
    const neu = statusSetzen(P, { email: "ida@example.test" }, { text: "Krank", emoji: "🤒", bis: null });
    expect(neu.ben).toBe(P.ben);
    expect(neu.ida.status.text).toBe("Krank");
    expect(statusSetzen(P, { email: "fremd@example.test" }, { text: "x" })).toBe(P);
    expect(statusSetzen(neu, { email: "ida@example.test" }, null).ida).not.toHaveProperty("status");
    expect(statusVon(neu, { email: "ben@example.test" })).toMatchObject({ text: "Pause" });
  });
  it("statusSpeichern : der Status eines anderen wird abgewiesen, BEVOR geschrieben wird", () => {
    const P = { ida: { email: "ida@example.test" }, ben: { email: "ben@example.test" } };
    const schreiben = vi.fn(() => true);
    expect(() => statusSpeichern({ dispoProfiles: P, ich: { email: "ida@example.test" }, fuer: { email: "ben@example.test" }, status: { text: "x" }, schreiben })).toThrow("Nur der eigene Status");
    expect(() => statusSpeichern({ dispoProfiles: P, ich: { email: "zoe@example.test" }, fuer: { email: "zoe@example.test" }, status: { text: "x" }, schreiben })).toThrow();
    expect(schreiben).not.toHaveBeenCalled();
    statusSpeichern({ dispoProfiles: P, ich: { email: "ida@example.test" }, fuer: { email: "ida@example.test" }, status: { text: "Pause" }, schreiben });
    const [neu] = schreiben.mock.calls[0];
    expect(neu.ben).toBe(P.ben);
    expect(neu.ida.status.text).toBe("Pause");
  });
  it("Liste und Kopf zeigen den Status ; ein abgelaufener erscheint nicht", () => {
    const P = {
      ida: { email: "ida@example.test", name: "Ida Ich", drole: "einsatzleiter", id: "k-ida" },
      ben: { email: "ben@example.test", name: "Ben Bau", drole: "verwaltung", id: "k-ben", status: { text: "Auf Baustelle", emoji: "🏗️", bis: null } },
      cy: { email: "cy@example.test", name: "Cy Alt", drole: "verwaltung", id: "k-cy", status: { text: "Abgelaufen", bis: L(1, 0, 1) } },
    };
    const html = mal(<DispoTeamPanel ich={{ ...IDA, kontoId: "k-ida", name: "Ida Ich", drole: "einsatzleiter" }} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} start="ben@example.test" konten={null} />);
    expect(html.split(">🏗️ Auf Baustelle<").length - 1).toBe(2);   // in der Liste UND im Kopf
    expect(html).not.toContain("Abgelaufen");
  });
});

// ------------------------------------------------------------
describe("4.4 · Emojis und Reaktionen", () => {
  it("die lokale Tabelle : ~300 Emojis, acht Gruppen, Suche auf Deutsch", () => {
    expect(EMOJIS.length).toBeGreaterThanOrEqual(280);
    expect(EMOJI_GRUPPEN).toHaveLength(8);
    expect(emojiSuche("daumen").map((x) => x.e)).toContain("👍");
    expect(emojiSuche("baustelle").map((x) => x.e)).toContain("🏗️");
    expect(emojiSuche("KAFFEE").map((x) => x.e)).toContain("☕");
    expect(emojiSuche("")).toEqual([]);
  });
  it("umschalten : dazu, ein zweiter Klick nimmt nur meine", () => {
    const m = an("a", BEN, IDA, { reaktionen: { "👍": ["k-cy"] } });
    const [x] = reaktionUmschalten([m], "a", "👍", IDA);
    expect(x.reaktionen["👍"]).toEqual(["k-cy", "k-ida"]);
    expect(reaktionenListe(x, IDA)).toEqual([{ emoji: "👍", zahl: 2, mein: true }]);
    const [y] = reaktionUmschalten([x], "a", "👍", IDA);
    expect(y.reaktionen).toEqual({ "👍": ["k-cy"] });
    const [z] = reaktionUmschalten([an("b", BEN, IDA)], "b", "❤️", IDA);
    expect(reaktionUmschalten([z], "b", "❤️", IDA)[0]).not.toHaveProperty("reaktionen");
  });
  it("zwei Personen reagieren gleichzeitig : beide Reaktionen bleiben", async () => {
    await sSet(NACHRICHTEN_KEY, [an("a", BEN, IDA)]);
    await Promise.all([
      dispoNachrichtenRepository.reagieren("a", "👍", IDA),
      dispoNachrichtenRepository.reagieren("a", "👍", { email: "cy@example.test", id: "k-cy" }),
    ]);
    expect((await sGet(NACHRICHTEN_KEY, []))[0].reaktionen["👍"].sort()).toEqual(["k-cy", "k-ida"]);
  });
  it("die Glocke : « Reaktion von <Name>: 👍 », nie der Text, nur an den Autor", () => {
    const m = an("a", BEN, IDA, { text: "geheim" });
    const n = reaktionGlocke(m, "👍", "k-ben", "Ida", "k-ida", IDA);
    expect(n.titel).toBe("Reaktion von Ida: 👍");
    expect(n.an).toBe("konto:k-ben");
    expect(JSON.stringify(n)).not.toContain("geheim");
    expect(reaktionGlocke(m, "👍", "k-ben", "Ben", "k-ben", BEN), "auf die eigene Nachricht : nichts").toBe(null);
    expect(neueReaktionen([m], reaktionUmschalten([m], "a", "👍", IDA), BEN)).toHaveLength(1);
    expect(REAKTION_GLOCKE).toBe(true);
  });
  it("eine Zeile je (Nachricht, Reagierender) : anderes Emoji ersetzt, Rücknahme zieht zurück, eigene Nachricht nichts", async () => {
    const zeilen = async () => (await notificationsRepository.list({ art: "dispo", drole: "verwaltung", kontoId: "k-ben" })).filter((n) => String(n.id).includes(":reaktion:"));
    await sSet(NACHRICHTEN_KEY, [an("a", BEN, IDA, { text: "geheim" }), an("b", IDA, BEN)]);
    await dispoNachrichtenRepository.reagieren("a", "👍", { ...IDA, name: "Ida Ich" });
    expect((await zeilen()).map((n) => n.titel)).toEqual(["Reaktion von Ida Ich: 👍"]);
    await dispoNachrichtenRepository.reagieren("a", "❤️", { ...IDA, name: "Ida Ich" });
    expect((await zeilen()).map((n) => n.titel), "kein zweites Mal — ersetzt").toEqual(["Reaktion von Ida Ich: ❤️"]);
    await dispoNachrichtenRepository.reagieren("a", "❤️", { ...IDA, name: "Ida Ich" });
    expect((await zeilen()).map((n) => n.titel), "noch 👍 : die Glocke zeigt sie").toEqual(["Reaktion von Ida Ich: 👍"]);
    await dispoNachrichtenRepository.reagieren("a", "👍", IDA);
    expect(await zeilen(), "keine Reaktion mehr : zurückgezogen").toEqual([]);
    const sende = vi.spyOn(notificationsRepository, "sende");
    await dispoNachrichtenRepository.reagieren("b", "👍", IDA);   // meine eigene Nachricht
    expect(sende).not.toHaveBeenCalled();
    sende.mockRestore();
  });
  it("die Liste zeigt « 👍 auf deine Nachricht », bis der Faden offen war — ohne Ungelesen", () => {
    const P = { b: { email: BEN.email, id: BEN.id, name: "Ben Bau", drole: "verwaltung" } };
    const msgs = [an("a", IDA, BEN, { text: "Plan steht", readBy: ["k-ida", "k-ben"], reaktionen: { "👍": ["k-ben"] } })];
    expect(offeneReaktionen(msgs, IDA)).toEqual({ "k-ben": "👍" });
    expect(offeneReaktionen(msgs, IDA, new Set(reaktionsMarken(msgs)))).toEqual({});
    const html = mal(<DispoTeamPanel ich={{ ...IDA, kontoId: "k-ida", name: "Ida", drole: "einsatzleiter" }} dispoProfiles={P} dispoMsgs={msgs} praesenz={{}} konten={null} />);
    expect(html).toContain("👍 auf deine Nachricht");
    expect(html).not.toContain("class=\"dt-zahl\"");   // keine Pastille
  });
  it("1 bis 3 Emojis allein : groß", () => {
    expect(nurEmojis("👍")).toBe(true);
    expect(nurEmojis("👍 ❤️ 😂")).toBe(true);
    expect(nurEmojis("👷‍♀️🇩🇪")).toBe(true);
    expect(nurEmojis("👍👍👍👍")).toBe(false);
    expect(nurEmojis("ok 👍")).toBe(false);
    expect(nurEmojis("123")).toBe(false);
    const html = mal(<DispoTeamPanel ich={{ ...IDA, kontoId: "k-ida", name: "Ida", drole: "einsatzleiter" }} dispoProfiles={{ b: { email: BEN.email, id: BEN.id, name: "Ben" } }}
      dispoMsgs={[an("g", BEN, IDA, { text: "🎉🎉" }), an("r", BEN, IDA, { text: "gut", reaktionen: { "👍": ["k-ida", "k-cy"] } })]} praesenz={{}} start={BEN.email} konten={null} />);
    expect(html).toContain("dt-text-gross");
    expect(html).toContain('aria-label="👍 2"');
    expect(html).toContain('data-anker="dispoteam.reagieren"');
  });
});

// ------------------------------------------------------------
describe("4.5 · schreibt…, Antworten, Tage — kein Bearbeiten, kein Löschen", () => {
  // Der 2. Nov. 2026 ist ein Montag (Proprietaires Beispiel « Mo., 3. Nov. » war 2025).
  it("« schreibt » : höchstens eine Meldung je 3 s, erloschen nach 6 s", () => {
    vi.useFakeTimers();
    const gesendet = [];
    schreibtSenderSetzen((x) => gesendet.push(x));
    expect(schreibtMelden("k-ben", 1000)).toBe(true);
    expect(schreibtMelden("k-ben", 1000 + SCHREIBT_TAKT_MS - 1)).toBe(false);
    expect(schreibtMelden("k-ben", 1000 + SCHREIBT_TAKT_MS)).toBe(true);
    expect(gesendet).toEqual(["k-ben", "k-ben"]);
    schreibtSenderSetzen(null);
    expect(schreibtMelden("k-ben", 99999)).toBe(false);
    const t0 = Date.now();
    schreibtEmpfangen({ von: "k-ben", an: "k-ida" }, t0);
    expect(schreibtGerade(schreibtJetzt(), BEN, IDA, t0 + 1)).toBe(true);
    expect(schreibtGerade(schreibtJetzt(), BEN, { email: "cy@example.test", id: "k-cy" }, t0 + 1)).toBe(false);
    vi.advanceTimersByTime(SCHREIBT_AUS_MS);
    expect(schreibtJetzt()).toEqual({});
    vi.useRealTimers();
  });
  it("Antworten : das Zitat reist in der Nachricht, klickbar zum Original", () => {
    const o = an("o", BEN, IDA, { text: "Kommst du um 7?", fromName: "Ben Bau" });
    const r = nachrichtBauen({ id: "r", von: IDA, an: BEN, text: "Ja", zitat: zitatBauen(o) });
    expect(r.zitat).toEqual({ id: "o", von: "k-ben", name: "Ben Bau", text: "Kommst du um 7?" });
    expect(nachrichtBauen({ id: "r2", von: IDA, an: BEN, text: "Ja", zitat: { id: "o", von: "k-ben", name: "x@example.test", text: "t" } }).zitat.name).toBe("");
    // m3 (relecture P4) : sans « von » (id du compte), pas de citation.
    expect(nachrichtBauen({ id: "r3", von: IDA, an: BEN, text: "Ja", zitat: { id: "o", name: "Ben", text: "t" } }).zitat).toBeFalsy();
    const html = mal(<DispoTeamPanel ich={{ ...IDA, kontoId: "k-ida", name: "Ida", drole: "einsatzleiter" }} dispoProfiles={{ b: { email: BEN.email, id: BEN.id, name: "Ben" } }}
      dispoMsgs={[o, r]} praesenz={{}} start={BEN.email} konten={null} />);
    expect(html).toContain('data-anker="dispoteam.zitat.o"');
    expect(html).toContain('data-msg-id="o"');
  });
  it("Tage gruppiert : « Heute », « Gestern », « Mo., 3. Nov. »", () => {
    const jetzt = Date.parse(L(12, 0));
    expect(tagTrenner(L(8, 0), jetzt)).toBe("Heute");
    expect(tagTrenner(L(8, 0, 5), jetzt)).toBe("Gestern");
    expect(tagTrenner(L(8, 0, 2), jetzt)).toBe("Mo., 2. Nov.");
    expect(tagTrenner(new Date(2025, 10, 3, 8).toISOString(), jetzt)).toBe("Mo., 3. Nov. 2025");
    const t = mitTagen([{ id: 1, ts: L(8, 0, 2) }, { id: 2, ts: L(9, 0, 2) }, { id: 3, ts: L(8, 0) }], jetzt).map((x) => x.tag);
    expect(t).toEqual(["Mo., 2. Nov.", null, "Heute"]);
  });
  it("keine Taste zum Bearbeiten oder Löschen einer Nachricht", () => {
    const html = mal(<DispoTeamPanel ich={{ ...IDA, kontoId: "k-ida", name: "Ida", drole: "einsatzleiter" }} dispoProfiles={{ b: { email: BEN.email, id: BEN.id, name: "Ben" } }}
      dispoMsgs={[an("a", IDA, BEN), an("b", BEN, IDA)]} praesenz={{}} start={BEN.email} konten={null} />);
    expect(html).not.toMatch(/Bearbeiten|Löschen|bearbeiten|löschen/);
  });
});
