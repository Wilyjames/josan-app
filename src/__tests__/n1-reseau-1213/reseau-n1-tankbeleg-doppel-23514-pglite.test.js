// ============================================================
//  N1 (13.12.2026, lot réseau) — L'ÉCRIVAIN DU 23514 DE app_state_eigen_schreiben_eintrag (serveur-1213 §2,
//  2 fois le 07.12, « pas élucidé »).
//  C'est le Mitarbeiter qui envoie son Tankbeleg (kraftstoff/repository.js belegEinreichen / belegErgaenzen) : il
//  lit state:fuelreq EN PART (ses Belege seulement), son contrôle des doublons ne voit donc pas le même ticket déjà
//  envoyé par un collègue ; le garde serveur trg_11_tankbeleg_doppel, lui, voit tous les Belege → 23514
//  « Dieser Tankbeleg wurde bereits eingereicht », dit « Die Eingabe ist ungültig » à l'écran.
//  ① REPRODUIT : la part lue par Anna n'a aucun Belege de Bernd ; son envoi par la porte « une demande = une ligne »
//     tombe en 23514, rien d'écrit (le garde reste tel quel : c'est voulu) ;
//  ② LA CORRECTION À LA SOURCE (20261213600200) : kraftstoff_beleg_doppel_vorpruefen rejoue le garde À BLANC pour
//     SA Transaktion — même photo (datei), même km au même montant (kmstand) → doppelt, avec
//     le rang ; un autre ticket → pas doppelt ; RIEN n'est écrit (version et valeur inchangées) ;
//  ③ le Nachreichen (Beleg déjà posé, une page de plus) : la page d'un collègue → doppelt ; une page neuve → non ;
//  ④ les droits : la Transaktion d'un autre → 42501 ; inconnue → P0002 ; candidat illisible → 22023 ; anon : pas
//     d'exécution ; l'inverse (supabase/rollback) retire le droit sans rien effacer ;
//  ⑤ LE GARDE DE L'APPELANT : doppelServerBefund (appelé par doppelTor quand la clé est lue en part) rend le
//     befund de la même forme que einreichDoppel → la phrase du refus d'avant ; serveur sans la fonction : null ;
//  ⑥ l'écran : le refus serveur dit en clair (fehlerKlartext), plus « Die Eingabe ist ungültig ».
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { doppelServerBefund } from "../../modules/kraftstoff/doppelServer.js";
import { doppelSperrText } from "../../modules/kraftstoff/doppelbeleg.js";

const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    if (k === "anon") {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]);
      await db.exec("set local role anon");
    } else {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return { code: e.code, message: e.message, detail: e.detail }; }
}
const SHA_B = "b".repeat(64), SHA_A = "a".repeat(64), SHA_N = "c".repeat(64);
const TICKET = { ticketNr: "4711", station: "Tankstelle Nord", datum: "2026-12-07", betrag: 61.2, menge: 34.5 };
const F = {
  anfragen: [{ id: "an-b", maId: "bernd-b", name: "Bernd Baum", status: "beleg_erhalten" },
    { id: "an-a", maId: "anna-a", name: "Anna Arndt", status: "ausgezahlt" },
    { id: "an-a2", maId: "anna-a", name: "Anna Arndt", status: "beleg_erhalten" }],
  transaktionen: [{ id: "tx-b", anfrageId: "an-b", maId: "bernd-b", betrag: 60 }, { id: "tx-a", anfrageId: "an-a", maId: "anna-a", betrag: 60 },
    { id: "tx-a2", anfrageId: "an-a2", betrag: 40 }],
  belege: [{ id: "be-b", transaktionId: "tx-b", dateiId: "d-b", dateien: ["d-b"], dateienSha256: [SHA_B], belegBetrag: 61.2, kmStand: 120345,
    ocrTickets: [TICKET], status: "eingereicht", createdAt: "2026-12-07T08:00:00Z" },
  { id: "be-a2", transaktionId: "tx-a2", dateiId: "d-a2", dateien: ["d-a2"], dateienSha256: [SHA_A], belegBetrag: 40, status: "eingereicht" }],
  bewegungen: [], konten: {}, chats: [],
};
const stand = async () => (await q("select version::bigint v, value from public.app_state where key = 'state:fuelreq'"))[0];
const pruefe = (k, beleg) => als(k, "select public.kraftstoff_beleg_doppel_vorpruefen($1::jsonb) r", [J(beleg)]);
const rpcAls = (k) => async (name, params) => {
  const r = await als(k, `select public.${name}($1::jsonb) r`, [J(params.p_beleg)]);
  return r && r.code ? { data: null, error: r } : { data: r, error: null };
};

beforeAll(async () => {
  db = await weltAufbauen({});
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ eigen_eintrag: "ein" })]);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [J({ firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bernd-b", name: "Bernd Baum" }] })]);
  await q("insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value", [J(F)]);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("N1 · 23514 : le Tankbeleg d'un collègue, invisible dans la part du Mitarbeiter", () => {
  it("① reproduit : la part d'Anna n'a pas le Beleg de Bernd ; son envoi du même ticket → 23514, rien d'écrit", async () => {
    const teil = await als("ma", "select public.app_state_eigen_lesen('state:fuelreq') r");
    const S = JSON.parse(teil.value);
    expect(S.belege.map((b) => b.id)).toEqual(["be-a2"]);
    const vorher = await stand();
    const neu = { ...S, belege: [...S.belege, { id: "be-a", transaktionId: "tx-a", dateiId: "d-a", dateien: ["d-a"], dateienSha256: [SHA_B], belegBetrag: 61.2, status: "eingereicht" }],
      anfragen: S.anfragen.map((a) => (a.id === "an-a" ? { ...a, status: "beleg_erhalten" } : a)) };
    const r = await als("ma", "select public.app_state_eigen_schreiben_eintrag('state:fuelreq', $1, $2::bigint, $3) r", [J(neu), Number(teil.version), teil.value]);
    expect(r && r.code, J(r)).toBe("23514");
    expect(r.message).toBe("Dieser Tankbeleg wurde bereits eingereicht");
    expect(r.detail).toMatch(/be-a → be-b \(datei\)/);
    const nach = await stand();
    expect(Number(nach.v)).toBe(Number(vorher.v));
    expect(nach.value).toBe(vorher.value);
  });

  it("② le pré-contrôle rejoue le garde à blanc : datei / kmstand → doppelt ; un autre ticket → non ; rien d'écrit", async () => {
    const vorher = await stand();
    const datei = await pruefe("ma", { transaktionId: "tx-a", dateiId: "d-a", dateien: ["d-a"], dateienSha256: [SHA_B], belegBetrag: 61.2 });
    expect(datei, J(datei)).toEqual({ doppelt: true, rang: "datei", gegen: ["be-b"] });
    // (le rang « ticket » : reseau-n1-tankbeleg-ticket-regel-pglite.test.js — un ticket de l'OCR porte toujours « unsicher »)
    const km = await pruefe("ma", { transaktionId: "tx-a", dateiId: "d-a3", dateien: ["d-a3"], dateienSha256: [SHA_N], kmStand: 120345, belegBetrag: 61.2 });
    expect(km, J(km)).toEqual({ doppelt: true, rang: "kmstand", gegen: ["be-b"] });
    const frei = await pruefe("ma", { transaktionId: "tx-a", dateiId: "d-a", dateien: ["d-a"], dateienSha256: [SHA_N], ocrTickets: [{ ...TICKET, ticketNr: "9999", datum: "2026-12-08" }], kmStand: 120999, belegBetrag: 55 });
    expect(frei, J(frei)).toEqual({ doppelt: false });
    const nach = await stand();
    expect(Number(nach.v)).toBe(Number(vorher.v));
    expect(nach.value).toBe(vorher.value);
  });

  it("③ Nachreichen sur son Beleg déjà posé : la page d'un collègue → doppelt ; une page neuve → non", async () => {
    const fremd = await pruefe("ma", { transaktionId: "tx-a2", dateiId: "d-x", dateien: ["d-x"], dateienSha256: [SHA_B] });
    expect(fremd, J(fremd)).toEqual({ doppelt: true, rang: "datei", gegen: ["be-b"] });
    const neu = await pruefe("ma", { transaktionId: "tx-a2", dateiId: "d-y", dateien: ["d-y"], dateienSha256: [SHA_N] });
    expect(neu, J(neu)).toEqual({ doppelt: false });
  });

  it("④ droits : Transaktion d'un autre 42501, inconnue P0002, candidat illisible 22023, anon sans exécution ; l'inverse n'efface rien", async () => {
    expect((await pruefe("ma", { transaktionId: "tx-b", dateienSha256: [SHA_N] })).code).toBe("42501");
    expect((await pruefe("ma2", { transaktionId: "tx-a", dateienSha256: [SHA_N] })).code).toBe("42501");
    expect((await pruefe("ma", { transaktionId: "tx-zz" })).code).toBe("P0002");
    expect((await pruefe("ma", { dateienSha256: [SHA_N] })).code).toBe("22023");
    expect((await als("ma", "select public.kraftstoff_beleg_doppel_vorpruefen('[1]'::jsonb) r")).code).toBe("22023");
    expect((await pruefe("anon", { transaktionId: "tx-a" })).code).toBe("42501");
    const ohne = await pruefe("ohne", { transaktionId: "tx-a" });
    expect(ohne.code).toBe("42501");
    // l'inverse : le droit retiré, la fonction et les données restent
    const vorher = await stand();
    await db.exec("begin");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261213600200_n1_tankbeleg_doppel_vorpruefen_inverse.sql", "utf8")));
    const fn = (await q("select to_regprocedure('public.kraftstoff_beleg_doppel_vorpruefen(jsonb)') is not null r"))[0].r;
    const recht = (await q("select has_function_privilege('authenticated', 'public.kraftstoff_beleg_doppel_vorpruefen(jsonb)', 'execute') r"))[0].r;
    const nach = await stand();
    await db.exec("rollback");
    expect(fn).toBe(true);
    expect(recht).toBe(false);
    expect(nach.value).toBe(vorher.value);
  });

  it("⑤ le garde de l'appelant : doppelServerBefund → befund de einreichDoppel → la phrase du refus ; sans la fonction : null", async () => {
    const b = await doppelServerBefund({ dateiId: "d-a", dateien: ["d-a"], dateienSha256: [SHA_B.toUpperCase()], belegBetrag: 61.2 }, { transaktionId: "tx-a", rpc: rpcAls("ma") });
    expect(b).toMatchObject({ rang: "datei", andere: { id: "be-b" }, server: true });
    const text = doppelSperrText(b, {});
    expect(text).toMatch(/^Dieser Tankbeleg wurde bereits eingereicht \(gleiche Datei\)\. Ist es ein zweiter, echter Beleg, gibt ihn der Kraftstoff-Manager mit Grund frei\.$/);
    expect(await doppelServerBefund({ dateienSha256: [SHA_N] }, { transaktionId: "tx-a", rpc: rpcAls("ma") })).toBeNull();
    const ohneFn = async () => ({ data: null, error: { code: "PGRST202", message: "Could not find the function" } });
    expect(await doppelServerBefund({ dateienSha256: [SHA_B] }, { transaktionId: "tx-a", rpc: ohneFn })).toBeNull();
    expect(await doppelServerBefund({ dateienSha256: [SHA_B] }, { transaktionId: "tx-a", rpc: async () => { throw new Error("Failed to fetch"); } })).toBeNull();
    expect(await doppelServerBefund({ dateienSha256: [SHA_B] }, { transaktionId: "tx-b", rpc: rpcAls("ma") })).toBeNull();
  });

  it("⑥ l'écran : le refus serveur dit en clair, sans code ni « ungültig »", () => {
    const t = fehlerKlartext({ code: "23514", message: "Dieser Tankbeleg wurde bereits eingereicht" });
    expect(t).toBe("Dieser Tankbeleg wurde bereits eingereicht. Ist es ein zweiter, echter Beleg, gibt ihn der Kraftstoff-Manager mit Grund frei.");
    expect(fehlerKlartext({ code: "23514", message: "violates check constraint x" })).toMatch(/ungültig/);
  });
});
