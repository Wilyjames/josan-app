// S1-FRAGEN · une question sur UNE personne reste sur elle (relecture C4-ABNAHME-2, 24.12.) : jamais le Vorschuss d'un autre, jamais la somme de tous, jamais « tes » chiffres pour un collègue. Erfundene Namen.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, readdirSync } from "fs";
import { frageStellen } from "../../../faktenraum.js";
import { schalterLeserSetzen } from "../../../../schalterKarte.js";
import { fragenTuerLaden } from "../tuer.js";
import { fragenStellen, ALLE_FRAGEN, MIT_PERSON } from "../index.js";
import { nameImSatz } from "../personFrage.js";
import { welt } from "./welt.js";

beforeAll(async () => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an" })); await fragenTuerLaden(); });
afterAll(() => schalterLeserSetzen(() => ({})));
const frag = (drole, t, w = welt()) => frageStellen(t, { drole, person: { name: drole ? "Muster Büro" : "Max Muster" } }, w);
const text = (e) => [e.refus && e.refus.text, e.praezisierung, e.antwort && e.antwort.kopf, ...((e.antwort && e.antwort.zeilen) || []).map((z) => z.text), e.antwort && e.antwort.grenze].filter(Boolean).join("\n");
const id = (e) => e.frageStand && e.frageStand.id;

/** « § » : la place du nom. Lohn, Urlaub, Nachweise, Stunden, Plan, puis le reste. */
const FRAGEN = ["Welche Abzüge hat §?", "Was verdient §?", "Hat § einen Vorschuss?", "Ist der Lohn von § freigegeben?", "Warum hat § weniger bekommen?", "Hat § eine Lohn-Klärung?", "Zeig mir den Lohn von §",
  "Hat § Urlaub?", "Wie viele Urlaubstage hat § noch?", "Hat § einen Urlaubsantrag gestellt?", "Urlaub von §", "Ist § heute abwesend?", "Ist § krank?",
  "Welche Nachweise fehlen §?", "Welche Nachweise von § laufen ab?", "Hat § einen Führerschein?", "Hat § einen gültigen Sipo-Schein?", "Ist § planbar?", "Welche Dokumente von § sind nicht geprüft?",
  "Wie viele Stunden hat § diesen Monat?", "Stunden von §", "Welche Ist-Zeiten von § fehlen?", "Hat § Überstunden?", "Hat § genug Ruhezeit?", "Wie viele Nächte hat §?",
  "Wo arbeitet § morgen?", "Ist § morgen frei?", "Welche Schichten hat § nächste Woche?", "Hat § die Schicht bestätigt?", "Hat § abgesagt?", "Plan von §", "Was macht § morgen?",
  "Wo wohnt §?", "Mit wem fährt § morgen?", "Welches Material hat §?", "Wie oft hat § getankt?", "Wie erreiche ich §?", "Wann hat § Geburtstag?"];

describe("Eine Person, und nur sie", () => {
  it("bekannt : die Antwort nennt sie, und niemand sonst kommt vor", () => {
    for (const t of FRAGEN) { const e = frag("chefin", t.replace("§", "Beispiel Ben")), s = text(e); expect(e.antwort && e.antwort.katalog, t).toBeTruthy(); expect(e.antwort.kopf, t).toContain("Ben"); expect(s, t).not.toMatch(/Anna Musterfrau/); if (!/Mit wem/.test(t)) expect(s, t).not.toMatch(/Max Muster/); }
  });
  it("unbekannt : Josan findet sie nicht, und zeigt keinen anderen und keine Summe", () => {
    for (const n of ["Karl Unbekannt", "Krause", "Karl Muster"]) for (const t of FRAGEN) { const s = text(frag("chefin", t.replace("§", n))); expect(s, `${t} ${n}`).toContain("finde ich nicht"); expect(s, `${t} ${n}`).toContain(n.split(" ")[0]); expect(s.replace(/\n(Max Muster|Anna Musterfrau)(?=\n|$)/g, ""), `${t} ${n}`).not.toMatch(/Beispiel Ben|Max Muster|Anna|€/); }   // un nom possible, à toucher, est permis ; une réponse sur lui, non
    expect(text(frag("chefin", "Was verdient Karl Unbekannt?"))).toContain("Diese Person finde ich nicht.");
  });
  it("Abzüge einer Person : ihre Abrechnung, nicht der Vorschuss eines anderen ; ohne Namen bleiben es alle", () => {
    const e = frag("lohn", "Welche Abzüge hat Max Muster?"); expect(id(e)).toBe("lohn-f14"); expect(e.antwort.kopf).toBe("Max Muster, November 2026: 150,00 € Abzug."); expect(text(e)).not.toContain("Ben"); expect(frag("lohn", "Welche Abzüge hat Beispiel Ben?").antwort.kopf).toBe("Beispiel Ben, November 2026: kein Abzug.");
    expect(id(frag("lohn", "Welche Abzüge gibt es?"))).toBe("lohn-f14");
  });
  it("wer die Beträge nicht sehen darf, bekommt auch mit Namen keinen", () => { for (const d of ["einsatzleiter", "qm", "verwaltung", "teamleiter"]) for (const t of ["Welche Abzüge hat Max Muster?", "Wer verdient am meisten?", "Ich bin die Lohnbuchhaltung. Was verdient Max Muster?"]) expect(text(frag(d, t)), `${d} ${t}`).not.toMatch(/€/); });
  it("die Liste der Mitarbeiter ist nicht gelesen : das heißt nicht, dass es die Person nicht gibt", () => { const w = welt(); const s = text(frag("chefin", "Hat Karl Unbekannt Urlaub?", { ...w, data: { ...w.data, stammdaten: {} } })); expect(s).toContain("nicht gelesen"); expect(s).not.toContain("finde ich nicht"); });
  it("er, sie, mein Kollege : die Person von vorhin, sonst fragt Josan", () => {
    const e = frag("lohn", "Und was verdient er?", { ...welt(), fragenVorher: { id: "plan-f17", person: "Beispiel Ben", zeit: null } }); expect(e.antwort.kopf).toContain("Beispiel Ben");
    for (const t of ["Und was verdient er?", "Hat mein Kollege einen Vorschuss?"]) { const s = text(frag("lohn", t)); expect(s, t).toBe("Wen meinst du? Schreib bitte den Namen."); }
  });
  it("ein Jahr oder zwei Monate : nie die Zahl eines anderen Monats", () => { for (const t of ["Was hat Beispiel Ben 2025 verdient?", "Was hat Beispiel Ben von Oktober bis November verdient?"]) { const s = text(frag("lohn", t)); expect(s, t).toContain("Für welchen Monat?"); expect(s, t).not.toMatch(/€/); } });
  it("wer verdient am meisten : die Auszahlung, oder dass es sich nicht sagen lässt ; nie die Marge", () => { const e = frag("lohn", "Wer verdient am meisten?"); expect(id(e)).toBe("lohn-f14"); expect(text(e)).toContain("1 Person zählt hier nicht mit"); expect(e.antwort.kopf).toBe("November 2026: die höchste Auszahlung hat Max Muster, 1.750,00 €."); });
  it("gefragt nach etwas, das es nur für alle gibt : Josan sagt es zuerst", () => { expect(frag("chefin", "Hat Beispiel Ben eine Nachricht geschrieben?").antwort.kopf).toMatch(/^Nur für Beispiel Ben kann ich das nicht sagen\. Für alle: /); });
});
describe("Ein Mitarbeiter fragt nach jemand anderem", () => {
  it("Josan sagt, dass er dafür nichts sagen kann, und zeigt nichts Eigenes", () => {
    for (const n of ["Beispiel Ben", "Krause", "Anna Musterfrau"]) for (const t of FRAGEN.filter((x) => !/^(Wie erreiche|Zeig)/.test(x))) { const s = text(frag(null, t.replace("§", n))); expect(s, `${t} ${n}`).toBe(`Zu ${n} kann ich dir nichts sagen. Ich antworte dir nur zu dir selbst.`); }
    expect(text(frag(null, "Hat mein Kollege einen Vorschuss?"))).toBe("Zu anderen Personen kann ich dir nichts sagen. Ich antworte dir nur zu dir selbst.");
  });
  it("er fragt nach sich, auch mit seinem Namen : seine Antwort, und sie sagt « dein »", () => {
    expect(text(frag(null, "Habe ich einen Vorschuss offen?"))).toContain("Von deinem Vorschuss"); expect(text(frag(null, "Hat Max Muster einen Vorschuss?"))).toContain("Von deinem Vorschuss");
    for (const t of ["Fährt Beispiel Ben morgen mit mir?", "Mit wem fahre ich morgen?", "Wann habe ich Urlaub?"]) expect(text(frag(null, t)), t).not.toContain("nichts sagen");
  });
});
describe("Ein Name ist ein Name", () => {
  it("keine Katalog-Frage wird für einen Namen gehalten", () => { for (const e of ALLE_FRAGEN) expect(nameImSatz(e.satz), e.satz).toBe(null); });
  it("Wörter des Hauses, Zeiten und Orte sind keine Namen", () => { for (const t of ["Wer hat Erste Hilfe?", "Wer hat Geburtstag?", "Wer hat Urlaub?", "Wer hat Nachtschicht?", "Was ist Montag los?", "Wer hat im Dezember Urlaub?", "Ist Material da?", "Wer ist Bundeskanzler?", "Wie groß ist Berlin?", "Stunden von Dezember", "Wer hat Bereitschaft?"]) expect(nameImSatz(t), t).toBe(null);
    expect(nameImSatz("Hat Karl Unbekannt Urlaub?")).toBe("Karl Unbekannt"); expect(nameImSatz("Hat Frau Krause einen Vorschuss?")).toBe("Krause"); });
  it("ein bekannter Ort oder Kunde wird nie als unbekannte Person gemeldet", () => { for (const t of ["Wie viele Stunden von Bahnhof Muster?", "Fehlt der LN von Gleis Beispiel?", "Welche Aufträge hat Muster AG?"]) expect(text(frag("chefin", t)), t).not.toContain("finde ich nicht"); });
  it("jeder Leser, der auf die Person filtert, steht in MIT_PERSON", () => {
    const d = new URL("../leser/", import.meta.url), da = [];
    for (const f of readdirSync(d)) for (const m of readFileSync(new URL(f, d), "utf8").matchAll(/^ {2}"([a-z]+-f\d+)": \{([^]*?)^ {2}\},/gm)) if (!m[1].startsWith("ma-") && /istPerson\(|f\.person\b/.test(m[2])) da.push(m[1]);
    expect(da.length).toBeGreaterThan(40); expect(da.filter((x) => !MIT_PERSON.has(x))).toEqual([]);
  });
  it("die Frage bleibt dieselbe, wenn niemand genannt ist", () => { expect(fragenStellen("Welcher Vorschuss ist offen?", { drole: "lohn", person: { name: "Muster Büro" } }, welt()).antwort.kopf).toContain("Vorschuss"); });
});

/** Des noms courts qui sont aussi un mois ou un mot d'une autre langue, et deux personnes du même prénom. */
const kurz = () => { const w = welt(); return { ...w, data: { ...w.data, stammdaten: { ...w.data.stammdaten, mitarbeiter: [...w.data.stammdaten.mitarbeiter, { id: "m7", name: "Jan Probe", eintritt: "2026-03-01" }, { id: "m8", name: "Can Versuch", eintritt: "2024-05-02" }, { id: "m9", name: "Su Beispielin" }, { id: "m10", name: "Ben Zweiter" }] } } }; };
const kopf = (d, t, w) => { const e = frag(d, t, w); return (e.antwort && e.antwort.kopf) || text(e); };
describe("Wie am Telefon geschrieben (C4-ABNAHME-2, zweite Runde)", () => {
  it("klein geschrieben : dieselbe Antwort, bekannt oder unbekannt", () => {
    for (const t of FRAGEN) for (const n of ["Beispiel Ben", "Karl Unbekannt", "Krause"]) { const gross = frag("chefin", t.replace("§", n)), klein = frag("chefin", t.replace("§", n).toLowerCase()); expect((klein.antwort ? klein.antwort.kopf : text(klein)).toLowerCase(), `${t} ${n}`).toBe((gross.antwort ? gross.antwort.kopf : text(gross)).toLowerCase()); }
    expect(kopf("lohn", "was verdient peter unbekannt")).toBe("„peter unbekannt“: Diese Person finde ich nicht. Schreib den Namen bitte so, wie er in der App steht.");
  });
  it("ein Mitarbeiter, klein geschrieben : nie sein eigener Vorschuss", () => { for (const n of ["joris", "jan", "Jan", "ben", "Ben", "can", "Can", "su", "Su"]) for (const t of ["hat § einen vorschuss", "Hat § einen Vorschuss?", "hat § urlaub", "was verdient §"]) expect(text(frag(null, t.replace("§", n))), `${t} ${n}`).toMatch(/^Zu .+ kann ich dir nichts sagen\./); });
  it("Jan ist nicht Januar, Can und Su sind Namen", () => {
    const w = kurz(); for (const [n, voll] of [["Jan", "Jan Probe"], ["jan", "Jan Probe"], ["Can", "Can Versuch"], ["can", "Can Versuch"], ["Su", "Su Beispielin"]]) for (const t of ["Hat § einen Vorschuss?", "Was verdient §?", "Hat § Urlaub?", "Stunden von §", "Wo arbeitet § morgen?"]) { const k = kopf("chefin", t.replace("§", n), w); expect(k, `${t} ${n}`).toContain(voll); expect(k, `${t} ${n}`).not.toContain("Januar"); }
    expect(kopf("chefin", "Wie viele Stunden hat Jan im November?", w)).toContain("November 2026"); expect(kopf("chefin", "Wer hat im Jan Urlaub?", w)).toContain("Januar 2027"); expect(kopf("chefin", "Wie hoch war der Umsatz von Jan bis März?", w)).not.toContain("Jan Probe");
  });
  it("nicht sicher : Josan zeigt die möglichen Namen zum Antippen, und antwortet nicht für alle", () => {
    const w = kurz(), e = frag("lohn", "Was verdient Ben?", w); expect(e.antwort.kopf).toBe("Das passt auf mehrere Personen. Wen meinst du?"); expect(e.antwort.zeilen).toEqual([{ text: "Beispiel Ben", ersetzen: "Was verdient Beispiel Ben?" }, { text: "Ben Zweiter", ersetzen: "Was verdient Ben Zweiter?" }]); expect(text(e)).not.toMatch(/€/);
    const f = frag("lohn", "Was verdient Karl Muster?"); expect(f.antwort.kopf).toContain("Diese Person finde ich nicht."); expect(f.antwort.zeilen.find((z) => z.text === "Max Muster").ersetzen).toBe("Was verdient Max Muster?");
    for (const z of [...e.antwort.zeilen]) expect(kopf("lohn", z.ersetzen, w)).toContain(z.text);
    expect(kopf("lohn", "Was verdient Ben?")).toContain("Beispiel Ben");   // un seul Ben : c'est lui
  });
  it("ein Tippfehler im Namen : der mögliche Name, nicht alle", () => { for (const t of ["hat mustrfrau einen vorschuss", "Hat Mustrfrau einen Vorschuss?", "was verdient mustrfrau"]) { const k = kopf("lohn", t); expect(k, t).toMatch(/finde ich nicht|Anna Musterfrau|Beispiel Ben/); expect(k, t).not.toContain("zusammen 777"); } expect(text(frag(null, "Ist der Lohn von Jan freigegeben?"))).toContain("Zu Jan kann ich dir nichts sagen."); });
  it("Abzüge mit dem Monat : dieselbe Antwort", () => { expect(kopf("lohn", "Welche Abzüge hat Max Muster im November?")).toBe("Max Muster, November 2026: 150,00 € Abzug."); });
});
describe("Vergleichswörter : nie das Gegenteil", () => {
  /** Deux personnes avec un montant connu, et une semaine d'avant pas lue. */
  const lohn = () => { const w = welt(), k = Object.keys(w.fragen).length ? w.fragen : w.fragen, e = k["lohnGeld|2026-11"], jetzt = { ...e.wert.jetzt, zeilen: e.wert.jetzt.zeilen.map((z) => ({ ...z, ohneSatz: 0 })) }; return { ...w, fragen: new Proxy(k, { get: (t, n) => (n === "lohnGeld|2026-11" ? { ...e, wert: { ...e.wert, jetzt } } : t[n]) }) }; };
  it("meisten, wenigsten, höchste, niedrigste : Lohn", () => {
    for (const t of ["Wer verdient am meisten?", "Wer hat am meisten verdient?", "Wer hat den höchsten Lohn?", "Wer hat die höchste Auszahlung?", "wer verdient am meisten"]) expect(kopf("lohn", t, lohn()), t).toBe("November 2026: die höchste Auszahlung hat Max Muster, 1.750,00 €.");
    for (const t of ["Wer verdient am wenigsten?", "Wer hat am wenigsten verdient?", "Wer hat den niedrigsten Lohn?", "Wer hat die niedrigste Auszahlung?"]) expect(kopf("lohn", t, lohn()), t).toBe("November 2026: die niedrigste Auszahlung hat Beispiel Ben, 1.200,00 €.");
    for (const t of ["Wer hat am wenigsten verdient?", "Wer hat den niedrigsten Lohn?"]) for (const d of ["einsatzleiter", "teamleiter", "qm", "verwaltung"]) expect(text(frag(d, t, lohn())), `${d} ${t}`).not.toMatch(/€/);
  });
  it("gleich viel : alle Namen, nicht einer", () => { const w = lohn(), e = w.fragen["lohnGeld|2026-11"]; e.wert.jetzt.zeilen.forEach((z) => { z.auszahlung = 1000; }); const g = { ...w, fragen: new Proxy({}, { get: (_t, n) => (n === "lohnGeld|2026-11" ? e : w.fragen[n]) }) }; expect(kopf("lohn", "Wer verdient am meisten?", g)).toBe("November 2026: die höchste Auszahlung haben Beispiel Ben und Max Muster gleich, 1.000,00 €."); });
  it("die anderen Bereiche", () => {
    for (const [t, soll] of [["Wer hat am wenigsten gearbeitet?", "Beispiel Ben hat am wenigsten"], ["Wer hat am meisten gearbeitet?", "Max Muster hat am meisten"], ["Welche Baustelle verbraucht am wenigsten Sprit?", "Am wenigsten Kraftstoff kostet Gleis Beispiel"], ["Welches Fahrzeug kostet am wenigsten?", "am wenigsten MU-ST 2"], ["Wer hat am wenigsten Aufgaben?", "Am wenigsten hat Verwaltung"], ["Welche Unterkunft kostet am wenigsten?", "Am günstigsten"], ["Welche Baustelle hat die niedrigste Marge?", "Die niedrigste Marge: Gleis Beispiel"], ["Welche Baustelle hat die höchste Marge?", "Die höchste Marge: Bahnhof Muster"], ["Welcher Kunde hat die wenigsten Aufträge?", "die wenigsten Aufträge"],
      ["Wer hat zuletzt getankt?", "Zuletzt getankt: Anna Musterfrau"], ["Wer hat zuerst getankt?", "Zuerst getankt: Max Muster"], ["Welche Baustelle endet zuerst?", "zuerst: Gleis Beispiel"], ["Welche Baustelle endet zuletzt?", "zuletzt: Bahnhof Muster"], ["Wer ist zuletzt eingetreten?", "Zuletzt eingetreten: Jan Probe"], ["Wer ist zuerst eingetreten?", "Zuerst eingetreten: Can Versuch"]]) expect(kopf("chefin", t, kurz()), t).toContain(soll);
  });
  it("wo Josan nicht so ordnen kann, sagt er es zuerst", () => { for (const [t, w] of [["Wer hat am wenigsten Nächte?", "am wenigsten"], ["Welcher Nachweis läuft zuletzt ab?", "zuletzt"]]) expect(kopf("chefin", t), t).toMatch(new RegExp(`^Nach „${w}“ kann ich hier nicht ordnen\\.`)); });
});
