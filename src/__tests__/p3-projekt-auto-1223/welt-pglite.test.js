// P3 (23.12.2026) — le monde entier (toutes les migrations) : l'ordre des projets passe par les vraies portes, du départ au retour. Comptes de banc.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { auftragAusfuehren } from "../../lib/vernetzung/ausfuehren.js";
import { gesteRegistrieren } from "../../lib/vernetzung/gesten.js";
import { wirkungKarteSetzen } from "../../lib/vernetzung/lauf.js";
import { vernetzungLeserKarteSetzen } from "../../lib/vernetzung/leser.js";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
const N = "projekte.ablauf.nachtragKreislauf"; let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || $1::jsonb", [JSON.stringify(o)]);
const als = async (s, p) => { await db.exec("begin"); try {
  await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]); await db.exec("set local role authenticated");
  const r = (await q(s, p))[0].r; await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); return e.code; } };
const anlegen = (stufe, k) => als(`select public.zwilling_auftrag_anlegen('g', '${N}', 'projekte.mehrleistungAlsNachtrag', '{"mehrleistungId":"m1"}'::jsonb, $1, $2) r`, [stufe, k]);
beforeAll(async () => { db = await weltAufbauen(); }, 1_800_000);
afterAll(async () => { wirkungKarteSetzen(null); vernetzungLeserKarteSetzen(null); if (db) await db.close(); });
describe("P3 · monde entier", () => {
  it("domaine AUS : 55000 ; AN : niveau 4 accordé, un seul des deux postes exécute (réservation 20261223205000), reprise après une réponse perdue, défait", async () => {
    await schalter({ "zwilling:regler_1213": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:kette_1217": "an", "vernetzung:auto_max_1217": "an", "planspiel:eingestellt_real_1221": "an" });
    expect(await anlegen(4, "p3-1")).toBe("55000");
    await schalter({ "vernetzung:wirkung_projekte_1217": "an" });
    // 24.12 : sans ligne propre, un Ablauf des projets vaut 1 au serveur, quel que soit le global → l'app ne demande rien (lauf.js#anfrageQuellen, stufe-ohne-zeile-1224) ; après 422000 : 3, accordé
    const L = "projekte.ablauf.nachtragBeantragen", los = (k) => als(`select public.zwilling_auftrag_anlegen('los', '${L}', 'projekte.nachtragAusLosBeantragen', '{}'::jsonb, 3, $1) r`, [k]);
    const niveau = async (a, d) => (await q("select public.vernetzung_stufe($1, null, null, $2, null, 0) r", [a, d]))[0].r;
    await q("delete from public.zwilling_ablauf_stufe where ablauf_id = $1", [L]);
    expect(await niveau(L, "projekte")).toMatchObject({ wirksam: 1, quelle: "standard" }); expect(await los("los-0")).toBe("22023");
    await db.exec((await import("node:fs")).readFileSync("supabase/migrations/20261223422000_projekte_auto_los_stufe.sql", "utf8"));
    expect(await niveau(L, "projekte")).toMatchObject({ wirksam: 3, quelle: "ablauf" }); expect(await los("los-1")).toMatchObject({ status: "wartet_ja", stufe: 3 });
    await db.exec((await import("node:fs")).readFileSync("supabase/migrations/20261223421000_projekte_auto_stufen.sql", "utf8"));   // clé AUTO-MAX AN seulement maintenant : la migration rejouée écrit
    expect((await q("select public.vernetzung_stufe($1, null, null, 'projekte', null, 0) r", [N]))[0].r).toMatchObject({ wirksam: 4 });
    const a = await anlegen(4, "p3-1"); expect(a).toMatchObject({ status: "einspruch_frist", stufe: 4 }); expect(await anlegen(4, "p3-1")).toMatchObject({ id: a.id, neu: false });
    await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where id = $1", [a.id]); await q("select public.vernetzung_tick()");
    wirkungKarteSetzen(() => true); vernetzungLeserKarteSetzen(() => true);
    let n = 0; gesteRegistrieren({ id: "g", text: "t", entwurf: () => ({}), ausfuehren: async () => { n += 1; return { id: "x" }; }, rueckgaengig: async () => {}, reservieren: true, wiederholbar: true });
    const w = async (sql, p) => { const r = await als(sql, p); return typeof r === "string" ? { fehler: true, code: r } : r; }; let kette = Promise.resolve(); const nach = (f) => (kette = kette.then(f, f));
    let stumm = true;
    const porten = { reservieren: ({ p_id }) => nach(() => w("select public.zwilling_auftrag_einmal_reservieren($1) r", [p_id])),
      abschliessen: (x) => (stumm ? Promise.resolve({ fehler: true, code: "" }) : nach(() => w("select public.zwilling_auftrag_einmal_abschliessen($1, $2, $3, $4) r", [x.p_id, x.p_marke, x.p_ok, x.p_ergebnis]))), erledigt: async () => { throw new Error("alte Tür"); } };
    const auf = { ...a, status: "faellig", geste: "g" };
    expect((await Promise.all([auftragAusfuehren(auf, {}, porten), auftragAusfuehren(auf, {}, porten)])).map((r) => r.grund).sort()).toEqual(["laeuft", "server"]); expect(n).toBe(1);
    await q("update public.zwilling_auftraege set reserviert_bis = now() - interval '1 second' where id = $1", [a.id]); stumm = false;
    expect(await auftragAusfuehren(auf, {}, porten)).toMatchObject({ lief: true, status: "ausgefuehrt" }); expect(n).toBe(2);
    expect(await auftragAusfuehren(auf, {}, porten)).toMatchObject({ lief: false, grund: "schon" });
    expect(await als("select public.zwilling_auftrag_rueckgaengig($1) r", [a.id])).toMatchObject({ status: "rueckgaengig" });
  }, 60000);
});
