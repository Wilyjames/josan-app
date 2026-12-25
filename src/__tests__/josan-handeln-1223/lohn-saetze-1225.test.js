// JOSAN · LOHN, ZEITEN UND VORSCHUSS FREI GESAGT (A6, 25.12.2026 ; WILY-ALLE-AUFTRAEGE-1225) : jeder Satz landet beim richtigen Auftrag, kein Nein wird ein Ja. Erfundene Namen.
import { it, describe, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = [];
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: name === "psa_ausgabe_anlegen" ? { id: `a${rpcs.length}`, artikel_ref: args.p_artikel_ref } : { neu: true, artikel_ref: null }, error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { packWeek } = await import("../../lib/woche.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { personalOrdre, nebensatz, tageMitMonat } = await import("../../modules/assistent/personalOrdre1224.js");
const { unterwegs } = await import("../../modules/assistent/unterwegs.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");

const NAMEN = ["Sverre Morgental", "Joris Fernbach", "Bruno Probst-Probe", "Dario Beispiel", "Enno Sandmark", "Alba Testmann", "Piet Entwurf", "Arvid Brachfeld", "Cleo Musterfeld", "Linus Tannreich"];
const MA = NAMEN.map((name, i) => ({ id: `m${i}`, name, eintritt: "2020-05-02", vertrag: "vollzeit_168", tel: "0170 1000000" })), id = (n) => (MA.find((m) => m.name.startsWith(n)) || {}).id;
const t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WOCHE = { tag: "28.12-03.01.27", monday: "2026-12-28", blocks: [{ titles: t7((d) => (d < 2 ? "Testdorf BÜ" : "")), days: t7((d) => (d < 2 ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: [{ perDay: t7((d) => (d < 2 ? { gemeldet: "Joris Fernbach", maId: id("Joris"), funktion: "SI" } : {})) }] }] };
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [WOCHE] } }, JETZT = new Date("2026-12-24T09:00:00Z");
const P = (drole) => ({ drole, person: { name: "Vera Büro" } }), V = P("verwaltung"), C = P("chefin");
const kurz = (q, k = V) => personalOrdre(q, { welt: WELT, kontext: k, jetzt: JETZT });
const satzVon = (q, k) => { const u = unterwegs(q, { welt: WELT, kontext: k, faden: [], jetzt: JETZT, ordre: (s) => !!bueroBefehl(s, { welt: WELT, kontext: k, jetzt: JETZT }) }); return u && u.satz ? u.satz : q; };
const sag = async (q, k = V) => { setVerlaufAkteur({ name: k.person.name, drole: k.drole }); const b = bueroBefehl(satzVon(q, k), { welt: WELT, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: k, jetzt: JETZT }) : b; };
const T = () => mitBueroTueren({ sende: async (n) => { glocken.push(n); return {}; }, gehZu: () => {} });
const akteur = (k) => ({ name: k.person.name, rolle: k.drole }), ja = (b, k = V) => auftragAusfuehren(b.auftrag, { akteur: akteur(k), tueren: T(), speicher: null, frage: "x" }), zurueck = (l, k = V) => rueckgaengigAusfuehren(l, { akteur: akteur(k), tueren: T() });
const halt = (b) => { expect(b.blockiert, JSON.stringify(b.pruefungen)).toBe(true); return b.pruefungen.at(-1).text; }, texte = (b) => JSON.stringify([b.entwurf, b.pruefungen, b.auftrag]);
const A = (i, typ, n, von, bis, mehr = {}) => ({ id: i, typ, name: NAMEN.find((x) => x.startsWith(n)), maId: id(n), von, bis, status: "eingereicht", erstellt: "2026-12-20T08:00:00Z", ...mehr }), S = (i, typ, n, mehr = {}) => ({ id: i, typ, mitarbeiterId: id(n), name: NAMEN.find((x) => x.startsWith(n)), status: "beantragt", createdAt: "2026-12-20T08:00:00Z", updatedAt: "2026-12-20T08:00:00Z", ...mehr });
const TYPEN = [{ id: "t1", name: "Erste Hilfe", kategorie: "qualifikation" }, { id: "t2", name: "G25", kategorie: "medizinisch" }, { id: "t3", name: "Führerschein", kategorie: "qualifikation", warnungTage: [30] }];
let glocken;
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); schalterLeserSetzen(() => KARTE); rpcs.length = 0; glocken = [];
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein", "psa:ausgabe_signatur_1130": "an", "psa:ausgabe_storno_bestand_1201": "an" });
  await sSet("app:stammdaten", { mitarbeiter: MA, kunden: [] }); await sSet("state:msgs", []); await sSet("plan:index", [WOCHE.tag]); await sSet(`plan:week:${WOCHE.tag}`, packWeek(WOCHE));
  await sSet("state:antraege", [A("u1", "urlaub", "Bruno", "2027-01-11", "2027-01-12"), A("k1", "krank", "Piet", "2026-12-14", "2026-12-18", { status: "genehmigt" }), A("g1", "gespraech", "Linus", null, null, { detail: "bitte reden" })]);
  await sSet("state:sonstige_antraege", { antraege: [S("t1", "tausch", "Joris"), S("v1", "vorschuss", "Enno", { betrag: 300 })], checkins: [] });
  await sSet("state:verwaltung", { dokumentTypen: TYPEN, maDokumente: [{ id: "d1", mitarbeiterId: id("Dario"), typId: "t3", ablaufAm: "2026-12-01" }], schulungen: [], urlaubKonto: {}, psaArtikel: [{ id: "p1", name: "Stiefel", groesse: "44", bestand: 5 }], psaBestellungen: [], kostenPositionen: [] });
  vi.restoreAllMocks(); vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { glocken.push(n); return n; });
});


const { zweiBitten } = await import("../../modules/assistent/voll1224/zweiAuftraege1225.js");
const weg = (q, k = P("lohn")) => { const o = { welt: WELT, kontext: k, jetzt: JETZT }, u = unterwegs(q, { ...o, faden: [], ordre: (x) => !!bueroBefehl(x, o), karte: (x) => { const y = bueroBefehl(x, o); return y && y.buero && y.buero.id; } }), s = u && u.satz ? u.satz : q, b = u && u.f ? null : bueroBefehl(s, o); return { s, f: u && u.f, id: (b && b.buero && b.buero.id) || null }; };
const WEISEN = {
  "stundensatz": ["joris kriegt ab januar 18 euro 50", "setz joris auf 18,50 ab 01.01.2027", "joris bekommt jetzt 18 euro die stunde", "stundenlohn joris auf 19 euro ab februar", "neuer satz für joris: 18 euro ab 1.1.", "heb den lohn von joris auf 18,50 an", "mach joris 18,50 stundensatz ab ersten januar", "joris verdient ab januar 19 euro", "der joris soll ab januar 18 euro kriegen", "erhöh joris um einen euro ab januar", "stundenlon joris auf 19 euro ab februar"],
  "lohn-freigeben": ["gib den lohn von joris für november frei", "lohn joris november frei", "joris november kann raus, lohn freigeben", "lohn von joris november passt, gib frei", "mach den novemberlohn von joris frei", "november von joris freigeben bitte", "joris sein lohn für november ist geprüft, freigeben", "den lohn joris freigeben", "freigabe lohn joris november", "november joris ok, kannst freigeben", "lohn joris novenber freigeben"],
  "lohn-freigabe-weg": ["nimm die lohnfreigabe von joris für november zurück", "lohn joris november wieder sperren", "freigabe von joris november zurücknehmen", "joris november doch nicht freigeben, zurück", "lohnfreigabe joris november rückgängig", "die freigabe von joris war falsch, november wieder auf", "mach die lohnfreigabe von joris november wieder weg", "zieh die freigabe november von joris zurück"],
  "vorschuss-neu": ["trag vorschuss für joris ein, 200 euro", "joris braucht 200 euro vorschuss", "joris will vorschuss 200", "vorschuss joris 200 euro", "200 euro vorschuss für joris eintragen", "leg für joris einen vorschuss an über 200 euro", "joris hat um 200 euro vorschuss gebeten", "joris möcht zweihundert euro im voraus", "schreib joris 200 vorschuss auf", "joris kriegt 200 vorab", "joris möcht zweihundert euro im voraus", "zweihundert euro vorschuss für joris", "gib joris bar 150 vorschuss, trags ein"],
  "vorschuss-ja": ["genehmige den vorschuss von enno", "vorschuss enno ok", "vorschuss von enno geht klar", "enno kann den vorschuss haben", "der vorschuss für enno ist genehmigt", "ja zum vorschuss von enno", "gib den vorschuss von enno frei", "vorschuss enno freigeben", "enno sein vorschuss passt", "bewillige enno den vorschuss", "genemige den vorschuss von enno"],
  "vorschuss-nein": ["lehn den vorschuss von enno ab: schon einer offen", "vorschuss enno nein, schon einer offen", "enno kriegt keinen vorschuss, schon einer offen", "vorschuss von enno ablehnen weil schon einer offen", "kein vorschuss für enno, hat noch schulden", "den vorschuss von enno kann ich nicht geben, zu hoch", "sag enno nein zum vorschuss, zu hoch", "vorschuss enno geht nicht: zu hoch"],
  "vorschuss-weg": ["lösch den vorschuss von enno: doppelt", "vorschuss enno löschen, doppelt", "der vorschuss von enno ist doppelt, weg damit", "nimm den vorschuss von enno raus, doppelt eingetragen", "vorschuss von enno stornieren: doppelt", "streich den vorschuss von enno, war ein versehen", "entfern enno seinen vorschuss, doppelt", "mach den doppelten vorschuss von enno weg"],
  "vorschuss-abzug": ["zieh den vorschuss von enno vom lohn ab", "vorschuss enno abziehen", "vorschuss enno diesen monat einbehalten", "enno sein vorschuss geht vom lohn runter", "den vorschuss von enno mit dem lohn verrechnen", "behalt bei enno den vorschuss ein", "vorschuss von enno jetzt abziehn"],
  "abzug-weg": ["nimm den abzug von enno zurück", "abzug vorschuss enno zurücknehmen", "vorschuss von enno doch nicht abziehen", "der abzug bei enno war falsch, zurück", "abzug bei enno rückgängig machen", "enno den abzug wieder gutschreiben"],
  "azk-korrektur": ["korrigier das zeitkonto von joris um plus 3 stunden: nachtrag", "joris 3 stunden aufs zeitkonto, nachtrag november", "schreib joris 3 stunden gut: nachtrag november", "zeitkonto joris plus 3, nachtrag", "zieh joris 2 stunden vom zeitkonto ab: falsch gebucht", "azk joris minus 2 stunden, falsch gebucht", "joris zeitkonto 3 stunden rauf wegen nachtrag", "stundenkonto joris um 3 stunden erhöhen: nachtrag", "joris 3 überstunden gutschreiben, nachtrag", "arbeitszeitkonto von joris korrigieren plus 3 std nachtrag", "kannst du joris 3 stunden aufs zeitkonto schreiben, nachtrag", "azk joris minus 2 std doppelt gebucht im november"],
  "azk-auszahlen": ["zahl joris die überstunden aus", "überstunden joris auszahlen", "joris will seine überstunden ausgezahlt", "überstunden von joris im dezember auszahlen", "zahl die plusstunden von joris aus", "joris überstunden auszahlung dezember", "mach bei joris die überstunden zu geld", "überstundn joris auszahlen"],
  "azk-vortragen": ["trag die überstunden von joris vor", "überstunden joris vortragen", "überstunden von joris ins nächste monat mitnehmen", "joris seine überstunden stehen lassen, vortragen", "nimm joris überstunden mit in den januar", "überstunden joris in den januar übertragen"],
  "azk-regler": ["stell den azk-abbau auf monatsende", "azk abbau monatsende", "überstundenabbau am monatsende einstellen", "arbeitszeitkonto abbau auf monatsende stellen"],
  "ist-aendern": ["setz joris am 23.12. von 7 bis 16 uhr", "joris war gestern von 7 bis 16 uhr da", "joris hat gestern 7 bis 16 uhr gearbeitet, änder das", "arbeitszeit joris gestern 7 bis 16", "korrigier joris gestern auf 7 bis 16 uhr", "joris gestern 7-16", "joris hat am 23.12. bis 16 uhr gemacht, nicht 15", "zeit von joris am 23.12. ändern: 7 bis 16 uhr", "jestan war joris von 7 bis 16 uhr da"],
  "ist-frei": ["gib die stunden von joris am 23.12. frei", "stunden joris gestern freigeben", "stunden von joris gestern passen", "joris gestern stunden ok, freigeben", "arbeitszeit joris gestern freigeben", "zeiten von joris vom 23.12. sind richtig, gib frei"],
  "zeiten-freigeben": ["gib die stunden der kw 52 frei", "stunden kw 52 freigeben", "alle stunden diese woche freigeben", "gib die ganze woche 52 frei, stunden", "zeiten der woche 52 sind ok, freigeben", "stunden dieser woche passen alle, gib frei"],
  "ist": ["fordere die ist-zeiten der kw 52 an", "ist zeiten kw 52 anfordern", "frag die zeiten von der kw 52 an", "hol dir die fehlenden zeiten der woche 52", "erinner alle an ihre zeiten kw 52", "forder ma de zeiten von kw 52 an"],
  "stunden-abrechnen": ["rechne für joris gestern 6 stunden ab: früher gegangen", "joris gestern nur 6 stunden abrechnen, früher gegangen", "joris kriegt gestern nur 6 stunden, ist früher gegangen", "bezahl joris gestern 6 stunden: früher gegangen", "bei joris gestern 6 statt 8 stunden abrechnen, früher gegangen", "für gestern bei joris 6 stunden rechnen, früher heim"],
  "abrechnung-weg": ["nimm die abgerechneten stunden von joris gestern zurück", "abgerechnete stunden joris gestern zurücknehmen", "joris gestern doch wieder die normalen stunden", "die 6 stunden bei joris gestern wieder rückgängig"],
  "zeit-notiz": ["notier zur arbeitszeit von joris gestern: 30 minuten länger", "notiz zur arbeitszeit joris gestern: 30 minuten länger", "schreib bei joris gestern zur zeit dazu: 30 minuten länger", "vermerk zur arbeitszeit von joris gestern 30 minuten länger"],
  "klaerung-neu": ["eröffne eine klärung für joris am 23.12.: stunden unklar", "klärung joris gestern, stunden unklar", "die stunden von joris gestern stimmen nicht, klärung aufmachen", "mach einen klärungsfall für joris gestern: stunden unklar", "joris gestern in die klärung, stunden unklar", "leg klärung an joris 23.12. stunden unklar", "klerung joris gestern stunden unklar"],
  "klaerung-geklaert": ["die klärung von joris ist geklärt: plan gilt", "klärung joris erledigt, plan gilt", "joris klärung abschließen: plan gilt", "klärung joris: plan gilt", "bei joris ist es geklärt, plan gilt", "entscheide die klärung von joris: ist gilt"],
  "klaerung-fragen": ["frag joris zur klärung: warst du bis 16 uhr da?", "frag joris wegen der klärung wie lange er da war", "klärung joris, frag ihn: warst du bis 16 uhr da", "schreib joris zur klärung: wann bist du gegangen?", "schreib joris zur klärung: wann bist du gegangen?"],
  "klaerung-verwerfen": ["verwirf die klärung von joris: hat sich erledigt", "klärung joris verwerfen, hat sich erledigt", "klärung joris löschen, war falsch", "die klärung von joris brauchen wir nicht mehr, weg", "streich die klärung von joris: doppelt"],
  "sonderfall-neu": ["trag für joris am 22.12. einen sonderfall ein: sturm", "sonderfall joris gestern sturm", "sonderfall für joris gestern: sturm", "joris gestern sonderfall, sturm", "leg für joris gestern einen sonderfall an wegen sturm"],
  "sonderfall-weg": ["heb den sonderfall von joris am 22.12. auf", "sonderfall joris gestern löschen", "sonderfall joris gestern wieder weg", "nimm den sonderfall bei joris gestern raus"],
  "lohn-monat-auf": ["öffne den november wieder: stunden falsch", "monat november wieder öffnen, stunden falsch", "november im lohn nochmal aufmachen: stunden falsch", "lohn november wieder auf, stunden falsch", "den lohnmonat november entsperren: stunden falsch"],
  "monat-abschluss": ["schließ den november ab", "lohnmonat november abschließen", "november ist fertig, abschließen", "lohn november zumachen", "mach den november zu im lohn", "monatsabschluss november", "mach ma den november dicht"],
  "datev-datei": ["erstell die datev-datei für november", "datev november", "datev export november", "mach mir die datev für november", "ich brauch die datev datei vom november", "datev datei november bitte", "gib mir den export für den steuerberater november", "mach ma die datev für letzten monat"],
  "nachweise-monat": ["erstell die nachweise für november", "stundennachweise november erstellen", "mach die stundennachweise für november", "stundenzettel november für alle erstellen"],
  "lohnabrechnung-da": ["sag joris, dass die lohnabrechnung da ist", "sag joris die abrechnung ist da", "lohnzettel von joris ist da, sag ihm bescheid", "gib joris bescheid lohnabrechnung ist fertig", "abrechnung joris ist da, schreib ihm das"],
  "bs_rein": ["trag büro-stunden für cleo am 23.12. ein: 8 bis 16 uhr", "cleo war gestern im büro von 8 bis 16 uhr", "bürostunden cleo gestern 8 bis 16", "cleo büro gestern 8-16 uhr eintragen", "cleo hat gestern 8 bis 16 uhr im büro gearbeitet"],
  "bs_weg": ["cleo büro gestern raus, doppelt"],
  "bs_monat_zu": ["schließ den büro-monat november", "büro november abschließen", "büromonat november zumachen", "bürostunden november abschließen"],
  "bs_monat_auf": ["öffne den büro-monat november wieder: stunden fehlen", "büromonat november wieder öffnen, stunden fehlen", "büro november nochmal aufmachen: stunden fehlen"],
  "buero_kondition": ["setz die büro-kondition von cleo auf 120 stunden im monat", "cleo büro 120 stunden im monat", "bürokondition cleo 120 stunden", "cleo soll 120 stunden im monat im büro machen", "büro cleo soll 120 stunden pro monat"],
  "wochenstunden": ["setz die wochenstunden von cleo auf 30", "cleo arbeitet ab januar 30 stunden die woche", "wochenstunden cleo 30", "cleo geht auf 30 stunden pro woche", "cleo nur noch 30 stunden in der woche"],
  "person_pnr": ["trag bei cleo die personalnummer 4711 ein", "personalnummer cleo 4711", "cleo hat die personalnummer 4711", "cleo personalnummer ist 4711", "pnr von cleo: 4711"],
  "vma-regel": ["stell die verpflegung auf 14 euro", "verpflegung auf 14 euro setzen", "vma 14 euro", "verpflegungsgeld jetzt 14 euro", "spesen auf 14 euro stellen"],
  "lohn-regel": ["zähl im lohn alle geplanten schichten", "im lohn sollen alle geplanten schichten zählen", "lohn soll nur bestätigte schichten zählen", "nur bestätigte schichten bezahlen"],
};
describe("jede Art zu sprechen führt zum richtigen Auftrag", () => { for (const [id, l] of Object.entries(WEISEN)) it(`${id} : ${l.length} Sätze`, () => { expect(l.filter((q) => weg(q).id !== id)).toEqual([]); }); });
describe("ein Nein bleibt ein Nein, ein anderer Tag bleibt ein anderer Tag", () => {
  it.each(["zahl joris den vorschuss nicht aus", "lohn joris november nicht freigeben", "den november nicht abschließen", "gib den vorschuss von enno nicht frei"])("%s : keine Karte", (q) => { const r = weg(q); expect(r.id).toBe(null); expect(r.f).toBeTruthy(); });
  it.each(["plane joris am 28.12. von 7 bis 16 uhr", "sag joris er soll gestern 8 stunden aufschreiben", "joris hat keinen vorschuss bekommen", "die abrechnung von joris stimmt nicht", "schließ die planung im november", "wie viele überstunden hat joris", "gib joris november frei"])("%s : kein Auftrag des Lohns", (q) => { expect(Object.keys(WEISEN)).not.toContain(weg(q).id); });
});
describe("die zwei Sätze der Prüfung 176B", () => {
  it("« jetzt » gehört nicht zur Straße", () => expect(weg("alba umgezogen, jetzt probeweg 7 in musterstadt", V).s).toMatch(/^Ändere? die Adresse von Alba Testmann auf Probeweg 7, Musterstadt$/u));
  it("zwei Papiere, zwei Antworten", () => expect(zweiBitten("wer hat kein g25 und wer hat kein führerschein", { kontext: V, welt: WELT, jetzt: JETZT }).map((x) => x.satz)).toEqual(["Wem fehlt der Nachweis G25?", "Wem fehlt der Nachweis Führerschein?"]));
});
