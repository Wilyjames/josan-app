// S2, 25.12.2026 — die letzten Knöpfe ohne Satz (Dokumente, Leistungsnachweise, Büro-Kondition, Nachrichten, Vorschläge, Anhänge) : der Satz, das « Ja », die Daten nachgelesen, dann zurück. Echte Türen, erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: { user: { id: "konto-1", email: "mia@example.test" } } } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js"); const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js"); const { klartext } = await import("../../modules/assistent/voll1224/klartext1225.js"); const { anAlle } = await import("../../lib/assistent/kolonneSatz1224.js");
const { LNW_VORLAGE_ID } = await import("../../lib/lnwVordruck.js"), { LNW_INFRAGO } = await import("../../lib/kunden.js"), { dokumentAblage } = await import("../../lib/dokument/ablage.js"), { gabaritFuerDokument } = await import("../../lib/dokument/gabarite.js"), { korrekturFelder } = await import("../../lib/dokument/korrektur.js");
await import("jspdf"); await import("jspdf-autotable");
const JETZT = new Date(), T = (n) => new Date(JETZT.getTime() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), DE = (n) => T(n).split("-").reverse().join("."), sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d)); const vorMo = (() => { let n = -7; while (new Date(`${T(n)}T12:00:00Z`).getUTCDay() !== 1) n -= 1; return n; })(), mo = T(vorMo), TAG = "KWx";
const pers = (name, f) => ({ n: name, name, funktion: f, tage: sieben(() => 1) });
const WOCHE = () => ({ tag: TAG, monday: mo, blocks: ["Hanau", "Testdorf BÜ"].map((t) => ({ titles: sieben(() => t), days: sieben(() => ({ uhrzeit: "06:00-14:00" })), pers: [pers("Max Muster", "SAKRA")] })) });
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }], kunden: [] }, weeks: [WOCHE()] } };
const K = (drole, name = "Mia Master") => ({ drole, person: { name } });
const karte = (satz, k) => { const s = klartext(satz, { welt: WELT, kontext: k, jetzt: JETZT }) || satz, b = bueroBefehl(s, { welt: WELT, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext: k, jetzt: JETZT, lesen: { rsPause: 0 } }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), grund = (b) => ((b && b.pruefungen) || []).at(-1)?.text || "";
const gut = async (satz, k) => { const b = await karte(satz, k); expect(b, satz).toBeTruthy(); expect(b.blockiert, `${satz}: ${grund(b)}`).toBe(false); const lauf = await auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" }); expect(lauf.ok, `${satz}: ${JSON.stringify(lauf.bericht)}`).toBe(true); return lauf; };
const weg = async (lauf, k = K("master")) => { const r = await rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: k.person.name } }); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); }, nichtMehr = async (satz, k, re) => { const b = await karte(satz, k); expect(b.blockiert, satz).toBe(true); expect(grund(b)).toMatch(re); };
const doks = () => MEM["state:dokumente"], dok = (i = 0) => doks()[i];
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; setVerlaufAkteur({ name: "Mia Master", drole: "master", email: "mia@example.test" }); MEM[`plan:${TAG}`] = WOCHE(); });
const ln = async (x = {}) => { const e = await dokumentAblage.entwurfAnlegen({ vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1", akte: "AKTE-1", baustelle: `${TAG}|0`, zeitraum: { von: mo, bis: T(vorMo + 6) }, felder: { baustelle: { wert: "Hanau", schicht: "plan", herkunft: "x" } }, tabellen: { blatt1: [["Muster, Max", 0], ["Muster, Max", 1], ["Beispiel, Erika", 1]].map(([n, t]) => ({ name: n, datumLang: DE(vorMo + t), von: "06:00", bis: "14:00", pause: "30" })) }, von: "Clara Muster" }); expect(e.refus, JSON.stringify(e.refus || {})).toBeFalsy(); MEM["state:dokumente"] = doks().map((d) => (d.id === e.dokument.id ? { ...d, lnNummer: "LN-104", ...x } : d)); };

it("Leistungsnachweis als Dokument : annehmen, zurück, Korrektur, Angabe, neue Fassung, abgelehnt, Archiv", async () => {
  const k = K("master"); await ln({ zustand: "zurück erhalten", rueckgabe: { dateiId: "f1", name: "blatt.pdf", am: `${mo}T10:00:00Z` } });
  let lauf = await gut("Nimm den Leistungsnachweis LN-104 an", k); expect(dok().entscheidungen.at(-1).art).toBe("angenommen"); await nichtMehr("Nimm den Leistungsnachweis LN-104 an", k, /schon angenommen/u); await weg(lauf); expect(dok().entscheidungen.at(-1).art).toBe("korrektur_angefordert");
  await gut("Verlang eine Korrektur am Leistungsnachweis LN-104: Pause fehlt", k); expect(dok().entscheidungen.at(-1).grund).toBe("Pause fehlt");
  await gut("Der Kunde hat den Leistungsnachweis LN-104 abgelehnt: falsche Zeiten", k); expect(dok().zustand).toBe("abgelehnt");
  lauf = await gut("Mach eine neue Fassung vom Leistungsnachweis LN-104: neue Zeiten", k); expect(doks().map((d) => d.version).sort()).toEqual([1, 2]); await weg(lauf); expect(doks().find((d) => d.version === 2).zustand).toBe("archiviert");
});
it("Angabe ändern und zurück ; verschicken fragt zuerst, was fehlt ; ins Archiv nur mit Grund und Recht", async () => {
  const k = K("master"); await ln(); const f = korrekturFelder(gabaritFuerDokument(dok())).find((x) => /^Einsatzort/u.test(x.label)); const lauf = await gut(`Ändere im Leistungsnachweis LN-104 „${f.label}“ auf 4711`, k); expect(dok().felder[f.feld].wert).toBe("4711"); await weg(lauf); expect((dok().felder[f.feld] || {}).wert ?? null).toBe(null);
  const z = () => dok().tabellen.blatt1.map((r) => (r.pause && r.pause.wert) || r.pause), l2 = await gut(`Ändere im Leistungsnachweis LN-104 bei Max Muster am ${DE(vorMo + 1)} die Pause auf 45 Minuten`, k); expect(z()).toEqual(["30", "45", "30"]); await weg(l2); expect(z()).toEqual(["30", "30", "30"]); await nichtMehr("Ändere im Leistungsnachweis LN-104 die Pause auf 45", k, /Welche Zeile/u);
  const s = await karte("Schick den Leistungsnachweis LN-104 an die Sakra", k); expect(s.titel || "").toMatch(/Sakra/u); await nichtMehr("Leg den Leistungsnachweis LN-104 ins Archiv", k, /Warum/u); const fremd = bueroBefehl("Leg den Leistungsnachweis LN-104 ins Archiv: doppelt", { welt: WELT, kontext: K("lnb"), jetzt: JETZT }); expect(!!(fremd && fremd.buero && fremd.buero.fremd) || !fremd).toBe(true);
  await gut("Leg den Leistungsnachweis LN-104 ins Archiv: doppelt angelegt", k); expect(dok().zustand).toBe("archiviert");
});
it("Angabe ändern ohne Nummer : die Person findet den Leistungsnachweis ; die neue Baustelle zählt nicht als Suchwort (Z0)", async () => {
  const k = K("master"); await ln(); const z = (f) => dok().tabellen.blatt1.map((r) => (r[f] && r[f].wert) || r[f]);
  const l = await gut(`Ändere im Leistungsnachweis bei Erika Beispiel am ${DE(vorMo + 1)} die Pause auf 45`, k); expect(z("pause")).toEqual(["30", "30", "45"]); await weg(l); expect(z("pause")).toEqual(["30", "30", "30"]);
  await gut(`Ändere im Leistungsnachweis bei Max Muster am ${DE(vorMo)} die Funktion auf SA`, k); expect(z("taetigkeit")[0]).toBe("C"); await nichtMehr(`Ändere im Leistungsnachweis bei Max Muster am ${DE(vorMo)} die Funktion auf Kapitän`, k, /Welche Funktion/u);
  await nichtMehr("Ändere im Leistungsnachweis die Pause auf Hanau", k, /Welcher Leistungsnachweis/u);
});
it("Dokument : Stand setzen und wegnehmen, neues Dokument anfordern", async () => {
  const k = K("master"); MEM["state:verwaltung"] = { maDokumente: [{ id: "d1", mitarbeiterId: "m1", dateiId: "fd1", fname: "vertrag.pdf", ablaufAm: T(10) }, { id: "d2", mitarbeiterId: "m2", dateiId: "fd2", fname: "ausweis.pdf", ablaufAm: T(12) }], dokumentTypen: [] }; const S = () => Object.values(MEM["state:dateien_status"] || {});
  let lauf = await gut("Setz das Dokument vertrag.pdf auf bearbeitet", k); expect(S().map((x) => x.status)).toEqual(["bearbeitet"]); await weg(lauf); expect(S()).toEqual([]);
  await gut("Setz das Dokument vertrag.pdf auf in Bearbeitung", k); lauf = await gut("Entferne den Bearbeitungsstand vom Dokument vertrag.pdf: falsch angeklickt", k); expect(S()).toEqual([]); await weg(lauf); expect(S().map((x) => x.status)).toEqual(["in_bearbeitung"]);
  await gut("Fordere von Max Muster den neuen Vertrag an, er läuft ab", k); const { notificationsRepository } = await import("../../modules/notifications/repository.js"); expect((await notificationsRepository.meldungenVomTyp(["unterlage_angefordert"])).map((x) => [x.an, x.id])).toEqual([["ma:m1", expect.stringContaining("unterlage-angefordert:")]]);
});
it("Büro-Kondition eintragen und zurück, mit und ohne eine frühere", async () => {
  const k = K("lohn"); MEM["state:buerokonfig"] = {}; const a = await gut("Setz die Büro-Kondition von Max Muster auf 2.400 Euro Fixgehalt", k); expect(MEM["state:buerokonfig"].m1).toMatchObject({ modus: "fix", fixgehalt: 2400 }); await weg(a, k); expect(MEM["state:buerokonfig"].m1).toBeUndefined();
  MEM["state:buerokonfig"] = { m1: { modus: "fix", fixgehalt: 2500, stundenMonat: 160, von: "x", ts: "2026-01-01" } }; const b = await gut("Setz die Büro-Kondition von Max Muster auf 120 Stunden im Monat", k); expect(MEM["state:buerokonfig"].m1).toMatchObject({ modus: "stunden", stundenMonat: 120 }); await weg(b, k); expect(MEM["state:buerokonfig"].m1).toMatchObject({ modus: "fix", fixgehalt: 2500, stundenMonat: 160 });
});
it("Büro-Kondition wegnehmen und zurück", async () => {
  const k = K("lohn"); MEM["state:buerokonfig"] = { m1: { modus: "fix", fixgehalt: 2500, stundenMonat: 160, von: "x", ts: "2026-01-01" } }; const lauf = await gut("Nimm die Büro-Kondition von Max Muster weg: arbeitet nicht mehr im Büro", k); expect(MEM["state:buerokonfig"].m1).toBeUndefined(); await weg(lauf, k); expect(MEM["state:buerokonfig"].m1).toMatchObject({ modus: "fix", fixgehalt: 2500, stundenMonat: 160 });
});
it("Nachrichten : Aufgabe abhaken, Erinnerung absagen, nur die eigene", async () => {
  const k = K("master"); MEM["state:dispomsgs"] = [{ id: "n1", from: "anna@example.test", fromName: "Anna", to: ["mia@example.test"], text: "Plan prüfen", ts: new Date(+JETZT - 6e4).toISOString(), aufgabe: { id: "a1", titel: "Plan prüfen", status: "offen" }, readBy: [] }, { id: "n2", from: "mia@example.test", fromId: "konto-1", fromName: "Mia", to: ["anna@example.test"], text: "Bus tanken", ts: JETZT.toISOString(), sichtbarAb: new Date(+JETZT + 864e5).toISOString(), readBy: [] }, { id: "n3", from: "anna@example.test", fromName: "Anna", to: ["mia@example.test"], text: "fremde Sache", ts: JETZT.toISOString(), sichtbarAb: new Date(+JETZT + 864e5).toISOString(), readBy: [] }];
  await gut("Die Aufgabe „Plan prüfen“ aus den Nachrichten ist erledigt", k); expect(MEM["state:dispomsgs"].find((m) => m.id === "n1").aufgabe.status).toBe("erledigt"); await nichtMehr("Sag die Erinnerung „fremde Sache“ ab", k, /Welche|keine/u); await gut("Sag die Erinnerung „Bus tanken“ ab", k); expect(MEM["state:dispomsgs"].map((m) => m.id).sort()).toEqual(["n1", "n3"]);
});
it("Vorschlag berichtigen und zurück ; Wirkung messen", async () => {
  const basis = { baustelle: "Hanau", problem: "teuer", verantwortlich: "Erika Beispiel", frist: T(20), kostenAktuell: 900, potenzialKosten: 300, potenzialErloes: 0, bereich: "fuhrpark", vertrauen: "mittel", verlauf: [] }; MEM["state:statistik_entscheidungen"] = { entscheidungen: [{ ...basis, id: "e1", massnahme: "Bus tauschen", status: "Vorgeschlagen" }, { ...basis, id: "e2", massnahme: "Lager räumen", status: "Umgesetzt" }] }; const e = (i) => MEM["state:statistik_entscheidungen"].entscheidungen[i];
  const lauf = await gut("Korrigier den Vorschlag „Bus tauschen“: Verantwortlich ist Max Muster, weil Erika im Urlaub ist", K("master")); expect(e(0).verantwortlich).toBe("Max Muster"); await weg(lauf); expect(e(0).verantwortlich).toBe("Erika Beispiel"); await gut("Die Maßnahme „Lager räumen“ hat 400 Euro gebracht", K("chefin")); expect(e(1).erreicht).toBe(400); await nichtMehr("Die Maßnahme „Lager räumen“ hat 500 Euro gebracht", K("chefin"), /Warum/u);
});
it("Anhang eines Berichts : nur wer ihn geschrieben hat ; er geht ins Archiv", async () => {
  MEM["state:koordination"] = { berichte: [{ id: "b1", titel: "Woche 51", abteilung: "fuhrpark", autor: "Mia Master", status: "neu", datum: T(-2), anlagen: [{ id: "x1", dateiId: "fx1", dateiName: "foto.pdf" }] }] }; await nichtMehr("Entferne den Anhang foto.pdf aus dem Bericht „Woche 51“", K("qm", "Otto Andere"), /Abteilung/u); await gut("Entferne den Anhang foto.pdf aus dem Bericht „Woche 51“", K("master")); expect(MEM["state:koordination"].berichte[0].anlagen[0].archiviert).toBe(true);
});
it("Gleiche Wörter, andere Sache : diese Sätze bleiben bei ihrem Auftrag", () => {
  const id = (s, d = "master") => { const b = bueroBefehl(s, { welt: WELT, kontext: K(d), jetzt: JETZT }); return b && b.buero ? b.buero.id : null; };
  expect(id("Fordere von Max Muster den Ausweis an")).toBe("dokument"); expect(id("Nimm den Leistungsnachweis von Hanau an")).toBe("ln_ja"); expect(id("Setz die Aufgabe Plan prüfen auf erledigt")).not.toBe("chat_aufgabe"); expect(id("Setz den Bericht „Woche 51“ auf gelesen")).not.toBe("datei_stand"); expect(id("Sag den Termin mit dem Kunden ab")).not.toBe("erinnerung_absagen");
  expect(anAlle("schreib alle an deren SiPo-Schein in 60 Tagen abläuft")).toBe(false); expect(klartext("frag mal max was die 130 euro waren", { welt: WELT, kontext: K("master"), jetzt: JETZT })).toMatch(/^Schick Max Muster eine Nachricht: Kannst du mir bitte sagen, was die 130 Euro waren\?$/u);
});
