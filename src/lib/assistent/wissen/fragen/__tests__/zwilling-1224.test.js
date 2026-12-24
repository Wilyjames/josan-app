// JUMEAU-2 · 24.12.2026 — die Fragen der Zeile « Wily fragen » : jede vorgeschlagene Phrase bekommt eine Antwort, mit den Zahlen der Seite. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { id, text } from "./hilfe-neu-1224.js";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { welt } from "./welt.js";
import { sacheAus } from "../leser/zwilling.js";
import { SACHE_FRAGE } from "../../../gesprochenZwilling1224.js";
import { VORSCHLAEGE, gezeigteSache, sacheZeigen, vorschlaegeFuer } from "../../../../../modules/zwillingNeu/wily/wily.js";

const W = { personen: ["Max Muster"], baustellen: ["Bahnhof Muster", "Gleis Beispiel"] };
const Q = {
  zwAuftraege: { mindestens: false, gruppen: [{ thema: "Nachweis anfordern", status: "wartet_ja", anzahl: 9, meins: true }, { thema: "Aufgabe anlegen", status: "wartet_ja", anzahl: 3, meins: true }, { thema: "Fremde Sache", status: "wartet_ja", anzahl: 4, meins: false }, { thema: "Erinnern", status: "einspruch_frist", anzahl: 2, meins: true, bis: "2026-12-16T15:00:00.000Z" }, { thema: "Idee", status: "vorschlag", anzahl: 1, meins: true }],
    getan: { zeilen: [{ um: "08:10", was: "Aufgabe angelegt", rueck: true }], andere: [{}], mehr: 2 } },
  zwTag: { ganz: false, gekuerzt: false, heute: { zahl: 39, allein: 31, nachJa: 8, zurueck: 1, fehler: 0, sorten: [{ geste: "a", thema: "Unterlage anfordern", anzahl: 30, personen: 12, allein: 30 }, { geste: "b", thema: "Aufgabe angelegt", anzahl: 9, personen: 0, allein: 1 }] },
    nacht: { zahl: 69, personen: 41, angehalten: 2, bis: "08:00", sorten: [{ geste: "vw.nachweisAblauf.dokumentAnfordern", thema: "Unterlage anfordern", anzahl: 69, personen: 41, ab: "2026-12-25T00:04", ids: ["x"] }] } },
  smartAuftraege: { liste: [{ id: "a", titel: "Audit-Probe", stufe: "vorbereiten", stand: "offen" }] },
  zwAblaeufe: { ganz: true, zahl: 3, haengt: 2, beiMir: 1, eintraege: [{ name: "Schicht besetzen", anlass: "Bahnhof Muster", zustand: "rot", beiMir: true, jetzt: "Person wählen", schritt: 2, von: 5, wer: "Einsatzleitung", haengt: ["Das Ja fehlt."], tag: "seit Mo 14.12." }, { name: "Lohn prüfen", anlass: "", zustand: "orange", beiMir: false, jetzt: "", schritt: 1, von: 3, wer: "Lohnbuchhaltung", haengt: [], tag: "" }, { name: "Bus tauschen", anlass: "", zustand: "gruen", beiMir: false, jetzt: "Bus holen", schritt: 1, von: 2, wer: "Fuhrpark", haengt: [], tag: "" }] },
  zwListe: [{ was: "Schicht ohne Besetzung", kurz: "", wo: "Bahnhof Muster", wann: "Fr 18.12.", geste: "Besetzung öffnen", folge: "Die Baustelle steht", warumDu: "Du planst", meins: true, ziel: { view: "plan" } }, { was: "Schicht ohne Besetzung", kurz: "", wo: "Gleis Beispiel", wann: "Sa 19.12.", geste: "Besetzung öffnen", meins: true, ziel: { view: "plan" } }],
};
const mitZw = (anders = {}) => { const w = welt(), S = { ...Q, ...anders }; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (Object.hasOwn(S, String(k)) ? { wert: S[String(k)], stand: w.jetzt } : t[k]) }) }; };
const frag = (t, w = mitZw(), drole = "einsatzleiter") => fragenStellen(schriftlich(t, W, drole), { drole, person: { name: "Muster Büro" } }, w, { roh: t });

describe("Wily kennt den Zwilling", () => {
  for (const [t, ziel, ...teile] of [
    ["Was wartet auf mein Ja?", "zw-f1", "13 Sachen warten auf dein Ja.", "Nachweis anfordern: 9", "Dein Auftrag an Wily: Audit-Probe", "Dazu kommt 1 Vorschlag"],
    ["Was hat der Zwilling heute getan?", "zw-f2", "39 Schritte für dich erledigt: 31 allein, 8 nach einem Ja", "Unterlage anfordern: 30 (12 Personen)", "Aufgabe angelegt: 9", "1 Schritt wurde zurückgenommen."],
    ["Was hat der Zwilling heute allein gemacht?", "zw-f2", "39 Schritte"], ["Was hat der Zwilling heute von selbst erledigt?", "zw-f2", "39 Schritte"], ["Was hat der Zwilling allein gemacht heute?", "zw-f2", "39 Schritte"],
    ["Was macht der Zwilling heute Nacht allein?", "zw-f7", "69 Schritte allein, bei 41 Personen", "Unterlage anfordern: 69 (41 Personen), ab 00:04 Uhr am 25.12.", "fragt er nicht doppelt", "bis 08:00 Uhr von selbst", "2 Schritte sind angehalten"],
    ["Was tut der Zwilling heute Nacht?", "zw-f7", "69 Schritte"], ["Was läuft heute Nacht von allein?", "zw-f7", "69 Schritte"],
    ["Was tut der Zwilling gerade von allein?", "zw-f3", "2 Schritte laufen von selbst", "frühestens am 16.12. um 16:00 Uhr", "12 Sachen warten auf dein Ja"],
    ["Welche Abläufe hängen gerade?", "zw-f4", "2 von 3 Abläufen hängen.", "Schritt 2 von 5, Person wählen, bei Einsatzleitung (du). Das Ja fehlt, seit Mo 14.12.", "Lohn prüfen: bei Lohnbuchhaltung"],
    ["Bei wem liegt der nächste Schritt?", "zw-f5", "Bei dir liegt der nächste Schritt in 1 Ablauf von 3.", "Fuhrpark: 1 Ablauf"],
    ["Was soll ich bei „Schicht ohne Besetzung, Gleis Beispiel“ tun?", "zw-f6", "Schicht ohne Besetzung, Gleis Beispiel.", "Zu tun: Besetzung öffnen", "Wann: Sa 19.12"],
    ["Was soll ich bei „Schicht ohne Besetzung“ tun?", "zw-f6", "Das steht 2 Mal in deiner Liste."],
    ["Was soll ich bei „Etwas anderes“ tun?", "zw-f6", "steht gerade nicht mehr in deiner Liste"],
  ]) it(t, () => { const e = frag(t); expect(id(e)).toBe(ziel); for (const x of teile) expect(text(e)).toContain(x); });

  it("nicht gelesen ist keine Null", () => {
    for (const [t, q] of [["Was wartet auf mein Ja?", "zwAuftraege"], ["Welche Abläufe hängen gerade?", "zwAblaeufe"], ["Was soll ich bei „Schicht“ tun?", "zwListe"]]) { const e = frag(t, mitZw({ [q]: null })); expect(e.antwort.gemessen, t).toBe(false); expect(text(e)).toContain("nicht gelesen"); }
    expect(text(frag("Was hat der Zwilling heute getan?", mitZw({ zwTag: null })))).toContain("nicht gelesen");
  });
  it("nichts offen : gesagt, ohne Technik", () => {
    const w = mitZw({ zwTag: { ganz: true, gekuerzt: false, heute: { zahl: 0, allein: 0, nachJa: 0, zurueck: 0, fehler: 0, sorten: [] }, nacht: { zahl: 0, personen: 0, angehalten: 0, bis: "08:00", sorten: [] } }, zwAuftraege: { mindestens: false, gruppen: [], getan: { zeilen: [], andere: [], mehr: 0 } }, smartAuftraege: { liste: [] }, zwAblaeufe: { ganz: true, zahl: 0, haengt: 0, beiMir: 0, eintraege: [] } });
    expect(["Was wartet auf mein Ja?", "Was hat der Zwilling heute getan?", "Was tut der Zwilling gerade von allein?", "Welche Abläufe hängen gerade?"].map((t) => frag(t, w).antwort.kopf)).toEqual(["Auf dein Ja wartet gerade nichts.", "Heute hat der Zwilling noch nichts erledigt.", "Gerade tut der Zwilling für dich nichts von selbst.", "Gerade läuft kein Ablauf."]);
  });
  it("ohne den Schirm der Leitung : nur die eigenen Abläufe, und es wird gesagt", () => {
    const w = mitZw({ zwAblaeufe: { ganz: false, zahl: 1, haengt: 1, beiMir: 1, eintraege: Q.zwAblaeufe.eintraege.slice(0, 1) } });
    expect(text(frag("Welche Abläufe hängen gerade?", w))).toContain("1 Ablauf hängt bei dir."); expect(text(frag("Bei wem liegt der nächste Schritt?", w))).toContain("Alle Abläufe der Firma sieht die Geschäftsführung.");
    expect(frag("Bei wem liegt der nächste Schritt?", w).antwort.ziel.view).toBe("mein_zwilling");
  });
  it("jeder vorgeschlagene Satz über den Zwilling hat seinen Leser, bei jedem Büroprofil", () => {
    const eigene = new Set(["Was ist heute am dringendsten?", "Was wartet auf mich?"]);   // die Liste der Stadt (planspielFassung/josan/frage.js)
    for (const d of ["einsatzleiter", "chefin", "lohn", "material", "master"]) for (const t of [...new Set([...Object.values(VORSCHLAEGE).flat(), vorschlaegeFuer("mein", { was: "Schicht ohne Besetzung", wo: "Bahnhof Muster" })[0]])].filter((x) => !eigene.has(x))) expect(id(frag(t, mitZw(), d)), `${d} · ${t}`).toMatch(/^zw-f\d$/);
  });
  it("die Frage nach einer Sache ist keine Meldung von unterwegs, auch wenn der Titel so klingt", () => {
    for (const was of ["Schicht ohne Besetzung", "ein Helfer fällt aus", "Fahrzeug kaputt"]) expect(SACHE_FRAGE.test(vorschlaegeFuer("mein", { was })[0])).toBe(true);
    for (const t of ["Was soll ich heute tun?", "Mein Bus ist kaputt", "Wer ist krank?"]) expect(SACHE_FRAGE.test(t)).toBe(false);
  });
  it("die Zeile, die die Seite zeigt, geht mit zu Wily, zehn Minuten lang", () => {
    sacheZeigen({ was: "Betroffene Schichten absichern", wo: "Probeheim Strecke", geste: "Ablauf öffnen", ziel: { view: "mein_zwilling", x: 1 } }, 1000);
    expect(gezeigteSache(2000)).toMatchObject({ was: "Betroffene Schichten absichern", geste: "Ablauf öffnen", ziel: { view: "mein_zwilling" } }); expect(gezeigteSache(1000 + 600000)).toBe(null); sacheZeigen(null); expect(gezeigteSache(2000)).toBe(null);
  });
  it("die Sache : Ort vor Titel, der längste Titel gewinnt", () => {
    expect(sacheAus("Was soll ich bei „Schicht ohne Besetzung, Gleis Beispiel“ tun?", Q.zwListe).map((e) => e.wo)).toEqual(["Gleis Beispiel"]);
    expect(sacheAus("Was soll ich tun?", Q.zwListe)).toEqual([]);
  });
});

describe("die eigene Liste des Profils zuerst, dann eine Zeile vom Zwilling (COORD 24.12., 20:26)", () => {
  it("welcher Satz fragt beides", async () => {
    const { zwillingDazu } = await import("../../../gesprochenZwilling1224.js");
    expect(["was muss ich freigeben", "Welche Abläufe hängen?", "was wartet auf mein Ja", "was tut der Zwilling", "welche Belege sind offen"].map(zwillingDazu)).toEqual(["zw-f1", "zw-f4", null, null, null]);
  });
  it("die Zeile zählt, und nicht gelesen ist nie « nichts »", async () => {
    const { zwillingZeile } = await import("../leser/zwilling.js");
    const A = { gruppen: [{ meins: true, status: "wartet_ja", anzahl: 3 }, { meins: false, status: "wartet_ja", anzahl: 9 }] };
    expect(zwillingZeile("zw-f1", { zwAuftraege: A })).toBe("Beim Zwilling warten 3 Sachen auf dein Ja.");
    expect(zwillingZeile("zw-f1", { zwAuftraege: { gruppen: [] } })).toBe("Beim Zwilling wartet nichts auf dein Ja.");
    expect(zwillingZeile("zw-f1", { zwAuftraege: null })).toContain("nicht gelesen");
    expect(zwillingZeile("zw-f4", { zwAblaeufe: { haengt: 2, ganz: false } })).toBe("Von den laufenden Abläufen hängen 2 bei dir.");
    expect(zwillingZeile("zw-f4", { zwAblaeufe: null })).toContain("nicht gelesen");
  });
});
