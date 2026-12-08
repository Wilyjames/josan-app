// ============================================================
//  08.12.2026 · M3 — LA MIGRATION 20261208025500 (« digital » sans document → « fehlt ») ET SON INVERSE,
//  sous un vrai PostgreSQL (PGlite), TOUTES les migrations jouées avant (déclencheurs de prod compris :
//  gardes d'app_state, miroirs KV, cloche).
//  ① seules les entrées de JOUR « digital » SANS fichier passent à st "" avec korrektur_1208 { st_vorher, ts } ;
//    un « digital » avec fileId ou dateien, un « hochgeladen », un « geprueft », la clé |lnart restent à l'octet ;
//  ② une cloche par Baustelle et KW au LN-Management (dispo:lnb), nommée d'après le plan ; un plan illisible ne casse rien ;
//    une trace event_log (typ ln.digital_korrektur_1208, clés de journée seulement) ;
//  ③ rejouée : rien ne bouge (même version, pas de seconde cloche) ;
//  ④ l'inverse rend « digital » (et retire la cloche, sans l'effacer) ; rejoué, il ne fait rien ;
//    une journée où un vrai LN a été déposé entre-temps n'est pas touchée par l'inverse.
//  Rouge sur c7856fce90 : le fichier de migration n'existe pas.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { baseAufbauen, setzen, lesen } from "../w4/_ma-schreiben.js";

const MIG = "20261208025500_ln_digital_ohne_dokument_korrektur.sql";
const MIG_SQL = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
const INV_SQL = () => fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261208025500_ln_digital_ohne_dokument_korrektur_inverse.sql"), "utf8");
const LNB = "00000000-0000-4000-8000-0000000a1208";

const W1 = "02.11-08.11.26", W2 = "28.12-03.01.27", W3 = "07.12-13.12.26";   // W3 : semaine au plan ILLISIBLE (revue : la lecture ne doit rien annuler)
const DIG = { st: "digital", wer: "MA-1", quelle: "mitarbeiter", ts: "2026-11-03T08:00:00.000Z" };
const LN = {
  [`${W1}|0|1`]: DIG,
  [`${W1}|0|2`]: { ...DIG, ts: "2026-11-04T08:00:00.000Z" },
  [`${W2}|2|0`]: { st: "digital", wer: "MA-2", ts: "2026-12-28T08:00:00.000Z", baustelle: "Baustelle Süd" },
  [`${W1}|1|1`]: { ...DIG, fileId: "f-1", fname: "LN.pdf" },
  [`${W1}|1|2`]: { ...DIG, dateien: [{ fileId: "f-2", fname: "a.pdf" }] },
  [`${W1}|1|3`]: { st: "hochgeladen", wer: "MA-1", quelle: "mitarbeiter", fileId: "f-3", ts: "2026-11-05T08:00:00.000Z" },
  [`${W1}|1|4`]: { st: "geprueft", wer: "MA-1", fileId: "f-4", pruefer: "LNB", ts: "2026-11-06T08:00:00.000Z" },
  [`${W1}|0|lnart`]: { art: "papier" },
  [`${W3}|1|3`]: { st: "digital", wer: "MA-3", quelle: "mitarbeiter", ts: "2026-12-09T08:00:00.000Z" },
};
const WOCHE = { tag: W1, monday: "2026-11-02T00:00:00.000Z", blocks: [
  { a: "", rn: "", t: ["", "Baustelle Nord", "Baustelle Nord", "", "", "", ""], d: [], m: [], p: [] },
  { a: "", rn: "", t: ["Baustelle Ost", "", "", "", "", "", ""], d: [], m: [], p: [] },
] };

let db;
const admin = async (sql, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); return (await db.query(sql, p)).rows; };
const glocken = () => admin("select quelle_id, titel, text, typ, zurueckgezogen_am from public.notifications where quelle_id like 'ln-digital-1208:%' order by quelle_id");

beforeAll(async () => {
  db = await baseAufbauen({ ohne: [MIG] });
  await admin("insert into auth.users (id, email) values ($1, 'lnb@test')", [LNB]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'lnb@test', 'ln_manager', 'lnb')", [LNB]);
  await setzen(db, "plan:week:" + W1, WOCHE);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + W3, "{kaputt"]);
  await setzen(db, "state:ln", LN);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("1208 · migration de correction « digital » sans document", () => {
  let nach;
  it("① seules les journées « digital » sans fichier passent à « fehlt », avec leur trace", async () => {
    const vor = await lesen(db, "state:ln");
    await db.exec("reset role");
    await db.exec(MIG_SQL());
    nach = await lesen(db, "state:ln");
    expect(nach.version).toBe(vor.version + 1);
    for (const k of [`${W1}|0|1`, `${W1}|0|2`, `${W2}|2|0`, `${W3}|1|3`]) {
      const r = nach.value[k];
      expect(r.st, k).toBe("");
      expect(r.korrektur_1208.st_vorher).toBe("digital");
      expect(r.korrektur_1208.migration).toBe("20261208025500");
      expect(typeof r.korrektur_1208.ts).toBe("string");
      expect(r.wer).toBe(LN[k].wer);
      expect(r.ts).toBe(LN[k].ts);
    }
    expect(nach.value[`${W1}|0|1`].korrektur_1208.quelle_vorher).toBe("mitarbeiter");
    for (const k of [`${W1}|1|1`, `${W1}|1|2`, `${W1}|1|3`, `${W1}|1|4`, `${W1}|0|lnart`]) expect(nach.value[k], k).toEqual(LN[k]);
    // le miroir KV suit (déclencheur de prod)
    const m = await admin("select count(*)::int n from public.ln_kv_nachweise where quelle = 'state:ln' and st = 'digital' and coalesce(file_id, '') = ''");
    expect(m[0].n).toBe(0);
    // la trace au journal standard : le nombre et les clés de journée, aucun nom
    const ev = await admin("select payload from public.event_log where typ = 'ln.digital_korrektur_1208'");
    expect(ev.length).toBe(1);
    expect(ev[0].payload.anzahl).toBe(4);
    expect(ev[0].payload.tage).toEqual([`${W1}|0|1`, `${W1}|0|2`, `${W2}|2|0`, `${W3}|1|3`].sort());
    expect(JSON.stringify(ev[0].payload)).not.toMatch(/MA-/);
  }, 600000);

  it("② une cloche par Baustelle et KW, au LN-Management", async () => {
    const g = await glocken();
    // ordre de la requête (order by quelle_id, texte) : « 02.11… » < « 07.12… » < « 28.12… »
    expect(g.map((x) => x.quelle_id)).toEqual([`ln-digital-1208:${W1}|0`, `ln-digital-1208:${W3}|1`, `ln-digital-1208:${W2}|2`]);
    expect(g.every((x) => x.titel === "LN fehlt — digital ohne Dokument zurückgesetzt" && x.typ === "ln_digital_zurueckgesetzt")).toBe(true);
    expect(g[0].text).toContain("Baustelle Nord · KW 45");
    expect(g[2].text).toContain("Baustelle Süd · KW 53");
    expect(g[1].text).toContain("Kasten 1 · KW 50");   // plan illisible : le Kasten, sans erreur
  });

  it("③ rejouée : rien ne bouge", async () => {
    await db.exec("reset role");
    await db.exec(MIG_SQL());
    const encore = await lesen(db, "state:ln");
    expect(encore.version).toBe(nach.version);
    expect(encore.value).toEqual(nach.value);
    expect((await glocken()).length).toBe(3);
  });

  it("④ l'inverse rend « digital » aux coquilles intactes, pas à une journée re-déposée ; rejoué il ne fait rien", async () => {
    const neu = { ...nach.value, [`${W1}|0|2`]: { st: "hochgeladen", wer: "MA-1", quelle: "mitarbeiter", fileId: "f-9", ts: "2026-12-08T09:00:00.000Z" } };
    await setzen(db, "state:ln", neu);
    await db.exec("reset role");
    await db.exec(INV_SQL());
    const r = await lesen(db, "state:ln");
    expect(r.value[`${W1}|0|1`]).toEqual(LN[`${W1}|0|1`]);
    expect(r.value[`${W2}|2|0`]).toEqual(LN[`${W2}|2|0`]);
    expect(r.value[`${W3}|1|3`]).toEqual(LN[`${W3}|1|3`]);
    expect(r.value[`${W1}|0|2`].st).toBe("hochgeladen");
    for (const k of [`${W1}|1|1`, `${W1}|1|2`, `${W1}|1|3`, `${W1}|1|4`, `${W1}|0|lnart`]) expect(r.value[k], k).toEqual(LN[k]);
    const g = await glocken();
    expect(g.length).toBe(3);
    expect(g.every((x) => x.zurueckgezogen_am)).toBe(true);
    await db.exec(INV_SQL());
    const r2 = await lesen(db, "state:ln");
    expect(r2.version).toBe(r.version);
  });
});
