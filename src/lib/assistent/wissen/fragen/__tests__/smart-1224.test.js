// S1 · 24.12.2026 — was Smart kann, bei Josan erfragt (leser/smart.js, gesprochenSmart1224.js). Erfundene Namen, heute ist Mittwoch, 16.12.2026.
import { describe, it, expect } from "vitest";
import { id, text } from "./hilfe-neu-1224.js";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { welt } from "./welt.js";

const W = { personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"], baustellen: ["Bahnhof Muster", "Gleis Beispiel"] };
const SMART = {
  smartDossiers: [{ id: "dos-a-1", stand: "offen", profile: ["einsatzleiter"], fakt: { text: "Posten ohne Person", baustelle: "Bahnhof Muster", besitzer: "einsatzleiter" } }, { id: "dos-b-1", stand: "aufgeschoben", profile: ["chefin"], aufschub: { bis: "2026-12-20" }, fakt: { text: "Rechnung überfällig" } }],
  smartWoerter: [{ id: "w1", wort: "buddel", stand: "angenommen", bedeutung: { art: "baustelle", name: "Bahnhof Muster" } }, { id: "w2", wort: "ecke", stand: "vorgeschlagen", bedeutung: { art: "ort", name: "Gleis Beispiel" } }],
  smartDauer: { liste: [{ id: "d1", satz: "Zeig mir die offenen Posten", stand: "aktiv", rhythmus: { wochentag: 0, uhrzeit: "08:00" }, naechster: "2026-12-21T07:00:00.000Z" }], geraet: true },
  smartGedaechtnis: { verlauf: [{ text: "Wer arbeitet heute?", zeit: "2026-12-16T08:00:00.000Z" }, { text: "Was fehlt?", zeit: "2026-12-15T08:00:00.000Z" }], favoriten: ["Wer ist krank?"], wachen: [{ id: "x", stand: "offen", text: "Sag mir, wenn der LN da ist", art: "ln" }] },
  smartRelais: { wartet: [{ id: "r1", von_profil: "lohn", frage: "Stimmen die Ist-Zeiten von KW 50?", angelegt_am: "2026-12-15T09:00:00.000Z" }], meine: [{ id: "r2", an_profil: "verwaltung", frage: "Ist der Vertrag da?", angelegt_am: "2026-12-14T09:00:00.000Z", antwort: "Ja, seit Montag", ausgang: "antwort", beantwortet_am: "2026-12-15T10:00:00.000Z" }, { id: "r3", an_profil: "fuhrpark", frage: "Wann kommt der Bus zurück?", angelegt_am: "2026-12-16T07:00:00.000Z" }] },
  smartKi: { an: true, darf: false },
  smartAuftraege: { liste: [{ id: "a1", titel: "Alle erinnern", stufe: "ausfuehren", stand: "erledigt", zeit: "2026-12-16T07:00:00.000Z", geaendert: "2026-12-16T07:01:00.000Z" }, { id: "a2", titel: "Audit-Probe", stufe: "vorbereiten", stand: "offen", zeit: "2026-12-15T07:00:00.000Z" }] },
};
const mitSmart = (anders = {}) => { const w = welt(), S = { ...SMART, ...anders }; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (Object.hasOwn(S, String(k)) ? { wert: S[String(k)], stand: w.jetzt } : t[k]) }) }; };
const frag = (drole, t, w = mitSmart()) => fragenStellen(schriftlich(t, W, drole), drole === "ma" ? { person: { name: "Max Muster", maId: "m1" } } : { drole, person: { name: "Muster Büro" } }, w, { roh: t });
const soll = (drole, l, w) => { for (const [t, ziel, ...teile] of l) it(`${drole} · ${t}`, () => { const e = frag(drole === "ma" ? null : drole, t, w); expect(id(e)).toBe(ziel); for (const x of teile) expect(text(e)).toContain(x); }); };

describe("Smart bei Josan : jede Funktion hat ihren Satz", () => {
  soll("einsatzleiter", [
    ["Welche Dossiers sind offen?", "sm-f1", "1 Dossier ist offen.", "Posten ohne Person (Bahnhof Muster)"],
    ["Öffne die Dossiers", "sm-f1", "1 Dossier ist offen."],
    ["Welche Wörter kennst du?", "sm-f2", "steht 1 Wort", "„buddel“ heißt Baustelle Bahnhof Muster", "1 Vorschlag wartet"],
    ["Welche Daueraufträge laufen?", "sm-f3", "1 Dauerauftrag läuft", "jeden Montag um 08:00: Zeig mir die offenen Posten"],
    ["Lösch den Dauerauftrag", "sm-f3", "beende ich per Satz noch nicht"],
    ["Was habe ich dich zuletzt gefragt?", "sm-f4", "Zuletzt hast du gefragt: „Wer arbeitet heute?“", "Was fehlt?"],
    ["Was hast du dir gemerkt?", "sm-f4", "2 Sachen", "Ich achte darauf: Sag mir, wenn der LN da ist", "Favorit: Wer ist krank?"],
    ["Wer ist gerade dran?", "sm-f5", "Du bist dran: 1 Frage wartet auf dich.", "Bei Fuhrpark: Wann kommt der Bus zurück?"],
    ["Welche Anfragen sind bei mir?", "sm-f5", "1 Frage wartet auf deine Antwort.", "Lohnbuchhaltung"],
    ["Was hat die Verwaltung geantwortet?", "sm-f5", "1 Antwort ist zurück von Verwaltung.", "„Ja, seit Montag“"],
    ["Hat der Fuhrpark schon geantwortet?", "sm-f5", "Fuhrpark hat noch nicht geantwortet."],
    ["Ist die KI an?", "sm-f6", "Die KI ist an", "nie aus der KI"],
    ["Schalte die KI aus", "sm-f6", "schalte ich per Satz nicht um"],
    ["Was ist heute erledigt worden?", "sm-f8", "Heute hat Josan 1 Auftrag für dich ausgeführt.", "Erledigt: Alle erinnern", "Wartet auf dein Ja: Audit-Probe"],
    ["Welche Aufträge warten auf mein Ja?", "sm-f8", "1 Auftrag wartet auf dein Ja."],
    ["Was bedeutet Sakra?", "sm-f9", "Sakra:"],
    ["Zeig mir alles zu Bahnhof Muster", "sm-f10", "Bahnhof Muster:", "Kunde: Muster AG"],
    ["Was ist mit Max Muster verbunden?", "sm-f10", "Max Muster:", "Nächste Schicht:"],
    ["Leg ein Dossier zur Baustelle Bahnhof Muster an", "sm-f7", "lege ich per Satz noch nicht an"],
    ["Merk dir das Wort Buddel für Bahnhof", "sm-f7", "Wörterbuch"],
    ["Vergiss alles", "sm-f7", "Verlauf leeren"],
    ["Warum ist diese Zahl so hoch?", "sm-f7", "Welche Zahl meinst du?"],
    ["Übergib die Sache an die Einsatzleitung", "sm-f7", "Frag die Einsatzleitung, ob"],
  ]);
  soll("ma", [
    ["Welche Daueraufträge laufen?", "ma-f91", "1 Dauerauftrag läuft"],
    ["Was habe ich zuletzt gefragt?", "ma-f92", "Wer arbeitet heute?"],
    ["Ist die KI an?", "ma-f93", "Die KI ist an"],
  ]);
});

describe("Smart bei Josan : Rechte und Ehrlichkeit", () => {
  it("ein Dossier eines anderen Profils sieht man nicht ; die Geschäftsführung sieht alle", () => {
    expect(text(frag("lohn", "Welche Dossiers sind offen?"))).toContain("Kein Dossier ist offen.");
    expect(text(frag("chefin", "Welche Dossiers sind aufgeschoben?"))).toContain("1 Dossier ist aufgeschoben.");
  });
  it("nicht gelesen ist keine Null", () => {
    const e = frag("chefin", "Welche Dossiers sind offen?", mitSmart({ smartDossiers: null }));
    expect(e.antwort.gemessen).toBe(false); expect(text(e)).not.toContain("Kein Dossier");
  });
  it("Staffelstab nicht eingeschaltet : gesagt, nie « keine Frage »", () => {
    expect(text(frag("chefin", "Wer ist gerade dran?", mitSmart({ smartRelais: { aus: true } })))).toContain("nicht eingeschaltet");
  });
  it("der Treffpunkt einer Baustelle bleibt eine Frage an den Plan, nicht ans Glossar", () => {
    expect(id(frag("einsatzleiter", "Was ist der Treffpunkt in Bahnhof Muster?"))).not.toBe("sm-f9");
  });
});
