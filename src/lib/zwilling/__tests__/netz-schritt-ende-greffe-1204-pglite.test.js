// ============================================================
//  M40-T1G (04.12) — LOT T1-GREFFE (décisions M10 n° 1, 2, 100) : migration 20261204201990 (+ inverse), clé SERVEUR
//  netz:schritt_ende_1204 (celle d'A5). Repris du banc de l'ancien conteneur (m10/zw-schritt-ende-1204 @2c68807f89), sur la tête
//  de l'intégration 6. Mondes PGlite : BASE = l'arbre sans 201990 ; LOT = l'arbre entier.
//   ⓪ ROUGE SUR LA BASE (clé AN) : pas de RPC « Erledigt » ; la condition du catalogue ne ferme rien ; le relais après la dernière
//      étape naît et tombe « hinfaellig » (décision 2) — ce que le lot change ;
//   ① corps : prosrc = la migration ; SANS les lignes « -- lot T1-greffe » = le corps de BASE à l'octet (201950, 200230, 100000) ;
//      chaque ligne neuve gardée par la clé ; AUS : RPC neuves 55000, fakt_da `bedingung:` null comme hier ;
//   ② AN : « Erledigt » (porteur ; 42501 pour un autre) → relais → condition du CATALOGUE (Glocke) → fermée → Ablauf fini (une
//      seule vérité : netz_motor_dossiers d'A5) → `ende:` démarre la suite ; « melden » (A5, décision 1) ; argent ≤ 1 ;
//      condition de chaîne vraie / fausse / introuvable = null (jamais fermée) ; paie jamais suivie ; décision 2 : aucun relais
//      après la dernière étape ; mes étapes (netz_schritt_ende_meine) ; la Leitung (netz_schritt_ende_lesen) ;
//   ③ catalogue = KATALOG (katalog.js) clé par clé ; aucune table de paie ; inverse : 55000 sous la clé, aller-retour à l'octet.
//  DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { KATALOG } from "../katalog.js";
import { welt, szenario, ticken, J, CLE, GREFFE, OBJ_K, VW } from "./_schritt-ende-greffe-welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies(`supabase/migrations/${GREFFE}`);
const INV = lies("supabase/rollback/20261204201990_netz_schritt_ende_greffe_inverse.sql");
const QUELLE = { netz_motor_ticken: "20261204201950_netz_verantwortung_motor.sql", netz_motor_fakt_da: "20261204200230_netz_motor_t2.sql",
  netz_motor_aktion_anlegen: "20261204100000_netz_signal_schwelle.sql" };
const SIG = { netz_motor_ticken: "public.netz_motor_ticken()", netz_motor_fakt_da: "public.netz_motor_fakt_da(text, text, jsonb)",
  netz_motor_aktion_anlegen: "public.netz_motor_aktion_anlegen(text, text, uuid, uuid, text, integer, text, text, integer, text, boolean)" };
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); if (i < 0) return null; const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("\n$$;", a) + 1); };
const ohneG = (s) => s.split("\n").filter((z) => !/-- lot T1-greffe/.test(z)).join("\n");
const NEUE = ["netz_schritt_ende_katalog()", "netz_schritt_ende_ketten_stand()", "netz_schritt_ende_bedingung(text, text, jsonb)", "netz_schritt_ende_fertig(text)",
  "netz_schritt_ende_fertig_da(text, text)", "netz_schritt_ende_lesen()", "netz_schritt_erledigt(uuid)", "netz_schritt_ende_meine()"];
const pro = async (W, sig) => (await W.E1("select prosrc s from pg_proc where oid = $1::regprocedure", [sig])).s;

describe("⓪ ROUGE SUR LA BASE (sans 201990, clé AN) : ce que le lot change", () => {
  let B; let S;
  beforeAll(async () => { B = await welt({ ohne: [GREFFE] }); S = await szenario(B, { an: true }); }, 900_000);
  afterAll(async () => { await B?.db.close(); });
  it("« Erledigt » n'existe pas ; la condition du catalogue ne ferme pas l'étape 2 ; le relais après la dernière étape naît puis tombe", () => {
    expect(S.erledigt).toMatch(/^42883 /);
    expect(S.ende).toContain("unterweisung_schulung#1|obj1|offen|-");
    expect(S.ende.some((z) => z.startsWith("unterweisung_schulung#2"))).toBe(false);
    // melde_ablauf (une étape) fermé par le « melden » d'A5 : son relais vers #2, qui n'existe pas, naît et tombe (hier)
    expect(S.gesten).toContain("weitergeben:ID|weitergeben|melde_ablauf#2|hinfaellig|3|-");
  });
});

describe("① les corps : la migration ; sans les lignes « -- lot T1-greffe » = la base à l'octet ; AUS : comme hier", () => {
  let W; let B;
  beforeAll(async () => { W = await welt(); B = await welt({ ohne: [GREFFE] }); }, 900_000);
  afterAll(async () => { await W?.db.close(); await B?.db.close(); });
  it("prosrc = la migration ; sans les lignes = le corps de la migration source = le corps de BASE", async () => {
    for (const [name, quelle] of Object.entries(QUELLE)) {
      const jetzt = await pro(W, SIG[name]);
      expect(jetzt, name).toBe(korpus(MIG, name));
      expect(ohneG(jetzt), name).toBe(korpus(lies(`supabase/migrations/${quelle}`), name));
      expect(ohneG(jetzt), name).toBe(await pro(B, SIG[name]));
      expect(jetzt.split("\n").filter((z) => /-- lot T1-greffe/.test(z)).length, name).toBeGreaterThan(0);
    }
  });
  it("chaque ligne « -- lot T1-greffe » est gardée par la clé (v_se d'A5 ou netz_schritt_ende_an())", async () => {
    for (const sig of Object.values(SIG)) {
      const zeilen = (await pro(W, sig)).split("\n").filter((z) => /-- lot T1-greffe/.test(z) && /select|public\./.test(z.split("--")[0]));
      for (const z of zeilen) expect(/v_se|netz_schritt_ende_an\(\)|^\s+return public\.netz_schritt_ende_bedingung/.test(z), z.slice(0, 90)).toBe(true);
    }
  });
  it("clé AUS : les RPC neuves répondent 55000 ; fakt_da `bedingung:` null et `ende:` false comme hier", async () => {
    expect(await W.ALS("teamleiter", "select public.netz_schritt_erledigt(gen_random_uuid()) r")).toMatch(/^55000 /);
    expect(await W.ALS("teamleiter", "select public.netz_schritt_ende_meine() r")).toMatch(/^55000 /);
    expect(await W.ALS("chefin", "select public.netz_schritt_ende_lesen() r")).toMatch(/^55000 /);
    expect((await W.E1(`select public.netz_motor_fakt_da('bedingung:aufnahme.stammdaten_angelegt', $1, '{}'::jsonb) r`, [`aufnahme.stammdaten_angelegt:${OBJ_K}`])).r).toBe(null);
    expect((await W.E1("select public.netz_motor_fakt_da('ende:unterweisung_schulung', 'unterweisung_schulung:obj1', '{}'::jsonb) r")).r).toBe(false);
  });
  it("droits : fonctions internes fermées à authenticated ; SECURITY DEFINER et search_path vide partout", async () => {
    for (const f of ["netz_schritt_ende_katalog()", "netz_schritt_ende_ketten_stand()", "netz_schritt_ende_fertig(text)"]) {
      expect(await W.ALS("chefin", `select public.${f.replace(/\(.*\)/, "")}() r`), f).toMatch(/^42501 /);
    }
    const r = await W.Q(`select p.proname, p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('netz_schritt_ende_katalog','netz_schritt_ende_ketten_stand','netz_schritt_ende_bedingung',
        'netz_schritt_ende_fertig','netz_schritt_ende_fertig_da','netz_schritt_ende_lesen','netz_schritt_erledigt','netz_schritt_ende_meine')`);
    expect(r).toHaveLength(8);
    for (const x of r) { expect(x.prosecdef, x.proname).toBe(true); expect(x.proconfig, x.proname).toContain("search_path=\"\""); }
  });
});

describe("② clé AN : Erledigt, catalogue, relais, fin, suite", () => {
  let W; let S;
  beforeAll(async () => { W = await welt(); S = await szenario(W, { an: true }); }, 900_000);
  afterAll(async () => { await W?.db.close(); });
  it("« Erledigt » : un autre que le porteur → 42501 ; le porteur → l'étape fermée (erledigt), une ligne de journal, le relais", () => {
    expect(S.fremd).toMatch(/^42501 /);
    expect(S.erledigt).toMatchObject({ vorgang: S.us1, zustand: "ausgefuehrt", stand: "geschlossen" });
    expect(S.gesten.filter((g) => /^erledigt:vorgang:ID:\d+\|schliessen\|unterweisung_schulung#1\|ausgefuehrt\|1\|erledigt$/.test(g))).toHaveLength(1);
    expect(S.gesten).toContain("weitergeben:ID|weitergeben|unterweisung_schulung#2|ausgefuehrt|3|-");
    expect(S.us2).not.toBeNull();
  });
  it("décision 2 : « Erledigt » sur la dernière (seule) étape → AUCUN relais vers une étape inexistante ; melden (A5) de même", () => {
    expect(S.einzelErledigt).toMatchObject({ vorgang: S.einzel, stand: "geschlossen" });
    expect(S.gesten.filter((g) => g.includes("einzel_ablauf#2"))).toEqual([]);
    expect(S.gesten.filter((g) => g.includes("melde_ablauf#2"))).toEqual([]);
  });
  it("la condition de fin du CATALOGUE (Glocke schulung_angekuendigt) ferme l'étape 2 au niveau 3 ; la dernière : l'Ablauf est fini (A5)", () => {
    expect(S.nachLauf3).toContain("unterweisung_schulung#2|obj1|geschlossen|fakt_da");
    expect(S.dossiers.r.some((d) => d.modell === "unterweisung_schulung")).toBe(true);
  });
  it("la suite `ende:` démarre l'Ablauf suivant au niveau 3", () => {
    expect(S.ende).toContain("folge_ablauf#1|unterweisung_schulung:obj1|offen|-");
    expect(S.gesten.some((g) => /\|starten\|folge_ablauf#1\|ausgefuehrt\|3\|/.test(g))).toBe(true);
    expect(S.faktDa.e).toBe(true);
  });
  it("décision 1 : « melden » décidé ferme l'étape par A5 (fakt_da) ; argent : PROPOSÉE (niveau 1), l'étape reste ouverte", () => {
    expect(S.nachLauf3).toContain("melde_ablauf#1|obj2|geschlossen|fakt_da");
    expect(S.gesten).toContain("schliessen:vorgang:ID|schliessen|kaution_ablauf#1|vorgeschlagen|1|fakt_da");
    expect(S.ende).toContain("kaution_ablauf#1|obj3|offen|-");
  });
  it("condition de chaîne : pas faite → rien ; faite → PROPOSÉE (≤ 1) ; Kette introuvable → null (« nicht gelesen », jamais fermée)", async () => {
    expect(S.gestenLauf3.filter((g) => g.includes("neueinstellung"))).toEqual([]);
    expect(S.gesten).toContain("schliessen:vorgang:ID|schliessen|neueinstellung#2|vorgeschlagen|1|fakt_da");
    expect(S.ende).toContain(`neueinstellung#2|aufnahme:${OBJ_K}|offen|-`);
    expect(S.faktDa.b).toBe(true);
    expect((await W.E1("select public.netz_schritt_ende_bedingung('aufnahme.stammdaten_angelegt', $1, '{}'::jsonb) r", [`k${"0".repeat(19)}`])).r).toBe(null);
    expect((await W.E1("select public.netz_motor_fakt_da('bedingung:aufnahme.stammdaten_angelegt', $1, '{}'::jsonb) r", [`aufnahme.stammdaten_angelegt:k${"0".repeat(19)}`])).r).toBe(null);
  });
  it("paie : une étape de paie n'est jamais suivie — pas de geste, pas d'« Erledigt »", async () => {
    expect((await W.E1("select public.netz_motor_vorgang_oeffnen('lohn_ablauf', 1, 'obj9', null, 'motor', null) r")).r).toBe(null);
    expect(S.gesten.filter((g) => g.includes("lohn_ablauf"))).toEqual([]);
  });
  it("mes étapes : le porteur voit les siennes (sans objet ni nom de personne) ; un autre n'en voit aucune ; anon refusé", async () => {
    const m = await W.ALS("teamleiter", "select public.netz_schritt_ende_meine() r");
    expect(m.schritte.length).toBeGreaterThan(0);
    for (const s of m.schritte) {
      expect(Object.keys(s).sort()).toEqual(["ablauf", "anzahl", "frist", "name", "nr", "titel", "vorgang"]);
      const v = await W.E1("select traeger, stand, herkunft from public.netz_motor_vorgaenge where id = $1", [s.vorgang]);
      expect(v).toEqual({ traeger: VW, stand: "offen", herkunft: "motor" });
    }
    expect((await W.ALS("einsatzleiter", "select public.netz_schritt_ende_meine() r")).schritte).toEqual([]);
  });
  it("la Leitung : 21 conditions du catalogue, leur source ; un autre profil → 42501", async () => {
    const r = await W.ALS("chefin", "select public.netz_schritt_ende_lesen() r");
    expect(Object.keys(r.schritt_ende)).toHaveLength(21);
    expect(r.schritt_ende["unterweisung_schulung#2"]).toMatchObject({ quelle: "glocke:schulung_angekuendigt", herkunft: "katalog", lesbar: "ja" });
    expect(r.schritt_ende["neueinstellung#2"]).toMatchObject({ quelle: "bedingung:aufnahme.stammdaten_angelegt", lesbar: "kette" });
    expect(await W.ALS("ma", "select public.netz_schritt_ende_lesen() r")).toMatch(/^42501 /);
  });
  it("temps : un passage du moteur (clé AN) — mesuré, sous 1 s sur ce petit monde", async () => {
    const t = performance.now(); await ticken(W); const ms = performance.now() - t;
    console.log(`[t1-greffe] passage AN : ${ms.toFixed(0)} ms`);
    expect(ms).toBeLessThan(1000);
  });
});

describe("③ le catalogue, la paie, l'inverse", () => {
  it("netz_schritt_ende_katalog() = KATALOG (katalog.js) clé par clé : quelle, wenn ; pour une condition de chaîne, kette et schritt", () => {
    const a = MIG.indexOf("select '{", MIG.indexOf("function public.netz_schritt_ende_katalog")) + 8;
    const kat = JSON.parse(MIG.slice(a, MIG.indexOf("}'::jsonb", a) + 1));
    const code = {};
    for (const m of KATALOG) for (const st of m.schritte || []) if (st.ende) {
      code[`${m.id}#${st.nr}`] = st.ende.startsWith("bedingung:") ? { quelle: st.ende, wenn: "da", kette: st.kette, schritt: st.ketteSchritt } : { quelle: st.ende, wenn: "da" };
    }
    expect(Object.keys(code)).toHaveLength(21);
    expect(Object.values(code).filter((c) => c.quelle.startsWith("glocke:"))).toHaveLength(12);
    expect(kat).toEqual(code);
  });
  it("aucune table de paie lue ; aucun DELETE ; aucune table neuve (migration et inverse)", () => {
    for (const s of [MIG, INV]) {
      const code = s.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/(from|join|update|into)\s+public\.(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|mitarbeiter)/i);
      expect(code).not.toMatch(/\bdelete\s+from\b/i);
      expect(code).not.toMatch(/create\s+table/i);
    }
  });
  it("inverse : 55000 sous la clé ; clé AUS → les trois corps de BASE à l'octet, les fonctions neuves tombent ; aller-retour", async () => {
    const W = await welt(); const B = await welt({ ohne: [GREFFE] });
    try {
      await W.Q("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [CLE]);
      await expect(W.db.exec(INV)).rejects.toMatchObject({ code: "55000" });
      await W.Q("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
      await W.db.exec(INV);
      for (const sig of Object.values(SIG)) expect(await pro(W, sig), sig).toBe(await pro(B, sig));
      for (const f of NEUE) expect((await W.E1("select to_regprocedure($1) r", [`public.${f}`])).r, f).toBe(null);
      expect((await W.E1("select to_regprocedure('public.netz_schritt_ende_an()') r")).r).not.toBe(null);   // celle d'A5 reste
      await W.db.exec(MIG);   // aller-retour : la migration se rejoue sur l'inverse
      for (const [name, sig] of Object.entries(SIG)) expect(await pro(W, sig), name).toBe(korpus(MIG, name));
    } finally { await W.db.close(); await B.db.close(); }
  }, 900_000);
});
