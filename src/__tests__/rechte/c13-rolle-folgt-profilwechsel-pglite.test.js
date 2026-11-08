// ============================================================================
//  K3-LOS-R3 · C13 — Profilwechsel: die alten Rechte bleiben nicht liegen.
// ============================================================================
//  CE QUI L'A FAIT ÉCRIRE. Le déclencheur de n°389 (20260828100000, ligne 99)
//  « ne remplit que le vide : un `rolle` déjà posé, quel qu'il soit, sort
//  intact ». Au changement de profil, `rolle` porte l'ANCIEN profil et sort
//  donc intacte. Et `profiles.rolle` donne de vrais droits : `rollen_von`
//  (20261028030000:90 ss.) en fait l'UNION avec les rôles tirés de drole, et le
//  hook du jeton (20260718991000) la copie dans le claim `user_role` que des
//  policies testent (20260717000002:62).
//  Réponse de l'Inhaber C13 (a) : corriger la règle (ce banc), puis nettoyer
//  après un comptage en lecture seule (⚠ retrait des anciens droits).
//
//  Le banc mesure l'AVANT (sans la migration) puis l'APRÈS, dans la même base.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031123710_c13_rolle_folgt_profilwechsel.sql";

const U = {
  vorher: "00000000-0000-4000-8000-00000c130001",   // Profilwechsel OHNE die Regel
  nachher: "00000000-0000-4000-8000-00000c130002",  // Profilwechsel MIT der Regel
  leer: "00000000-0000-4000-8000-00000c130003",     // rolle null → wird gefüllt (n389)
  hand: "00000000-0000-4000-8000-00000c130004",     // rolle von Hand, Profil unberührt
  unbekannt: "00000000-0000-4000-8000-00000c130005", // Profil ohne Abbildung
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const rolleVon = async (id) => (await q("select rolle::text as r from public.profiles where id = $1", [id]))[0]?.r ?? null;
const rollenVon = async (id) => (await q("select public.rollen_von($1) as r", [id]))[0]?.r ?? null;

/** Le geste exact de supabase/functions/admin-accounts/index.ts:475. */
const profilWechseln = (id, drole) =>
  db.query("update public.profiles set role = 'disposition', drole = $2, droles = array[$2] where id = $1", [id, drole]);

async function konto(id, email, drole, rolle) {
  await db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
  await db.query(
    "insert into public.profiles (id, email, role, drole, droles, rolle) values ($1, $2, 'disposition', $3, array[$3], $4)",
    [id, email, drole, rolle],
  );
}

const vorher = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);

  // ---- AVANT : le trou, mesuré -------------------------------------------
  await konto(U.vorher, "c13.vorher@test", "teamleiter", "teamleiter");
  vorher.rolleAnfang = await rolleVon(U.vorher);
  vorher.rollenAnfang = await rollenVon(U.vorher);
  await profilWechseln(U.vorher, "lohn");
  vorher.rolleNachWechsel = await rolleVon(U.vorher);
  vorher.rollenNachWechsel = await rollenVon(U.vorher);

  await spielen(db, NEU);

  // ---- APRÈS -------------------------------------------------------------
  await konto(U.nachher, "c13.nachher@test", "teamleiter", "teamleiter");
  await profilWechseln(U.nachher, "lohn");

  await konto(U.leer, "c13.leer@test", "kraftstoff", null);

  await konto(U.hand, "c13.hand@test", "teamleiter", "statistiker");
  await db.query("update public.profiles set email = 'c13.hand2@test' where id = $1", [U.hand]);
});
afterAll(async () => { if (db) await db.close(); });

describe("C13 · Profilwechsel und profiles.rolle", () => {
  it("① AVANT : après un changement de profil, `rolle` garde l'ANCIEN profil", () => {
    expect(vorher.rolleAnfang).toBe("teamleiter");
    expect(vorher.rolleNachWechsel, "le trou : rolle ne suit pas").toBe("teamleiter");
  });

  it("② AVANT : l'ANCIEN rôle reste donc dans rollen_von — des droits au serveur", () => {
    expect(vorher.rollenAnfang).toEqual(["teamleiter"]);
    // L'union garde l'ancien rôle à côté du nouveau : le compte est les deux.
    expect(vorher.rollenNachWechsel).toContain("teamleiter");
    expect(vorher.rollenNachWechsel).toContain("lohn");
    expect(vorher.rollenNachWechsel.length, "deux rôles pour un seul profil").toBe(2);
  });

  it("③ APRÈS : `rolle` suit le profil actif, et l'ancien rôle a disparu", async () => {
    expect(await rolleVon(U.nachher)).toBe("lohn");
    expect(await rollenVon(U.nachher)).toEqual(["lohn"]);
  });

  it("④ APRÈS : une `rolle` nulle est toujours remplie — n°389 reste", async () => {
    expect(await rolleVon(U.leer)).toBe("kraftstoff");
  });

  it("⑤ APRÈS : un UPDATE qui ne touche pas au profil laisse une `rolle` posée à la main", async () => {
    expect(await rolleVon(U.hand), "konfig et le banc d'essai gardent la main").toBe("statistiker");
  });

  it("⑥ APRÈS : une correspondance inconnue ne vide JAMAIS la rolle existante", async () => {
    await konto(U.unbekannt, "c13.unbekannt@test", "teamleiter", "teamleiter");
    await profilWechseln(U.unbekannt, "kein_profil_das_es_gibt");
    expect(await rolleVon(U.unbekannt), "l'ancienne valeur reste, on ne retire pas un accès par accident")
      .toBe("teamleiter");
  });

  it("⑦ rejouable : rejouer le fichier ne change rien", async () => {
    await spielen(db, NEU);
    expect(await rolleVon(U.nachher)).toBe("lohn");
    expect(await rolleVon(U.hand)).toBe("statistiker");
    await profilWechseln(U.nachher, "verwaltung");
    expect(await rolleVon(U.nachher), "la règle tient après un second passage").toBe("verwaltung");
  });
});
