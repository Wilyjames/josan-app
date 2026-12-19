// ============================================================
//  LAUF 4 · ma-erreichbarkeit · LOT SUIVANT (accepté par la coordination) —
//  migration 20261106150200.
//  (1) D4 en SQL connaît l'absence ACCORDÉE, règle de deckung.js : freigaben[id]
//      null couvre, bis en texte (bis || von), deletedAt falsy, demi-journée =
//      journée ; une date invalide ignore l'antrag et le note, sans exception ;
//      lecture tombée → doctrine du client ; coût borné (350 × 3000 < 300 ms).
//  (2) bestaetigung_erinnerungen_woche : {ma_id, stufe, am}, Dispo seulement.
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { deckendeAbwesenheit } from "../../modules/abwesenheit/deckung.js";

let db; let ver = 9900;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1,$2,$3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const ID = (n) => `00000000-0000-4000-8000-0000000e5b0${n}`;
const TAG = "09.11-15.11.26";
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
const lauf = async (j = "2026-11-05T08:00:00Z") => (await eins(`select public.bestaetigung_erinnern($1::timestamptz) r`, [j])).r;
const lebend = async () => (await q(`select quelle_id from public.notifications
  where quelle_id like 'bestaetigung-erinnerung:${TAG}:%' and zurueckgezogen_am is null order by 1`)).map((x) => x.quelle_id);
const Q = (ma, stufe) => `bestaetigung-erinnerung:${TAG}:${ma}:${stufe}`;
const als = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
};

async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,$2,$3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,60) returning id`, [w])).id;
  for (const [d, roh, zeilen] of kasten) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(roh)])).id;
    for (const [pi, z] of zeilen) await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1,$2,$3)`, [s, pi, JSON.stringify(z)]);
  }
}

const WA = { [`${TAG}_max muster`]: "2026-11-03T09:00:00.000Z", [`${TAG}_jon doe`]: "2026-11-03T09:00:00.000Z", [`${TAG}_john doe`]: "2026-11-03T09:00:00.000Z" };
const krank = (extra = {}) => ({ id: "k1", typ: "krank", status: "genehmigt", mitarbeiterId: "m7", name: "John Doe", von: "2026-11-09", bis: "2026-11-10", ...extra });
const urlaub = (extra = {}) => ({ id: "u1", typ: "urlaub", status: "genehmigt", mitarbeiterId: "m7", name: "John Doe", von: "2026-11-09", bis: "2026-11-10", ...extra });
const m7 = async () => (await lebend()).filter((x) => x.includes(":m7:"));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  const leute = [["Max Muster", "h1"], ["John Doe", "m7"]];
  for (const [i, [name, m]] of leute.entries())
    await db.exec(`insert into auth.users (id, email) values ('${ID(i + 1)}', '${m}@s.test');
      insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ('${ID(i + 1)}', '${m}@s.test', 'mitarbeiter', null, '{}', true, '${m}');
      insert into public.mitarbeiter (name, source_key) values ('${name}', '${m}');`);
  await db.exec(`insert into auth.users (id, email) values ('${ID(9)}', 'dispo@s.test');
    insert into public.profiles (id, email, role, drole, aktiv) values ('${ID(9)}', 'dispo@s.test', 'disposition', 'chefin', true);`);
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;`);
  await woche(TAG, "2026-11-09", [
    [0, tagRoh(), [[0, zelle("Max Muster", "h1")], [2, zelle("Jon Doe", "m7")]]],
    [1, tagRoh(), [[2, zelle("John Doe", "m7")]]],
  ]);
  await kv("state:conf2", {});
  await kv("state:wa", WA);
}, 600000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => {
  await db.exec(`delete from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`);
  await kv("state:wa", WA);
  await kv("state:wa_ohne", {});
  await kv("state:verwaltung", { urlaubFreigaben: {} });
});

describe("(1) l'absence accordée, règle de deckung.js", () => {
  it("témoin : sans absence, m7 et h1 sont rappelés", async () => {
    await kv("state:antraege", []);
    expect((await lauf()).lauf).toBe("gelaufen");
    expect(await lebend()).toEqual([Q("h1", 1), Q("m7", 1)]);
  });
  it("Krank genehmigt (mitarbeiterId) couvre les deux jours : aucune cloche pour m7", async () => {
    await kv("state:antraege", [krank()]);
    await lauf();
    expect(await lebend()).toEqual([Q("h1", 1)]);
  });
  it("Urlaub : freigaben[id] absent ou null → couvre ; « offen » ou « abgelehnt » → ne couvre pas ; « freigegeben » → couvre", async () => {
    await kv("state:antraege", [urlaub()]);
    for (const [frei, erwartet] of [[{}, []], [{ u1: null }, []], [{ u1: { status: "offen" } }, [Q("m7", 1)]],
      [{ u1: { status: "abgelehnt" } }, [Q("m7", 1)]], [{ u1: { status: "freigegeben" } }, []], [{ u1: "x" }, [Q("m7", 1)]]]) {
      await db.exec(`delete from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`);
      await kv("state:verwaltung", { urlaubFreigaben: frei });
      await lauf();
      expect(await m7(), JSON.stringify(frei)).toEqual(erwartet);
    }
  });
  it("bis en texte : bis vide → von seul (lundi couvert, mardi « John Doe » reste ouvert)", async () => {
    for (const bis of ["", null, undefined]) {
      const a = krank({ bis }); if (bis === undefined) delete a.bis;
      await kv("state:antraege", [a]);
      const r = await lauf();
      expect(r.abwesenheit_ungueltig, String(bis)).toBe(0);
      expect(await m7()).toEqual([Q("m7", 1)]);
      const rest = await q(`select o.name from public.bestaetigung_offen_anwesend('2026-11-05T08:00:00Z', $1::jsonb, '{}'::jsonb, '{}'::jsonb, $2::jsonb, '{}'::jsonb) o
        where o.ma_id = 'm7'`, [JSON.stringify(WA), JSON.stringify([a])]);
      expect(rest.map((x) => x.name), String(bis)).toEqual(["John Doe"]);
    }
    await kv("state:antraege", [krank({ von: "2026-11-09T00:00:00Z", bis: "2026-11-10T23:59:00Z" })]);   // slice(0, 10)
    await db.exec(`delete from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`);
    await lauf();
    expect(await m7()).toEqual([]);
  });
  it("deletedAt : false / null / \"\" → en vigueur ; une date → retiré", async () => {
    for (const [d, erwartet] of [[false, []], [null, []], ["", []], ["2026-11-01T10:00:00Z", [Q("m7", 1)]]]) {
      await db.exec(`delete from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`);
      await kv("state:antraege", [krank({ deletedAt: d })]);
      await lauf();
      expect(await m7(), String(d)).toEqual(erwartet);
    }
  });
  it("demi-journée : couvre comme une journée (deckung.js ne la distingue pas)", async () => {
    await kv("state:antraege", [krank({ halbTag: true, halberTag: "vormittag" })]);
    await lauf();
    expect(await m7()).toEqual([]);
  });
  it("statut ≠ genehmigt, type hors liste : ne couvre pas", async () => {
    await kv("state:antraege", [krank({ status: "offen" }), krank({ id: "k2", typ: "schulung" })]);
    await lauf();
    expect(await m7()).toEqual([Q("m7", 1)]);
  });
  it("par le NOM quand l'antrag n'a pas de mitarbeiterId : « Jon Doe » couvre la cellule « Jon Doe », pas « John Doe »", async () => {
    await kv("state:antraege", [krank({ mitarbeiterId: "", name: "Jon Doe" })]);
    await lauf();
    expect(await m7()).toEqual([Q("m7", 1)]);
    const r = await q(`select o.name from public.bestaetigung_offen_anwesend('2026-11-05T08:00:00Z', $1::jsonb, '{}'::jsonb, '{}'::jsonb, $2::jsonb, '{}'::jsonb) o
      where o.ma_id = 'm7'`, [JSON.stringify(WA), JSON.stringify([krank({ mitarbeiterId: "", name: "Jon Doe" })])]);
    expect(r.map((x) => x.name)).toEqual(["John Doe"]);
  });
  it("mitarbeiterId d'un AUTRE : ne couvre pas, même au même nom", async () => {
    await kv("state:antraege", [krank({ mitarbeiterId: "h1", name: "John Doe" })]);
    await lauf();
    expect(await m7()).toEqual([Q("m7", 1)]);
  });
  it("le palier s'ancre APRÈS le filtre : lundi couvert (envoyé 03.11), mardi envoyé 05.11 → palier 0 le 05.11", async () => {
    await kv("state:wa", { ...WA, [`${TAG}_john doe`]: "2026-11-05T07:00:00.000Z" });
    await kv("state:antraege", [krank({ bis: "2026-11-09" })]);
    await lauf();
    expect(await m7()).toEqual([]);
    await kv("state:antraege", []);
    await lauf();
    expect(await m7()).toEqual([Q("m7", 1)]);
  });
  it("une cloche vivante se retire quand l'absence est accordée ensuite", async () => {
    await kv("state:antraege", []);
    await lauf();
    expect(await m7()).toEqual([Q("m7", 1)]);
    await kv("state:antraege", [krank()]);
    await lauf();
    expect(await m7()).toEqual([]);
  });
});

describe("tour 8 (m1) · la liste « ohne:<wk> » du client", () => {
  it("une cellule listée orpheline à l'envoi n'est pas « gesendet » pour D4 (pas de rappel pour elle)", async () => {
    const wa = { ...WA, [`ohne:${TAG}_jon doe`]: "b0:t0:p2@m7" };   // le lundi « Jon Doe » de m7 (tour 9 : « position@maId »)
    const rest = (await q(`select o.name from public.bestaetigung_offen_anwesend('2026-11-05T08:00:00Z', $1::jsonb, '{}'::jsonb, '{}'::jsonb, '[]'::jsonb, '{}'::jsonb) o
      where o.ma_id = 'm7'`, [JSON.stringify(wa)])).map((x) => x.name);
    expect(rest).toEqual(["John Doe"]);
    const leer = (await q(`select o.name from public.bestaetigung_offen_anwesend('2026-11-05T08:00:00Z', $1::jsonb, '{}'::jsonb, '{}'::jsonb, '[]'::jsonb, '{}'::jsonb) o
      where o.ma_id = 'm7'`, [JSON.stringify({ ...WA, [`ohne:${TAG}_jon doe`]: "" })])).map((x) => x.name).sort();
    expect(leer).toEqual(["John Doe", "Jon Doe"]);
  });
});

describe("tour 9 · la liste des orphelines vit dans state:wa_ohne (kv_spiegel.wa = « an »)", () => {
  //  m7 n'a que deux cellules ouvertes : lundi « Jon Doe » (b0:t0:p2) et mardi « John Doe » (b0:t1:p2).
  //  Listées orphelines à l'envoi sous LEURS clés, elles n'ont rien reçu : aucune cloche pour m7.
  const LISTE = { [`${TAG}_jon doe`]: "b0:t0:p2@m7", [`${TAG}_john doe`]: "b0:t1:p2@m7" };
  it("le rappel lit state:wa_ohne : les cellules listées ne sont pas « gesendet »", async () => {
    await kv("state:antraege", []);
    await kv("state:wa_ohne", LISTE);
    const r = await lauf();
    expect(r.lauf).toBe("gelaufen");
    expect(await m7()).toEqual([]);
    expect(await lebend()).toEqual([Q("h1", 1)]);
  });
  it("témoin : liste vide → m7 est rappelé ; state:wa ne porte plus de « ohne: »", async () => {
    await kv("state:antraege", []);
    await kv("state:wa_ohne", { [`${TAG}_jon doe`]: "", [`${TAG}_john doe`]: "" });
    await lauf();
    expect(await m7()).toEqual([Q("m7", 1)]);
  });
  it("state:wa_ohne illisible ou absente : le rappel tourne (sans la liste), et le dit", async () => {
    await kv("state:antraege", []);
    for (const wert of ["kaputt{", "[]"]) {
      await db.exec(`delete from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`);
      await kv("state:wa_ohne", wert);
      const r = await lauf();
      expect(r.lauf, wert).toBe("gelaufen");
      expect(r.ohne_liste_unlesbar, wert).toBe(true);
      expect(await m7(), wert).toEqual([Q("m7", 1)]);
    }
    await db.exec(`delete from public.app_state where key = 'state:wa_ohne'`);
    const r = await lauf();
    expect(r.ohne_liste_unlesbar).toBe(false);
  });
});

describe("tour 9 · relecture T8 : mi-1 (liste périmée) et mi-3 (Q2, Q3, Q4)", () => {
  const offenM = async (wa, antr = []) => (await q(`select o.tag, o.name, o.ma_id from public.bestaetigung_offen_anwesend('2026-11-05T08:00:00Z',
    $1::jsonb, '{}'::jsonb, '{}'::jsonb, $2::jsonb, '{}'::jsonb) o order by 1, 2, 3`, [JSON.stringify(wa), JSON.stringify(antr)]));
  const T2 = "07.12-13.12.26"; const T3 = "14.12-20.12.26"; const T4 = "21.12-27.12.26"; const T5 = "28.12-03.01.27";
  const AM = "2026-11-03T09:00:00.000Z";
  beforeAll(async () => {
    //  T2 (Q3) : lundi, « Jon Doe » m7 en p2 et une orpheline « Jon Doe » sans maId en p20
    await woche(T2, "2026-12-07", [[0, tagRoh(), [[2, zelle("Jon Doe", "m7")], [20, zelle("Jon Doe")]]]]);
    //  T3 (Q2) : la maId de la CELLULE entourée de NBSP / U+FEFF
    await woche(T3, "2026-12-14", [[0, tagRoh(), [[2, zelle("Jon Doe", "\u00a0m7\ufeff")]]]]);
    //  T4 (mi-1) : John Doe m7 lundi en p0, orpheline « Jon Doe » mercredi en p1 (la liste à l'envoi)
    await woche(T4, "2026-12-21", [[0, tagRoh(), [[0, zelle("John Doe", "m7")]]], [2, tagRoh(), [[1, zelle("Jon Doe", "m7")]]]]);
    //  T5 (tour 10, mi-1 de la relecture T9 = sonde D) : lundi, Ali en p0 (ligne insérée APRÈS l'envoi),
    //  « Jon Doe » de m7 en p1, l'orpheline « Jon Doe » (sans maId) en p2 — à l'envoi elle était en p1 ;
    //  mercredi, deux orphelines « Jon Doe » en p0 et p1 (le cas ambigu)
    await woche(T5, "2026-12-28", [[0, tagRoh(), [[0, zelle("Ali", "a1")], [1, zelle("Jon Doe", "m7")], [2, zelle("Jon Doe")]]],
      [2, tagRoh(), [[0, zelle("Jon Doe")], [1, zelle("Jon Doe")], [3, zelle("Jon Doe", "m7")]]]]);
  });
  it("tour 10 · mi-1 : SQL relocalise comme le JS — l'orpheline décalée se retrouve, la cellule de m7 reste rappelée", async () => {
    const r5 = async (liste) => (await offenM({ [`${T5}_jon doe`]: AM, [`ohne:${T5}_jon doe`]: liste }))
      .filter((x) => x.tag === T5).map((x) => `${x.name}/${x.ma_id}`);
    //  Rappelé = « gesendet ». Les deux cellules de m7 (lundi p1, mercredi p3) le sont toujours ; une
    //  orpheline LISTÉE (retrouvée) ne l'est pas ; une orpheline NON listée l'est (le texte d'alors la portait).
    const M7 = ["Jon Doe/m7", "Jon Doe/m7"]; const N = "Jon Doe/null";
    //  la liste de l'envoi : l'orpheline du lundi était en p1, elle est maintenant en p2 (Ali inséré en p0)
    //  → retrouvée par son contenu (seule « Jon Doe » sans maId du lundi) ; mercredi p0 et p1 à leur place
    expect(await r5("b0:t0:p1@,b0:t2:p0@,b0:t2:p1@")).toEqual(M7);
    expect(await r5("b0:t0:p2@,b0:t2:p0@,b0:t2:p1@")).toEqual(M7);   //  témoin : la liste exacte d'aujourd'hui
    expect(await r5("b0:t0:p1@")).toEqual([...M7, N, N]);              //  les orphelines du mercredi non listées
    expect(await r5("")).toEqual([...M7, N, N, N]);
    //  ambigu : UNE entrée du mercredi à replacer, DEUX candidates (p0 et p1, aucune à sa place) → périmée
    expect(await r5("b0:t2:p7@")).toEqual([]);
    //  …deux entrées pour deux candidates : retrouvées (le lundi p2, non listé, reste rappelé)
    expect(await r5("b0:t2:p7@,b0:t2:p8@")).toEqual([...M7, N]);
    //  …une à sa place (p0), une à replacer : il ne reste qu'une candidate (p1) → retrouvée
    expect(await r5("b0:t2:p0@,b0:t2:p9@")).toEqual([...M7, N]);
    //  introuvable : la maId listée n'est plus sur aucune cellule du jour → périmée
    expect(await r5("b0:t0:p1@zz")).toEqual([]);
  });
  it("Q3 : « p2 » n'est pas « p20 » — la liste est délimitée (virgule, @)", async () => {
    const wa = { [`${T2}_jon doe`]: AM, [`ohne:${T2}_jon doe`]: "b0:t0:p20@" };
    const r = (await offenM(wa)).filter((x) => x.tag === T2);
    expect(r).toEqual([{ tag: T2, name: "Jon Doe", ma_id: "m7" }]);
  });
  it("mi-1 : une liste qui pointe une position où ne se trouve plus la même cellule est PÉRIMÉE → rien n'y vaut « gesendet »", async () => {
    //  à l'envoi, l'orpheline était en b0:t2:p0 ; une ligne insérée la décale : à b0:t2:p0 il n'y a plus rien
    const wa = { [`${T4}_john doe`]: AM, [`${T4}_jon doe`]: AM, [`ohne:${T4}_jon doe`]: "b0:t2:p0@" };
    const r = (await offenM(wa)).filter((x) => x.tag === T4).map((x) => x.name);
    expect(r).toEqual(["John Doe"]);   //  le mercredi « Jon Doe » (m7, en p1) n'est pas rappelé : la clé jon doe n'est plus sûre
    //  témoin : la liste juste (la cellule de p1 telle qu'à l'envoi, maId m7) ne retire QUE cette cellule
    const juste = { ...wa, [`ohne:${T4}_jon doe`]: "b0:t2:p1@x" };
    expect((await offenM(juste)).filter((x) => x.tag === T4).map((x) => x.name)).toEqual(["John Doe"]);
    const leer = { ...wa, [`ohne:${T4}_jon doe`]: "" };
    expect((await offenM(leer)).filter((x) => x.tag === T4).map((x) => x.name)).toEqual(["John Doe", "Jon Doe"]);
    //  la même position, mais une AUTRE maId qu'à l'envoi (maId posée depuis) : périmée aussi
    const autre = { ...wa, [`ohne:${T4}_jon doe`]: "b0:t2:p1@" };
    expect((await offenM(autre)).filter((x) => x.tag === T4).map((x) => x.name)).toEqual(["John Doe"]);
  });
  it("Q2 : la maId de la cellule passe par bestaetigung_trim (NBSP, U+FEFF) — l'absence de m7 la couvre", async () => {
    const wa = { [`${T3}_jon doe`]: AM };
    expect((await offenM(wa)).filter((x) => x.tag === T3).length).toBe(1);
    const krankT3 = { id: "k3", typ: "krank", status: "genehmigt", mitarbeiterId: "m7", name: "Anders", von: "2026-12-14", bis: "2026-12-14" };
    expect((await offenM(wa, [krankT3])).filter((x) => x.tag === T3)).toEqual([]);
  });
  it("Q4 : une tabulation FINALE se retire (String.trim)", async () => {
    expect((await eins(`select public.bestaetigung_trim(E'm7\\t') a, public.bestaetigung_trim(E'\\tm7\\t\\n') b`))).toEqual({ a: "m7", b: "m7" });
    const wa = { [`${T3}_jon doe`]: AM };
    const krankTab = { id: "k4", typ: "krank", status: "genehmigt", mitarbeiterId: "m7\t", name: "Anders", von: "2026-12-14", bis: "2026-12-14" };
    expect((await offenM(wa, [krankTab])).filter((x) => x.tag === T3)).toEqual([]);
  });
});

describe("(1) dates invalides et lectures tombées", () => {
  it("2026-02-30 : comparé en TEXTE comme deckung.js (le malade est couvert), et quand même noté (résultat + event_log)", async () => {
    await kv("state:antraege", [krank({ von: "2026-02-30", bis: "2026-11-10" }), krank({ id: "k9", von: "kaputt" })]);
    const r = await lauf();
    expect(r.lauf).toBe("gelaufen");
    expect(r.abwesenheit_ungueltig).toBe(2);
    expect(await m7()).toEqual([]);                       // tour 7 (e) : pas de « Schicht bestätigen » chez un malade
    const ev = await eins(`select payload as daten from public.event_log where typ = 'bestaetigung_erinnerung.antrag_ungueltig' order by am desc limit 1`);
    expect(ev.daten.anzahl).toBe(2);
    expect(ev.daten.ids.sort()).toEqual(["k1", "k9"]);
    expect((await eins(`select public.bestaetigung_iso_tag('2026-02-30') t`)).t).toBeNull();
    expect((await eins(`select public.bestaetigung_iso_tag('2026-02-28') t`)).t).toBe("2026-02-28");
  });
  it("state:verwaltung illisible : un Urlaub ne couvre plus personne, Krank couvre toujours", async () => {
    await kv("state:verwaltung", "{kaputt");
    await kv("state:antraege", [urlaub()]);
    const r = await lauf();
    expect(r.freigaben_unlesbar).toBe(true);
    expect(await m7()).toEqual([Q("m7", 1)]);
    await db.exec(`delete from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`);
    await kv("state:antraege", [krank()]);
    await lauf();
    expect(await m7()).toEqual([]);
  });
  it("state:verwaltung lisible mais pas un objet ([]) : lu, vide → l'Urlaub couvre (comme urlaubFreigabenLesen)", async () => {
    await kv("state:verwaltung", []);
    await kv("state:antraege", [urlaub()]);
    const r = await lauf();
    expect(r.freigaben_unlesbar).toBe(false);
    expect(await m7()).toEqual([]);
  });
  it("state:verwaltung absent : lu, vide → l'Urlaub couvre", async () => {
    await db.exec(`delete from public.app_state where key = 'state:verwaltung'`);
    await kv("state:antraege", [urlaub()]);
    const r = await lauf();
    expect(r.freigaben_unlesbar).toBe(false);
    expect(await m7()).toEqual([]);
  });
  it("state:antraege illisible : personne n'est écarté, le lauf passe et le dit", async () => {
    await kv("state:antraege", "[kaputt");
    const r = await lauf();
    expect(r.lauf).toBe("gelaufen");
    expect(r.antraege_unlesbar).toBe(true);
    expect(await lebend()).toEqual([Q("h1", 1), Q("m7", 1)]);
  });
});

//  Tour 7 (e, f, S5) — L'ÉQUIVALENCE, cas par cas : ce que deckung.js couvre, le SQL le couvre.
const ZELLEN = [{ name: "Max Muster", maId: "h1", iso: "2026-11-09" }, { name: "Jon Doe", maId: "m7", iso: "2026-11-09" },
  { name: "John Doe", maId: "m7", iso: "2026-11-10" }];
async function vergleich(antraege, freigaben = {}) {
  const js = ZELLEN.filter((z) => !!deckendeAbwesenheit({ antraege, freigaben, maId: z.maId, name: z.name, iso: z.iso })).map((z) => z.name).sort();
  const rest = (await q(`select o.name from public.bestaetigung_offen_anwesend('2026-11-05T08:00:00Z', $1::jsonb, '{}'::jsonb, '{}'::jsonb, $2::jsonb, $3::jsonb) o
    where o.tag = '${TAG}'`, [JSON.stringify(WA), JSON.stringify(antraege), JSON.stringify(freigaben)])).map((x) => x.name);
  const sql = ZELLEN.map((z) => z.name).filter((n) => !rest.includes(n)).sort();
  return { js, sql };
}
describe("(1) équivalence SQL ↔ deckung.js (tour 7)", () => {
  for (const [titel, antraege, erwartet] of [
    ["von impossible (2026-02-30)", [krank({ von: "2026-02-30", bis: "2026-11-10" })], ["John Doe", "Jon Doe"]],
    ["bis impossible (2026-11-31)", [krank({ bis: "2026-11-31" })], ["John Doe", "Jon Doe"]],
    ["von illisible (« kaputt »)", [krank({ von: "kaputt" })], []],
    ["nom à NBSP, sans mitarbeiterId", [krank({ mitarbeiterId: "", name: "JON\u00a0 DOE" })], ["Jon Doe"]],
    ["nom à espace fine (U+202F)", [krank({ mitarbeiterId: "", name: "Jon\u202fDoe" })], ["Jon Doe"]],
    ["S5 · mitarbeiterId d'un autre au nom de la cellule", [krank({ mitarbeiterId: "mX", name: "Jon Doe" })], []],
    ["mitarbeiterId à espaces", [krank({ mitarbeiterId: " m7 " })], ["John Doe", "Jon Doe"]],
    ["tour 8 (m3) · mitarbeiterId « \\tm7 » (String.trim)", [krank({ mitarbeiterId: "\tm7" })], ["John Doe", "Jon Doe"]],
    ["tour 8 (m3) · NBSP avant von", [krank({ von: "\u00a02026-11-09" })], ["John Doe", "Jon Doe"]],
    ["tour 8 (m3) · U+FEFF et LF autour de bis", [krank({ bis: "\ufeff2026-11-09\n" })], ["Jon Doe"]],
    ["tour 8 (m3) · date non ISO, ordre des unités de code", [krank({ von: "2026/11/09", bis: "2026-11-10" })], []],
  ]) {
    it(titel, async () => {
      const r = await vergleich(antraege);
      expect(r.js).toEqual(erwartet);
      expect(r.sql).toEqual(r.js);
    });
  }
  it("tour 8 (m4, S9) · NBSP dans le nom de la CELLULE : l'antrag « Jon Doe » (sans id) la couvre, comme deckung.js", async () => {
    const T3 = "23.11-29.11.26";
    await woche(T3, "2026-11-23", [[0, tagRoh(), [[0, zelle("Jon\u00a0Doe")]]]]);
    const wk = (await eins(`select $1 || '_' || public.namens_schluessel($2) k`, [T3, "Jon\u00a0Doe"])).k;
    const antr = [krank({ mitarbeiterId: "", name: "Jon Doe", von: "2026-11-23", bis: "2026-11-23" })];
    const js = !!deckendeAbwesenheit({ antraege: antr, freigaben: {}, maId: "", name: "Jon\u00a0Doe", iso: "2026-11-23" });
    const rows = await q(`select o.name from public.bestaetigung_offen_anwesend('2026-11-20T08:00:00Z', $1::jsonb, '{}'::jsonb, '{}'::jsonb, $2::jsonb, '{}'::jsonb) o
      where o.tag = '${T3}'`, [JSON.stringify({ [wk]: "2026-11-19T09:00:00.000Z" }), JSON.stringify(antr)]);
    const ohne = await q(`select o.name from public.bestaetigung_offen_anwesend('2026-11-20T08:00:00Z', $1::jsonb, '{}'::jsonb, '{}'::jsonb, '[]'::jsonb, '{}'::jsonb) o
      where o.tag = '${T3}'`, [JSON.stringify({ [wk]: "2026-11-19T09:00:00.000Z" })]);
    expect(ohne.length).toBe(1);                       // témoin : la cellule est bien ouverte sans absence
    expect(js).toBe(true);
    expect(rows.length).toBe(0);
  });
  it("namens_schluessel lui-même n'est pas changé", async () => {
    const src = (await eins(`select prosrc from pg_proc where proname = 'namens_schluessel' limit 1`)).prosrc;
    expect(src).not.toMatch(/chr\(160\)/);
  });
});

//  Tour 8 (m5) : le banc de coût vit à part — lot-d4-kosten-pglite.test.js, joué SANS parallélisme.

describe("(2) « Letzte Erinnerung gesendet am … » — Dispo seulement", () => {
  it("Dispo : {ma_id, stufe, am} de la dernière cloche par personne ; rien d'autre", async () => {
    await kv("state:antraege", []);
    await lauf("2026-11-04T08:00:00Z");
    await lauf("2026-11-06T08:00:00Z");
    const rows = await als(ID(9), () => q(`select * from public.bestaetigung_erinnerungen_woche($1)`, [TAG]));
    expect(rows.map((r) => Object.keys(r).sort().join(","))).toEqual(["am,ma_id,stufe", "am,ma_id,stufe"]);
    expect(rows.map((r) => [r.ma_id, r.stufe])).toEqual([["h1", 2], ["m7", 2]]);
    expect(rows.every((r) => r.am instanceof Date)).toBe(true);
    expect(await als(ID(9), () => q(`select * from public.bestaetigung_erinnerungen_woche('16.11-22.11.26')`))).toEqual([]);
  });
  it("MA : refusé (42501), même pour sa propre ligne", async () => {
    const e = await als(ID(2), () => q(`select * from public.bestaetigung_erinnerungen_woche($1)`, [TAG]).then(() => null, (x) => x));
    expect(e && e.code).toBe("42501");
  });
  it("les DEUX conditions : un non-Dispo qui aurait plan.select reste refusé ; une Dispo sans plan.select aussi", async () => {
    await db.exec(`insert into public.role_permissions (rolle, permission) values ('mitarbeiter', 'plan.select') on conflict do nothing`);
    try {
      const e = await als(ID(2), () => q(`select * from public.bestaetigung_erinnerungen_woche($1)`, [TAG]).then(() => null, (x) => x));
      expect(e && e.code).toBe("42501");
    } finally { await db.exec(`delete from public.role_permissions where rolle = 'mitarbeiter' and permission = 'plan.select'`); }
    const weg = await q(`delete from public.role_permissions where permission = 'plan.select' returning rolle::text r`);
    try {
      const e = await als(ID(9), () => q(`select * from public.bestaetigung_erinnerungen_woche($1)`, [TAG]).then(() => null, (x) => x));
      expect(e && e.code).toBe("42501");
    } finally { for (const w of weg) await q(`insert into public.role_permissions (rolle, permission) values ($1::public.rolle, 'plan.select')`, [w.r]); }
    expect(weg.length).toBeGreaterThan(0);
  });
  it("anon : pas d'EXECUTE", async () => {
    const r = await eins(`select has_function_privilege('anon', 'public.bestaetigung_erinnerungen_woche(text)', 'execute') a,
      has_function_privilege('authenticated', 'public.bestaetigung_offen_anwesend(timestamptz,jsonb,jsonb,jsonb,jsonb,jsonb)', 'execute') b,
      has_function_privilege('authenticated', 'public.bestaetigung_abwesenheiten(jsonb,jsonb)', 'execute') c`);
    expect([r.a, r.b, r.c]).toEqual([false, false, false]);
  });
  it("bestaetigung_offen garde UNE signature à 4 arguments ; la migration se rejoue", async () => {
    const sig = async () => (await q(`select pg_get_function_identity_arguments(p.oid) a from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'bestaetigung_offen'`)).map((x) => x.a);
    expect(await sig()).toEqual(["p_jetzt timestamp with time zone, p_wa jsonb, p_conf2 jsonb, p_conf jsonb"]);
    await db.exec(__anwenden(() => fs.readFileSync(new URL("../../../supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql", import.meta.url), "utf8")));
    expect(await sig()).toEqual(["p_jetzt timestamp with time zone, p_wa jsonb, p_conf2 jsonb, p_conf jsonb"]);
    expect((await lauf()).lauf).toBe("gelaufen");
  });
});
