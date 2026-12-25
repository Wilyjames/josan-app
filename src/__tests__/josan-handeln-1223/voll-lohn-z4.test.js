// Z4 (24.12.2026) — die Lohn- und Zeit-Aufträge, die Wily fehlten : jede Phrase von der Karte über das « Ja » bis in den Speicher, und zurück. Erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let antwort = () => null;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: antwort(name, args), error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");

const JETZT = new Date(); const T = (n) => new Date(JETZT.getTime() + n * 864e5).toISOString().slice(0, 10);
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
const grund = (b) => (b.pruefungen.at(-1) || {}).text || "";
const ist = async (satz, id, opt) => { const b = await karte(satz, opt); expect(b && b.buero && b.buero.id, satz).toBe(id); return b; };
const ruhig = (saetze) => { for (const s of saetze) expect((bueroBefehl(s, { welt: WELT, kontext: M, jetzt: JETZT }) || {}).buero, s).toBeUndefined(); };
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE);
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" });
  rpcs.length = 0; antwort = () => null; MEM["app:stammdaten"] = { mitarbeiter: MA.map((m) => ({ ...m })), kunden: [] };
});

const { packWeek } = await import("../../lib/woche.js");
const planHin = (w = WOCHE) => { MEM["plan:index"] = [w.tag]; MEM["plan:week:" + w.tag] = packWeek(JSON.parse(JSON.stringify(w))); };

const { queryClient } = await import("../../data/queryClient.js"); const { setBestaetigungsTor } = await import("../../lib/woche.js"); const { monatText } = await import("../../modules/assistent/voll1224/geldHilfe.js");
/** Le mois passé, avec deux personnes qui ont travaillé le mardi. */
const hin = () => {
  queryClient.clear(); setBestaetigungsTor(null); const h = new Date(); const d = new Date(Date.UTC(h.getUTCFullYear(), h.getUTCMonth() - 1, 8)); while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1);
  const montag = d.toISOString().slice(0, 10); const w = JSON.parse(JSON.stringify(WOCHE)); w.tag = "KWv"; w.monday = montag; planHin(w);
  MEM["app:stammdaten"] = { mitarbeiter: MA.map((m, i) => ({ ...m, datevPersonalnr: String(100 + i) })), kunden: [] }; MEM["state:lohnsaetze"] = { loehne: { m1: { std: 15 }, m2: { std: 15 } } }; MEM["state:lohnkonfig"] = { nurBestaetigt: false }; return montag.slice(0, 7);
};
const L = { drole: "lohn", person: { name: "Lo Lohn" } }; const rot = (lauf) => JSON.stringify(lauf.bericht);
const de = (iso) => iso.split("-").reverse().join("."); const tagVon = (m, n) => { const w = MEM["plan:week:KWv"], d = new Date(w.monday); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const nochmal = (lauf, k = L) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: k.person.name, rolle: k.drole } });
const zeit = () => MEM["state:zeitbefunde"] || {}, rechnungen = () => Object.values(zeit()).flatMap((z) => (z.korrekturen || []).filter((k) => k.art === "abrechnung")), offen = () => rechnungen().filter((k) => !k.zurueckgenommen);
/** Karte frei, « Ja » klappt, und das Zurück klappt. */
const ganz = async (satz, id, { kontext = L, da, weg, ohneZurueck = false } = {}) => {
  const b = await ist(satz, id, { kontext }); expect(b.blockiert, `${satz}: ${grund(b)}`).toBe(false); const lauf = await ja(b, kontext); expect(lauf.ok, `${satz}: ${rot(lauf)}`).toBe(true); if (da) await da(); if (ohneZurueck) return b; const r = await nochmal(lauf, kontext); expect(r.ok, `${satz}: ${JSON.stringify(r)}`).toBe(true); if (weg) await weg(); return b;
};

it("AZK-Abbau : auf Monatsende, für eine Person, und zurück ; schon so eingestellt sagt es", async () => {
  hin(); KARTE["lohn:azk_abbau_monatsende_1224"] = "an"; const l = () => MEM["state:azkeinstellungen"] || [];
  await ganz("Stell den AZK-Abbau auf Monatsende", "azk-regler", { da: () => expect(l()).toMatchObject([{ ziel: "standard", werte: { abbauVorschlag: "monatsende" }, zurueckgenommen: null }]), weg: () => expect(l()[0].zurueckgenommen).toBeTruthy() });
  await ganz("Stell den AZK-Abbau für Max Muster auf nie", "azk-regler", { da: () => expect(l().at(-1)).toMatchObject({ ziel: "m1", werte: { abbauVorschlag: "nie" } }) }); expect(grund(await karte("Stell den AZK-Abbau auf sofort", { kontext: L }))).toContain("schon so eingestellt"); expect(grund(await karte("Stell den AZK-Abbau um", { kontext: L }))).toContain("sofort, am Monatsende oder nie");
  ruhig(["Wie ist der AZK-Abbau eingestellt?", "Wer hat Minusstunden?"]); expect((await karte("Stell den AZK-Abbau auf Monatsende", { kontext: als("fuhrpark") })).blockiert).toBe(true);
});
it("Zeitkonto : nur mit Zahl und Grund ; weniger zieht ab ; zurück", async () => {
  const m = hin(), k = () => MEM["state:azkkorrektur"] || []; expect(grund(await ist("Korrigiere das Zeitkonto von Max Muster um 5 Stunden", "azk-korrektur", { kontext: L }))).toContain("braucht es einen Grund"); expect(grund(await karte("Korrigiere das Zeitkonto von Max Muster: doppelt", { kontext: L }))).toContain("Wie viele Stunden");
  await ganz(`Korrigiere das Zeitkonto von Max Muster um -5 Stunden im ${monatText(m)}: doppelt gezählt`, "azk-korrektur", { da: () => expect(k()).toMatchObject([{ maId: "m1", monat: m, stunden: -5, grund: "doppelt gezählt", zurueckgenommen: null }]), weg: () => expect(k()[0].zurueckgenommen).toBeTruthy() });
  await ganz("Buche auf das Stundenkonto von Max Muster 2,5 Stunden: Fahrt vergessen", "azk-korrektur", { da: () => expect(k().at(-1).stunden).toBe(2.5) }); MEM["state:monatsabschluss"] = { [m]: { status: "geschlossen" } }; expect(grund(await karte(`Korrigiere das Zeitkonto von Max Muster um 5 Stunden im ${monatText(m)}: Test`, { kontext: L }))).toContain("abgeschlossen");
});
it("Pfändung : nennt, was fehlt ; nur die Lohnbuchhaltung ; eingetragen und wieder entfernt", async () => {
  hin(); KARTE["lohn:pfaendung_1224"] = "an"; const S = () => (MEM["state:lohnpfaendung"] || { pfaendungen: [] }).pfaendungen; const leer = await ist("Trag eine Pfändung ein", "pfaendung", { kontext: L }); expect(leer.blockiert).toBe(true); expect(grund(leer)).toMatch(/die Person, den Betrag, den ersten Monat und wer das Geld bekommt/u);
  const b = await ganz("Trag bei Max Muster eine Pfändung ein: 150 € im Monat ab Januar für Finanzamt Muster", "pfaendung", { da: () => expect(S()).toMatchObject([{ maId: "m1", glaeubiger: "Finanzamt Muster", stufen: [{ betrag: 150 }] }]), weg: () => expect(S()).toEqual([]) }); expect(b.entwurf.zeilen[1]).toEqual(["Betrag im Monat", "150,00 €"]); expect(S()).toEqual([]);
  const c = await karte("Trag bei Max Muster eine Pfändung ein: 150 € im Monat ab Januar für Finanzamt Muster", { kontext: als("chefin") }); expect(c.blockiert).toBe(true); expect(grund(c)).toContain("nur die Lohnbuchhaltung"); ruhig(["Wer hat eine Pfändung?"]);
});
it("Klärung : fragen, klären, verwerfen, zurückholen ; bei zwei Fällen die Nummer", async () => {
  const m = hin(), { lohnKlaerungRepository: K } = await import("../../modules/lohn/klaerung.js"), f = await K.anlegen({ name: "Max Muster", maId: "m1", monat: m, grund: "Schicht ohne Nachweis" }, "Lo Lohn"), st = () => MEM["state:lohnklaerung"].find((x) => x.id === f.id);
  await ganz("Frag zur Klärung von Max Muster: War die Schicht bis 18 Uhr?", "klaerung-fragen", { ohneZurueck: true, da: () => expect(st()).toMatchObject({ status: "Frage gesendet", frage: "War die Schicht bis 18 Uhr?" }) });
  await ganz("Die Klärung von Max Muster ist geklärt: Schicht wird bezahlt", "klaerung-geklaert", { da: () => expect(st().status).toMatch(/freigegeben/u), weg: () => expect(st().status).toBe("geklärt") });
  await ganz("Verwirf die Klärung von Max Muster: doppelt angelegt", "klaerung-verwerfen", { kontext: M, da: () => expect(st().verworfen).toBe(true), weg: () => expect(st().verworfen).toBe(false) });
  await ja(await karte("Verwirf die Klärung von Max Muster: doppelt angelegt"), M); await ganz("Hol die Klärung von Max Muster zurück: doch offen", "klaerung-holen", { kontext: M, da: () => expect(st().verworfen).toBe(false), weg: () => expect(st().verworfen).toBe(true) });
  await K.anlegen({ name: "Erika Beispiel", maId: "m2", monat: m, grund: "eins" }, "x"); const g = await K.anlegen({ name: "Erika Beispiel", maId: "m2", monat: m, grund: "zwei" }, "x"); expect(grund(await karte("Die Klärung von Erika Beispiel ist geklärt: ja", { kontext: L }))).toContain("Nenn bitte die Nummer"); expect((await karte(`Die Klärung ${g.nummer} ist geklärt: ja`, { kontext: L })).blockiert).toBe(false);
});
it("Sonderfall, Regeln und Verpflegung : geändert und zurück", async () => {
  hin(); const t = tagVon("", 1), { sonderfallRepository } = await import("../../modules/lohn/sonderfall.js"); await sonderfallRepository.setzen({ name: "Max Muster", maId: "m1", datum: t, grund: "Sturm", akteur: "x" }); const S = () => Object.values(MEM["state:lohnsonderfall"] || {});
  await ganz(`Heb den Sonderfall von Max Muster am ${de(t)} auf: war ein Irrtum`, "sonderfall-weg", { da: () => expect(S()).toEqual([]), weg: () => expect(S()).toMatchObject([{ grund: "Sturm" }]) });
  await ganz("Zähle im Lohn nur bestätigte Stunden", "lohn-regel", { da: () => expect(MEM["state:lohnkonfig"].nurBestaetigt).toBe(true), weg: () => expect(MEM["state:lohnkonfig"].nurBestaetigt).toBe(false) }); await ganz("Runde den Lohn auf den Cent", "lohn-regel", { da: () => expect(MEM["state:lohnkonfig"].rundung).toBe("cent") });
  await ganz("Stell die Verpflegung auf 16 € ab 9 Stunden", "vma-regel", { da: () => expect(MEM["state:lohnsaetze"].vma).toMatchObject({ satz: 16, schwelle: 9 }), weg: () => expect(MEM["state:lohnsaetze"].vma).not.toMatchObject({ satz: 16 }) });
});
it("Stunden abrechnen : mit Zahl und Grund, genau diese Schicht ; zurück ; wieder weg und wieder da", async () => {
  hin(); const t = tagVon("", 1); expect(grund(await ist(`Rechne für Max Muster am ${de(t)} 8,5 Stunden ab`, "stunden-abrechnen", { kontext: L }))).toContain("braucht es einen Grund");
  await ganz(`Rechne für Max Muster am ${de(t)} 8,5 Stunden ab: Schicht ging länger`, "stunden-abrechnen", { da: () => expect(offen()).toMatchObject([{ minuten: 510, kategorie: "schicht_vor_ort_geaendert", text: "Schicht ging länger" }]), weg: () => expect(offen()).toEqual([]) });
  await ja(await karte(`Rechne für Max Muster am ${de(t)} 9 Stunden ab: Schicht ging länger`, { kontext: L }), L); await ganz(`Nimm die abgerechneten Stunden von Max Muster am ${de(t)} zurück: falsche Schicht`, "abrechnung-weg", { da: () => expect(offen()).toEqual([]), weg: () => expect(offen()).toMatchObject([{ minuten: 540 }]) });
  const G = als("chefin"); await ganz(`Markier die abgerechneten Stunden von Max Muster am ${de(t)} als gesehen`, "abrechnung-gesehen", { kontext: G, ohneZurueck: true, da: () => expect(offen()[0].gesehenVon.chefin).toBeTruthy() }); expect(grund(await karte(`Markier die abgerechneten Stunden von Max Muster am ${de(t)} als gesehen`, { kontext: G }))).toContain("schon gesehen");
  expect(grund(await karte(`Rechne für Max Muster am ${de(tagVon("", 3))} 8 Stunden ab: Test`, { kontext: L }))).toContain("keine Schicht"); ruhig(["Wie viele Stunden hat Max Muster abgerechnet?"]);
});
it("Planzeit als Ist, Anwesenheit, Durchführung, Notiz : geschrieben, gelesen, zurück", async () => {
  hin(); const t = de(tagVon("", 1)), I = () => Object.values(MEM["state:ist"] || {}).filter(Boolean), E = als("einsatzleiter");
  await ganz(`Übernimm die Planzeit von Max Muster am ${t} als Ist`, "ist-nach-plan", { kontext: E, da: () => expect(I()).toMatchObject([{ von: "06:00", bis: "14:00" }]), weg: () => expect(I()).toEqual([]) }); const alle = await karte(`Übernimm alle Planzeiten vom ${t} als Ist`, { kontext: E }); expect(alle.blockiert, grund(alle)).toBe(false); expect(alle.auftrag.schritte[0].args.ids).toHaveLength(2);
  const A = () => JSON.stringify(MEM["state:anwesen"] || {}); await ganz(`Trag Max Muster am ${t} als abwesend ein: nicht erschienen`, "praesenz", { kontext: E, da: () => expect(A()).toContain("abwesend"), weg: () => expect(A()).not.toContain("abwesend") });
  const D = () => JSON.stringify(MEM["state:durchfuehrung"] || {}); await ganz(`Die Schicht von Max Muster am ${t} wurde nicht durchgeführt: nicht erschienen`, "durchfuehrung", { kontext: E, da: () => expect(D()).toContain("nicht_durchgefuehrt"), weg: () => expect(D()).not.toContain("nicht_durchgefuehrt") });
  await ganz(`Notier zur Arbeitszeit von Max Muster am ${t}: Uhrzeit war falsch`, "zeit-notiz", { ohneZurueck: true, da: () => expect(JSON.stringify(zeit())).toContain("zeit_falsch") }); ruhig([`War Max Muster am ${t} anwesend?`, `Wurde die Schicht von Max Muster am ${t} durchgeführt?`]);
  const b = await karte(`Übernimm die Planzeit von Max Muster am ${t} als Ist`, { kontext: E }); MEM["state:ist"] = { ...(MEM["state:ist"] || {}), KWv_0_1_0: { von: "07:00", bis: "15:00", st: "ok" } }; const l = await ja(b, E); expect(l.ok).toBe(false); expect(rot(l)).toContain("inzwischen geändert");
});
it("Planungsfall : der Fall der Person ist entschieden", async () => {
  hin(); MEM["state:planungsfaelle"] = [{ id: "f1", tag: "KWv", name: "Max Muster", maId: "m1", status: "offen", schichtKey: "x" }, { id: "f2", tag: "KWv", name: "Erika Beispiel", maId: "m2", status: "offen", schichtKey: "y" }]; await ganz("Schließ den Planungsfall von Max Muster ab", "planungsfall", { kontext: M, ohneZurueck: true, da: () => expect(MEM["state:planungsfaelle"].map((f) => f.status)).toEqual(["entschieden", "offen"]) });
});
it("S2 25.12 : Ist-Zeiten einer Woche freigeben, außer einer Person ; nie eine Krankmeldung ; zurück ; Recht und Lücken werden gesagt", async () => {
  hin(); const t = tagVon("", 1), I = () => MEM["state:ist"] || {}, KW = (await import("../../lib/dates.js")).isoWeek(new Date(`${t}T12:00:00Z`)); MEM["state:ist"] = { KWv_0_1_0: { von: "06:00", bis: "15:00", st: "offen" }, KWv_0_1_1: { von: "06:00", bis: "14:00" } };
  const b = await ganz(`Gib die Stunden der KW ${KW} frei, außer die von Erika Beispiel`, "zeiten-freigeben", { da: () => { expect(I().KWv_0_1_0).toMatchObject({ von: "06:00", bis: "15:00", st: "ok" }); expect(I().KWv_0_1_1.st).toBeUndefined(); }, weg: () => expect(I().KWv_0_1_0).toMatchObject({ von: "06:00", bis: "15:00", st: "offen" }) });
  const z = JSON.stringify(b.entwurf.zeilen); expect(z).toContain("Nicht dabei"); expect(b.auftrag.schritte[0].args.ids).toHaveLength(1); expect(JSON.stringify(b.pruefungen)).toContain("06:00 bis 15:00 statt 06:00 bis 14:00");
  const alle = await karte(`Gib alle Stunden vom ${de(t)} frei`, { kontext: L }); expect(alle.auftrag.schritte[0].args.ids).toHaveLength(2); const eine = await karte(`Gib die Ist-Zeit von Max Muster vom ${de(t)} frei`, { kontext: L }); expect(eine.auftrag.schritte[0].args.ids).toHaveLength(1);
  expect(grund(await karte(`Gib die Stunden vom ${de(t)} frei außer Xaver`, { kontext: L }))).toContain("kenne ich nicht"); expect(grund(await karte("Gib die Stunden von Max Muster frei", { kontext: L }))).toContain("Welcher Tag"); expect(grund(await karte(`Gib die Stunden vom ${de(t)} frei`, { kontext: als("einsatzleiter") }))).toContain("Nur die Lohnbuchhaltung");
  MEM["state:ist"] = {}; expect(grund(await karte(`Gib die Stunden vom ${de(t)} frei`, { kontext: L }))).toContain("noch keine Ist-Zeit"); ruhig(["Gib den Bus frei", "Welche Stunden sind noch nicht frei?"]);
});
