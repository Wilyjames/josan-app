// ============================================================
//  23.12.2026 — OHNE SPERRE KEIN BLOCKIEREN. La même personne, le même papier échu ou absent, Sperre éteinte puis
//  activée, dans chaque endroit du bureau. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as F from "../../data/backendFlag.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js";
import { sperreAktiv, nachweisMarke, erinnerungSatz } from "../../modules/verwaltung/sperreFrage1223.js";
import { gesperrteEinsaetze } from "../../modules/einsatzsteuerung/nachweisSperre1213.js";
import { darfEingeplantWerden } from "../../modules/einsatzsteuerung/logic.js";
import { wochenVorschlag } from "../../lib/planung/wochenVorschlag.js";

const JE_FN = { "plansperre.je_funktion": "ein" };
const TAG = "2026-12-24";
/** `stufe` : aus | sperrt | streng (la case de l'écran, 100 SI). `papier` : echu | fehlt. */
const typen = (stufe) => [{ id: "t", name: "Prüfungsschein SiPo", kategorie: "schein", pflicht: false,
  voraussetzungFuerFunktionen: stufe === "aus" ? [] : ["100"], ...(stufe === "streng" ? { fehltSperrtFuerFunktionen: ["100"] } : {}) }];
const docs = (papier) => (papier === "fehlt" ? [] : [{ id: "d", mitarbeiterId: "ma-1", typId: "t", ablaufAm: "2026-12-10", pruefung: { status: "geprueft" } }]);
// l'attestation libre, échue elle aussi : elle ne porte aucune Sperre
const QUALIS = (papier) => (papier === "fehlt" ? [] : [{ maId: "ma-1", name: "Sicherungsposten", ablauf: "2026-12-10" }]);
const SD = { mitarbeiter: [{ id: "ma-1", name: "Anna Muster", funktionen: ["100 SI"] }, { id: "ma-2", name: "Bernd Beispiel", funktionen: ["100 SI"] }] };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-21T09:00:00Z") }); F._readFromFuerBank(JE_FN); });
afterEach(() => { vi.useRealTimers(); F._readFromFuerBank({}); });

// [papier, stufe, bloqué ?]
const FAELLE = [["echu", "aus", false], ["echu", "sperrt", true], ["echu", "streng", true],
  ["fehlt", "aus", false], ["fehlt", "sperrt", false], ["fehlt", "streng", true]];
const frage = (papier, stufe, funktionen = ["100 SI"]) => sperreAktiv({ maId: "ma-1", maDokumente: docs(papier), dokumentTypen: typen(stufe), einstellungen: SD, funktionen, datum: new Date(`${TAG}T12:00:00`) });

describe.each(FAELLE)("papier %s, case « %s » → bloqué : %s", (papier, stufe, zu) => {
  const kontext = () => ({ stammdaten: SD, maDokumente: docs(papier), dokumentTypen: typen(stufe), maFunktionen: {}, antraege: [], schulungen: [], qualis: QUALIS(papier) });
  const haupt = () => F._readFromFuerBank({ ...JE_FN, "plansperre.haupt_1223": "aus" });

  it("la question, et l'interrupteur général aus → jamais", () => {
    expect(frage(papier, stufe).gesperrt).toBe(zu);
    expect(frage(papier, stufe, ["200 HELFER"]).gesperrt).toBe(false);   // une autre fonction
    haupt(); expect(frage(papier, stufe).gesperrt).toBe(false);
  });
  it("la porte et la pastille du Wochenplan : rouge seulement avec Sperre", () => {
    const u = () => darfEingeplantWerden(SD.mitarbeiter[0], { datum: new Date(`${TAG}T12:00:00`), funktion: "100 SI", name: "Anna Muster" }, kontext());
    const abgelaufen = papier === "echu" ? ["SiPo"] : [];
    expect(u().erlaubt).toBe(!zu);
    const m = nachweisMarke(abgelaufen, u().gruende);
    expect(m ? m.klasse : null).toBe(zu ? "red" : papier === "echu" ? "amber" : null);
    if (zu) expect(m.titel).toContain("gesperrt, weil die Sperre für Prüfungsschein SiPo");
    else if (m) expect(m.titel).toContain("kein Sperrgrund");
    haupt(); expect(u().erlaubt).toBe(true);
  });
  it("l'envoi du plan", () => {
    const e = [{ id: "e", name: "Anna Muster", maId: "ma-1", tag: 3, block: 0, pi: 0, funktion: "100 SI" }];
    const t = () => gesperrteEinsaetze(e, { dokumentTypen: typen(stufe), maDokumente: docs(papier) }, "2026-12-21", SD).length;
    expect(t()).toBe(zu ? 1 : 0);
    haupt(); expect(t()).toBe(0);
  });
  it("la proposition de semaine : proposée sauf si la Sperre ferme", () => {
    const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
    const perDay = Array.from({ length: 7 }, leer); perDay[3] = { ...leer(), funktion: "100 SI" };
    const week = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: ["", "", "", "Bf Test", "", "", ""], addr: "",
      days: Array.from({ length: 7 }, (_, d) => (d === 3 ? { uhrzeit: "08:00-16:00", kunde: "K" } : {})), pers: [{ perDay }] }] };
    // Bernd a un titre valable mais n'est pas dans la liste : Anna est la seule libre
    const r = wochenVorschlag({ week, ctxFuer: () => ({ sd: SD, namen: ["Anna Muster"], qualis: QUALIS(papier), tuerKontext: kontext() }) });
    expect(r.zeilen.map((z) => z.vorschlag)).toEqual([zu ? null : "Anna Muster"]);
  });
});

it("maPlanbar : l'interrupteur général garde les motifs en Hinweise, et l'écran peut poser la question d'essai", () => {
  F._readFromFuerBank({ "plansperre.haupt_1223": "aus" });
  const a = [docs("echu"), typen("sperrt"), ["100 SI"], new Date(`${TAG}T12:00:00`), SD];
  expect(maPlanbar(...a, { maId: "ma-1" })).toMatchObject({ planbar: true, gruende: [], hinweise: [{ typId: "t", hinweis: true }] });
  expect(maPlanbar(...a, { maId: "ma-1", trotzHaupt: true }).planbar).toBe(false);
});
it("un papier valable mais pas encore contrôlé n'est ni échu ni absent : il ne retient pas l'envoi", () => {
  const u = sperreAktiv({ maId: "ma-1", maDokumente: [{ id: "d", mitarbeiterId: "ma-1", typId: "t", ablaufAm: "2027-12-10", pruefung: { status: "unklar" } }], dokumentTypen: typen("sperrt"), einstellungen: SD, funktionen: ["100 SI"], datum: new Date(`${TAG}T12:00:00`) });
  expect([u.gesperrt, u.offen.length]).toEqual([false, 1]);
});
it("les phrases du rappel", () => {
  expect(erinnerungSatz({ name: "SiPo", ablauf: "2026-12-30" }, "2026-12-23")).toBe("Nachweis SiPo läuft am 30.12.2026 ab — Verwaltung kümmert sich, kein Sperrgrund");
  expect(erinnerungSatz({ name: "SiPo", ablauf: "2026-12-10" }, "2026-12-23")).toContain("am 10.12.2026 abgelaufen");
  expect(erinnerungSatz({ fehlt: true })).toBe("Nachweis fehlt — Verwaltung kümmert sich, kein Sperrgrund");
});
