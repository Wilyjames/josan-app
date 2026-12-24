// S5, 24.12.2026 — « Kannst du einspringen? » : von der leeren Stelle bis zur Antwort. Erfundene Namen.
import { describe, expect, it } from "vitest";
import { fragenAusFall, frageVon } from "../../zwillingNeu/kern/fragen1224.js";
import { bittenBauen, fristEinspringen } from "../../planenSmart/gemeinsam/bitte.js";
import { antwortenZu, einspringen, ohneZugangMerken } from "../josanTat.js";
import { fuerDichKarte } from "../../anforderungen/fuerDichAnsicht.js";
import { anforderungZeile } from "../../anforderungen/dispoAnsicht.js";
import { anforderungKarte } from "../../chat/maKanaele/todoKarten.js";

const JETZT = Date.parse("2026-12-24T13:00:00Z"), KEY = "21.12-27.12.26|3|4";   // 14:00 in Berlin
const P = (n, stand = "möglich", option = null) => ({ person: `Person ${n}`, personId: `m-${n}`, funktion: "100 SI", stand, option, gruende: [] });
const FALL = { id: "posten-x", sorte: "Stelle unbesetzt", baustelle: "Testdorf BÜ", fristIso: "2026-12-25T06:00", rechnung: { ids: [KEY], kand: KEY }, ersatz: { personen: [P(1), P(2), P(3, "vorgeschlagen", 2), P(4, "vorgeschlagen", 1), P(5)] } };
const leute = async () => [1, 2, 3, 4, 5].map((n) => ({ id: `m-${n}`, name: `Person ${n}` }));
const anf = (n, ja, mehr = {}) => ({ typ: "verfuegbarkeit_abfragen", erstellt_am: "2026-12-24T12:00:00Z", details: { bezug: { schicht: KEY } }, empfaenger: [{ name: `Person ${n}`, mitarbeiter_id: `m-${n}`, antwort: ja === null ? null : { ja } }], ...mehr });

describe("wen Josan fragt", () => {
  const frage = frageVon({ fragen: fragenAusFall(FALL) });
  it("die Vorgeschlagenen zuerst ; ohne Schicht, Ort oder Beginn : niemand", () => {
    expect(frage.art).toBe("einspringen"); expect(frage.personen.map((p) => p.id)).toEqual(["m-4", "m-3", "m-1", "m-2", "m-5"]);
    for (const k of ["baustelle", "fristIso", "rechnung", "ersatz"]) expect(fragenAusFall({ ...FALL, [k]: null })).toEqual([]);
  });
  it("drei auf einmal ; wer schon gefragt ist, wird nicht noch einmal gefragt, seine Antwort steht da", async () => {
    const erst = await einspringen(frage.personen, leute, async () => ({ anforderungen: [] })); expect(erst.personen.map((p) => p.maId)).toEqual(["m-4", "m-3", "m-1"]); expect(erst.antworten).toEqual([]);
    const dann = await einspringen(frage.personen, leute, async () => ({ anforderungen: [anf(4, true), anf(3, false), anf(1, null), anf(2, true, { details: { bezug: { schicht: "andere|1|1" } } }), anf(5, true, { zurueckgezogen_am: "2026-12-24T12:30:00Z" })] }));
    expect(dann.personen.map((p) => p.maId)).toEqual(["m-2", "m-5"]);
    expect(dann.antworten).toEqual([{ wort: "Kann einspringen", namen: "Person 4" }, { wort: "Kann nicht", namen: "Person 3" }, { wort: "Noch keine Antwort", namen: "Person 1" }]);
  });
  it("der Name aus dem Fall, nicht der des Kontos ; wer keinen Zugang hat, macht Platz und bleibt genannt", async () => {
    const lesung = { anforderungen: [{ ...anf(4, true), empfaenger: [{ name: "Konto 7", mitarbeiter_id: "M-4", antwort: { ja: true } }] }] }; ohneZugangMerken(["Person 3"]);
    const r = await einspringen(frage.personen, leute, async () => lesung); expect(r.personen.map((p) => p.maId)).toEqual(["m-1", "m-2", "m-5"]);
    expect(r.antworten).toEqual([{ wort: "Kann einspringen", namen: "Person 4" }, { wort: "Kein Zugang zur App, bitte anrufen", namen: "Person 3" }]);
  });
  it("die Anfragen sind nicht lesbar : Fehler, niemand wird zweimal gefragt", async () => { await expect(einspringen(frage.personen, leute, async () => null)).rejects.toThrow(); expect(() => antwortenZu(null, KEY)).toThrow(); });
  it("die Anfrage nennt Tag, Uhrzeit und Ort, sagt dass es nur eine Frage ist, und trägt die Schicht", () => {
    const { bitten, frist } = bittenBauen({ art: "einspringen", personen: [{ maId: "m-4", name: "Person 4", schicht: frage.personen[0].schicht }], jetztMs: JETZT });
    expect(bitten[0].typ).toBe("verfuegbarkeit_abfragen"); expect(bitten[0].details.bezug).toEqual({ schicht: KEY, baustelle: "Testdorf BÜ", datum: "2026-12-25" }); expect(bitten[0].id).toMatch(/^[A-Za-z0-9._:-]{1,80}$/);
    expect(bitten[0].details.text).toMatch(/^Kannst du am Fr 25\.12\.2026 ab 06:00 Uhr in Testdorf BÜ .*einspringen\?/); expect(bitten[0].details.text).toContain("nur eine Frage"); expect(frist.text).toBe("25.12.2026, 04:00 Uhr");
  });
  it("die Frist liegt immer vor der Schicht ; schon begonnen : keine Anfrage", () => {
    expect(fristEinspringen("2026-12-30T06:00", JETZT).text).toBe("25.12.2026, 18:00 Uhr"); expect(fristEinspringen("2026-12-24T16:00", JETZT).text).toBe("24.12.2026, 15:00 Uhr");
    expect(fristEinspringen("2026-12-24T13:00", JETZT)).toBe(null); expect(bittenBauen({ art: "einspringen", personen: [{ maId: "m", name: "A", schicht: { ...frage.personen[0].schicht, beginn: "2026-12-24T10:00" } }], jetztMs: JETZT })).toEqual({ bitten: [], ohneAkte: [], frist: null });
  });
});

describe("die Antwort", () => {
  const a = { id: "x", typ: "verfuegbarkeit_abfragen", fluss: "verfuegbarkeit", details: { text: "Kannst du …?", bezug: { schicht: KEY } }, faelligkeit: { gruppe: "dringend", etikett: "in 3 Std." } };
  it("der Mitarbeiter antwortet mit einem Tipp, in « Für dich » und im Chat ; eine Anfrage ohne Schicht führt wie bisher ins Profil", () => {
    expect(fuerDichKarte(a)).toMatchObject({ titel: "Kannst du einspringen?", jaNein: true, jaNeinWorte: ["Ja, ich kann", "Nein, ich kann nicht"], ziel: null });
    expect(anforderungKarte(a).knoepfe.map((k) => k.antwort)).toEqual([{ ja: true }, { ja: false }]);
    const alt = { ...a, details: { text: "KW 47" } }; expect(fuerDichKarte(alt)).toMatchObject({ jaNein: false, ziel: "profil" }); expect(fuerDichKarte(alt).jaNeinWorte).toBe(undefined); expect(anforderungKarte(alt).knoepfe[0].ziel).toBe("profil");
  });
  it("die Disposition liest « kann » oder « kann nicht », nicht nur « erledigt »", () => {
    const z = anforderungZeile({ ...a, gesamt: 2, erledigt: 2, empfaenger: [{ profil: "1", name: "A", status: "erledigt", antwort: { ja: true } }, { profil: "2", name: "B", status: "erledigt", antwort: { ja: false } }, { profil: "3", name: "C", status: "offen" }] });
    expect(z.empfaenger.map((e) => e.kann)).toEqual([true, false, undefined]);
  });
});

describe("die Karte", () => {
  it("die Taste heißt « Fragen, wer einspringen kann » ; nichts ist gesendet", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server"), { createElement: h } = await import("react"), { default: Karte } = await import("../components/JosanTatKarte.jsx");
    const t = renderToStaticMarkup(h(Karte, { t: { art: "bitte", frage: frageVon({ fragen: fragenAusFall(FALL) }) }, akteur: { drole: "einsatzleiter" }, klasse: "jd-g" })); expect(t).toContain("Fragen, wer einspringen kann"); expect(t).not.toContain("(5)"); expect(t).not.toContain("Senden");
  });
});
