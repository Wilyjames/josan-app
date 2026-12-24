// ============================================================
//  VERNETZUNG V5 (17.12.2026) — 20261217120400_vernetzung_auftraege.sql dans le monde PGlite (toutes les migrations) :
//   ① clé AUS : chaque RPC 55000, vernetzung_tick 0 sans écrire
//   ② le serveur revérifie le niveau (vernetzung_stufe) ; un même schluessel ne crée qu'un ordre
//   ③ les passages : 2 vorschlag → verworfen ; 3 wartet_ja → Ja → faellig → ausgefuehrt → rueckgaengig ; Nein → abgelehnt ;
//      4 einspruch_frist : pas d'exécution avant le délai, tick → faellig ; Einspruch → einspruch ; états refusés (22023)
//   ④ droits (Büro seul ; tick service_role) ; garde pg_cron (aucun job sans l'extension) ; gardes t12 ; inverse (table gardée)
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const MIG = "supabase/migrations/20261217120400_vernetzung_auftraege.sql";
const INV = "supabase/rollback/20261217120400_vernetzung_auftraege_inverse.sql";
// RACCORD C1 (19.12) : migrations qui ajoutent des portes zwilling_auftrag_* sur la table et vernetzung_auftrag_schritt de
// 120400 — défaites avant son inverse, reposées après (ajout de liste, assertions inchangées). Ordre : la plus récente d'abord.
const NACHFOLGER = ["20261224015800_plaene_behalten_zwei_1224", "20261224013500_vernetzung_frist_minute_1224", "20261224007900_auftraege_lesen_einmal_1224", "20261224007700_auftraege_stapel_1224", "20261223462000_vernetzung_wer_hat_ja_gesagt", "20261223213000_zwilling_stopp_haelt", "20261223211000_zwilling_auftrag_unklar", "20261223205000_zwilling_auftrag_einmal", "20261223158000_zwilling_plafonds_1223", "20261223143000_zwilling_frist_und_altes_1223", "20261223140000_zwilling_auftrag_pflege_1223", "20261220700600_v2_ja_veraltet_1220", "20261218581000_vernetzung_rueckgaengig_reservieren"];   // la dernière posée d'abord (Z5 1223 : réserver avant d'exécuter ; K7 24.12 : toutes les migrations qui ajoutent ou réécrivent une porte)
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    if (k === "service") await db.exec("set local role service_role");
    else if (k === "anon") { await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]); await db.exec("set local role anon"); }
    else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); }
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const anlegen = (schluessel, stufe, ablauf = "D9.v5.zeuge", wer = "chefin") => als(wer, "select public.zwilling_auftrag_anlegen('zeuge.erinnern', $1, null, $2::jsonb, $3, $4) r", [ablauf, J({ tage: 3 }), stufe, schluessel]);
const geste = (f, id, extra = []) => als("chefin", `select public.zwilling_auftrag_${f}($1${extra.map((_, i) => `, $${i + 2}`).join("")}) r`, [id, ...extra]);

beforeAll(async () => {
  db = await weltAufbauen();
  // le niveau du témoin : Netz-Steuerung de l'Ablauf à 2 (→ niveau 4), une seconde à 1 (→ niveau 2)
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.v5.zeuge', 'alle', 2), ('ablauf', 'D9.v5.klein', 'alle', 1)");
  await schalter("zwilling:regler_1213", "an");   // la garde du Büro (zwilling_regler_garde) exige le Regler
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("VERNETZUNG V5 · migration 20261217120400", () => {
  it("① clé AUS : 55000 partout, tick 0 sans écrire", async () => {
    expect(await anlegen("a1", 2)).toBe("55000");
    expect(await als("chefin", "select public.zwilling_auftraege_lesen() r")).toBe("55000");
    expect(await geste("ja", "00000000-0000-0000-0000-000000000001")).toBe("55000");
    expect(await als("service", "select public.vernetzung_tick() r")).toBe(0);
    await schalter("vernetzung:ausfuehrer_1217", "an");
    expect(await anlegen("a1", 2)).toBe("55000");   // sans la maîtresse
    expect((await q("select count(*)::int n from public.zwilling_auftraege"))[0].n).toBe(0);
  });

  it("② niveau revérifié ; un schluessel = un ordre", async () => {
    await schalter("concept:vernetzung_1217", "an");
    expect(await anlegen("k-zu-hoch", 3, "D9.v5.klein")).toBe("22023");   // niveau 2 seulement
    expect(await anlegen("k-ohne", 2, "D9.v5.unbekannt")).toBe("22023");   // défaut 1
    const a = await anlegen("k-zwei", 2, "D9.v5.klein");
    expect(a).toMatchObject({ status: "vorschlag", stufe: 2, neu: true, entwurf: { tage: 3 } });
    expect(await anlegen("k-zwei", 2, "D9.v5.klein")).toMatchObject({ id: a.id, neu: false });
    expect(await anlegen("k-fuenf", 5)).toBe("22023");
    expect(await als("chefin", "select public.zwilling_auftrag_anlegen('zeuge.erinnern', 'D9.v5.zeuge', null, '{}'::jsonb, 4, 'k-frist', 0) r")).toBe("22023");
    expect(await geste("nein", a.id, ["nicht nötig"])).toMatchObject({ status: "verworfen", grund: "nicht nötig" });
  });

  it("③ niveaux 3 et 4 : Ja, exécution, Rückgängig, délai, tick, Einspruch, états refusés", async () => {
    const drei = await anlegen("k-drei", 3);
    expect(drei.status).toBe("wartet_ja");
    expect(await geste("erledigt", drei.id, [true])).toBe("22023");   // pas d'exécution avant le Ja
    expect(await geste("ja", drei.id)).toMatchObject({ status: "faellig" });
    expect(await geste("ja", drei.id)).toBe("22023");
    expect(await als("chefin", "select public.zwilling_auftrag_erledigt($1, true, '{\"gesendet\": 1}'::jsonb) r", [drei.id])).toMatchObject({ status: "ausgefuehrt", ergebnis: { gesendet: 1 } });
    expect(await geste("rueckgaengig", drei.id)).toMatchObject({ status: "rueckgaengig" });
    expect(await geste("rueckgaengig", drei.id)).toBe("22023");
    const nein = await anlegen("k-drei-nein", 3);
    expect(await geste("nein", nein.id)).toMatchObject({ status: "abgelehnt" });
    const vier = await anlegen("k-vier", 4);
    expect(vier.status).toBe("einspruch_frist");
    const bis = new Date(vier.einspruch_bis).getTime() - Date.now();
    expect(bis).toBeGreaterThan(23 * 3600e3); expect(bis).toBeLessThan(25 * 3600e3);
    expect(await als("service", "select public.vernetzung_tick() r")).toBe(0);   // délai pas passé
    expect(await geste("erledigt", vier.id, [true])).toBe("22023");
    await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where id = $1", [vier.id]);
    expect(await als("service", "select public.vernetzung_tick() r")).toBe(1);
    expect((await q("select status from public.zwilling_auftraege where id = $1", [vier.id]))[0].status).toBe("faellig");
    expect(await geste("erledigt", vier.id, [false])).toMatchObject({ status: "fehler" });
    const einspruch = await anlegen("k-vier-einspruch", 4);
    expect(await geste("nein", einspruch.id, ["Einspruch der Leitung"])).toMatchObject({ status: "einspruch" });
    await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where id = $1", [einspruch.id]);
    expect(await als("service", "select public.vernetzung_tick() r")).toBe(0);
    const l = await als("chefin", "select public.zwilling_auftraege_lesen(array['einspruch','fehler']) r");
    expect(l.map((x) => x.status).sort()).toEqual(["einspruch", "fehler"]);
  });

  it("③b 20261223462000 : un ordre dit qui a dit Ja (niveau 3 seulement), sans identifiant de compte", async () => {
    await q("update public.profiles set name = 'Chefin Banc' where id = $1", [KONTEN.chefin.sub]);
    const drei = await anlegen("k-wer", 3);
    expect(drei).toMatchObject({ entschieden_name: null, entschieden_ich: false });   // pas encore de Ja
    expect(await geste("ja", drei.id)).toMatchObject({ status: "faellig", entschieden_name: "Chefin Banc", entschieden_ich: true });
    const sicht = async (k, id) => (await als(k, "select public.zwilling_auftraege_lesen(null) r")).find((x) => x.id === id);
    expect(await sicht("chefin", drei.id)).toMatchObject({ entschieden_name: "Chefin Banc", entschieden_ich: true });
    const fremd = await sicht("master", drei.id);
    expect(fremd).toMatchObject({ entschieden_name: "Chefin Banc", entschieden_ich: false });   // un autre compte : le nom, pas « ich »
    expect(J(fremd)).not.toContain(KONTEN.chefin.sub);
    await q("update public.profiles set name = '  ', email = 'anna.beispiel@example.invalid' where id = $1", [KONTEN.chefin.sub]);
    expect(await sicht("master", drei.id)).toMatchObject({ entschieden_name: "Anna Beispiel", entschieden_ich: false });   // compte sans nom : tiré de l'adresse, jamais l'adresse
    await q("update public.profiles set name = 'Chefin Banc' where id = $1", [KONTEN.chefin.sub]);
    const vier = await anlegen("k-wer-vier", 4);
    await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where id = $1", [vier.id]);
    expect(await als("service", "select public.vernetzung_tick() r")).toBe(1);
    expect(await sicht("chefin", vier.id)).toMatchObject({ status: "faellig", entschieden_name: null, entschieden_ich: false });   // le délai n'est pas une personne
    for (const r of ["anon", "authenticated"]) expect((await q("select has_function_privilege($1, 'public.vernetzung_auftrag_zeile(public.zwilling_auftraege)', 'execute') h", [r]))[0].h).toBe(false);
    await db.exec(lies("supabase/rollback/20261224007900_auftraege_lesen_einmal_1224_inverse.sql"));   // bâtie dessus : elle se défait d'abord
    await db.exec(lies("supabase/rollback/20261223462000_vernetzung_wer_hat_ja_gesagt_inverse.sql"));
    expect(await sicht("chefin", drei.id)).not.toHaveProperty("entschieden_name");
    await db.exec(lies("supabase/migrations/20261223462000_vernetzung_wer_hat_ja_gesagt.sql"));
    await db.exec(lies("supabase/migrations/20261224007900_auftraege_lesen_einmal_1224.sql"));
    await geste("erledigt", drei.id, [true]); await geste("erledigt", vier.id, [true]);
  });

  it("④ droits, pg_cron sous garde, gardes t12, inverse", async () => {
    expect(await anlegen("k-anon", 2, "D9.v5.klein", "anon")).toBe("42501");
    expect(await anlegen("k-ohne-profil", 2, "D9.v5.klein", "inaktiv")).toBe("42501");
    expect(await als("chefin", "select public.vernetzung_tick() r")).toBe("42501");
    for (const r of ["anon", "authenticated"]) expect((await q("select has_table_privilege($1, 'public.zwilling_auftraege', 'select') h", [r]))[0].h).toBe(false);
    expect((await q("select count(*)::int n from pg_extension where extname = 'pg_cron'"))[0].n).toBe(0);   // PGlite : la garde n'a rien posé
    const t = lies(MIG);
    expect(t).toContain("perform cron.schedule('vernetzung-tick', '*/15 * * * *', 'select public.vernetzung_tick()')");
    const lus = new Set([...t.matchAll(/\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'/g)].map((m) => m[1]));
    expect([...lus].sort()).toEqual(["concept:vernetzung_1217", "vernetzung:ausfuehrer_1217"]);
    const etat = JSON.parse(lies("docs/schalter/ETAT-CIBLE.json")).eintraege;
    for (const k of lus) expect(etat.some((e) => e.cle === k && e.prod == null), k).toBe(true);
    expect(/\bdelete\s+from\b|\bdrop\s+table\b/i.test(t.replace(/--.*$/gm, "") + lies(INV).replace(/--.*$/gm, ""))).toBe(false);
    const n = (await q("select count(*)::int n from public.zwilling_auftraege"))[0].n;
    for (const f of NACHFOLGER) await db.exec(lies(`supabase/rollback/${f}_inverse.sql`));   // RACCORD C1 (19.12) : les migrations bâties SUR 120400 se défont d'abord (ordre inverse)
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname like 'zwilling_auftrag%' or proname in ('vernetzung_tick', 'vernetzung_ausfuehrer_an')"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.zwilling_auftraege"))[0].n).toBe(n);
    await db.exec(lies(MIG));
    for (const f of [...NACHFOLGER].reverse()) await db.exec(lies(`supabase/migrations/${f}.sql`));   // puis se reposent
    expect(await als("service", "select public.vernetzung_tick() r")).toBe(0);
  });
});
