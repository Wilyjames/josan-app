// SMART · KETTE 26.12 (clé smart:kette_klar_1226) — qui bloque, la cloche chez la bonne personne, et rien ne reste coincé. Vraies portes, noms inventés.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { readFromKarte } from "../../../data/backendFlag.js";
import { _resetDemo, notificationsRepository } from "../../../modules/notifications/repository.js";
import { koordinationRepository } from "../../../modules/koordination/repository.js";
import { kettenRepository as K } from "../repository.js";
import { ABWESENHEIT_KETTE } from "../abwesenheit.js";
import { ausfuehrungsSchluessel } from "../kette.js";
import { ketteAttenten, werGibtJa, WARTET, KETTE_KLAR } from "../ketteKlar1226.js";
import { kettenLage, kettenSchritteWartend } from "../ketteKompass.js";
import { aufgabeErledigt, aufgabeNeuGeben, erinnern } from "../../../modules/ketten/ketteGesten1226.js";
import { lageQuellenAus } from "../../smart/lage.js";
import { bandSiebenSaetze } from "../../../modules/smart/bandSieben.js";

const WER = { name: "Gerda Muster", drole: "teamleiter" };
const an = (v = "an") => schalterLeserSetzen(() => ({ [KETTE_KLAR]: v }));
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); setVerlaufAkteur(WER); an(); });
afterEach(() => { schalterLeserSetzen(readFromKarte); setVerlaufAkteur(null); setDemo(false); vi.restoreAllMocks(); });

const ruf = { von: WER.name, drole: WER.drole };
const oeffnen = async () => (await K.vorbereiten({ kette: "neuer_auftrag", kontext: { auftragId: "auf-1", anr: "A-9001", baustelle: "Musterstadt Gbf" }, ...ruf })).kette.id;
const machen = async (id, schritt) => { await K.freigeben({ ketteId: id, schritte: [schritt], ...ruf }); return K.schrittAusfuehren({ ketteId: id, schritt, ...ruf }); };
const glocken = async (r) => (await notificationsRepository.list({ art: "dispo", drole: r })).filter((n) => n.an === `dispo:${r}`);
const lage = async (p) => kettenLage(p, await K.listeMitBedingungen());
const AUF = (id, s) => ausfuehrungsSchluessel(id, s);

describe("die Glocke geht zur richtigen Person", () => {
  it("ein Schritt gibt eine Aufgabe : die Abteilung erfährt es ; fertig : das Profil, das die Kette geöffnet hat, mit dem nächsten Schritt", async () => {
    const id = await oeffnen(); await machen(id, "baustelle_anlegen");
    const e = await glocken("einsatzleiter"); expect(e).toHaveLength(1);
    expect(e[0].text).toContain("Musterstadt Gbf"); expect(e[0].ziel).toEqual({ view: "todos" });
    expect((await aufgabeErledigt({ id: AUF(id, "baustelle_anlegen"), wer: "Emil Muster", rolle: "einsatzleiter" })).ok).toBe(true);
    const t = await glocken("teamleiter"); expect(t).toHaveLength(1);
    expect(t[0].text).toContain("Nächster Schritt:"); expect(t[0].text).toContain("Er wartet auf dein Ja.");
  });
  it("AUS : wie gestern, kein Ton", async () => {
    an("aus"); const id = await oeffnen(); await machen(id, "baustelle_anlegen"); expect(await glocken("einsatzleiter")).toHaveLength(0);
    await koordinationRepository.todoStatus({ id: AUF(id, "baustelle_anlegen"), status: "erledigt", wer: "Emil Muster", rolle: "einsatzleiter" }); expect(await glocken("teamleiter")).toHaveLength(0);
  });
  it("„Rückgängig“ nimmt die Meldung wieder weg", async () => {
    const id = await oeffnen(); await machen(id, "baustelle_anlegen");
    const r = await aufgabeErledigt({ id: AUF(id, "baustelle_anlegen"), wer: "Emil Muster", rolle: "einsatzleiter" }); await r.zurueck();
    expect(await glocken("teamleiter")).toHaveLength(0); expect((await lage("einsatzleiter")).wartetAufDich[0].art).toBe(WARTET.AUFGABE);
  });
  it("blockiert : das Profil, das geöffnet hat, erfährt den Grund und sieht die Zeile", async () => {
    const id = await oeffnen(); await machen(id, "baustelle_anlegen");
    await koordinationRepository.todoStatus({ id: AUF(id, "baustelle_anlegen"), status: "blockiert", blockGrund: "Pläne fehlen", wer: "Emil Muster", rolle: "einsatzleiter" });
    expect((await glocken("teamleiter"))[0].text).toContain("Pläne fehlen");
    expect((await lage("teamleiter")).wartetAufDich[0]).toMatchObject({ art: WARTET.STEHT, grund: "Pläne fehlen", bei: ["einsatzleiter"] });
  });
  it("„Erinnern“ : eine Glocke, nie zwei", async () => {
    const id = await oeffnen(); await machen(id, "baustelle_anlegen"); const w = (await lage("teamleiter")).andere[0];
    expect((await erinnern(w)).ok).toBe(true); await erinnern(w); const e = await glocken("einsatzleiter"); expect(e).toHaveLength(1); expect(e[0].text).toContain("Erinnerung vom");
  });
});

describe("nichts bleibt stecken", () => {
  it("die Aufgabe ist gelöscht : die Kette sagt es, „Aufgabe neu geben“ hilft, und „Zurückziehen“ geht wieder", async () => {
    const id = await oeffnen(), s = "baustelle_anlegen"; await machen(id, s); await koordinationRepository.todoLoeschen(AUF(id, s), "Versehen");
    const w = (await lage("teamleiter")).wartetAufDich[0]; expect(w).toMatchObject({ art: WARTET.FEHLT, aufgabe: AUF(id, s) });
    expect((await aufgabeNeuGeben({ ketteId: id, schritt: s, aufgabe: w.aufgabe, wer: WER.name })).ok).toBe(true);
    expect((await lage("einsatzleiter")).wartetAufDich[0].art).toBe(WARTET.AUFGABE);
    await koordinationRepository.todoLoeschen(AUF(id, s), "Versehen");
    expect((await K.schrittZurueckziehen({ ketteId: id, schritt: s, grund: "neu", ...ruf })).art).toBe("zurueckgezogen");
  });
  it("die Aufgabenliste ist nicht lesbar : „nicht gelesen“, niemand wird beschuldigt", async () => {
    const id = await oeffnen(); await machen(id, "baustelle_anlegen");
    vi.spyOn(koordinationRepository, "uebersicht").mockResolvedValue({ todos: [], leseFehler: true });
    const l = await lage("einsatzleiter"); expect(l.wartetAufDich).toEqual([]); expect(l.nichtGelesen).toBe(1); expect(l.andere.filter((x) => !x.ungelesen)).toEqual([]);
  });
  it("die Aufgaben werden einmal gelesen, nicht einmal je Kette", async () => {
    for (let i = 0; i < 12; i++) { const id = (await K.vorbereiten({ kette: "neuer_auftrag", kontext: { auftragId: `auf-${i}`, anr: `A-${i}` }, ...ruf })).kette.id; await machen(id, "baustelle_anlegen"); }
    const f = vi.spyOn(koordinationRepository, "uebersicht"); expect((await lage("einsatzleiter")).wartetAufDich).toHaveLength(12); expect(f).toHaveBeenCalledTimes(1);
    an("aus"); f.mockClear(); await K.listeMitBedingungen(); expect(f).toHaveBeenCalledTimes(12);
  });
});

describe("wer dran ist (rein)", () => {
  const st = (code, stand, mehr = {}) => ({ code, stand, am: "2026-12-20T08:00:00Z", ...mehr });
  const kette = (schritte, rolle = "einsatzleiter") => ({ id: "k1", kette: "abwesenheit", kontext: { ersatz: "Ada Muster" }, eroeffnetAm: "2026-12-19T08:00:00Z", eroeffnetRolle: rolle, schritte });
  const alle = ["plan_ersetzen", "bestaetigung_anfordern", "informationen", "dokumente_pruefen", "unterkunft_fahrt", "kundeninformation"];
  const bis = (n, mehr = {}) => alle.map((c, i) => st(c, i < n ? "erledigt" : "offen", mehr[c]));
  it("das Ja geht zu dem, der es geben darf", () => {
    const [w] = ketteAttenten(ABWESENHEIT_KETTE, kette(bis(0), "teamleiter")); expect(w.fuer).not.toContain("teamleiter"); expect(w.fuer).toContain("einsatzleiter");
    expect(werGibtJa({ bereich: "plan" }, "einsatzleiter")).toEqual(["einsatzleiter"]);
  });
  it("die fehlende Zusage versteckt den nächsten Schritt nicht", () => {
    const l = ketteAttenten(ABWESENHEIT_KETTE, kette(bis(2)), { beobachtet: { bestaetigung_erhalten: false } }); expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ schritt: "informationen", art: WARTET.JA, nebenbei: { person: "Ada Muster" } });
  });
  it("Unterkunft fertig, Fahrgemeinschaft nicht : nur sie steht da", () => {
    const k = kette(bis(5, { unterkunft_fahrt: { ergebnis: { aufgaben: ["a", "a:fahrgemeinschaft"] } } }));
    const l = ketteAttenten(ABWESENHEIT_KETTE, k, { beobachtet: { bestaetigung_erhalten: true, unterkunft_geprueft: false }, aufgaben: { a: { status: "erledigt", rolle: "unterkunft" }, "a:fahrgemeinschaft": { status: "offen", rolle: "fahrgemeinschaft" } } });
    expect(l.find((x) => x.schritt === "unterkunft_fahrt").fuer).toEqual(["fahrgemeinschaft"]);
  });
  it("alle Schritte gegeben, Zusage fehlt : die Kette bleibt in der Lage ; der Tag ist vorbei : sie schweigt, oder eine Zeile zum Schließen", () => {
    const k = (n, datum) => ({ ...kette(bis(n)), kontext: { ersatz: "Ada Muster", datum } }), o = { beobachtet: { bestaetigung_erhalten: false, unterkunft_geprueft: true, kunde_entschieden: true }, heute: "2026-12-26" };
    expect(ketteAttenten(ABWESENHEIT_KETTE, k(6, "2026-12-26"), o).map((x) => x.art)).toEqual([WARTET.ZUSAGE]);
    expect(ketteAttenten(ABWESENHEIT_KETTE, k(6, "2026-12-25"), o)).toEqual([]);
    expect(ketteAttenten(ABWESENHEIT_KETTE, k(2, "2026-12-25"), o).map((x) => x.art)).toEqual([WARTET.VORBEI]);
    expect(lageQuellenAus({ ketten: [{ id: "a", stand: "erledigt", nochOffen: true }, { id: "b", stand: "erledigt" }] }).ketten.map((x) => x.id)).toEqual(["a"]);
  });
  it("ein Schritt, der nicht ging, sagt es mit dem Grund", () => {
    expect(ketteAttenten(ABWESENHEIT_KETTE, kette([st("plan_ersetzen", "fehlgeschlagen", { refus: { text: "Zu wenig Ruhe" } })]))[0]).toMatchObject({ art: WARTET.FEHLER, grund: "Zu wenig Ruhe" });
  });
  it("die Zeile oben sagt dasselbe wie die Karte ; Kette fertig : nichts", async () => {
    const id = await oeffnen(); await machen(id, "baustelle_anlegen"); const ketten = await K.listeMitBedingungen();
    const s = (p) => bandSiebenSaetze(p, "plan", {}, { jetzt: new Date().toISOString(), erlaubt: ["abwesenheiten"], quellen: { ketten } }).saetze.filter((x) => x.dimension === "kette");
    for (const p of ["einsatzleiter", "projektmanager", "material"]) expect(s(p).length, p).toBe(kettenLage(p, ketten).wartetAufDich.length ? 1 : 0);
    expect(kettenSchritteWartend([{ ...ketten[0], abgebrochen: { grund: "x" } }])).toEqual([]);
  });
});
