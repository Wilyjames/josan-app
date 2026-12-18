// C24b (17.12.2026) — témoin du lecteur étendu (_katalogAuswahlWerte.mjs) : la forme de 20261217200600 se lit,
// et toute autre forme reste refusée (null → le lecteur du catalogue lève comme avant ; expression inconnue → lève ici).
import { describe, it, expect } from "vitest";
import { auswahlWerte } from "./_katalogAuswahlWerte.mjs";

const KOPF = "insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) ";
const GUT = KOPF + "select t, k, b, null, 0 from (values ('a_x', 'referenz', 'Saat, mit Komma'), ('b_y', 'system', 'l''Apostroph')) v(t, k, b) where to_regclass('public.' || t) is not null on conflict (tabelle) do nothing";

describe("C24b · lecteur « select … from (values …) » du catalogue", () => {
  it("la forme de 200600 rend les tuples réécrits dans l'ordre des colonnes", () => {
    const r = auswahlWerte(GUT);
    expect(r[1]).toBe("tabelle, klasse, begruendung, quelle_key, ordnung");
    expect(r[2]).toBe("('a_x', 'referenz', 'Saat, mit Komma', null, 0), ('b_y', 'system', 'l''Apostroph', null, 0)");
  });
  it("B LOT 53 : la forme sans « where to_regclass » (202000, 202100, 202200) se lit de même", () => {
    const r = auswahlWerte(GUT.replace(" where to_regclass('public.' || t) is not null", ""));
    expect(r[2]).toBe("('a_x', 'referenz', 'Saat, mit Komma', null, 0), ('b_y', 'system', 'l''Apostroph', null, 0)");
    expect(auswahlWerte(GUT.replace(" where to_regclass('public.' || t) is not null", " where true"))).toBe(null);
  });
  it("une autre clause where, ou un autre conflit, n'est pas déballée (null → le lecteur lève)", () => {
    expect(auswahlWerte(GUT.replace("is not null", "is null"))).toBe(null);
    expect(auswahlWerte(GUT.replace("do nothing", "do update set klasse = excluded.klasse"))).toBe(null);
    expect(auswahlWerte(KOPF + "select relname, 'saisie', '', null, 0 from pg_class")).toBe(null);
  });
  it("une expression inconnue dans la liste select lève", () => {
    expect(() => auswahlWerte(GUT.replace("select t, k, b,", "select t, upper(k), b,"))).toThrow(/expression/);
  });
});
