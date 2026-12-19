// ============================================================
//  K-R6 (compte 3, 19.12.2026) — banc STATIQUE du SQL de 20261219683100_v2_ein_ausfuehrer_1219.sql et de son inverse
//  (règle COORD3 12:13Z : aucun monde PGlite, qui appliquerait les migrations « …lohn… »). Ne lit QUE ces deux fichiers (noms
//  sans « lohn ») et la liste NACH de vertretung-pglite.test.js. Aucun monde, aucune autre migration, rien n'est exécuté.
//   ① forme : deux fonctions security definer, search_path vide, revoke public/anon/authenticated ; un déclencheur BEFORE INSERT
//      sur public.zwilling_auftraege, FOR EACH ROW ; aucune table, aucune donnée, aucune paie ;
//   ② logique écrite : clé lue dans app_config.read_from ; autres clés d'ordre rendues telles quelles AVANT la clé ; clé AUS →
//      rendue telle quelle ; dossier « ent-<16 hex> » + option ; phase gespeichert admise ; entschieden seulement avec la même
//      clé ; trois refus 23514 ; découpe de la clé (une option peut contenir « : ») ;
//   ③ inverse : retire exactement ce que la migration crée ; ④ liste NACH.
//  La partie exécutée (PGlite, ein-ausfuehrer-r6-pglite.test.js) est NON PROUVÉE tant que COORD2 n'a pas tranché.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const WURZEL = path.resolve(__dirname, "../../..");
const MIG = "supabase/migrations/20261219683100_v2_ein_ausfuehrer_1219.sql";
const INV = "supabase/rollback/20261219683100_v2_ein_ausfuehrer_1219_inverse.sql";
for (const p of [MIG, INV]) if (/lohn/i.test(p)) throw new Error("paie : nom refusé avant lecture");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const ohneKommentar = (s) => s.split("\n").map((z) => z.replace(/--.*$/, "")).join("\n");
const m = ohneKommentar(lies(MIG));
const inv = ohneKommentar(lies(INV));
const norm = (s) => s.replace(/\s+/g, " ").trim().toLowerCase();
const M = norm(m);
const FN = ["v2_ein_ausfuehrer_an", "v2_auftrag_braucht_entscheidung"];
const koerper = (name) => { const i = m.indexOf(`function public.${name}(`); const a = m.indexOf("$$", i); const b = m.indexOf("$$", a + 2); return norm(m.slice(a + 2, b)); };

describe("① forme", () => {
  it("deux fonctions : security definer, search_path vide, revoke public/anon/authenticated, commentaire", () => {
    for (const f of FN) {
      expect(M).toMatch(new RegExp(`create or replace function public\\.${f}\\(\\) returns (boolean|trigger) language (sql|plpgsql)[^$]*security definer set search_path = ''`));
      expect(M).toContain(`revoke all on function public.${f}() from public, anon, authenticated;`);
      expect(M).toContain(`comment on function public.${f}() is`);
      expect(M).not.toMatch(new RegExp(`grant [^;]*${f}`));
    }
  });
  it("un déclencheur BEFORE INSERT FOR EACH ROW sur public.zwilling_auftraege, posé après un drop if exists", () => {
    expect(M).toContain("drop trigger if exists v2_auftrag_braucht_entscheidung on public.zwilling_auftraege;");
    expect(M).toContain("create trigger v2_auftrag_braucht_entscheidung before insert on public.zwilling_auftraege for each row execute function public.v2_auftrag_braucht_entscheidung();");
    expect((M.match(/create trigger/g) || []).length).toBe(1);
  });
  it("aucune table, aucune donnée, aucune autre cible ; aucune paie", () => {
    expect(M).not.toMatch(/create table|alter table|insert into|update public\.|delete from|truncate|drop table|create policy|alter policy/);
    expect(lies(MIG)).not.toMatch(/lohn|gehalt|stundensatz/i);
    expect((M.match(/create or replace function/g) || []).length).toBe(2);
  });
});

describe("② logique écrite", () => {
  const k = koerper("v2_ein_ausfuehrer_an");
  const t = koerper("v2_auftrag_braucht_entscheidung");
  it("clé : read_from ->> 'concept:v2_ein_ausfuehrer_1219' = 'an', défaut false (AUS)", () => {
    expect(k).toBe("select coalesce((select (c.value ->> 'concept:v2_ein_ausfuehrer_1219') = 'an' from public.app_config c where c.key = 'read_from'), false);");
  });
  it("ordre des gardes : clé d'ordre étrangère → return new AVANT la lecture de la clé ; clé AUS → return new", () => {
    const i1 = t.indexOf("if new.schluessel is null or new.schluessel not like 'v2dossier:%' then return new; end if;");
    const i2 = t.indexOf("if not public.v2_ein_ausfuehrer_an() then return new; end if;");
    const i3 = t.indexOf("select * into e from public.zwilling_entscheidungen where id = v_id;");
    expect(i1).toBeGreaterThanOrEqual(0);
    expect(i2).toBeGreaterThan(i1);
    expect(i3).toBeGreaterThan(i2);
  });
  it("refus 23514 : clé mal formée / dossier absent, option absente, dossier plus ouvert ; admis : gespeichert, ou entschieden avec la même clé", () => {
    expect((t.match(/using errcode = '23514'/g) || []).length).toBe(4);
    expect(t).toContain("if v_id !~ '^ent-[0-9a-f]{16}$' or btrim(coalesce(v_opt, '')) = '' then raise exception 'keine gespeicherte entscheidung'");
    expect(t).toContain("if not found then raise exception 'keine gespeicherte entscheidung'");
    expect(t).toContain("if not exists (select 1 from jsonb_array_elements(e.optionen) o where o ->> 'id' = v_opt) then raise exception 'option nicht im gespeicherten dossier'");
    expect(t).toContain("if e.phase = 'gespeichert' then return new; end if;");
    expect(t).toContain("if e.phase = 'entschieden' and e.auftrag_schluessel = new.schluessel then return new; end if;");
    expect(t.trim().endsWith("raise exception 'entscheidung nicht offen' using errcode = '23514'; end;")).toBe(true);
  });
  it("découpe de la clé : expressions écrites, et leur sens sur des exemples (miroir JS des fonctions SQL substr / split_part)", () => {
    expect(t).toContain("v_rest := substr(new.schluessel, char_length('v2dossier:') + 1);");
    expect(t).toContain("v_id := split_part(v_rest, ':', 1);");
    expect(t).toContain("v_opt := substr(v_rest, char_length(v_id) + 2);");
    const substr = (s, from) => s.slice(from - 1);   // substr(s, n) de PostgreSQL, base 1
    const teile = (s) => { const rest = substr(s, "v2dossier:".length + 1); const id = rest.split(":")[0]; return [id, substr(rest, id.length + 2)]; };
    expect(teile("v2dossier:ent-00000000000c3a01:var-a")).toEqual(["ent-00000000000c3a01", "var-a"]);
    expect(teile("v2dossier:ent-00000000000c3a01:var:b")).toEqual(["ent-00000000000c3a01", "var:b"]);
    expect(teile("v2dossier:ent-123")).toEqual(["ent-123", ""]);
  });
});

describe("③ inverse et ④ liste NACH", () => {
  it("l'inverse retire exactement le déclencheur et les deux fonctions créés ; rien d'autre", () => {
    const I = norm(inv);
    expect(I).toContain("drop trigger if exists v2_auftrag_braucht_entscheidung on public.zwilling_auftraege;");
    for (const f of FN) expect(I).toContain(`drop function if exists public.${f}();`);
    expect(I.indexOf("drop trigger")).toBeLessThan(I.indexOf("drop function if exists public.v2_auftrag_braucht_entscheidung"));
    expect((I.match(/;/g) || []).length).toBe(3);
    expect(I).not.toMatch(/delete|update|truncate|drop table/);
  });
  it("la migration est dans la liste NACH de vertretung-pglite.test.js", () => {
    expect(lies("src/modules/tagesbericht/__tests__/vertretung-pglite.test.js")).toContain('"20261219683100_v2_ein_ausfuehrer_1219.sql"');
  });
});
