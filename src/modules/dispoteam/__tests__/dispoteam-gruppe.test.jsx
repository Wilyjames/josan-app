// ============================================================
//  06.11.2026 · DISPO-TEAM — DIE GRUPPE « Dispo » im Client (Demo-Magazin, MEM).
//  Mitglieder ohne Testkonten ; Haken der Gruppe (alle zugestellt / alle
//  gelesen) ; « Gelesen von / Zugestellt an » mit Namen und Uhrzeit ; der Name
//  über jeder fremden Blase (nie eine Adresse) ; angeheftet mit Pastille ;
//  « schreibt » ; Reaktion : Glocke nur an den Autor. Rot auf adec798f7.
//  Alle Namen und Adressen ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { _resetDemo, notificationsRepository } from "../../notifications/repository.js";
import DispoTeamPanel from "../components/DispoTeamPanel.jsx";
import { dispoGruppeRepository, stabileId, mitgliederAus, gruppeHaken, gruppeInfo, gruppeUngelesen, gruppeSchreibt, gruppeInhalt, gruppeNormalisieren, GRUPPE_ID } from "../gruppe.js";
import { gruppeSetzen, gruppeLeeren } from "../gruppeSpeicher.js";

const mal = (el) => renderToStaticMarkup(<QueryClientProvider client={queryClient}>{el}</QueryClientProvider>);
const L = (h, m) => new Date(2026, 10, 6, h, m).toISOString();
const P = {
  tom: { email: "tom.leiter@example.test", name: "Tom Leiter", drole: "teamleiter", id: "k-tom" },
  eva: { email: "eva.einsatz@example.test", name: "Eva Einsatz", drole: "einsatzleiter", id: "k-eva" },
  ben: { email: "ben.bau@example.test", name: "", drole: "verwaltung", id: "k-ben" },
  test: { email: "p-rolle-x@josan-test.invalid", name: "Probe", drole: "lohn", id: "k-test" },
};
const TOM = { email: P.tom.email, id: "k-tom", name: "Tom Leiter" }, EVA = { email: P.eva.email, id: "k-eva", name: "Eva Einsatz" };
const ICH_EVA = { email: EVA.email, kontoId: "k-eva", name: "Eva Einsatz", drole: "einsatzleiter" };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); gruppeLeeren(); });

describe("Gruppe « Dispo » · Logik", () => {
  it("Mitglieder : die aktiven Dispo-Konten, nie ein Testkonto, nie ein deaktiviertes ; Namen nie eine Adresse", () => {
    const m = mitgliederAus({ dispoProfiles: P });
    expect(m.map((x) => x.email).sort()).toEqual(["ben.bau@example.test", "eva.einsatz@example.test", "tom.leiter@example.test"]);
    expect(m.find((x) => x.id === "k-ben").name).toBe("Ben Bau");
    const k = mitgliederAus({ konten: [{ id: "k-tom", email: P.tom.email, aktiv: true }, { id: "k-alt", email: "alt@example.test", aktiv: false }, { id: "k-test", email: P.test.email, aktiv: true }] });
    expect(k.map((x) => x.id)).toEqual(["k-tom"]);
  });
  it("Haken : 1 gesendet ; 2 grau, wenn ALLE es haben ; 2 blau, wenn ALLE es gelesen haben", () => {
    const mitglieder = mitgliederAus({ dispoProfiles: P });
    const m = { id: "g", fromId: "k-tom", from: P.tom.email, zugestellt: { "k-tom": L(9, 0) }, gelesenAm: { "k-tom": L(9, 0) } };
    expect(gruppeHaken(m, mitglieder)).toBe("gesendet");
    const z = { ...m, zugestellt: { ...m.zugestellt, "k-eva": L(9, 1), "k-ben": L(9, 2) } };
    expect(gruppeHaken({ ...z, zugestellt: { "k-eva": L(9, 1) } }, mitglieder), "nicht ALLE").toBe("gesendet");
    expect(gruppeHaken(z, mitglieder)).toBe("zugestellt");
    const g = { ...z, gelesenAm: { ...z.gelesenAm, "k-eva": L(9, 5) } };
    expect(gruppeHaken(g, mitglieder), "nicht ALLE gelesen").toBe("zugestellt");
    expect(gruppeHaken({ ...g, gelesenAm: { ...g.gelesenAm, "k-ben": L(9, 6) } }, mitglieder)).toBe("gelesen");
    expect(gruppeInfo(g, mitglieder).text).toBe("Gelesen von Eva Einsatz 09:05 · Zugestellt an Ben Bau 09:02");
  });
  it("ungelesen zählt fremde ohne meinen Gelesen-Vermerk ; « schreibt » nur andere, nur an die Gruppe", () => {
    const msgs = [{ id: "a", fromId: "k-tom" }, { id: "b", fromId: "k-eva" }, { id: "c", fromId: "k-tom", gelesenAm: { "k-eva": L(9, 0) } }];
    expect(gruppeUngelesen(msgs, EVA)).toBe(1);
    const mitglieder = mitgliederAus({ dispoProfiles: P });
    const t = Date.now();
    expect(gruppeSchreibt({ "k-tom": { an: GRUPPE_ID, ts: t }, "k-ben": { an: "k-eva", ts: t }, "k-eva": { an: GRUPPE_ID, ts: t } }, mitglieder, EVA, t + 1)).toEqual(["Tom Leiter"]);
  });
  it("der Inhalt : nie ein Absender-Feld, nur Nachricht und Sprachnachricht", () => {
    expect(gruppeInhalt({ text: " hallo ", from: "x" })).toEqual({ text: "hallo" });
    expect(() => gruppeInhalt({ text: "x", art: "aufgabe" })).toThrow(/Gruppe/);
    expect(() => gruppeInhalt({ text: "" })).toThrow();
  });
  it("m5 : à la lecture, seules les clés du contenu passent — jamais reaktionen, zugestellt, gelesenAm, fromName factices", () => {
    const r = gruppeNormalisieren({ mitglieder: [{ id: "k-tom", email: P.tom.email, name: "Tom Leiter" }], vermerke: [], reaktionen: [],
      nachrichten: [{ id: "n1", von: "k-zz", ts: "2026-11-06T10:00:00Z", inhalt: { text: "hi", art: "verweis", verweis: { typ: "x" }, titel: "", zitat: null, audio: null,
        reaktionen: { "👍": ["a@b.c"] }, zugestellt: { "k-eva": "t" }, gelesenAm: { "k-eva": "t" }, fromName: "Chef", readBy: ["x"], to: ["y"], gruppe: "z", fremd: 1 } }] });
    const m = r.nachrichten[0];
    expect(m.reaktionen).toBeUndefined();
    expect(m.zugestellt).toBeUndefined();
    expect(m.gelesenAm).toBeUndefined();
    expect(m.fremd).toBeUndefined();
    expect(m.fromName).not.toBe("Chef");
    expect(m.readBy).toEqual([]);
    expect(m.to).toEqual([]);
    expect(m.gruppe).toBe(GRUPPE_ID);
    expect([m.text, m.art, m.verweis]).toEqual(["hi", "verweis", { typ: "x" }]);
  });
});

describe("Gruppe « Dispo » · Magazin (Demo) und Fenster", () => {
  it("Tom schreibt, Eva liest : Name über der Blase, Haken, nichts von einer Adresse ; Testkonto schreibt nicht", async () => {
    await dispoGruppeRepository.senden(TOM, "g1", { text: "Morgen 7 Uhr Tor 3" });
    await expect(dispoGruppeRepository.senden({ email: P.test.email, id: "k-test" }, "g2", { text: "x" })).rejects.toThrow(/Testkonten/);
    const r = await dispoGruppeRepository.lesen(EVA, P);
    expect(r.nachrichten.map((m) => [m.id, m.fromName, m.text])).toEqual([["g1", "Tom Leiter", "Morgen 7 Uhr Tor 3"]]);
    expect(gruppeUngelesen(r.nachrichten, EVA)).toBe(1);
    await dispoGruppeRepository.vermerken(EVA, ["g1"], true);
    const s = await dispoGruppeRepository.lesen(TOM, P);
    expect(s.nachrichten[0].gelesenAm["k-eva"]).toBeTruthy();
    gruppeSetzen(r);
    const html = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} start={GRUPPE_ID} konten={null} />);
    expect(html).toContain('data-anker="dispoteam.gruppe"');
    expect(html).toContain('data-anker="dispoteam.gruppe.autor">Tom Leiter<');
    expect(html).toContain("Gruppe stummschalten");
    expect(html).not.toContain("@example.test<");
  });
  it("die Gruppe steht OBEN in der Liste, mit Pastille", async () => {
    await dispoGruppeRepository.senden(TOM, "g1", { text: "Hallo alle" });
    gruppeSetzen(await dispoGruppeRepository.lesen(EVA, P));
    const html = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[{ id: "d1", from: P.ben.email, to: [EVA.email], text: "x", ts: L(8, 0), readBy: [] }]} praesenz={{}} konten={null} />);
    const gruppe = html.indexOf('data-anker="dispoteam.gruppe.zeile"'), erste = html.indexOf('data-anker="dispoteam.kollege.');
    expect(gruppe).toBeGreaterThan(0);
    expect(gruppe).toBeLessThan(erste);
    expect(html.slice(gruppe, erste)).toContain('class="dt-zahl"');
  });
  it("Reaktion in der Gruppe : Glocke NUR an den Autor, eine Zeile, zurückgezogen beim Zurücknehmen ; eigene Nachricht nichts", async () => {
    await dispoGruppeRepository.senden(TOM, "g1", { text: "Hallo" });
    const m = (await dispoGruppeRepository.lesen(EVA, P)).nachrichten[0];
    const zeilen = async (konto) => (await notificationsRepository.list({ art: "dispo", drole: "teamleiter", kontoId: konto })).filter((n) => String(n.id).includes(":reaktion:"));
    await dispoGruppeRepository.reagieren(EVA, "g1", "👍", m);
    expect((await zeilen("k-tom")).map((n) => n.titel)).toEqual(["Reaktion von Eva Einsatz: 👍"]);
    expect(await zeilen("k-ben")).toEqual([]);
    const m2 = (await dispoGruppeRepository.lesen(EVA, P)).nachrichten[0];
    await dispoGruppeRepository.reagieren(EVA, "g1", "👍", m2);
    expect(await zeilen("k-tom")).toEqual([]);
    await dispoGruppeRepository.reagieren(TOM, "g1", "👍", m2);
    expect(await zeilen("k-tom")).toEqual([]);
  });
});

describe("Gruppe « Dispo » · Arten : Empfehlung und Verweis, sonst nichts", () => {
  const V = { typ: "baustelle", id: "b7", label: "Baustelle Tor 3" };
  it("der Inhalt : Empfehlung (Titel nötig) und Verweis ja ; Aufgabe, Frage, Erinnerung nein", () => {
    expect(gruppeInhalt({ text: "Kran ab 7", art: "empfehlung", titel: "Kran" })).toEqual({ text: "Kran ab 7", art: "empfehlung", titel: "Kran" });
    expect(() => gruppeInhalt({ text: "x", art: "empfehlung" })).toThrow(/Titel/);
    expect(gruppeInhalt({ art: "verweis", verweis: V })).toEqual({ text: "Verweis: Baustelle Tor 3", art: "verweis", verweis: V });
    expect(() => gruppeInhalt({ text: "x", art: "verweis" })).toThrow(/Verweis/);
    for (const art of ["aufgabe", "frage", "erinnerung"]) expect(() => gruppeInhalt({ text: "x", titel: "t", art })).toThrow(/Gruppe/);
  });
  it("der Composer der Gruppe bietet Nachricht, Empfehlung, Verweis — nie Aufgabe, Frage, Erinnerung", async () => {
    await dispoGruppeRepository.senden(TOM, "g1", { text: "Kran ab 7", art: "empfehlung", titel: "Kran" });
    await dispoGruppeRepository.senden(TOM, "g2", { art: "verweis", verweis: V });
    gruppeSetzen(await dispoGruppeRepository.lesen(EVA, P));
    const html = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} start={GRUPPE_ID} konten={null} />);
    const composer = html.slice(html.indexOf('class="dt-composer"'));
    for (const a of ["nachricht", "empfehlung", "verweis"]) expect(composer).toContain('data-anker="dispoteam.art.' + a + '"');
    for (const a of ["aufgabe", "frage", "erinnerung"]) expect(composer).not.toContain('data-anker="dispoteam.art.' + a + '"');
    expect(html).toContain('data-art="empfehlung"');
    expect(html).toContain("Baustelle Tor 3");
    expect(html).not.toContain("Als Aufgabe übernehmen");
  });
  it("m2 · C10 : une art hors liste stockée dans le groupe s'affiche comme une Nachricht, jamais comme Aufgabe/Frage", async () => {
    await sSet("demo:dispogruppe", { stumm: {}, reaktionen: [], vermerke: [], nachrichten: [
      { id: "c10a", von: "k-tom", ts: L(9, 0), inhalt: { text: "Mach das", art: "aufgabe", titel: "Gefälscht" } },
      { id: "c10f", von: "k-tom", ts: L(9, 1), inhalt: { text: "Ja?", art: "frage", antworten: ["Ja", "Nein"] } },
      { id: "c10e", von: "k-tom", ts: L(9, 2), inhalt: { text: "Gut", art: "empfehlung", titel: "Kran" } }] });
    gruppeSetzen(await dispoGruppeRepository.lesen(EVA, P));
    const html = mal(<DispoTeamPanel ich={ICH_EVA} dispoProfiles={P} dispoMsgs={[]} praesenz={{}} start={GRUPPE_ID} konten={null} />);
    expect(html).not.toContain('data-art="aufgabe"');
    expect(html).not.toContain('data-art="frage"');
    expect(html).toContain('data-art="empfehlung"');
  });
  it("m4 : même brouillon → même id au nouvel essai (réponse perdue) ; brouillon changé ou succès → id neuf ; le serveur ne double pas", async () => {
    let n = 0; const neu = () => "id-" + (++n);
    const merker = { id: null, schluessel: null };
    const e = { text: "Tor 3", art: "nachricht" };
    expect(stabileId(merker, e, neu)).toBe("id-1");
    expect(stabileId(merker, { ...e }, neu)).toBe("id-1");          // nouvel essai, même contenu
    expect(stabileId(merker, { ...e, text: "Tor 4" }, neu)).toBe("id-2");
    merker.id = null;                                                  // succès
    expect(stabileId(merker, { ...e, text: "Tor 4" }, neu)).toBe("id-3");
    await dispoGruppeRepository.senden(TOM, "id-9", { text: "einmal" });
    await dispoGruppeRepository.senden(TOM, "id-9", { text: "einmal" });
    expect((await dispoGruppeRepository.lesen(EVA, P)).nachrichten.filter((m) => m.id === "id-9")).toHaveLength(1);
  });
});
