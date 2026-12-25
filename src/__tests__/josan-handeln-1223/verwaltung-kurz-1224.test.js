// JOSAN · DIE KURZEN SÄTZE DER VERWALTUNG (A6, 24.12.2026) : die 44 Sätze, die bei der Prüfung von Z0 offen blieben, und eigene. Erst der Satz, dann
// der Auftrag mit Karte, « Ja » und Rückgängig, über die Türen der Schirme auf einem Speicher im Test. Erfundene Namen.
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

describe("der kurze Satz wird der ganze", () => {
  for (const [q, soll] of [
    ["sverre krank ab 28. bis 30., zettel kommt noch", "Melde Sverre Morgental krank von 28.12. bis 30.12.: Zettel kommt noch"],
    ["cleo hat sich krank gemeldet bis freitag", "Melde Cleo Musterfeld krank bis Freitag"],
    ["joris neue handynr 0170 5550123", "Ändere die Telefonnummer von Joris Fernbach: 0170 5550123"],
    ["Arvid ist umgezogen, neue Adresse ist Beispielweg 7 in Musterstadt.", "Ändere die Adresse von Arvid Brachfeld: Beispielweg 7 in Musterstadt"],
    ["dario hat neue stiefel 44 heut bekommen trag ein", "Trag die Ausgabe von Schutzausrüstung für Dario Beispiel heute ein: stiefel 44"],
    ["g25 enno neu gültig bis 12.11.29", "Trag bei Enno Sandmark den Nachweis G25 ein, gültig bis 12.11.29"],
    ["leg nen neuen an, Testo Neumann, fängt am 4.1. an als sipo", "Lege einen neuen Mitarbeiter an: Testo Neumann, Eintritt 4.1., Funktion SI"],
    ["Setz Alba auf die Erste-Hilfe-Schulung am 14. Januar.", "Lege eine Schulung für Alba Testmann an: Erste Hilfe, am 14. Januar"],
    ["erinner den piet an den krankenschein, der is immer noch net da", "Erinnere Piet Entwurf an die Krankmeldung vom Arzt"],
    ["cleo braucht hose gr 48 und handschuhe, bestell das", "Bestell Schutzausrüstung für Cleo Musterfeld: hose gr 48 und handschuhe"],
    ["Schick an alle draußen, dass das Büro am 4. Januar wieder auf hat.", "Schick an alle draußen: Das Büro hat am 4. Januar wieder auf"],
    ["Schreib allen, deren Führerscheinkontrolle fällig ist, dass sie den Schein mitbringen sollen.", "Schreib allen mit abgelaufenem Führerschein: Bitte den Schein mitbringen"],
    ["termin betriebsarzt arvid 11.1. um 9 rein", "Weise der Verwaltung eine Aufgabe zu: Termin beim Betriebsarzt für Arvid Brachfeld, 9 Uhr, bis 11.1."],
    ["kleb ne notiz an die akte linus: gespräch am 7.1. wegen zuspätkommen", "Weise der Verwaltung eine Aufgabe zu: Zu Linus Tannreich: Gespräch am 7.1. wegen zuspätkommen, bis 7.1."],
    ["Mach mir eine Aufgabe, dass ich nächste Woche die abgelaufenen SiPo-Ausweise abarbeite.", "Weise der Verwaltung eine Aufgabe zu: Die abgelaufenen SiPo-Ausweise abarbeiten, bis 01.01.2027"],
    ["pack den bruno montag auf testdorf", "Plane Bruno Probst-Probe Montag in Testdorf BÜ ein"],
    ["liste resturlaub alle als excel zieh ma", "Erstell eine Excel-Liste mit dem Resturlaub aller Mitarbeiter"],
    ["urlaub von bruno passt", "Genehmige den Urlaub von Bruno Probst-Probe"], ["alle urlaubsanträge im januar genehmigen", "Genehmige alle Urlaubsanträge im Januar"],
    ["urlaub dario ablehnen weil zu wenig leute da sind", "Lehne den Urlaub von Dario Beispiel ab: zu wenig leute da sind"], ["lehn den urlaub von dario ab, zu wenig leute", "Lehn den urlaub von dario ab: Zu wenig leute"],
    ["antrag von piet zurückgeben, datum fehlt", "Frag Piet Entwurf zum Antrag: datum fehlt"], ["beim urlaub von cleo nochmal nachfragen: vormittag oder ganzer tag", "Frag Cleo Musterfeld zum Urlaub: vormittag oder ganzer tag"],
    ["arvid braucht urlaub vom 11.1. bis 15.1.", "Trag Urlaub für Arvid Brachfeld ein, von 11.1. bis 15.1."],
  ]) it(q, () => expect(kurz(q)).toBe(soll));
  it("eine Frage, zwei Personen, ein fremdes Profil : nichts wird umgeschrieben", () => {
    for (const q of ["ist bruno krank", "wer hat urlaub", "bruno krank?", "bruno und dario krank ab morgen", "Hat Bruno Urlaub beantragt?", "Schick Bruno eine Nachricht: ich bin krank ab morgen"]) expect(kurz(q), q).toBe(null);
    expect(kurz("bruno krank ab morgen", P("fuhrpark"))).toBe(null); expect(kurz("bruno krank ab morgen", { drole: null })).toBe(null);
  });
  it("ein Tag ohne Monat ist der nächste ; ein Nebensatz wird ein Satz", () => {
    expect(tageMitMonat("ab 28. bis 3.", JETZT)).toBe("ab 28.12. bis 03.01."); expect(tageMitMonat("am 14. Januar", JETZT)).toBe("am 14. Januar"); expect(nebensatz("die Schule am Montag ausfällt")).toBe("Die Schule ausfällt am Montag");
  });
});

describe("Anträge jeder Art", () => {
  it("Tausch : wer entscheiden darf, genehmigt mit seinem « Ja » ; zurück heißt wieder in Prüfung", async () => {
    const b = await sag("genehmige den tausch von joris", C); expect(texte(b)).toContain("Du entscheidest: Mit „Ja“ genehmigst du den Tausch."); expect(b.blockiert).toBe(false);
    const l = await ja(b, C); const t = () => MEM["state:sonstige_antraege"].antraege.find((a) => a.id === "t1"); expect(t()).toMatchObject({ status: "genehmigt", bearbeitetVon: "chefin" }); await zurueck(l, C); expect(t().status).toBe("pruefung");
  });
  it("ohne das Recht wird nichts gelesen und nichts genehmigt : es geht an die, die entscheiden", async () => {
    KARTE["josan:relais"] = "an"; const b = await sag("genehmige den tausch von joris", V); expect(texte(b)).not.toMatch(/genehmigst du|2026-12-20/); expect(MEM["state:sonstige_antraege"].antraege[0].status).toBe("beantragt"); expect(texte(b)).toMatch(/Einsatzleit|nicht dein Profil|Dein Profil/);
  });
  it("Ablehnen braucht den Grund ; nachfragen lässt den Antrag offen", async () => {
    expect(halt(await sag("lehne den tausch von joris ab", C))).toContain("Es fehlt der Grund"); await ja(await sag("lehne den tausch von joris ab: keine Vertretung", C), C); expect(MEM["state:sonstige_antraege"].antraege[0]).toMatchObject({ status: "abgelehnt", bearbeitungNotiz: "Keine Vertretung" });
  });
  it("Nachfragen zum Tausch und zum Urlaub : die Person bekommt die Frage", async () => {
    await ja(await sag("Frag Joris zum Tausch: Mit wem willst du tauschen?", C), C); expect(MEM["state:sonstige_antraege"].antraege[0]).toMatchObject({ status: "rueckfrage", bearbeitungNotiz: "Mit wem willst du tauschen?" });
    const b = await sag("gib den urlaubsantrag von bruno zurück, das enddatum fehlt"); expect(texte(b)).toContain("Der Antrag ist damit nicht entschieden"); const l = await ja(b); const u = () => MEM["state:antraege"].find((a) => a.id === "u1"); expect(u()).toMatchObject({ status: "rueckfrage", grund: "Das enddatum fehlt" }); await zurueck(l); expect(u().status).toBe("eingereicht");
  });
  it("Gespräch, und « den Antrag von … » findet die richtige Art", async () => {
    await ja(await sag("genehmige das Gespräch mit Linus", C), C); expect(MEM["state:antraege"].find((a) => a.id === "g1").status).toBe("genehmigt");
    const b = await sag("genehmige den antrag von bruno", C); expect(texte(b)).toContain("Mit „Ja“ genehmigst du den Urlaub."); expect(texte(b)).toContain("11.01.2027");
  });
});

describe("Papiere und Schutzausrüstung", () => {
  it("Nachweis mit Datum, ohne Datei : sagt es, trägt ein, nimmt zurück ; ohne Jahr wird nicht geraten", async () => {
    const b = await sag("erste hilfe enno neu gültig bis 12.11.29"); expect(texte(b)).toContain("ohne Datei und noch nicht geprüft"); const l = await ja(b), D = () => MEM["state:verwaltung"].maDokumente.filter((d) => !d.deletedAt && d.mitarbeiterId === id("Enno")); expect(D()).toHaveLength(1); expect(D()[0]).toMatchObject({ typId: "t1", ablaufAm: "2029-11-12" }); await zurueck(l); expect(D()).toHaveLength(0);
    expect(halt(await sag("Trag bei Enno den Nachweis Erste Hilfe ein, gültig bis bald 5"))).toContain("das Datum mit Jahr"); expect(halt(await sag("Trag bei Enno den Nachweis Erste Hilfe ein, gültig bis 12.11.2029", P("einsatzleiter")))).toContain("Das macht die Verwaltung");
  });
  it("Bestellung : je Sache eine Zeile, mit Stand offen, und wieder weg", async () => {
    const l = await ja(await sag("cleo braucht hose gr 48 und handschuhe, bestell das")), B = () => MEM["state:verwaltung"].psaBestellungen.filter((b) => !b.deletedAt); expect(B().map((b) => [b.artikelName, b.menge, b.status, b.notiz])).toEqual([["Hose Größe 48", 1, "offen", "für Cleo Musterfeld"], ["Handschuhe", 1, "offen", "für Cleo Musterfeld"]]); await zurueck(l); expect(B()).toHaveLength(0);
  });
  it("Ausgabe : der Artikel aus dem Bestand, dann der Storno", async () => {
    const b = await sag("dario hat neue stiefel 44 heut bekommen trag ein"); expect(texte(b)).toContain("Stiefel 44"); const l = await ja(b); expect(rpcs.find(([n]) => n === "psa_ausgabe_anlegen")[1]).toMatchObject({ p_mitarbeiter_id: id("Dario"), p_artikel_name: "Stiefel 44", p_menge: 1, p_artikel_ref: "p1" }); expect(MEM["state:verwaltung"].psaArtikel[0].bestand).toBe(4); await zurueck(l); expect(rpcs.some(([n]) => n === "psa_ausgabe_stornieren")).toBe(true);
  });
  it("Krankmeldung vom Arzt : nur, wem sie fehlt", async () => {
    const b = await sag("erinner den piet an den krankenschein, der is immer noch net da"); expect(b.blockiert, texte(b)).toBe(false); expect(texte(b)).toContain("Krankmeldung vom Arzt"); expect(halt(await sag("erinner bruno an den krankenschein"))).toContain("fehlt keine Krankmeldung");
  });
  it("eine Gruppe : wer draußen ist, wessen Führerschein abgelaufen ist", async () => {
    const b = await sag("Schick an alle draußen, dass das Büro am 4. Januar wieder auf hat."); expect(texte(b)).toContain("Joris Fernbach"); expect(texte(b)).not.toContain("Bruno"); const c = await sag("Schreib allen, deren Führerscheinkontrolle fällig ist, dass sie den Schein mitbringen sollen."); expect(texte(c)).toContain("Dario Beispiel"); expect(texte(c)).not.toContain("Joris");
  });
  it("Bescheinigung : ein Text zum Kopieren, nichts geht raus ; Excel : eine Zeile je Person", async () => {
    const b = await sag("mach ne arbeitsbescheinigung für bruno fertig"), t = JSON.stringify(b.antwort); expect(t).toContain("Hiermit bestätigen wir, dass Bruno Probst-Probe seit dem 02.05.2020 bei uns beschäftigt ist"); expect(t).toContain("nichts verschickt");
    const e = await sag("liste resturlaub alle als excel zieh ma"); expect(e.auftrag.schritte[0].args.zeilen).toHaveLength(MA.length); expect(e.auftrag.schritte[0].porte).toBe("excelLaden");
  });
  it("ein Name, den niemand hat, bleibt im Auftrag stehen und die Karte bleibt zu (Z0, 25.12. : « Urlaub von elfe » nahm den Antrag eines anderen)", async () => {
    for (const q of ["Urlaub von elfe genehmigen", "urlaub von Elfe passt", "tausch von elfe ablehnen, zu wenig leute"]) expect(kurz(q), q).toMatch(/von elfe/i);
    expect(kurz("urlaub von nächster woche genehmigen")).not.toMatch(/von nächster/i); expect(halt(await sag("Urlaub von elfe genehmigen"))).toContain("elfe");
  });
});
describe("die gesagte Dauer (Z0, 25.12.2026 : « krank ab heute drei Tage » trug nur einen Tag ein)", () => {
  const zeit = async (q, k) => { const b = await sag(q, k); return b && b.auftrag && b.auftrag.schritte ? b.auftrag.schritte.map((s) => `${s.args.typ} ${s.args.name || (s.args.faelle || [{}])[0].name} ${s.args.ab} ${s.args.bis} ${s.args.notiz || "-"}`)[0] : b && b.pruefungen ? `HALT ${b.pruefungen.at(-1).text}` : String(b); };
  for (const [q, soll] of [
    ["dario krank ab heute drei tage mach rein", "krank Dario Beispiel 2026-12-24 2026-12-26 -"],
    ["Trag Dario drei Tage krank ein ab Montag", "krank Dario Beispiel 2026-12-28 2026-12-30 -"],
    ["Melde Dario ab morgen für 5 Tage krank", "krank Dario Beispiel 2026-12-25 2026-12-29 -"],
    ["dario ist ab heute eine woche krank", "krank Dario Beispiel 2026-12-24 2026-12-30 -"],
    ["dario krank ab 28. zwei wochen, zettel kommt noch", "krank Dario Beispiel 2026-12-28 2027-01-10 Zettel kommt noch"],
    ["dario krank ab 28. bis 29., drei tage waren falsch", "krank Dario Beispiel 2026-12-28 2026-12-29"],
    ["Melde Dario heute krank", "krank Dario Beispiel 2026-12-24 2026-12-24 -"],
    ["Trag für Dario Urlaub ein ab 11.01., zwei Wochen", "urlaub Dario Beispiel 2027-01-11 2027-01-24 -"],
    ["Trag Dario ab 04.01. zehn Tage krank ein", "krank Dario Beispiel 2027-01-04 2027-01-13 -"],
  ]) for (const k of [V, C]) it(`${k.drole} : ${q}`, async () => { expect(await zeit(q, k)).toContain(soll); });
  it("« in drei Tagen », « seit zwei Wochen » sind keine Dauer", async () => { const { dauerImSatz } = await import("../../modules/assistent/voll1224/personalHilfe.js"); for (const s of ["krank in drei Tagen", "seit zwei Wochen krank", "alle zwei Wochen", "drei Leute krank"]) expect(dauerImSatz(s), s).toBe(null); expect(dauerImSatz("krank 1 Woche").wort).toBe("1 Woche"); });
});
describe("Z0, 25.12.2026 : durch den ganzen Weg von Wily", () => {
  const weg = (q, k) => unterwegs(q, { welt: WELT, kontext: k, faden: [], jetzt: JETZT, ordre: (s) => !!bueroBefehl(s, { welt: WELT, kontext: k, jetzt: JETZT }) }) || {};
  for (const k of [V, C]) it(k.drole, () => {
    expect(JSON.stringify(weg("wer hat heute Geburtstag oder diese Woche, ich muss Karte machen", k))).toContain("Wer hat diese Woche Geburtstag?");
    expect(JSON.stringify(weg("hat jemand geschrieben krank seit mittag", k))).toContain("seit 12:00 Uhr eingegangen");
    expect(JSON.stringify(weg("an alle wo g25 fehlt schreiben und mir aufgabe montag nachfragen", k))).toContain("nicht verschickt");
    expect(JSON.stringify(weg("dario krank ab heute drei tage mach rein", k))).toMatch(/Melde Dario Beispiel krank (?:ab heute für drei Tage|vom 24\.12\.2026 bis 26\.12\.2026)/u);
  });
});
describe("Z0, 25.12.2026, zweite Prüfung : der Name, das Thema und der Tag sind schon gesagt", () => {
  const karte = async (q) => { const b = await sag(q); return b ? JSON.stringify([b.blockiert, b.entwurf]) : satzVon(q, V); };
  for (const [q, ...teile] of [
    ["Leg bitte einen neuen Mitarbeiter an: Max Neuprobe, Beginn vierter Januar.", "Max Neuprobe", "04.01.2027"],
    ["Mach eine neue Akte für Bernd Neuling", "Bernd Neuling"],
    ["Trag für Enno am elften Januar die Erste-Hilfe-Schulung ein.", "Enno Sandmark", '"Erste Hilfe"', "11.01.2027"],
    ["trag enno am 11.01. brandschutzschulung ein", "Enno Sandmark", "Brandschutz", "11.01.2027"],
    ["dario fängt erst am elften januar an", "Dario Beispiel", "Eintritt neu", "11.01.2027"],
  ]) it(q, async () => { const k = await karte(q); expect(k.startsWith("[false")).toBe(true); for (const t of teile) expect(k).toContain(t); });
  it("ohne Thema wird gefragt ; ohne Namen wird gefragt ; der offene Urlaub ist eine Frage", async () => { expect(await karte("Trag für Enno am 11.01. eine Schulung ein")).toContain("fehlt"); expect(satzVon("welche urlaub ich noch nicht geantwortet", V)).toMatch(/^(?:⇢\S+ )?Welche Urlaubsanträge sind offen\??$/u); expect(personalOrdre("dario fängt um 6 uhr am 11.01. an", { welt: WELT, kontext: V, jetzt: JETZT })).toBe(null); });
});
