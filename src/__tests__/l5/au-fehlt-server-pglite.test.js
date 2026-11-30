// ============================================================
//  M9 L5-v2 (30.11.2026) · H1 / C21 — « AU fehlt » calculé par le SERVEUR (20261130170000), sous
//  read_from["abwesenheit:au_fehlt_server_1130"] = "an". Vrai Postgres (PGlite), toutes les migrations.
//   ① AUS (défaut) : rien n'est lu, rien n'est écrit ;
//   ② la MÊME règle que le navigateur : le soll du serveur = auMahnungen (abwesenheit/logic.js), id, destinataire,
//      titre, texte, priorité (normal → info, comme glocke_senden) et ziel, cloche par cloche ;
//   ③ un rejeu ne double rien (une ligne par destinataire et par id) ;
//   ④ l'AU reçue : ses cloches se retirent (jamais de DELETE) ;
//   ⑤ le jour de Berlin (hiver 00:30 = 23:30Z la veille, été 01:30 = 23:30Z ; la veille au soir : rien) ;
//   ⑥ jamais la pièce ni le motif : ni fname ni texte de la Krankmeldung dans une cloche ;
//   ⑦ personne d'autre que service_role n'exécute ces fonctions ; ⑧ la porte du matin.
//  ROUGE sans la migration (fonctions absentes), VERT avec. Comptes, noms, dates INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { auMahnungen } from "../../modules/abwesenheit/logic.js";

const MIG = "20261130170000_abwesenheit_au_fehlt_server.sql";
const J = "2026-11-30T05:00:00.000Z";   // 06:00 à Berlin
const V = "00000000-0000-4000-8000-0000001130a1", L = "00000000-0000-4000-8000-0000001130a2",
  M1 = "00000000-0000-4000-8000-0000001130a3", M2 = "00000000-0000-4000-8000-0000001130a4";
const MITARBEITER = [{ id: "m-1", name: "Testa Muster" }, { id: "m-2", name: "Erfa Beispiel" }, { id: "m-3", name: "Ohne Konto" }];
const K = (extra) => ({ typ: "krank", status: "genehmigt", grund: "Grippe erfunden", bem: "Diagnose erfunden", ...extra });
const ANTRAEGE = [
  K({ id: "k14", name: "Testa Muster", von: "2026-11-10", bis: "2026-11-12" }),                  // 20 j : étage 14 + escalade
  K({ id: "k3", name: "erfa beispiel ", von: "2026-11-26", bis: "2026-12-02" }),                 // 4 j : étage 3 (nom rapproché trim/minuscules)
  K({ id: "k7", name: "Ohne Konto", von: "2026-11-21" }),                                         // 9 j : étage 7, fiche sans compte
  K({ id: "kau", name: "Testa Muster", von: "2026-11-01", fileId: "f-1", fname: "au-scan-erfunden.pdf" }),   // AU déposée
  K({ id: "kfakt", name: "Testa Muster", von: "2026-11-01", auVorhanden: true }),                 // le fait sans la pièce
  K({ id: "koffen", name: "Testa Muster", von: "2026-11-01", status: "eingereicht" }),           // pas encore accordée
  K({ id: "kzu", name: "Testa Muster", von: "2026-09-01", bis: "2026-10-01" }),                   // close (> 30 j après la fin)
  K({ id: "kweg", name: "Testa Muster", von: "2026-11-01", deletedAt: "2026-11-20T10:00:00Z" }), // archivée
  K({ id: "kjung", name: "Testa Muster", von: "2026-11-29" }),                                    // 1 j : trop tôt
  { id: "u1", typ: "urlaub", status: "genehmigt", name: "Testa Muster", von: "2026-11-01", bis: "2026-11-05" },
];
const PRIO = { kritisch: "kritisch", wichtig: "wichtig", normal: "info" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ticken = async (jetzt = J, morgens = false) => (await eins("select public.au_fehlt_server_ticken($1::timestamptz, $2) r", [jetzt, morgens])).r;
const glocken = () => q("select empfaenger_id, quelle_id, prioritaet::text p, titel, text, ziel, zurueckgezogen_am from public.notifications where typ = 'au_fehlt' order by quelle_id, empfaenger_id");
const aktiv = async () => (await glocken()).filter((g) => !g.zurueckgezogen_am);
const setzen = (key, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [key, JSON.stringify(v)]);
const schalter = (an) => q(`update public.app_config set value = ${an ? "value || '{\"abwesenheit:au_fehlt_server_1130\": \"an\"}'::jsonb" : "value - 'abwesenheit:au_fehlt_server_1130'"} where key = 'read_from'`);
const EMP = { "ma:m-1": [M1], "ma:m-2": [M2], "ma:m-3": [], "dispo:verwaltung": [V], "dispo:lohn": [L] };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  for (const f of alle) if (f !== MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'vw@l5.test'), ($2, 'lo@l5.test'), ($3, 'm1@l5.test'), ($4, 'm2@l5.test')", [V, L, M1, M2]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'vw@l5.test', 'disposition', 'verwaltung', 'Ver Waltung', true), ($2, 'lo@l5.test', 'disposition', 'lohn', 'Lo Hn', true)", [V, L]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'm1@l5.test', 'mitarbeiter', 'm-1', 'Testa Muster', true), ($2, 'm2@l5.test', 'mitarbeiter', 'm-2', 'Erfa Beispiel', true)", [M1, M2]);
  if (alle.includes(MIG)) await spielen(db, MIG);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await setzen("app:stammdaten", { mitarbeiter: MITARBEITER });
  await setzen("state:antraege", ANTRAEGE);
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("H1 · AU fehlt — le tick serveur", () => {
  it("① AUS (défaut) : rien n'est lu, rien n'est écrit", async () => {
    expect(migrationsListe()).toContain(MIG);
    expect(await ticken()).toEqual({ lauf: "aus" });
    expect(await glocken()).toHaveLength(0);
  });

  it("② la règle du navigateur, cloche par cloche (auMahnungen = soll du serveur)", async () => {
    await schalter(true);
    const r = await ticken();
    const { meldungen } = auMahnungen(ANTRAEGE, MITARBEITER, new Date(J));
    const erwartet = meldungen.flatMap((m) => EMP[m.an].map((e) => ({ empfaenger_id: e, quelle_id: m.id, p: PRIO[m.prioritaet] || "info",
      titel: m.titel, text: m.text, ziel: m.ziel, zurueckgezogen_am: null })))
      .sort((a, b) => a.quelle_id.localeCompare(b.quelle_id) || a.empfaenger_id.localeCompare(b.empfaenger_id));
    expect(meldungen.map((m) => m.id).sort()).toEqual(["au-fehlt:k14:14", "au-fehlt:k14:14:lohn", "au-fehlt:k14:14:verwaltung", "au-fehlt:k3:3", "au-fehlt:k7:7"]);
    const ist = await glocken();
    expect(ist.map((g) => ({ ...g })).sort((a, b) => a.quelle_id.localeCompare(b.quelle_id) || a.empfaenger_id.localeCompare(b.empfaenger_id))).toEqual(erwartet);
    expect(r).toMatchObject({ lauf: "gelaufen", soll: 5, gesetzt: 4, ohne_empfaenger: 1, zurueckgezogen: 0 });   // m-3 n'a pas de compte
  });

  it("③ un rejeu ne double rien", async () => {
    const vor = await glocken();
    expect(await ticken()).toMatchObject({ soll: 5, gesetzt: 0, zurueckgezogen: 0 });
    expect(await ticken()).toMatchObject({ soll: 5, gesetzt: 0 });
    expect(await glocken()).toEqual(vor);
    const n = await eins("select count(*)::int n, count(distinct (empfaenger_id, quelle_id))::int d from public.notifications where typ = 'au_fehlt'");
    expect(n.n).toBe(n.d);
  });

  it("⑥ jamais la pièce ni le motif dans une cloche", async () => {
    for (const g of await glocken()) expect(JSON.stringify(g)).not.toMatch(/erfunden|au-scan|Grippe|Diagnose/);
  });

  it("④ l'AU reçue : ses trois cloches se retirent, les autres restent", async () => {
    await setzen("state:antraege", ANTRAEGE.map((a) => (a.id === "k14" ? { ...a, fileId: "f-neu", fname: "neu.pdf" } : a)));
    const r = await ticken();
    expect(r).toMatchObject({ soll: 2, zurueckgezogen: 3 });
    expect((await aktiv()).map((g) => g.quelle_id).sort()).toEqual(["au-fehlt:k3:3"]);
    expect((await glocken()).filter((g) => g.quelle_id.startsWith("au-fehlt:k14")).every((g) => g.zurueckgezogen_am)).toBe(true);
    expect((await eins("select count(*)::int n from public.notifications where typ = 'au_fehlt'")).n).toBe(4);   // rien n'est effacé
  });

  it("une source vide ou illisible : rien n'est jugé (ni posé, ni retiré)", async () => {
    await setzen("state:antraege", []);
    expect(await ticken()).toEqual({ lauf: "ohne_quelle" });
    expect((await aktiv()).map((g) => g.quelle_id)).toEqual(["au-fehlt:k3:3"]);
    await setzen("state:antraege", ANTRAEGE);
  });

  it("⑤ le jour de Berlin : 00:30 (hiver, 23:30Z la veille) et 01:30 (été) comptent le jour neuf ; la veille au soir, rien", async () => {
    const soll = async (antr, jetzt) => (await q("select o_quelle from public._au_fehlt_soll($1::jsonb, $2::jsonb, $3::timestamptz) order by 1", [JSON.stringify(antr), JSON.stringify(MITARBEITER), jetzt])).map((x) => x.o_quelle);
    const w = [K({ id: "kw", name: "Testa Muster", von: "2026-11-25" })];
    expect(await soll(w, "2026-11-27T22:30:00Z")).toEqual([]);                 // 23:30 le 27 à Berlin : 2 jours
    expect(await soll(w, "2026-11-27T23:30:00Z")).toEqual(["au-fehlt:kw:3"]);   // 00:30 le 28 à Berlin : 3 jours
    const s = [K({ id: "ks", name: "Testa Muster", von: "2027-07-01" })];
    expect(await soll(s, "2027-07-03T21:30:00Z")).toEqual([]);                 // 23:30 le 03.07 à Berlin
    expect(await soll(s, "2027-07-03T23:30:00Z")).toEqual(["au-fehlt:ks:3"]);   // 01:30 le 04.07 à Berlin
    // le jour de bascule (25.10.2026) : du 22.10 au 25.10 = 3 jours, comme berlinTageDiff
    const b = [K({ id: "kb", name: "Testa Muster", von: "2026-10-22" })];
    expect(await soll(b, "2026-10-25T10:00:00Z")).toEqual(["au-fehlt:kb:3"]);
    expect(auMahnungen(b, MITARBEITER, new Date("2026-10-25T10:00:00Z")).meldungen.map((m) => m.id)).toEqual(["au-fehlt:kb:3"]);
    // une date illisible ou sans forme AAAA-MM-JJ : le serveur ne pose rien
    expect(await soll([K({ id: "kx", name: "Testa Muster", von: "2026-02-30" }), K({ id: "ky", name: "Testa Muster", von: "kaputt" })], J)).toEqual([]);
  });

  it("⑧ la porte du matin : p_morgens hors 06:xx Berlin → rien ; waechter_uhr aus → rien", async () => {
    expect(await ticken("2026-11-30T09:00:00Z", true)).toEqual({ lauf: "nicht_jetzt" });
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    expect(await ticken()).toEqual({ lauf: "uhr_aus" });
    await q("update public.waechter_uhr set aktiv = true where id = 1");
  });

  it("⑦ droits : SECURITY DEFINER, search_path posé ; authenticated et anon n'exécutent pas, service_role oui", async () => {
    for (const sig of ["public.au_fehlt_server_ticken(timestamptz, boolean)", "public._au_fehlt_soll(jsonb, jsonb, timestamptz)"]) {
      const r = await eins(`select p.prosecdef d, p.proconfig c, has_function_privilege('authenticated', '${sig}', 'execute') a,
        has_function_privilege('anon', '${sig}', 'execute') n, has_function_privilege('service_role', '${sig}', 'execute') s
        from pg_proc p where p.oid = '${sig}'::regprocedure`);
      expect(r, sig).toMatchObject({ d: true, a: false, n: false, s: true });
      expect(String(r.c)).toContain("search_path");
    }
  });

  it("AUS à nouveau : plus rien ne bouge", async () => {
    await schalter(false);
    const vor = await glocken();
    await setzen("state:antraege", []);
    expect(await ticken()).toEqual({ lauf: "aus" });
    expect(await glocken()).toEqual(vor);
  });
});
