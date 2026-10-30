// ============================================================
//  K4 · K05.22 (30.10.2026) — migration 20261031110400.
//  Den Wochenplan schreibt, wer `schreiben.plan` hat — an JEDER Schreib-Tür
//  (RPC plan_woche_schreiben, Policies der Plan-Tabellen), ohne eine
//  Rechtezeile anzufassen.
//   ① schreiben.plan liegt im Standard bei administrator, geschaeftsfuehrung,
//     einsatzleiter ; role_permissions je Rolle vorher = nachher ;
//   ② teamleiter, kraftstoff, fuhrpark, materialwirtschaft, ln_manager :
//     42501 beim Plan-Schreiben (neue Woche, Uhrzeit, Kasten) ;
//   ③ administrator, geschaeftsfuehrung, einsatzleiter schreiben ;
//   ④ wie der Client (planRechtFehler) : LN schreibt nur seine Spalten
//     (rn, Tag ln/re), Material nur seine Positionen — mehr nicht ;
//   ⑤ die Policies verlangen schreiben.plan (REST : 0 Zeilen / 42501) ;
//   ⑥ der Mitarbeiter schreibt seine Zellen wie bisher (trg_15 wortgleich).
//  ROT auf der Basis (ohne die Migration), GRÜN auf dem Kopf.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { spielen, MIG } from "../bugs947/l15/_pglite-dekor.js";
import { r32Base } from "../w4/_r32.js";
import { U, setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";

const MIGRATION = "20261031110400_k4_k05_plan_schreiben.sql";
const DA = fs.existsSync(path.join(MIG, MIGRATION));

const SCHREIBEN = ["master", "chefin", "einsatzleiter"];
const GESPERRT = ["teamleiter", "kraftstoff", "fuhrpark", "material", "lnb"];
const POLICIES = {
  plan_wochen: ["insert", "update", "delete"], plan_bloecke: ["insert", "update", "delete"],
  schichten: ["insert", "update", "delete"], schicht_zeilen: ["insert", "update", "delete"],
  zuweisungen: ["insert", "update", "delete"], baustellen_hinweise: ["insert", "update", "delete"],
};

let db;
let vorher;
let nachher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const lesenAls = (wer, t) => als(wer, async () => (await q("select public.plan_woche_lesen($1) r", [t]))[0].r);
const schreibenAls = (wer, t, woche, gelesen) => als(wer, async () =>
  (await q("select public.plan_woche_schreiben($1, $2, $3) r", [t, JSON.stringify(woche), gelesen ? JSON.stringify(gelesen) : null]))[0].r);
/** Der Weg des Clients : lesen, entpacken, ändern, packen, mit `gelesen` schreiben. */
async function clientAendern(wer, t, fn) {
  const l = await lesenAls(wer, t);
  const w = unpackWeek(l.woche);
  fn(w);
  return schreibenAls(wer, t, packWeek(w), l.gelesen);
}
const MONDAY = "2026-11-09T00:00:00.000Z";
function woche(t, n = 2) {
  const blocks = Array.from({ length: n }, (_, i) => {
    const b = emptyBlock();
    b.addr = `Teststraße ${i}`; b.titles = Array(7).fill(`Baustelle ${t} ${i}`);
    b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: `Kunde ${i}`, anr: `A-${i}` };
    b.days[1] = { ...b.days[1], uhrzeit: "07:00 - 15:00", kunde: `Kunde ${i}` };
    b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "Monteur", gemeldet: `Person ${i}`, abgerechnet: "", auto: "" })) }];
    b.mat = [{ tag: 0, name: `Bagger ${i}`, menge: "1", status: "", standort: "" }];
    return b;
  });
  // Wie die Oberfläche : was gespeichert wird, ist schon einmal entpackt
  // (normFunktion & Co.) — sonst unterschiede sich jede Lesung vom Speicher.
  return packWeek(unpackWeek(packWeek({ tag: t, monday: MONDAY, blocks })));
}
async function neueWoche(t) {
  const r = await schreibenAls("master", t, woche(t), null);
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
}
const zaehlen = () => q(`select rolle::text rolle, count(*)::int n,
  count(*) filter (where permission = 'plan.write')::int plan_write,
  count(*) filter (where permission = 'schreiben.plan')::int schreiben_plan
  from public.role_permissions group by 1 order by 1`);
const trg15 = () => q(`select p.proname, md5(p.prosrc) h from pg_proc p
  where p.pronamespace = 'public'::regnamespace
    and p.oid in (select t.tgfoid from pg_trigger t where t.tgrelid = 'public.app_state'::regclass and t.tgname like 'trg_15%')
  order by 1`);

beforeAll(async () => {
  db = await r32Base({ ohne: [MIGRATION] });
  vorher = { rechte: await zaehlen(), trg15: await trg15() };
  if (DA) await spielen(db, MIGRATION);
  nachher = { rechte: await zaehlen(), trg15: await trg15() };
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① die Rechte", () => {
  it("schreiben.plan liegt bei administrator, einsatzleiter, geschaeftsfuehrung — und nur dort", async () => {
    const r = await q("select rolle::text r from public.role_permissions where permission = 'schreiben.plan' order by 1");
    expect(r.map((x) => x.r)).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung"]);
    const w = await q("select rolle::text r from public.role_permissions where permission = 'plan.write' order by 1");
    expect(w.map((x) => x.r), "plan.write unverändert breit").toEqual(expect.arrayContaining(
      ["teamleiter", "kraftstoff", "fuhrpark", "materialwirtschaft", "ln_manager"]));
  });
  it("role_permissions : je Rolle vorher = nachher (keine Zeile vergeben, entzogen, zurückgesetzt)", () => {
    expect(nachher.rechte).toEqual(vorher.rechte);
    expect(vorher.rechte.length).toBeGreaterThan(5);
  });
  it("die Migration nennt keine Rolle", () => {
    expect(DA, "Migration fehlt").toBe(true);
    const sql = fs.readFileSync(path.join(MIG, MIGRATION), "utf8").split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    expect(sql).not.toMatch(/'(administrator|geschaeftsfuehrung|einsatzleiter|teamleiter|kraftstoff|fuhrpark|materialwirtschaft|ln_manager|master|chefin|lnb|material|mitarbeiter)'/);
    expect(sql).not.toMatch(/role_permissions/);
  });
});

describe("② gesperrt : 42501", () => {
  it.each(GESPERRT)("%s : neue Woche, Uhrzeit, Kasten weg — 42501", async (wer) => {
    const T = "k0522-" + wer;
    const e1 = await fehler(schreibenAls(wer, T + "-neu", woche(T + "-neu"), null));
    expect(e1 && e1.code, `${wer} neue Woche`).toBe("42501");
    await neueWoche(T);
    const e2 = await fehler(clientAendern(wer, T, (w) => { w.blocks[0].days[0].uhrzeit = "06:00 - 14:00"; }));
    expect(e2 && e2.code, `${wer} Uhrzeit`).toBe("42501");
    const e3 = await fehler(clientAendern(wer, T, (w) => { w.blocks = w.blocks.slice(1); }));
    expect(e3 && e3.code, `${wer} Kasten weg`).toBe("42501");
    const e4 = await fehler(clientAendern(wer, T, (w) => { w.blocks[0].pers[0].perDay[0].auto = "X"; }));
    expect(e4 && e4.code, `${wer} mit Auto`).toBe("42501");
    const l = await lesenAls("master", T);
    expect(unpackWeek(l.woche).blocks.length).toBe(2);
    expect(unpackWeek(l.woche).blocks[0].days[0].uhrzeit).toBe("07:00 - 15:00");
  }, 120000);
});

describe("③ Administrator, Geschäftsführung, Einsatzleitung schreiben", () => {
  it.each(SCHREIBEN)("%s : neue Woche, Uhrzeit, Kasten weg", async (wer) => {
    const T = "k0522-ok-" + wer;
    const r1 = await schreibenAls(wer, T, woche(T), null);
    expect(r1, JSON.stringify(r1)).toMatchObject({ ok: true });
    expect(await clientAendern(wer, T, (w) => { w.blocks[0].days[0].uhrzeit = "06:00 - 14:00"; })).toMatchObject({ ok: true });
    expect(await clientAendern(wer, T, (w) => { w.blocks = w.blocks.slice(1); })).toMatchObject({ ok: true });
    expect(unpackWeek((await lesenAls("master", T)).woche).blocks.length).toBe(1);
  }, 120000);
});

describe("④ die Spalten, wie der Client", () => {
  it("LN-Management : Rechnungs-Nr. und RE/LN des Tages (mit Stand) — ja ; Material, Uhrzeit — 42501", async () => {
    const T = "k0522-ln";
    await neueWoche(T);
    const r = await clientAendern("lnb", T, (w) => {
      w.blocks[1].rechnr = "RE-2026-77";
      w.blocks[1].days[0] = { ...w.blocks[1].days[0], re: "X", ln: "X", stand: { am: "2026-10-30T10:00:00.000Z", von: "LN" } };
    });
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    const w = unpackWeek((await lesenAls("master", T)).woche);
    expect(w.blocks[1].rechnr).toBe("RE-2026-77");
    expect(w.blocks[1].days[0].re).toBe("X");
    const e1 = await fehler(clientAendern("lnb", T, (x) => { x.blocks[0].mat[0].menge = "9"; }));
    expect(e1 && e1.code).toBe("42501");
    const e2 = await fehler(clientAendern("lnb", T, (x) => { x.blocks[0].rechnr = "RE-1"; x.blocks[0].days[2].uhrzeit = "08:00"; }));
    expect(e2 && e2.code).toBe("42501");
  }, 120000);
  it("Materialwirtschaft : Positionen — ja ; Rechnungs-Nr., Person — 42501", async () => {
    const T = "k0522-mat";
    await neueWoche(T);
    const r = await clientAendern("material", T, (w) => {
      w.blocks[0].mat[0].menge = "3";
      w.blocks[0].mat.push({ tag: 1, name: "Kran", menge: "1", status: "", standort: "" });
    });
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect(unpackWeek((await lesenAls("master", T)).woche).blocks[0].mat.length).toBe(2);
    const e1 = await fehler(clientAendern("material", T, (x) => { x.blocks[0].rechnr = "RE-9"; }));
    expect(e1 && e1.code).toBe("42501");
    const e2 = await fehler(clientAendern("material", T, (x) => { x.blocks[0].pers[0].perDay[1].gemeldet = "Fremd"; }));
    expect(e2 && e2.code).toBe("42501");
  }, 120000);
  it("ohne Lesung : erst_lesen wie bisher ; ein Konflikt bleibt kasten_geaendert", async () => {
    const T = "k0522-cas";
    await neueWoche(T);
    expect((await schreibenAls("lnb", T, woche(T), null)).code).toBe("erst_lesen");
    const alt = await lesenAls("lnb", T);
    expect(await clientAendern("master", T, (w) => { w.blocks[0].days[0].kunde = "Neu"; })).toMatchObject({ ok: true });
    const w = unpackWeek(alt.woche); w.blocks[0].rechnr = "RE-5";
    expect((await schreibenAls("lnb", T, packWeek(w), alt.gelesen)).code).toBe("kasten_geaendert");
  }, 120000);
});

describe("⑤ die Policies", () => {
  it("jede Schreib-Policy der Plan-Tabellen verlangt schreiben.plan", async () => {
    const p = await q(`select tablename t, policyname n, cmd, coalesce(qual, '') || ' ' || coalesce(with_check, '') e
      from pg_policies where schemaname = 'public' and tablename = any($1) and cmd <> 'SELECT' order by 1, 2`, [Object.keys(POLICIES)]);
    for (const [t, cmds] of Object.entries(POLICIES)) {
      for (const c of cmds) {
        const z = p.filter((x) => x.t === t && (x.cmd === c.toUpperCase() || x.cmd === "ALL"));
        expect(z.length, `${t} ${c}`).toBeGreaterThan(0);
        for (const x of z) expect(x.e, `${t}.${x.n}`).toContain("schreiben.plan");
      }
    }
  });
  it("REST : der Teamleiter ändert 0 Zeilen und legt nichts an ; die Einsatzleitung schon", async () => {
    const T = "k0522-rest";
    await neueWoche(T);
    const upd = async (wer, sql) => als(wer, async () => (await q(sql, [T])).length);
    const S = {
      plan_wochen: "update public.plan_wochen set updated_at = updated_at where tag = $1 returning 1",
      plan_bloecke: "update public.plan_bloecke b set updated_at = b.updated_at from public.plan_wochen w where w.id = b.woche_id and w.tag = $1 returning 1",
      schichten: "update public.schichten s set roh = s.roh from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where s.block_id = b.id and w.tag = $1 returning 1",
      schicht_zeilen: "update public.schicht_zeilen z set roh = z.roh from public.schichten s join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id where z.schicht_id = s.id and w.tag = $1 returning 1",
    };
    for (const [t, sql] of Object.entries(S)) {
      for (const wer of GESPERRT) expect(await upd(wer, sql), `${wer} ${t}`).toBe(0);
      expect(await upd("einsatzleiter", sql), `einsatzleiter ${t}`).toBeGreaterThan(0);
    }
    const loeschen = "delete from public.plan_wochen where tag = $1 returning 1";
    expect(await upd("teamleiter", loeschen)).toBe(0);
    const e = await als("teamleiter", () => fehler(q("insert into public.plan_wochen (tag, monday, source_key) values ('k0522-tl', '2026-11-16', 'plan:week:k0522-tl')")));
    expect(e && e.code).toBe("42501");
  }, 120000);
});

describe("⑥ der Mitarbeiter", () => {
  it("trg_15 wortgleich ; seine Menge im eigenen Kasten geht, ein fremder Kasten nicht", async () => {
    expect(nachher.trg15).toEqual(vorher.trg15);
    expect(vorher.trg15.length).toBeGreaterThan(0);
    const zelle = (name, id) => ["Monteur", name, "", "", id, ""];
    const leer = () => ["", "", "", ""];
    await setzen(db, "plan:week:K0522", {
      tag: "K0522", monday: "2026-10-19T00:00:00.000Z",
      blocks: [
        { a: "Baustelle A", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [[1, "Kabel", 5, "", ""]],
          p: [[leer(), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer(), leer(), leer()]] },
        { a: "Baustelle B", rn: "", t: ["", "B", "", "", "", "", ""], d: [], m: [[1, "Rohr", 2, "", ""]],
          p: [[leer(), zelle("Bert Brandt", "bert-b"), leer(), leer(), leer(), leer(), leer()]] },
      ],
    });
    const r = await aendern(db, "anna", "plan:week:K0522", (w) => { w.blocks[0].m[0][2] = 7; return w; });
    expect(r, r.message).toMatchObject({ ok: true });
    expect((await lesen(db, "plan:week:K0522")).value.blocks[0].m[0][2]).toBe(7);
    const n = await aendern(db, "anna", "plan:week:K0522", (w) => { w.blocks[1].m = [[1, "Rohr", 99, "", ""]]; return w; });
    expect(n.ok).toBe(false);
    expect(await als("anna", () => fehler(q("select public.plan_woche_schreiben('k0522-ma', $1::jsonb, null)", [JSON.stringify(woche("k0522-ma"))]))))
      .toMatchObject({ code: "42501" });
  }, 120000);
});
