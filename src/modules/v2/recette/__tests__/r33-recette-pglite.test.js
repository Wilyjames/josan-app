// ============================================================
//  V2-RECETTE · LOT 2 (18.12.2026) — R33 (concept §18.3) dans un ENVIRONNEMENT DE RECETTE : la base entière (arbre
//  complet des migrations, PGlite, monde de banc m2-s-droits/_welt.js), `app_config.read_from` simulé.
//  « Désactiver le module V2 pendant un exercice puis tester les clés de domaine indisponibles → parcours historique
//    préservé ; aucun nouveau geste automatique non autorisé ; opérations déjà parties encore vérifiables. »
//   ① exercice en cours, V2 et domaines AN : une alarme automatique part (verw), le tic komm tourne ;
//   ② V2 coupé au milieu (toutes les clés concept:v2_* AUS) : le serveur ne lit aucune clé V2, sauf LA garde admise
//      (20261218200000_v2_ueberwachung / concept:v2_ueberwachung_1218, décision coordination 18.12 21:31), AUS → même parcours ;
//   ③ clés de domaine indisponibles (absentes, AUS, maîtresse seule, ligne read_from illisible) : aucun geste
//      automatique nouveau (55000 / { an: false }), rien écrit ;
//   ④ ce qui est déjà parti reste vérifiable par la GF : fait, cloches, trace « automatisch ».
//  DONNÉES INVENTÉES (comptes de banc). À lancer en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const VW = "autopilot:verw_1214", KOMM = "autopilot:komm_1214", MASTER = "zwilling:autopilot_1214", ZU = "zwilling:ein_zustand_1213";
const V2 = ["concept:v2_ausfuehrung_1216", "concept:v2_dossier_1216", "concept:v2_gedaechtnis_1216", "concept:v2_l0_1216", "concept:v2_personal_1216",
  "concept:v2_propagation_1216", "concept:v2_resilienz_1216", "concept:v2_ressourcen_1216", "concept:v2_szenario_1216", "concept:v2_zeit_1216",
  "concept:v2_ziel_1216", "concept:v2_ecran_lage_1217", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217",
  "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_krise_1217", "concept:v2_ecran_selbst_1217"];
const alle = (wert) => Object.fromEntries(V2.map((k) => [k, wert]));
// Décision de la coordination (18.12 21:31) : UNE seule garde V2 au serveur est admise, nommée — V2-TERRAIN R8-1,
// migration 20261218200000_v2_ueberwachung, clé concept:v2_ueberwachung_1218 (AUS en prod : absente). Tout autre lecteur reste rouge.
const ERLAUBT = { datei: "20261218200000_v2_ueberwachung.sql", schluessel: "concept:v2_ueberwachung_1218" };
const v2Schluessel = (text) => [...new Set(String(text).match(/concept:v2_[a-z0-9_]+/g) || [])].sort();
const fremdeLeser = (dateien) => dateien.flatMap(([f, t]) => v2Schluessel(t).filter((k) => !(f === ERLAUBT.datei && k === ERLAUBT.schluessel)).map((k) => `${f} : ${k}`));
const MELDEN = "select public.verw_sicherheitsrisiko_melden($1, $2) r";
let W, H;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const karte = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [J(o)]);
  const zaehlen = async () => ({
    fakten: (await q("select count(*)::int n from public.zwilling_fakten where herkunft = 'sicherheitsrisiko'"))[0].n,
    glocken: (await q("select count(*)::int n from public.notifications where typ = 'sicherheitsrisiko'"))[0].n,
    spur: (await q("select count(*)::int n from public.event_log where aktion = 'sicherheitsrisiko_gemeldet'"))[0].n,
    komm: (await q("select count(*)::int n from public.komm_autopilot_1214_spur"))[0].n,
  });
  return { q, als, karte, zaehlen };
};

beforeAll(async () => { W = await weltAufbauen(); H = helfer(W); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("R33 · environnement de recette (base entière, read_from simulé)", () => {
  let vorher;
  it("R33 · ① exercice en cours, V2 et domaines AN : l'alarme automatique part et laisse sa trace", async () => {
    await H.karte({ [ZU]: "an", [VW]: "an", [KOMM]: "an", [MASTER]: "an", ...alle("an") });
    const r = await H.als("einsatzleiter", MELDEN, ["schicht", "KW51-recette-a"]);
    expect(r.id).toBe("ereignis:sicherheitsrisiko:schicht:kw51-recette-a");
    expect((await H.als("service", "select public.komm_autopilot_1214_ticken() r")).an).toBe(true);
    vorher = await H.zaehlen();
    expect(vorher.fakten).toBe(1);
    expect(vorher.glocken).toBeGreaterThan(0);
    expect(vorher.spur).toBe(1);
  });

  it("R33 · ② V2 coupé pendant l'exercice : aucune fonction serveur ne lit une clé V2, le parcours d'hier est identique", async () => {
    const mig = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f.endsWith(".sql"));
    const texte = mig.map((f) => [f, fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8")]);
    expect(texte.filter(([, t]) => /concept:v2_/.test(t)).map(([f]) => f)).toEqual([ERLAUBT.datei]);   // la seule garde admise, nommée
    expect(fremdeLeser(texte)).toEqual([]);                                                               // et elle ne lit QUE sa clé
    const procs = await H.q("select p.proname, p.prosrc from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.prosrc like '%concept:v2_%'");
    expect([...new Set(procs.flatMap((p) => v2Schluessel(p.prosrc)))]).toEqual([ERLAUBT.schluessel]);   // au serveur : aucune autre clé V2 lue
    await H.karte({ [ZU]: "an", [VW]: "an", [KOMM]: "an", [MASTER]: "an", ...alle("aus"), [ERLAUBT.schluessel]: "aus" });   // V2 coupé, Überwachung comprise
    const r = await H.als("einsatzleiter", MELDEN, ["schicht", "KW51-recette-b"]);
    expect(r.id).toBe("ereignis:sicherheitsrisiko:schicht:kw51-recette-b");
    expect(r.profile).toEqual(["chefin"]);
    expect((await H.als("service", "select public.komm_autopilot_1214_ticken() r")).an).toBe(true);
    vorher = await H.zaehlen();
    expect(vorher.fakten).toBe(2);
  });

  it("R33 · ② contre-épreuve : un AUTRE lecteur concept:v2_ (autre fichier ou autre clé) est vu", () => {
    expect(fremdeLeser([["20991231000000_x.sql", "select value ->> 'concept:v2_dossier_1216'"]])).toEqual(["20991231000000_x.sql : concept:v2_dossier_1216"]);
    expect(fremdeLeser([[ERLAUBT.datei, "'concept:v2_ueberwachung_1218' 'concept:v2_ziel_1216'"]])).toEqual([`${ERLAUBT.datei} : concept:v2_ziel_1216`]);
    expect(fremdeLeser([[ERLAUBT.datei, "'concept:v2_ueberwachung_1218'"]])).toEqual([]);
  });

  it("R33 · ③ clés de domaine indisponibles : aucun nouveau geste automatique, rien n'est écrit", async () => {
    const karten = [
      { [ZU]: "an", ...alle("aus") },                                              // clés de domaine absentes
      { [ZU]: "an", [VW]: "aus", [KOMM]: "aus", [MASTER]: "an", ...alle("an") },    // domaines AUS, V2 AN
      { [ZU]: "an", [MASTER]: "an" },                                              // maîtresse seule
      { [ZU]: "an", [VW]: "an", [KOMM]: "an", [MASTER]: "aus" },                   // domaines seuls, maîtresse AUS
      { [ZU]: "an", [VW]: "nicht verfügbar", [KOMM]: true, [MASTER]: "AN" },       // valeurs illisibles : jamais « an »
    ];
    for (const k of karten) {
      await H.karte(k);
      expect(await H.als("einsatzleiter", MELDEN, ["schicht", "KW51-recette-c"]), J(k)).toBe("55000");
      expect(await H.als("service", "select public.komm_autopilot_1214_ticken() r"), J(k)).toEqual({ an: false });
    }
    await H.q("delete from public.app_config where key = 'read_from'");            // aucune carte du tout
    expect(await H.als("einsatzleiter", MELDEN, ["schicht", "KW51-recette-c"])).toBe("55000");
    expect(await H.als("service", "select public.komm_autopilot_1214_ticken() r")).toEqual({ an: false });
    expect(await H.zaehlen()).toEqual(vorher);
  });

  it("R33 · ④ ce qui est déjà parti reste vérifiable par la GF : faits, cloches, trace automatisch", async () => {
    await H.karte({ [ZU]: "an", ...alle("aus") });                                 // V2 coupé, domaines indisponibles ; l'état unique lisible
    const gelesen = await H.als("chefin", "select public.zwilling_fakten_lesen() r");   // la porte de lecture de l'app (zwillingZustand/laden.js)
    const ids = [...new Set(J(gelesen).match(/ereignis:sicherheitsrisiko:schicht:kw51-recette-[ab]/g) || [])].sort();
    expect(ids).toEqual(["ereignis:sicherheitsrisiko:schicht:kw51-recette-a", "ereignis:sicherheitsrisiko:schicht:kw51-recette-b"]);
    const spur = await H.q("select akteur_name, domaene from public.event_log where aktion = 'sicherheitsrisiko_gemeldet' order by id");
    expect(spur).toEqual([{ akteur_name: "automatisch", domaene: "verwaltung" }, { akteur_name: "automatisch", domaene: "verwaltung" }]);
    // les cloches, par la porte de lecture de l'app (rpc glocke_meldungen) : toujours là, clés éteintes
    const meine = await H.als("chefin", "select count(*)::int r from public.glocke_meldungen(array['sicherheitsrisiko'])");
    expect(meine).toEqual(expect.any(Number));
    expect(meine).toBeGreaterThan(0);
    expect(await H.zaehlen()).toEqual(vorher);
  });
});
