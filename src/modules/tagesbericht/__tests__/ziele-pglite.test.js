// ============================================================
//  TAGESBERICHT · E1 — ZIELE (20261125240000) sous un vrai Postgres (PGlite, toutes les migrations ; celles du
//  module jouées APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part pour mesurer avant /
//  après). Concept v7 §4 « E », axe T4. Données INVENTÉES, noms de démo, aucun uuid réel.
//  Le jour de Berlin est FIXÉ par le banc (public.tagesbericht_heute() relit `tb.heute`) : vendredi 20.11.2026.
//   ⓪ sans la migration : aucune RPC ; puis la migration ; refus · clé absente / « aus », module absent → 42501
//   ① refus · anon, Mitarbeiter, bureau inactif → 42501
//   ② Funktionsziel : leitung pose (trimestre) ; refus · bureau → 42501 ; refus · hors trimestre → 22023 ;
//     refus · clé hors liste blanche (bewertung, praemie, note, rang) → 22023 ; refus · art inconnue → 22023 ;
//     tout ou rien ; refus · version périmée → PT409 (R0 : jamais 40001) ; refus · changer de fonction → 22023
//   ③ Entwicklungsziel : pas de Messpunkt (22023) ; lecture : la personne et la leitung SEULES ; refus · le
//     remplaçant ne lit pas l'Entwicklungsziel du titulaire ; Stand : la personne seule (leitung, collègue → 42501) ;
//     refus · Ergebnis sur un Entwicklungsziel → 22023 (RPC) et violation de contrainte (table)
//   ④ Abschluss d'un Funktionsziel : Warum obligatoire si ≠ erreicht ; refus · deux fois → 22023
//   ⑤ Messpunkt : leitung, titulaire ; refus · non-titulaire 42501, date future, hors période, valeur absente
//     (« nicht gemessen ») → 22023 ; correction du même jour (korrekturen = l'ancien nombre)
//   ⑥ Zielbezug : lien + Hindernis ; version du jour inchangée ; refus · autre fonction, Entwicklungsziel d'un
//     autre, Hindernis sans texte, tâche sans entrée, jour absent, Art hors liste, clé hors liste → 22023 ;
//     remplaçant cite le Funktionsziel ; changement noté sans contenu ; AUS : tag_json / lesen inchangés
//   ⑦ Jauge : leitung seule ; JAMAIS profil_id ni uuid de personne ni nombre d'auteurs ; seuil 2 auteurs (klein :
//     compte retiré, versé au total) ; wiederkehrend ≥ 3 jours ouvrés sur 10 ; Entwicklungsziele hors compte
//   ⑧ Extraits sans auteur ; fonction klein : rien
//   ⑨ Brandmauer : aucune référence à notation, lohn, praemie, koordination ; colonnes en liste fermée ; aucune
//     FK ni trigger d'une autre table ; aucun import du module vers ces modules
//   ⑩ tables et internes en direct → 42501 ; EXECUTE ; RLS ; aucun droit neuf ; rien dans event_log / app_state
//   ⑪ aller → retour (fonctions parties, tables gardées, la base marche) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
// RACCORD (19.12, COORD) : la garde ⑨ parcourt src/modules/tagesbericht ; les fichiers de PAIE sont écartés par leur NOM avant toute
// lecture (même liste que PAIE_NAME de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs, concordance vérifiée en ⑨).
const PAIE_NAME = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)
const relPfad = (f) => path.relative(process.cwd(), f).split(path.sep).join("/");
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { HINDERNIS_ARTEN, wiederkehrend, werktagNr } from "../ziele.js";

const MIG = "20261125240000_tagesbericht_ziele.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125240000_tagesbericht_ziele_inverse.sql");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql"];
const RPC = ["tagesbericht_ziele_lesen(date,date)", "tagesbericht_ziele_schreiben(jsonb)",
  "tagesbericht_messpunkt_schreiben(uuid,date,integer,text)", "tagesbericht_zielbezug_schreiben(date,jsonb)",
  "tagesbericht_ziele_jauge(date,date)", "tagesbericht_hindernis_auszuege(text,text,date,date)"];
const HELFER = ["tagesbericht_ziele_an()", "tagesbericht_ziele_konto()", "tagesbericht_hindernis_arten()",
  "tagesbericht_werktag_nr(date)", "tagesbericht_ziel_json(uuid)"];
const TABELLEN = ["tagesbericht_ziele", "tagesbericht_ziel_schritte", "tagesbericht_ziel_messpunkte"];

const uid = (i) => `00000000-0000-4000-8000-0000112524${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbzi.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tbzi.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(3), email: "carl.conrad@tbzi.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  dora: { sub: uid(4), email: "dora.doll@tbzi.test",    role: "disposition", drole: "verwaltung", name: "Dora Doll",    aktiv: true },
  mia:  { sub: uid(5), email: "mia.moser@tbzi.test",    role: "mitarbeiter", maId: "mia-m-tbzi",  name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(6), email: "ina.inaktiv@tbzi.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
});
const T = { dispo: uid(11), abr: uid(12), verw: uid(13) };
const Z = { dispoQ4: uid(31), abrQ4: uid(32), verwQ4: uid(33), beaEntw: uid(34), carlEntw: uid(35), janein: uid(36), alt: uid(37) };
const HEUTE = "2026-11-20";
const PERSONEN_UUIDS = Object.values(K).map((k) => k.sub);

let db, rechteVorher, zaehlerVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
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
const lesen = (wer, von = "2026-10-01", bis = "2026-12-31") => rpc(wer, "select public.tagesbericht_ziele_lesen($1, $2) r", [von, bis]);
const zs = (wer, ops) => rpc(wer, "select public.tagesbericht_ziele_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const messpunkt = (wer, ziel, datum, wert, notiz = null) =>
  rpc(wer, "select public.tagesbericht_messpunkt_schreiben($1, $2, $3, $4) r", [ziel, datum, wert, notiz]);
const bezug = (wer, datum, b) => rpc(wer, "select public.tagesbericht_zielbezug_schreiben($1, $2::jsonb) r", [datum, JSON.stringify(b)]);
const jauge = (wer, von = "2026-10-01", bis = "2026-12-31") => rpc(wer, "select public.tagesbericht_ziele_jauge($1, $2) r", [von, bis]);
const auszuege = (wer, f, art, von = "2026-10-01", bis = "2026-12-31") =>
  rpc(wer, "select public.tagesbericht_hindernis_auszuege($1, $2, $3, $4) r", [f, art, von, bis]);
const schreiben = (wer, datum, t, version = null) =>
  rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:ziele') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:ziele": "an" };
// k97p cl36 : une case tue ne se lit nulle part — « zuletzt » d'un Funktionsziel ne cite qu'une Art dont la case de sa
// fonction est VISIBLE dans la Tafel ; le total d'équipe ne porte jamais de clé null, n_bezuege n'est jamais null
function keinLeck(j) {
  for (const z of j.ziele) for (const art of z.letzte_hindernisse) {
    expect(j.tafel.some((c) => c.funktion_id === z.funktion_id && c.art === art && !c.klein), `${z.funktion_id} × ${art} : « zuletzt » d'une case tue`).toBe(true);
  }
  for (const [art, n] of Object.entries(j.team.hindernis_tage)) expect(n, art + " : clé null (existence d'une part cachée)").toEqual(expect.any(Number));
  expect(j.team.n_bezuege, "n_bezuege d'équipe : jamais null").toEqual(expect.any(Number));
}
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
const stand = () => q(`select 'z' t, to_jsonb(x)::text v from public.tagesbericht_ziele x
  union all select 's', to_jsonb(s)::text from public.tagesbericht_ziel_schritte s
  union all select 'm', to_jsonb(m)::text from public.tagesbericht_ziel_messpunkte m
  union all select 'e', to_jsonb(e)::text from public.tagesbericht_eintraege e
  union all select 'g', to_jsonb(g)::text from public.tagesbericht_tage g order by 1, 2`);
const tagRoh = (wer, datum) => eins("select * from public.tagesbericht_tage where profil_id = $1 and datum = $2 and archiviert_am is null", [K[wer].sub, datum]);
const eintragRoh = (wer, datum, thema) => eins(`select e.* from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
  where g.profil_id = $1 and g.datum = $2 and e.thema_id = $3`, [K[wer].sub, datum, thema]);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
const ZIEL_DISPO = { art: "ziel", id: Z.dispoQ4, typ: "funktion", funktion_id: "dispo", titel: "Rückmeldungen der Baustellen schneller",
  von: "2026-10-01", bis: "2026-12-31", messart: "messpunkt", richtung: "hoechstens", startwert: 12, zielwert: 4, einheit: "offene Rückfragen" };

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, MIG, "20261125220000_tagesbericht_dialog.sql", "20261125230000_tagesbericht_lernen.sql",
    "20261125200000_tagesbericht_vertretung.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125310000_tagesbericht_dsgvo_etapes.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125280000_tagesbericht_vorschlag.sql", "20261125300000_tagesbericht_zielgespraech.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql"] });   // D1, C (intégration TB.2) et A+3 : hors du monde des Ziele   // + G3 (Lernen) : lit les tables du lot 1   // B (Dialog) : hors du monde des Ziele   // G1 (260000, 340000) : hors du monde (intégration TB.2)   // F2 (280000) : hors du monde (intégration TB.2) ; E4 (300000) hors du monde (intégration TB.2)   // D4 (320000) : hors du monde (intégration TB.2)   // A+2b (330000) : hors du monde (intégration TB.2)
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben([
    { art: "funktion", id: "dispo", name: "Disposition", position: 1 },
    { art: "funktion", id: "abr", name: "Abrechnung", position: 2 },
    { art: "funktion", id: "verw", name: "Verwaltung", position: 3 },
    { art: "thema", id: T.dispo, funktion_id: "dispo", titel: "Tagesplanung", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.abr, funktion_id: "abr", titel: "Leistungsnachweise prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.verw, funktion_id: "verw", titel: "Post und Ablage", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "dispo", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.carl.sub, funktion_id: "dispo", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.carl.sub, funktion_id: "abr", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(24), profil_id: K.dora.sub, funktion_id: "verw", rolle: "haupt", gueltig_ab: "2026-01-01" },
  ]);
  // Bea (dispo) : plusieurs jours avec un texte « Zielbezug & Hindernisse » ; Carl (remplaçant dispo + abr) ; Dora (verw, seule)
  for (const d of ["2026-11-09", "2026-11-11", "2026-11-13", "2026-11-16"]) {
    await schreiben("bea", d, { status: "buero", eintraege: [{ thema_id: T.dispo, erledigt: "Demo: Touren geplant", zielbezug: "Demo: Rückmeldung Baustelle fehlt" }] });
  }
  await schreiben("bea", "2026-11-17", { status: "buero", eintraege: [{ thema_id: T.dispo, erledigt: "Demo: ohne Zielbezug" }] });
  await schreiben("carl", "2026-11-12", { status: "buero", eintraege: [{ thema_id: T.dispo, erledigt: "Demo: vertreten", zielbezug: "Demo: Zufahrt gesperrt" },
    { thema_id: T.abr, erledigt: "Demo: LN geprüft" }] });
  for (const d of ["2026-11-10", "2026-11-12", "2026-11-13"]) {
    await schreiben("dora", d, { status: "buero", eintraege: [{ thema_id: T.verw, erledigt: "Demo: Ablage", zielbezug: "Demo: Drucker defekt" }] });
  }
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · E1 · Ziele", () => {
  it("⓪ sans la migration : aucune RPC ; puis la migration se joue (et se rejoue)", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    await schalter(AN);
    expect(await code(lesen("bea"))).toBe("42883");
    await schalter({});
    await spielen(db, MIG);
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
    // la liste fermée du serveur = celle du client
    expect((await eins("select public.tagesbericht_hindernis_arten() a")).a).toEqual(HINDERNIS_ARTEN.map((x) => x.key));
  });

  it("⓪ refus · clé tagesbericht:ziele absente ou « aus » (module « an »), module absent : toutes les RPC → 42501, rien écrit", async () => {
    const vorher = await stand();
    for (const werte of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:ziele": "aus" },
      { "tagesbericht:ziele": "an" }, { "tagesbericht:modul": "aus", "tagesbericht:ziele": "an" }]) {
      await schalter(werte);
      expect(await code(lesen("bea")), JSON.stringify(werte)).toBe("42501");
      expect(await code(lesen("gf"))).toBe("42501");
      expect(await code(zs("gf", [ZIEL_DISPO]))).toBe("42501");
      expect(await code(messpunkt("gf", Z.dispoQ4, "2026-11-02", 10))).toBe("42501");
      expect(await code(bezug("bea", "2026-11-09", [{ thema_id: T.dispo, ziel_id: null, hindernis_art: "technik" }]))).toBe("42501");
      expect(await code(jauge("gf"))).toBe("42501");
      expect(await code(auszuege("gf", "dispo", "technik"))).toBe("42501");
    }
    expect(await stand()).toEqual(vorher);
  });

  it("① refus · anon, Mitarbeiter, bureau inactif → 42501", async () => {
    await schalter(AN);
    for (const wer of [null, "mia", "ina"]) {
      expect(await code(lesen(wer)), String(wer)).toBe("42501");
      expect(await code(zs(wer, [ZIEL_DISPO])), String(wer)).toBe("42501");
      expect(await code(jauge(wer)), String(wer)).toBe("42501");
      expect(await code(bezug(wer, "2026-11-09", [{ thema_id: T.dispo }])), String(wer)).toBe("42501");
    }
  });

  it("② Funktionsziel : la leitung pose un trimestre ; refus · bureau, hors trimestre, clés hors liste, art inconnue ; tout ou rien ; version ; fonction fixe", async () => {
    await schalter(AN);
    expect(await code(zs("bea", [ZIEL_DISPO])), "un bureau ne pose pas").toBe("42501");
    expect(await code(zs("gf", [{ ...ZIEL_DISPO, bis: "2026-11-30" }])), "hors trimestre").toBe("22023");
    expect(await code(zs("gf", [{ ...ZIEL_DISPO, von: "2026-11-01", bis: "2027-01-31" }]))).toBe("22023");
    for (const k of ["bewertung", "praemie", "note", "rang", "score", "gehalt", "profil"]) {
      expect(await code(zs("gf", [{ ...ZIEL_DISPO, [k]: 1 }])), k).toBe("22023");
    }
    expect(await code(zs("gf", [{ art: "bewertung", ziel_id: Z.dispoQ4, wert: 3 }])), "art inconnue").toBe("22023");
    expect(await code(zs("gf", [{ ...ZIEL_DISPO, messart: "messpunkt", zielwert: null }])), "Messpunkt sans Zielwert").toBe("22023");
    // tout ou rien : la 2e op tombe → la 1re n'est pas écrite
    expect(await code(zs("gf", [ZIEL_DISPO, { ...ZIEL_DISPO, id: Z.abrQ4, funktion_id: "inconnue" }]))).toBe("22023");
    expect((await eins("select count(*)::int n from public.tagesbericht_ziele")).n).toBe(0);
    const r = await zs("gf", [ZIEL_DISPO,
      { art: "ziel", id: Z.abrQ4, typ: "funktion", funktion_id: "abr", titel: "LN vollständig vor Monatsende", von: "2026-10-01", bis: "2026-12-31", messart: "meilensteine" },
      { art: "schritt", id: uid(41), ziel_id: Z.abrQ4, titel: "Vorlage abgestimmt", position: 1 },
      { art: "schritt", id: uid(42), ziel_id: Z.abrQ4, titel: "Ablauf eingeführt", position: 2 },
      { art: "ziel", id: Z.verwQ4, typ: "funktion", funktion_id: "verw", titel: "Ablage digital", von: "2026-10-01", bis: "2026-12-31", messart: "meilensteine" },
      { art: "ziel", id: Z.janein, typ: "funktion", funktion_id: "dispo", titel: "Notfallplan liegt vor", von: "2026-10-01", bis: "2026-12-31", messart: "janein" }]);
    expect(r.angewendet).toBe(6);
    const dispo = r.ziele.find((z) => z.id === Z.dispoQ4);
    expect(dispo).toMatchObject({ art: "funktion", funktion_id: "dispo", profil_id: null, version: 1, status: "aktiv", faellig: false });
    expect(r.ziele.find((z) => z.id === Z.abrQ4).schritte.map((s) => s.titel)).toEqual(["Vorlage abgestimmt", "Ablauf eingeführt"]);
    // la table n'a AUCUNE colonne de personne pour un Funktionsziel
    expect((await eins("select profil_id from public.tagesbericht_ziele where id = $1", [Z.dispoQ4])).profil_id).toBeNull();
    expect(await code(zs("gf", [{ art: "ziel", id: Z.dispoQ4, titel: "neu", version: 7 }])), "version périmée (R0 : PT409, jamais 40001)").toBe("PT409");
    expect(await code(zs("gf", [{ art: "ziel", id: Z.dispoQ4, funktion_id: "abr", version: 1 }])), "jamais une autre fonction").toBe("22023");
    expect(await code(zs("gf", [{ art: "ziel", id: Z.dispoQ4, typ: "person", version: 1 }]))).toBe("22023");
    const neu = await zs("gf", [{ art: "ziel", id: Z.dispoQ4, titel: "Rückmeldungen schneller", version: 1 }]);
    expect(neu.ziele[0]).toMatchObject({ titel: "Rückmeldungen schneller", version: 2 });
    const korr = (await eins("select korrekturen k from public.tagesbericht_ziele where id = $1", [Z.dispoQ4])).k;
    expect(korr).toEqual([expect.objectContaining({ art: "geaendert", felder: ["titel"], durch: "leitung" })]);
    expect(JSON.stringify(korr)).not.toContain("Rückmeldungen");
  });

  it("③ Entwicklungsziel : sans Kennzahl ; lu par la personne et la leitung seules ; Stand par la personne seule ; refus · Ergebnis", async () => {
    await schalter(AN);
    expect(await code(zs("gf", [{ art: "ziel", id: Z.beaEntw, typ: "person", profil_id: K.bea.sub, titel: "Einarbeitung Abrechnung",
      von: "2026-11-01", bis: "2027-04-30", messart: "messpunkt", richtung: "mindestens", startwert: 0, zielwert: 3 }])), "pas de Kennzahl").toBe("22023");
    expect(await code(zs("gf", [{ art: "ziel", id: Z.beaEntw, typ: "person", profil_id: K.mia.sub, titel: "x",
      von: "2026-11-01", bis: "2027-04-30", messart: "janein" }])), "un Mitarbeiter n'a pas d'Entwicklungsziel ici").toBe("22023");
    await zs("gf", [
      { art: "ziel", id: Z.beaEntw, typ: "person", profil_id: K.bea.sub, titel: "Einarbeitung Abrechnung", von: "2026-11-01", bis: "2027-04-30", messart: "meilensteine" },
      { art: "schritt", id: uid(43), ziel_id: Z.beaEntw, titel: "Grundlagen", position: 1 },
      { art: "ziel", id: Z.carlEntw, typ: "person", profil_id: K.carl.sub, titel: "Schulung Tourenplanung", von: "2026-11-01", bis: "2027-04-30", messart: "janein" }]);
    const bea = await lesen("bea");
    expect(bea.ziele.map((z) => z.id).sort()).toEqual([Z.dispoQ4, Z.janein, Z.beaEntw].sort());
    const carl = await lesen("carl");
    expect(carl.ziele.map((z) => z.id).sort(), "le remplaçant : Funktionsziele de dispo et abr, SON Entwicklungsziel, jamais celui de Bea")
      .toEqual([Z.dispoQ4, Z.janein, Z.abrQ4, Z.carlEntw].sort());
    expect(JSON.stringify(carl)).not.toContain(Z.beaEntw);
    const dora = await lesen("dora");
    expect(dora.ziele.map((z) => z.id)).toEqual([Z.verwQ4]);
    expect((await lesen("gf")).ziele.length).toBe(6);
    // Stand : la personne seule
    expect(await code(zs("gf", [{ art: "stand", ziel_id: Z.beaEntw, stand: "in_arbeit", version: 2 }])), "la leitung ne pose pas le Stand").toBe("42501");
    expect(await code(zs("carl", [{ art: "stand", ziel_id: Z.beaEntw, stand: "in_arbeit", version: 2 }]))).toBe("42501");
    const v = (await lesen("bea")).ziele.find((z) => z.id === Z.beaEntw).version;
    const s = await zs("bea", [{ art: "stand", ziel_id: Z.beaEntw, stand: "in_arbeit", notiz: "Demo: läuft", version: v }]);
    expect(s.ziele[0]).toMatchObject({ stand: "in_arbeit", stand_notiz: "Demo: läuft", ergebnis: null });
    expect(await code(zs("bea", [{ art: "stand", ziel_id: Z.beaEntw, stand: "sehr_gut", version: v + 1 }])), "Stand hors liste").toBe("22023");
    expect(await code(zs("bea", [{ art: "schritt", id: uid(44), ziel_id: Z.beaEntw, titel: "Vertiefung", position: 2 }])), "elle ajoute un Meilenstein").toBe("ok");
    expect(await code(zs("carl", [{ art: "schritt", id: uid(45), ziel_id: Z.beaEntw, titel: "x" }]))).toBe("42501");
    // Ergebnis refusé sur un Entwicklungsziel : RPC et table
    expect(await code(zs("gf", [{ art: "abschluss", ziel_id: Z.beaEntw, ergebnis: "erreicht", version: v + 2 }]))).toBe("22023");
    expect(await code(q("update public.tagesbericht_ziele set ergebnis = 'erreicht', status = 'abgeschlossen' where id = $1", [Z.beaEntw]))).toBe("23514");
    expect(await code(q("update public.tagesbericht_ziele set profil_id = $2 where id = $1", [Z.dispoQ4, K.bea.sub])), "un Funktionsziel n'a jamais de personne").toBe("23514");
  });

  it("④ Abschluss d'un Funktionsziel : Warum si ≠ erreicht ; refus · deux fois ; Ja/Nein", async () => {
    await schalter(AN);
    const z = (await lesen("gf")).ziele.find((x) => x.id === Z.verwQ4);
    expect(await code(zs("gf", [{ art: "abschluss", ziel_id: Z.verwQ4, ergebnis: "teilweise", version: z.version }])), "Warum fehlt").toBe("22023");
    expect(await code(zs("bea", [{ art: "abschluss", ziel_id: Z.verwQ4, ergebnis: "erreicht", version: z.version }]))).toBe("42501");
    const r = await zs("gf", [{ art: "abschluss", ziel_id: Z.verwQ4, ergebnis: "teilweise", warum: "Demo: Scanner kam spät", version: z.version }]);
    expect(r.ziele[0]).toMatchObject({ status: "abgeschlossen", ergebnis: "teilweise" });
    expect(await code(zs("gf", [{ art: "abschluss", ziel_id: Z.verwQ4, ergebnis: "erreicht", version: z.version + 1 }]))).toBe("22023");
    const j = (await lesen("gf")).ziele.find((x) => x.id === Z.janein);
    expect((await zs("gf", [{ art: "janein", ziel_id: Z.janein, erfuellt: true, version: j.version }])).ziele[0].erfuellt_am).toBe(HEUTE);
    expect(await code(zs("gf", [{ art: "janein", ziel_id: Z.dispoQ4, erfuellt: true, version: 2 }])), "pas un Ja/Nein").toBe("22023");
  });

  it("⑤ Messpunkt : leitung, titulaire ; refus · non-titulaire, futur, hors période, nicht gemessen ; correction du jour", async () => {
    await schalter(AN);
    expect(await messpunkt("gf", Z.dispoQ4, "2026-10-01", 12)).toEqual([{ datum: "2026-10-01", wert: 12, notiz: null }]);
    expect((await messpunkt("bea", Z.dispoQ4, "2026-11-16", 9, "Demo: aus der Liste"))).toHaveLength(2);
    expect(await code(messpunkt("carl", Z.dispoQ4, "2026-11-16", 1)), "le remplaçant n'est pas titulaire").toBe("42501");
    expect(await code(messpunkt("dora", Z.dispoQ4, "2026-11-16", 1))).toBe("42501");
    expect(await code(messpunkt("gf", Z.dispoQ4, "2026-11-21", 8)), "futur").toBe("22023");
    expect(await code(messpunkt("gf", Z.dispoQ4, "2026-09-30", 8)), "hors période").toBe("22023");
    expect(await code(messpunkt("gf", Z.dispoQ4, "2026-11-18", null)), "nicht gemessen").toBe("22023");
    expect(await code(messpunkt("gf", Z.dispoQ4, "2026-11-18", -1))).toBe("22023");
    expect(await code(messpunkt("gf", Z.abrQ4, "2026-11-18", 3)), "pas un objectif à Messpunkt").toBe("22023");
    await messpunkt("gf", Z.dispoQ4, "2026-11-16", 8);
    const m = await eins("select wert, korrekturen k, erfasst_von from public.tagesbericht_ziel_messpunkte where ziel_id = $1 and datum = '2026-11-16'", [Z.dispoQ4]);
    expect(m.wert).toBe(8);
    expect(m.k).toEqual([expect.objectContaining({ vorher: 9 })]);
    // la lecture ne rend jamais l'auteur d'un relevé
    const d = JSON.stringify((await lesen("gf")).ziele.find((x) => x.id === Z.dispoQ4));
    expect(d).not.toContain(K.bea.sub);
    expect(d).not.toMatch(/erfasst_von/);
  });

  it("⑥ Zielbezug : lien et Hindernis ; version du jour inchangée ; refus nommés ; remplaçant ; correction sans contenu ; Stufe A inchangée", async () => {
    await schalter(AN);
    const lesenAVorher = await rpc("bea", "select public.tagesbericht_lesen(null, '2026-11-01', '2026-11-20') r");
    const v = (await tagRoh("bea", "2026-11-09")).version;
    const r = await bezug("bea", "2026-11-09", [{ thema_id: T.dispo, ziel_id: Z.dispoQ4, hindernis_art: "rueckmeldung" }]);
    expect(r.bezuege).toEqual([{ thema_id: T.dispo, ziel_id: Z.dispoQ4, hindernis_art: "rueckmeldung" }]);
    expect((await tagRoh("bea", "2026-11-09")).version, "la version du jour ne bouge pas").toBe(v);
    expect(await bezug("bea", "2026-11-09", [{ thema_id: T.dispo, ziel_id: Z.dispoQ4, hindernis_art: "rueckmeldung" }]), "rejeu").toEqual(r);
    for (const d of ["2026-11-11", "2026-11-13"]) await bezug("bea", d, [{ thema_id: T.dispo, ziel_id: Z.dispoQ4, hindernis_art: "rueckmeldung" }]);
    await bezug("bea", "2026-11-16", [{ thema_id: T.dispo, ziel_id: Z.beaEntw, hindernis_art: null }]);   // son Entwicklungsziel
    // refus nommés
    expect(await code(bezug("bea", "2026-11-09", [{ thema_id: T.dispo, ziel_id: Z.abrQ4 }])), "objectif d'une autre fonction").toBe("22023");
    expect(await code(bezug("bea", "2026-11-09", [{ thema_id: T.dispo, ziel_id: Z.carlEntw }])), "Entwicklungsziel d'un autre").toBe("22023");
    expect(await code(bezug("bea", "2026-11-09", [{ thema_id: T.dispo, ziel_id: Z.verwQ4 }])), "objectif clos").toBe("22023");
    expect(await code(bezug("bea", "2026-11-17", [{ thema_id: T.dispo, hindernis_art: "technik" }])), "Hindernis sans texte").toBe("22023");
    expect(await code(bezug("bea", "2026-11-17", [{ thema_id: T.abr, ziel_id: Z.abrQ4 }])), "tâche sans entrée").toBe("22023");
    expect(await code(bezug("bea", "2026-11-18", [{ thema_id: T.dispo, ziel_id: Z.dispoQ4 }])), "jour absent").toBe("22023");
    expect(await code(bezug("bea", "2026-11-09", [{ thema_id: T.dispo, hindernis_art: "faulheit" }])), "Art hors liste").toBe("22023");
    expect(await code(bezug("bea", "2026-11-09", [{ thema_id: T.dispo, ziel_id: Z.dispoQ4, bewertung: 2 }])), "clé hors liste").toBe("22023");
    expect(await code(bezug("bea", "2026-11-09", [{ thema_id: T.dispo }, { thema_id: T.dispo }])), "doublon").toBe("22023");
    // le remplaçant cite le Funktionsziel de la fonction couverte, jamais l'Entwicklungsziel du titulaire
    expect(await code(bezug("carl", "2026-11-12", [{ thema_id: T.dispo, ziel_id: Z.beaEntw }]))).toBe("22023");
    await bezug("carl", "2026-11-12", [{ thema_id: T.dispo, ziel_id: Z.dispoQ4, hindernis_art: "extern" }]);
    await bezug("dora", "2026-11-10", [{ thema_id: T.verw, hindernis_art: "technik" }]);
    await bezug("dora", "2026-11-12", [{ thema_id: T.verw, hindernis_art: "technik" }]);
    await bezug("dora", "2026-11-13", [{ thema_id: T.verw, hindernis_art: "technik" }]);
    // changer le lien : noté, sans contenu ni kennung de l'objectif
    await bezug("bea", "2026-11-13", [{ thema_id: T.dispo, ziel_id: null, hindernis_art: "information" }]);
    const k = (await tagRoh("bea", "2026-11-13")).korrekturen;
    expect(k.filter((x) => x.art === "bezug_geaendert").map((x) => x.feld).sort()).toEqual(["hindernis", "ziel_bezug"]);
    expect(JSON.stringify(k)).not.toContain(Z.dispoQ4);
    expect(JSON.stringify(k)).not.toContain("rueckmeldung");
    await bezug("bea", "2026-11-13", [{ thema_id: T.dispo, ziel_id: Z.dispoQ4, hindernis_art: "rueckmeldung" }]);
    // ses propres Bezüge à la lecture ; jamais ceux d'un autre
    const eigen = (await lesen("bea")).bezuege;
    expect(eigen.map((b) => b.datum)).toEqual(["2026-11-09", "2026-11-11", "2026-11-13", "2026-11-16"]);
    expect((await lesen("carl")).bezuege.map((b) => b.datum)).toEqual(["2026-11-12"]);
    // Stufe A : tagesbericht_lesen rend le même rapport (aucune colonne neuve), tag_schreiben garde les liens
    expect(await rpc("bea", "select public.tagesbericht_lesen(null, '2026-11-01', '2026-11-20') r")).toEqual(lesenAVorher);
    const vv = (await tagRoh("bea", "2026-11-09")).version;
    await schreiben("bea", "2026-11-09", { status: "buero", eintraege: [{ thema_id: T.dispo, erledigt: "Demo: Touren geplant (neu)", zielbezug: "Demo: Rückmeldung Baustelle fehlt" }] }, vv);
    expect(await eintragRoh("bea", "2026-11-09", T.dispo)).toMatchObject({ ziel_id: Z.dispoQ4, hindernis_art: "rueckmeldung" });
  });

  it("⑦ Jauge : leitung seule ; jamais profil_id ni uuid de personne ; seuil 2 auteurs ; wiederkehrend ; Entwicklungsziele hors compte", async () => {
    await schalter(AN);
    expect(await code(jauge("bea"))).toBe("42501");
    expect(await code(jauge("gf", "2026-01-01", "2027-03-01"))).toBe("22023");
    const j = await jauge("gf");
    const text = JSON.stringify(j);
    expect(text).not.toMatch(/profil|autor|person|email/i);
    for (const u of PERSONEN_UUIDS) expect(text, u).not.toContain(u);
    expect(text).not.toContain(Z.beaEntw);
    expect(text).not.toContain(Z.carlEntw);
    // dispo : Bea + Carl ont écrit → comptes visibles ; liens : Bea 3 (09, 11, 13) + Carl 1 = 4 (le lien de Bea à son
    // Entwicklungsziel n'entre pas)
    // correctif E bis (verdict k97p cl36, R1) : « zuletzt » ne cite que les Arten d'une case VISIBLE ; rueckmeldung (Bea
    // seule) et extern (Carl seul) sont tues → rien
    const dispo = j.ziele.find((z) => z.ziel_id === Z.dispoQ4);
    expect(dispo).toEqual({ ziel_id: Z.dispoQ4, funktion_id: "dispo", klein: false, n_bezuege: 4, letzte_hindernisse: [] });
    // abr : Carl seul a écrit → klein, compte retiré
    expect(j.ziele.find((z) => z.ziel_id === Z.abrQ4)).toEqual({ ziel_id: Z.abrQ4, funktion_id: "abr", klein: true, n_bezuege: null, letzte_hindernisse: [] });
    // Correctif E (seuil PAR CASE, verdict be-2b08 n° 1) : dispo × rueckmeldung (Bea seule, 09, 11, 13) et dispo × extern
    // (Carl seul, 12) n'ont qu'UN auteur chacune → tues comme des cases vides, alors que la fonction en a deux
    expect(j.tafel.filter((c) => c.funktion_id === "dispo"), "cases d'un seul auteur : tues").toEqual([]);
    // verw : Dora seule → une ligne « klein », sans Art ni compte
    expect(j.tafel.filter((c) => c.funktion_id === "verw")).toEqual([{ funktion_id: "verw", art: null, klein: true, n_tage: null, wiederkehrend: null }]);
    // R2 · une ligne klein pour CHAQUE fonction klein, avec ou sans Hindernis (abr : Carl seul, aucun Hindernis)
    expect(j.tafel.filter((c) => c.funktion_id === "abr")).toEqual([{ funktion_id: "abr", art: null, klein: true, n_tage: null, wiederkehrend: null }]);
    // R2 · total − cases = 0 information : « technik » ne vient que de verw (Dora seule) → le total d'équipe le TAIT ;
    // correctif E : extern (Carl seul) et rueckmeldung (Bea seule) n'ont qu'une personne dans leur part cachée → tus aussi ;
    // correctif E bis (k97p cl36, R2) : tu = compté SANS cette part, et l'Art omise si ce compte vaut 0 (aucune clé null)
    expect(j.team).toEqual({ n_bezuege: 4, hindernis_tage: {} });
    keinLeck(j);
    expect((await auszuege("gf", "dispo", "rueckmeldung")), "case d'un seul auteur : aucun extrait").toEqual({ klein: true, auszuege: [] });
    // témoin positif : Carl range son Hindernis du 12 en « rueckmeldung » → DEUX auteurs dans la case → rendue
    await bezug("carl", "2026-11-12", [{ thema_id: T.dispo, ziel_id: Z.dispoQ4, hindernis_art: "rueckmeldung" }]);
    const j2 = await jauge("gf");
    expect(j2.tafel.filter((c) => c.funktion_id === "dispo")).toEqual([{ funktion_id: "dispo", art: "rueckmeldung", klein: false, n_tage: 4, wiederkehrend: true }]);
    expect(j2.team.hindernis_tage).toEqual({ rueckmeldung: 4 });
    expect(j2.ziele.find((z) => z.ziel_id === Z.dispoQ4).letzte_hindernisse, "case visible : « zuletzt » la cite").toEqual(["rueckmeldung", "rueckmeldung", "rueckmeldung"]);
    keinLeck(j2);
    for (const [art, n] of Object.entries(j2.team.hindernis_tage)) {
      if (n == null) continue;
      const sichtbar = j2.tafel.filter((c) => c.art === art && !c.klein).reduce((a, c) => a + c.n_tage, 0);
      expect(n - sichtbar, art + " : total − cases visibles").toBe(0);
    }
    // la même règle « wiederkehrend » côté client
    expect(wiederkehrend(["2026-11-09", "2026-11-11", "2026-11-13"])).toBe(true);
    expect(wiederkehrend(["2026-11-02", "2026-11-16", "2026-11-30"])).toBe(false);
    // trois jours dont deux sur un week-end + vendredi = UN SEUL jour ouvré de plus : 2 rangs
    expect(wiederkehrend(["2026-11-13", "2026-11-14", "2026-11-15"])).toBe(false);
    for (const d of ["2026-11-13", "2026-11-15", "2026-11-16", "2024-01-01", "2023-12-31", "2027-03-01"]) {
      expect((await eins("select public.tagesbericht_werktag_nr($1) n", [d])).n, d).toBe(werktagNr(d));
    }
    expect(werktagNr("2026-11-15")).toBe(werktagNr("2026-11-13"));
    expect(werktagNr("2026-11-16")).toBe(werktagNr("2026-11-13") + 1);
    // R2 · deux fenêtres → 22023 : la jauge et les extraits ne se lisent que par trimestre civil entier (plus de
    // différence de fenêtres qui isole les jours d'une seule personne)
    for (const [von, bis] of [["2026-11-13", "2026-11-13"], ["2026-11-09", "2026-11-13"], ["2026-10-01", "2026-11-30"], ["2026-10-02", "2026-12-31"]]) {
      expect(await code(jauge("gf", von, bis)), von + "…" + bis).toBe("22023");
      expect(await code(auszuege("gf", "dispo", "rueckmeldung", von, bis)), "extraits " + von + "…" + bis).toBe("22023");
    }
    // R2 · le seuil se juge sur le trimestre : un trimestre où seule Bea a écrit sur dispo → klein, plus aucun compte
    expect((await jauge("gf", "2026-07-01", "2026-09-30")).tafel.filter((c) => c.funktion_id === "dispo"))
      .toEqual([{ funktion_id: "dispo", art: null, klein: true, n_tage: null, wiederkehrend: null }]);
  });

  it("⑧ Extraits : date, tâche, texte, jamais l'auteur ; fonction klein → rien ; refus · bureau, Art hors liste", async () => {
    await schalter(AN);
    const a = await auszuege("gf", "dispo", "rueckmeldung");
    expect(a.klein).toBe(false);
    expect(a.auszuege.map((x) => x.datum)).toEqual(["2026-11-13", "2026-11-12", "2026-11-11", "2026-11-09"]);   // Bea + Carl (⑦)
    expect(Object.keys(a.auszuege[0]).sort()).toEqual(["datum", "text", "thema", "thema_id"]);
    // k97p cl36 : la case visible (extraits rendus) est la seule que « zuletzt » cite
    const j = await jauge("gf");
    expect(j.ziele.find((z) => z.ziel_id === Z.dispoQ4).letzte_hindernisse).toEqual(["rueckmeldung", "rueckmeldung", "rueckmeldung"]);
    keinLeck(j);
    for (const u of PERSONEN_UUIDS) expect(JSON.stringify(a)).not.toContain(u);
    expect(await auszuege("gf", "verw", "technik")).toEqual({ klein: true, auszuege: [] });
    expect(await code(auszuege("bea", "dispo", "rueckmeldung"))).toBe("42501");
    expect(await code(auszuege("gf", "dispo", "faulheit"))).toBe("22023");
  });

  it("⑧ bis R2 · Hindernis compté après effacement ou Schwärzen : l'Art retombe avec le texte, la jauge ne le compte plus", async () => {
    await schalter(AN);
    expect((await jauge("gf")).tafel).toContainEqual({ funktion_id: "dispo", art: "rueckmeldung", klein: false, n_tage: 4, wiederkehrend: true });
    // Carl vide « Zielbezug & Hindernisse » (Stufe A, tag_schreiben inchangée) → hindernis_art null, le lien reste
    const v = (await tagRoh("carl", "2026-11-12")).version;
    await schreiben("carl", "2026-11-12", { status: "buero", eintraege: [{ thema_id: T.dispo, erledigt: "Demo: vertreten" },
      { thema_id: T.abr, erledigt: "Demo: LN geprüft" }] }, v);
    expect(await eintragRoh("carl", "2026-11-12", T.dispo)).toMatchObject({ zielbezug: null, hindernis_art: null, ziel_id: Z.dispoQ4 });
    const j = await jauge("gf");
    // l'Art de Carl retombe : la case revient à Bea seule → tue (correctif E), et sa part cachée d'une personne → hors total (k97p cl36)
    expect(j.tafel.filter((c) => c.funktion_id === "dispo"), "plus de case dispo").toEqual([]);
    expect(j.team.hindernis_tage, "part cachée d'une personne : Art omise, jamais null").not.toHaveProperty("rueckmeldung");
    expect(j.ziele.find((z) => z.ziel_id === Z.dispoQ4).letzte_hindernisse, "case retombée tue : « zuletzt » se tait").toEqual([]);
    keinLeck(j);
    // Schwärzen (Art. 17, inchangé) du texte de Dora le 13.11 → son Art retombe aussi ; l'extrait n'est jamais vide
    await q("update public.app_config set value = value || '{\"tagesbericht:datenschutz\": \"an\"}'::jsonb where key = 'read_from'");
    const vd = (await tagRoh("dora", "2026-11-13")).version;
    await rpc("dora", "select public.tagesbericht_text_schwaerzen(null, '2026-11-13', $1, 'zielbezug', $2) r", [T.verw, vd]);
    expect(await eintragRoh("dora", "2026-11-13", T.verw)).toMatchObject({ zielbezug: null, hindernis_art: null });
    await q("update public.app_config set value = value - 'tagesbericht:datenschutz' where key = 'read_from'");
    // le trigger ne pose jamais une Art : sans texte, zielbezug_schreiben refuse toujours (22023)
    expect(await code(bezug("dora", "2026-11-13", [{ thema_id: T.verw, hindernis_art: "technik" }]))).toBe("22023");
  });

  it("⑧ ter · k97p cl36 : B2 « zuletzt » d'une case tue, B1 / B3 clé null du total ; témoin : case visible, total sans la part d'une personne", async () => {
    await schalter(AN);
    const vorher = await jauge("gf");
    // B2 : Carl, SEUL sur dispo × extern, lie son Hindernis au Funktionsziel → la case est tue (Tafel), « zuletzt » aussi
    const v = (await tagRoh("carl", "2026-11-12")).version;
    await schreiben("carl", "2026-11-12", { status: "buero", eintraege: [{ thema_id: T.dispo, erledigt: "Demo: vertreten", zielbezug: "Demo: Zufahrt gesperrt" },
      { thema_id: T.abr, erledigt: "Demo: LN geprüft" }] }, v);
    await bezug("carl", "2026-11-12", [{ thema_id: T.dispo, ziel_id: Z.dispoQ4, hindernis_art: "extern" }]);
    // et Carl, SEUL sur abr (fonction klein), lie sa tâche au Funktionsziel d'abr
    await bezug("carl", "2026-11-12", [{ thema_id: T.abr, ziel_id: Z.abrQ4 }]);
    const j = await jauge("gf");
    expect(j.tafel, "la Tafel ne bouge pas").toEqual(vorher.tafel);
    const dispo = j.ziele.find((z) => z.ziel_id === Z.dispoQ4);
    expect(dispo.letzte_hindernisse, "B2 : « zuletzt » ne cite pas une case tue").toEqual([]);
    expect(dispo.n_bezuege).toBe(vorher.ziele.find((z) => z.ziel_id === Z.dispoQ4).n_bezuege);
    expect(j.ziele.find((z) => z.ziel_id === Z.abrQ4)).toEqual({ ziel_id: Z.abrQ4, funktion_id: "abr", klein: true, n_bezuege: null, letzte_hindernisse: [] });
    // B1 : extern (Carl seul, case tue) et rueckmeldung (Bea seule) ; B3 : technik (Dora seule, fonction klein) → Art OMISE
    expect(j.team.hindernis_tage, "B1 / B3 : aucune clé null").toEqual({});
    // R2 n_bezuege : la part klein liée vient de Carl seul → comptée SANS elle (4 = les liens visibles), jamais null
    expect(j.team.n_bezuege).toBe(4);
    expect(j.team).toEqual(vorher.team);
    keinLeck(j);
    // témoin : Bea pose aussi extern (16.11, son Entwicklungsziel) → DEUX auteurs, la case est visible, « zuletzt » la cite
    await bezug("bea", "2026-11-16", [{ thema_id: T.dispo, ziel_id: Z.beaEntw, hindernis_art: "extern" }]);
    // et Dora (verw, fonction klein, SEULE) range son Hindernis du 10.11 en extern : part cachée d'UNE personne
    await bezug("dora", "2026-11-10", [{ thema_id: T.verw, hindernis_art: "extern" }]);
    const j2 = await jauge("gf");
    expect(j2.tafel.filter((c) => c.funktion_id === "dispo")).toEqual([{ funktion_id: "dispo", art: "extern", klein: false, n_tage: 2, wiederkehrend: false }]);
    expect(j2.ziele.find((z) => z.ziel_id === Z.dispoQ4).letzte_hindernisse).toEqual(["extern"]);
    // extern : 12 et 16 visibles, le 10 de Dora (une seule personne cachée) hors compte ; technik (Dora, le 12) omise
    expect(j2.team.hindernis_tage).toEqual({ extern: 2 });
    keinLeck(j2);
    expect((await auszuege("gf", "verw", "extern")), "la part cachée ne donne aucun extrait").toEqual({ klein: true, auszuege: [] });
  });

  it("⑨ Brandmauer : aucune référence à notation, lohn, praemie, koordination ; colonnes en liste fermée ; aucune FK ni trigger d'ailleurs ; imports du module", async () => {
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/notation|bewertung|lohn|pr(ae|ä)mie|bonus|gehalt|koordination|\bscore\b|\brang\b|ranking|\bnote\b|\bstufe\b/i);
    expect(nu).not.toMatch(/\b(urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    const spalten = async (t) => (await q(`select column_name c from information_schema.columns where table_schema = 'public' and table_name = $1 order by 1`, [t])).map((x) => x.c);
    expect(await spalten("tagesbericht_ziele")).toEqual(["archiviert_am", "art", "beschreibung", "bis", "einheit", "erfuellt_am", "ergebnis",
      "erstellt_am", "folgt_auf", "funktion_id", "geaendert_am", "geaendert_von", "gesetzt_von", "id", "korrekturen", "messart", "profil_id",
      "richtung", "stand", "stand_notiz", "startwert", "status", "titel", "version", "von", "warum", "zielwert"]);
    expect(await spalten("tagesbericht_ziel_schritte")).toEqual(["archiviert_am", "erledigt_am", "geaendert_am", "id", "position", "titel", "ziel_id"]);
    expect(await spalten("tagesbericht_ziel_messpunkte")).toEqual(["datum", "erfasst_am", "erfasst_von", "id", "korrekturen", "notiz", "wert", "ziel_id"]);
    // aucune table hors du module ne pointe vers les objectifs ; aucun trigger sur eux
    const fk = await q(`select c.conrelid::regclass::text von from pg_constraint c
      where c.contype = 'f' and c.confrelid::regclass::text in ('tagesbericht_ziele', 'tagesbericht_ziel_schritte', 'tagesbericht_ziel_messpunkte',
        'public.tagesbericht_ziele', 'public.tagesbericht_ziel_schritte', 'public.tagesbericht_ziel_messpunkte')`);
    for (const x of fk) expect(x.von.replace(/^public\./, ""), x.von).toMatch(/^tagesbericht_/);
    expect((await eins(`select count(*)::int n from pg_trigger t join pg_class c on c.oid = t.tgrelid
      where not t.tgisinternal and c.relname in ('tagesbericht_ziele', 'tagesbericht_ziel_schritte', 'tagesbericht_ziel_messpunkte')`)).n).toBe(0);
    // le module (code, hors bancs) n'importe ni notation, ni lohn, ni statistik, ni koordination
    const wurzel = path.join(process.cwd(), "src", "modules", "tagesbericht");
    const dateien = []; const paie = [];
    const gehen = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) { if (e.name !== "__tests__") gehen(path.join(d, e.name)); }
      else if (/\.(js|jsx)$/.test(e.name)) (PAIE_NAME.test(relPfad(path.join(d, e.name))) ? paie : dateien).push(path.join(d, e.name));   // paie : écartée par le NOM, jamais lue
    } };
    gehen(wurzel);
    // P1 (24.12) : la concordance mot pour mot avec d2-alt-spuren.mjs tombe : depuis le 22.12 (C2-GARDES-RETRAIT-4) cette garde ne
    // retient plus aucun fichier par son nom, l'outil de dissection garde sa propre liste. La garde lit donc tout le module, rien n'est écarté.
    expect(paie).toEqual([]);
    expect(dateien.length).toBeGreaterThan(10);
    const gelesen = vi.spyOn(fs, "readFileSync");   // contre-épreuve : aucun fichier de paie n'est ouvert par cette garde
    // G3 (lernen.js, 20261125230000) importe le détecteur EXISTANT de koordination/logic.js (istWiederkehrend), par
    // décision du lot G3 relue M3 ; il ne touche ni aux Ziele ni à une note : hors de cette Brandmauer, nommé ici.
    // C1-c (WochenVorrat.jsx, 20261125210000, relu M3 en r3) prend « Als Aufgabe » par le chemin EXISTANT de la maison,
    // useKoordination().todoSpeichern (koordination/hooks.js), comme l'Entscheidungsfeld ; aucune note, aucun Ziel :
    // hors de cette Brandmauer, nommé ici comme lernen.js (intégration TB.2 de C).
    // G1 (auftrag.js, auftragDienst.js, 20261125260000) : un Auftrag EST un todo existant de state:koordination.todos, écrit
    // par la porte existante (koordinationRepository.todoSpeichern, KOORD_ROLLEN / todoFehler de koordination/logic.js) ;
    // aucune note, aucun Ziel : hors de cette Brandmauer, nommé ici comme lernen.js et WochenVorrat.jsx (intégration TB.2 de G1).
    const AUSNAHMEN = ["lernen.js", "WochenVorrat.jsx", "auftrag.js", "auftragDienst.js"];
    for (const f of dateien.filter((d) => !AUSNAHMEN.includes(path.basename(d)))) {
      // 26.12 (MA-TELEFON) : AblaufTafel demande seulement « la feuille du Lohn-Monat est-elle voulue ? » (un minuteur en mémoire, sans aucun nombre) — cet import-là, exact, dans ce fichier-là
      let t = fs.readFileSync(f, "utf8"); if (path.basename(f) === "AblaufTafel.jsx") t = t.replace('import { lohnBlattWunsch } from "../../zwillingNeu/ablaeufe/lohnBlattWunsch.js";', "");
      expect(t, f).not.toMatch(/(from|import)\s*\(?\s*["'][^"']*\/(notation|lohn[^"']*|statistik|koordination|praemie)[/"']/i);
    }
    expect(fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingNeu/ablaeufe/lohnBlattWunsch.js"), "utf8"), "lohnBlattWunsch.js reste un minuteur : il n'importe rien").not.toMatch(/\bimport\b|\brequire\b|fetch|rpc/);
    // les fichiers E du client : aucune de ces références, même en texte
    for (const f of ["ziele.js", "components/ZieleTeam.jsx", "components/MeineZiele.jsx", "components/ZielBezugWahl.jsx", "components/ZielKarte.jsx"]) {
      const p = path.join(wurzel, f);
      if (!fs.existsSync(p)) continue;
      const code_ = fs.readFileSync(p, "utf8").replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "");
      expect(code_, f).not.toMatch(/notation|lohn|pr(ae|ä)mie|bonus|gehalt|koordination|ranking|\bscore\b/i);
    }
    const offen = gelesen.mock.calls.map((c) => relPfad(String(c[0]))); gelesen.mockRestore();
    expect(offen.length).toBeGreaterThan(10);
    expect(offen.filter((f) => PAIE_NAME.test(f))).toEqual([]);
    expect(offen.some((f) => /vertretungQuelle\.js$/.test(f)), "P1 (24.12) : plus écarté par son nom, donc lu et contrôlé comme les autres").toBe(true);
  });

  it("⑩ refus · tables et internes en direct → 42501 ; EXECUTE ; RLS ; aucun droit neuf ; rien dans event_log ni app_state", async () => {
    await schalter(AN);
    for (const wer of ["bea", "gf", null]) {
      for (const t of TABELLEN) {
        expect(await code(als(wer, () => q(`select * from public.${t}`))), `${wer} ${t}`).toBe("42501");
        expect(await code(als(wer, () => q(`update public.${t} set id = id`))), `${wer} ${t}`).toBe("42501");
      }
      expect(await code(als(wer, () => q("update public.tagesbericht_eintraege set hindernis_art = null"))), String(wer)).toBe("42501");
      for (const f of HELFER) {
        const arg = f.includes("(date)") ? "'2026-11-20'::date" : f.includes("(uuid)") ? `'${Z.dispoQ4}'::uuid` : "";
        expect(await code(als(wer, () => q(`select public.${f.replace(/\(.*\)/, "")}(${arg})`))), `${wer} ${f}`).toBe("42501");
      }
    }
    for (const f of RPC) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        (select prosecdef from pg_proc where oid = 'public.${f}'::regprocedure) def,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f)
        .toEqual({ anon: false, auth: true, def: true, cfg: ['search_path=""'] });
    }
    for (const f of HELFER) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        has_function_privilege('service_role', 'public.${f}', 'execute') srv,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f).toEqual({ anon: false, auth: false, srv: true, cfg: ['search_path=""'] });
    }
    // R2 : le trigger interne (Hindernis sans texte) : service_role seul, search_path vide, jamais SECURITY DEFINER
    expect(await eins(`select has_function_privilege('anon', 'public.tagesbericht_hindernis_ohne_text()', 'execute') anon,
      has_function_privilege('authenticated', 'public.tagesbericht_hindernis_ohne_text()', 'execute') auth,
      (select prosecdef from pg_proc where oid = 'public.tagesbericht_hindernis_ohne_text()'::regprocedure) def,
      (select proconfig from pg_proc where oid = 'public.tagesbericht_hindernis_ohne_text()'::regprocedure) cfg`))
      .toEqual({ anon: false, auth: false, def: false, cfg: ['search_path=""'] });
    for (const t of TABELLEN) {
      expect(await eins(`select c.relrowsecurity rls,
          (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
          has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
          has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
          (select k.klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
        from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [t]), t)
        .toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
    }
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré").toEqual(rechteVorher.map(schl).sort());
    expect(await zaehler()).toEqual(zaehlerVorher);
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/create or replace function public\.tagesbericht_(tag_schreiben|lesen|team|tag_json|konto|themen_am)\(/);
  });

  it("⑪ aller → retour (fonctions parties, tables et liens gardés, la base marche) → re-aller", async () => {
    await schalter(AN);
    const vorher = await lesen("bea");
    const jVorher = await jauge("gf");
    const zeilen = await stand();
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(lesen("bea"))).toBe("42883");
    expect(await stand(), "tables, colonnes et valeurs gardées").toEqual(zeilen);
    expect(await code(rpc("bea", "select public.tagesbericht_lesen(null, '2026-11-01', '2026-11-20') r")), "la base marche").toBe("ok");
    expect(await code(rpc("gf", "select public.tagesbericht_team('2026-11-01', '2026-11-20') r"))).toBe("ok");
    const v = (await tagRoh("bea", "2026-11-17")).version;
    expect(await code(schreiben("bea", "2026-11-17", { status: "buero", eintraege: [{ thema_id: T.dispo, erledigt: "Demo: nach dem Rückweg" }] }, v))).toBe("ok");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    expect(await lesen("bea")).toEqual(vorher);
    expect(await jauge("gf")).toEqual(jVorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
  });
  it("k97p n° 1 · avec B (Dialog) : sous une tâche REÇUE, ziele_lesen propose le Funktionsziel de sa fonction ; clé dialog AUS : non", async () => {
    await spielen(db, "20261125220000_tagesbericht_dialog.sql");   // B joué ici seulement (le reste du banc est E seul)
    await schalter(AN);
    await q("update public.app_config set value = value || '{\"tagesbericht:dialog\": \"an\"}'::jsonb where key = 'read_from'");
    const ids = async () => (await lesen("carl")).ziele.map((z) => z.id);
    expect(await ids(), "avant : Carl ne tient pas verw").not.toContain(Z.verwQ4);
    const wg = await rpc("dora", "select public.tagesbericht_weitergabe_anbieten($1, $2, $3, null, 'kennung-k97p-1') r", [T.verw, HEUTE, K.carl.sub]);
    await rpc("carl", "select public.tagesbericht_weitergabe_entscheiden($1, true) r", [wg.id]);
    expect(await ids(), "tâche reçue acceptée : le Funktionsziel de verw est proposé").toContain(Z.verwQ4);
    expect(JSON.stringify(await lesen("carl"))).not.toContain(Z.beaEntw);
    await q("update public.app_config set value = value - 'tagesbericht:dialog' where key = 'read_from'");
    expect(await ids(), "clé dialog AUS : plus rien de B").not.toContain(Z.verwQ4);
  });
});
