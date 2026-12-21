// ============================================================
//  N1 (13.12.2026, lot réseau) — LE COMPTEUR DES REFUS GARDE LEUR MESSAGE (20261213600400).
//  Le 23514 du 07.12 n'avait que son code : on n'a pas pu dire quel garde avait refusé. Désormais :
//  ① un refus compté avec son message : le serveur garde le DERNIER message par (jour, cible, sqlstate), nettoyé ;
//     « netz » / « timeout_client » : aucun message ; un envoi sans message garde le précédent ;
//  ② un client hostile (message brut : e-mail, uuid, montant, valeur citée, nom, 1000 signes) : le SERVEUR nettoie
//     (liste blanche : seuls les mots écrits par le code restent), 120 signes au plus ;
//  ③ la lecture : client_fehler_meldungen pour config.write (Geschäftsführung), 42501 pour un Mitarbeiter ;
//     client_fehler_uebersicht inchangée ;
//  ④ le miroir : meldungSaeubern (client) = client_fehler_meldung_saeubern (serveur), message par message ; un nom
//     sans guillemets devient « … » ; la liste blanche du serveur = celle du client = celle régénérée des migrations ;
//  ⑤ l'inverse : l'ancien corps (le « m » ignoré, sans erreur), la colonne et ses messages restent ;
//  ⑥ le client : fehlerMerken garde le message et l'envoie (« m »), la réponse PostgREST passe son message,
//     un message vide ou « netz » n'envoie rien ; la carte joint les messages (mitMeldung), tolérante sans serveur.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { meldungSaeubern, fehlerWortschatzSetzen, fehlerMerken, fehlerZaehlerSetzen, fehlerZaehlerSenderSetzen, fehlerZaehlerSenden, fehlerZaehlerZuruecksetzen, fehlerZaehlerFetch } from "../../lib/fehlerZaehler.js";
import { mitMeldung, meldungenLaden } from "../../modules/diagnose/clientFehler.js";
import { FEHLER_WORTSCHATZ } from "../../lib/fehlerWortschatz.js";
import { wortschatz } from "../../../scripts/n1-fehler-wortschatz.mjs";

const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await q(sql, p);
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return { code: e.code, message: e.message }; }
}
const zaehlen = (k, e) => als(k, "select public.client_fehler_zaehlen($1::jsonb) r", [J(e)]);
const zeile = async (ziel, sqlstate) => (await q("select n::int n, meldung from public.client_fehler_zaehler where ziel = $1 and sqlstate = $2", [ziel, sqlstate]))[0];
const MUSTER = [
  "Dieser Tankbeleg wurde bereits eingereicht",
  "Ungültiger Antrag „u-a9“: Bis-Datum liegt vor Von-Datum. Nichts wurde gespeichert.",
  "unbekannter Typ \"ueberstunden\" bei Anna Arndt",
  "Betrag 61,20 € liegt über 1.000,50 €",
  "Konto anna.arndt@firma.test gesperrt",
  "Profil 00000000-0000-4000-8000-00000005b201 unbekannt",
  "Kollision: state:fuelreq",
  "erste Zeile\nzweite Zeile mit 4711",
  "Typ «geheim» und 'auch' zitiert",
  "   viele    Leerzeichen   ",
  "",
  "x".repeat(400),
];

beforeAll(async () => {
  fehlerWortschatzSetzen(FEHLER_WORTSCHATZ);   // ce que fait src/supabase.js au chargement
  db = await weltAufbauen({});
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "diag:fehler_zaehler": "an" })]);
}, 1_800_000);
afterAll(async () => { await db?.close(); fehlerZaehlerZuruecksetzen(); });

describe("N1 · le compteur des refus garde leur message", () => {
  it("① le dernier message nettoyé par (jour, cible, sqlstate) ; netz sans message ; sans message : le précédent reste", async () => {
    const r = await zaehlen("ma", [
      { ziel: "rpc:app_state_eigen_schreiben_eintrag", sqlstate: "23514", k: 2, m: "Dieser Tankbeleg wurde bereits eingereicht" },
      { ziel: "kv:state:antraege", sqlstate: "23514", k: 1, m: "Ungültiger Antrag „u-a9“: Bis-Datum liegt vor Von-Datum. Nichts wurde gespeichert." },
      { ziel: "rpc:app_state_eigen_lesen", sqlstate: "netz", k: 1, m: "Failed to fetch" },
    ]);
    expect(r.code, J(r)).toBeUndefined();
    expect(await zeile("rpc:app_state_eigen_schreiben_eintrag", "23514")).toEqual({ n: 2, meldung: "Dieser Tankbeleg wurde bereits eingereicht" });
    expect((await zeile("kv:state:antraege", "23514")).meldung).toBe("Ungültiger Antrag „…“: Bis-Datum liegt vor Von-Datum. Nichts wurde gespeichert.");
    expect((await zeile("rpc:app_state_eigen_lesen", "netz")).meldung).toBeNull();
    await zaehlen("ma", [{ ziel: "rpc:app_state_eigen_schreiben_eintrag", sqlstate: "23514", k: 1 }]);
    expect(await zeile("rpc:app_state_eigen_schreiben_eintrag", "23514")).toEqual({ n: 3, meldung: "Dieser Tankbeleg wurde bereits eingereicht" });
    await zaehlen("ma2", [{ ziel: "rpc:app_state_eigen_schreiben_eintrag", sqlstate: "23514", k: 1, m: "Abgesagte Tage nur mit einer Freigabe." }]);
    expect(await zeile("rpc:app_state_eigen_schreiben_eintrag", "23514")).toEqual({ n: 4, meldung: "Abgesagte Tage nur mit einer Freigabe." });
  });

  it("② un message brut (e-mail, uuid, montant, valeur citée, 1000 signes) : le serveur nettoie, 120 signes", async () => {
    const roh = "Konto anna.arndt@firma.test (00000000-0000-4000-8000-00000005b201) „Anna Arndt“ Betrag 61,20 € " + "y".repeat(1000);
    await zaehlen("ma", [{ ziel: "rpc:tagesbericht_heute", sqlstate: "P0001", k: 1, m: roh }]);
    const m = (await zeile("rpc:tagesbericht_heute", "P0001")).meldung;
    expect(m.length).toBeLessThanOrEqual(120);
    expect(m).not.toMatch(/anna|Arndt|61|20|€|00000000|@firma/);
    expect(m).toBe(meldungSaeubern(roh));
    const nur = await zaehlen("ma", [{ ziel: "rpc:tagesbericht_heute", sqlstate: "22023", k: 1, m: "   " }]);
    expect(nur.code).toBeUndefined();
    expect((await zeile("rpc:tagesbericht_heute", "22023")).meldung).toBeNull();
    const zahl = await zaehlen("ma", [{ ziel: "rpc:tagesbericht_heute", sqlstate: "22023", k: 1, m: 42 }]);
    expect(zahl.code).toBeUndefined();
    expect((await zeile("rpc:tagesbericht_heute", "22023")).meldung).toBeNull();
  });

  it("③ lecture : client_fehler_meldungen pour config.write, 42501 pour un Mitarbeiter ; client_fehler_uebersicht inchangée", async () => {
    const l = await als("chefin", "select * from public.client_fehler_meldungen(7)");
    expect(Array.isArray(l), J(l)).toBe(true);
    expect(l.find((x) => x.ziel === "kv:state:antraege").meldung).toMatch(/^Ungültiger Antrag/);
    expect(l.every((x) => x.meldung)).toBe(true);
    expect((await als("ma", "select * from public.client_fehler_meldungen(7)")).code).toBe("42501");
    const u = await als("chefin", "select * from public.client_fehler_uebersicht(7)");
    expect(Object.keys(u[0]).sort()).toEqual(["n", "sqlstate", "tag", "ziel"]);
  });

  it("④ miroir : meldungSaeubern (client) = client_fehler_meldung_saeubern (serveur)", async () => {
    for (const t of MUSTER) {
      const sql = (await q("select public.client_fehler_meldung_saeubern($1) r", [t]))[0].r;
      expect(meldungSaeubern(t), J(t)).toBe(sql);
    }
    expect(meldungSaeubern(null)).toBeNull();
    // sans liste blanche (module seul, comme le banc fehler-zaehler-client du 30.11) : aucun message
    fehlerWortschatzSetzen(null);
    expect(meldungSaeubern("Dieser Tankbeleg wurde bereits eingereicht")).toBeNull();
    fehlerWortschatzSetzen(FEHLER_WORTSCHATZ);
    expect(fs.readFileSync("src/supabase.js", "utf8")).toMatch(/fehlerWortschatzSetzen\(FEHLER_WORTSCHATZ\)/);
    // la liste blanche : un nom écrit sans guillemets devient « … »
    expect(meldungSaeubern("Anna Arndt darf nicht")).toBe("… darf nicht");
    expect(meldungSaeubern("unbekannter Typ \"ueberstunden\" bei Anna Arndt")).not.toMatch(/Anna|Arndt|ueberstunden/);
    for (const t of MUSTER) expect(String(meldungSaeubern(t))).not.toMatch(/Anna|Arndt|anna|61|1\.000|00000000|4711|geheim|firma/);
    // la liste du serveur = celle du client, et elle se régénère à l'identique depuis les migrations
    const src = fs.readFileSync("supabase/migrations/20261213600400_n1_client_fehler_meldung.sql", "utf8");
    const block = src.slice(src.indexOf("c_wort constant text[] := array["), src.indexOf("];", src.indexOf("c_wort constant text[] := array[")));
    const sqlWorte = [...block.matchAll(/'((?:[^']|'')*)'/g)].map((x) => x[1].replace(/''/g, "'"));
    expect(sqlWorte).toEqual([...FEHLER_WORTSCHATZ]);
    expect([...FEHLER_WORTSCHATZ]).toEqual(wortschatz());
  });

  it("⑤ l'inverse : l'ancien corps (« m » ignoré), la colonne et ses messages restent", async () => {
    await db.exec("begin");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261213600400_n1_client_fehler_meldung_inverse.sql", "utf8")));
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.ma.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    await q("select public.client_fehler_zaehlen($1::jsonb)", [J([{ ziel: "kv:state:fuelreq", sqlstate: "23514", k: 1, m: "neu" }])]);
    await db.exec("reset role");
    const neu = (await q("select meldung from public.client_fehler_zaehler where ziel = 'kv:state:fuelreq'"))[0];
    const alt = (await q("select meldung from public.client_fehler_zaehler where ziel = 'kv:state:antraege'"))[0];
    const recht = (await q("select has_function_privilege('authenticated', 'public.client_fehler_meldungen(int)', 'execute') r"))[0].r;
    await db.exec("rollback");
    expect(neu.meldung).toBeNull();
    expect(alt.meldung).toMatch(/^Ungültiger Antrag/);
    expect(recht).toBe(false);
  });

  it("⑥ le client : le message part avec le code (« m »), la réponse PostgREST passe son message ; la carte joint", async () => {
    fehlerZaehlerZuruecksetzen();
    const lose = [];
    fehlerZaehlerSetzen("an");
    fehlerZaehlerSenderSetzen(async (l) => { lose.push(l); });
    fehlerMerken("rpc:app_state_eigen_schreiben_eintrag", "23514", "Ungültiger Antrag „u-a9“ für 61,20 €");
    fehlerMerken("rpc:app_state_eigen_schreiben_eintrag", "23514");
    fehlerMerken("rpc:app_state_eigen_lesen", "netz", "Failed to fetch");
    fehlerMerken("rpc:tagesbericht_heute", "42501", "");
    fehlerZaehlerSenden();
    await new Promise((r) => setTimeout(r, 0));
    expect(lose[0]).toEqual([
      { ziel: "rpc:app_state_eigen_schreiben_eintrag", sqlstate: "23514", k: 2, m: meldungSaeubern("Ungültiger Antrag „u-a9“ für 61,20 €") },
      { ziel: "rpc:app_state_eigen_lesen", sqlstate: "netz", k: 1 },
      { ziel: "rpc:tagesbericht_heute", sqlstate: "42501", k: 1 },
    ]);
    // la réponse PostgREST : son message suit le code
    const antwort = { ok: false, status: 400, clone: () => ({ json: async () => ({ code: "23514", message: "Dieser Tankbeleg wurde bereits eingereicht", details: "be-a → be-b (datei)" }) }) };
    const f = fehlerZaehlerFetch(async () => antwort);
    await f("https://x.test/rest/v1/rpc/app_state_eigen_schreiben_eintrag", { method: "POST", body: "{}" });
    await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
    fehlerZaehlerSenden();
    await new Promise((r) => setTimeout(r, 0));
    expect(lose[1]).toEqual([{ ziel: "rpc:app_state_eigen_schreiben_eintrag", sqlstate: "23514", k: 1, m: "Dieser Tankbeleg wurde bereits eingereicht" }]);
    fehlerZaehlerZuruecksetzen();
    // la carte
    const z = [{ tag: "2026-12-07", ziel: "rpc:app_state_eigen_schreiben_eintrag", sqlstate: "23514", n: 2 }, { tag: "2026-12-07", ziel: "kv:state:x", sqlstate: "42501", n: 1 }];
    const m = [{ tag: "2026-12-07", ziel: "rpc:app_state_eigen_schreiben_eintrag", sqlstate: "23514", meldung: "Dieser Tankbeleg wurde bereits eingereicht" }];
    expect(mitMeldung(z, m)).toEqual([{ ...z[0], meldung: m[0].meldung }, z[1]]);
    expect(await meldungenLaden({ rpc: async () => ({ data: null, error: { code: "PGRST202" } }) })).toEqual([]);
    expect(await meldungenLaden({ rpc: async () => { throw new Error("Failed to fetch"); } })).toEqual([]);
    expect(await meldungenLaden({ rpc: async (n) => ({ data: n === "client_fehler_meldungen" ? m : null, error: null }) })).toEqual(m);
  });
});
