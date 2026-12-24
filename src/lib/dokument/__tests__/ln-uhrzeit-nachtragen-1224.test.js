// 24.12.2026 — UN LN DE PROJET À QUI IL MANQUE UNE HEURE : on l'écrit dans « Bearbeiten », et la signature du bureau s'ouvre.
// Avant : l'heure était enregistrée, « Arbeitszeit » restait un manque, et la signature restait fermée. Vraies portes, magasin en mémoire, données inventées.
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

let OHNE_ZEIT = true;   // false : la Disposition a mis l'heure, un instant plus tard
function weeks() {
  const b = emptyBlock();
  b.titles = Array(7).fill("P-Baustelle Muster");
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr: "A-9001", sid: "s-0" };
  if (OHNE_ZEIT) b.days[0].uhrzeit = ""; else b.days[0].stand = { von: "P-Dispo", am: new Date(Date.now() + 1000).toISOString() };
  b.days[1] = { ...b.days[1], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr: "A-9001", sid: "s-1" };
  b.pers = [
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "130 SIPO", gemeldet: "P-Sakra Muster" } : {})) },
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "130 SIPO", gemeldet: "P-Arbeiter Muster" } : {})) },
  ];
  return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }];   // passé : on ne signe pas avant la prestation
}
const DATA = { get weeks() { return weeks(); }, stammdaten: SD };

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
beforeEach(() => { OHNE_ZEIT = true; speicher(); });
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
  return { PF, dokumentAblage, dok, G: gabaritFuerDokument(dok, { variante: "infrago_buero" }), offenePflicht };
}
const lnm = { name: "P-LN-Management", drole: "lnb" };
const signieren = (a, dok, G, person = lnm, zone = "ln_management") =>
  a.unterschreiben(dok.id, G, { zone, bild: STRICH, person, einsaetze: [], kundenName: "" });


const lies = async (a, id) => (await a.liste()).find((d) => d.id === id);
const zeit = (d) => d.zuErgaenzen.filter((z) => /^zeit_/.test(z.feld));
const zeilenOhne = (d) => d.tabellen.blatt1.map((z, i) => [z, i]).filter(([z]) => z.name && !z.von).map(([, i]) => i);
const nachtragen = (a, dok, G, zeilen, was = ["von", "bis"]) => a.korrigieren(dok.id, G, { von: "P-LN-Management",
  aenderungen: zeilen.flatMap((zeile) => was.map((feld) => ({ art: "zelle", tabelle: "blatt1", zeile, feld, wert: feld === "von" ? "06:00" : "14:30" }))) });

describe("LN Büro, eine Uhrzeit fehlt im Plan", () => {
  it("né du plan sans heure : le manque nomme la personne et le jour, la signature est fermée", async () => {
    const { dokumentAblage, dok, G, offenePflicht } = await geboren();
    expect(zeit(dok)).toHaveLength(2); expect(offenePflicht(dok).every((z) => /^Arbeitszeit — /.test(z.label))).toBe(true);
    expect((await signieren(dokumentAblage, dok, G)).refus.code).toBe("pflicht_vor_unterschrift");
  }, 60000);
  it("une personne remplie : son manque seul se ferme ; « von » sans « bis » ne ferme rien", async () => {
    const { dokumentAblage, dok, G } = await geboren();
    const [a, b] = zeilenOhne(dok);
    expect((await nachtragen(dokumentAblage, dok, G, [a], ["von"])).refus).toBeUndefined();
    expect(zeit(await lies(dokumentAblage, dok.id))).toHaveLength(2);
    expect((await nachtragen(dokumentAblage, dok, G, [a], ["bis"])).refus).toBeUndefined();
    const z = zeit(await lies(dokumentAblage, dok.id));
    expect(z).toHaveLength(1); expect(z[0].label).toContain(dok.tabellen.blatt1[b].name);
  }, 60000);
  it("toutes remplies : le bureau signe, puis libère", async () => {
    const { dokumentAblage, dok, G, offenePflicht } = await geboren();
    await nachtragen(dokumentAblage, dok, G, zeilenOhne(dok));
    expect(offenePflicht(await lies(dokumentAblage, dok.id))).toEqual([]);
    expect((await signieren(dokumentAblage, dok, G)).refus).toBeUndefined();
    expect((await dokumentAblage.freigeben(dok.id, { von: lnm.name })).refus).toBeUndefined();
  }, 60000);
  it("l'heure mise au Wochenplan : sur commande (règle du 12.11.), le LN la prend et le manque se ferme", async () => {
    const { PF, dokumentAblage, dok, offenePflicht } = await geboren();
    OHNE_ZEIT = false;
    await PF.planFolgen(DATA, { ablage: dokumentAblage, von: "P-Dispo", bueroProjekte: [P_BUERO], freigabe: new Set([dok.wurzel || dok.id]) });
    const alle = (await dokumentAblage.liste()).filter((d) => d.vorlage === "LNW-INFRAGO"), kopf = alle.sort((a, b) => b.version - a.version)[0];
    expect(offenePflicht(kopf)).toEqual([]);
  }, 60000);
  it("le plan repasse, toujours sans heure : l'heure écrite à la main reste, et le manque ne revient pas", async () => {
    const { PF, dokumentAblage, dok, G, offenePflicht } = await geboren();
    await nachtragen(dokumentAblage, dok, G, zeilenOhne(dok));
    await PF.planFolgen(DATA, { ablage: dokumentAblage, von: "P-Dispo", bueroProjekte: [P_BUERO] });
    const kopf = (await dokumentAblage.liste()).filter((d) => d.vorlage === "LNW-INFRAGO").sort((a, b) => b.version - a.version)[0];
    expect(zeilenOhne(kopf)).toEqual([]); expect(offenePflicht(kopf)).toEqual([]);
  }, 60000);
});
