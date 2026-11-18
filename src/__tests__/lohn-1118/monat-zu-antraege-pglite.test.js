// ============================================================
//  LOHN 18.11.2026 — ticket M3 (a), train suivant : le mois clos fermé au SERVEUR pour les absences
//  (state:antraege). Migration 20261118160000, interrupteur read_from["lohn:monat_zu_antraege_1118"] = "an" (AUS).
//  Deux mondes : SANS (la migration retirée = la prod d'aujourd'hui) et AVEC. Octobre 2026 clos, novembre ouvert.
//  DONNÉES INVENTÉES (« Bert Beispiel », dates fictives).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261118160000_lohn_monat_zu_antraege.sql";
const AN = "state:antraege", SCHALTER = "lohn:monat_zu_antraege_1118";
const ROLLEN = [...DROLES, "ma"];
const NAME = "Bert Beispiel";
const ant = (id, typ, status, von, bis, o = {}) => ({ id, name: NAME, typ, status, von, bis, eingereichtAm: "2026-10-01T08:00:00.000Z", ...o });
const U_OKT = (s, o) => ant("a-okt", "urlaub", s, "2026-10-12", "2026-10-14", o);
const U_NOV = (s, o) => ant("a-nov", "urlaub", s, "2026-11-16", "2026-11-18", o);
const K_OKT = (s) => ant("k-okt", "krank", s, "2026-10-20", "2026-10-21");

const FAELLE = {
  "Urlaub Okt : eingereicht → genehmigt": [[U_OKT("eingereicht")], [U_OKT("genehmigt")]],
  "Krank Okt : sofort genehmigt (neu)": [[], [K_OKT("genehmigt")]],
  "Urlaub Okt : genehmigt → storniert": [[U_OKT("genehmigt")], [U_OKT("storniert")]],
  "Urlaub Okt : genehmigt, nach November verschoben": [[U_OKT("genehmigt")], [{ ...U_OKT("genehmigt"), von: "2026-11-02", bis: "2026-11-03" }]],
  "Urlaub Nov : genehmigt, nach Oktober verschoben": [[U_NOV("genehmigt")], [{ ...U_NOV("genehmigt"), von: "2026-10-26", bis: "2026-10-27" }]],
  "Urlaub Okt : genehmigt, Eintrag entfernt": [[U_OKT("genehmigt")], []],
  "Urlaub Okt : genehmigt → Krank": [[U_OKT("genehmigt")], [{ ...U_OKT("genehmigt"), typ: "krank" }]],
  "Urlaub 30.10–02.11 : genehmigt (Monatswechsel)": [[], [ant("a-w", "urlaub", "genehmigt", "2026-10-30", "2026-11-02")]],
  "Urlaub Nov : eingereicht → genehmigt": [[U_NOV("eingereicht")], [U_NOV("genehmigt")]],
  "Urlaub Nov : genehmigt neu, Okt genehmigt unverändert": [[U_OKT("genehmigt")], [U_OKT("genehmigt"), U_NOV("genehmigt")]],
  "Urlaub Okt : eingereicht (neu)": [[], [U_OKT("eingereicht")]],
  "Urlaub Okt : eingereicht → abgelehnt": [[U_OKT("eingereicht")], [U_OKT("abgelehnt")]],
  "Urlaub Okt : genehmigt, nur Kommentar": [[U_OKT("genehmigt")], [U_OKT("genehmigt", { kommentar: "erfunden" })]],
  "Urlaub Okt : genehmigt, identisch neu geschrieben": [[U_OKT("genehmigt")], [U_OKT("genehmigt")]],
  "Gespräch Okt : genehmigt (kein Abwesenheitstyp)": [[], [ant("g-okt", "gespraech", "genehmigt", "2026-10-12", "")]],
};
const ZU = new Set(["Urlaub Okt : eingereicht → genehmigt", "Krank Okt : sofort genehmigt (neu)", "Urlaub Okt : genehmigt → storniert",
  "Urlaub Okt : genehmigt, nach November verschoben", "Urlaub Nov : genehmigt, nach Oktober verschoben", "Urlaub Okt : genehmigt, Eintrag entfernt",
  "Urlaub Okt : genehmigt → Krank", "Urlaub 30.10–02.11 : genehmigt (Monatswechsel)"]);

let alt, neu;
async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" }, "2026-08": { status: "offen" } })]);
}
async function schreibe(db, wer, start, wert, key = AN) {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [key, JSON.stringify(start)]);
    const r = await als(db, wer, async () => {
      await db.exec("savepoint s");
      try { await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(wert), key]); return "ok"; }
      catch (e) { await db.exec("rollback to savepoint s"); return e.code || String(e.message); }
    });
    if (r !== "ok") return r;
    const v = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
    return v && JSON.stringify(JSON.parse(v.value)) === JSON.stringify(wert) ? "ok" : "ok·still";
  } finally { await db.exec("rollback"); }
}
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);
async function matrix(db, wer) { const o = {}; for (const [k, [a, b]] of Object.entries(FAELLE)) o[k] = await schreibe(db, wer, a, b); return o; }

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("mois clos · absences (state:antraege) fermées au serveur (lohn:monat_zu_antraege_1118)", () => {
  it("AVANT (monde SANS) : constat — un compte décideur approuve, annule, déplace une absence d'octobre (clos)", async () => {
    const schreibend = [];
    for (const w of ROLLEN) { const m = await matrix(alt, w); if (["Urlaub Okt : eingereicht → genehmigt", "Urlaub Okt : genehmigt → storniert", "Krank Okt : sofort genehmigt (neu)"].every((k) => m[k] === "ok")) schreibend.push(w); }
    expect(schreibend.length).toBeGreaterThan(0);
  });
  it("AUS (défaut) : identique à aujourd'hui, 16 profils × 15 cas", async () => {
    for (const w of ROLLEN) expect(await matrix(neu, w), w).toEqual(await matrix(alt, w));
  });
  it("AN : chaque écrivain d'aujourd'hui — absence genehmigt touchant un mois clos → 42501 ; novembre, demande, refus, commentaire, identique, Gespräch → passe", async () => {
    await schalter(neu, true);
    try {
      let geprueft = 0;
      for (const w of ROLLEN) {
        const an = await matrix(neu, w), aus = await matrix(alt, w);
        for (const k of Object.keys(FAELLE)) {
          if (aus[k] !== "ok") { expect(an[k], `${w} · ${k}`).toBe(aus[k]); continue; }   // ce qu'une autre garde refuse déjà reste refusé
          expect(an[k], `${w} · ${k}`).toBe(ZU.has(k) ? "42501" : "ok");
          if (ZU.has(k)) geprueft++;
        }
      }
      expect(geprueft).toBeGreaterThan(0);
    } finally { await schalter(neu, false); }
  });
  it("AN : le refus NOMME le mois clos (texte de l'écran) ; demo:state:antraege juge le mois clos du monde démo", async () => {
    await schalter(neu, true);
    await neu.exec("begin");
    try {
      await neu.query("insert into public.app_state (key, value) values ('demo:state:monatsabschluss', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ "2026-09": { status: "geschlossen" } })]);
      const versuch = async (key, wert) => als(neu, "master", async () => {
        await neu.exec("savepoint s");
        try { await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]); return "ok"; }
        catch (e) { await neu.exec("rollback to savepoint s"); return `${e.code} ${e.message}`; }
      });
      const o = {
        okt: await versuch(AN, [K_OKT("genehmigt")]),
        demoOkt: await versuch("demo:" + AN, [K_OKT("genehmigt")]),
        demoSep: await versuch("demo:" + AN, [ant("k-sep", "krank", "genehmigt", "2026-09-29", "2026-10-01")]),
      };
      expect(o).toEqual({
        okt: "42501 Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen",
        demoOkt: "ok",
        demoSep: "42501 Monat 2026-09 ist abgeschlossen — zuerst den Monat wieder öffnen",
      });
    } finally { await neu.exec("rollback"); await schalter(neu, false); }
  });
  it("AN : le mois rouvert (Abschluss « wieder öffnen ») laisse passer ; service_role et SQL ne sont pas jugés", async () => {
    await schalter(neu, true);
    try {
      await neu.exec("begin");
      try {
        await neu.query("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify({ "2026-10": { status: "offen" } })]);
        expect(await schreibe(neu, "master", [U_OKT("eingereicht")], [U_OKT("genehmigt")])).toBe("ok");
      } finally { await neu.exec("rollback"); }
      await neu.exec("begin");
      try {
        await neu.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
        await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [AN, JSON.stringify([K_OKT("genehmigt")])]);
        await neu.query("select set_config('request.jwt.claims', '', true)");
        await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify([K_OKT("storniert")]), AN]);
        expect(JSON.parse((await neu.query("select value from public.app_state where key = $1", [AN])).rows[0].value)[0].status).toBe("storniert");
      } finally { await neu.exec("rollback"); }
    } finally { await schalter(neu, false); }
  });
  it("AN : une valeur illisible n'est pas jugée ici (les autres gardes en jugent) ; une date illisible ne bloque pas", async () => {
    await schalter(neu, true);
    try {
      expect(await schreibe(neu, "master", [], [ant("x", "urlaub", "genehmigt", "irgendwann", "")])).toBe(await schreibe(alt, "master", [], [ant("x", "urlaub", "genehmigt", "irgendwann", "")]));
    } finally { await schalter(neu, false); }
  });
  it("la migration est additive et rejouable : jouée deux fois, même résultat ; aucun DELETE ; sonde réalignée", async () => {
    const fs = await import("node:fs"); const path = await import("node:path");
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b/i);
    expect(sql).toMatch(/dokumente_probe_wachen_angleichen/);
    await neu.exec(sql); await neu.exec(sql);
    await schalter(neu, true);
    try {
      const m = await matrix(neu, "master"), aus = await matrix(alt, "master");
      for (const k of Object.keys(FAELLE)) if (aus[k] === "ok") expect(m[k], k).toBe(ZU.has(k) ? "42501" : "ok");
    } finally { await schalter(neu, false); }
    const t = (await neu.query("select count(*)::int n from pg_trigger where tgname = 'trg_19z_lohn_monat_antraege' and tgrelid = 'public.app_state'::regclass")).rows[0].n;
    expect(t).toBe(1);
  });
});
