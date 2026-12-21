// ============================================================
//  n°105 · LOT 17 · concept:v2_sicht_audit_1220 (compte 3, 20.12.2026) — LA MIGRATION ÉCRITE (jamais posée par le lot), jouée sous
//  un vrai Postgres (PGlite, toutes les migrations du dépôt, puis le fichier du besoin) :
//   ① clé serveur absente / « aus » → 55000, rien écrit ; ② clé « an » : une ligne par entrée, profil_id = auth.uid() (jamais reçu) ;
//   ③ refus : anon, compte sans profil, entrée mal formée, > 50 → rien écrit ; ④ la table est fermée au client (42501) ;
//   ⑤ lecture : sonder.vollzugriff seulement ; aucune colonne de nom ; ⑥ inverse → plus rien, re-aller passe ; ⑦ purge 2 mois (décision du Chef 20.12).
//  Données INVENTÉES. Aucun nom de salarié, aucun montant.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const B = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
const ALLER = fs.readFileSync(path.join(B, "concept-v2-sicht-audit-1220.sql"), "utf8");
const INVERSE = fs.readFileSync(path.join(B, "concept-v2-sicht-audit-1220_inverse.sql"), "utf8");
const KEY = "concept:v2_sicht_audit_1220";
const E = (o = {}) => ({ was: "0123456789abcdef", geste: "dossier_gelesen", kanal: "ansicht", ...o });
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schreiben = (wer, eintraege) => als(W, wer, () => W.query("select public.v2_sicht_audit_schreiben($1::jsonb) n", [JSON.stringify(eintraege)]));
const schalter = (wert) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text))
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [KEY, wert]);
const anzahl = async () => Number((await q("select count(*) n from public.v2_sicht_audit"))[0].n);

beforeAll(async () => { W = await weltAufbauen(); await W.exec(ALLER); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① clé serveur", () => {
  it("absente puis « aus » : 55000, rien écrit", async () => {
    expect(await code(schreiben("chefin", [E()]))).toBe("55000");
    await schalter("aus");
    expect(await code(schreiben("chefin", [E()]))).toBe("55000");
    expect(await anzahl()).toBe(0);
  });
});

describe("② clé « an »", () => {
  it("une ligne par entrée ; profil_id = le compte connecté ; aucune autre identité", async () => {
    await schalter("an");
    const r = await schreiben("chefin", [E(), E({ geste: "export", kanal: "export" })]);
    expect(r.rows[0].n).toBe(2);
    const z = await q("select profil_id, was, geste, kanal from public.v2_sicht_audit order by id");
    expect(z.map((x) => x.profil_id)).toEqual([KONTEN.chefin.sub, KONTEN.chefin.sub]);
    expect(z.map((x) => [x.geste, x.kanal])).toEqual([["dossier_gelesen", "ansicht"], ["export", "export"]]);
    const spalten = (await q("select column_name from information_schema.columns where table_name = 'v2_sicht_audit' order by ordinal_position")).map((x) => x.column_name);
    expect(spalten).toEqual(["id", "profil_id", "was", "geste", "kanal", "am"]);
  });
  it("un profil_id envoyé par le client est ignoré", async () => {
    const vor = await anzahl();
    await schreiben("einsatzleiter", [{ ...E(), profil_id: KONTEN.chefin.sub, name: "Erika" }]);
    const [z] = await q("select profil_id from public.v2_sicht_audit order by id desc limit 1");
    expect(z.profil_id).toBe(KONTEN.einsatzleiter.sub);
    expect(await anzahl()).toBe(vor + 1);
  });
});

describe("③ refus : rien écrit", () => {
  it("anon, sans profil, inactif : 42501 ; mal formé ou > 50 : 22023", async () => {
    const vor = await anzahl();
    expect(await code(schreiben("anon", [E()]))).toBe("42501");
    expect(await code(schreiben("ohne", [E()]))).toBe("42501");
    expect(await code(schreiben("inaktiv", [E()]))).toBe("42501");
    for (const bad of [[E({ was: "xyz" })], [E({ geste: "geloescht" })], [E({ kanal: "mail" })], ["text"], { a: 1 }, Array.from({ length: 51 }, () => E())]) {
      expect(await code(schreiben("chefin", bad))).toBe("22023");
    }
    expect(await code(schreiben("chefin", [E(), E({ was: "nope" })]))).toBe("22023");
    expect(await anzahl()).toBe(vor);
  });
});

describe("④ table fermée au client", () => {
  it("select / insert / delete directs : 42501", async () => {
    expect(await code(als(W, "chefin", () => W.query("select * from public.v2_sicht_audit")))).toBe("42501");
    expect(await code(als(W, "chefin", () => W.query("insert into public.v2_sicht_audit (profil_id, was, geste, kanal) values ($1, '0123456789abcdef', 'export', 'export')", [KONTEN.chefin.sub])))).toBe("42501");
    expect(await code(als(W, "master", () => W.query("delete from public.v2_sicht_audit")))).toBe("42501");
  });
});

describe("⑤ lecture", () => {
  it("sonder.vollzugriff : lignes { profil_id, was, geste, kanal, am } ; autres profils : 42501 ; bornes 1..90", async () => {
    const r = await als(W, "chefin", () => W.query("select public.v2_sicht_audit_lesen(7) r"));
    const l = r.rows[0].r;
    expect(l.length).toBeGreaterThanOrEqual(3);
    for (const z of l) expect(Object.keys(z).sort()).toEqual(["am", "geste", "kanal", "profil_id", "was"]);
    expect(await code(als(W, "lohn", () => W.query("select public.v2_sicht_audit_lesen(7)")))).toBe("42501");
    expect(await code(als(W, "ma", () => W.query("select public.v2_sicht_audit_lesen(7)")))).toBe("42501");
    for (const t of [0, 91, null]) expect(await code(als(W, "chefin", () => W.query("select public.v2_sicht_audit_lesen($1)", [t])))).toBe("22023");
  });
});

describe("⑦ conservation 2 mois (décision du Chef 20.12.2026)", () => {
  it("compte sans effacer, puis efface > 2 mois seulement, par paquets ; client refusé ; trace sans profil", async () => {
    await q("delete from public.v2_sicht_audit");
    await q(`insert into public.v2_sicht_audit (profil_id, was, geste, kanal, am) values
      ($1, '0123456789abcdef', 'dossier_gelesen', 'ansicht', now() - interval '2 months 1 day'),
      ($1, '0123456789abcdef', 'dossier_gelesen', 'ansicht', now() - interval '3 months'),
      ($1, '0123456789abcdef', 'dossier_gelesen', 'ansicht', now() - interval '2 months' + interval '1 day'),
      ($1, '0123456789abcdef', 'dossier_gelesen', 'ansicht', now())`, [KONTEN.chefin.sub]);
    expect((await q("select public.v2_sicht_audit_purgen(false) r"))[0].r.zeilen).toBe(2);
    expect(await anzahl()).toBe(4);
    expect((await q("select public.v2_sicht_audit_purgen(true, 1) r"))[0].r.zeilen).toBe(1);
    expect((await q("select public.v2_sicht_audit_purgen() r"))[0].r.zeilen).toBe(1);
    expect(await anzahl()).toBe(2);
    expect((await q("select public.v2_sicht_audit_purgen() r"))[0].r.zeilen).toBe(0);
    const spur = await q("select payload::text p from public.event_log where quelle_key = 'v2_sicht_audit_purge'");
    expect(spur).toHaveLength(2);
    for (const s of spur) expect(s.p).not.toContain(KONTEN.chefin.sub);
    expect(await code(als(W, "chefin", () => W.query("select public.v2_sicht_audit_purgen()")))).toBe("42501");
    await schalter("aus");   // la purge ne dépend pas de la clé
    await q("insert into public.v2_sicht_audit (profil_id, was, geste, kanal, am) values ($1, '0123456789abcdef', 'export', 'export', now() - interval '4 months')", [KONTEN.chefin.sub]);
    expect((await q("select public.v2_sicht_audit_purgen() r"))[0].r.zeilen).toBe(1);
    await schalter("an");
  });
});

describe("⑥ inverse, re-aller", () => {
  it("inverse : table et RPC retirées ; re-aller : vide et utilisable", async () => {
    await W.exec(INVERSE);
    expect(await q("select to_regclass('public.v2_sicht_audit') t")).toEqual([{ t: null }]);
    expect(await code(schreiben("chefin", [E()]))).toBe("42883");
    await W.exec(ALLER);
    expect(await anzahl()).toBe(0);
    expect((await schreiben("chefin", [E()])).rows[0].n).toBe(1);
  });
});
