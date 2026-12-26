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
    ["Was ist heute erledigt worden?", "sm-f8", "Heute hat Wily 1 Auftrag für dich ausgeführt.", "Erledigt: Alle erinnern", "Wartet auf dein Ja: Audit-Probe"],
    ["Welche Aufträge warten auf mein Ja?", "sm-f8", "1 Auftrag wartet auf dein Ja."],
    ["Was bedeutet Sakra?", "sm-f9", "Sakra:"],
    ["Zeig mir alles zu Bahnhof Muster", "sm-f10", "Bahnhof Muster:", "Kunde: Muster AG"],
    ["Was ist mit Max Muster verbunden?", "sm-f10", "Max Muster:", "Nächste Schicht:"],
    ["Leg ein Dossier zur Baustelle Bahnhof Muster an", "sm-f7", "gehört zu einer Meldung in deiner Lage"],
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

describe("Vier Antworten aus der Runde in der Produktion (COORD2, 24.12.)", () => {
  it("Wer ist heute krank? : die Krankmeldung, wie die Seite sie zeigt ; « abwesend » ohne Art bleibt ohne Art", () => {
    const w = welt(); w.antraege = [...w.antraege, { id: "k1", typ: "krank", name: "Beispiel Ben", maId: "m2", von: "2026-12-16", bis: "2026-12-17", status: "genehmigt", grund: "GEHEIMER-GRUND" }, { id: "k2", typ: "abwesend", name: "Max Muster", maId: "m1", von: "2026-12-16", bis: "2026-12-16", status: "genehmigt" }];
    const a = text(frag("einsatzleiter", "Wer ist heute krank?", w));
    expect(a).toContain("1 Person ist krank gemeldet."); expect(a).toContain("Beispiel Ben: 16.12.2026 bis 17.12.2026"); expect(a).toContain("Bei 1 weiteren Person steht nur „abwesend“, ohne Art."); expect(a).not.toMatch(/GEHEIM/);
    const w2 = welt(); w2.antraege = [...w2.antraege, { id: "k2", typ: "abwesend", name: "Max Muster", maId: "m1", von: "2026-12-16", bis: "2026-12-16", status: "genehmigt" }];
    expect(text(frag("einsatzleiter", "Wer ist heute krank?", w2))).toContain("Keine Krankmeldung, die dein Profil mit der Art sieht.");
  });
  it("Können wir nächste Woche noch einen Auftrag annehmen? : frei je Funktion", () => {
    const e = frag("chefin", "Können wir nächste Woche noch einen Auftrag annehmen?"); expect(id(e)).toBe("plan-f29");
    expect(text(e)).toMatch(/an jedem Tag mindestens \d+ frei/); expect(text(e)).toContain("Wer mehrere Funktionen hat, zählt bei jeder mit.");
  });
  it("Wer kann morgen einspringen? : die offenen Posten des Tages, je Posten wer mit der Funktion frei ist", () => {
    const e = frag("einsatzleiter", "Für welche Posten kann am 17.12.2026 jemand einspringen"); expect(id(e)).toBe("plan-f32");
    expect(text(e)).toContain("Donnerstag, 17.12.2026: 1 Posten ist ohne Person."); expect(text(e)).toMatch(/Bahnhof Muster, 06:00-14:00, 1 × .*(frei mit dieser Funktion|niemand mit dieser Funktion ist frei)/);
    const f = frag("einsatzleiter", "Für welche Posten kann heute jemand einspringen"); expect(id(f)).toBe("plan-f32"); expect(text(f)).toContain("Kein Posten ist ohne Person.");
  });
});

describe("Sperrpausen : wirklich gelesen, nicht nur ein anderer Satz (N1)", () => {
  it("steht eine in den Angaben am Tag, wird sie genannt ; sonst : keine eingetragen, mit der Zahl der gelesenen Tage", () => {
    expect(text(frag("projektmanager", "Welche Sperrpausen haben wir?"))).toMatch(/Bei keiner Baustelle ist eine Sperrpause eingetragen\.\n.*\d+ Tage von Baustellen gelesen/);
    const w = welt(); for (const k of w.data.weeks) for (const b of k.blocks) (b.days || []).forEach((d, i) => { if (d && (b.titles || [])[i] === "Bahnhof Muster") d.z = { ...(d.z || {}), hinweise: [{ text: "Sperrpause 01:10 bis 03:40, Gleis 2" }] }; });
    const a = text(frag("projektmanager", "Welche Sperrpausen haben wir diese Woche?", w)); expect(a).toContain("steht eine Sperrpause in den Angaben"); expect(a).toContain("(Hinweis): Sperrpause 01:10 bis 03:40, Gleis 2");
  });
});

describe("Sätze aus dem Konzept V5, die Z0 ohne Antwort fand", () => {
  it("Was läuft in 30 Tagen ab? : Nachweise, TÜV und Führerscheine zusammen ; was das Profil nicht sieht, wird genannt", () => {
    const e = frag("chefin", "Was läuft in 30 Tagen ab?"); expect(id(e)).toBe("sm-f11"); const a = text(e);
    expect(a).toContain("Nachweise: "); expect(a).toContain("TÜV: "); expect(a).toContain("Führerscheine: ");
    const l = text(frag("verwaltung", "Was läuft bald ab?")); expect(l).toMatch(/Nicht in deinem Profil: .*TÜV/);
  });
  it("Was ist offen zu einer Baustelle? : Posten, Leistungsnachweise, Abweichungen und Dossiers", () => {
    const e = frag("einsatzleiter", "Was ist offen zu Bahnhof Muster?"); expect(id(e)).toBe("sm-f12"); const a = text(e);
    expect(a).toContain("Offen zu Bahnhof Muster"); expect(a).toContain("Posten: "); expect(a).toContain("Dossiers: 1 Dossier ist offen."); expect(a).toContain("· Posten ohne Person");
    expect(id(frag("einsatzleiter", "Was blockiert Bahnhof Muster?"))).toBe("sm-f12");
    expect(id(frag("einsatzleiter", "Was fehlt auf Bahnhof Muster?"))).not.toBe("sm-f12");
  });
  it("Was ist nicht zugeordnet? : Kosten, Scans und Dateien, jeder Teil nach dem Recht des Profils", () => {
    const e = frag("chefin", "Was ist nicht zugeordnet?"); expect(id(e)).toBe("sm-f13"); expect(text(e)).toContain("Kosten: 1 Kostenposition ist noch nicht zugeordnet");
    expect(text(frag("lnb", "Was ist noch nicht zugeordnet?"))).toMatch(/Scans: .*Nicht in deinem Profil: .*Kosten/s);
  });
  it("Was lief beim letzten Mal schief? : die erfassten Abweichungen der Baustelle, ohne Erfindung", () => {
    const e = frag("chefin", "Was lief beim letzten Mal in Bahnhof Muster schief?"); expect(id(e)).toBe("sm-f14"); expect(text(e)).toContain("Bahnhof Muster: "); expect(text(e)).toContain("Absperrung fehlt: Korrektur gemeldet, erfasst am 20.11.2026");
    expect(text(frag("chefin", "Was lief beim letzten Mal schief?"))).toContain("Auf welcher Baustelle?");
    expect(text(frag("chefin", "Was lief beim letzten Mal in Bahnhof Muster schief?", { ...mitSmart(), abweichungen: null }))).not.toContain("keine Abweichung erfasst");
  });
  it("Was fehlt bei den 26 Fällen? : Wily zählt selbst, nach dem, was fehlt", () => {
    const e = frag("einsatzleiter", "Was fehlt bei den 26 Fällen?"); expect(id(e)).toBe("sm-f15"); expect(text(e)).not.toContain("26");
    expect(id(frag("unterkunft", "Welche Fälle sind nicht beurteilbar?"))).toBe("sm-f15");
    expect(text(frag("lohn", "Was fehlt bei den 26 Fällen?"))).not.toMatch(/Fall ist|Fälle sind/);
  });
  it("Was war im Oktober anders? : für die Lohnabrechnung die Prüfung des Monats, für die Geschäftsführung die Kosten gegen den Vormonat", () => { expect(id(frag("lohn", "Was war im Oktober anders?"))).toBe("lohn-f1"); expect(text(frag("chefin", "Was war im November anders?"))).toMatch(/^November 2026 kostet .* Oktober 2026/); });
  it("Was bedeutet Betra? : ein Fachwort der Bahn, auch wenn das Handbuch es nicht führt", () => { const e = frag("einsatzleiter", "Was bedeutet Betra?"); expect(id(e)).toBe("sm-f9"); expect(text(e)).toContain("Betra: die Betriebs- und Bauanweisung der Bahn"); expect(text(frag("chefin", "Was heißt SiPla?"))).toContain("SiPla: der Sicherungsplan"); });
  it("ein Betrag ohne Namen : Wily fragt, welcher", () => expect(text(frag("chefin", "Wie kommt der Betrag zustande?"))).toContain("Welchen Betrag meinst du?"));
});

describe("freie Fragen der Verwaltung, die daneben gingen", () => {
  soll("verwaltung", [
    ["Wer hat keine Warnweste bekommen?", "pers-f17", "Warnweste: Bei 2 Personen ist keine Ausgabe eingetragen.", "Beispiel Ben"],
    ["Welche Schulungen sind im Dezember?", "pers-f8", "Dezember 2026: 1 Schulung ist eingetragen.", "Erste Hilfe, Anna Musterfrau: 15.12.2026 bis 18.12.2026"],
    ["Welche Schulungen sind im Januar?", "pers-f8", "Januar 2027: Keine Schulung ist eingetragen."],
    ["Bei wem fehlen noch Unterlagen?", "pers-f2", "Beim Personal fehlt bei 1 Person ein Pflicht-Nachweis"],
  ]);
  it("eine Frage bleibt beim eigenen Bildschirm : fehlende Dokumente einer Person, neue Unterweisung, Ausgaben für Kraftstoff", () => {
    expect(id(frag("verwaltung", "Welche Dokumente fehlen bei Max Muster?"))).toBe("pers-f2"); expect(id(frag("chefin", "Welche Dokumente fehlen bei Max Muster?"))).toBe("pers-f3"); expect(id(frag("verwaltung", "Welche Dokumente fehlen für Bahnhof Muster?"))).not.toBe("pers-f3");
    expect(id(frag("verwaltung", "Wer braucht eine neue Unterweisung?"))).toBe("pers-f8"); expect(id(frag("kraftstoff", "Wie viel haben wir letzte Woche ausgegeben?"))).toBe("fuel-f4");
  });
  it("« zuletzt angemeldet » : die Liste ist schon nach der Zeit geordnet", () => expect(text(frag("master", "Wer hat sich zuletzt angemeldet?"))).not.toContain("kann ich hier nicht ordnen"));
});

it("« Öffne die Audit-Probe » liest die gezogenen Proben ; es startet keine neue", async () => {
  for (const t of ["Öffne die Audit-Probe", "Zeig mir die Audit-Proben", "Wie war die letzte Audit-Probe?"]) expect(schriftlich(t, W, "qm")).toMatch(/^⇢sm-f16/);
  const { siebenOrdre } = await import("../../../../../modules/assistent/siebenOrdre1224.js"), o = (t) => siebenOrdre(t, { welt: welt(), kontext: { drole: "qm" } });
  expect(o("Öffne die Audit-Probe")).toBe(null); expect(o("mach mal ne audit probe für bahnhof muster")).toContain("Starte die Audit-Probe für Bahnhof Muster");
});
it("die Audit-Proben : Stand, keine gezogen, nicht eingeschaltet, kein Recht", () => {
  const f = (P) => text(frag("qm", "Öffne die Audit-Probe", mitSmart({ smartProben: P })));
  expect(f({ liste: [] })).toContain("Es ist noch keine Audit-Probe gezogen."); expect(f({ aus: true })).toContain("nicht eingeschaltet"); expect(f({ recht: true })).toContain("gehört nicht zu deinem Bereich");
});

it("« Mietpreise », « Was kostet uns die Miete? » : das Haus, wo das Profil es sieht ; sonst das Mietmaterial (Recht 9)", () => {
  for (const q of ["Was kostet uns die Miete?", "Welche Mietpreise haben wir?", "Wie hoch sind die Mietpreise?"]) {
    for (const p of ["statistiker", "material", "lohn"]) expect(schriftlich(q, {}, p), `${p} ${q}`).toMatch(/^⇢wi-f17/);
    for (const p of ["unterkunft", "verwaltung", "chefin", "einsatzleiter"]) expect(schriftlich(q, {}, p), `${p} ${q}`).toMatch(/^⇢unt-f10/);
  }
});
