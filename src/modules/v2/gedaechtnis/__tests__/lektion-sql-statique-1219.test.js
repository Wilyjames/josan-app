// ============================================================
//  K-STATIQUE-LEKTION (compte 3, 19.12.2026) — banc STATIQUE de la migration 20261219680000_v2_lektion.sql et de son inverse.
//  On lit le TEXTE du SQL ; rien n'est exécuté (ni moteur SQL, ni base, ni monde de test partagé). Il remplace, pour les DROITS,
//  l'ancien banc à moteur retiré : ① droits de la table ; ② décision ; ③ rien d'autre ; ④ inverse.
//  Contre-épreuves : le texte est mué EN MÉMOIRE (jamais écrit), le contrôle doit alors rougir.
//  Limite dite : un texte correct n'est pas une base qui se comporte ; ce banc ne PROUVE pas l'exécution (NON PROUVÉ à ce niveau).
// ============================================================
import { describe, it, expect } from "vitest";
import { lies, refus, nettoyer, instructions, fonction, policies, grantsA } from "../../__tests__/_sqlStatik1219.js";

const MIG = "supabase/migrations/20261219680000_v2_lektion.sql";
const INV = "supabase/rollback/20261219680000_v2_lektion_inverse.sql";
const T = "public.v2_lektion";

// rend la liste des manquements (vide = conforme)
function pruefen(mig, inv) {
  const f = [];
  const m = nettoyer(mig);
  if (!m.includes(`alter table ${T} enable row level security`)) f.push("RLS non activée");
  const ps = policies(mig).filter((p) => p.table === T);
  if (ps.length < 3) f.push("policies manquantes");
  for (const p of ps) if (!/v2_lernen_an\(\)/.test(p.using + " " + p.check)) f.push(`policy sans v2_lernen_an() : ${p.nom}`);
  for (const p of ps) {
    if (p.cmd === "update" && !(/v2_lernen_an\(\)/.test(p.using) && /v2_lernen_an\(\)/.test(p.check))) f.push(`update sans v2_lernen_an() des deux côtés : ${p.nom}`);
  }
  const ins = ps.filter((p) => p.cmd === "insert");
  if (ins.length !== 1 || !/hat_recht\('ansicht\.plan'\)/.test(ins[0].check)) f.push("insert non limité au profil plan");
  const upd = ps.filter((p) => p.cmd === "update");
  if (upd.length !== 1 || !/v2_lektion_entscheider\(\)/.test(upd[0].using) || !/v2_lektion_entscheider\(\)/.test(upd[0].check)) f.push("update non limité à chefin/master");
  const ent = fonction(mig, "public.v2_lektion_entscheider");
  if (!(/'chefin'/.test(ent) && /'master'/.test(ent))) f.push("entscheider ne nomme pas chefin et master");
  if (/'(einsatzleiter|ma|disponent)'/.test(ent)) f.push("entscheider nomme un autre rôle");
  const garde = fonction(mig, "public.v2_lektion_garde");
  if (!/old\.entscheidung <> 'offen'/.test(garde) || !/not in \('angenommen', 'abgelehnt'\)/.test(garde)) f.push("décision non limitée au statut offen");
  if (!/enable row level security/.test(m) || !/create trigger trg_v2_lektion_garde before insert or update on public\.v2_lektion/.test(m)) f.push("garde non posée avant insert/update");
  if (!new RegExp(`grant select, insert, update \\(entscheidung\\) on table ${T} to authenticated`).test(m)) f.push("droits de colonne : seule « entscheidung » doit être modifiable");
  if (ps.some((p) => p.cmd === "delete" || p.cmd === "all")) f.push("policy DELETE/ALL présente");
  if (grantsA(mig, "authenticated").some((g) => /\bdelete\b|\ball\b|\btruncate\b/.test(g))) f.push("grant delete/all à authenticated");
  if (grantsA(mig, "anon").length) f.push("grant à anon");
  if (grantsA(mig, "public").length) f.push("grant à public");
  if (!new RegExp(`revoke all on table ${T} from public, anon, authenticated`).test(m)) f.push("revoke de départ absent");
  const i = nettoyer(inv);
  if (!new RegExp(`drop table if exists ${T.replace(".", "\\.")}`).test(i)) f.push("inverse : pas de DROP de la table (qui emporte policies et déclencheur)");
  for (const fn of ["v2_lektion_garde", "v2_lektion_entscheider", "v2_lernen_an"]) {
    if (!new RegExp(`drop function if exists public\\.${fn}\\(\\)`).test(i)) f.push(`inverse : pas de DROP de la fonction ${fn}`);
  }
  return f;
}

const mig = lies(MIG);
const inv = lies(INV);

describe("garde de chemin : refus AVANT lecture", () => {
  it("un chemin de paie (casse quelconque, répertoire ou fichier) est refusé sans ouvrir ; les deux fichiers du banc ne le sont pas", () => {
    for (const p of ["supabase/migrations/2026_lohn_x.sql", "src/lib/LOHN.js", "src/modules/Lohn/a.js", "x/lohnsaetze.sql"]) {
      expect(refus(p), p).toBe(true);
      expect(() => lies(p)).toThrow(/REFUS/);
    }
    expect(refus(MIG)).toBe(false);
    expect(refus(INV)).toBe(false);
  });
});

describe("migration 20261219680000_v2_lektion (texte)", () => {
  it("conforme : aucun manquement", () => { expect(pruefen(mig, inv)).toEqual([]); });
  it("RLS activée sur la table", () => { expect(nettoyer(mig)).toContain(`alter table ${T} enable row level security`); });
  it("trois policies, chacune conditionnée à v2_lernen_an()", () => {
    const ps = policies(mig);
    expect(ps.map((p) => p.cmd).sort()).toEqual(["insert", "select", "update"]);
    for (const p of ps) expect(p.using + " " + p.check, p.nom).toMatch(/v2_lernen_an\(\)/);
  });
  it("insert limité au profil « plan »", () => {
    const [p] = policies(mig).filter((x) => x.cmd === "insert");
    expect(p.check).toMatch(/v2_lernen_an\(\) and public\.hat_recht\('ansicht\.plan'\)/);
  });
  it("update de la décision : chefin/master (fonction entscheider) ET statut « offen » (garde), colonne unique", () => {
    const [p] = policies(mig).filter((x) => x.cmd === "update");
    expect(p.using).toMatch(/v2_lektion_entscheider\(\)/);
    expect(p.check).toMatch(/v2_lektion_entscheider\(\)/);
    const ent = fonction(mig, "public.v2_lektion_entscheider");
    expect(ent).toMatch(/'chefin'/); expect(ent).toMatch(/'master'/);
    const garde = fonction(mig, "public.v2_lektion_garde");
    expect(garde).toMatch(/old\.entscheidung <> 'offen'/);
    expect(garde).toMatch(/new\.entscheidung not in \('angenommen', 'abgelehnt'\)/);
    expect(nettoyer(mig)).toMatch(/grant select, insert, update \(entscheidung\) on table public\.v2_lektion to authenticated/);
  });
  it("aucune policy DELETE, aucun droit delete", () => {
    expect(policies(mig).filter((p) => p.cmd === "delete" || p.cmd === "all")).toEqual([]);
    expect(grantsA(mig, "authenticated").filter((g) => /\bdelete\b|\ball\b/.test(g))).toEqual([]);
  });
  it("aucun GRANT à anon (ni à public) ; revoke de départ", () => {
    expect(grantsA(mig, "anon")).toEqual([]);
    expect(grantsA(mig, "public")).toEqual([]);
    expect(nettoyer(mig)).toMatch(/revoke all on table public\.v2_lektion from public, anon, authenticated/);
    expect(nettoyer(mig)).toMatch(/revoke all on function public\.v2_lernen_an\(\) from public, anon/);
  });
});

describe("inverse 20261219680000_v2_lektion_inverse (texte)", () => {
  it("fait DROP de la table (les policies et le déclencheur tombent avec elle) et des trois fonctions", () => {
    const i = nettoyer(inv);
    expect(i).toMatch(/drop table if exists public\.v2_lektion;/);
    for (const fn of ["v2_lektion_garde", "v2_lektion_entscheider", "v2_lernen_an"]) expect(i).toContain(`drop function if exists public.${fn}();`);
    expect(instructions(inv, "create").length).toBe(0);
  });
});

describe("contre-épreuves : texte muté EN MÉMOIRE, le banc rougit", () => {
  const rouge = (m, i, motif) => { const r = pruefen(m, i); expect(r.length, motif).toBeGreaterThan(0); expect(r.join("|"), motif).toMatch(motif); };
  it("retirer RLS → rouge", () => {
    const m = mig.replace(/alter table public\.v2_lektion enable row level security;/i, "");
    expect(m).not.toBe(mig); rouge(m, inv, /RLS non activée/);
  });
  it("policy sans v2_lernen_an() → rouge", () => {
    const m = mig.replace(/with check \(public\.v2_lernen_an\(\) and public\.hat_recht\('ansicht\.plan'\)\)/, "with check (public.hat_recht('ansicht.plan'))");
    expect(m).not.toBe(mig); rouge(m, inv, /policy sans v2_lernen_an\(\) : v2_lektion_notieren/);
  });
  it("ajouter une policy delete → rouge", () => {
    const m = mig + "\ncreate policy v2_lektion_weg on public.v2_lektion for delete to authenticated using (public.v2_lernen_an());\n";
    rouge(m, inv, /policy DELETE\/ALL présente/);
  });
  it("ajouter un grant anon → rouge", () => {
    const m = mig + "\ngrant select on table public.v2_lektion to anon;\n";
    rouge(m, inv, /grant à anon/);
  });
  it("inverse sans drop → rouge", () => {
    const i = inv.replace(/drop table if exists public\.v2_lektion;/i, "");
    expect(i).not.toBe(inv); rouge(mig, i, /pas de DROP de la table/);
    const i2 = inv.replace(/drop function if exists public\.v2_lektion_garde\(\);/i, "");
    expect(i2).not.toBe(inv); rouge(mig, i2, /pas de DROP de la fonction v2_lektion_garde/);
  });
  it("statut offen retiré de la garde / décision ouverte à tous → rouge", () => {
    const m = mig.replace("old.entscheidung <> 'offen' or ", "");
    expect(m).not.toBe(mig); rouge(m, inv, /statut offen/);
    const m2 = mig.replace(/and public\.v2_lektion_entscheider\(\)\)\s*\n\s*with check/, ")\n  with check");
    rouge(m2.replace("and public.v2_lernen_an() and public.v2_lektion_entscheider()", "and public.v2_lernen_an()"), inv, /update non limité|update sans/);
  });
  it("insert ouvert à tous (sans le profil plan) → rouge", () => {
    const m = mig.replace(/with check \(public\.v2_lernen_an\(\) and public\.hat_recht\('ansicht\.plan'\)\)/, "with check (public.v2_lernen_an())");
    rouge(m, inv, /insert non limité au profil plan/);
  });
  it("le fichier réel est resté intact (relu : identique à la lecture de départ)", () => { expect(lies(MIG)).toBe(mig); expect(lies(INV)).toBe(inv); });
});
