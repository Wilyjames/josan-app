// ============================================================
//  P059-1 · FAILLE n°370 sous read_from["stammdaten.loehne_entfernen_lohn"]
//  (migration 20261111428900, greffe de trg_17 app_state_feldprojektion_garde).
//
//  En EIN la Lohnbuchhaltung peut RETIRER la clé `loehne` de app:stammdaten —
//  ce banc prouve que c'est TOUT : elle ne peut ni la réintroduire, ni changer
//  un taux, ni la vider partiellement, ni la remplacer par un objet vide ; un
//  rôle sans lohn.write (Verwaltung, Einsatzleitung, Teamleitung) ne peut pas
//  la retirer ; le reste d'une écriture de lohn reste borné à ses groupes.
//  Les mêmes cas en AUS (mot pour mot comme aujourd'hui). Rejouable (la
//  migration rejouée ne greffe pas deux fois) ; ROLLBACK (clé retirée de
//  read_from → AUS). Tout est INVENTÉ.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../team-t2k/_welt.js";

const KEY = "app:stammdaten";
const MIGRATION = path.resolve(__dirname, "../../../supabase/migrations/20261111428900_m2_loehne_entfernen_durch_lohn.sql");
const SCHALTER = "stammdaten.loehne_entfernen_lohn";
const LOEHNE = { "f370-a": { std: 17, "150 SA": 19 }, "f370-b": { std: 15 } };
const BLOB = { mitarbeiter: [{ id: "f370-a", name: "F370 Person A" }, { id: "f370-b", name: "F370 Person B" }],
  pausenregel: [{ h: 6, min: 30 }], kunden: ["Kunde Fiktiv"], loehne: LOEHNE };
let db;

const ohne = (o, k) => { const x = { ...o }; delete x[k]; return x; };
const version = async () => (await db.query("select version from public.app_state where key = $1", [KEY])).rows[0].version;
const wert = async () => { const v = (await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
const schreiben = async (wer, w) => { const v = await version(); return code(als(db, wer, () => db.query(
  "select public.app_state_eigen_schreiben($1::text, $2::text, $3::bigint) as r", [KEY, JSON.stringify(w), v]))); };
const setzen = (w) => db.query(
  "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
  [KEY, JSON.stringify(w)]);
const schalten = async (w) => {
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (w == null) await db.query("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]);
  else await db.query("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [SCHALTER, w]);
};
const def = async (fn) => (await db.query("select pg_get_functiondef($1::regprocedure) as d", [fn])).rows[0].d;
const GEPFROPFT = ["public.app_state_feldprojektion_garde()", "public.app_state_ma_r32_feld(text, jsonb, jsonb)"];

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("update public.profiles set drole = 'lohn' where id = $1", [KONTEN.probe.sub]);      // lohn.write
  await db.query("update public.profiles set drole = 'verwaltung', aktiv = true where id = $1", [KONTEN.alt.sub]);
  // eva : einsatzleiter, tom : teamleiter (sans lohn.write)
}, 300000);

describe("la migration 428900 : greffe unique, rejouable", () => {
  it.each(GEPFROPFT)("%s : la marque est là une fois ; rejouer ne regreffe pas", async (fn) => {
    const vor = await def(fn);
    expect(vor.split("428900 loehne_entfernen_lohn").length - 1).toBe(1);
    await db.exec(__anwenden(() => fs.readFileSync(MIGRATION, "utf8")));
    expect(await def(fn)).toBe(vor);
  });
  it("les rôles de prod avec lohn.write (baseline) : administrator, geschaeftsfuehrung, lohn", () => {
    const b = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../supabase/baseline/rollenrechte-produktion.json"), "utf8"));
    expect(b.zeilen.filter((z) => z[1] === "lohn.write").map((z) => z[0]).sort()).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
  });
});

describe.each([["AUS", null], ["EIN", "ein"]])("n°370 — Schalter %s", (stellung, w) => {
  beforeAll(async () => { await schalten(w); });

  it("lohn retire `loehne` entier : AUS 42501 (aujourd'hui) ; EIN ok", async () => {
    await setzen(BLOB);
    const r = await schreiben("probe", ohne(BLOB, "loehne"));
    if (stellung === "AUS") { expect(r).toBe("42501"); expect((await wert()).loehne).toEqual(LOEHNE); }
    else { expect(r).toBe("ok"); expect((await wert()).loehne).toBeUndefined(); }
  });

  it("lohn ne RÉINTRODUIT pas `loehne` (blob déjà propre) : rien n'entre", async () => {
    await setzen(ohne(BLOB, "loehne"));
    await schreiben("probe", BLOB);
    expect((await wert()).loehne).toBeUndefined();
  });

  it("lohn ne CHANGE pas un taux : 42501, taux intacts", async () => {
    await setzen(BLOB);
    expect(await schreiben("probe", { ...BLOB, loehne: { ...LOEHNE, "f370-a": { std: 99, "150 SA": 19 } } })).toBe("42501");
    expect((await wert()).loehne).toEqual(LOEHNE);
  });

  it("lohn ne retire pas PARTIELLEMENT (un Mitarbeiter, ou objet vide) : 42501", async () => {
    await setzen(BLOB);
    expect(await schreiben("probe", { ...BLOB, loehne: { "f370-a": LOEHNE["f370-a"] } })).toBe("42501");
    expect(await schreiben("probe", { ...BLOB, loehne: {} })).toBe("42501");
    expect(await schreiben("probe", { ...BLOB, loehne: null })).toBe("42501");
    expect((await wert()).loehne).toEqual(LOEHNE);
  });

  it("lohn retire `loehne` ET touche un champ hors de ses groupes (kunden) : 42501, rien n'est écrit", async () => {
    await setzen(BLOB);
    expect(await schreiben("probe", { ...ohne(BLOB, "loehne"), kunden: ["Autre Fiktiv"] })).toBe("42501");
    const v = await wert();
    expect(v.loehne).toEqual(LOEHNE);
    expect(v.kunden).toEqual(["Kunde Fiktiv"]);
  });

  it("lohn retire `loehne` ET change sa part (pausenregel) : AUS sa part passe, `loehne` reste (projeté en silence) ; EIN les deux passent", async () => {
    await setzen(BLOB);
    const r = await schreiben("probe", { ...ohne(BLOB, "loehne"), pausenregel: [{ h: 6, min: 45 }] });
    const v = await wert();
    expect(r).toBe("ok");
    expect(v.pausenregel).toEqual([{ h: 6, min: 45 }]);
    if (stellung === "AUS") expect(v.loehne).toEqual(LOEHNE);
    else expect(v.loehne).toBeUndefined();
  });

  it.each([["alt", "verwaltung"], ["eva", "einsatzleiter"], ["tom", "teamleiter"]])(
    "un rôle sans lohn.write (%s = %s) ne retire pas `loehne`", async (wer) => {
      await setzen(BLOB);
      const r = await schreiben(wer, ohne(BLOB, "loehne"));
      expect(r).not.toBe("ok");
      expect((await wert()).loehne).toEqual(LOEHNE);
    });
});

describe("ROLLBACK : retirer la clé de read_from = AUS", () => {
  it("EIN puis clé retirée → lohn refusé comme aujourd'hui", async () => {
    await schalten("ein");
    await schalten(null);
    await setzen(BLOB);
    expect(await schreiben("probe", ohne(BLOB, "loehne"))).toBe("42501");
  });
  it("une autre valeur que « ein » (aus, EIN, true) = AUS", async () => {
    for (const x of ["aus", "EIN", "true"]) {
      await schalten(x);
      await setzen(BLOB);
      expect(await schreiben("probe", ohne(BLOB, "loehne")), x).toBe("42501");
    }
    await schalten(null);
  });
});
