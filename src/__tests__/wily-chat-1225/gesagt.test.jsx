// ZWILLING-SMART-4 · 26.12.2026 — was jemand spricht, und wer « ich » ist ; und vor dem Ja : an wie viele es geht. Alles ERFUNDEN.
import { describe, expect, it } from "vitest"; import { renderToStaticMarkup } from "react-dom/server";
import { entfuellt, ihrSatz } from "../../modules/wilyChat1225/gesagt.js"; import { satzFuerMich } from "../../modules/wilyChat1225/satz.js"; import { ergebnisText } from "../../modules/wilyChat1225/post.js";
import { andere, andereImZaehler, anWen, jaWort, namenIm } from "../../modules/wilyChat1225/empfaenger.js"; import ChatRueck, { ChatWahl } from "../../modules/wilyChat1225/ChatRueck.jsx"; import { schildIm } from "../../modules/assistent/voll1224/schild1226.js"; import { maFrage } from "../../modules/assistent/voll1224/maFrage1225.js"; import { sakraZahl } from "../../modules/ln/sakraTuer1226.js";
const jetzt = new Date("2026-12-26T09:00:00Z"), am = "2026-12-26T08:00:00Z", s = (text, von = "Alba Testmann", mehr = {}) => satzFuerMich({ text, von, am, jetzt, ...mehr });
describe("so spricht man", () => {
  it.each([["ja hallo ich wollte mal fragen wann wir am montag anfangen", "wann wir am montag anfangen"], ["also wir brauchen noch äh fünf warnwesten", "wir brauchen noch 5 Warnwesten"], ["du sag mal bitte dem büro dass es brennt", "sag mal bitte dem büro dass es brennt"], ["kannst du mir bitte sagen wo der treffpunkt ist", "wo der treffpunkt ist"], ["weißt du wann wir losfahren", "wann wir losfahren"], ["ähm wo müssen wir hin", "wo müssen wir hin"], ["Du bist am Montag dran", "Du bist am Montag dran"], ["Wir brauchen zwei Stunden", "Wir brauchen zwei Stunden"], ["Hans hat ein Auto", "Hans hat ein Auto"]])("%s", (roh, soll) => expect(entfuellt(roh)).toBe(soll));
});
describe("« ich » ist, wer es schreibt", () => {
  it("weitergeben : mit dem Namen der Person", () => {
    expect(ihrSatz("ich am Montag 20 Minuten später komme", "Alba Testmann", (v) => ({ komme: "kommt" })[v])).toBe("Alba Testmann kommt am Montag 20 Minuten später");
    expect(s("Kannst du bitte Bescheid geben, dass ich am Montag 20 Minuten später komme?").satz).toBe("Schreib der Disposition: Alba Testmann kommt am Montag 20 Minuten später");
    expect(s("Sag bitte dem Büro, dass ich morgen nicht kommen kann").satz).toBe("Schreib der Disposition: Alba Testmann kann morgen nicht kommen");
  });
  it("nie wird daraus meine eigene Meldung", () => {
    for (const t of ["Ich komme heute später", "Ich brauche am Montag ein Auto", "kannst du mal bitte meine stunden von gestern eintragen von sieben bis fünfzehn uhr", "Mein Auto ist kaputt"]) { const x = s(t); expect(x.satz, t).toBeNull(); expect(x.titel, t).toMatch(/Alba Testmann/u); expect(x.wahl.map((w) => w.satz), t).toEqual([expect.stringMatching(/^Schreib der Disposition: Alba Testmann schreibt: /u)]); }
    for (const t of ["Ich bin krank", "Ich brauche einen Vorschuss"]) expect(s(t), t).toMatchObject({ satz: null, wahl: [], hinweis: expect.stringMatching(/^Das meldet jeder selbst/u) });
    expect(s("Ich komme heute später", "Disposition", { dispo: true })).toMatchObject({ satz: null, wahl: [], titel: "Das Büro schreibt hier von sich." });
  });
  it("ihre Frage nach der Schicht : wer mit mir arbeitet ; das Büro, das mich meint, bleibt wie bisher", () => {
    expect(s("Bin ich am Dienstag auch bei dir eingeteilt?").satz).toBe("Mit wem arbeite ich am Dienstag?"); expect(s("Wo arbeitest du am Dienstag?").satz).toBe("Wo arbeite ich am Dienstag?");
    expect(s("Kannst du mir bitte noch deine Stunden schicken?", "Disposition", { dispo: true }).satz).toBeTruthy();
  });
});
describe("an alle Sakras gefragt", () => {
  it.each([["Wer von euch ist am Montag in Musterstadt?", "Wo arbeite ich am Montag?"], ["Bitte nicht vergessen, die Stunden von heute einzutragen", "Trag meine Stunden von heute ein"], ["Uns fehlen noch 2 Funkgeräte, kannst du das weitergeben?", "Uns fehlen noch 2 Funkgeräte"], ["also wir brauchen noch äh fünf warnwesten kannst du das bestellen", "wir brauchen noch 5 Warnwesten"], ["hast du am samstag schon was vor", "habe ich am 02.01.2027 schon was vor"], ["Hast du am Samstag gearbeitet?", "Habe ich am Samstag gearbeitet?"]])("%s", (t, soll) => expect(s(t, "Berta Leitwart").satz).toBe(soll));
  it("« meldet, wenn bei euch etwas fehlt » : gefragt ist meine Baustelle, nicht seine", () => { const x = s("Bitte meldet, wenn auf eurer Baustelle Absperrband fehlt: bei mir fehlen 3 Rollen", "Berta Leitwart"); expect(x.titel).toBe("Fehlt bei dir Absperrband?"); expect(x.wahl[0].satz).toBe("Uns fehlt Absperrband"); });
  it("eine Erinnerung ist kein Auftrag", () => expect(s("Denkt an die Unterweisung mit eurer Kolonne", "Berta Leitwart")).toMatchObject({ satz: null, wahl: [], titel: "Das ist eine Erinnerung an dich." }));
});
describe("die App sagt, was sie nicht hat", () => {
  const f = (t) => maFrage(t, { welt: { ma: {} }, jetzt });
  it("Tagesbericht, Bestätigung der anderen", () => { expect(f("Habe ich den Tagesbericht von gestern schon geschickt?").f.kopf).toBe("Einen Tagesbericht gibt es in deiner App nicht, auch nicht für gestern."); expect(f("Sind bei mir am Montag alle bestätigt?").f.kopf).toMatch(/^Ob deine Kollegen/u); expect((f("Sind alle meine Schichten bestätigt?") || {}).f).toBeUndefined(); });
  it("« haben wir frei » ist eine Frage, kein Urlaubsantrag ; der Feiertag ist ein Tag", () => { expect(f("Haben wir am Neujahrstag frei?")).toEqual({ satz: "Was arbeite ich am 1.1.?" }); expect(f("Haben wir am Montag frei?")).toEqual({ satz: "Arbeite ich am Montag?" }); expect(f("Wir brauchen noch 5 Warnwesten")).toEqual({ satz: "Uns fehlen noch 5 Warnwesten" }); expect((f("Wir brauchen noch 2 Leute") || {}).satz).not.toBe("Uns fehlen noch 2 Leute"); });
});
describe("ein genanntes Kennzeichen", () => {
  it.each([["Am XX-UE 107 ist der Spiegel kaputt", "XX-UE 107"], ["am bus xx ue hundertsieben ist der reifen platt", "XX-UE 107"], ["am auto xx ue hundert", "XX-UE 100"], ["Am Auto ist die Tür kaputt", null], ["am bus ist da zwei mal was dran", null], ["der bus hat zu acht leuten platz", null], ["Bus 7 ist kaputt", null]])("%s", (t, soll) => expect(schildIm(t)).toBe(soll));
  it("der Schaden am anderen Auto geht nie auf das eigene : Nachricht an die Disposition", async () => {
    const { MA6_HINTEN, MA6_VORNE } = await import("../../modules/assistent/voll1224/ma6.js"), g = [...MA6_VORNE, ...MA6_HINTEN].find((x) => x.id === "ma_panne"), lies = (satz) => g.lesen({ satz, jetzt, welt: { ma: { maId: "enno-sandmark", name: "Enno Sandmark" } }, lesen: { maFahrzeuge: async () => [{ id: "f1", name: "Kastenwagen 1", kennzeichen: "XX-UE 100" }] } });
    for (const t of ["Am XX-UE 107 ist der Spiegel kaputt", "am bus xx ue hundertsieben ist der reifen platt"]) { const k = await lies(t); expect((k.offen || [])[0], t).toBe("„XX-UE 107“ steht nicht auf deinem Namen. Darum geht es als Nachricht an die Disposition."); expect((k.schritt || {}).text || "", t).not.toBe("Dem Fuhrpark melden"); }
    for (const t of ["Am XX-UE 100 ist der Spiegel kaputt", "am bus xx ue hundert ist der reifen platt", "Am Auto ist der Spiegel kaputt"]) expect((await lies(t)).schritt.args.fahrzeugId, t).toBe("f1");
  });
});
describe("vor dem Ja : an wie viele", () => {
  it("die Zahl ist die der anderen ; unbekannt wird nie geraten", () => {
    expect(andere([{ ich: true }, {}, {}])).toEqual({ zahl: 2 }); expect(andere([{}, {}, {}])).toEqual({ zahl: 2 }); expect(andere(null)).toEqual({ zahl: null }); expect(andereImZaehler({ dispo: 3, baustelle: 40 })).toEqual({ zahl: 42 }); expect(andereImZaehler(null)).toEqual({ zahl: null });
    expect([anWen(1), anWen(42), anWen(null), anWen(undefined), anWen(0)]).toEqual(["Geht an 1 Person.", "Geht an 42 Personen.", "Geht an alle in diesem Chat.", "Wird gezählt …", "Außer dir liest hier gerade niemand mit."]); expect([jaWort(42), jaWort(1), jaWort(null)]).toEqual(["Ja, an 42 Personen schreiben", "Ja, an 1 Person schreiben", "Ja, an alle schreiben"]);
  });
  const letzte = { id: "a", art: "antwort", text: "Am Montag arbeitest du in Musterstadt.", weitere: [] }, q = { text: "Wo bist du am Montag?", chat: "Runde", ich: true, mitarbeiter: "", personen: ["Alba Testmann"], um: 1, senden: async () => true }, html = (x) => renderToStaticMarkup(<ChatRueck q={{ ...q, ...x }} letzte={letzte} />);
  it("steht im Vorschlag und auf der Taste ; solange gezählt wird, geht nichts ; zu zweit steht keine Zahl", () => {
    expect(html({ an: { zahl: 42 } })).toMatch(/Geht an 42 Personen\..*Ja, an 42 Personen schreiben/su); expect(html({ an: { laden: async () => 3 } })).toMatch(/Wird gezählt ….*disabled/su); expect(html({})).not.toMatch(/Geht an|Personen/u);
  });
  it("wo man nur liest, steht warum", () => expect(html({ senden: null, warumNicht: "Nur lesen. In dieser Gruppe schreibt die Gruppenverwaltung.", an: { zahl: 2 } })).toMatch(/schreibt die Gruppenverwaltung/u));
  it("für alle bleibt draußen, was einen anderen nennt ; ohne die Namen ist nichts sicher ; Wilys Unsicherheit ist keine Antwort", () => {
    const e = (text, mehr = {}) => ergebnisText({ ...q, ...mehr }, { ...letzte, text }); expect(e("Am Montag arbeitest du mit Alba Testmann.")).toEqual({ fremd: true }); expect(e(letzte.text)).toEqual({ text: "Am Montag arbeite ich in Musterstadt." }); expect(e(letzte.text, { personen: [] })).toEqual({ fremd: true });
    for (const t of ["Da bin ich nicht sicher. Es ist nichts passiert.", "Abwesenheiten anderer: nicht freigegeben.", "Einen Tagesbericht gibt es in deiner App nicht."]) expect(e(t), t).toBeNull();
    expect(namenIm({ stammdaten: { mitarbeiter: [{ name: "Enno Sandmark" }, { name: "Alba Testmann" }] }, weeks: [] }, "Enno Sandmark")).toEqual(["Alba Testmann"]);
  });
  it("die Frage der Wahl trägt ihren Titel, auch ohne Taste", () => { const h = renderToStaticMarkup(<ChatWahl wahl={[]} titel="Alba Testmann schreibt hier von sich." hinweis="Nichts." onWahl={() => {}} />); expect(h).toMatch(/Alba Testmann schreibt/u); expect(h).not.toMatch(/<button/u); });
  it("der Kanal : der Server zählt ; schweigt er, steht keine Zahl da", async () => { expect(await sakraZahl({ ruft: async () => ({ sakras: 4, buero: 3 }), demo: false })).toBe(7); expect(await sakraZahl({ ruft: async () => { throw new Error("weg"); }, demo: false })).toBeNull(); expect(await sakraZahl({ ruft: async () => ({}), demo: false })).toBeNull(); });
});
