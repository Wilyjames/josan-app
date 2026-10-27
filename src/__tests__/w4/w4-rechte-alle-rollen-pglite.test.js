// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — LES 16 RÔLES, TOUS RÉGLÉS.
//
//  Inhaber (via coordination) : « Nachweis, dass ALLE 16 Rollen in der
//  Rechte-Einheit vollständig eingerichtet sind ». Après 030000–030200 :
//  ① l'enum `rolle` = les 16 rôles de la matrice ; ② chaque droit du
//  catalogue a une décision par rôle (ligne ou pas de ligne, jamais null),
//  et chaque rôle a des lignes — mitarbeiter excepté, NOMMÉ : il ne garde
//  aucun droit nommé depuis l'Inhaber-Entscheid ② (verdienst_eigen) ;
//  ③ hat_recht (serveur) = hatRecht (écran) pour chaque rôle × chaque droit ;
//  ④ menu = droit par rôle ; ⑤ rechte_setzen vise chaque rôle (Administrator
//  seul appelant) et KOPPLUNG_NIE tient ; ⑥ la table de la doc = la base.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { w4Datenbank, tabelleAusDb, tabelleAusDoc, ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { setRechteZeilen, ROLLE_ZU_DROLE, ANSICHT_BRAUCHT, KOPPLUNG_NIE } from "../../lib/rechteSpeicher.js";
import { hatRecht } from "../../lib/rechte.js";
import { ansichtenVon } from "../../lib/roles.js";

const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000051${String(i).padStart(2, "0")}`;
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
const setzen = (sub, rolle, liste) => als(rolle, sub, () =>
  q("select public.rechte_setzen($1::jsonb) as r", [JSON.stringify(liste)]));
const zeilen = () => q("select rolle::text as rolle, permission from public.role_permissions");
let katalog = [];

beforeAll(async () => {
  db = await w4Datenbank();
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2)", [uid(i), `${r}.w4r@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)",
      [uid(i), `${r}.w4r@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  katalog = (await q("select recht from public.rechte_katalog order by 1")).map((x) => x.recht);
}, 120000);
afterAll(() => setRechteZeilen([]));

describe("W4 — alle 16 Rollen vollständig eingerichtet", () => {
  it("① das Enum rolle sind genau die 16 Rollen der Matrix, und jedes Konto trägt seine", async () => {
    const e = (await q("select unnest(enum_range(null::public.rolle))::text as r")).map((x) => x.r);
    // MESURÉ 27.10.2026 : l'enum porte une 17e valeur, `einsatzplaner` (rôle v1,
    // 20260717000001), sans profil d'écran (drole_aus_rolle → null) — signalé à
    // la coordination, pas rangé parmi les 16.
    expect([...e].sort()).toEqual([...ROLLEN, "einsatzplaner"].sort());
    expect((await q("select public.drole_aus_rolle('einsatzplaner') as d"))[0].d).toBe(null);
    for (const [i, r] of ROLLEN.entries())
      expect((await als(r, uid(i), () => q("select public.aktuelle_rollen() as a")))[0].a, r).toEqual([r]);
  });

  it("② jedes Katalog-Recht hat je Rolle eine Entscheidung; jede Rolle hat Zeilen (mitarbeiter benannt)", async () => {
    const rows = await zeilen();
    expect(katalog.length).toBeGreaterThan(250);
    const ohneKatalog = [...new Set(rows.map((x) => x.permission))].filter((p) => !katalog.includes(p));
    expect(ohneKatalog).toEqual([]);
    const leer = ROLLEN.filter((r) => !rows.some((x) => x.rolle === r));
    // Inhaber 27.10.2026 (Entscheid ②) : « Mitarbeiter sieht keine eigenen € » — son
    // seul droit nommé est parti ; ses lignes à lui passent par auth.uid() (RLS).
    expect(leer).toEqual(["mitarbeiter"]);
    for (const [i, r] of ROLLEN.entries()) {
      const u = await als(r, uid(i), () =>
        q("select k.recht, public.hat_recht(k.recht) as v from public.rechte_katalog k"));
      expect(u.length).toBe(katalog.length);
      expect(u.filter((x) => typeof x.v !== "boolean").map((x) => x.recht), `${r}: null`).toEqual([]);
    }
  });

  it("③ hat_recht (Server) = hatRecht (Bildschirm), je Rolle × je Recht", async () => {
    const rows = await zeilen();
    setRechteZeilen(rows);
    const abw = [];
    for (const [i, r] of ROLLEN.entries()) {
      const u = await als(r, uid(i), () =>
        q("select k.recht, public.hat_recht(k.recht) as v from public.rechte_katalog k"));
      for (const x of u) if (hatRecht(x.recht, ROLLE_ZU_DROLE[r]) !== x.v) abw.push(`${r} ${x.recht}: Server ${x.v}`);
    }
    setRechteZeilen([]);
    expect(abw).toEqual([]);
  });

  it("④ Menü = Recht je Rolle (Tabelle und Bildschirm)", async () => {
    const rows = await zeilen();
    const hat = (r, p) => rows.some((x) => x.rolle === r && x.permission === p);
    const luecken = [];
    for (const r of ROLLEN)
      for (const [v, ps] of Object.entries(ANSICHT_BRAUCHT))
        if (hat(r, "ansicht." + v)) for (const p of ps) if (!hat(r, p)) luecken.push(`${r}: ${v} ohne ${p}`);
    setRechteZeilen(rows);
    for (const r of ROLLEN.filter((x) => x !== "mitarbeiter"))
      for (const v of ansichtenVon(ROLLE_ZU_DROLE[r]))
        for (const p of ANSICHT_BRAUCHT[v] || []) if (!hat(r, p)) luecken.push(`${r} sieht ${v} ohne ${p}`);
    setRechteZeilen([]);
    expect(luecken).toEqual([]);
  });

  it("⑤ rechte_setzen trifft jede Rolle — nur der Administrator ruft; KOPPLUNG_NIE hält", async () => {
    const TL = uid(ROLLEN.indexOf("teamleiter"));
    const PROBE = "sonder.werksreset";
    for (const [i, r] of ROLLEN.entries()) {
      expect(await fehler(setzen(TL, "teamleiter", [{ rolle: r, recht: PROBE, an: true }])), r).toMatch(/Rechte ändern/);
      if (r === "administrator") {
        expect(await fehler(setzen(ADMIN, "administrator", [{ rolle: r, recht: PROBE, an: false }]))).toMatch(/behält jedes Recht/);
        continue;
      }
      const vorher = (await zeilen()).some((x) => x.rolle === r && x.permission === PROBE);
      await setzen(ADMIN, "administrator", [{ rolle: r, recht: PROBE, an: !vorher }]);
      expect((await als(r, uid(i), () => q("select public.hat_recht($1) as v", [PROBE])))[0].v, r).toBe(!vorher);
      await setzen(ADMIN, "administrator", [{ rolle: r, recht: PROBE, an: vorher }]);
      expect((await als(r, uid(i), () => q("select public.hat_recht($1) as v", [PROBE])))[0].v, r).toBe(vorher);
      // un menu de paie / médical donné n'emporte jamais un droit KOPPLUNG_NIE
      const geschuetzt = async () => (await zeilen()).filter((x) => x.rolle === r && KOPPLUNG_NIE.includes(x.permission)).map((x) => x.permission).sort();
      const g0 = await geschuetzt();
      const menues = ["ansicht.lohn", "ansicht.loehne", "ansicht.lohnmonat", "ansicht.medizinisch"];
      const hatte = (await zeilen()).filter((x) => x.rolle === r && menues.includes(x.permission)).map((x) => x.permission);
      await setzen(ADMIN, "administrator", menues.map((m) => ({ rolle: r, recht: m, an: true })));
      expect(await geschuetzt(), r).toEqual(g0);
      const weg = menues.filter((m) => !hatte.includes(m));
      if (weg.length) await setzen(ADMIN, "administrator", weg.map((m) => ({ rolle: r, recht: m, an: false })));
    }
    for (const p of KOPPLUNG_NIE)
      expect(await fehler(db.query("insert into public.ansicht_rechte (ansicht, permission) values ('lohn', $1)", [p])), p)
        .toMatch(/kopplung_nie/);
  });

  it("⑥ die Tabelle Rolle × Recht in der Doku ist die Datenbank", async () => {
    expect(tabelleAusDoc()).toBe(await tabelleAusDb(db));
  });
});
