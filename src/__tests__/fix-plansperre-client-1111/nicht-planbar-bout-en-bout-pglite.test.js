// ============================================================
//  12.11.2026 · M2 — nicht_planbar DE BOUT EN BOUT (client → RPC → refus →
//  phrase). Le serveur : 20261111429900 (branche m2/zero-plansperre-srv-1111).
//  DEUX MONDES, choisis par le dossier des migrations (comme le banc A7
//  client) — jamais sauté :
//   · monde prod (sans 429900) : la RPC accepte l'homme gesperrt (aucun refus
//     nicht_planbar), le client écrit, un seul appel ;
//   · avec 429900, interrupteur read_from["plan.sperre_serveur"] = "ein" :
//     ① l'ajout d'un homme gesperrt : la RPC refuse (nicht_planbar), l'écran
//        reçoit la phrase allemande, UN SEUL appel d'écriture, rien d'écrit ;
//     ② témoin : le même Kasten avec un homme planbar passe ;
//     ③ le rejeu (semaine déposée sur l'appareil) : retenu, erneut: false,
//        « Erneut versuchen » n'envoie rien ;
//     ④ AUS : rien ne change — la même écriture passe, un seul appel, aucun
//        rejeu retenu (la prod mot pour mot).
//  Harness : hotfix/frische-woche-pglite (la porte PostgREST jouée dans
//  PGlite, w4/_pglite-rest.js), un appareil, toutes les migrations du
//  dossier, read_from.planung = tables.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const MIG = "20261111429900_m2_plansperre_serveur.sql";
const DA = fs.existsSync(path.join(process.cwd(), "supabase/migrations", MIG));

const PLANER = "00000000-0000-4000-8000-0000c1120001";
const U = (n) => `e0000000-0000-4000-8000-00000098${String(n).padStart(4, "0")}`;
const TYP = U(1);
const MA = { gesperrt: U(20), planbar: U(21) };
const NAME = { gesperrt: "Testperson Pspc gesperrt", planbar: "Testperson Pspc planbar" };
const berlinHeute = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const plusTage = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagVon = (iso) => plusTage(iso, -((new Date(iso + "T12:00:00Z").getUTCDay() + 6) % 7));
const NAECHSTE = plusTage(montagVon(berlinHeute()), 7);

let G, P, W;
const lsMap = new Map();
const q = async (t, p) => (await G.db.query(t, p)).rows;
const readFrom = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(o)]);
const schreibRpc = () => G.protokoll.filter((x) => /^plan_woche_schreiben/.test(x.rpc || ""));
const zeilen = async (tag) => (await q(`select z.gemeldet_mitarbeiter_id::text ma from public.schicht_zeilen z
  join public.schichten s on s.id = z.schicht_id join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 and z.gemeldet_mitarbeiter_id is not null`, [tag])).map((r) => r.ma);
function woche(tag, wer) {
  const b = { ...W.emptyBlock(), titles: Array(7).fill("Baustelle Pspc") };
  b.days = b.days.map((d, i) => ({ ...d, uhrzeit: "07:00 - 15:00", sid: `pspc-${tag}-${i}` }));
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) => (i === 2 ? { funktion: "100 SI", gemeldet: NAME[wer], abgerechnet: "", auto: "", maId: MA[wer], abMaId: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag, monday: tag + "T00:00:00.000Z", blocks: [b] };
}

describe(`nicht_planbar · bout en bout (PGlite) [${DA ? "avec 429900" : "monde prod (sans 429900)"}]`, () => {
  beforeAll(async () => {
    G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
    G.db = new PGlite({ extensions: { pgcrypto } });
    await G.db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(G.db, f);
    await G.db.exec(fs.readFileSync(SEED, "utf8"));
    await supabaseTischrechte(G.db);
    await q("insert into auth.users (id, email) values ($1, 'planer@pspc.test')", [PLANER]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, 'planer@pspc.test', 'disposition', 'master')", [PLANER]);
    await G.db.exec("set session_replication_role = replica");
    await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen, source_key, daten)
      values ($1, 'Prüfschein SI pspc', 'sonstiges', false, '{"100 SI"}', 'tSiPspc', '{"id":"tSiPspc","kategorie":"pruefung","voraussetzungFuerFunktionen":["100 SI"]}'::jsonb)`, [TYP]);
    for (const [k, tage] of [["gesperrt", -10], ["planbar", 300]]) {
      await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, '{\"100 SI\"}')", [MA[k], NAME[k]]);
      await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + $3::int)", [MA[k], TYP, tage]);
    }
    await G.db.exec("set session_replication_role = origin");
    await readFrom({ planung: "tables", "plan.sperre_serveur": "ein" });
    G.sub = PLANER;
    vi.stubGlobal("localStorage", {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null), setItem: (k, v) => lsMap.set(k, String(v)),
      removeItem: (k) => lsMap.delete(k), key: (i) => [...lsMap.keys()][i] ?? null, get length() { return lsMap.size; },
    });
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
    for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
    vi.resetModules();
    await import("../../supabase.js");
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    P = await import("../../data/repositories/planung.js");
    W = await import("../../lib/woche.js");
  }, 900000);
  afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.schliessen) await G.schliessen(); });

  if (!DA) {
    it("monde prod (sans 429900) : la RPC accepte l'homme gesperrt, pas de refus nicht_planbar, le client écrit, un seul appel", async () => {
      expect((await q("select to_regprocedure('public.plan_sperre_serveur_ein()') is null weg"))[0].weg, "429900 absente").toBe(true);
      const tag = NAECHSTE;
      G.protokoll.length = 0;
      await P.planungRepository.writeWeek(tag, woche(tag, "gesperrt"));
      expect(schreibRpc(), JSON.stringify(G.protokoll)).toHaveLength(1);
      expect(schreibRpc()[0].status).toBe(200);
      expect(await zeilen(tag), "l'homme gesperrt est écrit").toEqual([MA.gesperrt]);
      expect(P.planRejeuOffen(), "rien de retenu").toEqual([]);
    }, 120000);
    return;
  }

  it("① homme gesperrt ajouté : la phrase allemande arrive à l'écran, un seul appel, rien d'écrit", async () => {
    expect((await q("select public.plan_sperre_serveur_ein() e"))[0].e).toBe(true);
    const tag = NAECHSTE;
    const meins = woche(tag, "gesperrt");
    const vorher = JSON.stringify(meins);
    G.protokoll.length = 0;
    const e = await P.planungRepository.writeWeek(tag, meins).then(() => null, (x) => x);
    expect(e, "le serveur refuse").not.toBeNull();
    expect(e.code).toBe("nicht_planbar");
    expect(e.message).toBe(P.PLAN_TABELLEN_REFUS.nicht_planbar);
    expect(schreibRpc(), JSON.stringify(G.protokoll)).toHaveLength(1);
    expect(JSON.stringify(meins), "la saisie de l'écran intacte").toBe(vorher);
    expect(await zeilen(tag), "rien n'est écrit").toEqual([]);
  }, 120000);

  it("② témoin : le même Kasten avec un homme planbar passe", async () => {
    const tag = NAECHSTE;
    await P.planungRepository.writeWeek(tag, woche(tag, "planbar"));
    expect(await zeilen(tag)).toEqual([MA.planbar]);
  }, 120000);

  it("③ rejeu : retenu avec la phrase, erneut: false, « Erneut versuchen » n'envoie rien", async () => {
    const tag = plusTage(NAECHSTE, 7);
    const json = JSON.stringify(W.packWeek(woche(tag, "gesperrt")));
    G.protokoll.length = 0;
    expect(await P.rejeuInDieTabellen("plan:week:" + tag, json)).toBe(false);
    expect(schreibRpc()).toHaveLength(1);
    const e = P.planRejeuOffen().find((x) => x.tag === tag);
    expect(e).toMatchObject({ grund: "nicht_planbar", erneut: false, text: P.PLAN_TABELLEN_REFUS.nicht_planbar });
    await P.planRejeuErneut();
    await P.planRejeuErneut({ nurNetz: true });
    expect(schreibRpc(), "aucun second envoi").toHaveLength(1);
    expect(await zeilen(tag)).toEqual([]);
    P.planRejeuVerstanden(tag);
  }, 120000);

  it("④ AUS (429900 posée, interrupteur retiré) : rien ne change — l'homme gesperrt est écrit, un seul appel, rien de retenu", async () => {
    await readFrom({ planung: "tables" });
    expect((await q("select public.plan_sperre_serveur_ein() e"))[0].e).toBe(false);
    const tag = plusTage(NAECHSTE, 14);
    G.protokoll.length = 0;
    await P.planungRepository.writeWeek(tag, woche(tag, "gesperrt"));
    expect(schreibRpc()).toHaveLength(1);
    expect(await zeilen(tag)).toEqual([MA.gesperrt]);
    expect(P.planRejeuOffen()).toEqual([]);
    await readFrom({ planung: "tables", "plan.sperre_serveur": "ein" });
  }, 120000);
});
