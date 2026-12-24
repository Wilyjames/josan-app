// S2-HANDELN (23.12.2026) — neuf gestes de plus du bureau : cinq écrivent par la vraie porte de leur module, quatre montrent les faits et
// ouvrent l'écran où la personne décide. Noms inventés.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let anfAntwort = () => ({ neu: true, ohne_konto: [] });
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); try { return { data: anfAntwort(name, args), error: null }; } catch (error) { return { data: null, error }; } }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren, rueckgaengigPlan } = await import("../../lib/assistent/auftragLauf.js");
const { koordinationRepository } = await import("../../modules/koordination/repository.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
const { nichtkonformitaetenRepository } = await import("../../lib/audit/nichtkonformitaeten.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");
const { SMART_KATALOG } = await import("../../lib/smart/katalog.js");

const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const woche = (tag, monday, titel, dMax, dErika) => ({ tag, monday, blocks: [{ titles: tage((d) => (d === dMax || d === dErika ? titel : "")), days: tage((d) => (d === dMax || d === dErika ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: [
  { perDay: tage((d) => (d === dMax ? { gemeldet: "Max Muster", maId: "m1", funktion: "SA" } : {})) }, { perDay: tage((d) => (d === dErika ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "SI" } : {})) }] }] });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [woche("KW51", "2026-12-14", "Hanau", 1, 2), woche("KW52", "2026-12-21", "Fulda", 0, 4), woche("KW53", "2026-12-28", "Hanau", 0, 1)] } };
const JETZT = new Date("2026-12-23T09:00:00Z");
const M = { drole: "master", person: { name: "Mia Master" } };
const karte = (satz, { kontext = M, welt = WELT, lesen = {}, jetzt = JETZT } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt, lesen: { ist: async () => ({}), ln: async () => ({}), ...lesen } }) : Promise.resolve(b); };
const gesendet = []; const geoeffnet = [];
const T = () => mitBueroTueren({ sende: async (n) => { gesendet.push(n); return {}; }, gehZu: (z) => { geoeffnet.push(z); } });
const ja = (b, kontext = M) => auftragAusfuehren(b.auftrag, { akteur: { name: kontext.person.name, rolle: kontext.drole }, tueren: T(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: T(), akteur: { name: "Mia Master" } });
const grund = (b) => b.pruefungen.at(-1).text;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE);
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein" });
  rpcs.length = 0; gesendet.length = 0; geoeffnet.length = 0; anfAntwort = () => ({ neu: true, ohne_konto: [] });
});


const VW = { dokumentTypen: [{ id: "t1", name: "Personalausweis", kategorie: "ausweis", warnungTage: 60 }, { id: "t2", name: "Erste-Hilfe-Schein", kategorie: "schein", warnungTage: 60 }], maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t2", ablaufAm: "2026-12-01" }, { id: "d2", mitarbeiterId: "m2", typId: "t1", ablaufAm: "2030-01-01" }], maFunktionen: {} };
const mit = (wissen, data = {}) => ({ ...WELT, wissen, data: { ...WELT.data, ...data } });

it("les neuf phrases du catalogue ont une carte ; AUS : rien", async () => {
  const satz = (id) => SMART_KATALOG.find((e) => e.id === id).satz; const lesen = { todos: async () => [], antraege: async () => [], fuhrpark: async () => ({ fahrzeuge: [], protokolle: [] }) };
  for (const [id, g] of [["pers-a1", "dokument"], ["koo-a3", "ablehnen"], ["fz-a3", "termin"], ["fz-a2", "protokoll"], ["qm-a1", "abweichung"], ["fuel-a1", "tank"], ["pers-a4", "urlaub_vorbereiten"], ["plan-a9", "krank_eintragen"], ["mat-a3", "nichterhalten"]]) {
    const b = await karte(satz(id), { lesen }); expect(b && b.buero && b.buero.id, `${id} ${satz(id)}`).toBe(g); expect(b.blockiert).toBe(true); expect(grund(b).length).toBeGreaterThan(10);
  }
  delete KARTE["josan:zwilling_eins_1223"]; expect(bueroBefehl(satz("pers-a1"), { welt: WELT, kontext: M })).toBeNull();
});

it("Dokument : le type et la personne ; une cloche par la porte de la Verwaltung ; le retour la retire ; valable : rien ne part", async () => {
  MEM["state:verwaltung"] = JSON.parse(JSON.stringify(VW)); const welt = mit({ r_verwaltung: VW });
  const b = await karte("Fordere den Personalausweis von Max Muster an", { welt }); expect(b.entwurf.zeilen).toEqual([["An", "Max Muster"], ["Dokument", "Personalausweis"], ["Stand", "fehlt"]]);
  const gestellt = async () => (await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])).filter((m) => m.an === "ma:m1");
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(await gestellt()).toHaveLength(1);
  const noch = await ja(b); expect(noch.bericht[0].ergebnis.hinweis).toContain("lag schon vor"); expect((await zurueck(noch)).ok).toBe(false); expect(await gestellt()).toHaveLength(1);
  expect((await zurueck(lauf)).ok).toBe(true); expect(await gestellt()).toHaveLength(0);
  expect((await karte("Fordere das fehlende Dokument von Max Muster an", { welt })).entwurf.zeilen).toContainEqual(["Stand", "abgelaufen seit 01.12.2026"]);
  expect(grund(await karte("Fordere den Personalausweis von Erika Beispiel an", { welt }))).toContain("liegt vor und ist gültig"); expect(grund(await karte("Fordere den Personalausweis von Bernd Falsch an", { welt }))).toContain("„Bernd“");
  expect(grund(await karte("Fordere den Personalausweis von Max Muster an", { welt, kontext: { drole: "material", person: { name: "X" } } }))).toContain("nicht zu deinem Bereich"); expect(typeof verwaltungRepository.dokumentAnfordern).toBe("function");
});

it("Aufgabe ablehnen : seulement une tâche reçue, avec un motif ; qui l'a donnée l'apprend ; le retour la rouvre", async () => {
  const V = { drole: "verwaltung", person: { name: "Vera V" } }; const lesen = { todos: async () => (await koordinationRepository.uebersicht({})).todos };
  const a = await koordinationRepository.todoSpeichern({ titel: "Vertrag prüfen", besitzerRolle: "verwaltung", quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-12-24" }); const jetzt = async () => (await lesen.todos()).find((t) => t.id === a.id);
  expect(grund(await karte("Lehn die Aufgabe Vertrag prüfen ab", { kontext: V, lesen }))).toContain("Es fehlt der Grund");
  const b = await karte("Lehn die Aufgabe „Vertrag prüfen“ ab: die Unterlage fehlt", { kontext: V, lesen }); expect(b.entwurf.zeilen).toContainEqual(["Grund", "die Unterlage fehlt"]);
  const vorher = (await jetzt()).status; const lauf = await ja(b, V); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(await jetzt()).toMatchObject({ status: "blockiert", blockGrund: "die Unterlage fehlt" });
  expect(gesendet[0]).toMatchObject({ an: "dispo:chefin", titel: "Aufgabe abgelehnt" }); expect((await zurueck(lauf)).ok).toBe(true); expect((await jetzt()).status).toBe(vorher);
  expect(grund(await karte("Lehn die Aufgabe Vertrag prüfen ab: keine Zeit", { kontext: M, lesen }))).toContain("niemand gegeben");
});

it("Werkstatt : un jour, un Kennzeichen, dans l'Akte du véhicule ; le retour l'efface ; un double oui n'en fait pas deux", async () => {
  MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123", mitarbeiterId: "m1" }], zuordnungen: [], ereignisse: [], protokolle: [] }; const f = (await fuhrparkRepository.uebersicht()).fahrzeuge; const welt = mit({ r_fuhrpark: { fahrzeuge: f, zuordnungen: [] } });
  const b = await karte("Lege einen Werkstatt-Termin für B-AB 123 am 12.01.2027 um 8 Uhr an: Inspektion", { welt }); expect(b.entwurf.zeilen).toEqual([["Fahrzeug", "B-AB 123"], ["Tag", "12.01.2027"], ["Was", "Inspektion, 08:00 Uhr"], ["Fährt gerade", "Max Muster"]]);
  const lauf = await ja(b); await ja(b); const e = async () => (await fuhrparkRepository.uebersicht()).ereignisse; expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(await e()).toHaveLength(1); expect((await e())[0]).toMatchObject({ typ: "wartung", datum: "2027-01-12", beschreibung: "Inspektion, 08:00 Uhr" });
  expect((await zurueck(lauf)).ok).toBe(true); expect(await e()).toHaveLength(0); expect((await zurueck(lauf)).ok).toBe(false);
  expect(grund(await karte("Lege einen Werkstatt-Termin für B-AB 123 an", { welt }))).toContain("einen Tag");
});

it("Protokoll : seulement qui conduit sans protocole à son nom", async () => {
  const lesen = { fuhrpark: async () => ({ fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123", mitarbeiterId: "m1" }, { id: "f2", kennzeichen: "B-CD 456", mitarbeiterId: "m2" }, { id: "f3", kennzeichen: "B-EF 789" }], protokolle: [{ id: "p", fahrzeugId: "f2", maId: "m2", art: "uebernahme", ts: "2026-12-01T08:00:00Z" }] }) };
  const b = await karte("Fordere ein fehlendes Protokoll an.", { lesen }); expect(b.auftrag.schritte.map((s) => s.args.an)).toEqual(["ma:m1"]); expect(b.auftrag.schritte[0].args.text).toContain("B-AB 123");
  expect((await ja(b)).ok).toBe(true); expect(gesendet).toHaveLength(1); expect(grund(await karte("Fordere das Protokoll von Erika Beispiel an", { lesen }))).toContain("fehlt kein");
});

it("Abweichung : au registre de la Qualität, sur le chantier nommé ; dite sans retour ; deux fois : un seul dossier", async () => {
  const b = await karte("Erfass eine Abweichung zu Hanau: Absperrung fehlte am Zugang"); expect(b.entwurf.zeilen).toEqual([["Baustelle", "Hanau"], ["Abweichung", "Absperrung fehlte am Zugang"]]); expect(b.pruefungen.map((p) => p.text).join()).toContain("nicht zurücknehmen");
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); await ja(b); const l = await nichtkonformitaetenRepository.liste(); expect(l).toHaveLength(1); expect(l[0]).toMatchObject({ titel: "Absperrung fehlte am Zugang", ziel: { art: "baustelle", id: "Hanau" } });
  expect(rueckgaengigPlan(lauf)[0].art).toBe("nichts"); expect(grund(await karte("Erfass eine Abweichung zu Hanau"))).toContain("was passiert ist");
});

it("argent, congé à préparer, matériel : les faits, puis l'écran ; Josan n'écrit rien", async () => {
  const t = await karte("Bereite die Entscheidung über eine Tankanfrage vor.", { welt: mit({ r_kraftstoff: { anfragen: [{ id: "a", maId: "m1", name: "Max Muster", status: "eingereicht", createdAt: "2026-12-20T09:00:00Z", betragVorschlag: 40, schichtInfo: { baustelle: "Hanau", datum: "2026-12-21" } }, { id: "b", maId: "m2", status: "angenommen" }] } }) });
  expect(t.entwurf.zeilen).toEqual([["Offen", "1"], ["Älteste von", "Max Muster"], ["Eingereicht am", "20.12.2026"], ["Fahrt zu", "Hanau, 21.12.2026"], ["Vorschlag", "40,00 €"]]);
  const antraege = async () => [{ id: "u", typ: "urlaub", name: "Max Muster", von: "2026-12-28", bis: "2026-12-30", status: "offen" }, { id: "k", typ: "krank", name: "Erika Beispiel", von: "2026-12-29", bis: "2026-12-29", status: "genehmigt" }];
  const u = await karte("Bereite die Genehmigung eines Urlaubs vor.", { lesen: { antraege } }); expect(u.entwurf.zeilen).toEqual(expect.arrayContaining([["Person", "Max Muster"], ["Zeitraum", "28.12.2026 bis 30.12.2026"], ["Schichten in dieser Zeit", "1: 28.12.2026, Hanau"], ["Gleichzeitig abwesend", "Erika Beispiel"]])); expect(JSON.stringify(u)).not.toMatch(/krank/i); expect(u.auftrag.schritte[0]).toMatchObject({ porte: "abwesenheitEntscheiden", args: { status: "genehmigt", faelle: [{ id: "u" }] } });   // 24.12, ordre du Chef : après le « Ja », Wily accorde ; il n'ouvre plus seulement l'écran
  const k = await karte("Trag eine Krankmeldung für Max Muster ein, von heute bis Montag"); expect(k.entwurf.zeilen).toContainEqual(["Zeitraum", "23.12.2026 bis 28.12.2026"]); expect(k.auftrag.schritte[0].porte).toBe("abwesenheitEintragen");   // A6 24.12, ordre du Chef : après le « Ja », Josan l'inscrit (buero-urlaub-1224.test.js)
  const m = await karte("Bearbeite eine Meldung über nicht erhaltenes Material.", { lesen: { rsMaterial: async () => ({ inventar: [], bewegungen: [], rueckgaben: [], nichtErhalten: [{ id: "n", artikel: "Funkgerät", menge: 2, person: "Max Muster", baustelle: "Hanau", datum: "2026-12-21", gemeldetAm: "2026-12-21T08:00:00Z" }] }) } }); expect(m.entwurf.zeilen).toContainEqual(["Älteste", "2 × Funkgerät"]);
  for (const [b, view] of [[t, "fuel"], [m, "material"]]) { expect(b.blockiert, view).toBe(false); if (b !== m) expect(b.auftrag.stufe).toBe("zeigen"); expect((await ja(b)).ok).toBe(true); expect(geoeffnet.at(-1).view).toBe(view); }
  expect(grund(await karte("Bereite die Genehmigung eines Urlaubs vor.", { lesen: { antraege: async () => null } }))).toContain("Kein Urlaubsantrag wartet")   /* Wily liest selbst nach : hier ist der Speicher lesbar und leer */; expect(gesendet).toEqual([]);
});
