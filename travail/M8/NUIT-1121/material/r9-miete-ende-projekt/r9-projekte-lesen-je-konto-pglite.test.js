// NUIT 21.11.2026 · M8.material — R9, réserve A de la clé material:miete_ende_projekt_abschluss.
// CONSTAT, pas correctif : le compte Material lit-il la source des projets par le chemin de prod
// (lies_zeile.projekte = ein → statistik_kv_eintraege, politique …_lesen : quelle = any(kv_spiegel_lesbare_quellen)) ?
// Monde PGlite complet : toutes les migrations, droits de rôle de PRODUCTION, carte read_from complète.
import { describe, it, expect, beforeAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const PROJEKTE = [
  { id: "p1", pnr: "P-100", titel: "Muster-Projekt", baustellen: ["Baustelle Nord"], archiviert: true, archiviertAm: "2026-11-05T09:00:00+01:00" },
  { id: "p2", pnr: "P-101", titel: "Zweites Projekt", baustellen: ["Baustelle Süd"], archiviert: false },
];
const KONTEN = ["ma", "material", "projektmanager", "statistiker", "master", "einsatzleiter", "teamleiter", "fuhrpark", "lohn", "verwaltung", "qm", "lnb", "kraftstoff", "unterkunft", "fahrgemeinschaft", "chefin"];
const bild = {};
let db;
beforeAll(async () => {
  db = await basisAufbauen();
  await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:projekte', $1, 1, now()) on conflict (key) do update set value = excluded.value", [JSON.stringify(PROJEKTE)]);
  await db.exec("set session_replication_role = replica");
  for (const p of PROJEKTE)
    await db.query("insert into public.statistik_kv_eintraege (quelle, teil, eintrag_id, daten, kv_version) values ('state:projekte', '', $1, $2, 1) on conflict do nothing", [p.id, JSON.stringify(p)]);
  await db.exec("set session_replication_role = origin");
  const cles = (await db.query("select coalesce(jsonb_object_agg(m.muster, 'an'), '{}'::jsonb) v from public.app_state_lese_rest m")).rows[0].v;
  await db.query("insert into public.app_config (key, value) values ('read_from', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify(process.env.R9_KARTE   // la carte de PROD relevée au bus (lecture seule), plus la clé à l'essai
      ? { ...JSON.parse((await import("node:fs")).readFileSync(process.env.R9_KARTE, "utf8")), "material:miete_ende_projekt_abschluss": "an" }
      : { ...cles, "app_state.lesbar_ohne_else": "ein", "lies_zeile.projekte": "ein", "material:miete_ende_projekt_abschluss": "an" })]);
  for (const k of KONTEN) bild[k] = await als(db, k, async () => ({
    lesbar: (await db.query("select public.app_state_lesbar('state:projekte') v")).rows[0].v,
    kv: (await db.query("select 1 from public.app_state where key = 'state:projekte'")).rows.length,
    zeilen: (await db.query("select 1 from public.statistik_kv_eintraege where quelle = 'state:projekte'")).rows.length,
  }));
  if (process.env.R9_OUT) (await import("node:fs")).writeFileSync(process.env.R9_OUT, JSON.stringify(bild, null, 1));
}, 300000);

describe("R9 · qui lit la source des projets (chemin de prod, RLS par compte)", () => {
  it("le monde est monté : le service voit 2 lignes dans le miroir", async () => {
    expect((await db.query("select 1 from public.statistik_kv_eintraege where quelle = 'state:projekte'")).rows).toHaveLength(2);
  });
  it("le constat est écrit (voir la ligne R9-PROJEKTE-LESEN)", () => {
    expect(Object.keys(bild)).toHaveLength(KONTEN.length);
    for (const k of KONTEN) expect(bild[k].zeilen === 0 || bild[k].zeilen === 2, k).toBe(true);
  });
});
