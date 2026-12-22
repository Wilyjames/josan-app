// PLANSPIEL 1222 · K3 — les Befunde de Verwaltung et Kommunikation (données inventées).
import { describe, it, expect } from "vitest";
import * as B from "../befunde.js";
import { MODULE_K3 } from "../module.js";
import { vereinen } from "../../ville-module/teile.js";
import { modulRechnen } from "../../ville-module/lauf.js";
import { modulSicht } from "../../ville-module/sicht.js";
import { ansichtenVon } from "../../../../../../lib/roles.js";
import { tagesBuendeln } from "../../../../../notifications/tagesBuendel1213.js";
import { istOffen } from "../../../../../notifications/logic.js";

const HEUTE = "2026-12-22", je = (id) => MODULE_K3.find((m) => m.id === id);
const lauf = async (id, welt, profil = "master") => { const m = je(id), r = await modulRechnen(m, { profil, heute: HEUTE, jetzt: Date.parse(`${HEUTE}T09:00:00Z`), rechte: ansichtenVon(profil), um: "10:00", app: null, lies: async (n) => (n in welt ? welt[n] : null) }); return { r, s: modulSicht(m, r, { namen: true }) }; };

describe("vereinen : plusieurs règles, un module", () => {
  const b = (ton, n = 1) => ({ titel: `T ${ton}`, ruhigText: "Ruhig", ruhig: !n, zeilen: Array.from({ length: n }, (_, i) => ({ key: i, ton })) });
  it("le plus grave en titre ; une règle non lue est dite, jamais « in Ordnung » ; toutes non lues = null", () => {
    const v = vereinen([{ name: "A", befund: b("orange") }, { name: "B", befund: b("rot", 2) }, { name: "C", befund: null }]);
    expect(v.titel).toBe("T rot"); expect(v.pruefungen).toEqual([{ name: "A", ergebnis: "1 offen", ton: "orange" }, { name: "B", ergebnis: "2 offen", ton: "rot" }, { name: "C", ergebnis: "nicht gelesen", ton: "offen" }]);
    expect(vereinen([{ name: "A", befund: b("ok", 0) }, { name: "C", befund: null }])).toMatchObject({ ruhig: false, titel: "Nicht alles gelesen: C" });
    expect(vereinen([{ name: "C", befund: null }])).toBeNull();
    expect(vereinen([{ name: "A", befund: { titel: "x", ruhig: true, ruhigText: "Risiko nicht gemessen" } }]).pruefungen[0]).toMatchObject({ ergebnis: "nicht gemessen", ton: "offen" });
  });
});

describe("Verwaltung und Konformität", () => {
  it("Stammdaten : un départ qui porte encore une Schicht attend, en rouge ; trois règles dites", async () => {
    const { s } = await lauf("stammdaten", { wochen: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Alba Test" }] }, verwaltung: { dokumentTypen: [], maDokumente: [], maFunktionen: {}, schulungen: [], psaArtikel: [], psaBestellungen: [] } });
    expect(s.stand).toBe("gelesen"); expect(s.pruefungen.map((p) => p.name)).toEqual(["Nachweise, Wechsel", "Unterweisungen", "Schutzausrüstung"]);
  });
  it("Audit : la même Abweichung revenue après la mesure = rouge", async () => {
    const nk = (id, am, extra = {}) => ({ id, titel: "Absperrung fehlt", erfasstAm: am, ziel: { art: "baustelle", id: "b1", bezeichnung: "Probeheim" }, ...extra });
    const { s } = await lauf("audit", { nks: [nk("n1", "2026-11-02T08:00:00Z", { massnahmen: [{ id: "x", gemeldet: { am: "2026-11-10T08:00:00Z" }, gemeldetAm: "2026-11-10T08:00:00Z", status: "gemeldet" }] }), nk("n2", "2026-12-01T08:00:00Z")] });
    expect(s.stand).toBe("gelesen"); expect(s.wartet).toBeGreaterThan(0);
  });
  it("Datencenter : une pièce sans objet attend, une pièce rattachée passe", async () => {
    const d = (id, x) => ({ id, name: "Blatt", kategorie: "rechnung", datum: HEUTE, bearbStatus: "neu", ...x });
    const { s } = await lauf("datencenter", { dokumente: [d("a", { bezug: "Probeheim" }), d("b", {})], verwaltung: { maDokumente: [], dokumentTypen: [] }, stammdaten: { mitarbeiter: [] }, anfragen: [] });
    expect([s.wartet, s.durch.length]).toEqual([1, 1]);
  });
  it("Rechte et Konto : jamais une adresse ; Hauptträger sans droit = rouge", () => {
    expect(B.kontoBefund({ faelle: [{ id: "k1", text: "Konto ohne Personalakte" }] }).zeilen[0]).toMatchObject({ wer: "Konto 1", ton: "orange" }); expect(B.kontoBefund(null)).toBeNull();
    expect(B.traegerBefund([{ id: "x", person: "Alba", funktion: "Lager", rechtLabel: "Material schreiben", stand: "haupt" }]).zeilen[0].ton).toBe("rot"); expect(B.traegerBefund([]).ruhig).toBe(true);
  });
  it("Notation : un point proposé, jamais compté", () => { expect(B.notationBefund([{ key: "k", mitarbeiterId: "m", delta: -1, notiz: "Tankbeleg fehlt seit 9 Tagen", seit: "2026-12-20" }], new Map([["m", "Alba"]])).zeilen[0].grund).toContain("noch nicht entschieden"); });
  it("Verlauf : une suppression encore dans la corbeille peut revenir", async () => {
    const { s } = await lauf("verlauf", { verlauf: [{ id: "v1", ts: `${HEUTE}T08:00:00Z`, aktion: "dokument_geloescht", akteur: "Leitung", ref: "d1", domaene: "verwaltung" }], papierkorb: null });
    expect(s.pruefungen.find((p) => p.name === "Rückweg")).toMatchObject({ ergebnis: "nicht gelesen" }); expect(s.wartet).toBe(1);
  });
});

describe("Kommunikation und Smart", () => {
  it("Mitteilungen : pareilles = une, kritisch reste seule et rouge, lue = passée", () => {
    const g = (id, x) => ({ id, typ: "beleg", titel: "Tankbeleg fehlt", prioritaet: "wichtig", created_at: `${HEUTE}T07:0${id}:00Z`, ...x });
    const b = B.glockenBefund([g(1), g(2), g(3, { prioritaet: "kritisch", titel: "Schicht unbesetzt" }), g(4, { gelesen_am: HEUTE })], { tagesBuendeln, istOffen });
    expect(b.zeilen.map((z) => [z.wer, z.ton])).toEqual([["Schicht unbesetzt", "rot"], ["Tankbeleg fehlt", "orange"]]); expect(b.zahlen.map((z) => z.n)).toEqual([2, 1, 1]);
  });
  it("Chat : seulement mes fils, jamais le texte ; en retard = rouge", () => {
    const m = (id, x) => ({ id, art: "aufgabe", titel: "Bus holen", text: "geheim", ts: HEUTE, faellig: "2026-12-20", mein: true, ...x });
    const b = B.chatAufgabenBefund([m("a"), m("b", { mein: false }), m("c", { aufgabe: { id: "t", status: "erledigt" } })], { meine: (x) => x.mein, heute: HEUTE });
    expect(b.zeilen.map((z) => [z.key, z.ton])).toEqual([["a", "rot"]]); expect(JSON.stringify(b)).not.toContain("geheim");
  });
  it("Josan : ce qui attend le Ja ; pas lu = null", () => { expect(B.assistentBefund([{ dauerauftragId: "d", satz: "Woche prüfen", faelligAm: HEUTE }], [{}, {}])).toMatchObject({ ruhig: false }); expect(B.assistentBefund(null)).toBeNull(); });
  it("Erfahrung : une leçon qui vaut est rappelée, rien n'est arrêté", () => {
    const b = B.erfahrungBefund([{ bereich: "ln", id: "1", text: "Blatt doppelt prüfen", baustelle: "Probeheim", stand: "treffen", fehlt: [] }, { bereich: "ln", id: "2", text: "y", stand: "unklar", fehlt: ["kunde"] }], 9);
    expect(b.zeilen.map((z) => z.ton)).toEqual(["ok", "info"]); expect(b.zahlen[0].n).toBe(9);
  });
  it("Diagnose : ce que la ville ne contrôle pas n'est pas une panne ; pour l'Administrator seul", async () => {
    const w = { wochen: [], stammdaten: { mitarbeiter: [] }, fuhrpark: { fahrzeuge: [], zuordnungen: [] }, vorhersagen: [] };
    const { s } = await lauf("diagnose", w); expect(s.stand).toBe("gelesen"); expect(s.wartet).toBe(0); expect(s.durch.some((z) => z.grund === "Wird nur im Modul Diagnose geprüft")).toBe(true);
    expect((await lauf("diagnose", w, "chefin")).s.stand).toBe("kein_recht");
  });
});

describe("Dokumentation", () => {
  const sd = { mitarbeiter: [{ id: "a", name: "Alba Testmann" }] }, s = (nummer, fokus) => ({ id: nummer, nummer, version: 1, art: "monat", fokus, erstelltAm: "2026-12-01T10:00:00Z" });
  it("un Fokus inconnu attend ; véhicules pas lus : dit ; archive vide : calme, au pluriel des Abteilungen", async () => {
    const b = await je("dokumentation").rechne({ archiv: [s("D-1", "Alba Testmann"), s("D-2", "Nirgendwo"), s("D-3", "")], stammdaten: sd, fuhrpark: null });
    expect(b.zeilen.map((z) => z.ton)).toEqual(["orange", "info", "ok"]); expect(b.zeilen[0].grund).toContain("Fahrzeuge nicht gelesen");
    expect((await je("dokumentation").rechne({ archiv: [], stammdaten: sd, fuhrpark: { fahrzeuge: [] } })).ruhigText).toBe("Noch keine archivierte Dokumentation in deinen Abteilungen");
  });
});
