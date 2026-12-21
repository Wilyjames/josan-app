// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — LE BANC DE LA BASCULE.
//
//  Joue toutes les migrations dans PGlite (en processus, aucune base touchée)
//  jusqu'à la veille de W4, pose une surcharge de Schreibrechte « comme en
//  production », puis pose W4 et mesure :
//   ① Alt = Neu, par rôle et par clé : chaque droit du catalogue tient pour
//     exactement les mêmes profils qu'avant (surcharge comprise) ; aucun droit
//     serveur historique ne bouge.
//   ② l'écran, une fois la table lue, répond EXACTEMENT comme le code d'avant.
//   ③ un Haken (rechte_setzen) vaut tout de suite sur le serveur.
//   ④ l'Administrator ne perd rien, la dernière rôle reste, personne ne
//     s'aussperrt, la porte REST de role_permissions est fermée.
//   ⑤ l'union des rôles (A03) : un compte lohn+verwaltung+teamleiter.
//   ⑥ les décisions du Inhaber, posées ENSUITE comme données.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import {
  ALLE_PROFILE, schreibRollen, ansichtenVon, bilanzAbschnitte, themenVon, istAdmin, siehtLohnJePerson,
  fichenServerLesbar, darfDokumentRegel, darfMitarbeiterEinladen, darfRechteAendern, darfBetriebsregeln, SCHREIB_BEREICHE,
} from "../../lib/roles.js";
import { rechteKatalog, ANSICHT_BRAUCHT } from "../../lib/rechteKatalog.js";
import { setRechteZeilen, DROLE_ZU_ROLLE, KOPPLUNG_NIE } from "../../lib/rechteSpeicher.js";
import { saatBlock, saatAusMigration, SERVER_VORHANDEN, saatFehlt, NACH_W4, STANDARD_NACH_W4, w4StandardVon } from "../../../scripts/w4/rechte-saat.mjs";
// 30.10.2026 · QCM LOS-R1 : les standards gagnés APRÈS la W4 jouée (STANDARD_NACH_W4) — la W4 ne les sème pas, leur migration les porte.
const W4_STAND = (e) => w4StandardVon(e.recht, e.standard);   // 09.11 G40 : + les profils `weg` (retirés APRÈS la W4 par leur migration, décision explicite)
// 09.11 G40 : les lignes que la migration nommée RETIRE après la W4 (le pendant de NACH_W4_ZEILEN).
const WEG_NACH_W4 = Object.entries(STANDARD_NACH_W4).flatMap(([recht, { weg }]) => (weg || []).map((d) => DROLE_ZU_ROLLE[d] + "|" + recht));
const NACH_W4_ZEILEN = Object.entries(STANDARD_NACH_W4).flatMap(([recht, { neu }]) => neu.flatMap((d) =>
  [recht, ...(recht.startsWith("ansicht.") ? ANSICHT_BRAUCHT[recht.slice(8)] || [] : [])].map((p) => ({ rolle: DROLE_ZU_ROLLE[d], permission: p }))));   // + ce que le menu lit (couplage, même migration)

const NEU = "20261028030000_w4_rechte_einheit.sql";
const ENTSCHEID = "20261028030100_w4_rechte_inhaber_entscheide.sql";
const MENUE = "20261028030200_w4_menue_gleich_recht.sql";
const QM_LESEND = "20261028030300_w4_qm_alles_lesend.sql";
const ADMIN_ALLES = "20261028030400_w4_administrator_sieht_alles.sql";
const ADMIN = "00000000-0000-4000-8000-000000004001";
const TL = "00000000-0000-4000-8000-000000004002";
const KS = "00000000-0000-4000-8000-000000004003";
const MULTI = "00000000-0000-4000-8000-000000004004";
const ROLLEN = [...ALLE_PROFILE, "mitarbeiter"];
// La surcharge « comme en production » : le plan élargi au Teamleiter.
const OVERRIDE = { plan: ["einsatzleiter", "teamleiter"], material: [] };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const setzen = (sub, rolle, liste) => als(rolle, sub, () =>
  q("select public.rechte_setzen($1::jsonb) as r", [JSON.stringify(liste)]));
const schreibtProjekte = async (wert) => (await als("kraftstoff", KS, () =>
  q("update public.app_state set value = $1 where key = 'state:projekte' returning key", [wert]))).length > 0;

const vorher = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`
    insert into auth.users (id, email) values
      ('${ADMIN}', 'admin.w4@test'), ('${TL}', 'tl.w4@test'), ('${KS}', 'ks.w4@test'), ('${MULTI}', 'multi.w4@test');
    insert into public.profiles (id, email, role, drole) values
      ('${ADMIN}', 'admin.w4@test', 'disposition', 'master'),
      ('${TL}', 'tl.w4@test', 'disposition', 'teamleiter'),
      ('${KS}', 'ks.w4@test', 'disposition', 'kraftstoff'),
      ('${MULTI}', 'multi.w4@test', 'disposition', 'lohn');
    update public.profiles set droles = array['lohn','verwaltung','teamleiter'] where id = '${MULTI}';
    insert into public.app_state (key, value) values ('state:projekte', '{"artikel":[]}') on conflict (key) do nothing;
  `);
  await db.query(`insert into public.app_state (key, value) values ('app:stammdaten', $1)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ funktionen: [], schreibrechte: OVERRIDE })]);
  vorher.rows = await q("select rolle::text as rolle, permission from public.role_permissions");
  vorher.multiVerwaltung = (await als("lohn", MULTI, () =>
    q("select 'lohn' = any(public.app_state_bereich_droles('verwaltung')) as d")))[0].d;
  await spielen(db, NEU);
  vorher.nachW4 = await q("select rolle::text as rolle, permission from public.role_permissions");
}, 300000);   // train 5 : décor PGlite (toutes les migrations), > 20 s sous la suite
afterAll(() => setRechteZeilen([]));

const hatZeile = (rows, d, recht) => rows.some((r) => r.rolle === DROLE_ZU_ROLLE[d] && r.permission === recht);

describe("W4 — eine Quelle für alle Rechte", () => {
  it("die Saat der Migration ist genau der Katalog des Codes", () => {
    expect(saatAusMigration()).toBe(saatBlock());
  });

  // 29.10.2026 · Koordinator #36 6494868053 : 030000 ist in Prod eingespielt und wird nie mehr geändert.
  //  Ein Recht, das danach in den Katalog des Codes kommt (NACH_W4), hat seine Katalogzeile in SEINER
  //  Migration. Das Gesetz bleibt : ein Recht des Codes ohne Saat in IRGENDEINER Migration ist rot.
  it("jedes Recht des Codes hat eine Katalogzeile in irgendeiner Migration (nicht gelockert)", () => {
    expect(saatFehlt()).toEqual([]);
    expect(saatFehlt([{ recht: "sonder.ohne_jede_saat" }]), "ein Recht ohne Saat bleibt rot").toEqual(["sonder.ohne_jede_saat"]);
    const ohneEigene = migrationsListe().filter((f) => !f.startsWith("20261031097010"))
      .map((f) => fs.readFileSync(new URL("../../../supabase/migrations/" + f, import.meta.url), "utf8"));
    expect(saatFehlt(undefined, ohneEigene), "ohne 097010 fehlt die Saat von sonder.papierkorb_lesen").toEqual(["sonder.papierkorb_lesen"]);
    for (const r of NACH_W4) expect(saatAusMigration(), `${r} steht NICHT in der eingespielten 030000`).not.toContain(`'${r}'`);
  });

  it("① Alt = Neu, je Rolle und je Schlüssel (Surcharge der Stammdaten inklusive)", () => {
    const abw = [];
    // Les droits serveur historiques (rechte.write, mitarbeiter.write) ne sont
    // pas ressemés : leur égalité est le test suivant, ligne à ligne.
    for (const e of rechteKatalog().filter((x) => !SERVER_VORHANDEN.has(x.recht) && !NACH_W4.has(x.recht))) {   // NACH_W4 (30.10.2026, QCM B7 b schreiben.urlaubkonto) : semé APRÈS la W4 par SA migration — sa bank est la sienne (qcm/los-r1b-urlaubkonto-pglite)
      for (const d of ROLLEN) {
        const alt = e.art === "schreiben"
          ? schreibRollen(e.recht.slice(10), OVERRIDE).includes(d)
          : W4_STAND(e).includes(d);
        if (alt !== hatZeile(vorher.nachW4, d, e.recht)) abw.push(`${e.recht} × ${d}: alt=${alt}`);
      }
    }
    expect(abw).toEqual([]);
  });

  it("① kein historisches Server-Recht ändert sich", () => {
    const k = (r) => r.rolle + "|" + r.permission;
    const neuePraefixe = /^(schreiben|ansicht|lesen|sonder)\./;
    // 27.10.2026 (intégration r32) : R3.1 (20261027110000/110200) sème déjà des `schreiben.<bereich>`
    // AVANT W4 — l'espace de noms de W4, que la saat recalcule (banc r31-schreibmatrix-luecken ②).
    // « Historique » = hors de ces préfixes, des deux côtés.
    const alt = new Set(vorher.rows.filter((r) => !neuePraefixe.test(r.permission)).map(k));
    const neu = new Set(vorher.nachW4.filter((r) => !neuePraefixe.test(r.permission)).map(k));
    expect([...neu].filter((x) => !alt.has(x))).toEqual([]);
    expect([...alt].filter((x) => !neu.has(x))).toEqual([]);
  });

  it("③ ein Haken wirkt sofort auf dem Server", async () => {
    expect(await schreibtProjekte('{"artikel":["vorher"]}')).toBe(false);
    await setzen(ADMIN, "administrator", [{ rolle: "kraftstoff", recht: "schreiben.projekte", an: true }]);
    expect(await schreibtProjekte('{"artikel":["erlaubt"]}')).toBe(true);
    await setzen(ADMIN, "administrator", [{ rolle: "kraftstoff", recht: "schreiben.projekte", an: false }]);
    expect(await schreibtProjekte('{"artikel":["wieder-nein"]}')).toBe(false);
    const j = await q("select count(*)::int as n from public.event_log where typ = 'rechte.geaendert'");
    expect(j[0].n, "jede Änderung steht im Journal").toBeGreaterThanOrEqual(2);
  });

  it("④ Selbstaussperrung, Administrator und letzte Rolle sind unmöglich", async () => {
    expect(await fehler(setzen(TL, "teamleiter", [{ rolle: "teamleiter", recht: "rechte.write", an: false }])))
      .toMatch(/nur der Administrator/);
    expect(await fehler(setzen(ADMIN, "administrator", [{ rolle: "lohn", recht: "rechte.write", an: true }])), "niemand bekommt es")
      .toMatch(/nur der Administrator/);
    expect(await fehler(setzen(TL, "teamleiter", [{ rolle: "teamleiter", recht: "ansicht.stamm", an: false }])))
      .toMatch(/aussperren/);
    expect(await fehler(setzen(TL, "teamleiter", [{ rolle: "administrator", recht: "schreiben.plan", an: false }])))
      .toMatch(/Administrator/);
    expect(await fehler(setzen(TL, "teamleiter", [{ rolle: "geschaeftsfuehrung", recht: "schreiben.plan", an: false }])))
      .toMatch(/nicht entzogen/);
    expect(await fehler(setzen(KS, "kraftstoff", [{ rolle: "kraftstoff", recht: "schreiben.projekte", an: true }])))
      .toMatch(/Rechte ändern/);
    // un droit sans Administrator et à une seule rôle : il ne se vide pas
    const [einzel] = await q(`select permission, min(rolle::text) as rolle from public.role_permissions
      group by permission having count(*) = 1 and bool_and(rolle <> 'administrator') limit 1`);
    expect(einzel, "un tel droit existe dans la saat").toBeTruthy();
    expect(await fehler(setzen(ADMIN, "administrator", [{ rolle: einzel.rolle, recht: einzel.permission, an: false }])))
      .toMatch(/letzte Rolle/);
    // et la porte REST ne contourne pas la RPC
    const vor = await q("select count(*)::int as n from public.role_permissions where rolle = 'kraftstoff'");
    await als("administrator", ADMIN, () => fehler(q("delete from public.role_permissions where rolle = 'kraftstoff'")));
    const nach = await q("select count(*)::int as n from public.role_permissions where rolle = 'kraftstoff'");
    expect(nach[0].n, "kein Schreiben an der RPC vorbei").toBe(vor[0].n);
  });

  it("⑤ Mehrfachrollen: die Matrix rechnet die Union wie authorize() (A03)", async () => {
    expect(vorher.multiVerwaltung, "vorher: nur drole=lohn zählte").toBe(false);
    const r = await als("lohn", MULTI, () => q("select public.hat_recht('schreiben.verwaltung') as v"));
    expect(r[0].v).toBe(true);
    const f = await q(`select public.hat_recht_fuer('${ADMIN}', 'sonder.vollzugriff') as v`);
    expect(f[0].v).toBe(true);
  });

  it("⑥ die Inhaber-Entscheide kommen danach als Daten", async () => {
    await spielen(db, ENTSCHEID);
    const rollen = async (p) => (await q("select rolle::text as r from public.role_permissions where permission = $1 order by 1", [p])).map((x) => x.r);
    expect(await rollen("sonder.verdienst_je_person")).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
    expect(await rollen("sonder.verdienst_eigen")).not.toContain("mitarbeiter");
    expect(await rollen("sonder.fuehrerschein_pflegen")).toContain("fuhrpark");
    expect(await rollen("personal.gesundheit_lesen")).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung", "teamleiter", "verwaltung"]);
    // Inhaber 27.10.2026 : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. »
    expect(await rollen("rechte.write")).toEqual(["administrator"]);
    expect(await fehler(setzen(TL, "teamleiter", [{ rolle: "kraftstoff", recht: "schreiben.projekte", an: true }])))
      .toMatch(/Rechte ändern/);
    const chefin = await als("geschaeftsfuehrung", TL, () => q("select public.hat_recht('rechte.write') as v"));
    expect(chefin[0].v).toBe(false);
    setRechteZeilen(await q("select rolle::text as rolle, permission from public.role_permissions"));
    expect(["master", "chefin", "teamleiter"].map(darfRechteAendern)).toEqual([true, false, false]);
    expect(darfBetriebsregeln("teamleiter"), "les règles d'exploitation ne bougent pas").toBe(true);
    setRechteZeilen([]);
    await spielen(db, MENUE);
  });
  it("② der Bildschirm antwortet mit der geladenen Tabelle (nach allen W4-Migrationen) wie der Code vorher", async () => {
    const rows = [...(await q("select rolle::text as rolle, permission from public.role_permissions")).filter((r) => !WEG_NACH_W4.includes(r.rolle + "|" + r.permission)), ...NACH_W4_ZEILEN];   // QCM LOS-R1 : + les standards d'après la W4 (leur migration) ; G40 : − les retraits d'après la W4
    const urteile = () => Object.fromEntries(ALLE_PROFILE.map((d) => [d, JSON.stringify({
      a: ansichtenVon(d), b: bilanzAbschnitte(d), t: themenVon(d), i: istAdmin(d), l: siehtLohnJePerson(d),
      f: fichenServerLesbar(d), r: darfDokumentRegel(d), e: darfMitarbeiterEinladen(d), x: darfBetriebsregeln(d),
      s: Object.keys(SCHREIB_BEREICHE).map((b) => [...schreibRollen(b, OVERRIDE)].sort().join()),
    })]));
    setRechteZeilen([]);
    const alt = urteile();
    expect(setRechteZeilen(rows)).toBe(true);
    const neu = urteile();
    setRechteZeilen([]);
    expect(neu).toEqual(alt);
  });

  it("⑦ Menü = Recht: jede Rolle liest, was ihr sichtbares Menü öffnet; der Administrator hat jedes Recht", async () => {
    const rows = await q("select rolle::text as rolle, permission from public.role_permissions");
    const hat = (r, p) => rows.some((x) => x.rolle === r && x.permission === p);
    const luecken = [];
    for (const [v, ps] of Object.entries(ANSICHT_BRAUCHT))
      for (const x of rows.filter((y) => y.permission === "ansicht." + v))
        for (const p of ps) if (!hat(x.rolle, p)) luecken.push(`${x.rolle}: ${v} ohne ${p}`);
    expect(luecken).toEqual([]);
    const alle = [...new Set(rows.map((x) => x.permission))];
    expect(alle.filter((p) => !hat("administrator", p))).toEqual([]);
    // et l'écran : chaque menu visible s'ouvre sur un droit
    setRechteZeilen(rows);
    for (const d of ALLE_PROFILE)
      for (const v of ansichtenVon(d))
        for (const p of ANSICHT_BRAUCHT[v] || []) expect(hatZeile(rows, d, p), `${d} sieht ${v}, liest ${p}`).toBe(true);
    setRechteZeilen([]);
  });

  it("⑦ der Haken koppelt: Leserecht weg ⇒ Menü weg, Menü geben ⇒ Leserecht dazu", async () => {
    const r = async (p) => (await q("select rolle::text as r from public.role_permissions where permission = $1", [p])).map((x) => x.r);
    expect(await r("ansicht.fuel")).toContain("lohn");
    await setzen(ADMIN, "administrator", [{ rolle: "lohn", recht: "kraftstoff.select", an: false }]);
    expect(await r("ansicht.fuel")).not.toContain("lohn");
    await setzen(ADMIN, "administrator", [{ rolle: "lohn", recht: "ansicht.fuel", an: true }]);
    expect(await r("kraftstoff.select")).toContain("lohn");
    // un droit semé plus tard par un autre lot : au catalogue, et à l'Administrator
    await db.exec("insert into public.role_permissions (rolle, permission) values ('lohn', 'w4.spaeter_gesaet')");
    expect(await r("w4.spaeter_gesaet")).toEqual(expect.arrayContaining(["lohn", "administrator"]));
    expect((await q("select 1 from public.rechte_katalog where recht = 'w4.spaeter_gesaet'")).length).toBe(1);
  });

  // Koordination 27.10.2026 : « die Kopplung darf NIE diese Rechte mitvergeben/erweitern ».
  it("⑦ die Kopplung gibt nie Lohn, Sätze, Gesundheit, Rechte oder Config", async () => {
    expect(Object.values(ANSICHT_BRAUCHT).flat().filter((p) => KOPPLUNG_NIE.includes(p))).toEqual([]);
    for (const p of KOPPLUNG_NIE)
      expect(await fehler(db.query("insert into public.ansicht_rechte (ansicht, permission) values ('lohn', $1)", [p])), p)
        .toMatch(/kopplung_nie/);
    const vorher = await q("select rolle::text as r from public.role_permissions where permission = 'personal.gesundheit_lesen' order by 1");
    await setzen(ADMIN, "administrator", [{ rolle: "qualitaetsmanagement", recht: "ansicht.medizinisch", an: true }]);
    expect(await q("select rolle::text as r from public.role_permissions where permission = 'personal.gesundheit_lesen' order by 1")).toEqual(vorher);
  });

  // Inhaber 27.10.2026 : « QM: sieht ALLE Menüs, aber nur LESEND (kein Schreibrecht) ».
  it("⑧ 030300 gibt QM nur Menüs und Leserechte — kein einziges Schreibrecht", async () => {
    const qm = async () => new Set((await q("select permission from public.role_permissions where rolle = 'qualitaetsmanagement'")).map((x) => x.permission));
    const vor = await qm();
    await spielen(db, QM_LESEND);
    const neu = [...await qm()].filter((p) => !vor.has(p));
    const art = Object.fromEntries((await q("select recht, art from public.rechte_katalog")).map((x) => [x.recht, x.art]));
    expect(neu.length).toBeGreaterThanOrEqual(19);   // R33 · 27.10.2026 : 59 → 50, die neun Fuhrpark-Menüs von QM (fzzuord … fzkosten) kommen jetzt aus dem Standard (030000, 20261029120100) ; r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 : 50 → 19 (gemessen), die 24 übrigen Menüs stehen im Standard (030000, 20261029180300) — 030300 sät jetzt v. a. Leserechte
    expect(neu.filter((p) => !["ansicht", "lesen"].includes(art[p]))).toEqual([]);
    // A5 : les taux par personne quittent qm (et l'einsatzleiter)
    expect([...await qm()].filter((p) => ["lohnsatz.select", "lohn.saetze_lesen"].includes(p))).toEqual([]);
  });

  it("⑨ 030400: interne_post liest ohne Rekursion, der Administrator liest Konten und Post", async () => {
    await spielen(db, ADMIN_ALLES);
    for (const [rolle, sub] of [["teamleiter", TL], ["administrator", ADMIN]])
      expect(await fehler(als(rolle, sub, () => q("select count(*) from public.interne_post p join public.interne_post_empfaenger e on e.post_id = p.id"))), rolle).toBe(null);
    const n = await als("administrator", ADMIN, () => q("select count(*)::int as n from public.profiles"));
    expect(n[0].n).toBe((await q("select count(*)::int as n from public.profiles"))[0].n);
    const t = await als("teamleiter", TL, () => q("select count(*)::int as n from public.profiles"));
    expect(t[0].n).toBe(1);
  });
});
