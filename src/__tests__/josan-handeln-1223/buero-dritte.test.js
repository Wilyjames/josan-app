// S2-HANDELN (23.12.2026) — les neuf derniers gestes : Fahrt bestätigen, Wochenziel, Maßnahme, Schulung, Pflichtunterweisung, Ausgabe, Bedarf,
// Wochenbericht, Einladung. Vraies portes, monde inventé ; aucune Einladung ne part : le client du serveur est un faux.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let antwort = () => null;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: antwort(name, args), error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { satzAufDeutsch } = await import("../../lib/assistent/handelnSprachen.js");
const { auftragAusfuehren, rueckgaengigAusfuehren, rueckgaengigPlan } = await import("../../lib/assistent/auftragLauf.js");
const { koordinationRepository } = await import("../../modules/koordination/repository.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
const { nichtkonformitaetenRepository } = await import("../../lib/audit/nichtkonformitaeten.js");
const { materialRepository } = await import("../../modules/material/repository.js");
const { fahrgemeinschaftenRepository, fgVorschlagRepository } = await import("../../modules/fahrgemeinschaft/repository.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { _adminClientSetzen } = await import("../../lib/adminTuer.js");
const { SMART_KATALOG } = await import("../../lib/smart/katalog.js");

const JETZT = new Date(); const T = (n) => berlinTagPlus(berlinTag(JETZT), n); const de = (iso) => iso.split("-").reverse().join(".");
const MA = [{ id: "m1", name: "Max Muster", email: "max@beispiel.test" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
// Le plan suit la date du jour : les vraies portes refusent un jour passé.
const mo = (() => { let d = T(14); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10); return d; })();
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10); const DI = plus(mo, 1);
const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "KWx", monday: mo, blocks: [{ titles: sieben(() => "Hanau"), days: sieben(() => ({ uhrzeit: "06:00-14:00", anr: "A-1" })), pers: [
  { perDay: sieben((d) => (d === 1 ? { gemeldet: "Max Muster", maId: "m1", funktion: "SA", status: "bestaetigt" } : {})) }, { perDay: sieben((d) => (d === 1 ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "SI", status: "bestaetigt" } : {})) }] }] }] } };
const M = { drole: "master", person: { name: "Mia Master" } }; const mit = (wissen) => ({ ...WELT, wissen });
const karte = (satz, { kontext = M, welt = WELT, lesen = {} } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt: JETZT, lesen }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, k = M) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || ""; const wort = (b) => b.pruefungen.map((p) => p.text).join(" ");
let post = []; let konten = [];
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE);
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" });
  rpcs.length = 0; antwort = () => null; post = []; konten = [];
  _adminClientSetzen({ functions: { invoke: async (_n, { body }) => { post.push(body); if (body.action === "list") return { data: { profiles: konten }, error: null }; konten = [...konten, { id: "p", email: body.email, mitarbeiter_id: body.mitarbeiter_id, confirmed: false }]; return { data: { ok: true }, error: null }; } }, auth: { getSession: async () => ({ data: { session: null } }) } });
});

it("les neuf phrases du catalogue ont une carte qui demande ce qui manque ; AUS : rien", async () => {
  const satz = (id) => SMART_KATALOG.find((e) => e.id === id).satz; antwort = (n) => (n.includes("gruppen") ? { gruppen: [] } : null);
  for (const [id, g] of [["fg-a3", "fahrt"], ["koo-a5", "ziel"], ["qm-a2", "massnahme"], ["pers-a5", "schulung"], ["pers-a3", "unterweisung"], ["mat-a1", "ausgabe"], ["mat-a4", "bedarf"], ["sys-a1", "einladung"]]) {
    const b = await karte(satz(id), { welt: mit({ r_material: { inventar: [], bewegungen: [] } }) }); expect(b && b.buero && b.buero.id, id).toBe(g); expect(b.blockiert, id).toBe(true); expect(grund(b)).not.toContain("gerade nicht gelesen"); expect(grund(b).length).toBeGreaterThan(15);
  }
  const w = await karte(satz("wi-a1")); expect(w.buero.id).toBe("bericht"); expect(w.blockiert, grund(w)).toBe(false);
  delete KARTE["josan:zwilling_eins_1223"]; for (const id of ["fg-a3", "koo-a5", "sys-a1"]) expect(bueroBefehl(satz(id), { welt: WELT, kontext: M })).toBeNull(); expect(post).toEqual([]);
});

it("droits d'aujourd'hui : l'écran manque au profil, ou le droit d'écrire, et rien n'est proposé", async () => {
  const L = { drole: "lohn", person: { name: "Lo Lohn" } };
  for (const s of ["Bestätige die Fahrt von Max Muster", "Setz das Wochenziel: x", "Lege eine Schulung für Max Muster an: x, am 12.01.2027", "Lade Max Muster zur App ein"]) { const b = await karte(s, { kontext: L }); expect(b.blockiert, s).toBe(true); expect(grund(b)).toContain("nicht zu deinem Bereich"); }
  expect(post).toEqual([]);
});

const VOR = { datum: DI, baustelle: "Hanau", fahrer: { name: "Max Muster", maId: "m1", start: "Geheimweg 1" }, mitfahrer: [{ name: "Erika Beispiel", maId: "m2" }], fahrzeugId: "f1", treffpunkt: "Hof", abfahrtEmpfohlen: "05:00" };
const FUHR = () => { MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "B-AB 123" }], zuordnungen: [], ereignisse: [], protokolle: [], fuehrerscheine: { m1: { nummer: "X1", klassen: ["B"], gueltigBis: "2031-01-01", kontrolliertAm: T(-1) } } }; };
it("Fahrt : la proposition, relue au oui, devient une Fahrt ; deux fois : une seule ; le retour lève la confirmation ; pas d'adresse privée sur la carte", async () => {
  FUHR(); await fgVorschlagRepository.speichern({ datum: DI, baustelle: "Hanau", vorschlaege: [VOR] }, "x");
  const b = await karte("Bestätige eine Fahrt."); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen).toEqual([["Tag", de(DI)], ["Baustelle", "Hanau"], ["Fahrer", "Max Muster"], ["Mitfahrer", "Erika Beispiel"], ["Fahrzeug", "B-AB 123"], ["Abfahrt", "05:00 Uhr"], ["Treffpunkt", "Hof"]]); expect(JSON.stringify(b)).not.toContain("Geheimweg");
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); const l = async () => (await fahrgemeinschaftenRepository.liste()).map((x) => x.status); expect(await l()).toEqual(["Bestätigt"]);
  const noch = await ja(b); expect(noch.bericht[0].ergebnis.hinweis).toContain("schon bestätigt"); expect((await zurueck(noch)).ok).toBe(false); expect(await l()).toEqual(["Bestätigt"]);
  expect((await zurueck(lauf)).ok).toBe(true); expect(await l()).toEqual(["Änderung erforderlich"]); expect(grund(await karte("Bestätige eine Fahrt."))).toContain("Kein Vorschlag");
});
it("Fahrt : deux propositions, une simulation, un conducteur sorti du plan : arrêtées", async () => {
  FUHR(); const setzen = (l) => fgVorschlagRepository.speichern({ datum: DI, baustelle: "Hanau", vorschlaege: l }, "x"); await setzen([VOR, { ...VOR, fahrer: { name: "Erika Beispiel", maId: "m2" }, mitfahrer: [] }]);
  expect(grund(await karte("Bestätige eine Fahrt."))).toContain("Mehrere Vorschläge"); await setzen([{ ...VOR, simulation: true }]); expect(grund(await karte("Bestätige eine Fahrt."))).toContain("noch nicht bestätigt");
  await setzen([{ ...VOR, simulation: false, fahrer: { name: "Stefan Probe", maId: "m4" } }]); expect(grund(await karte(`Bestätige die Fahrt nach Hanau am ${de(DI)}`))).toContain("passt nicht mehr");
});

it("Wochenziel : la semaine dite, le service dit ; deux fois : dit ; changé entre-temps : le retour n'efface rien", async () => {
  const satz = "Setz das Wochenziel für die Verwaltung nächste Woche: Alle Dokumente sind gültig"; const b = await karte(satz); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen).toContainEqual(["Ziel", "Alle Dokumente sind gültig"]);
  const l = async () => (await koordinationRepository.uebersicht({ drole: "master" })).ziele; const lauf = await ja(b); await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(await l()).toHaveLength(1); expect((await l())[0]).toMatchObject({ periode: "woche", rolle: "verwaltung", gesetztVon: "Mia Master" });
  expect(grund(await karte(satz))).toContain("steht schon"); await koordinationRepository.zielSpeichern({ ...(await l())[0], titel: "anders" }); expect((await zurueck(lauf)).ok).toBe(false); expect(await l()).toHaveLength(1);
  await koordinationRepository.zielSpeichern({ ...(await l())[0], titel: "Alle Dokumente sind gültig" }); expect((await zurueck(lauf)).ok).toBe(true); expect(await l()).toHaveLength(0);
});

it("Maßnahme : sur un écart ouvert, avec personne et délai ; le retour la retire", async () => {
  await nichtkonformitaetenRepository.erfassen({ herkunft: "meldung", ziel: { art: "baustelle", id: "Hanau", bezeichnung: "Hanau" }, titel: "Absperrung fehlte", beschreibung: "x", von: "x", drole: "master" });
  expect(grund(await karte("Lege eine Maßnahme zu Hanau an: Kette anbringen"))).toContain("Frist"); const b = await karte(`Lege eine Maßnahme zu Hanau an: Kette anbringen, Max Muster, bis ${de(T(20))}`); expect(b.blockiert, grund(b)).toBe(false);
  expect(b.entwurf.zeilen).toEqual([["Abweichung", "Hanau: Absperrung fehlte"], ["Maßnahme", "Kette anbringen"], ["Verantwortlich", "Max Muster"], ["Bis", de(T(20))]]);
  const m = async () => (await nichtkonformitaetenRepository.liste())[0].massnahmen; const lauf = await ja(b); await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(await m()).toHaveLength(1); expect((await m())[0]).toMatchObject({ art: "korrektur", verantwortlich: "Max Muster", frist: T(20) });
  expect((await zurueck(lauf)).ok).toBe(true); expect((await m())[0].zurueckgezogenAm).toBeTruthy(); expect(grund(await karte("Lege eine Maßnahme an."))).toContain("Zu welcher Abweichung");
});

it("Schulung : personne, thème, jours ; les Schichten de ces jours et les coûts sont dits ; une seule ; le retour l'efface", async () => {
  const satz = `Lege eine Schulung für Max Muster an: Erste Hilfe, von ${de(mo)} bis ${de(DI)}, Ort: Kassel`; const b = await karte(satz); expect(b.blockiert, grund(b)).toBe(false);
  expect(b.entwurf.zeilen.slice(0, 4)).toEqual([["Person", "Max Muster"], ["Thema", "Erste Hilfe"], ["Zeitraum", `${de(mo)} bis ${de(DI)}`], ["Ort", "Kassel"]]); expect(b.entwurf.zeilen[4][1]).toContain("1: "); expect(wort(b)).toContain("Kosten trägt Wily nicht ein");
  const l = async () => (await verwaltungRepository.uebersicht()).schulungen; const lauf = await ja(b); await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(await l()).toHaveLength(1); expect((await l())[0]).toMatchObject({ mitarbeiterId: "m1", thema: "Erste Hilfe", von: mo, bis: DI, ort: "Kassel" });
  expect(grund(await karte(satz, { welt: mit({ r_verwaltung: { schulungen: await l() } }) }))).toContain("steht schon"); expect((await zurueck(lauf)).ok).toBe(true); expect(await l()).toHaveLength(0); expect((await zurueck(lauf)).ok).toBe(false);
  for (const q of [`Trag für Max Muster eine Schulung Brandschutz am ${de(DI)} ein`, `Trag eine Schulung Brandschutz für Max Muster am ${de(DI)} ein`]) { const k = await karte(q); expect(k.blockiert, grund(k)).toBe(false); expect(k.entwurf.zeilen[1]).toEqual(["Thema", "Brandschutz"]); }
  expect(grund(await karte(`Trag für Max Muster eine Schulung am ${de(DI)} ein`))).toContain("Wily braucht die Person, das Thema");
  const monat = await karte("Lege eine Schulung für Max Muster an: Erste Hilfe, am 14. Januar"); expect(monat.blockiert, grund(monat)).toBe(false); expect(monat.entwurf.zeilen.find((z) => z[0] === "Thema")[1]).toBe("Erste Hilfe"); expect(monat.entwurf.zeilen.find((z) => z[0] === "Zeitraum")[1]).toMatch(/14\.01\./);
  expect(grund(await karte(`Lege eine Schulung für Bernd Falsch an: Erste Hilfe, am ${de(DI)}`))).toContain("„Bernd“");
});

it("Unterweisung : seulement les groupes que je gère ; déjà dedans : dit ; le retour l'en sort", async () => {
  antwort = (n) => (n.includes("kandidaten") ? [{ id: "u1", name: "Max Muster" }] : n.includes("gruppen_meine") ? { gruppen: [{ id: "g1", name: "Halle 3", typ: "unterweisung", verwalter: true }, { id: "g2", name: "Halle 4", typ: "unterweisung", verwalter: false }, { id: "g3", name: "Projekt", typ: "projekt", verwalter: true }] } : true);
  const b = await karte("Weise Max Muster die Pflichtunterweisungen zu"); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen).toEqual([["Person", "Max Muster"], ["Neu dabei", "Halle 3"]]); const setzen = () => rpcs.filter(([n]) => n === "team_gruppe_mitglieder_setzen").map(([, a]) => [a.p_gruppe, a.p_hinzu, a.p_weg]);
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(setzen()).toEqual([["g1", ["u1"], []]]); expect((await zurueck(lauf)).ok).toBe(true); expect(setzen().at(-1)).toEqual(["g1", [], ["u1"]]);
  expect(grund(await karte("Weise Erika Beispiel die Pflichtunterweisungen zu"))).toContain("schon überall dabei"); expect(grund(await karte("Weise einer Person die Pflichtunterweisungen zu."))).toContain("eine Person");
});

it("Ausgabe : ce que la personne a prévu ce jour-là, dans la limite du stock ; pas prévue : arrêtée ; le retour storniert", async () => {
  MEM["state:material"] = { inventar: [{ id: "a1", name: "Helm", bestand: 5, einheit: "Stück" }, { id: "a2", name: "Absperrkette", bestand: 1 }], bewegungen: [] }; const welt = async () => mit({ r_material: await materialRepository.uebersicht() });
  const b = await karte(`Bereite die Ausgabe vor: 2 Helme für Max Muster am ${de(DI)}`, { welt: await welt() }); expect(b.blockiert, JSON.stringify(b.entwurf)).toBe(false); expect(b.entwurf.zeilen).toEqual([["Material", "Helm"], ["Menge", "2 Stück"], ["Bekommt", "Max Muster"], ["Baustelle", "Hanau"], ["Tag", de(DI)], ["Im Lager", "5"]]);
  const l = async () => (await materialRepository.uebersicht()).bewegungen; const lauf = await ja(b); await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(await l()).toHaveLength(1); expect((await l())[0]).toMatchObject({ typ: "ausgabe", menge: 2, baustelle: "Hanau", empfaengerId: "m1", geplantFuer: DI, wer: "Mia Master" });
  expect(grund(await karte(`Bereite die Ausgabe vor: 4 Helme für Max Muster am ${de(DI)}`, { welt: await welt() }))).toContain("nicht im Lager"); expect(grund(await karte(`Bereite die Ausgabe vor: 1 Helm für Stefan Probe in Hanau am ${de(DI)}`, { welt: await welt() }))).toContain("nicht eingeplant");
  expect((await zurueck(lauf)).ok).toBe(true); expect((await l()).find((x) => x.id === lauf.bericht[0].ergebnis.id).storniert).toBe(true);
});
it("Ausgabe : un article au nom suivi d'une parenthèse se dit par son mot ; deux du même mot : on demande", async () => {
  const mitArtikel = (...namen) => mit({ r_material: { inventar: namen.map((name, i) => ({ id: `a${i}`, name, bestand: 9 })), bewegungen: [] } }); const satz1 = `Bereite die Ausgabe vor: 2 Warnwesten für Max Muster am ${de(DI)}`;
  expect((await karte(satz1, { welt: mitArtikel("Warnweste (orange)") })).entwurf.zeilen.slice(0, 2)).toEqual([["Material", "Warnweste (orange)"], ["Menge", "2 Stück"]]);
  expect(grund(await karte(satz1, { welt: mitArtikel("Warnweste (orange)", "Warnweste (gelb)") }))).toContain("Mehrere Artikel");
});

it("Bedarf : une tâche au Material, avec délai ; le plan ne change pas ; le retour l'efface", async () => {
  const b = await karte(`Lege den Bedarf für den Auftrag Hanau an: 10 Helme, bis ${de(DI)}`); expect(b.blockiert, grund(b)).toBe(false); expect(wort(b)).toContain("Im Plan ändert sich nichts"); const l = async () => (await koordinationRepository.uebersicht({ drole: "master" })).todos;
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect((await l())[0]).toMatchObject({ besitzerRolle: "material", titel: "Bedarf für Hanau: 10 Helme" }); expect((await zurueck(lauf)).ok).toBe(true); expect(await l()).toHaveLength(0);
});

it("Wochenbericht : mes tâches de la semaine, ou mon texte ; un second est annoncé ; le retour l'efface", async () => {
  await koordinationRepository.todoSpeichern({ titel: "Vertrag prüfen", besitzerRolle: "master", quelle: "selbst" }); await koordinationRepository.todoSpeichern({ titel: "Fremd", besitzerRolle: "lohn", quelle: "selbst" });
  const b = await karte("Erstell den Wochenbericht."); expect(b.entwurf.zeilen).toContainEqual(["Heute offen", "1 (Vertrag prüfen)"]); expect(JSON.stringify(b.entwurf)).not.toContain("Fremd"); const l = async () => (await koordinationRepository.uebersicht({ drole: "master" })).berichte;
  const lauf = await ja(b); await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(await l()).toHaveLength(1); expect((await l())[0]).toMatchObject({ abteilung: "master", periode: "woche", autor: "Mia Master" });
  expect(wort(await karte("Schreib den Wochenbericht: Alles ruhig"))).toContain("schon einen Bericht"); const glocken = async () => (await notificationsRepository.meldungenVomTyp(["bericht_gemeldet"])).length; expect(await glocken()).toBeGreaterThan(0); expect((await zurueck(lauf)).ok).toBe(true); expect(await l()).toHaveLength(0); expect(await glocken()).toBe(0);
});

it("Einladung : nom et adresse avant le oui ; un oui répété n'envoie pas un second e-mail ; aucun retour promis ; compte ou adresse manquante : arrêtée", async () => {
  const satz = "Lade Max Muster zur App ein"; const b = await karte(satz); expect(b.entwurf.zeilen).toEqual([["Person", "Max Muster"], ["E-Mail", "max@beispiel.test"], ["Zugang", "als Mitarbeiter"]]); expect(wort(b)).toContain("nicht zurücknehmen"); const raus = () => post.filter((x) => x.action === "invite"); expect(raus()).toEqual([]);
  const lauf = await ja(b); expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true); expect(raus()).toHaveLength(1); expect(raus()[0]).toMatchObject({ email: "max@beispiel.test", role: "mitarbeiter", mitarbeiter_id: "m1" }); expect((await ja(b)).ok).toBe(false); expect(raus()).toHaveLength(1);
  expect(rueckgaengigPlan(lauf)[0].art).toBe("nichts"); expect(grund(await karte(satz))).toContain("schon verschickt"); konten = [{ email: "MAX@beispiel.test", confirmed: true }]; expect(grund(await karte(satz))).toContain("schon ein Konto"); expect(grund(await karte("Lade Erika Beispiel zur App ein"))).toContain("keine E-Mail");
});

const O = { namen: MA.map((m) => m.name), orte: ["Hanau"] };
it.each([
  ["Confirme le trajet de Max Muster vers Hanau demain", "Bestätige die Fahrt von Max Muster nach Hanau morgen"], ["Confirm the ride of Max Muster to Hanau tomorrow", "Bestätige die Fahrt von Max Muster nach Hanau morgen"], ["Max Muster yolculuğunu onayla", "Bestätige die Fahrt von Max Muster"], ["Potwierdź przejazd Max Muster do Hanau jutro", "Bestätige die Fahrt von Max Muster nach Hanau morgen"], ["Confirmă cursa lui Max Muster la Hanau mâine", "Bestätige die Fahrt von Max Muster nach Hanau morgen"],
  ["Fixe l'objectif de la semaine pour l'administration : tout est signé", "Setz das Wochenziel für Verwaltung: tout est signé"], ["Set the weekly goal: all signed", "Setz das Wochenziel: all signed"], ["Haftalık hedefi belirle: hepsi imzalı", "Setz das Wochenziel: hepsi imzalı"], ["Ustaw cel tygodniowy: wszystko podpisane", "Setz das Wochenziel: wszystko podpisane"], ["Stabilește obiectivul săptămânal: totul semnat", "Setz das Wochenziel: totul semnat"],
  ["Crée une mesure pour Hanau : poser la chaîne, Max Muster, d'ici vendredi", "Lege eine Maßnahme zu Hanau an: poser la chaîne, Max Muster, bis Freitag"], ["Create a measure for Hanau: fix the chain, Max Muster, by Friday", "Lege eine Maßnahme zu Hanau an: fix the chain, Max Muster, bis Freitag"], ["Hanau için önlem ekle: zinciri tak, Max Muster, cumaya kadar", "Lege eine Maßnahme zu Hanau an: zinciri tak, Max Muster, bis Freitag"], ["Dodaj środki dla Hanau: założyć łańcuch, Max Muster, do piątku", "Lege eine Maßnahme zu Hanau an: założyć łańcuch, Max Muster, bis Freitag"], ["Adaugă o măsură pentru Hanau: montează lanțul, Max Muster, până vineri", "Lege eine Maßnahme zu Hanau an: montează lanțul, Max Muster, bis Freitag"],
  ["Planifie une formation pour Max Muster : Erste Hilfe, du 12.01.2027 au 13.01.2027", "Lege eine Schulung für Max Muster an: Erste Hilfe, von 12.01.2027 bis 13.01.2027"], ["Schedule a training for Max Muster on Monday: Erste Hilfe", "Lege eine Schulung für Max Muster am Montag an: Erste Hilfe"], ["Max Muster için eğitim planla: Erste Hilfe, pazartesiye", "Lege eine Schulung für Max Muster an: Erste Hilfe, am Montag"], ["Zaplanuj szkolenie dla Max Muster: Erste Hilfe, w poniedziałek", "Lege eine Schulung für Max Muster an: Erste Hilfe, am Montag"], ["Programează un curs pentru Max Muster: Erste Hilfe, luni", "Lege eine Schulung für Max Muster an: Erste Hilfe, am Montag"],
  ["Attribue les instructions obligatoires à Max Muster", "Weise Max Muster die Pflichtunterweisungen zu"], ["Assign the mandatory briefings to Max Muster", "Weise Max Muster die Pflichtunterweisungen zu"], ["Max Muster'e zorunlu eğitimleri ata", "Weise Max Muster die Pflichtunterweisungen zu"], ["Przydziel obowiązkowe szkolenia Max Muster", "Weise Max Muster die Pflichtunterweisungen zu"], ["Atribuie instructajele obligatorii lui Max Muster", "Weise Max Muster die Pflichtunterweisungen zu"],
  ["Prépare la sortie de matériel : 2 Helm pour Max Muster à Hanau demain", "Bereite die Ausgabe vor: 2 Helm für Max Muster in Hanau morgen"], ["Prepare the issue: 2 Helm for Max Muster in Hanau tomorrow", "Bereite die Ausgabe vor: 2 Helm für Max Muster in Hanau morgen"], ["Malzeme çıkışını hazırla: Max Muster için 2 Helm, Hanau", "Bereite die Ausgabe vor: 2 Helm für Max Muster in Hanau"], ["Przygotuj wydanie: 2 Helm dla Max Muster w Hanau jutro", "Bereite die Ausgabe vor: 2 Helm für Max Muster in Hanau morgen"], ["Pregătește eliberarea: 2 Helm pentru Max Muster în Hanau mâine", "Bereite die Ausgabe vor: 2 Helm für Max Muster in Hanau morgen"],
  ["Crée le besoin pour Hanau : 10 Helm, d'ici vendredi", "Lege den Bedarf für Hanau an: 10 Helm, bis Freitag"], ["Add the demand for Hanau: 10 Helm, by Friday", "Lege den Bedarf für Hanau an: 10 Helm, bis Freitag"], ["Hanau için ihtiyacı ekle: 10 Helm, cumaya kadar", "Lege den Bedarf für Hanau an: 10 Helm, bis Freitag"], ["Dodaj zapotrzebowanie dla Hanau: 10 Helm, do piątku", "Lege den Bedarf für Hanau an: 10 Helm, bis Freitag"], ["Adaugă necesarul pentru Hanau: 10 Helm, până vineri", "Lege den Bedarf für Hanau an: 10 Helm, bis Freitag"],
  ["Rédige le rapport de la semaine", "Erstell den Wochenbericht"], ["Write the weekly report", "Erstell den Wochenbericht"], ["Haftalık raporu hazırla", "Erstell den Wochenbericht"], ["Napisz raport tygodniowy", "Erstell den Wochenbericht"], ["Scrie raportul săptămânal", "Erstell den Wochenbericht"],
  ["Invite Max Muster dans l'application", "Lade Max Muster zur App ein"], ["Invite Max Muster to the app", "Lade Max Muster zur App ein"], ["Max Muster'i uygulamaya davet et", "Lade Max Muster zur App ein"], ["Zaproś Max Muster do aplikacji", "Lade Max Muster zur App ein"], ["Invită-l pe Max Muster în aplicație", "Lade Max Muster zur App ein"],
])("%s", (roh, deutsch) => { const d = satzAufDeutsch(roh, O); expect(d && d.satz).toBe(deutsch); expect(d.unklar).toEqual([]); });
