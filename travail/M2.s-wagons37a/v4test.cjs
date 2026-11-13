const fs=require("fs");let t=fs.readFileSync(process.argv[2],"utf8");
const must=(a,b)=>{ if(!t.includes(a)) throw new Error("absent: "+a.slice(0,70)); t=t.replace(a,b); };
must(`// M2.chef-serveur-2 · 12.11.2026 — banc de 20261112431500 (FUITE DES PERMIS :`,
`// v4 (M2.s-wagons37a, 13.11.2026) : banc repris de la v3 20261112431500 ; la migration testée est la v4
//   (MIGRATION_V4 ci-dessous) : droits AMORCÉS par 13 lignes, plus aucune règle par nom de rôle (⑧).
// M2.chef-serveur-2 · 12.11.2026 — banc de 20261112431500 (FUITE DES PERMIS :`);
must(`import { weltAufbauen, als } from "../audit-droits/_welt.js";`,
`import { weltAufbauen, als } from "../audit-droits/_welt.js";
import fs from "node:fs";
import path from "node:path";
// v4 : la migration (numéro provisoire jusqu'au OUI d'A.mig) ; son amorçage ① est rejoué après _welt.
const MIGRATION_V4 = fs.readdirSync(path.resolve("supabase/migrations")).filter((f) => /_m2_fuhrpark_fuehrerschein_tl_el_v4\\.sql$/.test(f));
const AMORCE = (() => {
  const s = fs.readFileSync(path.resolve("supabase/migrations", MIGRATION_V4[0]), "utf8");
  const a = s.indexOf("insert into public.role_permissions (rolle, permission) values"), b = s.indexOf("-- fin de l'amorçage ①");
  return a >= 0 && b > a ? s.slice(a, b) : null;
})();`);
must("    // _welt remplace role_permissions APRÈS les migrations ; sans la migration, la fonction manque (banc rouge essai par essai)\n    await q(`select public.fuhrpark_fs_rechte_ergaenzen()`).catch(() => null);",
 "    // _welt remplace role_permissions APRÈS les migrations : l'amorçage ① de la v4 (donnée) est rejoué tel quel\n    if (AMORCE) await db.exec(AMORCE);");
must(`    const aufrufe = ["fuhrpark_fs_an()", "fuhrpark_fs_rechte_ergaenzen()", "fuhrpark_fs_kostenfelder()",`,
     `    const aufrufe = ["fuhrpark_fs_an()", "fuhrpark_fs_kostenfelder()",`);
must(`  it("⑦ droits des fonctions : anwenden, rechte_ergaenzen, garde, sicht hors de portée des sessions ; voll, kosten, planung pour authenticated", async () => {
    const zu = ["fuhrpark_fs_anwenden()", "fuhrpark_fs_rechte_ergaenzen()", "fuhrpark_fs_kostenfelder()", "app_state_fuhrpark_garde(jsonb, jsonb)", "app_state_fuhrpark_dispo_sicht(jsonb)"];`,
`  it("⑦ droits des fonctions : anwenden, garde, sicht hors de portée des sessions ; voll, kosten, planung pour authenticated", async () => {
    const zu = ["fuhrpark_fs_anwenden()", "fuhrpark_fs_kostenfelder()", "app_state_fuhrpark_garde(jsonb, jsonb)", "app_state_fuhrpark_dispo_sicht(jsonb)"];`);
// nouveaux essais, avant la fin du describe
const fin = t.lastIndexOf("});");
t = t.slice(0, fin) + `
  it("⑧ v4 : la migration est unique, son amorçage = les 13 lignes de la fiche, et fuhrpark_fs_rechte_ergaenzen (v3) n'existe pas", async () => {
    expect(MIGRATION_V4.length).toBe(1);
    expect(AMORCE).not.toBe(null);
    const r = await q(\`select rolle::text r, permission p from public.role_permissions where permission in ('fuhrpark.voll_lesen', 'fuhrpark.kosten_lesen') order by 2, 1\`);
    expect(r.length).toBe(13);
    expect(r.filter((x) => x.p === "fuhrpark.kosten_lesen").map((x) => x.r)).toEqual(["administrator", "geschaeftsfuehrung", "projektmanager", "qualitaetsmanagement", "statistiker"]);
    expect((await q(\`select count(*)::int n from pg_proc where proname = 'fuhrpark_fs_rechte_ergaenzen'\`))[0].n).toBe(0);
    const src = fs.readFileSync(path.resolve("supabase/migrations", MIGRATION_V4[0]), "utf8");
    expect(/'teamleiter'|'einsatzleiter'/.test(src)).toBe(false);
  });

  it("⑧ bis v4 : l'interrupteur ne touche JAMAIS role_permissions ; un droit donné par l'éditeur (daten_lesen au teamleiter) reste tel quel, sans règle par nom", async () => {
    const rp = async () => (await q(\`select rolle::text || ':' || permission x from public.role_permissions order by 1\`)).map((z) => z.x);
    const avant = await rp();
    await schalter("an"); expect(await rp()).toEqual(avant);
    await schalter("aus"); expect(await rp()).toEqual(avant);
    await q(\`insert into public.role_permissions (rolle, permission) values ('teamleiter', 'fuhrpark.voll_lesen') on conflict do nothing\`);
    const mit = await rp();
    await schalter("an"); expect(await rp()).toEqual(mit);
    await schalter(null); expect(await rp()).toEqual(mit);
    await q(\`delete from public.role_permissions where rolle = 'teamleiter' and permission = 'fuhrpark.voll_lesen'\`);
    expect(await rp()).toEqual(avant);
    expect(await stand()).toEqual(vorher);
  });
` + t.slice(fin);
fs.writeFileSync(process.argv[3], t);
