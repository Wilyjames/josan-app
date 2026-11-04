// ============================================================
//  AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-002 (suite) — LA RPC
//  plan_woche_schreiben SOUS LA GARDE DE COLONNES
//  (migration 20261104120000_audit_b_plan_woche_spaltenwache.sql).
//
//  Constat : 20261104030000 garde la table en écriture DIRECTE ; la RPC de
//  l'application (SECURITY DEFINER) ne jugeait que plan.write. Les quatre
//  rôles « une colonne » (kraftstoff, fuhrpark, materialwirtschaft,
//  ln_manager) réécrivaient par elle toute la semaine : abgerechnet_name (à qui
//  on paie), heures, Kästen.
//
//  Ce banc joue toutes les migrations, pose une semaine comme Einsatzleitung,
//  puis, pour chaque rôle, joue SON geste d'écran (kraftstoff : « mit Auto » ;
//  ln_manager : coche LN + lettre LNW + n° de facture ; materialwirtschaft :
//  la mosaïque Material ; fuhrpark : rien dans la semaine) et le geste
//  interdit (abgerechnet_name, heure, Kasten de plus), chacun dans une
//  transaction annulée, avec la relecture des tables. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ROLLEN = ["einsatzleiter", "administrator", "kraftstoff", "fuhrpark", "materialwirtschaft", "ln_manager"];
const uid = (i) => `00000000-0000-4000-8000-0000000b1${String(i).padStart(3, "0")}`;
const TAG = "02.11-08.11.26";   // jamais la KW 46

/** Joue `fn(q)` sous le rôle, dans une transaction annulée. */
async function als(rolle, fn) {
  const i = ROLLEN.indexOf(rolle);
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: uid(i), role: "authenticated", user_role: rolle })]);
    await db.exec("set local role authenticated");
    return await fn();
  } finally { await db.exec("rollback"); }
}
const lesen = async () => (await q("select public.plan_woche_lesen($1) as r", [TAG]))[0].r;
const schreiben = async (woche, gelesen) =>
  (await q("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [TAG, JSON.stringify(woche), JSON.stringify(gelesen)]))[0].r;
const zeile = async () => (await q(`select z.abgerechnet_name, z.mit_auto, z.lnw_buchstabe from public.schicht_zeilen z
  join public.schichten s on s.id = z.schicht_id where s.source_key = 'plan:${TAG}:b0:t0' and z.zeilen_index = 0`))[0];

/** Un geste : lit la semaine comme le rôle, la change par `aendern`, l'écrit ; rend { r, nach }. */
const geste = (rolle, aendern) => als(rolle, async () => {
  const l = await lesen();
  const w = structuredClone(l.woche);
  aendern(w);
  const r = await schreiben(w, l.gelesen);
  return { r, zeile: await zeile(), woche: (await lesen()).woche };
});

const tag7 = (sid) => ["07:00 - 15:00", "InfraGO", "A-1", "", "", "", "", "", "", "", "", "", "", sid];
const WOCHE = () => ({
  tag: TAG, monday: "2026-11-02T00:00:00.000Z",
  blocks: [{ a: "Probestr. 1", rn: "", t: ["Probestrecke", "", "", "", "", "", ""],
    d: [tag7("sb0"), tag7("sb1"), tag7("sb2"), tag7("sb3"), tag7("sb4"), tag7("sb5"), tag7("sb6")],
    p: [[["150 SA", "Probe Anna", "Probe Anna", ""], null, null, null, null, null, null]],
    m: [[0, "ATWS", "1", "auf Baustelle", "Gleis 1"]] }],
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [i, r] of ROLLEN.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2)", [uid(i), `${r}@b1.test`]);
    await q(`insert into public.profiles (id, email, role, rolle, aktiv) values ($1, $2, 'disposition', $3::public.rolle, true)`, [uid(i), `${r}@b1.test`, r]);
  }
  // la semaine posée par l'Einsatzleitung, hors transaction annulée
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid(0), role: "authenticated", user_role: "einsatzleiter" })]);
  await db.exec("set role authenticated");
  const r = (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [TAG, JSON.stringify(WOCHE())]))[0].r;
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims', '', false)");
  if (!r || r.ok !== true) throw new Error("Woche nicht angelegt : " + JSON.stringify(r));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-002 · plan_woche_schreiben et les rôles « une colonne »", () => {
  it("kraftstoff change abgerechnet_name par la RPC : refusé (spalten_recht), rien d'écrit", async () => {
    const { r, zeile: z } = await geste("kraftstoff", (w) => { w.blocks[0].p[0][0][2] = "Fremd Bezahlt"; });
    expect(r.ok, JSON.stringify(r)).toBe(false);
    expect(r.code).toBe("spalten_recht");
    expect(r.spalte).toMatch(/^mitarbeiter/);
    expect(z.abgerechnet_name).toBe("Probe Anna");
  });
  it("fuhrpark, materialwirtschaft, ln_manager : abgerechnet_name refusé de même", async () => {
    for (const rolle of ["fuhrpark", "materialwirtschaft", "ln_manager"]) {
      const { r, zeile: z } = await geste(rolle, (w) => { w.blocks[0].p[0][0][2] = "Fremd Bezahlt"; });
      expect(r.code, rolle).toBe("spalten_recht");
      expect(z.abgerechnet_name, rolle).toBe("Probe Anna");
    }
  });
  it("kraftstoff garde SON geste : « mit Auto »", async () => {
    const { r, zeile: z } = await geste("kraftstoff", (w) => { w.blocks[0].p[0][0][3] = "X"; });
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(z.mit_auto).toBe(true);
  });
  it("kraftstoff ne change pas l'heure ni n'ajoute de Kasten", async () => {
    const a = await geste("kraftstoff", (w) => { w.blocks[0].d[1][0] = "05:00 - 13:00"; });
    expect(a.r.code).toBe("spalten_recht");
    expect(a.woche.blocks[0].d[1][0]).toBe("07:00 - 15:00");
    const b = await geste("kraftstoff", (w) => { w.blocks.push(structuredClone(w.blocks[0])); w.blocks[1].d.forEach((d, i) => { d[13] = "neu" + i; }); });
    expect(b.r.code).toBe("spalten_recht");
    expect(b.woche.blocks).toHaveLength(1);
  });
  it("ln_manager garde SES gestes : coche LN, lettre LNW, n° de facture (re)", async () => {
    const { r, zeile: z, woche } = await geste("ln_manager", (w) => {
      w.blocks[0].d[0][3] = "X"; w.blocks[0].rn = "RE-77";
      const c = w.blocks[0].p[0][0]; while (c.length < 7) c.push(""); c.push("B");
    });
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(z.lnw_buchstabe).toBe("B");
    expect(woche.blocks[0].d[0][3]).toBe("X");
    expect(woche.blocks[0].rn).toBe("RE-77");
  });
  it("materialwirtschaft garde la mosaïque Material (statut, quantité, + Material)", async () => {
    const { r, woche } = await geste("materialwirtschaft", (w) => {
      w.blocks[0].m[0][3] = "zurück im Lager"; w.blocks[0].m[0][2] = "2";
      w.blocks[0].m.push([1, "Funk", "3", "geplant", "Lager"]);
    });
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(woche.blocks[0].m).toHaveLength(2);
    expect(woche.blocks[0].m[0][3]).toBe("zurück im Lager");
  });
  it("fuhrpark n'a aucune colonne dans la semaine : « mit Auto » refusé", async () => {
    const { r, zeile: z } = await geste("fuhrpark", (w) => { w.blocks[0].p[0][0][3] = "X"; });
    expect(r.code).toBe("spalten_recht");
    expect(z.mit_auto).toBe(false);
  });
  it("une semaine sans changement passe pour tous (sauvegarde à vide)", async () => {
    for (const rolle of ["kraftstoff", "fuhrpark", "materialwirtschaft", "ln_manager"]) {
      const { r } = await geste(rolle, () => {});
      expect(r.ok, rolle + " " + JSON.stringify(r)).toBe(true);
    }
  });
  it("les planificateurs gardent tout (Einsatzleitung, Administrator)", async () => {
    for (const rolle of ["einsatzleiter", "administrator"]) {
      const { r, zeile: z } = await geste(rolle, (w) => { w.blocks[0].p[0][0][2] = "Probe Berta"; w.blocks[0].d[1][0] = "05:00 - 13:00"; });
      expect(r.ok, rolle + " " + JSON.stringify(r)).toBe(true);
      expect(z.abgerechnet_name).toBe("Probe Berta");
    }
  });
  it("kraftstoff ne crée pas de semaine neuve (plan.anlegen)", async () => {
    const r = await als("kraftstoff", async () =>
      (await q("select public.plan_woche_schreiben($1, $2::jsonb, null) as r",
        ["16.11-22.11.26", JSON.stringify({ ...WOCHE(), tag: "16.11-22.11.26", monday: "2026-11-16T00:00:00.000Z" })]))[0].r);
    expect(r.ok).toBe(false);
    expect(r.code).toBe("spalten_recht");
  });
});
