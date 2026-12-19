// ENQUÊTE CRON (V2-TERRAIN, 18.12.2026) — les 5 émetteurs de signalPlan.js « sans cron.job en prod ».
// Ce banc fige le constat (docs/plan-1217/v2-cron/enquete-5-emetteurs.md) : chacun est déjà mené par un job
// présent en prod (waechter-uhr ou netz-vorschlaege). Un cron de rattrapage les ferait tourner DEUX fois.
// Lecture seule des migrations et des sources ; aucune base, aucun réseau.
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";

const RACINE = path.resolve(__dirname, "../../../..");
const MIG = path.join(RACINE, "supabase/migrations");
const DATEIEN = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
const lesen = (f) => fs.readFileSync(path.join(MIG, f), "utf8");

// Le DERNIER corps posé d'une fonction (l'ordre des migrations = l'ordre des fichiers).
function letzterKoerper(name) {
  const re = new RegExp(`create or replace function public\\.${name}\\s*\\(`, "i");
  const f = DATEIEN.filter((d) => re.test(lesen(d))).pop();
  expect(f, name).toBeTruthy();
  const t = lesen(f);
  const ab = t.search(re);
  const ende = t.indexOf("$$;", t.indexOf("$$", ab) + 2);
  return { datei: f, koerper: t.slice(ab, ende) };
}
const geplant = (job) => DATEIEN.filter((d) => lesen(d).includes(`cron.schedule('${job}'`) || lesen(d).includes(`cron.schedule(\n    '${job}'`));

describe("cron-emetteurs-1218 : les 5 émetteurs ont déjà un chemin serveur", () => {
  const uhr = letzterKoerper("waechter_uhr_ticken");

  it("waechter-uhr : le dernier tick appelle dokumente_ablauf_pruefen, erinnerungen_verarbeiten, aufgabe_eskalation_fuehren", () => {
    expect(uhr.datei).toBe("20261130194100_material_rueckgabe_server.sql");
    expect(uhr.koerper).toContain("select public.dokumente_ablauf_pruefen()");
    expect(uhr.koerper).toContain("select public.erinnerungen_verarbeiten()");
    expect(uhr.koerper).toContain("select public.aufgabe_eskalation_fuehren(now())");
    expect(uhr.koerper).toMatch(/if not u\.aktiv then/);
  });

  it("waechter-uhr est allumée (aktiv = true) par une migration, et planifiée", () => {
    expect(lesen("20261120233000_l3_waechter_uhr_aktiv.sql")).toMatch(/update public\.waechter_uhr[\s\S]*aktiv\s*=\s*true/);
    expect(DATEIEN.some((d) => /cron\.schedule\(\s*'waechter-uhr'/.test(lesen(d)))).toBe(true);
  });

  it("dokumente-ablauf et erinnerungen-verarbeiten : planifiés seulement si pg_cron existait déjà (juillet), jamais rattrapés", () => {
    for (const [job, datei] of [["dokumente-ablauf", "20260718400000"], ["erinnerungen-verarbeiten", "20260717100002"]]) {
      const alle = DATEIEN.filter((d) => new RegExp(`cron\\.schedule\\(\\s*'${job}'`).test(lesen(d)));
      expect(alle.length, job).toBe(1);
      expect(alle[0].startsWith(datei), job).toBe(true);
      expect(lesen(alle[0])).toMatch(/pg_extension[\s\S]*pg_cron/);
    }
  });

  it("l7-aufgabe-eskalation, autopilot-verw-nk-fristen, autopilot-res-psa : des noms de source, jamais des jobs", () => {
    for (const job of ["l7-aufgabe-eskalation", "autopilot-verw-nk-fristen", "autopilot-res-psa"]) {
      expect(DATEIEN.some((d) => new RegExp(`cron\\.schedule\\(\\s*'${job}'`).test(lesen(d))), job).toBe(false);
    }
    expect(geplant("l7-aufgabe-eskalation")).toEqual([]);
  });

  it("nk-fristen : lu par le groupe « regel » du Netz (tagesbericht_netz_ereignisse_regel)", () => {
    const r = letzterKoerper("tagesbericht_netz_ereignisse_regel");
    expect(r.koerper).toContain("public.verw_nk_offene_schritte(timestamptz)");
    expect(r.koerper).toContain("select public.verw_nk_offene_schritte(now())");
  });

  it("res-psa : groupe « psa » du Netz, appelé par l'edge function netz-vorschlaege", () => {
    letzterKoerper("tagesbericht_netz_ereignisse_psa");
    const ts = fs.readFileSync(path.join(RACINE, "supabase/functions/netz-vorschlaege/index.ts"), "utf8");
    expect(ts).toContain("resPsaGruppen(");
    expect(ts).toContain("sb.rpc(`tagesbericht_netz_ereignisse_${gruppe}`)");
    const draht = fs.readFileSync(path.join(RACINE, "src/lib/zwilling/drahtResPsa1214.js"), "utf8");
    expect(draht).toMatch(/NETZ_EREIGNIS_GRUPPE_RES_PSA = "psa"/);
    // Job posé à la main (pas par migration) : la consigne est dans l'en-tête de l'edge function ; prod l'a (ist-prod.json, champ cron).
    expect(ts).toContain("select cron.schedule('netz-vorschlaege', '*/15 * * * *', $$select public.tagesbericht_netz_ticken()$$);");
  });
});
