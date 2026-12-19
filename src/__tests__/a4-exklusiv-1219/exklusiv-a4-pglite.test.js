// ============================================================
//  A4 (audit final V2 16-52) · 20261219510000_exklusiv_ressource_a4, arbre ENTIER (PGlite).
//  L'exclusivité d'un lit et d'un véhicule entre deux demandes DIFFÉRENTES, sur le chemin réel d'écriture (la ligne
//  public.app_state de la clé — bloc et kv_zeilen_setzen y finissent tous les deux).
//   ① le fichier : additif (aucune table, aucune ligne écrite), inverse présent
//   ② clé AUS : deux personnes dans le même lit, deux Mitarbeiter sur le même véhicule — écrits comme avant (rouge d'A4)
//   ③ clé AN · lit : la seconde demande (rejouée sur l'état frais, comme après un CAS raté) est REFUSÉE, P0001, message
//      allemand sans nom ; la valeur reste celle de la première ; autre lit / autre période / même personne : passent ;
//      jours bord à bord = conflit (règle de l'écran) ; un doublon ANCIEN ne bloque pas une autre écriture
//   ④ clé AN · lit, par la porte du client (kv_zeilen_setzen, compte Unterkunft) : refusé de même
//   ⑤ clé AN · véhicule : périodes qui se chevauchent à deux Mitarbeiter → refus ; bord à bord (bis = von) et même
//      Mitarbeiter → passent ; période ouverte contre période ouverte → refus
//   ⑥ inverse : le garde part, la double écriture repasse ; rien n'est effacé
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const DIR = path.join(process.cwd(), "supabase");
const MIG = fs.readFileSync(path.join(DIR, "migrations/20261219510000_exklusiv_ressource_a4.sql"), "utf8");
const INV = fs.readFileSync(path.join(DIR, "rollback/20261219510000_exklusiv_ressource_a4_inverse.sql"), "utf8");
const CLE = "fix:exklusiv_ressource_1219";
let W, db;

const q = async (sql, p) => (await db.query(sql, p)).rows;
const an = () => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [CLE]: "an" })]);
const aus = () => q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
const setze = async (key, wert) => {
  try { await q(`insert into public.app_state (key, value, version) values ($1, $2::jsonb, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, J(wert)]); return "ok"; }
  catch (e) { return { code: e.code, msg: e.message }; }
};
const lies = async (key) => { const v = (await q("select value from public.app_state where key = $1", [key]))[0]?.value ?? null; return typeof v === "string" ? JSON.parse(v) : v; };   // app_state.value est du texte

const BEL = (id, wer, bett, von, bis = null) => ({ id, ...(wer.maId ? { maId: wer.maId } : {}), name: wer.name, bett, von, bis });
const HAUS = (belegungen) => ({ unterkuenfte: [{ id: "u-1", name: "Haus Erfunden", betten: [], belegungen, zahlungen: [] }] });
const A = { maId: "ma-a", name: "Person A" }, B = { maId: "ma-b", name: "Person B" };
const ZU = (id, fz, ma, von, bis = null) => ({ id, fahrzeugId: fz, mitarbeiterId: ma, mitarbeiterName: null, von, bis });
const FP = (zuordnungen) => ({ fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-A 1" }], zuordnungen });

beforeAll(async () => { W = await weltAufbauen(); db = W.db || W; }, 600000);
afterAll(async () => { if (W && W.close) await W.close(); });

describe("A4 · ① le fichier", () => {
  it("additif : aucune table, aucune ligne écrite, aucun effacement ; un seul garde BEFORE sur app_state", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\b(create|drop|truncate|alter)\s+table\b|\bdelete\s+from\b|\binsert\s+into\b|\bupdate\s+public\./i);
    expect(code).toMatch(/create trigger trg_42_exklusiv_a4 before insert or update of value on public\.app_state/);
    expect(code).not.toMatch(/\(\?<[!=]/);
    expect(code).toMatch(/pg_advisory_xact_lock\(hashtext\('exklusiv_a4:' \|\| v_key\)\)/);   // deux demandes concurrentes : l'une après l'autre
    expect(INV).toMatch(/drop trigger if exists trg_42_exklusiv_a4/);
    // la Probe de la porte directe suit app_state (règle de 20261103171100) — aller ET retour, la sonde partie avant les fonctions
    expect(code).toMatch(/perform public\.dokumente_probe_wachen_angleichen\(\)/);
    expect(INV.indexOf("dokumente_probe_wachen_angleichen")).toBeGreaterThan(-1);
    expect(INV.indexOf("dokumente_probe_wachen_angleichen")).toBeLessThan(INV.indexOf("drop function if exists public.app_state_exklusiv_a4"));
  });
});

describe("A4 · ② clé AUS : comme avant", () => {
  it("deux personnes dans le même lit, deux Mitarbeiter sur le même véhicule : écrits", async () => {
    await aus();
    expect(await setze("state:unterkunft", HAUS([BEL("b1", A, "B3", "2026-12-20", "2026-12-24"), BEL("b2", B, "b3 ", "2026-12-22", null)]))).toBe("ok");
    expect(await setze("state:fuhrpark", FP([ZU("z1", "fz-1", "ma-a", "2026-12-20T06:00:00.000Z"), ZU("z2", "fz-1", "ma-b", "2026-12-21T06:00:00.000Z")]))).toBe("ok");
    await setze("state:unterkunft", HAUS([])); await setze("state:fuhrpark", FP([]));
  });
});

describe("A4 · ③ clé AN · le lit", () => {
  it("la seconde demande, rejouée sur l'état frais, est refusée ; la première reste", async () => {
    await an();
    await setze("state:unterkunft", HAUS([]));
    const erste = HAUS([BEL("b1", A, "B3", "2026-12-20", "2026-12-24")]);
    expect(await setze("state:unterkunft", erste)).toBe("ok");
    const r = await setze("state:unterkunft", HAUS([...erste.unterkuenfte[0].belegungen, BEL("b2", B, " b3", "2026-12-22", null)]));
    expect(r.code).toBe("P0001");
    expect(r.msg).toMatch(/^Bett „b3“ ist in diesem Zeitraum schon belegt — nichts gespeichert\./);
    expect(r.msg).not.toMatch(/Person|ma-/);
    expect(await lies("state:unterkunft")).toEqual(erste);
  });
  it("autre lit, autre période, même personne (maId), même nom sans maId : passent", async () => {
    await an();
    expect(await setze("state:unterkunft", HAUS([BEL("b1", A, "B3", "2026-12-20", "2026-12-24"), BEL("b2", B, "B4", "2026-12-20", null)]))).toBe("ok");
    expect(await setze("state:unterkunft", HAUS([BEL("b1", A, "B3", "2026-12-20", "2026-12-24"), BEL("b2", B, "B3", "2026-12-25", null)]))).toBe("ok");
    expect(await setze("state:unterkunft", HAUS([BEL("b1", A, "B3", "2026-12-20", "2026-12-24"), BEL("b2", A, "B3", "2026-12-22", null)]))).toBe("ok");
    expect(await setze("state:unterkunft", HAUS([BEL("b1", { name: "Person C" }, "B3", "2026-12-20", null), BEL("b2", { name: " person  c" }, "B3", "2026-12-22", null)]))).toBe("ok");
  });
  it("bord à bord (le départ de l'un = l'arrivée de l'autre) : conflit, comme l'écran (zeitraumUeberlappt)", async () => {
    await an(); await setze("state:unterkunft", HAUS([]));
    const r = await setze("state:unterkunft", HAUS([BEL("b1", A, "B3", "2026-12-20", "2026-12-24"), BEL("b2", B, "B3", "2026-12-24", null)]));
    expect(r.code).toBe("P0001");
  });
  it("un doublon ANCIEN ne bloque pas une autre écriture ; un doublon NEUF à côté, si", async () => {
    await aus();
    const alt = [BEL("b1", A, "B3", "2026-12-20", null), BEL("b2", B, "B3", "2026-12-21", null)];
    expect(await setze("state:unterkunft", HAUS(alt))).toBe("ok");
    await an();
    expect(await setze("state:unterkunft", HAUS([...alt, BEL("b3", { maId: "ma-c", name: "Person C" }, "B9", "2026-12-21", null)]))).toBe("ok");
    expect((await setze("state:unterkunft", HAUS([...alt, BEL("b3", { maId: "ma-c", name: "Person C" }, "B9", "2026-12-21", null), BEL("b4", { maId: "ma-d", name: "Person D" }, "B9", "2026-12-22", null)]))).code).toBe("P0001");
  });
});

describe("A4 · ④ clé AN · par la porte du client (kv_zeilen_setzen)", () => {
  it("compte Unterkunft : la Belegung ajoutée sur un lit déjà pris est refusée, P0001 ; rien n'est écrit", async () => {
    await an();
    await q(`update public.app_config set value = value || '{"schreib_zeile.unterkunft": "ein"}'::jsonb where key = 'read_from'`);   // comme la prod (relevé 19.12 00:50)
    await setze("state:unterkunft", HAUS([BEL("b1", A, "B3", "2026-12-20", null)]));
    const alt = (await lies("state:unterkunft")).unterkuenfte[0];
    const neu = { ...alt, belegungen: [...alt.belegungen, BEL("b2", B, "B3", "2026-12-21", null)] };
    let ergebnis;
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.unterkunft.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      ergebnis = J((await q("select public.kv_zeilen_setzen($1, $2::jsonb) r", ["state:unterkunft", J([{ teil: "", id: "u-1", alt, neu: J(neu) }])]))[0].r);
      await db.exec("commit");
    } catch (e) { await db.exec("rollback"); ergebnis = e.code; }
    expect(ergebnis).toBe("P0001");   // alt : l'entrée lue (objet, CAS par entrée) ; neu : texte JSON (format de lib/schreibZeile.js)
    expect((await lies("state:unterkunft")).unterkuenfte[0].belegungen.map((b) => b.id)).toEqual(["b1"]);
  });
});

describe("A4 · ⑤ clé AN · le véhicule", () => {
  it("deux Mitarbeiter, périodes qui se chevauchent : refus ; bord à bord et même Mitarbeiter : passent ; deux ouvertes : refus", async () => {
    await an(); await setze("state:fuhrpark", FP([]));
    const r = await setze("state:fuhrpark", FP([ZU("z1", "fz-1", "ma-a", "2026-12-20T06:00:00.000Z", "2026-12-22T06:00:00.000Z"), ZU("z2", "fz-1", "ma-b", "2026-12-21T06:00:00.000Z", null)]));
    expect(r.code).toBe("P0001");
    expect(r.msg).toMatch(/^Das Fahrzeug ist in diesem Zeitraum schon einem anderen Mitarbeiter zugeordnet — nichts gespeichert\.$/);
    expect(await setze("state:fuhrpark", FP([ZU("z1", "fz-1", "ma-a", "2026-12-20T06:00:00.000Z", "2026-12-22T06:00:00.000Z"), ZU("z2", "fz-1", "ma-b", "2026-12-22T06:00:00.000Z", null)]))).toBe("ok");
    expect(await setze("state:fuhrpark", FP([ZU("z1", "fz-1", "ma-a", "2026-12-20T06:00:00.000Z", null), ZU("z3", "fz-1", "ma-a", "2026-12-21T06:00:00.000Z", null)]))).toBe("ok");
    expect((await setze("state:fuhrpark", FP([ZU("z1", "fz-1", "ma-a", "2026-12-20T06:00:00.000Z", null), ZU("z4", "fz-1", "ma-b", "2026-12-23T06:00:00.000Z", null)]))).code).toBe("P0001");
  });
});

describe("A4 · ⑥ inverse", () => {
  it("le garde part : la double écriture repasse, clé AN comprise ; rien n'est effacé", async () => {
    await an();
    const vor = await lies("state:fuhrpark");
    await db.exec(INV);
    expect(await lies("state:fuhrpark")).toEqual(vor);
    expect(await setze("state:unterkunft", HAUS([BEL("b1", A, "B3", "2026-12-20", null), BEL("b2", B, "B3", "2026-12-21", null)]))).toBe("ok");
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_42_exklusiv_a4'"))[0].n).toBe(0);
    await db.exec(MIG);   // reposée : l'arbre reste celui du dépôt pour les cas suivants éventuels
  });
});
