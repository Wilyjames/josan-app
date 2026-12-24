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
    for (const n of ["Karl Unbekannt", "Krause", "Karl Muster"]) for (const t of FRAGEN) { const s = text(frag("chefin", t.replace("§", n))); expect(s, `${t} ${n}`).toContain("finde ich nicht"); expect(s, `${t} ${n}`).toContain(n.split(" ")[0]); expect(s, `${t} ${n}`).not.toMatch(/Beispiel Ben|Max Muster|Anna|€/); }
    expect(text(frag("chefin", "Was verdient Karl Unbekannt?"))).toContain("Diese Person finde ich nicht.");
  });
  it("Abzüge einer Person : ihre Abrechnung, nicht der Vorschuss eines anderen ; ohne Namen bleiben es alle", () => {
    const e = frag("lohn", "Welche Abzüge hat Max Muster?"); expect(id(e)).toBe("lohn-f14"); expect(e.antwort.kopf).toBe("Max Muster, November 2026: 150,00 € Abzug."); expect(text(e)).not.toContain("Ben"); expect(frag("lohn", "Welche Abzüge hat Beispiel Ben?").antwort.kopf).toBe("Beispiel Ben, November 2026: kein Abzug.");
    expect(id(frag("lohn", "Welche Abzüge gibt es?"))).toBe("lohn-f15");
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
