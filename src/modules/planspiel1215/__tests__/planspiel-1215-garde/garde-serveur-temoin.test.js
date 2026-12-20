// ============================================================
//  C20 (17.12.2026) — TÉMOIN de la garde ③ resserrée (garde-serveur.test.js, _migrationsRegel.js) :
//  un vrai cas reste rouge (fonction du Planspiel créée, appelée, nom de fichier), un commentaire ou une donnée non.
// ============================================================
import { describe, it, expect } from "vitest";
import { migrationPlanspiel, sqlCode } from "./_migrationsRegel.js";

const OK = "20990101000000_x.sql";
describe("H4 ③ témoin — la règle des migrations du Planspiel", () => {
  it("rouge : une fonction du Planspiel créée, appelée, ou dans un corps $$…$$", () => {
    expect(migrationPlanspiel(OK, "create or replace function public.planspiel_regel() returns int language sql as $$ select 1 $$;")).not.toEqual([]);
    expect(migrationPlanspiel(OK, "select public.planspiel_einstellen('a');")).not.toEqual([]);
    expect(migrationPlanspiel(OK, "create function public.x() returns void language plpgsql as $f$ begin perform public.Planspiel_Lesen(); end $f$;")).not.toEqual([]);
    expect(migrationPlanspiel(OK, 'create table public."planspiel_stand" (id int);')).not.toEqual([]);
  });
  it("rouge : un fichier nommé planspiel, même vide", () => {
    expect(migrationPlanspiel("20990101000000_planspiel_d5.sql", "select 1;")).toEqual(["nom du fichier"]);
  });
  it("vert : le mot dans un commentaire ou dans une donnée", () => {
    expect(migrationPlanspiel(OK, "-- Source : src/modules/planspiel1215/lesen/x.json\nselect 1;")).toEqual([]);
    expect(migrationPlanspiel(OK, "/* planspiel */ select 1;")).toEqual([]);
    expect(migrationPlanspiel(OK, "insert into public.t (id, quelle) values ('D5.S5.planspiel.frist', 'src/modules/planspiel1215/gesten/fristen.js:31');")).toEqual([]);
    expect(migrationPlanspiel(OK, "insert into public.t values ('l''planspiel d''abord');")).toEqual([]);
  });
  it("le lexème : commentaires et littéraux retirés, le code gardé", () => {
    expect(sqlCode("select 'a''b' -- c\n, x /* y */ from t")).toBe("select '' \n, x   from t");
  });
});
