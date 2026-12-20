// ============================================================
//  Z1 · Q6 15.11 (13.12.2026) — 20261213640600_q6_hebel_vorschuss : « vorschuss_2t » MESURÉ, sur l'arbre ENTIER.
//   ① le fichier : zwilling_hebel_rejeu re-posée sur son corps le plus récent (640200) mot pour mot, + la branche Vorschuss ;
//      aucune table, aucune écriture, aucune paie ; l'inverse re-pose 640200 mot pour mot, n'efface rien
//   ② la mesure : les Vorschuss-Anträge OUVERTS (type, statut, date seuls ; décidés et supprimés hors compte), leur âge en
//      jours ouvrés ; plus le seuil est large, moins de retards ; jamais un montant ni une personne dans la réponse
//   ③ droits et clés : Träger « chefin » ou « lohn » ; un autre profil du bureau : « nur_traeger » ; MESURE éteinte :
//      « messung_aus » ; les autres leviers inchangés
//   ④ inverse : vorschuss_2t redit « keine_regel_in_der_file »
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213640600_q6_hebel_vorschuss.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const VORHER = lies("supabase/migrations/20261213640200_q6_hebel_rejeu.sql");
const RG = "zwilling:regler_1213";
const Q6 = "zwilling:q6_konzept_1213";
const MS = "zwilling:messung_alles_1213";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  return { q, als, schalter, ohne };
};
const rejeu = (H, w, k = "chefin") => H.als(k, "select public.zwilling_hebel_rejeu('vorschuss_2t', $1::numeric, 28) r", [w]);

beforeAll(async () => {
  W = await weltAufbauen();
  const H = helfer(W);
  const tage = async (n) => (await H.q(`select to_char(now() - make_interval(days => ${n}), 'YYYY-MM-DD"T"HH24:MI:SS"Z"') d`))[0].d;
  const antraege = [
    { id: "v1", typ: "vorschuss", status: "offen", createdAt: await tage(1), betrag: 999, mitarbeiterId: "erfunden-1" },
    { id: "v2", typ: "vorschuss", status: "eingereicht", createdAt: await tage(10), betrag: 999 },
    { id: "v3", typ: "vorschuss", status: "", createdAt: await tage(30) },
    { id: "v4", typ: "vorschuss", status: "genehmigt", createdAt: await tage(40), entschiedenAm: await tage(39) },
    { id: "v5", typ: "vorschuss", status: "offen", createdAt: await tage(20), deletedAt: await tage(19) },
    { id: "s1", typ: "sonstiges", status: "offen", createdAt: await tage(30) },
  ];
  await H.q("insert into public.app_state (key, value) values ('state:sonstige_antraege', $1) on conflict (key) do update set value = excluded.value", [J({ antraege })]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("le corps le plus récent mot pour mot, une branche de plus ; aucune table ni écriture ; l'inverse = 640200", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop|truncate|alter\s+table|create\s+table|insert\s+into|update\s+public)\b/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["zwilling_hebel_rejeu"]);
    const alt = VORHER.slice(VORHER.indexOf("create or replace function public.zwilling_hebel_rejeu")).split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("--"));
    for (const l of alt) if (!/keine_regel_in_der_file|^return v_res$/.test(l)) expect(code, l).toContain(l);
    expect(code).toContain("public.zwilling_messung_lesen(v_prof)");
    expect(code).not.toMatch(/betrag|lohn_\w+\s*\(/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
    expect(INV).toContain(VORHER.slice(VORHER.indexOf("create or replace function public.zwilling_hebel_rejeu")).trim());
  });
});

describe("② la mesure", () => {
  it("les trois demandes ouvertes, leur âge en jours ouvrés ; un seuil plus large = moins de retards ; aucun montant", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an", [MS]: "an" });
    const r = await rejeu(H, 2);
    expect(r).toMatchObject({ gemessen: true, quelle: "offene_vorschuesse", profil: "chefin", einheit: "werktage", hier: 2, basis: 4, ohne_frist: 0 });   // basis : les demandes Vorschuss non supprimées (MESURE)
    expect(r.heute).toMatchObject({ anzahl: 3, spaet: 2 });
    expect(r.heute.quote).toBeCloseTo(33.3, 1);
    expect((await rejeu(H, 15)).simuliert).toMatchObject({ anzahl: 3, spaet: 1 });
    const null0 = (await rejeu(H, 0)).simuliert;   // la demande d'hier a 0 ou 1 jour ouvré selon le jour de la semaine
    expect(null0.anzahl).toBe(3);
    expect(null0.spaet).toBeGreaterThanOrEqual(r.heute.spaet);   // monotone : seuil plus serré, au moins autant de retards
    expect(J(r)).not.toMatch(/999|erfunden-1|betrag/);
    const lohn = await rejeu(H, 2, "lohn");
    expect(lohn).toMatchObject({ gemessen: true, profil: "lohn" });
  });
});

describe("③ droits et clés", () => {
  it("bureau sans Träger : nur_traeger ; MESURE éteinte : messung_aus ; les autres leviers inchangés", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an", [MS]: "an" });
    const el = await rejeu(H, 2, "einsatzleiter");
    if (typeof el === "object") expect(el).toMatchObject({ gemessen: false, grund: "nur_traeger" });
    else expect(el).toBe("42501");   // hors bureau du Regler : la garde d'hier
    await H.ohne(MS);
    const aus = await rejeu(H, 2);
    expect(aus).toMatchObject({ gemessen: false, grund: "messung_aus" });
    expect(aus.heute).toBeUndefined();
    expect(await H.als("chefin", "select public.zwilling_hebel_rejeu('beleg_48h', 24, 28) r")).toMatchObject({ gemessen: true, element: "beleg_48h" });
  });
});

describe("④ l'inverse", () => {
  it("vorschuss_2t redit keine_regel_in_der_file ; aucune ligne touchée", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an", [MS]: "an" });
    const vorher = (await H.q("select value from public.app_state where key = 'state:sonstige_antraege'"))[0].value;
    await W.exec(INV);
    expect(await rejeu(H, 2)).toMatchObject({ gemessen: false, grund: "keine_regel_in_der_file" });
    expect((await H.q("select value from public.app_state where key = 'state:sonstige_antraege'"))[0].value).toBe(vorher);
  });
});
