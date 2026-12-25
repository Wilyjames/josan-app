// JOSAN HANDELN 12 (24.12.2026) — groupe « geld » : chaque ordre se fait après le « Ja », par la vraie porte. Monde inventé, personne de réel.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let antwort = () => null;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: antwort(name, args), error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
const pdfs = []; vi.mock("../../modules/lohn/nachweisSammelPdf.js", () => ({ nachweisSammelPdfErzeugen: async (ns, { monat }) => { pdfs.push([monat, ns]); return `Nachweise_${monat}.pdf`; } }));   // le fichier lui-même a son banc (lohn/__tests__)
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren, rueckgaengigPlan } = await import("../../lib/assistent/auftragLauf.js");

const { kwVon } = await import("../../modules/assistent/handelnBueroHilfe.js");
const JETZT = new Date(); const T = (n) => berlinTagPlus(berlinTag(JETZT), n);
const MA = [{ id: "m1", name: "Max Muster", email: "max@beispiel.test" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const mo = (() => { let d = T(7); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10); return d; })();
const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WOCHE = { tag: "KWx", monday: mo, blocks: [{ titles: sieben(() => "Hanau"), days: sieben(() => ({ uhrzeit: "06:00-14:00", anr: "A-1" })), pers: [
  { perDay: sieben((d) => (d === 1 ? { gemeldet: "Max Muster", maId: "m1", funktion: "150 SA", status: "bestaetigt" } : {})) }, { perDay: sieben((d) => (d === 1 ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "100 SI", status: "bestaetigt" } : {})) }] }] };
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [WOCHE] } };
const M = { drole: "master", person: { name: "Mia Master" } }; const als = (drole) => ({ drole, person: { name: "Lo Lohn" } });
const karte = (satz, { kontext = M, welt = WELT, lesen = {}, jetzt = JETZT } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt, lesen }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, k = M) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || ""; const wort = (b) => b.pruefungen.map((p) => p.text).join(" ");
const ist = async (satz, id, opt) => { const b = await karte(satz, opt); expect(b && b.buero && b.buero.id, satz).toBe(id); return b; };
const ruhig = (saetze) => { for (const s of saetze) expect((bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }) || {}).buero, s).toBeUndefined(); };
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE);
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" });
  rpcs.length = 0; antwort = () => null; MEM["app:stammdaten"] = { mitarbeiter: MA.map((m) => ({ ...m })), kunden: [] };
});

// ---- pers-a2 ----
const leute = () => MEM["app:stammdaten"].mitarbeiter;
it("pers-a2 : la fiche est créée après le Ja, une seule fois ; le retour l'enlève", async () => {
  const b = await ist("Bereite die Aufnahme von Bernd Neuling vor: Telefon 0170 1234567, E-Mail bernd@beispiel.test, Geburtstag 12.03.1990, Eintritt 01.02.2027, Wohnort Hauptstr. 1, 34117 Kassel, Funktion SIPO", "aufnahme", { jetzt: new Date("2026-12-24T10:00:00Z") });
  expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen.map(([k]) => k)).toEqual(["Name", "Telefon", "E-Mail", "Geburtstag", "Eintritt", "Startpunkt", "Funktion"]); expect(wort(b)).toContain("keine Einladung"); expect(leute()).toHaveLength(4);
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); await ja(b); expect(leute()).toHaveLength(5);
  expect(leute().find((m) => m.name === "Bernd Neuling")).toMatchObject({ tel: "0170 1234567", email: "bernd@beispiel.test", geburtstag: "1990-03-12", eintritt: "2027-02-01", start: "Hauptstr. 1, 34117 Kassel" });
  const r = await zurueck(lauf); expect(r.ok, JSON.stringify(r)).toBe(true); expect(leute().map((m) => m.name)).not.toContain("Bernd Neuling"); expect(leute()).toHaveLength(4);
});
it("pers-a2 : le Teamleiter n'écrit pas la Funktion ; la carte ne la promet pas (S5 25.12)", async () => {
  const b = await ist("Nimm Bernd Neuling neu auf", "aufnahme", { kontext: als("teamleiter") }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen.map(([k]) => k)).toEqual(["Name"]); expect(wort(b)).toContain("Die Funktion trägt die Verwaltung ein");
  expect(grund(await karte("Bereite die Aufnahme von Bernd Neuling vor: Funktion SIPO", { kontext: als("teamleiter") }))).toContain("darf dein Profil nicht eintragen");
});
it("pers-a2 : variantes ; le nom manque, existe déjà, donnée fausse, autre profil, fiche changée entre-temps", async () => {
  for (const s of ["Nimm Bernd Neuling neu auf", "Leg Bernd Neuling als neuen Mitarbeiter an", "Leg eine neue Person an: Bernd Neuling, Telefon 0170 1234567", "Bitte bereite die Aufnahme von Frau Berta Neuling vor"]) { const b = await ist(s, "aufnahme"); expect(b.blockiert, `${s}: ${grund(b)}`).toBe(false); expect(b.entwurf.zeilen[0][1]).toMatch(/^Ber(nd|ta) Neuling$/u); }
  const leer = await ist("Bereite die Aufnahme einer neuen Person vor.", "aufnahme"); expect(leer.blockiert).toBe(true); expect(grund(leer)).toContain("Zum Beispiel");
  expect(grund(await karte("Nimm Max Muster neu auf"))).toContain("steht schon"); expect(grund(await karte("Bereite die Aufnahme von Bernd Neuling vor: Geburtstag 31.02.1990"))).toContain("kein gültiger Tag"); expect(grund(await karte("Bereite die Aufnahme von Bernd Neuling vor: Schuhe 44"))).toContain("versteht Wily nicht");
  expect(grund(await karte("Nimm Bernd Neuling neu auf", { kontext: als("fuhrpark") }))).toContain("nicht zu deinem Bereich");
  const b = await karte("Nimm Bernd Neuling neu auf"); const lauf = await ja(b); leute().find((m) => m.name === "Bernd Neuling").tel = "0170 999999"; expect((await zurueck(lauf)).ok).toBe(false); expect(leute()).toHaveLength(5);
  const c = await karte("Nimm Karl Zufall neu auf"); MEM["app:stammdaten"].mitarbeiter.push({ id: "x9", name: "Karl Zufall" }); expect((await ja(c)).ok).toBe(false); expect(leute().filter((m) => m.name === "Karl Zufall")).toHaveLength(1);
  ruhig(["Wer wurde neu aufgenommen?", "Wie viele neue Mitarbeiter haben wir?"]);
});

// ---- lohn-a5 ----
const kond = () => (MEM["state:lohnkonditionen"] || []).filter((k) => !k.zurueckgenommen).map((k) => [k.mitarbeiterId, k.wert, k.gueltigAb]);
it("lohn-a5 : sans montant, qui n'a pas de taux ; avec un montant, la version datée ; une fois ; le retour la reprend", async () => {
  MEM["state:lohnsaetze"] = { loehne: { m1: { std: 15 }, m3: { std: 16 } } }; MEM["state:buerokonfig"] = { m4: { modus: "fix" } }; const jetzt = new Date("2026-12-24T10:00:00Z");
  const f = await ist("Trag die fehlenden Stundensätze ein.", "stundensatz", { jetzt }); expect(f.blockiert).toBe(true); expect(f.entwurf.zeilen).toEqual([["Ohne Stundensatz", "Erika Beispiel"], ["Mit festem Gehalt", "Stefan Probe"]]); expect(grund(f)).toContain("Trag bei Erika Beispiel");
  const b = await ist("Trag bei Erika Beispiel 17,50 € ein ab Januar", "stundensatz", { jetzt }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen).toEqual([["Person", "Erika Beispiel"], ["Bisher an diesem Tag", "kein Stundensatz"], ["Neuer Stundensatz", "17,50 €"], ["Gilt ab", "01.01.2027"]]); expect(kond()).toEqual([]);
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); await ja(b); expect(kond()).toEqual([["m2", 17.5, "2027-01-01"]]);
  const r = await zurueck(lauf); expect(r.ok, JSON.stringify(r)).toBe(true); expect(kond()).toEqual([]);
});
it("lohn-a5 : variantes, manques, homonyme, inconnu, autre profil, mois clos, changé entre-temps", async () => {
  const jetzt = new Date("2026-12-24T10:00:00Z"); const o = { jetzt };
  for (const [s, ab] of [["Setz den Stundensatz von Max Muster auf 18 € ab 15.01.2027", "15.01.2027"], ["Trag für Max Muster einen Stundenlohn von 18,00 Euro ein, ab nächsten Monat", "01.01.2027"], ["Bitte trag bei Max Muster 18 € Stundensatz ein ab Februar 2027", "01.02.2027"]]) { const b = await ist(s, "stundensatz", o); expect(b.blockiert, `${s}: ${grund(b)}`).toBe(false); expect(b.entwurf.zeilen.at(-1)[1]).toBe(ab); }
  expect(grund(await karte("Setz den Stundensatz von Max Muster auf 18 €", o))).toContain("den Beginn"); expect(grund(await karte("Setz den Stundensatz von Stefan auf 18 € ab Januar", o))).toContain("Mehrere Personen"); expect(grund(await karte("Setz den Stundensatz von Max Falsch auf 18 € ab Januar", o))).toContain("Falsch");
  expect(grund(await karte("Trag bei Max Muster 18 € Stundensatz ein ab Januar", { ...o, kontext: als("fuhrpark") }))).toMatch(/nicht zu deinem Bereich/u); expect(grund(await karte("Trag bei Max Muster 18 € Stundensatz ein ab Januar", { ...o, lesen: { saetze: async () => null } }))).toContain("nicht gelesen");
  const b = await karte("Trag bei Max Muster 18 € Stundensatz ein ab Januar", o); MEM["state:lohnsaetze"] = { loehne: { m1: { std: 20 } } }; const l = await ja(b); expect(l.ok).toBe(false); expect(JSON.stringify(l.bericht)).toContain("inzwischen geändert"); expect(kond()).toEqual([]);
  MEM["state:monatsabschluss"] = { "2027-01": { monat: "2027-01", status: "geschlossen" } }; const zuK = await karte("Trag bei Max Muster 18 € Stundensatz ein ab Januar", o); expect(zuK.blockiert).toBe(true); expect(grund(zuK)).toContain("Januar 2027 ist abgeschlossen"); expect(grund(zuK)).toContain("Das geht: ein Beginn ab 01.02.2027");   // A5 24.12 : dit avant le « Ja », avec ce qui va
  delete MEM["state:monatsabschluss"]; const offenK = await karte("Trag bei Max Muster 18 € Stundensatz ein ab Januar", o); MEM["state:monatsabschluss"] = { "2027-01": { monat: "2027-01", status: "geschlossen" } }; const c = await ja(offenK); expect(c.ok).toBe(false); expect(JSON.stringify(c.bericht)).toContain("geschlossen");
  ruhig(["Wer hat keinen Stundensatz?", "Wie hoch ist der Stundensatz von Max Muster?"]);
});

// ---- kom-a2 ----
const { packWeek } = await import("../../lib/woche.js");
const planHin = (w = WOCHE) => { MEM["plan:index"] = [w.tag]; MEM["plan:week:" + w.tag] = packWeek(JSON.parse(JSON.stringify(w))); };
const wt = `KW ${kwVon(WOCHE)}`;
it("kom-a2 : le plan part après le Ja comme Mitteilung, une seule fois ; aucun retour promis", async () => {
  planHin(); const b = await ist(`Schick den Plan für ${wt}`, "plan-senden"); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen[1]).toEqual(["An (2)", "Erika Beispiel, Max Muster"]); expect(wort(b)).toContain("nicht zurücknehmen"); expect(wort(b)).toContain("nicht über WhatsApp"); expect(MEM["state:msgs"]).toBeUndefined();
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(MEM["state:msgs"].map((m) => m.maId).sort()).toEqual(["m1", "m2"]); expect(MEM["state:msgs"][0].text).toContain("Hanau"); expect(Object.keys(MEM["state:wa"]).length).toBeGreaterThan(0);
  const noch = await ja(b); expect(MEM["state:msgs"]).toHaveLength(2); expect(noch.bericht[0].ergebnis.hinweis).toContain("schon"); expect(rueckgaengigPlan(lauf)[0].art).toBe("nichts"); expect(grund(await karte(`Schick den Plan für ${wt}`))).toContain("schon");
});
it("kom-a2 : la phrase du catalogue, une seule personne, plan changé, lecture tombée, profil sans plan", async () => {
  planHin(); const e = await ist("Bereite die Nachricht mit dem Plan vor.", "plan-senden"); expect(grund(e).length).toBeGreaterThan(10);
  const b = await ist(`Schick Max Muster den Plan für ${wt}`, "plan-senden"); expect(b.entwurf.zeilen[1]).toEqual(["An", "Max Muster"]); expect((await ja(b)).ok).toBe(true); expect(MEM["state:msgs"].map((m) => m.maId)).toEqual(["m1"]);
  expect(grund(await karte(`Schick Stefan Probe den Plan für ${wt}`))).toContain("nicht eingeplant"); for (const s of [`Sende den Einsatzplan für ${wt} an alle`, `Bitte verschick den Wochenplan für ${wt}`]) expect((await ist(s, "plan-senden")).blockiert, s).toBe(false);
  const c = await karte(`Schick den Plan für ${wt}`); const w2 = JSON.parse(JSON.stringify(WOCHE)); w2.blocks[0].days = sieben(() => ({ uhrzeit: "10:00-18:00", anr: "A-1" })); planHin(w2); const l = await ja(c); expect(l.ok).toBe(false); expect(JSON.stringify(l.bericht)).toContain("geändert"); expect(MEM["state:msgs"]).toHaveLength(1);
  expect(grund(await karte(`Schick den Plan für ${wt}`, { lesen: { planLage: async () => null } }))).toContain("nicht ganz gelesen"); expect(grund(await karte(`Schick den Plan für ${wt}`, { kontext: als("fuhrpark") }))).toContain("nicht zu deinem Bereich");
  ruhig(["Wer hat den Plan schon bekommen?", "Wann wird der Plan gesendet?"]);
});

// ---- fuel-a2, fuel-a3 ----
const tag2 = new Date(Date.parse(`${mo}T12:00:00Z`) + 864e5).toISOString().slice(0, 10); const tagDe = tag2.split("-").reverse().join(".");
const fuelHin = () => { MEM["state:fuelreq"] = { anfragen: [{ id: "a1", maId: "m1", name: "Max Muster", status: "beleg_erhalten", schichtId: "KWx_0_1_0", betrag: 45, schichtInfo: { baustelle: "Hanau", datum: tag2 }, createdAt: `${tag2}T08:00:00Z` }, { id: "a2", maId: "m2", name: "Erika Beispiel", status: "beleg_erhalten", besonderheit: true, zielAdresse: "Werkstatt", betrag: 20, createdAt: `${tag2}T09:00:00Z` }],
  transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 45 }, { id: "t2", anfrageId: "a2", betrag: 20 }], belege: [{ id: "b1", transaktionId: "t1", belegBetrag: 45.2, createdAt: `${tag2}T10:00:00Z` }, { id: "b2", transaktionId: "t2", belegBetrag: 20, createdAt: `${tag2}T10:00:00Z` }],
  bewegungen: [{ id: "w1", maId: "m1", betrag: -12.4, grund: "tankbeleg_differenz", createdAt: `${tag2}T10:00:00Z` }] }; };
const zu = () => Object.fromEntries(Object.entries(MEM["state:tankbelegzuordnung"] || {}).map(([k, v]) => [k, v.baustelleKey]));
it("fuel-a2 : le Beleg va au chantier de sa Fahrt après le Ja ; une fois ; le retour l'enlève ; changé : rien", async () => {
  fuelHin(); const f = await ist("Ordne einen Beleg seiner Fahrt zu.", "tankbeleg-zuordnen"); expect(f.blockiert).toBe(true); expect(f.entwurf.zeilen[0][1]).toContain("Max Muster"); expect(f.entwurf.zeilen[0][1]).toContain("Erika Beispiel");
  const b = await ist("Ordne den Beleg von Max Muster seiner Fahrt zu", "tankbeleg-zuordnen"); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen.slice(0, 3)).toEqual([["Beleg", `Max Muster, ${tagDe}, 45,20 €`], ["Fahrt", "Hanau"], ["Baustelle", "Hanau"]]); expect(zu()).toEqual({});
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(zu()).toEqual({ b1: "KWx|0" }); const noch = await ja(b); expect(noch.bericht[0].ergebnis.neu).toBe(false); expect(grund(await karte("Ordne den Beleg von Max Muster seiner Fahrt zu"))).toContain("schon zugeordnet");
  expect((await zurueck(lauf)).ok).toBe(true); expect(zu()).toEqual({}); MEM["state:tankbelegzuordnung"] = { b1: { baustelleKey: "KWx|9", ts: "x" } }; expect((await ja(b)).ok).toBe(false); expect(zu()).toEqual({ b1: "KWx|9" }); expect((await zurueck(lauf)).ok).toBe(false);
});
it("fuel-a2 : variantes, sans chantier, inconnu, lecture tombée, autre profil, question", async () => {
  fuelHin(); for (const s of [`Ordne den Tankbeleg vom ${tagDe} über 45,20 € zu`, "Weise den Beleg von Max Muster der Baustelle Hanau zu", "Bitte ordne den Beleg über 20 € der Baustelle Hanau zu"]) { const b = await ist(s, "tankbeleg-zuordnen"); expect(b.blockiert, `${s}: ${grund(b)}`).toBe(false); }
  expect(grund(await karte("Ordne den Beleg von Erika Beispiel seiner Fahrt zu"))).toContain("keine Baustelle"); expect(grund(await karte("Ordne den Beleg von Bernd Falsch zu"))).toContain("Bernd"); expect(grund(await karte("Ordne den Beleg von Stefan Probe zu"))).toContain("keinen offenen Beleg");
  expect((await karte("Ordne den Beleg von Max Muster zu", { lesen: { rsPause: 0, leitstand: async () => null } })).antwort.saetze[0].text).toContain("zweimal versucht"); expect(grund(await karte("Ordne den Beleg von Max Muster zu", { kontext: als("unterkunft") }))).toContain("nicht zu deinem Bereich"); ruhig(["Welcher Beleg ist noch nicht zugeordnet?"]);
});
it("fuel-a3 : la retenue est proposée à la Lohnbuchhaltung, une fois ; le retour la retire ; montant changé : rien", async () => {
  fuelHin(); const f = await ist("Schlag eine Einbehaltung vor.", "einbehaltung"); expect(f.blockiert).toBe(true); expect(f.entwurf.zeilen).toEqual([["Offene Beträge", "Max Muster 12,40 €"]]);
  const b = await ist("Schlag eine Einbehaltung für Max Muster vor", "einbehaltung"); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen[1]).toEqual(["Betrag", "12,40 €"]); expect(wort(b)).toContain("nur ein Vorschlag"); const l = () => (MEM["state:fuelreq"].lohnabzuege || []).map((x) => [x.maId, x.betrag, x.status, x.grund]);
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); await ja(b); expect(l()).toEqual([["m1", 12.4, "vorgeschlagen", "Tankbeleg-Differenz"]]); expect(grund(await karte("Schlag eine Einbehaltung für Max Muster vor"))).toContain("schon"); expect((await zurueck(lauf)).ok).toBe(true); expect(l()[0][2]).toBe("abgelehnt"); expect((await zurueck(lauf)).ok).toBe(false);
  const c = await karte("Schlag einen Lohnabzug bei Max Muster vor wegen fehlender Belege"); expect(c.entwurf.zeilen[2]).toEqual(["Grund", "fehlender Belege"]); MEM["state:fuelreq"].bewegungen.push({ id: "w2", maId: "m1", betrag: -5, grund: "tankbeleg_differenz", createdAt: `${tag2}T11:00:00Z` }); expect((await ja(c)).ok).toBe(false); expect(l()).toHaveLength(1);
  expect(grund(await karte("Schlag für Max Muster eine Einbehaltung von 5 € vor"))).toContain("ganze offene Betrag"); expect(grund(await karte("Schlag eine Einbehaltung für Erika Beispiel vor"))).toContain("keinen offenen Betrag"); expect(grund(await karte("Schlag eine Einbehaltung für Stefan vor"))).toContain("Mehrere Personen");
  const k = await karte("Schlag eine Einbehaltung für Max Muster vor", { kontext: als("kraftstoff") }); expect(k.blockiert, grund(k)).toBe(false); expect(wort(k)).toContain("nur die Lohnbuchhaltung"); const lk = await ja(k, als("kraftstoff")); expect(lk.ok, JSON.stringify(lk.bericht)).toBe(true); expect((await zurueck(lk)).ok).toBe(false); ruhig(["Wer hat eine Einbehaltung?"]);
});

// ---- wi-a2 ----
const { queryClient } = await import("../../data/queryClient.js");
const kostenHin = () => { queryClient.clear(); MEM["state:statistik"] = { zuordnungen: {}, einstellungen: { kostenmodell: {} }, eigeneKosten: [{ id: "k1", kategorie: "frei", kategorieFrei: "Werkzeug", bezeichnung: "Bohrer", betrag: 120.5, datum: tag2, baustelle: "Hanau" }, { id: "k2", kategorie: "frei", bezeichnung: "Seil", betrag: 30, datum: tag2 }] }; };
const ent = () => Object.fromEntries(Object.entries(MEM["state:statistik"].zuordnungen).map(([k, v]) => [k, v.status]));
it("wi-a2 : les propositions sont acceptées après le Ja, une fois ; le retour les rouvre ; changé entre-temps : rien", async () => {
  kostenHin(); const b = await ist("Ordne die offenen Kosten zu.", "kosten-zuordnen"); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen.slice(0, 2)).toEqual([["Kosten", "2"], ["Zusammen", "150,50 €"]]); expect(ent()).toEqual({});
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(ent()).toEqual({ k1: "bestaetigt", k2: "bestaetigt" }); const noch = await ja(b); expect(noch.bericht[0].ergebnis.ids).toEqual([]); expect(grund(await karte("Ordne die offenen Kosten zu."))).toContain("keine offenen Kosten");
  expect((await zurueck(lauf)).ok).toBe(true); expect(ent()).toEqual({}); MEM["state:statistik"].eigeneKosten[1].betrag = 99; queryClient.clear(); expect((await ja(b)).ok).toBe(false); expect(ent()).toEqual({}); expect((await zurueck(lauf)).ok).toBe(false);
});
it("wi-a2 : variantes, un montant, chantier inconnu, lecture tombée, autre profil, question", async () => {
  kostenHin(); for (const s of ["Übernimm die Vorschläge für die offenen Kosten", "Bitte ordne alle offenen Kosten zu", "Bestätige die Kosten-Vorschläge"]) expect((await ist(s, "kosten-zuordnen")).blockiert, s).toBe(false);
  expect((await karte("Ordne die Kosten über 120,50 € zu")).entwurf.zeilen[0]).toEqual(["Kosten", "1"]); expect(grund(await karte("Ordne die offenen Kosten für Nirgendheim zu"))).toContain("Nirgendheim"); expect(grund(await karte("Ordne die offenen Kosten zu.", { lesen: { kosten: async () => null } }))).toContain("nicht ganz gelesen");
  expect(grund(await karte("Ordne die offenen Kosten zu.", { kontext: als("unterkunft") }))).toContain("nicht zu deinem Bereich"); ruhig(["Welche Kosten sind noch offen?", "Wie hoch sind die offenen Kosten?"]);
});

// ---- lohn-a6 ----
const monatHin = () => { queryClient.clear(); MEM["app:stammdaten"] = { mitarbeiter: MA.map((m) => ({ ...m })), kunden: [] }; MEM["state:lohnsaetze"] = { loehne: { m1: { std: 15 }, m2: { std: 15 } } }; };
it("lohn-a6 : prêt, avec le mot SCHLIESSEN, le mois se ferme par la porte ; une fois ; le retour le rouvre", async () => {
  monatHin(); planHin(); const jetzt = new Date(); const vor = new Date(jetzt.getFullYear(), jetzt.getMonth() - 1, 15); const M1 = `${vor.getFullYear()}-${String(vor.getMonth() + 1).padStart(2, "0")}`; const { monatText } = await import("../../modules/assistent/voll1224/geldHilfe.js");
  const f = await ist(`Bereite den Abschluss des Monats ${monatText(M1)} vor.`, "monat-abschluss"); expect(f.blockiert).toBe(true); expect(grund(f)).toContain("SCHLIESSEN"); const s = grund(f).split("Sag: ")[1];
  const b = await ist(s, "monat-abschluss"); expect(b.blockiert, grund(b)).toBe(false); expect(MEM["state:monatsabschluss"]).toBeUndefined(); const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); const st = () => MEM["state:monatsabschluss"][M1]; expect(st()).toMatchObject({ status: "geschlossen", erzwungen: false }); expect(st().schnappschuss).toBeTruthy();
  expect((await ja(b)).bericht[0].ergebnis.neu).toBe(false); expect(grund(await karte(s))).toContain("schon abgeschlossen"); const r = await zurueck(lauf); expect(r.ok, JSON.stringify(r)).toBe(true); expect(st().status).not.toBe("geschlossen"); expect((await zurueck(lauf)).ok).toBe(false);
});
it("lohn-a6 : points ouverts nommés, mois en cours, pas lu, autre profil, question", async () => {
  const D = { darf: true, jePerson: true, monat: "2026-11", sd: {}, abschluss: {}, res: { rows: [], summe: {} }, planFehlt: "", planFrueher: "", pruefung: { bereit: false, offenGesamt: 3, punkte: [{ id: "ist", label: "Ist-Zeiten entschieden", offen: 2 }, { id: "ln", label: "x", offen: 1 }] } }; const mitD = (d) => ({ lesen: { lohnMonat: async () => ({ ...D, ...d }) } });
  const b = await karte("Schließ den Monat November 2026 ab, SCHLIESSEN", mitD({})); expect(b.blockiert).toBe(true); expect(b.entwurf.zeilen).toHaveLength(3); expect(grund(b)).toContain("Fordere die fehlenden Ist-Zeiten an"); expect(grund(await karte("Mach den Monatsabschluss", mitD({ pruefung: null })))).toContain("nicht ganz gelesen");
  expect(grund(await karte("Mach den Monatsabschluss", mitD({ planFehlt: "KW 47" })))).toContain("KW 47"); expect(grund(await karte("Mach den Monatsabschluss", mitD({ monat: "2099-01" })))).toContain("läuft noch"); expect(grund(await karte("Mach den Monatsabschluss", mitD({ jePerson: false, pruefung: { bereit: true, offenGesamt: 0, punkte: [] } })))).toContain("Beträge je Person");
  expect(grund(await karte("Mach den Monatsabschluss", { kontext: als("fuhrpark") }))).toContain("nicht zu deinem Bereich"); ruhig(["Ist der Monat November abgeschlossen?", "Wer schließt den Monat ab?"]);
});
it("lohn-a6 : chaque phrase proposée est comprise par Wily", async () => {
  const { HILFE } = await import("../../modules/assistent/voll1224/geldMonat.js"); for (const s of Object.values(HILFE)) expect((bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }) || {}).buero, s).toBeTruthy();
});

// ---- sys-a2 ----
const { setRechteZeilen, ROLLE_ZU_DROLE } = await import("../../lib/rechteSpeicher.js");
const serverRolle = (d) => Object.keys(ROLLE_ZU_DROLE).find((r) => ROLLE_ZU_DROLE[r] === d) || d;
let zeilenR = [];
const rechteHin = () => { zeilenR = [["master", "rechte.write"], ["master", "schreiben.material"], ["material", "schreiben.material"], ["chefin", "schreiben.material"], ["chefin", "schreiben.kosten"], ["master", "schreiben.kosten"], ["master", "schreiben.plan"], ["master", "ansicht.stamm"], ["chefin", "ansicht.stamm"]].map(([d, permission]) => ({ rolle: serverRolle(d), permission })); setRechteZeilen(zeilenR);
  antwort = (n, a) => { if (n !== "rechte_setzen") return null; for (const x of a.p_aenderungen) { zeilenR = zeilenR.filter((z) => !(z.rolle === x.rolle && z.permission === x.recht)); if (x.an) zeilenR.push({ rolle: x.rolle, permission: x.recht }); } setRechteZeilen(zeilenR); return true; }; };
const hatR = (d, r) => zeilenR.some((z) => z.rolle === serverRolle(d) && z.permission === r);
it("sys-a2 : avant et après sur la carte, le droit posé par la porte serveur après le Ja ; une fois ; le retour", async () => {
  rechteHin(); try {
    const f = await ist("Setz ein Recht für eine Rolle.", "recht-setzen"); expect(f.blockiert).toBe(true); expect(grund(f)).toContain("Zum Beispiel"); const b = await ist("Gib der Rolle Fuhrpark das Schreibrecht für Material", "recht-setzen"); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen.slice(0, 4)).toEqual([["Rolle", "Fuhrpark"], ["Schreibrecht", "Material"], ["Vorher", "darf nur lesen"], ["Nachher", "darf schreiben"]]);
    expect(rpcs.filter(([n]) => n === "rechte_setzen")).toEqual([]); const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(hatR("fuhrpark", "schreiben.material")).toBe(true); await ja(b); expect(rpcs.filter(([n]) => n === "rechte_setzen")).toHaveLength(1);
    const r = await zurueck(lauf); expect(r.ok, JSON.stringify(r)).toBe(true); expect(hatR("fuhrpark", "schreiben.material")).toBe(false); expect((await zurueck(lauf)).ok).toBe(false);
    for (const [s, w] of [["Setz das Schreibrecht für Kosten-Zuordnung für die Rolle Verwaltung", "darf schreiben"], ["Nimm der Rolle Materialwirtschaft das Schreibrecht für Material", "darf nur lesen"], ["Entzieh der Rolle Materialwirtschaft das Recht Material zu schreiben", "darf nur lesen"]]) { const c = await ist(s, "recht-setzen"); expect(c.blockiert, `${s}: ${grund(c)}`).toBe(false); expect(c.entwurf.zeilen[3][1]).toBe(w); }
    expect(grund(await karte("Nimm der Rolle Administrator das Schreibrecht für Material"))).toMatch(/eigenen Rechte|behält alle/u); const fremd = await karte("Gib der Rolle Fuhrpark das Schreibrecht für Material", { kontext: als("chefin") }); expect(grund(fremd)).toContain("nicht zu deinem Bereich"); expect(JSON.stringify(fremd.antwort)).toContain("Das macht der Administrator"); expect(grund(await karte("Gib der Rolle Zauberer das Schreibrecht für Material"))).toContain("braucht die Rolle");
    const d = await karte("Gib der Rolle Fuhrpark das Schreibrecht für Material"); zeilenR.push({ rolle: serverRolle("lohn"), permission: "schreiben.material" }); setRechteZeilen(zeilenR); expect((await ja(d)).ok).toBe(false); expect(hatR("fuhrpark", "schreiben.material")).toBe(false);
    setRechteZeilen(null); expect(grund(await karte("Gib der Rolle Fuhrpark das Schreibrecht für Material"))).toContain("nicht vom Server gelesen"); ruhig(["Wer hat das Schreibrecht für Material?", "Welche Rechte hat die Verwaltung?"]);
  } finally { setRechteZeilen(null); }
});

// ---- sys-a4 ----
const { unpackWeek } = await import("../../lib/woche.js");
const FREMD = () => { const w = JSON.parse(JSON.stringify(WOCHE)); w.blocks[0].pers = [{ perDay: sieben((d) => (d === 1 || d === 2 ? { gemeldet: "Muster, Max", funktion: "150 SA" } : {})) }, { perDay: sieben((d) => (d === 1 ? { gemeldet: "Erika Beispil", funktion: "100 SI" } : d === 2 ? { gemeldet: "Zora Fremd", funktion: "100 SI" } : {})) }]; return w; };
const zelle = (p, d) => { const c = unpackWeek(MEM["plan:week:KWx"]).blocks[0].pers[p].perDay[d]; return [c.gemeldet, c.maId || null]; };
it("sys-a4 : la fiche qui correspond est proposée, puis posée au plan après le Ja ; une fois ; le retour remet l'ancien nom", async () => {
  planHin(FREMD()); const b = await ist("Bereinige die unbekannten Namen eines Imports.", "import-namen"); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen.map(([k, v]) => [k, v.split(",")[0]])).toEqual([["Muster, Max", "Max Muster"], ["Erika Beispil", "Erika Beispiel"]]); expect(wort(b)).toContain("Zora Fremd: niemand passt"); expect(zelle(0, 1)).toEqual(["Muster, Max", null]);
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect([zelle(0, 1), zelle(0, 2), zelle(1, 1), zelle(1, 2)]).toEqual([["Max Muster", "m1"], ["Max Muster", "m1"], ["Erika Beispiel", "m2"], ["Zora Fremd", null]]); expect((await ja(b)).bericht[0].ergebnis.zellen).toEqual([]);
  const r = await zurueck(lauf); expect(r.ok, JSON.stringify(r)).toBe(true); expect([zelle(0, 1), zelle(1, 1)]).toEqual([["Muster, Max", null], ["Erika Beispil", null]]);
  const c = await ist("Ordne den Namen „Zora Fremd“ Stefan Probe zu", "import-namen"); expect(c.blockiert, grund(c)).toBe(false); expect(c.entwurf.zeilen[0][1]).toContain("Stefan Probe"); const w = FREMD(); w.blocks[0].pers[1].perDay[2].gemeldet = "Jemand Anders"; planHin(w); expect((await ja(c)).ok).toBe(false); expect(zelle(1, 2)).toEqual(["Jemand Anders", null]);
});
it("sys-a4 : variantes, double présence, personne inconnue, lecture tombée, autre profil, question", async () => {
  planHin(FREMD()); for (const s of ["„Zora Fremd“ ist Stefan Probe", "Korrigiere die unbekannten Namen im Plan", "Bitte ordne den Namen „Muster, Max“ Max Muster zu"]) { const b = await ist(s, "import-namen"); expect(b.blockiert, `${s}: ${grund(b)}`).toBe(false); }
  expect(grund(await karte("„Zora Fremd“ ist Bernd Falsch"))).toContain("kennt Wily nicht"); expect(grund(await karte("Bereinige die unbekannten Namen", { lesen: { wochen: async () => null } }))).toContain("nicht ganz gelesen"); expect(grund(await karte("Bereinige die unbekannten Namen", { kontext: als("fuhrpark") }))).toContain("nicht zu deinem Bereich");
  const w = FREMD(); w.blocks[0].pers.push({ perDay: sieben((d) => (d === 1 ? { gemeldet: "Max Muster", maId: "m1", funktion: "150 SA" } : {})) }); planHin(w); const b = await karte("Bereinige die unbekannten Namen"); expect(wort(b)).toContain("schon eingeplant"); expect(b.entwurf.zeilen[0][1]).toContain("1 Schicht"); ruhig(["Welche Namen sind unbekannt?"]);
});

// ---- sys-a3, kom-a3 ----
it("sys-a3 : la photo gardée revient après le Ja, seulement avec le mot de l'écran ; sans photo : dit ; un autre profil : non", async () => {
  expect(grund(await ist("Spiel eine Sicherung ein.", "sicherung"))).toContain("wählst du unter Diagnose aus"); const B = await import("../../lib/backup.js"); MEM["state:hinweise"] = { a: "alt" }; await B.dashboardsZuruecksetzen({ wer: "Mia Master", grund: "Probe", rolle: "master" }); expect(await B.letztesResetBackup()).toBeTruthy();
  const f = await ist("Spiel eine Sicherung ein.", "sicherung"); expect(f.blockiert).toBe(true); expect(grund(f)).toContain("Welche Sicherung"); const ohne = await karte("Spiel die Sicherung vor der Zurücksetzung ein"); expect(ohne.blockiert).toBe(true); expect(grund(ohne)).toContain("WIEDERHERSTELLEN");
  const s = grund(ohne).split("Sag: ")[1]; const b = await ist(s, "sicherung"); expect(b.blockiert, grund(b)).toBe(false); expect(wort(b)).toContain("für alle ersetzt"); expect(grund(await karte(s, { kontext: als("chefin") }))).toMatch(/nur der Administrator|nicht zu deinem Bereich/u);
  MEM["app:stammdaten"] = { mitarbeiter: [{ id: "m9", name: "Neu Danach" }], kunden: [] }; const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(leute().map((m) => m.id)).toContain("m1"); const netz = JSON.stringify(await B.vorWiederherstellungBackup()); expect((await ja(b)).bericht[0].ergebnis.hinweis).toContain("schon eingespielt"); expect(JSON.stringify(await B.vorWiederherstellungBackup())).toBe(netz); expect(rueckgaengigPlan(lauf)[0].art).toBe("nichts"); expect(await B.vorWiederherstellungBackup()).toBeTruthy(); ruhig(["Wann war die letzte Sicherung?"]);
});
it("kom-a3 : sans texte, la carte demande ; la langue de la personne est dite (la traduction : uebersetzen.test.js)", async () => {
  const b = await ist("Übersetz das für eine Person.", "uebersetzen"); expect(b.blockiert).toBe(true); expect(grund(b)).toContain("Für wen"); const welt = { ...WELT, data: { ...WELT.data, stammdaten: { mitarbeiter: [{ ...MA[0], sprache: "pl" }, MA[1]] } } }; expect((await karte("Übersetze das für Max Muster", { welt })).entwurf.zeilen).toEqual([["Person", "Max Muster"], ["Sprache in der App", "Polnisch"]]);
});

// ---- lohn-a4 ----
it("lohn-a4 : le PDF des personnes libérées après le Ja, une seule fois, et leur cloche ; changé entre-temps : rien", async () => {
  const jetzt = new Date(); const d0 = new Date(Date.UTC(jetzt.getUTCFullYear(), jetzt.getUTCMonth() - 1, 8)); while (d0.getUTCDay() !== 1) d0.setUTCDate(d0.getUTCDate() + 1); const montag = d0.toISOString().slice(0, 10); const m = montag.slice(0, 7); const { monatText } = await import("../../modules/assistent/voll1224/geldHilfe.js");
  const w = JSON.parse(JSON.stringify(WOCHE)); w.tag = "KWv"; w.monday = montag; planHin(w); MEM["state:lohnsaetze"] = { loehne: { m1: { std: 15 }, m2: { std: 15 } } }; MEM["state:lohnkonfig"] = { nurBestaetigt: false }; pdfs.length = 0; const { setBestaetigungsTor } = await import("../../lib/woche.js"); setBestaetigungsTor(null);   // les confirmations ont leur propre banc
  const leer = await ist("Bereite die Nachweise des Monats vor.", "nachweise-monat"); expect(leer.blockiert).toBe(true); expect(grund(leer)).toContain("noch kein Lohn freigegeben"); MEM["state:lohnfreigabe"] = { [`${m}|m1`]: { status: "freigegeben" } };
  const b = await ist(`Bereite die Nachweise für ${monatText(m)} vor`, "nachweise-monat"); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen).toEqual([["Monat", monatText(m)], ["Nachweise", "1: Max Muster"]]); expect(wort(b)).toContain("nicht zurücknehmen"); expect(pdfs).toEqual([]);
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); await ja(b); expect(pdfs).toHaveLength(1); expect(pdfs[0][1][0].bereich).toBe("baustelle"); expect(JSON.stringify(MEM["state:notifv2"])).toContain("Stundenzettel bereit"); expect(rueckgaengigPlan(lauf)[0].art).toBe("nichts");
  const c = await karte("Erstell die Stundenzettel für den letzten Monat"); expect(c.blockiert, grund(c)).toBe(false); MEM["state:lohnfreigabe"] = { ...MEM["state:lohnfreigabe"], [`${m}|m2`]: { status: "freigegeben" } }; expect((await ja(c)).ok).toBe(false); expect(pdfs).toHaveLength(1);
  expect(grund(await karte("Bereite die Nachweise des Monats vor.", { lesen: { nachweise: async () => null } }))).toContain("nicht ganz gelesen"); expect(grund(await karte("Bereite die Nachweise des Monats vor.", { kontext: als("fuhrpark") }))).toContain("nicht zu deinem Bereich"); ruhig(["Wo sind die Nachweise des Monats?"]);
});
it("les douze phrases du catalogue ont leur carte ; clé AUS : rien du tout", async () => {
  const { SMART_KATALOG } = await import("../../lib/smart/katalog.js"); const satz = (id) => SMART_KATALOG.find((e) => e.id === id).satz; const alle = { "lohn-a4": "nachweise-monat", "lohn-a5": "stundensatz", "lohn-a6": "monat-abschluss", "fuel-a2": "tankbeleg-zuordnen", "fuel-a3": "einbehaltung", "wi-a2": "kosten-zuordnen", "sys-a2": "recht-setzen", "sys-a3": "sicherung", "sys-a4": "import-namen", "pers-a2": "aufnahme", "kom-a2": "plan-senden", "kom-a3": "uebersetzen" };
  for (const [id, g] of Object.entries(alle)) expect((bueroBefehl(satz(id), { welt: WELT, kontext: M, jetzt: JETZT }) || {}).buero?.id, id).toBe(g); delete KARTE["josan:zwilling_eins_1223"]; for (const id of Object.keys(alle)) expect(bueroBefehl(satz(id), { welt: WELT, kontext: M, jetzt: JETZT }), id).toBeNull();
});
