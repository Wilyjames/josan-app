// JOSAN HANDELN 12 (24.12.2026) — Projekte und Leistungsnachweise : anlegen, abschließen, Nachtrag, Kundentermin, LN einer Woche. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const GERAET = { json: [], pdf: [] };
vi.mock("../../lib/dokument/geraet.js", async (o) => ({ ...(await o()), nachweisPaketHerunterladen: async (m) => { GERAET.json.push(m); return true; }, nachweisPaketPdfHerunterladen: async (m) => { GERAET.pdf.push(m); return "x.pdf"; } }));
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

const JETZT = new Date(); const T = (n) => berlinTagPlus(berlinTag(JETZT), n); const de = (iso) => iso.split("-").reverse().join(".");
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
  for (const s of ["Wer schließt die Baustelle Hanau ab?", "Wie viele Nachträge gibt es für Hanau?", "Lege die Baustelle Hanau im Wochenplan an", "Welche Leistungsnachweise fehlen?"]) expect(bueroBefehl(s, { welt: WELT, kontext: M }), s).toBeNull();
  expect(bueroBefehl("Schließ die Abweichung auf der Baustelle Hanau ab", { welt: WELT, kontext: M }).buero.id).toBe("nk-schliessen");   // Z3 24.12 : die Abweichung, nicht das Projekt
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
  expect(grund(await karte("Bereite die Leistungsnachweise für Muster Bau vor"))).toContain("Welche Woche?"); expect(grund(await karte(satz, { lesen: { pjAbwesend: async () => null } }))).toContain("Nicht gelesen: Abwesenheiten");
  expect(wort(await karte(satz.replace("Muster Bau", "Probe Gleis"), { kontext: { drole: "lnb", person: { name: "Eva Probe" } } }))).toContain("nur die Geschäftsführung");
});

// ---- Nachweise, Scans, Dokumentation, Qualität, Berichte, Variante (24.12.2026) --------------------------------------
const { planungRepository } = await import("../../data/repositories/planung.js"); const { logEreignis } = await import("../../lib/verlauf.js"); const { lehrenRepository } = await import("../../lib/erfahrung/repository.js"); const { nichtkonformitaetenRepository } = await import("../../lib/audit/nichtkonformitaeten.js");
const todos = async () => (await koordinationRepository.uebersicht({ drole: "master" })).todos; const zeilenVon = (b) => Object.fromEntries(b.entwurf.zeilen); const planSchreiben = () => planungRepository.writeWeek("KWx", WELT.data.weeks[0]);

it("les phrases du catalogue du second groupe ont leur geste ; rien ne se fait sans ce qui manque ; une question n'est pas un ordre", async () => {
  const satz = (id) => SMART_KATALOG.find((e) => e.id === id).satz;
  for (const [id, g] of [["ln-a2", "scanzu"], ["dok-a1", "scanzu"], ["ln-a6", "nachweispaket"], ["qm-a4", "nachweispaket"], ["dok-a2", "dokumonat"], ["qm-a3", "auditprobe"], ["qm-a5", "lektion"], ["qm-a6", "meldungag"], ["wi-a5", "variante"]]) { const b = await karte(satz(id)); expect(b && b.buero && b.buero.id, id).toBe(g); expect(b.blockiert, id).toBe(true); }
  const wi = await karte(satz("wi-a4")); expect(wi.buero.id).toBe("monatsbericht"); gut(wi);
  for (const s of ["Welche Scans sind ohne Baustelle?", "Was steht im Nachweis-Paket?", "Wer schreibt die Dokumentation?", "Wie lief die Audit-Probe?", "Welche Lektionen gibt es für Hanau?", "Wann ging die Meldung an den Auftraggeber raus?", "Wo ist der Monatsbericht?", "Welche Variante ist die beste?"]) expect(bueroBefehl(s, { welt: WELT, kontext: M }), s).toBeNull();
  expect(bueroBefehl("Erstell den Wochenbericht für KW 52", { welt: WELT, kontext: M }).buero.id).toBe("bericht");
});

it("droits du second groupe : jamais plus large que l'écran", async () => {
  MEM["state:projekte"] = [P()]; const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "projektmanager", "statistiker", "lnb", "qm", "lohn", "material", "fuhrpark"];
  const wer = async (s) => { const l = []; for (const d of ROLLEN) { const b = await karte(s, { kontext: { drole: d, person: { name: "Eva Probe" } } }); if (!wort(b).includes("nicht zu deinem Bereich")) l.push(d); } return l; };
  expect(await wer("Schreib eine Lektion zum Material für Hanau: Helme früher bestellen")).toEqual(["master", "chefin", "teamleiter"]); expect(await wer("Starte die Audit-Probe für Hanau")).toEqual(["master", "chefin", "teamleiter", "projektmanager", "lnb", "qm"]);
  expect(await wer("Speichere die Variante für Hanau: 1 SA, weil Test")).toEqual(["master", "chefin", "projektmanager", "statistiker"]); const ALLE = await wer("Erstelle das Nachweis-Paket für Hanau"); expect(ALLE).toEqual(ROLLEN); expect(await wer("Ordne den Scan Hanau zu")).toEqual(["master", "chefin", "teamleiter", "einsatzleiter", "lnb", "lohn", "fuhrpark"]);
  expect(await wer("Bereite die Meldung an den Auftraggeber für Hanau vor: x")).toEqual(["master", "chefin", "teamleiter", "projektmanager", "statistiker", "lnb", "qm"]); expect(await wer("Bereite den Monatsbericht vor")).toEqual(ROLLEN);
  expect(grund(await karte("Erstell die Dokumentation Lohnbuchhaltung für November 2026", { kontext: { drole: "fuhrpark", person: { name: "Eva Probe" } } }))).toContain("Nur die eigene Abteilung");
});

it("Nachweis-Paket : la carte dit ce qui manque, les deux fichiers descendent après le oui, et la carte dit qu'il n'y a rien à reprendre", async () => {
  await planSchreiben(); GERAET.json.length = 0; GERAET.pdf.length = 0; const b = await karte(`Erstelle das Nachweis-Paket für Hanau, KW ${KW}`); gut(b); expect(zeilenVon(b)["Baustelle"]).toBe("Hanau"); expect(zeilenVon(b)["Zeitraum"]).toContain(de(mo)); expect(wort(b)).toContain("An den Kunden geht nichts"); expect(wort(b)).toContain("Zurückzunehmen gibt es danach nichts"); expect(GERAET.json).toHaveLength(0);
  const lauf = await ja(b); lief(lauf); expect(GERAET.json).toHaveLength(1); expect(GERAET.pdf).toHaveLength(1); expect(GERAET.json[0]).toMatchObject({ zeitraum: { von: mo }, erstelltVon: "Mia Master" }); expect(GERAET.json[0].ziele[0]).toMatchObject({ art: "kasten", id: "KWx|0" }); expect(lauf.bericht[0].ergebnis.hinweis).toContain("im Paket");
  delete MEM["plan:week:KWx"]; expect(refus(await ja(b))).toContain("Wochenplan"); expect(GERAET.json).toHaveLength(1); expect(grund(await karte("Erstelle das Nachweis-Paket für Hanau, KW 99"))).toContain("Zeitraum");
});

it("Scan : on choisit parmi les reçus sans Baustelle ; rangé après le oui ; le retour le détache ; changé entre-temps : rien", async () => {
  expect(grund(await karte("Ordne einen Scan seiner Baustelle zu."))).toContain("kein Scan ohne Baustelle"); const scan = (name) => dokumentAblage.papierLnAnlegen({ datei: { name, type: "application/pdf", data: `data:application/pdf;base64,${btoa(name)}` }, von: "Eva Probe" });
  const a = (await scan("blatt-eins.pdf")).dokument; const offen = await karte("Leg einen Scan zu seiner Baustelle ab."); expect(grund(offen)).toContain("Baustelle"); await scan("blatt-zwei.pdf"); const zwei = await karte("Ordne einen Scan der Baustelle Hanau zu"); expect(grund(zwei)).toContain("Welcher Scan"); expect(zwei.entwurf.zeilen[0][1]).toContain("blatt-zwei.pdf");
  const b = await karte("Ordne den Scan blatt-eins.pdf der Baustelle Hanau zu"); gut(b); expect(wort(b)).toContain("Geprüft und angenommen ist er damit nicht"); const lauf = await ja(b); lief(lauf); const da = async () => (await dokumentAblage.liste()).find((d) => d.id === a.id); expect(await da()).toMatchObject({ baustelle: "KWx|0", kunde: "Muster Bau GmbH" }); expect(refus(await ja(b))).toContain("inzwischen geändert");
  expect((await zurueck(lauf)).ok).toBe(true); expect((await da()).baustelle).toBeNull(); expect((await zurueck(lauf)).ok).toBe(false);
  const c = await karte("Ordne den Scan blatt-zwei der Baustelle Kassel zu"); gut(c); const l2 = await ja(c); lief(l2); const id2 = l2.bericht[0].ergebnis.id; await new Promise((r) => { setTimeout(r, 5); }); await dokumentAblage.zuordnen(id2, { baustelle: "KWx|0", von: "Eva Probe" }); expect((await zurueck(l2)).ok).toBe(false); expect((await dokumentAblage.liste()).find((d) => d.id === id2).baustelle).toBe("KWx|0");
});

it("Scan : la même Baustelle deux fois dans la semaine : Wily les montre, le numéro choisit", async () => {
  const w = WELT.data.weeks[0], ZWEIMAL = { ...WELT, data: { ...WELT.data, weeks: [{ ...w, blocks: [...w.blocks, block("Hanau", "Muster Bau GmbH", "A-1", MA[1])] }] } }; await dokumentAblage.papierLnAnlegen({ datei: { name: "blatt-drei.pdf", type: "application/pdf", data: `data:application/pdf;base64,${btoa("drei")}` }, von: "Eva Probe" });
  const s = "Ordne den Scan blatt-drei.pdf der Baustelle Hanau zu", a = await karte(s, { welt: ZWEIMAL }); expect(grund(a)).toContain("Welche Nummer?"); expect(Object.keys(zeilenVon(a))).toEqual(expect.arrayContaining(["Nummer 1", "Nummer 2"]));
  const b = await karte(`${s}, Nummer 2`, { welt: ZWEIMAL }); gut(b); expect(b.auftrag.schritte[0].args.baustelle).toBe("KWx|2"); expect(zeilenVon(b).Einsatz).toContain("A-1");
  expect(grund(await karte(`${s}, Nummer 7`, { welt: ZWEIMAL }))).toContain("Welche Nummer?");
  const nah = block("Fulda", "Muster Bau GmbH", "A-1", MA[1]), NAH = { ...WELT, data: { ...WELT.data, weeks: [{ ...w, blocks: [nah, ...w.blocks] }] } };   // la même A-Nummer sous deux noms : une seule Akte, mais la phrase nomme Hanau
  const c = await karte(s, { welt: NAH }); gut(c); expect(c.auftrag.schritte[0].args.baustelle).toBe("KWx|1");
});

it("Dokumentation : Abteilung et mois, une pièce numérotée ; deux fois la même : une seule ; pas de retour, et c'est dit avant", async () => {
  const b = await karte("Erstell die Dokumentation Fuhrpark für November 2026"); gut(b); expect(b.entwurf.zeilen).toEqual([["Abteilung", "Fuhrpark"], ["Monat", "November 2026"]]); expect(wort(b)).toContain("Zurücknehmen geht danach nicht"); expect(MEM["state:dokumentationen"]).toBeUndefined();
  const lauf = await ja(b); lief(lauf); expect(lauf.bericht[0].ergebnis.nummer).toMatch(/^DOK-/u); expect(lauf.bericht[0].ergebnis.hinweis).toContain("Fassung 1"); const zwei = await ja(b); lief(zwei); expect(zwei.bericht[0].ergebnis.hinweis).toContain("keine zweite"); expect((await zurueck(lauf)).bericht[0].stand).toBe("nicht_versucht");
  expect(grund(await karte("Erstell die Dokumentation Fuhrpark"))).toContain("den Monat"); expect(grund(await karte("Erstell die Dokumentation Fuhrpark für 11/2099"))).toContain("noch nicht begonnen");
});

it("Audit-Probe : les six points sur la carte, une source non lue est « nicht geprüft », le résultat va chez soi et se reprend", async () => {
  const b = await karte("Starte die Audit-Probe für Hanau"); gut(b); expect(b.entwurf.zeilen.length).toBeGreaterThanOrEqual(9); expect(zeilenVon(b)["LN-Deckung"]).toContain("offen"); const s = b.auftrag.schritte[0].args; expect(s.punkte).toHaveLength(6); expect(await todos()).toHaveLength(0); expect(JSON.stringify((await karte("Starte die Audit-Probe für Hanau")).auftrag.schritte[0].args.beschreibung)).toBe(JSON.stringify(s.beschreibung));
  const lauf = await ja(b); lief(lauf); lief(await ja(b)); expect(await todos()).toHaveLength(1); expect((await todos())[0]).toMatchObject({ besitzerRolle: "master" }); expect((await todos())[0].titel).toContain("Audit-Probe Hanau"); expect((await zurueck(lauf)).ok).toBe(true); expect(await todos()).toHaveLength(0);
  const blind = await karte("Starte die Audit-Probe für Hanau", { lesen: { pjProbe: async () => ({ durch: null, qualis: null, nk: null, verlauf: null }) } }); expect(zeilenVon(blind)["Verlauf"]).toContain("nicht geprüft"); expect(grund(await karte("Starte die Audit-Probe für Hanau", { lesen: { pjAkten: async () => null } }))).toContain("nicht gelesen");
});

it("Lektion : un Vorfall la porte, jamais une personne ; fermée au retour ; sans Vorfall, elle n'existe pas", async () => {
  const satz = "Schreib eine Lektion zum Material für Hanau: Helme zwei Tage vorher bestellen"; expect(grund(await karte(satz))).toContain("braucht einen Vorfall"); await logEreignis({ domaene: "material", aktion: "material_nicht_erhalten_gemeldet", akteur: "Eva Probe", grund: "Helme kamen zu spät", details: { baustelle: "Hanau", artikel: "Helm" } });
  const b = await karte(satz); gut(b); expect(zeilenVon(b)["Stützt sich auf"]).toContain("Helme kamen zu spät"); expect(wort(b)).toContain("geschlossen, nicht gelöscht"); expect(await lehrenRepository.liste()).toHaveLength(0); const lauf = await ja(b); lief(lauf); expect((await lehrenRepository.liste())[0]).toMatchObject({ bereich: "material", geltung: { kunde: "Muster Bau GmbH" }, autor: "Mia Master" });
  const zwei = await ja(b); lief(zwei); expect(await lehrenRepository.liste()).toHaveLength(1); expect((await zurueck(zwei)).ok).toBe(false); expect(grund(await karte(satz))).toContain("gibt es schon"); expect((await zurueck(lauf)).ok).toBe(true); expect((await lehrenRepository.liste())[0].stand).toBe("geschlossen");
  expect(grund(await karte("Schreib eine Lektion zum Material für Hanau: Max Muster kommt zu spät"))).toContain("nie von einer Person");
});

it("Meldung an den Auftraggeber : un brouillon chez soi, avec les Abweichungen ouvertes ; rien ne part", async () => {
  expect(grund(await karte("Bereite die Meldung an den Auftraggeber für Hanau vor"))).toContain("Was soll in der Meldung stehen"); await nichtkonformitaetenRepository.erfassen({ herkunft: "meldung", ziel: { art: "baustelle", id: "Hanau" }, titel: "Gerüst fehlte", von: "Eva Probe", drole: "qm" });
  const qm = { drole: "qm", person: { name: "Eva Probe" } }; const b = await karte("Bereite die Meldung an den Auftraggeber für Hanau vor: Die Schicht stand 3 Stunden", { kontext: qm }); gut(b); expect(zeilenVon(b)["Offene Abweichungen"]).toContain("Gerüst fehlte"); expect(wort(b)).toContain("Es geht nichts an den Auftraggeber");
  const lauf = await ja(b, qm); lief(lauf); const t = await todos(); expect(t).toHaveLength(1); expect(t[0]).toMatchObject({ besitzerRolle: "qm", titel: "Meldung an Muster Bau GmbH: Hanau" }); expect(t[0].beschreibung).toContain("Die Schicht stand 3 Stunden"); await koordinationRepository.todoSpeichern({ ...t[0], titel: "anders" }); expect((await zurueck(lauf)).ok).toBe(false); expect(await todos()).toHaveLength(1);
});

it("Monatsbericht : il monte comme rapport, sous son nom ; une seule fois ; le retour l'efface, sauf s'il a changé", async () => {
  const berichte = async () => (await koordinationRepository.uebersicht({ drole: "master" })).berichte; const b = await karte("Bereite den Monatsbericht für November 2026 vor: Alles lief nach Plan"); gut(b); expect(wort(b)).toContain("bei den Wochenberichten"); const lauf = await ja(b); lief(lauf); lief(await ja(b)); expect(await berichte()).toHaveLength(1); expect((await berichte())[0]).toMatchObject({ titel: "Monatsbericht November 2026", datum: "2026-11-30", text: "Alles lief nach Plan", autor: "Mia Master" });
  expect((await zurueck(lauf)).ok).toBe(true); expect(await berichte()).toHaveLength(0); const c = await ja(await karte("Bereite den Monatsbericht für die Geschäftsführung vor.")); lief(c); const x = (await berichte())[0]; await koordinationRepository.berichtSpeichern({ id: x.id, abteilung: x.abteilung, titel: x.titel, text: "neu" }); expect((await zurueck(c)).ok).toBe(false); expect(await berichte()).toHaveLength(1);
});

it("Variante : la simulation du projet, rangée au projet ; le plan ne bouge pas ; le retour la verwirft, sauf acceptée", async () => {
  MEM["state:projekte"] = [P()]; expect(grund(await karte("Speichere diese Variante."))).toContain("nicht, was du gerade im Bildschirm rechnest"); const satz = `Speichere die Variante für Hanau: 2 SA vom ${de(T(40))} bis ${de(T(42))}, 22:00-06:00, weil der Kunde angefragt hat`; const b = await karte(satz); gut(b); expect(zeilenVon(b)["Gebraucht"]).toMatch(/^2 /u); expect(wort(b)).toContain("Wochenplan ändert sich nicht"); expect(JSON.stringify((await karte(satz)).auftrag.schritte)).toBe(JSON.stringify(b.auftrag.schritte));
  const lauf = await ja(b); lief(lauf); const v = async () => (await projekte())[0].varianten; expect(await v()).toHaveLength(1); expect((await v())[0]).toMatchObject({ option: "plan", grund: "der Kunde angefragt hat", status: "erfasst", anfrage: { uhrzeit: "22:00-06:00" } }); expect((await v())[0].schnappschuss.gelesenAm).toBeTruthy(); lief(await ja(b)); expect(await v()).toHaveLength(1);
  expect((await zurueck(lauf)).ok).toBe(true); expect((await v())[0].status).toBe("verworfen"); expect((await zurueck(lauf)).ok).toBe(false); const zwei = await ja(b); lief(zwei); await projekteRepository.varianteAnnehmen("p1", zwei.bericht[0].ergebnis.id, { bedingungen: ["x"], grund: "y" }, "x", { drole: "master" }); expect((await zurueck(zwei)).ok).toBe(false); expect(grund(await karte("Speichere die Variante für Hanau"))).toContain("die Leute, den Zeitraum und den Grund");
});

it("Machbarkeit : la réponse, avec l'offre de la garder ; rien n'est rangé", async () => {
  MEM["state:projekte"] = [P()]; expect(grund(await karte("Prüfe die Machbarkeit eines Auftrags."))).toContain("Zum Beispiel"); const b = await karte(`Prüfe die Machbarkeit für Hanau: 2 SA vom ${de(T(40))} bis ${de(T(42))}, 22:00-06:00`); expect(b.antwort.saetze[0].kopf).toBe(true); expect(b.antwort.saetze.at(-1).text).toContain("Wochenplan ändert sich nicht"); expect((await projekte())[0].varianten || []).toHaveLength(0);
  const s = b.antwort.vorschlaege[0].frage; expect(s).toMatch(/^Speichere die Variante für Hanau: 2 SA/u); gut(await karte(s));
});
it("Variante A : les candidats d'une autre Baustelle, sinon elle se refuse ; et mes gestes ne prennent aucune autre phrase du catalogue", async () => {
  MEM["state:projekte"] = [P()]; const satz = (w) => `Speichere die ${w} für Hanau: 5 SA vom ${de(T(40))} bis ${de(T(41))}, 22:00-06:00, weil der Kunde angefragt hat`; for (const w of ["Variante A", "Variante B", "Variante C"]) { const b = await karte(satz(w)); gut(b); lief(await ja(b)); } expect((await projekte())[0].varianten.map((v) => v.option)).toEqual(["A", "B", "C"]); expect((await projekte())[0].varianten[0].schnappschuss.option_A.length).toBeGreaterThan(0);
  const MEINE = { scanzu: ["ln-a2", "dok-a1"], nachweispaket: ["ln-a6", "qm-a4"], dokumonat: ["dok-a2"], auditprobe: ["qm-a3"], lektion: ["qm-a5"], meldungag: ["qm-a6"], monatsbericht: ["wi-a4"], variante: ["wi-a5"], projektneu: ["pro-a2"], projektab: ["pro-a3"], kundentermin: ["pro-a4"], nachtrag: ["pro-a5"], lnbereit: ["ln-a1"] };
  for (const e of SMART_KATALOG) { const b = bueroBefehl(e.satz, { welt: WELT, kontext: M }); const id = b && b.buero && b.buero.id; if (MEINE[id]) expect(MEINE[id], e.satz).toContain(e.id); }
});
it("Kontrollbogen (Z0, droit 4 du Chef) : la carte nomme Baustelle et Schicht ; le « Ja » ouvre « Kontrolle vorbereiten » là, rien n'est écrit ; seulement qui en a le droit", async () => {
  const { phaseCHostSetzen } = await import("../../lib/phasec.js"); const auf = []; const zu = phaseCHostSetzen((d) => auf.push(d));
  for (const s of ["Erstell den Kontrollbogen für Hanau", "Bereite die Kontrolle für Hanau vor", "Mach die Baustellenkontrolle für Hanau fertig"]) { const b = await karte(s); expect(b && b.buero && b.buero.id, s).toBe("kontrollbogen"); gut(b); expect(b.entwurf.zeilen).toEqual([["Baustelle", "Hanau"], ["Schicht", de(mo)]]); }
  const b = await karte(`Erstell den Kontrollbogen für Hanau am ${de(new Date(Date.parse(`${mo}T12:00:00Z`) + 864e5).toISOString().slice(0, 10))}`); const vor = JSON.stringify(MEM); lief(await ja(b)); expect(JSON.stringify(MEM["state:dokumente"] || null)).toBe(JSON.stringify(JSON.parse(vor)["state:dokumente"] || null));
  expect(auf).toHaveLength(1); expect(auf[0]).toMatchObject({ schirm: "kontrolle", baustelleKey: "KWx|0", tag: 1 }); zu();
  expect(grund(await karte("Erstell den Kontrollbogen"))).toContain("Zum Beispiel"); for (const s of ["Wer macht die Baustellenkontrolle?", "Welche Kontrollen fehlen?"]) expect(bueroBefehl(s, { welt: WELT, kontext: M }), s).toBeNull();
  const ZWEI = { ...WELT, data: { ...WELT.data, weeks: [{ ...WELT.data.weeks[0], blocks: [block("Kassel", "Muster Bau GmbH", "A-1", MA[1]), block("Hanau", "Muster Bau GmbH", "A-1", MA[0])] }] } };   // même A-Nummer, un seul dossier : la Baustelle dite, pas sa voisine
  for (const [n, i] of [["Hanau", 1], ["Kassel", 0]]) { const z = await karte(`Erstell den Kontrollbogen für ${n}`, { welt: ZWEI }); expect(z.entwurf.zeilen[0]).toEqual(["Baustelle", n]); expect(z.auftrag.schritte[0].args.kasten).toBe(`KWx|${i}`); }
  const wer = []; for (const d of ["master", "chefin", "projektmanager", "teamleiter", "einsatzleiter", "lnb", "qm", "lohn", "material", "verwaltung"]) if (!(await karte("Erstell den Kontrollbogen für Hanau", { kontext: { drole: d, person: { name: "Eva Probe" } } })).blockiert) wer.push(d);
  expect(wer).toEqual(["master", "projektmanager", "einsatzleiter", "qm"]);
});
