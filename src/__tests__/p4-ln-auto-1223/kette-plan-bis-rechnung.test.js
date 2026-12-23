// ============================================================
//  P4-LN-AUTO (23.12.2026) — UNE SEULE PIÈCE, DU PLAN À LA FACTURE, SANS SAISIE EN DOUBLE. DONNÉES INVENTÉES.
//  Plan sans Sakra → LN né avec son numéro → signature du bureau → Freigabe → retour signé → Annahme → facture permise au Kasten
//  → Abruf proposé avec les quantités du LN → numéro de facture proposé. Vraies portes de l'app, magasin en mémoire.
//  P4_DOK=<fichier> range le document avant et après la Freigabe : scripts/p4-ln-auto-1223/assemblage.pglite.mjs l'envoie (faux Microsoft).
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { emptyBlock } from "../../lib/woche.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const SD = { mitarbeiter: [
  { id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["130 SIPO"] },
  { id: "m2", name: "P-Arbeiter Muster", personalnr: "4712", funktionen: ["130 SIPO"] }],
  kunden: [{ name: "P-Infrago", lnwTyp: "infrago", vorlageVersion: "erfunden" }] };
const P_BUERO = { id: "p-of1", name: "P-Projekt Büro", anrs: ["A-9001"], ln_modus: "infrago_buero", ln_buchstabe: "F",
  lose: [{ id: "los1", projektNr: "P", positionen: [{ nr: "01.01.0010" }, { nr: "01.01.0020" }, { nr: "01.02.0010" }, { nr: "01.02.0020" }], abrufe: [] }] };

function weeks() {
  const b = emptyBlock();
  b.titles = Array(7).fill("P-Baustelle Muster");
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr: "A-9001", sid: "s-0" };
  b.days[1] = { ...b.days[1], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr: "A-9001", sid: "s-1" };
  b.pers = [
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "130 SIPO", gemeldet: "P-Sakra Muster" } : {})) },
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "130 SIPO", gemeldet: "P-Arbeiter Muster" } : {})) },
  ];
  return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }];   // passé : on ne signe pas avant la prestation
}
const DATA = { weeks: weeks(), stammdaten: SD };

function speicher() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {}, atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value) { const r = tisch.get(key); const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v }; },
      subscribe() { return () => {}; },
    },
  });
}
beforeEach(() => { speicher(); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** Le LN né du plan par la vraie porte, comme en production (ln:projekt_buero_1203 et la règle lnProjekt allumées). */
async function geboren() {
  vi.resetModules();
  const { _readFromFuerBank } = await import("../../data/backendFlag.js");
  _readFromFuerBank(Object.fromEntries(["projekte:ln_abruf_vorschlag_1204", "projekte:abruf_rechnung_vorschlag_1223", "ln:annehmen_nach_zuordnung", "ln:projekt_buero_1203", "ln:freigabe_buero_lnprojekt_1204", "ln:audit_fix_1208", "ln:auf_kommando",
    "ln:vorbereitet_nur_auf_wunsch", "ln:bestellung_gebiert", "dokument:unterschrift_nach_freigabe", "dokument:freigabe_je_fassung"].map((k) => [k, "an"])));
  const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
  const { gabaritFuerDokument } = await import("../../lib/dokument/gabarite.js");
  const { offenePflicht } = await import("../../lib/dokument/objekt.js");
  (await import("../../modules/ln/lnNummerBruecke.js")).lnNummerZuteilerSetzen(async () => ({ ok: true, n: 1 }));
  const PF = await import("../../lib/dokument/planFolger.js");
  const bilanz = await PF.planFolgen(DATA, { ablage: dokumentAblage, von: "P-Dispo", bueroProjekte: [P_BUERO] });
  const dok = (await dokumentAblage.liste()).find((d) => d.vorlage === "LNW-INFRAGO");
  expect(dok, JSON.stringify(bilanz.ln)).toBeTruthy();
  return { dokumentAblage, dok, G: gabaritFuerDokument(dok, { variante: "infrago_buero" }), offenePflicht };
}

const PDF = "data:application/pdf;base64," + Buffer.from("%PDF-1.4\n%%EOF\n").toString("base64");
const WER = "P-LN-Management";

describe("P4 · du plan à la facture", () => {
  it("chaque étape lit ce que la précédente a écrit", async () => {
    const { dokumentAblage: A, dok, G } = await geboren();
    const lies = async () => (await A.liste()).find((d) => d.id === dok.id);
    expect(dok.lnNummer).toBe("F-2026-0001");
    const kasten = dok.baustelle || dok.baustellen[0];
    expect(kasten).toBe("15.06-21.06.26|0");

    const { postfachLesen } = await import("../../modules/ln/postfach.js");
    const lage = async () => { const d = postfachLesen({ dokumente: await A.liste(), varianteFuer: () => "infrago_buero" }).dossiers[0]; return [d.bueroStand && d.bueroStand.code, d.aktion.text]; };
    expect(await lage()).toEqual([null, expect.stringContaining("im LN-Management unterschreiben")]);   // et pas « nichts offen »
    const s = await A.unterschreiben(dok.id, G, { zone: "ln_management", bild: STRICH, person: { name: WER, drole: "lnb" }, einsaetze: [], kundenName: "" });
    expect(s.refus).toBeUndefined();
    // signé par le bureau n'est pas « versendet » : la Lage nomme la Freigabe qui manque
    expect(await lage()).toEqual(["buero_freigabe_fehlt", expect.stringContaining("Prüfen und freigeben")]);
    const vorher = await lies();
    expect((await A.freigeben(dok.id, { von: WER, einsaetze: [], empfaenger: [] })).refus).toBeUndefined();
    const frei = await lies();
    expect((await lage())[0]).toBe("buero_freigegeben");
    expect((await lage())[1]).not.toContain("freigeben");
    if (process.env.P4_DOK) {   // avant, après, et le PDF de la Freigabe tel que rangé par l'app : la suite se joue avec la fonction de bord (scripts/p4-ln-auto-1223)
      const datei = (frei.entscheidungen.find((e) => e.art === "freigabe").nachher || {}).dateiId || frei.ausgabe.dateiId;
      const pdf = await window.storage.get(`file:${datei}`); expect(pdf, "PDF de la Freigabe rangé").toBeTruthy();
      (await import("node:fs")).writeFileSync(process.env.P4_DOK, JSON.stringify({ projekt: P_BUERO, vorher, frei, datei, pdf: pdf.value }));
    }

    const { abrufVorschlaegeFuerProjekt, abrufAusVorschlag, abrufHinzufuegen } = await import("../../lib/lv/lnAbrufTabelle.js");
    const [v] = abrufVorschlaegeFuerProjekt(P_BUERO, await A.liste());
    expect(v).toMatchObject({ ln: "F-2026-0001", losId: "los1", dokId: dok.id });
    expect(v.zeilen.length).toBeGreaterThan(0);

    const { kastenHatAkzeptiertenLn } = await import("../../modules/ln/rechnungLnPflicht.js");
    expect(kastenHatAkzeptiertenLn({}, kasten, await A.liste())).toBe(false);
    const r = await A.rueckgabe(dok.id, { datei: { name: "F-2026-0001-signiert.pdf", data: PDF }, version: 1, von: WER });
    expect(r.refus).toBeUndefined();
    expect((await A.akzeptieren(dok.id, { von: WER })).refus).toBeUndefined();
    expect(kastenHatAkzeptiertenLn({}, kasten, await A.liste())).toBe(true);
    expect((await lies()).entscheidungen.map((e) => e.art)).toEqual(["freigabe", "angenommen"]);

    const { rechnungFuerAbruf, rechnungUebernehmen } = await import("../../lib/lv/lnRechnungVorschlag1223.js");
    const wahl = Object.fromEntries(v.zeilen.map((z, i) => [i, z.position || "01.01.0010"]));
    const abruf = abrufAusVorschlag(v, { wahl });
    const los = abrufHinzufuegen(abruf)(P_BUERO.lose[0]);
    const daten = { dokumente: await A.liste(), projektId: P_BUERO.id };
    expect(rechnungFuerAbruf(los.abrufe[0], { ...daten, zuordnung: {} })).toBeNull();
    const nr = rechnungFuerAbruf(los.abrufe[0], { ...daten, zuordnung: { [kasten]: { nr: "RE-P-1", bestaetigt: true } } });
    expect(nr).toBe("RE-P-1");
    expect(rechnungUebernehmen("F-2026-0001", nr)(los).abrufe).toEqual([{ ...abruf, rechnungNr: "RE-P-1" }]);
  }, 60000);
});

describe("P4 · la facture proposée ne se devine pas", () => {
  const D = [{ id: "d1", lnProjekt: "p1", lnNummer: "F-2026-0001", baustelle: "w|0", baustellen: ["w|0", "w|1"] }];
  const a = { ln: "F-2026-0001", rechnungNr: "", ausLn: { dokId: "d1" } };
  const f = async (abruf, zuordnung, projektId = "p1") => (await import("../../lib/lv/lnRechnungVorschlag1223.js")).rechnungFuerAbruf(abruf, { dokumente: D, zuordnung, projektId });
  it("deux numéros, refusée, non confirmée, déjà saisie, autre projet : rien", async () => {
    expect(await f(a, { "w|0": { nr: "1", bestaetigt: true }, "w|1": { nr: "2", bestaetigt: true } })).toBeNull();
    expect(await f(a, { "w|0": { nr: "1", bestaetigt: true, abgelehnt: true } })).toBeNull();
    expect(await f(a, { "w|0": { nr: "1", bestaetigt: false } })).toBeNull();
    expect(await f({ ...a, rechnungNr: "9" }, { "w|0": { nr: "1", bestaetigt: true } })).toBeNull();
    expect(await f(a, { "w|0": { nr: "1", bestaetigt: true } }, "p2")).toBeNull();
    expect(await f(a, { "w|0": { nr: "1", bestaetigt: true }, "w|1": { nr: "1", bestaetigt: true } })).toBe("1");
  });
  it("reprendre ne remplace jamais une facture déjà écrite", async () => {
    const { rechnungUebernehmen } = await import("../../lib/lv/lnRechnungVorschlag1223.js");
    const los = { abrufe: [{ ln: "F-2026-0001", rechnungNr: "ALT" }, { ln: "F-2026-0002", rechnungNr: "" }] };
    expect(rechnungUebernehmen("F-2026-0001", "NEU")(los)).toEqual(los);
  });
});
