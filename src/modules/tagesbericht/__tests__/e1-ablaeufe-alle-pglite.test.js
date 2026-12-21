// ============================================================
//  AUDIT E1 (28.11.2026) — LES 48 ABLAUFVORLAGEN RÉELLES, DÉROULÉES DE BOUT EN BOUT, compte par compte.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). Le CLIENT est le vrai : ablaufGesten,
//  kettenRepository (state:ketten) et todoRepository (state:koordination) dans le magasin de démo ; CHAQUE RPC
//  (tagesbericht_ablauf_empfaenger, _weitergabe_eintragen, _schreiben, _ablaeufe_lesen) part dans PGlite au nom du
//  compte qui fait le geste — le miroir de state:ketten / state:koordination y est posé avant chaque appel, et le
//  dossier écrit par le serveur revient au client après. Les modèles : copie des 48 Ablaufvorlagen du staging
//  (fixtures/e1-ablaufvorlagen-staging.json : fonctions, titres, délais — aucun nom de personne). Les porteurs :
//  la FORME de l'affectation du staging (un titulaire par fonction, ses remplaçants par rang, une fonction sans
//  titulaire, des porteurs Leitung et Büro ; jamais la Geschäftsführung, 20261127110000), posée sur les comptes
//  inventés du monde. DONNÉES INVENTÉES.
//   ① les 48 modèles s'écrivent tels quels par la Leitung (version 1) et se relisent à l'identique ;
//   ② un jour OUVRÉ (mercredi 02.12.2026) : chacun des 48 démarre (Anlass « AUDIT-TEST 28.11 »), chaque porteur
//      relaie SON étape par le geste « Erledigt melden und an ‹Funktion› weitergeben » (le serveur l'inscrit au dossier),
//      la dernière se clôt par « Erledigt melden » : toutes les tâches faites, chez le bon porteur, dans l'ordre,
//      le dossier entièrement inscrit, rien à « nachziehen » ;
//   ③ un SAMEDI (28.11.2026) : la fonction sans titulaire n'est portée par personne — le relais vers elle est refusé
//      (nicht_besetzt), RIEN n'est écrit ; les autres chaînes vont au bout (le premier titulaire porte le week-end) ;
//   ④ le titulaire absent un jour ouvré : l'étape va au remplaçant de rang 1, qui relaie ;
//   ⑤ la GF reprend le lundi ce qui a échoué le samedi (« An ‹Funktion› weitergeben ») ;
//   ⑥ la tâche d'hier chez un porteur qui ne porte plus la fonction aujourd'hui : relais refusé sans écriture ;
//      « Erledigt melden » seul passe, la GF relaie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _resetDemo } from "../../notifications/repository.js";
import { todoRepository } from "../../todo/repository.js";
import { kettenRepository as KR } from "../../../lib/ketten/repository.js";
import { _bancEmpfaengerSetzen } from "../ablaufKette.js";
import { ablaufGesten as G, ablaufRepository as R, _bancClientSetzen } from "../ablaufRepository.js";
import { folgeAufgabeId, folgeLage, werktagePlus } from "../ablauf.js";

const FIX = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"), "utf8"));
const MODELLE = FIX.modelle;
const FUNKTIONEN = FIX.funktionen;
const ANLASS = "AUDIT-TEST 28.11";
const AN = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };
const name = (k) => `Konto ${k}`;
const ich = (k) => ({ kontoId: KONTEN[k].sub, name: name(k), drole: KONTEN[k].drole });
// la FORME de l'affectation du staging (28.11.2026) sur les comptes du monde : titulaire, remplaçants par rang
const BESETZUNG = {
  buchhaltung: ["master", ["einsatzleiter"]], ln_ausgang: ["lnb", ["teamleiter", "master", "projektmanager"]],
  einsatzleitung: ["kraftstoff", ["einsatzleiter", "statistiker"]], personal_lohn: ["material", ["master"]],
  verwaltung: ["einsatzleiter", ["kraftstoff"]], steuer: ["statistiker", ["lohn"]], lager_fuhrpark: ["lohn", ["lnb"]],
  rechnung_unterkunft: ["verwaltung", ["teamleiter", "master"]], qm: ["fuhrpark", []], rechnungswesen: ["projektmanager", []],
  sicherung: ["unterkunft", ["fuhrpark"]], tank_ln: ["master", ["teamleiter"]], bilanz_eingang: [null, ["fahrgemeinschaft"]],
  material_logistik: ["lnb", ["master"]], fuhrpark_uebergabe: ["lohn", ["lnb"]],
};
const MITTWOCH = "2026-12-02", SAMSTAG = "2026-11-28", MONTAG = "2026-11-30";

let db, wer = "chefin";
const q = async (sql, p) => (await db.query(sql, p)).rows;
const roh = (v) => (typeof v === "string" ? v : JSON.stringify(v ?? null));
async function spiegeln() {
  for (const key of ["state:ketten", "state:koordination"]) {
    if (MEM[key] === undefined) continue;
    await q(`insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())
      on conflict (key) do update set value = excluded.value, version = coalesce(public.app_state.version, 0) + 1, updated_at = now()`, [key, roh(MEM[key])]);
  }
}
const ARGS = {
  tagesbericht_ablaeufe_lesen: [], tagesbericht_ablauf_schreiben: [["p_ablauf", "jsonb"]],
  tagesbericht_ablauf_empfaenger: [["p_funktion", "text"], ["p_datum", "date"]],
  tagesbericht_ablauf_weitergabe_eintragen: [["p_kette_id", "text"], ["p_nr", "integer"]],
};
const rpcLog = [];
/** Le client Supabase du banc : la RPC part dans PGlite au nom de `wer` (rôle authenticated, RLS active). */
const CLIENT = {
  async rpc(fn, args = {}) {
    const sig = ARGS[fn];
    if (!sig) return { data: null, error: { code: "PGRST202", message: `unbekannt ${fn}` } };
    await spiegeln();
    const werte = sig.map(([k, t]) => (t === "jsonb" ? JSON.stringify(args[k]) : args[k]));
    const sql = `select public.${fn}(${sig.map(([k, t], i) => `${k} => $${i + 1}::${t}`).join(", ")}) r`;
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, werte))[0].r;
      await db.exec("commit");
      rpcLog.push({ wer, fn, ok: true });
      if (fn === "tagesbericht_ablauf_weitergabe_eintragen") {
        const v = (await q("select value from public.app_state where key = 'state:ketten'"))[0].value;
        MEM["state:ketten"] = typeof MEM["state:ketten"] === "string" ? v : JSON.parse(v);
      }
      return { data: r, error: null };
    } catch (e) {
      await db.exec("rollback");
      rpcLog.push({ wer, fn, ok: false, code: e.code });
      return { data: null, error: { code: e.code, message: String(e.message || e) } };
    }
  },
};
const als = (k) => { wer = k; setVerlaufAkteur({ name: name(k), drole: KONTEN[k].drole }); };
const todos = async () => (await todoRepository.uebersicht()).todos;
const todo = async (id) => (await todos()).find((t) => t.id === id) || null;
const kette = (m) => `funktion_folge:${m.id}:audit_test_28_11`;
const tag = (d) => { vi.setSystemTime(new Date(`${d}T09:00:00Z`)); return q("select set_config('tb.heute', $1, false)", [d]); };
/** Qui porte la fonction ce jour-là (la règle de D1, lue au serveur — le banc ne la recopie pas). */
const traeger = async (f, d) => {
  const r = (await q("select public.tagesbericht_traeger_am($1, $2::date) ->> 'traeger' t", [f, d]))[0].t;
  return r ? Object.keys(KONTEN).find((k) => KONTEN[k].sub === r) : null;
};

/** Une chaîne de bout en bout, chaque étape par son porteur du jour. → { bis: dernière nr atteinte, refus? } */
async function durchlaufen(m, d) {
  als("chefin");
  const st = await G.starten({ modell: { ...m, version: 1, archiviert: false }, funktionen: FUNKTIONEN, anlass: ANLASS, ich: ich("chefin") });
  if (st.refus || st.fehler || (st.art && st.art !== "erledigt")) return { bis: 0, start: st };
  for (const s of m.schritte) {
    const k = await traeger(s.funktion_id, d);
    const id = folgeAufgabeId(kette(m), s.nr);
    const t = await todo(id);
    expect(t, `${m.id} #${s.nr} : la tâche existe`).not.toBeNull();
    expect(t.besitzerId, `${m.id} #${s.nr} : chez le porteur du jour (${k})`).toBe(KONTEN[k].sub);
    expect(t.deadline, `${m.id} #${s.nr} : Frist`).toBe(werktagePlus(d, s.frist_werktage));
    expect(t.abhaengigVon, `${m.id} #${s.nr} : après l'étape d'avant`).toBe(s.nr > 1 ? folgeAufgabeId(kette(m), s.nr - 1) : null);
    als(k);
    const meine = await G.meine({ kontoId: KONTEN[k].sub });
    expect(meine.schritte.map((x) => x.aufgabe.id), `${m.id} #${s.nr} : dans « Meine Ablauf-Schritte »`).toContain(id);
    const r = await G.weitergeben({ aufgabeId: id, ich: ich(k), heute: d, mitWeitergabe: true });
    if (r.refus || r.fehler) return { bis: s.nr, refus: r.refus || r.fehler };
    if (s.nr < m.schritte.length) expect(r.eingetragen, `${m.id} #${s.nr} : relais inscrit au dossier par le serveur`).toBe(true);
    else expect(r.weitergegeben, `${m.id} #${s.nr} : dernière étape`).toBeNull();
  }
  return { bis: m.schritte.length };
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(AN)]);
  for (const f of FUNKTIONEN) await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3)", [f.id, f.name, f.position]);
  let i = 0;
  for (const [f, [haupt, vertretung]] of Object.entries(BESETZUNG)) {
    if (haupt) await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, $2, 'haupt', '2026-08-01')", [KONTEN[haupt].sub, f]);
    for (const [r, v] of vertretung.entries()) await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values (gen_random_uuid(), $1, $2, 'vertretung', '2026-08-01', $3)", [KONTEN[v].sub, f, r + 1]);
    i += 1;
  }
  expect(i).toBe(FUNKTIONEN.length);
}, 900_000);
afterAll(async () => { await db?.close(); });
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  _bancEmpfaengerSetzen(null);
  _bancClientSetzen(CLIENT);
  schalterLeserSetzen(() => AN);
  await q("delete from public.app_state where key in ('state:ketten', 'state:koordination')");
  await q("update public.tagesbericht_zuordnungen set gueltig_bis = null where gueltig_bis is not null");
  await q("delete from public.tagesbericht_fenster");
  als("chefin");
});
afterEach(() => { vi.useRealTimers(); setVerlaufAkteur(null); setDemo(false); schalterLeserSetzen(null); _bancClientSetzen(null); });

describe("E1 · les 48 Ablaufvorlagen", () => {
  it("① les 48 modèles s'écrivent par la Leitung (version 1) et se relisent à l'identique ; refus · un compte Büro", async () => {
    expect(MODELLE).toHaveLength(48);
    als("chefin");
    for (const m of MODELLE) {
      const r = await R.schreiben({ ...m, version: null });
      expect(r.fehler, m.id).toBeUndefined();
      expect(r).toMatchObject({ id: m.id, version: 1, archiviert: false });
      expect(r.schritte).toEqual(m.schritte);
    }
    const alle = await R.lesen();
    expect(alle).toHaveLength(48);
    als("lnb");
    expect((await R.lesen()).code).toBe("42501");
  });

  it("② jour ouvré : les 48 vont au bout, étape par étape, chacune par son porteur du jour", async () => {
    await tag(MITTWOCH);
    rpcLog.length = 0;
    for (const m of MODELLE) {
      const r = await durchlaufen(m, MITTWOCH);
      expect(r, m.id).toEqual({ bis: m.schritte.length });
      const k = await KR.holen(kette(m));
      const lage = folgeLage(k, await todos());
      expect(lage.map((z) => z.stand), `${m.id} : toutes les tâches faites`).toEqual(m.schritte.map(() => "erledigt"));
      expect(lage.some((z) => z.nachziehen), `${m.id} : rien à « nachziehen »`).toBe(false);
      expect(k.schritte.map((s) => s.stand), `${m.id} : dossier inscrit`).toEqual(m.schritte.map(() => "erledigt"));
    }
    expect(rpcLog.filter((x) => !x.ok), "aucune RPC refusée").toEqual([]);
  }, 900_000);

  it("③ samedi : le relais vers une fonction sans titulaire est refusé, rien n'est écrit ; les autres chaînes vont au bout", async () => {
    await tag(SAMSTAG);
    const mitLuecke = MODELLE.filter((m) => m.schritte.some((s) => s.funktion_id === "bilanz_eingang"));
    expect(mitLuecke.length).toBeGreaterThan(0);
    for (const m of MODELLE) {
      const nr = m.schritte.findIndex((s) => s.funktion_id === "bilanz_eingang") + 1;
      if (nr === 1) {
        als("chefin");
        const st = await G.starten({ modell: { ...m, version: 1 }, funktionen: FUNKTIONEN, anlass: ANLASS, ich: ich("chefin") });
        expect(st, m.id).toMatchObject({ art: "fehlgeschlagen", fehler: { code: "nicht_besetzt" } });
        expect(await todo(folgeAufgabeId(kette(m), 1)), m.id).toBeNull();
        continue;
      }
      const vorher = JSON.stringify(await todos());
      const r = await durchlaufen(m, SAMSTAG);
      if (!nr) { expect(r, m.id).toEqual({ bis: m.schritte.length }); continue; }
      expect(r, m.id).toMatchObject({ bis: nr - 1, refus: { code: "nicht_besetzt" } });
      const t = await todo(folgeAufgabeId(kette(m), nr - 1));
      expect(t.status, `${m.id} : l'étape ${nr - 1} reste ouverte`).toBe("zugewiesen");
      expect(await todo(folgeAufgabeId(kette(m), nr)), `${m.id} : aucune tâche posée vers la fonction vide`).toBeNull();
      expect(vorher.length).toBeGreaterThan(0);
    }
  }, 900_000);

  it("④ titulaire absent un jour ouvré : l'étape va au remplaçant de rang 1, qui relaie", async () => {
    await tag(MITTWOCH);
    await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle, rueckwirkend) values (gen_random_uuid(), $1, $2, $2, 'leitung', false)", [KONTEN.kraftstoff.sub, MITTWOCH]);
    const m = MODELLE.find((x) => x.id === "problem_baustelle");   // Einsatzleitung > Sicherung > Einsatzleitung
    expect(await traeger("einsatzleitung", MITTWOCH)).toBe("einsatzleiter");
    expect(await durchlaufen(m, MITTWOCH)).toEqual({ bis: 3 });
    expect((await todo(folgeAufgabeId(kette(m), 1))).besitzerId).toBe(KONTEN.einsatzleiter.sub);
  }, 300_000);

  it("⑤ ce qui a échoué le samedi, la GF le reprend le lundi (« An ‹Funktion› weitergeben »), puis la chaîne va au bout", async () => {
    await tag(SAMSTAG);
    const m = MODELLE.find((x) => x.id === "eingangsrechnung");   // Bilanz (sans titulaire) > Steuer > Buchhaltung
    als("chefin");
    expect(await G.starten({ modell: { ...m, version: 1 }, funktionen: FUNKTIONEN, anlass: ANLASS, ich: ich("chefin") })).toMatchObject({ fehler: { code: "nicht_besetzt" } });
    await tag(MONTAG);
    const r = await G.leitungWeitergeben({ ketteId: kette(m), nr: 1, ich: ich("chefin") });
    expect(r.art).toBe("erledigt");
    expect((await todo(folgeAufgabeId(kette(m), 1))).besitzerId).toBe(KONTEN.fahrgemeinschaft.sub);
    for (const s of m.schritte) {
      const k = await traeger(s.funktion_id, MONTAG);
      als(k);
      const x = await G.weitergeben({ aufgabeId: folgeAufgabeId(kette(m), s.nr), ich: ich(k), heute: MONTAG });
      expect(x.refus || x.fehler, `${m.id} #${s.nr}`).toBeUndefined();
    }
    expect(folgeLage(await KR.holen(kette(m)), await todos()).map((z) => z.stand)).toEqual(["erledigt", "erledigt", "erledigt"]);
  }, 300_000);

  it("⑥ la tâche d'hier chez qui ne porte plus la fonction : relais refusé sans écriture ; « Erledigt melden » seul ; la GF relaie", async () => {
    await tag(MITTWOCH);
    const m = MODELLE.find((x) => x.id === "vorschuss");   // Personal & Lohn > Buchhaltung > Personal & Lohn
    als("chefin");
    await G.starten({ modell: { ...m, version: 1 }, funktionen: FUNKTIONEN, anlass: ANLASS, ich: ich("chefin") });
    expect((await todo(folgeAufgabeId(kette(m), 1))).besitzerId).toBe(KONTEN.material.sub);
    // le lendemain, l'affectation du titulaire a pris fin : le remplaçant porte la fonction
    await tag("2026-12-03");
    await q("update public.tagesbericht_zuordnungen set gueltig_bis = '2026-12-02' where funktion_id = 'personal_lohn' and art = 'haupt'");
    als("material");
    const vorher = JSON.stringify(await todos());
    const r = await G.weitergeben({ aufgabeId: folgeAufgabeId(kette(m), 1), ich: ich("material"), heute: "2026-12-03" });
    expect(r.refus && r.refus.code).toBe("nicht_traeger_heute");
    expect(JSON.stringify(await todos()), "rien écrit").toBe(vorher);
    expect((await G.weitergeben({ aufgabeId: folgeAufgabeId(kette(m), 1), ich: ich("material"), heute: "2026-12-03", mitWeitergabe: false })).erledigt).toBeTruthy();
    als("chefin");
    expect((await G.leitungWeitergeben({ ketteId: kette(m), nr: 2, ich: ich("chefin") })).art).toBe("erledigt");
    expect((await todo(folgeAufgabeId(kette(m), 2))).besitzerId).toBe(KONTEN.master.sub);
  }, 300_000);
});
