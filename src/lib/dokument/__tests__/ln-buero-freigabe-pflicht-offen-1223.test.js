// ============================================================
//  P4-LN-AUTO (23.12.2026) — UN LN BÜRO NÉ SANS SAKRA ARRIVE À LA FREIGABE ; UN VRAI TROU SE CONFIRME D'ABORD.
//  Avant : la signature du bureau exigeait la Freigabe (`pflicht_vor_unterschrift`), et la Freigabe exigeait la
//  signature du bureau (`unterschrift_vor_freigabe`) : aucun des deux gestes ne pouvait être le premier.
//  « Sakra » n'est pas une Pflichtangabe d'un LN Büro ; tout autre trou est rempli ou quittancé avec motif avant la signature.
//  Vraies portes (planFolgen → unterschreiben → freigeben), magasin en mémoire, données inventées.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { emptyBlock } from "../../woche.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const SD = { mitarbeiter: [
  { id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["130 SIPO"] },
  { id: "m2", name: "P-Arbeiter Muster", personalnr: "4712", funktionen: ["130 SIPO"] }],
  kunden: [{ name: "P-Infrago", lnwTyp: "infrago", vorlageVersion: "erfunden" }] };
const P_BUERO = { id: "p-of1", name: "P-Projekt Büro", anrs: ["A-9001"], ln_modus: "infrago_buero" };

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
  const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
  _readFromFuerBank(Object.fromEntries(["ln:projekt_buero_1203", "ln:freigabe_buero_lnprojekt_1204", "ln:audit_fix_1208", "ln:auf_kommando",
    "ln:vorbereitet_nur_auf_wunsch", "ln:bestellung_gebiert", "dokument:unterschrift_nach_freigabe", "dokument:freigabe_je_fassung"].map((k) => [k, "an"])));
  const { dokumentAblage } = await import("../ablage.js");
  const { gabaritFuerDokument } = await import("../gabarite.js");
  const { offenePflicht } = await import("../objekt.js");
  const PF = await import("../planFolger.js");
  const bilanz = await PF.planFolgen(DATA, { ablage: dokumentAblage, von: "P-Dispo", bueroProjekte: [P_BUERO] });
  const dok = (await dokumentAblage.liste()).find((d) => d.vorlage === "LNW-INFRAGO");
  expect(dok, JSON.stringify(bilanz.ln)).toBeTruthy();
  return { dokumentAblage, dok, G: gabaritFuerDokument(dok, { variante: "infrago_buero" }), offenePflicht };
}
const lnm = { name: "P-LN-Management", drole: "lnb" };
const signieren = (a, dok, G, person = lnm, zone = "ln_management") =>
  a.unterschreiben(dok.id, G, { zone, bild: STRICH, person, einsaetze: [], kundenName: "" });

describe("P4 · LN Büro ohne Sakra im Plan", () => {
  it("né du plan sans Sakra : rien ne manque, et un LN ordinaire garde sa Pflichtangabe", async () => {
    const { dok, offenePflicht } = await geboren();
    const { offeneErgaenzungen } = await import("../objekt.js");
    expect(dok.lnProjekt).toBe("p-of1");
    expect(dok.zuErgaenzen.some((z) => z.feld === "sakra" && z.pflicht)).toBe(true);   // la fiche n'est pas réécrite, elle est lue
    expect(offenePflicht(dok)).toEqual([]);
    expect(offeneErgaenzungen(dok).some((z) => /^sakra/.test(z.feld))).toBe(false);
    expect(offenePflicht({ ...dok, lnProjekt: null, variante: null }).map((z) => z.feld)).toEqual(["sakra"]);
  }, 60000);

  it("un vrai trou ferme la signature du bureau, jusqu'à ce qu'une personne le quittance avec son motif", async () => {
    const { dokumentAblage, dok, G } = await geboren();
    const { quittungSpeichern } = await import("../quittung.js");
    const punkt = { feld: "bestellnummer", label: "Bestellnummer" };
    const lies = async () => (await dokumentAblage.liste()).find((d) => d.id === dok.id);
    expect((await dokumentAblage.speichern({ ...dok, zuErgaenzen: [...dok.zuErgaenzen, { ...punkt, pflicht: true, grund: "fehlt" }] }, { von: "P" })).refus).toBeUndefined();
    const nein = await signieren(dokumentAblage, dok, G);
    expect(nein.refus.code).toBe("pflicht_vor_unterschrift");
    expect(JSON.stringify(nein.refus)).not.toContain("Sakra");
    expect((await quittungSpeichern(dokumentAblage, await lies(), { ...punkt, motiv: " ", von: lnm.name })).refus.code).toBe("motiv_fehlt");
    expect((await quittungSpeichern(dokumentAblage, await lies(), { ...punkt, motiv: "kommt vom Kunden nach", von: lnm.name })).refus).toBeUndefined();
    expect((await signieren(dokumentAblage, dok, G)).refus).toBeUndefined();
    expect((await dokumentAblage.freigeben(dok.id, { von: lnm.name })).refus).toBeUndefined();
    expect((await lies()).zuErgaenzen.find((z) => z.feld === "bestellnummer").quittung).toMatchObject({ von: lnm.name, motiv: "kommt vom Kunden nach" });
  }, 60000);

  it("le bureau signe, puis libère : le LN est freigegeben, avec son PDF, sans rien quittancer", async () => {
    const { dokumentAblage, dok, G, offenePflicht } = await geboren();
    const zuFrueh = await dokumentAblage.freigeben(dok.id, { von: lnm.name });
    expect(zuFrueh.refus.code).toBe("unterschrift_vor_freigabe");
    const s = await signieren(dokumentAblage, dok, G);
    expect(s.refus, JSON.stringify(s.refus)).toBeUndefined();
    // comme l'écran du document : le plan et les destinataires sont lus, et il n'y a ni Sakra ni cloche de terrain
    const einsaetze = [{ name: "P-Arbeiter Muster", funktion: "130 SIPO", datum: "2026-06-15" }];
    const f = await dokumentAblage.freigeben(dok.id, { von: lnm.name, einsaetze, empfaenger: [] });
    expect(f.refus, JSON.stringify(f.refus)).toBeUndefined();
    const nach = (await dokumentAblage.liste()).find((d) => d.id === dok.id);
    const e = nach.entscheidungen.filter((x) => x.art === "freigabe");
    expect(e).toHaveLength(1);
    expect(e[0].von).toBe(lnm.name);
    expect(e[0].nachher.dateiId).toMatch(/^[A-Za-z0-9_-]{1,120}$/);
    expect(offenePflicht(nach)).toEqual([]);
  }, 60000);

  it("la libération d'un LN Büro ne sonne chez personne du terrain ; celle d'un LN ordinaire, oui", async () => {
    const { zurUnterschriftMelden } = await import("../../../modules/ln/zurUnterschrift.js");
    const { dokumentAblage, dok, G } = await geboren();
    await signieren(dokumentAblage, dok, G);
    const f = await dokumentAblage.freigeben(dok.id, { von: lnm.name });
    const lose = [];
    const opt = { empfaenger: [{ an: "ma:m1", name: "P-Sakra Muster" }], sende: async (l) => { lose.push(l); } };
    expect(await zurUnterschriftMelden(f, opt)).toBe(0);
    expect(await zurUnterschriftMelden({ dokument: { ...f.dokument, variante: null, lnProjekt: null } }, opt)).toBe(1);
    expect(lose).toHaveLength(1);
  }, 60000);

  it("LN ordinaire : sans Sakra au plan, ou sans destinataire, la libération reste refusée", async () => {
    const { freigabeRechtePruefen } = await import("../vertrauen.js");
    const { gabaritFuerDokument } = await import("../gabarite.js");
    const { dok, G } = await geboren();
    const N = gabaritFuerDokument({ ...dok, lnProjekt: null });
    expect(freigabeRechtePruefen(dok, N, { einsaetze: [] }).code).toBe("freigabe_zone_ohne_person");
    expect(freigabeRechtePruefen(dok, N, { empfaenger: [] }).code).toBe("keine_empfaenger");
    expect(freigabeRechtePruefen(dok, G, { einsaetze: [], empfaenger: [] })).toBeNull();
  }, 60000);

  it("rien d'autre ne s'ouvre : un profil étranger et le client restent refusés avant la Freigabe", async () => {
    const { dokumentAblage, dok, G } = await geboren();
    expect((await signieren(dokumentAblage, dok, G, { name: "P-EL", drole: "einsatzleiter" })).refus.code).toBe("nicht_zustaendig");
    expect((await signieren(dokumentAblage, dok, G, lnm, "auftraggeber")).refus).toBeTruthy();
  }, 60000);
});
