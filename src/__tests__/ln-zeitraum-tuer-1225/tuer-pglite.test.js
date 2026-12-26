// Z2 (25.12.2026) — 20261224023000 und ihr Rückweg auf dem ganzen Migrationsbaum (PGlite) : das LN-Management schreibt den LN-Zeitraum, und nur ihn. ERFUNDENE DATEN.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const N = "20261224023000_ln_zeitraum_ln_management_1225", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const SETZEN = "select public.ln_zeitraum_setzen($1, $2, $3, $4) r", STD = { art: "standard" }, MONAT = { art: "monat" }, FREI = { art: "frei", von: "2026-12-01", bis: "2026-12-20" };
const SD = { preis: 2, schreibrechte: null, mitarbeiter: [{ id: "a", name: "Anna Arndt", start: "Übungsweg 1" }], baustellenAdr: { x: "y" }, lnZeitraeume: { "probeheim": { art: "woche", name: "Probeheim" } } };
let W; const q = async (sql, p) => (await W.query(sql, p)).rows;
const wer = (k) => q("select set_config('request.jwt.claims', $1, false)", [k ? JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" }) : ""]);
const als = async (k, p) => { await W.exec("savepoint s"); await wer(k); await W.exec("set role authenticated"); try { return (await q(SETZEN, p))[0].r; } catch (e) { await W.exec("rollback to savepoint s"); return e.code; } finally { await W.exec("reset role"); await wer(null); } };
const zeile = async () => (await q("select value::jsonb j, version::int v from public.app_state where key = 'app:stammdaten'"))[0];
const ohne = (x) => { const r = { ...x }; delete r.lnZeitraeume; return r; };
const p = (alt, neu, name = "Testdorf BÜ", k = "testdorf bu") => [name, k, JSON.stringify(alt), JSON.stringify(neu)];
beforeAll(async () => { W = await weltAufbauen(); await W.exec("set session_replication_role = replica"); await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 4) on conflict (key) do update set value = excluded.value, version = 4", [JSON.stringify(SD)]); await W.exec("set session_replication_role = origin"); }, 600000);
afterAll(async () => { if (W) await W.close(); });
const probe = (name, fn) => it(name, async () => { await W.exec("begin"); try { await fn(); } finally { await W.exec("rollback"); } });

describe("20261224023000", () => {
  probe("das LN-Management setzt, ändert und nimmt zurück ; alles andere bleibt, wie es war", async () => {
    expect((await als("lnb", p(STD, MONAT))).ok).toBe(true); let z = await zeile();
    expect(z.v).toBe(5); expect(ohne(z.j)).toEqual(ohne(SD)); expect(z.j.lnZeitraeume.probeheim).toEqual(SD.lnZeitraeume.probeheim); expect(z.j.lnZeitraeume["testdorf bu"]).toMatchObject({ art: "monat", name: "Testdorf BÜ" });
    expect((await als("lnb", p(MONAT, FREI))).eintrag).toMatchObject(FREI); expect((await als("lnb", p(FREI, STD))).ok).toBe(true); z = await zeile(); expect(z.j).toEqual(SD);
  });
  probe("kein anderes Profil bekommt ein Recht dazu", async () => { for (const k of Object.keys(KONTEN).filter((x) => !["lnb", "master"].includes(x))) expect(await als(k, p(STD, MONAT)), k).toBe("42501"); expect(await zeile()).toEqual({ j: SD, v: 4 }); });
  probe("ohne Anmeldung geht nichts", async () => { await W.exec("set role anon"); await expect(q(SETZEN, p(STD, MONAT))).rejects.toMatchObject({ code: "42501" }); });
  probe("inzwischen geändert : nichts wird überschrieben", async () => { expect(await als("lnb", p(STD, MONAT, "Probeheim", "probeheim"))).toBe("PT409"); expect(await zeile()).toEqual({ j: SD, v: 4 }); });
  probe("falsche Werte gehen nicht hinein", async () => { for (const n of [{ art: "quartal" }, {}, { art: "frei" }, { art: "frei", von: "2026-12-20", bis: "2026-12-01" }, { art: "frei", von: "x", bis: "y" }]) expect(await als("lnb", p(STD, n)), JSON.stringify(n)).toBe("22023"); expect(await als("lnb", p(STD, MONAT, " "))).toBe("22023"); expect(await als("lnb", p(STD, { art: "frei", von: "2026-02-30", bis: "2026-03-01" }))).toBe("22008"); expect((await zeile()).v).toBe(4); });
  probe("derselbe Stand noch einmal schreibt nichts", async () => { expect((await als("lnb", p(STD, STD))).ok).toBe(true); expect((await zeile()).v).toBe(4); });
  probe("der Rückweg nimmt nur die Tür weg, zweimal ausführbar, und die Migration steht wieder auf", async () => { await als("lnb", p(STD, MONAT)); await W.exec(INV); await W.exec(INV); expect(await als("lnb", p(MONAT, STD))).toBe("42883"); expect((await zeile()).j.lnZeitraeume["testdorf bu"].art).toBe("monat"); await W.exec(MIG); await W.exec(MIG); expect((await als("lnb", p(MONAT, STD))).ok).toBe(true); });
});
