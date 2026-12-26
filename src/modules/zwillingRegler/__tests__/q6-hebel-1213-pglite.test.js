// ============================================================
//  Z1 · Q6 15.11 (13.12.2026) — 20261213640200_q6_hebel_rejeu, sur l'arbre ENTIER des migrations.
//   ① additif : une fonction neuve, rien de re-posé, aucune table, aucune paie lue ; inverse sans effacement
//   ② clés et droits : Regler AUS → 55000 ; Q6 AUS → 55000 ; hors bureau → 42501 ; élément / seuil / fenêtre hors borne → 22023
//   ③ « alter » : durée réelle ouverte → fermée (ou maintenant), seuil plus large = moins de retards ; monotone
//   ④ « vor_woche » : la frist portée par le fait, décalée ; un fait sans frist n'est pas deviné (ohne_frist)
//   ⑤ vorschuss_2t : depuis 640600 il est MESURÉ (banc q6-hebel-vorschuss-1213-pglite) — ici, mesure éteinte : grund nommé, jamais un chiffre ;
//   ⑥ inverse : porte fermée, faits intacts
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213640200_q6_hebel_rejeu.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const RG = "zwilling:regler_1213";
const Q6 = "zwilling:q6_konzept_1213";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  // un fait de banc : ouvert il y a `vor` heures, fermé après `dauer` heures (null : encore ouvert), frist facultative
  const fakt = (id, regel, vorStunden, dauerStunden, frist = null) => q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, erste_am, geschlossen_am, offen, frist)
    values ($1, 'kompass', 'banc', $2, 'Fall (erfunden)', now() - make_interval(hours => $3), case when $4::int is null then null else now() - make_interval(hours => $3) + make_interval(hours => $4::int) end, $4::int is null, $5::date)`,
  [id, regel, vorStunden, dauerStunden, frist]);
  return { q, als, schalter, ohne, fakt };
};
const rejeu = (H, el, w, t = 28, k = "chefin") => H.als(k, "select public.zwilling_hebel_rejeu($1, $2::numeric, $3::int) r", [el, w, t]);

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("une fonction neuve, rien de re-posé, aucune table, aucune donnée de paie ; inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop|truncate|alter\s+table|create\s+table|insert\s+into|update\s+public)\b/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["zwilling_hebel_rejeu"]);
    expect(code).not.toMatch(/public\.lohn|lohn_\w+\s*\(/i);
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② clés et droits", () => {
  it("Regler AUS → 55000 ; Q6 AUS / « aus » → 55000 ; hors bureau → 42501 ; hors borne → 22023", async () => {
    const H = helfer(W);
    await H.ohne(RG, Q6);
    await H.schalter({ [Q6]: "an" });
    expect(await rejeu(H, "beleg_48h", 24)).toBe("55000");
    await H.schalter({ [RG]: "an" });
    await H.ohne(Q6);
    expect(await rejeu(H, "beleg_48h", 24)).toBe("55000");
    await H.schalter({ [Q6]: "aus" });
    expect(await rejeu(H, "beleg_48h", 24)).toBe("55000");
    await H.schalter({ [Q6]: "an" });
    for (const k of ["ma", "ohne", "anon"]) expect(await rejeu(H, "beleg_48h", 24, 28, k), k).toBe("42501");
    for (const [el, w, t] of [["gibt_es_nicht", 2, 28], ["beleg_48h", -1, 28], ["beleg_48h", 241, 28], ["beleg_48h", null, 28], ["beleg_48h", 24, 6], ["beleg_48h", 24, 85]]) {
      expect(await rejeu(H, el, w, t), `${el} ${w} ${t}`).toBe("22023");
    }
  });
});

describe("③ « alter » : la durée réelle", () => {
  it("beleg_48h : 3 faits (10 h, 30 h, 70 h ; 1 encore ouvert depuis 100 h) — 96 h (la frist depuis le 25.12, 20261224018300) : 1 en retard ; 24 h : 3 ; 120 h : 0 ; monotone", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    await H.fakt("banc:k:1", "kraftstoff_offen", 200, 10);
    await H.fakt("banc:k:2", "kraftstoff_offen", 200, 30);
    await H.fakt("banc:k:3", "kraftstoff_offen", 200, 70);
    await H.fakt("banc:k:4", "kraftstoff_offen", 100, null);
    await H.fakt("banc:k:alt", "kraftstoff_offen", 24 * 40, 70);   // hors fenêtre de 28 jours
    const r = await rejeu(H, "beleg_48h", 24);
    expect(r).toMatchObject({ gemessen: true, hier: 96, heute: { anzahl: 4, spaet: 1, quote: 75 }, simuliert: { anzahl: 4, spaet: 3, quote: 25 } });
    expect((await rejeu(H, "beleg_48h", 120)).simuliert).toMatchObject({ spaet: 0, quote: 100 });
    const q = [];
    for (const w of [0, 12, 24, 48, 72, 120, 240]) q.push((await rejeu(H, "beleg_48h", w)).simuliert.spaet);
    for (let i = 1; i < q.length; i++) expect(q[i]).toBeLessThanOrEqual(q[i - 1]);
    expect((await rejeu(H, "beleg_48h", 48, 84)).heute.anzahl).toBe(5);
  });
});

describe("④ « vor_woche » : la frist du fait, décalée", () => {
  it("plan_bestaetigt : fermé 1 jour après sa frist → en retard à 2, à l'heure si l'on n'exige qu'1 jour ; sans frist : à part", async () => {
    const H = helfer(W);
    const heute = String((await H.q("select (now() at time zone 'Europe/Berlin')::date::text d"))[0].d);
    const tag = (n) => { const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
    // ouvert il y a 72 h, fermé 48 h plus tard (= hier) ; frist = avant-hier → 1 jour de retard
    await H.fakt("banc:p:1", "schicht_unbestaetigt", 72, 48, tag(-2));
    // ouvert il y a 72 h, fermé 48 h plus tard ; frist = demain → à l'heure
    await H.fakt("banc:p:2", "schicht_unbestaetigt", 72, 48, tag(1));
    await H.fakt("banc:p:3", "schicht_unbestaetigt", 72, 48, null);
    const r2 = await rejeu(H, "plan_bestaetigt", 2);
    expect(r2).toMatchObject({ art: "vor_woche", hier: 2, ohne_frist: 1, heute: { anzahl: 2, spaet: 1 }, simuliert: { anzahl: 2, spaet: 1 } });
    expect((await rejeu(H, "plan_bestaetigt", 1)).simuliert.spaet).toBe(0);
    expect((await rejeu(H, "plan_bestaetigt", 5)).simuliert.spaet).toBe(2);
  });
});

describe("⑤ vorschuss_2t et ⑥ l'inverse", () => {
  it("vorschuss_2t (mesure éteinte) : grund nommé, aucun chiffre ; l'inverse ferme la porte, les faits restent", async () => {
    const H = helfer(W);
    const v = await rejeu(H, "vorschuss_2t", 2);
    expect(v).toMatchObject({ gemessen: false, grund: "messung_aus" });   // 640600 : la source MESURE, ici sa clé est éteinte
    expect(v.heute).toBeUndefined();
    const vor = Number((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n);
    await W.exec(INV);
    expect(await rejeu(H, "beleg_48h", 24)).toBe("42501");
    expect(Number((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n)).toBe(vor);
  });
});
