// INFO-STANDARD · Projekte et Projektierung (K11, 23.12.2026), clé projekte:info_standard_1223. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { projekteLage, infoProjekteAn } from "../lage1223.js";
import { projektIst } from "../logic.js";
import { projektierungLage } from "../../projektierung/lage1223.js";
import { heuteZuTun } from "../../projektierung/heuteZuTun.js";
import HeuteZuTun from "../../projektierung/components/HeuteZuTun.jsx";
import ReicheTafel from "../../gemeinsam/ReicheTafel.jsx";

afterEach(() => _readFromFuerBank(null));
const leer = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" }, leerP = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
/** Une semaine : le même homme du lundi au vendredi, 7,5 Std. par jour. */
const woche = (tag, monday, fn = "100 SI", wer = "Lili", pnr = "P-1") => ({ tag, monday, blocks: [{ addr: "", rechnr: "", mat: [], titles: ["Hbf Speyer", "", "", "", "", "", ""],
  days: [0, 1, 2, 3, 4].map(() => ({ ...leer, uhrzeit: "07:00-15:00", kunde: "Kunde Eins", pnr })).concat([leer, leer]), pers: [{ perDay: [0, 1, 2, 3, 4].map(() => ({ ...leerP, funktion: fn, gemeldet: wer })).concat([leerP, leerP]) }] }] });
const W1 = woche("02.11-08.11.26", "2026-11-02T00:00:00.000Z"), W2 = woche("09.11-15.11.26", "2026-11-09T00:00:00.000Z"), W3 = woche("16.11-22.11.26", "2026-11-16T00:00:00.000Z", "325 BÜP", "Mo");
const P = { id: "p1", titel: "Speyer", kunde: "Kunde Eins", pnr: "P-1", anrs: [], sollStunden: { 100: 45 }, zeitraum: { von: "2026-11-02", bis: "2026-11-30" } };
const std = (l) => Math.round(l.liste.zeilen.reduce((s, z) => s + parseFloat(z[z.length - 1].replace(".", "").replace(",", ".")), 0) * 10) / 10;
const lage = (o) => projekteLage({ projekte: [P], weeks: [W1, W2, W3], heute: "2026-11-11", ...o });

describe("Projekte", () => {
  it("clé absente : éteinte ; seul « an » allume", () => { expect(infoProjekteAn()).toBe(false); _readFromFuerBank({ "projekte:info_standard_1223": "1" }); expect(infoProjekteAn()).toBe(false); _readFromFuerBank({ "projekte:info_standard_1223": "an" }); expect(infoProjekteAn()).toBe(true); });
  it("plus d'heures que commandé : le jour du dépassement, ce qui vient encore, et la liste fait le nombre", () => {
    const l = lage(), p = l.punkte[0], ist = projektIst({ weeks: [W1, W2, W3], projekt: P, heute: "2026-11-11" });
    expect(ist.gesamtStunden).toBe(60); expect(p).toMatchObject({ gruppe: "jetzt", ton: "rot", was: "Speyer: 15 Std. mehr gearbeitet als bestellt", zahl: "60 Std. von 45 Std.", knopf: "Nachtrag vorbereiten" });
    expect(p.zeit).toBe("seit 10.11.2026");   // 37,5 la première semaine, 45 le lundi, 52,5 le mardi
    expect(p.folge).toBe("Bis 20.11.2026 kommen 52,5 Std. in 7 Schichten dazu."); expect(std(p)).toBe(60); expect(p.liste.summe).toBe("8 Schichten, zusammen 60 Std.");
    expect(l.satz).toBe("Bei 1 von 1 Projekt wurde mehr gearbeitet als bestellt, zusammen 15 Std.; ein Nachtrag fehlt.");
    for (const x of l.punkte) for (const f of ["Warum?", "Was passiert sonst?", "Was tun, und wer?", "Woher weiß die App das?"]) expect(x.fragen.find(([q]) => q === f)[1], `${x.key} ${f}`).toBeTruthy();
  });
  it("fonctions non commandées : une ligne par projet, la liste exacte des Schichten à venir", () => {
    const p = lage().punkte.find((x) => x.key === "p1|lv"); expect(p).toMatchObject({ zahl: "5 Schichten", gruppe: "woche", zeit: "16.11.2026 bis 20.11.2026", folge: "37,5 Std. ohne Grundlage im Leistungsverzeichnis." }); expect(p.liste.zeilen).toHaveLength(5); expect(std(p)).toBe(37.5);
  });
  it("un Nachtrag ouvert est nommé dans la ligne des heures, pas une seconde fois ; seul, il a sa ligne avec sa date", () => {
    const n = { id: "n1", projektId: "p1", nr: "N-001", status: "eingereicht", betreff: "Mehrstunden", ts: "2026-11-05T08:00:00Z", verlauf: [{ ts: "2026-11-06T08:00:00Z" }] }, l = lage({ nachtraege: [n] });
    expect(l.punkte.filter((x) => x.key === "p1|nt")).toEqual([]); expect(l.punkte[0]).toMatchObject({ knopf: "Nachtrag N-001 öffnen", ziel: "projekte.nachtraege" }); expect(l.satz).not.toMatch(/fehlt/);
    const ruhig = projekteLage({ projekte: [{ ...P, sollStunden: { 100: 900 } }], weeks: [W1], heute: "2026-11-11", nachtraege: [n] }); expect(ruhig.punkte.map((x) => x.key)).toEqual(["p1|nt"]); expect(ruhig.punkte[0].zeit).toBe("der älteste seit 06.11.2026"); expect(ruhig.satz).toBe("Das Projekt bleibt bei den bestellten Stunden.");
    expect(lage({ nachtraege: [{ ...n, status: "genehmigt" }] }).satz).not.toMatch(/fehlt/);
  });
  it("heures corrigées à la main : pas de jour inventé, pas de liste fausse", () => { const p = lage({ projekte: [{ ...P, istKorrektur: { 100: 80 } }] }).punkte[0]; expect(p.was).toMatch(/35 Std\./); expect(p.zeit).toMatch(/von Hand korrigiert/); expect(p.liste).toBe(null); expect(p.listeFehlt).toBeTruthy(); });
  it("sans heures commandées : pas mesurable, jamais « im Rahmen » ; numéros sans projet : leur liste", () => {
    const l = lage({ projekte: [{ ...P, sollStunden: {} }], unbekannt: [{ pnr: "P-7", anr: "", kunde: "", baustelle: "Worms" }] }); expect(l.satz).toMatch(/nicht messbar/); expect(l.punkte.map((x) => x.key)).toEqual(["ohne-soll", "ohne-projekt"]); expect(l.punkte[1].liste.zeilen).toHaveLength(1); expect(projekteLage({}).satz).toBe("Noch kein Projekt angelegt.");
  });
});

describe("Projektierung", () => {
  const s = (tag, mehr) => ({ schluessel: "S" + tag, weekTag: "W", bi: tag % 2, tag, datum: `2026-11-1${tag}`, baustelle: tag % 2 ? "Speyer" : "Worms", uhrzeit: "07:00-15:00", gruende: ["sicherungspersonal_gesetzt"], ...mehr });
  const tafel = (o) => ({ zeilen: [], ohneSipla: [], kpis: { schichtenKommend: 9, schichtenMitSipla: 0, ohneSipla: 0, schichten: { geprueft: 0 } }, ...o }), rechne = (t, abgleich = { schichten: [] }) => projektierungLage({ tafel: t, bereit: true, zeilen: heuteZuTun({ tafel: t, abgleich, heute: "2026-11-11", mitQuellen: true }).zeilen });
  it("Schichten sans Sicherungsplan : une cause, une ligne, même sur plusieurs Kästen ; le nombre est la liste", () => {
    const l = rechne(tafel({ ohneSipla: [s(1), s(2), s(3), s(4)], kpis: { schichtenKommend: 9, schichtenMitSipla: 0, ohneSipla: 4, schichten: {} } })); expect(l.punkte).toHaveLength(1);
    expect(l.punkte[0]).toMatchObject({ was: "4 Schichten ohne Sicherungsplan-Nummer auf 2 Baustellen", zahl: "4 Schichten", zeit: "11.11.2026 bis 14.11.2026" }); expect(l.punkte[0].liste.zeilen).toHaveLength(4); expect(l.punkte[0].liste.ziele[1]).toEqual({ view: "plan", weekTag: "W", bi: 0 });
    expect(l.satz).toBe("Ab heute stehen 9 Schichten im Wochenplan, keine nennt einen Sicherungsplan. Bei 4 fehlt die Nummer, obwohl ein Plan zu erwarten ist.");
  });
  it("chaque sorte de tâche répond ; l'écart d'aujourd'hui passe devant", () => {
    const zeile = (aufgabe, n) => ({ aufgabe, nummer: "XX-" + n, id: "d" + n, naechste: `2026-11-1${n}`, baustelle: "Speyer", geltung: { von: "2026-11-01", bis: "2026-11-13" }, eintrag: { geaendert: "2026-11-02T08:00:00Z" }, schichten: [s(3), s(5)], ziel: { view: "plan" } });
    const l = rechne(tafel({ zeilen: ["lesen", "projektieren", "pruefen", "plan_erneuern", "ablauf_beachten"].map((a, i) => zeile(a, i + 2)) }), { schichten: [s(1, { stand: "abweichung", nummer: "XX-9", ziel: { view: "plan" }, saetze: ["Es fehlt eine Sicherungsaufsicht."] }), s(2, { stand: "nicht_besetzt", nummer: "XX-8", ziel: { view: "plan" }, rollen: [{ rolle: "sicherungsposten", fehlt: 2 }] })] });
    expect(l.punkte).toHaveLength(7); expect(l.punkte[0]).toMatchObject({ gruppe: "jetzt", ton: "rot" }); for (const p of l.punkte) { expect(p.fragen).toHaveLength(5); for (const [f, a] of p.fragen) expect(a, p.key + f).toBeTruthy(); expect(p.liste.summe).toBe(p.zahl); }
    expect(l.punkte.find((p) => p.key.startsWith("plan_erneuern"))).toMatchObject({ folge: "1 Schicht liegt nach dem Ablauf.", zahl: "1 Schicht" }); expect(l.punkte.find((p) => p.key.startsWith("besetzung_leer")).folge).toBe("Es fehlen je Schicht 2 Sicherungsposten.");
  });
  it("l'écran : clé éteinte, la liste d'hier ; allumée, la tafel ; liste non lue : toujours dit", () => {
    const zeig = (p) => renderToStaticMarkup(createElement(HeuteZuTun, { data: { weeks: [] }, eintraege: [], ohneDossiers: true, heute: "2026-11-11", ...p })); expect(zeig()).toMatch(/projektierung-zu-tun/); expect(heuteZuTun({ tafel: tafel({ ohneSipla: [s(1)] }), abgleich: { schichten: [] }, heute: "2026-11-11" }).zeilen[0]).not.toHaveProperty("quellen");
    _readFromFuerBank({ "projekte:info_standard_1223": "an" }); expect(zeig()).toMatch(/projektierung\.lage/); expect(zeig()).toMatch(/Ab heute steht keine Schicht/); expect(zeig({ nichtGelesen: true })).toMatch(/konnte nicht gelesen werden/);
  });
});
it("la tafel : cinq lignes, le reste au bouton, un seul bouton plein", () => {
  const punkte = Array.from({ length: 7 }, (_, i) => ({ key: "k" + i, gruppe: "woche", ton: "orange", was: "Fall " + i, zeit: "", folge: "x", fragen: [], zahl: "", liste: null, knopf: "Öffnen", los: () => {} })), h = renderToStaticMarkup(createElement(ReicheTafel, { titel: "T", satz: "S", punkte, anker: "x" }));
  expect(h.match(/tafel\.punkt/g)).toHaveLength(5); expect(h).toContain("Alle zeigen (7)"); expect(h.match(/btn-dark/g)).toHaveLength(1);
});
