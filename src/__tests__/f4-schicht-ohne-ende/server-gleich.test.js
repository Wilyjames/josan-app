// ============================================================
//  M9 (01.12.2026) · F4 e1+e2 — réserves du coordinateur : LE CLIENT ET LE JUGE DU SERVEUR, SUR UNE TABLE DE TEXTES.
//  e1 : le client (sous bestaetigung:schicht_ohne_ende_1201) lisait l'Uhrzeit par splitUhrzeit (^HH:MM-HH:MM) ; le
//       serveur (conf2_schicht_ende_plan / conf2_schicht_ende) prend les deux premiers H:MM n'importe où. « 7:00 bis 15:00 » :
//       le serveur clôt à 15:00, le client à J+2.
//  e2 : J+2 00:00 était posé en heure LOCALE (setHours) : hors de Berlin, 23 h trop tôt (UTC) ou en retard (New York).
//  Le banc joue les VRAIES fonctions du serveur (texte relu des migrations, dernière définition) dans PGlite et compare,
//  pour chaque texte, l'instant de fin et le verdict client (selbstAntwortErlaubt / …AusSnap, clé AN) à la minute.
//  À jouer sous TZ=UTC, Europe/Berlin et America/New_York. Textes et noms inventés.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { selbstAntwortErlaubt, selbstAntwortErlaubtAusSnap, F4_SCHALTER, f4SchichtEndeWieServer, f4JsonbText } from "../../modules/bestaetigung/logic.js";   // M9 (01.12) ef-6 : + f4JsonbText (hier : sans)
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { splitUhrzeit } from "../../lib/format.js";
import { berlinInstant } from "../../lib/dates.js";

const MIG = path.join(process.cwd(), "supabase", "migrations");
/** La DERNIÈRE définition d'une fonction dans les migrations, texte exact jusqu'à `$$;`. */
function definition(kopf) {
  let letzte = null;
  for (const f of fs.readdirSync(MIG).filter((x) => x.endsWith(".sql")).sort()) {
    const s = fs.readFileSync(path.join(MIG, f), "utf8");
    let i = s.indexOf(kopf);
    while (i >= 0) { const j = s.indexOf("\n$$;", i); letzte = { f, sql: s.slice(i, j + 4) }; i = s.indexOf(kopf, j); }
  }
  return letzte;
}
const PLAN = definition("create or replace function public.conf2_schicht_ende_plan(");
const SNAP = definition("create or replace function public.conf2_schicht_ende(p_snap jsonb)");

// Les textes du coordinateur, puis ce que la règle du serveur traite (nuit, point, troisième heure, minutes > 59…).
const TEXTE = ["7:00 bis 15:00", "ca. 07:00-15:00", "22:00-06:00", "06:00 – 14:30", "frei", "", "7-15", "07:00",
  "07:00-15:00", "07.00-15.00", "7:00-7:00", "07:00-24:00", "20:00-26:00", "Mo 07:00 15:00 Uhr", "07:00-15:00 P45 (12:00)",
  "123:45-15:00", "07:75-15:00", "ab 9:30", "von 6.30 bis 14.45 Uhr", "0:00-0:00",
  "7:00-15:75", "07:60-15:00", "ab 9:75", "07:00-15:00 (08:99)"];   // M9 (01.12) Nachbesserung 2 · R1 : + minutes > 59 dans le 2e H:MM, à 60, seul, au 3e (hier : 07:75 seul)
// Un mercredi ordinaire, les deux nuits de bascule (heure inexistante / ambiguë) et les J+2 qui les traversent.
const TAGE = ["2026-11-25", "2026-03-29", "2026-10-25", "2026-03-27", "2026-10-23"];
const BASCULE = ["00:00-02:30", "01:00-03:00", "22:00-02:30"];
// M9 (01.12) ef-6 (réserve M3) : des nombres que JS écrit en exponentiel et Postgres en décimal, et des décimaux ordinaires
const ZAHLWERTE = [1e-7, [1e-7, 1e-7], 1.5e-7, -2.5e-8, 1e21, 1.23e21, [1e21, 7.3], 7.3, 7.05, [7.3, 15.45], 0.000001, 1e-6, 123456789012345680000, -1e-7, 0];

const montagVon = (iso) => { const [y, m, d] = iso.split("-").map(Number); const wd = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; return { mon: new Date(Date.UTC(y, m - 1, d - wd)).toISOString().slice(0, 10), wd }; };
const FRUEH = new Date(Date.UTC(2000, 0, 1));   // M9 (01.12) R1 : bien avant tout jour du banc
const an = () => schalterLeserSetzen(() => ({ [F4_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

let db;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create table public.app_state (key text primary key, value text);`);
  await db.exec(SNAP.sql);
  await db.exec(PLAN.sql);
}, 60000);
afterAll(async () => { if (db) await db.close(); });

/** Fin selon le serveur, chemin PLAN (l'Einsatz) : plan:week:<lundi> avec blocks[0].d[wd][0] = u. */
async function serverPlan(tag, u) {
  const { mon, wd } = montagVon(tag);
  const [y, m, d] = mon.split("-").map(Number);
  const d0 = Array.from({ length: 7 }, (_, i) => (i === wd ? [u] : [""]));
  await db.query(`insert into public.app_state(key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`,
    ["plan:week:" + mon, JSON.stringify({ monday: berlinInstant(y, m, d).toISOString(), blocks: [{ d: d0 }] })]);
  const r = await db.query(`select public.conf2_schicht_ende_plan($1, $2, 'plan') as e`, [mon + "_Probe", `b0:t${wd}:p0`]);
  return { ende: r.rows[0].e, monday: berlinInstant(y, m, d).toISOString(), wd };
}
/** Fin selon le serveur, chemin SNAP sans plan : coalesce(conf2_schicht_ende(snap), …_plan(wk, sk, 'tag')). Lève → "fehler". */
async function serverSnap(tag, u) {
  const { mon, wd } = montagVon(tag);
  let s = null;
  try { s = (await db.query(`select public.conf2_schicht_ende($1::jsonb) as e`, [JSON.stringify({ d: tag, u })])).rows[0].e; }
  catch { return "fehler"; }
  if (s) return s;
  return (await db.query(`select public.conf2_schicht_ende_plan($1, $2, 'tag') as e`, [mon + "_Probe", `b0:t${wd}:p0`])).rows[0].e;
}

describe(`F4 e1+e2 — client = serveur (TZ=${process.env.TZ || "?"})`, () => {
  it("les fonctions du serveur sont relues des migrations (la dernière définition)", () => {
    expect(PLAN && PLAN.f).toBe("20261107180000_ps01_conf2_inhalt_richter.sql");
    expect(SNAP && SNAP.f).toBe("20261103090000_hotfix_conf2_vorbei_nur_einsatzleitung.sql");
    expect(PLAN.sql).toContain(`regexp_matches(coalesce(v_u, ''), '(\\d{1,2})[:.](\\d{2})', 'g')`);
  });

  // M9 (01.12) ef-6 (réserve M3 sur ef-5) : le texte du client = x::jsonb::text de PostgreSQL, à l'octet, pour des nombres
  // en notation exponentielle, des décimaux, des négatifs et des objets/tableaux qui les portent.
  it("ef-6 · f4JsonbText = x::jsonb::text (PGlite), exposants et décimaux compris", async () => {
    const abw = [];
    for (const v of [...ZAHLWERTE, { von: "07:00", bis: "15:00" }, { u: "07:00-15:00", p: "12:00" }, { a: 1e-7, bb: [1e21, -0.5] }, [], {}, true, "x"]) {
      const pg = (await db.query("select ($1::jsonb)::text t", [JSON.stringify(v)])).rows[0].t;
      const js = typeof v === "string" ? JSON.stringify(v) : f4JsonbText(v);
      if (pg !== js) abw.push(`${JSON.stringify(v)} : pg ${pg} · client ${js}`);
    }
    expect(abw).toEqual([]);
  });

  // M9 (01.12) ef-5 (réserve M3 sur ef-4) : une Uhrzeit qui n'est PAS une chaîne (objet, tableau, nombre) — le serveur lit le
  // texte JSON (->>) ; le client lisait « [object Object] » (J+2, bouton actif) là où le serveur trouve les heures et refuse.
  it("ef-5 · uhrzeit non textuelle (objet, tableau, nombre) : la fin et le verdict du client = ceux du serveur, sur les deux chemins", async () => {
    an();
    const WERTE = [{ von: "07:00", bis: "15:00" }, ["22:00", "06:00"], { u: "07:00-15:00", p: "12:00" }, 7, { x: "07:75-15:00" }, { leer: true },
      ...ZAHLWERTE];   // M9 (01.12) ef-6 (réserve M3) : + exposants et décimaux (hier : 6 valeurs)
    const abw = [];
    for (const tag of TAGE) for (const u of WERTE) {
      const { ende, monday, wd } = await serverPlan(tag, u);
      const e = { tag: wd, von: "", bis: "", uhrzeit: u };
      const snap = await serverSnap(tag, u);
      if (snap === "fehler") {   // le snap écrit lève au serveur : jamais répondable (règle de Nachbesserung 2 · R1)
        if (selbstAntwortErlaubt(e, monday, FRUEH) !== false || selbstAntwortErlaubtAusSnap({ d: tag, u }, FRUEH) !== false) abw.push(`${tag} ${JSON.stringify(u)} : répondable alors que le serveur lève`);
        continue;
      }
      const c = f4SchichtEndeWieServer(tag, u);
      const ok = c && ende && c.getTime() === ende.getTime() && snap && new Date(snap).getTime() === ende.getTime()
        && selbstAntwortErlaubt(e, monday, ende) === true && selbstAntwortErlaubt(e, monday, new Date(ende.getTime() + 60000)) === false
        && selbstAntwortErlaubtAusSnap({ d: tag, u }, ende) === true && selbstAntwortErlaubtAusSnap({ d: tag, u }, new Date(ende.getTime() + 60000)) === false;
      if (!ok) abw.push(`${tag} ${JSON.stringify(u)} : serveur ${ende && ende.toISOString()} / snap ${snap} · client ${c && c.toISOString()}`);
    }
    expect(abw).toEqual([]);
  });

  it("chemin Einsatz (plan) : l'instant de fin et le verdict, à la minute, pour chaque texte et chaque jour", async () => {
    an();
    const abw = [];
    for (const tag of TAGE) for (const u of [...TEXTE, ...BASCULE]) {
      const { ende, monday, wd } = await serverPlan(tag, u);
      const [von, bis] = splitUhrzeit(u);
      const e = { tag: wd, von: von || "", bis: bis || "", uhrzeit: u };
      const c = f4SchichtEndeWieServer(tag, u);
      if (await serverSnap(tag, u) === "fehler") {   // M9 (01.12) Nachbesserung 2 · R1 : le snap écrit reprend cette Uhrzeit, le serveur LÈVE → le client : jamais répondable, même avant la Schicht (hier : J+2 comme conf2_schicht_ende_plan)
        if (selbstAntwortErlaubt(e, monday, FRUEH) !== false || selbstAntwortErlaubt(e, monday, ende) !== false) abw.push(`${tag} « ${u} » : répondable alors que le serveur lève`);
        continue;
      }
      const ok = c && ende && c.getTime() === ende.getTime()
        && selbstAntwortErlaubt(e, monday, ende) === true && selbstAntwortErlaubt(e, monday, new Date(ende.getTime() + 60000)) === false;
      if (!ok) abw.push(`${tag} « ${u} » : serveur ${ende && ende.toISOString()} · client ${c && c.toISOString()}`);
    }
    expect(abw).toEqual([]);
  });

  it("chemin snapshot (porte « Ganze Woche ») : idem ; minutes > 59 dans un des deux premiers H:MM : le serveur LÈVE (écriture refusée), le client dit « jamais répondable » (M9 01.12 R1, hier : le client prenait J+2)", async () => {
    an();
    const abw = [], faellt = [];
    for (const tag of TAGE) for (const u of [...TEXTE, ...BASCULE]) {
      const ende = await serverSnap(tag, u);
      if (ende === "fehler") { faellt.push(u); if (selbstAntwortErlaubtAusSnap({ d: tag, u }, FRUEH) !== false) abw.push(`${tag} « ${u} » : répondable alors que le serveur lève`); continue; }   // M9 (01.12) R1 : jamais répondable (hier : le faux ne se vérifiait pas, le client prenait J+2)
      const snap = { d: tag, u };
      const ok = selbstAntwortErlaubtAusSnap(snap, ende) === true && selbstAntwortErlaubtAusSnap(snap, new Date(ende.getTime() + 60000)) === false;
      if (!ok) abw.push(`${tag} « ${u} » : serveur ${ende.toISOString()}`);
    }
    expect(abw).toEqual([]);
    expect([...new Set(faellt)]).toEqual(["07:75-15:00", "7:00-15:75", "07:60-15:00"]);   // M9 (01.12) R1 : « ab 9:75 » (un seul H:MM) et le 3e H:MM ne lèvent pas (hier : ["07:75-15:00"])
  });

  it("les cas du coordinateur, en clair (mercredi 25.11.2026, heures de Berlin)", () => {
    const B = (d, h, mi = 0) => berlinInstant(2026, 11, d, h, mi).toISOString();
    const T = (u) => f4SchichtEndeWieServer("2026-11-25", u).toISOString();
    expect(T("7:00 bis 15:00")).toBe(B(25, 15));
    expect(T("ca. 07:00-15:00")).toBe(B(25, 15));
    expect(T("22:00-06:00")).toBe(B(26, 6));
    expect(T("06:00 – 14:30")).toBe(B(25, 14, 30));
    for (const u of ["frei", "", "7-15", "07:00", null, undefined]) expect(T(u), String(u)).toBe(B(27, 0));
    expect(f4SchichtEndeWieServer("", "07:00-15:00")).toBeNull();
    // M9 (01.12) Nachbesserung 2 · R1 : minutes > 59 dans un des deux premiers H:MM → un instant d'avant tout « now » (jamais répondable) ; un seul H:MM ou le 3e : comme avant (hier : J+2 pour tous)
    for (const u of ["07:75-15:00", "7:00-15:75", "07:60-15:00"]) expect(f4SchichtEndeWieServer("2026-11-25", u).getTime(), u).toBeLessThan(FRUEH.getTime());
    expect(T("ab 9:75")).toBe(B(27, 0));
    expect(T("07:00-15:00 (08:99)")).toBe(B(25, 15));
  });

  it("R1 (M9 01.12) : « 07:75-15:00 » sous AN — ni l'Einsatz ni la porte « Ganze Woche » n'offrent la réponse, même la veille ; sous AUS, rien ne change", () => {
    const monday = berlinInstant(2026, 11, 23).toISOString(), veille = berlinInstant(2026, 11, 24, 12), tard = berlinInstant(2026, 12, 20);
    const e = { tag: 2, von: "07:75", bis: "15:00", uhrzeit: "07:75-15:00" }, snap = { d: "2026-11-25", u: "07:75-15:00" };
    const aus = [selbstAntwortErlaubt(e, monday, veille), selbstAntwortErlaubtAusSnap(snap, veille), selbstAntwortErlaubt(e, monday, tard), selbstAntwortErlaubtAusSnap(snap, tard)];
    an();
    expect([selbstAntwortErlaubt(e, monday, veille), selbstAntwortErlaubtAusSnap(snap, veille), selbstAntwortErlaubt(e, monday, tard), selbstAntwortErlaubtAusSnap(snap, tard)]).toEqual([false, false, false, false]);   // hier (lot ef-2) : [true, true, false, false] (J+2)
    schalterLeserSetzen(null);
    expect([selbstAntwortErlaubt(e, monday, veille), selbstAntwortErlaubtAusSnap(snap, veille), selbstAntwortErlaubt(e, monday, tard), selbstAntwortErlaubtAusSnap(snap, tard)]).toEqual(aus);
  });

  it("e2 : sans heure, J+2 00:00 BERLIN quel que soit le fuseau du poste (lundi enregistré à minuit Berlin)", () => {
    an();
    const monday = berlinInstant(2026, 11, 23).toISOString();
    const fin = berlinInstant(2026, 11, 27);   // mercredi 25 → vendredi 27, 00:00 Berlin
    expect(selbstAntwortErlaubt({ tag: 2, von: "", bis: "" }, monday, fin)).toBe(true);
    expect(selbstAntwortErlaubt({ tag: 2, von: "", bis: "" }, monday, new Date(fin.getTime() - 3600000))).toBe(true);   // lot F4 sous UTC : déjà false (23 h trop tôt)
    expect(selbstAntwortErlaubt({ tag: 2, von: "", bis: "" }, monday, new Date(fin.getTime() + 60000))).toBe(false);
    expect(selbstAntwortErlaubtAusSnap({ d: "2026-11-25", u: "" }, fin)).toBe(true);
    expect(selbstAntwortErlaubtAusSnap({ d: "2026-11-25", u: "" }, new Date(fin.getTime() + 60000))).toBe(false);   // lot F4 sous New York : encore true (6 h de retard)
  });

  it("AUS : rien de tout cela — « 7:00 bis 15:00 » et « frei » restent répondables des semaines après, comme hier", () => {
    const monday = berlinInstant(2026, 11, 23).toISOString(), tard = berlinInstant(2026, 12, 20);
    for (const u of ["7:00 bis 15:00", "frei", ""]) {
      expect(selbstAntwortErlaubt({ tag: 2, von: "", bis: "", uhrzeit: u }, monday, tard), u).toBe(true);
      expect(selbstAntwortErlaubtAusSnap({ d: "2026-11-25", u }, tard), u).toBe(true);
    }
  });
});
