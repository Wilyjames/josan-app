// ============================================================
//  C14 (17.12.2026) · SÉCURITÉ ② — 20261217410100_c14_krank_datum sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; le jeu de l'Ablauf « Abwesenheit · Ersatz » du banc étape 6).
//   ① le fichier : ni DELETE, ni table, ni paie ; l'inverse n'efface aucune ligne ;
//   ② clé AUS : zwilling_ablauf_kontrolle() rend, pour chaque appelant, la sortie du corps d'hier (inverse), erreurs comprises ;
//   ③ clé AN : la date de début d'absence n'est rendue à PERSONNE ; « abwesend » seulement à la Leitung, au porteur et à la
//      Vertretung ; tout autre compte qui voit l'étape : ni absence, ni Vertretung, ni constat « ohne_vertretung » ;
//   ④ le client dit « Träger abwesend » sans date ; avec une date, le texte d'hier ;
//   ⑤ inverse : le corps reprend son nom, à l'octet, et ses droits.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { ursacheText } from "../../modules/zwillingRegler/etape6/kontrolle.js";

const J = (x) => JSON.stringify(x);
const DATEI = "20261217410100_c14_krank_datum.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${DATEI.replace(".sql", "_inverse.sql")}`, "utf8");
const CLE = "sicherheit:krank_datum_1217";
const KONTROLLE = "zwilling:ablauf_kontrolle_1213";
const K = "select public.zwilling_ablauf_kontrolle() r";
const mail = (k) => `${k}@m2droits.test`;
let W, T, FREMD, VERTR;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function als(k, sql) {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    const r = (await q(sql))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
const vertretung = (v) => q("insert into public.zwilling_vertretung (profil, vertretung) values ('fuhrpark', $1) on conflict (profil) do update set vertretung = excluded.vertretung", [v]);
const arten = (b) => b.ursachen.map((u) => u.art);
let ALLE;
async function bild() {
  const out = {};
  for (const k of ALLE) out[k] = await als(k, K);
  return out;
}

beforeAll(async () => {
  W = await weltAufbauen();
  const heute = (await q("select (now() at time zone 'Europe/Berlin')::date::text d"))[0].d;
  const tag = (n) => { const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  T = { heute, tag };
  const schritte = [{ nr: 1, titel: "Krankmeldung erfassen" }, { nr: 2, titel: "Ersatz suchen", funktion_id: "fx_disposition" }, { nr: 3, titel: "Plan anpassen" }];
  const ketten = [{ id: "funktion_folge:abwesenheit_ersatz:k1", kette: "funktion_folge", kontext: { folge: { modell: { id: "abwesenheit_ersatz", name: "Abwesenheit · Ersatz" }, schritte } } }];
  const todos = { todos: [
    { id: "kette:funktion_folge:abwesenheit_ersatz:k1:folge_1", status: "erledigt", deadline: tag(-6), erledigtAm: `${tag(-3)}T09:00:00Z`, createdAt: `${tag(-8)}T07:00:00Z`, besitzerId: mail("verwaltung") },
    { id: "kette:funktion_folge:abwesenheit_ersatz:k1:folge_2", status: "zugewiesen", deadline: tag(-2), createdAt: `${tag(-3)}T09:00:00Z`, besitzerId: mail("fuhrpark") },
  ] };
  await q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(ketten)]);
  await q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J(todos)]);
  await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2::date, null, 'leitung')", [KONTEN.fuhrpark.sub, tag(-4)]);
  const kat = (await q("select k.profile from public.zwilling_anker a join public.zwilling_katalog k on k.id = a.katalog_id where a.art = 'modell' and a.element = 'abwesenheit_ersatz'"))[0].profile;
  FREMD = kat.find((p) => KONTEN[p] && !["master", "chefin", "fuhrpark", "verwaltung", "einsatzleiter"].includes(p));   // voit l'étape (catalogue) sans la porter : le tiers
  VERTR = "einsatzleiter";   // la Vertretung ; la ligne du catalogue (données de banc) la compte aussi, pour qu'elle voie l'étape
  await q("update public.zwilling_katalog k set profile = array_append(k.profile, 'einsatzleiter') from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'modell' and a.element = 'abwesenheit_ersatz' and not ('einsatzleiter' = any (k.profile))");
  ALLE = ["chefin", "master", "fuhrpark", VERTR, FREMD, "ma", "anon"];
  await schalter({ [KONTROLLE]: "an" });
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("ni DELETE, ni table, ni paie ; l'inverse n'efface aucune ligne", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|truncate|create\s+table|alter\s+table|insert\s+into|update\s+public)\b/i);
    expect(code).not.toMatch(/lohn|AbwesenheitenView|woche\.js/i);
    expect(INV).not.toMatch(/\b(delete\s+from|truncate|drop\s+table)\b/i);
  });
});

describe("sicherheit:krank_datum_1217", () => {
  let hier = {};
  it("② clé AUS : la sortie d'hier pour chaque appelant (sans puis avec Vertretung), erreurs comprises", async () => {
    expect(VERTR && FREMD, "deux profils du catalogue qui voient l'étape sans la porter").toBeTruthy();
    await ohne(CLE);
    for (const v of [null, VERTR]) {
      await vertretung(v);
      const mit = await bild();
      await W.exec(INV);
      const roh = await bild();
      expect(mit).toEqual(roh);
      await W.exec(MIG); await W.exec(MIG);   // rejouable
      expect(await bild()).toEqual(roh);
      hier[v || "ohne"] = roh;
    }
    expect(hier.ohne.chefin.befunde.find((b) => b.art === "verspaetet").ursachen.find((u) => u.art === "abwesend").am).toBe(T.tag(-4));
    expect(hier.ohne[FREMD].befunde.some((b) => b.art === "ohne_vertretung")).toBe(true);   // la fuite d'hier, constatée
    expect(J(hier.ohne[FREMD])).toContain(T.tag(-4));
    expect(hier.ohne.ma).toBe("42501");
    await ohne(KONTROLLE);
    expect(await als("chefin", K)).toBe("55000");
    await schalter({ [KONTROLLE]: "an" });
  });

  it("③ clé AN : aucune date d'absence ; « abwesend » pour la Leitung, le porteur, la Vertretung seulement", async () => {
    await schalter({ [CLE]: "an" });
    await vertretung(null);
    let r = await bild();
    for (const k of ALLE) expect(J(r[k]), k).not.toContain(T.tag(-4));
    for (const k of ["chefin", "master", "fuhrpark"]) {
      const v = r[k].befunde.find((b) => b.art === "verspaetet");
      expect(arten(v), k).toEqual(["frist", "abwesend", "keine_vertretung", "vorgaenger_spaet", "start"]);
      expect(v.ursachen[1], k).toEqual({ art: "abwesend", text: "Träger abwesend.", profil: "fuhrpark" });
      expect(r[k].befunde.some((b) => b.art === "ohne_vertretung"), k).toBe(true);
    }
    const f = r[FREMD];
    expect(f.befunde.some((b) => b.art === "ohne_vertretung")).toBe(false);
    expect(arten(f.befunde.find((b) => b.art === "verspaetet"))).toEqual(["frist", "vorgaenger_spaet", "start"]);
    // le reste du constat : inchangé (mêmes dates de Frist et d'étape)
    const alt = hier.ohne[FREMD].befunde.find((b) => b.art === "verspaetet");
    expect({ ...f.befunde.find((b) => b.art === "verspaetet"), ursachen: null }).toEqual({ ...alt, ursachen: null });
    expect(r.ma).toBe("42501");
    expect(r.anon).toBe("42501");
    // avec une Vertretung : elle sait que le porteur est absent (sans date) ; un tiers non
    await vertretung(VERTR);
    r = await bild();
    for (const k of ALLE) expect(J(r[k]), k).not.toContain(T.tag(-4));
    const e = r[VERTR].befunde.find((b) => b.art === "verspaetet");
    expect(e, "la Vertretung voit l'étape (profil du catalogue)").toBeTruthy();
    expect(arten(e)).toEqual(["frist", "abwesend", "vertretung", "vorgaenger_spaet", "start"]);
    expect(arten(r.chefin.befunde.find((b) => b.art === "verspaetet"))).toEqual(["frist", "abwesend", "vertretung", "vorgaenger_spaet", "start"]);
    expect(arten(r[FREMD].befunde.find((b) => b.art === "verspaetet"))).toEqual(["frist", "vorgaenger_spaet", "start"]);
    // le corps renommé est fermé au client
    expect(await als("chefin", "select public.zwilling_ablauf_kontrolle_c14roh() r")).toBe("42501");
    await vertretung(null);
  });

  it("④ le client : « Träger abwesend » sans date ; avec une date, le texte d'hier", () => {
    expect(ursacheText({ art: "abwesend", profil: "fuhrpark" })).toBe("Träger abwesend");
    expect(ursacheText({ art: "abwesend", am: "2026-12-13", profil: "fuhrpark" })).toBe("Träger abwesend seit 13.12.");
  });

  it("⑤ inverse : le corps reprend son nom (à l'octet) et ses droits ; la clé ne fait plus rien", async () => {
    const vor = (await q("select md5(prosrc) h from pg_proc where oid = to_regprocedure('public.zwilling_ablauf_kontrolle_c14roh()')"))[0].h;
    await W.exec(INV);
    expect((await q("select md5(prosrc) h from pg_proc where oid = to_regprocedure('public.zwilling_ablauf_kontrolle()')"))[0].h).toBe(vor);
    expect((await q("select to_regprocedure('public.zwilling_ablauf_kontrolle_c14roh()') is null x"))[0].x).toBe(true);
    expect((await q("select has_function_privilege('authenticated', 'public.zwilling_ablauf_kontrolle()', 'execute') a, has_function_privilege('anon', 'public.zwilling_ablauf_kontrolle()', 'execute') n"))[0]).toEqual({ a: true, n: false });
    expect(await bild()).toEqual(hier.ohne);   // clé encore AN : la sortie d'hier
    await W.exec(MIG);
  });

  it("⑥ fix:nur_hauptprofil_1213 : la Vertretung est lue comme le corps la lit — l'union si AUS, le profil principal si AN", async () => {
    const HP = "fix:nur_hauptprofil_1213";
    const [{ d: vorDroles }] = await q("select droles d from public.profiles where id = $1", [KONTEN[FREMD].sub]);
    const erledigt = async () => { await ohne(HP); await q("update public.profiles set droles = $2 where id = $1", [KONTEN[FREMD].sub, vorDroles]); await vertretung(null); };
    try {
      await schalter({ [CLE]: "an", [KONTROLLE]: "an" });
      await vertretung(VERTR);
      await q("update public.profiles set droles = array['einsatzleiter'] where id = $1", [KONTEN[FREMD].sub]);   // le tiers porte la Vertretung en profil SECONDAIRE
      const v = (r) => r.befunde.find((b) => b.art === "verspaetet");
      // clé AUS : l'union des profils — le profil secondaire suffit (la règle d'hier du corps)
      await ohne(HP);
      let r = await bild();
      expect(arten(v(r[FREMD]))).toEqual(["frist", "abwesend", "vertretung", "vorgaenger_spaet", "start"]);
      for (const k of ALLE) expect(J(r[k]), k).not.toContain(T.tag(-4));
      // clé AN : seul le profil principal compte, comme pour les autres lecteurs du Zwilling
      await schalter({ [HP]: "an" });
      r = await bild();
      expect(v(r[FREMD]), "le tiers voit encore l'étape par son profil principal").toBeTruthy();
      expect(arten(v(r[FREMD]))).toEqual(["frist", "vorgaenger_spaet", "start"]);
      expect(arten(v(r[VERTR]))).toEqual(["frist", "abwesend", "vertretung", "vorgaenger_spaet", "start"]);
      expect(arten(v(r.chefin))).toEqual(["frist", "abwesend", "vertretung", "vorgaenger_spaet", "start"]);
      for (const k of ALLE) expect(J(r[k]), k).not.toContain(T.tag(-4));
      // sous fix:nur_hauptprofil, la clé C14 AUS rend toujours la sortie du corps renommé (avec sa date)
      await ohne(CLE);
      const mit = await bild();
      await W.exec(INV);
      expect(await bild()).toEqual(mit);
      await W.exec(MIG);
      expect(J(mit.chefin)).toContain(T.tag(-4));
    } finally { await erledigt(); }
  });

  it("⑦ rejeu sur une base qui porte l'ANCIENNE 410100 (staging) : l'état de la nouvelle, exactement ; l'inverse depuis les deux états", async () => {
    const ALT = fs.readFileSync("src/__tests__/c14-securite-1217/fixtures/20261217410100_c14_krank_datum.alt-a5c69e20c6.sql", "utf8");
    expect(ALT).toContain("public.zwilling_konto_profile(auth.uid())");   // l'ancienne : l'union des profils
    const stand = async () => (await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) h, p.prosecdef sd, coalesce(array_to_string(p.proconfig, ','), '') cfg,
        coalesce(p.proacl::text, '') acl from pg_proc p where p.pronamespace = 'public'::regnamespace
        and p.proname in ('zwilling_ablauf_kontrolle', 'zwilling_ablauf_kontrolle_c14roh', 'c14_krank_datum_an') order by 1`));
    const neu = await stand();                       // la nouvelle, posée
    expect(neu).toHaveLength(3);
    await W.exec(INV);
    const ur = await stand();                        // le corps d'hier sous son nom, sans fonction de clé
    expect(ur.map((x) => x.sig)).toEqual(["zwilling_ablauf_kontrolle()"]);
    // l'ancienne posée (état de staging), puis la nouvelle rejouée par-dessus
    await W.exec(ALT);
    const alt = await stand();
    expect(alt.find((x) => x.sig === "zwilling_ablauf_kontrolle()").h).not.toBe(neu.find((x) => x.sig === "zwilling_ablauf_kontrolle()").h);
    await W.exec(INV);                               // (b) l'inverse depuis l'état ANCIEN
    expect(await stand()).toEqual(ur);
    await W.exec(ALT);
    await W.exec(MIG);                               // (a) rejeu de la nouvelle sur l'ancienne : aucun échec au RENAME
    expect(await stand()).toEqual(neu);
    await W.exec(MIG);                               // et encore une fois
    expect(await stand()).toEqual(neu);
    await W.exec(INV);                               // (b) l'inverse depuis l'état NOUVEAU
    expect(await stand()).toEqual(ur);
    await W.exec(MIG);
    expect(await stand()).toEqual(neu);
  });
});
