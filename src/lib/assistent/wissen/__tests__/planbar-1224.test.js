// fix:josan_planbar_frage_1224 (24.12.2026, C4-ABNAHME-3) — « Warum ist … nicht planbar? » est une question, et la cause dite est celle qui bloque. Noms inventés.
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../../schalterKarte.js";
import { frageStellen } from "../../faktenraum.js";
import { auftragAusSatz } from "../../auftragAusSatz.js";
import { istFrageSatz, nurFrage, fragtPlanbar, gruendeFuer } from "../planbar1224.js";

let karte = {}; schalterLeserSetzen(() => karte); afterAll(() => schalterLeserSetzen(null));
const PROD = { "josan:wissen_voll_1213": "an", "josan:voll_handeln_1213": "an", "josan:katalog_ziel_1214": "an" }, KEY = "fix:josan_planbar_frage_1224";
beforeEach(() => { karte = { ...PROD, [KEY]: "an" }; });
const typ = (id, name, kategorie, dazu = {}) => ({ id, name, kategorie, warnungTage: [30], ...dazu });
const doc = (id, mitarbeiterId, typId, ablaufAm) => ({ id, mitarbeiterId, typId, ablaufAm, createdAt: "2026-01-01", pruefung: { status: "geprueft" } });
const welt = (tief = (v) => ({ voll: v, dokumentTypen: v.dokumentTypen.filter((t) => t.kategorie !== "medizinisch").map(({ id, name, kategorie, warnungTage }) => ({ id, name, kategorie, warnungTage })), maDokumente: v.maDokumente.filter((d) => d.typId !== "med") })) => { const vw = {
  dokumentTypen: [typ("med", "Bahnarzt-Untersuchung", "medizinisch", { pflicht: true }), typ("eh", "Erste Hilfe", "schein"), typ("si", "Sipo-Schein", "schein", { pflicht: true })],
  maDokumente: [doc("1", "m1", "med", "2026-12-01"), doc("2", "m1", "eh", "2026-12-04"), doc("3", "m1", "si", "2028-01-01"), doc("4", "m2", "med", "2028-01-01"), doc("5", "m2", "si", "2028-01-01"), doc("6", "m2", "eh", "2026-11-01")], maFunktionen: {} };
  return { jetzt: "2026-12-24T10:00:00Z", data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster", funktionen: ["100"] }, { id: "m2", name: "Erika Beispiel", funktionen: ["100"] }] } }, file: { maNichtPlanbar: 1 }, wissen: { r_verwaltung: tief(vw) } }; };
const frag = (drole, t, w = welt()) => frageStellen(t, { drole, person: { name: "Muster Büro" } }, w);
const text = (e) => (e.antwort ? [e.antwort.kopf, ...(e.antwort.zeilen || []).map((z) => z.text)].join("\n") : JSON.stringify(e.refus));

describe("eine Frage ist kein Auftrag", () => {
  it("Fragewörter in sechs Sprachen", () => {
    for (const t of ["Warum ist Max Muster nicht planbar?", "wer kann morgen übernehmen", "Wann kommt der Plan", "Wie viele Sipos trage ich ein", "Pourquoi Max n'est pas planifiable ?", "why is Max blocked", "Neden Max planlanamıyor?", "Dlaczego Max", "De ce nu", "Wily, warum ist Max gesperrt?", "Quand arrive le LN ?"]) expect(istFrageSatz(t), t).toBe(true);
    for (const t of ["Plane Max Muster morgen ein", "Kannst du Max Muster morgen einplanen?", "Quand le LN est là, dis-le-moi", "Wann immer ein LN kommt, sag mir Bescheid", "Wenn der LN da ist, sag mir Bescheid", "Trage Max Muster ein", "Werkzeug ausgeben an Max Muster"]) expect(istFrageSatz(t), t).toBe(false);
  });
  it("die Ursache: dieser Satz wurde ein Auftrag ; Schlüssel aus : wie gestern", () => {
    const t = "Warum ist Max Muster nicht planbar?"; expect(auftragAusSatz(t, { woerter: { personen: ["Max Muster"], baustellen: [], kunden: [] }, jetzt: "2026-12-24T10:00:00Z" })).toBeTruthy();
    expect(nurFrage(t)).toBe(true); karte = PROD; expect(nurFrage(t)).toBe(false); karte = { ...PROD, "josan:zwilling_eins_1223": "an" }; expect(nurFrage(t)).toBe(true);
  });
  it("der Schirm fragt nurFrage, bevor er einen Auftrag baut", () => { expect(fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8")).toContain("befehl = schirmRichtig(kat, befehlStatt || nurFrage(qs) ? befehlStatt : ")   /* schirmRichtig (ce184bdb254, 25.12.) : der genannte Schirm gewinnt ; nurFrage steht weiter davor */; });
});

describe("die wahre Ursache", () => {
  it("Geschäftsführung : nur was sperrt, mit Namen ; der andere Schein und die andere Person fehlen", () => {
    for (const t of ["Wer ist nicht planbar?", "Wer ist nicht planbar, und warum?"]) { const s = text(frag("chefin", t)); expect(s, t).toContain("1 Person ist nicht oder nur teilweise planbar."); expect(s, t).toContain("Max Muster: Bahnarzt-Untersuchung (abgelaufen 01.12.2026)"); expect(s, t).not.toMatch(/Erste Hilfe|Erika/); }
    expect(text(frag("chefin", "Warum ist Max Muster nicht planbar?"))).toBe("Max Muster ist nicht planbar: Bahnarzt-Untersuchung (abgelaufen 01.12.2026)."); expect(text(frag("chefin", "Warum ist Erika Beispiel nicht planbar?"))).toBe("Erika Beispiel ist planbar, es fehlt kein Pflichtnachweis.");
  });
  it("Qualität : « Pflichtnachweis », weder Name noch Datum ; ohne die Seite « Dokumente » das Recht", () => {
    for (const t of ["Wer ist nicht planbar?", "Warum ist Max Muster nicht planbar?"]) { const s = text(frag("qm", t)); expect(s, t).toContain("Pflichtnachweis (abgelaufen)"); expect(s, t).not.toMatch(/Bahnarzt|01\.12\.|Erste Hilfe/); }
    expect(frag("lohn", "Warum ist Max Muster nicht planbar?").refus.code).toBe("kein_recht");
  });
  it("ein Typ ohne Kategorie und ein ärztlicher Name in einer anderen Kategorie bleiben für Qualität verdeckt", () => {
    const vw = { dokumentTypen: [typ("a", "G25", "pruefung"), typ("b", "Etwas", "")] }, g = [{ typId: "a", typName: "G25", fehlt: true }, { typId: "b", typName: "Etwas", ablaufAm: "2026-12-01" }];
    expect(gruendeFuer("qm", vw, g)).toEqual(["Pflichtnachweis (fehlt)", "Pflichtnachweis (abgelaufen)"]); expect(gruendeFuer("verwaltung", vw, g)).toEqual(["G25 (fehlt)", "Etwas (abgelaufen 01.12.2026)"]);
  });
  it("nur der Auszug gelesen (ohne Pflicht und Funktionen) : « nicht gelesen », nie « alle planbar »", () => {
    for (const t of ["Wer ist nicht planbar?", "Warum ist Max Muster nicht planbar?"]) { const e = frag("chefin", t, welt((v) => ({ dokumentTypen: v.dokumentTypen.filter((x) => x.id !== "med").map(({ id, name, kategorie }) => ({ id, name, kategorie })), maDokumente: v.maDokumente.filter((d) => d.typId !== "med") }))); expect(e.antwort.gemessen, t).toBe(false); expect(text(e), t).not.toMatch(/sind planbar|ist planbar/); }
  });
  it("die Quelle gibt der Regel den ganzen Stand, nur mit dem Schlüssel", () => { const q = fs.readFileSync("src/modules/assistent/wissen/quellen-ressourcen.js", "utf8"); expect(q).toContain("planbarFrageAn() ? { voll:"); });
  it("Schlüssel aus : die Antwort von gestern", () => { karte = PROD; expect(text(frag("chefin", "Wer ist nicht planbar?"))).toMatch(/(ist|sind) deshalb nicht planbar/); });
  it("« Kannst du Max einplanen? » ist nicht die Frage des Radars", () => { expect(fragtPlanbar("Kannst du Max Muster einplanen?")).toBe(false); expect(fragtPlanbar("Ist Max planbar?")).toBe(true); });
});
