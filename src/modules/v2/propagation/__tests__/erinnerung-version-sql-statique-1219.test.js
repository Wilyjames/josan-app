// ============================================================
//  K-L3-VERSION (compte 3, 19.12.2026) — banc STATIQUE de la migration 20261219506301_v2_erinnerung_version_server.sql et de son inverse.
//  On lit le TEXTE du SQL ; rien n'est exécuté (ni moteur SQL, ni base, ni monde de test partagé). Il remplace le banc à moteur
//  (exclu : décision c). Contre-épreuves : le texte est mué EN MÉMOIRE (jamais écrit), le contrôle doit alors rougir.
//  Limite dite : un texte correct n'est pas une base qui se comporte ; ce banc ne PROUVE pas l'exécution (NON PROUVÉ à ce niveau).
// ============================================================
import { describe, it, expect } from "vitest";
import { lies, refus, nettoyer, instructions, policies, grantsA } from "../../__tests__/_sqlStatik1219.js";

const MIG = "supabase/migrations/20261219506301_v2_erinnerung_version_server.sql";
const INV = "supabase/rollback/20261219506301_v2_erinnerung_version_server_inverse.sql";
const L3 = "supabase/migrations/20261218520000_v2_erinnerung_sofort_l3.sql";
const CLE = "fix:v2_erinnerung_version_1219";

const ZIEH = "public.v2_erinnerung_sofort_zurueckziehen()";
const reBlock = (sig) => new RegExp(`create or replace function ${sig.replace(/[.()]/g, "\\$&")}[\\s\\S]*?\\n\\$\\$;`);
const block = (sql, sig) => (sql.match(reBlock(sig)) || [""])[0];
const zeilen = (t) => t.split("\n").map((l) => l.trim()).filter(Boolean);

// la liste fermée : les SEULES lignes que la migration ajoute au corps de L3, dans cet ordre, juste après le contrôle des types
const NEU = [
  "-- 20261219506301 (A15 ②③ serveur) : clé AN → une réponse donnée sur une version DÉPASSÉE de la Schicht ne compte pas",
  "if public.v2_erinnerung_version_an() then v_conf2 := public.v2_conf2_version_geprueft(v_conf2); end if;",
];
const ANKER = "if jsonb_typeof(v_wa) <> 'object' or jsonb_typeof(v_conf2) <> 'object' then return null; end if;";

// rend la liste des manquements (vide = conforme)
function pruefen(mig, inv, l3) {
  const f = [];
  const m = nettoyer(mig);
  // ① les deux fonctions créées, la troisième remplacée
  const vAn = m.match(/create or replace function public\.v2_erinnerung_version_an\(\) returns boolean.*?\$\$;/)?.[0] || "";
  const vGep = m.match(/create or replace function public\.v2_conf2_version_geprueft\(p_conf2 jsonb\) returns jsonb.*?\$\$;/)?.[0] || "";
  const vZie = m.match(/create or replace function public\.v2_erinnerung_sofort_zurueckziehen\(\) returns trigger.*?\$\$;/)?.[0] || "";
  if (!vAn) f.push("v2_erinnerung_version_an() non créée");
  if (!vGep) f.push("v2_conf2_version_geprueft(jsonb) non créée");
  if (!vZie) f.push("v2_erinnerung_sofort_zurueckziehen() non remplacée");
  // ② security definer + search_path fixé
  if (!/ security definer set search_path = '' as \$\$/.test(vAn)) f.push("version_an : security definer + search_path fixé absents");
  if (!/ security definer set search_path = '' as \$\$/.test(vGep)) f.push("geprueft : security definer + search_path fixé absents");
  if (!/ security definer set search_path = public, pg_temp as \$\$/.test(vZie)) f.push("zurueckziehen : security definer + search_path fixé absents");
  // ③ revoke des trois, aucun grant à anon / public / authenticated
  for (const sig of ["public.v2_erinnerung_version_an()", "public.v2_conf2_version_geprueft(jsonb)", ZIEH]) {
    if (!m.includes(`revoke all on function ${sig} from public, anon, authenticated;`)) f.push(`revoke absent : ${sig}`);
  }
  if (grantsA(mig, "anon").length) f.push("grant à anon");
  if (grantsA(mig, "public").length) f.push("grant à public");
  if (grantsA(mig, "authenticated").length) f.push("grant à authenticated");
  for (const g of instructions(mig, "grant")) if (!/^grant execute on function public\.v2_(erinnerung_version_an\(\)|conf2_version_geprueft\(jsonb\)) to service_role$/.test(g)) f.push(`grant inattendu : ${g}`);
  // ④ aucune policy, aucun déclencheur créé ni supprimé, aucune table, aucune écriture de donnée
  if (/create policy|alter policy|drop policy/.test(m)) f.push("policy présente");
  if (/create (or replace )?trigger|drop trigger|alter table|create table|drop table|enable row level security/.test(m)) f.push("déclencheur / table touchés");
  if (/\b(insert into|delete from|truncate)\b/.test(m) || /\bupdate public\.app_config\b/.test(m)) f.push("écriture de donnée");
  if (/\b(insert|update|delete)\b/.test(vAn)) f.push("version_an n'est plus pure");
  if (/\b(insert|update|delete)\b/.test(vGep)) f.push("geprueft n'est plus pure");
  if (/app_config/.test(vZie)) f.push("zurueckziehen lit app_config en direct");
  // ⑤ interrupteur : AUS par défaut, lu une seule fois, seule la valeur « an » allume
  if (!vAn.includes(`coalesce((select c.value ->> '${CLE}' from public.app_config c where c.key = 'read_from'), '') = 'an'`)) f.push("interrupteur : n'est pas « AUS sauf valeur an »");
  if (!/returns boolean language sql stable/.test(vAn)) f.push("version_an : pas stable / boolean");
  if ((m.match(new RegExp(CLE, "g")) || []).length !== 1) f.push("la clé doit être lue en un seul endroit");
  if ((m.match(/v2_erinnerung_version_an\(\)/g) || []).length !== 4) f.push("version_an doit n'être appelée que par le corps remplacé (1 création, 1 revoke, 1 grant, 1 appel)");
  if (!/if public\.v2_erinnerung_version_an\(\) then v_conf2 := public\.v2_conf2_version_geprueft\(v_conf2\); end if;/.test(vZie)) f.push("le contrôle n'est pas gardé par l'interrupteur");
  // ⑥ la fonction remplacée = celle de L3, SAUF les deux lignes de la liste fermée (rien retiré, rien d'autre ajouté)
  const bL3 = block(l3, ZIEH);
  const bMig = block(mig, ZIEH);
  if (!bL3) f.push("corps de L3 introuvable");
  const zL3 = zeilen(bL3);
  const zMig = zeilen(bMig);
  const i = zMig.indexOf(ANKER);
  if (i < 0 || zMig[i + 1] !== NEU[0] || zMig[i + 2] !== NEU[1]) f.push("lignes nouvelles absentes ou mal placées");
  const reste = zMig.filter((l) => !NEU.includes(l));
  if (JSON.stringify(reste) !== JSON.stringify(zL3)) f.push("la fonction remplacée diffère de L3 hors liste fermée");
  if (zMig.length !== zL3.length + 2) f.push("nombre de lignes changées ≠ 2");
  // ⑦ inverse : fonction de L3 reposée à l'identique, les deux nouvelles supprimées, rien d'autre
  const n = nettoyer(inv);
  const bInv = block(inv, ZIEH);
  if (bInv !== bL3) f.push("inverse : le corps reposé n'est pas celui de L3 à l'identique");
  if (!n.includes(`revoke all on function ${ZIEH} from public, anon, authenticated;`)) f.push("inverse : revoke de la fonction reposée absent");
  if (!n.includes("drop function if exists public.v2_conf2_version_geprueft(jsonb);")) f.push("inverse : pas de DROP de geprueft");
  if (!n.includes("drop function if exists public.v2_erinnerung_version_an();")) f.push("inverse : pas de DROP de version_an");
  if (/create trigger|drop trigger|drop table|delete from|truncate|create policy/.test(n)) f.push("inverse : touche déclencheur / table / donnée");
  if (instructions(inv, "drop").length !== 2) f.push("inverse : exactement 2 DROP attendus");
  // ordre : la fonction de L3 est reposée AVANT le retrait des deux nouvelles
  if (inv.indexOf(bInv) < 0 || inv.indexOf("drop function if exists public.v2_erinnerung_version_an") < inv.indexOf(bInv)) f.push("inverse : ordre");
  return f;
}

const mig = lies(MIG);
const inv = lies(INV);
const l3 = lies(L3);
const nbPlus = (a, b) => a.length - b.length;

describe("garde de chemin : refus AVANT lecture", () => {
  it("un chemin de paie (casse quelconque) est refusé sans ouvrir ; les trois fichiers du banc ne le sont pas", () => {
    for (const p of ["supabase/migrations/2026_lohn_x.sql", "src/lib/LOHN.js", "src/modules/Lohn/a.js", "x/lohnsaetze.sql"]) {
      expect(refus(p), p).toBe(true);
      expect(() => lies(p)).toThrow(/REFUS/);
    }
    for (const p of [MIG, INV, L3]) expect(refus(p), p).toBe(false);
  });
});

describe("migration 20261219506301 (texte)", () => {
  it("conforme : aucun manquement", () => { expect(pruefen(mig, inv, l3)).toEqual([]); });
  it("deux fonctions créées, la troisième (celle de L3) remplacée", () => {
    const m = nettoyer(mig);
    expect(m).toMatch(/create or replace function public\.v2_erinnerung_version_an\(\)/);
    expect(m).toMatch(/create or replace function public\.v2_conf2_version_geprueft\(p_conf2 jsonb\)/);
    expect(m).toMatch(/create or replace function public\.v2_erinnerung_sofort_zurueckziehen\(\)/);
    expect(nettoyer(l3)).toMatch(/create or replace function public\.v2_erinnerung_sofort_zurueckziehen\(\)/);
    expect((m.match(/create or replace function/g) || []).length).toBe(3);
  });
  it("aucune policy, aucun déclencheur, aucune table, aucune écriture ; le déclencheur reste celui de L3", () => {
    const m = nettoyer(mig);
    expect(policies(mig)).toEqual([]);
    expect(m).not.toMatch(/create (or replace )?trigger|drop trigger|alter table|create table/);
    expect(m).not.toMatch(/\b(insert into|delete from|truncate)\b/);
    expect(nettoyer(l3)).toMatch(/create trigger v2_erinnerung_sofort/);
  });
  it("aucun grant à anon ni public ; seul service_role reçoit execute sur les deux nouvelles", () => {
    expect(grantsA(mig, "anon")).toEqual([]);
    expect(grantsA(mig, "public")).toEqual([]);
    expect(instructions(mig, "grant").length).toBe(2);
  });
  it("interrupteur : AUS par défaut (clé absente → ''), seule la valeur « an » allume", () => {
    expect(nettoyer(mig)).toContain(`coalesce((select c.value ->> '${CLE}' from public.app_config c where c.key = 'read_from'), '') = 'an'`);
  });
  it("la fonction remplacée = celle de L3, plus exactement 2 lignes (liste fermée)", () => {
    const zL3 = zeilen(block(l3, ZIEH));
    const zMig = zeilen(block(mig, ZIEH));
    expect(zMig.length).toBe(zL3.length + 2);
    expect(zMig.filter((l) => !zL3.includes(l))).toEqual(NEU);
    expect(zL3.filter((l) => !zMig.includes(l))).toEqual([]);
  });
});

describe("inverse", () => {
  it("repose la fonction de L3 à l'identique puis supprime les deux nouvelles, sans toucher déclencheur ni donnée", () => {
    expect(block(inv, ZIEH)).toBe(block(l3, ZIEH));
    const n = nettoyer(inv);
    expect(n).toContain("drop function if exists public.v2_conf2_version_geprueft(jsonb);");
    expect(n).toContain("drop function if exists public.v2_erinnerung_version_an();");
    expect(n).not.toMatch(/create trigger|drop trigger|drop table|delete from/);
  });
});

describe("contre-épreuves : chaque vérification rougit sur un texte muté en mémoire", () => {
  const rep = (t, a, b) => { expect(t.includes(a), `motif absent : ${a.slice(0, 50)}`).toBe(true); return t.replace(a, b); };
  const mutM = [
    ["version_an non créée", (t) => rep(t, "create or replace function public.v2_erinnerung_version_an()", "create or replace function public.v2_erinnerung_version_xx()"), "v2_erinnerung_version_an() non créée"],
    ["geprueft non créée", (t) => rep(t, "create or replace function public.v2_conf2_version_geprueft(p_conf2 jsonb)", "create or replace function public.v2_conf2_version_xx(p_conf2 jsonb)"), "v2_conf2_version_geprueft(jsonb) non créée"],
    ["zurueckziehen non remplacée", (t) => rep(t, "create or replace function public.v2_erinnerung_sofort_zurueckziehen()", "create function public.v2_erinnerung_sofort_zurueckziehen()"), "non remplacée"],
    ["security definer retiré (version_an)", (t) => rep(t, "stable security definer set search_path = '' as $$\n  select coalesce", "stable set search_path = '' as $$\n  select coalesce"), "version_an : security definer"],
    ["search_path retiré (geprueft)", (t) => rep(t, "stable security definer set search_path = '' as $$\ndeclare", "stable security definer as $$\ndeclare"), "geprueft : security definer"],
    ["search_path retiré (zurueckziehen)", (t) => rep(t, "security definer set search_path = public, pg_temp as $$", "security definer as $$"), "zurueckziehen : security definer"],
    ["revoke retiré (version_an)", (t) => rep(t, "revoke all on function public.v2_erinnerung_version_an() from public, anon, authenticated;", ""), "revoke absent : public.v2_erinnerung_version_an()"],
    ["revoke retiré (zurueckziehen)", (t) => rep(t, "revoke all on function public.v2_erinnerung_sofort_zurueckziehen() from public, anon, authenticated;", ""), "revoke absent : public.v2_erinnerung_sofort_zurueckziehen()"],
    ["grant à anon", (t) => t + "\ngrant execute on function public.v2_erinnerung_version_an() to anon;\n", "grant à anon"],
    ["grant à public", (t) => t + "\ngrant execute on function public.v2_conf2_version_geprueft(jsonb) to public;\n", "grant à public"],
    ["grant à authenticated", (t) => t + "\ngrant execute on function public.v2_conf2_version_geprueft(jsonb) to authenticated;\n", "grant à authenticated"],
    ["policy ajoutée", (t) => t + "\ncreate policy p on public.app_state for select to anon using (true);\n", "policy présente"],
    ["déclencheur créé", (t) => t + "\ncreate trigger t2 after insert on public.app_state for each row execute function public.v2_erinnerung_sofort_zurueckziehen();\n", "déclencheur / table touchés"],
    ["déclencheur supprimé", (t) => t + "\ndrop trigger if exists v2_erinnerung_sofort on public.app_state;\n", "déclencheur / table touchés"],
    ["interrupteur AN par défaut", (t) => rep(t, "where c.key = 'read_from'), '') = 'an'", "where c.key = 'read_from'), 'an') = 'an'"), "interrupteur : n'est pas"],
    ["interrupteur : autre valeur allume", (t) => rep(t, "where c.key = 'read_from'), '') = 'an'", "where c.key = 'read_from'), '') <> ''"), "interrupteur : n'est pas"],
    ["contrôle sans garde de l'interrupteur", (t) => rep(t, "if public.v2_erinnerung_version_an() then v_conf2 := public.v2_conf2_version_geprueft(v_conf2); end if;", "v_conf2 := public.v2_conf2_version_geprueft(v_conf2);"), "le contrôle n'est pas gardé"],
    ["geprueft devient une écriture", (t) => rep(t, "v_out := v_out #- array[r.wk, 'schichten', r.sk];", "delete from public.schichten; v_out := v_out #- array[r.wk, 'schichten', r.sk];"), "écriture de donnée"],
    ["écriture app_config", (t) => t + "\ninsert into public.app_config(key, value) values ('x', '{}');\n", "écriture de donnée"],
    ["fonction remplacée : une ligne de L3 changée", (t) => rep(t, "v_jetzt timestamptz := now();", "v_jetzt timestamptz := clock_timestamp();"), "diffère de L3 hors liste fermée"],
    ["fonction remplacée : une ligne de L3 retirée", (t) => rep(t, "    perform set_config('josan.intern', 'on', true);\n", ""), "diffère de L3 hors liste fermée"],
    ["fonction remplacée : une 3e ligne ajoutée", (t) => rep(t, "    perform set_config('josan.intern', 'on', true);", "    perform 1;\n    perform set_config('josan.intern', 'on', true);"), "nombre de lignes changées"],
    ["lignes nouvelles mal placées", (t) => { const L = "    if public.v2_erinnerung_version_an() then v_conf2 := public.v2_conf2_version_geprueft(v_conf2); end if;\n"; const A = "    if jsonb_typeof(v_wa) <> 'object' or jsonb_typeof(v_conf2) <> 'object' then return null; end if;\n"; return rep(rep(t, L, ""), A, L + A); }, "lignes nouvelles absentes ou mal placées"],
  ];
  for (const [nom, mut, attendu] of mutM) {
    it(`migration muée : ${nom}`, () => {
      const t = mut(mig);
      expect(t, "la mutation doit changer le texte").not.toBe(mig);
      expect(pruefen(t, inv, l3).join(" | ")).toContain(attendu);
    });
  }
  const mutI = [
    ["inverse : corps différent de L3", (t) => rep(t, "v_jetzt timestamptz := now();", "v_jetzt timestamptz := clock_timestamp();"), "n'est pas celui de L3"],
    ["inverse : garde la ligne nouvelle", (t) => rep(t, "if jsonb_typeof(v_wa) <> 'object' or jsonb_typeof(v_conf2) <> 'object' then return null; end if;", "if jsonb_typeof(v_wa) <> 'object' or jsonb_typeof(v_conf2) <> 'object' then return null; end if;\n    if public.v2_erinnerung_version_an() then v_conf2 := public.v2_conf2_version_geprueft(v_conf2); end if;"), "n'est pas celui de L3"],
    ["inverse : DROP de geprueft retiré", (t) => rep(t, "drop function if exists public.v2_conf2_version_geprueft(jsonb);", ""), "pas de DROP de geprueft"],
    ["inverse : DROP de version_an retiré", (t) => rep(t, "drop function if exists public.v2_erinnerung_version_an();", ""), "pas de DROP de version_an"],
    ["inverse : touche le déclencheur", (t) => t + "\ndrop trigger if exists v2_erinnerung_sofort on public.app_state;\n", "touche déclencheur"],
    ["inverse : revoke retiré", (t) => rep(t, "revoke all on function public.v2_erinnerung_sofort_zurueckziehen() from public, anon, authenticated;", ""), "revoke de la fonction reposée absent"],
    ["inverse : ordre inversé (DROP avant le corps)", (t) => "drop function if exists public.v2_erinnerung_version_an();\n" + t, "inverse : ordre"],
  ];
  for (const [nom, mut, attendu] of mutI) {
    it(`${nom}`, () => {
      const t = mut(inv);
      expect(t, "la mutation doit changer le texte").not.toBe(inv);
      expect(pruefen(mig, t, l3).join(" | ")).toContain(attendu);
    });
  }
  it("une mutation de L3 (source) fait aussi rougir : la comparaison est bien faite contre le texte de L3", () => {
    const t = rep(l3, "v_jetzt timestamptz := now();", "v_jetzt timestamptz := statement_timestamp();");
    expect(nbPlus(pruefen(mig, inv, t), [])).toBeGreaterThan(0);
  });
});
