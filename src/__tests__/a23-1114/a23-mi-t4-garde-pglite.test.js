// ============================================================
//  TRAIN 42 · P2 A23 · mi-T4 (contre-relecture T4/T5 de DROITS-FUITES, 06.11.2026,
//  origin/coord/preuves-df-t3:PREUVE-T3.md « mi-T4 — la garde se contente d'un repère »,
//  sonde sondes/t5/zz-rv-t5.test.js : garde_avec / garde_sans / garde_repere_garde_texte_revenu).
//  La garde trg_df_waechter_ma2_garde (20261106120510 ③) refuse d'allumer waechter_uhr tant que
//  dokumente_ablauf_pruefen ne porte pas le repère « DROITS-FUITES Ma-2 ».
//   ① témoin : sur la tête, le repère est là → l'allumage passe (puis on éteint) ;
//   ② témoin : la fonction redéfinie SANS le repère → l'allumage est refusé ;
//   ③ DÉCLARÉ (vrai défaut, non corrigé ici) : repère GARDÉ mais texte de l'Einsatzleiter qui nomme
//      le type → l'allumage DEVRAIT être refusé ; il passe. it.fails : ce cas deviendra rouge le jour
//      où la garde sera durcie — retirer alors le .fails (jamais l'assertion) ;
//   ④ DÉCLARÉ (vrai défaut, non corrigé ici) : l'horloge déjà allumée, une redéfinition SANS le repère
//      DEVRAIT être refusée ; elle passe (la garde ne regarde que l'allumage).
//  Défense secondaire depuis Ma-6 (texte EL unique). BANC SEUL : aucun code de production.
//  Porteur du durcissement : SQL (A.mig). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { basisAufbauen, code } from "../droits-fuites/_basis.js";

let db, definition;
const q = async (t, p) => (await db.query(t, p)).rows;
const allumer = () => code(q("update public.waechter_uhr set aktiv = true where id = 1"));
const aktiv = async () => (await q("select aktiv from public.waechter_uhr where id = 1"))[0].aktiv;
const funktion = async () => (await q("select pg_get_functiondef('public.dokumente_ablauf_pruefen()'::regprocedure) d"))[0].d;
const REPERE = "-- DROITS-FUITES Ma-2 (06.11.2026)";
const TEXTE_EL = "'Ein Nachweis läuft in '";

beforeAll(async () => {
  db = await basisAufbauen();
  definition = await funktion();
}, 900000);
afterEach(async () => {
  await q("alter table public.waechter_uhr disable trigger trg_df_waechter_ma2_garde");
  await q("update public.waechter_uhr set aktiv = false where id = 1");
  await q("alter table public.waechter_uhr enable trigger trg_df_waechter_ma2_garde");
  await db.exec(definition);
});
afterAll(async () => { await db?.close(); });

describe("A23 mi-T4 · la garde de waechter_uhr (120510 ③)", () => {
  it("le monde : une seule ligne waechter_uhr, allumée depuis L3 (20261120233000) ; la fonction porte le repère et le texte EL neutre", async () => {
    expect(await aktiv()).toBe(true);   // L3 · 21.11 (M6) : la migration 20261120233000 allume l'horloge ; l'allumage a passé la garde, le repère est donc là
    expect(definition.split(REPERE).length - 1).toBe(1);
    // 20261224013700 : le texte EL est dit par dok_ablauf_sagen_1224 (une cloche par passage) ; la fonction ne le porte plus elle-même
    expect(definition.split(TEXTE_EL).length - 1).toBe(0); expect(definition).toContain("public.dok_ablauf_sagen_1224(v_neu)");
    expect((await q("select pg_get_functiondef('public.dok_ablauf_sagen_1224(jsonb)'::regprocedure) d"))[0].d.split(TEXTE_EL).length - 1).toBe(1);
  });
  it("① témoin : repère présent → l'allumage passe", async () => {
    expect(await allumer()).toBe("ok");
    expect(await aktiv()).toBe(true);
  });
  it("② témoin : fonction redéfinie SANS le repère → l'allumage est refusé, l'horloge reste éteinte", async () => {
    await db.exec(definition.replace(REPERE, "-- (repère retiré)"));
    expect(await allumer()).not.toBe("ok");
    expect(await aktiv()).toBe(false);
  });
  it.fails("③ DÉCLARÉ A23 mi-T4 : repère gardé, texte EL qui nomme le type → l'allumage devrait être refusé", async () => {
    await db.exec(definition.replace(TEXTE_EL, "r.typ_name || ' läuft in '"));
    expect(await funktion()).toContain(REPERE);
    expect(await allumer()).not.toBe("ok");
  });
  it.fails("④ DÉCLARÉ A23 mi-T4 : horloge allumée, redéfinition SANS le repère → devrait être refusée", async () => {
    expect(await allumer()).toBe("ok");
    expect(await code(db.exec(definition.replace(REPERE, "-- (repère retiré)")))).not.toBe("ok");
  });
});
