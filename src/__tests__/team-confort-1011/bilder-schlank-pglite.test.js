// ============================================================
//  10.11.2026 · TEAM CONFORT 1 — 20261110111000 sous un vrai Postgres (PGlite) :
//  les listes de Team sans les photos de groupe, et la lecture groupée des photos.
//  Proprietaire : « la liste les renvoie toutes à chaque rafraîchissement ».
//   ① CONTRAT : chaque lecture « schlank » = la lecture d'origine, `bild` remplacé par
//      `bild_v` (md5, null sans photo) — AUCUNE autre clé ne change ; les fonctions
//      d'origine rendent toujours la photo (clients encore en cache) ;
//   ② DROITS : mêmes portes — un non-membre n'obtient ni la liste, ni la photo d'un
//      groupe qu'il ne voit pas ; anon : 42501 ; un Mitarbeiter n'a pas « dispo » ;
//   ③ les photos demandées reviennent en UNE réponse, avec leur empreinte ;
//   ④ MESURE : octets de la liste pour N groupes avec photo, avant / après ;
//   ⑤ la migration ne supprime rien et ne redéfinit aucune fonction existante.
//  Tout est INVENTÉ.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const SCHLANK = "20261110111000_team_bilder_schlank.sql";
const N = 20;                     // groupes avec photo
const FOTO_ZEICHEN = 28_000;      // une photo 256 px JPEG 0,88 : 20 à 35 ko de data-URL
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const foto = (saat) => { let s = "data:image/jpeg;base64,"; let x = saat * 7919 + 1; while (s.length < FOTO_ZEICHEN) { x = (x * 1103515245 + 12345) % 2147483648; s += B64[x % 64]; } return s; };
const id = (n) => KONTEN[n].sub;
const octets = (o) => Buffer.byteLength(JSON.stringify(o), "utf8");

let db; const gruppen = [];
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const md5 = async (t) => (await db.query("select md5($1::text) r", [t])).rows[0].r;

beforeAll(async () => {
  expect(migrationsListe()).toContain(SCHLANK);
  db = await weltAufbauen();
  await db.query("delete from public.role_permissions where permission = 'sonder.betriebsregeln'");
  await db.query("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'sonder.betriebsregeln')");
  // N groupes de Tom avec Anna, chacun sa photo ; un groupe SANS photo ; un groupe de Tom et Eva seulement (Anna n'en est pas).
  for (let i = 0; i < N; i++) {
    const g = await r1("tom", "select public.team_gruppe_anlegen($1, 'allgemein', $2) r", ["Gruppe " + String(i).padStart(2, "0"), [id("anna")]]);
    await r1("tom", "select public.team_gruppe_bild_setzen($1, $2) r", [g, foto(i)]);
    gruppen.push(g);
  }
  gruppen.ohne = await r1("tom", "select public.team_gruppe_anlegen('Ohne Bild', 'allgemein', $1) r", [[id("anna")]]);
  gruppen.fremd = await r1("tom", "select public.team_gruppe_anlegen('Nur Dispo', 'allgemein', $1) r", [[id("eva")]]);
  await r1("tom", "select public.team_gruppe_bild_setzen($1, $2) r", [gruppen.fremd, foto(900)]);
  await r1("tom", "select public.dispo_gruppe_profil_setzen(null, null, $1, true) r", [foto(901)]);
  await r1("tom", "select public.alle_kanal_profil_setzen(null, null, $1, true) r", [foto(902)]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("① contrat : la même réponse, la photo en moins, une empreinte en plus", () => {
  it("team_gruppen_meine_schlank : mêmes groupes, même ordre, mêmes clés — `bild` → `bild_v` (md5)", async () => {
    const alt = await r1("anna", "select public.team_gruppen_meine() r");
    const neu = await r1("anna", "select public.team_gruppen_meine_schlank() r");
    expect(alt.gruppen.length).toBe(N + 1);
    expect(neu.darf_anlegen).toBe(alt.darf_anlegen);
    expect(neu.gruppen.map((g) => g.id)).toEqual(alt.gruppen.map((g) => g.id));
    for (let i = 0; i < alt.gruppen.length; i++) {
      const { bild, ...rest } = alt.gruppen[i]; const { bild_v, ...restNeu } = neu.gruppen[i];
      expect(restNeu).toEqual(rest);
      expect("bild" in neu.gruppen[i]).toBe(false);
      expect(bild_v).toBe(bild ? await md5(bild) : null);
    }
    expect(alt.gruppen.find((g) => g.id === gruppen[0]).bild).toBe(foto(0));   // l'origine rend toujours la photo
    expect(neu.gruppen.find((g) => g.id === gruppen.ohne).bild_v).toBeNull();
  });
  it("dispo_gruppe_lesen_schlank : tout pareil, `gruppe.bild` → `gruppe.bild_v`", async () => {
    const alt = await r1("tom", "select public.dispo_gruppe_lesen(null) r");
    const neu = await r1("tom", "select public.dispo_gruppe_lesen_schlank(null) r");
    const { gruppe: ga, ...restAlt } = alt; const { gruppe: gn, ...restNeu } = neu;
    expect(restNeu).toEqual(restAlt);
    const { bild, ...a } = ga; const { bild_v, ...n } = gn;
    expect(n).toEqual(a); expect(bild).toBe(foto(901)); expect(bild_v).toBe(await md5(bild)); expect("bild" in gn).toBe(false);
  });
  it("alle_kanal_profil_lesen_schlank : tout pareil, `bild` → `bild_v`", async () => {
    const alt = await r1("anna", "select public.alle_kanal_profil_lesen() r");
    const neu = await r1("anna", "select public.alle_kanal_profil_lesen_schlank() r");
    const { bild, ...a } = alt; const { bild_v, ...n } = neu;
    expect(n).toEqual(a); expect(bild).toBe(foto(902)); expect(bild_v).toBe(await md5(bild)); expect("bild" in neu).toBe(false);
  });
});

describe("② droits : les mêmes portes que les lectures d'origine", () => {
  it("anon : 42501 partout", async () => {
    expect(await r1(null, "select public.team_gruppen_meine_schlank() r")).toBe("42501");
    expect(await r1(null, "select public.alle_kanal_profil_lesen_schlank() r")).toBe("42501");
    expect(await r1(null, "select public.team_bilder_lesen($1, true, true) r", [[gruppen[0]]])).toBe("42501");
    expect(await r1(null, "select public.dispo_gruppe_lesen_schlank(null) r")).toBe(await r1(null, "select public.dispo_gruppe_lesen(null) r"));
  });
  it("un compte inactif : refusé comme par team_gruppen_meine", async () => {
    const alt = await r1("cem", "select public.team_gruppen_meine() r");
    expect(alt).toBe("42501");
    expect(await r1("cem", "select public.team_gruppen_meine_schlank() r")).toBe(alt);
    expect(await r1("cem", "select public.team_bilder_lesen($1, false, false) r", [[gruppen[0]]])).toBe(alt);
  });
  it("Anna ne voit pas « Nur Dispo » : ni dans la liste, ni sa photo — et rien ne dit qu'il existe", async () => {
    const liste = await r1("anna", "select public.team_gruppen_meine_schlank() r");
    expect(liste.gruppen.some((g) => g.id === gruppen.fremd)).toBe(false);
    const r = await r1("anna", "select public.team_bilder_lesen($1, false, false) r", [[gruppen.fremd, gruppen[0]]]);
    expect(Object.keys(r)).toEqual(["g:" + gruppen[0]]);
    expect((await r1("eva", "select public.team_bilder_lesen($1, false, false) r", [[gruppen.fremd]]))["g:" + gruppen.fremd].bild).toBe(foto(900));
  });
  it("un membre SORTI ne lit plus la photo", async () => {
    const g = await r1("tom", "select public.team_gruppe_anlegen('Kurz dabei', 'allgemein', $1) r", [[id("ben")]]);
    await r1("tom", "select public.team_gruppe_bild_setzen($1, $2) r", [g, foto(950)]);
    expect(Object.keys(await r1("ben", "select public.team_bilder_lesen($1, false, false) r", [[g]]))).toEqual(["g:" + g]);
    await r1("ben", "select public.team_gruppe_verlassen($1) r", [g]);
    expect(await r1("ben", "select public.team_bilder_lesen($1, false, false) r", [[g]])).toEqual({});
  });
  it("« dispo » : un Mitarbeiter (non-membre du groupe Dispo) ne reçoit rien ; la liste schlank lui rend null, comme l'origine", async () => {
    expect(await r1("anna", "select public.dispo_gruppe_lesen(null) r")).toBeNull();
    expect(await r1("anna", "select public.dispo_gruppe_lesen_schlank(null) r")).toBeNull();
    expect(await r1("anna", "select public.team_bilder_lesen('{}', true, false) r")).toEqual({});
    expect((await r1("eva", "select public.team_bilder_lesen('{}', true, false) r")).dispo.bild).toBe(foto(901));
  });
  it("les grants : authenticated et service_role, ni public ni anon — comme les lectures d'origine", async () => {
    const recht = async (f, rolle) => (await db.query("select has_function_privilege($1, $2, 'execute') r", [rolle, f])).rows[0].r;
    const paare = [["public.team_gruppen_meine_schlank()", "public.team_gruppen_meine()"], ["public.dispo_gruppe_lesen_schlank(timestamptz)", "public.dispo_gruppe_lesen(timestamptz)"],
      ["public.alle_kanal_profil_lesen_schlank()", "public.alle_kanal_profil_lesen()"], ["public.team_bilder_lesen(uuid[], boolean, boolean)", "public.team_gruppen_meine()"]];
    for (const [neu, alt] of paare) for (const rolle of ["anon", "authenticated", "service_role"]) expect([neu, rolle, await recht(neu, rolle)]).toEqual([neu, rolle, await recht(alt, rolle)]);
    const def = (await db.query("select proname, prosecdef, proconfig from pg_proc where proname in ('team_gruppen_meine_schlank','dispo_gruppe_lesen_schlank','alle_kanal_profil_lesen_schlank','team_bilder_lesen')")).rows;
    expect(def.length).toBe(4);
    for (const d of def) { expect(d.prosecdef).toBe(true); expect(d.proconfig).toEqual(['search_path=""']); }
  });
});

describe("③ les photos, en une réponse", () => {
  it("tout ce qu'Anna demande : ses N groupes et « alle », chacun { v, bild } ; le groupe sans photo est absent", async () => {
    const r = await r1("anna", "select public.team_bilder_lesen($1, true, true) r", [[...gruppen, gruppen.ohne]]);
    expect(Object.keys(r).sort()).toEqual([...gruppen.map((g) => "g:" + g), "alle"].sort());
    expect(r["g:" + gruppen[3]]).toEqual({ v: await md5(foto(3)), bild: foto(3) });
    expect(r.alle).toEqual({ v: await md5(foto(902)), bild: foto(902) });
  });
  it("rien demandé : {} ; trop de groupes : 22023", async () => {
    expect(await r1("anna", "select public.team_bilder_lesen() r")).toEqual({});
    expect(await r1("anna", "select public.team_bilder_lesen($1, false, false) r", [Array.from({ length: 501 }, () => gruppen[0])])).toBe("22023");
  });
  it("la photo change : l'empreinte de la liste change", async () => {
    const avant = (await r1("anna", "select public.team_gruppen_meine_schlank() r")).gruppen.find((g) => g.id === gruppen[1]).bild_v;
    await r1("tom", "select public.team_gruppe_bild_setzen($1, $2) r", [gruppen[1], foto(777)]);
    const apres = (await r1("anna", "select public.team_gruppen_meine_schlank() r")).gruppen.find((g) => g.id === gruppen[1]).bild_v;
    expect(apres).not.toBe(avant); expect(apres).toBe(await md5(foto(777)));
  });
});

describe("④ mesure : la liste pour N groupes avec photo", () => {
  it("avant : une photo par groupe à chaque rafraîchissement ; après : une empreinte de 32 caractères", async () => {
    const avant = octets(await r1("anna", "select public.team_gruppen_meine() r"));
    const apres = octets(await r1("anna", "select public.team_gruppen_meine_schlank() r"));
    const dAvant = octets(await r1("tom", "select public.dispo_gruppe_lesen(null) r")), dApres = octets(await r1("tom", "select public.dispo_gruppe_lesen_schlank(null) r"));
    const aAvant = octets(await r1("anna", "select public.alle_kanal_profil_lesen() r")), aApres = octets(await r1("anna", "select public.alle_kanal_profil_lesen_schlank() r"));
    console.log(`[team confort 1] team_gruppen_meine, ${N} groupes avec photo de ${FOTO_ZEICHEN} caractères : ${avant} octets → ${apres} octets ; dispo_gruppe_lesen (groupe vide) : ${dAvant} → ${dApres} ; alle_kanal_profil_lesen : ${aAvant} → ${aApres}`);
    expect(avant).toBeGreaterThan(N * FOTO_ZEICHEN);
    expect(apres).toBeLessThan(avant / 50);
    expect(avant - apres).toBeGreaterThan(N * (FOTO_ZEICHEN - 64));
    expect(dAvant - dApres).toBeGreaterThan(FOTO_ZEICHEN - 64);
    expect(aAvant - aApres).toBeGreaterThan(FOTO_ZEICHEN - 64);
  });
});

describe("⑤ la migration : rien de supprimé, aucune fonction existante redéfinie", () => {
  const sql = fs.readFileSync(path.resolve("supabase/migrations", SCHLANK), "utf8").replace(/--.*$/gm, "");
  it("ni DROP, ni DELETE, ni TRUNCATE, ni ALTER, ni UPDATE", () => {
    expect(sql).not.toMatch(/\b(drop|delete|truncate|alter|update|insert)\b/i);
  });
  it("quatre fonctions, toutes NEUVES (aucune migration d'avant ne les définit)", () => {
    const namen = [...sql.matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1]).sort();
    expect(namen).toEqual(["alle_kanal_profil_lesen_schlank", "dispo_gruppe_lesen_schlank", "team_bilder_lesen", "team_gruppen_meine_schlank"]);
    for (const f of migrationsListe()) {
      if (f >= SCHLANK) continue;
      const alt = fs.readFileSync(path.resolve("supabase/migrations", f), "utf8");
      for (const n of namen) expect([f, n, alt.includes("public." + n + "(")]).toEqual([f, n, false]);
    }
  });
});
