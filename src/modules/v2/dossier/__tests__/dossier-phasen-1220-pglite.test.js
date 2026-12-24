// ============================================================
//  n°105 · LOT 13 · concept:v2_dossier_phasen_1220 (compte 3, 20.12.2026) — LA MIGRATION ÉCRITE (jamais posée par le lot), jouée
//  sous un vrai Postgres (PGlite, toutes les migrations du dépôt, puis le fichier du besoin) :
//   ① clés absentes → 55000 ; ② flèche permise → une note (wer = auth.uid()) ; flèche hors schéma → 22023 ; p_von incompatible
//   → PT409 ; ③ lecture { id: [{ phase, am }] } sans « wer » ; ④ Mitarbeiter / anon → 42501 ; table fermée ; la table des
//   dossiers et ses RPC inchangés ; ⑤ inverse puis re-aller.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const B = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
const ALLER = fs.readFileSync(path.join(B, "concept-v2-dossier-phasen-1220.sql"), "utf8");
const INVERSE = fs.readFileSync(path.join(B, "concept-v2-dossier-phasen-1220_inverse.sql"), "utf8");
// 20261224001900 : la première note est vérifiée aussi (avant : NULL laissait passer toute flèche)
const ERSTE = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261224001900_dossier_phase_erste_note_1224.sql"), "utf8");
const ID = "ent-00000000000000a1";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const notieren = (wer, von, nach, id = ID) => als(W, wer, () => W.query("select public.zwilling_entscheidung_phase_notieren($1, $2, $3) r", [id, von, nach]));
const lesen = (wer, ids = [ID]) => als(W, wer, async () => (await W.query("select public.zwilling_entscheidung_phasen_lesen($1::text[]) r", [ids])).rows[0].r);
let DEFS;
const defs = async () => (await q(`select p.proname, pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname like 'zwilling_entscheidung%' order by 1, 2`));
const fremde = (l) => l.filter((d) => !["zwilling_entscheidung_phase_notieren", "zwilling_entscheidung_phasen_lesen"].includes(d.proname));   // rangées dans supabase/ : le monde les a déjà

beforeAll(async () => {
  W = await weltAufbauen();
  // le bureau agit sous la clé du Regler (zwilling:regler_1213), allumée en production : sans elle, ses portes refusent 55000 avant tout le reste
  await schalter({ "zwilling:regler_1213": "an" });
  await q("insert into public.zwilling_entscheidungen (id, objekt, phase) values ($1, 'Baustelle B-7', 'gespeichert')", [ID]);
  DEFS = await defs();
  await W.exec(ALLER); await W.exec(ERSTE);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① clés", () => {
  it("sans concept:v2_dossier_1218 ou sans la clé du lot : 55000", async () => {
    expect(await code(notieren("chefin", "variante_gespeichert", "vorgeschlagen"))).toBe("55000");
    await schalter({ "concept:v2_dossier_1218": "an" });
    expect(await code(notieren("chefin", "variante_gespeichert", "vorgeschlagen"))).toBe("55000");
    await schalter({ "concept:v2_dossier_phasen_1220": "an" });
  });
});

describe("② notes", () => {
  it("flèche permise → une note, wer = le compte ; hors schéma → 22023 ; p_von incompatible → PT409", async () => {
    expect(await code(notieren("chefin", "variante_gespeichert", "genehmigt"))).toBe("22023");
    expect(await code(notieren("chefin", "ausgefuehrt", "geprueft"))).toBe("PT409");   // dossier « gespeichert » : ne peut pas être exécuté
    expect(await code(notieren("chefin", "variante_gespeichert", "vorgeschlagen", "ent-ffffffffffffffff"))).toBe("22023");
    const r = await notieren("chefin", "variante_gespeichert", "vorgeschlagen");
    expect(r.rows[0].r).toMatchObject({ id: ID, phase: "vorgeschlagen" });
    expect(await code(notieren("chefin", "vorgeschlagen", "genehmigt"))).toBe("ok");
    const z = await q("select von, nach, wer from public.zwilling_entscheidung_phasen order by id");
    expect(z).toEqual([{ von: "variante_gespeichert", nach: "vorgeschlagen", wer: KONTEN.chefin.sub }, { von: "vorgeschlagen", nach: "genehmigt", wer: KONTEN.chefin.sub }]);
  });
});

describe("③ lecture", () => {
  it("{ id: [{ phase, am }] } sans « wer » ; > 200 ids → 22023", async () => {
    const r = await lesen("chefin");
    expect(r[ID].map((x) => x.phase)).toEqual(["vorgeschlagen", "genehmigt"]);
    for (const x of r[ID]) expect(Object.keys(x).sort()).toEqual(["am", "phase"]);
    expect(await code(lesen("chefin", Array.from({ length: 201 }, (_, i) => `ent-${String(i).padStart(16, "0")}`)))).toBe("22023");
  });
});

describe("④ droits, rien d'autre ne bouge", () => {
  it("Mitarbeiter et anon : 42501 ; table fermée ; RPC des dossiers inchangés", async () => {
    expect(await code(notieren("ma", "genehmigt", "in_ausfuehrung"))).toBe("42501");
    expect(await code(als(W, "anon", () => W.query("select public.zwilling_entscheidung_phasen_lesen(array[$1])", [ID])))).toBe("42501");
    expect(await code(als(W, "chefin", () => W.query("select * from public.zwilling_entscheidung_phasen")))).toBe("42501");
    expect(fremde(DEFS).length).toBeGreaterThan(0);
    expect(fremde(await defs())).toEqual(fremde(DEFS));
    expect((await q("select phase from public.zwilling_entscheidungen where id = $1", [ID]))[0].phase).toBe("gespeichert");
  });
});

describe("20261224001900 : la première note", () => {
  it("ROUGE avant : le texte d'hier accepte « ausgefuehrt → geprueft » sur un dossier gespeichert sans note ; retour exact ; rejouable", async () => {
    const zurueck = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261224001900_dossier_phase_erste_note_1224_inverse.sql"), "utf8"), N2 = "ent-00000000000000a2";
    const text = async () => (await q("select md5(replace(pg_get_functiondef(oid), chr(13), '')) d, proacl::text a from pg_proc where proname = 'zwilling_entscheidung_phase_notieren'"))[0], neu = await text();
    await q("insert into public.zwilling_entscheidungen (id, objekt, phase) values ($1, 'Baustelle B-8', 'gespeichert')", [N2]);
    expect(await code(notieren("chefin", "ausgefuehrt", "geprueft", N2))).toBe("PT409");
    await W.exec(zurueck); expect(await text()).toEqual({ d: "91d9d6305d0489d5c4328d950ff0188e", a: neu.a });   // l'empreinte lue en production le 24.12.
    expect(await code(notieren("chefin", "ausgefuehrt", "geprueft", N2))).toBe("ok");
    await W.exec(ERSTE); await W.exec(ERSTE); expect(await text()).toEqual(neu);
    expect(await code(notieren("chefin", "geprueft", "abgeschlossen", N2))).toBe("ok");   // une note déjà écrite reste le départ
  });
});

describe("⑤ inverse, re-aller", () => {
  it("inverse : plus de journal ni de RPC ; re-aller : vide", async () => {
    await W.exec(INVERSE);
    expect(await q("select to_regclass('public.zwilling_entscheidung_phasen') t")).toEqual([{ t: null }]);
    expect(await defs()).toEqual(fremde(DEFS));
    await W.exec(ALLER); await W.exec(ERSTE);
    expect(await lesen("chefin")).toEqual({});
  });
});
