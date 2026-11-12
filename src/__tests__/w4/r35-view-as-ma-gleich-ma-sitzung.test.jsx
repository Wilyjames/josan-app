// ============================================================
//  r35 A4/A8 (28.10.2026, Koordination) — DIE GELIEHENE ANSICHT ZEIGT
//  GENAU, WAS DIE MA-SITZUNG ZEIGT.
//
//  Seit 20261029180600 liest die MA-Sitzung ihre Schlüssel als TEIL (die
//  eigenen Zeilen, E1–E9), die Dispo liest unverändert GANZ. viewAsMa (die
//  Dispo schaut in die Ansicht eines MA) rendert denselben Schirm
//  (App.jsx#MA) mit den GANZEN Werten ; der MA selbst mit dem Teil. Wenn
//  der Teil etwas wegnimmt, das der MA-Schirm zeigt, sieht die Dispo in
//  der geliehenen Ansicht etwas anderes als der MA am Handy — eine
//  Regression des Loses « nur eigene Zeilen ».
//
//  Gemessen : dieselbe Welt (PGlite, alle Migrationen), gelesen einmal als
//  Dispo (master) und einmal als MA-Konto, je über den Leseweg von
//  supabase.js#get (die Zeile, sonst app_state_eigen_lesen). Dann rendert
//  der ECHTE Schirm (MA, exportiert aus App.jsx) jeden der sieben Reiter
//  (/ma/<reiter>) mit beiden Lesungen — das HTML muss gleich sein.
//   ① je Reiter : gleich, und die Welt der Dispo trägt wirklich mehr ;
//   ② die geliehene Ansicht selbst (viewAs) : « Heute » gleich ;
//   ③ die Bank sieht eine zu enge Projektion : fehlt im Teil der Kollege
//     derselben Schicht (E1), unterscheidet sich der Plan-Reiter.
//  Paneele, die im Effekt laden : die Fahrgemeinschaft (useQuery) bekommt
//  ihren Cache aus der gelesenen Welt ; Material und Fuhrpark (und die
//  Fahrgemeinschaft noch einmal, echt geladen) prüft die Browser-Bank
//  scripts/r35/view-as-ma-browser-bank.mjs.
//  Befund (28.10) : die geliehene Ansicht zeigte den GRUND einer fremden
//  Absage (« Abgesagt: Carla Clever (Arzttermin) »), den der MA nie liest
//  (E9) — der Schirm zeigt einen Grund jetzt nur beim eigenen Eintrag.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
// 08.11.2026 · FIX-TEAM (ordre de A) : horloge FIGÉE au lundi 09.11.2026 07:00Z, avant le calcul de `montag`/`morgen`.
// Sans elle, le banc dépendait du jour de la semaine : le dimanche, les Schichten (lun.–mer. de la semaine courante)
// étaient passées, donc archivées, et ① rougissait sans défaut. Seule la date est simulée (les minuteries restent
// réelles : PGlite) ; les assertions sont inchangées.
vi.hoisted(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-09T07:00:00Z") }); });
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000035c0001";
const MASTER = "00000000-0000-4000-8000-0000035c0002";
const NAME = "Anna Muster";

const montag = (() => { const d = new Date(); const t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return d.toISOString().slice(0, 10); })();
const tagIso = (n) => { const d = new Date(montag + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const WOCHE = "plan:week:KW44";
// Fahrgemeinschaften : das Paneel zeigt nur Fahrten ab heute (Ortszeit) — morgen.
const morgen = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); })();
const WERTE = {
  "app:stammdaten": { mitarbeiter: [
    { id: "m-1", name: "Anna Muster", tel: "0151-1", email: "anna@r35c.test", pin: "1111", geburtstag: "1990-01-01", funktionen: ["150"] },
    { id: "m-2", name: "Bert Beispiel", tel: "0151-2", email: "bert@r35c.test", pin: "2222", geburtstag: "1991-02-02", funktionen: ["300"] },
    { id: "m-3", name: "Carla Clever", tel: "0151-3", email: "carla@r35c.test", pin: "3333", geburtstag: "1992-03-03", funktionen: ["300"] }],
    baustellen: [{ id: "bs1", name: "Nord" }] },
  [WOCHE]: { tag: "KW44", monday: montag + "T00:00:00.000Z", blocks: [
    { a: "Nord, Hauptstr. 1", rn: "R1", t: ["Nord", "Nord", "Nord", "", "", "", ""],
      d: [["07:00", "Kunde A"], ["07:00", "Kunde A"], ["07:00", "Kunde A"], null, null, null, null],
      p: [[["150 SA", "Anna Muster", "", "", "m-1", ""], ["150 SA", "Anna Muster", "", "", "m-1", ""], null],
          [["300", "Bert Beispiel", "", "1", "m-2", ""], null, ["300", "Bert Beispiel", "", "", "m-2", ""]]],
      m: [["0", "Absperrgitter", 5, "geplant", "Lager"]] },
    { a: "Süd, Weg 2", rn: "R2", t: ["Süd", "", "", "", "", "", ""], d: [["06:00", "Kunde B"], null, null, null, null, null, null],
      p: [[["300", "Carla Clever", "", "", "m-3", ""]]], m: [["0", "Bake", 3, "geplant", "Lager"]] }] },
  "state:msgs": [
    { id: "x1", maId: "m-1", from: "ma", text: "Hallo", ts: "2026-10-26T06:00:00.000Z" },
    { id: "x4", maId: "m-1", from: "dispo", text: "Morgen 7 Uhr Nord", ts: "2026-10-26T07:00:00.000Z" },
    { id: "x2", maId: "m-2", from: "ma", text: "Hier Bert Beispiel", ts: "2026-10-26T06:30:00.000Z" },
    { id: "x3", maId: "m-3", from: "dispo", text: "An Carla Clever", ts: "2026-10-26T06:40:00.000Z" }],
  "state:anwesen": {
    "KW44_0_0_0": { st: "da" },
    "KW44_0_0_1": { st: "krank", grund: "Grippe", wer: "Bert Beispiel", notiz: "privat" },
    "KW44_0_2_1": { st: "da", wer: "Bert Beispiel" },
    "KW44_1_0_0": { st: "da", wer: "Carla Clever" } },
  "state:psaq": {
    "KW44_0_0_0": { ok: true, wer: "Anna Muster" },
    "KW44_0_0_1": { ok: true, wer: "Bert Beispiel" },
    "KW44_1_0_0": { ok: true, wer: "Carla Clever" } },
  "state:ln": {
    "KW44|0|0": { wer: "Bert Beispiel", fileId: "f-ln1", st: "ok" },
    "KW44|0|2": { wer: "Bert Beispiel", fileId: "f-ln2" },
    "KW44|1|0": { wer: "Carla Clever", fileId: "f-ln3" } },
  "state:antraege": [
    { id: "a1", name: "Anna Muster", maId: "m-1", typ: "urlaub", von: tagIso(4), bis: tagIso(4), status: "beantragt" },
    { id: "a2", name: "Bert Beispiel", maId: "m-2", typ: "krank", von: tagIso(0), bis: tagIso(0), status: "genehmigt", grund: "Grippe", detail: "AU" },
    { id: "a3", name: "Bert Beispiel", maId: "m-2", typ: "urlaub", von: tagIso(5), bis: tagIso(6), status: "genehmigt" },
    { id: "a4", name: "Carla Clever", maId: "m-3", typ: "krank", von: tagIso(0), bis: tagIso(0), status: "genehmigt" }],
  "state:fahrgemeinschaften": { fahrgemeinschaften: [
    { id: "fg1", datum: morgen, baustelle: "Nord", status: "Bestätigt", plaetze: 3, treffpunkt: "Bahnhof Nord", abfahrtZeit: "06:15",
      fahrer: { maId: "m-2", name: "Bert Beispiel" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }],
      absagen: { "m-3": { grund: "Arzttermin", name: "Carla Clever", ts: "2026-10-26T08:00:00Z" } },
      empfangZurueckgezogen: { "m-1": { grund: "Kind krank", name: "Anna Muster", ts: "2026-10-26T09:00:00Z" } } },
    { id: "fg2", datum: morgen, baustelle: "Süd", status: "Bestätigt", plaetze: 4, treffpunkt: "Bei Carla Clever", abfahrtZeit: "05:30",
      fahrer: { maId: "m-3", name: "Carla Clever" }, mitfahrer: [{ maId: "m-2", name: "Bert Beispiel" }] }] },
};
// Was die App aus jedem Schlüssel in den Schirm reicht (App.jsx, Ladewelle « lade »).
const PROPS_AUS = { "state:msgs": "msgs", "state:antraege": "antraege", "state:anwesen": "anwesen", "state:psaq": "psaq", "state:ln": "lnState" };

let db, MA, h, prerenderToNodeStream, QueryClient, QueryClientProvider, unpackWeek, normSd, MA_ADRESS_TABS;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
};
/** Was das Konto von `key` liest : die Zeile, sonst der Teil (wie supabase.js#get). */
const liest = (sub, key) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return JSON.parse(z[0].value);
  const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [key]);
  return r && r.value != null ? JSON.parse(r.value) : null;
});
const welt = async (sub) => Object.fromEntries(await Promise.all(Object.keys(WERTE).map(async (k) => [k, await liest(sub, k)])));

const noop = () => {};
/** Der Schirm des MA, wie App.jsx ihn mit `shared` rendert, auf dem Reiter /ma/<reiter>.
 *  prerender wartet die faulen Teile (Suspense) ab : jeder Reiter ganz, nie sein Platzhalter. */
async function schirm(w, reiter, extra = {}) {
  window.location.pathname = "/ma/" + reiter;
  const props = {
    data: { weeks: [unpackWeek(w[WOCHE])], stammdaten: normSd(w["app:stammdaten"]) },
    name: NAME, wi: 0, hinweise: {}, conf: {}, lohn: [], qualis: [], ist: {}, verf: {}, ui: {},
    //  06.11.2026, ordre de le propriétaire (hotfix Schicht) : la Schicht n'existe pour le Mitarbeiter qu'ENVOYÉE (state:wa).
    waState: { [`KW44_${NAME.toLowerCase()}`]: "2026-01-01T00:00:00.000Z" },
    antraege: [], msgs: [], anwesen: {}, psaq: {}, lnState: {},
    toast: noop, setWi: noop, updateWeek: noop, setAntraege: noop, setConf: noop, setMsgs: noop, setStammdaten: noop,
    onHome: noop, onTutorial: noop, setQualis: noop, setLnState: noop, setIst: noop, setPsaq: noop, setAnwesen: noop,
    mutiereAnwesen: noop, setVerf: noop, setUi: noop, setUiWieImHaus: noop, setWaState: noop, ...extra };
  for (const [k, p] of Object.entries(PROPS_AUS)) if (w[k] != null) props[p] = w[k];
  // Ein Paneel, das im Effekt lädt (MaFahrgemeinschaftPanel, useQuery) : sein Cache trägt die gelesene Welt.
  const qc = new QueryClient();
  if (w["state:fahrgemeinschaften"]) qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], w["state:fahrgemeinschaften"].fahrgemeinschaften);
  const { prelude } = await prerenderToNodeStream(h(QueryClientProvider, { client: qc }, h(MA, props)));
  let html = "";
  for await (const t of prelude) html += t;
  // React 19.2 « détache » une grande frontière TERMINÉE (<!--$?--><template id="B:n"> + $RC("B:n","S:n")) :
  // son contenu est dans la page. Interdit reste : une erreur, ou une frontière sans achèvement.
  expect(html).not.toMatch(/<template data-dgst|<!--\$!-->/);
  for (const [, b] of html.matchAll(/<template id="(B:\d+)"/g)) expect(html).toContain(`$RC("${b}","S:${b.slice(2)}")`);
  return html;
}

let DISPO, EIGEN;
beforeAll(async () => {
  // die Datenbank zuerst : PGlite liest window, wenn es eins gibt.
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'anna@r35c.test'), ($2, 'master@r35c.test')", [MA1, MASTER]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@r35c.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'master@r35c.test', 'dispo', 'master')", [MASTER]);
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("window", { addEventListener: noop, removeEventListener: noop, dispatchEvent: () => true,
    location: { pathname: "/ma/heute", search: "", hostname: "localhost", href: "http://localhost/ma/heute" },
    history: { pushState: noop, replaceState: noop }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(noop);
  vi.spyOn(console, "error").mockImplementation(noop);
  ({ createElement: h } = await import("react"));
  ({ prerenderToNodeStream } = await import("react-dom/static"));
  ({ QueryClient, QueryClientProvider } = await import("@tanstack/react-query"));
  ({ MA } = await import("../../legacy/App.jsx"));
  ({ unpackWeek } = await import("../../lib/woche.js"));
  ({ normSd } = await import("../../lib/lohn.js"));
  ({ MA_ADRESS_TABS } = await import("../../lib/navigation/adresse.js"));

  DISPO = await welt(MASTER);
  EIGEN = await welt(MA1);
}, 600000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); if (db) await db.close(); });

describe("r35 A4/A8 · viewAsMa zeigt genau, was die MA-Sitzung zeigt", () => {
  it("die Dispo liest die Welt ganz, der MA nur seinen Teil (sonst wäre der Vergleich leer)", () => {
    for (const k of Object.keys(WERTE)) expect(DISPO[k], k).toEqual(WERTE[k]);
    const fremd = (w) => JSON.stringify(w).split("Carla Clever").length - 1;
    expect(fremd(EIGEN)).toBeLessThan(fremd(DISPO));
    expect(EIGEN["state:msgs"].map((m) => m.id)).toEqual(["x1", "x4"]);
  });

  it("die sieben Reiter sind die des Schirms, und jede Adresse öffnet wirklich ihren Reiter", async () => {
    // 07.11 T2-a v20 (recalage nommé) : « tank » s'ajoute ; antr et profil gardent leur adresse hors barre.
    expect([...MA_ADRESS_TABS]).toEqual(["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"]);
    const html = [];   // nacheinander : der Schirm liest die Adresse beim ersten Rendern
    for (const r of MA_ADRESS_TABS) html.push(await schirm(DISPO, r));
    expect(new Set(html).size).toBe(MA_ADRESS_TABS.length);
  });

  for (const reiter of ["heute", "plan", "stunden", "chat", "material", "antr", "profil"]) {
    it(`① /ma/${reiter} : der Schirm mit der Welt der Dispo = der Schirm mit dem Teil des MA`, async () => {
      const d = await schirm(DISPO, reiter);
      expect(await schirm(DISPO, reiter)).toBe(d);   // der Schirm ist bei gleicher Welt stabil
      expect(d.length).toBeGreaterThan(1000);
      expect(d).toContain(NAME);
      expect(await schirm(EIGEN, reiter)).toBe(d);
    });
  }

  it("① was der Schirm zeigt, steht wirklich darin : die eigene Schicht, der Kollege, die Nachricht der Dispo", async () => {
    const plan = await schirm(EIGEN, "plan");
    expect(plan).toContain("Kunde A");
    expect(plan).toContain("Bert Beispiel");      // Team derselben Schicht (E1)
    expect(plan).not.toContain("Carla Clever");
    // Reiter Chat : die ungelesene Nachricht der Dispo (x4) zählt im Reiter, der Kollege steht im Schicht-Chat.
    const chat = (await schirm(EIGEN, "chat")).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    // 07.11 T2-a v20 (recalage nommé) : le Reiter s'appelle « Team », suivi de « Tank ».
    expect(chat).toMatch(/Team 1 Tank Material/);
    expect(chat).toContain("Bert");
  });

  it("① Fahrgemeinschaft (Reiter Profil) : die eigene Fahrt ; der Grund einer fremden Absage nie, der eigene ja", async () => {
    const t = (await schirm(DISPO, "profil")).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    expect(t).toContain("Bahnhof Nord");
    expect(t).toContain("Carla Clever");          // wer abgesagt hat, steht da (E9)
    expect(t).not.toContain("Arzttermin");        // warum, nicht — auch nicht in der Welt der Dispo
    expect(t).toContain("Kind krank");            // der eigene Grund bleibt
    expect(t).not.toContain("Bei Carla Clever");  // die fremde Fahrt nicht
  });

  it("② die geliehene Ansicht selbst (viewAs) : « Heute » mit der Welt der Dispo = mit dem Teil", async () => {
    const d = await schirm(DISPO, "heute", { viewAs: true });
    expect(await schirm(EIGEN, "heute", { viewAs: true })).toBe(d);
  });

  it("③ die Bank sieht eine zu enge Projektion : ohne den Kollegen derselben Schicht weicht der Plan ab", async () => {
    const eng = structuredClone(EIGEN);
    for (const b of eng[WOCHE].blocks) for (const zeile of b.p || []) for (const c of zeile || [])
      if (c && c[1] && c[1] !== NAME) { c[1] = ""; c[4] = ""; }
    expect(await schirm(eng, "plan")).not.toBe(await schirm(DISPO, "plan"));
  });
});
