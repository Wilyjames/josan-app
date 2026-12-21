// ============================================================
//  Z1 · LOT N3 (13.12.2026) — CIRCUIT (b), côté serveur : le 1er rappel AU (J+3) dans _au_fehlt_soll (20261213200300).
//  PGlite, toutes les migrations. DONNÉES INVENTÉES.
//   ① clé AUS : J+3 « info » (le corps d'hier) ; ② clé AN : « wichtig », même id, même texte, même destinataire ;
//   ③ parité avec le client (auMahnungen) ; J+7 / J+14 inchangés ; ④ inverse = corps d'hier, droits
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { auMahnungen } from "../../modules/abwesenheit/logic.js";

afterEach(() => F._readFromFuerBank({}));
const ANTR = [{ id: "k1", typ: "krank", status: "genehmigt", name: "Test Anna", von: "2026-12-01", bis: "2026-12-05" }];
const MA = [{ id: "ma-anna", name: "Test Anna" }];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (obj) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(obj)]);
const soll = async (jetzt) => q("select o_an an, o_quelle id, o_prio p, o_titel titel, o_text text from public._au_fehlt_soll($1::jsonb, $2::jsonb, $3::timestamptz) order by 2", [JSON.stringify(ANTR), JSON.stringify(MA), jetzt]);

beforeAll(async () => { db = await basisAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("N3 · AU serveur · ① AUS / ② AN", () => {
  it("J+3 : AUS « info » ; AN « wichtig » — même id, même texte, même destinataire ; parité client", async () => {
    await schalter({});
    const aus = await soll("2026-12-04T09:00:00Z");
    expect(aus.map((x) => [x.an, x.id, x.p])).toEqual([["ma:ma-anna", "au-fehlt:k1:3", "info"]]);
    await schalter({ "fix:glocke_prioritaet_zusage_au_1213": "an" });
    const an = await soll("2026-12-04T09:00:00Z");
    expect(an.map((x) => [x.an, x.id, x.p])).toEqual([["ma:ma-anna", "au-fehlt:k1:3", "wichtig"]]);
    expect([an[0].titel, an[0].text]).toEqual([aus[0].titel, aus[0].text]);
    F._readFromFuerBank({ "fix:glocke_prioritaet_zusage_au_1213": "an" });
    const js = auMahnungen(ANTR, MA, new Date("2026-12-04T09:00:00Z")).meldungen[0];
    expect([js.id, js.an, js.prioritaet, js.titel, js.text]).toEqual([an[0].id, an[0].an, an[0].p, an[0].titel, an[0].text]);
  });
  it("J+7 et J+14 ne bougent pas sous la clé", async () => {
    await schalter({ "fix:glocke_prioritaet_zusage_au_1213": "an" });
    expect((await soll("2026-12-08T09:00:00Z")).map((x) => x.p)).toEqual(["wichtig"]);
    const j14 = await soll("2026-12-15T09:00:00Z");
    expect(j14.map((x) => [x.an, x.p])).toEqual([["ma:ma-anna", "kritisch"], ["dispo:lohn", "wichtig"], ["dispo:verwaltung", "wichtig"]]);
  });
});

describe("N3 · AU serveur · ④ droits, inverse", () => {
  it("aucun profil connecté n'appelle la règle ; l'inverse remet le corps de 20261130170000", async () => {
    for (const k of ["verwaltung", "lohn", "ma"]) expect(await als(db, k, () => code(db.query("select * from public._au_fehlt_soll('[]'::jsonb, '[]'::jsonb, now())")))).toBe("42501");
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213200300_n3_au_prioritaet_inverse.sql"), "utf8")));
    await schalter({ "fix:glocke_prioritaet_zusage_au_1213": "an" });
    expect((await soll("2026-12-04T09:00:00Z")).map((x) => x.p)).toEqual(["info"]);
    const src = (await q("select prosrc from pg_proc where oid = 'public._au_fehlt_soll(jsonb, jsonb, timestamptz)'::regprocedure"))[0].prosrc;
    expect(fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261130170000_abwesenheit_au_fehlt_server.sql"), "utf8").includes(src)).toBe(true);
  });
});
