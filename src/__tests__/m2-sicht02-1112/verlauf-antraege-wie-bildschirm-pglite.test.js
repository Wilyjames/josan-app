// =============================================================================
// M2.s-sicht02 · 12.11.2026 — banc de 20261112418650 (FAUTE-SICHT-02, santé art. 9).
// Interrupteur read_from["verlauf:antraege_wie_bildschirm"] (clé absente = AUS).
// Règle : un profil ne lit au Verlauf un Antrag d'AUTRUI que si l'écran des Anträge le lui montre
// (sichtbarTyp, src/modules/antraege/logic.js), type par type, avec les droits du serveur.
// Monde : r32Base (toutes les migrations de l'arbre, droits de PRODUCTION), les 16 rôles de ROLLEN_16
// (comme les bancs de M1.ba-14 @480509c9af). Une ligne antrag_genehmigt par cas (8 cas), écrite par
// verlauf_anhaengen comme App.jsx (ref {antragId, typ, art?, name, von, bis}, grund, dateien), plus une
// ligne PROPRE du QM (akteur = lui) et une ligne hors domaine (témoin).
// L'écran est calculé par sichtbarTyp avec la table role_permissions et le catalogue DE CETTE BASE
// (setRechteZeilen / setRechteKatalog), comme l'app après sa lecture des droits.
// Preuves :
//  ① AUS : fonctions (5) et policies d'event_log IDENTIQUES à la même base SANS 418650 (= 431350) ;
//     lectures (direkt, seite, refs, nutzung) identiques, profil par profil.
//  ② AN : 16 profils × 8 cas : lu au Verlauf ⇔ lu sous AUS ET montré par l'écran ; QM : 0 des 8 ;
//     TL lit krank ; GF lit les 8 ; la ligne propre du QM et le témoin hors domaine restent lus.
//  ③ le masque de paie de 431350 : posé, retiré et reposé à côté, sans se gêner, sous AUS comme sous AN.
//  ④ retour (clé retirée + anwenden) : tout redevient identique à ①.
//  ⑤ anon → 42501 sur chaque fonction neuve. ⑥ partition à venir : la policy suit.
// DONNÉES INVENTÉES. Aucun réseau. Aucune donnée touchée par la migration (ni UPDATE ni DELETE).
// =============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE, setRechteZeilen, setRechteKatalog } from "../../lib/rechteSpeicher.js";
import { sichtbarTyp } from "../../modules/antraege/logic.js";
import { ANTRAG_TYP } from "../../modules/dispoteam/komm/kommRubriken.js";

const MIG = "20261112418650_m2_verlauf_antraege_wie_bildschirm.sql";
const KLEE = "verlauf:antraege_wie_bildschirm";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000ac5102${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const FAELLE = [...new Set([...Object.keys(ANTRAG_TYP), "sonstige"])].map((typ) => ({ fall: typ, typ, art: null }))
  .concat([{ fall: "sonderurlaub", typ: "urlaub", art: "sonderurlaub" }]);
const EV = FAELLE.map((f, i) => ({ id: `s02-${f.fall}`, ts: `2026-11-10T09:${String(i).padStart(2, "0")}:00.000Z`, domaene: "antraege",
  aktion: "antrag_genehmigt", akteur: "Geschäftsführung", vorher: "beantragt", nachher: "genehmigt", grund: `Motiv ${f.fall} (fiktiv)`,
  ref: JSON.stringify({ antragId: `a-s02-${f.fall}`, typ: f.typ, ...(f.art ? { art: f.art } : {}), name: "Testperson Fiktiv", von: "2026-11-10", bis: "2026-11-14" }),
  dateien: [`datei-fiktiv-${f.fall}`] }));
const ZEUGE = { id: "s02-zeuge", ts: "2026-11-10T10:00:00.000Z", domaene: "plan", aktion: "schicht_geaendert", akteur: "Geschäftsführung",
  ref: "s02-zeuge-ref", grund: "fiktiv" };
const EIGEN = { id: "s02-eigen-qm", ts: "2026-11-10T10:01:00.000Z", domaene: "antraege", aktion: "antrag_gestellt", akteur: "QM",
  ref: JSON.stringify({ antragId: "a-s02-eigen", typ: "krank", name: "QM Fiktiv", von: "2026-11-11", bis: "2026-11-12" }) };
const ALLE_IDS = [...EV.map((e) => e.id), ZEUGE.id, EIGEN.id];
const REFS = [...EV.map((e) => e.ref), ZEUGE.ref, EIGEN.ref];
const FN = ["event_log_partition_anlegen", "verlauf_seite", "verlauf_zu_refs", "verlauf_richtigstellungen", "verlauf_nutzung"];
const NEU = [
  "verlauf_antraege_an()", "verlauf_antraege_sicht()",
  "verlauf_antraege_bedingung(text)", "verlauf_antraege_partition(text)", "verlauf_antraege_anwenden()",
];

async function weltBauen(ohne) {
  const db = await r32Base({ ohne });
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.s02@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.s02@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  const w = { db };
  w.q = async (s, p) => (await db.query(s, p)).rows;
  w.als = async (rolle, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  };
  await w.als("geschaeftsfuehrung", () => w.q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify([...EV, ZEUGE])]));
  await w.als("qualitaetsmanagement", () => w.q("select public.verlauf_anhaengen($1::jsonb)", [JSON.stringify([EIGEN])]));
  return w;
}
const versuch = async (f) => { try { return await f(); } catch (e) { return `refus:${e.code || "?"}`; } };
const unsere = (rows) => [...new Set(rows.map((r) => r.id).filter((x) => ALLE_IDS.includes(x)))].sort();
async function lesen(w, rolle) {
  return w.als(rolle, async () => ({
    seite: await versuch(async () => unsere(await w.q("select id from public.verlauf_seite(p_domaene => null, p_limit => 500)"))),
    seiteAntraege: await versuch(async () => unsere(await w.q("select id from public.verlauf_seite(p_domaene => 'antraege', p_limit => 500)"))),
    refs: await versuch(async () => unsere(await w.q("select id from public.verlauf_zu_refs($1::text[], 5000)", [REFS]))),
    direkt: await versuch(async () => unsere(await w.q("select payload ->> 'id' id from public.event_log where payload ->> 'id' = any($1)", [ALLE_IDS]))),
    nutzung: await versuch(async () => (await w.q("select public.verlauf_nutzung($1, null, null)::text r", [rolle]))[0].r),
  }));
}
async function alleLesen(w) {
  const aus = {};
  for (const r of ROLLEN) aus[r] = await lesen(w, r);
  return aus;
}
const bild = async (w) => ({
  fn: await w.q(`select p.proname n, md5(pg_get_functiondef(p.oid)) m from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'public' and p.proname = any($1) order by 1, 2`, [FN]),
  pol: await w.q(`select tablename t, policyname n, permissive p, md5(coalesce(qual, '')) m from pg_policies
    where schemaname = 'public' and (tablename = 'event_log' or tablename like 'event_log\\_2%' or tablename = 'event_log_default') order by 1, 2`),
});
const schalter = (w, klee, an) => w.q(an
  ? `update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'`
  : `update public.app_config set value = value - $1::text where key = 'read_from'`, [klee]);
const anwenden = async (w) => (await w.q("select public.verlauf_antraege_anwenden() r"))[0].r;
const lohnAnwenden = async (w) => (await w.q("select public.verlauf_lohn_maske_anwenden() r"))[0].r;

let mit, ohne, BILD_OHNE, BILD_AUS, LES_OHNE, LES_AUS, LES_AN, AN_ERG, BILD_AN, SCREEN;
let ZU_ERG, ZU_HINWEISE, LES_ZU, ZU_RUECK;   // train 37 : interrupteur AN, porte C15 e21_02 FERMÉE
const tuerE21_02 = (w, scharf) => w.q(`insert into public.app_state_c15_schalter (tuer, scharf) values ('e21_02', $1)
    on conflict (tuer) do update set scharf = excluded.scharf`, [scharf]);

beforeAll(async () => {
  ohne = await weltBauen([MIG]);
  BILD_OHNE = await bild(ohne);
  LES_OHNE = await alleLesen(ohne);
  await ohne.db.close(); ohne = null;

  mit = await weltBauen([]);
  // l'écran : les droits de CETTE base, comme l'app après sa lecture
  setRechteKatalog((await mit.q("select recht from public.rechte_katalog")).map((z) => z.recht));
  setRechteZeilen(await mit.q("select rolle::text rolle, permission from public.role_permissions"));
  SCREEN = Object.fromEntries(ROLLEN.map((r) => [r, FAELLE.filter((f) => sichtbarTyp(ROLLE_ZU_DROLE[r], f.typ)).map((f) => `s02-${f.fall}`)]));
  BILD_AUS = await bild(mit);
  LES_AUS = await alleLesen(mit);
  // train 37 (condition ① de chef-serveur-2) : AN avec e21_02 fermée — le masque n'agit pas, et anwenden le DIT
  await tuerE21_02(mit, false);
  await schalter(mit, KLEE, true);
  ZU_HINWEISE = [];
  const horch = (m) => { if (m && m.message) ZU_HINWEISE.push(m.message); };
  ZU_ERG = (await mit.db.query("select public.verlauf_antraege_anwenden() r", [], { onNotice: horch })).rows[0].r;
  LES_ZU = await alleLesen(mit);
  await schalter(mit, KLEE, false);
  ZU_RUECK = await anwenden(mit);
  // ensuite, l'ordre de la fiche : e21_02 scharf, PUIS l'interrupteur
  await tuerE21_02(mit, true);
  await schalter(mit, KLEE, true);
  AN_ERG = await anwenden(mit);
  BILD_AN = await bild(mit);
  LES_AN = await alleLesen(mit);
}, 600000);
afterAll(async () => { setRechteZeilen(null); setRechteKatalog(null); if (mit) await mit.db.close(); });

describe("418650 ① sous AUS : identique à 431350", () => {
  it("fonctions et policies d'event_log : les mêmes octets qu'une base sans 418650", () => {
    expect(BILD_AUS).toEqual(BILD_OHNE);
  });
  it("lectures (seite, refs, direkt, nutzung) : les mêmes, profil par profil (16)", () => {
    expect(LES_AUS).toEqual(LES_OHNE);
  });
  it("prémisse (le défaut) : sous AUS, le QM lit les 8 cas au Verlauf", () => {
    expect(LES_AUS.qualitaetsmanagement.seiteAntraege).toEqual(expect.arrayContaining(EV.map((e) => e.id)));
  });
});

describe("418650 ⑦ (train 37) interrupteur AN, porte C15 e21_02 fermée : masque inactif, et on le dit", () => {
  it("anwenden rend « an (e21_02 zu : masque inactif) » et lève un NOTICE", () => {
    expect(ZU_ERG).toMatch(/^an \(e21_02 zu : masque inactif\) : /);
    expect(ZU_HINWEISE.join("\n")).toMatch(/porte C15 e21_02 fermée — masque inactif/);
  });
  it("lectures : identiques à AUS, profil par profil (16) — aucun geste perdu", () => {
    expect(LES_ZU).toEqual(LES_AUS);
  });
  it("le retour (interrupteur retiré, anwenden) rend « aus : »", () => {
    expect(ZU_RUECK).toMatch(/^aus : /);
  });
});

describe("418650 ② sous AN : le Verlauf montre ce que l'écran montre", () => {
  it("anwenden pose la policy et greffe les 4 RPC et la partition à venir", () => {
    expect(AN_ERG).toMatch(/^an : /);
    for (const n of ["+policy event_log", "+event_log_partition_anlegen", "+verlauf_seite", "+verlauf_zu_refs", "+verlauf_richtigstellungen", "+verlauf_nutzung"]) {
      expect(AN_ERG).toContain(n);
    }
  });
  it("prémisse : l'écran refuse au QM les 8 cas, la GF les voit tous, le TL voit krank", () => {
    expect(SCREEN.qualitaetsmanagement).toEqual([]);
    expect(SCREEN.geschaeftsfuehrung.sort()).toEqual(EV.map((e) => e.id).sort());
    expect(SCREEN.teamleiter).toContain("s02-krank");
  });
  for (const r of ROLLEN) {
    for (const f of FAELLE) {
      const id = `s02-${f.fall}`;
      it(`${r} × ${f.fall} : lu au Verlauf (seite, refs, direkt) ⇔ lu sous AUS ET montré par l'écran`, () => {
        // la session Mitarbeiter ne lit que le sien : rien ne change pour elle
        const zeigt = r === "mitarbeiter" ? true : SCREEN[r].includes(id);
        for (const weg of ["seite", "seiteAntraege", "refs", "direkt"]) {
          const vorher = Array.isArray(LES_AUS[r][weg]) && LES_AUS[r][weg].includes(id);
          const jetzt = Array.isArray(LES_AN[r][weg]) && LES_AN[r][weg].includes(id);
          expect(`${weg}:${jetzt}`).toBe(`${weg}:${vorher && zeigt}`);
          if (!Array.isArray(LES_AUS[r][weg])) expect(LES_AN[r][weg]).toBe(LES_AUS[r][weg]);
        }
      });
    }
  }
  it("les 9 cas de M1.ba-14 : le QM ne lit AUCUN des 8 cas ; le TL lit krank ; la GF lit les 8", () => {
    for (const e of EV) expect(LES_AN.qualitaetsmanagement.seiteAntraege).not.toContain(e.id);
    expect(LES_AN.teamleiter.seiteAntraege).toContain("s02-krank");
    expect(LES_AN.geschaeftsfuehrung.seiteAntraege).toEqual(expect.arrayContaining(EV.map((e) => e.id)));
  });
  it("restent lus : la ligne PROPRE du QM et le témoin hors domaine, pour chaque profil qui les lisait", () => {
    expect(LES_AN.qualitaetsmanagement.seite).toContain(EIGEN.id);
    for (const r of ROLLEN) {
      for (const weg of ["seite", "refs", "direkt"]) {
        if (!Array.isArray(LES_AUS[r][weg])) continue;
        expect(LES_AN[r][weg].includes(ZEUGE.id), `${r}/${weg}`).toBe(LES_AUS[r][weg].includes(ZEUGE.id));
      }
    }
  });
  it("anwenden est idempotente sous AN (rien de plus)", async () => {
    expect(await anwenden(mit)).toBe("an : ");
    expect(await bild(mit)).toEqual(BILD_AN);
  });
});

describe("418650 ③ le masque de paie de 431350 reste inchangé", () => {
  it("sous AN de 418650 : la paie AN se pose, s'ôte et se repose à côté ; le texte de 431350 est le même", async () => {
    const bed = (await mit.q("select public.verlauf_lohn_bedingung('l') b"))[0].b;
    await schalter(mit, "verlauf:lohn_verdeckt", true);
    expect(await lohnAnwenden(mit)).toMatch(/^an : .*\+verlauf_seite/);
    const def = (await mit.q("select pg_get_functiondef('public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer)'::regprocedure) d"))[0].d;
    expect(def.split(" and " + bed).length - 1).toBe(2);
    expect(def.split(" and " + (await mit.q("select public.verlauf_antraege_bedingung('l') b"))[0].b).length - 1).toBe(2);
    // 418650 rappelée sous AN : ne touche pas la greffe de paie
    expect(await anwenden(mit)).toBe("an : ");
    await schalter(mit, "verlauf:lohn_verdeckt", false);
    expect(await lohnAnwenden(mit)).toMatch(/^aus : /);
    expect(await bild(mit)).toEqual(BILD_AN);
  });
  it("sous AUS de 418650 : la paie AN puis retirée revient aux octets de ①", async () => {
    await schalter(mit, KLEE, false);
    expect(await anwenden(mit)).toMatch(/^aus : /);
    expect(await bild(mit)).toEqual(BILD_AUS);
    await schalter(mit, "verlauf:lohn_verdeckt", true);
    await lohnAnwenden(mit);
    const lohnAn = await bild(mit);
    // 418650 rappelée sous AUS, paie AN : rien ne bouge
    expect(await anwenden(mit)).toBe("aus : ");
    expect(await bild(mit)).toEqual(lohnAn);
    await schalter(mit, "verlauf:lohn_verdeckt", false);
    await lohnAnwenden(mit);
    expect(await bild(mit)).toEqual(BILD_AUS);
  });
});

describe("418650 ④ retour", () => {
  it("clé retirée + anwenden : fonctions, policies et lectures redeviennent celles de ①", async () => {
    await schalter(mit, KLEE, true);
    await anwenden(mit);
    await schalter(mit, KLEE, false);
    expect(await anwenden(mit)).toMatch(/^aus : .*-policy event_log/);
    expect(await bild(mit)).toEqual(BILD_AUS);
    expect(await alleLesen(mit)).toEqual(LES_AUS);
  }, 300000);
});

describe("418650 ⑤ anon → 42501", () => {
  for (const f of NEU) {
    it(`anon ne peut pas exécuter ${f}`, async () => {
      const args = f.replace(/^.*\(|\)$/g, "").split(",").map((t) => t.trim()).filter(Boolean).map((t) => `null::${t}`).join(", ");
      await mit.db.exec("set role anon");
      try {
        const r = await versuch(() => mit.q(`select public.${f.replace(/\(.*$/, "")}(${args})`));
        expect(r).toBe("refus:42501");
      } finally { await mit.db.exec("reset role"); }
    });
  }
});

describe("418650 ⑥ partition à venir", () => {
  it("sous AN, une partition créée ensuite reçoit event_log_antraege ; sous AUS, non", async () => {
    await schalter(mit, KLEE, true);
    await anwenden(mit);
    await mit.q("select public.event_log_partition_anlegen('2027-09-01'::date)");
    expect((await mit.q("select count(*)::int n from pg_policies where tablename = 'event_log_2027_09' and policyname = 'event_log_antraege'"))[0].n).toBe(1);
    await schalter(mit, KLEE, false);
    await anwenden(mit);
    expect((await mit.q("select count(*)::int n from pg_policies where policyname = 'event_log_antraege'"))[0].n).toBe(0);
    await mit.q("select public.event_log_partition_anlegen('2027-10-01'::date)");
    expect((await mit.q("select count(*)::int n from pg_policies where tablename = 'event_log_2027_10' and policyname = 'event_log_antraege'"))[0].n).toBe(0);
  });
});
