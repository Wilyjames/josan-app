// S2-HANDELN (23.12.2026) — les gestes quotidiens du bureau : ce qui manque est lu, la carte le montre, le oui écrit par la vraie porte du module,
// le retour défait seulement ce que ce geste a fait. Noms inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let anfAntwort = () => ({ neu: true, ohne_konto: [] });
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); try { return { data: anfAntwort(name, args), error: null }; } catch (error) { return { data: null, error }; } }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren, periodeLesen, abteilungIm, BUERO_TUER, BUERO_ZURUECK } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren, rueckgaengigPlan } = await import("../../lib/assistent/auftragLauf.js");
const { koordinationRepository } = await import("../../modules/koordination/repository.js");
const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");
const { lnAnfrageRepository } = await import("../../modules/ln/anfrageRepository.js");
const { KATALOG_AUFTRAG_1219 } = await import("../../lib/assistent/auftragKatalog1219.js");
const { SMART_KATALOG } = await import("../../lib/smart/katalog.js");
const { satzAbholen } = await import("../../lib/planung/satzPost.js");

const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const woche = (tag, monday, titel, dMax, dErika) => ({ tag, monday, blocks: [{ titles: tage((d) => (d === dMax || d === dErika ? titel : "")), days: tage((d) => (d === dMax || d === dErika ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: [
  { perDay: tage((d) => (d === dMax ? { gemeldet: "Max Muster", maId: "m1", funktion: "SA" } : {})) }, { perDay: tage((d) => (d === dErika ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "SI" } : {})) }] }] });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [woche("KW51", "2026-12-14", "Hanau", 1, 2), woche("KW52", "2026-12-21", "Fulda", 0, 4), woche("KW53", "2026-12-28", "Hanau", 0, 1)] } };
const JETZT = new Date("2026-12-23T09:00:00Z");
const EL = { drole: "einsatzleiter", person: { name: "Eva Einsatz" } }; const M = { drole: "master", person: { name: "Mia Master" } };
const karte = (satz, { kontext = M, welt = WELT, lesen = {}, jetzt = JETZT } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt, lesen: { ohneKonto: async () => [], ist: async () => ({}), ln: async () => ({}), ...lesen } }) : Promise.resolve(b); };
const gesendet = []; const geoeffnet = [];
const T = () => mitBueroTueren({ sende: async (n) => { gesendet.push(n); return {}; }, gehZu: (z) => { geoeffnet.push(z); }, planWarten: 40 });
const ja = (b, kontext = M) => auftragAusfuehren(b.auftrag, { akteur: { name: kontext.person.name, rolle: kontext.drole }, tueren: T(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: T(), akteur: { name: "Mia Master" } });
const grund = (b) => b.pruefungen.at(-1).text;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE);
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein" });
  rpcs.length = 0; gesendet.length = 0; geoeffnet.length = 0; anfAntwort = () => ({ neu: true, ohne_konto: [] }); satzAbholen();
});

it("AUS, sans profil, ou une autre phrase : null, et les portes sont celles d'hier", () => {
  expect(bueroBefehl("Fordere die Unterschrift des Kunden an.", { welt: WELT, kontext: M, jetzt: JETZT }).buero.id).toBe("unterschrift");   // 24.12 : la demande va à qui porte le Leistungsnachweis sur place, plus « Empfänger unbekannt »
  for (const s of ["Erinnere mich an die Ist-Zeiten", "Wie viele Tankbelege fehlen?", "Fordere den Führerschein von Max an", "Wer fragt die Verwaltung?"]) expect(bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }), s).toBeNull();
  expect(bueroBefehl("Fordere die fehlenden Ist-Zeiten an.", { welt: WELT, kontext: { drole: null } })).toBeNull();
  delete KARTE["josan:zwilling_eins_1223"]; const t = {};
  expect(bueroBefehl("Fordere die fehlenden Ist-Zeiten an.", { welt: WELT, kontext: M })).toBeNull(); expect(mitBueroTueren(t)).toBe(t);
});
it("chaque aller a son retour, dans le livre des ordres", () => {
  const t = T();
  for (const [hin, her] of Object.entries(BUERO_ZURUECK)) { expect(typeof t[hin], hin).toBe("function"); expect(typeof t[her], her).toBe("function"); expect(rueckgaengigPlan({ rueckgaengig: [{ porte: hin, args: {} }] })[0]).toMatchObject({ art: "widerruf", porte: her }); }
});
it("les phrases exactes du catalogue ont une carte qui dit quoi faire, jamais un écran ouvert sans rien", async () => {
  for (const id of ["lohn-a1", "lohn-a2", "fuel-a4", "ln-a4", "mat-a2", "fg-a2", "fz-a1", "koo-a1", "koo-a2", "koo-a4", "plan-a2", "plan-a4", "plan-a6", "plan-a10"]) {
    const satz = SMART_KATALOG.find((e) => e.id === id).satz; const b = await karte(satz, { lesen: { todos: async () => [] } });
    expect(b, `${id} ${satz}`).toBeTruthy(); expect(b.entwurf.zeilen.length + b.pruefungen.length, id).toBeGreaterThan(0);
  }
  expect(KATALOG_AUFTRAG_1219["lohn-a1"]).toEqual({ oeffnen: "lohnauto" });          // le chemin d'hier reste pour la clé éteinte
});

describe("demander ce qui manque", () => {
  it("sans compte : dit avant le oui et pas demandé ; personne avec un compte : pas de oui ; pas lu : dit", async () => {
    const mit = (ohneKonto) => karte("Fordere die fehlenden Ist-Zeiten an.", { kontext: EL, lesen: { ohneKonto } }); const texte = (b) => b.pruefungen.map((p) => p.text).join(" | ");
    const b = await mit(async () => ["m1"]); expect(b.blockiert).toBe(false); expect(texte(b)).toContain("Ohne Konto in der App, bitte selbst ansprechen: Max Muster"); expect(b.entwurf.zeilen).toContainEqual(["An (1)", "Erika Beispiel"]); expect(b.auftrag.schritte[0].args.bitten.map((x) => x.an[0])).toEqual(["ma:m2"]);
    const alle = await mit(async () => ["m1", "m2"]); expect(alle.blockiert).toBe(true); expect(grund(alle)).toContain("Es wird nichts gesendet");
    for (const l of [async () => null, async () => { throw new Error("x"); }]) { const n = await mit(l); expect(n.blockiert).toBe(false); expect(texte(n)).toContain("ist nicht gelesen"); expect(n.entwurf.zeilen.find(([k]) => /^An/.test(k))[0]).toBe("An (2)"); }
   
  });
  it("Ist-Zeiten : seulement les Schichten finies, une demande par personne, et le retour retire les demandes", async () => {
    const b = await karte("Fordere die fehlenden Ist-Zeiten an.", { kontext: EL });
    expect(b.blockiert).toBe(false); expect(b.entwurf.zeilen).toContainEqual(["Woche", "KW 51, KW 52"]); expect(b.entwurf.zeilen).toContainEqual(["Beendete Schichten ohne Ist-Zeiten", "3"]);
    expect(b.entwurf.zeilen).toContainEqual(["An (2)", "Max Muster, Erika Beispiel"]);
    const lauf = await ja(b); expect(lauf.ok).toBe(true); expect(rpcs.map((r) => [r[0], r[1].p_an])).toEqual([["team_anforderung_stellen", ["ma:m1"]], ["team_anforderung_stellen", ["ma:m2"]]]);
    expect(rpcs[0][1].p_details.text).toContain("Hanau"); const ids = rpcs.map((r) => r[1].p_id); rpcs.length = 0;
    expect((await zurueck(lauf)).ok).toBe(true); expect(rpcs).toEqual(ids.map((p_id) => ["team_anforderung_zurueckziehen", { p_id }]));
  });
  it("une seule personne nommée ; homonyme dit ; pas lu n'est pas zéro ; semaine absente dite", async () => {
    expect((await karte("Fordere die Ist-Zeiten von Max Muster an")).entwurf.zeilen).toContainEqual(["An (1)", "Max Muster"]);
    expect(grund(await karte("Fordere die Ist-Zeiten von Stefan an"))).toContain("Mehrere Personen heißen so: Stefan");
    const n = await karte("Fordere die fehlenden Ist-Zeiten an", { lesen: { ist: async () => null } }); expect(n.blockiert).toBe(true); expect(grund(n)).toContain("nicht gelesen");
    expect(grund(await karte("Fordere die fehlenden Ist-Zeiten der KW 20 an"))).toContain("nicht geladen");
    expect(grund(await karte("Fordere die fehlenden Tankbelege an"))).toBe("Kein Tankbeleg fehlt.");   // N3 : pas chargé, Josan lit lui-même ; la base du banc est vide
  });
  it("déjà demandé aujourd'hui, sans compte : dit, et le retour ne touche pas la demande d'avant", async () => {
    const b = await karte("Fordere die fehlenden Ist-Zeiten an.");
    anfAntwort = (_n, a) => (a.p_an[0] === "ma:m1" ? { neu: false, ohne_konto: [] } : { neu: true, ohne_konto: ["ma:m2"] });
    const lauf = await ja(b); expect(lauf.ok).toBe(true); expect(lauf.bericht[0].ergebnis.hinweis).toBe("Heute schon gefragt: Max Muster · Ohne Konto in der App, nicht erreicht: Erika Beispiel");
    anfAntwort = () => { throw new Error("Keine Berechtigung"); }; const k = await ja(b); expect(k.ok).toBe(false); expect(k.bericht[0].refus.text).toContain("Nicht gesendet: Max Muster, Erika Beispiel");
  });
  it("Tankbelege : la règle du Kraftstoff, sans montant ; hors de son menu : refusé", async () => {
    const anfrage = (id, maId, name, beleg) => ({ id, maId, name, status: "genehmigt", betragFreigegeben: 40, von: "2026-12-10", transaktion: { id: `t${id}`, betrag: 40, ts: "2026-12-10T08:00:00Z" }, beleg });
    const welt = { ...WELT, wissen: { r_kraftstoff: { anfragen: [anfrage("1", "m1", "Max Muster", null), anfrage("2", "m2", "Erika Beispiel", { status: "geprueft" })] } } };
    const b = await karte("Fordere die fehlenden Tankbelege an.", { welt }); expect(b.entwurf.zeilen).toContainEqual(["An (1)", "Max Muster"]); expect(JSON.stringify(b)).not.toContain("40");
    expect(b.auftrag.schritte[0].args.bitten[0].typ).toBe("tankbeleg_anfordern");
    const f = await karte("Fordere die fehlenden Tankbelege an.", { welt, kontext: { drole: "unterkunft", person: { name: "U" } } }); expect(f.blockiert).toBe(true); expect(grund(f)).toContain("nicht zu deinem Bereich"); expect(f.entwurf.zeilen).toEqual([]);
  });
  it("LN : seulement les chantiers finis, à qui en répond ; le retour ferme la demande neuve, pas une ancienne", async () => {
    const b = await karte("Mahne die fehlenden Leistungsnachweise an."); expect(b.blockiert).toBe(false);
    expect(b.entwurf.zeilen).toContainEqual(["Hanau, 15.12.2026 bis 16.12.2026", "Max Muster; fehlt: 15.12., 16.12."]); expect(JSON.stringify(b.entwurf)).not.toContain("Fulda");
    const lauf = await ja(b); expect(lauf.ok).toBe(true); const l = await lnAnfrageRepository.list(); expect(l).toHaveLength(1); expect(l[0]).toMatchObject({ status: "offen", titel: "Hanau", von: "2026-12-15", wer: "Mia Master", empfaenger: [{ id: "m1", name: "Max Muster" }] });
    const noch = await ja(b); expect(noch.bericht[0].ergebnis).toMatchObject({ keys: [], hinweis: "War schon angefordert, jetzt erinnert: Hanau" }); expect((await lnAnfrageRepository.list())).toHaveLength(1); expect((await zurueck(noch)).ok).toBe(false);
    expect((await zurueck(lauf)).ok).toBe(true); expect((await lnAnfrageRepository.list())[0].status).toBe("erledigt");
    expect(grund(await karte("Mahne den Leistungsnachweis von Erika Beispiel an"))).toContain("fehlt kein Leistungsnachweis");
  });
  it("LN : wer schon abgegeben hat, wird nicht gemahnt ; ein abgelehnter Tag fehlt weiter (Z0, 25.12.)", async () => {
    const { lnKey } = await import("../../modules/ln/logic.js"), st = (a, b) => { const l = {}; for (const w of WELT.data.weeks) (w.blocks || []).forEach((_, bi) => { l[lnKey(w.tag, bi, 1)] = { st: a, fileId: "f1", ts: "2026-12-16T10:00:00Z" }; l[lnKey(w.tag, bi, 2)] = { st: b, fileId: "f2", ts: "2026-12-16T10:00:00Z" }; }); return l; };
    const alle = await karte("Mahne die fehlenden Leistungsnachweise an.", { lesen: { ln: async () => st("hochgeladen", "hochgeladen") } }); expect(alle.blockiert).toBe(true); expect(grund(alle)).toContain("wartet auf die Prüfung");
    const eins = await karte("Mahne die fehlenden Leistungsnachweise an.", { lesen: { ln: async () => st("hochgeladen", "abgelehnt") } }); expect(eins.entwurf.zeilen).toContainEqual(["Hanau, 15.12.2026 bis 16.12.2026", "Max Muster; fehlt: 16.12."]);
  });
});

describe("Aufgaben, Abteilung, Fahrzeug", () => {
  it("donner une Aufgabe : une seule même en double envoi ; le retour s'arrête dès que quelqu'un y travaille", async () => {
    { const b = await karte("Weise dem Qualitätsmanagement eine Aufgabe zu: Es gab einen Beinahe-Unfall, bitte sofort bei mir melden und den Fall aufnehmen, bis 24.12.2026"); expect(b.entwurf.zeilen[0]).toEqual(["An", "Qualitätsmanagement"]); }   // Z0 : la touche « Ja, QM » d'un Beinahe-Unfall
    const b = await karte("Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis Montag"); expect(b.entwurf.zeilen).toEqual([["An", "Verwaltung"], ["Aufgabe", "Vertrag prüfen"], ["Bis", "28.12.2026"]]);
    const lauf = await ja(b); await ja(b); let t = (await koordinationRepository.uebersicht({})).todos; expect(t).toHaveLength(1); expect(t[0]).toMatchObject({ titel: "Vertrag prüfen", besitzerRolle: "verwaltung", deadline: "2026-12-28", quelle: "zugewiesen", zugewiesenVon: "master" });
    await koordinationRepository.todoStatus({ id: t[0].id, status: "in_arbeit", wer: "V", rolle: "verwaltung" }); const r = await zurueck(lauf); expect(r.ok).toBe(false); expect(r.bericht[0].refus.text).toContain("schon bearbeitet");
    const l2 = await ja(await karte("Aufgabe für den Fuhrpark: Reifen wechseln bis 30.12.")); expect((await zurueck(l2)).ok).toBe(true); t = (await koordinationRepository.uebersicht({})).todos; expect(t.map((x) => x.titel)).toEqual(["Vertrag prüfen"]);
    for (const [s, w] of [["Weise eine Aufgabe zu: X bis Freitag", "Es fehlt die Abteilung"], ["Weise der Verwaltung eine Aufgabe zu", "was zu tun ist"], ["Weise der Verwaltung eine Aufgabe zu: X", "Termin"]]) expect(grund(await karte(s)), s).toContain(w);
  });
  it("déplacer un délai : seulement les siennes, titre unique ; le retour remet l'ancien, sauf s'il a changé", async () => {
    const neu = (x) => koordinationRepository.todoSpeichern({ besitzerRolle: "verwaltung", quelle: "zugewiesen", zugewiesenVon: "master", deadline: "2026-12-24", ...x }); const lesen = { todos: async () => (await koordinationRepository.uebersicht({})).todos };
    const a = await neu({ titel: "Vertrag prüfen" }); await neu({ titel: "Fremd", zugewiesenVon: "chefin" });
    const b = await karte("Verschieb die Aufgabe „Vertrag prüfen“ auf Dienstag", { lesen }); expect(b.entwurf.zeilen).toEqual([["Aufgabe", "Vertrag prüfen"], ["Bisher", "24.12.2026"], ["Neu", "29.12.2026"]]);
    const frist = async () => (await lesen.todos()).find((t) => t.id === a.id).deadline; const lauf = await ja(b); expect(await frist()).toBe("2026-12-29"); expect((await zurueck(lauf)).ok).toBe(true); expect(await frist()).toBe("2026-12-24");
    const l2 = await ja(b); await koordinationRepository.todoSpeichern({ id: a.id, deadline: "2027-01-05" }); expect((await zurueck(l2)).ok).toBe(false); expect(await frist()).toBe("2027-01-05");
    expect(grund(await karte("Verschieb die Aufgabe Fremd auf Dienstag", { lesen }))).toContain("jemand anderes"); await neu({ titel: "Vertrag drucken" }); expect(grund(await karte("Verschieb die Aufgabe Vertrag auf Dienstag", { lesen }))).toContain("Mehrere Aufgaben passen");
  });
  it("Z0 24.12 : « Verschieb das auf Freitag » : sans IA quand « das » est la tâche que la conversation vient de nommer ; sinon ce geste ne prend pas la phrase", async () => {
    const { dasMerken, dasAusAntwort, dasBekannt } = await import("../../lib/assistent/dasBezug1224.js");
    const neu = (x) => koordinationRepository.todoSpeichern({ besitzerRolle: "verwaltung", quelle: "zugewiesen", zugewiesenVon: "master", deadline: "2026-12-24", ...x }); const lesen = { todos: async () => (await koordinationRepository.uebersicht({})).todos };
    await neu({ titel: "Vertrag prüfen" }); await neu({ titel: "Vertrag drucken" });
    dasMerken(""); expect(bueroBefehl("Verschieb das auf Freitag", { welt: WELT, kontext: M, jetzt: JETZT })).toBe(null);   // « das » inconnu : rien n'est deviné
    dasAusAntwort({ zeilen: [{ text: "Vertrag prüfen: seit 24.12.2026", aufgabe: "Vertrag prüfen" }] }); expect(dasBekannt()).toBe("Vertrag prüfen");
    const b = await karte("Verschieb das auf Dienstag", { lesen }); expect(b.entwurf.zeilen).toEqual([["Aufgabe", "Vertrag prüfen"], ["Bisher", "24.12.2026"], ["Neu", "29.12.2026"]]);
    dasAusAntwort({ zeilen: [{ text: "a", aufgabe: "Vertrag prüfen" }, { text: "b", aufgabe: "Vertrag drucken" }] }); expect(dasBekannt()).toBe(null);   // deux tâches nommées : « das » n'est plus connu
    await karte("Verschieb die Aufgabe „Vertrag drucken“ auf Dienstag", { lesen }); expect(dasBekannt()).toBe("Vertrag drucken");   // la carte d'une tâche : c'est elle, « das »
    expect((await karte("Verleg die bitte auf Mittwoch", { lesen })).entwurf.zeilen[0]).toEqual(["Aufgabe", "Vertrag drucken"]);
    dasMerken("Vertrag prüfen", Date.now() - 16 * 60000); expect(dasBekannt()).toBe(null);   // après un quart d'heure, plus rien
  });
  it("demander à une autre Abteilung : le relais entier du serveur, et son retour", async () => {
    const b = await karte("Frag die Lohnbuchhaltung: sind alle Zeiten der KW 51 da?", { kontext: EL }); expect(b.entwurf.zeilen).toEqual([["An", "Lohnbuchhaltung"], ["Frage", "Sind alle Zeiten der KW 51 da?"]]);
    const lauf = await ja(b, EL); expect(lauf.ok).toBe(true); const gestellt = rpcs.find(([n]) => n === "josan_relais_stellen"); expect(gestellt).toEqual(["josan_relais_stellen", expect.objectContaining({ p_an_profil: "lohn", p_frage: "Sind alle Zeiten der KW 51 da?", p_von_label: "Eva Einsatz" })]);
    anfAntwort = () => ({ zurueckgezogen: 1 }); expect((await zurueck(lauf)).ok).toBe(true); expect(rpcs.at(-1)).toEqual(["josan_relais_zurueckziehen", { p_id: gestellt[1].p_id }]);
    anfAntwort = () => { const e = new Error("x"); e.code = "P0002"; throw e; }; const n = await ja(b, EL); expect(n.ok).toBe(false); expect(n.bericht[0].refus.text).toContain("niemand ein aktives Konto");
    expect(abteilungIm("die Verwaltung und den Fuhrpark")).toBeNull(); expect(grund(await karte("Frag die Verwaltung, ob alles da ist", { kontext: { drole: "verwaltung", person: { name: "V" } } }))).toContain("dein eigenes Profil");
  });
  it("Fahrzeug : une période bornée, écrite et retirée par la porte du Fuhrpark ; déjà pris : dit avant le oui", async () => {
    MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123" }], zuordnungen: [], fuehrerscheine: { m1: { nummer: "P1", klassen: ["B"], gueltigBis: "2035-01-01", ablaufAm: "2035-01-01" }, m2: { nummer: "P2", klassen: ["B"], gueltigBis: "2035-01-01", ablaufAm: "2035-01-01" } } };
    const scheine = { ...MEM["state:fuhrpark"].fuehrerscheine, m3: null }; const f = (await fuhrparkRepository.uebersicht()).fahrzeuge[0]; const welt = (z = []) => ({ ...WELT, wissen: { r_fuhrpark: { fahrzeuge: [f], zuordnungen: z, fuehrerscheine: scheine } } });
    const b = await karte("Weise Max Muster das Fahrzeug B-AB 123 zu, von Montag bis Freitag", { welt: welt() }); expect(b.entwurf.zeilen).toEqual([["Person", "Max Muster"], ["Fahrzeug", "B-AB 123"], ["Zeitraum", "28.12.2026 bis 01.01.2027"]]);
    const lauf = await ja(b); const z = (await fuhrparkRepository.uebersicht()).zuordnungen;
    expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(z).toHaveLength(1); expect(z[0]).toMatchObject({ mitarbeiterId: "m1", fahrzeugId: f.id }); expect(z[0].von.slice(0, 10)).toBe("2026-12-28");
    expect((await karte("Weise Erika Beispiel das Fahrzeug B-AB 123 am Dienstag zu", { welt: welt(z) })).pruefungen.at(-1).text).toContain("bereits vergeben");
    expect((await zurueck(lauf)).ok).toBe(true); expect((await fuhrparkRepository.uebersicht()).zuordnungen).toHaveLength(0);
    expect(grund(await karte("Weise Stefan Muster das Fahrzeug B-AB 123 zu, am Dienstag", { welt: welt() }))).toContain("Kein Führerschein erfasst"); expect((await karte("Weise Max Muster ein Fahrzeug zu", { welt: welt() })).blockiert).toBe(true);
  });
  it("les périodes dites", () => {
    expect(periodeLesen("nächste Woche", JETZT)).toEqual({ von: "2026-12-28", bis: "2027-01-03" }); expect(periodeLesen("diese Woche", JETZT)).toEqual({ von: "2026-12-23", bis: "2026-12-27" });
    expect(periodeLesen("in der KW 53", JETZT)).toEqual({ von: "2026-12-28", bis: "2027-01-03" }); expect(periodeLesen("am 30.12.", JETZT)).toEqual({ von: "2026-12-30", bis: "2026-12-30" }); expect(periodeLesen("irgendwann", JETZT)).toBeNull();
  });
});

describe("nouvelles et plan", () => {
  it("la Besatzung d'une voiture : son texte, ou les faits du trajet ; plusieurs voitures : demandé", async () => {
    const fg = (id, datum, fahrer, mit, x = {}) => ({ id, datum, baustelle: "Hanau", status: "Bestätigt", fahrer: { maId: fahrer, name: MA.find((m) => m.id === fahrer).name }, mitfahrer: mit.map((m) => ({ maId: m, name: MA.find((y) => y.id === m).name })), abfahrtZeit: "05:00", treffpunkt: "Tor Nord", ...x });
    const welt = { ...WELT, wissen: { r_fahrgemeinschaften: [fg("1", "2026-12-28", "m1", ["m2"]), fg("2", "2026-12-28", "m3", ["m4"]), fg("3", "2026-12-20", "m1", ["m2"])] } };
    const b = await karte("Informiere die Besatzung von Max Muster am Montag", { welt }); expect(b.auftrag.schritte.map((s) => s.args.an)).toEqual(["ma:m1", "ma:m2"]); expect(b.auftrag.schritte[0].args.text).toBe("Deine Fahrt am 28.12.2026 nach Hanau, Abfahrt 05:00, Treffpunkt Tor Nord, Fahrer Max Muster".replace("05:00,", "05:00 Uhr,"));
    expect((await karte("Informiere die Besatzung von Max Muster am Montag: Treffpunkt ist um 5 Uhr", { welt })).entwurf.zeilen).toContainEqual(["Text", "Treffpunkt ist um 5 Uhr"]);
    expect((await karte("Schreib den Mitfahrern von Max Muster am Montag, dass es um fünf losgeht", { welt })).entwurf.zeilen).toContainEqual(["Text", "Es geht um fünf los"]);   // A5 24.12 : le texte dit derrière « dass » part tel quel
    expect(grund(await karte("Informiere die Besatzung nach Hanau am Montag", { welt }))).toContain("Mehrere Autos passen"); expect(grund(await karte("Informiere die Besatzung eines Autos.", { welt }))).toContain("Nenn eine Person");
    const lauf = await ja(b); expect(gesendet).toHaveLength(2); expect(rueckgaengigPlan(lauf).every((p) => p.art === "gegenmeldung")).toBe(true);
  });
  it("le plan : la phrase passe au Planungsassistent, une fois, sur la semaine nommée ; sans le droit du plan : qui le fait", async () => {
    const da = await karte("Kopiere die Woche 52 auf die Woche 53", { kontext: EL }); expect(da.blockiert).toBe(true); expect(da.pruefungen.map((p) => p.text).join(" ")).toContain("KW 53 gibt es im Wochenplan schon");   // 25.12 : der Plan kopiert nie in eine Woche, die es schon gibt ; das steht jetzt vor dem Ja
    const b = await karte("Kopiere die Woche 53 auf die Woche 1", { kontext: EL }); expect(b.auftrag).toMatchObject({ id: "oeffnen", stufe: "zeigen" }); expect(b.entwurf.zeilen).toContainEqual(["Woche", "KW 53"]);
    expect((await ja(b, EL)).ok).toBe(true); expect(geoeffnet).toEqual([{ view: "plan", weekTag: "KW53" }]); expect(b.auftrag.schritte[0].args.ja).toBe(true); expect(satzAbholen()).toBe("Kopiere die Woche 53 auf die Woche 1"); expect(satzAbholen()).toBe("");   // 24.12 : la phrase part avec le Ja ; sans retour du plan, « ouvert » comme hier
    const fremd = bueroBefehl("Kopiere die Woche 52 auf die Woche 53", { welt: WELT, kontext: { drole: "unterkunft" }, jetzt: JETZT }); expect(fremd.buero.fremd).toBe(true); expect(fremd.blockiert).toBe(true); expect(fremd.auftrag.schritte.map((s) => s.porte)).toEqual([""]);   // S1 24.12 : plus le silence, Wily dit qui le fait ; rien ne part
    expect(JSON.stringify((await bueroLesen(fremd, { welt: WELT, kontext: { drole: "unterkunft" }, jetzt: JETZT })).antwort)).toContain("Einsatzleitung");
  });
});

it("sous sa Stufe, Wily lit et montre, mais le seul bouton ouvre l'écran", async () => {
  KARTE["josan:voll_handeln_1213"] = "an"; const { auftragZeile } = await import("../../lib/assistent/wissen/vollHandeln.js"); const id = auftragZeile("erinnern").zeile;
  const mit = (stufe) => ({ ...WELT, wissen: { zwillingAutonomie: { zeilen: [{ id, stufe, grenze: 5 }] } } });
  const b = await karte("Fordere die fehlenden Ist-Zeiten an.", { welt: mit(2) }); expect(b.auftrag.id).toBe("erinnern:vorbereitet"); expect(b.auftrag.schritte.map((s) => s.porte)).toEqual(["gehZu"]); expect(b.entwurf.zeilen).toContainEqual(["An (2)", "Max Muster, Erika Beispiel"]); expect(b.blockiert).toBe(false);
  const c = await karte("Fordere die fehlenden Ist-Zeiten an.", { welt: mit(3) }); expect(c.auftrag.schritte[0].porte).toBe(BUERO_TUER.BITTEN);
});
