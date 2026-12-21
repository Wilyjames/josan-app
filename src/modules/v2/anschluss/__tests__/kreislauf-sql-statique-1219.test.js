// ============================================================
//  K-STATIQUE-LEKTION (compte 3, 19.12.2026) — banc STATIQUE de 20261219681900_v2_signal_kreislauf_1219.sql et de son inverse.
//  Lecture du TEXTE seulement : rien n'est exécuté (ni moteur SQL, ni base, ni monde de test partagé). Il remplace, pour le texte
//  de la migration, l'ancien banc à moteur kreislauf-k-r4-1219-pglite (qui chargeait un monde partagé appliquant toutes les migrations).
//   ① huit colonnes « qui » par état (<état>_von uuid, <état>_ma text) ; ② déclencheur « qui » À PART, après celui des dates, qui
//   ne réécrit pas celui des dates ; ③ « qui » posé par la base (auth.uid()), au premier passage seulement, jamais réécrit ;
//   ④ aucun droit nouveau (ni policy, ni grant, ni anon) ; ⑤ inverse : déclencheur, fonction, huit colonnes ; ni table ni dates.
//  Contre-épreuves : texte muté EN MÉMOIRE (jamais écrit), le banc doit rougir. Limite dite : texte ≠ exécution (NON PROUVÉ à ce niveau).
// ============================================================
import { describe, it, expect } from "vitest";
import { lies, refus, nettoyer, instructions, fonction, policies, grantsA } from "../../__tests__/_sqlStatik1219.js";

const MIG = "supabase/migrations/20261219681900_v2_signal_kreislauf_1219.sql";
const INV = "supabase/rollback/20261219681900_v2_signal_kreislauf_1219_inverse.sql";
const ETATS = ["gelesen", "uebernommen", "ausgefuehrt", "ergebnis_geprueft"];
const SPALTEN = ETATS.flatMap((e) => [`${e}_von`, `${e}_ma`]);

function pruefen(mig, inv) {
  const f = [];
  const m = nettoyer(mig);
  for (const e of ETATS) {
    if (!new RegExp(`add column if not exists ${e}_von\\s+uuid`).test(m)) f.push(`colonne ${e}_von uuid absente`);
    if (!new RegExp(`add column if not exists ${e}_ma\\s+text`).test(m)) f.push(`colonne ${e}_ma text absente`);
  }
  if ((m.match(/add column/g) || []).length !== 8) f.push("pas exactement huit colonnes ajoutées");
  if (!/create trigger trg_v2_signal_marken_wer before insert or update on public\.v2_signal_marken for each row execute function public\.v2_signal_marken_wer\(\)/.test(m)) f.push("déclencheur « qui » absent ou mal placé");
  if (/create or replace function public\.v2_signal_marken_vorwaerts|drop trigger[^;]*vorwaerts|create trigger trg_v2_signal_marken_vorwaerts|alter table public\.v2_signal_marken (disable|enable) trigger/.test(m)) f.push("le déclencheur des dates est touché");
  const w = fonction(mig, "public.v2_signal_marken_wer");
  if (!w) f.push("fonction wer absente");
  if (!/security definer set search_path = public, pg_temp/.test(w)) f.push("wer : security definer sans search_path fixé");
  if (!/auth\.uid\(\)/.test(w)) f.push("wer : le « qui » ne vient pas de auth.uid()");
  for (const e of ETATS) {
    if (!new RegExp(`old\\.${e}_am is null and new\\.${e}_am is not null then new\\.${e}_von := v_uid; new\\.${e}_ma := v_ma`).test(w)) f.push(`wer : ${e} posé hors du premier passage`);
    if (!new RegExp(`new\\.${e}_von := old\\.${e}_von; new\\.${e}_ma := old\\.${e}_ma`).test(w)) f.push(`wer : ${e} pas restitué à la mise à jour (réécriture possible)`);
  }
  if (!/revoke all on function public\.v2_signal_marken_wer\(\) from public, anon, authenticated/.test(m)) f.push("wer : revoke absent");
  if (policies(mig).length) f.push("policy créée");
  if (grantsA(mig, "anon").length) f.push("grant à anon");
  if (grantsA(mig, "public").length) f.push("grant à public");
  if (instructions(mig, "grant").length) f.push("grant nouveau (aucun droit ne doit changer)");
  if (/\bdisable row level security|\bno force row level security/.test(m)) f.push("RLS désactivée");
  if (/create table|drop table|drop policy/.test(m)) f.push("table ou policy touchée");
  const i = nettoyer(inv);
  if (!/drop trigger if exists trg_v2_signal_marken_wer on public\.v2_signal_marken;/.test(i)) f.push("inverse : déclencheur non retiré");
  if (!/drop function if exists public\.v2_signal_marken_wer\(\);/.test(i)) f.push("inverse : fonction non retirée");
  for (const c of SPALTEN) if (!new RegExp(`drop column if exists ${c}\\b`).test(i)) f.push(`inverse : colonne ${c} non retirée`);
  if (/drop table|vorwaerts|drop column if exists (geaendert_von|\w+_am)\b/.test(i)) f.push("inverse : touche la table ou les dates");
  return f;
}

const mig = lies(MIG);
const inv = lies(INV);

describe("garde de chemin : refus AVANT lecture", () => {
  it("un chemin de paie est refusé sans ouvrir ; les deux fichiers du banc ne le sont pas", () => {
    for (const p of ["supabase/migrations/2026_lohn_x.sql", "src/lib/LOHN.js", "x/lohnsaetze.sql"]) { expect(refus(p), p).toBe(true); expect(() => lies(p)).toThrow(/REFUS/); }
    expect(refus(MIG)).toBe(false); expect(refus(INV)).toBe(false);
  });
});

describe("migration 20261219681900_v2_signal_kreislauf_1219 (texte)", () => {
  it("conforme : aucun manquement", () => { expect(pruefen(mig, inv)).toEqual([]); });
  it("huit colonnes « qui » : <état>_von uuid et <état>_ma text pour les quatre états", () => {
    const m = nettoyer(mig);
    for (const c of SPALTEN) expect(m).toMatch(new RegExp(`add column if not exists ${c}\\s+(uuid|text)`));
    expect((m.match(/add column/g) || []).length).toBe(8);
  });
  it("déclencheur « qui » À PART ; celui des dates (vorwaerts) n'est ni réécrit, ni supprimé, ni désactivé", () => {
    const m = nettoyer(mig);
    expect(m).toMatch(/create trigger trg_v2_signal_marken_wer before insert or update on public\.v2_signal_marken/);
    expect(m).not.toMatch(/create or replace function public\.v2_signal_marken_vorwaerts/);
    expect(m).not.toMatch(/create trigger trg_v2_signal_marken_vorwaerts/);
    expect(m).not.toMatch(/drop trigger[^;]*vorwaerts/);
  });
  it("le « qui » vient de la base (auth.uid()) au PREMIER passage de l'état, et n'est jamais réécrit ensuite", () => {
    const w = fonction(mig, "public.v2_signal_marken_wer");
    expect(w).toMatch(/security definer set search_path = public, pg_temp/);
    expect(w).toMatch(/v_uid uuid := auth\.uid\(\)/);
    for (const e of ETATS) {
      expect(w).toContain(`new.${e}_von := old.${e}_von; new.${e}_ma := old.${e}_ma`);
      expect(w).toContain(`old.${e}_am is null and new.${e}_am is not null then new.${e}_von := v_uid; new.${e}_ma := v_ma`);
    }
  });
  it("aucun droit nouveau : ni policy, ni grant (anon compris), RLS non touchée, table non recréée", () => {
    expect(policies(mig)).toEqual([]);
    expect(instructions(mig, "grant")).toEqual([]);
    expect(grantsA(mig, "anon")).toEqual([]);
    expect(nettoyer(mig)).not.toMatch(/disable row level security|create table|drop table|drop policy/);
    expect(nettoyer(mig)).toMatch(/revoke all on function public\.v2_signal_marken_wer\(\) from public, anon, authenticated/);
  });
});

describe("inverse 20261219681900_v2_signal_kreislauf_1219_inverse (texte)", () => {
  it("retire le déclencheur « qui », sa fonction et les huit colonnes ; ne touche ni la table ni les dates", () => {
    const i = nettoyer(inv);
    expect(i).toContain("drop trigger if exists trg_v2_signal_marken_wer on public.v2_signal_marken;");
    expect(i).toContain("drop function if exists public.v2_signal_marken_wer();");
    for (const c of SPALTEN) expect(i).toMatch(new RegExp(`drop column if exists ${c}\\b`));
    expect(i).not.toMatch(/drop table|vorwaerts/);
    expect(instructions(inv, "create").length).toBe(0);
  });
});

describe("contre-épreuves : texte muté EN MÉMOIRE, le banc rougit", () => {
  const rouge = (m, i, motif) => { const r = pruefen(m, i); expect(r.length, String(motif)).toBeGreaterThan(0); expect(r.join("|"), String(motif)).toMatch(motif); };
  it("grant anon ajouté → rouge", () => { rouge(mig + "\ngrant select on table public.v2_signal_marken to anon;\n", inv, /grant à anon/); });
  it("policy ajoutée → rouge", () => { rouge(mig + "\ncreate policy v2_x on public.v2_signal_marken for delete to authenticated using (true);\n", inv, /policy créée/); });
  it("migration qui réécrit le déclencheur des dates → rouge", () => {
    rouge(mig + "\ncreate or replace function public.v2_signal_marken_vorwaerts() returns trigger language plpgsql as $$ begin return new; end; $$;\n", inv, /déclencheur des dates est touché/);
  });
  it("« qui » réécrit à chaque passage (restitution retirée) → rouge", () => {
    const m = mig.replace("new.gelesen_von := old.gelesen_von; new.gelesen_ma := old.gelesen_ma;", "");
    expect(m).not.toBe(mig); rouge(m, inv, /gelesen pas restitué/);
  });
  it("« qui » venu d'ailleurs que auth.uid() → rouge", () => {
    const m = mig.replace(/auth\.uid\(\)/g, "null::uuid");
    rouge(m, inv, /auth\.uid\(\)/);
  });
  it("inverse sans drop du déclencheur / de la fonction / d'une colonne → rouge", () => {
    const i1 = inv.replace(/drop trigger if exists trg_v2_signal_marken_wer on public\.v2_signal_marken;/i, "");
    expect(i1).not.toBe(inv); rouge(mig, i1, /déclencheur non retiré/);
    const i2 = inv.replace(/drop function if exists public\.v2_signal_marken_wer\(\);/i, "");
    expect(i2).not.toBe(inv); rouge(mig, i2, /fonction non retirée/);
    const i3 = inv.replace("drop column if exists ergebnis_geprueft_ma", "drop column if exists ergebnis_geprueft_von");
    expect(i3).not.toBe(inv); rouge(mig, i3, /ergebnis_geprueft_ma non retirée/);
  });
  it("inverse qui jette la table → rouge", () => { rouge(mig, inv + "\ndrop table public.v2_signal_marken;\n", /touche la table/); });
  it("colonne retirée de la migration → rouge", () => {
    const m = mig.replace("ausgefuehrt_ma        text,", "").replace(/,\s*\n\s*ergebnis_geprueft_von/, ",\n  ergebnis_geprueft_von");
    expect(m).not.toBe(mig); rouge(m, inv, /ausgefuehrt_ma text absente|pas exactement huit/);
  });
  it("les fichiers réels sont restés intacts", () => { expect(lies(MIG)).toBe(mig); expect(lies(INV)).toBe(inv); });
});
