// ============================================================
//  Z1 · C-reste (13.12.2026) — 20261213170000_zwilling_concept_reste, sur l'arbre ENTIER des migrations.
//   ① additif (aucune table, ni DELETE, ni DROP) ; une seule fonction existante remplacée (zwilling_ereignis_profile), en
//      SUR-ENSEMBLE ; aucune paie ; inverse sans effacement
//   ② clé AUS : 55000 sur les lectures, « sperrpause » / « panne » inconnus (22023), les huit événements d'hier identiques
//   ③ droits : hors bureau 42501, bureau hors Leitung 42501, Leitung (Geschäftsführung, Administrator) lit
//   ④ R6 Dossier : un réglage du Regler ET un Soll de la chaîne arrivent dans UNE liste, la plus récente d'abord
//   ⑤ R10 titulaire : chaque profil du bureau dit qui le tient (nom du compte actif), jamais le compte désactivé
//   ⑥ R2 perturbations : Sperrpause et Panne signalées, routées vers leurs profils ; ⑦ inverse : portes fermées, faits intacts
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213170000_zwilling_concept_reste.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CR = "zwilling:concept_reste_1213";
const ZU = "zwilling:ein_zustand_1213";
const RG = "zwilling:regler_1213";
const ALT = ["krankmeldung", "planaenderung", "neuer_auftrag", "baustellenende", "aufnahme", "nachweis_ablauf", "ln_abgelehnt", "arbeitsunfall", "ausfall"];
const VORHER = "20261213110500_zwilling_ausfall.sql";   // le dernier corps de zwilling_ereignis_profile / _titel avant celui-ci
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
        await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  return { q, als, schalter, ohne };
};

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, une seule fonction remplacée en sur-ensemble, aucune paie, inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/\b(create|alter)\s+table\b/i);
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    const fonctions = [...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]);
    expect(fonctions.sort()).toEqual(["zwilling_concept_reste_an", "zwilling_concept_reste_garde", "zwilling_dossier_lesen", "zwilling_ereignis_profile", "zwilling_ereignis_titel", "zwilling_regler_titulare"]);
    expect(code).not.toMatch(/function public\.zwilling_ereignis_melden\(/);
    // le sur-ensemble : chaque ligne du dernier corps (fix3 + fix1), mot pour mot, dans la migration ET dans l'inverse
    const hier = lies(`supabase/migrations/${VORHER}`);
    for (const f of ["zwilling_ereignis_profile", "zwilling_ereignis_titel"]) {
      const i = hier.indexOf(`create or replace function public.${f}(`);
      const koerper = hier.slice(i, hier.indexOf(`grant execute on function public.${f}`, i)).split("\n").map((l) => l.trim()).filter(Boolean);
      for (const l of koerper) { expect(code, `${f}: ${l}`).toContain(l); expect(INV, `inverse ${f}: ${l}`).toContain(l); }
    }
    // posée après toute migration qui définit ces deux fonctions
    // Rouges pose n (DOSSIER, 19.12) : une migration plus récente ne peut redéfinir ces deux fonctions que NOMMÉE ici, et en gardant
    // chaque ligne du corps de CETTE migration mot pour mot (sur-ensemble : sperrpause / panne sous zwilling_concept_reste_an).
    const SPAETER = ["20261219503600_v2_chat_ereignis.sql"];   // V2 F16 (compte 2) : + chat_problem
    const definieren = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f !== MIGRATION && /function public\.zwilling_ereignis_(profile|titel)\(/.test(lies(`supabase/migrations/${f}`)));
    expect(definieren.filter((f) => f > MIGRATION && !SPAETER.includes(f))).toEqual([]);
    for (const spaet of definieren.filter((f) => f > MIGRATION)) {
      const neu = lies(`supabase/migrations/${spaet}`);
      for (const f of ["zwilling_ereignis_profile", "zwilling_ereignis_titel"]) {
        const i = code.indexOf(`create or replace function public.${f}(`); if (i < 0) continue;
        const koerper = code.slice(i, code.indexOf("$$;", code.indexOf("as $$", i) + 5)).split("\n").map((l) => l.trim()).filter(Boolean);
        if (!neu.includes(`function public.${f}(`)) continue;
        for (const l of koerper.slice(2)) expect(neu, `${spaet} · ${f}: ${l}`).toContain(l);
      }
    }
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② clé éteinte : l'app d'hier", () => {
  it("lectures 55000, événements neufs inconnus, anciens identiques", async () => {
    const H = helfer(W);
    await H.schalter({ [ZU]: "an", [RG]: "an" });
    await H.ohne(CR);
    for (const f of ["zwilling_dossier_lesen()", "zwilling_regler_titulare()"]) expect(await H.als("chefin", `select public.${f} r`), f).toBe("55000");
    for (const a of ["sperrpause", "panne"]) {
      expect(await H.als("einsatzleiter", "select public.zwilling_ereignis_melden($1, 'schicht', 'banc-sid-1', 'Banc', null) r", [a])).toBe("22023");
      expect((await H.q("select public.zwilling_ereignis_profile($1) p", [a]))[0].p).toBeNull();
    }
    for (const a of ALT) expect((await H.q("select public.zwilling_ereignis_profile($1) p", [a]))[0].p.length).toBeGreaterThan(0);
  });
});

describe("③ droits", () => {
  it("hors bureau, bureau hors Leitung : 42501 ; Leitung lit ; aucune aide interne appelable", async () => {
    const H = helfer(W);
    await H.schalter({ [CR]: "an", [RG]: "an" });
    for (const k of ["ma", "inaktiv", "ohne", "anon", "lnb", "einsatzleiter", "lohn"]) {
      expect(await H.als(k, "select public.zwilling_dossier_lesen() r"), k).toBe("42501");
      expect(await H.als(k, "select public.zwilling_regler_titulare() r"), k).toBe("42501");
    }
    for (const k of ["chefin", "master"]) expect(Array.isArray((await H.als(k, "select public.zwilling_dossier_lesen() r")).eintraege)).toBe(true);
    for (const f of ["zwilling_concept_reste_garde()", "zwilling_concept_reste_an()", "zwilling_ereignis_profile('panne')"]) expect(await H.als("chefin", `select public.${f} r`), f).toBe("42501");
  });
});

describe("④ R6 — le Dossier garde chaque décision du régulateur", () => {
  it("un réglage du Regler et un Soll de la chaîne : une seule liste, la plus récente d'abord", async () => {
    const H = helfer(W);
    await H.schalter({ [CR]: "an", [RG]: "an", "zwilling:stundenkette_1213": "an" });
    await H.q(`insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von_profil, am)
               values ('frist', 'banc:frist', null, '{"wert": 3}'::jsonb, 'Banc', 'chefin', now() - interval '2 hours')`);
    const soll = await H.als("chefin", "select public.zwilling_soll_setzen('glied:3', 'ersetzen', 0.93, 'anteil', null) r");
    expect(soll).toMatchObject({ ziel: "glied:3" });
    const d = await H.als("master", "select public.zwilling_dossier_lesen() r");
    const i = d.eintraege.findIndex((e) => e.quelle === "kette" && e.ziel === "glied:3");
    const j = d.eintraege.findIndex((e) => e.quelle === "regler" && e.ziel === "banc:frist");
    expect(i).toBeGreaterThanOrEqual(0);
    expect(j).toBeGreaterThan(i);
    expect(d.eintraege[i]).toMatchObject({ art: "soll", von_profil: "chefin" });
    expect(d.eintraege[j]).toMatchObject({ art: "frist", grund: "Banc" });
  });
});

describe("⑤ R10 — le titulaire au lieu du nombre de comptes", () => {
  it("chaque profil du bureau : qui le tient ; le compte désactivé n'apparaît jamais", async () => {
    const H = helfer(W);
    await H.schalter({ [CR]: "an", [RG]: "an" });
    const t = await H.als("chefin", "select public.zwilling_regler_titulare() r");
    const buero = (await H.q("select public.zwilling_buero_profile() b"))[0].b;
    expect(t.map((x) => x.profil)).toEqual(buero);
    const namen = Object.fromEntries((await H.q("select id::text id, name from public.profiles")).map((p) => [p.id, p.name]));
    for (const z of t) {
      const k = DROLES.includes(z.profil) ? KONTEN[z.profil] : null;
      if (k) expect(z.titulare.map((x) => x.name)).toContain(namen[k.sub] || "Ohne Namen");
      expect(z.titulare.every((x) => typeof x.abwesend === "boolean")).toBe(true);
    }
    const inaktiv = namen[KONTEN.inaktiv.sub];
    if (inaktiv) expect(J(t)).not.toContain(J(inaktiv));
  });
});

describe("⑥ R2 — Sperrpause et Panne suivies", () => {
  it("signalées, routées vers leurs profils, refermables", async () => {
    const H = helfer(W);
    await H.schalter({ [CR]: "an", [ZU]: "an" });
    const s = await H.als("einsatzleiter", "select public.zwilling_ereignis_melden('sperrpause', 'schicht', 'KW50-banc-b0-d2', 'Sperrpause entfällt', null) r");
    expect(s.profile).toEqual(["einsatzleiter", "projektmanager", "fahrgemeinschaft", "unterkunft", "lnb"]);
    expect(await H.als("einsatzleiter", "select public.zwilling_ereignis_melden('ausfall', 'schicht', 'x1', 'x', null) r")).toBe("42501");   // la porte de fix1 tient
    const p = await H.als("fuhrpark", "select public.zwilling_ereignis_melden('panne', 'fahrzeug', 'banc-fz-7', 'Panne', null) r");
    expect(p.profile).toEqual(["fuhrpark", "einsatzleiter", "fahrgemeinschaft"]);
    const z = await H.q("select id, objekt_art, schwere, inhaber, geschuetzt, titel from public.zwilling_fakten where herkunft in ('sperrpause', 'panne') order by id");
    expect(z.map((x) => x.titel).sort()).toEqual(["Panne am Fahrzeug — Ersatz und Fahrt prüfen", "Sperrpause entfällt — Einsatz, Fahrt und Unterkunft prüfen"]);
    expect(z.map((x) => x.objekt_art).sort()).toEqual(["fahrzeug", "schicht"]);
    expect(z.every((x) => x.schwere === "orange" && x.geschuetzt === false)).toBe(true);
  });
});

describe("⑦ l'inverse", () => {
  it("portes fermées, liste d'hier remise, faits intacts", async () => {
    const H = helfer(W);
    await H.schalter({ [CR]: "an", [ZU]: "an", [RG]: "an" });
    const vorher = (await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    await W.exec(INV);
    expect(await H.als("chefin", "select public.zwilling_dossier_lesen() r")).toBe("42501");
    expect((await H.q("select public.zwilling_ereignis_profile('panne') p"))[0].p).toBeNull();
    for (const a of ALT) expect((await H.q("select public.zwilling_ereignis_profile($1) p", [a]))[0].p.length).toBeGreaterThan(0);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(vorher);
  });
});
