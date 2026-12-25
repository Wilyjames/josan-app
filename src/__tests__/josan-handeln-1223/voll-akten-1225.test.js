// Z3 25.12.2026 — QM-Freigabe, Befund und Dossier lassen sich sagen ; Karte, « Ja », Rückgängig. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { befundRepository: bf } = await import("../../modules/statistik/befunde.js"), { dossierRepository: ds } = await import("../../modules/smart/dossierRepository.js"), { qmFreigabeRepository: fr } = await import("../../modules/projekte/qmFreigabe.js");

const JETZT = new Date(), T = (n) => berlinTagPlus(berlinTag(JETZT), n), de = (iso) => iso.split("-").reverse().join(".");
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }], WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA }, weeks: [{ tag: "KWx", monday: (() => { let d = new Date(); while (d.getUTCDay() !== 1) d = new Date(d.getTime() - 864e5); return d.toISOString().slice(0, 10); })(), blocks: ["Hanau", "Kassel"].map((t) => ({ titles: Array(7).fill(t), days: Array.from({ length: 7 }, () => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }] } }, Q = { drole: "qm", person: { name: "Quin Prüfer" } }, C = { drole: "chefin", person: { name: "Cora Chef" } }, V = { drole: "verwaltung", person: { name: "Vera Akte" } };
const karte = (satz, k = Q, welt = WELT) => { const b = bueroBefehl(satz, { welt, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext: k, jetzt: JETZT, lesen: {} }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), ja = (b, k = Q) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" }), zurueck = (l, k = Q) => rueckgaengigAusfuehren(l, { tueren: Tu(), akteur: { name: k.person.name } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || "", zeilen = (b) => Object.fromEntries(b.entwurf.zeilen);
const tu = async (satz, id, k = Q) => { const b = await karte(satz, k); expect(b && b.buero && b.buero.id, satz).toBe(id); expect(b.blockiert, `${satz} → ${grund(b)} ${JSON.stringify(b.entwurf)}`).toBe(false); const l = await ja(b, k); expect(l.ok, JSON.stringify(l.bericht)).toBe(true); return { b, l }; };
const fehlt = async (satz, id, wort, k = Q) => { const b = await karte(satz, k); expect(b && b.buero && b.buero.id, satz).toBe(id); expect(b.blockiert, satz).toBe(true); expect(grund(b), satz).toContain(wort); return b; };
const S = { drole: "statistiker", person: { name: "Stella Zahl" } }, B = { drole: "einsatzleiter", person: { name: "Ella Leitung" } };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); });

it("QM-Freigabe : erteilen, schon da, zurückziehen nur mit Grund ; beides geht zurück", async () => {
  const da = async () => Object.keys(await fr.liste()).length; await fehlt("Zieh die QM-Freigabe zurück: alt", "qa-freigabe-weg", "nicht freigegeben"); const a = await tu("Erteile die QM-Freigabe", "qa-freigabe"); expect(await da()).toBe(1); await fehlt("Gib die Vorlage der internen Kontrolle frei", "qa-freigabe", "schon freigegeben");
  expect((await zurueck(a.l)).ok).toBe(true); expect(await da()).toBe(0); await tu("Erteile die QM-Freigabe", "qa-freigabe"); await fehlt("Zieh die QM-Freigabe zurück", "qa-freigabe-weg", "Warum"); const w = await tu("Zieh die QM-Freigabe zurück: neue Fassung kommt", "qa-freigabe-weg"); expect(await da()).toBe(0); expect((await zurueck(w.l)).ok).toBe(true); expect(await da()).toBe(1);
  const b = await karte("Erteile die QM-Freigabe", { drole: "lohn", person: { name: "Eva Probe" } }); expect(!b || b.blockiert).toBe(true);
});
it("Befund : Aufgabe, dann Abschluss mit der Zahl von nachher ; beides geht zurück", async () => {
  const neu = (o) => bf.befundAnlegen({ baustelle: "Hanau", titel: "Zu viele Fahrten", besitzerRolle: "fuhrpark", frist: T(9), nachweis: "Fahrtenbuch", vorherWert: -500, monat: berlinTag(JETZT).slice(0, 7), ...o }, "Stella Zahl"), a = await neu({}); await neu({ baustelle: "Kassel", titel: "Material doppelt", vorherWert: null }); const eins = async (id) => (await bf.liste()).find((x) => x.id === id);
  const w = await fehlt("Leg eine Aufgabe zum Befund an", "qa-befund-aufgabe", "Welche Sache", S); expect(w.entwurf.zeilen).toHaveLength(2); const r = await tu("Leg eine Aufgabe zum Befund in Hanau an", "qa-befund-aufgabe", S); expect((await eins(a.id)).aufgabeId).toBeTruthy(); expect((await zurueck(r.l, S)).ok).toBe(true); expect((await eins(a.id)).aufgabeId).toBeFalsy();
  await fehlt("Schließ den Befund in Hanau ab", "qa-befund-zu", "Ergebnis nachher", S); await fehlt("Schließ den Befund in Kassel ab: Ergebnis nachher 100 €", "qa-befund-zu", "von vorher", S); const z = await tu("Schließ den Befund in Hanau ab: Ergebnis nachher 1.150,50 €", "qa-befund-zu", S); expect(await eins(a.id)).toMatchObject({ status: "abgeschlossen", nachherWert: 1150.5 }); expect((await zurueck(z.l, S)).ok).toBe(true); expect((await eins(a.id)).status).toBe("offen");
});
it("Befund anlegen : vorher kommt aus der Rentabilität, nie aus dem Satz ; was fehlt, steht da ; zurück", async () => {
  const lesen = { bfMonat: async () => ({ zeilen: [{ baustelle: "Hanau", anr: "A-1", gewinn: -420.5 }, { baustelle: "Kassel", anr: "A-2", gewinn: null }] }), bfOffen: async () => bf.liste() }, k = (s, q = S) => { const b = bueroBefehl(s, { welt: WELT, kontext: q, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: q, jetzt: JETZT, lesen }) : b; }, satz = (o) => `Leg einen Befund für ${o} an: Zu viele Fahrten, Fuhrpark, bis ${de(T(9))}, Nachweis: Fahrtenbuch`;
  const x = await k("Leg einen Befund für Hanau an: Zu viele Fahrten"); expect(x.buero.id).toBe("befund-neu"); expect(x.blockiert).toBe(true); expect(zeilen(x)).toMatchObject({ Bekommt: "fehlt", Bis: "fehlt", Nachweis: "fehlt" }); expect(grund(await k("Leg einen Befund für Köln an: x"))).toContain("Welche Baustelle"); expect(await bf.liste()).toHaveLength(0);
  const b = await k(satz("Hanau")); expect(b.blockiert, grund(b)).toBe(false); const l = await ja(b, S); expect(l.ok, JSON.stringify(l.bericht)).toBe(true); expect((await bf.liste())[0]).toMatchObject({ baustelle: "Hanau", titel: "Zu viele Fahrten", besitzerRolle: "fuhrpark", frist: T(9), nachweis: "Fahrtenbuch", vorherWert: -420.5, status: "offen", monat: berlinTag(JETZT).slice(0, 7) });
  expect(grund(await k(satz("Hanau")))).toContain("schon offen"); expect((await zurueck(l, S)).ok).toBe(true); expect((await bf.liste())[0].status).toBe("zurueckgenommen"); const n = await k(satz("Kassel")); expect(zeilen(n)["Ergebnis vorher"]).toBe("nicht gemessen"); expect(n.auftrag.schritte[0].args.vorherWert).toBeNull();
  const e = await k(satz("Hanau"), { drole: "fuhrpark", person: { name: "Eva Probe" } }); expect(!e || e.blockiert).toBe(true); expect((await k("Welche Befunde sind offen?")) || null).toBeNull();
});
it("Dossier : verschieben, weitergeben, Lösung ; nur, was dieses Profil sieht", async () => {
  const r = await ds.anlegen({ fakt: { id: "ln_fehlt:s1", regel: "ln_fehlt", text: "Leistungsnachweis fehlt", baustelle: "Hanau", ziel: "ln", besitzer: "einsatzleiter" }, profil: "einsatzleiter", wer: "Ella Leitung", rolle: "einsatzleiter" }); expect(r.refus).toBeUndefined(); const d = async () => (await ds.liste())[0];
  await fehlt("Verschieb das Dossier Hanau auf Montag", "qa-dossier-spaeter", "Grund", B); const v = await tu(`Verschieb das Dossier Hanau auf ${de(T(5))}: Kunde meldet sich`, "qa-dossier-spaeter", B); expect((await d()).stand).toBe("aufgeschoben"); expect((await zurueck(v.l, B)).ok).toBe(true); expect((await d()).stand).toBe("offen");
  await fehlt("Bestätige die Lösung im Dossier Hanau", "qa-dossier-loesung", "wartet eine Lösung", B); await tu("Gib das Dossier Hanau an die Verwaltung weiter: Beleg nachreichen", "qa-dossier-weiter", B); expect((await d()).weitergegebenAn).toEqual(["verwaltung"]);
  await fehlt("Gib das Dossier Hanau an die Verwaltung weiter", "qa-dossier-weiter", "kein offenes Dossier", { drole: "lohn", person: { name: "Eva Probe" } });
});
it("Fragen bleiben Fragen ; nicht gelesen : nichts", async () => {
  for (const s of ["Ist die QM-Freigabe erteilt?", "Welche Befunde sind offen?", "Wo ist das Dossier Hanau?", "Leg ein Dossier an zu Hanau"]) { const b = bueroBefehl(s, { welt: WELT, kontext: { ...Q, drole: "master" }, jetzt: JETZT }); expect(String((b && b.buero && b.buero.id) || ""), s).not.toMatch(/^qa-/); }
  const b = bueroBefehl("Erteile die QM-Freigabe", { welt: WELT, kontext: Q, jetzt: JETZT }); expect(grund(await bueroLesen(b, { welt: WELT, kontext: Q, jetzt: JETZT, lesen: { qaFreigaben: async () => null } }))).toContain("nicht gelesen");
});
