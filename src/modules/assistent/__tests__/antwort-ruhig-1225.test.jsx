// 25.12.2026 · josan:antwort_ruhig_1225 — l'endroit où Wily répond (ordre du Chef). Que des données inventées.
import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import AntwortRuhig from "../antwortRuhig/AntwortRuhig.jsx";
import { alsText, angenommen, betrag, geordnet, nurGeld, spaltenVon, verteilen, zeilenVon } from "../antwortRuhig/zeilen.js";
import { ANTWORT_RUHIG_SCHALTER, antwortRuhigAn, antwortRuhigSetzen, ruhigFuer } from "../antwortRuhig/schalter.js";
import { zurueckUm } from "../antwortRuhig/feldUnten.js";
import { gliedern } from "../../../lib/assistent/lesart.js";

const F = { art: "antwort", saetze: [
  { text: "Morgen arbeiten 2 Personen.", kopf: true, quelleText: "Wochenplan KW 52" },
  { text: "Das kommt.", block: "was_jetzt", karte: { name: "Nächster Schritt", zeile: "Den Plan senden.", pastille: "Dran: Disposition" } },
  { block: "eingeplant", karte: { name: "Beispiel Ben", zeile: "Testdorf BÜ · 06:00–14:00", pastille: "SIPO" } },
  { block: "eingeplant", karte: { name: "Muster Mia", zeile: "Probeheim · 22:00–06:00", pastille: "SAKRA" } },
  { text: "Eine Meldung ist nicht gelesen.", grenze: true },
], gesten: [{ id: "plan", art: "oeffnen", text: "Plan öffnen" }], vorschlaege: [] };
const X = { id: "a1", text: "wer arbeitet morgen", satz: "Wer arbeitet morgen?", zeit: "2026-12-25T01:00:00Z", f: F, e: { verstanden: [{ feld: "zeit", text: "morgen" }] } };
const bild = (p) => renderToStaticMarkup(<AntwortRuhig eintrag={X} zeit="02:00" laeuft={false} spricht={false} kannLesen onLesen={() => {}} onVorschlag={() => {}} onGeste={() => {}} verstanden={<i>VERSTANDEN</i>} {...p} />);
afterEach(() => antwortRuhigSetzen(null));

describe("der Schalter", () => {
  it("aus, solange niemand ihn anmacht ; nur Büroprofile, nie der Mitarbeiter", () => {
    expect(antwortRuhigAn()).toBe(false); antwortRuhigSetzen(true);
    expect(ruhigFuer({ drole: "chefin" })).toBe(true); expect(ruhigFuer({ drole: "chefin" }, true)).toBe(false); expect(ruhigFuer({ person: { maId: "m1" } })).toBe(false);
    expect(readFileSync("docs/schalter/josan-antwort-ruhig-1225.md", "utf8")).toContain(ANTWORT_RUHIG_SCHALTER);
  });
});

describe("die Zeilen", () => {
  it("eine Zeile je Ding, dieselben Spalten für den Block, erst die Angaben, dann « Was jetzt? »", () => {
    const b = geordnet(gliedern(F).bloecke); expect(b.map((x) => x.id)).toEqual(["eingeplant", "was_jetzt"]);
    const z = zeilenVon(b[0]); expect(z.map((x) => [x.name, x.teile, x.pille])).toEqual([["Beispiel Ben", ["Testdorf BÜ", "06:00–14:00"], "SIPO"], ["Muster Mia", ["Probeheim", "22:00–06:00"], "SAKRA"]]); expect(spaltenVon(z)).toBe(2);
  });
  it("ein Satz mit Komma bleibt ein Satz ; ungleiche Zeilen haben eine Spalte und verlieren kein Zeichen", () => {
    const b = { karten: [], liste: [], saetze: [{ text: "Beispiel Ben: besondere Fahrt, 19.12.2026, fehlt seit 6 Tagen" }, { text: "Muster Mia: Sie ist da. Das ist ein Satz, kein Datensatz" }] }, z = zeilenVon(b);
    expect(z[0].teile).toHaveLength(3); expect(z[1].teile).toHaveLength(1); expect(spaltenVon(z)).toBe(1); expect(`${z[0].name}: ${z[0].teile.join(z[0].trenner)}`).toBe(b.saetze[0].text);
  });
  it("angenommen : nur, wenn der gelesene Satz ein anderer ist", () => {
    expect(angenommen(X)).toBe(""); expect(angenommen({ ...X, text: "und morgen" })).toBe("Wer arbeitet morgen?"); expect(angenommen({ ...X, text: "x", briefing: true })).toBe("");
  });
  it("Kopieren nimmt Satz, Zeilen und Hinweise mit", () => {
    const t = alsText(gliedern(F)); for (const w of ["Morgen arbeiten 2 Personen.", "Eingeplant:", "– Beispiel Ben · Testdorf BÜ · 06:00–14:00 · SIPO", "Eine Meldung ist nicht gelesen."]) expect(t).toContain(w);
  });
});

describe("lange Antworten", () => {
  const b = (saetze, karten = []) => ({ id: "fakten", titel: "Fakten", karten, liste: [], saetze: saetze.map((text) => ({ text })) });
  it("ein Name mit Komma trägt seinen Wert, wenn nach dem Doppelpunkt eine Zahl steht (26.12.)", () => {
    const f = (text) => { const [z] = zeilenVon({ karten: [], liste: [], saetze: [{ text }] }); return [z.name, z.teile]; };
    expect(f("Zeit, einen Tankbeleg zu prüfen: 96 Stunden (Von der Leitung festgelegt).")).toEqual(["Zeit, einen Tankbeleg zu prüfen", ["96 Stunden (Von der Leitung festgelegt)."]]);
    expect(f("Heute, sagt er: alles gut")[0]).toBe(""); expect(f("Am 3. Tag, sagt er: 5 Leute, 2 Autos")[0]).toBe("");
  });
  it("eine Woche : der Tag darüber, je Ort eine Zeile mit Leuten und Zeit ; Kopieren behält den Satz", () => {
    const s = "Montag, 21.12.2026, Testdorf BÜ, 07:00–15:00: Beispiel Ben (150 SA), Muster Mia (100 SI)", [z] = zeilenVon(b([s])); expect([z.gruppe, z.name, z.teile]).toEqual(["Montag, 21.12.", "Testdorf BÜ", ["Beispiel Ben (150 SA), Muster Mia (100 SI)", "07:00–15:00"]]);
    expect(alsText({ kopf: null, bloecke: [b([s])], hinweise: [], rueckfrage: null })).toContain(s);
  });
  it("Beträge untereinander, « Minus » davor ; sobald eine Zeile kein Betrag ist, nicht", () => {
    expect(nurGeld(zeilenVon(b(["Kosten: 16.775,65 €", "Ergebnis: 16.772,65 € Minus"])))).toBe(true); expect(betrag("16.772,65 € Minus")).toBe("Minus 16.772,65 €"); expect(nurGeld(zeilenVon(b(["Kosten: 1,00 €", "Stand: offen"])))).toBe(false);
  });
  it("ein langer Fall zeigt Lage, Frist und Weg A ; der Rest ist da, hinter « Einzelheiten »", () => {
    const zeile = "Zugeordnet ist keines.\nEs geht um 37,5 Std.\nFrist: 25.12.2026, 07:00 Uhr.\nWeg A: Kleinwagen zuordnen\nDas Fahrzeug steht bereit.", [z] = zeilenVon(b([], [{ name: "Testdorf: Fahrzeug fehlt", zeile }]));
    expect(z.kurz).toEqual(["Zugeordnet ist keines.", "Frist: 25.12.2026, 07:00 Uhr.", "Weg A: Kleinwagen zuordnen"]); expect([...z.kurz, ...z.mehr].sort()).toEqual(zeile.split("\n").sort());
  });
  it("« Erinnern: Beispiel Ben » steht in Bens Zeile, einmal ; ohne passende Zeile bleibt der Knopf unten", () => {
    const h = bild({ eintrag: { ...X, f: { ...F, gesten: [{ id: "a", text: "Erinnern: Beispiel Ben" }, { id: "b", text: "Erinnern: Fremd Fritz" }] } } });
    expect(h.indexOf('aria-label="Erinnern: Beispiel Ben"')).toBeLessThan(h.indexOf("Muster Mia")); expect(h.match(/geste-a"/g)).toHaveLength(1); expect(h).toContain(">Erinnern: Fremd Fritz<");
    expect(verteilen([{ id: "c", text: "Erinnern: Ben" }], [{ name: "Ben" }, { name: "Ben" }]).unten).toHaveLength(1);
  });
});

describe("ein Block, eine Reihe", () => {
  it("die Knöpfe zuerst, dann die Icons mit Namen, dann die Uhrzeit ; nichts davon ein zweites Mal", () => {
    const h = bild({ urteil: { wert: null, geben: () => {} } }), stelle = (x) => h.indexOf(x);
    const reihe = ["assistent.geste-plan", "assistent.vorlesen", "assistent.kopieren", "assistent.quelle-knopf", "assistent.rueckmeldung.hilfreich", "assistent.rueckmeldung.nicht", "02:00"].map(stelle);
    expect(reihe.every((n) => n > 0)).toBe(true); expect([...reihe].sort((a, b) => a - b)).toEqual(reihe); expect(h.match(/02:00/g)).toHaveLength(1);
    for (const b of h.match(/<button[^>]*jr-ic[^>]*>/g)) expect(b).toMatch(/title="[^"]+" aria-label="[^"]+"/);
  });
  it("« Verstanden », Quelle und « hilfreich » stehen nicht mehr unter der Antwort", () => { const h = bild({ urteil: { wert: null, geben: () => {} } }); for (const w of ["VERSTANDEN", "Wochenplan KW 52", "War das hilfreich"]) expect(h).not.toContain(w); });
  it("ohne Urteil keine Daumen ; beim Warten keine Reihe ; ein gesperrter Knopf sagt warum", () => {
    expect(bild()).not.toContain("rueckmeldung"); expect(bild({ eintrag: { ...X, denkt: true } })).not.toContain("jr-tun");
    expect(bild({ eintrag: { ...X, f: { ...F, gesten: [{ id: "x", text: "Senden", refus: { text: "Dafür fehlt dir das Recht." } }] } } })).toMatch(/disabled=""[^>]*title="Dafür fehlt dir das Recht\."/);
  });
  it("die Annahme als Satz, mit « Ändern »", () => { const h = bild({ eintrag: { ...X, text: "und morgen" }, onAendern: () => {} }); expect(h).toContain("Ich habe „Wer arbeitet morgen?“ verstanden."); expect(h).toContain("Ändern"); });
});

describe("das Feld am Fuß", () => {
  it("eine kurze Antwort : die Seite geht genau so weit zurück, dass das Feld am Fuß liegt ; nie vorwärts, nie über den Anfang", () => {
    expect(zurueckUm({ feld: 740, hoehe: 950, abstand: 12, oben: 600 })).toBe(198); expect(zurueckUm({ feld: 938, hoehe: 950, abstand: 12, oben: 600 })).toBe(0); expect(zurueckUm({ feld: 740, hoehe: 950, abstand: 12, oben: 50 })).toBe(50);
  });
});

describe("AssistentFrage", () => {
  const q = readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8"), css = readFileSync("src/modules/assistent/antwortRuhig/ruhig.css", "utf8");
  it("AUS bleibt die Antwort von gestern im Code ; AN höchstens drei Beispiele, weg nach der ersten Frage", () => {
    expect(q).toContain(": <AntwortPremium Standard={Antwort}"); expect(q).toContain("slice(0, ruhig ? 3 : undefined)"); expect(q).toContain("!faden.some((x) => !x.briefing || x.beginnt)");
  });
  it("720 px, 12 px, 28 px ; kein :has(), kein !important", () => { expect(css).toContain("--jr-spalte:45rem"); expect(css).toContain("margin:.75rem 0 0;color"); expect(css).toContain("margin:0 0 1.75rem"); expect(css.replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/:has\(|!important/); });
});
