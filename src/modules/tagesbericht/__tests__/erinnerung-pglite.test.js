// ============================================================
//  TAGESBERICHT · LOT 5 — ERFASSUNGSSTAND & ERINNERUNG (20261124230000) sous un vrai Postgres (PGlite,
//  toutes les migrations ; la nôtre jouée à part pour mesurer avant / après). Ordre direct du
//  propriétaire (24.11.2026). Données INVENTÉES, noms de démo.
//  Le jour de Berlin est FIXÉ par le banc (public.tagesbericht_heute() relit `tb.heute`) : lundi 08.06.2026,
//  la semaine de Fronleichnam (jeudi 04.06, férié RP) — le calcul se juge sur des jours connus.
//   ⓪ sans la migration : aucune RPC (42883) ; le droit neuf n'existe pas
//   ① un cas par refus : a anon · b Mitarbeiter · c bureau sans droit · d QM inactif · e clé modul absente ·
//     f clé erinnerung absente (« aus » aussi) — pour stand, erinnern et kanal ; rien n'est écrit
//   ② qui entre : le QM (sonder.tagesbericht_stand, semé au rôle qualitaetsmanagement), la GF, l'Administrator
//   ③ la projection : jamais un texte, un statut (krank !), une heure — clés exactes, recherche dans tout le JSON
//   ④ le calcul des jours ouverts (logic.js) : week-end, férié RP (serveur), avant la 1re affectation,
//     aujourd'hui exclu, jour posé d'avance, statut seul, statut « feiertag », texte de blancs, affectation
//     close ou archivée, compte inactif ; et la parité avec sollTage/tagErfasst du client
//   ②bis le droit (décision écrite du propriétaire 25.11 « gf qm admin ») : sans sonder.vollzugriff, l'administrator
//     et la GF entrent par le droit neuf ; tout autre profil bureau 42501 ; retiré à l'administrator : 42501
//   ④ter N4 (TB.2) : une fonction ARCHIVÉE clôt les jours dus au jour (Berlin) de l'archivage — avant : dus ;
//     après : ni dus ni rappelés ; archivée avant la période : la personne qui n'a qu'elle ne paraît pas
//   ⑤ les fériés RP du serveur = feiertageLand(j, "RP") du client, 2026 à 2040
//   ⑥ le rappel : jours non ouverts → 22023 ; soi-même → 22023 ; second rappel le même jour (quel que soit
//     l'expéditeur) → 22023 « Heute schon erinnert » ; le lendemain : ok ; le texte = erinnerungText du client
//   ⑦ le canal : l'expéditeur seul ; « fehlgeschlagen » archive et rouvre le jour ; rejeu sans effet
//   ⑧ RLS activée, 0 policy, aucun droit de table ; role_permissions inchangé SAUF le droit NEUF
//     sonder.tagesbericht_stand (décision écrite du propriétaire 25.11 « gf qm admin » : geschaeftsfuehrung,
//     qualitaetsmanagement, administrator — semés par la migration) ; semé une seule fois
//   ⑨ l'inverse : aller → retour (les RPC tombent, les rappels restent) → re-aller (tout se relit)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { feiertageLand } from "../../../lib/feiertageLand.js";
import { erinnerungText } from "../erinnerung.js";
import { sollTage, tagErfasst } from "../logic.js";

const MIG = "20261124230000_tagesbericht_erinnerung.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261124230000_tagesbericht_erinnerung_inverse.sql");
const RPC = ["tagesbericht_stand(date,date)", "tagesbericht_erinnern(uuid,date[])", "tagesbericht_erinnerung_kanal(uuid,text)"];
const HELFER = ["tagesbericht_erinnerung_an()", "tagesbericht_feiertage_rp(integer)", "tagesbericht_erinnerung_konto()",
  "tagesbericht_tag_erfasst(uuid)", "tagesbericht_soll_tage(uuid,date,date)", "tagesbericht_erinnerung_text(date[])"];
const RECHT = "sonder.tagesbericht_stand";

const uid = (i) => `00000000-0000-4000-8000-0000112423${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tb5.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  qm:   { sub: uid(2), email: "quirin.quast@tb5.test", role: "disposition", drole: "qm",         name: "Quirin Quast", aktiv: true },
  bea:  { sub: uid(3), email: "bea.berg@tb5.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(4), email: "carl.conrad@tb5.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  dora: { sub: uid(5), email: "dora.dietz@tb5.test",   role: "disposition", drole: "verwaltung", name: "Dora Dietz",   aktiv: true },
  emil: { sub: uid(6), email: "emil.ernst@tb5.test",   role: "disposition", drole: "verwaltung", name: "Emil Ernst",   aktiv: true },
  fritz:{ sub: uid(7), email: "fritz.frey@tb5.test",   role: "disposition", drole: "verwaltung", name: "Fritz Frey",   aktiv: true },
  ina:  { sub: uid(8), email: "ina.inaktiv@tb5.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
  gina: { sub: uid(12), email: "gina.gross@tb5.test", role: "disposition", drole: "verwaltung", name: "Gina Groß",    aktiv: true },
  qmx:  { sub: uid(9), email: "qara.gestern@tb5.test", role: "disposition", drole: "qm",         name: "Qara Gestern", aktiv: false },
  mia:  { sub: uid(10), email: "mia.moser@tb5.test",   role: "mitarbeiter", maId: "mia-m-tb5",   name: "Mia Moser",    aktiv: true },
  ada:  { sub: uid(11), email: "ada.admin@tb5.test",   role: "admin",       drole: "master",     name: "Ada Admin",    aktiv: true },
});
const THEMA = uid(31);
const GEHEIM = "GEHEIMTEXT-Bea-Tankbelege";
const HEUTE = "2026-06-08";   // lundi ; jeudi 04.06.2026 = Fronleichnam (RP)
const VON = "2026-06-01", BIS = "2026-06-08";

let db, rechteVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const heuteSetzen = (d) => q("select set_config('tb.heute', $1, false)", [d]);

async function als(wer, fn) {
  const claims = wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const stand = (wer, von = VON, bis = BIS) => rpc(wer, "select public.tagesbericht_stand($1, $2) r", [von, bis]);
const erinnern = (wer, profil, tage) => rpc(wer, "select public.tagesbericht_erinnern($1, $2::date[]) r", [profil, tage]);
const kanal = (wer, id, k) => rpc(wer, "select public.tagesbericht_erinnerung_kanal($1, $2) r", [id, k]);
const schreiben = (wer, datum, t) => rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r", [datum, JSON.stringify(t)]);
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:erinnerung') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:erinnerung": "an" };
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
const anzahl = async () => (await eins("select count(*)::int n from public.tagesbericht_erinnerungen")).n;
const person = (s, wer) => s.personen.find((p) => p.profil_id === K[wer].sub);

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", MIG, "20261125210000_tagesbericht_vorrat.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql", "20261125320000_tagesbericht_uebergabe.sql"] });   // C1-a (20261125210000) hors du monde : elle exige D1 (20261125200000, garde) et a son propre banc (vorrat-pglite) ; G1 (260000, et 340000 qui exige D4) hors du monde (intégration TB.2)   // D4 (320000) hors du monde (intégration TB.2 ; D1 reste dans le monde de tb2/int)
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  // Le jour de Berlin, fixé par le banc (la fonction du lot 1 relit `tb.heute`, sinon l'horloge).
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await heuteSetzen(HEUTE);
  rechteVorher = await q(RECHTE);

  // Le décor, posé par la GF avec la clé du module (lot 1).
  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "thema", id: THEMA, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(41), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-05-01" },
    { art: "zuordnung", id: uid(42), profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-05-01" },
    // Dora : affectée à partir du mercredi 03.06 — lundi et mardi ne lui sont pas dus
    { art: "zuordnung", id: uid(43), profil_id: K.dora.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-06-03" },
    // Emil : affectation close au mardi 02.06 — mercredi et vendredi ne lui sont plus dus
    { art: "zuordnung", id: uid(44), profil_id: K.emil.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-05-01", gueltig_bis: "2026-06-02" },
    // Fritz : affectation archivée — il ne paraît pas
    { art: "zuordnung", id: uid(45), profil_id: K.fritz.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-05-01", archiviert: true },
  ]);
  // Ina : une affectation, puis le compte part (inactif) — elle ne paraît pas
  await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($1, $2, 'tank', 'haupt', '2026-05-01')", [uid(46), K.ina.sub]);

  // Bea : un absent posé d'avance (lundi 01.06, pour le vendredi 05.06), puis sa semaine.
  await heuteSetzen("2026-06-01");
  await schreiben("bea", "2026-06-05", { status: "urlaub" });
  await heuteSetzen(HEUTE);
  await schreiben("bea", "2026-06-01", { status: "buero", von: "08:00", bis: "16:00", eintraege: [{ thema_id: THEMA, erledigt: GEHEIM }] });
  await schreiben("bea", "2026-06-02", { status: "krank" });
  await schreiben("bea", "2026-06-03", { status: "buero", von: "08:00", bis: "16:00" });   // un statut seul : non saisi
  // Carl : à jour (le férié du jeudi n'est pas dû) ; il a aussi écrit le samedi
  for (const d of ["2026-06-01", "2026-06-02", "2026-06-03", "2026-06-05", "2026-06-06"]) {
    await schreiben("carl", d, { status: "buero", eintraege: [{ thema_id: THEMA, geplant: `Carl plant ${d}` }] });
  }
  // Emil : lundi au statut « feiertag » (hors Soll) ; mardi, un texte de blancs posé en base (non saisi)
  await schreiben("emil", "2026-06-01", { status: "feiertag" });
  await q(`with t as (insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, '2026-06-02', 'buero') returning id)
    insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt) select t.id, $2, '   ' from t`, [K.emil.sub, THEMA]);
  await schalter({});
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · lot 5 · Erfassungsstand & Erinnerung", () => {
  it("⓪ sans la migration : aucune RPC, aucun droit neuf ; puis la migration se joue", async () => {
    for (const f of RPC) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect((await eins("select count(*)::int n from public.rechte_katalog where recht = $1", [RECHT])).n).toBe(0);
    expect(await code(q("select public.tagesbericht_stand('2026-06-01', '2026-06-08')"))).toBe("42883");
    await spielen(db, MIG);
    for (const f of RPC) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
  });

  it("① refus · clé modul absente, clé erinnerung absente ou « aus » : 42501 pour tous, rien écrit", async () => {
    for (const werte of [{}, { "tagesbericht:erinnerung": "an" }, { "tagesbericht:modul": "an" },
      { "tagesbericht:modul": "an", "tagesbericht:erinnerung": "aus" }, { "tagesbericht:modul": "aus", "tagesbericht:erinnerung": "an" }]) {
      await schalter(werte);
      for (const wer of ["qm", "gf", "ada"]) {
        expect(await code(stand(wer)), JSON.stringify(werte) + " " + wer).toBe("42501");
        expect(await code(erinnern(wer, K.bea.sub, ["2026-06-03"]))).toBe("42501");
        expect(await code(kanal(wer, uid(99), "team"))).toBe("42501");
      }
    }
    expect(await anzahl()).toBe(0);
  });

  it("① refus · anon, Mitarbeiter, compte bureau sans droit, QM inactif, bureau inactif : 42501, rien écrit", async () => {
    await schalter(AN);
    expect(await code(stand(null)), "anon : aucun EXECUTE").toBe("42501");
    expect(await code(erinnern(null, K.bea.sub, ["2026-06-03"]))).toBe("42501");
    expect(await code(kanal(null, uid(99), "team"))).toBe("42501");
    for (const wer of ["mia", "bea", "carl", "qmx", "ina"]) {
      expect(await code(stand(wer)), wer).toBe("42501");
      expect(await code(erinnern(wer, K.dora.sub, ["2026-06-03"])), wer).toBe("42501");
      expect(await code(kanal(wer, uid(99), "team")), wer).toBe("42501");
    }
    expect(await anzahl()).toBe(0);
    // et la table ne se lit ni ne s'écrit en direct
    expect(await code(als("qm", () => q("select * from public.tagesbericht_erinnerungen")))).toBe("42501");
    expect(await code(als("gf", () => q("insert into public.tagesbericht_erinnerungen (an_profil, von_profil, tage, tag) values ($1, $2, '{2026-06-03}', '2026-06-08')", [K.bea.sub, K.gf.sub])))).toBe("42501");
  });

  it("② qui entre : le QM (droit neuf, semé à qualitaetsmanagement), la GF et l'Administrator (sonder.vollzugriff)", async () => {
    await schalter(AN);
    const recht = async (k, r) => (await eins("select coalesce(public.hat_recht_fuer($1, $2), false) b", [K[k].sub, r])).b;
    expect(await recht("qm", RECHT)).toBe(true);
    expect(await recht("qm", "sonder.vollzugriff"), "le QM n'est pas la leitung").toBe(false);
    expect(await recht("bea", RECHT)).toBe(false);
    for (const wer of ["qm", "gf", "ada"]) {
      const s = await stand(wer);
      expect(s.heute, wer).toBe(HEUTE);
      expect(s.personen.map((p) => p.email).sort(), wer).toEqual(["bea.berg@tb5.test", "carl.conrad@tb5.test", "dora.dietz@tb5.test", "emil.ernst@tb5.test"]);
    }
    expect(await code(stand("qm", "2026-04-01", "2026-06-08")), "plus de 62 jours").toBe("22023");
    expect(await code(stand("qm", "2026-06-08", "2026-06-01")), "bis avant von").toBe("22023");
  });

  it("②bis droit du lot 5 (décision 25.11 « gf qm admin ») : l'administrator entre par le droit neuf seul ; tout autre profil bureau 42501", async () => {
    await schalter(AN);
    // un compte bureau actif par profil (drole) ; `rolle` posé par le déclencheur de la maison (rolle_aus_drole)
    const DROLES = ["master", "chefin", "verwaltung", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "lohn", "material", "lnb"];
    const konto = (i) => `00000000-0000-4000-8000-0000112424${String(i).padStart(2, "0")}`;
    for (const [i, d] of DROLES.entries()) {
      await q("insert into auth.users (id, email) values ($1, $2)", [konto(i), `konto-${d}@tb5.test`]);
      await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [konto(i), `konto-${d}@tb5.test`, d, `Konto ${d}`]);
    }
    const standVon = async (i) => {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto(i), role: "authenticated" })]);
      await db.exec("set role authenticated");
      try { return await code(q("select public.tagesbericht_stand($1, $2) r", [VON, BIS])); } finally {
        await db.exec("reset role");
        await db.query("select set_config('request.jwt.claims', '', false)");
      }
    };
    const gesaet = (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r);
    expect(gesaet, "semés : administrator, geschaeftsfuehrung, qualitaetsmanagement").toEqual(["administrator", "geschaeftsfuehrung", "qualitaetsmanagement"]);
    const VOLL = "sonder.vollzugriff";
    const voll = (await q("select rolle::text r from public.role_permissions where permission = $1", [VOLL])).map((x) => x.r);
    // sans sonder.vollzugriff pour personne : seul le droit neuf ouvre le stand
    await q("delete from public.role_permissions where permission = $1", [VOLL]);
    try {
      for (const [i, d] of DROLES.entries()) {
        expect(await standVon(i), d).toBe(["master", "chefin"].includes(d) ? "ok" : "42501");
      }
      expect(await code(stand("qm")), "qm").toBe("ok");
      // retiré à l'administrator dans la matrice : il n'entre plus (le droit, pas le profil, décide)
      await q("delete from public.role_permissions where permission = $1 and rolle::text = 'administrator'", [RECHT]);
      expect(await standVon(0), "administrator sans le droit").toBe("42501");
      await q("insert into public.role_permissions (rolle, permission) values ('administrator', $1)", [RECHT]);
      expect(await standVon(0)).toBe("ok");
    } finally {
      for (const r of voll) await q("insert into public.role_permissions (rolle, permission) values ($1::public.rolle, $2) on conflict do nothing", [r, VOLL]);
      await q("update public.profiles set aktiv = false where id = any ($1::uuid[])", [DROLES.map((_, i) => konto(i))]);
    }
    expect((await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [VOLL])).map((x) => x.r)).toEqual([...voll].sort());
  });

  it("③ la projection : clés exactes, jamais un texte, un statut ni une heure (tout le JSON est fouillé)", async () => {
    await schalter(AN);
    const s = await stand("qm");
    expect(Object.keys(s).sort()).toEqual(["bis", "heute", "personen", "von"]);
    for (const p of s.personen) {
      expect(Object.keys(p).sort()).toEqual(["email", "erfasst", "heute_erinnert", "letzte_erinnerung", "letzter_tag", "offen", "profil_id", "soll"]);
      for (const d of p.offen) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    const json = JSON.stringify(s);
    for (const verboten of ["krank", "urlaub", "buero", "feiertag", "status", "GEHEIMTEXT", "Carl plant", "Tankbelege", "08:00", "16:00", "erledigt", "geplant", "zielbezug", "eintraege"]) {
      expect(json, verboten).not.toContain(verboten);
    }
    // aucune heure de travail : hors l'instant du dernier rappel (encore vide ici), aucun « HH:MM »
    expect(s.personen.every((p) => p.letzte_erinnerung === null)).toBe(true);
    expect(json).not.toMatch(/\b\d{2}:\d{2}\b/);
  });

  it("④ les jours ouverts suivent logic.js : week-end, férié, avant la 1re affectation, aujourd'hui, posé d'avance, statut seul, blancs", async () => {
    await schalter(AN);
    const s = await stand("qm");
    // Bea : lun. saisi (texte), mar. krank (saisi), mer. statut seul (OUVERT), jeu. Fronleichnam (pas dû),
    // ven. urlaub posé d'avance (saisi), sam./dim. pas dus, lun. 08.06 = aujourd'hui (pas encore en retard)
    expect(person(s, "bea")).toMatchObject({ offen: ["2026-06-03"], soll: 4, erfasst: 3, letzter_tag: "2026-06-05", heute_erinnert: false });
    // Carl : à jour ; le samedi saisi n'entre pas au Soll ; son dernier jour saisi est le samedi
    expect(person(s, "carl")).toMatchObject({ offen: [], soll: 4, erfasst: 4, letzter_tag: "2026-06-06" });
    // Dora : affectée le 03.06 — lundi et mardi ne lui sont pas dus ; rien saisi
    expect(person(s, "dora")).toMatchObject({ offen: ["2026-06-03", "2026-06-05"], soll: 2, erfasst: 0, letzter_tag: null });
    // Emil : lundi au statut « feiertag » (hors Soll), mardi un texte de blancs (non saisi), affectation close le 02.06
    expect(person(s, "emil")).toMatchObject({ offen: ["2026-06-02"], soll: 1, erfasst: 0, letzter_tag: null });
    // aujourd'hui saisi : il compte au dernier jour, jamais au Soll
    await schreiben("dora", HEUTE, { eintraege: [{ thema_id: THEMA, erledigt: "Dora heute" }] });
    expect(person(await stand("qm"), "dora")).toMatchObject({ offen: ["2026-06-03", "2026-06-05"], soll: 2, letzter_tag: HEUTE });
    // un jour posé d'avance dans le futur n'est jamais le « dernier jour saisi »
    await schreiben("carl", "2026-06-15", { status: "frei" });
    expect(person(await stand("qm"), "carl").letzter_tag).toBe("2026-06-06");
  });

  it("④ parité : le Soll et le « saisi » du serveur = sollTage / tagErfasst du client (logic.js)", async () => {
    await schalter(AN);
    const s = await stand("qm", "2026-05-11", "2026-06-08");
    const gestern = "2026-06-07";
    for (const wer of ["bea", "carl", "dora", "emil"]) {
      const zu = await q(`select gueltig_ab::text gueltig_ab, gueltig_bis::text gueltig_bis, art from public.tagesbericht_zuordnungen
        where profil_id = $1 and archiviert_am is null`, [K[wer].sub]);
      const tage = await q(`select g.datum::text datum, g.status, coalesce((select jsonb_agg(jsonb_build_object('erledigt', e.erledigt, 'geplant', e.geplant, 'zielbezug', e.zielbezug))
        from public.tagesbericht_eintraege e where e.tag_id = g.id), '[]'::jsonb) eintraege from public.tagesbericht_tage g where g.profil_id = $1 and g.archiviert_am is null`, [K[wer].sub]);
      const soll = sollTage("2026-05-11", "2026-06-08", { heute: gestern, zuordnungen: zu, tage });
      const offen = soll.filter((d) => !tagErfasst(tage.find((t) => t.datum === d)));
      expect(person(s, wer), wer).toMatchObject({ offen, soll: soll.length, erfasst: soll.length - offen.length });
    }
    // Pfingstmontag 25.05 et Fronleichnam 04.06 : hors Soll chez tous
    expect(s.personen.some((p) => p.offen.includes("2026-05-25") || p.offen.includes("2026-06-04"))).toBe(false);
  });

  it("④ter N4 (TB.2) : une fonction ARCHIVÉE clôt ses jours dus au jour (Berlin) de l'archivage ; avant : dus, après : plus dus ni rappelés", async () => {
    await schalter({ "tagesbericht:modul": "an" });
    await stammSchreiben([
      { art: "funktion", id: "altfkt", name: "Alte Funktion", position: 9 },
      // Gina n'a QUE « altfkt », depuis mai
      { art: "zuordnung", id: uid(48), profil_id: K.gina.sub, funktion_id: "altfkt", rolle: "haupt", gueltig_ab: "2026-05-01" },
      // Dora tient aussi « altfkt » (en plus de « tank » depuis le 03.06)
      { art: "zuordnung", id: uid(47), profil_id: K.dora.sub, funktion_id: "altfkt", rolle: "haupt", gueltig_ab: "2026-05-01" },
    ]);
    const archivieren = async (am) => {
      await schalter({ "tagesbericht:modul": "an" });
      await stammSchreiben([{ art: "funktion", id: "altfkt", name: "Alte Funktion", position: 9, archiviert: true }]);
      // l'instant de l'archivage, posé par le banc (le jour du serveur est fixé par tb.heute)
      await q("update public.tagesbericht_funktionen set archiviert_am = $1 where id = 'altfkt'", [am]);
      await schalter(AN);
    };
    try {
      await schalter(AN);
      let s = await stand("qm");
      expect(person(s, "gina"), "fonction active : dus").toMatchObject({ offen: ["2026-06-01", "2026-06-02", "2026-06-03", "2026-06-05"], soll: 4 });
      expect(person(s, "dora").offen).toEqual(["2026-06-01", "2026-06-02", "2026-06-03", "2026-06-05"]);
      // archivée le mardi 02.06 à 00:30 à Berlin (lundi 22:30 UTC) : lundi et mardi restent dus, mercredi et vendredi non
      await archivieren("2026-06-01T22:30:00Z");
      s = await stand("qm");
      expect(person(s, "gina"), "avant la fin : dus ; après : non (jour de Berlin)").toMatchObject({ offen: ["2026-06-01", "2026-06-02"], soll: 2, erfasst: 0 });
      expect(person(s, "dora"), "l'union : tank couvre mercredi et vendredi").toMatchObject({ offen: ["2026-06-01", "2026-06-02", "2026-06-03", "2026-06-05"], soll: 4 });
      expect(await code(erinnern("qm", K.gina.sub, ["2026-06-03"])), "après la fin : pas ouvert").toBe("22023");
      expect(await code(erinnern("qm", K.gina.sub, ["2026-06-02", "2026-06-05"]))).toBe("22023");
      expect(await anzahl()).toBe(0);
      // une affectation close AVANT l'archivage : sa propre fin l'emporte (lundi seul)
      await schalter({ "tagesbericht:modul": "an" });
      await stammSchreiben([{ art: "zuordnung", id: uid(48), profil_id: K.gina.sub, funktion_id: "altfkt", rolle: "haupt", gueltig_ab: "2026-05-01", gueltig_bis: "2026-06-01" }]);
      await schalter(AN);
      expect(person(await stand("qm"), "gina"), "affectation close le 01.06").toMatchObject({ offen: ["2026-06-01"], soll: 1 });
      await schalter({ "tagesbericht:modul": "an" });
      await stammSchreiben([{ art: "zuordnung", id: uid(48), profil_id: K.gina.sub, funktion_id: "altfkt", rolle: "haupt", gueltig_ab: "2026-05-01" }]);
      // archivée AVANT la période : plus rien de dû ; qui n'a plus qu'elle ne paraît pas
      await archivieren("2026-05-20T10:00:00Z");
      s = await stand("qm");
      expect(person(s, "gina"), "archivée avant la période : absente du stand").toBeUndefined();
      expect(person(s, "dora"), "avant le 03.06, Dora ne doit plus rien").toMatchObject({ offen: ["2026-06-03", "2026-06-05"], soll: 2 });
      expect(s.personen.map((p) => p.email).sort()).toEqual(["bea.berg@tb5.test", "carl.conrad@tb5.test", "dora.dietz@tb5.test", "emil.ernst@tb5.test"]);
      expect(await code(erinnern("qm", K.dora.sub, ["2026-06-01"])), "jour d'après l'archivage : pas ouvert").toBe("22023");
      expect(await anzahl()).toBe(0);
      // mais le mois de mai, avant l'archivage, reste dû à Gina
      expect(person(await stand("qm", "2026-05-18", "2026-05-22"), "gina")).toMatchObject({ offen: ["2026-05-18", "2026-05-19", "2026-05-20"], soll: 3 });
    } finally {
      // rangement : les deux affectations archivées, le monde des bancs suivants reste celui d'avant
      await schalter({ "tagesbericht:modul": "an" });
      await stammSchreiben([
        { art: "zuordnung", id: uid(47), profil_id: K.dora.sub, funktion_id: "altfkt", rolle: "haupt", gueltig_ab: "2026-05-01", archiviert: true },
        { art: "zuordnung", id: uid(48), profil_id: K.gina.sub, funktion_id: "altfkt", rolle: "haupt", gueltig_ab: "2026-05-01", archiviert: true },
      ]);
      await schalter(AN);
    }
  });

  it("⑤ les fériés RP du serveur = feiertageLand(j, \"RP\") du client, 2026 à 2040", async () => {
    for (let j = 2026; j <= 2040; j += 1) {
      const r = await eins("select array(select x::text from unnest(public.tagesbericht_feiertage_rp($1)) x order by 1) a", [j]);
      expect(r.a, String(j)).toEqual(feiertageLand(j, "RP"));
    }
  });

  it("⑥ le rappel : jours non ouverts → 22023, rien écrit ; soi-même, une inconnue → 22023", async () => {
    await schalter(AN);
    for (const tage of [["2026-06-05"], ["2026-06-04"], ["2026-06-06"], [HEUTE], ["2026-06-01"], ["2026-06-03", "2026-06-05"], [], ["2026-06-03", null]]) {
      expect(await code(erinnern("qm", K.bea.sub, tage)), JSON.stringify(tage)).toBe("22023");
    }
    expect(await code(erinnern("qm", K.dora.sub, ["2026-06-02"])), "avant la 1re affectation").toBe("22023");
    expect(await code(erinnern("qm", K.carl.sub, ["2026-06-03"])), "Carl est à jour").toBe("22023");
    expect(await code(erinnern("qm", K.qm.sub, ["2026-06-03"])), "soi-même").toBe("22023");
    expect(await code(erinnern("qm", K.mia.sub, ["2026-06-03"])), "un Mitarbeiter n'a pas de rapport").toBe("22023");
    expect(await code(erinnern("qm", K.ina.sub, ["2026-06-03"])), "un compte parti").toBe("22023");
    expect(await anzahl()).toBe(0);
  });

  let ersteId;
  it("⑥ le rappel : écrit la ligne, rend { id, text } (= erinnerungText du client) ; un second le même jour → 22023, le lendemain ok", async () => {
    await schalter(AN);
    const r = await erinnern("qm", K.dora.sub, ["2026-06-05", "2026-06-03", "2026-06-03"]);
    expect(Object.keys(r).sort()).toEqual(["id", "text"]);
    expect(r.text).toBe("Erinnerung: Bitte trage deinen Tagesbericht für Mi 03.06., Fr 05.06. nach.");
    expect(r.text).toBe(erinnerungText(["2026-06-05", "2026-06-03"]));
    ersteId = r.id;
    const z = await eins("select an_profil, von_profil, tage::text[] tage, tag::text tag, kanal, archiviert_am from public.tagesbericht_erinnerungen where id = $1", [r.id]);
    expect(z).toEqual({ an_profil: K.dora.sub, von_profil: K.qm.sub, tage: ["2026-06-03", "2026-06-05"], tag: HEUTE, kanal: "ausstehend", archiviert_am: null });
    const p = person(await stand("gf"), "dora");
    expect(p.heute_erinnert).toBe(true);
    expect(p.letzte_erinnerung).toBeTruthy();
    // un second rappel le même jour civil, quel que soit l'expéditeur
    for (const wer of ["qm", "gf", "ada"]) {
      const f = await als(wer, () => q("select public.tagesbericht_erinnern($1, $2::date[]) r", [K.dora.sub, ["2026-06-03"]])).catch((e) => e);
      expect(f.code, wer).toBe("22023");
      expect(f.message).toBe("Heute schon erinnert");
    }
    expect(await anzahl()).toBe(1);
    // une autre personne, le même jour : ok
    expect((await erinnern("gf", K.bea.sub, ["2026-06-03"])).text).toBe("Erinnerung: Bitte trage deinen Tagesbericht für Mi 03.06. nach.");
    // le lendemain (mardi 09.06) : Dora a toujours ses jours ouverts → ok
    await heuteSetzen("2026-06-09");
    const r2 = await erinnern("gf", K.dora.sub, ["2026-06-03", "2026-06-05"]);
    expect(r2.id).not.toBe(r.id);
    expect(person(await stand("qm", VON, "2026-06-09"), "dora")).toMatchObject({ heute_erinnert: true, offen: ["2026-06-03", "2026-06-05"] });
    await heuteSetzen(HEUTE);
    expect(await anzahl()).toBe(3);
  });

  it("⑥ le texte : 10 jours au plus, puis « und n weitere Tage » — serveur et client, mot pour mot", async () => {
    const tage = (n) => Array.from({ length: n }, (_, i) => `2026-03-${String(i + 2).padStart(2, "0")}`);
    for (const n of [1, 2, 10, 11, 12, 25]) {
      const s = (await eins("select public.tagesbericht_erinnerung_text($1::date[]) t", [tage(n)])).t;
      expect(s, String(n)).toBe(erinnerungText(tage(n)));
    }
    expect(erinnerungText(tage(11))).toBe("Erinnerung: Bitte trage deinen Tagesbericht für Mo 02.03., Di 03.03., Mi 04.03., Do 05.03., Fr 06.03., Sa 07.03., So 08.03., Mo 09.03., Di 10.03., Mi 11.03. und 1 weiteren Tag nach.");
    expect(erinnerungText(tage(13))).toMatch(/Mi 11\.03\. und 3 weitere Tage nach\.$/);
  });

  it("⑦ le canal : l'expéditeur seul ; « team » se rejoue ; « fehlgeschlagen » archive et rouvre le jour", async () => {
    await schalter(AN);
    expect(await code(kanal("gf", ersteId, "team")), "un autre que l'expéditeur").toBe("42501");
    expect(await code(kanal("qm", ersteId, "mail"))).toBe("22023");
    expect(await code(kanal("qm", uid(99), "team")), "inconnue").toBe("22023");
    expect(await kanal("qm", ersteId, "team")).toEqual({ id: ersteId, kanal: "team" });
    expect(await kanal("qm", ersteId, "team"), "rejeu").toEqual({ id: ersteId, kanal: "team" });
    expect(await code(kanal("qm", ersteId, "fehlgeschlagen")), "déjà vermerkt").toBe("22023");
    // un envoi échoué : la ligne est archivée (jamais effacée), le rappel du jour peut repartir
    const bea = (await q("select id from public.tagesbericht_erinnerungen where an_profil = $1 and archiviert_am is null", [K.bea.sub]))[0].id;
    expect(await kanal("gf", bea, "fehlgeschlagen")).toEqual({ id: bea, kanal: "fehlgeschlagen" });
    expect((await eins("select archiviert_am is not null a from public.tagesbericht_erinnerungen where id = $1", [bea])).a).toBe(true);
    expect(person(await stand("qm"), "bea")).toMatchObject({ heute_erinnert: false, letzte_erinnerung: null });
    const neu = await erinnern("qm", K.bea.sub, ["2026-06-03"]);
    expect(neu.id).not.toBe(bea);
    expect(await anzahl()).toBe(4);
  });

  it("⑧ RLS activée, 0 policy, aucun droit de table ; RPC à authenticated seulement ; role_permissions = avant + le droit NEUF", async () => {
    const r = await eins(`select c.relrowsecurity rls,
        (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
        has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
        has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
        (select klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
      from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'tagesbericht_erinnerungen'`);
    expect(r).toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
    for (const f of RPC) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth`), f).toEqual({ anon: false, auth: true });
    }
    for (const f of HELFER) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth`), f).toEqual({ anon: false, auth: false });
    }
    // role_permissions : RIEN d'autre ne bouge — SAUF le droit neuf (ordre direct du propriétaire, relecture M3)
    const nachher = (await q(RECHTE)).map(schl).sort();
    const vorher = rechteVorher.map(schl);
    // (décision écrite du propriétaire 25.11 « gf qm admin » : les trois semés ; le déclencheur trg_rechte_katalog_nachziehen ne fait que redire l'Administrator)
    expect(nachher.filter((x) => !vorher.includes(x))).toEqual([`${RECHT}|administrator`, `${RECHT}|geschaeftsfuehrung`, `${RECHT}|qualitaetsmanagement`]);
    expect(vorher.filter((x) => !nachher.includes(x))).toEqual([]);
    expect(await eins("select art, gruppe, standard, unentziehbar from public.rechte_katalog where recht = $1", [RECHT]))
      .toEqual({ art: "sonder", gruppe: "Qualität", standard: ["master", "chefin", "qm"], unentziehbar: ["master"] });
    const quelle = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    // les trois rôles sont SEMÉS par la migration (décision du propriétaire), pas seulement tirés par le déclencheur
    const saat = quelle.slice(quelle.indexOf("insert into public.role_permissions"));
    for (const r of ["administrator", "geschaeftsfuehrung", "qualitaetsmanagement"]) expect(saat, r).toContain(`('${r}', '${RECHT}')`);
    const nu = quelle.replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel/i);
    expect(nu, "aucune écriture croisée dans le chat ni les notifications").not.toMatch(/dispo_nachricht|_dispo_|notification|app_state|dispomsgs/i);
    expect(quelle).toContain("DROIT NEUF SUR ORDRE DIRECT DU PROPRIÉTAIRE, SOUMIS À LA RELECTURE M3");
  });

  it("⑧ le droit n'est semé qu'une fois : retiré dans la matrice, le rejeu de la migration ne le rend pas", async () => {
    await q("delete from public.role_permissions where permission = $1 and rolle::text = 'qualitaetsmanagement'", [RECHT]);
    await spielen(db, MIG);
    expect((await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r)).toEqual(["administrator", "geschaeftsfuehrung"]);
    await schalter(AN);
    expect(await code(stand("qm")), "retiré au QM : il n'entre plus").toBe("42501");
    await q("insert into public.role_permissions (rolle, permission) values ('qualitaetsmanagement', $1)", [RECHT]);
    expect(await code(stand("qm"))).toBe("ok");
    // l'Administrator non plus n'est pas resemé (le déclencheur ne joue qu'à une insertion, et il n'y en a plus)
    await q("delete from public.role_permissions where permission = $1 and rolle::text = 'administrator'", [RECHT]);
    await spielen(db, MIG);
    expect((await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [RECHT])).map((x) => x.r)).toEqual(["geschaeftsfuehrung", "qualitaetsmanagement"]);
    await q("insert into public.role_permissions (rolle, permission) values ('administrator', $1)", [RECHT]);
  });

  it("⑨ l'inverse : aller → retour (les RPC tombent, les rappels et le droit restent) → re-aller (tout se relit)", async () => {
    await schalter(AN);
    const vorher = await stand("qm");
    const zeilen = await q("select * from public.tagesbericht_erinnerungen order by id");
    const rechte = (await q(RECHTE)).map(schl).sort();
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(stand("qm"))).toBe("42883");
    expect(await q("select * from public.tagesbericht_erinnerungen order by id"), "les rappels restent").toEqual(zeilen);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechte);
    // le lot 1 marche toujours
    expect(await code(rpc("gf", "select public.tagesbericht_team('2026-06-01', '2026-06-08') r"))).toBe("ok");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await stand("qm")).toEqual(vorher);
    expect(await q("select * from public.tagesbericht_erinnerungen order by id")).toEqual(zeilen);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechte);
    expect(await code(erinnern("qm", K.dora.sub, ["2026-06-03"])), "la limite du jour tient toujours").toBe("22023");
  });
});
