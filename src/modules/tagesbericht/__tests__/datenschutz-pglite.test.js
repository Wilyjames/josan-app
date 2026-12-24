// ============================================================
//  TAGESBERICHT · A+1a — DATENSCHUTZ (20261125100000) sous un vrai Postgres (PGlite, toutes les migrations ;
//  les migrations du module jouées APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part
//  pour mesurer avant / après). Fiche TB.2 FICHE 2. Données INVENTÉES, noms de démo.
//  Le jour de Berlin est FIXÉ par le banc (public.tagesbericht_heute() relit `tb.heute`) : vendredi 20.11.2026.
//   ⓪ sans la migration : aucune RPC (42883) ; puis la migration ; refus · clé tagesbericht:datenschutz absente
//     ou « aus » (module « an ») → les 4 RPC 42501, rien écrit ; refus · module absent (clé « an ») → 42501
//   ① refus · anon, Mitarbeiter, bureau inactif, GF inactive → 42501, rien écrit
//   ② Hinweis : lire, bestätigen(1) ; refus · 0, 2, null → 22023 ; rejeu = première date ; ligne personen créée
//     sans toucher std_*, farbe, geaendert_* ; ligne présente : seuls hinweis_* changent ; = HINWEIS_FASSUNG
//   ③ Auskunft : aucune signature à uuid ; sommaire (person sans geaendert_von, affectations archivées comprises,
//     jahre, erinnerungen SANS von_profil) ; l'année (jours, entrées, korrekturen, jours archivés, titres) ;
//     jamais les données d'un autre ; refus · 1999, année future, → 22023
//   ④ Schwärzen : soi (durch 'selbst') ; refus · un bureau sur un autre → 42501 ; leitung sur un autre
//     (durch 'leitung') ; refus · version périmée → 40001 ; refus · feld inconnu, verlauf + thema, texte sans
//     thema → 22023 ; refus · champ vide → 22023 ; refus · jour absent → 22023 ; verlauf ; aucun texte ni uuid
//     dans aucune korrektur
//   ⑤ aucune ligne neuve dans event_log ni app_state
//   ⑥ refus · tables (colonnes neuves comprises) et fonctions internes en direct → 42501 ; droits EXECUTE ;
//     RLS / policies ; role_permissions intact ; texte de la migration (aucun DELETE, aucun droit)
//   ⑦ aller → retour (fonctions parties, colonnes et valeurs hinweis_* gardées, la base marche) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import * as KONST from "../konstanten.js";

const MIG = "20261125100000_tagesbericht_datenschutz.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125100000_tagesbericht_datenschutz_inverse.sql");
// le module, dans l'ordre ; joué après les droits de table de Supabase (comme en prod) ; la purge (A+1b) hors du monde
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql"];
const PURGE = "20261125110000_tagesbericht_aufbewahrung.sql";
// l'étape D (20261125200000) suit le lot 1 : hors du monde (elle lit les tables du lot 1)
const VERTRETUNG = "20261125200000_tagesbericht_vertretung.sql";
// F2 (20261125280000) lit les tables du lot 1 : hors du monde (son banc : vorschlag-pglite.test.js)
const VORSCHLAG = "20261125280000_tagesbericht_vorschlag.sql";
const RPC = ["tagesbericht_hinweis_lesen()", "tagesbericht_hinweis_bestaetigen(integer)", "tagesbericht_auskunft(integer)",
  "tagesbericht_text_schwaerzen(uuid,date,uuid,text,integer)"];
const HELFER = ["tagesbericht_datenschutz_an()", "tagesbericht_hinweis_fassung()", "tagesbericht_datenschutz_konto()"];

const uid = (i) => `00000000-0000-4000-8000-0000112510${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbds.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tbds.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(3), email: "carl.conrad@tbds.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  mia:  { sub: uid(4), email: "mia.moser@tbds.test",    role: "mitarbeiter", maId: "mia-m-tbds",  name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(5), email: "ina.inaktiv@tbds.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
  gfx:  { sub: uid(6), email: "gerd.gestern@tbds.test", role: "disposition", drole: "chefin",     name: "Gerd Gestern", aktiv: false },
});
const T = { tank: uid(11), ln: uid(12), alt: uid(13) };
const HEUTE = "2026-11-20";
// chaque texte jamais écrit dans le banc (pour la fouille : jamais dans une korrektur, jamais chez un autre)
const TXT = { alt: "GEHEIM-A-alter-Text", neu: "Bea Neu 16", e17: "Bea Erledigt 17", z17: "Bea Ziel 17",
  p17: "Bea Plan 17", carl: "CARL-GEHEIM-LN", arch: "Bea Archiv 10" };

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
const hinweisLesen = (wer) => rpc(wer, "select public.tagesbericht_hinweis_lesen() r");
const bestaetigen = (wer, f) => rpc(wer, "select public.tagesbericht_hinweis_bestaetigen($1) r", [f]);
const auskunft = (wer, jahr = null) => rpc(wer, "select public.tagesbericht_auskunft($1) r", [jahr]);
const schwaerzen = (wer, profil, datum, thema, feld, version) =>
  rpc(wer, "select public.tagesbericht_text_schwaerzen($1, $2, $3, $4, $5) r", [profil, datum, thema, feld, version]);
const schreiben = (wer, datum, t, version = null) =>
  rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:datenschutz') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an" };
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
/** Tout ce que le module garde d'une personne, en clair (pour « rien écrit »). */
const stand = () => q(`select 'p' t, to_jsonb(x)::text v from public.tagesbericht_personen x
  union all select 'g', to_jsonb(g)::text from public.tagesbericht_tage g
  union all select 'e', to_jsonb(e)::text from public.tagesbericht_eintraege e order by 1, 2`);
const tagRoh = (wer, datum) => eins("select * from public.tagesbericht_tage where profil_id = $1 and datum = $2 and archiviert_am is null", [K[wer].sub, datum]);
const zaehler = async () => ({
  // les bascules de la clé par le banc (app_config) sont journalisées par la maison : hors du compte
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  event_log_tb: (await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht%'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  // D (20261125200000), C (20261125210000), B (20261125220000), G3 (20261125230000) E (20261125240000) et A+3 (20261125310000) lisent les tables du lot 1 : hors du monde (elle n'est pas l'objet de ce banc)
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, MIG, PURGE, "20261125120000_tagesbericht_kein_40001.sql", VERTRETUNG, "20261125230000_tagesbericht_lernen.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125220000_tagesbericht_dialog.sql", "20261125240000_tagesbericht_ziele.sql", "20261125310000_tagesbericht_dsgvo_etapes.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql", VORSCHLAG, "20261125300000_tagesbericht_zielgespraech.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql"] });   // G1 (260000, et 340000 qui exige D4) hors du monde (intégration TB.2)   // F2 (280000) hors du monde (intégration TB.2) ; E4 (300000) hors du monde (intégration TB.2)   // D4 (320000) hors du monde (intégration TB.2 ; D1 reste dans le monde de tb2/int) ; A+2b (330000) hors du monde (intégration TB.2)
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);

  // le décor, par les RPC du lot 1 (clé du module seule)
  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "funktion", id: "alt", name: "Altes Büro", position: 3 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.ln, funktion_id: "ln", titel: "LN schreiben", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.alt, funktion_id: "alt", titel: "Ablage", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.bea.sub, funktion_id: "alt", rolle: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-03-31", archiviert: true },
    { art: "zuordnung", id: uid(23), profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "person", profil_id: K.bea.sub, std_von: "08:00", std_bis: "14:00", farbe: "saphir" },
  ]);
  // Bea : le 16 écrit, puis corrigé (statut, heures, texte) → korrekturen ; le 17 : trois champs
  await schreiben("bea", "2026-11-16", { status: "buero", von: "08:00", bis: "16:00", eintraege: [{ thema_id: T.tank, erledigt: TXT.alt }] });
  await schreiben("bea", "2026-11-16", { status: "homeoffice", von: "09:00", bis: "17:00", eintraege: [{ thema_id: T.tank, erledigt: TXT.neu }] }, 1);
  await schreiben("bea", "2026-11-17", { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: TXT.e17, geplant: TXT.p17, zielbezug: TXT.z17 }] });
  // un jour archivé de Bea (posé en base) : l'Auskunft le rend, le Schwärzen ne l'atteint pas
  await q(`with g as (insert into public.tagesbericht_tage (profil_id, datum, status, archiviert_am) values ($1, '2026-11-10', 'buero', now()) returning id)
    insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt) select g.id, $2, $3 from g`, [K.bea.sub, T.tank, TXT.arch]);
  // Carl : son jour, un texte
  await schreiben("carl", "2026-11-16", { status: "buero", eintraege: [{ thema_id: T.ln, erledigt: TXT.carl }] });
  // un rappel envoyé à Bea par la GF (posé en base : la clé erinnerung n'est pas l'objet de ce banc)
  await q(`insert into public.tagesbericht_erinnerungen (an_profil, von_profil, tage, tag, kanal) values ($1, $2, '{2026-11-13}', '2026-11-16', 'team')`, [K.bea.sub, K.gf.sub]);
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · A+1a · Datenschutz", () => {
  it("⓪ sans la migration : aucune RPC (42883) ; puis la migration se joue", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    await schalter(AN);
    expect(await code(hinweisLesen("bea"))).toBe("42883");
    await schalter({});
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
  });

  it("⓪ refus · clé tagesbericht:datenschutz absente ou « aus » (module « an »), module absent ou « aus » : les 4 RPC → 42501, rien écrit", async () => {
    const vorher = await stand();
    const v16 = (await tagRoh("bea", "2026-11-16")).version;
    for (const werte of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:datenschutz": "aus" },
      { "tagesbericht:modul": "an", "tagesbericht:datenschutz": "ja" },
      { "tagesbericht:datenschutz": "an" }, { "tagesbericht:modul": "aus", "tagesbericht:datenschutz": "an" }, {}]) {
      await schalter(werte);
      for (const wer of ["bea", "gf"]) {
        const w = JSON.stringify(werte) + " " + wer;
        expect(await code(hinweisLesen(wer)), w).toBe("42501");
        expect(await code(bestaetigen(wer, 1)), w).toBe("42501");
        expect(await code(auskunft(wer)), w).toBe("42501");
        expect(await code(auskunft(wer, 2026)), w).toBe("42501");
        expect(await code(schwaerzen(wer, K.bea.sub, "2026-11-16", T.tank, "erledigt", v16)), w).toBe("42501");
        expect(await code(schwaerzen(wer, K.bea.sub, "2026-11-16", null, "verlauf", v16)), w).toBe("42501");
      }
    }
    expect(await stand(), "rien écrit").toEqual(vorher);
  });

  it("① refus · anon, Mitarbeiter, bureau inactif, GF inactive : 42501, rien écrit", async () => {
    await schalter(AN);
    const vorher = await stand();
    const v16 = (await tagRoh("bea", "2026-11-16")).version;
    for (const wer of [null, "mia", "ina", "gfx"]) {
      expect(await code(hinweisLesen(wer)), String(wer)).toBe("42501");
      expect(await code(bestaetigen(wer, 1)), String(wer)).toBe("42501");
      expect(await code(auskunft(wer)), String(wer)).toBe("42501");
      expect(await code(auskunft(wer, 2026)), String(wer)).toBe("42501");
      expect(await code(schwaerzen(wer, K.bea.sub, "2026-11-16", T.tank, "erledigt", v16)), String(wer)).toBe("42501");
    }
    expect(await stand()).toEqual(vorher);
  });

  it("② Hinweis : lire, bestätigen(1) ; refus · 0, 2, null → 22023 ; rejeu = première date ; = HINWEIS_FASSUNG", async () => {
    await schalter(AN);
    // R1 (FIX5) : sans condition — le serveur = konstanten.js = 1 (une constante absente ou autre = rouge).
    // A+2b (20261125330000) : la Fassung vient désormais de tagesbericht_hinweis_angaben ; HINWEIS_FASSUNG n'est plus
    // que la valeur PAR DÉFAUT (aucune ligne) — ici, sans A+2b, le corps de A+1a : 1 (hinweis-angaben-pglite ⓪ ⑧ ⑪).
    const fassungServeur = (await eins("select public.tagesbericht_hinweis_fassung() f")).f;
    expect(fassungServeur).toBe(1);
    expect(Object.hasOwn(KONST, "HINWEIS_FASSUNG"), "konstanten.js exporte HINWEIS_FASSUNG").toBe(true);
    expect(KONST.HINWEIS_FASSUNG, "konstanten.js = serveur (la valeur par défaut)").toBe(fassungServeur);
    expect(KONST.HINWEIS_FASSUNG).toBe(1);
    expect(await hinweisLesen("bea")).toEqual({ aktuell: 1, fassung: null, am: null });
    const personVorher = await eins("select std_von::text, std_bis::text, farbe, geaendert_am, geaendert_von from public.tagesbericht_personen where profil_id = $1", [K.bea.sub]);
    expect(personVorher.geaendert_von, "posée par la GF").toBe(K.gf.sub);
    for (const f of [0, 2, null]) {
      expect(await code(bestaetigen("bea", f)), String(f)).toBe("22023");
    }
    expect(await hinweisLesen("bea"), "refus : rien écrit").toEqual({ aktuell: 1, fassung: null, am: null });
    const r = await bestaetigen("bea", 1);
    expect(r).toMatchObject({ aktuell: 1, fassung: 1 });
    expect(typeof r.am).toBe("string");
    expect(await hinweisLesen("bea")).toEqual(r);
    // une ligne présente : seuls hinweis_* changent
    expect(await eins("select std_von::text, std_bis::text, farbe, geaendert_am, geaendert_von from public.tagesbericht_personen where profil_id = $1", [K.bea.sub]))
      .toEqual(personVorher);
    // rejeu : la première date reste
    const r2 = await bestaetigen("bea", 1);
    expect(r2).toEqual(r);
    // une ligne absente (Carl) est créée sans heure standard, sans couleur, sans auteur
    expect((await eins("select count(*)::int n from public.tagesbericht_personen where profil_id = $1", [K.carl.sub])).n).toBe(0);
    const c = await bestaetigen("carl", 1);
    expect(c).toMatchObject({ aktuell: 1, fassung: 1 });
    expect(await eins("select std_von, std_bis, farbe, geaendert_von, hinweis_fassung from public.tagesbericht_personen where profil_id = $1", [K.carl.sub]))
      .toEqual({ std_von: null, std_bis: null, farbe: null, geaendert_von: null, hinweis_fassung: 1 });
    // la GF (leitung) a aussi son Hinweis ; il ne touche que sa ligne
    expect((await bestaetigen("gf", 1)).fassung).toBe(1);
    expect((await eins("select count(*)::int n from public.tagesbericht_personen where hinweis_fassung = 1")).n).toBe(3);
  });

  it("③ Auskunft : aucune signature avec un uuid ; le sommaire, soi seul, sans von_profil ni geaendert_von", async () => {
    await schalter(AN);
    const sig = await q(`select p.proname, pg_get_function_identity_arguments(p.oid) a from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('tagesbericht_auskunft', 'tagesbericht_hinweis_lesen', 'tagesbericht_hinweis_bestaetigen')
        and 'uuid'::regtype = any (p.proargtypes::regtype[])`);
    expect(sig, "aucun paramètre de profil").toEqual([]);
    const s = await auskunft("bea");
    expect(Object.keys(s).sort()).toEqual(["erinnerungen", "jahre", "person", "zuordnungen"]);
    expect(s.person).toMatchObject({ profil_id: K.bea.sub, std_von: "08:00:00", std_bis: "14:00:00", farbe: "saphir", hinweis_fassung: 1 });
    expect(s.person).not.toHaveProperty("geaendert_von");
    expect(s.zuordnungen).toEqual([
      { funktion_id: "alt", funktion: "Altes Büro", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-03-31", archiviert: true },
      { funktion_id: "tank", funktion: "Tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    ]);
    expect(s.jahre, "jours archivés compris").toEqual([{ jahr: 2026, tage: 3 }]);
    expect(s.erinnerungen).toHaveLength(1);
    expect(Object.keys(s.erinnerungen[0]).sort()).toEqual(["archiviert", "gesendet_am", "kanal", "tag", "tage"]);
    expect(s.erinnerungen[0]).toMatchObject({ tag: "2026-11-16", tage: ["2026-11-13"], kanal: "team", archiviert: false });
    const json = JSON.stringify(s);
    expect(json, "jamais l'uuid de la GF (von_profil, geaendert_von)").not.toContain(K.gf.sub);
    expect(json).not.toContain("von_profil");
    expect(json).not.toContain(K.carl.sub);
    // Carl : son propre sommaire, rien de Bea
    const c = await auskunft("carl");
    expect(c.zuordnungen.map((z) => z.funktion_id)).toEqual(["ln"]);
    expect(c.erinnerungen).toEqual([]);
    expect(JSON.stringify(c)).not.toContain(K.bea.sub);
  });

  it("③ Auskunft d'une année : jours, entrées, korrekturen, jours archivés, titres ; jamais l'autre bureau ; refus · 1999, année future → 22023", async () => {
    await schalter(AN);
    const a = await auskunft("bea", 2026);
    expect(Object.keys(a).sort()).toEqual(["jahr", "tage", "themen"]);
    expect(a.jahr).toBe(2026);
    expect(a.tage.map((t) => [t.datum, t.archiviert])).toEqual([["2026-11-10", true], ["2026-11-16", false], ["2026-11-17", false]]);
    const t16 = a.tage[1];
    expect(t16).toMatchObject({ status: "homeoffice", von: "09:00", bis: "17:00", version: 2,
      eintraege: [{ thema_id: T.tank, erledigt: TXT.neu, geplant: null, zielbezug: null }] });
    expect(typeof t16.erstellt_am).toBe("string");
    expect(t16.korrekturen.map((k) => k.feld)).toEqual(["status", "zeit", "erledigt"]);
    expect(t16.korrekturen[0]).toMatchObject({ feld: "status", vorher: "buero" });
    expect(t16.korrekturen[1]).toMatchObject({ feld: "zeit", vorher: { von: "08:00", bis: "16:00" } });
    expect(t16.korrekturen[2]).toMatchObject({ feld: "erledigt", thema_id: T.tank, art: "text_geaendert" });
    expect(a.tage[0].eintraege[0].erledigt).toBe(TXT.arch);
    expect(a.themen).toEqual([{ id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen" }]);
    const json = JSON.stringify(a);
    expect(json, "le texte remplacé n'est nulle part").not.toContain(TXT.alt);
    expect(json, "jamais l'autre bureau").not.toContain(TXT.carl);
    expect(json).not.toContain(K.gf.sub);
    expect((await auskunft("bea", 2025)).tage).toEqual([]);
    expect((await auskunft("carl", 2026)).tage.map((t) => t.eintraege[0].erledigt)).toEqual([TXT.carl]);
    for (const j of [1999, 2027, -1]) expect(await code(auskunft("bea", j)), String(j)).toBe("22023");
  });

  it("④ Schwärzen soi : le champ passe à null, la ligne reste, version + 1, korrektur { art:'geschwaerzt', durch:'selbst' }", async () => {
    await schalter(AN);
    const g = await tagRoh("bea", "2026-11-17");
    const nE = (await eins("select count(*)::int n from public.tagesbericht_eintraege")).n;
    const r = await schwaerzen("bea", null, "2026-11-17", T.tank, "erledigt", g.version);
    expect(r).toMatchObject({ datum: "2026-11-17", version: g.version + 1,
      eintraege: [{ thema_id: T.tank, erledigt: null, geplant: TXT.p17, zielbezug: TXT.z17 }] });
    expect((await eins("select count(*)::int n from public.tagesbericht_eintraege")).n, "aucun DELETE").toBe(nE);
    const k = (await tagRoh("bea", "2026-11-17")).korrekturen;
    expect(k.at(-1)).toMatchObject({ art: "geschwaerzt", feld: "erledigt", thema_id: T.tank, durch: "selbst" });
    expect(Object.keys(k.at(-1)).sort()).toEqual(["am", "art", "durch", "feld", "thema_id"]);
    // p_profil = soi, explicitement : même chose
    const r2 = await schwaerzen("bea", K.bea.sub, "2026-11-17", T.tank, "zielbezug", r.version);
    expect(r2.eintraege[0]).toMatchObject({ erledigt: null, geplant: TXT.p17, zielbezug: null });
    expect(JSON.stringify(await q("select * from public.tagesbericht_eintraege"))).not.toContain(TXT.e17);
  });

  it("④ refus · un bureau sur le jour d'un autre → 42501, rien écrit ; la leitung sur un autre → durch 'leitung'", async () => {
    await schalter(AN);
    const vorher = await stand();
    const c = await tagRoh("carl", "2026-11-16");
    expect(await code(schwaerzen("bea", K.carl.sub, "2026-11-16", T.ln, "erledigt", c.version))).toBe("42501");
    expect(await code(schwaerzen("bea", K.carl.sub, "2026-11-16", null, "verlauf", c.version))).toBe("42501");
    expect(await stand(), "rien écrit").toEqual(vorher);
    const r = await schwaerzen("gf", K.carl.sub, "2026-11-16", T.ln, "erledigt", c.version);
    expect(r).toMatchObject({ version: c.version + 1, eintraege: [{ thema_id: T.ln, erledigt: null }] });
    expect((await tagRoh("carl", "2026-11-16")).korrekturen.at(-1)).toMatchObject({ art: "geschwaerzt", feld: "erledigt", thema_id: T.ln, durch: "leitung" });
    expect(JSON.stringify(await stand())).not.toContain(TXT.carl);
  });

  it("④ refus · version périmée → 40001, rien écrit", async () => {
    await schalter(AN);
    const vorher = await stand();
    const g = await tagRoh("bea", "2026-11-17");
    for (const v of [g.version - 1, g.version + 1, null]) {
      expect(await code(schwaerzen("bea", null, "2026-11-17", T.tank, "geplant", v)), String(v)).toBe("40001");
    }
    expect(await stand()).toEqual(vorher);
  });

  it("④ refus · feld inconnu, verlauf avec thema, texte sans thema, feld null → 22023, rien écrit", async () => {
    await schalter(AN);
    const vorher = await stand();
    const g = await tagRoh("bea", "2026-11-17");
    for (const [thema, feld] of [[T.tank, "titel"], [T.tank, "status"], [T.tank, "verlauf"], [null, "erledigt"], [null, "geplant"],
      [T.tank, null], [null, null], [T.tank, "Erledigt"]]) {
      expect(await code(schwaerzen("bea", null, "2026-11-17", thema, feld, g.version)), `${thema} ${feld}`).toBe("22023");
    }
    expect(await stand()).toEqual(vorher);
  });

  it("④ refus · champ déjà vide (ou tâche sans entrée) → 22023 ; jour absent (ou archivé seulement) → 22023 ; rien écrit", async () => {
    await schalter(AN);
    const vorher = await stand();
    const g = await tagRoh("bea", "2026-11-17");
    expect(await code(schwaerzen("bea", null, "2026-11-17", T.tank, "erledigt", g.version)), "déjà schwärzé").toBe("22023");
    expect(await code(schwaerzen("bea", null, "2026-11-17", T.ln, "geplant", g.version)), "aucune entrée").toBe("22023");
    expect(await code(schwaerzen("bea", null, "2026-11-18", T.tank, "geplant", 1)), "jour absent").toBe("22023");
    expect(await code(schwaerzen("bea", null, "2026-11-10", T.tank, "erledigt", 1)), "jour archivé seulement").toBe("22023");
    expect(await code(schwaerzen("gf", K.mia.sub, "2026-11-17", T.tank, "erledigt", 1)), "personne sans rapport").toBe("22023");
    expect(await stand()).toEqual(vorher);
  });

  it("④ verlauf : plus aucune « vorher » non nulle, feld / am gardés, korrektur geschwaerzt ; rejeu → 22023", async () => {
    await schalter(AN);
    const g = await tagRoh("bea", "2026-11-16");
    const r = await schwaerzen("bea", null, "2026-11-16", null, "verlauf", g.version);
    expect(r.version).toBe(g.version + 1);
    expect(r.eintraege[0].erledigt, "le texte du jour reste").toBe(TXT.neu);
    const k = (await tagRoh("bea", "2026-11-16")).korrekturen;
    expect(k.slice(0, 3).map((x) => [x.feld, x.am])).toEqual(g.korrekturen.map((x) => [x.feld, x.am]));
    for (const x of k) if ("vorher" in x) expect(x.vorher, JSON.stringify(x)).toBeNull();
    expect(k.slice(0, 2).every((x) => "vorher" in x)).toBe(true);
    expect(k.at(-1)).toMatchObject({ art: "geschwaerzt", feld: "verlauf", thema_id: null, durch: "selbst" });
    expect(JSON.stringify(k.map((x) => x.vorher ?? null))).not.toMatch(/buero|08:00|16:00/);
    expect(await code(schwaerzen("bea", null, "2026-11-16", null, "verlauf", r.version)), "plus rien à schwärzen").toBe("22023");
  });

  it("④ aucun contenu de texte, aucun uuid de compte dans aucune korrektur (balayage jsonb)", async () => {
    const alle = await q("select korrekturen from public.tagesbericht_tage");
    const json = JSON.stringify(alle);
    for (const t of Object.values(TXT)) expect(json, t).not.toContain(t);
    for (const k of Object.values(K)) expect(json, k.email).not.toContain(k.sub);
    const durch = (await q("select distinct e ->> 'durch' d from public.tagesbericht_tage g, jsonb_array_elements(g.korrekturen) e where e ? 'durch' order by 1")).map((x) => x.d);
    expect(durch).toEqual(["leitung", "selbst"]);
  });

  it("⑤ aucune ligne neuve dans event_log ni app_state", async () => {
    expect(await zaehler()).toEqual(zaehlerVorher);
  });

  it("⑥ refus · tables (colonnes neuves comprises) et fonctions internes en direct → 42501 ; droits ; RLS ; role_permissions intact", async () => {
    await schalter(AN);
    for (const wer of ["bea", "gf", null]) {
      expect(await code(als(wer, () => q("select hinweis_fassung, hinweis_am from public.tagesbericht_personen"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("update public.tagesbericht_personen set hinweis_fassung = 1"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("select korrekturen from public.tagesbericht_tage"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("update public.tagesbericht_eintraege set erledigt = null"))), String(wer)).toBe("42501");
      for (const f of HELFER) expect(await code(als(wer, () => q(`select public.${f}`))), `${wer} ${f}`).toBe("42501");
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
        has_function_privilege('service_role', 'public.${f}', 'execute') srv`), f).toEqual({ anon: false, auth: false, srv: true });
    }
    for (const t of ["tagesbericht_personen", "tagesbericht_tage", "tagesbericht_eintraege"]) {
      expect(await eins(`select c.relrowsecurity rls,
          (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
          has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
          has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth
        from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [t]), t)
        .toEqual({ rls: true, pol: 0, anon: false, auth: false });
    }
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré").toEqual(rechteVorher.map(schl).sort());
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(nu).not.toMatch(/von_profil/);
  });

  it("⑦ aller → retour (fonctions parties, colonnes et valeurs hinweis_* gardées, la base marche) → re-aller (même date)", async () => {
    await schalter(AN);
    const vorher = await hinweisLesen("bea");
    const auskunftVorher = await auskunft("bea", 2026);
    const zeilen = await q("select profil_id, hinweis_fassung, hinweis_am from public.tagesbericht_personen order by profil_id");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(hinweisLesen("bea"))).toBe("42883");
    expect(await q("select profil_id, hinweis_fassung, hinweis_am from public.tagesbericht_personen order by profil_id"), "colonnes et valeurs gardées").toEqual(zeilen);
    expect(await code(rpc("bea", "select public.tagesbericht_lesen(null, '2026-11-01', '2026-11-20') r")), "la base marche").toBe("ok");
    expect(await code(rpc("gf", "select public.tagesbericht_team('2026-11-01', '2026-11-20') r"))).toBe("ok");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await hinweisLesen("bea")).toEqual(vorher);
    expect(await auskunft("bea", 2026)).toEqual(auskunftVorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
    const g = await tagRoh("bea", "2026-11-17");
    expect((await schwaerzen("bea", null, "2026-11-17", T.tank, "geplant", g.version)).version).toBe(g.version + 1);
  });
});
