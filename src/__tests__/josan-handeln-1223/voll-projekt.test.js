// JOSAN HANDELN 12 (24.12.2026) — Projekte und Leistungsnachweise : anlegen, abschließen, Nachtrag, Kundentermin, LN einer Woche. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { projekteRepository } = await import("../../modules/projekte/repository.js");
const { koordinationRepository } = await import("../../modules/koordination/repository.js");
const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const { SMART_KATALOG } = await import("../../lib/smart/katalog.js");
const { alsBefehl } = await import("../../lib/assistent/hoeflich1224.js");
const { isoWeek } = await import("../../lib/dates.js");

const JETZT = new Date(); const T = (n) => new Date(JETZT.getTime() + n * 864e5).toISOString().slice(0, 10); const de = (iso) => iso.split("-").reverse().join(".");
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }];
const mo = (() => { let d = T(14); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10); return d; })();
const KW = isoWeek(new Date(`${mo}T12:00:00Z`)); const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const block = (titel, kunde, anr, person) => ({ titles: sieben(() => titel), days: sieben(() => ({ uhrzeit: "06:00-14:00", anr, kunde })), pers: [{ perDay: sieben((d) => (d < 2 ? { gemeldet: person.name, maId: person.id, funktion: "SA", status: "bestaetigt" } : {})) }] });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [{ id: "k1", name: "Muster Bau GmbH", lnwTyp: "LNW-FWD" }] }, weeks: [{ tag: "KWx", monday: mo, blocks: [block("Hanau", "Muster Bau GmbH", "A-1", MA[0]), block("Kassel", "Probe Gleis AG", "A-2", MA[1])] }] } };
const M = { drole: "master", person: { name: "Mia Master" } };
const karte = (satz, { kontext = M, welt = WELT, lesen = {} } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt: JETZT, lesen }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, k = M) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || ""; const wort = (b) => b.pruefungen.map((p) => p.text).join(" "); const gut = (b) => expect(b.blockiert, grund(b)).toBe(false); const lief = (l) => expect(l.ok, JSON.stringify(l.bericht)).toBe(true); const refus = (l) => l.bericht[0].refus.text;
const P = (x = {}) => ({ id: "p1", titel: "Hanau", kunde: "Muster Bau GmbH", pnr: "", anrs: ["A-1"], baustellen: ["Hanau"], zeitraum: {}, budget: { gesamt: 0 }, preise: {}, sollStunden: {}, ...x }); const projekte = () => projekteRepository.liste();
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); });

it("les phrases du catalogue ont leur geste et demandent ce qui manque ; AUS : rien ; une question n'est pas un ordre", async () => {
  const satz = (id) => SMART_KATALOG.find((e) => e.id === id).satz;
  for (const [id, g] of [["pro-a2", "projektneu"], ["pro-a3", "projektab"], ["pro-a4", "kundentermin"], ["pro-a5", "nachtrag"], ["ln-a1", "lnbereit"]]) { const b = await karte(satz(id)); expect(b && b.buero && b.buero.id, id).toBe(g); expect(b.blockiert, id).toBe(true); expect(grund(b), id).toContain("Zum Beispiel"); }
  for (const s of ["Wer schließt die Baustelle Hanau ab?", "Wie viele Nachträge gibt es für Hanau?", "Schließ den Monat November ab", "Schließ die Abweichung auf der Baustelle Hanau ab", "Lege die Baustelle Hanau im Wochenplan an", "Welche Leistungsnachweise fehlen?"]) expect(bueroBefehl(s, { welt: WELT, kontext: M }), s).toBeNull();
  expect(alsBefehl("Kannst du bitte die Baustelle Hanau abschließen?")).toMatch(/^Schließ die Baustelle Hanau ab/u);
  delete KARTE["josan:zwilling_eins_1223"]; expect(bueroBefehl(satz("pro-a3"), { welt: WELT, kontext: M })).toBeNull();
});
it("droits : l'écran et le domaine du profil ; le Statistiker clôt un projet mais n'écrit pas de Nachtrag, le LN-Management voit sans écrire", async () => {
  MEM["state:projekte"] = [P()]; const als = (drole) => ({ drole, person: { name: "Eva Probe" } });
  const kann = async (s, d) => !(await karte(s, { kontext: als(d) })).blockiert; const ab = "Schließ die Baustelle Hanau ab"; const nt = "Erstell einen Nachtrag für Hanau: Zusatzschicht, 500 Euro"; const ln = `Bereite die Leistungsnachweise KW ${KW} für Muster Bau vor`;
  const wer = async (s) => { const l = []; for (const d of ["master", "chefin", "projektmanager", "statistiker", "teamleiter", "einsatzleiter", "lnb", "qm", "lohn", "material"]) if (await kann(s, d)) l.push(d); return l; };
  expect(await wer(ab)).toEqual(["master", "chefin", "projektmanager", "statistiker"]); expect(await wer(nt)).toEqual(["master", "chefin", "projektmanager"]); expect(await wer(ln)).toEqual(["master", "chefin", "teamleiter", "lnb"]);
});

it("Projekt aus dem Auftrag : le plan propose, une seule fois ; le retour l'efface, sauf si quelqu'un y a travaillé", async () => {
  const offen = await karte("Lege die Baustelle aus dem Auftrag an."); expect(offen.entwurf.zeilen[0][1]).toContain("Hanau, A-1, Muster Bau GmbH");
  const b = await karte("Lege die Baustelle Hanau aus dem Auftrag an"); gut(b); expect(b.entwurf.zeilen).toEqual([["Name", "Hanau"], ["Kunde", "Muster Bau GmbH"], ["Projekt-Nr.", "nicht genannt"], ["A-Nummer", "A-1"], ["Budget", "noch keins"]]); expect(await projekte()).toHaveLength(0);
  const lauf = await ja(b); lief(lauf); expect((await projekte())[0]).toMatchObject({ titel: "Hanau", anrs: ["A-1"], von_wem: "Mia Master" }); expect(refus(await ja(b))).toContain("kein zweites"); expect(await projekte()).toHaveLength(1); expect(grund(await karte("Lege die Baustelle Hanau aus dem Auftrag an"))).toContain("gibt es schon");
  const id = lauf.bericht[0].ergebnis.id; await projekteRepository.aendern(id, { sollPersonal: "3" }, "x"); expect((await zurueck(lauf)).ok).toBe(false); expect(await projekte()).toHaveLength(1);
  const neu = await ja(await karte("Erstell ein neues Projekt: Fulda Nord, Kunde Probe Gleis AG, Nummer P-77, Budget 5.000 Euro")); lief(neu); expect((await projekte())[1]).toMatchObject({ titel: "Fulda Nord", kunde: "Probe Gleis AG", pnr: "P-77", budget: { gesamt: 5000 } }); expect((await zurueck(neu)).ok).toBe(true); expect(await projekte()).toHaveLength(1);
});

it("Abschließen : ce qui reste ouvert est dit, le projet va au Archiv, le retour le ramène ; changé entre-temps : rien", async () => {
  MEM["state:projekte"] = [P(), P({ id: "p2", titel: "Kassel", anrs: ["A-2"], baustellen: ["Kassel", "Kassel Süd"] })]; MEM["state:nachtraege"] = [{ id: "n1", projektId: "p1", nr: "N-001", status: "erfasst", betreff: "x", betrag: 5 }]; MEM["state:rechnreg"] = { rows: [{ nr: "R-9", anr: "A-1", offen: 100, status: "offen" }] };
  const b = await karte("Schließ die Baustelle Hanau ab"); gut(b); const z = Object.fromEntries(b.entwurf.zeilen); expect(z["Noch offen"]).toContain("noch geplant"); expect(z["Noch offen"]).toContain("R-9"); expect(z["Noch offen"]).toContain("1 Nachtrag ohne Entscheidung"); expect(wort(b)).toContain("Nichts wird gelöscht");
  const lauf = await ja(b); lief(lauf); expect((await projekte())[0]).toMatchObject({ archiviert: true, archiviertVon: "Mia Master" }); expect(refus(await ja(b))).toContain("schon abgeschlossen"); expect(grund(await karte("Schließ Hanau ab"))).toContain("schon abgeschlossen");
  expect((await zurueck(lauf)).ok).toBe(true); expect((await projekte())[0].archiviert).toBe(false); expect((await zurueck(lauf)).ok).toBe(false);
  const alt = await karte("Archiviere das Projekt A-1"); await projekteRepository.aendern("p1", { sollPersonal: "9" }, "x"); expect(refus(await ja(alt))).toContain("inzwischen geändert"); expect((await projekte())[0].archiviert).toBe(false);
  expect(wort(await karte("Schließ die Baustelle Kassel Süd ab"))).toContain("nicht nur eine Baustelle"); expect(grund(await karte("Schließ die Baustelle Hanau am 01.02.2030 ab"))).toContain("nur sofort"); expect(grund(await karte("Schließ die Baustelle Fulda ab"))).toContain("braucht das Projekt");
});
it("rien n'est clos sur une lecture tombée : dit, jamais « nichts offen »", async () => {
  MEM["state:projekte"] = [P()]; for (const [lesen, w] of [[{ pjProjekte: async () => null }, "Projekte"], [{ pjRechnungen: async () => null }, "Rechnungen"], [{ pjNachtraege: async () => null }, "Nachträge"]]) { const b = await karte("Schließ die Baustelle Hanau ab", { lesen }); expect(b.blockiert).toBe(true); expect(grund(b)).toContain(w); expect(grund(b)).toContain("nicht gelesen"); }
  expect(grund(await karte("Schließ die Baustelle Hanau ab", { welt: { ...WELT, data: { ...WELT.data, weeks: [] } } }))).toContain("Wochenplan");
});

it("Nachtrag : objet, quantité, montant et motif de la phrase ; une seule fois ; le retour le storniert, sauf s'il a avancé", async () => {
  MEM["state:projekte"] = [P()]; const satz = "Erstell einen Nachtrag für Hanau: Zusätzliche Nachtschicht, 8 Stunden, 1.200,50 Euro, weil der Kunde sie bestellt hat"; const b = await karte(satz); gut(b);
  expect(b.entwurf.zeilen.slice(3).map(([a, x]) => [a, x.replace(/\u00a0/g, " ")])).toEqual([["Wofür", "Zusätzliche Nachtschicht"], ["Menge", "8 h"], ["Betrag", "1.200,50 € netto"], ["Begründung", "der Kunde sie bestellt hat"]]); expect(wort(b)).toContain("nur erfasst");
  const l = () => projekteRepository.nachtraege(); const lauf = await ja(b); lief(lauf); expect((await l())[0]).toMatchObject({ projektId: "p1", nr: "N-001", status: "erfasst", betrag: 1200.5, menge: 8, einheit: "h", erfasstVon: "Mia Master" }); const noch = await ja(b); expect(await l()).toHaveLength(1); expect(noch.bericht[0].ergebnis.nr).toBe("N-001");
  expect(wort(await karte(satz))).toContain("schon den Nachtrag N-001"); expect((await zurueck(lauf)).ok).toBe(true); expect((await l())[0].status).toBe("storniert"); expect((await zurueck(lauf)).ok).toBe(false);
  const zwei = await ja(await karte("Trag einen Nachtrag für A-1 ein: Mehr Personal, 300 €")); lief(zwei); await projekteRepository.nachtragStatus(zwei.bericht[0].ergebnis.id, "pruefung", "x"); expect((await zurueck(zwei)).ok).toBe(false); expect((await l())[1].status).toBe("pruefung");
  expect(grund(await karte("Erstell einen Nachtrag für Hanau: Mehr Personal"))).toContain("den Betrag"); expect(grund(await karte("Erstell einen Nachtrag für Fulda: Mehr Personal, 300 €"))).toContain("braucht das Projekt");
});
it("Nachtrag : sous le Tracker, le Los est obligatoire", async () => {
  KARTE["projekte:nachtrag_tracker"] = "an"; MEM["state:projekte"] = [P({ lose: [{ id: "l1", titel: "Los 1" }, { id: "l2", titel: "Los 2" }] })]; expect(grund(await karte("Erstell einen Nachtrag für Hanau: Mehr Personal, 300 €"))).toContain("Los 1 · Los 2");
  const b = await karte("Erstell einen Nachtrag für Hanau, Los 2: Mehr Personal, 300 €"); gut(b); lief(await ja(b)); expect((await projekteRepository.nachtraege())[0].ref).toBe("lv:l2");
});

it("Kundentermin : une tâche pour moi, avec le dossier ; le Kunde ne reçoit rien ; le retour l'efface", async () => {
  MEM["state:projekte"] = [P()]; MEM["state:nachtraege"] = [{ id: "n1", projektId: "p1", nr: "N-001", status: "eingereicht", betreff: "Mehr Personal", betrag: 300 }];
  const satz = `Bereite den Kundentermin für Hanau am ${de(T(5))} um 10 Uhr vor: Preise ansprechen`; const b = await karte(satz); gut(b); const z = Object.fromEntries(b.entwurf.zeilen); expect(z.Termin).toBe(`${de(T(5))}, 10:00 Uhr`); expect(z["Nachträge ohne Entscheidung"]).toContain("N-001 Mehr Personal"); expect(z.Notiz).toBe("Preise ansprechen"); expect(wort(b)).toContain("keine Nachricht");
  const l = async () => (await koordinationRepository.uebersicht({ drole: "master" })).todos; const lauf = await ja(b); await ja(b); lief(lauf); expect(await l()).toHaveLength(1); expect((await l())[0]).toMatchObject({ titel: "Kundentermin Hanau, 10:00 Uhr", besitzerRolle: "master", deadline: T(5) }); expect((await l())[0].beschreibung).toContain("N-001");
  await koordinationRepository.todoSpeichern({ id: (await l())[0].id, titel: "anders" }); expect((await zurueck(lauf)).ok).toBe(false); await koordinationRepository.todoSpeichern({ id: (await l())[0].id, titel: "Kundentermin Hanau, 10:00 Uhr" }); expect((await zurueck(lauf)).ok).toBe(true); expect(await l()).toHaveLength(0);
  expect(grund(await karte("Bereite den Kundentermin für Hanau vor"))).toContain("Es fehlt der Tag");
});

it("Leistungsnachweise einer Woche : seulement ceux de ce Kunde, une fois ; un LN déjà là n'est pas touché ; le retour l'archive", async () => {
  const satz = `Bereite die Leistungsnachweise der KW ${KW} für Muster Bau vor`; const b = await karte(satz); gut(b); expect(b.entwurf.zeilen[0]).toEqual(["Kunde", "Muster Bau GmbH"]); expect(b.entwurf.zeilen[2][0]).toBe("Hanau"); expect(b.entwurf.zeilen[2][1]).toContain("1 Person"); expect(JSON.stringify(b.entwurf)).not.toContain("Kassel"); expect(wort(b)).toContain("nichts an den Kunden"); expect(await dokumentAblage.liste()).toHaveLength(0);
  const nochmal = await karte(satz); expect(JSON.stringify(nochmal.auftrag.schritte)).toBe(JSON.stringify(b.auftrag.schritte));   // deux lectures, la même carte : le oui ne se refuse pas tout seul
  const lauf = await ja(b); lief(lauf); const l = await dokumentAblage.liste(); expect(l).toHaveLength(1); expect(l[0].vorlage).toMatch(/^LNW-/u); expect(["Entwurf", "zu ergänzen"]).toContain(l[0].zustand);
  const zwei = await ja(b); lief(zwei); expect(zwei.bericht[0].ergebnis.hinweis).toContain("Lag schon bereit"); expect(await dokumentAblage.liste()).toHaveLength(1); expect((await zurueck(zwei)).ok).toBe(false); expect(grund(await karte(satz))).toContain("schon alles vorbereitet");
  expect((await zurueck(lauf)).ok).toBe(true); expect((await dokumentAblage.liste())[0].zustand).toBe("archiviert");
  expect(grund(await karte("Bereite die Leistungsnachweise für Muster Bau vor"))).toContain("die Woche"); expect(grund(await karte(satz, { lesen: { pjAbwesend: async () => null } }))).toContain("Nicht gelesen: Abwesenheiten");
  expect(wort(await karte(satz.replace("Muster Bau", "Probe Gleis"), { kontext: { drole: "lnb", person: { name: "Eva Probe" } } }))).toContain("nur die Geschäftsführung");
});
