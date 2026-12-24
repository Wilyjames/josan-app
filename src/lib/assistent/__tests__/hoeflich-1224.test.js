// S1-FRAGEN (24.12.2026) — « Kannst du Max Muster morgen einplanen? » est un ordre, clé allumée. Chaque ordre connu, dans chaque forme polie, donne la
// même phrase que l'impératif : donc le même geste. Noms inventés.
import fs from "node:fs";
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
const KARTE = {};
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { alsBefehl } = await import("../hoeflich1224.js");
const { frageStellen, woerterDerWelt } = await import("../faktenraum.js");
const { fragenTuerLaden } = await import("../wissen/fragen/tuer.js");
const { auftragAusSatz } = await import("../auftragAusSatz.js");
const { auftragVorWissen, vollBefehl } = await import("../wissen/vollHandeln.js");
const { nurFrage } = await import("../wissen/planbar1224.js");
const { TUER } = await import("../auftragKatalog.js");
const { SMART_KATALOG, ART } = await import("../../smart/katalog.js");
const { bueroBefehl } = await import("../../../modules/assistent/handelnBuero.js");
const { empfaengerBefehl, satzDeutsch } = await import("../../../modules/assistent/handelnEmpfaenger.js");
const { dauerBefehl, wacheBefehl } = await import("../../../modules/assistent/handelnKonto.js");

schalterLeserSetzen(() => KARTE); afterAll(() => schalterLeserSetzen(null));
const AN = { "josan:wissen_voll_1213": "an", "josan:voll_handeln_1213": "an", "josan:katalog_ziel_1214": "an", "josan:auftraege_katalog_1219": "an", "josan:zwilling_eins_1223": "an", "smart.dauerauftrag_server": "ein" };
const legen = (o) => { for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, o); };
beforeEach(async () => { legen(AN); await fragenTuerLaden(); });

const JETZT = new Date("2026-12-24T10:00:00Z");
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WELT = { jetzt: JETZT.toISOString(), wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "KW52", monday: "2026-12-21", blocks: [{ titles: tage(() => "Hanau"), days: tage(() => ({ uhrzeit: "06:00-14:00", anr: "A-1" })), pers: [] }] }] } };
const K = { drole: "master", person: { name: "Mia Master" } };
const tueren = Object.fromEntries(Object.values(TUER).map((t) => [t, () => {}]));
const ZUSATZ = ["antrag", "buero"];
/** Le chemin de l'écran (AssistentFrage, `stellen`), sans l'écran ; `roh` : sans la nouvelle règle. */
const weg = (q, { roh = false } = {}) => {
  const qs = (!roh && alsBefehl(q)) || q, w = { woerter: woerterDerWelt(WELT), jetzt: JETZT.toISOString() }, e = frageStellen(qs, K, WELT);
  const b = nurFrage(qs) ? null : dauerBefehl(qs) || wacheBefehl(qs, { baustellen: w.woerter.baustellen, stammdaten: WELT.data.stammdaten, jetzt: JETZT }) || bueroBefehl(qs, { welt: WELT, kontext: K, jetzt: JETZT })
    || vollBefehl(empfaengerBefehl(auftragAusSatz(satzDeutsch(qs, WELT), { erkannt: !!e.erkannt && !auftragVorWissen(e, qs), tueren, ...w, zusatz: ZUSATZ }), satzDeutsch(qs, WELT), { welt: WELT, jetzt: JETZT }), { welt: WELT });
  return { e, b };
};
const kern = (b) => b && { titel: b.titel, id: b.auftrag && b.auftrag.id, fehlt: b.fehlt, buero: b.buero && b.buero.id, gruppe: b.gruppe && b.gruppe.art, zeilen: b.entwurf && b.entwurf.zeilen && b.entwurf.zeilen.filter(([w]) => !["Satz"].includes(w)) };

/** Les ordres du catalogue, à l'infinitif : [id, « reste + infinitif », ce qui suit]. */
const LISTE = `plan-a1|eine Baustelle für mehrere Tage mit ihrer Besetzung planen
plan-a2|einen Tag auf einen anderen duplizieren
plan-a3|eine Nachtschicht auf dieselbe Zeile legen
plan-a4|die offenen Posten einer Kalenderwoche füllen
plan-a5|zwei Personen an einem Tag tauschen
plan-a6|einen Ersatz für eine ausgefallene Person suchen
plan-a7|eine Person nach ihrer Verfügbarkeit fragen
plan-a8|alle erinnern|, die noch nicht bestätigt haben
plan-a9|eine Krankmeldung eintragen
plan-a10|eine Woche auf die folgende kopieren
plan-a11|den letzten Vorschlag zurücknehmen
pers-a1|ein fehlendes Dokument anfordern
pers-a2|die Aufnahme einer neuen Person vorbereiten
pers-a3|einer Person die Pflichtunterweisungen zuweisen
pers-a4|die Genehmigung eines Urlaubs vorbereiten
pers-a5|eine Schulung für eine Person anlegen
pers-a6|alle erinnern|, deren Nachweis bald abläuft
ln-a1|die Leistungsnachweise einer Woche für einen Kunden vorbereiten
ln-a2|einen Scan seiner Baustelle zuordnen
ln-a3|die Unterschrift des Kunden anfordern
ln-a4|die fehlenden Leistungsnachweise anmahnen
ln-a5|mir Bescheid sagen|, wenn ein Leistungsnachweis eintrifft
ln-a6|das Nachweis-Paket für einen Auftrag erstellen
lohn-a1|die fehlenden Ist-Zeiten anfordern
lohn-a2|die fehlenden Tankbelege anfordern
lohn-a3|den Abschluss ohne die offenen Punkte simulieren
lohn-a4|die Nachweise des Monats vorbereiten
lohn-a5|die fehlenden Stundensätze eintragen
lohn-a6|den Abschluss des Monats vorbereiten
mat-a1|die Ausgabe für eine Schicht vorbereiten
mat-a2|eine überfällige Rückgabe anmahnen
mat-a3|eine Meldung über nicht erhaltenes Material bearbeiten
mat-a4|den Bedarf für einen Auftrag anlegen
fz-a1|einer Person für eine Woche ein Fahrzeug zuweisen
fz-a2|ein fehlendes Protokoll anfordern
fz-a3|einen Werkstatt-Termin anlegen
fz-a4|die Fahrten der Woche vorbereiten
fz-a5|die Meldung eines Ereignisses an die Versicherung vorbereiten
fuel-a1|die Entscheidung über eine Tankanfrage vorbereiten
fuel-a2|einen Beleg seiner Fahrt zuordnen
fuel-a3|eine Einbehaltung vorschlagen
fuel-a4|die fehlenden Belege anfordern
unt-a1|eine Unterkunft für mehrere Personen und Nächte buchen
unt-a2|die Unterkunft einer Person beenden
unt-a3|Fahrt gegen Unterkunft für einen Auftrag vergleichen
unt-a4|die Fälle prüfen|, die nicht beurteilbar sind
fg-a1|die Autos für eine Schicht zusammenstellen
fg-a2|die Besatzung eines Autos informieren
fg-a3|eine Fahrt bestätigen
fg-a4|die Fahrten nach einem Ersatz prüfen
wi-a1|den Wochenbericht erstellen
wi-a2|die offenen Kosten zuordnen
wi-a3|einen Auftrag mit Unterkunft statt Fahrt simulieren
wi-a4|den Monatsbericht für die Geschäftsführung vorbereiten
wi-a5|diese Variante speichern
pro-a1|die Machbarkeit eines Auftrags prüfen
pro-a2|die Baustelle aus dem Auftrag anlegen
pro-a3|eine Baustelle abschließen
pro-a4|den Kundentermin vorbereiten
pro-a5|einen Nachtrag erstellen
qm-a1|eine Abweichung zu einer Baustelle erfassen
qm-a2|eine Maßnahme anlegen
qm-a3|die Audit-Probe für einen Auftrag starten
qm-a4|das Nachweis-Paket vorbereiten
qm-a5|eine Lektion für eine Baustelle schreiben
qm-a6|die Meldung an den Auftraggeber vorbereiten
koo-a1|eine Aufgabe einer Abteilung zuweisen
koo-a2|eine Aufgabe auf einen anderen Tag verschieben
koo-a3|eine Aufgabe mit Begründung ablehnen
koo-a4|eine andere Abteilung für mich fragen
koo-a5|das Wochenziel setzen
kom-a1|einem Team eine Nachricht in seiner Sprache schicken
kom-a2|die Nachricht mit dem Plan vorbereiten
kom-a3|das für eine Person übersetzen
kom-a4|eine Person an ihre Bestätigung erinnern
dok-a1|einen Scan zu seiner Baustelle ablegen
dok-a2|die Dokumentation einer Abteilung für einen Monat erstellen
sys-a1|eine Person zur App einladen
sys-a2|ein Recht für eine Rolle setzen
sys-a3|eine Sicherung einspielen
sys-a4|die unbekannten Namen eines Imports bereinigen
ma-a1|meine Schicht bestätigen
ma-a2|meine Ist-Zeiten für heute melden
ma-a3|meinen Tankbeleg hochladen
ma-a4|Urlaub für mehrere Tage beantragen
ma-a5|Material als nicht erhalten melden
ma-a6|eine Abweichung melden
ma-a7|der Dispo sagen|, dass ich krank bin
ma-a8|mir meine Schicht vorlesen`.split("\n").map((z) => { const [id, kopf, nach = ""] = z.split("|"); return { id, kopf, nach }; });
const FORMEN = [["Kannst du", "?"], ["Könntest du", "?"], ["Würdest du bitte", "?"], ["Bitte", "."], ["Können Sie", "?"], ["Josan, kannst du mal", " bitte?"]];
const fall = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const wie = (s) => fall(s).replace(/^(\p{L}+?)e? /u, "$1 ");   // « Such » et « Suche », « Leg » et « Lege »

describe("« Kannst du … ? » : chaque ordre du catalogue, chaque forme", () => {
  const satzVon = (id) => SMART_KATALOG.find((e) => e.id === id).satz;
  it("la liste est complète : tout le catalogue, sauf « Zeig mir … » qui demande une réponse", () => {
    expect(SMART_KATALOG.filter((e) => e.art === ART.AUFTRAG).map((e) => e.id).filter((id) => !LISTE.some((x) => x.id === id))).toEqual(["dok-a3"]);
  });
  for (const [vor, zeichen] of FORMEN) it(`${vor} …${zeichen}`, () => {
    for (const { id, kopf, nach } of LISTE) {
      const q = `${vor} ${kopf}${nach}${zeichen}`, s = alsBefehl(q); expect(s && wie(s), q).toBe(wie(satzVon(id)));
      const a = kern(weg(s).b), b = kern(weg(q).b), c = kern(weg(satzVon(id)).b);
      expect(b, q).toEqual(a); expect(b && [b.titel, b.id, b.buero], q).toEqual(c && [c.titel, c.id, c.buero]);
    }
  });
});

/** Les gestes avec leurs vrais mots : [l'impératif, « reste + infinitif », ce qui suit]. */
const GESTEN = [
  ["Plane Max Muster morgen in Hanau ein", "Max Muster morgen in Hanau einplanen"], ["Plane Max Muster und Erika Beispiel morgen in Hanau ein", "Max Muster und Erika Beispiel morgen in Hanau einplanen"], ["Tausche Max Muster und Erika Beispiel am 28.12.2026", "Max Muster und Erika Beispiel am 28.12.2026 tauschen"],
  ["Fordere die Ist-Zeiten von Max Muster an", "die Ist-Zeiten von Max Muster anfordern"], ["Fordere die fehlenden Tankbelege an", "die fehlenden Tankbelege anfordern"], ["Mahne die fehlenden Leistungsnachweise an", "die fehlenden Leistungsnachweise anmahnen"],
  ["Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen, bis Montag", "der Verwaltung eine Aufgabe zuweisen", ": Vertrag prüfen, bis Montag"], ["Verschiebe die Aufgabe „Vertrag prüfen“ auf Freitag", "die Aufgabe „Vertrag prüfen“ auf Freitag verschieben"], ["Lehne die Aufgabe „Vertrag prüfen“ ab: keine Zeit", "die Aufgabe „Vertrag prüfen“ ablehnen", ": keine Zeit"],
  ["Frage die Lohnbuchhaltung: sind alle Zeiten da?", "die Lohnbuchhaltung fragen", ": sind alle Zeiten da?"], ["Weise Max Muster das Fahrzeug B-AB 123 zu", "Max Muster das Fahrzeug B-AB 123 zuweisen"], ["Mahne die Rückgabe von Max Muster an", "die Rückgabe von Max Muster anmahnen"],
  ["Informiere die Besatzung von Max Muster am Montag: Treffpunkt ist um 5 Uhr", "die Besatzung von Max Muster am Montag informieren", ": Treffpunkt ist um 5 Uhr"], ["Fordere das Protokoll von Erika Beispiel an", "das Protokoll von Erika Beispiel anfordern"], ["Fordere den Personalausweis von Max Muster an", "den Personalausweis von Max Muster anfordern"],
  ["Lege einen Werkstatt-Termin für B-AB 123 am 12.01.2027 um 8 Uhr an: Inspektion", "einen Werkstatt-Termin für B-AB 123 am 12.01.2027 um 8 Uhr anlegen", ": Inspektion"], ["Erfasse eine Abweichung zu Hanau: Absperrung fehlte", "eine Abweichung zu Hanau erfassen", ": Absperrung fehlte"],
  ["Trage eine Krankmeldung für Max Muster ein, von heute bis Montag", "eine Krankmeldung für Max Muster eintragen", ", von heute bis Montag"], ["Bestätige die Fahrt von Max Muster nach Hanau morgen", "die Fahrt von Max Muster nach Hanau morgen bestätigen"], ["Setze das Wochenziel für die Verwaltung: alles unterschrieben", "das Wochenziel für die Verwaltung setzen", ": alles unterschrieben"],
  ["Lege eine Maßnahme zu Hanau an: Kette anbringen", "eine Maßnahme zu Hanau anlegen", ": Kette anbringen"], ["Lege eine Schulung für Max Muster am Montag an: Erste Hilfe", "eine Schulung für Max Muster am Montag anlegen", ": Erste Hilfe"], ["Weise Max Muster die Pflichtunterweisungen zu", "Max Muster die Pflichtunterweisungen zuweisen"],
  ["Bereite die Ausgabe vor: 2 Helm für Max Muster in Hanau morgen", "die Ausgabe vorbereiten", ": 2 Helm für Max Muster in Hanau morgen"], ["Lege den Bedarf für Hanau an: 10 Helm, bis Freitag", "den Bedarf für Hanau anlegen", ": 10 Helm, bis Freitag"], ["Schreibe den Wochenbericht: Alles ruhig", "den Wochenbericht schreiben", ": Alles ruhig"], ["Lade Max Muster zur App ein", "Max Muster zur App einladen"],
  ["Kopiere die Woche 52 auf die Woche 53", "die Woche 52 auf die Woche 53 kopieren"], ["Suche Ersatz für Max Muster am Montag", "Ersatz für Max Muster am Montag suchen"], ["Erinnere Max Muster an die Bestätigung", "Max Muster an die Bestätigung erinnern"], ["Schicke Max Muster eine Nachricht: Treffpunkt Tor 2", "Max Muster eine Nachricht schicken", ": Treffpunkt Tor 2"],
  ["Erinnere mich morgen um 8 Uhr: Vertrag prüfen", "mich morgen um 8 Uhr erinnern", ": Vertrag prüfen"], ["Sage mir Bescheid, wenn der LN Hanau da ist", "mir Bescheid sagen", ", wenn der LN Hanau da ist"], ["Sage mir, sobald Max Muster bestätigt hat", "mir sagen", ", sobald Max Muster bestätigt hat"],
];
describe("jeder Auftrag mit seinen echten Worten", () => {
  for (const [vor, zeichen] of FORMEN) it(`${vor} … : dieselbe Karte wie der Befehl`, () => {
    for (const [befehl, kopf, nach = ""] of GESTEN) {
      const q = `${vor} ${kopf}${nach}${nach.startsWith(":") ? "" : zeichen}`, soll = weg(befehl).b, ist = weg(q).b;
      expect(soll, befehl).toBeTruthy(); expect(wie(alsBefehl(q)), q).toBe(wie(befehl)); expect(kern(ist), q).toEqual(kern(soll)); }
  });
});

describe("der Fehler, den C4-ABNAHME-3 gesehen hat", () => {
  const Q = ["Kannst du Max Muster morgen einplanen?", "Könntest du Max Muster morgen einplanen?", "Würdest du Max Muster morgen einplanen?", "Bitte Max Muster morgen einplanen.", "Wärst du so nett, Max Muster morgen einzuplanen?", "Bitte plane Max Muster morgen ein", "Plane bitte Max Muster morgen ein", "kannste max muster morgen einplanen"];
  it("ein Auftrag, in jeder Form derselbe ; nie « nicht sicher verstanden »", () => { for (const q of Q) { const { e, b } = weg(q); expect(b && b.titel, q).toBe(weg("Plane Max Muster morgen ein").b.titel); expect(e.frage, q).not.toBe("wissen:frage_nah"); } });
  it("die Karte zeigt den Tag auf Deutsch", async () => { const { handelnBefehl } = await import("../../../modules/assistent/handeln.js"); legen({ ...AN, "josan.handeln": "ein", "josan:handeln": "an" }); const b = await handelnBefehl(auftragAusSatz("Plane Max Muster morgen ein", { tueren, woerter: woerterDerWelt(WELT), jetzt: JETZT.toISOString() }), { tueren: {} }).catch(() => null); if (b && b.entwurf && b.entwurf.zeilen) expect(JSON.stringify(b.entwurf.zeilen)).toContain("25.12.2026"); else throw new Error("keine Karte"); });
  it("die Ursache: die Vorschläge verdeckten den Auftrag", () => { const { e, b } = weg(Q[0], { roh: true }); expect(e.frage).toBe("wissen:frage_nah"); expect(b).toBeFalsy(); });
  it("Schlüssel aus: nichts wird umgestellt", () => { legen(AN); delete KARTE["josan:zwilling_eins_1223"]; for (const q of Q) expect(alsBefehl(q), q).toBe(null); });
  it("der Schirm geht diesen Weg", () => { const a = fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8"); for (const s of ["alsBefehl(q), qs = qB || q", "nurFrage(qs) ? befehlStatt", "bueroBefehl(qs,", "satzDeutsch(qs, w0)", "if (qB && !befehl) return stellen(q,"]) expect(a, s).toContain(s); });
});

describe("eine Frage bleibt eine Frage, ein Nein bleibt ein Nein", () => {
  it("sagen, zeigen, erklären, prüfen ob", () => { for (const q of ["Kannst du mir sagen, wer morgen krank ist?", "Kannst du mir sagen wer morgen fehlt", "Könntest du mir zeigen, wer frei ist?", "Kannst du mir den Verlauf zeigen?", "Kannst du mir das erklären?", "Kannst du mir helfen?", "Kannst du prüfen, ob alle bestätigt haben?", "Bitte sag mir, wer fehlt?", "Wer kann morgen einplanen?", "Kann ich Max Muster morgen einplanen?", "Können wir morgen planen?", "Was kannst du planen?", "Kannst du planen?", "Bitte Max Muster", "Bitte um Rückruf"]) if (!q.startsWith("Bitte sag")) expect(alsBefehl(q), q).toBe(null); expect(weg("Bitte sag mir, wer fehlt?").b).toBeFalsy(); });
  it("krankmelden : für die genannte Person, nie für den, der spricht", () => {
    for (const [q, b] of [["Kannst du Max Muster krankmelden?", "Trag eine Krankmeldung für Max Muster ein"], ["Kannst du Max Muster ab morgen krank melden?", "Trag eine Krankmeldung für Max Muster ein, ab morgen"], ["Melde Max Muster krank", "Trag eine Krankmeldung für Max Muster ein"], ["Kannst du mich krank melden?", "Melde mich krank"]]) expect(alsBefehl(q), q).toBe(b);
    expect(weg("Kannst du Max Muster krankmelden?").b.buero.id).toBe("krank_eintragen"); expect(alsBefehl("Melde mich krank")).toBe(null);
  });
  it("der Auftrag am Satzende : kein « Meintest du », auch türkisch", () => { for (const q of ["Max Muster morgen einplanen", "Max Muster yarın planla"]) { const { e, b } = weg(q); expect(b && b.titel, q).toBe(weg("Plane Max Muster morgen ein").b.titel); expect(e.frage, q).not.toBe("wissen:frage_nah"); } expect(weg("Lässt sich Max Muster morgen einplanen?").b).toBeFalsy(); });
  it("etwas schicken lassen ist kein Auftrag", () => { for (const q of ["Kannst du mir den Plan schicken?", "Kannst du uns die Fahrerliste senden?"]) expect(alsBefehl(q), q).toBe(null); });
  it("verneint: nie ein Auftrag aus dieser Regel", () => { for (const q of ["Kannst du Max Muster morgen nicht einplanen?", "Bitte Max Muster nicht mehr einplanen", "Kannst du keine Nachricht schicken?"]) expect(alsBefehl(q), q).toBe(null); });
  it("ein Wort in Anführungszeichen und ein Name sind kein Verb", () => { expect(alsBefehl("Kannst du die Aufgabe „Vertrag prüfen“ ablehnen?")).toBe("Lehn die Aufgabe „Vertrag prüfen“ ab"); expect(alsBefehl("Kannst du Frau Planen anrufen?")).toBe(null); });
});

describe("die anderen Sprachen", () => {
  it("fr, en, tr, pl, ro : der Befehl, den Josan schon kennt", () => {
    for (const [q, s] of [["Peux-tu planifier Max Muster demain ?", "Planifie Max Muster demain"], ["Tu pourrais me rappeler demain à 8h : contrat", "Rappelle-moi demain à 8h : contrat"], ["Peux-tu me dire quand le LN Hanau arrive ?", "Dis-moi quand le LN Hanau arrive"],
      ["Can you please schedule Max Muster tomorrow?", "Schedule Max Muster tomorrow"], ["Could you let me know when the LN Hanau is in?", "Let me know when the LN Hanau is in"], ["Max Muster'i yarın planlar mısın?", "Max Muster'i yarın planla"], ["Eksik saatleri isteyebilir misin?", "Eksik saatleri iste"],
      ["Czy możesz zaplanować Max Muster jutro?", "Zaplanuj Max Muster jutro"], ["Poți să planifici Max Muster mâine?", "Planifică Max Muster mâine"]]) expect(alsBefehl(q), q).toBe(s);
    for (const q of ["Peux-tu me montrer qui est absent ?", "Peux-tu me dire qui est absent ?", "Can you show me who is free?", "Can you tell me who is free?", "Can you help?", "Bana yardım eder misin?", "Czy możesz mi pomóc?"]) expect(alsBefehl(q), q).toBe(null);
    for (const q of ["Peux-tu planifier Max Muster demain ?", "Can you please schedule Max Muster tomorrow?", "Czy możesz zaplanować Max Muster jutro?", "Poți să planifici Max Muster mâine?", "Max Muster yarın planlar mısın?"]) expect(weg(q).b && weg(q).b.titel, q).toMatch(/^Im Plan schreiben/);
  });
  it("les ordres du Lohn dits poliment (A5)", () => {
    expect(alsBefehl("Kannst du den Lohn von Max Muster freigeben?")).toBe("Gib den Lohn von Max Muster frei"); expect(alsBefehl("Könntest du bitte den Vorschuss von Max Muster genehmigen?")).toBe("Genehmige den Vorschuss von Max Muster");
    expect(alsBefehl("Kannst du Max Muster 50 Euro abziehen?")).toBe("Zieh Max Muster 50 Euro ab");
  });
});
