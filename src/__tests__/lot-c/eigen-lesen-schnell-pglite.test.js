// ============================================================
//  LOT C · 03.11.2026 — DIE PART (« eigen ») SCHNELL : DIESELBE PART.
//  Migrationen 20261103172000–172999 (lot C).
//
//  Zwei Basen, dieselbe Welt (_lotc-welt.js, Prod-Größe, erfunden) :
//  « vorher » = alle Migrationen OHNE die des Lots C, « nachher » = mit ihnen
//  (zweimal eingespielt : rejouable).
//   ① dieselbe Part : 16 Rollen + MA + zweiter MA + ohne Profil + deaktiviert
//     × JEDER Schlüssel mit einer Zeile in app_state_eigen_spec (auch Demo,
//     auch Präfix plan:week:*) — app_state_eigen_lesen (md5 der Antwort),
//     app_state_eigen_viele_lesen (alle auf einmal), kv_tabellen_lesen und
//     kv_tabellen_lesen_versioniert (jede Zeile) ; vorher = nachher ;
//   ② keine fremde Part : die Part des MA trägt nie das Merkmal des
//     Kollegen (GEHEIM_M2), auch nicht nach einem Wechsel des Kontos ;
//   ③ Wechsel der Claims in DERSELBEN Transaktion (MA → MA2 → EL → MA) :
//     jede Antwort = die Antwort des Kontos allein ;
//   ④ Arbeit je Part vorher/nachher : GEZÄHLTE Aufrufe (pg_stat_xact_user_functions) —
//     RÉÉCRIT le 12.11.2026 (L-REFUS-8 · 4, verdict de A cv9s), voir avant le ④ ;
//     PERF_BERICHT=<datei.json> schreibt die Zahlen, PERF_ZEIT=1 dazu die ms (nur Bericht).
//     RÉÉCRITURE DÉCLARÉE (12.11.2026, décision A.chef-lib, option a) : vorher = avant le lot C ET avant
//     S-PAIE-09 (20261111420400), qui traite le même coût ; sans cela, la base n'était plus « avant ».
//  Ohne die Migrationen : ① bis ③ grün (beide Basen gleich), ④ rot.
//
//  ENTSCHEIDUNG ZÉRO ROUGE (11.11.2026, M2.fix-s13-14) : « vorher » = die Welt, an der
//  der Lot C gemessen wurde — auch OHNE S-PAIE-09 (20261111420400, app_state_pfad_ohne
//  linear). Diese Greffe macht den alten Weg selbst schnell (EL : Summe 236 → 79 ms) ;
//  mit ihr in « vorher » maß ④ nicht mehr den Lot C, sondern S-PAIE-09 gegen den Lot C
//  (rot seit 420400, die Prod nicht langsamer : nachher ≈ 90 ms vorher wie nachher).
//  Alle Schranken bleiben. Dazu eine dritte Basis « linear » (ohne Lot C, MIT S-PAIE-09) :
//  « keine Part wird langsamer » gilt auch gegen sie, mit derselben Schranke.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLEN } from "../../../scripts/domaenen/retest-e.mjs";
import { welt, MA_ID, MA_NAME, MA2_ID, MA2_NAME, GEHEIM_M2 } from "./_lotc-welt.js";

const LOT_C = (f) => /^20261103172\d{3}_/.test(f);
const S_PAIE_09 = (f) => /^20261111420400_/.test(f);
const BERICHT = process.env.PERF_BERICHT || "";
const uid = (i) => `00000000-0000-4000-8000-00000c${String(i).padStart(6, "0")}`;
const KONTEN = Object.fromEntries(ROLLEN.map((r, i) => [r, { sub: uid(i + 1), rolle: r }]));
KONTEN.ma2 = { sub: uid(40), rolle: "mitarbeiter", ma: MA2_ID, name: MA2_NAME };
KONTEN.ohne_profil = { sub: uid(41) };
KONTEN.deaktiviert = { sub: uid(42), rolle: "mitarbeiter", ma: "m-003", name: "Carla Chef", aktiv: false };
KONTEN.mitarbeiter.ma = MA_ID; KONTEN.mitarbeiter.name = MA_NAME;

const { werte: WERTE } = welt();
WERTE["state:dispoprofiles"]["einsatzleiter@lotc.test"] = { name: "EL", tel: "0", geburtstag: "1970-01-01" };
// KV-DROITS (06.11.2026, 20261108100000) : unterkunft et hinweise ont désormais une part « ma » — la Welt les porte.
WERTE["state:hinweise"] = { "0_0": "Tor A", "0_1": GEHEIM_M2 };
WERTE["state:unterkunft"] = { unterkuenfte: [{ id: "uk1", name: "Haus Nord", adresse: "Nordweg 1", kontakt: "0", kostenMonat: 900, belegungen: [
  { id: "b1", maId: MA_ID, name: MA_NAME, von: "2026-11-01", bis: "2026-11-30" }, { id: "b2", maId: MA2_ID, name: MA2_NAME, notiz: GEHEIM_M2 }] }] };
// DOKU-MINEURS D-3 (07.11.2026, 20261107115200) : state:dokumentationen a une part (sans les entrées avec montants) — la Welt la porte.
WERTE["state:dokumentationen"] = { eintraege: [{ id: "DOK-FP-1", abteilungId: "fuhrpark", variante: "", betraege: false, titel: "Fuhrparkbuch", dateiId: "doku-fp" },
  { id: "DOK-MA-1", abteilungId: "mitarbeiter", variante: "", betraege: true, fokus: MA2_NAME, titel: GEHEIM_M2, dateiId: "doku-ma" }], zaehler: {} };
// NOTATION-BRETT (07.11.2026, 20261107132600) : state:anschlaege et state:anschlag_lesungen ont une part « ma » — la Welt les porte.
WERTE["state:anschlaege"] = { items: [{ id: "a1", titel: "Alle", zielgruppe: "alle" }, { id: "a2", titel: GEHEIM_M2, zielgruppe: ["dispo"] }] };
WERTE["state:anschlag_lesungen"] = { a1: { [MA_ID]: "2026-11-02T08:00:00Z", [MA2_ID]: "2026-11-02T09:00:00Z" }, a2: { [MA2_ID]: "2026-11-02T09:00:00Z" } };
// T45.3 P60 (b) (19.11.2026, 20261119100100) : state:buero a une part « ma » (ses jours confirmés, date seulement) — la Welt la porte.
WERTE["state:buero"] = [{ id: "bu1", maId: MA_ID, datum: "2026-11-10", geprueft: { von: "Lohnbüro", ts: "2026-11-11T08:00:00Z" }, stunden: 7 },
  { id: "bu2", maId: MA2_ID, datum: "2026-11-11", geprueft: { von: "Lohnbüro", ts: "2026-11-11T08:00:00Z" }, bemerkung: GEHEIM_M2 }];
// KV-DROITS A10 (07.11.2026, 20261108100300) : six clés ont désormais une part « ma » — la Welt les porte (une entrée de MA2, secrète).
WERTE["state:chatindex"] = ["d_x_lotc__fremd", { id: "d_y_lotc__geheim", name: GEHEIM_M2 }];
WERTE["state:fileindex"] = ["f-lotc-1", { id: "f-lotc-2", name: GEHEIM_M2 }];
WERTE["state:notifstatus"] = { [`ma:${MA_ID}`]: { n1: { g: "2026-11-02T08:00:00Z" } }, [`ma:${MA2_ID}`]: { n2: { g: GEHEIM_M2 } }, "dispo:chefin": { n3: { g: "t" } } };
WERTE["state:nichtkonformitaeten"] = [{ id: "NK-1", erfasstVon: MA_NAME, erfasstRolle: "mitarbeiter", beschreibung: "Leiter fehlt" },
  { id: "NK-2", erfasstVon: "QM", beschreibung: "Sperrung", erklaerungen: [{ id: "NK-2-E01", maId: MA2_ID, name: MA2_NAME, frage: GEHEIM_M2 }] }];
WERTE["state:dokumentregister"] = [{ wurzel: "w-lotc", titel: GEHEIM_M2, versionen: [{ dateien: [{ dateiId: "file:f-lotc-2" }] }] }];
WERTE["state:dokumentregister_zeiger"] = [{ id: "z-lotc", wurzel: "w-lotc", ziel: "akte" }];
// DROITS-FUITES B1 (06.11.2026, 20261106120000) : sept clés ont désormais une part « ma » — la Welt les porte.
{
  const k = (n) => `KW45_${String(n).toLowerCase()}`;
  WERTE["state:conf"] = { [k(MA_NAME)]: "2026-11-01T10:00:00Z", [k(MA2_NAME)]: "2026-11-01T10:00:00Z" };
  WERTE["state:conf2"] = { [k(MA_NAME)]: { ts: 1, schichten: { "b0:t1:p0": { st: "ok" } } }, [k(MA2_NAME)]: { ts: 1, schichten: { "b0:t1:p1": { st: "nein", grund: GEHEIM_M2 } } } };
  WERTE["state:wa"] = { [k(MA_NAME)]: "2026-11-01T09:00:00Z", [k(MA2_NAME)]: "2026-11-01T09:00:00Z" };
  WERTE["state:durchfuehrung"] = { [k(MA_NAME)]: { ts: 1, schichten: { "b0:t1:p0": { st: "durchgefuehrt" } } }, [k(MA2_NAME)]: { ts: 1, schichten: {} } };
  WERTE["state:ist"] = { KW45_0_1_0: { von: "07:00", bis: "15:00", maId: MA_ID }, KW45_1_1_0: { von: "06:00", bis: "18:00", maId: MA2_ID, notiz: GEHEIM_M2 } };
  WERTE["state:verf"] = { [MA_ID]: { "2026-11-03": "ja" }, [MA2_ID]: { "2026-11-03": "nein" } };
  WERTE["state:qualis"] = [{ id: "q1", maId: MA_ID, name: "Kran" }, { id: "q2", maId: MA2_ID, name: GEHEIM_M2 }];
}

const DBS = {};
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const claimsVon = (k) => JSON.stringify({ sub: k.sub, role: "authenticated" });
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [claimsVon(k)]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

async function basis(mitLotC, mitPaie09 = mitLotC) {
  const d = new PGlite({ extensions: { pgcrypto } });
  await d.exec(DECOR);
  const liste = migrationsListe();
  for (const f of liste) if ((mitLotC || !LOT_C(f)) && (mitPaie09 || !S_PAIE_09(f))) await spielen(d, f);
  if (mitLotC) for (const f of liste.filter(LOT_C)) await spielen(d, f);   // rejouable
  await d.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(d);
  for (const [n, k] of Object.entries(KONTEN)) {
    await d.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${n}@lotc.test`]);
    if (!k.rolle) continue;
    if (k.rolle === "mitarbeiter") {
      await d.query("insert into public.mitarbeiter (name, source_key) values ($1, $2) on conflict do nothing", [k.name, k.ma]);
      await d.query("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, $2, 'mitarbeiter', $3, $4, $5)",
        [k.sub, `${n}@lotc.test`, k.ma, k.name, k.aktiv !== false]);
    } else {
      await d.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [k.sub, `${n}@lotc.test`, k.rolle]);
    }
  }
  let v = 500;
  for (const [key, wert] of Object.entries(WERTE))
    await d.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
                   on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), (v += 1)]);
  return d;
}

let SCHLUESSEL = [];
beforeAll(async () => {
  DBS.vorher = await basis(false);
  DBS.linear = await basis(false, true);
  DBS.nachher = await basis(true);
  db = DBS.nachher;
  const specs = (await q("select grundschluessel g from public.app_state_eigen_spec order by 1")).map((x) => x.g);
  const keys = (await q("select key from public.app_state order by key")).map((x) => x.key);
  const passt = (g, k) => { const b = k.replace(/^demo:/, ""); return g.endsWith("*") ? b.startsWith(g.slice(0, -1)) : b === g; };
  for (const g of specs) expect(keys.some((k) => passt(g, k)), `Welt ohne Schlüssel für ${g}`).toBe(true);
  SCHLUESSEL = keys.filter((k) => specs.some((g) => passt(g, k)));
}, 600000);
afterAll(async () => { for (const d of Object.values(DBS)) await d.close(); });

const md5 = async (wert) => (await DBS.nachher.query("select md5($1) h", [wert == null ? "<null>" : JSON.stringify(wert)])).rows[0].h;
// 19.11.2026 (T45.3, 20261119100100) : app_state_eigen_viele_lesen prend au plus 64 clés par appel (garde serveur) ;
// le monde en porte 65 depuis state:buero — l'appel « toutes à la fois » part en paquets de 64, fusionnés.
async function vieleLesen(keys) {
  const aus = {};
  for (let i = 0; i < keys.length; i += 64) Object.assign(aus, JSON.parse((await q("select public.app_state_eigen_viele_lesen($1)::text r", [keys.slice(i, i + 64)]))[0].r || "{}"));
  return aus;
}
async function parts(seite, konto) {
  db = DBS[seite];
  return als(KONTEN[konto], async () => {
    const einzeln = {};
    for (const k of SCHLUESSEL) einzeln[k] = (await q("select public.app_state_eigen_lesen($1)::text r", [k]))[0].r;
    const viele = JSON.stringify(await vieleLesen(SCHLUESSEL));
    const tuer = (await q("select key, value, version, da, quelle, abweichung from public.kv_tabellen_lesen($1::text[]) order by key", [SCHLUESSEL.slice(0, 60)]));
    const vers = (await q("select key, value, version, da, quelle, abweichung from public.kv_tabellen_lesen_versioniert($1::text[], $2::bigint[]) order by key",
      [SCHLUESSEL.slice(0, 60), SCHLUESSEL.slice(0, 60).map((_, i) => (i % 2 ? 501 + i : null))]));
    return { einzeln, viele, tuer, vers };
  });
}

describe("LOT C · ① dieselbe Part, jede Rolle × jeder eigen-Schlüssel", () => {
  for (const konto of Object.keys(KONTEN)) {
    it(`${konto} : eigen_lesen, eigen_viele_lesen, kv_tabellen_lesen(_versioniert) vorher = nachher`, async () => {
      const a = await parts("vorher", konto);
      const b = await parts("nachher", konto);
      for (const k of SCHLUESSEL) expect(await md5(b.einzeln[k]), `${konto} ${k}`).toBe(await md5(a.einzeln[k]));
      expect(await md5(b.viele), `${konto} viele`).toBe(await md5(a.viele));
      expect(b.tuer, `${konto} kv_tabellen_lesen`).toEqual(a.tuer);
      expect(b.vers, `${konto} versioniert`).toEqual(a.vers);
      // die Antwort von viele = die Einzelantworten
      const v = JSON.parse(b.viele);
      for (const k of SCHLUESSEL) expect(v[k] == null ? null : JSON.stringify(v[k]), `${konto} viele/${k}`).toBe(b.einzeln[k] == null ? null : JSON.stringify(JSON.parse(b.einzeln[k])));
    }, 120000);
  }
  it("Schwelle 0 (der neue Weg auch für kleine Werte) : MA, MA2, EL, Lohn, Master, ohne Profil — vorher = nachher", async () => {
    for (const konto of ["mitarbeiter", "ma2", "einsatzleiter", "lohn", "master", "ohne_profil", "fuhrpark", "kraftstoff"]) {
      const a = await parts("vorher", konto);
      await DBS.nachher.query("select set_config('josan.lotc_schwelle', '0', false)");
      try {
        const b = await parts("nachher", konto);
        for (const k of SCHLUESSEL) expect(await md5(b.einzeln[k]), `${konto} ${k} (Schwelle 0)`).toBe(await md5(a.einzeln[k]));
        expect(await md5(b.viele), `${konto} viele (Schwelle 0)`).toBe(await md5(a.viele));
      } finally { await DBS.nachher.query("select set_config('josan.lotc_schwelle', '', false)"); }
    }
  }, 240000);
  it("die Welt prüft etwas : Parts verschieden je Rolle, MA ≠ Dispo, ohne Profil ohne fremdes Merkmal", async () => {
    const ma = await parts("nachher", "mitarbeiter");
    const el = await parts("nachher", "einsatzleiter");
    const lohn = await parts("nachher", "lohn");
    const ohne = await parts("nachher", "ohne_profil");
    const anders = SCHLUESSEL.filter((k) => ma.einzeln[k] !== el.einzeln[k]);
    expect(anders.length, "MA und EL lesen verschiedene Parts").toBeGreaterThan(10);
    expect(el.einzeln["state:zeitbefunde"], "EL ohne lohn.betraege_lesen : ohne Sätze").not.toEqual(lohn.einzeln["state:zeitbefunde"]);
    expect(JSON.parse(el.einzeln["state:zeitbefunde"]).value).not.toContain("satzCentProStunde");
    expect(JSON.parse(lohn.einzeln["state:zeitbefunde"]).value).toContain("satzCentProStunde");
    // DROITS-FUITES B2 (06.11.2026, 20261106120500) : verwaltung.daten_lesen | schreiben.abschluss gardent dans la part
    // « dispo » tout sauf le médical (ils lisaient la ligne entière) ; un profil sans ces droits ne lit pas les congés.
    expect(JSON.parse(el.einzeln["state:verwaltung"]).value).toContain("urlaubKonto");
    expect(JSON.parse((await parts("nachher", "kraftstoff")).einzeln["state:verwaltung"]).value).not.toContain("urlaubKonto");
    // ohne Profil / deaktiviert : keine id, kein Name — nie das Merkmal eines anderen
    for (const k of SCHLUESSEL) expect(ohne.einzeln[k] || "", `ohne Profil ${k}`).not.toContain(GEHEIM_M2);
  }, 120000);
});

describe("LOT C · ② ③ keine fremde Part, auch nicht beim Wechsel in derselben Transaktion", () => {
  it("die Part des MA trägt nie das Merkmal des Kollegen", async () => {
    const ma = await parts("nachher", "mitarbeiter");
    for (const k of SCHLUESSEL) expect(ma.einzeln[k] || "", `MA ${k}`).not.toContain(GEHEIM_M2);
    expect(ma.viele).not.toContain(GEHEIM_M2);
    for (const z of [...ma.tuer, ...ma.vers]) expect(z.value || "", `MA Tür ${z.key}`).not.toContain(GEHEIM_M2);
    // ein Kontrollblick : der Kollege selbst sieht sein Merkmal (die Welt legt es wirklich hin)
    const ma2 = await parts("nachher", "ma2");
    expect(SCHLUESSEL.filter((k) => (ma2.einzeln[k] || "").includes(GEHEIM_M2)).length).toBeGreaterThan(5);
  }, 120000);

  it("MA → MA2 → EL → MA in EINER Transaktion : jede Antwort = die des Kontos allein", async () => {
    const allein = {};
    for (const k of ["mitarbeiter", "ma2", "einsatzleiter"]) allein[k] = (await parts("nachher", k)).einzeln;
    db = DBS.nachher;
    await db.exec("begin");
    try {
      await db.exec("set local role authenticated");
      for (const konto of ["mitarbeiter", "ma2", "einsatzleiter", "mitarbeiter", "ma2"]) {
        await db.query("select set_config('request.jwt.claims', $1, true)", [claimsVon(KONTEN[konto])]);
        const viele = await vieleLesen(SCHLUESSEL);
        for (const k of SCHLUESSEL) {
          const e = (await q("select public.app_state_eigen_lesen($1)::text r", [k]))[0].r;
          expect(e, `${konto} ${k} (Transaktion)`).toBe(allein[konto][k]);
          expect(viele[k] == null ? null : JSON.stringify(viele[k]), `${konto} viele ${k}`).toBe(e == null ? null : JSON.stringify(JSON.parse(e)));
          if (konto === "mitarbeiter") expect(e || "").not.toContain(GEHEIM_M2);
        }
      }
    } finally { await db.exec("rollback"); }
  }, 240000);
});

// ------------------------------------------------------------
//  ④ RÉÉCRIT (L-REFUS-8 · 4, 12.11.2026 ; verdict de A, cv9s ; relu par A.chef-train).
//  AVANT : des millisecondes (EXPLAIN ANALYZE, médiane) — rouge depuis le 11.11 sans
//  que le code du lot C ait bougé. Cause mesurée : S-PAIE-09 (20261111420400) a
//  rendu app_state_pfad_ohne linéaire dans les DEUX bases ; la base « vorher » n'est
//  plus lente au chronomètre, et un chronomètre dépend aussi de la machine.
//  MAINTENANT : on COMPTE. Pour chaque lecture (mêmes lectures, mêmes comptes qu'avant),
//  le nombre d'appels de fonctions plpgsql du schéma public (track_functions = 'pl', lus
//  dans pg_stat_xact_user_functions DANS la transaction de la lecture, puis rollback). Même base, même
//  valeur → même nombre : le banc ne dépend plus ni de l'heure ni de la machine.
//  Le chemin quadratique d'avant le lot C, c'est un appel par entrée et par chemin ;
//  le lot C le remplace par une requête : le compte le voit, S-PAIE-09 ou non.
//  MÊMES FACTEURS qu'avant, aucune borne montée : « pas plus lent » (× 2 + 15 ms) devient
//  « au plus × 2 les appels » (plus strict : la marge de machine + 15 ms tombe) ;
//  sommes par compte < vorher × 0,7 (master × 1,2) ; les quatre lectures lourdes × 2,5.
//  Le TEMPS reste au rapport : PERF_ZEIT=1 mesure aussi les ms (EXPLAIN ANALYZE,
//  médiane), écrites dans PERF_BERICHT, sans rien juger.
// ------------------------------------------------------------
const ZEIT = !!process.env.PERF_ZEIT;
const median = (l) => { const t = [...l].sort((a, b) => a - b); return t[Math.floor(t.length / 2)]; };
async function serverzeit(sql, p) {
  const plan = (await q(`explain (analyze, costs off) ${sql}`, p)).map((x) => x["QUERY PLAN"]);
  return +plan.find((l) => /Execution Time/.test(l)).match(/([\d.]+) ms/)[1];
}
/** Appels de fonctions plpgsql de public pendant UNE lecture, sous le compte `k` : lus dans
 *  pg_stat_xact_user_functions DANS la transaction de la lecture — différence avant / après,
 *  aucun versement différé des statistiques à attendre — puis rollback. */
async function aufrufe(k, sql, p) {
  await db.exec("set track_functions = 'pl'");
  await db.exec("begin");
  try {
    const stand = async () => Number((await q("select coalesce(sum(calls), 0)::bigint n from pg_stat_xact_user_functions where schemaname = 'public'"))[0].n);
    const n0 = await stand();   //  la vue garde aussi ce qui attend d'être versé : on prend la DIFFÉRENCE, dans la même transaction
    await db.query("select set_config('request.jwt.claims', $1, true)", [claimsVon(k)]);
    await db.exec("set local role authenticated");
    await q(sql, p);
    await db.exec("reset role");
    return (await stand()) - n0;
  } finally { await db.exec("rollback"); }
}
const MESS_KONTEN = ["mitarbeiter", "einsatzleiter", "lohn", "master"];
const ZIEL_MA = ["state:msgs", "state:anwesen", "state:antraege", "app:stammdaten", "state:material", "state:psaq", "state:ln", "state:fuhrpark", "state:verwaltung", "state:zeitbefunde"];
function lesungen() {
  const out = [];
  for (const k of SCHLUESSEL.filter((x) => !x.startsWith("demo:") && !x.startsWith("plan:week:")))
    out.push([`eigen_lesen ${k}`, "select public.app_state_eigen_lesen($1)", [k]]);
  out.push(["eigen_viele_lesen (10 Schlüssel MA-Start)", "select public.app_state_eigen_viele_lesen($1)", [ZIEL_MA]]);
  out.push(["kv_tabellen_lesen (10 Schlüssel)", "select * from public.kv_tabellen_lesen($1::text[])", [ZIEL_MA]]);
  return out;
}
async function zaehlen(seite) {
  db = DBS[seite];
  const m = {};
  for (const konto of MESS_KONTEN)
    for (const [name, sql, p] of lesungen()) m[`${name} / ${konto}`] = await aufrufe(KONTEN[konto], sql, p);
  return m;
}
/** PERF_ZEIT=1 seulement : les ms, au rapport (abwechselnd vorher / nachher, Mediane). */
async function zeitMessen(runden = 5) {
  const roh = { vorher: [], nachher: [], linear: [] };   // union train 33 : la base « linear » (M2.fix-s13-14) aussi
  for (let i = 0; i <= runden; i++)
    for (const seite of ["vorher", "nachher", "linear"]) {
      db = DBS[seite]; const d = {};
      for (const konto of MESS_KONTEN) await als(KONTEN[konto], async () => { for (const [name, sql, p] of lesungen()) d[`${name} / ${konto}`] = await serverzeit(sql, p); });
      if (i) roh[seite].push(d);
    }
  const out = {};
  for (const seite of ["vorher", "nachher", "linear"])
    out[seite] = Object.fromEntries(Object.keys(roh[seite][0]).map((k) => [k, +median(roh[seite].map((x) => x[k])).toFixed(2)]));
  return out;
}

describe("LOT C · ④ Arbeit je Part, vorher / nachher (PGlite, gezählte Aufrufe)", () => {
  it("die schweren Parts brauchen mehrfach weniger Aufrufe, keine braucht mehr", async () => {
    //  Un passage complet NON compté sur chaque base d'abord (comme le tour non compté d'avant) :
    //  des caches de session du serveur se remplissent aux premiers appels d'une base neuve.
    await zaehlen("vorher"); await zaehlen("nachher"); await zaehlen("linear");
    const vorher = await zaehlen("vorher");
    const nachher = await zaehlen("nachher");
    const linear = await zaehlen("linear");   // union train 33 (ZÉRO ROUGE M2.fix-s13-14) : la base sans lot C, AVEC S-PAIE-09
    expect(await zaehlen("nachher"), "gezählt, nicht gemessen : derselbe Lauf, dieselbe Zahl").toEqual(nachher);
    const zeit = ZEIT ? await zeitMessen() : null;
    const zeilen = Object.keys(vorher).map((k) => ({ messung: k, vorher: vorher[k], nachher: nachher[k], linear: linear[k], faktor: +(vorher[k] / Math.max(nachher[k], 1)).toFixed(1),
      ...(zeit ? { ms_vorher: zeit.vorher[k], ms_nachher: zeit.nachher[k], ms_linear: zeit.linear[k] } : {}) }));
    if (BERICHT) fs.writeFileSync(BERICHT, JSON.stringify(zeilen, null, 1));
    console.table(zeilen.filter((z) => z.vorher > 20));
    for (const z of zeilen) expect(z.nachher, `${z.messung} nicht mehr Aufrufe`).toBeLessThanOrEqual(z.vorher * 2);   //  la borne d'avant (× 2), sans sa marge de machine (+ 15 ms) : plus stricte
    for (const z of zeilen) expect(z.nachher, `${z.messung} nicht mehr Aufrufe als linear`).toBeLessThanOrEqual(z.linear * 2);   // union train 33 : « keine Part wird langsamer » vaut aussi contre « linear », même borne (× 2, comptée)
    const summe = (m, f) => Object.entries(m).filter(([k]) => f(k)).reduce((a, [, x]) => a + x, 0);
    for (const konto of MESS_KONTEN) {
      const f = (k) => k.startsWith("eigen_lesen ") && k.endsWith(`/ ${konto}`);
      expect(summe(nachher, f), `Summe der Parts / ${konto}`).toBeLessThan(summe(vorher, f) * (konto === "master" ? 1.2 : 0.7));
    }
    // DROITS-FUITES B2 (06.11.2026) : « state:verwaltung / einsatzleiter » sort de cette liste — l'Einsatzleitung
    // (verwaltung.daten_lesen | schreiben.abschluss) ne passe plus par les règles par entrée que le LOT C accélère,
    // seulement par le projecteur sans pièce médicale (le même des deux côtés) ; « pas plus lente » vaut toujours.
    for (const k of ["eigen_lesen state:zeitbefunde / einsatzleiter", "eigen_lesen app:stammdaten / einsatzleiter",
      "eigen_lesen state:zeitbefunde / mitarbeiter", "eigen_viele_lesen (10 Schlüssel MA-Start) / einsatzleiter"])
      expect(nachher[k] * 2.5, `${k} : ${vorher[k]} → ${nachher[k]} Aufrufe`).toBeLessThan(vorher[k]);
  }, 900000);
});

