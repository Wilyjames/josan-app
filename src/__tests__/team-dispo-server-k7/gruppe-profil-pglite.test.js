// ============================================================
//  09.11.2026 · LAUF 4 · KOMM-12 — 20261109100000 : le groupe « Ganzes Team » (Dispo)
//  a enfin un NOM, une DESCRIPTION et une PHOTO, sous un vrai Postgres (PGlite).
//  Ordre de le propriétaire : « on doit pouvoir mettre les photos de profil de groupe …
//  changer le nom des groupes ». Les groupes de Team l'avaient ; celui de Dispo, non.
//   ① au départ : le nom « Ganzes Team » (le nom AFFICHÉ ; « Dispo » est le nom interne, et un
//      groupe de Team porte déjà ce nom-là dans la liste), pas de photo, et la lecture le rend ;
//   ② un Verwalter (sonder.betriebsregeln) change le nom, la description, la photo ;
//   ③ un membre SANS ce droit : 42501, et rien n'a bougé ;
//   ④ un non-membre (Mitarbeiter) : 42501 ;
//   ⑤ ce qui est refusé : nom vide, nom trop long, description trop longue,
//      photo qui n'est pas une data-URL d'image (22023) ;
//   ⑥ la photo se retire avec le drapeau, et CE QUI EST REMPLACÉ EST ARCHIVÉ
//      (dispo_gruppe_profil_verlauf) — aucun DELETE nulle part ;
//   ⑦ 'darf_verwalten' dit au client s'il peut proposer le geste.
//  Mutants à la fin (chacun tué). Rouge sans 20261109100000. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const PROFIL = "20261109100000_komm12_dispo_gruppe_name_bild.sql";
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==";
const WEBP = "data:image/webp;base64,UklGRhYAAABXRUJQVlA4TAoAAAAvAAAAAA==";

let db;
const setzen = (von, args) => als(db, von, async () => {
  try {
    return (await db.query("select public.dispo_gruppe_profil_setzen($1, $2, $3, $4) r",
      [args.name ?? null, args.beschreibung ?? null, args.bild ?? null, args.bildSetzen ?? false])).rows[0].r;
  } catch (e) { return e.code; }
});
const lesen = (von) => als(db, von, async () => (await db.query("select public.dispo_gruppe_lesen(null) r")).rows[0].r);
const zeile = () => eins(db, "select name, beschreibung, bild from public.dispo_gruppe_profil where id = 'gruppe:dispo'");
const archiv = async () => Number((await eins(db, "select count(*)::int n from public.dispo_gruppe_profil_verlauf")).n);

// Le droit se pose ici, pas au hasard du seed : teamleiter l'a, einsatzleiter ne l'a pas.
async function rechteSetzen() {
  await db.query("delete from public.role_permissions where permission = 'sonder.betriebsregeln'");
  await db.query("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'sonder.betriebsregeln')");
}

beforeAll(async () => {
  expect(migrationsListe()).toContain(PROFIL);
  db = await weltAufbauen();
  await rechteSetzen();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("groupe Dispo · nom, description et photo", () => {
  it("① au départ : « Ganzes Team », sans photo — et la lecture le rend", async () => {
    const z = await zeile();
    expect(z.name).toBe("Ganzes Team");
    expect(z.bild).toBeNull();
    const r = await lesen("tom");
    expect(r.gruppe).toMatchObject({ name: "Ganzes Team", beschreibung: null, bild: null });
  });

  it("② un Verwalter change le nom, la description et la photo", async () => {
    const r = await setzen("tom", { name: "  Ganzes Team  ", beschreibung: " Alle Dispo-Konten ", bild: PNG, bildSetzen: true });
    expect(r).toMatchObject({ name: "Ganzes Team", beschreibung: "Alle Dispo-Konten", bild: PNG });
    const z = await zeile();
    expect(z).toMatchObject({ name: "Ganzes Team", beschreibung: "Alle Dispo-Konten", bild: PNG });
    expect((await lesen("eva")).gruppe.name).toBe("Ganzes Team");
  });

  it("③ un membre SANS le droit : 42501, et rien n'a bougé", async () => {
    const avant = await zeile();
    expect(await setzen("eva", { name: "Von Eva" })).toBe("42501");
    expect(await zeile()).toEqual(avant);
  });

  it("④ un Mitarbeiter n'est pas membre du groupe Dispo : 42501", async () => {
    expect(KONTEN.anna.role).toBe("mitarbeiter");
    expect(await setzen("anna", { name: "Von Anna" })).toBe("42501");
  });

  it("⑤ ce qui est refusé : nom vide, nom trop long, description trop longue, photo qui n'en est pas une", async () => {
    const avant = await zeile();
    expect(await setzen("tom", { name: "   " })).toBe("22023");
    expect(await setzen("tom", { name: "N".repeat(81) })).toBe("22023");
    expect(await setzen("tom", { beschreibung: "B".repeat(501) })).toBe("22023");
    expect(await setzen("tom", { bild: "data:application/pdf;base64,JVBERi0=", bildSetzen: true })).toBe("22023");
    expect(await setzen("tom", { bild: "https://exemple.invalid/photo.png", bildSetzen: true })).toBe("22023");
    expect(await setzen("tom", { bild: "data:image/png;base64," + "A".repeat(600001), bildSetzen: true })).toBe("22023");
    expect(await zeile()).toEqual(avant);
  });

  it("⑥ la photo se remplace et se retire — et CE QUI EST REMPLACÉ EST ARCHIVÉ", async () => {
    const n0 = await archiv();
    await setzen("tom", { bild: WEBP, bildSetzen: true });
    expect((await zeile()).bild).toBe(WEBP);
    expect(await archiv()).toBe(n0 + 1);
    // la photo d'avant est dans l'archive, pas perdue
    const vorher = await eins(db, "select bild from public.dispo_gruppe_profil_verlauf order by id desc limit 1");
    expect(vorher.bild).toBe(PNG);
    // retirer : le drapeau seul ; sans lui, la photo reste
    await setzen("tom", { name: "Ganzes Team" });
    expect((await zeile()).bild).toBe(WEBP);
    await setzen("tom", { bildSetzen: true });
    expect((await zeile()).bild).toBeNull();
    expect(await archiv()).toBe(n0 + 2);
    // le nom, lui, n'a pas bougé en route
    expect((await zeile()).name).toBe("Ganzes Team");
  });

  it("⑦ darf_verwalten dit au client s'il peut proposer le geste", async () => {
    expect((await lesen("tom")).gruppe.darf_verwalten).toBe(true);
    expect((await lesen("eva")).gruppe.darf_verwalten).toBe(false);
    expect(await lesen("anna")).toBeNull();   // pas membre : rien du tout, comme avant
  });

  it("MUTANTS · chaque garde tient seule", async () => {
    const mutant = async (von, nach, essai) => {
      const sql = (await eins(db, "select pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'dispo_gruppe_profil_setzen'")).d;
      expect(sql).toContain(von);
      await db.exec(sql.replace(von, nach));
      const r = await essai();
      await db.exec(sql);
      return r;
    };
    // la porte du droit retirée : eva passerait
    expect(await mutant("if not public.hat_recht('sonder.betriebsregeln') then", "if false then",
      () => setzen("eva", { name: "Von Eva" }))).not.toBe("42501");
    expect(await setzen("eva", { name: "Von Eva" })).toBe("42501");   // la vraie garde tient
    // la vérification de la photo retirée : un PDF passerait
    expect(await mutant("if p_bild !~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$' then", "if false then",
      () => setzen("tom", { bild: "data:application/pdf;base64,JVBERi0=", bildSetzen: true }))).not.toBe("22023");
    await setzen("tom", { bildSetzen: true });
    expect(await setzen("tom", { bild: "data:application/pdf;base64,JVBERi0=", bildSetzen: true })).toBe("22023");
  });
});
