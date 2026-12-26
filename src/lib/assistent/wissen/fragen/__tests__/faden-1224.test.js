// MA-2 (24.12.2026) · la suite d'une conversation, sans écran (les vingt conversations dans l'écran monté : src/__tests__/ma2-unterhaltung-1224). Mercredi 16.12.2026. Noms inventés.
import { describe, it, expect } from "vitest";
import { folgeLesen, gemerkt, zeitText } from "../faden1224.js";
import { erkennen, zeitLesen } from "../erkennen.js";
import { schriftlich } from "../../../gesprochen.js";
import { fragenFaden } from "../../../../../modules/assistent/wissen/useFragen.js";
import { fragenTuerLaden } from "../tuer.js";
import { schalterLeserSetzen } from "../../../../schalterKarte.js";
import { mitWorten, briefKopf, lesartSatz } from "../../../../../modules/assistent/fadenRegeln.js";

const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel", "Tunnel Probe"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] }, jetzt = new Date("2026-12-16T10:00:00");
const sagt = (kopf, ...zeilen) => ({ art: "antwort", saetze: [{ text: kopf, kopf: true, quelleText: "Wochenplan" }, ...zeilen.map((text) => ({ text }))], gesten: [{ art: "navigation", ziel: { view: "plan" } }] });
const nach = (satz, f = sagt("1 Person arbeitet.", "Gleis Beispiel: Beispiel Ben")) => { const r = erkennen(schriftlich(satz, W, "chefin"), { woerter: W, jetzt }); return gemerkt(satz, r, f, W); };
const O = { woerter: W, jetzt, drole: "chefin", orteAm: () => W.baustellen };
const G = nach("Wer arbeitet am Donnerstag bei Gleis Beispiel?");
const satz = (q, g = G, o = {}) => (folgeLesen(q, g, { ...O, ...o }) || {}).satz || null;
const sagtE = (q, g = G, o = {}) => { const r = folgeLesen(q, g, { ...O, ...o }); return r && r.f ? r.f.saetze.map((s) => s.text).join(" ") : null; };

describe("die Folge wird zur ganzen Frage", () => {
  it.each([
    ["und am Freitag?", "Wer arbeitet am Freitag bei Gleis Beispiel?"],
    ["und morgen?", "Wer arbeitet morgen bei Gleis Beispiel?"],
    ["und in KW 52?", "Wer arbeitet in KW 52 bei Gleis Beispiel?"],
    ["nein, ich meinte Freitag", "Wer arbeitet am Freitag bei Gleis Beispiel?"],
    ["nicht Donnerstag, sondern Freitag", "Wer arbeitet am Freitag bei Gleis Beispiel?"],
    ["ich habe den Freitag gemeint", "Wer arbeitet am Freitag bei Gleis Beispiel?"],
    ["und bei Tunnel Probe?", "Wer arbeitet am Donnerstag bei Tunnel Probe?"],
    ["nein, Tunnel Probe", "Wer arbeitet am Donnerstag bei Tunnel Probe?"],
    ["und wer fehlt?", "wer fehlt am 17.12.2026 bei Gleis Beispiel?"],
    ["wer fehlt dort?", "wer fehlt am 17.12.2026 bei Gleis Beispiel?"],
    ["und wo schläft er?", "wo schläft Beispiel Ben am 17.12.2026?"],
    ["und wer arbeitet insgesamt?", "wer arbeitet insgesamt am 17.12.2026?"],
    ["schick ihm das", "Schick Beispiel Ben eine Nachricht: 1 Person arbeitet; Gleis Beispiel: Beispiel Ben."],
    ["schick das Anna Musterfrau", "Schick Anna Musterfrau eine Nachricht: 1 Person arbeitet; Gleis Beispiel: Beispiel Ben."],
    ["kannst du ihm das bitte schicken", "Schick Beispiel Ben eine Nachricht: 1 Person arbeitet; Gleis Beispiel: Beispiel Ben."],
  ])("%s", (q, soll) => expect(satz(q)).toBe(soll));
  it("eine ganze Frage beginnt von vorn: nichts wird übernommen", () => { for (const q of ["Wer fehlt morgen?", "Wo schläft Max Muster?", "Wer arbeitet am Montag bei Tunnel Probe?", "Schick Max Muster eine Nachricht: Bitte melde dich.", "Beispiel Ben ist heute krank"]) expect(folgeLesen(q, G, O), q).toBe(null); });
  it("« sag ihm, dass … » : die Person von eben steht im Satz, der Rest bleibt Wort für Wort (A5, 24.12.)", () => { expect((folgeLesen("sag ihm, dass er morgen um 6 kommen soll", G, O) || {}).satz).toMatch(/^sag \p{Lu}[\p{L} -]+, dass er morgen um 6 kommen soll$/u); });
  it("der Tag gehört zur Woche der Frage davor", () => {
    const J = nach("Wer arbeitet am 04.01.2027 bei Gleis Beispiel?"); expect(satz("und am Dienstag?", J)).toBe("Wer arbeitet am 05.01.2027 bei Gleis Beispiel?");
    expect(satz("und am Montag?")).toBe("Wer arbeitet am Montag bei Gleis Beispiel?");   // lundi de cette semaine est passé : celui qui vient
    expect(satz("und am Dienstag?", nach("Wer hat am Montag bei Gleis Beispiel gearbeitet?"))).toBe("Wer hat am 15.12.2026 bei Gleis Beispiel gearbeitet?");
  });
  it("ohne Katalog: der Satz davor, neu gefüllt", () => {
    const J = gemerkt("Beispiel Ben ist heute krank", null, { ...sagt("Beispiel Ben ist heute noch nicht eingetragen."), kurz: true }, W);
    expect([satz("und am Freitag?", J), satz("und Max Muster?", J)]).toEqual(["Beispiel Ben ist am Freitag krank", "Max Muster ist heute krank"]);
  });
  it("die Wörter außerhalb der Felder bleiben: « als Sakra », « steht leer »", () => { const J = { ...nach("wer ist Sakra am 17.12.2026?") }; expect(satz("und bei Gleis Beispiel?", J)).toMatch(/Sakra.*17\.12\.2026.*Gleis Beispiel/); });
});
describe("gefragt, nie geraten", () => {
  const zwei = nach("Wer arbeitet am Donnerstag bei Gleis Beispiel?", sagt("2 Personen arbeiten.", "Beispiel Ben, Max Muster"));
  it("zwei andere Baustellen, zwei Personen, keine Person", () => {
    expect(sagtE("und bei der anderen Baustelle?")).toMatch(/noch 2 andere Baustellen.*Welche meinst du\?/); expect(satz("und bei der anderen Baustelle?", G, { orteAm: () => ["Gleis Beispiel", "Tunnel Probe"] })).toBe("Wer arbeitet am Donnerstag bei Tunnel Probe?");
    expect(sagtE("und bei der anderen Baustelle?", G, { orteAm: () => ["Gleis Beispiel"] })).toMatch(/nur Gleis Beispiel/); expect(sagtE("und bei der anderen Baustelle?", G, { orteAm: () => null })).toMatch(/nicht gelesen/);
    expect(sagtE("schick ihm das", zwei)).toMatch(/mehrere Personen.*An wen/); expect(satz("schick ihnen das", zwei)).toMatch(/^Schick Max Muster und Beispiel Ben eine Nachricht: /);
    expect(sagtE("und wo schläft er?", zwei)).toMatch(/Wen meinst du\?/); expect(sagtE("schick ihm das", nach("Wer fehlt morgen?", sagt("Niemand fehlt.")))).toMatch(/keine Person/);
  });
  it("die Antwort auf Wilys Frage: ein Name genügt", () => { const wahl = folgeLesen("und wo schläft er?", zwei, O).f.vorschlaege; expect(satz("Ben", zwei, { wahl })).toBe("wo schläft Beispiel Ben?"); });
  it("ein Auftrag, der auf « Ja » wartet, wird bei ihm berichtigt", () => expect(folgeLesen("nein, am Freitag", G, { ...O, auftragOffen: true })).toBe(null));
});
describe("warum, zeig, schick", () => {
  it("warum? nennt Quelle, Felder und Grenze ; zeig mir das öffnet das Ziel", () => {
    expect(sagtE("warum?")).toBe("Das steht so hier: Wochenplan. Geschaut habe ich nach: Gleis Beispiel; Donnerstag, 17.12.2026. Daraus folgt: 1 Person arbeitet. Dazu gehört: Gleis Beispiel: Beispiel Ben.");
    expect(folgeLesen("zeig mir das", G, O)).toEqual({ geste: { art: "navigation", ziel: { view: "plan" } } });
  });
  it("nichts gefragt, noch nicht gelesen, kein Recht, nicht lesbar: Wily sagt es und schickt nichts", () => {
    for (const q of ["warum?", "zeig mir das", "schick ihm das"]) { expect(sagtE(q, null), q).toMatch(/noch nichts gefragt/); expect(sagtE(q, gemerkt("Wer fehlt?", null, null)), q).toMatch(/gerade noch/); }
    const nein = nach("Wer arbeitet morgen?", { ...sagt("Das gehört nicht zu deinem Bereich."), art: "refus" }), stumm = nach("Wer arbeitet morgen?", sagt("Wochenplan: nicht gelesen."));
    for (const g of [nein, stumm]) for (const q of ["schick ihm das", "schick das Max Muster"]) expect(sagtE(q, g)).toMatch(/nichts zu schicken/);
    expect(sagtE("warum?", nein)).toMatch(/Profil/); expect(sagtE("warum?", stumm)).toMatch(/nicht lesen/);
  });
  it("danke", () => { expect(sagtE("danke")).toBe("Gern."); });
});
describe("eine Erinnerung für alle Schirme eines Kontos", () => {
  const an = () => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }));
  it("Büro und Telefon teilen sie, ein anderes Konto nicht ; eine späte Antwort und ein Auftrag ändern sie nicht", async () => {
    an(); await fragenTuerLaden(); const gedaechtnis = new Map(), eins = (k) => fragenFaden({ vorrat: { welt: {} }, gedaechtnis, wer: () => k }), a = eins("k1"), b = eins("k1"), c = eins("k2");
    const q = "Wer arbeitet am Donnerstag bei Gleis Beispiel?", stand = erkennen(q, { woerter: W, jetzt });
    a.beginnt(q); a.nach({ frageStand: stand }, { id: "a1", satz: q }); a.antwort(q, sagt("1 Person arbeitet."), W);
    expect(b.folge("und am Freitag?", O).satz).toBe("Wer arbeitet am Freitag bei Gleis Beispiel?"); expect(c.folge("und am Freitag?", O)).toBe(null); expect(b.welt({}).fragenVorher.id).toBe(stand.id);
    b.beginnt("Schick Max Muster eine Nachricht: Hallo dir."); b.vergessen(); expect(a.folge("und am Freitag?", O).satz).toMatch(/Gleis Beispiel/);
    b.beginnt("blub"); b.antwort("blub", { art: "refus", saetze: [{ text: "Diese Frage kenne ich nicht." }] }, W); expect(a.folge("und am Freitag?", O).satz).toMatch(/Gleis Beispiel/);
    b.beginnt("Was brennt heute?"); a.antwort(q, sagt("zu spät"), W); b.antwort("Was brennt heute?", sagt("Zwei Fälle brennen."), W); expect(sagtE("warum?", gedaechtnis.get("k1"))).toMatch(/Zwei Fälle/); expect(b.welt({}).fragenVorher).toBe(null);
  });
  it("AUS: nichts davon", () => { schalterLeserSetzen(() => ({})); const f = fragenFaden(), w = {}; f.beginnt("x"); expect([f.folge("warum?", O), f.welt(w) === w]).toEqual([null, true]); });
});
describe("der Schirm", () => {
  it("die Blase behält die Wörter der Person, auch wenn die Antwort neu gerechnet wird", () => {
    const worte = new Map([["Wer arbeitet am Freitag?", "und am Freitag?"]]), x = mitWorten([{ id: "a1", text: "Wer arbeitet am Freitag?" }], [], worte); expect(x).toEqual([{ id: "a1", text: "und am Freitag?", satz: "Wer arbeitet am Freitag?" }]);
    expect(mitWorten([{ id: "a1", text: "Wer arbeitet am Freitag?", f: 1 }], x, worte)[0].text).toBe("und am Freitag?"); expect(lesartSatz(x[0])).toBe("Wer arbeitet am Freitag?");
  });
  it("ein Brief ist ein Brief, was auch darin steht", () => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })); expect(briefKopf("Schick Beispiel Ben eine Nachricht: Für heute kommt niemand in Frage; niemand ist frei.")).toBe("Schick Beispiel Ben eine Nachricht"); expect(briefKopf("Wer ist frei?")).toBe(null); schalterLeserSetzen(() => ({})); expect(briefKopf("Schick Ben eine Nachricht: Hallo")).toBe(null); });
  it("die Zeit in Worten", () => { const z = (t) => zeitText(zeitLesen(t, jetzt), "2026-12-16", "am Wochenende"); expect(["heute", "am Donnerstag", "nächste Woche", "im Dezember", "am Wochenende", "Wer arbeitet?"].map(z)).toEqual(["heute", "am 17.12.2026", "in KW 52", "im Dezember 2026", "am Wochenende", ""]); });
});

describe("« wer … , obwohl er … » (A1, 26.12.)", () => {
  it("« er » ist der Gefragte, nie die Person von eben", () => { const eine = nach("Wer fehlt morgen?", sagt("Max Muster fehlt.")); for (const q of ["wer ist diese woche nicht gekommen obwohl er im plan stand", "Wer hat gearbeitet, obwohl er krank war?"]) expect(folgeLesen(q, eine, O), q).toBeNull(); });
});

describe("« auf der Baustelle » ohne Baustelle davor (MA-1)", () => {
  it("rien n'a été nommé : la question reste entière ; une Baustelle nommée : elle est reprise", () => {
    const ohne = nach("Wo ist der Leistungsnachweis?", sagt("2 Dokumente passen."));
    expect(folgeLesen("Wer ist heute auf der Baustelle?", ohne, O)).toBeNull();
    expect(satz("wer fehlt auf der Baustelle?")).toBe("wer fehlt am 17.12.2026 bei Gleis Beispiel?");
  });
});
