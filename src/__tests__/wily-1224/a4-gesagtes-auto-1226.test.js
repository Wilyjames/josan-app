// A4, 26.12.2026 — nennt der trainierte Leser « Anderes Fahrzeug für die Fahrt » und das Auto ist gesagt, nimmt die Karte genau dieses. Echte Türen, erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { siebenOrdre } = await import("../../modules/assistent/siebenOrdre1224.js");
const { fahrgemeinschaftenRepository, fahrgemeinschaftRepository } = await import("../../modules/fahrgemeinschaft/repository.js");
const { versatzIm, monatIm } = await import("../../modules/assistent/voll1224/haus-a5c.js");

const JETZT = new Date(); const T = (n) => new Date(JETZT.getTime() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); const de = (iso) => iso.split("-").reverse().join(".");
const TAG = T(9), TAG2 = T(10); const MA = [["m1", "Max Muster"], ["m2", "Erika Beispiel"], ["m3", "Stefan Probe"], ["m4", "Alba Entwurf"]].map(([id, name]) => ({ id, name }));
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [], baustellenAdr: { Hanau: "Bahnhof 1, 63450 Hanau" } }, weeks: [{ tag: "KWx", monday: TAG, blocks: [{ titles: Array(7).fill("Hanau"), days: Array(7).fill({}), pers: [] }, { titles: Array(7).fill("Fulda"), days: Array(7).fill({}), pers: [] }] }] } };
const K = (drole) => ({ drole, person: { name: "Mia Master" } }), UK = K("unterkunft"), FG = K("fahrgemeinschaft");
/** Der gesagte Satz geht denselben Weg wie in der App : erst ausschreiben, dann lesen. */
const karte = (gesagt, k) => { const satz = siebenOrdre(gesagt, { welt: WELT, kontext: k }) || gesagt; const b = bueroBefehl(satz, { welt: WELT, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: k, jetzt: JETZT, lesen: {} }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }); const ja = (b, k) => auftragAusfuehren(b.auftrag, { akteur: { name: "Mia Master", rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" }); const zurueck = (l) => rueckgaengigAusfuehren(l, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => (b && b.pruefungen && (b.pruefungen.at(-1) || {}).text) || JSON.stringify(b && b.f); const zeile = (b, k) => (b.entwurf.zeilen.find((z) => z[0] === k) || [])[1]; const bericht = (l) => JSON.stringify(l.bericht);
const gut = async (satz, k, id) => { const b = await karte(satz, k); expect(b && b.buero && b.buero.id, `${satz} → ${JSON.stringify(b && b.buero)}`).toBe(id); expect(b.blockiert, grund(b)).toBe(false); return b; };
const HAUS = (belegungen = []) => { MEM["state:unterkunft"] = { unterkuenfte: [{ id: "u1", name: "Pension Linde", plaetze: 4, status: "Aktiv", belegungen, zahlungen: [] }, { id: "u2", name: "Haus Rose", plaetze: 4, status: "Aktiv", belegungen: [], zahlungen: [] }] }; MEM["state:unterkunft_vertraege"] = { vertraege: [{ id: "v1", unterkunftId: "u1", status: "Aktiv", von: T(-60), bis: T(90) }] }; };
const FAHRT = (extra = {}, mehr = []) => { MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123", name: "Bus 6 (Übung)", typ: "auto", plaetze: 6 }, { id: "f2", kennzeichen: "B-AB 456", name: "Kombi 4 (Übung)", typ: "auto", plaetze: 5 }], zuordnungen: [], ereignisse: [], protokolle: [], fuehrerscheine: Object.fromEntries(MA.map((m) => [m.id, { nummer: "X1", klassen: ["B"], gueltigBis: "2031-01-01", kontrolliertAm: T(-1) }])) };
  MEM["state:fahrgemeinschaften"] = { fahrgemeinschaften: [{ id: "g1", status: "Bestätigt", datum: TAG, baustelle: "Hanau", abfahrtZeit: "05:30", fahrer: { maId: "m1", name: "Max Muster" }, mitfahrer: [{ maId: "m2", name: "Erika Beispiel" }], fahrzeugId: "f1", plaetze: 4, treffpunkt: "Parkplatz", ...extra }, ...mehr] }; };
const g1 = async () => (await fahrgemeinschaftenRepository.liste()).find((f) => f.id === "g1"); const haus = (id = "u1") => MEM["state:unterkunft"].unterkuenfte.find((u) => u.id === id);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "unterkunft:kaution_schluessel": "an", "unterkunft:problem_fall": "an" }); });

const direkt = (satz) => bueroLesen(bueroBefehl(`⇢g:fz_fahrt ${satz}`, { welt: WELT, kontext: FG, jetzt: JETZT }), { welt: WELT, kontext: FG, jetzt: JETZT, lesen: {} });
it("das gesagte Auto gilt, ohne gemeldetes Problem ; Ja schreibt es, Rückgängig holt das alte zurück", async () => {
  for (const satz of ["die Fahrt nach Hanau machen wir mit dem Kombi 4", "der Bus 6 steht beim TÜV, die Tour nach Hanau soll derweil Kombi 4 nehmen", "Nimm für Hanau den Kombi 4 statt Bus 6"]) {
    FAHRT(); const b = await direkt(satz); expect(b.blockiert, `${satz} : ${grund(b)}`).toBe(false); expect(zeile(b, "Auto neu"), satz).toContain("Kombi 4"); expect(zeile(b, "Auto bisher"), satz).toContain("Bus 6");
    const l = await ja(b, FG); expect(l.ok, bericht(l)).toBe(true); expect((await g1()).fahrzeugId).toBe("f2"); expect((await zurueck(l)).ok).toBe(true); expect((await g1()).fahrzeugId).toBe("f1");
  }
});
it("ohne gesagtes neues Auto bleibt es beim Problem, das kaputte wird nie das neue", async () => {
  FAHRT(); for (const satz of ["Gib der Fahrt nach Hanau ein anderes Fahrzeug", "Bus 6 ist kaputt, die Fahrt nach Hanau braucht ein anderes Auto"]) { const b = await direkt(satz); expect(b.blockiert, satz).toBe(true); expect(grund(b), satz).toContain("Problem"); expect(zeile(b, "Auto neu"), satz).toBeUndefined(); }
});
