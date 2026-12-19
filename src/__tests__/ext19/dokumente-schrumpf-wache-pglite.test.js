// ============================================================
//  EXT-19 · 28.10.2026 — HOTFIX 3.5.2 · LA SCHRUMPF-WACHE DE state:dokumente
//  (20261030250000_r352_dokumente_notbremse.sql — trg_19, UNE garde ; la geste :
//  20261030250100_ext19_dokumente_loesch_geste.sql).
//
//  VORFALL PROD (Koordinator, PR #20, 11:44Z) : une session 3.4
//  (administrator) a écrit `state:dokumente` en ENTIER avec 451 fiches au
//  lieu de 578 ; le miroir a supprimé 127 lignes de ausgangsdokumente.
//  Exigé : aucune écriture de la clé ne retire de fiche, pour les 16 rôles,
//  master/administrator compris — sauf la geste nommée dokumente_entfernen.
//
//  ① 16 rôles : une liste PARTIELLE écrite en entier est refusée, rien n'est
//    supprimé, ausgangsdokumente ne bouge pas. Pour chaque rôle qui peut
//    écrire la clé (sonde : ajouter une fiche, annulée), le refus est P0001.
//    ROUGE SANS LE FIX : administrator (et master) retirent sans obstacle
//    (vérifié : EXT19_OHNE=1, la base sans la migration ; et SABOTAGE plus bas).
//  ② la geste : dokumente_entfernen retire EXACTEMENT les ids nommés (liste
//    et miroir) ; version périmée → kollision ; rien ne reste posé après.
//  ③ ce qui passe : dokument_setzen, ajout, réordre, fiche changée ; le
//    service ; DELETE de la ligne refusé ; clé demo: gardée ; trg_19 AVANT,
//    trg_95 APRÈS.
//  ④ coût à 1 200 fiches (garde allumée − éteinte, médiane de 17 paires) :
//    dokument_setzen ≤ +30 ms ; PATCH entier mesuré et borné (< 150 ms).
//  ⑤ rejouable : la migration jouée deux fois, une seule garde.
//
//  29.10.2026 · K4-BANK-FLAKE — ④ ROUGE SOUS CHARGE (N=4 : quatre `vitest run`
//  de ce fichier en parallèle, 4 CPU). Mesuré : setzen/patch −68/183, −60/30,
//  −38/265, 75/180 ms — 3 sur 4 rouges ; seul : 1/66 ms. CAUSE : ④ jugeait la
//  WANDUHR. Sous charge le noyau étire chaque écriture ≈ 2,8× (setzen éteinte :
//  ≈ 300 ms de CPU → 850–950 ms au mur) ; la différence de deux murs étirés
//  varie de ±2 000 ms par paire, face à une borne de 30 ms. S'y ajoutaient
//  L.map + JSON.stringify (≈ 8 Mo) DANS la fenêtre. Le projet `zeitbaenke` de
//  `vite.config.js` n'y peut rien : il sérialise dans UN processus, pas entre
//  plusieurs. NOUVELLE MÉTHODE (bornes 30/150 inchangées) :
//    · la grandeur jugée est le temps CPU du FIL qui exécute PGlite
//      (process.threadCpuUsage). Légitime ici parce que le coût de la garde
//      EST du CPU : PGlite sans dataDir = memory://, dans le processus, un fil,
//      une seule session — ni E/S, ni attente de verrou possible. Au repos, mur
//      et CPU concordent (Sonde K4, solo : patch +70,9 mur / +71,8 CPU) ; la
//      Wanduhr reste imprimée en seconde valeur ;
//    · la charge utile est sérialisée AVANT la fenêtre ;
//    · un verrou fichier (`../_zeitbank-schloss.js`) sérialise les fenêtres de
//      mesure entre processus ; attente bornée, jamais de saut.
//  PREUVE (10 passes × N=4, load1 1,3–13,5) : 40/40 verts ; CPU setzen −13…+13
//  (médiane +1), patch +34…+114 (médiane +75,5). Le mur des mêmes passes :
//  setzen −44…+49, patch +22…+159 — il aurait rougi 2 fois sur 40.
//  CONTRE-ÉPREUVE (garde mutée, plus chère) : +≈50 ms de boucle plpgsql →
//  CPU setzen 46 (rouge ; le mur, sous charge, ne voyait que 16) ; pg_sleep(0.05)
//  → CPU 47 (rouge : PGlite attend en brûlant, le CPU voit aussi l'attente) ;
//  +≈15 ms → 11, vert mais visible.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs"; import process from "node:process";   // train-r351 28.10.2026 · Lint : process importé (no-undef, l.36–37)
import { setzen, lesen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { unterZeitbankSchloss } from "../_zeitbank-schloss.js";

const MIGRATION = "20261030250000_r352_dokumente_notbremse.sql";
const GESTE = "20261030250100_ext19_dokumente_loesch_geste.sql";
const KOLLISION = "20261030250200_ext19_dokumente_entfernen_kollision.sql";   // 3.5.1 : la collision rendue, pas levée
const OHNE_KOLLISION = process.env.EXT19_OHNE_KOLLISION === "1";   // banc rouge sans 250200
const OHNE = process.env.EXT19_OHNE === "1";
const KEY = "state:dokumente";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e19${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };

const fiche = (i, gross = false) => ({ id: "d" + i, vorlage: "lnw", vorlageVersion: "1", zustand: "gesendet", version: 1,
  akte: "AKTE-2026-" + String(i).padStart(4, "0"), baustelle: "BS-" + (i % 7),
  felder: { a: { wert: gross ? "x".repeat(4000) : "x", schicht: "plan" } },
  tabellen: gross ? { t: Array.from({ length: 30 }, (_, j) => ({ j, v: "y".repeat(80) })) } : {},
  umlauf: [{ id: "u" + i, art: "geoeffnet", von: "Egon Muster" }], unterschriften: [], entscheidungen: [], verlauf: [] });
const liste = (n, gross = false) => Array.from({ length: n }, (_, i) => fiche(i, gross));

async function version() { return Number((await q("select version from public.app_state where key = $1", [KEY]))[0].version); }
/** L'écriture REST du client (src/supabase.js `set`) : la clé entière, compare-and-swap. */
async function patchAls(rolle, wert, key = KEY) {
  const v = Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
  return als(rolle, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [key, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}
const setzenAls = async (rolle, dok) => als(rolle, async () => (await q("select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(dok), await version()]))[0].r);
const entfernenAls = async (rolle, ids, v = null) => als(rolle, async () => (await q("select public.dokumente_entfernen($1, $2, $3) r", [KEY, ids, v == null ? await version() : v]))[0].r);
const ids = async () => (await lesen(db, KEY)).value.map((d) => d.id);
const spiegel = () => q("select id, kv_version from public.ausgangsdokumente order by id");
/** Dans une transaction annulée : l'écriture passe-t-elle ? (sonde de droit) */
async function kannSchreiben(rolle, wert) {
  await db.exec("begin");
  try { return (await fehler(patchAls(rolle, wert))) === null; } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION, GESTE, KOLLISION] } : OHNE_KOLLISION ? { ohne: [KOLLISION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext19@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext19@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}')
                  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"dokumente":"an"}'`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① 16 rôles : une liste partielle écrite en entier est refusée, rien n'est supprimé", () => {
  const schreiber = [];
  for (const rolle of ROLLEN) {
    it(`${rolle} : 30 → 20 fiches refusé ; liste et ausgangsdokumente inchangés`, async () => {
      const L = liste(30);
      await setzen(db, KEY, L);
      const vorher = await spiegel();
      expect(vorher.length, "le miroir porte les 30 fiches").toBe(30);
      const darf = await kannSchreiben(rolle, [...L, fiche(900)]);
      if (darf) schreiber.push(rolle);
      const r = await fehler(patchAls(rolle, L.slice(0, 20)));
      expect(r, `${rolle} a retiré 10 fiches sans la geste`).not.toBeNull();
      if (darf) {
        expect(r.code, `${rolle} : ${r.message}`).toBe("P0001");
        expect(r.message).toMatch(/dokumente_schrumpfen_verboten: 10 Fiche\(s\) fehlen/);
      }
      expect(await ids()).toEqual(L.map((d) => d.id));
      expect(await spiegel()).toEqual(vorher);
    }, 120000);
  }
  it("les rôles qui écrivent la clé comprennent administrator (master) — le cas du VORFALL", () => {
    expect(schreiber).toContain("administrator");
  });
  it("un échange (une retirée, une née, même longueur) est refusé aussi", async () => {
    const L = liste(30);
    await setzen(db, KEY, L);
    const r = await fehler(patchAls("administrator", [...L.slice(1), fiche(901)]));
    expect(r && r.code).toBe("P0001");
    expect(r.message).toMatch(/d0/);
    expect(await ids()).toEqual(L.map((d) => d.id));
  });
  it("la liste vidée, ou remplacée par autre chose qu'une liste, est refusée", async () => {
    const L = liste(5);
    await setzen(db, KEY, L);
    for (const wert of [[], {}, null]) {
      const r = await fehler(patchAls("administrator", wert));
      expect(r && r.code, JSON.stringify(wert)).toBe("P0001");
    }
    expect(await ids()).toEqual(L.map((d) => d.id));
  });
});

describe("② la geste : dokumente_entfernen retire exactement les ids nommés", () => {
  it("administrator retire d3 et d7 : liste et miroir perdent ces deux-là, rien d'autre ; les fiches restantes gardent leur texte", async () => {
    const L = liste(30);
    await setzen(db, KEY, L);
    const vorher = await spiegel();
    const roh = (await q("select value from public.app_state where key = $1", [KEY]))[0].value;
    const r = await entfernenAls("administrator", ["d3", "d7", "gibt-es-nicht"]);
    expect(r).toMatchObject({ ok: true, entfernt: expect.arrayContaining(["d3", "d7"]) });
    expect(r.entfernt).toHaveLength(2);
    expect(await ids()).toEqual(L.map((d) => d.id).filter((i) => i !== "d3" && i !== "d7"));
    expect((await spiegel()).map((z) => z.id)).toEqual(vorher.map((z) => z.id).filter((i) => i !== "d3" && i !== "d7"));
    const nachher = (await q("select value from public.app_state where key = $1", [KEY]))[0].value;
    const ohne = JSON.parse(roh).filter((d) => d.id !== "d3" && d.id !== "d7");
    expect(nachher).toBe(JSON.stringify(ohne));
  });
  it("version périmée → kollision, rien ne bouge ; aucun id → 22023", async () => {
    const L = liste(10);
    await setzen(db, KEY, L);
    expect(await entfernenAls("administrator", ["d1"], (await version()) - 1)).toEqual({ ok: false, grund: "kollision" });
    expect(await ids()).toEqual(L.map((d) => d.id));
    expect((await fehler(entfernenAls("administrator", []))).code).toBe("22023");
  });
  // 28.10.2026 · EXT-19 / 3.5.1 (Koordinator #28 13:42Z, wortlaut-532 ⑪) — la ligne qui bouge ENTRE la
  // lecture et l'update de la geste : la convention de la maison, { ok:false, grund:'kollision' }, jamais
  // le code de serialization_failure (PostgREST 14 rejouerait sans fin). Provoqué par un déclencheur qui
  // saute la ligne (update → 0 ligne). ROUGE avec 20261030250100 seule (elle levait), vert avec 250200.
  it("la ligne bouge pendant la geste → kollision rendue (pas d'exception), rien n'est écrit, drapeaux effacés", async () => {
    const L = liste(10);
    await setzen(db, KEY, L);
    await db.exec(`create or replace function public.ext19_bank_springen() returns trigger language plpgsql as $$ begin return null; end $$;
                   create trigger trg_00_ext19_bank_springen before update on public.app_state for each row
                     when (old.key = 'state:dokumente') execute function public.ext19_bank_springen();`);
    try {
      await db.exec("begin");
      try {
        const r = await fehler(entfernenAls("administrator", ["d1"]));
        expect(r, "aucune exception").toBeNull();
        expect(await entfernenAls("administrator", ["d1"])).toEqual({ ok: false, grund: "kollision" });
        const g = (await q(`select current_setting('josan.dokumente_schrumpfen_erlaubt', true) a,
                                   current_setting('josan.dokumente_entfernen', true) b`))[0];
        expect([g.a || "", g.b || ""]).toEqual(["", ""]);
      } finally { await db.exec("rollback"); }
    } finally {
      await db.exec("drop trigger if exists trg_00_ext19_bank_springen on public.app_state; drop function if exists public.ext19_bank_springen()");
    }
    expect(await ids()).toEqual(L.map((d) => d.id));
  });
  it("la permission de la geste ne déborde pas : après elle, un PATCH partiel dans la même transaction est refusé", async () => {
    const L = liste(10);
    await setzen(db, KEY, L);
    await db.exec("begin");
    try {
      await entfernenAls("administrator", ["d1"]);
      expect((await q("select current_setting('josan.dokumente_entfernen', true) s"))[0].s || "").toBe("");
      // le refus avorte la transaction : un point de sauvegarde le contient (reset role doit encore passer)
      const v = await version();
      await db.query("select set_config('request.jwt.claims', $1, false)",
        [JSON.stringify({ sub: SUB.administrator, user_role: "administrator", role: "authenticated" })]);
      await db.exec("set role authenticated; savepoint vor_patch");
      const r = await fehler(q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3",
        [KEY, JSON.stringify(L.filter((d) => d.id !== "d1" && d.id !== "d2")), v]));
      await db.exec("rollback to savepoint vor_patch; reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
      expect(r && r.code).toBe("P0001");
    } finally { await db.exec("rollback"); }
  });
  it("la geste ne relâche pas les droits : un rôle sans écriture de la clé n'y gagne rien", async () => {
    const L = liste(10);
    for (const rolle of ROLLEN) {
      await setzen(db, KEY, L);
      if (await kannSchreiben(rolle, [...L, fiche(902)])) continue;
      const r = await fehler(entfernenAls(rolle, ["d1"]));
      if (!r) expect(await ids(), `${rolle} a retiré par la geste sans droit d'écrire`).toEqual(L.map((d) => d.id));
    }
  });
});

describe("③ ce qui passe, ce qui reste gardé", () => {
  it("dokument_setzen (remplacer, ajouter), ajout, réordre, fiche changée : admis", async () => {
    const L = liste(30);
    await setzen(db, KEY, L);
    expect(await setzenAls("administrator", { ...L[4], zustand: "unterschrieben" })).toMatchObject({ ok: true });
    expect(await setzenAls("administrator", fiche(950))).toMatchObject({ ok: true });
    const jetzt = (await lesen(db, KEY)).value;
    expect(await fehler(patchAls("administrator", [...jetzt].reverse()))).toBeNull();
    expect(await fehler(patchAls("administrator", [...jetzt, fiche(951)].map((d) => (d.id === "d9" ? { ...d, zustand: "archiviert" } : d))))).toBeNull();
    expect((await ids()).length).toBe(32);
  });
  it("le service (claims vides) n'est pas jugé ; la ligne entière ne se supprime pas en session", async () => {
    await setzen(db, KEY, liste(5));
    expect(await fehler(q("update public.app_state set value = '[]' where key = $1", [KEY]))).toBeNull();
    await setzen(db, KEY, liste(5));
    const r = await fehler(als("administrator", () => q("delete from public.app_state where key = $1", [KEY])));
    if (r) expect(["P0001", "42501"]).toContain(r.code);
    expect((await ids()).length).toBe(5);
  });
  it("la clé demo:state:dokumente est gardée de même", async () => {
    await setzen(db, "demo:" + KEY, liste(6));
    const r = await fehler(patchAls("administrator", liste(3), "demo:" + KEY));
    expect(r && r.code).toBe("P0001");
  });
  it("trg_19 est AVANT (après trg_15/trg_16), trg_95 APRÈS", async () => {
    const t = await q(`select tgname, (tgtype & 2) <> 0 as vorher from pg_trigger where tgrelid = 'public.app_state'::regclass
                        and tgname in ('trg_16_app_state_teilrecht', 'trg_19_app_state_dokumente_notbremse', 'trg_95_kv_spiegel')`);
    expect(Object.fromEntries(t.map((r) => [r.tgname, r.vorher])))
      .toEqual({ trg_16_app_state_teilrecht: true, trg_19_app_state_dokumente_notbremse: true, trg_95_kv_spiegel: false });
  });
  it("SABOTAGE : sans trg_19, administrator retire 10 fiches et le miroir les supprime (le VORFALL)", async () => {
    const L = liste(30);
    await setzen(db, KEY, L);
    await db.exec("alter table public.app_state disable trigger trg_19_app_state_dokumente_notbremse");
    try {
      expect(await fehler(patchAls("administrator", L.slice(0, 20)))).toBeNull();
      expect((await ids()).length).toBe(20);
      expect((await spiegel()).length).toBe(20);
    } finally { await db.exec("alter table public.app_state enable trigger trg_19_app_state_dokumente_notbremse"); }
  });
});

const median = (l) => { const t = [...l].sort((a, b) => a - b); return t.length % 2 ? t[(t.length - 1) / 2] : (t[t.length / 2 - 1] + t[t.length / 2]) / 2; };
/** Temps processeur du FIL qui exécute PGlite (ms) — ni l'attente de l'ordonnanceur, ni les autres fils. */
const fadenMs = () => { const u = process.threadCpuUsage(); return (u.user + u.system) / 1000; };
describe("④ coût à 1 200 fiches (≈ 7 ko), garde allumée − éteinte", () => {
  it("dokument_setzen ≤ +30 ms (médiane de 17 paires) ; PATCH entier < +150 ms", async () => {
    expect(typeof process.threadCpuUsage, "Node sans threadCpuUsage : la mesure n'aurait pas d'horloge").toBe("function");
    await db.query("update public.app_config set value = value - 'dokumente' where key = 'kv_spiegel'");
    const L = liste(1200, true);
    const mehr = { setzen: [], patch: [] }, wand = { setzen: [], patch: [] }, ausCpu = { setzen: [], patch: [] };
    // 29.10.2026 (K4-BANK-FLAKE) : la charge utile (L.map + JSON.stringify, ≈ 8 Mo) est préparée AVANT la fenêtre —
    // elle est la même des deux côtés et n'est pas la garde ; dans la fenêtre, elle n'ajoutait que du bruit (GC).
    const nutzlast = {
      setzen: (k) => JSON.stringify({ ...L[(k * 37) % 1200], zustand: "z" + k }),
      patch: (k) => JSON.stringify(L.map((d, i) => (i === (k * 37) % 1200 ? { ...d, zustand: "z" + k } : d))),
    };
    const wege = {
      setzen: (j) => als("administrator", async () => (await q("select public.dokument_setzen($1, $2, $3) r", [KEY, j, await version()]))[0].r),
      patch: async (j) => {   // = patchAls, la charge déjà sérialisée
        const v = await version();
        return als("administrator", async () => {
          const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [KEY, j, v]);
          if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
          return r;
        });
      },
    };
    const messen = async (an, name, k) => {
      await db.exec(`alter table public.app_state ${an ? "enable" : "disable"} trigger trg_19_app_state_dokumente_notbremse`);
      await setzen(db, KEY, L);
      const j = nutzlast[name](k);
      const w0 = performance.now(), c0 = fadenMs();
      const r = await fehler(wege[name](j));
      const m = { cpu: fadenMs() - c0, wand: performance.now() - w0 };
      expect(r, JSON.stringify(r)).toBeNull();
      return m;
    };
    let warteMs;
    try {
      ({ warteMs } = await unterZeitbankSchloss(async () => {
        for (const name of Object.keys(wege)) { await messen(true, name, 0); await messen(false, name, 0); }
        // 28.10.2026 (EXT-34, 3.5.5) : paires VERSCHRANKT (éteinte/allumée, puis allumée/éteinte, …) : une charge qui monte
        // ou descend frappe les deux côtés d'une paire pareil ; 17 paires (5 avant) ; on juge la MÉDIANE des différences.
        for (let k = 1; k <= 17; k++) for (const name of Object.keys(wege)) {
          let aus, an;
          if (k % 2) { aus = await messen(false, name, k); an = await messen(true, name, k); }
          else { an = await messen(true, name, k); aus = await messen(false, name, k); }
          mehr[name].push(an.cpu - aus.cpu);
          wand[name].push(an.wand - aus.wand);
          ausCpu[name].push(aus.cpu);
        }
      }));
    } finally {
      await db.exec("alter table public.app_state enable trigger trg_19_app_state_dokumente_notbremse");
      await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"dokumente":"an"}' where key = 'kv_spiegel'`);
    }
    const bericht = { setzen: Math.round(median(mehr.setzen)), patch: Math.round(median(mehr.patch)) };
    const wanduhr = { setzen: Math.round(median(wand.setzen)), patch: Math.round(median(wand.patch)) };
    process.stderr.write(`EXT-19 Kosten 1200 Dokumente (ms Mehrkosten CPU, Median de 17 paires) : ${JSON.stringify(bericht)}`
      + ` · Wanduhr ${JSON.stringify(wanduhr)} · Schloss ${Math.round(warteMs)} ms\n`);
    // l'horloge du fil tourne vraiment : chaque écriture éteinte coûte des centaines de ms de CPU (≈ 300 / 580)
    expect(median(ausCpu.setzen), "horloge CPU muette").toBeGreaterThan(50);
    expect(median(ausCpu.patch), "horloge CPU muette").toBeGreaterThan(50);
    expect(bericht.setzen).toBeLessThanOrEqual(30);
    expect(bericht.patch).toBeLessThan(150);
  }, 900000);
});

describe("⑤ rejouable", () => {
  it("la migration jouée une seconde fois : une seule garde, même effet", async () => {
    await db.exec(__anwenden(() => readFileSync("supabase/migrations/" + MIGRATION, "utf8")));
    await db.exec(__anwenden(() => readFileSync("supabase/migrations/" + GESTE, "utf8")));
    if (!OHNE_KOLLISION) await db.exec(__anwenden(() => readFileSync("supabase/migrations/" + KOLLISION, "utf8")));
    const n = await q("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname like 'trg_19_app_state_dokumente%'");
    expect(n[0].n).toBe(1);
    const L = liste(10);
    await setzen(db, KEY, L);
    expect((await fehler(patchAls("administrator", L.slice(0, 9)))).code).toBe("P0001");
  });
});
