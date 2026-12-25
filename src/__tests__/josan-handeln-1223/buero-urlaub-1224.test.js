// JOSAN · URLAUB UND KRANKMELDUNG NACH DEM « JA » (A6, 24.12.2026) : genehmigen, ablehnen, stornieren, wieder öffnen, eintragen, krank melden, einzeln und zu
// mehreren. Die Türen des Schirms laufen echt auf einem Speicher im Test ; erfundene Namen.
import { it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = [], MONAT = { zu: null };
vi.mock("../../modules/zeitbefund/repository.js", async (o) => { const echt = await o(); return { ...echt, abwesenheitMonatsWache: async (a) => (MONAT.zu ? MONAT.zu(a) : echt.abwesenheitMonatsWache(a)) }; });
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: { neu: true }, error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo, sSet } = await import("../../lib/storage.js");
const { packWeek } = await import("../../lib/woche.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { vorJaNeuLesen } = await import("../../modules/assistent/handelnFrisch.js");
const { alsBefehl } = await import("../../lib/assistent/hoeflich1224.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { ENTSCHEIDER } = await import("../../modules/abwesenheit/ohneSchirm1224.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");

const MA = [{ id: "m1", name: "Max Muster", vertrag: "vollzeit_168" }, { id: "m2", name: "Erika Beispiel", vertrag: "vollzeit_168" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const woche = (tag, monday, titel, dMax, dErika) => ({ tag, monday, blocks: [{ titles: tage((d) => (d === dMax || d === dErika ? titel : "")), days: tage((d) => (d === dMax || d === dErika ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: [
  { perDay: tage((d) => (d === dMax ? { gemeldet: "Max Muster", maId: "m1", funktion: "SA" } : {})) }, { perDay: tage((d) => (d === dErika ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "SI" } : {})) }] }] });
const WOCHEN = [woche("21.12-27.12.26", "2026-12-21", "Fulda", 0, 2), woche("28.12-03.01.27", "2026-12-28", "Hanau", 0, 1), woche("04.01-10.01.27", "2027-01-04", "Hanau", 0, 1)];
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: WOCHEN } };
const JETZT = new Date("2026-12-24T09:00:00Z");
const P = (drole, name = "Vera Büro") => ({ drole, person: { name } }), V = P("verwaltung");
const A = (id, typ, name, von, bis, status = "eingereicht", mehr = {}) => ({ id, typ, name, maId: (MA.find((m) => m.name === name) || {}).id, von, bis, status, erstellt: "2026-12-20T08:00:00Z", ...mehr });
const ANTRAEGE = () => [
  A("u1", "urlaub", "Max Muster", "2027-01-04", "2027-01-08"), A("u2", "urlaub", "Erika Beispiel", "2027-01-11", "2027-01-12"), A("u3", "urlaub", "Stefan Probe", "2027-02-01", "2027-02-02"),
  A("u4", "urlaub", "Erika Beispiel", "2026-12-28", "2026-12-30", "genehmigt"), A("k1", "krank", "Stefan Probe", "2027-01-05", "2027-01-05", "genehmigt", { detail: "Grippe streng geheim" }), A("k2", "krank", "Stefan Muster", "2026-12-23", "2026-12-24"),
  A("k3", "krank", "Erika Beispiel", "2026-12-22", "2026-12-22", "eingereicht", { fileId: "f1" })];
const LAGE = { vw: { urlaubKonto: { m1: { jahr: 2027, anspruch: 24, genommen: 0, gebuchteAntraege: {} }, m2: { jahr: 2027, anspruch: 1, genommen: 0, gebuchteAntraege: {} } }, schulungen: [] }, buero: [], ist: null };
const optionen = (kontext) => ({ welt: WELT, kontext, jetzt: JETZT, lesen: { urlaubLage: async () => LAGE } });
const sag = async (satz, kontext = V) => { setVerlaufAkteur({ name: kontext.person.name, drole: kontext.drole }); const b = bueroBefehl(alsBefehl(satz) || satz, optionen(kontext)); return b && b.buero ? bueroLesen(b, optionen(kontext)) : b; };
const T = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, kontext = V) => auftragAusfuehren(b.auftrag, { akteur: { name: kontext.person.name, rolle: kontext.drole }, tueren: T(), speicher: null, frage: "x" });
const zurueck = (lauf, kontext = V) => rueckgaengigAusfuehren(lauf, { akteur: { name: kontext.person.name, rolle: kontext.drole }, tueren: T() });
const halt = (b) => { expect(b.blockiert, JSON.stringify(b.pruefungen)).toBe(true); return b.pruefungen.at(-1).text; };
const antrag = (id) => MEM["state:antraege"].find((a) => a.id === id);
const texte = (b) => JSON.stringify([b.entwurf, b.pruefungen, b.auftrag]);
let glocken; let gebucht;
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); schalterLeserSetzen(() => KARTE); rpcs.length = 0; MONAT.zu = null;
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein" });
  setVerlaufAkteur({ name: "Vera Büro", drole: "verwaltung" });
  await sSet("app:stammdaten", { mitarbeiter: MA, kunden: [] }); await sSet("state:antraege", ANTRAEGE()); await sSet("state:msgs", []); await sSet("plan:index", WOCHEN.map((w) => w.tag)); for (const w of WOCHEN) await sSet(`plan:week:${w.tag}`, packWeek(w));
  glocken = []; gebucht = []; vi.restoreAllMocks();
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { glocken.push(n); return n; });
  vi.spyOn(verwaltungRepository, "urlaubVerbuchen").mockImplementation(async (x) => { gebucht.push(["an", x.antragId]); return { tage: 5, konto: {} }; });
  vi.spyOn(verwaltungRepository, "urlaubStornieren").mockImplementation(async (x) => { gebucht.push(["ab", x.antragId]); return { tage: 5 }; });
  vi.spyOn(verwaltungRepository, "einsatzFreigabeAnfordern").mockImplementation(async (x) => { gebucht.push(["freigabe", x.antragId]); return {}; });
});

it("wer entscheiden darf, steht wie am Schirm (App.jsx, darfEntscheiden)", () => {
  const app = readFileSync("src/legacy/App.jsx", "utf8");
  for (const e of Object.values(ENTSCHEIDER)) expect(app).toContain(`rechtOderStandard("${e.recht}",drole,${JSON.stringify(e.rollen)})`);
});
it("Genehmige den Urlaub von Max : die Karte zeigt Tage, Konto, Schicht und wer fehlt ; nach dem Ja ist es geschrieben, gebucht, gemeldet ; rückgängig geht", async () => {
  for (const s of ["Genehmige den Urlaub von Max Muster", "Kannst du den Urlaubsantrag von Max Muster genehmigen?", "Bestätige den Urlaub von Max Muster im Januar"]) { const b = await sag(s); expect(b.blockiert, s).toBe(false); expect(b.auftrag.schritte[0].args.faelle.map((f) => f.id), s).toEqual(["u1"]); }
  const b = await sag("Genehmige den Urlaub von Max Muster"), z = Object.fromEntries(b.entwurf.zeilen);
  expect(z).toMatchObject({ Person: "Max Muster", Zeitraum: "04.01.2027 bis 08.01.2027", "Schichten in dieser Zeit": "1: 04.01.2027, Hanau", "Gleichzeitig abwesend": "Stefan Probe" }); expect(z.Urlaubskonto).toMatch(/Rest 24 → 19/); expect(texte(b)).not.toMatch(/krank|grippe/i);
  expect(antrag("u1").status).toBe("eingereicht"); expect(await vorJaNeuLesen(b, optionen(V))).toBeNull();
  const r = await ja(b); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); expect(antrag("u1").status).toBe("genehmigt"); expect(gebucht).toEqual([["an", "u1"], ["freigabe", "u1"]]);
  expect(glocken.map((n) => n.an)).toEqual(["dispo:einsatzleiter", "ma:m1"]); expect(MEM["state:msgs"]).toHaveLength(1); expect(r.bericht[0].ergebnis.hinweis).toContain("5 Urlaubstag(e) vom Konto abgezogen");
  const u = await zurueck(r); expect(u.ok, JSON.stringify(u.bericht)).toBe(true); expect(antrag("u1").status).toBe("eingereicht"); expect(gebucht.at(-1)).toEqual(["ab", "u1"]);
});
it("Genehmige alle Urlaubsanträge vom Januar : die Liste, ein Ja, alle ; das Konto im Minus steht vorher da", async () => {
  const b = await sag("Genehmige alle Urlaubsanträge vom Januar"); expect(b.entwurf.zeilen[0]).toEqual(["Anträge (2)", "Januar 2027"]); expect(b.entwurf.zeilen.slice(1).map((z) => z[0])).toEqual(["Max Muster", "Erika Beispiel"]); expect(texte(b)).toContain("geht ins Minus");
  expect(b.auftrag.schritte).toHaveLength(1); expect(b.auftrag.schritte[0].text).toBe("2 Urlaubsanträge genehmigen"); expect((await ja(b)).ok).toBe(true); expect(["u1", "u2", "u3"].map((i) => antrag(i).status)).toEqual(["genehmigt", "genehmigt", "eingereicht"]);
  const alle = await sag("Genehmige alle offenen Urlaubsanträge"); expect(alle.auftrag.schritte[0].args.faelle.map((f) => f.id)).toEqual(["u3"]);
});
it("einer der Gruppe wurde inzwischen entschieden : die anderen gehen durch, dieser wird genannt, und rückgängig macht nur das Getane", async () => {
  const b = await sag("Genehmige alle Urlaubsanträge vom Januar"); await sSet("state:antraege", MEM["state:antraege"].map((a) => (a.id === "u2" ? { ...a, status: "abgelehnt" } : a)));
  expect((await vorJaNeuLesen(b, optionen(V))).befehl.auftrag.schritte[0].args.faelle).toHaveLength(1);
  const r = await ja(b); expect(r.ok).toBe(false); expect(r.bericht[0].refus.text).toMatch(/Genehmigt: Max Muster · Nicht geändert: Erika Beispiel/); expect(antrag("u2").status).toBe("abgelehnt");
  await zurueck(r); expect(antrag("u1").status).toBe("eingereicht"); expect(antrag("u2").status).toBe("abgelehnt");
});
it("mehrere passen : Josan fragt, wer ; kein Antrag, fremder Name : gesagt", async () => {
  expect(halt(await sag("Genehmige den Urlaub"))).toMatch(/Das sind mehrere: Max Muster.*„alle“/); expect(halt(await sag("Genehmige den Urlaub von Stefan Muster"))).toContain("kein Urlaubsantrag von Stefan Muster"); expect(halt(await sag("Genehmige den Urlaub von Nico Fremd"))).toContain("Nico");
});
it("Ablehnen braucht einen Grund ; er steht im Antrag, und die Person bekommt Nachricht und Glocke", async () => {
  { const r = await sag("Lehne den Urlaub von Max Muster ab"); expect(JSON.stringify(r)).toContain("keiner angegeben"); expect(JSON.stringify(r)).not.toContain("fehlt der Grund"); }   // A1 25.12 (COORD) : Urlaub, Krank, Vorschuss gehen ohne Grund
  for (const s of ["Lehne den Urlaub von Max Muster ab: zu wenig Leute", "Lehne den Urlaub von Max Muster ab, weil Erika Beispiel schon weg ist", "Lehne den Urlaub von Max Muster wegen Inventur ab"]) { const b = await sag(s); expect(b.blockiert, s).toBe(false); expect(b.auftrag.schritte[0].args.faelle.map((f) => f.id), s).toEqual(["u1"]); expect(b.auftrag.schritte[0].args.grund, s).toMatch(/^(Zu wenig Leute|Erika Beispiel schon weg ist|Wegen Inventur)$/); }
  const r = await ja(await sag("Lehne den Urlaub von Max Muster ab: zu wenig Leute")); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); expect(antrag("u1")).toMatchObject({ status: "abgelehnt", grund: "Zu wenig Leute" });
  expect(glocken).toHaveLength(1); expect(glocken[0]).toMatchObject({ an: "ma:m1", typ: "antrag_entschieden" }); expect(glocken[0].text).toContain("Zu wenig Leute"); expect(MEM["state:msgs"][0].text).not.toContain("Zu wenig Leute"); expect(gebucht).toEqual([]);
});
it("Stornieren : der genehmigte, mit Grund ; die Tage kommen zurück ; rückgängig bucht sie wieder", async () => {
  expect(halt(await sag("Storniere den Urlaub von Erika Beispiel"))).toContain("fehlt der Grund"); expect(halt(await sag("Storniere den Urlaub von Max Muster: egal"))).toContain("keinen genehmigten Urlaub");
  const b = await sag("Storniere den Urlaub von Erika Beispiel: kommt doch"); const r = await ja(b); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); expect(antrag("u4").status).toBe("storniert"); expect(gebucht).toEqual([["ab", "u4"]]);
  await zurueck(r); expect(antrag("u4").status).toBe("genehmigt"); expect(gebucht.at(-2)[0]).toBe("an");
});
it("Wieder öffnen", async () => { const r = await ja(await sag("Öffne den Urlaub von Erika Beispiel im Dezember wieder: falscher Zeitraum")); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); expect(antrag("u4").status).toBe("eingereicht"); });
it("Krankmeldung bestätigen ; mit Dokument zuerst ansehen", async () => {
  const E = P("einsatzleiter"); const r = await ja(await sag("Bestätige die Krankmeldung von Stefan Muster", E), E); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); expect(antrag("k2").status).toBe("genehmigt");
  const d = await sag("Bestätige die Krankmeldung von Erika Beispiel", E); expect(d.auftrag.schritte[0].porte).toBe("gehZu"); expect(texte(d)).toContain("Bitte sieh es zuerst an");
});
it("Trag Urlaub ein, melde krank : mit Entscheidungsrecht gilt es sofort, sonst wartet es ; zweimal dasselbe schreibt einmal ; rückgängig storniert", async () => {
  const b = await sag("Trag für Stefan Muster Urlaub ein vom 11. bis 13. Januar"); expect(b.entwurf.zeilen[1]).toEqual(["Zeitraum", "11.01.2027 bis 13.01.2027"]); const r = await ja(b); expect(r.ok, JSON.stringify(r.bericht)).toBe(true);
  const neu = MEM["state:antraege"].at(-1); expect(neu).toMatchObject({ typ: "urlaub", name: "Stefan Muster", maId: "m3", von: "2027-01-11", bis: "2027-01-13", status: "genehmigt", quelle: "buero" }); await ja(b); expect(MEM["state:antraege"]).toHaveLength(8);
  await zurueck(r); expect(antrag(neu.id).status).toBe("storniert");
  const E = P("einsatzleiter"), w = await sag("Trag für Max Muster Urlaub ein vom 01.03. bis 03.03.", E); expect(texte(w)).toContain("wartet danach auf die Entscheidung"); await ja(w, E); expect(MEM["state:antraege"].at(-1)).toMatchObject({ status: "eingereicht", von: "2027-03-01" });
  for (const s of ["Melde Max Muster heute krank", "Max Muster ist heute krank", "Trag eine Krankmeldung für Max Muster ein, heute", "Trag Max Muster heute krank ein"]) { const k = await sag(s, E); expect(k.buero.id, s).toMatch(/^krank_/); expect(k.auftrag.schritte[0].args, s).toMatchObject({ typ: "krank", ab: "2026-12-24", bis: "2026-12-24" }); }
  const k = await ja(await sag("Melde Max Muster von gestern bis Freitag krank", E), E); expect(k.ok).toBe(true); expect(MEM["state:antraege"].at(-1)).toMatchObject({ typ: "krank", von: "2026-12-23", bis: "2026-12-25", status: "genehmigt" });
  for (const [z, ab, bis] of [["Trag Urlaub für Stefan Muster ein: 11.01. bis 15.01.", "2027-01-11", "2027-01-15"], ["Trag Stefan Muster ab 11.01. für 2 Wochen Urlaub ein", "2027-01-11", "2027-01-24"], ["Stefan Probe hat sich krank gemeldet bis Freitag", "2026-12-24", "2026-12-25"], ["Stefan Probe ist seit gestern krank", "2026-12-23", "2026-12-24"], ["Trag Stefan Probe vom 21. bis 22. Dezember krank ein", "2026-12-21", "2026-12-22"]]) expect((await sag(z, P("master"))).auftrag.schritte[0].args, z).toMatchObject({ ab, bis, notiz: "" });
  expect(halt(await sag("Trag für Max Muster Urlaub ein vom 05.01. bis 06.01."))).toContain("bereits beantragt"); expect(halt(await sag("Trag für Max Muster Urlaub ein"))).toContain("die Tage");
  const zwei = await sag("Trag für Stefan Muster und Stefan Probe unbezahlten Urlaub ein vom 08.03. bis 09.03."); expect(zwei.auftrag.schritte[0].args.faelle).toHaveLength(2); await ja(zwei); expect(MEM["state:antraege"].slice(-2).map((a) => [a.name, a.art])).toEqual([["Stefan Muster", "Unbezahlt frei"], ["Stefan Probe", "Unbezahlt frei"]]);
});
it("ohne das Recht : kein Antrag wird gezeigt, Josan gibt es an die richtige Abteilung weiter", async () => {
  for (const [s, k, an] of [["Genehmige den Urlaub von Max Muster", P("material"), "verwaltung"], ["Genehmige den Urlaub von Max Muster", P("einsatzleiter"), "verwaltung"], ["Bestätige die Krankmeldung von Stefan Muster", V, "einsatzleiter"], ["Trag für Max Muster Urlaub ein vom 01.03. bis 03.03.", P("material"), "verwaltung"]]) {
    const b = await sag(s, k); expect(b.auftrag.schritte.map((x) => [x.porte, x.args.an]), s + k.drole).toEqual([["abteilungFragen", an]]); expect(texte(b)).not.toMatch(/04\.01\.2027|Hanau|Rest /); const r = await ja(b, k); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); }
  expect(MEM["state:antraege"]).toEqual(ANTRAEGE());
});
it("die Tür prüft das Recht noch einmal : eine Karte, die ein anderes Profil ausführt, schreibt nichts", async () => {
  const b = await sag("Genehmige den Urlaub von Max Muster"); b.auftrag.schritte[0].args.profil = "material"; setVerlaufAkteur({ name: "X", drole: "material" }); const r = await ja(b, P("material")); expect(r.ok).toBe(false); expect(antrag("u1").status).toBe("eingereicht");
});
it("abgeschlossener Monat : mit Grund oder gar nicht", async () => {
  const zb = await import("../../modules/zeitbefund/repository.js"); MONAT.zu = (a) => { if (!a.grund || a.rolle === "verwaltung") throw new Error("Der Monat ist abgeschlossen"); }; expect(typeof zb.abwesenheitMonatsWache).toBe("function");
  const m = halt(await sag("Genehmige den Urlaub von Max Muster")); expect(m).toContain("Der Monat ist abgeschlossen"); expect(m).not.toContain("Mit einem Grund"); const C = P("chefin"); expect(halt(await sag("Genehmige den Urlaub von Max Muster", C))).toContain("Mit einem Grund geht es");
  const b = await sag("Genehmige den Urlaub von Max Muster wegen Nachtrag", C); expect(b.auftrag.schritte[0].args.grund).toBe("Wegen Nachtrag"); expect((await ja(b, C)).ok).toBe(true); expect(antrag("u1")).toMatchObject({ status: "genehmigt", entscheidGrund: "Wegen Nachtrag" });
});
it("andere Sätze bleiben, wie sie waren ; Schalter aus : nichts", () => {
  const w = (s) => { const b = bueroBefehl(s, { welt: WELT, kontext: P("master"), jetzt: JETZT }); return b && b.buero ? b.buero.id : null; };
  expect(w("Lehn die Aufgabe „Urlaub planen“ ab: keine Zeit")).toBe("ablehnen"); expect(w("Bereite die Genehmigung eines Urlaubs vor.")).toBe("urlaub_vorbereiten"); expect(w("Urlaub für Max Muster vom 11.01.2027 bis 15.01.2027")).toBe("urlaub_kurz"); expect(w("Krankmeldung für Max Muster vom 11.01.2027 bis 12.01.2027")).toBe("urlaub_kurz"); expect(w("Urlaub für Max Muster")).not.toBe("urlaub_kurz"); expect(w("Urlaub für Max Muster vom 11.01.2027 bis 15.01.2027?")).not.toBe("urlaub_kurz");
  for (const s of ["Trag die Urlaubstage von Max Muster ein", "Lösche die Urlaubsliste", "Wer ist krank?", "Ist Max Muster krank?", "Wie lange ist Max Muster krank?", "Melde mich krank", "Beantrage meinen Urlaub vom 04.01. bis 05.01."]) expect(String(w(s)), s).not.toMatch(/^(urlaub_|krank_)/);
  delete KARTE["josan:zwilling_eins_1223"]; expect(bueroBefehl("Genehmige den Urlaub von Max Muster", { welt: WELT, kontext: V })).toBeNull();
});
it("in der Verwaltung : « Trag … von heute bis Freitag krank ein » nennt Person und beide Tage, fragt keine andere Abteilung und schreibt nach dem Ja (ABNAHME-2, 24.12.)", async () => {
  for (const [i, s] of ["Trag Max Muster von heute bis Freitag krank ein", "Melde Max Muster krank von heute bis Freitag", "Melde Max Muster von heute bis Freitag krank"].entries()) {
    if (i) { await sSet("state:antraege", ANTRAEGE()); }
    const b = await sag(s); expect(b.blockiert, s).toBe(false); const z = Object.fromEntries(b.entwurf.zeilen);
    expect(z, s).toMatchObject({ Person: "Max Muster", Zeitraum: "24.12.2026 bis 25.12.2026" }); expect(b.auftrag.schritte.map((x) => x.porte), s).toEqual(["abwesenheitEintragen"]); expect(texte(b), s).not.toMatch(/abteilungFragen|Soll die Verwaltung/);
    const n = MEM["state:antraege"].length; expect((await ja(b)).ok, s).toBe(true); expect(MEM["state:antraege"], s).toHaveLength(n + 1); expect(MEM["state:antraege"].at(-1), s).toMatchObject({ typ: "krank", maId: "m1", von: "2026-12-24", bis: "2026-12-25" });
  }
});
it("beim ersten Mal nicht gelesen : Josan liest selbst noch einmal ; zweimal nichts sagt es und ändert nichts", async () => {
  let mal = 0; const o = (l) => ({ ...optionen(V), lesen: { ...optionen(V).lesen, antraege: l } }), sagMit = async (l) => { const s = "Genehmige den Urlaub von Max Muster"; return bueroLesen(bueroBefehl(alsBefehl(s) || s, o(l)), o(l)); };
  const b = await sagMit(async () => { mal += 1; if (mal === 1) throw new Error("weg"); return ANTRAEGE(); }); expect(mal).toBe(2); expect(b.blockiert).toBe(false);
  expect(halt(await sagMit(async () => { throw new Error("weg"); }))).toContain("Der Server hat zweimal nicht geantwortet"); expect(antrag("u1").status).toBe("eingereicht");
});
it("ein Name ist kein Tag und kein Monat : Morgental, Anna Freitag, Mai", async () => {
  const { zeitraumLesen, ohneNamen, zeitImSatz } = await import("../../modules/assistent/voll1224/personalHilfe.js"), leute = [{ id: "a", name: "Sverre Morgental" }, { id: "b", name: "Anna Freitag" }, { id: "c", name: "Kim Mai" }], w = { data: { stammdaten: { mitarbeiter: leute } } };
  expect(zeitraumLesen("Trag Sverre Morgental von heute bis Freitag krank ein", JETZT)).toEqual({ von: "2026-12-24", bis: "2026-12-25" }); expect(zeitraumLesen("Trag Sverre Morgental krank ein", JETZT)).toBeNull();
  expect(zeitImSatz("Trag Anna Freitag von heute bis Sonntag krank ein", w, JETZT)).toEqual({ von: "2026-12-24", bis: "2026-12-27" }); expect(zeitImSatz("Trag Anna Freitag ab Freitag krank ein", w, JETZT)).toMatchObject({ von: "2026-12-25" });
  expect(zeitImSatz("Trag Kim Mai Urlaub ein", w, JETZT)).toBeNull(); expect(ohneNamen("Trag Anna Freitag ab Freitag krank ein", [leute[1]])).toBe("Trag ab Freitag krank ein");
});

// Regel des Nutzers, 24.12. : Wily führt eine Genehmigung nur aus, wenn die Person, die entscheiden darf, sie entschieden hat.
it("Genehmigung : erst das « Ja » der Person mit dem Recht ; die Karte sagt es, vorher ist nichts genehmigt", async () => {
  for (const satz of ["Genehmige den Urlaub von Max Muster vom 04.01. bis 08.01.", "Bereite die Genehmigung eines Urlaubs von Max Muster vor"]) {
    await sSet("state:antraege", ANTRAEGE()); gebucht.length = 0; const b = await sag(satz);
    expect(texte(b)).toContain("Du entscheidest: Mit „Ja“ genehmigst du den Urlaub."); expect(antrag("u1").status).toBe("eingereicht"); expect(gebucht).toEqual([]);
    expect((await ja(b)).ok).not.toBe(false); expect(antrag("u1").status).toBe("genehmigt");
  }
  const vorher = MEM["state:antraege"].length, n = await sag("Trag für Stefan Muster Urlaub ein, vom 15.02. bis 16.02.");
  expect(texte(n)).toContain("Mit „Ja“ ist der Urlaub eingetragen und genehmigt."); expect(texte(n)).toContain("eintragen und genehmigen"); expect(MEM["state:antraege"].length).toBe(vorher);
});
it("Genehmigung : ohne das Recht wird nichts genehmigt, nur weitergegeben, und kein Antrag genannt", async () => {
  for (const drole of ["lnb", "kraftstoff", "material"]) for (const satz of ["Genehmige den Urlaub von Max Muster", "Bereite die Genehmigung eines Urlaubs vor", "Trag für Max Muster Urlaub ein, vom 15.02. bis 16.02."]) {
    const b = await sag(satz, P(drole, "Ohne Recht")), t = texte(b); expect(t).not.toContain("Du entscheidest"); expect(t).not.toContain("abwesenheitEntscheiden"); expect(t).not.toContain("abwesenheitEintragen");
    if (/^Bereite/.test(satz)) expect(t).not.toMatch(/Max Muster|Offen|04\.01/);
    expect(MEM["state:antraege"].filter((a) => a.typ === "urlaub" && a.status === "genehmigt").map((a) => a.id)).toEqual(["u4"]);
  }
});

it("Z0, Prüfung 24.12. : wer nur einspringt, wird nicht krank gemeldet", async () => {
  const E = P("einsatzleiter", "Emil Leitung");
  for (const s of ["Max Muster raus morgen, er ist krank, nimm Erika Beispiel dafür", "Max Muster ist morgen krank, Erika Beispiel springt ein", "Max Muster ist morgen krank, dafür Erika Beispiel", "Melde Max Muster morgen krank und setz Erika Beispiel ein"]) {
    const b = await sag(s, E); if (!b || !b.buero || !b.auftrag) continue; expect(b.auftrag.schritte[0].args.faelle.map((f) => f.name), s).toEqual(["Max Muster"]); expect(texte(b), s).toContain("Erika Beispiel ist damit noch nicht als Ersatz geplant.");
  }
  const erste = await sag("Max Muster raus morgen, er ist krank, nimm Erika Beispiel dafür", E); expect(erste.auftrag.schritte[0].args).toMatchObject({ typ: "krank", ab: "2026-12-25" });
  const zwei = await sag("Melde Max Muster und Erika Beispiel morgen krank", E); expect(zwei.auftrag.schritte[0].args.faelle.map((f) => f.name).sort()).toEqual(["Erika Beispiel", "Max Muster"]);
});

it("ein Name, den niemand hat, nimmt nie den Antrag eines anderen, auch klein gesprochen (« Urlaub von elfe genehmigen », Z0 25.12.)", async () => {
  await sSet("state:antraege", ANTRAEGE().filter((a) => a.id === "u3"));   // ein einziger Antrag wartet, von jemand anderem
  for (const s of ["Genehmige den Urlaub von elfe", "Lehne den Urlaub von elfe ab: zu wenig Leute", "Genehmige den Antrag von elfe"]) expect(halt(await sag(s)), s).toContain("elfe");
  expect(texte(await sag("Genehmige den Urlaub von stefan probe"))).toContain("Stefan Probe");
  expect(texte(await sag("Genehmige den Urlaub von februar"))).toContain("Stefan Probe"); expect(antrag("u3").status).toBe("eingereicht");
});
