// ============================================================
//  Z1 · Q2 ligne 68 (13.12.2026) — 20261213731200_q2_frist_rejeu, sur l'arbre ENTIER (toutes les migrations).
//   ① le fichier : deux fonctions neuves en lecture, rien d'autre ; inverse : les retire, n'efface aucune donnée
//   ② les gardes : hors bureau 42501, Regler AUS 55000, q2 AUS 55000, entrée hors catalogue ou valeur hors borne 22023
//   ③ le rejeu sur des faits datés : objektiv (âge ≥ seuil), vorwarnung (alerte à frist − valeur), relance
//      (nachtrag_verlauf), veraltet (aujourd'hui, tage = 0) ; Vorschuss : « keine_daten » ; jamais un nom ni un id
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213731200_q2_frist_rejeu.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const REGLER = "zwilling:regler_1213", Q2 = "zwilling:q2_konzept_1213";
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
  return { q, als, schalter, ohne };
};
const R = "select public.zwilling_frist_rejeu($1, $2, $3, $4, $5) r";
const fakt = (H, id, regel, { erste, zu = null, frist = null, letzte = null, geschuetzt = false }) => H.q(
  `insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, erste_am, letzte_am, geschlossen_am, offen, frist, geschuetzt)
   values ($1, 'kompass', 'banc', $2, 'Banc', now() - ($3 || ' hours')::interval, now() - ($4 || ' hours')::interval,
           case when $5::text is null then null else now() - ($5 || ' hours')::interval end, $5::text is null,
           case when $6::text is null then null else (now() at time zone 'Europe/Berlin')::date + $6::int end, $7)`,
  [id, regel, String(erste), String(letzte == null ? erste : letzte), zu == null ? null : String(zu), frist == null ? null : String(frist), geschuetzt]);

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("deux fonctions neuves, en lecture ; inverse sans effacement de données", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["zwilling_frist_rejeu_zaehlen", "zwilling_frist_rejeu"]);
    expect(code).not.toMatch(/\b(create|alter|drop)\s+table\b|\bpolicy\b|\bdelete\s+from\b|\btruncate\b|\binsert\s+into\b|\bupdate\s+public/i);
    expect(code).not.toMatch(/\blohn\.|lohnsaetze|krank|gesundheit/i);
    expect(code).not.toMatch(/\bname\b|vorname|email|betrag/i);
    expect(INV).not.toMatch(/\b(delete|truncate|drop\s+table)\b/i);
    expect(INV.match(/drop function if exists public\.(\w+)/g)).toHaveLength(2);
  });
});

describe("② les gardes", () => {
  it("hors bureau 42501, Regler AUS 55000, q2 AUS 55000, hors catalogue / hors borne 22023", async () => {
    const H = helfer(W);
    await H.ohne(REGLER, Q2);
    expect(await H.als("chefin", R, ["objektiv", "nk_5t", "werktage", 5, 3])).toBe("55000");
    await H.schalter({ [REGLER]: "an" });
    expect(await H.als("chefin", R, ["objektiv", "nk_5t", "werktage", 5, 3])).toBe("55000");
    await H.schalter({ [Q2]: "an" });
    for (const k of ["ma", "anon"]) expect(await H.als(k, R, ["objektiv", "nk_5t", "werktage", 5, 3]), k).toBe("42501");
    for (const a of [["objektiv", "plan_bestaetigt", "tage", 2, 3], ["objektiv", "nk_5t", "tage", 5, 3], ["schritt", "x#1", "werktage", 1, 2],
      ["objektiv", "nk_5t", "werktage", 0, 3], ["objektiv", "nk_5t", "werktage", 5, 400], ["objektiv", "nk_5t", "werktage", 1.5, 3],
      ["vorwarnung", "fuhrpark", "tage", 30, 7]]) {   // HF3 (décision Z1) : « fuhrpark » n'est plus au catalogue (l'élément F2B le remplace)
      expect(await H.als("chefin", R, a), J(a)).toBe("22023");
    }
    expect(await H.als("chefin", R, ["objektiv", "vorschuss_2t", "werktage", 2, 3])).toEqual({ art: "objektiv", element: "vorschuss_2t", quelle: false, grund: "keine_daten" });
  });
});

describe("③ le rejeu", () => {
  it("objektiv beleg_48h : âge ≥ seuil, sur 28 jours ; un cas protégé ne compte pas", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an", [Q2]: "an" });
    await fakt(H, "banc:k1", "kraftstoff_offen", { erste: 100, zu: 70 });   // 30 h
    await fakt(H, "banc:k2", "kraftstoff_offen", { erste: 200, zu: 140 });  // 60 h
    await fakt(H, "banc:k3", "kraftstoff_offen", { erste: 50 });           // ouvert depuis 50 h
    await fakt(H, "banc:k4", "kraftstoff_offen", { erste: 10 });           // ouvert depuis 10 h : pas encore jugé à 48 h
    await fakt(H, "banc:k5", "kraftstoff_offen", { erste: 24 * 40, zu: 24 * 39 });   // hors des 28 jours
    await fakt(H, "banc:k6", "kraftstoff_offen", { erste: 300, zu: 10, geschuetzt: true });
    const r = await H.als("chefin", R, ["objektiv", "beleg_48h", "stunden", 48, 24]);
    expect(r).toMatchObject({ art: "objektiv", element: "beleg_48h", quelle: true, tage: 28 });
    expect(r.heute).toEqual({ anzahl: 3, spaet: 2, quote: 33.3 });       // k1 im Takt ; k2, k3 en retard ; k4 pas jugé
    expect(r.simuliert).toEqual({ anzahl: 3, spaet: 3, quote: 0 });      // à 24 h : k1, k2, k3 en retard ; k4 (10 h) pas encore jugé
    expect(J(r)).not.toMatch(/banc:|kraftstoff_offen|Banc/);
  });
  // HF3 (décision Z1, 13.12) : TÜV et Führerschein = les éléments F2B du palier « dringend », chacun sur ses faits ;
  // ensemble, les mêmes chiffres qu'avec l'ancienne « fuhrpark » (TÜV + Führerschein).
  it("vorwarnung TÜV / Führerschein (éléments F2B) : l'alerte part à frist − valeur ; « spaet » = échéance passée sans clôture", async () => {
    const H = helfer(W);
    await fakt(H, "banc:t1", "fahrzeug_tuev_laeuft_ab", { erste: 10, frist: 10 });          // échéance dans 10 j
    await fakt(H, "banc:t2", "fuehrerschein_laeuft_ab", { erste: 10, frist: 5 });           // échéance dans 5 j
    await fakt(H, "banc:t3", "fahrzeug_tuev_laeuft_ab", { erste: 400, frist: -3 });          // échue il y a 3 j, toujours ouverte
    await fakt(H, "banc:t4", "fahrzeug_tuev_laeuft_ab", { erste: 900, zu: 600, frist: -20 }); // close avant son échéance
    const t = await H.als("chefin", R, ["vorwarnung", "fahrzeug_tuev_laeuft_ab#2", "tage", 30, 7]);
    const f = await H.als("chefin", R, ["vorwarnung", "fuehrerschein_laeuft_ab#2", "tage", 30, 7]);
    expect(t.heute).toEqual({ anzahl: 1, spaet: 0, quote: 100 });      // à 30 j : alerte de t1 (−20 j)
    expect(f.heute).toEqual({ anzahl: 1, spaet: 0, quote: 100 });      // à 30 j : alerte de t2 (−25 j)
    expect(t.simuliert).toEqual({ anzahl: 2, spaet: 1, quote: 50 });   // à 7 j : t3 (−10 j, échue ouverte), t4 (−27 j)
    expect(f.simuliert).toEqual({ anzahl: 1, spaet: 0, quote: 100 });  // à 7 j : t2 (−2 j)
    // ensemble : les chiffres d'hier (« fuhrpark ») — 2 / 0 / 100 et 3 / 1 / 66,7
    expect([t.heute.anzahl + f.heute.anzahl, t.heute.spaet + f.heute.spaet]).toEqual([2, 0]);
    expect([t.simuliert.anzahl + f.simuliert.anzahl, t.simuliert.spaet + f.simuliert.spaet]).toEqual([3, 1]);
  });
  it("relance nachtrag : rappel à eingereicht + valeur si rien n'est décidé", async () => {
    const H = helfer(W);
    const p = (await H.q("insert into public.projekte (titel) values ('Projekt erfunden') returning id"))[0].id;
    const nt = async (nr, eingereicht, entschieden) => {
      const id = (await H.q("insert into public.nachtraege (projekt_id, nr, betreff, status) values ($1, $2, 'Erfunden', 'eingereicht') returning id", [p, nr]))[0].id;
      await H.q("insert into public.nachtrag_verlauf (nachtrag_id, nach_status, ts) values ($1, 'eingereicht', now() - ($2 || ' days')::interval)", [id, String(eingereicht)]);
      if (entschieden != null) await H.q("insert into public.nachtrag_verlauf (nachtrag_id, nach_status, ts) values ($1, 'genehmigt', now() - ($2 || ' days')::interval)", [id, String(entschieden)]);
    };
    await nt("N-901", 20);         // en attente depuis 20 j
    await nt("N-902", 25, 15);     // décidé après 10 j
    await nt("N-903", 3);          // en attente depuis 3 j
    const r = await H.als("chefin", R, ["relance", "nachtrag", "tage", 14, 7]);
    expect(r.heute).toEqual({ anzahl: 3, spaet: 1, quote: 66.7 });     // à 14 j : N-901 seul
    expect(r.simuliert).toEqual({ anzahl: 3, spaet: 2, quote: 33.3 }); // à 7 j : N-901 et N-902
  });
  it("veraltet messung : aujourd'hui (tage 0), les faits ouverts dont la dernière mesure dépasse la valeur", async () => {
    const H = helfer(W);
    const r = await H.als("chefin", R, ["veraltet", "messung", "stunden", 24, 48]);
    expect(r.tage).toBe(0);
    expect(r.heute.anzahl).toBe(r.simuliert.anzahl);
    expect(r.simuliert.spaet).toBeLessThanOrEqual(r.heute.spaet);
    expect(r.heute.spaet).toBeGreaterThanOrEqual(2);   // k3 (50 h) et t3 (400 h) au moins
  });
});

describe("④ inverse", () => {
  it("retire les deux fonctions, ne touche aucune ligne ; la migration se rejoue", async () => {
    const H = helfer(W);
    const n = Number((await H.q("select count(*) n from public.zwilling_fakten"))[0].n);
    await W.exec(INV);
    expect((await H.q("select to_regprocedure('public.zwilling_frist_rejeu(text,text,text,numeric,numeric)') p"))[0].p).toBeNull();
    expect(Number((await H.q("select count(*) n from public.zwilling_fakten"))[0].n)).toBe(n);
    await W.exec(MIG);
    expect((await H.als("chefin", R, ["objektiv", "nk_5t", "werktage", 5, 3])).quelle).toBe(true);
  });
});
