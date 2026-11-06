// ============================================================
//  notif-bout-en-bout · D1 — LA DISPO VOIT QUI NE REÇOIT PAS LE PUSH.
//  Prod, 06.11 (Q3) : 97 % des avis (1 464 en 7 jours) ne partent pas au
//  téléphone, faute d'appareil relié ; 9 appareils pour toute la maison.
//  La Dispo envoie un plan et croit l'homme prévenu. La RPC
//  `push_erreichbarkeit()` (migration 20261107120100, non posée) lui dit,
//  par salarié actif : sans compte, sans appareil relié, relié. Aucune
//  adresse d'appareil, aucun navigateur n'en sort : un compte et des noms
//  qu'elle voit déjà.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisDb } from "./_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const DISPO = "00000000-0000-4000-8000-0000000000c1";
const P_RELIE = "00000000-0000-4000-8000-0000000000c3";
const P_SANS = "00000000-0000-4000-8000-0000000000c4";
const P_REFUSE = "00000000-0000-4000-8000-0000000000c5";
const als = (sub, user_role) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated", user_role })]);
const lesen = async () => (await q("select public.push_erreichbarkeit() as r"))[0].r;

beforeAll(async () => {
  db = await basisDb();
  await db.exec(`
    insert into auth.users (id, email) values ('${DISPO}', 'd@x.de'), ('${P_RELIE}', 'a@x.de'), ('${P_SANS}', 'b@x.de'), ('${P_REFUSE}', 'c@x.de');
    insert into public.mitarbeiter (id, source_key, name, aktiv, austritt, deleted_at) values
      ('00000000-0000-4000-8000-0000000000d1', 'MA-1', 'Anton Relié', true, null, null),
      ('00000000-0000-4000-8000-0000000000d2', 'MA-2', 'Berta Ohnegerät', true, null, null),
      ('00000000-0000-4000-8000-0000000000d3', 'MA-3', 'Carl Abgelehnt', true, null, null),
      ('00000000-0000-4000-8000-0000000000d4', 'MA-4', 'Dora Ohnekonto', true, null, null),
      ('00000000-0000-4000-8000-0000000000d5', 'MA-5', 'Emil Ausgetreten', true, current_date - 10, null),
      ('00000000-0000-4000-8000-0000000000d6', 'MA-6', 'Fritz Gelöscht', true, null, now()),
      ('00000000-0000-4000-8000-0000000000d7', 'MA-7', 'Gerd Inaktiv', false, null, null),
      ('00000000-0000-4000-8000-0000000000d8', 'MA-8', 'Hanna Tritt aus', true, current_date + 20, null);
    insert into public.profiles (id, email, role, drole, rolle, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ('${DISPO}', 'd@x.de', 'disposition', 'administrator', 'administrator', '{}', true, null, null),
      ('${P_RELIE}', 'a@x.de', 'mitarbeiter', null, 'mitarbeiter', '{}', true, 'MA-1', '00000000-0000-4000-8000-0000000000d1'),
      ('${P_SANS}', 'b@x.de', 'mitarbeiter', null, 'mitarbeiter', '{}', true, 'MA-2', '00000000-0000-4000-8000-0000000000d2'),
      ('${P_REFUSE}', 'c@x.de', 'mitarbeiter', null, 'mitarbeiter', '{}', true, null, '00000000-0000-4000-8000-0000000000d3');
    insert into public.push_subscriptions (profile_id, endpoint, keys) values
      ('${P_RELIE}', 'https://fcm.googleapis.com/fcm/send/abcdefghijklmnopqrstuvwxyz0123456789', '{"p256dh":"x","auth":"y"}'),
      ('${P_REFUSE}', 'https://fcm.googleapis.com/fcm/send/zyxwvutsrqponmlkjihgfedcba9876543210', '{"p256dh":"x","auth":"y"}');
    update public.push_subscriptions set abgelehnt_am = now() where profile_id = '${P_REFUSE}';
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("D1 · push_erreichbarkeit() — qui le push n'atteint pas", () => {
  it("la Dispo lit : 1 relié, 2 sans appareil (dont l'abonnement refusé), 1 sans compte ; les sortis ne comptent pas", async () => {
    await als(DISPO, "administrator");
    const r = await lesen();
    expect(r.aktiv).toBe(5);
    expect(r.verbunden).toBe(1);
    expect(r.ohne_geraet.map((x) => x.name)).toEqual(["Berta Ohnegerät", "Carl Abgelehnt"]);
    expect(r.ohne_konto.map((x) => x.name)).toEqual(["Dora Ohnekonto", "Hanna Tritt aus"]);
    expect(r.ohne_geraet[0].ma).toBe("MA-2");
  });
  it("rien de l'appareil ne sort : ni adresse, ni clé, ni navigateur", async () => {
    await als(DISPO, "administrator");
    const txt = JSON.stringify(await lesen());
    expect(txt).not.toMatch(/fcm\.googleapis|p256dh|endpoint|user_agent|@x\.de/);
  });
  it("un Mitarbeiter ne lit pas la liste de ses collègues", async () => {
    await als(P_SANS, "mitarbeiter");
    await expect(lesen()).rejects.toThrow(/Berechtigung/);
  });
  it("sans compte (anon) : refus", async () => {
    await db.query("select set_config('request.jwt.claims', '', false)");
    await expect(lesen()).rejects.toThrow();
  });
});
