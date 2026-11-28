// ============================================================
//  TAGESBERICHT · KONZEPT-REST B — D4 « GELESEN UND ÜBERNOMMEN » ET RÜCKGABE-NOTIZ (20261126230000) sous un vrai
//  Postgres (PGlite). Le monde : TOUTES les migrations du dépôt sauf la nôtre (D1, D4, D5 posées), puis la nôtre.
//  Jour de Berlin FIXÉ par le banc (tagesbericht_heute() relit `tb.heute`) : mercredi 25.11.2026. Données INVENTÉES.
//   ⓪ gardes : sans D4 / sans l'Auskunft de 120000 / sans la purge de 120000 → P0001, rien posé (transaction) ;
//     la migration ne redéfinit rien d'autre que l'Auskunft et la purge
//   ① clés AUS : « Gelesen » (sa clé, uebergabe, vertretung, module) ; Rückgabe (sa clé, vertretung, module) → 42501
//   ② refus nommés : anon, Mitarbeiter, compte inactif → 42501
//   ③ « Gelesen und übernommen » : le porteur du jour seul ; rejeu ; l'auteur·e voit « gelesen am » ; la GF par
//     fonction ; une note changée se relit ; NON-FUITE (ni fenêtre, ni titulaire, ni lecteur·rice)
//   ④ Rückgabe : qui écrit (le remplaçant qui a porté), qui lit (le/la titulaire) ; rejeu, version, PT409, refus,
//     archiver, schwärzen ; NON-FUITE (ni fenêtre, ni titulaire ; ni auteur·e pour le/la titulaire)
//   ⑤ Auskunft (Art. 15) : sans donnée = le JSON de 120000 au bit près ; avec : + uebergabe_quittungen, + rueckgaben
//   ⑥ purge (Q5) : les deux tables dans la liste fermée ; la purge RÉELLE réussit (accusés avant notes, Rückgaben
//     avant fenêtres) ; le texte = le corps de 120000 + les seules lignes de ce lot
//   ⑦ aller → retour (corps de 120000 À L'OCTET, md5 + ACL ; blocs identiques au fichier) → re-aller
//   ⑧ règles de la maison : jamais le code de sérialisation, droits, RLS, ni event_log ni app_state, aucune table de paie
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261126230000_tagesbericht_uebergabe_quittung.sql";
const MIG_PFAD = path.join(process.cwd(), "supabase", "migrations", MIG);
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261126230000_tagesbericht_uebergabe_quittung_inverse.sql");
const M120 = path.join(process.cwd(), "supabase", "migrations", "20261126120000_tagesbericht_fristen.sql");
const lies = (p) => fs.readFileSync(p, "utf8");

const uid = (i) => `00000000-0000-4000-8000-0000112623${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbuq.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  bea:  { sub: uid(2), email: "person-b@tbuq.test",  role: "disposition", drole: "verwaltung", name: "Person B",  aktiv: true },
  carl: { sub: uid(3), email: "person-c@tbuq.test",  role: "disposition", drole: "lnb",        name: "Person C",  aktiv: true },
  dora: { sub: uid(4), email: "person-d@tbuq.test",  role: "disposition", drole: "verwaltung", name: "Person D",  aktiv: true },
  mia:  { sub: uid(5), email: "person-m@tbuq.test",  role: "mitarbeiter", maId: "m-tbuq",      name: "Person M",  aktiv: true },
  ina:  { sub: uid(6), email: "person-i@tbuq.test",  role: "disposition", drole: "verwaltung", name: "Person I",  aktiv: false },
});
const HEUTE = "2026-11-25";   // mercredi
const FENSTER = uid(30);      // bea absente du lundi 23.11 au vendredi 27.11 (aucun motif)
const AN = { "tagesbericht:modul": "an", "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an",
  "tagesbericht:uebergabe_quittung": "an", "tagesbericht:rueckgabe": "an", "tagesbericht:datenschutz": "an" };
const NEU = ["tagesbericht_uebergabe_quittung_an()", "tagesbericht_rueckgabe_an()", "tagesbericht_uebergabe_quittung_konto()",
  "tagesbericht_rueckgabe_konto()", "tagesbericht_rueckgabe_tage(uuid,text,uuid)", "tagesbericht_rueckgabe_json(uuid)",
  "tagesbericht_uebergabe_quittieren(uuid)", "tagesbericht_uebergabe_quittungen_lesen()", "tagesbericht_rueckgabe_lesen()",
  "tagesbericht_rueckgabe_schreiben(jsonb,integer)"];
const RPC = ["tagesbericht_uebergabe_quittieren(uuid)", "tagesbericht_uebergabe_quittungen_lesen()", "tagesbericht_rueckgabe_lesen()",
  "tagesbericht_rueckgabe_schreiben(jsonb,integer)"];

let db, vorProsrc, vorAlle, garden, auskunftVor, NOTIZ;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer === "dienst" ? { role: "service_role" } : wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer === "dienst" ? "set role service_role" : wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };
const codeVon = async (p) => { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul'
    - 'tagesbericht:vertretung' - 'tagesbericht:uebergabe' - 'tagesbericht:uebergabe_quittung' - 'tagesbericht:rueckgabe'
    - 'tagesbericht:datenschutz' - 'tagesbericht:aufbewahrung_loeschen') || excluded.value`, [JSON.stringify(werte)]);
const heute = (d) => q("select set_config('tb.heute', $1, false)", [d]);
const notizSchreiben = (wer, notiz, version = null) =>
  rpc(wer, "select public.tagesbericht_uebergabe_schreiben($1::jsonb, $2) r", [JSON.stringify(notiz), version]);
const uebergabeLesen = (wer) => rpc(wer, "select public.tagesbericht_uebergabe_lesen() r");
const quittieren = (wer, id) => rpc(wer, "select public.tagesbericht_uebergabe_quittieren($1::uuid) r", [id]);
const quittungen = (wer) => rpc(wer, "select public.tagesbericht_uebergabe_quittungen_lesen() r");
const rLesen = (wer) => rpc(wer, "select public.tagesbericht_rueckgabe_lesen() r");
const rSchreiben = (wer, r, version = null) =>
  rpc(wer, "select public.tagesbericht_rueckgabe_schreiben($1::jsonb, $2) r", [r === undefined ? null : JSON.stringify(r), version]);
const auskunft = (wer) => rpc(wer, "select public.tagesbericht_auskunft() r");
const prosrcMd5 = async (sig) => (await eins("select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure($1)", [sig])) ?? null;
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
const anzahl = async (t) => (await eins(`select count(*)::int n from public.${t}`)).n;
const block = (sql, name) => {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  const g = sql.indexOf(`grant execute on function public.${name}(`, a);
  return sql.slice(a, sql.indexOf("\n", g) + 1);
};
async function gardeProbe(vorbereiten) {
  await db.exec("begin");
  let fehler;
  try {
    await db.exec(vorbereiten);
    fehler = await meldung(db.exec(ohneSupabaseExtension(lies(MIG_PFAD))));
  } finally { await db.exec("rollback"); }
  return fehler;
}

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG, "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql"] });
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await heute(HEUTE);
  await q(`insert into public.tagesbericht_funktionen (id, name, position, geteilt) values ('buch', 'Buchhaltung', 1, false),
    ('post', 'Post', 2, false)`);
  const z = (i, wer, f, art, rang = null) => q(`insert into public.tagesbericht_zuordnungen
    (id, profil_id, funktion_id, art, gueltig_ab, rang) values ($1, $2, $3, $4, '2026-01-01', $5)`, [uid(20 + i), K[wer].sub, f, art, rang]);
  await z(1, "bea", "buch", "haupt"); await z(2, "carl", "buch", "vertretung", 1); await z(3, "dora", "buch", "vertretung", 2);
  await z(4, "dora", "post", "haupt");
  await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, '2026-11-23', '2026-11-27', 'selbst')`,
    [FENSTER, K.bea.sub]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an", "tagesbericht:datenschutz": "an" });
  NOTIZ = (await notizSchreiben("bea", { fenster_id: FENSTER, funktion_id: "buch", text: "Belege liegen im Fach." })).id;
  auskunftVor = { bea: await auskunft("bea"), carl: await auskunft("carl"), dora: await auskunft("dora") };
  vorProsrc = { auskunft: await prosrcMd5("public.tagesbericht_auskunft(int)"),
    purgen: await prosrcMd5("public.tagesbericht_aufbewahrung_purgen(date,boolean)") };
  vorAlle = await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m, p.proacl::text acl from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`);
  garden = {
    d4: await gardeProbe("drop function public.tagesbericht_uebergabe_tage(uuid, uuid) cascade;"),
    auskunft: await gardeProbe(ohneSupabaseExtension(block(lies(path.join(process.cwd(), "supabase", "migrations", "20261125380000_tagesbericht_auskunft_zielgespraech.sql")), "tagesbericht_auskunft"))),
    purge: await gardeProbe(ohneSupabaseExtension(block(lies(path.join(process.cwd(), "supabase", "migrations", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql")), "tagesbericht_aufbewahrung_purgen"))),
  };
  garden.reste = await eins(`select to_regclass('public.tagesbericht_rueckgaben') t, to_regprocedure('public.tagesbericht_rueckgabe_lesen()') l,
    (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.tagesbericht_auskunft(int)')) a`);
  await spielen(db, MIG);
  await schalter(AN);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("⓪ les gardes et le périmètre", () => {
  it("sans D4, sans l'Auskunft de 120000, sans la purge de 120000 : P0001 nommé, rien posé", () => {
    expect(garden.d4).toMatch(/^P0001 D4 \(20261125320000_tagesbericht_uebergabe\) doit être posée avant 20261126230000/);
    expect(garden.auskunft).toMatch(/^P0001 20261126120000_tagesbericht_fristen doit être posée avant 20261126230000 : l'Auskunft/);
    expect(garden.purge).toMatch(/^P0001 20261126120000_tagesbericht_fristen doit être posée avant 20261126230000 : la purge/);
    expect(garden.reste).toEqual({ t: null, l: null, a: vorProsrc.auskunft.m });
  });
  it("hors de l'Auskunft et de la purge, AUCUNE fonction d'avant ne change (corps, droits) ; les 10 neuves existent", async () => {
    const nach = new Map((await q(`select p.oid::regprocedure::text sig, md5(p.prosrc) m, p.proacl::text acl from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`)).map((r) => [r.sig, r]));
    for (const v of vorAlle) {
      if (/^tagesbericht_(auskunft|aufbewahrung_purgen)\(/.test(v.sig)) continue;
      expect(nach.get(v.sig), v.sig).toEqual(v);
    }
    const neu = [...nach.keys()].filter((s) => !vorAlle.some((v) => v.sig === s)).map((s) => s.replace(/^public\./, ""));
    expect(neu.sort()).toEqual([...NEU].sort());
  });
});

describe("① clés AUS : 42501, rien écrit", () => {
  const ohne = (...weg) => Object.fromEntries(Object.entries(AN).filter(([k]) => !weg.includes(k)));
  for (const [nom, karte] of [["quittung absente", ohne("tagesbericht:uebergabe_quittung")],
    ["quittung « aus »", { ...AN, "tagesbericht:uebergabe_quittung": "aus" }], ["quittung autre valeur", { ...AN, "tagesbericht:uebergabe_quittung": "true" }],
    ["uebergabe absente", ohne("tagesbericht:uebergabe")], ["vertretung absente", ohne("tagesbericht:vertretung")], ["module absent", ohne("tagesbericht:modul")]]) {
    it("« Gelesen » · " + nom, async () => {
      await schalter(karte);
      expect(await codeVon(quittieren("carl", NOTIZ))).toBe("42501");
      expect(await codeVon(quittungen("carl"))).toBe("42501");
      expect(await anzahl("tagesbericht_uebergabe_quittungen")).toBe(0);
      await schalter(AN);
    });
  }
  for (const [nom, karte] of [["rueckgabe absente", ohne("tagesbericht:rueckgabe")], ["rueckgabe « aus »", { ...AN, "tagesbericht:rueckgabe": "aus" }],
    ["vertretung absente", ohne("tagesbericht:vertretung")], ["module absent", ohne("tagesbericht:modul")]]) {
    it("Rückgabe · " + nom, async () => {
      await schalter(karte);
      expect(await codeVon(rLesen("carl"))).toBe("42501");
      expect(await codeVon(rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-23", text: "x" }))).toBe("42501");
      expect(await anzahl("tagesbericht_rueckgaben")).toBe(0);
      await schalter(AN);
    });
  }
  it("les deux clés sont séparées : « Gelesen » AN sans Rückgabe, et l'inverse", async () => {
    await schalter(ohne("tagesbericht:rueckgabe"));
    expect(await codeVon(quittungen("carl"))).toBe("ok");
    expect(await codeVon(rLesen("carl"))).toBe("42501");
    await schalter(ohne("tagesbericht:uebergabe_quittung", "tagesbericht:uebergabe"));
    expect(await codeVon(rLesen("carl"))).toBe("ok");
    expect(await codeVon(quittungen("carl"))).toBe("42501");
    await schalter(AN);
  });
});

describe("② refus nommés", () => {
  const vier = async (wer) => ({
    quittieren: await meldung(quittieren(wer, NOTIZ)), quittungen: await meldung(quittungen(wer)),
    lesen: await meldung(rLesen(wer)), schreiben: await meldung(rSchreiben(wer, { funktion_id: "buch", tag: "2026-11-23", text: "x" })),
  });
  it("anon → 42501 : aucun EXECUTE", async () => {
    expect(await vier(null)).toEqual({
      quittieren: "42501 permission denied for function tagesbericht_uebergabe_quittieren",
      quittungen: "42501 permission denied for function tagesbericht_uebergabe_quittungen_lesen",
      lesen: "42501 permission denied for function tagesbericht_rueckgabe_lesen",
      schreiben: "42501 permission denied for function tagesbericht_rueckgabe_schreiben" });
  });
  it("Mitarbeiter, compte inactif → 42501", async () => {
    for (const wer of ["mia", "ina"]) for (const [k, v] of Object.entries(await vier(wer))) expect(v, `${wer} ${k}`).toMatch(/^42501 Keine Berechtigung/);
  });
});

describe("③ « Gelesen und übernommen »", () => {
  it("le porteur du jour (carl) voit la note et l'accuse ; rejeu = le même accusé ; l'auteure voit « gelesen am » ; jamais qui", async () => {
    expect((await uebergabeLesen("carl")).fuer_mich.map((n) => n.id)).toEqual([NOTIZ]);
    expect(await quittungen("carl")).toEqual({ heute: HEUTE, fuer_mich: [{ uebergabe_id: NOTIZ, quittiert_am: null }], eigene: [] });
    const a = await quittieren("carl", NOTIZ);
    expect(a).toMatchObject({ uebergabe_id: NOTIZ, version: 1 });
    expect(a.quittiert_am).toBeTruthy();
    expect(await quittieren("carl", NOTIZ)).toEqual(a);
    expect(await anzahl("tagesbericht_uebergabe_quittungen")).toBe(1);
    expect((await quittungen("carl")).fuer_mich).toEqual([{ uebergabe_id: NOTIZ, quittiert_am: a.quittiert_am }]);
    const b = await quittungen("bea");
    expect(b).toEqual({ heute: HEUTE, fuer_mich: [], eigene: [{ uebergabe_id: NOTIZ, gelesen_am: a.quittiert_am }] });
    expect(JSON.stringify(b)).not.toContain(K.carl.sub);
  });
  it("la GF le voit PAR FONCTION, sans personne ; un compte bureau n'a pas la vue de la leitung", async () => {
    const g = await quittungen("gf");
    expect(g.leitung).toEqual([{ funktion_id: "buch", funktion: "Buchhaltung", uebergabe_id: NOTIZ, gelesen_am: (await quittungen("carl")).fuer_mich[0].quittiert_am }]);
    expect(JSON.stringify(g.leitung)).not.toMatch(new RegExp(`${K.bea.sub}|${K.carl.sub}|${FENSTER}`));
    expect(await quittungen("carl")).not.toHaveProperty("leitung");
  });
  it("refus : l'auteure, un remplaçant qui ne porte pas (dora, rang 2) → 42501 ; note inconnue, archivée → 22023", async () => {
    expect(await meldung(quittieren("bea", NOTIZ))).toBe("42501 Keine Berechtigung — nur wer die Funktion vertritt");
    expect(await meldung(quittieren("dora", NOTIZ))).toBe("42501 Keine Berechtigung — nur wer die Funktion vertritt");
    expect(await meldung(quittieren("gf", NOTIZ))).toBe("42501 Keine Berechtigung — nur wer die Funktion vertritt");
    expect(await meldung(quittieren("carl", uid(99)))).toBe("22023 Übergabe unbekannt oder archiviert");
    expect(await meldung(quittieren("carl", null))).toMatch(/^22023/);
    expect((await quittungen("dora")).fuer_mich).toEqual([]);
  });
  it("NON-FUITE : le remplaçant ne reçoit ni la fenêtre, ni la titulaire, ni un statut", async () => {
    const t = JSON.stringify(await quittungen("carl"));
    // correctif de banc (bus yjr3, 27.11) : les dates de la FENÊTRE sont des jours nus ; un horodatage du serveur (now(),
    // « …T… ») peut porter le même jour selon l'horloge réelle — il n'est pas la fenêtre.
    expect(t).not.toMatch(new RegExp(`${K.bea.sub}|${FENSTER}|2026-11-23(?!T)|2026-11-27(?!T)|selbst|urlaub|krank`));
  });
  it("une note changée après lecture se relit : « gelesen am » revient à null, un nouvel accusé pour la version 2", async () => {
    await notizSchreiben("bea", { id: NOTIZ, text: "Belege liegen im Fach. Bank anrufen." }, 1);
    expect((await quittungen("bea")).eigene).toEqual([{ uebergabe_id: NOTIZ, gelesen_am: null }]);
    expect((await quittungen("carl")).fuer_mich).toEqual([{ uebergabe_id: NOTIZ, quittiert_am: null }]);
    const b = await quittieren("carl", NOTIZ);
    expect(b.version).toBe(2);
    expect((await quittungen("bea")).eigene[0].gelesen_am).toBe(b.quittiert_am);
    expect(await anzahl("tagesbericht_uebergabe_quittungen")).toBe(2);
  });
});

let RG;
describe("④ Rückgabe-Notiz", () => {
  it("carl (a porté la fonction) voit quoi écrire : fonction et ses jours portés, JAMAIS la fenêtre ni la titulaire", async () => {
    const r = await rLesen("carl");
    expect(r).toEqual({ heute: HEUTE, zu_schreiben: [{ funktion_id: "buch", funktion: "Buchhaltung",
      tage: ["2026-11-23", "2026-11-24", "2026-11-25"], rueckgabe: null }], an_mich: [] });
    expect(JSON.stringify(r)).not.toMatch(new RegExp(`${K.bea.sub}|${FENSTER}|selbst`));
    expect((await rLesen("dora")).zu_schreiben).toEqual([]);
    expect((await rLesen("bea")).zu_schreiben).toEqual([]);
  });
  it("écrire, rejeu, changer (version, trace sans texte), PT409 ; la titulaire la lit, sans l'auteur", async () => {
    const a = await rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-24", text: "  Alles erledigt.\r\nBank wartet.  ", grund: "krank" });
    expect(a).toMatchObject({ funktion_id: "buch", text: "Alles erledigt.\nBank wartet.", version: 1, archiviert: false });
    expect(Object.keys(a).sort()).toEqual(["archiviert", "funktion_id", "geaendert_am", "id", "text", "version"]);
    RG = a.id;
    expect(await rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-23", text: "Alles erledigt.\nBank wartet." })).toEqual(a);
    expect(await meldung(rSchreiben("carl", { id: RG, text: "Neu" }, 7))).toMatch(/^PT409 Ein anderes Gerät war schneller/);
    expect(await meldung(rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-25", text: "Neu" }))).toMatch(/^PT409/);
    const b = await rSchreiben("carl", { id: RG, text: "Alles erledigt. Bank hat angerufen." }, 1);
    expect(b).toMatchObject({ id: RG, version: 2 });
    const kor = (await eins("select korrekturen k from public.tagesbericht_rueckgaben where id = $1", [RG])).k;
    expect(kor).toEqual([expect.objectContaining({ art: "text_geaendert", durch: "selbst" })]);
    expect(JSON.stringify(kor)).not.toMatch(/Bank wartet|[0-9a-f]{8}-[0-9a-f]{4}-/);
    expect((await rLesen("carl")).zu_schreiben[0].rueckgabe).toEqual(b);
    const t = await rLesen("bea");
    expect(t.an_mich).toEqual([{ id: RG, funktion_id: "buch", funktion: "Buchhaltung", text: "Alles erledigt. Bank hat angerufen.", geaendert_am: b.geaendert_am }]);
    expect(JSON.stringify(t)).not.toContain(K.carl.sub);
    expect((await rLesen("dora")).an_mich).toEqual([]);
    expect((await rLesen("gf")).an_mich).toEqual([]);
  });
  it("refus nommés : jour non porté, remplaçant qui n'a pas porté, Rückgabe d'autrui → 42501 ; forme, texte → 22023", async () => {
    expect(await meldung(rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-20", text: "x" }))).toBe("42501 Keine Berechtigung — nur wer die Funktion vertreten hat");
    expect(await meldung(rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-26", text: "x" }))).toBe("42501 Keine Berechtigung — nur wer die Funktion vertreten hat");
    expect(await meldung(rSchreiben("dora", { funktion_id: "buch", tag: "2026-11-24", text: "x" }))).toBe("42501 Keine Berechtigung — nur wer die Funktion vertreten hat");
    expect(await meldung(rSchreiben("bea", { funktion_id: "buch", tag: "2026-11-24", text: "x" }))).toBe("42501 Keine Berechtigung — nur wer die Funktion vertreten hat");
    expect(await meldung(rSchreiben("dora", { id: RG, text: "x" }, 2))).toBe("42501 Keine Berechtigung — nur die eigene Rückgabe");
    expect(await meldung(rSchreiben("bea", { id: RG, archiviert: true }, 2))).toBe("42501 Keine Berechtigung — nur die eigene Rückgabe");
    expect(await meldung(rSchreiben("carl", { id: RG, text: "x".repeat(501) }, 2))).toBe("22023 Rückgabe: höchstens 500 Zeichen");
    expect(await meldung(rSchreiben("carl", { id: RG, text: "  " }, 2))).toBe("22023 Rückgabe: Text fehlt (zum Entfernen archivieren)");
    expect(await meldung(rSchreiben("carl", { id: RG, text: "a\u0007b" }, 2))).toBe("22023 Rückgabe: nur einfacher Text");
    expect(await meldung(rSchreiben("carl", { id: RG, text: 5 }, 2))).toBe("22023 Rückgabe: Text erwartet");
    expect(await meldung(rSchreiben("carl", { funktion_id: "buch", tag: "kein-tag", text: "x" }))).toMatch(/^22023 Eingabe ungültig/);
    expect(await meldung(rSchreiben("carl", { funktion_id: "buch", text: "x" }))).toMatch(/^22023 Eingabe ungültig/);
    expect(await meldung(rSchreiben("carl", [1]))).toMatch(/^22023 Eingabe ungültig/);
    expect(await meldung(rSchreiben("carl", { id: uid(98), text: "x" }))).toMatch(/^22023 Eingabe ungültig/);
    expect((await eins("select version from public.tagesbericht_rueckgaben where id = $1", [RG])).version).toBe(2);
  });
  it("fenêtre finie depuis plus de 7 jours : plus d'écriture (22023) ; la titulaire lit encore 28 jours", async () => {
    await heute("2026-12-06");
    try {
      expect(await meldung(rSchreiben("carl", { id: RG, text: "Spät" }, 2))).toBe("22023 Vertretungszeitraum endete vor mehr als 7 Tagen");
      expect((await rLesen("carl")).zu_schreiben).toEqual([]);
      expect((await rLesen("bea")).an_mich).toHaveLength(1);
      await heute("2026-12-26");
      expect((await rLesen("bea")).an_mich).toEqual([]);
    } finally { await heute(HEUTE); }
  });
  it("archiver (version), rejeu ; une neuve ensuite ; schwärzen : texte → null, archivée, jamais l'ancien texte", async () => {
    expect(await meldung(rSchreiben("carl", { id: RG, archiviert: true }, 1))).toMatch(/^PT409/);
    const a = await rSchreiben("carl", { id: RG, archiviert: true }, 2);
    expect(a).toMatchObject({ archiviert: true, version: 3 });
    expect(await rSchreiben("carl", { id: RG, archiviert: true }, 1)).toEqual(a);
    expect(await meldung(rSchreiben("carl", { id: RG, text: "wieder" }, 3))).toBe("22023 Rückgabe ist archiviert");
    expect((await rLesen("bea")).an_mich).toEqual([]);
    const n = await rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-23", text: "Zweite Notiz" });
    expect(n.id).not.toBe(RG);
    const s = await rSchreiben("carl", { id: n.id, schwaerzen: true }, 1);
    expect(s).toMatchObject({ text: null, archiviert: true, version: 2 });
    const row = await eins("select text, korrekturen k from public.tagesbericht_rueckgaben where id = $1", [n.id]);
    expect(row.text).toBeNull();
    expect(JSON.stringify(row.k)).not.toContain("Zweite");
    expect(row.k.at(-1)).toMatchObject({ art: "geschwaerzt", durch: "selbst" });
    RG = (await rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-25", text: "Dritte Notiz" })).id;
    expect(await anzahl("tagesbericht_rueckgaben")).toBe(3);
  });
});

describe("⑤ Auskunft (Art. 15)", () => {
  it("sans donnée : le JSON de 120000 au bit près (dora) ; la titulaire : rien de neuf (ni accusé, ni Rückgabe d'autrui)", async () => {
    expect(await auskunft("dora")).toEqual(auskunftVor.dora);
    const b = await auskunft("bea");
    expect(b).not.toHaveProperty("uebergabe_quittungen");
    expect(b).not.toHaveProperty("rueckgaben");
  });
  it("avec : + uebergabe_quittungen et + rueckgaben (les SIENNES, archivées comprises) ; jamais la fenêtre ni la titulaire", async () => {
    const c = await auskunft("carl");
    expect(c.uebergabe_quittungen.map((x) => [x.uebergabe_id, x.notiz_version, x.funktion])).toEqual([[NOTIZ, 1, "Buchhaltung"], [NOTIZ, 2, "Buchhaltung"]]);
    expect(Object.keys(c.uebergabe_quittungen[0]).sort()).toEqual(["funktion", "funktion_id", "notiz_version", "quittiert_am", "uebergabe_id"]);
    expect(c.rueckgaben.map((x) => [x.text, x.archiviert])).toEqual([["Alles erledigt. Bank hat angerufen.", true], [null, true], ["Dritte Notiz", false]]);
    expect(Object.keys(c.rueckgaben[0]).sort()).toEqual(["archiviert", "erstellt_am", "funktion", "funktion_id", "geaendert_am", "id", "korrekturen", "text", "version"]);
    expect(JSON.stringify(c.rueckgaben) + JSON.stringify(c.uebergabe_quittungen)).not.toMatch(new RegExp(`${K.bea.sub}|${FENSTER}|2026-11-27(?!T)`));   // jour nu seul (correctif de banc yjr3)
    const rest = { ...c };
    delete rest.uebergabe_quittungen;
    delete rest.rueckgaben;
    expect(rest).toEqual(auskunftVor.carl);
  });
});

describe("⑥ purge (Q5) : les deux tables dans la liste fermée", () => {
  it("à blanc : compté ; réel (clé) : accusés AVANT notes, Rückgaben AVANT fenêtres — la purge réussit, tout est effacé", async () => {
    await heute("2030-03-15");   // grenze = 01.01.2027 : la fenêtre de 2026 est échue
    try {
      const blanc = await als("dienst", () => q("select public.tagesbericht_aufbewahrung_purgen() r")).then((r) => r[0].r);
      expect(blanc.vorher).toMatchObject({ tagesbericht_uebergabe_quittungen: 2, tagesbericht_rueckgaben: 3 });
      expect(blanc.faellig).toMatchObject({ tagesbericht_uebergabe_quittungen: 2, tagesbericht_rueckgaben: 3 });
      expect(blanc.geloescht).toMatchObject({ tagesbericht_uebergabe_quittungen: 0, tagesbericht_rueckgaben: 0 });
      expect(await anzahl("tagesbericht_rueckgaben")).toBe(3);
      await schalter({ ...AN, "tagesbericht:aufbewahrung_loeschen": "an" });
      const echt = await als("dienst", () => q("select public.tagesbericht_aufbewahrung_purgen(null, true) r")).then((r) => r[0].r);
      expect(echt.geloescht).toMatchObject({ tagesbericht_uebergabe_quittungen: 2, tagesbericht_rueckgaben: 3, tagesbericht_uebergaben: 1, tagesbericht_fenster: 1 });
      expect(echt.nachher).toMatchObject({ tagesbericht_uebergabe_quittungen: 0, tagesbericht_rueckgaben: 0 });
      expect(await anzahl("tagesbericht_uebergabe_quittungen")).toBe(0);
      expect(await anzahl("tagesbericht_rueckgaben")).toBe(0);
    } finally {
      await heute(HEUTE);
      await schalter(AN);
    }
  });
  it("le texte : le corps de 120000 MOT POUR MOT, plus les seules lignes de ce lot (LOCK, AVANT, dû, DELETE, APRÈS, commentaire)", () => {
    const alt = block(lies(M120), "tagesbericht_aufbewahrung_purgen").split("\n");
    const neu = block(lies(MIG_PFAD), "tagesbericht_aufbewahrung_purgen").split("\n");
    const plus = neu.filter((l) => !alt.includes(l));
    expect(alt.filter((l) => !neu.includes(l))).toHaveLength(1);   // la seule ligne changée : le commentaire de la fonction
    expect(plus.filter((l) => !/tagesbericht_uebergabe_quittungen|tagesbericht_rueckgaben|Konzept-Rest B|join public\.tagesbericht_(uebergaben|fenster) w? ?\w* ?on|where (coalesce|u\.id|w\.id)|or coalesce\(w\.bis, w\.von\) < grenze|and \(coalesce|fenêtre\) et part AVANT|clé étrangère/.test(l))).toEqual([]);
    expect(plus.filter((l) => /^\s*delete from/.test(l))).toEqual([
      "    delete from public.tagesbericht_uebergabe_quittungen uq using public.tagesbericht_uebergaben u, public.tagesbericht_fenster w",
      "    delete from public.tagesbericht_rueckgaben rg using public.tagesbericht_fenster w"]);
  });
  it("l'Auskunft : le corps de 120000 MOT POUR MOT, plus les seules lignes des deux sections", () => {
    const alt = block(lies(M120), "tagesbericht_auskunft").split("\n");
    const neu = block(lies(MIG_PFAD), "tagesbericht_auskunft").split("\n");
    expect(alt.filter((l) => !neu.includes(l))).toEqual([]);
    const plus = neu.filter((l) => !alt.includes(l));
    expect(plus.join("\n")).toMatch(/uebergabe_quittungen/);
    expect(plus.join("\n")).not.toMatch(/fenster|insert|update|delete/i);
  });
});

describe("⑦ aller → retour → re-aller", () => {
  it("les blocs de l'inverse sont ceux du fichier 120000, à l'octet (cmp)", () => {
    const inv = lies(INVERSE);
    expect(block(inv, "tagesbericht_auskunft")).toBe(block(lies(M120), "tagesbericht_auskunft"));
    expect(block(inv, "tagesbericht_aufbewahrung_purgen")).toBe(block(lies(M120), "tagesbericht_aufbewahrung_purgen"));
    const ohneBloecke = inv.replace(block(inv, "tagesbericht_auskunft"), "").replace(block(inv, "tagesbericht_aufbewahrung_purgen"), "");
    expect(ohneBloecke).not.toMatch(/drop table|delete from|truncate|update public|insert into/i);
    expect(ohneBloecke.match(/^drop function if exists public\.tagesbericht_\w+\(/gm)).toHaveLength(NEU.length);
  });
  it("retour : fonctions neuves parties, Auskunft et purge = corps de 120000 (md5 + ACL), tables et lignes gardées ; re-aller : tout se relit", async () => {
    // le monde purgé plus haut : une fenêtre, une note, un accusé, une Rückgabe de nouveau
    await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, '2026-11-23', '2026-11-27', 'selbst')`,
      [uid(31), K.bea.sub]);
    const n = (await notizSchreiben("bea", { fenster_id: uid(31), funktion_id: "buch", text: "Neu" })).id;
    await quittieren("carl", n);
    await rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-23", text: "Zurück" });
    const vor = { q: await quittungen("bea"), r: await rLesen("bea") };
    await db.exec(ohneSupabaseExtension(lies(INVERSE)));
    for (const s of NEU) expect((await eins("select to_regprocedure($1) p", [`public.${s}`])).p, s).toBeNull();
    expect(await prosrcMd5("public.tagesbericht_auskunft(int)")).toEqual(vorProsrc.auskunft);
    expect(await prosrcMd5("public.tagesbericht_aufbewahrung_purgen(date,boolean)")).toEqual(vorProsrc.purgen);
    expect(await anzahl("tagesbericht_uebergabe_quittungen")).toBe(1);
    expect(await anzahl("tagesbericht_rueckgaben")).toBe(1);
    expect(await auskunft("carl")).not.toHaveProperty("rueckgaben");
    await spielen(db, MIG);
    expect(await quittungen("bea")).toEqual(vor.q);
    expect(await rLesen("bea")).toEqual(vor.r);
    expect((await auskunft("carl")).rueckgaben).toHaveLength(1);
  });
});

describe("⑧ règles de la maison", () => {
  it("aucune fonction neuve ne contient le code de sérialisation ; la migration non plus ; PT409 seulement", async () => {
    for (const s of NEU) {
      const src = (await eins("select prosrc from pg_proc where oid = to_regprocedure($1)", [`public.${s}`])).prosrc;
      expect(src, s).not.toContain("40001");
    }
    expect(lies(MIG_PFAD)).not.toContain("40001");
    expect(lies(MIG_PFAD)).toContain("errcode = 'PT409'");
  });
  it("droits : RPC = authenticated + service_role (jamais anon ni public) ; internes = service_role seul ; SECURITY DEFINER + search_path ''", async () => {
    const rows = await q(`select p.oid::regprocedure::text sig, p.prosecdef d, p.proconfig c,
      has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth,
      has_function_privilege('service_role', p.oid, 'execute') dienst
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
       and p.proname ~ '^tagesbericht_(uebergabe_quittung|uebergabe_quittieren|rueckgabe)'`);
    expect(rows).toHaveLength(NEU.length);
    for (const r of rows) {
      const istRpc = RPC.includes(r.sig.replace(/^public\./, "").replace(/, /g, ","));
      expect(r.anon, r.sig).toBe(false);
      expect(r.auth, r.sig).toBe(istRpc);
      expect(r.dienst, r.sig).toBe(true);
      expect(r.c, r.sig).toEqual(["search_path=\"\""]);
      expect(r.d, r.sig).toBe(true);
    }
  });
  it("RLS activée, aucune policy, rien pour anon / authenticated, ni DELETE pour service_role ; ni event_log ni app_state ; aucune table de paie", async () => {
    for (const t of ["tagesbericht_uebergabe_quittungen", "tagesbericht_rueckgaben"]) {
      const r = await eins(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = $1) pol,
        has_table_privilege('anon', c.oid, 'select') anon, has_table_privilege('authenticated', c.oid, 'select') auth,
        has_table_privilege('service_role', c.oid, 'delete') del
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, pol: 0, anon: false, auth: false, del: false });
      expect((await eins("select klasse from public.tabellen_klassen where tabelle = $1", [t])).klasse).toBe("betrieb");
    }
    const vor = await zaehler();
    await quittungen("carl");
    await rLesen("carl");
    await rSchreiben("carl", { funktion_id: "buch", tag: "2026-11-24", text: "Noch etwas" }, 1);
    expect(await zaehler()).toEqual(vor);
    const t = lies(MIG_PFAD).replace(/--[^\n]*/g, "");
    expect(t).not.toMatch(/\b(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)\w*\b/i);
    const neu = lies(MIG_PFAD).split("-- ⑥ ---")[0].replace(/--[^\n]*/g, "");
    expect(neu).not.toMatch(/insert into public\.(event_log|app_state)|update public\.app_state|delete from/);
  });
});
