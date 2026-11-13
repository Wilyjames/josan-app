// ============================================================
//  13.11.2026 · M1.a3-sql · A3-a3-sql-01 — PREUVE PAR PROFIL de l'interrupteur
//  read_from["fuhrpark:fahrzeug_notiz_eng"] (fiche docs/schalter/fahrzeug-notiz-eng.md).
//  Monde de la matrice RLS (droits de PRODUCTION, 19 comptes + anon). Pour chaque
//  compte : lit-il state:fuhrpark au KV ? lit-il fahrzeuge.notiz/daten et la liste,
//  AUS puis AN, puis au retour ? La liste « perd une donnée qu'il ne devait pas
//  voir » / « garde la note par le KV » est comparée à la fiche.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, code, SPALTEN } from "../../m2-s-droits/_welt.js";

const FICHE = path.join(process.cwd(), "docs", "schalter", "fahrzeug-notiz-eng.md");
const LISTE = "select id, kennzeichen, typ, verbrauch_l_100km, status, aktueller_mitarbeiter_id, tuev_bis from public.fahrzeuge";
const KONTO = SPALTEN.filter((s) => s !== "anon");
let db;
const M = { aus: {}, an: {}, zurueck: {} };

const zeilen = (sp, sql) => als(db, sp, () => code(db.query(sql).then((r) => { if (!r.rows.length) throw { code: "0" }; })));
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', '{"fuhrpark:fahrzeug_notiz_eng":"an"}')
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : db.query("update public.app_config set value = value - 'fuhrpark:fahrzeug_notiz_eng' where key = 'read_from'");

async function messen(ziel) {
  for (const sp of SPALTEN) {
    ziel[sp] = {
      kv: await zeilen(sp, "select 1 from public.app_state where key = 'state:fuhrpark'"),
      notiz: await zeilen(sp, "select notiz, daten from public.fahrzeuge"),
      liste: await zeilen(sp, LISTE),
    };
  }
}
const ficheListe = (titel) => {
  const z = fs.readFileSync(FICHE, "utf8").split("\n").find((l) => l.includes(titel));
  return z.split(":").pop().replace(/\(.*?\)/g, "").replace(/\.$/, "").split(",").map((s) => s.trim()).filter(Boolean).sort();
};

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"fuhrpark":"an"}')
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await db.query("insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ fahrzeuge: [{ id: "fz-p1", kennzeichen: "X-PP 1", typ: "auto", status: "verfuegbar", notiz: "erfunden" }] })]);
  await messen(M.aus);
  await schalter(true);
  await messen(M.an);
  await schalter(false);
  await messen(M.zurueck);
}, 900_000);

describe("A3-a3-sql-01 · preuve par profil (fahrzeug_notiz_eng)", () => {
  it("AUS (aujourd'hui) : tout compte connecté lit notiz et daten", () => {
    for (const sp of KONTO) expect([sp, M.aus[sp].notiz]).toEqual([sp, "ok"]);
  });

  it("AN : plus aucun compte ne lit notiz ni daten en REST direct, anon non plus", () => {
    for (const sp of SPALTEN) expect([sp, M.an[sp].notiz]).toEqual([sp, "42501"]);
  });

  it("AN : la liste reste lisible pour tout compte connecté", () => {
    for (const sp of KONTO) expect([sp, M.an[sp].liste]).toEqual([sp, "ok"]);
  });

  it("la fiche nomme exactement ceux qui perdent une donnée qu'ils ne lisent pas au KV", () => {
    const verlieren = KONTO.filter((sp) => M.aus[sp].kv !== "ok" && M.aus[sp].notiz === "ok").sort();
    expect(verlieren).toEqual(ficheListe("Ceux qui perdent une donnée"));
  });

  it("la fiche nomme exactement ceux qui gardent la note par le KV", () => {
    const behalten = KONTO.filter((sp) => M.an[sp].kv === "ok").sort();
    expect(behalten).toEqual(ficheListe("Ceux qui gardent la note"));
  });

  it("retour (clé retirée) : chacun retrouve exactement ce qu'il avait", () => {
    expect(M.zurueck).toEqual(M.aus);
  });
});
