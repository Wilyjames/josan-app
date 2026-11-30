// ============================================================
//  VAGUE 4 · G3 (30.11.2026) — le Planungsfall resté « offen » sonne chez l'Einsatzleiter jusqu'à ce
//  qu'il soit clos (20261130197000, planungsfall_offen_erinnern, clé bestaetigung:planungsfall_erinnerung_1130,
//  AUS à la pose). PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES.
//  Rouge sur la base : la fonction n'existe pas (chaque appel échoue). Vert sur la pointe :
//   ① AUS : {lauf:"aus"}, rien d'écrit
//   ② AN, de jour : 1 cloche par Fall offen et par destinataire de dispo:einsatzleiter, texte sans nom
//   ③ rejeu le même jour : 0 écriture ; la nuit (21 h – 7 h Berlin) : rien
//   ④ lendemain : la nouvelle cloche, celle de la veille retirée (zurueckgezogen_am, jamais DELETE)
//   ⑤ Fall fermé / disparu : toutes ses cloches retirées ; source illisible : rien n'est balayé
//   ⑥ garde 1064 : une cloche retirée ne revit pas à l'identique
//   ⑦ droits : SECURITY DEFINER, search_path vide, EXECUTE pour service_role seulement ; rejouable
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const M = "20261130197000_planungsfall_offen_erinnerung.sql";
const SCH = "bestaetigung:planungsfall_erinnerung_1130";
const A = "aaaaaaaa-0000-4000-8000-000000000001";
const B = "bbbbbbbb-0000-4000-8000-000000000002";
const C = "cccccccc-0000-4000-8000-000000000003";
const NAME = "Testperson Erfunden";
const BESCHR = "Erfundene Beschreibung des Falls";
const fall = (id, tag, day, created, status = "offen") => ({ id, tag, day, created_at: created, status, name: NAME,
  beschreibung: BESCHR, quelle: "abwesenheit", schichtKey: `b0:t${day}:p0` });
const FAELLE = [
  fall(A, "19.10-25.10.26", 1, "2026-10-24T08:00:00.000Z"),
  fall(B, "09.11-15.11.26", 4, "2026-11-13T15:00:00.000Z"),
  fall(C, "16.11-22.11.26", 2, "2026-11-18T09:00:00.000Z", "entschieden"),
];
const TAG = "2026-11-30T10:00:00.000Z";        // 11:00 Berlin
const SPAETER = "2026-11-30T15:00:00.000Z";     // 16:00 Berlin, même jour
const NACHT = "2026-11-30T21:30:00.000Z";       // 22:30 Berlin
const FRUEH = "2026-12-01T05:30:00.000Z";       // 06:30 Berlin
const MORGEN = "2026-12-01T09:00:00.000Z";      // 10:00 Berlin, le lendemain

let db; let E = 0; const rot = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setze = (key, roh) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, roh]);
const schalter = (k, an) => q(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${k}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${k}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${k}' where key = 'read_from'`);
const lauf = async (t) => (await q("select public.planungsfall_offen_erinnern($1::timestamptz) r", [t]))[0].r;
const alle = () => q("select quelle_id, an, typ, prioritaet::text p, titel, text, ziel, daten, empfaenger_id, zurueckgezogen_am, created_at from public.notifications where quelle_id like 'planungsfall-offen:%' order by quelle_id, empfaenger_id");
const aktiv = async () => (await alle()).filter((r) => r.zurueckgezogen_am == null);

beforeAll(async () => {
  db = await basisAufbauen({ ohne: [M] });
  rot.fn = (await q("select to_regprocedure('public.planungsfall_offen_erinnern(timestamptz)') is not null f"))[0].f;
  try { await lauf(TAG); rot.aufruf = "ok"; } catch (e) { rot.aufruf = e.code || "fehler"; }
  for (let i = 0; i < 2; i++) await spielen(db, M);   // rejouable
  E = Number((await q("select count(*)::int n from public.glocke_empfaenger('dispo:einsatzleiter')"))[0].n);
  await setze("state:planungsfaelle", JSON.stringify(FAELLE));
  await q(`update public.app_config set value = value - 'glocke:keine_auferstehung_1064' where key = 'read_from'`);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("G3 · rappel serveur des Planungsfälle offen", () => {
  it("SANS 197000 (le rouge) : aucune fonction, l'appel échoue", () => {
    expect(rot.fn).toBe(false);
    expect(rot.aufruf).toBe("42883");
  });

  it("① AUS (clé absente, ou autre valeur que \"an\") : {lauf:\"aus\"}, rien d'écrit", async () => {
    expect(await lauf(TAG)).toEqual({ lauf: "aus" });
    await q(`update public.app_config set value = value || '{"${SCH}": "ein"}'::jsonb where key = 'read_from'`);
    expect(await lauf(TAG)).toEqual({ lauf: "aus" });
    expect(await alle()).toEqual([]);
  });

  it("la nuit (22:30 et 06:30 Berlin) : rien", async () => {
    await schalter(SCH, true);
    expect((await lauf(NACHT)).lauf).toBe("nacht");
    expect((await lauf(FRUEH)).lauf).toBe("nacht");
    expect(await alle()).toEqual([]);
  });

  it("② AN, de jour : une cloche par Fall offen et par destinataire, adresse, typ, ziel, texte sans nom", async () => {
    expect(E).toBeGreaterThanOrEqual(2);              // l'Einsatzleiter et le master du décor
    const r = await lauf(TAG);
    expect(r).toMatchObject({ lauf: "gelaufen", tag: "2026-11-30", offen: 2, empfaenger: 2 * E, geschrieben: 2 * E, zurueckgezogen: 0 });
    const z = await aktiv();
    expect(z.length).toBe(2 * E);
    expect(new Set(z.map((x) => x.quelle_id))).toEqual(new Set([`planungsfall-offen:${A}:2026-11-30`, `planungsfall-offen:${B}:2026-11-30`]));
    expect(new Set(z.map((x) => x.quelle_id + "|" + x.empfaenger_id)).size).toBe(z.length);
    for (const x of z) {
      expect(x).toMatchObject({ an: "dispo:einsatzleiter", typ: "abwesenheit_konflikt", p: "wichtig", titel: "Planungsfall offen", ziel: { view: "unbest" } });
      expect(x.text).not.toContain(NAME); expect(x.text).not.toContain(BESCHR);
      expect(JSON.stringify(x.daten)).not.toContain(NAME);
    }
    expect(z.find((x) => x.quelle_id.includes(A)).text).toBe("Planungsfall offen seit 24.10.2026 (Schicht Di 20.10.2026) — bitte klären oder schließen.");
    expect(z.find((x) => x.quelle_id.includes(B)).text).toBe("Planungsfall offen seit 13.11.2026 (Schicht Fr 13.11.2026) — bitte klären oder schließen.");
    expect(z.some((x) => x.quelle_id.includes(C))).toBe(false);
  });

  it("③ rejeu le même jour : 0 écriture, rien ne bouge", async () => {
    const vor = await alle();
    const r = await lauf(SPAETER);
    expect(r).toMatchObject({ lauf: "gelaufen", geschrieben: 0, zurueckgezogen: 0 });
    expect(await alle()).toEqual(vor);
  });

  it("④ lendemain : la nouvelle cloche, celle de la veille retirée (rien d'effacé)", async () => {
    const r = await lauf(MORGEN);
    expect(r).toMatchObject({ lauf: "gelaufen", tag: "2026-12-01", geschrieben: 2 * E, zurueckgezogen: 2 * E });
    const z = await aktiv();
    expect(new Set(z.map((x) => x.quelle_id))).toEqual(new Set([`planungsfall-offen:${A}:2026-12-01`, `planungsfall-offen:${B}:2026-12-01`]));
    const all = await alle();
    expect(all.length).toBe(4 * E);
    expect(all.filter((x) => x.quelle_id.endsWith(":2026-11-30")).every((x) => x.zurueckgezogen_am != null)).toBe(true);
    expect((await lauf(MORGEN)).geschrieben).toBe(0);
  });

  it("⑥ garde 1064 AN : une cloche retirée ne revit pas à l'identique ; sans la garde, elle revient", async () => {
    const id = `planungsfall-offen:${A}:2026-12-01`;
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id = $1 and empfaenger_id = (select min(empfaenger_id::text)::uuid from public.notifications where quelle_id = $1)", [id]);
    await q(`update public.app_config set value = value || '{"glocke:keine_auferstehung_1064": "an"}'::jsonb where key = 'read_from'`);
    expect((await lauf(MORGEN)).geschrieben).toBe(0);
    expect((await aktiv()).filter((x) => x.quelle_id === id).length).toBe(E - 1);
    await q(`update public.app_config set value = value - 'glocke:keine_auferstehung_1064' where key = 'read_from'`);
    expect((await lauf(MORGEN)).geschrieben).toBe(1);
    expect((await aktiv()).filter((x) => x.quelle_id === id).length).toBe(E);
    await q(`update public.app_config set value = value || '{"glocke:keine_auferstehung_1064": "an"}'::jsonb where key = 'read_from'`);
  });

  it("⑤ source illisible ou absente du tableau : rien n'est balayé", async () => {
    const vor = await alle();
    await setze("state:planungsfaelle", "{kaputt");
    expect((await lauf(MORGEN)).lauf).toBe("quelle_unlesbar");
    await setze("state:planungsfaelle", JSON.stringify({ nicht: "array" }));
    expect((await lauf(MORGEN)).lauf).toBe("quelle_unlesbar");
    expect(await alle()).toEqual(vor);
  });

  it("⑤ Fall fermé : toutes ses cloches retirées ; Fall disparu : idem ; l'autre reste", async () => {
    await setze("state:planungsfaelle", JSON.stringify(FAELLE.map((f) => (f.id === A ? { ...f, status: "entschieden" } : f))));
    const r = await lauf(MORGEN);
    expect(r).toMatchObject({ lauf: "gelaufen", offen: 1, geschrieben: 0, zurueckgezogen: E });
    let z = await aktiv();
    expect(z.every((x) => x.quelle_id.includes(B))).toBe(true);
    expect(z.length).toBe(E);
    await setze("state:planungsfaelle", JSON.stringify([]));
    expect(await lauf(MORGEN)).toMatchObject({ lauf: "gelaufen", offen: 0, zurueckgezogen: E });
    z = await aktiv();
    expect(z).toEqual([]);
    expect((await alle()).length).toBe(4 * E);        // jamais de DELETE
  });

  it("⑦ droits : SECURITY DEFINER, search_path vide, EXECUTE pour service_role seulement", async () => {
    const [p] = await q(`select p.prosecdef, p.proconfig,
      has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
      has_function_privilege('service_role', p.oid, 'execute') svc
      from pg_proc p where p.oid = 'public.planungsfall_offen_erinnern(timestamptz)'::regprocedure`);
    expect(p.prosecdef).toBe(true);
    expect(p.proconfig).toEqual(['search_path=""']);
    expect([p.anon, p.auth, p.svc]).toEqual([false, false, true]);
  });
});
