// ============================================================
//  R3.2 · LES EMPREINTES DES TANKBELEGE D'AVANT (décision du Inhaber,
//  27.10.2026), jouées à blanc sur PGlite —
//  supabase/nur-produktion/20261028_tankbeleg_sha256_nachtragen.mjs
//
//   ① le trockenlauf lit seulement et compte neu / schon_da / datei_fehlt ;
//   ② l'empreinte est celle du client (octets du fichier), le champ `sha256`
//     du fichier sert quand les octets ne se lisent pas, kv_dateien_stand
//     (empreinte du TEXTE) n'est pas repris ;
//   ③ `--erwartet` faux : rien n'est écrit ;
//   ④ seul `dateienSha256` change, rien n'est effacé ; sauvegarde, journal,
//     event_log ; version + 1 ;
//   ⑤ un doublon d'avant ne déclenche AUCUNE Sperre — et la Sperre tient
//     ensuite pour un troisième envoi ;
//   ⑥ un second passage ne trouve rien et n'écrit rien ;
//   ⑦ le retour rend l'état d'avant, sauf un Beleg changé depuis ;
//   ⑧ sans la migration R3.2, rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import * as N from "../../../supabase/nur-produktion/20261028_tankbeleg_sha256_nachtragen.mjs";
import { sha256VonDatenUrl } from "../../lib/dokument/empreinte.js";

const BILD = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const ANDERS = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const TEXT = "data:text/plain,Tankbeleg%20als%20Text";
const sha = (d) => createHash("sha256").update(Buffer.from(d.split(",")[1], "base64")).digest("hex");
const TEXT_SHA = createHash("sha256").update("Tankbeleg als Text").digest("hex");

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
const setze = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const fuel = async () => { const r = await eins("select value, version from public.app_state where key = 'state:fuelreq'"); return { v: JSON.parse(r.value), version: Number(r.version) }; };
const beleg = async (id) => (await fuel()).v.belege.find((b) => b && b.id === id);
const trocken = async (journal = false) => eins(N.trockenSql({ journal }));
const ohneSha = (b) => { const rest = { ...b }; delete rest.dateienSha256; return rest; };

const ALT = [
  { id: "b1", transaktionId: "tx1", dateiId: "f-1", dateien: ["f-1"], belegBetrag: 62.4, status: "geprueft", createdAt: "2026-09-01T08:00:00.000Z" },
  { id: "b2", transaktionId: "tx2", dateiId: "f-2", dateien: ["f-2"], belegBetrag: 62.4, status: "eingereicht", createdAt: "2026-09-02T08:00:00.000Z" },
  { id: "b3", transaktionId: "tx3", dateiId: "f-3", dateien: ["f-3"], dateienSha256: [sha(ANDERS)], belegBetrag: 40, status: "eingereicht" },
  { id: "b4", transaktionId: "tx4", dateiId: "f-4", dateien: ["f-4"], belegBetrag: 12, status: "eingereicht" },
  { id: "b5", transaktionId: "tx5", dateiId: "f-weg", dateien: ["f-weg"], belegBetrag: 30, status: "eingereicht" },
  { id: "b6", transaktionId: "tx6", status: "fehlt" },
  { id: "b7", transaktionId: "tx7", dateiId: "f-5", dateien: ["f-5", "f-6"], dateienSha256: [sha(ANDERS)], belegBetrag: 80, status: "eingereicht" },
  "kein-objekt",
];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await q("select set_config('request.jwt.claims', '', false)");
  await setze("file:f-1", { name: "a.png", data: BILD });
  await setze("file:f-2", { name: "b.png", data: BILD });          // b2 = mêmes octets que b1 : un doublon d'avant R3.2
  await setze("file:f-3", { name: "c.png", data: ANDERS });
  await setze("file:f-4", { name: "d.txt", data: TEXT, sha256: TEXT_SHA.toUpperCase() });   // pas de base64 : le champ de saveFile
  await setze("file:f-5", { name: "e.png", data: ANDERS });
  await setze("file:f-6", { name: "f.png", data: BILD });
  await setze("state:fuelreq", { anfragen: [{ id: "a1", maId: "ma-1" }], transaktionen: [{ id: "tx1" }], belege: ALT, extra: { bleibt: true } });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.2 · Empreinten der Alt-Belege nachtragen", () => {
  it("① le trockenlauf lit seulement, et compte", async () => {
    const vorher = await fuel();
    const w = await trocken();
    expect(w).toMatchObject({ belege: 8, neu: 4, schon_da: 1, datei_fehlt: 1, ohne_datei: 1, ohne_id: 0,
      r32_da: true, sperre_da: true, laeufe_vorher: 0 });
    expect(Number(w.empreinten_neu)).toBe(4);       // b1, b2, b4 ; b7 : celle de f-6 (celle de f-5 y était déjà)
    expect(Number(w.aus_dateifeld)).toBe(1);
    expect(Number(w.alte_doppel_empreinten), "BILD (b1, b2, b7) et ANDERS (b3, b7)").toBe(2);
    expect(await fuel()).toEqual(vorher);
  });

  it("② l'empreinte est celle du client — octets, puis champ du fichier ; jamais kv_dateien_stand", async () => {
    expect(await sha256VonDatenUrl(BILD)).toBe(sha(BILD));
    expect(await sha256VonDatenUrl(TEXT)).toBe(TEXT_SHA);
    const texte = await eins("select sha256 from public.kv_dateien_stand where key = 'file:f-1'");
    expect(texte && texte.sha256, "kv_dateien_stand hache le texte JSON, pas les octets").not.toBe(sha(BILD));
    const sql = N.anwendenSql({ erwartet: 4 }) + N.trockenSql() + N.ROLLBACK_SQL;
    expect(sql).not.toContain("kv_dateien_stand");
    expect(sql).toContain("public.tankbeleg_doppel_sha(");
  });

  it("③ un compte attendu faux, ou absent : rien n'est écrit", async () => {
    const vorher = await fuel();
    const e = await fehler(db.exec(N.anwendenSql({ erwartet: 3 })));
    expect(String(e && e.message)).toMatch(/4 Beleg\(e\) à compléter, 3 attendu/);
    expect(() => N.anwendenSql({})).toThrow(/erwartet/);
    expect(await fuel()).toEqual(vorher);
    expect(await eins(`select to_regclass('${N.SICHERUNG}') is null as frei`)).toEqual({ frei: true });
  });

  it("④ ⑤ seules les empreintes s'ajoutent ; le doublon d'avant ne déclenche aucune Sperre", async () => {
    const vorher = await fuel();
    await db.exec(N.anwendenSql({ erwartet: 4 }));
    const nach = await fuel();
    expect(nach.version).toBe(vorher.version + 1);
    expect(nach.v.extra).toEqual({ bleibt: true });
    expect(nach.v.anfragen).toEqual(vorher.v.anfragen);
    expect(nach.v.doppelVersuche, "aucun refus rétroactif écrit").toBeUndefined();
    expect(nach.v.belege.map((b) => (typeof b === "object" ? ohneSha(b) : b))).toEqual(vorher.v.belege.map((b) => (typeof b === "object" ? ohneSha(b) : b)));
    expect((await beleg("b1")).dateienSha256).toEqual([sha(BILD)]);
    expect((await beleg("b2")).dateienSha256).toEqual([sha(BILD)]);
    expect((await beleg("b3")).dateienSha256).toEqual([sha(ANDERS)]);
    expect((await beleg("b4")).dateienSha256).toEqual([TEXT_SHA]);
    expect((await beleg("b5")).dateienSha256, "datei_fehlt : rien d'inventé").toBeUndefined();
    expect((await beleg("b6")).dateienSha256).toBeUndefined();
    expect((await beleg("b7")).dateienSha256, "l'ancienne garde sa place, la nouvelle s'ajoute").toEqual([sha(ANDERS), sha(BILD)]);
    expect(nach.v.belege[7]).toBe("kein-objekt");

    const s = await q(`select lauf, version from ${N.SICHERUNG}`);
    expect(s.map((x) => [x.lauf, Number(x.version)])).toEqual([[1, vorher.version]]);
    const j = await q(`select beleg_id, vorher, nachher, quelle_feld from ${N.JOURNAL} order by beleg_id`);
    expect(j.map((x) => x.beleg_id)).toEqual(["b1", "b2", "b4", "b7"]);
    expect(j.find((x) => x.beleg_id === "b4").quelle_feld).toBe(1);
    expect(j.find((x) => x.beleg_id === "b1").vorher).toBeNull();
    const log = await q("select ref_text, idempotenz_key from public.event_log where typ = 'kraftstoff.tankbeleg_empreinten_nachgetragen' order by ref_text");
    expect(log.map((x) => x.ref_text)).toEqual(["b1", "b2", "b4", "b7"]);
    expect(log[0].idempotenz_key).toBe("r32-sha:1:b1");

    expect(await eins("select tgenabled from pg_trigger where tgname = 'trg_11_tankbeleg_doppel'"), "la Sperre est rallumée").toEqual({ tgenabled: "O" });
  });

  it("⑤ ensuite : le doublon d'avant se modifie librement, un TROISIÈME envoi est refusé", async () => {
    const { v } = await fuel();
    const geprueft = v.belege.map((b) => (b && b.id === "b2" ? { ...b, status: "geprueft" } : b));
    await setze("state:fuelreq", { ...v, belege: geprueft });
    expect((await beleg("b2")).status).toBe("geprueft");
    await setze("file:f-9", { name: "g.png", data: BILD });
    const dritter = { id: "b9", transaktionId: "tx9", dateiId: "f-9", dateien: ["f-9"], belegBetrag: 62.4, status: "eingereicht" };
    const e = await fehler(setze("state:fuelreq", { ...v, belege: [...geprueft, dritter] }));
    expect(e && e.code).toBe("23514");
    expect(await beleg("b9")).toBeUndefined();
  });

  it("⑥ un second passage ne trouve rien et n'écrit rien", async () => {
    const vorher = await fuel();
    const w = await trocken(true);
    expect(w).toMatchObject({ neu: 0, schon_da: 5, datei_fehlt: 1, laeufe_vorher: 1 });
    expect(String((await fehler(db.exec(N.anwendenSql({ erwartet: 4 }))))?.message)).toMatch(/0 Beleg\(e\) à compléter, 4 attendu/);
    await db.exec(N.anwendenSql({ erwartet: 0 }));
    expect(await fuel()).toEqual(vorher);
    expect(Number((await eins(`select count(*) n from ${N.JOURNAL}`)).n)).toBe(4);
  });

  it("⑦ le retour rend l'état d'avant, sauf le Beleg changé depuis", async () => {
    const { v } = await fuel();
    const nachgereicht = v.belege.map((b) => (b && b.id === "b7" ? { ...b, dateienSha256: [...b.dateienSha256, "f".repeat(64)] } : b));
    await setze("state:fuelreq", { ...v, belege: nachgereicht });
    const vorher = await fuel();
    await db.exec(N.ROLLBACK_SQL);
    const nach = await fuel();
    expect(nach.version).toBe(vorher.version + 1);
    for (const id of ["b1", "b2", "b4"]) expect(Object.keys(await beleg(id))).not.toContain("dateienSha256");
    expect((await beleg("b3")).dateienSha256).toEqual([sha(ANDERS)]);
    expect((await beleg("b7")).dateienSha256, "changé depuis : laissé").toEqual([sha(ANDERS), sha(BILD), "f".repeat(64)]);
    expect((await beleg("b2")).status, "les gestes faits depuis restent").toBe("geprueft");
    expect(Number((await eins(`select count(*) n from ${N.JOURNAL} where zurueck_am is null`)).n)).toBe(0);
    expect(Number((await eins(`select count(*) n from ${N.SICHERUNG}`)).n), "rien n'est effacé").toBe(1);
    const r = await eins("select payload from public.event_log where typ = 'kraftstoff.tankbeleg_empreinten_zurueckgenommen'");
    expect(r.payload).toEqual({ zurueck: 3, gelassen: 1 });
  });

  it("⑧ sans la migration R3.2, rien n'est écrit", async () => {
    const vorher = await fuel();
    await db.exec("drop trigger trg_11_tankbeleg_doppel on public.app_state");
    try {
      const e = await fehler(db.exec(N.anwendenSql({ erwartet: 3 })));
      expect(String(e && e.message)).toMatch(/R3\.2 .* n'est pas passée/);
      expect(await fuel()).toEqual(vorher);
    } finally {
      await db.exec(`create trigger trg_11_tankbeleg_doppel before insert or update on public.app_state
        for each row when (new.key = 'state:fuelreq') execute function public.tankbeleg_doppel_pruefen()`);
    }
  });

  it("le script : écrire exige --ja et --erwartet, aucun effacement de données", () => {
    const src = fs.readFileSync("supabase/nur-produktion/20261028_tankbeleg_sha256_nachtragen.mjs", "utf8");
    expect(src).toContain('--erwartet N obligatoire mit --ja.');
    expect(N.anwendenSql({ erwartet: 1 }) + N.ROLLBACK_SQL).not.toMatch(/\bdelete\s+from\b|\bdrop\s+table\b|\btruncate\b/i);
    expect(src).not.toMatch(/console\.\w+\([^)]*process\.env\.SUPABASE_ACCESS_TOKEN/);
  });
});
