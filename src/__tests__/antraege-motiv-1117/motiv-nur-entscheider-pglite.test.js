// ============================================================
//  17.11.2026 — LE MOTIF D'UN ANTRAG reste à son auteur et à qui le décide (décision de M6).
//  SERVEUR. Migration 20261117100000 (spec de state:antraege + jetons antraege.motiv_urlaub / _sonstige).
//  Lecture réelle (sGet) et écriture réelle (sSet, Zeiterfassung) contre PGlite, sous la session
//  de chacun des 15 profils de bureau, avec les droits de production.
//   ⓪ AUS : chaque lecture = celle d'AVANT la migration, à l'octet (lue avant de la jouer) ;
//   ① EIN : Urlaub d'un autre sans sonder.antrag_urlaub, Gespräch / Sonstige d'un autre sans
//      sonder.antrag_sonstige : plus de motif ; qui, quand, typ, statut restent ; ses demandes
//      entières ; Krank et le reste : comme AUS ;
//   ② EIN + « eigene » (la prod) : les 7 de la liste courte ne changent pas ;
//   ③ EIN : einsatzleiter écrit la liste (statut d'un Krank) : aucun motif caché ne se perd ;
//   ④ EIN : lnb, Zeiterfassung « Abwesenheit über einen Zeitraum » avec un grund : passe, le grund
//      est gardé (« durch », projection armée comme en prod).
//  ROUGE SANS 20261117100000 : ①.  Monde inventé. AUCUN navigateur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const A = "state:antraege";
const MIG = "20261117100000_antraege_motiv_nur_entscheider.sql";
const PROFILE = ["master", ...ALLE_PROFILE.filter((p) => p !== "master")];
const URLAUB_ENTSCHEIDER = new Set(["master", "chefin", "lohn", "teamleiter", "verwaltung"]);   // sonder.antrag_urlaub (prod)
const SONSTIGE_ENTSCHEIDER = new Set(["master", "chefin", "teamleiter"]);                        // sonder.antrag_sonstige (prod)
const KURZ_EIGENE = ["unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "material", "projektmanager"];
const MOTIV = ["detail", "grund", "kommentar", "begruendung", "text", "thema", "notiz", "fileId", "fname", "dateien", "rueckfrage", "antwort"];
const uid = (i) => `00000000-0000-4000-8000-0000117100${String(i).padStart(2, "0")}`;
const KONTEN = Object.fromEntries(PROFILE.map((d, i) => [d, uid(i + 1)]));
const maId = (d) => "m-" + d;
const maName = (d) => "Person " + d.charAt(0).toUpperCase() + d.slice(1);
const ANTRAEGE = PROFILE.flatMap((d) => [
  { id: "u-" + d, name: maName(d), maId: maId(d), typ: "urlaub", art: "Urlaub", von: "2026-12-01", bis: "2026-12-03", status: "eingereicht",
    detail: "Hochzeit " + d, grund: "privat " + d, kommentar: "bitte " + d, fileId: "f-u-" + d, fname: "einladung.pdf", erstellt: "2026-11-10T08:00:00Z" },
  { id: "g-" + d, name: maName(d), maId: maId(d), typ: "gespraech", art: "Gespräch", status: "eingereicht",
    thema: "Thema " + d, text: "Persönliches " + d, erstellt: "2026-11-10T08:00:00Z" },
  { id: "s-" + d, name: maName(d), maId: maId(d), typ: "sonstige", art: "Sonstiges", status: "eingereicht",
    detail: "Wohnung " + d, begruendung: "Umzug " + d, erstellt: "2026-11-10T08:00:00Z" },
  { id: "k-" + d, name: maName(d), maId: maId(d), typ: "krank", art: "Krank", von: "2026-11-16", bis: "2026-11-17", status: "eingereicht",
    detail: "Grippe " + d, grund: "AU " + d, erstellt: "2026-11-10T08:00:00Z" },
]);
const SD = { firma: "Josan Test", schreibrechte: {}, mitarbeiter: [...PROFILE.map((d) => ({ id: maId(d), name: maName(d) })), { id: "m-x", name: "Emil Beispiel" }], baustellen: [] };

const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const karte = (k, w) => (w === null
  ? roh("update public.app_config set value = value - $1::text where key = 'read_from'", [k])
  : roh("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, w]));
const motiv = (w) => karte("antraege:motiv_nur_entscheider", w);
const eigene = (w) => karte("komm:antraege_ansicht", w);
const zuruecksetzen = () => roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(ANTRAEGE), A]);
const voll = async () => { const v = (await roh("select value from public.app_state where key = $1", [A]))[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
const fehler = () => G.protokoll.filter((p) => p.status >= 400 && (p.tabelle === "app_state" || /^app_state/.test(p.rpc || "")))
  .map((p) => `${p.rpc || p.tabelle}:${p.status}:${p.fehler}`);

let S, Z, E, GESPIELT = false;
async function liesAls(drole) {
  G.anmelden(KONTEN[drole]);
  S._resetFuerTests && S._resetFuerTests();
  Z._eigenZeileVergessen(); E._eigenEintragVergessen();
  G.protokoll.length = 0;
  return S.sGet(A, null, { frisch: true });
}
async function alleLesen() {
  const r = {};
  for (const d of PROFILE) r[d] = { liste: await liesAls(d), fehler: fehler() };
  return r;
}

let VORHER, VORHER_EIGENE, AUS, EIN, AUS_EIGENE, EIN_EIGENE, SCHARF;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  const liste = migrationsListe();
  const ohne = liste.filter((f) => f !== MIG);
  for (const f of ohne) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await G.db.exec("set session_replication_role = replica");
  await G.db.exec("delete from public.role_permissions");
  await G.db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await G.db.exec("set session_replication_role = origin");
  for (const [d, id] of Object.entries(KONTEN)) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@mo1117.test`]);
    await roh("insert into public.profiles (id, email, role, drole, aktiv, mitarbeiter_id, name) values ($1, $2, 'disposition', $3, true, $4, $5)",
      [id, `${d}@mo1117.test`, d, maId(d), maName(d)]);
  }
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(SD)]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [A, JSON.stringify(ANTRAEGE)]);
  await roh("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  SCHARF = (await roh("select public.app_state_feld_scharf($1) as s", [A]))[0].s;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  Z = await import("../../lib/kvEigenZeile.js");
  E = await import("../../lib/kvEigenEintrag.js");
  S.setDemo(false);
  await ruhe(); await ruhe();
  // AVANT la migration : la référence à l'octet.
  VORHER = await alleLesen();
  await eigene("eigene"); VORHER_EIGENE = await alleLesen(); await eigene(null);
  if (liste.includes(MIG)) { await spielen(G.db, MIG); GESPIELT = true; }
  await motiv(null); AUS = await alleLesen();
  await motiv("an"); EIN = await alleLesen();
  await eigene("eigene"); EIN_EIGENE = await alleLesen();
  await motiv(null); AUS_EIGENE = await alleLesen();
  await eigene(null);
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

const sieht = (drole, typ) => (typ === "urlaub" ? URLAUB_ENTSCHEIDER.has(drole) : SONSTIGE_ENTSCHEIDER.has(drole));

describe("Anträge : le motif reste à l'auteur et au décideur (20261117100000)", () => {
  it("⓪ la migration est posée ; AUS : chaque lecture = celle d'avant la migration, sans erreur (aussi sous « eigene »)", () => {
    expect(GESPIELT, MIG).toBe(true);
    expect(SCHARF, "projection par champ armée, comme en prod (ETAT-CIBLE feld_scharf)").toBe(true);
    for (const d of PROFILE) {
      expect(AUS[d].fehler, d).toEqual([]);
      expect(AUS[d], d).toEqual(VORHER[d]);
      expect(AUS_EIGENE[d], d + " eigene").toEqual(VORHER_EIGENE[d]);
    }
    // la fuite d'aujourd'hui : einsatzleiter lit le motif d'un Urlaub d'un autre
    expect(AUS.einsatzleiter.liste.find((a) => a.id === "u-chefin").detail).toBe("Hochzeit chefin");
  });

  it("① EIN : sans le droit du décideur, plus de motif d'un autre ; le reste et ses demandes : comme AUS", () => {
    for (const d of PROFILE) {
      expect(EIN[d].fehler, d).toEqual([]);
      const aus = AUS[d].liste; const ein = EIN[d].liste;
      expect(ein.map((a) => a.id), d).toEqual(aus.map((a) => a.id));
      for (const a of ein) {
        const vor = aus.find((x) => x.id === a.id);
        const fremdUndGeschuetzt = a.maId !== maId(d) && ["urlaub", "gespraech", "sonstige"].includes(a.typ) && !sieht(d, a.typ);
        if (!fremdUndGeschuetzt) { expect(a, `${d} · ${a.id}`).toEqual(vor); continue; }
        for (const f of MOTIV) expect(a, `${d} lit ${a.id}.${f}`).not.toHaveProperty(f);
        const rest = Object.fromEntries(Object.entries(vor).filter(([k]) => !MOTIV.includes(k)));
        expect(a, `${d} · ${a.id} : qui, quand, typ, statut restent`).toEqual(rest);
      }
    }
    // les profils touchés, avec les droits de prod
    const urlaubBlind = PROFILE.filter((d) => !EIN[d].liste.find((a) => a.id === "u-chefin").detail);
    expect(urlaubBlind.filter((d) => !KURZ_EIGENE.includes(d) && d !== "lnb").sort()).toEqual(["einsatzleiter", "qm"]);
  });

  it("② EIN + « eigene » (la prod) : les 7 de la liste courte lisent comme sous « eigene » seul ; les autres comme EIN", () => {
    for (const d of PROFILE) {
      expect(EIN_EIGENE[d].fehler, d).toEqual([]);
      if (KURZ_EIGENE.includes(d)) expect(EIN_EIGENE[d], d).toEqual(AUS_EIGENE[d]);
      else expect(EIN_EIGENE[d], d).toEqual(EIN[d]);
    }
  });

  it("③ EIN : einsatzleiter change le statut d'un Krank depuis sa liste sans motifs — aucun motif caché ne se perd", async () => {
    await motiv("an"); await zuruecksetzen();
    const l = await liesAls("einsatzleiter");
    const err = await S.sSet(A, l.map((a) => (a.id === "k-chefin" ? { ...a, status: "genehmigt" } : a))).then(() => null, (x) => x);
    expect(err, String(err && (err.code || err.message))).toBeNull();
    const nachher = await voll();
    for (const alt of ANTRAEGE) {
      const jetzt = nachher.find((a) => a.id === alt.id);
      expect(jetzt, alt.id).toEqual(alt.id === "k-chefin" ? { ...alt, status: "genehmigt" } : alt);
    }
    await motiv(null);
  });

  it("④ EIN : lnb, Zeiterfassung « Abwesenheit über einen Zeitraum » avec un grund — passe, le grund est gardé, rien n'est écrasé", async () => {
    const ZR = (await import("../../modules/zeitbefund/repository.js")).zeitbefundRepository;
    await motiv("an"); await zuruecksetzen(); await liesAls("lnb");
    const r = await ZR.abwesenheitEintragen({ person: { name: "Emil Beispiel" }, maId: "m-x", art: "Urlaub", grund: "Kur",
      von: "2026-12-07", bis: "2026-12-08", akteur: "LN", rolle: "lnb", kanal: "lnb", clientRequestId: "cr-mo-ein" })
      .then((x) => ({ ok: !!(x && x.id) }), (x) => ({ ok: false, code: x && (x.code || x.message) }));
    expect(r).toEqual({ ok: true });
    const nachher = await voll();
    expect(nachher.length).toBe(ANTRAEGE.length + 1);
    expect(nachher.find((a) => a.clientRequestId === "cr-mo-ein")).toMatchObject({ maId: "m-x", typ: "urlaub", grund: "Kur" });
    for (const alt of ANTRAEGE) expect(nachher.find((a) => a.id === alt.id), alt.id).toEqual(alt);
    await motiv(null);
  });
});
