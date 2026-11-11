// ============================================================
//  06.11.2026 · HOTFIX SCHICHT · SERVEUR — la relecture de la migration
//  20261106150600 (coord/preuves-hotfix-schicht 109d4475d), avant sa pose.
//
//  R-M1  un UPDATE direct (PostgREST) de zuweisungen.status par le MA passe
//        par le même juge : déclencheur BEFORE UPDATE OF status → 42501.
//  DÉCISION du coordinateur (06.11) : refus / pendeln BLOQUÉS quand la
//        semaine n'a JAMAIS été envoyée (①), OUVERTS quand la Schicht est
//        datée après l'envoi (②) — dans rpc_schicht_antwort et le déclencheur.
//  R-m1  la clé du KV présente → le KV fait foi (plus de greatest avec la table).
//  R-m3  NBSP et espaces Unicode normalisés comme le client (\s de JS).
//  R-m4  semaine plan:week absente → refus.
//  R-m5  l'idempotence passe AVANT le juge : un rejeu rend bereits_verarbeitet.
//  a)    parité : un tampon de Mitarbeiter (stand.ma) ne cache pas — planAm.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { schichtFreigegeben, zelleBestaetigbar } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";
import { packWeek, unpackWeek } from "../../../lib/woche.js";

const DATEI = "20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql";
const MA = "00000000-0000-4000-8000-00000000a001";
const KONTO = "00000000-0000-4000-8000-00000000a0a1";
const BAU = "00000000-0000-4000-8000-00000000b001";
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-08T23:00:00.000Z";
const DATUM = (d) => `2026-11-${String(9 + d).padStart(2, "0")}`;
const ENVOI = "2026-11-06T18:00:00.000Z";
const HEUTE = "2026-11-06";
//  lundi : rien ; mardi : planificateur APRÈS l'envoi ; vendredi : le MA lui-même
//  APRÈS l'envoi (ma:true, plan antérieur) ; samedi : le MA après un changement
//  planificateur non envoyé (plan APRÈS l'envoi).
const STAND = {
  1: { am: "2026-11-07T09:00:00.000Z", von: "dispo" },
  4: { am: "2026-11-07T11:00:00.000Z", von: "Anna Muster", ma: true, plan: "2026-11-05T09:00:00.000Z" },
  5: { am: "2026-11-07T12:00:00.000Z", von: "Anna Muster", ma: true, plan: "2026-11-07T08:00:00.000Z" },
};
function woche(name) {
  const b = { titles: Array(7).fill("Baustelle Muster"), addr: "", rechnr: "",
    days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}`, ...(STAND[d] ? { stand: STAND[d] } : {}) })),
    pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "" })) }],
    mat: [] };
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

//  LOT H (11.11.2026) — LE JOUR JOUÉ EST HEUTE (06.11), PAS CELUI DU POSTE : les RPC sans paramètre de jour jugent
//  « passé à Berlin » par now() ; depuis le 11.11 à 00:00 le mardi 10.11 de la KW 46 est « passé », deux cas rougissaient
//  (verts le 10.11). L'horloge (Date du client ET now() de PGlite, qui la lit) est tenue au soir de l'envoi.
const horloge = () => vi.useFakeTimers({ now: new Date(HEUTE + "T19:00:00.000Z"), toFake: ["Date"] });
beforeEach(horloge);
afterEach(() => { vi.useRealTimers(); });

async function welt({ name = "Anna Muster", mitFix = true } = {}) {
  vi.useRealTimers();   //  le décor se pose à l'heure vraie (les migrations datent par now()), le jeu à l'heure du banc
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== DATEI) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, $2)", [MA, name]);
  await db.query("insert into auth.users (id, email) values ($1, 'anna@hotfix.test')", [KONTO]);
  await db.query("insert into public.profiles (id, email, role) values ($1, 'anna@hotfix.test', 'mitarbeiter')", [KONTO]);
  await db.query("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [KONTO, MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'Baustelle Muster')", [BAU]);
  await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche(name)))]);
  for (let d = 0; d < 7; d++) {
    const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
      values ($1, $2, '07:00', '15:00', $3) returning id`, [BAU, DATUM(d), `plan:${TAG}:b0:t${d}`]);
    await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s.rows[0].id, MA]);
  }
  horloge();
  return db;
}
const setzeWa = (db, ws) => db.query(`insert into public.app_state (key, value) values ('state:wa', $1)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(ws)]);
async function alsMa(db, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const zw = async (db, d) => (await db.query(`select z.id from public.zuweisungen z join public.schichten s on s.id = z.schicht_id
  where s.source_key = $1`, [`plan:${TAG}:b0:t${d}`])).rows[0].id;
const status = async (db, d) => (await db.query("select status::text s from public.zuweisungen where id = $1", [await zw(db, d)])).rows[0].s;
const urteil = async (db, d, heute = HEUTE) => (await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2, $3::date) ok",
  [`plan:${TAG}:b0:t${d}`, MA, heute])).rows[0].ok;
const direkt = (db, d, s) => alsMa(db, async () => db.query("update public.zuweisungen set status = $2 where id = $1", [await zw(db, d), s]));
const gesendet = { [wKey(TAG, "Anna Muster")]: ENVOI };
//  Banc daté : mardi 10.11 (ajouté après l'envoi) est refusé tant qu'il est à
//  venir ; une fois passé, le juge l'ouvre comme le client. L'attendu suit le
//  juge AU JOUR RÉEL (sa parité avec le client est tenue à HEUTE fixe plus haut).
const mardiOffenHeute = async (db) => (await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2) ok",
  [`plan:${TAG}:b0:t1`, MA])).rows[0].ok === true;
const T = 120000;

describe("R-M1 · l'UPDATE direct de zuweisungen.status par le MA", () => {
  it("SANS le fichier : le MA se confirme lui-même une Schicht non envoyée — le défaut", async () => {
    const db = await welt({ mitFix: false });
    await setzeWa(db, {});
    await direkt(db, 0, "bestaetigt");
    expect(await status(db, 0)).toBe("bestaetigt");
  }, T);
  it("AVEC : non envoyée → 42501, statut inchangé ; datée après l'envoi → 42501 ; visible → passe", async () => {
    const db = await welt();
    await setzeWa(db, {});
    await expect(direkt(db, 0, "bestaetigt")).rejects.toMatchObject({ code: "42501" });
    expect(await status(db, 0)).toBe("offen");
    await setzeWa(db, gesendet);
    if (await mardiOffenHeute(db)) { await direkt(db, 1, "bestaetigt"); expect(await status(db, 1)).toBe("bestaetigt"); }
    else { await expect(direkt(db, 1, "bestaetigt")).rejects.toMatchObject({ code: "42501" }); expect(await status(db, 1)).toBe("offen"); }
    await direkt(db, 0, "bestaetigt");
    expect(await status(db, 0)).toBe("bestaetigt");
  }, T);
  it("décision : refus/pendeln BLOQUÉS jamais envoyée (①), OUVERTS datée après l'envoi (②)", async () => {
    const db = await welt();
    await setzeWa(db, {});
    for (const s of ["pendeln", "abgelehnt"]) {
      await expect(direkt(db, 2, s), s).rejects.toMatchObject({ code: "42501" });
      expect(await status(db, 2)).toBe("offen");
    }
    await setzeWa(db, gesendet);
    await direkt(db, 1, "pendeln");
    expect(await status(db, 1)).toBe("pendeln");
    await direkt(db, 1, "abgelehnt");
    expect(await status(db, 1)).toBe("abgelehnt");
  }, T);
  it("la Dispo (plan.write) qui écrit pour AUTRUI n'est pas jugée : elle confirme une Schicht non envoyée", async () => {
    const db = await welt();
    await setzeWa(db, {});
    const DISPO = "00000000-0000-4000-8000-00000000d001";
    await db.query("insert into auth.users (id, email) values ($1, 'dispo@hotfix.test')", [DISPO]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@hotfix.test', 'disposition', 'master')", [DISPO]);
    const id = await zw(db, 6);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: DISPO, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { await db.query("update public.zuweisungen set status = 'bestaetigt' where id = $1", [id]); }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(await status(db, 6)).toBe("bestaetigt");
  }, T);
  it("le serveur (propriétaire, service) n'est pas jugé : l'import et les RPC passent", async () => {
    const db = await welt();
    await setzeWa(db, {});
    await db.query("update public.zuweisungen set status = 'bestaetigt' where id = $1", [await zw(db, 3)]);
    expect(await status(db, 3)).toBe("bestaetigt");
  }, T);
});

describe("décision · rpc_schicht_antwort (schicht_pendeln / schicht_ablehnen)", () => {
  const rpc = (db, f, d, ...a) => alsMa(db, async () => db.query(`select public.${f}($1${a.map((_, i) => `, $${i + 2}`).join("")}) r`, [await zw(db, d), ...a]));
  it("jamais envoyée : pendeln et ablehnen → 42501", async () => {
    const db = await welt();
    await setzeWa(db, {});
    await expect(rpc(db, "schicht_pendeln", 2)).rejects.toMatchObject({ code: "42501" });
    await expect(rpc(db, "schicht_ablehnen", 2, "krank")).rejects.toMatchObject({ code: "42501" });
    expect(await status(db, 2)).toBe("offen");
  }, T);
  it("datée après l'envoi : pendeln et ablehnen passent (la confirmation reste refusée)", async () => {
    const db = await welt();
    await setzeWa(db, gesendet);
    await rpc(db, "schicht_pendeln", 1);
    expect(await status(db, 1)).toBe("pendeln");
    await rpc(db, "schicht_ablehnen", 1, "krank");
    expect(await status(db, 1)).toBe("abgelehnt");
    if (await mardiOffenHeute(db)) await rpc(db, "schicht_bestaetigen", 1);
    else await expect(rpc(db, "schicht_bestaetigen", 1)).rejects.toMatchObject({ code: "42501" });
  }, T);
});

describe("R-m5 · l'idempotence AVANT le juge", () => {
  it("un rejeu du même request_id rend bereits_verarbeitet, même si la Schicht est devenue cachée", async () => {
    const db = await welt();
    await setzeWa(db, gesendet);
    const id = await zw(db, 0);
    await alsMa(db, () => db.query("select public.schicht_bestaetigen($1, 'req-1') r", [id]));
    await setzeWa(db, {});
    const r = await alsMa(db, () => db.query("select public.schicht_bestaetigen($1, 'req-1') r", [id]));
    expect(r.rows[0].r.bereits_verarbeitet).toBe(true);
  }, T);
});

describe("R-m1 · la clé du KV fait foi", () => {
  it("KV antérieur au tampon de mardi, table postérieure : le KV gagne → mardi refusé", async () => {
    const db = await welt();
    await setzeWa(db, gesendet);
    await db.query("insert into public.wochenplan_versand (woche_tag, mitarbeiter_id, name_schluessel, gesendet_am) values ($1, $2, 'anna muster', $3)",
      [TAG, MA, "2026-11-08T00:00:00.000Z"]);
    expect(await urteil(db, 1)).toBe(false);
    expect(await urteil(db, 0)).toBe(true);
  }, T);
  it("sans clé KV, la table vaut envoi", async () => {
    const db = await welt();
    await setzeWa(db, {});
    await db.query("insert into public.wochenplan_versand (woche_tag, mitarbeiter_id, name_schluessel, gesendet_am) values ($1, $2, 'anna muster', $3)",
      [TAG, MA, ENVOI]);
    expect(await urteil(db, 0)).toBe(true);
  }, T);
  //  m-1 (relecture C.rel-rpc, mutant M8, 150600:114) : une clé KV PRÉSENTE mais VIDE fait foi
  //  (« jamais envoyée »), même si la table porte un envoi — comme le client (`""` est faux).
  it("clé KV présente mais vide : jamais envoyée, la table ne la rattrape pas", async () => {
    const db = await welt();
    await setzeWa(db, { [wKey(TAG, "Anna Muster")]: "" });
    await db.query("insert into public.wochenplan_versand (woche_tag, mitarbeiter_id, name_schluessel, gesendet_am) values ($1, $2, 'anna muster', $3)",
      [TAG, MA, ENVOI]);
    for (const d of [0, 3, 6]) expect(await urteil(db, d)).toBe(false);
  }, T);
});

describe("R-m3 · espaces Unicode : parité avec le client", () => {
  for (const [nom, name] of [["NBSP", "Anna Muster"], ["U+202F", "Anna Muster"], ["U+2007 + bornes", " Anna   Muster　"]]) {
    it(`${nom} : SQL = JS sur 7 jours`, async () => {
      const db = await welt({ name });
      await setzeWa(db, gesendet);
      const W = unpackWeek(packWeek(woche(name)));
      const js = [], sql = [];
      for (let d = 0; d < 7; d++) {
        js.push(schichtFreigegeben({ tag: TAG, monday: MONTAG, name, waState: gesendet, heute: HEUTE })
          && zelleBestaetigbar({ week: W, block: W.blocks[0], d, zellName: name, waState: gesendet, heute: HEUTE }));
        sql.push(await urteil(db, d));
      }
      expect(js[0]).toBe(true);
      expect(sql).toEqual(js);
    }, T);
  }
});

describe("R-m4 · semaine plan:week absente", () => {
  it("envoyée, mais aucune semaine au KV : refus", async () => {
    const db = await welt();
    const AUTRE = "16.11-22.11.26";
    await setzeWa(db, { [wKey(AUTRE, "Anna Muster")]: ENVOI });
    await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key) values ($1, '2026-11-16', '07:00', '15:00', $2)`,
      [BAU, `plan:${AUTRE}:b0:t0`]);
    expect((await db.query("select public.schicht_bestaetigbar_fuer_ma($1, $2, $3::date) ok", [`plan:${AUTRE}:b0:t0`, MA, HEUTE])).rows[0].ok).toBe(false);
  }, T);
});

describe("a) parité · le tampon d'un Mitarbeiter (planAm)", () => {
  it("vendredi (le MA après l'envoi, plan antérieur) passe ; samedi (plan après l'envoi) refusé ; SQL = JS", async () => {
    const db = await welt();
    await setzeWa(db, gesendet);
    const W = unpackWeek(packWeek(woche("Anna Muster")));
    expect(W.blocks[0].days[4].stand.ma).toBe(true);
    const js = [], sql = [];
    for (let d = 0; d < 7; d++) {
      js.push(zelleBestaetigbar({ week: W, block: W.blocks[0], d, zellName: "Anna Muster", waState: gesendet, heute: HEUTE }));
      sql.push(await urteil(db, d));
    }
    expect(js).toEqual([true, false, true, true, true, false, true]);
    expect(sql).toEqual(js);
  }, T);
});
