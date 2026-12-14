// ============================================================
//  Z1 · F5b tour 2 (13.12.2026) — LA CLÉ state:zwilling-vorhersage FERMÉE AU SERVEUR (20261213710000).
//  Le banc joue TOUTES les migrations dans PGlite (en procès : aucune base n'est touchée), quinze profils Dispo et
//  un Mitarbeiter (décor W4 / R3.2, droits standard des migrations : la Leitung = master et chefin, sonder.vollzugriff ;
//  la Diagnose = master et qm, ansicht.diagnose), puis mesure sur la forme EXACTE du magasin
//  (vorhersageZwilling.vorhersagenEintragen → { v: 1, wochen: [{ montag, stunden, schichten, am, wer }] }) :
//  ① le fichier : additif, aucune table, aucun DELETE ; l'inverse n'efface rien ; les lignes posées ;
//  ② la Leitung fige une PREMIÈRE Vorhersage, puis en AJOUTE une ; un autre profil (qm compris) et le Mitarbeiter
//     sont refusés, la valeur ne bouge pas ; contre-épreuve : sans la ligne d'écriture, même le master était refusé ;
//  ③ la LECTURE : qui voit la Diagnose (qm) et la Leitung lisent ; les autres et le Mitarbeiter non ;
//  ④ la première Vorhersage n'est JAMAIS réécrite, même par la Leitung : changer un champ, la retirer, la doubler,
//     effacer la ligne → 42501 ; la fenêtre des 52 semaines du client reste jouable ; le monde demo: suit ;
//  ⑤ l'inverse : garde retirée, lecture désarmée, chaque semaine figée intacte ; rejouable.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schreiben, setzen, lesen, U } from "../../../__tests__/w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "../../../__tests__/w4/_r32.js";
import { VORHERSAGE_KEY } from "../verhalten/vorhersageRepository.js";
import { vorhersagenEintragen, VORHERSAGE_MAX_WOCHEN } from "../verhalten/vorhersageZwilling.js";

const MIGRATION = "20261213710000_zwilling_vorhersage_schliessen.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const LEITUNG = ["master", "chefin"];
const DIAGNOSE = ["master", "qm"];
const LESER = [...new Set([...LEITUNG, ...DIAGNOSE])];
const MA = "anna";
const AM = "2026-12-13T09:00:00.000Z";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
/** La valeur que le magasin écrit (vorhersageRepository.festhalten → sSet). */
const festhalten = (vorher, eintraege, wer = "Leitung") => {
  const r = vorhersagenEintragen(vorher, eintraege, { jetzt: AM, wer });
  if (r.refus) throw new Error(r.refus.text);
  return { v: 1, wochen: r.liste };
};
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const lesbar = (wer, key = VORHERSAGE_KEY) => als(wer, async () => (await q("select public.app_state_lesbar($1) l", [key]))[0].l);
const sichtbar = (wer, key = VORHERSAGE_KEY) => als(wer, async () => (await q("select key from public.app_state where key = $1", [key])).length === 1);
const wert = async (key = VORHERSAGE_KEY) => (await lesen(db, key))?.value ?? null;
/** Un DELETE REST d'une session (la policy peut cacher la ligne : 0 ligne = rien d'effacé). */
const loeschen = (wer, key) => als(wer, async () => {
  try { return { ok: true, n: (await db.query("delete from public.app_state where key = $1", [key])).affectedRows ?? 0 }; }
  catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
});
const montag = (i) => { const d = new Date(Date.UTC(2025, 0, 6) + i * 7 * 86400000); return d.toISOString().slice(0, 10); };

beforeAll(async () => { db = await r32Base(); }, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("Z1 · state:zwilling-vorhersage fermée au serveur (20261213710000)", () => {
  it("① le fichier : additif, aucune table ni DELETE ; l'inverse n'efface rien ; les lignes sont posées", async () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\btruncate\b/i);
    expect(code).not.toMatch(/\b(create|alter)\s+table\b/i);
    expect(code).not.toMatch(/\bdrop\s+(table|function|policy)\b/i);
    expect(code).not.toMatch(/role_permissions|rechte_katalog|lohn/i);
    const inv = INV.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(inv).not.toMatch(/\b(delete|truncate)\b/i);
    expect(inv).not.toMatch(/\bdrop\s+(table|function|policy)\b/i);
    expect(inv).not.toMatch(/\bupdate\s+public\.app_state\b/i);
    expect(await q("select muster m, recht r from public.app_state_schreibmatrix_ergaenzung where muster = $1", [VORHERSAGE_KEY]))
      .toEqual([{ m: VORHERSAGE_KEY, r: "sonder.vollzugriff" }]);
    expect(await q("select permission p, scharf s from public.app_state_lesematrix where grundschluessel = $1", [VORHERSAGE_KEY]))
      .toEqual([{ p: "ansicht.diagnose|sonder.vollzugriff", s: true }]);
    expect((await q("select count(*)::int n from public.app_state_schreibmatrix where grundschluessel = $1", [VORHERSAGE_KEY]))[0].n).toBe(0);
    for (const t of ["app_state_ma_leseliste", "app_state_ma_schreibregel"])
      expect((await q(`select count(*)::int n from public.${t} where muster like '%zwilling-vorhersage%'`))[0].n, t).toBe(0);
    expect((await q("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_19v_app_state_zwilling_vorhersage'"))[0].n).toBe(1);
    // la Probe de la porte directe porte le même BEFORE (règle de 20261103171100)
    expect((await q("select public.dokumente_probe_paritaet() p"))[0].p).toMatchObject({ fehlt: [], zuviel: [] });
    // les profils du décor tiennent les droits que le banc suppose
    for (const [wer, recht, soll] of [["master", "sonder.vollzugriff", true], ["chefin", "sonder.vollzugriff", true], ["qm", "sonder.vollzugriff", false],
      ["qm", "ansicht.diagnose", true], ["chefin", "ansicht.diagnose", false], ["lnb", "ansicht.diagnose", false]])
      expect(await als(wer, async () => (await q("select public.authorize($1) a", [recht]))[0].a), `${wer} ${recht}`).toBe(soll);
  }, 120000);

  it("② la Leitung fige une PREMIÈRE Vorhersage puis en ajoute une ; les autres profils et le Mitarbeiter sont refusés", async () => {
    // contre-épreuve (la ligne d'écriture retirée le temps d'un essai, puis reposée telle quelle) :
    // sans elle — l'état d'avant 20261213710000 — même le master ne pouvait rien figer
    const zeile = (await q("select muster, recht, notiz from public.app_state_schreibmatrix_ergaenzung where muster = $1", [VORHERSAGE_KEY]))[0];
    await q("delete from public.app_state_schreibmatrix_ergaenzung where muster = $1", [VORHERSAGE_KEY]);
    try {
      abgewiesen(await schreiben(db, "master", VORHERSAGE_KEY, festhalten(null, [{ montag: "2026-12-07", stunden: 100, schichten: 12 }])), "master sans la ligne");
    } finally {
      await q("insert into public.app_state_schreibmatrix_ergaenzung (muster, recht, notiz) values ($1, $2, $3)", [zeile.muster, zeile.recht, zeile.notiz]);
    }
    expect(await wert()).toBeNull();

    for (const wer of PROFILE.filter((p) => !LEITUNG.includes(p)).concat(MA))
      abgewiesen(await schreiben(db, wer, VORHERSAGE_KEY, festhalten(null, [{ montag: "2026-12-07", stunden: 1, schichten: 1 }], wer)), `${wer} première`);
    expect(await wert(), "personne d'autre n'a pu poser la clé").toBeNull();

    const erste = festhalten(null, [{ montag: "2026-12-07", stunden: 118.5, schichten: 14 }], "Administrator");
    ok(await schreiben(db, "master", VORHERSAGE_KEY, erste), "master première");
    expect(await wert()).toEqual(erste);
    const zweite = festhalten(erste, [{ montag: "2026-12-14", stunden: 96, schichten: 12 }], "Geschäftsführung");
    ok(await schreiben(db, "chefin", VORHERSAGE_KEY, zweite), "chefin ajoute");
    expect((await wert()).wochen.map((w) => w.montag)).toEqual(["2026-12-14", "2026-12-07"]);

    for (const wer of PROFILE.filter((p) => !LEITUNG.includes(p)).concat(MA))
      abgewiesen(await schreiben(db, wer, VORHERSAGE_KEY, festhalten(zweite, [{ montag: "2026-12-21", stunden: 1, schichten: 1 }], wer)), `${wer} ajout`);
    expect(await wert(), "la valeur n'a pas bougé").toEqual(zweite);
  }, 600000);

  it("③ la LECTURE : qui voit la Diagnose (qm) et la Leitung lisent ; les autres et le Mitarbeiter non", async () => {
    expect(LESER.sort()).toEqual(["chefin", "master", "qm"]);
    for (const wer of LESER) {
      expect(await lesbar(wer), wer).toBe(true);
      expect(await sichtbar(wer), wer).toBe(true);
    }
    for (const wer of PROFILE.filter((p) => !LESER.includes(p)).concat(MA)) {
      expect(await lesbar(wer), wer).toBe(false);
      expect(await sichtbar(wer), wer).toBe(false);
    }
    // qm lit mais n'écrit pas
    abgewiesen(await schreiben(db, "qm", VORHERSAGE_KEY, festhalten(await wert(), [{ montag: "2026-12-21", stunden: 1, schichten: 1 }], "qm")), "qm");
  }, 300000);

  it("④ la première Vorhersage n'est JAMAIS réécrite, même par la Leitung — ajouter reste possible", async () => {
    const vorher = await wert();
    const [neueste, erste] = vorher.wochen;
    const versuche = {
      "stunden changées": { v: 1, wochen: [neueste, { ...erste, stunden: 80 }] },
      "auteur changé": { v: 1, wochen: [neueste, { ...erste, wer: "jemand" }] },
      "champ ajouté": { v: 1, wochen: [neueste, { ...erste, korrigiert: true }] },
      "semaine retirée": { v: 1, wochen: [neueste] },
      "liste vidée": { v: 1, wochen: [] },
      "seconde entrée du même montag": { v: 1, wochen: [neueste, erste, { ...erste, stunden: 1, am: "2026-12-14T00:00:00.000Z" }] },
      "valeur illisible": "kaputt",
      "forme nue réécrite": [neueste, { ...erste, schichten: 2 }],
    };
    for (const wer of LEITUNG) {
      for (const [was, v] of Object.entries(versuche)) {
        const r = await schreiben(db, wer, VORHERSAGE_KEY, v);
        expect(r.ok, `${wer} · ${was}`).toBe(false);
        expect(r.code, `${wer} · ${was} : ${r.message}`).toBe("42501");
        expect(r.message, `${wer} · ${was} : refusé par la garde de contenu`).toMatch(/festgehalten|nie überschrieben/);
      }
      const weg = await loeschen(wer, VORHERSAGE_KEY);
      expect(weg.ok === false ? weg.code : weg.n, `${wer} · DELETE`).toSatisfy((x) => x === "42501" || x === 0);
    }
    expect(await wert(), "chaque semaine figée intacte").toEqual(vorher);
    // ajouter reste possible (la Leitung), et l'ordre des entrées ne compte pas
    const dritte = festhalten(vorher, [{ montag: "2026-12-21", stunden: 90, schichten: 11 }], "Administrator");
    ok(await schreiben(db, "master", VORHERSAGE_KEY, dritte), "master ajoute la troisième");
    ok(await schreiben(db, "chefin", VORHERSAGE_KEY, { v: 1, wochen: [...dritte.wochen].reverse() }), "même contenu, autre ordre");
    expect((await wert()).wochen.map((w) => w.montag).sort()).toEqual(["2026-12-07", "2026-12-14", "2026-12-21"]);
    // hors session cliente (service, semis) : la garde se tait
    await setzen(db, "state:zwilling-vorhersage-banc", { v: 1, wochen: [] });
    expect((await q("select count(*)::int n from public.app_state where key = 'state:zwilling-vorhersage-banc'"))[0].n).toBe(1);
  }, 300000);

  it("④ bis — la fenêtre des 52 semaines du client reste jouable ; le monde demo: suit la même garde", async () => {
    const DEMO = "demo:" + VORHERSAGE_KEY;
    // 52 semaines figées (semis), puis le magasin en ajoute une : la plus ancienne sort de la fenêtre
    let liste = null;
    for (let i = 0; i < VORHERSAGE_MAX_WOCHEN; i++) liste = festhalten(liste, [{ montag: montag(i), stunden: 10 + i, schichten: 2 }]);
    expect(liste.wochen).toHaveLength(VORHERSAGE_MAX_WOCHEN);
    await setzen(db, DEMO, liste);
    expect(await lesbar("master", DEMO)).toBe(true);
    expect(await lesbar("lnb", DEMO)).toBe(false);
    const danach = festhalten(liste, [{ montag: montag(VORHERSAGE_MAX_WOCHEN), stunden: 99, schichten: 9 }]);
    expect(danach.wochen).toHaveLength(VORHERSAGE_MAX_WOCHEN);
    expect(danach.wochen.some((w) => w.montag === montag(0))).toBe(false);
    ok(await schreiben(db, "master", DEMO, danach), "fenêtre de 52");
    // mais une semaine récente ne sort pas, et une semaine figée de demo: ne se réécrit pas
    const ohneMitte = { v: 1, wochen: danach.wochen.filter((w) => w.montag !== montag(20)) };
    expect(await schreiben(db, "master", DEMO, ohneMitte)).toMatchObject({ ok: false, code: "42501", message: expect.stringContaining(montag(20)) });
    const umgeschrieben = { v: 1, wochen: danach.wochen.map((w) => (w.montag === montag(30) ? { ...w, stunden: 0 } : w)) };
    expect(await schreiben(db, "chefin", DEMO, umgeschrieben)).toMatchObject({ ok: false, code: "42501", message: expect.stringContaining(montag(30)) });
    abgewiesen(await schreiben(db, "lnb", DEMO, festhalten(danach, [{ montag: montag(60), stunden: 1, schichten: 1 }])), "lnb demo");
    expect(await wert(DEMO)).toEqual(danach);
  }, 300000);

  it("⑤ l'inverse : garde retirée, lecture désarmée, chaque semaine figée intacte ; rejouable", async () => {
    const vorher = await q("select key, value, version from public.app_state where key in ($1, $2) order by key", [VORHERSAGE_KEY, "demo:" + VORHERSAGE_KEY]);
    expect(vorher).toHaveLength(2);
    await db.exec(INV);
    await db.exec(INV);   // rejouable
    expect(await q("select key, value, version from public.app_state where key in ($1, $2) order by key", [VORHERSAGE_KEY, "demo:" + VORHERSAGE_KEY])).toEqual(vorher);
    expect((await q("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_19v_app_state_zwilling_vorhersage'"))[0].n).toBe(0);
    expect((await q("select public.dokumente_probe_paritaet() p"))[0].p).toMatchObject({ fehlt: [], zuviel: [] });
    expect(await q("select scharf s from public.app_state_lesematrix where grundschluessel = $1", [VORHERSAGE_KEY])).toEqual([{ s: false }]);
    expect(await q("select recht r from public.app_state_schreibmatrix_ergaenzung where muster = $1", [VORHERSAGE_KEY])).toEqual([{ r: "sonder.vollzugriff" }]);
    // la migration rejouée par-dessus : tout revient, données toujours intactes
    await db.exec(MIG);
    expect(await q("select key, value, version from public.app_state where key in ($1, $2) order by key", [VORHERSAGE_KEY, "demo:" + VORHERSAGE_KEY])).toEqual(vorher);
    expect((await q("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_19v_app_state_zwilling_vorhersage'"))[0].n).toBe(1);
    expect(await lesbar("lnb")).toBe(false);
  }, 300000);
});
