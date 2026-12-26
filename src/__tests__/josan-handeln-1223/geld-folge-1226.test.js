// S1, 26.12.2026 (Auftrag von COORD) — « trag für alle 15 Euro ein, außer Stefan » nach « wem fehlt der Stundensatz », « zieh das im Februar ab » nach dem Vorschuss. Karte, Ja, echte Tür, nachgelesen, Zurück. Erfundene Welt.
import { it, expect, vi, beforeEach } from "vitest"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const rpcs = []; let antwort = () => null;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async (name, args) => { rpcs.push([name, args]); return { data: antwort(name, args), error: null }; }, auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");

const JETZT = new Date(); const T = (n) => berlinTagPlus(berlinTag(JETZT), n);
const MA = [{ id: "m1", name: "Max Muster", email: "max@beispiel.test" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Muster" }, { id: "m4", name: "Stefan Probe" }];
const mo = (() => { let d = T(7); while (new Date(`${d}T12:00:00Z`).getUTCDay() !== 1) d = new Date(Date.parse(`${d}T12:00:00Z`) + 864e5).toISOString().slice(0, 10); return d; })();
const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WOCHE = { tag: "KWx", monday: mo, blocks: [{ titles: sieben(() => "Hanau"), days: sieben(() => ({ uhrzeit: "06:00-14:00", anr: "A-1" })), pers: [
  { perDay: sieben((d) => (d === 1 ? { gemeldet: "Max Muster", maId: "m1", funktion: "150 SA", status: "bestaetigt" } : {})) }, { perDay: sieben((d) => (d === 1 ? { gemeldet: "Erika Beispiel", maId: "m2", funktion: "100 SI", status: "bestaetigt" } : {})) }] }] };
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [WOCHE] } };
const M = { drole: "master", person: { name: "Mia Master" } };
const karte = (satz, { kontext = M, welt = WELT, lesen = {}, jetzt = JETZT } = {}) => { const b = bueroBefehl(satz, { welt, kontext, jetzt }); return b && b.buero ? bueroLesen(b, { welt, kontext, jetzt, lesen }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, k = M) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => (b.pruefungen.at(-1) || {}).text || "";
const ist = async (satz, id, opt) => { const b = await karte(satz, opt); expect(b && b.buero && b.buero.id, satz).toBe(id); return b; };
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE);
  for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" });
  rpcs.length = 0; antwort = () => null; MEM["app:stammdaten"] = { mitarbeiter: MA.map((m) => ({ ...m })), kunden: [] };
});

const dateien = []; vi.mock("../../lib/dateiAusgabe.js", async (o) => ({ ...(await o()), dateiAusgeben: async (d) => { dateien.push([d.name, d.blob]); return { ok: true }; } }));
const { packWeek } = await import("../../lib/woche.js");
const planHin = (w = WOCHE) => { MEM["plan:index"] = [w.tag]; MEM["plan:week:" + w.tag] = packWeek(JSON.parse(JSON.stringify(w))); };

const { queryClient } = await import("../../data/queryClient.js"); const { setBestaetigungsTor } = await import("../../lib/woche.js"); const { monatText } = await import("../../modules/assistent/voll1224/geldHilfe.js");
/** Le mois passé, avec deux personnes qui ont travaillé le mardi. */
const hin = () => {
  queryClient.clear(); setBestaetigungsTor(null); const h = new Date(); const d = new Date(Date.UTC(h.getUTCFullYear(), h.getUTCMonth() - 1, 8)); while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1);
  const montag = d.toISOString().slice(0, 10); const w = JSON.parse(JSON.stringify(WOCHE)); w.tag = "KWv"; w.monday = montag; planHin(w);
  MEM["app:stammdaten"] = { mitarbeiter: MA.map((m, i) => ({ ...m, datevPersonalnr: String(100 + i) })), kunden: [] }; MEM["state:lohnsaetze"] = { loehne: { m1: { std: 15 }, m2: { std: 15 } } }; MEM["state:lohnkonfig"] = { nurBestaetigt: false }; dateien.length = 0; return montag.slice(0, 7);
};
const L = { drole: "lohn", person: { name: "Lo Lohn" } }; const rot = (lauf) => JSON.stringify(lauf.bericht);

const antrag = (x) => ({ id: "v1", typ: "vorschuss", mitarbeiterId: "m1", name: "Max Muster", betrag: 60, status: "beantragt", createdAt: "2026-01-02T10:00:00Z", updatedAt: "2026-01-02T10:00:00Z", ...x });
const { gespraech } = await import("../../modules/assistent/gespraech1226.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { gewacht } = await import("../../modules/assistent/voll1224/kartenWache.js"), { abzugFaelligkeit } = await import("../../modules/antraege/logic.js"), { abzugMonatIm, abzugTeil, monatBleibt } = await import("../../modules/assistent/voll1224/abzugMonat1226.js");
const J = new Date("2026-12-26T09:00:00Z"), O = (jetzt) => ({ welt: WELT, kontext: L, jetzt }), sag = (q, faden, jetzt = J) => gespraech(q, { faden, ...O(jetzt), ordre: (s) => !!bueroBefehl(s, O(jetzt)) }) || {};
const K = (s, jetzt = J, mehr = {}) => ({ id: "k", text: s, stand: "offen", befehl: bueroBefehl(s, O(jetzt)), ...mehr }), WER = [{ id: "a", text: "Wer hat keinen Stundensatz?", f: { art: "antwort", saetze: [{ text: "3 Personen haben keinen Stundensatz.", kopf: true }, { text: "Erika Beispiel" }] } }];
const kond = () => (MEM["state:lohnkonditionen"] || []).filter((k) => !k.zurueckgenommen).map((k) => [k.mitarbeiterId, k.wert, k.gueltigAb]), saetzeDa = () => { MEM["state:lohnsaetze"] = { loehne: { m1: { std: 20 } } }; }, BASIS = "Setz den Stundensatz für alle ohne Stundensatz auf 15 €";

it("« für alle 15 Euro, außer … » : jede Person mit Namen auf der Karte, die Ausgenommene auch, nichts vor dem Ja ; alles zurück", async () => {
  saetzeDa(); const r = sag("Trag für alle 15 Euro ein ab Januar, außer Erika", WER); expect(r.satz).toBe(`${BASIS} ab Januar, außer Erika Beispiel`);
  const b = await ist(r.satz, "stundensatz", { kontext: L, jetzt: J }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen).toEqual([["Für 2 Personen", "Stefan Muster, Stefan Probe"], ["Nicht dabei", "Erika Beispiel"], ["Neuer Stundensatz", "15,00 €"], ["Gilt ab", "01.01.2027"]]); expect(kond()).toEqual([]);
  expect(gewacht([r.satz, "Trag für alle 15 Euro ein ab Januar, außer Erika"], b, O(J))).toBe(b); const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(kond()).toEqual([["m3", 15, "2027-01-01"], ["m4", 15, "2027-01-01"]]); await ja(b, L); expect(kond()).toHaveLength(2);
  const z = await zurueck(lauf); expect(z.ok, JSON.stringify(z)).toBe(true); expect(kond()).toEqual([]);
});
it("ohne Beginn fragt die Karte ; wer schon einen Satz oder ein festes Gehalt hat, bleibt unberührt", async () => {
  saetzeDa(); MEM["state:buerokonfig"] = { m4: { modus: "fix" } }; const b = await karte(sag("Trag für alle fünfzehn Euro ein", WER).satz, { kontext: L, jetzt: J }); expect(b.blockiert).toBe(true); expect(grund(b)).toMatch(/^Ab wann/u); expect(b.entwurf.zeilen).toEqual([["Für 2 Personen", "Erika Beispiel, Stefan Muster"], ["Neuer Stundensatz", "15,00 €"], ["Gilt ab", "fehlt"], ["Mit festem Gehalt, bleibt", "Stefan Probe"]]);
  MEM["state:monatsabschluss"] = { "2027-01": { monat: "2027-01", status: "geschlossen" } }; expect(grund(await karte(`${BASIS} ab Januar`, { kontext: L, jetzt: J }))).toContain("Januar 2027 ist abgeschlossen");
  for (const [s, t] of [[`${BASIS} ab Januar, außer Zorro`, "Diesen Namen kenne ich nicht"], [`${BASIS} ab Januar, außer Stefan`, "Mehrere Personen heißen so"], ["Setz den Stundensatz für alle ohne Stundensatz auf 150 € ab Februar", "ungewöhnlich hoher"]]) { const k = await karte(s, { kontext: L, jetzt: J }); expect(k.blockiert, s).toBe(true); expect(grund(k), s).toContain(t); }
});
it("alle, auch mit Stundensatz : alt und neu je Person, außer der Ausgenommenen ; zurück steht der alte Satz da", async () => {
  MEM["state:lohnsaetze"] = { loehne: { m1: { std: 20 }, m2: { std: 15 }, m3: { std: 18 } } }; const p = await karte("Erhöh alle Stundensätze um 1 Euro ab Februar, außer Erika", { kontext: L, jetzt: J }); expect(p.blockiert, grund(p)).toBe(false);
  expect(p.entwurf.zeilen).toEqual([["Für 2 Personen", "Max Muster: 20,00 €, neu 21,00 €; Stefan Muster: 18,00 €, neu 19,00 €"], ["Nicht dabei", "Erika Beispiel"], ["Mehr je Stunde", "1,00 €"], ["Gilt ab", "01.02.2027"], ["Ohne Stundensatz, bleibt", "Stefan Probe"]]);
  const lauf = await ja(p, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(kond()).toEqual([["m1", 21, "2027-02-01"], ["m3", 19, "2027-02-01"]]); expect((await zurueck(lauf)).ok).toBe(true); expect(kond()).toEqual([]);
  const s = await karte("Setz den Stundensatz für alle außer Max auf 15 Euro ab Februar", { kontext: L, jetzt: J }); expect(s.blockiert, grund(s)).toBe(false); expect(s.entwurf.zeilen).toEqual([["Für 2 Personen", "Stefan Muster: 18,00 €, neu 15,00 €; Stefan Probe: bisher keiner, neu 15,00 €"], ["Nicht dabei", "Max Muster"], ["Neuer Stundensatz", "15,00 €"], ["Gilt ab", "01.02.2027"], ["Hat diesen Betrag schon", "Erika Beispiel"]]);
});
it("viele Stundensätze : ein Schreiben, alle oder niemand ; Spur und Nachricht je Person ; ein ersetzter Satz kommt zurück", async () => {
  MEM["state:lohnsaetze"] = { loehne: { m1: { std: 20 }, m2: { std: 15 }, m3: { std: 18 } } }; const satz = "Erhöh alle Stundensätze um 1 Euro ab Februar", b = await karte(satz, { kontext: L, jetzt: J }); expect(b.blockiert, grund(b)).toBe(false); expect(b.auftrag.schritte).toHaveLength(1); expect(b.auftrag.schritte[0].text).toBe("Den neuen Stundensatz für 3 Personen ab 01.02.2027 eintragen");
  const alt = MEM["state:lohnkonditionen"]; let mal = 0, wert = alt; Object.defineProperty(MEM, "state:lohnkonditionen", { configurable: true, enumerable: true, get: () => wert, set: (v) => { mal += 1; wert = v; } });
  const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(mal).toBe(1); expect(kond()).toEqual([["m1", 21, "2027-02-01"], ["m2", 16, "2027-02-01"], ["m3", 19, "2027-02-01"]]); delete MEM["state:lohnkonditionen"]; MEM["state:lohnkonditionen"] = wert;
  await vi.waitFor(() => { const s = JSON.stringify([rpcs, MEM]); for (const m of ["m1", "m2", "m3"]) expect(s.split(`lohn-kondition:lohn:`).length - 1, m).toBeGreaterThanOrEqual(3); });
  // dieselbe Karte, inzwischen hat jemand Erika geändert : niemand bekommt etwas
  const b2 = await karte("Erhöh alle Stundensätze um 2 Euro ab Februar", { kontext: L, jetzt: J }); expect(b2.blockiert, grund(b2)).toBe(false); MEM["state:lohnkonditionen"] = MEM["state:lohnkonditionen"].map((k) => (k.mitarbeiterId === "m2" ? { ...k, wert: 30, gesetztAm: "2026-12-26T10:00:00Z" } : k)); const l2 = await ja(b2, L); expect(l2.ok).toBe(false); expect(rot(l2)).toContain("Inzwischen geändert: Erika Beispiel. Es ist bei niemandem etwas geändert."); expect(kond().map((k) => k[1])).toEqual([21, 30, 19]);
  // ein Satz am selben Tag wird ersetzt ; zurück steht der alte wieder da
  const b3 = await karte("Erhöh alle Stundensätze um 2 Euro ab Februar", { kontext: L, jetzt: J }), l3 = await ja(b3, L); expect(l3.ok, rot(l3)).toBe(true); expect(Object.fromEntries(kond().map((k) => [k[0], k[1]]))).toEqual({ m1: 23, m2: 32, m3: 21 }); const z = await zurueck(l3); expect(z.ok, JSON.stringify(z)).toBe(true); expect(Object.fromEntries(kond().map((k) => [k[0], k[1]]))).toEqual({ m1: 21, m2: 30, m3: 19 });
  // der Monat wird nach der Karte geschlossen : die Tür sagt nein, für alle
  const b4 = await karte("Erhöh alle Stundensätze um 3 Euro ab Februar", { kontext: L, jetzt: J }); MEM["state:monatsabschluss"] = { "2027-02": { monat: "2027-02", status: "geschlossen" } }; queryClient.clear(); const l4 = await ja(b4, L); expect(l4.ok).toBe(false); expect(Object.fromEntries(kond().map((k) => [k[0], k[1]]))).toEqual({ m1: 21, m2: 30, m3: 19 });
});
it("Folgen auf der wartenden Karte", () => {
  const k = `${BASIS} ab Januar, außer Erika Beispiel`; for (const [von, q, s] of [[BASIS, "außer Erika", `${BASIS}, außer Erika Beispiel`], [BASIS, "ausa erika", `${BASIS}, außer Erika Beispiel`], [k, "Stefan auch nicht", `${k} und Stefan`], [k, "stefan muster net", `${k} und Stefan Muster`], [BASIS, "ab Januar", `${BASIS} ab Januar`], [k, "Stefan Muster auch nicht", `${k} und Stefan Muster`], [k, "nein, ab Februar", `${BASIS} ab Februar, außer Erika Beispiel`], [k, "nein, 16", `${k.replace("15", "16")}`], [`${BASIS} ab Januar, außer Stefan`, "Stefan Muster", `${BASIS} ab Januar, außer Stefan Muster`]]) { const r = sag(q, [...WER, K(von)]); expect(r.satz, `${von} → ${q}`).toBe(s); expect(r.statt && r.statt.id).toBe("k"); }
  for (const q of ["Trag für alle 15 Euro Vorschuss ein", "Wer verdient alle 15 Euro?"]) expect((sag(q, WER).satz || ""), q).not.toMatch(/Stundensatz für alle/u); expect(sag("Trag für alle 15 Euro ein", [{ id: "a", text: "Wer ist krank?", f: { saetze: [{ text: "2 Personen sind krank." }] } }]).satz || "").not.toMatch(/Stundensatz/u);
});
it("frei gesagt, mit Ausnahme : derselbe Weg", () => { const o = O(J), u = (q) => unterwegs(q, { ...o, faden: [], ordre: (s) => !!bueroBefehl(s, o), karte: (s) => ((bueroBefehl(s, o) || {}).buero || {}).id || null, kennt: () => false }); expect(u("Trag für alle ohne Stundensatz 15 Euro ein ab Januar außer Erika")).toBe(null); });

const plus = (m, n) => { const [j, k] = m.split("-").map(Number), i = j * 12 + k - 1 + n; return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`; };
it("der Monat des Abzugs, aus dem Satz", () => {
  for (const [s, m] of [["Zieh den Vorschuss von Max im Februar ab", "2027-02"], ["Zieh den Vorschuss vom November im Januar ab", "2027-01"], ["Zieh es mit dem Märzlohn ab", "2027-03"], ["Zieh das vom Lohn im Februar 2028 ab", "2028-02"], ["Zieh das nächsten Monat ab", null], ["Zieh das im nächsten Monat ab", "2027-01"], ["Zieh den Vorschuss von Max ab", null]]) expect((abzugMonatIm(s, J) || {}).monat ?? null, s).toBe(m); expect(abzugMonatIm("Zieh das im November ab", J).unklar).toBe("2027-11");
  for (const [s, m] of [["Gib Max 200 Euro Vorschuss, Abzug im Februar", "2027-02"], ["Gib Max im Januar 200 Euro Vorschuss", null], ["Gib Max 200 Euro Vorschuss und zieh es im März ab", "2027-03"], ["Gib Max 200 Euro Vorschuss, im Februar abziehen", "2027-02"]]) expect((abzugTeil(s, J) || {}).monat ?? null, s).toBe(m);
  expect(monatBleibt("gib dem max 200 vorschuss, abzug im februar", "Gib Max Muster 200 Euro Vorschuss", J)).toBe("Gib Max Muster 200 Euro Vorschuss, Abzug im Februar 2027"); expect(monatBleibt("gib dem max 200 vorschuss", "Gib Max Muster 200 Euro Vorschuss", J)).toBe("Gib Max Muster 200 Euro Vorschuss");
});
it("« zieh das im Februar ab » nach dem Vorschuss", () => {
  const V1 = "Trag für Max Muster 200 € Vorschuss ein"; for (const q of ["zieh das im Februar ab", "Zieh es ihm im Februar ab", "Abzug im Februar", "im Februar abziehen", "und zieh ihm das im Februar vom Lohn ab"]) { const r = sag(q, [K(V1)]); expect(r.satz, q).toBe(`${V1}, Abzug im Februar 2027`); expect(r.statt.id).toBe("k"); }
  expect(sag("nein, im März", [K(`${V1}, Abzug im Februar 2027`)]).satz).toBe(`${V1}, Abzug im März 2027`); expect(sag("zieh das im März ab", [K("Zieh den Vorschuss von Max Muster im Februar vom Lohn ab: vereinbart")]).satz).toBe("Zieh den Vorschuss von Max Muster im März 2027 vom Lohn ab: vereinbart");
  expect(sag("zieh das im Februar ab", [K(V1, J, { stand: "lauf", lauf: { ok: true } })]).satz).toBe("Zieh den Vorschuss von Max Muster im Februar 2027 vom Lohn ab"); expect(sag("zieh das im Februar ab", [{ id: "a", text: "Wer ist krank?", f: { saetze: [{ text: "Max Muster ist krank." }] } }]).satz || "").not.toMatch(/Vorschuss/u);
});
it("neuer Vorschuss mit Abzugsmonat : die Karte sagt ihn, die Tür schreibt ihn, abgezogen wird noch nichts", async () => {
  hin(); const frueh = abzugFaelligkeit(new Date().toISOString()).slice(0, 7), spaet = plus(frueh, 1), S = "Trag für Max Muster 200 € Vorschuss ein, Abzug im", b = await ist(`${S} ${monatText(spaet)}`, "vorschuss-neu", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen).toContainEqual(["Abzug vom Lohn", monatText(spaet)]); expect(MEM["state:sonstige_antraege"]).toBeUndefined();
  const lauf = await ja(b, L), v = () => MEM["state:sonstige_antraege"].antraege[0]; expect(lauf.ok, rot(lauf)).toBe(true); expect([v().status, v().abzugFaellig, (v().abzuege || []).length]).toEqual(["genehmigt", `${spaet}-15`, 0]); expect((await zurueck(lauf)).ok).toBe(true);
  queryClient.clear(); MEM["state:sonstige_antraege"] = undefined; const zu = await karte(`${S} ${monatText(plus(frueh, -1))}`, { kontext: L }); expect(zu.blockiert).toBe(true); expect(grund(zu)).toContain(`frühestens im Lohn ${monatText(frueh)}`);
  MEM["state:sonstige_antraege"] = { antraege: [antrag({})] }; queryClient.clear(); const g = await karte(`Genehmige den Vorschuss von Max Muster, Abzug im ${monatText(spaet)}`, { kontext: L }); expect(g.blockiert, grund(g)).toBe(false); expect((await ja(g, L)).ok).toBe(true); expect(v().abzugFaellig).toBe(`${spaet}-15`);
});
it("offener Vorschuss : der gesagte Monat gilt, ein früherer als vereinbart nicht", async () => {
  const m = hin(), da = () => { queryClient.clear(); MEM["state:sonstige_antraege"] = { antraege: [antrag({ status: "genehmigt", abzugFaellig: `${m}-15` })] }; }, spaet = plus(m, 1); da();
  const b = await ist(`Zieh den Vorschuss von Max Muster im ${monatText(spaet)} vom Lohn ab`, "vorschuss-abzug", { kontext: L }); expect(b.blockiert, grund(b)).toBe(false); expect(b.entwurf.zeilen).toContainEqual(["Lohn", monatText(spaet)]); const lauf = await ja(b, L); expect(lauf.ok, rot(lauf)).toBe(true); expect(MEM["state:sonstige_antraege"].antraege[0].abzuege).toMatchObject([{ monat: spaet, betrag: 60 }]); expect((await zurueck(lauf)).ok).toBe(true);
  da(); const f = await karte(`Zieh den Vorschuss von Max Muster im ${monatText(plus(m, -1))} vom Lohn ab`, { kontext: L }); expect(f.blockiert).toBe(true); expect(grund(f)).toContain("frühestens"); expect((await karte("Zieh den Vorschuss von Max Muster vom Lohn ab", { kontext: L })).entwurf.zeilen).toContainEqual(["Lohn", monatText(m)]);
});
it("viele Schritte: die Karte zählt mit, zwei zählen nicht", async () => {
  const { auftragAusfuehren } = await import("../../lib/assistent/auftragLauf.js"); const lauf = async (n) => { const g = []; const r = await auftragAusfuehren({ id: "x", titel: "Probe", stufe: "vorbereiten", schritte: Array.from({ length: n }, (_, i) => ({ porte: "probe", text: `Schritt ${i}`, args: {} })) }, { akteur: { name: "Eva Probe", rolle: "chefin" }, tueren: { probe: async () => ({ ok: true }) }, fortschritt: (f) => g.push(`${f.fertig}/${f.alle}`) }); expect(r.ok).toBe(true); return g; };
  expect(await lauf(4)).toEqual(["0/4", "1/4", "2/4", "3/4"]); expect(await lauf(2)).toEqual([]);
});
