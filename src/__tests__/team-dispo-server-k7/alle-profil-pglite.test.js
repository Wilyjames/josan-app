// ============================================================
//  09.11.2026 · LAUF 4 · KOMM-12 — 20261109110700 : « Alle Mitarbeiter » a un NOM, une DESCRIPTION
//  et une PHOTO (le propriétaire : « on doit pouvoir changer ce groupe photo de profil et même le renommer »).
//   ① au départ « Alle Mitarbeiter », sans photo ; tout compte connecté le lit (Mitarbeiter compris) ;
//   ② un Verwalter (sonder.betriebsregeln, droit EXISTANT) change nom, description, photo ;
//   ③ sans le droit (Dispo ou Mitarbeiter) : 42501, rien n'a bougé ; anonyme : 42501 à la lecture ;
//   ④ refusés : nom vide/trop long, description trop longue, photo qui n'en est pas une (22023) ;
//   ⑤ ce qui est remplacé est ARCHIVÉ ; la photo se retire avec le drapeau ;
//   ⑥ les deux tables sont classées (WACHE ①). Mutants à la fin. Rouge sans 20261109110700.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const ALLE_PROFIL = "20261109110700_komm12_alle_kanal_profil.sql";
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==";
const WEBP = "data:image/webp;base64,UklGRhYAAABXRUJQVlA4TAoAAAAvAAAAAA==";

let db;
const setzen = (von, args) => als(db, von, async () => {
  try {
    return (await db.query("select public.alle_kanal_profil_setzen($1, $2, $3, $4) r",
      [args.name ?? null, args.beschreibung ?? null, args.bild ?? null, args.bildSetzen ?? false])).rows[0].r;
  } catch (e) { return e.code; }
});
const lesen = (von) => als(db, von, async () => { try { return (await db.query("select public.alle_kanal_profil_lesen() r")).rows[0].r; } catch (e) { return e.code; } });
const zeile = () => eins(db, "select name, beschreibung, bild from public.alle_kanal_profil where id = 'kanal:alle'");
const archiv = async () => Number((await eins(db, "select count(*)::int n from public.alle_kanal_profil_verlauf")).n);

beforeAll(async () => {
  expect(migrationsListe()).toContain(ALLE_PROFIL);
  db = await weltAufbauen();
  await db.query("delete from public.role_permissions where permission = 'sonder.betriebsregeln'");
  await db.query("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'sonder.betriebsregeln')");
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("« Alle Mitarbeiter » · nom, description et photo", () => {
  it("① au départ « Alle Mitarbeiter », sans photo — le bureau ET le Mitarbeiter le lisent", async () => {
    expect(await zeile()).toMatchObject({ name: "Alle Mitarbeiter", bild: null });
    expect(KONTEN.anna.role).toBe("mitarbeiter");
    expect(await lesen("anna")).toMatchObject({ name: "Alle Mitarbeiter", bild: null, darf_verwalten: false });
    expect(await lesen(null)).toBe("42501");
  });
  it("② un Verwalter change le nom, la description et la photo", async () => {
    const r = await setzen("tom", { name: "  Josan Crew  ", beschreibung: " Alle zusammen ", bild: PNG, bildSetzen: true });
    expect(r).toMatchObject({ name: "Josan Crew", beschreibung: "Alle zusammen", bild: PNG });
    expect(await lesen("anna")).toMatchObject({ name: "Josan Crew", bild: PNG });
    expect((await lesen("tom")).darf_verwalten).toBe(true);
  });
  it("③ sans le droit : 42501, rien n'a bougé", async () => {
    const avant = await zeile();
    expect(await setzen("eva", { name: "Von Eva" })).toBe("42501");
    expect(await setzen("anna", { name: "Von Anna" })).toBe("42501");
    expect(await zeile()).toEqual(avant);
  });
  it("④ refusés : nom vide/trop long, description trop longue, photo qui n'en est pas une", async () => {
    const avant = await zeile();
    expect(await setzen("tom", { name: "   " })).toBe("22023");
    expect(await setzen("tom", { name: "N".repeat(81) })).toBe("22023");
    expect(await setzen("tom", { beschreibung: "B".repeat(501) })).toBe("22023");
    expect(await setzen("tom", { bild: "data:application/pdf;base64,JVBERi0=", bildSetzen: true })).toBe("22023");
    expect(await setzen("tom", { bild: "data:image/png;base64," + "A".repeat(600001), bildSetzen: true })).toBe("22023");
    expect(await zeile()).toEqual(avant);
  });
  it("⑤ ce qui est remplacé est ARCHIVÉ ; la photo se retire avec le drapeau seulement", async () => {
    const n0 = await archiv();
    await setzen("tom", { bild: WEBP, bildSetzen: true });
    expect((await eins(db, "select bild from public.alle_kanal_profil_verlauf order by id desc limit 1")).bild).toBe(PNG);
    await setzen("tom", { name: "Josan Crew" });
    expect((await zeile()).bild).toBe(WEBP);
    await setzen("tom", { bildSetzen: true });
    expect((await zeile()).bild).toBeNull();
    expect(await archiv()).toBe(n0 + 2);
  });
  it("⑥ les deux tables portent leur classe", async () => {
    const k = (await db.query("select tabelle, klasse from public.tabellen_klassen where tabelle in ('alle_kanal_profil','alle_kanal_profil_verlauf') order by tabelle")).rows;
    expect(k).toEqual([{ tabelle: "alle_kanal_profil", klasse: "referenz" }, { tabelle: "alle_kanal_profil_verlauf", klasse: "betrieb" }]);
  });
  it("MUTANTS · la porte du droit et celle de la photo tiennent seules", async () => {
    const def = async () => (await eins(db, "select pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'alle_kanal_profil_setzen'")).d;
    const sql = await def();
    const von = "if ich is null or not public.hat_recht('sonder.betriebsregeln') then";
    expect(sql).toContain(von);
    await db.exec(sql.replace(von, "if false then"));
    expect(await setzen("eva", { name: "Von Eva" })).not.toBe("42501");
    await db.exec(sql);
    expect(await setzen("eva", { name: "Von Eva" })).toBe("42501");
    const bild = "if p_bild !~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$' then";
    expect(sql).toContain(bild);
    await db.exec(sql.replace(bild, "if false then"));
    expect(await setzen("tom", { bild: "data:application/pdf;base64,JVBERi0=", bildSetzen: true })).not.toBe("22023");
    await db.exec(sql);
    expect(await setzen("tom", { bild: "data:application/pdf;base64,JVBERi0=", bildSetzen: true })).toBe("22023");
  });
});
