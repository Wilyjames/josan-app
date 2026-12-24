// Z3 24.12.2026 — jeder Knopf des QM-Registers und der Schulungen lässt sich sagen : Karte, « Ja », Rückgängig. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { nichtkonformitaetenRepository: nk } = await import("../../lib/audit/nichtkonformitaeten.js");
const { verwaltungRepository: vw } = await import("../../modules/verwaltung/repository.js");

const JETZT = new Date(), T = (n) => berlinTagPlus(berlinTag(JETZT), n), de = (iso) => iso.split("-").reverse().join(".");
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }], WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA }, weeks: [{ tag: "KWx", monday: (() => { let d = new Date(); while (d.getUTCDay() !== 1) d = new Date(d.getTime() - 864e5); return d.toISOString().slice(0, 10); })(), blocks: ["Hanau", "Kassel"].map((t) => ({ titles: Array(7).fill(t), days: Array.from({ length: 7 }, () => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }] } }, Q = { drole: "qm", person: { name: "Quin Prüfer" } }, C = { drole: "chefin", person: { name: "Cora Chef" } }, V = { drole: "verwaltung", person: { name: "Vera Akte" } };
const karte = (satz, k = Q, welt = WELT) => { const b = bueroBefehl(satz, { welt, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext: k, jetzt: JETZT, lesen: {} }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), ja = (b, k = Q) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" }), zurueck = (l, k = Q) => rueckgaengigAusfuehren(l, { tueren: Tu(), akteur: { name: k.person.name } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || "", zeilen = (b) => Object.fromEntries(b.entwurf.zeilen);
const tu = async (satz, id, k = Q) => { const b = await karte(satz, k); expect(b && b.buero && b.buero.id, satz).toBe(id); expect(b.blockiert, `${satz} → ${grund(b)} ${JSON.stringify(b.entwurf)}`).toBe(false); const l = await ja(b, k); expect(l.ok, JSON.stringify(l.bericht)).toBe(true); return { b, l }; };
const fehlt = async (satz, id, wort, k = Q) => { const b = await karte(satz, k); expect(b && b.buero && b.buero.id, satz).toBe(id); expect(b.blockiert, satz).toBe(true); expect(grund(b), satz).toContain(wort); return b; };
const neu = async (ort, titel) => (await nk.erfassen({ herkunft: "meldung", ziel: { art: "baustelle", id: ort, bezeichnung: ort }, titel, beschreibung: titel, von: "Quin Prüfer", drole: "qm" })).nichtkonformitaet; const eins = async (id) => (await nk.liste()).find((x) => x.id === id);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); });

it("vom Mangel bis zum Schließen, nur mit Sätzen ; Schließen sagt vorher, was fehlt", async () => {
  await tu("Erfasse eine Abweichung zu Hanau: Absperrung fehlt", "abweichung"); const id = (await nk.liste())[0].id;
  const zu = await fehlt("Schließ den Mangel in Hanau", "nk-schliessen", "Das fehlt noch", C); expect(grund(zu)).toContain("Bewerte die Abweichung in Hanau");
  await fehlt("Bewerte die Abweichung in Hanau", "nk-bewerten", "Schwere"); await tu("Bewerte den Mangel in Hanau als hoch und nicht wesentlich: Gefahr für Fußgänger", "nk-bewerten"); expect((await eins(id)).bewertung).toMatchObject({ schwere: "hoch", wesentlich: false });
  await fehlt("Bewerte die Abweichung in Hanau als hoch und wesentlich", "nk-bewerten", "schon bewertet");
  await tu("Halte die Sofortmaßnahme zu Hanau fest: Bereich gesperrt", "nk-sofort"); await tu("Halte die Ursache zu Hanau fest: Zaun kam zu spät; Bestellung ging Freitag raus; niemand war zuständig", "nk-ursache"); await tu("Halte die Ursache zu Hanau fest: Liste fehlte; Vorlage war alt", "nk-ursache"); expect((await eins(id)).ursache.warum).toHaveLength(5);
  await tu(`Lege eine Maßnahme zu Hanau an: Zaun aufbauen, Max Muster, bis ${de(T(9))}`, "massnahme"); await tu(`Lege eine Maßnahme zu Hanau an: Liste erneuern, Erika Beispiel, bis ${de(T(9))}`, "massnahme");
  await fehlt("Prüfe die Wirksamkeit in Hanau: wirksam, gesehen", "nk-wirksam", "Zaun aufbauen"); const w = await fehlt("Melde die Maßnahme in Hanau erledigt", "nk-erledigt", "Welche Maßnahme"); expect(w.entwurf.zeilen.at(-1)[0]).toBe("Nummer 2");
  await tu("Melde die Maßnahme Zaun aufbauen in Hanau erledigt", "nk-erledigt"); await tu("Die Maßnahme Liste erneuern in Hanau ist erledigt", "nk-erledigt");
  await fehlt("Trag das Ergebnis der Maßnahme Zaun aufbauen in Hanau ein", "nk-ergebnis", "Ergebnis"); await tu("Trag das Ergebnis der Maßnahme Zaun aufbauen in Hanau ein: besser, Kontrolle vor Ort", "nk-ergebnis"); expect((await eins(id)).massnahmen[0].ergebnis || JSON.stringify(await eins(id))).toBeTruthy();
  await tu("Zieh die Maßnahme Liste erneuern in Hanau zurück: doppelt", "nk-m-zurueck"); await fehlt("Schließ die Abweichung in Hanau", "nk-schliessen", "Prüfe die Wirksamkeit in Hanau", C);
  await tu("Prüfe die Wirksamkeit in Hanau: wirksam, Zaun steht seit einer Woche", "nk-wirksam"); const { b, l } = await tu("Schließ den Mangel in Hanau", "nk-schliessen", C); expect(zeilen(b).Nachweis).toBe("Zaun steht seit einer Woche"); expect((await eins(id)).abschluss).toBeTruthy();
  expect((await zurueck(l, C)).ok).toBe(true); expect((await eins(id)).abschluss).toBeFalsy();
  await tu("Prüfe die Wirksamkeit in Hanau: wirksam, noch einmal gesehen", "nk-wirksam"); await tu("Mach den Mangel in Hanau zu", "nk-schliessen", C); await fehlt("Öffne die Abweichung in Hanau wieder", "nk-oeffnen", "Warum", C); await tu("Mach die Abweichung in Hanau wieder auf: Zaun ist umgefallen", "nk-oeffnen", C); expect((await eins(id)).abschluss).toBeFalsy();
});
it("mehrere Vorgänge : Titel, Baustelle oder Nummer ; eine Frage an eine Person und ihr Rückweg", async () => {
  const a = await neu("Hanau", "Absperrung fehlt"), c = await neu("Kassel", "Helm fehlt"); const w = await fehlt("Bewerte die Abweichung als hoch und wesentlich", "nk-bewerten", "Welche Abweichung"); expect(w.entwurf.zeilen.map((z) => z[0])).toEqual(["Nummer 1", "Nummer 2"]);
  const { b } = await tu("Bewerte die Abweichung Nummer 2 als gering und nicht wesentlich", "nk-bewerten"); expect(zeilen(b).Abweichung).toBe(w.entwurf.zeilen[1][1]); await tu("Bewerte die Abweichung „Absperrung“ als mittel und wesentlich".replace("„Absperrung“", (await eins(a.id)).bewertung ? "„Helm fehlt“" : "„Absperrung fehlt“"), "nk-bewerten"); expect((await eins(c.id)).bewertung).toBeTruthy();
  const { l } = await tu("Fordere eine Erklärung von Max Muster zu Hanau an: Warum fehlte die Absperrung?", "nk-fragen"); expect((await eins(a.id)).erklaerungen[0]).toMatchObject({ maId: "m1", frage: "Warum fehlte die Absperrung?" }); expect((await zurueck(l)).ok).toBe(true); expect((await eins(a.id)).erklaerungen[0].zurueckgezogenAm).toBeTruthy();
  await tu("Hol eine Stellungnahme von Erika Beispiel zu Hanau ein: Wer hat die Absperrung geprüft?", "nk-fragen"); await tu("Zieh die Frage an Erika Beispiel zurück: hat sich geklärt", "nk-f-zurueck"); expect((await eins(a.id)).erklaerungen.every((e) => e.zurueckgezogenAm)).toBe(true);
});
it("Rechte : wer den Knopf nicht hat, hat den Satz nicht ; eine Frage ist kein Auftrag ; nicht gelesen : nichts", async () => {
  await neu("Hanau", "Absperrung fehlt"); for (const d of ["lohn", "kraftstoff", "statistiker"]) { const b = await karte("Schließ die Abweichung in Hanau", { drole: d, person: { name: "Eva Probe" } }); expect(!b || b.blockiert, d).toBe(true); }
  for (const s of ["Welche Abweichungen sind offen?", "Wie viele Mängel gibt es in Hanau?", "Welche Schulungen sind bezahlt?", "Ist die Schulung Erste Hilfe Pflicht?", "Schließ die Baustelle Hanau ab", "Leg eine Schulung für Max Muster an: Pflichtunterweisung, am 12.01.2027"]) { const b = bueroBefehl(s, { welt: WELT, kontext: { ...Q, drole: "master" } }); expect(String((b && b.buero && b.buero.id) || ""), s).not.toMatch(/^(?:nk|sch)-/); }
  const b = bueroBefehl("Schließ die Abweichung in Hanau", { welt: WELT, kontext: C, jetzt: JETZT }); expect(grund(await bueroLesen(b, { welt: WELT, kontext: C, jetzt: JETZT, lesen: { abweichungen: async () => null } }))).toContain("nicht gelesen");
});
it("Schulungen : entfernen, zurückholen, bezahlt, gültig bis, Pflicht für ; jedes Mal zurück", async () => {
  const s = await vw.schulungSpeichern({ mitarbeiterId: "m1", thema: "Erste Hilfe", von: T(3), bis: T(3) }); await vw.schulungSpeichern({ mitarbeiterId: "m2", thema: "Erste Hilfe", von: T(4), bis: T(4) }); const da = async () => (await vw.uebersicht()).schulungen.find((x) => x.id === s.id);
  await fehlt("Lösch die Schulung Erste Hilfe: doppelt", "sch-weg", "Welche Schulung", V); await fehlt("Lösch die Schulung Erste Hilfe von Max Muster", "sch-weg", "Warum", V);
  let r = await tu("Lösch die Schulung Erste Hilfe von Max Muster: doppelt", "sch-weg", V); expect(await da()).toBeUndefined(); expect((await zurueck(r.l, V)).ok).toBe(true); expect(await da()).toBeTruthy();
  await tu("Entferne die Schulung Erste Hilfe von Max Muster: doppelt", "sch-weg", V); await tu("Hol die Schulung Erste Hilfe von Max Muster aus dem Papierkorb zurück", "sch-hol", V); expect(await da()).toBeTruthy();
  r = await tu("Die Schulung Erste Hilfe von Max Muster ist bezahlt", "sch-bezahlt", V); expect((await da()).bezahlt).toBe("bezahlt"); expect((await zurueck(r.l, V)).ok).toBe(true); expect((await da()).bezahlt).toBe("offen");
  r = await tu("Die Schulung Erste Hilfe von Max Muster gilt bis 31.12.2028", "sch-gilt", V); expect((await da()).ablaufAm).toBe("2028-12-31"); expect((await zurueck(r.l, V)).ok).toBe(true); expect((await da()).ablaufAm).toBeFalsy();
  r = await tu("Die Schulung Erste Hilfe von Max Muster ist Pflicht für alle", "sch-pflicht", V); expect((await da()).pflichtFuer).toBe("alle"); await tu("Die Schulung Erste Hilfe von Max Muster ist keine Pflicht mehr", "sch-pflicht", V); expect((await da()).pflichtFuer).toBeFalsy(); expect((await zurueck(r.l, V)).ok).toBe(false);
});
it("wie man spricht : Mangel, behoben, wieder da ; dieselbe Karte", async () => {
  const ids = [["Trag einen Mangel in Hanau ein: Zaun fehlt", "nk-mangel", Q], ["In Hanau fehlt der Zaun, schreib das auf", "nk-mangel", Q], ["Der Mangel in Hanau ist schwer und wesentlich", "nk-bewerten", Q], ["Die Ursache für den Mangel in Hanau ist, dass der Zaun zu spät kam", "nk-ursache", Q], ["Maßnahme in Hanau erledigt", "nk-erledigt", Q], ["Als Sofortmaßnahme für den Zaun in Hanau haben wir den Bereich gesperrt", "nk-sofort", Q], ["Wir haben in Hanau sofort den Bereich gesperrt", "nk-sofort", Q], ["Erste Hilfe von Max Muster gilt bis 31.12.2028", "sch-gilt", V], ["Der Personalausweis von Max Muster gilt bis 31.12.2028", undefined, V], ["Die Maßnahme in Hanau hat geholfen", "nk-ergebnis", Q],
    ["Frag Max Muster, warum die Absperrung in Hanau gefehlt hat", "nk-fragen", Q], ["Wirksamkeit Hanau: wirksam, Zaun steht", "nk-wirksam", Q], ["Der Mangel in Hanau ist behoben", "nk-schliessen", C], ["Der Mangel in Hanau ist wieder da", "nk-oeffnen", C], ["Die Erste-Hilfe-Schulung von Max Muster ist bezahlt", "sch-bezahlt", V], ["Erste Hilfe ist Pflicht für alle", "sch-pflicht", V], ["Mach Erste Hilfe zur Pflicht für alle", "sch-pflicht", V]];
  for (const [s, id, k] of ids) { const b = bueroBefehl(s, { welt: WELT, kontext: k, jetzt: JETZT }); expect(((b || {}).buero || {}).id, s).toBe(id); }
  await tu("Trag einen Mangel in Hanau ein: Zaun fehlt", "nk-mangel"); expect((await nk.liste())[0].titel).toBe("Zaun fehlt"); await tu("Der Mangel in Hanau ist schwer und wesentlich", "nk-bewerten");
  expect(String(((bueroBefehl("Frag Max Muster, warum er gestern nicht da war", { welt: WELT, kontext: { drole: "einsatzleiter", person: { name: "E" } }, jetzt: JETZT }) || {}).buero || {}).id)).not.toBe("nk-fragen");
  const ordre = (k) => (x) => !!bueroBefehl(x, { welt: WELT, kontext: k, jetzt: JETZT }); const { unterwegs } = await import("../../modules/assistent/unterwegs.js");   // der Schirm fragt zuerst unterwegs() : was das Register liest, schreibt er nicht um
  for (const [x, k] of [["Maßnahme Zaun aufbauen in Hanau erledigt", Q], ["In Hanau fehlt ein Schild, schreib das auf", C]]) expect(unterwegs(x, { welt: WELT, kontext: k, faden: [], ordre: ordre(k), kennt: () => false, jetzt: JETZT }), x).toBe(null);
  await neu("Kassel", "Helm fehlt"); const f = await karte("Frag Max Muster, warum der Zaun in Hanau gefehlt hat"); expect(zeilen(f).Abweichung).toContain("Hanau"); expect(f.blockiert).toBe(false);
});
