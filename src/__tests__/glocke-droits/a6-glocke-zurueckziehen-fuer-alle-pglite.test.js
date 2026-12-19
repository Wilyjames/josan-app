// AUDIT-NOTIFICATIONS · A6 — glocke_zurueckziehen(p_ids) retire par quelle_id
// CHEZ TOUS LES DESTINATAIRES, pour TOUT compte authentifié, sans regarder
// ni le destinataire ni l'émetteur (w532, 20261010110000:… ; seule définition).
//  ① un lecteur LNB ouvre le fil → la cloche disparaît aussi chez l'Admin et
//    les autres LNB qui ne l'ont pas lue (chat/repository.js raeumeFadenGlocken).
//  ② un salarié retire la cloche « Absage » d'un collègue chez l'Einsatzleitung.
// ROUGE attendu sur a1f95e4a4.
// Copié de origin/coord/audit-notifications:bancs/ (C.aud-notif) par B.glocke. Changent seulement :
// la source (la DERNIÈRE définition de glocke_zurueckziehen) et le décor qu'elle lit
// (profiles, app_state_ma_sitzung = « session sans droit » réduite au rôle mitarbeiter).
import { describe, it, expect, beforeAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const LETZTE = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
  .filter((f) => fs.readFileSync(path.join(MIG, f), "utf8").includes("create or replace function public.glocke_zurueckziehen(")).pop();
const src = fs.readFileSync(path.join(MIG, LETZTE), "utf8");
const i = src.indexOf("create or replace function public.glocke_zurueckziehen(");
const ZURUECK = src.slice(i, src.indexOf("end $$;", i) + 7);

const LNB1 = "11111111-1111-4111-8111-111111111111";
const LNB2 = "22222222-2222-4222-8222-222222222222";
const ADMIN = "33333333-3333-4333-8333-333333333333";
const EL = "44444444-4444-4444-8444-444444444444";
const MA = "55555555-5555-4555-8555-555555555555";

const DF_STUB = `create function public.glocke_ist_stueck(p_typ text, p_quelle_id text) returns boolean language sql stable as $$ select false $$;
    create function public.glocke_med_verdeckt(p_quelle_id text, p_an text) returns boolean language sql stable as $$ select false $$;`;
// C.rel-df mi-G1 (21:45Z) : la définition a DEUX branches (droits-fuites présent ou non) — chaque cas
// se juge dans les DEUX mondes, avec les helpers de droits-fuites (stubs neutres) et sans eux.
const WELTEN = [["avec droits-fuites (branche 1)", DF_STUB], ["sans droits-fuites (branche 2)", ""]];
let db;
async function aufbauen(extra) {
  db = new PGlite();
  await db.exec(`
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create table public.notifications (id uuid primary key default gen_random_uuid(), empfaenger_id uuid,
      absender_id uuid, quelle_id text, typ text, an text, zurueckgezogen_am timestamptz, gelesen_am timestamptz);
    create table public.profiles (id uuid primary key, role text, aktiv boolean default true);
    create function public.app_state_ma_sitzung() returns boolean language sql stable as $$
      select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'mitarbeiter') $$;
    insert into public.profiles (id, role) values ('${LNB1}', 'disposition'), ('${LNB2}', 'disposition'),
      ('${ADMIN}', 'disposition'), ('${EL}', 'disposition'), ('${MA}', 'mitarbeiter');
    ${extra}
    ${ZURUECK}
    insert into public.notifications (empfaenger_id, absender_id, quelle_id) values
      ('${LNB1}', '${MA}', 'chat:k1:m1:dispo:lnb'), ('${LNB2}', '${MA}', 'chat:k1:m1:dispo:lnb'),
      ('${ADMIN}', '${MA}', 'chat:k1:m1:dispo:lnb'),
      ('${EL}', '66666666-6666-4666-8666-666666666666', 'zuweisung-status:m02:02.11-08.11.26:b0:t1:0:abgelehnt');
  `);
}
const als = (uid) => db.exec(`select set_config('request.jwt.claim.sub', '${uid}', false)`);
const aktiv = async (emp, q) => (await db.query(
  `select count(*)::int n from public.notifications where empfaenger_id = $1 and quelle_id = $2 and zurueckgezogen_am is null`, [emp, q])).rows[0].n;

describe.each(WELTEN)("%s", (_welt, extra) => {
  beforeAll(() => aufbauen(extra));
describe("A6 · retirer une cloche ne l'efface pas chez les AUTRES", () => {
  it("① LNB1 ouvre le fil : la cloche reste chez LNB2 et chez l'Admin", async () => {
    await als(LNB1);
    await db.query(`select public.glocke_zurueckziehen($1::text[])`, [["chat:k1:m1:dispo:lnb"]]);
    expect({ lnb2: await aktiv(LNB2, "chat:k1:m1:dispo:lnb"), admin: await aktiv(ADMIN, "chat:k1:m1:dispo:lnb") })
      .toEqual({ lnb2: 1, admin: 1 });
  });
  it("② un salarié tiers ne retire pas l'Absage d'un collègue chez l'Einsatzleitung", async () => {
    await als(MA);
    let refus = false;
    try { await db.query(`select public.glocke_zurueckziehen($1::text[])`, [["zuweisung-status:m02:02.11-08.11.26:b0:t1:0:abgelehnt"]]); }
    catch { refus = true; }
    expect({ refus, encoreLa: await aktiv(EL, "zuweisung-status:m02:02.11-08.11.26:b0:t1:0:abgelehnt") })
      .toMatchObject({ encoreLa: 1 });
  });
});
});
