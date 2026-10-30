// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — « MODULE JE PROFIL », 16 RÔLES ×
//  CHAQUE MODULE × 4 MODES, SUR LA BASE.
//
//  Inhaber (via coordination) : « Bank für alle 16 Rollen × Module × 4 Modi
//  (Lesen öffnet Ansicht ohne „Keine Berechtigung“, Schreiben ohne Lesen
//  verweigert Lesen, kein Modus = Menü weg + Server verweigert) ».
//  Chaque passage : les lignes calculées par `modulAenderungen` partent par
//  `rechte_setzen` (Administrator), puis le SERVEUR (hat_recht, compte du
//  rôle) et l'ÉCRAN (ansichtenVon, table chargée) disent le même mode ; puis
//  le rôle est remis à son état.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { w4Datenbank, ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { setRechteZeilen, ROLLE_ZU_DROLE, KOPPLUNG_NIE } from "../../lib/rechteSpeicher.js";
import { ansichtenVon } from "../../lib/roles.js";
import { modulListe, modusVon, modulAenderungen, modiFuer, MODI } from "../../lib/rechteModule.js";
import { MODUL_KARTE } from "../../lib/rechteModulKarte.js";

const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000052${String(i).padStart(2, "0")}`;
const ADMIN = uid(0);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const rechteVon = async (r) => new Set((await q("select permission from public.role_permissions where rolle = $1", [r])).map((x) => x.permission));
const alleZeilen = () => q("select rolle::text as rolle, permission from public.role_permissions");

beforeAll(async () => {
  db = await w4Datenbank();
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2)", [uid(i), `${r}.mod@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)",
      [uid(i), `${r}.mod@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 120000);
afterAll(() => setRechteZeilen([]));

describe("W4 — Module je Profil: 16 Rollen × Module × 4 Modi", () => {
  it("① jedes Menü ist ein Modul, und jedes Recht der Karte steht im Katalog", async () => {
    const kat = new Set((await q("select recht from public.rechte_katalog")).map((x) => x.recht));
    const ansichten = [...kat].filter((r) => r.startsWith("ansicht.")).map((r) => r.slice(8)).sort();
    expect(Object.keys(MODUL_KARTE).sort()).toEqual(ansichten);
    const fehlt = modulListe().flatMap((m) => [...m.liest, ...m.maskiert, ...m.schreibt]).filter((r) => !kat.has(r));
    expect(fehlt).toEqual([]);
    // « Lesen » ne porte jamais un droit KOPPLUNG_NIE
    expect(modulListe().flatMap((m) => m.liest).filter((p) => KOPPLUNG_NIE.includes(p))).toEqual([]);
  });

  it("② der Administrator: jedes Modul, nicht abwählbar (Bildschirm und Server)", async () => {
    for (const m of modulListe()) expect(() => modulAenderungen("master", m.ansicht, "kein", new Set())).toThrow(/Administrator/);
    expect(await fehler(als("administrator", ADMIN, () =>
      q("select public.rechte_setzen($1::jsonb)", [JSON.stringify([{ rolle: "administrator", recht: "ansicht.plan", an: false }])]))))
      .toMatch(/behält jedes Recht/);
  });

  it("③ 14 Rollen (ohne Mitarbeiter, ③b) × jedes Modul × jeder Modus: Server und Bildschirm sagen denselben Modus", async () => {
    const abw = [];
    let n = 0;
    for (const [i, r] of ROLLEN.entries()) {
      if (r === "administrator") continue;
      if (r === "mitarbeiter") continue;   // K1-MA-SCHUTZ · QCM S1.b : Spalte gesperrt — eigener Fall ③b
      const d = ROLLE_ZU_DROLE[r];
      const ursprung = await rechteVon(r);
      for (const m of modulListe()) {
        for (const ziel of MODI) {
          if (!m.modi.includes(ziel)) {   // un module sans écriture refuse le mode
            expect(() => modulAenderungen(d, m.ansicht, ziel, ursprung)).toThrow(/nichts zu schreiben/);
            continue;
          }
          if (!modiFuer(d, m).includes(ziel)) {   // GF : l'écriture est fixe (unentziehbar)
            expect(() => modulAenderungen(d, m.ansicht, ziel, ursprung)).toThrow(/fest/);
            continue;
          }
          const vorher = await rechteVon(r);
          const { aenderungen, hinweise, danach } = modulAenderungen(d, m.ansicht, ziel, vorher);
          // un domaine d'écriture partagé avec un module encore en écriture reste,
          // et la fonction le DIT (hinweis) : le mode attendu est alors celui-là.
          const erwartet = modusVon(m.ansicht, danach);
          const geteilt = hinweise.some((h) => /auch Schreiben in/.test(h));
          if (erwartet !== ziel && !geteilt) abw.push(`${r} ${m.ansicht} ${ziel}: berechnet ${erwartet}`);
          if (aenderungen.length) await als("administrator", ADMIN, () =>
            q("select public.rechte_setzen($1::jsonb)", [JSON.stringify(aenderungen.map((a) => ({ rolle: r, recht: a.recht, an: a.an })))]));
          n += 1;
          const nachher = await rechteVon(r);
          const ist = modusVon(m.ansicht, nachher);
          if (ist !== erwartet) abw.push(`${r} ${m.ansicht} ${ziel}: Tabelle ${ist}, erwartet ${erwartet}`);
          // le serveur, avec le compte du rôle
          const s = (await als(r, uid(i), () => q(`select public.hat_recht($1) as menue,
              coalesce(bool_and(public.hat_recht(x)), true) as liest
              from unnest($2::text[]) x`, ["ansicht." + m.ansicht, m.liest])))[0];
          const lesen = ziel === "lesen" || ziel === "beides";
          if (s.menue !== lesen) abw.push(`${r} ${m.ansicht} ${ziel}: Server-Menü ${s.menue}`);
          if (lesen && !s.liest) abw.push(`${r} ${m.ansicht} ${ziel}: Leserecht fehlt (Keine Berechtigung)`);
          if (m.schreibt.length) {
            const w = (await als(r, uid(i), () => q("select coalesce(bool_and(public.hat_recht(x)), true) as s from unnest($1::text[]) x", [m.schreibt])))[0].s;
            const schreiben = ziel === "schreiben" || ziel === "beides";
            if (schreiben && !w) abw.push(`${r} ${m.ansicht} ${ziel}: Schreiben fehlt`);
          }
          // l'écran, table chargée
          if (r !== "mitarbeiter") {
            setRechteZeilen(await alleZeilen());
            if (ansichtenVon(d).includes(m.ansicht) !== lesen) abw.push(`${r} ${m.ansicht} ${ziel}: Menü am Bildschirm`);
            setRechteZeilen([]);
          }
          // remise à l'état
          const jetzt = await rechteVon(r);
          await q("delete from public.role_permissions where rolle = $1 and permission = any($2::text[])", [r, [...jetzt].filter((p) => !ursprung.has(p))]);
          for (const p of [...ursprung].filter((p) => !jetzt.has(p)))
            await q("insert into public.role_permissions (rolle, permission) values ($1, $2) on conflict do nothing", [r, p]);
        }
      }
    }
    expect(abw).toEqual([]);
    expect(n).toBeGreaterThan(15 * 60 * 2);
  }, 600000);

  it("③b Mitarbeiter (QCM S1.b): jedes Modul gesperrt — der Server lehnt ab, keine Zeile entsteht", async () => {
    const ursprung = await rechteVon("mitarbeiter");
    let n = 0;
    for (const m of modulListe()) {
      const ziel = m.modi.includes("beides") ? "beides" : "lesen";
      const { aenderungen } = modulAenderungen("mitarbeiter", m.ansicht, ziel, ursprung);
      const geben = aenderungen.filter((a) => a.an);
      if (!geben.length) continue;
      const e = await fehler(als("administrator", ADMIN, () =>
        q("select public.rechte_setzen($1::jsonb)", [JSON.stringify(geben.map((a) => ({ rolle: "mitarbeiter", recht: a.recht, an: true })))])));
      expect(e, m.ansicht).toMatch(/Spalte „Mitarbeiter“ ist gesperrt/);
      n += 1;
    }
    expect(n).toBe(modulListe().length);
    expect(await rechteVon("mitarbeiter")).toEqual(ursprung);
  });

  it("④ Schreiben ohne Lesen verweigert das Lesen; Kein nimmt Menü und Schreiben", async () => {
    const r = "kraftstoff", d = "kraftstoff", sub = uid(ROLLEN.indexOf(r));
    const ursprung = await rechteVon(r);
    const setzen = async (ansicht, ziel) => {
      const { aenderungen } = modulAenderungen(d, ansicht, ziel, await rechteVon(r));
      if (aenderungen.length) await als("administrator", ADMIN, () =>
        q("select public.rechte_setzen($1::jsonb)", [JSON.stringify(aenderungen.map((a) => ({ rolle: r, recht: a.recht, an: a.an })))]));
    };
    await setzen("fuel", "schreiben");
    const a = (await als(r, sub, () => q("select public.hat_recht('ansicht.fuel') as m, public.hat_recht('schreiben.kraftstoff') as s")))[0];
    expect(a).toEqual({ m: false, s: true });
    await setzen("fuel", "kein");
    const b = (await als(r, sub, () => q("select public.hat_recht('ansicht.fuel') as m, public.hat_recht('schreiben.kraftstoff') as s")))[0];
    expect(b).toEqual({ m: false, s: false });
    for (const p of [...ursprung]) await q("insert into public.role_permissions (rolle, permission) values ($1, $2) on conflict do nothing", [r, p]);
  });
});
