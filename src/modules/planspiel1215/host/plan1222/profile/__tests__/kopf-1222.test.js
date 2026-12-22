// PLANSPIEL · PLAN 1222 · profile/ — l'ouverture vue par la direction (audit du Chef, AU-1.2, 3.2 à 3.5). Donnée inventée.
import { describe, it, expect } from "vitest";
import { probeStand } from "../../stunde/_probe.js";
import { modellBauen } from "../../ville-chiffres/modell.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { kopfModell, blockade, dringend } from "../kopfModell.js";
import { zielAus, chipsAnlegen } from "../stadt.jsx";
import { modellFuer, modellZaehler } from "../quellen1222.js";
import { profileModell } from "../modell.js";
import { PROFIL_REGELKREISE } from "../../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { ruhig } from "./_schirm.js";
import { PROFILE } from "../daten.js";
import { kopfDarf } from "../kopf.js";

const JETZT = berlinMinuten("2026-12-22", "05:40");
const mitZukunft = (l) => { const s = probeStand(); s.schichten.push(...l.map((x, i) => ({ ...s.schichten[0], id: `z${i}`, gezaehlt: false, faellig: false, verlorenAn: null, offenAn: null, besetzt: false, datum: "2026-12-24", bedingungen: {}, ...x }))); return s; };
const bauen = (stand, o = {}) => kopfModell({ stand, M: modellBauen({ stand, jetzt: JETZT }), jetzt: JETZT, ...o });
const kachel = (m, id) => m.kacheln.find((x) => x.id === id);
const summe = (l) => l.reduce((n, x) => n + x.minuten, 0);
const fall = (id, o = {}) => ({ id, titel: "Fahrer fehlt", wo: "Musterbaustelle 1", frist: JETZT + 60, fristText: "bis gleich", minuten: 450, folge: 2, vorbei: false, zu: false, prioritaet: false, profile: ["Einsatzleitung", "Fuhrpark", "Unterkunft", "Fahrgemeinschaft", "Verwaltung"].map((name, i) => ({ name, rolle: i ? "reagiert" : "handelt" })), ...o });

describe("Rückstand", () => {
  it("je Baustelle, je Ursache und je Schicht ergeben mit dem Rest genau die Summe", () => {
    const d = bauen(probeStand()).rueckstand;
    expect(d.minuten).toBeGreaterThan(0);
    expect(summe(d.projekte) + summe(d.projektRest)).toBe(d.minuten);
    expect(summe(d.schichten) + summe(d.schichtRest)).toBe(d.minuten);
    expect(summe(d.ursachen) + summe(d.schichtRest)).toBe(d.minuten);
    expect(new Set(d.schichten.map((x) => x.id)).size).toBe(d.schichten.length);
  });
  it("die Zukunft steht daneben und ändert die Summe nicht", () => {
    const a = bauen(probeStand()).rueckstand, b = bauen(mitZukunft([{ stunden: 7.5 }])).rueckstand;
    expect(b.minuten).toBe(a.minuten); expect(b.vorUns).toBe(450);
  });
  it("kein Posten, Frist vorbei: der Grund steht an der Schicht", () => {
    const d = bauen(probeStand()).rueckstand;
    expect(d.schichten.find((x) => x.id === "s07").lage).toBe("Posten nicht besetzt");
    expect(d.schichten.every((x) => x.ursache && x.wer)).toBe(true);
  });
});

describe("Blockade", () => {
  it("eine Gefahr steht vorn, auch ohne Stunden", () => {
    const s = probeStand(), alarm = { akut: 1, nichtGelesen: [], meldungen: [{ id: "u1", titel: "Arbeitsunfall", ort: "Musterbaustelle 1", zeitText: "22.12.2026, 05:10 Uhr", akut: true }] };
    const m = bauen(s, { alarm }); expect(m.blockade.art).toBe("alarm"); expect(kachel(m, "blockade").neben).toBe("sofort handeln");
  });
  it("eine geänderte Angabe ändert das Hindernis", () => {
    const vorher = bauen(probeStand()).blockade; expect(vorher).toMatchObject({ art: "glied", ort: "g3" });
    const l = Array.from({ length: 6 }, (_, i) => ({ stunden: 10, datum: "2026-12-24", zeit: { von: `${String(6 + i).padStart(2, "0")}:00`, bis: `${16 + i}:00` }, besetzt: true, stufen: { 1: "ja", 2: "ja", 3: "ja" }, bedingungen: { unterkunft: "blockiert" } }));
    expect(bauen(mitZukunft(l)).blockade).toMatchObject({ art: "ursache", ort: "bed.unterkunft", minuten: 3600 });
  });
  it("was in der nächsten Stunde nicht mehr zu retten ist, geht vor", () => {
    const b = bauen(mitZukunft([{ stunden: 4, datum: "2026-12-22", zeit: { von: "06:00", bis: "10:00" } }])).blockade;
    expect(b.sofort).toBe(true); expect(b.minuten).toBe(240); expect(b.warum).toContain("22.12.2026, 06:00 Uhr");
  });
  it("nicht gelesen ist nicht „keine“", () => { expect(blockade(null, null)).toBeNull(); });
});

describe("Dringend", () => {
  it("ein Vorfall, der fünf Büros trifft, zählt einmal", () => {
    const d = dringend({ stand: { vorgaenge: [fall("a"), fall("b", { frist: JETZT + 5000 }), fall("c", { vorbei: true }), fall("d", { zu: true })] }, fakten: true, fehlt: [] }, null, JETZT);
    expect(d.liste.map((x) => x.id)).toEqual(["a", "b"]); expect([d.rot, d.orange]).toEqual([1, 1]); expect(d.liste[0].profile).toHaveLength(5);
  });
  it("nichts gefunden, aber nicht alles gelesen: kein „nichts“", () => {
    const m = bauen(probeStand(), { vorfaelle: { stand: { vorgaenge: [] }, fakten: true, fehlt: ["Fahrzeuge"] } });
    expect(kachel(m, "dringend")).toMatchObject({ wert: "nicht gelesen", zustand: "ungelesen" });
  });
});

describe("Zuerst und Laden", () => {
  it("eine Baustelle, ihre Frist, ihre Stunden", () => {
    const z = bauen(mitZukunft([{ stunden: 7.5, baustelle: "Musterbaustelle Nord" }, { stunden: 7.5, baustelle: "Musterbaustelle Nord", datum: "2026-12-25" }, { stunden: 8, baustelle: "Musterbaustelle Süd" }])).zuerst;
    expect(z).toMatchObject({ name: "Musterbaustelle Nord", minuten: 900, frist: "24.12.2026, 06:00 Uhr", weitere: 1 }); expect(z.schichten).toHaveLength(2);
  });
  it("beim Laden: „wird gelesen“, nie eine Null und nie grün", () => {
    const m = kopfModell({ laedt: { stand: true, vorfaelle: true, automatik: true }, jetzt: JETZT });
    expect(m.kacheln.map((x) => [x.wert, x.zustand])).toEqual(Array(4).fill(["wird gelesen", "ungelesen"])); expect(m.zuerst).toBeNull();
  });
  it("Aktionen sind keine Stunden", () => {
    const m = bauen(probeStand(), { automatik: { getan: 12, wartet: 3, korrigiert: 1, fehler: 0, aussteht: 2 } });
    expect(kachel(m, "automatik")).toMatchObject({ wert: "12 Aktionen", neben: "3 warten", zustand: "spaet" });
  });
  it("nur die Leitung sieht den Kopf ; das Detail steht im Überblick", () => {
    expect(PROFILE.filter((p) => kopfDarf(p))).toEqual(["chefin", "master"]);
    expect(zielAus({ frage: "ueberblick", ich: "chefin", kopf: "blockade" })).toEqual({ art: "kopf", id: "blockade" });
    expect(zielAus({ frage: "ueberblick", ich: "chefin" })).toBeNull();
  });
});

describe("die Stadt friert nicht ein", () => {
  const app = () => ({ _profil: "einsatzleiter", _heute: "2026-12-22", _q: { karte: {}, katalog: null, leitstand: { weeks: [] } }, faelleLesen: () => [] });
  it("ein Neuzeichnen fragt 250-mal: gerechnet wird einmal", async () => {
    const a = app(), s = probeStand(), b = { chips: {} }; let gefragt = 0;
    Object.defineProperty(a, "stunde", { get: () => s }); a._stunde = {};
    Object.defineProperty(a, "planStadt", { configurable: true, value: () => { gefragt += 1; return b; } });
    chipsAnlegen(a); const vorher = modellZaehler();
    const erste = a.planStadt(); for (let i = 0; i < 250; i += 1) expect(a.planStadt()).toBe(erste);
    expect(gefragt).toBe(1); expect(modellZaehler() - vorher).toBeLessThanOrEqual(1);
  });
  it("gleiche Teile in einem neuen Objekt: nicht neu gerechnet ; ein neuer Teil: neu", () => {
    const a = app(), s = probeStand(), k = (stand) => ({ app: a, profil: "einsatzleiter", stand });
    const m = modellFuer(k({ ...s })), z = modellZaehler();
    expect(modellFuer(k({ ...s }))).toBe(m); expect(modellZaehler()).toBe(z);
    expect(modellFuer(k({ ...s, schichten: [...s.schichten] }))).not.toBe(m);
  });
});

describe("eine leere Liste ist kein Beweis (AU-5.15)", () => {
  const ziele = (stand, schirme) => profileModell({ stand, profil: "einsatzleiter", heute: "2026-12-22", quellen: { regelkreise: PROFIL_REGELKREISE, faelle: { einsatzleiter: [] }, schirme, ziele: { einsatzleiter: { ziele: PROFIL_REGELKREISE.einsatzleiter.ziele.map((z) => ({ id: z.id, text: z.text, stand: "erreicht" })) } } } }).mein.kreis.ziele;
  it("zehn kommende Schichten ohne Antwort: nicht „erreicht“, die Zahl steht da", () => {
    const s = mitZukunft(Array.from({ length: 10 }, () => ({ besetzt: true, stufen: { 1: "ja", 2: "ja", 3: "offen" } }))); s.schichten = s.schichten.filter((x) => String(x.id).startsWith("z"));
    for (const sch of [null, ruhig()]) { const z = ziele(s, sch).find((x) => x.id === "plan_bestaetigt"); expect(z.stand).toBe("still"); expect(z.standText).toBe("10 Schichten nicht bestätigt, Frist läuft"); }
  });
  it("ein leerer Posten: Abweichung", () => { const z = ziele(probeStand(), ruhig()).find((x) => x.id === "unbesetzt"); expect(z).toMatchObject({ stand: "abweichung", standText: "1 Schicht nicht besetzt" }); });
});
