// ============================================================
//  K-R4 (plan 1217, compte 3, 19.12.2026) — 20261219681900 v2_signal_kreislauf_1219 : QUI a posé chaque état, dans la base.
//  Monde INVENTÉ (m2-s-droits/_welt.js). La migration est ÉCRITE, jamais appliquée hors de ce monde.
//  ① chaque état reçoit son compte et sa fiche Mitarbeiter au premier passage, posés par la base (le client ne peut rien
//  forcer) ; ② un autre geste plus tard ne réécrit pas le « qui » d'un état déjà posé ; ③ droits de la table inchangés ;
//  ④ l'inverse remet le déclencheur de R4 et retire les huit colonnes, la table et ses marques restent.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const INV = "supabase/rollback/20261219681900_v2_signal_kreislauf_1219_inverse.sql";
const D = "dossier:schicht:schicht|kw51-2026|0|3";
const FREMD = "33333333-3333-3333-3333-333333333333";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const J = (x) => JSON.stringify(x);
const als = async (k, sql, p = []) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await q(sql, p); await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const WER = "select gelesen_von, gelesen_ma, uebernommen_von, uebernommen_ma, ausgefuehrt_von, ergebnis_geprueft_von from public.v2_signal_marken where dossier_id = $1";

beforeAll(async () => {
  db = await weltAufbauen();
  await q("update public.profiles set mitarbeiter_id = 'el-eins' where id = $1", [KONTEN.einsatzleiter.sub]);
}, 300_000);
afterAll(async () => { if (db) await db.close(); });

describe("K-R4 · v2_signal_marken : qui par état", () => {
  it("① premier passage : compte + fiche Mitarbeiter posés par la base ; un « von » envoyé par le client est ignoré", async () => {
    expect(await als("einsatzleiter", `insert into public.v2_signal_marken (dossier_id, profil, gelesen_am, gelesen_von, uebernommen_von)
      values ($1, 'einsatzleiter', now(), $2, $2) returning profil`, [D, FREMD])).toEqual([{ profil: "einsatzleiter" }]);
    expect(await als("einsatzleiter", WER, [D])).toEqual([{ gelesen_von: KONTEN.einsatzleiter.sub, gelesen_ma: "el-eins", uebernommen_von: null, uebernommen_ma: null, ausgefuehrt_von: null, ergebnis_geprueft_von: null }]);
  });
  it("② un état suivant reçoit son « qui » ; le « qui » d'un état posé ne se réécrit jamais", async () => {
    await q("update public.profiles set mitarbeiter_id = 'el-zwei' where id = $1", [KONTEN.einsatzleiter.sub]);
    await als("einsatzleiter", `insert into public.v2_signal_marken (dossier_id, profil, uebernommen_am) values ($1, 'einsatzleiter', now())
      on conflict (dossier_id, profil) do update set uebernommen_am = excluded.uebernommen_am, gelesen_von = $2, gelesen_ma = 'x'`, [D, FREMD]);
    const [r] = await als("einsatzleiter", WER, [D]);
    expect(r).toEqual({ gelesen_von: KONTEN.einsatzleiter.sub, gelesen_ma: "el-eins", uebernommen_von: KONTEN.einsatzleiter.sub, uebernommen_ma: "el-zwei", ausgefuehrt_von: null, ergebnis_geprueft_von: null });
    await als("einsatzleiter", "update public.v2_signal_marken set uebernommen_am = now(), uebernommen_von = null, uebernommen_ma = null where dossier_id = $1", [D]);
    expect((await als("einsatzleiter", WER, [D]))[0].uebernommen_ma).toBe("el-zwei");
  });
  it("③ droits inchangés : un autre profil ne lit ni ne pose ; aucune suppression", async () => {
    expect(await als("chefin", "select * from public.v2_signal_marken")).toEqual([]);
    expect(await als("ma", "insert into public.v2_signal_marken (dossier_id, profil, gelesen_am) values ($1, 'mitarbeiter', now())", [D])).toBe("42501");
    expect(await als("einsatzleiter", "delete from public.v2_signal_marken where dossier_id = $1 returning 1", [D])).toBe("42501");
  });
  it("④ l'inverse : déclencheur de R4, huit colonnes retirées, marques gardées", async () => {
    await db.exec(lies(INV));
    const spalten = (await q("select column_name from information_schema.columns where table_schema = 'public' and table_name = 'v2_signal_marken' and column_name ~ '_(von|ma)$' order by 1")).map((x) => x.column_name);
    expect(spalten).toEqual(["geaendert_von"]);
    expect(await als("einsatzleiter", "select gelesen_am is not null as g, uebernommen_am is not null as u, geaendert_von from public.v2_signal_marken where dossier_id = $1", [D]))
      .toEqual([{ g: true, u: true, geaendert_von: KONTEN.einsatzleiter.sub }]);
    expect(await als("einsatzleiter", "update public.v2_signal_marken set ausgefuehrt_am = now() where dossier_id = $1 returning ausgefuehrt_am is not null as a", [D])).toEqual([{ a: true }]);
  });
});
