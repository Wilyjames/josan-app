// ============================================================
//  20261129901700 (M3 t39p, B3, 29.11) — le jour du dépôt stellvertretend est le jour de BERLIN.
//  Session en UTC, comme PostgREST ; l'heure du monde est figée (vi.useFakeTimers sur Date : PGlite lit
//  son now() dans le Date de JS, même procédé que s4-jour-de-berlin-sql).
//   ① berliner_tag EIN, 23:30 UTC la veille (00:30 / 01:30 à Berlin) : un dépôt reçu AUJOURD'HUI à Berlin
//      passe ; demain à Berlin est refusé ; la borne des 400 jours se compte aussi en Berlin ;
//   ② berliner_tag AUS (absent) : l'Eingangsdatum se juge comme hier (current_date de la session) ;
//   ③ l'écart ±3 jours compte le jour de la transaction en Berlin, l'interrupteur n'y change rien (K14) ;
//   ④ l'inverse rend la définition 150000 À L'IDENTIQUE (et son défaut : le jour UTC) ; re-aller ; rejouable ;
//   ⑤ le corps de 901700 est celui de 150000 aux TROIS endroits de date près ; l'inverse est 150000 ;
//   ⑥ mêmes droits, même SECURITY DEFINER, même search_path qu'avant ;
//   ⑦ PARITÉ CLIENT/SERVEUR (M3 b3cl) : au même instant figé (23:30Z hiver, 22:30Z été, nuit du 25.10), l'aperçu du
//      client (plausibilitaet) et la porte rendent le même jour de transaction et la même décision d'écart — l'écran
//      n'envoie le motif que s'il voit l'écart (BelegStellvertretend.jsx), et la porte l'accepte alors chaque fois ;
//      trois formes de données : transaktion.createdAt, anfrage.createdAt seul, anfrage.datum ; l'Eingangsdatum
//      « aujourd'hui à Berlin » passe des deux côtés.
//  DONNÉES INVENTÉES (aucune personne réelle).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { plausibilitaet, formularFehler } from "../belegStellvertretend.js";
import { berlinTag, berlinTagPlus, heuteIso } from "../../../lib/dates.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const ALT = lies("supabase/migrations/20261127150000_kraftstoff_beleg_stellvertretend_betrag.sql");
const MIG_DATEI = "20261129901700_kraftstoff_beleg_stellvertretend_berliner_tag.sql";
const MIG = lies("supabase/migrations/" + MIG_DATEI);
const INV = lies("supabase/rollback/20261129901700_kraftstoff_beleg_stellvertretend_berliner_tag_inverse.sql");
const SIG = "public.kraftstoff_beleg_stellvertretend_protokollieren(text,text,text,text,bigint,text,text,text,date,date,numeric,numeric,text)";
const KOPF = "create or replace function public.kraftstoff_beleg_stellvertretend_protokollieren(";
const koerper = (t) => t.slice(t.indexOf(KOPF));

const KM = "00000000-0000-4000-8000-00000000c901";   // Kraftstoff-Manager (drole kraftstoff), lui-même Mitarbeiter « ma-km »
const MA = "00000000-0000-4000-8000-00000000c902";   // Mitarbeiter « ma-a »
const FK = "state:fuelreq";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;

async function als(sub, fn) {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
}
async function versuch(sub, fn) {
  try { return { ok: await als(sub, fn) }; } catch (e) { return { fehler: e.code, text: e.message }; }
}
async function readFrom(schluessel, wert) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [schluessel]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [schluessel, wert]);
}
const berlinerTag = (an) => readFrom("berliner_tag", an ? "ein" : null);

const BYTES = Buffer.from("%PDF-1.4 banc berliner tag " + "x".repeat(64));
const DATEN = "data:application/pdf;base64," + BYTES.toString("base64");
const SHA = createHash("sha256").update(BYTES).digest("hex");

/** Une transaction payée à 23:30 UTC, c'est-à-dire 00:30 le lendemain à Berlin (hiver). Pas de « datum » sur l'Anfrage. */
const W = (createdAt = "2026-11-20T08:00:00.000Z") => ({
  anfragen: [{ id: "an-a", maId: "ma-a", status: "ausgezahlt", betragFreigegeben: 40, createdAt }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40, createdAt }],
  belege: [], bewegungen: [], konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [],
});
async function stand(w) {
  await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]); }
  finally { await db.exec("set session_replication_role = origin"); }
}
const rpc = (a) => versuch(KM, async () => (await q(
  "select public.kraftstoff_beleg_stellvertretend_protokollieren($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) as r",
  ["hochladen", "tx-a", "d-b", "beleg.pdf", BYTES.length, SHA, "papier", "Papierbeleg im Büro abgegeben",
    a.eingangAm || null, a.belegDatum || "2026-11-20", 40, null, a.abwGrund || null]))[0].r);
const tag = async (sql, p) => (await q(`select (${sql})::text d`, p))[0].d;
const def = async () => (await q(`select md5(pg_get_functiondef('${SIG}'::regprocedure)) h,
  array_to_string(p.proacl, ',') acl, p.prosecdef sd, array_to_string(p.proconfig, ',') cfg
  from pg_proc p where p.oid = '${SIG}'::regprocedure`))[0];

const INSTANTS = [
  ["hiver, 00:30 à Berlin (23:30 UTC la veille)", "2026-11-20T23:30:00.000Z", "2026-11-21"],
  ["été, 01:30 à Berlin (23:30 UTC la veille)", "2027-06-14T23:30:00.000Z", "2027-06-15"],
  ["nuit du retour à l'heure d'hiver, 00:30 à Berlin", "2026-10-24T22:30:00.000Z", "2026-10-25"],
];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, mail, role, drole, ma] of [[KM, "km@bt.test", "disposition", "kraftstoff", "ma-km"], [MA, "ma@bt.test", "mitarbeiter", null, "ma-a"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $4, $5)", [id, mail, role, drole, ma]);
  }
  await db.exec("set session_replication_role = replica");
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["file:d-b", JSON.stringify({ name: "beleg.pdf", type: "application/pdf", data: DATEN, sha256: SHA })]);
  await db.exec("set session_replication_role = origin");
  await readFrom("kraftstoff:beleg_stellvertretend", "an");
  await stand(W());
  await db.exec("set timezone to 'UTC'");   // la session de PostgREST
}, 600_000);
afterAll(async () => { vi.useRealTimers(); if (db) await db.close(); });

describe("901700 · la migration est dans la chaîne, après 150000", () => {
  it("jouée par migrationsListe(), après la définition qu'elle remplace", () => {
    const l = migrationsListe();
    expect(l).toContain(MIG_DATEI);
    expect(l.indexOf(MIG_DATEI)).toBeGreaterThan(l.indexOf("20261127150000_kraftstoff_beleg_stellvertretend_betrag.sql"));
  });
});

describe("① berliner_tag EIN — l'Eingangsdatum se juge au jour de Berlin", () => {
  for (const [nom, instant, berlin] of INSTANTS) {
    it(`aujourd'hui à Berlin passe, demain non ; 400 jours comptés en Berlin — ${nom}`, async () => {
      vi.useFakeTimers({ now: new Date(instant), toFake: ["Date"] });
      try {
        await berlinerTag(true);
        expect(await tag("current_date")).not.toBe(berlin);                 // la session (UTC) est encore la veille
        expect(await tag("public.server_heute()")).toBe(berlin);
        expect((await rpc({ eingangAm: berlin })).ok?.id).toBeTruthy();
        const morgen = await tag("$1::date + 1", [berlin]);
        expect(await rpc({ eingangAm: morgen })).toMatchObject({ fehler: "22023", text: "Eingangsdatum ist nicht plausibel" });
        expect((await rpc({ eingangAm: await tag("$1::date - 400", [berlin]) })).ok?.id).toBeTruthy();
        expect(await rpc({ eingangAm: await tag("$1::date - 401", [berlin]) })).toMatchObject({ fehler: "22023" });
      } finally { await berlinerTag(false); vi.useRealTimers(); }
    }, 120_000);
  }
});

describe("② berliner_tag AUS (absent) — l'Eingangsdatum se juge comme hier", () => {
  it("23:30 UTC : le jour de Berlin est encore « demain » pour la session, donc refusé ; la veille passe", async () => {
    const [, instant, berlin] = INSTANTS[0];
    vi.useFakeTimers({ now: new Date(instant), toFake: ["Date"] });
    try {
      await berlinerTag(false);
      const utc = await tag("current_date");
      expect(utc).toBe(await tag("$1::date - 1", [berlin]));
      expect(await tag("public.server_heute()")).toBe(utc);
      expect(await rpc({ eingangAm: berlin })).toMatchObject({ fehler: "22023", text: "Eingangsdatum ist nicht plausibel" });
      expect((await rpc({ eingangAm: utc })).ok?.id).toBeTruthy();
    } finally { vi.useRealTimers(); }
  }, 120_000);
});

describe("③ l'écart ±3 jours compte le jour de la transaction en Berlin (EIN ou AUS)", () => {
  for (const ein of [false, true]) {
    it(`paiement à 23:30 UTC le 16.11 = le 17.11 à Berlin : Beleg du 20.11 sans écart, du 21.11 avec — berliner_tag ${ein ? "EIN" : "AUS"}`, async () => {
      await berlinerTag(ein);
      try {
        await stand(W("2026-11-16T23:30:00.000Z"));
        const r = await rpc({ belegDatum: "2026-11-20" });
        expect(r.ok).toMatchObject({ abweichung: false, abweichungen: [] });
        const p = (await q("select plausi from public.kraftstoff_beleg_stellvertretend where id = $1", [r.ok.id]))[0].plausi;
        expect(p.transaktionTag).toBe("2026-11-17");
        expect(await rpc({ belegDatum: "2026-11-21" })).toMatchObject({ fehler: "22023", text: "Abweichung bestätigt: Grund ist Pflicht (mindestens 10 Zeichen)" });
        expect((await rpc({ belegDatum: "2026-11-21", abwGrund: "Beleg erst am Folgetag ausgestellt" })).ok).toMatchObject({ abweichung: true, abweichungen: [{ regel: "datum", tage: 4 }] });
      } finally { await berlinerTag(false); await stand(W()); }
    }, 120_000);
  }
});

describe("④ l'inverse rend 150000 à l'identique ; re-aller ; rejouable", () => {
  it("définition 150000 ↔ 901700, droits et options inchangés, et le défaut d'hier revient avec l'inverse", async () => {
    const neu = await def();
    await db.exec(INV);
    const zurueck = await def();
    await db.exec(koerper(ALT));
    expect(await def()).toEqual(zurueck);                                    // l'inverse EST la définition 150000
    expect(zurueck.h).not.toBe(neu.h);
    expect({ acl: zurueck.acl, sd: zurueck.sd, cfg: zurueck.cfg }).toEqual({ acl: neu.acl, sd: neu.sd, cfg: neu.cfg });
    await stand(W("2026-11-16T23:30:00.000Z"));
    try {
      expect(await rpc({ belegDatum: "2026-11-20" })).toMatchObject({ fehler: "22023" });   // hier : la transaction du 16.11 (UTC), 4 jours
    } finally { await stand(W()); }
    await db.exec(MIG); await db.exec(MIG);
    expect(await def()).toEqual(neu);
  }, 120_000);
});

describe("⑤ trois endroits de date, rien d'autre", () => {
  it("le corps de 901700 = celui de 150000 avec ses trois remplacements ; l'inverse = 150000", () => {
    const R = [
      ["(p_eingang_am > current_date or p_eingang_am < current_date - 400)", "(p_eingang_am > public.server_heute() or p_eingang_am < public.server_heute() - 400)"],
      ["nullif(tx ->> 'createdAt', '')::timestamptz::date,", "(nullif(tx ->> 'createdAt', '')::timestamptz at time zone 'Europe/Berlin')::date,"],
      ["nullif(an ->> 'createdAt', '')::timestamptz::date);", "(nullif(an ->> 'createdAt', '')::timestamptz at time zone 'Europe/Berlin')::date);"],
    ];
    let soll = koerper(ALT);
    for (const [a, b] of R) { expect(soll.split(a).length - 1, a).toBe(1); soll = soll.replace(a, b); }
    expect(koerper(MIG)).toBe(soll);
    expect(koerper(INV)).toBe(koerper(ALT));
    const code = koerper(MIG).replace(/--.*$/gm, "");
    expect(code).not.toMatch(/\bcurrent_date\b/);
    expect(code).not.toMatch(/\b(create\s+table|alter\s+table|drop|delete\s+from|truncate|grant\s+(?!execute))/i);
    expect(INV).toMatch(/JAMAIS JOUÉ D'OFFICE/);
  });
});

describe("⑥ mêmes droits qu'avant", () => {
  it("authenticated seul exécute ; SECURITY DEFINER ; search_path public, pg_temp", async () => {
    const d = await def();
    expect(d.sd).toBe(true);
    expect(d.cfg).toBe("search_path=public, pg_temp");
    const acl = d.acl.split(",").map((x) => x.split("=")[0]).sort();
    expect(acl).not.toContain("anon");
    expect(acl).toContain("authenticated");
    expect(acl).not.toContain("");   // pas de PUBLIC (« =X/… »)
  });
});

// ⑦ — les instants de M3 b3cl : 00:30 à Berlin, la veille en UTC
const PARITAET = [
  ["hiver, 23:30Z (00:30 à Berlin)", "2026-11-20T23:30:00.000Z"],
  ["été, 22:30Z (00:30 à Berlin)", "2027-06-14T22:30:00.000Z"],
  ["nuit du 25.10 (retour à l'heure d'hiver), 22:30Z", "2026-10-24T22:30:00.000Z"],
];
/** Trois formes : la transaction porte l'instant ; seule l'Anfrage le porte ; l'Anfrage porte un « datum ». */
const FORMEN = {
  "transaktion.createdAt": (t) => ({ an: { createdAt: null }, tx: { createdAt: t } }),
  "anfrage.createdAt seul": (t) => ({ an: { createdAt: t }, tx: {} }),
  "anfrage.datum": (t) => ({ an: { datum: "2026-11-18", createdAt: t }, tx: { createdAt: t } }),
};
const welt = (form) => {
  const an = { id: "an-a", maId: "ma-a", status: "ausgezahlt", betragFreigegeben: 40, ...form.an };
  const tx = { id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40, ...form.tx };
  for (const o of [an, tx]) for (const k of Object.keys(o)) if (o[k] == null) delete o[k];
  return { w: { ...W(), anfragen: [an], transaktionen: [tx] }, an, tx };
};

describe("⑦ parité client/serveur — même jour, même décision d'écart, même Eingangsdatum", () => {
  for (const [nom, instant] of PARITAET) {
    for (const [formName, form] of Object.entries(FORMEN)) {
      it(`${nom} — ${formName}`, async () => {
        vi.useFakeTimers({ now: new Date(instant), toFake: ["Date"] });
        try {
          await berlinerTag(true);
          const berlin = berlinTag(instant);
          expect(instant.slice(0, 10)).not.toBe(berlin);                       // le cas compte : UTC est encore la veille
          const { w, an, tx } = welt(form(instant));
          await stand(w);
          const txTagSoll = an.datum || berlin;
          for (const d of [-4, -3, 3, 4]) {
            const belegDatum = berlinTagPlus(txTagSoll, d);
            const client = plausibilitaet({ anfrage: an, transaktion: tx, maId: "ma-a", belegDatum, belegBetrag: 40 });
            const datum = client.pruefungen.find((x) => x.regel === "datum");
            expect(datum.ok, `${belegDatum}`).toBe(Math.abs(d) <= 3);
            expect(datum.text).toBe(`Datum ±3 Tage (Abstand ${Math.abs(d)} Tag${Math.abs(d) === 1 ? "" : "e"})`);
            // l'écran : le motif part SEULEMENT si l'aperçu voit l'écart (BelegStellvertretend.jsx, abweichungGrund)
            const r = await rpc({ belegDatum, eingangAm: heuteIso(), abwGrund: client.abweichung ? "Beleg mit abweichendem Datum" : null });
            expect(r.fehler, `${belegDatum} : ${r.text}`).toBeUndefined();
            expect(r.ok.abweichung, belegDatum).toBe(client.abweichung);
            const p = (await q("select plausi from public.kraftstoff_beleg_stellvertretend where id = $1", [r.ok.id]))[0].plausi;
            expect(p.transaktionTag, belegDatum).toBe(txTagSoll);
          }
          // l'Eingangsdatum « aujourd'hui à Berlin » : sans faute à l'écran, accepté par la porte ; demain : refusé des deux côtés
          const heute = heuteIso();
          expect(heute).toBe(berlin);
          const formular = { datei: {}, maId: "ma-a", transaktionId: "tx-a", belegBetrag: "40", eingang: "papier", begruendung: "Papierbeleg im Büro abgegeben" };
          expect(formularFehler({ ...formular, eingangAm: heute })).toEqual([]);
          expect(formularFehler({ ...formular, eingangAm: berlinTagPlus(heute, 1) }).map((x) => x.feld)).toEqual(["eingangAm"]);
          expect(await rpc({ eingangAm: berlinTagPlus(heute, 1), belegDatum: txTagSoll })).toMatchObject({ fehler: "22023", text: "Eingangsdatum ist nicht plausibel" });
        } finally { await berlinerTag(false); await stand(W()); vi.useRealTimers(); }
      }, 120_000);
    }
  }
});
