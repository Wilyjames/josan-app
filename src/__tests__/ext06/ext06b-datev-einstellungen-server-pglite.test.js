// ============================================================
//  EXT-06b · 28.10.2026 — MESSUNG, kein Fix (Koordinator #23, 04:40Z) : la
//  matrice d'écriture SERVEUR (`app_state`, migrations rejouées dans PGlite)
//  refuse-t-elle les réglages DATEV (`state:statistik`.einstellungen.datev)
//  à qm et au Mitarbeiter ?
//
//  MESURÉ. La clé `state:statistik` s'écrit côté serveur avec l'UN des six
//  droits de sa ligne de matrice (bugs947_001, l.471–476 : abwesenheit,
//  einsatz_freigabe, kosten, meldungen, plan, verwaltung). Le Mitarbeiter
//  n'en a aucun : refusé. Mais qm porte `schreiben.meldungen`, lohn et
//  verwaltung en portent aussi : la base ACCEPTE leur écriture. Côté client,
//  les deux gardes de la porte (`rollenWacheGeregelt` + `torWache("kosten")`)
//  les refusent (banc ext06b-datev-einstellungen-recht). La matrice serveur
//  ne juge que la CLÉ, pas la sous-partie : l'écart vaut aussi, depuis
//  toujours, pour `kostenmodell` du même magasin.
//
//  Ce banc TIENT le constat (il rougira le jour où la matrice change) ; la
//  correction est une décision (FRAGE #23), pas une migration posée ici.
//
//  28.10.2026 (après la réponse (c) du Koordinator, #23 05:46:54Z) — LA
//  MESURE CI-DESSUS ÉTAIT FAUSSE, ET ELLE EST CORRIGÉE ICI, DATÉE. Ses
//  profils portaient `role 'dispo'`, qui n'est pas un rôle de la
//  Disposition : hors session Dispo, la garde des parts (trg_16) se tait, et
//  qm/lohn/verwaltung « passaient ». Avec le rôle réel (`'disposition'`,
//  comme le décor W4/R3.2), la règle (c) — déjà posée par W4 phase 2
//  (20261027050000 : kosten tout ; verwaltung une Zuordnung ; plan la
//  cascade ; sicherung tout ; le reste inchangé) — les refuse (42501).
//  Second défaut corrigé : chaque profil réécrivait la MÊME valeur — après le
//  premier, ce n'était plus un changement. Chaque profil pose désormais la sienne.
//  Le banc complet (16 profils × gestes réels, rouge sans les lignes) :
//  ext06b-statistik-teilrecht-pglite.test.js.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const ROLLE = { master: "administrator", statistiker: "statistiker", qm: "qualitaetsmanagement",
  mitarbeiter: "mitarbeiter", lohn: "lohn", verwaltung: "verwaltung" };
const WERT = JSON.stringify({ einstellungen: { datev: { berater: "29098", mandant: "55003" } } });
const server = {};
let db;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  let i = 0;
  for (const [drole, rolle] of Object.entries(ROLLE)) {
    const id = `00000000-0000-4000-8000-0000000e06${String(++i).padStart(2, "0")}`;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, drole + "-e06b@test"]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $4, $3)", [id, drole + "-e06b@test", drole, drole === "mitarbeiter" ? "mitarbeiter" : "disposition"]);
    await db.query("select set_config('request.jwt.claims', $1, false)",
      [JSON.stringify({ sub: id, user_role: rolle, user_roles: [rolle], role: "authenticated" })]);
    await db.exec("set role authenticated");
    try {
      await db.query(`insert into public.app_state (key, value) values ('state:statistik', $1::jsonb)
        on conflict (key) do update set value = excluded.value`, [WERT.replace("29098", String(29100 + i))]);   // 28.10 : une valeur PAR profil — la même réécrite n'est pas un changement, et la garde la laisse passer
      server[drole] = "ok";
    } catch (e) { server[drole] = "verweigert: " + String(e.message || e).slice(0, 90); }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  }
}, 300000);

describe("EXT-06b · matrice serveur de `state:statistik` (réglages DATEV) — mesure", () => {
  it("les profils qui règlent la Statistik écrivent (master, statistiker)", () => {
    expect(server.master).toBe("ok");
    expect(server.statistiker).toBe("ok");
  });
  it("le Mitarbeiter est refusé par le serveur", () => {
    expect(server.mitarbeiter).toMatch(/^verweigert/);
  });
  // 28.10.2026 — corrigé (voir l'en-tête) : avec le rôle réel, la part (c) les refuse.
  it("qm, lohn et verwaltung sont refusés par le serveur (Teilrecht de state:statistik, W4 phase 2)", () => {
    expect(server.qm).toMatch(/^verweigert: Keine Berechtigung/);
    expect(server.lohn).toMatch(/^verweigert: Keine Berechtigung/);
    expect(server.verwaltung).toMatch(/^verweigert: Keine Berechtigung/);
  });
});
