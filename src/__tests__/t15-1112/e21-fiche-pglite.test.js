// ============================================================
//  M2.t-urgent · T15 (12.11.2026) — LA FICHE EIN DE LA PORTE e21
//  (docs/schalter/c15-e21-entscheiden.md) JOUÉE TELLE QU'ÉCRITE.
//  La porte existe (20261031160600) ; la fiche manquait. Ce banc lit les blocs
//  SQL de la fiche et les joue sur la base complète :
//   ① le comptage « verlieren » (lecture seule) = le verdict de authorize()
//     profil par profil, pour les six droits ;
//   ② « Basculer » de la fiche → par REST, un profil SANS sonder.antrag_urlaub
//     qui décide un Urlaubsantrag existant : 42501 ; AVEC le droit : écrit ;
//     « Woche abrechnen » sans sonder.woche_abrechnen : 42501 ;
//   ③ « Retour » de la fiche → la même écriture passe, comme aujourd'hui.
//  ROUGE AVANT : sans la fiche (elle n'existait pas) ① ② ③ sont rouges.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { r32Base, PROFILE } from "../w4/_r32.js";
import { U } from "../w4/_ma-schreiben.js";

const FICHE = "docs/schalter/c15-e21-entscheiden.md";
const RECHTE = ["antraege.vorschuss_entscheiden", "sonder.antrag_krank", "sonder.antrag_sonstige", "sonder.antrag_tausch",
  "sonder.antrag_urlaub", "sonder.woche_abrechnen"];
const ficheText = () => (fs.existsSync(FICHE) ? fs.readFileSync(FICHE, "utf8") : "");
/** Le premier bloc ```sql qui suit le titre `## <titre>`. */
function block(titre) {
  const t = ficheText();
  const i = t.indexOf(`## ${titre}`);
  if (i < 0) return null;
  const m = t.slice(i).match(/```sql\n([\s\S]*?)```/);
  return m ? m[1] : null;
}

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(id, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const ANTRAEGE = [{ id: "t15a", typ: "urlaub", name: "Test Person", status: "beantragt" }];
const setzen = (key, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(v)]);
const entscheiden = (id) => als(id, () => db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:antraege'",
  [JSON.stringify([{ ...ANTRAEGE[0], status: "genehmigt" }])]));

beforeAll(async () => {
  db = await r32Base();
}, 300000);
afterAll(async () => { if (db) await db.close(); });

/** Un profil Dispo de la base avec / sans le droit (verdict de authorize, pas un nom de rôle)
 *  qui LIT et peut ÉCRIRE la clé (sinon la RLS refuse déjà, sans la porte : 0 ligne). */
async function profilMit(recht, hat, key) {
  for (const d of PROFILE) {
    const [r] = await als(U[d], async () => q(`select public.authorize($1) a, public.app_state_schreibbar($2) s,
      (select count(*)::int from public.app_state where key = $2) n`, [recht, key]));
    if (r.a === hat && r.s && r.n === 1) return d;
  }
  return null;
}

/** Retire `recht` aux rôles d'un profil qui écrit `key` et qui garde un voisin AVEC le droit. */
async function rechtNehmen(recht, key) {
  const schreiber = [];
  for (const d of PROFILE) {
    const [r] = await als(U[d], async () => q(`select public.authorize($1) a, public.app_state_schreibbar($2) s,
      (select count(*)::int from public.app_state where key = $2) n`, [recht, key]));
    if (r.a && r.s && r.n === 1) schreiber.push(d);
  }
  for (const d of schreiber) {
    const rollen = (await q("select public.rollen_von($1) r", [U[d]]))[0].r;
    const bleibt = [];
    for (const x of schreiber) if (x !== d && !(await q("select public.rollen_von($1) r", [U[x]]))[0].r.some((y) => rollen.includes(y))) bleibt.push(x);
    if (!bleibt.length) continue;
    await q("delete from public.role_permissions where permission = $1 and rolle::text = any ($2)", [recht, rollen]);
    return d;
  }
  return null;
}

describe("① le comptage de la fiche", () => {
  it("existe, se joue en lecture seule et compte comme authorize()", async () => {
    const sql = block("Avant de basculer (lecture seule, à faire par A sur la base)");
    expect(sql, `${FICHE} : bloc « Avant de basculer » absent`).toBeTruthy();
    expect(sql).not.toMatch(/\b(update|insert|delete|alter|drop|truncate)\b/i);
    const zeilen = await q(sql);
    expect(zeilen.map((z) => z.recht)).toEqual(RECHTE);
    const dispo = (await q("select p.id, p.drole from public.profiles p where p.aktiv is not false and p.drole in (select drole from public.app_state_dispo_profil)"));
    for (const z of zeilen) {
      let verlieren = 0;
      for (const p of dispo) if (!(await als(p.id, async () => (await q("select public.authorize($1) a", [z.recht]))[0].a))) verlieren++;
      expect(Number(z.verlieren), z.recht).toBe(verlieren);
      expect(Number(z.dispo_aktiv)).toBe(dispo.length);
    }
  });
});

describe("② « Basculer » de la fiche : le REST sans droit est refusé", () => {
  beforeAll(async () => {
    const sql = block("Basculer");
    if (sql) await db.exec(sql);
  });
  it("décider un Urlaubsantrag sans sonder.antrag_urlaub → 42501 ; avec → écrit", async () => {
    expect(block("Basculer"), `${FICHE} : bloc « Basculer » absent`).toBeTruthy();
    await setzen("state:antraege", ANTRAEGE);
    // Le Rechte-Editor retire le droit à UN profil qui écrit la clé (base de test seulement).
    const ohne = await profilMit("sonder.antrag_urlaub", false, "state:antraege") || await rechtNehmen("sonder.antrag_urlaub", "state:antraege");
    const mit = await profilMit("sonder.antrag_urlaub", true, "state:antraege");
    expect(ohne && mit, `la base doit avoir un profil de chaque sorte (${ohne}, ${mit})`).toBeTruthy();
    const e = await fehler(entscheiden(U[ohne]));
    expect(e && e.code, `${ohne} sans le droit`).toBe("42501");
    expect(JSON.parse((await q("select value from public.app_state where key = 'state:antraege'"))[0].value)[0].status).toBe("beantragt");
    expect(await fehler(entscheiden(U[mit])), `${mit} avec le droit`).toBeNull();
    expect(JSON.parse((await q("select value from public.app_state where key = 'state:antraege'"))[0].value)[0].status).toBe("genehmigt");
  });
  it("« Woche abrechnen » sans sonder.woche_abrechnen → 42501", async () => {
    await setzen("state:abschluss", { KW44: { abgerechnet: false } });
    const ohne = await profilMit("sonder.woche_abrechnen", false, "state:abschluss") || await rechtNehmen("sonder.woche_abrechnen", "state:abschluss");
    expect(ohne, "un profil qui écrit state:abschluss sans le droit").toBeTruthy();
    const e = await fehler(als(U[ohne], () => db.query("update public.app_state set value = $1 where key = 'state:abschluss'",
      [JSON.stringify({ KW44: { abgerechnet: true } })])));
    expect(e && e.code, `${ohne} sans le droit`).toBe("42501");
  });
});

describe("③ « Retour » de la fiche : comme aujourd'hui", () => {
  it("la porte AUS : la décision sans droit repasse", async () => {
    const sql = block("Retour");
    expect(sql, `${FICHE} : bloc « Retour » absent`).toBeTruthy();
    await db.exec(sql);
    await setzen("state:antraege", ANTRAEGE);
    const ohne = await profilMit("sonder.antrag_urlaub", false, "state:antraege");
    expect(await fehler(entscheiden(U[ohne])), `${ohne} : AUS, comme aujourd'hui`).toBeNull();
    expect(JSON.parse((await q("select value from public.app_state where key = 'state:antraege'"))[0].value)[0].status).toBe("genehmigt");
    expect((await q("select scharf from public.app_state_c15_schalter where tuer = 'e21'"))[0].scharf).toBe(false);
  });
});
