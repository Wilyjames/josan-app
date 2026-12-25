// S2 24.12 — Zugänge, Kunden, Sätze des Büros, gutschreiben, und das Nein nur vom Recht. Echte Türen, erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const RUFE = []; vi.mock("../../lib/adminTuer.js", async (o) => ({ ...(await o()), zugangAktivSetzen: async (a) => { RUFE.push(["aktiv", a.aktiv]); }, zugangRollenSetzen: async (a) => { RUFE.push(["rollen", a.droles.join()]); }, zugangLoeschen: async (a) => { RUFE.push(["weg", a.userId]); } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { bueroSatz, nichtHier, gutSchreiben, mirZeigen } = await import("../../modules/assistent/voll1224/bueroSaetze.js");
const { unterwegs } = await import("../../modules/assistent/unterwegs.js");
const { refusEhrlich, themaGenannt } = await import("../../lib/assistent/refusRecht1224.js");

const { LNW_TYPEN } = await import("../../lib/kunden.js"); const JETZT = new Date("2026-12-24T11:00:00Z"), MA = [{ id: "m1", name: "Max Muster", email: "max@example.invalid" }, { id: "m2", name: "Erika Beispiel", email: "erika@example.invalid" }];
const SD = () => ({ mitarbeiter: MA, kunden: ["Muster Bau GmbH"], kundenStammdaten: [{ name: "Muster Bau GmbH", lnwTyp: LNW_TYPEN[0] }] }), WELT = { wissen: {}, file: {}, data: { stammdaten: SD(), weeks: [] } };
const K = (drole = "master") => ({ drole, person: { name: "Eva Probe" } }), KONTEN = () => [{ id: "k1", email: "max@example.invalid", mitarbeiter_id: "m1", drole: "einsatzleiter", droles: ["einsatzleiter"], aktiv: true, confirmed: true }];
const karte = (satz, drole = "master") => { const kontext = K(drole), b = bueroBefehl(satz, { welt: WELT, kontext, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: WELT, kontext, jetzt: JETZT, lesen: { konten: async () => KONTEN() } }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), ja = (b, d = "master") => auftragAusfuehren(b.auftrag, { akteur: { name: "Eva Probe", rolle: d }, tueren: Tu(), speicher: null, frage: "x" }), zurueck = (l) => rueckgaengigAusfuehren(l, { tueren: Tu(), akteur: { name: "Eva Probe" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || "", id = (b) => b && b.buero && b.buero.id, gut = (b) => expect(b.blockiert, grund(b)).toBe(false), lief = (l) => expect(l.ok, JSON.stringify(l.bericht)).toBe(true);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); RUFE.length = 0; for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); MEM["app:stammdaten"] = SD(); });

it("Zugang : sperren, öffnen, Rolle, Passwort, löschen ; nur der Administrator", async () => {
  for (const [s, g] of [["Sperr den Zugang von Max Muster", "konto_sperren"], ["Gib Max Muster die Rolle Fuhrpark", "konto_rolle"], ["max ist jetzt der neue einsatzleiter", "konto_rolle"], ["Setz das Passwort von Max Muster zurück", "konto_passwort"], ["Lösch das Konto von Max Muster", "konto_loeschen"]]) expect(id(await karte(s)), s).toBe(g);
  gut(await karte("Sperr den Zugang von Max Muster")); expect(grund(await karte("Öffne den Zugang von Max Muster wieder"))).toContain("schon offen"); expect(grund(await karte("Sperr den Zugang von Erika Beispiel"))).toContain("noch kein Konto"); expect((await karte("Sperr den Zugang von Max Muster", "lohn")).blockiert).toBe(true);
  const r = await karte("Gib Max Muster auch die Rolle Fuhrpark"); gut(r); expect(r.auftrag.schritte[0].args).toMatchObject({ droles: ["einsatzleiter", "fuhrpark"], vorher: ["einsatzleiter"] });
  for (const s of ["Welche Rolle hat Max Muster?", "Trag das Bankkonto von Max Muster ein", "Wie viel ist auf dem Stundenkonto von Max Muster?"]) expect(["konto_sperren", "konto_rolle", "konto_passwort", "konto_loeschen"], s).not.toContain(id(await karte(s)));
});
it("Zugang : das Ja geht durch die Tür des Schirms, Rückgängig stellt es zurück ; gelöscht bleibt gelöscht", async () => {
  const l = await ja(await karte("Sperr den Zugang von Max Muster")); lief(l); expect((await zurueck(l)).ok).toBe(true); const r = await ja(await karte("Gib Max Muster die Rolle Fuhrpark")); lief(r); expect((await zurueck(r)).ok).toBe(true); lief(await ja(await karte("Lösch das Konto von Max Muster")));
  expect(RUFE).toEqual([["aktiv", false], ["aktiv", true], ["rollen", "fuhrpark"], ["rollen", "einsatzleiter"], ["weg", "k1"]]);
});
it("Kunde : anlegen, Muster setzen, beides zurück ; ein bekannter wird nicht doppelt angelegt", async () => {
  const n = await karte("neuer kunde: gleisbau nordprobe gmbh"); expect(id(n)).toBe("kunde_neu"); gut(n); const l = await ja(n); lief(l); expect(MEM["app:stammdaten"].kunden).toContain("Gleisbau Nordprobe GmbH"); expect((await zurueck(l)).ok).toBe(true); expect(MEM["app:stammdaten"].kunden).not.toContain("Gleisbau Nordprobe GmbH"); expect(MEM["app:stammdaten"].kunden).toContain("Muster Bau GmbH");
  expect(grund(await karte("Leg den Kunden Muster Bau GmbH an"))).toContain("schon"); const r = await karte("Setz den Kunden Muster Bau GmbH auf monatlich"); expect(id(r)).toBe("kunde_regel"); gut(r); const m = await ja(r); lief(m); expect(MEM["app:stammdaten"].kundenStammdaten.find((x) => x.name === "Muster Bau GmbH")).toMatchObject({ lnwTyp: LNW_TYPEN[0], periodizitaet: "monat" }); expect((await zurueck(m)).ok).toBe(true); expect(MEM["app:stammdaten"].kundenStammdaten.find((x) => x.name === "Muster Bau GmbH").periodizitaet || "").toBe("");
});
it("das Büro spricht kurz : der Satz wird der des Gestes", () => {
  const b = (s, d = "chefin") => bueroSatz(s, { welt: WELT, kontext: K(d), jetzt: JETZT });
  for (const [s, r] of [["Gib den Urlaub von Max frei.", "Genehmige den Urlaub von Max Muster"], ["max kriegt ab januar 19,50", "Setz den Stundensatz von Max Muster auf 19,50 € ab Januar"], ["neue handynr max 0170 1234567", "Ändere die Telefonnummer von Max Muster auf 0170 1234567"], ["Leg mir eine Aufgabe an, ordner sortieren", "Leg mir eine Aufgabe an: Ordner sortieren"], ["ich brauch montag früh um 7 ne erinnerung: schlüssel", "Erinnere mich am 28.12.2026 um 7 Uhr: Schlüssel"], ["baustelle anlegen, heißt nordtor, für muster bau gmbh", "Erstell ein neues Projekt: Nordtor, Kunde Muster Bau GmbH"], ["Leg für Max Muster ein Konto an", "Lade Max Muster zur App ein"]]) expect(b(s), s).toBe(r);
  for (const s of ["Max kriegt ein Auto", "Wer kriegt 19,50?", "Erika kriegt 50 Liter", "Schreib Max: neue Handynummer kommt"]) expect(b(s), s).toBe(null);
});
it("gutschreiben ist nie eine Nachricht ; « schick mir » geht nie an einen Dritten ; Rechnungen macht Lexoffice", () => {
  const u = (s, d) => unterwegs(s, { welt: WELT, kontext: K(d), jetzt: JETZT, faden: [] }); for (const s of ["Schreibe Max die zwei Stunden von der Kontrolle gestern noch gut.", "schreib max 2 stunden gut", "Max zwei Stunden gutschreiben"]) for (const d of ["qm", "einsatzleiter", "lohn"]) { const r = u(s, d); if (d === "lohn") { expect(r.satz, s).toMatch(/^Korrigiere das Arbeitszeitkonto von Max \S+ um 2 Stunden/u); continue; } expect(r && r.f && r.f.saetze[0].text, `${d} ${s}`).toBe("Das ist noch nicht gutgeschrieben."); if (d !== "lohn") expect(r.f.vorschlaege[0].frage).toMatch(d === "qm" ? /^Frag die Lohnbuchhaltung/u : /^Weise der Lohnbuchhaltung/u); }
  expect(gutSchreiben("Schreib Max, alles gut", { kontext: K() })).toBe(null); expect(gutSchreiben("Schreib Max: Das war gut gemacht", { kontext: K() })).toBe(null); expect(mirZeigen("schick mir die tankbelege von max als pdf, alle vom dezember")).toBe("Zeig mir die tankbelege von max, alle vom dezember");
  const n = nichtHier("mach dem kunde eins ne mahnung fertig", { kontext: K("chefin"), jetzt: JETZT }); expect(n.kopf).toContain("Lexoffice"); expect(n.chips[0].frage).toMatch(/^Weise dem LN-Management eine Aufgabe zu: .+, bis 26\.12\.2026$/u); for (const s of ["Welche Rechnungen sind offen?", "Setz die Rechnung RE-1 auf bezahlt", "Trag den Tankbeleg ein"]) expect(nichtHier(s, { kontext: K("chefin"), jetzt: JETZT }), s).toBe(null);
});
it("ein Nein kommt nur vom Recht : ein genanntes Thema bleibt verweigert, ein geratenes wird gefragt, ein Auftrag heißt « nicht gemacht »", () => {
  const e = (t) => ({ erkannt: true, frage: "x", refus: { code: "kein_recht", text: `„${t}“ gehört nicht zu deinem Bereich. Sehen kann es: Verwaltung.` } }), k = K("lnb"), nah = () => [{ text: "a", ersetzen: "a" }];
  for (const [s, t] of [["wieviel urlaub hat max noch, resturlaub", "Resturlaub"], ["unfälle dieses jahr, wieviele?", "Arbeitsunfälle"], ["hat erika überhaupt n führerschein", "Führerscheine"], ["Wie hoch war der Krankenstand, wie viele abwesenheiten?", "Abwesenheiten"]]) { expect(themaGenannt(s, t), s).toBe(true); expect(refusEhrlich(s, e(t), k, nah)).toEqual(e(t)); }
  const f = refusEhrlich("skonto zieht der kunde drei immer, darf der das", e("Kunden"), k, nah); expect(f.refus).toBe(null); expect(f.vorschlaege).toHaveLength(1); expect(refusEhrlich("enno und linus wer verdient mehr die stunde", e("Marge eines Auftrags"), k).refus.code).toBe("nicht_erkannt");
  const o = refusEhrlich("zahlungsziel kunde eins auf 14 tage runter", e("Kunden"), k, nah); expect(o.auftragOffen).toBe(true); expect(o.refus.text).toContain("Es ist nichts geändert"); expect(refusEhrlich("resturlaub", { refus: null }, k)).toEqual({ refus: null });
});
it("ein Verb allein schickt niemanden in den fremden Bereich : reservieren, tauschen, der doppelte Beleg, Rechte", async () => {
  const b = (s, d) => bueroSatz(s, { welt: WELT, kontext: K(d), jetzt: JETZT }), n = (s, d) => (nichtHier(s, { kontext: K(d), jetzt: JETZT }) || {}).kopf || "";
  expect(b("Reservier 15 Absperrbaken für Modellingen ab dem 4. Januar.", "material")).toMatch(/^Bereite die Ausgabe vor: 15 Absperrbaken für Modellingen am /u); expect(b("lösch den einen doppelten von max, der is zweimal drin", "kraftstoff")).toBe("Lehne den doppelten Tankbeleg von Max Muster ab");
  expect(n("reservier den bus 6 für testdorf die ganze kw 1", "fuhrpark")).toContain("noch nicht reserviert"); expect(n("tausch max und erika die wolln andersrum schlafen", "unterkunft")).toContain("noch nicht getauscht");
  expect(n("Nimm Max den Zugriff auf die Löhne weg", "master")).toContain("Konto"); expect(n("Nimm Max den Zugriff auf die Löhne weg", "lohn")).toContain("nur der Administrator"); for (const s of ["mahnung raus an kunde eins wann war das letzte mal", "nachtzuschlag is der auf der rechnung an fwd mit drauf"]) expect(n(s, "lnb"), s).toBe("");
  expect(id(await karte("reservier den bus 6 für testdorf", "fuhrpark"))).not.toBe("uk_buchen"); expect(id(await karte("Reservier ein Zimmer für Max Muster vom 04.01. bis 08.01.", "unterkunft"))).toBe("uk_buchen");
});
