// ============================================================
//  MESURE (Z1, 13.12.2026) — les migrations 2026121363xxxx sur l'arbre ENTIER (PGlite). Clé zwilling:messung_alles_1213.
//   ① les fichiers : additifs (aucun DELETE/DROP/ALTER d'une table existante), seules des fonctions NEUVES, tables neuves
//      avec RLS et ligne tabellen_klassen, inverses sans effacement
//   ② clé AUS (absente, « aus ») : lecture et geste refusés (55000), rien écrit ; aucune fonction existante redéfinie ; ⑪ ligne 30 : sous-étapes du LN par Schicht
//   ③ droits : non connecté, Mitarbeiter, compte sans profil, compte désactivé → 42501 ; un compte ne reçoit QUE les
//      mesures de son profil PRINCIPAL (un secondaire « lohn » ne voit rien du Lohn) ; les fonctions d'objectif ne
//      s'appellent pas directement
//   ④ chaque objectif mesuré sur des données inventées : les cas attendus, au chiffre près, sans nom ni montant
//   ⑤ donnée vide → basis 0 (l'écran dit « Noch keine Messung seit … ») ; « seit » posé une fois
//   ⑥ les gestes : profil principal seul, puis le cas se ferme ; inverses
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
export const MIGS = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => /^2026121363\d{4}_zwilling_messung_/.test(f)).sort();
const KEY = "zwilling:messung_alles_1213";
const hat = (n) => MIGS.some((f) => f.includes(`_zwilling_messung_${n}.sql`));   // un objectif = sa migration (un commit par objectif)
const NAMEN_VERBOTEN = /Anna|Arndt|Bernd|Baum|Hergang|Knie|Betrag|1234|Grippe/;

const berlin = (d = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d);
const HEUTE = berlin();
const tag = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const vor = (n) => new Date(Date.now() - n * 86400000).toISOString();

const EXTRA = {
  verwlohn: { sub: "00000000-0000-4000-8000-000063000001", drole: "verwaltung", droles: ["verwaltung", "lohn"] },
};
const sub = (k) => (EXTRA[k] ? EXTRA[k].sub : KONTEN[k].sub);

let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    if (k !== "anon") await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
    await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const kv = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(v)]);
const lesen = (k) => als(k, "select public.zwilling_messung_lesen() r");

const FUNKTIONEN_VORHER = async () => (await q(`select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as f, md5(pg_get_functiondef(p.oid)) as h
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`)).map((r) => `${r.f}:${r.h}`);
let VORHER;

beforeAll(async () => {
  W = await weltAufbauen({ ohne: MIGS });
  for (const [n, k] of Object.entries(EXTRA)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${n}@mess.test`]);
    await q("insert into public.profiles (id, email, role, drole, droles, name, aktiv) values ($1, $2, 'disposition', $3, $4, $5, true)", [k.sub, `${n}@mess.test`, k.drole, k.droles, `Konto ${n}`]);
  }
  VORHER = await FUNKTIONEN_VORHER();
  for (const f of MIGS) await W.exec(lies(`supabase/migrations/${f}`));
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① les fichiers", () => {
  it("migrations additives ; seules des fonctions neuves ; inverses sans effacement", async () => {
    expect(MIGS[0]).toBe("20261213630000_zwilling_messung_alles.sql");
    for (const f of MIGS) {
      const code = lies(`supabase/migrations/${f}`).split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
      expect(code, f).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b|\balter table (?!public\.(zwilling_messung_(beginn|geste)|zwilling_fakt_stunden|zwilling_anker_entscheid) enable row level security)/i);
      const inv = lies(`supabase/rollback/${f.replace(".sql", "_inverse.sql")}`).split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
      expect(inv, f).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b/i);
    }
    const nachher = await FUNKTIONEN_VORHER();
    const alt = new Set(VORHER);
    const vorNamen = new Set(VORHER.map((x) => x.split(":")[0]));
    const geaendert = nachher.filter((x) => !alt.has(x)).map((x) => x.split(":")[0]).filter((f) => vorNamen.has(f));
    expect(geaendert).toEqual([]);   // aucune fonction existante redéfinie ; ⑪ ligne 30 : sous-étapes du LN par Schicht
  });
  it("tables neuves : RLS, aucun droit direct, ligne tabellen_klassen", async () => {
    for (const t of ["zwilling_messung_beginn", "zwilling_messung_geste", ...(hat("fakt_stunden") ? ["zwilling_fakt_stunden"] : []), ...(hat("anker_entscheid") ? ["zwilling_anker_entscheid"] : [])]) {
      expect((await q("select relrowsecurity r from pg_class where oid = $1::regclass", [`public.${t}`]))[0].r).toBe(true);
      expect((await q("select count(*)::int r from public.tabellen_klassen where tabelle = $1", [t]))[0].r).toBe(1);
      expect(await als("chefin", `select count(*)::int r from public.${t}`)).toBe("42501");
    }
  });
});

describe("② clé AUS", () => {
  it("absente puis « aus » : lecture et geste refusés (55000), rien écrit", async () => {
    await ohne(KEY);
    expect(await lesen("lohn")).toBe("55000");
    expect(await als("statistiker", "select public.zwilling_messung_geste_setzen('wirtschaft_geprueft', 'p1') r")).toBe("55000");
    await schalter({ [KEY]: "aus" });
    expect(await lesen("master")).toBe("55000");
    expect((await q("select count(*)::int r from public.zwilling_messung_beginn"))[0].r).toBe(0);
    expect((await q("select count(*)::int r from public.zwilling_messung_geste"))[0].r).toBe(0);
  });
});

describe("③ droits", () => {
  it("anon, Mitarbeiter, sans profil, désactivé : 42501 ; fonctions d'objectif non appelables", async () => {
    await schalter({ [KEY]: "an" });
    for (const k of ["anon", "ma", "ohne", "inaktiv"]) expect(await lesen(k), k).toBe(k === "anon" ? "42501" : "42501");
    expect(await als("lohn", "select public.zwilling_messung_q_au_3t('lohn') r")).toBe("42501");
    expect(await als("master", "select public.zwilling_messung_kv('state:antraege') r")).toBe("42501");
  });
  it("profil principal seulement : verwaltung (+ lohn en secondaire) ne reçoit que « unfall »", async () => {
    await kv("state:antraege", []);
    const r = await lesen("verwlohn");
    expect(r.profil).toBe("verwaltung");
    expect(Object.keys(r.quellen)).toEqual(hat("unfall_verwaltung") ? ["unfall"] : []);
  });
  it("le Träger résolu, jamais le drole seul (revue HF2) : lesen(profil) jugé par zwilling_verteil_profile", async () => {
    const FIX = "fix:nur_hauptprofil_1213";
    // clé fix AUS : les profils d'hier du compte (drole + droles) — verwlohn lit « lohn »
    expect((await als("verwlohn", "select public.zwilling_messung_lesen('lohn') r")).profil).toBe("lohn");
    expect(await als("verwlohn", "select public.zwilling_messung_lesen('fuhrpark') r")).toBe("42501");
    // clé fix AN : lohn a son titulaire principal, verwlohn n'en est plus le Träger
    await schalter({ [FIX]: "an" });
    expect(await als("verwlohn", "select public.zwilling_messung_lesen('lohn') r")).toBe("42501");
    // le Träger choisi par la propriétaire : un compte Material reçoit la mesure du Fuhrpark, le titulaire principal non
    await q("insert into public.zwilling_profil_traeger (profil, konto) values ('fuhrpark', $1)", [KONTEN.material.sub]);
    expect((await als("material", "select public.zwilling_messung_lesen('fuhrpark') r")).profil).toBe("fuhrpark");
    expect(await als("fuhrpark", "select public.zwilling_messung_lesen('fuhrpark') r")).toBe("42501");
    expect((await lesen("material")).profil).toBe("material");   // sans argument : son profil principal
    await q("update public.zwilling_profil_traeger set entfernt_am = now() where profil = 'fuhrpark'");
    await ohne(FIX);
  });
  it("un profil sans objectif mesuré ici (lnb) : aucune source", async () => {
    expect((await lesen("lnb")).quellen).toEqual({});
  });
});

describe("④ chaque objectif", () => {
  beforeAll(async () => {
    await schalter({ [KEY]: "an" });
    // 254
    await q("insert into public.client_fehler_zaehler (tag, ziel, sqlstate, n) values ($1, 'rpc:a', '23514', 3), ($2, 'rpc:b', '42501', 1), ($3, 'rpc:c', '22023', 1), ($4, 'rpc:c', '22023', 1), ($5, 'rpc:d', '23514', 9)",
      [tag(0), tag(-1), tag(-2), tag(-3), tag(-10)]);
    // 268
    await kv("state:antraege", [
      { id: "k1", typ: "krank", status: "genehmigt", von: tag(-5), bis: tag(2), name: "Anna Arndt", grund: "Grippe" },
      { id: "k2", typ: "krank", status: "genehmigt", von: tag(-6), bis: tag(-1), fileId: "f-1" },
      { id: "k3", typ: "krank", status: "genehmigt", von: tag(-1), bis: tag(3) },
      { id: "k4", typ: "krank", status: "beantragt", von: tag(-9), bis: tag(-2) },
      { id: "k5", typ: "urlaub", status: "genehmigt", von: tag(-9), bis: tag(-2) },
      { id: "k6", typ: "krank", status: "genehmigt", von: tag(-60), bis: tag(-50) },
      { id: "k7", typ: "krank", status: "genehmigt", von: tag(-4), bis: tag(-4), auVorhanden: true, deletedAt: "2026-01-01" },
    ]);
    // 299 / 276
    await kv("state:fuhrpark", { fahrzeuge: [], ereignisse: [
      { id: "e1", typ: "panne", schadenArt: "unfall", panneStatus: "gemeldet", createdAt: vor(3), beschreibung: "Knie" },
      { id: "e2", typ: "panne", panneStatus: "erledigt", createdAt: vor(9) },
      { id: "e3", typ: "unfall", datum: tag(-40), beschreibung: "Parkschaden" },
    ] });
    await q(`insert into public.arbeitsunfaelle (id, profil, ma_id, ma_name, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig, gemeldet_am, bearbeitet_am, archiviert_am)
      values ('00000000-0000-4000-8000-0000630000a1', $1, 'anna-a', 'Anna Arndt', now(), 'B1', 'Hergang lang', 'Knie', true, true, now() - interval '2 days', null, null),
             ('00000000-0000-4000-8000-0000630000a2', $1, 'bernd-b', 'Bernd Baum', now(), 'B1', 'Hergang', 'Hand', false, false, now() - interval '5 days', now(), null),
             ('00000000-0000-4000-8000-0000630000a3', $1, 'bernd-b', 'Bernd Baum', now(), 'B1', 'Hergang', 'Hand', false, false, now() - interval '50 days', null, now())`, [KONTEN.ma.sub]);
    // 324
    await kv("state:nichtkonformitaeten", [
      { id: "NK-1", herkunft: { art: "ereignis", ref: "arbeitsunfall:00000000-0000-4000-8000-0000630000a1" }, bewertung: null, abschluss: null, erfasstAm: vor(4) },
      { id: "NK-2", herkunft: { art: "ereignis", ref: "arbeitsunfall:x2" }, bewertung: { stufe: "mittel" }, abschluss: null, erfasstAm: vor(8) },
      { id: "NK-3", herkunft: { art: "audit", ref: "audit:1" }, bewertung: null, abschluss: null, erfasstAm: vor(1) },
    ]);
    // 305
    await kv("state:material", { bewegungen: [], miete: [
      { id: "m1", bezeichnung: "Bauzaun 20 m", beginn: tag(-20), rueckgabeGeplant: tag(-2), preis: 1234 },
      { id: "m2", bezeichnung: "Rüttler", beginn: tag(-20), rueckgabeGeplant: tag(-2), rueckgabeIst: tag(-3) },
      { id: "m3", bezeichnung: "Kran", beginn: tag(-20), rueckgabeGeplant: tag(5) },
      { id: "m4", bezeichnung: "Alt", beginn: tag(-90), rueckgabeGeplant: tag(-60), archiv: { art: "storniert" } },
    ] });
    // 311
    await kv("state:unterkunft", { unterkuenfte: [
      { id: "u1", name: "Haus Nord", belegungen: [{ von: tag(-28), bis: tag(-15), name: "Anna Arndt" }] },
      { id: "u2", name: "Haus Süd", belegungen: [{ von: tag(-40), bis: "", name: "Bernd Baum" }] },
    ] });
    await kv("state:unterkunft_vertraege", { vertraege: [
      { id: "v1", unterkunftId: "u1", von: tag(-60), bis: "", status: "Aktiv", betrag: 1234 },
      { id: "v2", unterkunftId: "u2", von: tag(-60), bis: "", status: "Aktiv" },
      { id: "v3", unterkunftId: "u1", von: tag(-60), bis: "", status: "Storniert" },
    ] });
    // 310
    await q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, objekt_art, objekt_ref, titel, frist, inhaber, erste_am, letzte_am)
      values ('ereignis:planaenderung:aa', 'ereignis', 'planaenderung', 'planaenderung', 'projekt', 'aa', 'Planänderung · KW 50', $1, '{unterkunft}', now() - interval '3 days', now() - interval '3 days'),
             ('ereignis:planaenderung:bb', 'ereignis', 'planaenderung', 'planaenderung', 'projekt', 'bb', 'Planänderung · KW 51', $1, '{unterkunft}', now() - interval '1 day', now() - interval '1 day'),
             ('ereignis:planaenderung:cc', 'ereignis', 'planaenderung', 'planaenderung', 'projekt', 'cc', 'Planänderung · KW 40', $1, '{unterkunft}', now() - interval '60 days', now() - interval '60 days')`, [tag(1)]);
    // 315
    await kv("state:fahrgemeinschaften", { fahrgemeinschaften: [
      { id: "g1", datum: tag(1), status: "Bestätigt", fahrer: { maId: "f1", name: "Fahrer" }, mitfahrer: [{ maId: "anna-a", name: "Anna Arndt" }, { maId: "bernd-b", name: "Bernd Baum" }, { name: "Carla Cord" }],
        empfangen: { "bernd-b": vor(0.1) }, absagen: { "carla cord": { grund: "krank" } } },
      { id: "g2", datum: tag(5), status: "Bestätigt", fahrer: { maId: "f1" }, mitfahrer: [{ maId: "anna-a" }] },
      { id: "g3", datum: tag(0), status: "Abgelehnt", fahrer: { maId: "f1" }, mitfahrer: [{ maId: "anna-a" }] },
    ] });
    // 327
    await kv("state:projekte", [{ id: "p1", titel: "A7 Nord" }, { id: "p2", titel: "B3 Süd" }, { id: "p3", titel: "Alt", archiviert: true }]);
    // 241
    await kv("state:sonstige_antraege", { antraege: [
      { id: "s1", typ: "vorschuss", status: "offen", createdAt: vor(4), betrag: 1234, name: "Anna Arndt" },
      { id: "s2", typ: "vorschuss", status: "genehmigt", createdAt: vor(9) },
      { id: "s3", typ: "sonderfall", status: "offen", createdAt: vor(1) },
    ] });
  });

  it.runIf(hat("diagnose"))("254 Admin : même erreur ≥ 2× en 7 jours (rpc:a 3×, rpc:c 2× ; rpc:b 1×, rpc:d hors fenêtre)", async () => {
    const r = await lesen("master");
    expect(r.profil).toBe("master");
    expect(r.quellen.diagnose.basis).toBe(5);
    expect(r.quellen.diagnose.faelle.map((f) => f.text)).toEqual(["Wiederholter Fehler: 3× in 7 Tagen", "Wiederholter Fehler: 2× in 7 Tagen"]);
    expect(J(r)).not.toMatch(/rpc:/);
    expect(r.quellen.diagnose.seit).toBe(HEUTE);
  });
  it.runIf(hat("au"))("268 Lohn : un seul cas (k1 : 5 jours sans AU) ; faits d'absence 28 jours ; rien de personnel", async () => {
    const r = (await lesen("lohn")).quellen;
    expect(r.au_3t.faelle).toHaveLength(1);
    expect(r.au_3t.faelle[0].text).toBe("Abwesenheit ohne AU-Bescheinigung seit 5 Tagen");
    expect(r.au_3t.basis).toBe(4);   // k1, k2, k3, k6 (k4 beantragt, k5 Urlaub, k7 gelöscht)
    expect(r.au_3t.fakten).toEqual({ abwesenheiten_28t: 3, tage_28t: 6 + 6 + 2 });
    expect(J(r)).not.toMatch(NAMEN_VERBOTEN);
    expect(J(r)).not.toMatch(/"k1"/);
  });
  it.runIf(hat("vorschuss"))("241 Lohn et GF : Vorschuss en attente (statut, date ; jamais le montant)", async () => {
    const l = (await lesen("lohn")).quellen.vorschuss;
    const c = (await lesen("chefin")).quellen.vorschuss;
    expect(l).toEqual(c);
    expect(l.basis).toBe(2);
    expect(l.faelle).toHaveLength(1);
    expect(J(l)).not.toMatch(NAMEN_VERBOTEN);
  });
  it.runIf(hat("schaden"))("299 / 300 Fuhrpark : Schaden e1 ouvert + Arbeitsunfall a1 non bearbeitet ; rien du registre", async () => {
    const r = (await lesen("fuhrpark")).quellen.schaden;
    expect(r.basis).toBe(2 + 2);
    expect(r.faelle.map((f) => f.text).sort()).toEqual(["Arbeitsunfall noch nicht als bearbeitet markiert", "Schaden gemeldet, noch nicht erledigt"]);
    expect(J(r)).not.toMatch(NAMEN_VERBOTEN);
  });
  it.runIf(hat("unfall_verwaltung") && hat("unfall_qm"))("276 Verwaltung : a1 non bearbeitet ; 324 QM : NK-1 sans bewertung", async () => {
    const v = (await lesen("verwaltung")).quellen.unfall;
    expect([v.basis, v.faelle.length]).toEqual([2, 1]);
    const m = (await lesen("qm")).quellen.unfall_ursache;
    expect([m.basis, m.faelle.length]).toEqual([2, 1]);
    expect(J(v) + J(m)).not.toMatch(NAMEN_VERBOTEN);
  });
  it.runIf(hat("miete"))("305 Material : m1 en retard de 2 jours (m2 rendu, m3 futur, m4 archivé) ; aucun prix", async () => {
    const r = (await lesen("material")).quellen.miete;
    expect(r.basis).toBe(3);
    expect(r.faelle.map((f) => f.text)).toEqual(["Mietmaterial seit 2 Tagen überfällig · Bauzaun 20 m"]);
    expect(J(r)).not.toMatch(/1234/);
  });
  it.runIf(hat("unterkunft_leer"))("311 Unterkunft : Haus Nord payé sans occupant depuis la fin de sa Belegung (14 nuits) ; Haus Süd occupé", async () => {
    const r = (await lesen("unterkunft")).quellen.leer;
    expect(r.basis).toBe(2);
    const naechte = r.faelle.reduce((s, f) => s + Number(/: (\d+) N/.exec(f.text)[1]), 0);
    expect(naechte).toBe(14);
    expect(r.faelle.every((f) => f.text.startsWith("Haus Nord · KW "))).toBe(true);
    expect(J(r)).not.toMatch(NAMEN_VERBOTEN);
  });
  it.runIf(hat("unterkunft_anpassung"))("310 Unterkunft : deux Planänderungen récentes sans geste (cc trop vieille)", async () => {
    const r = (await lesen("unterkunft")).quellen.anpassung;
    expect(r.basis).toBe(3);
    expect(r.faelle.map((f) => f.ref)).toEqual(["ereignis:planaenderung:aa", "ereignis:planaenderung:bb"]);
    expect(r.faelle.every((f) => f.geste === "belegung_angepasst")).toBe(true);
  });
  it.runIf(hat("fahrt_person"))("315 Fahrgemeinschaft : demain, Anna sans « Ich komme », Carla absagt ; g2 trop loin, g3 abgelehnt ; sans nom", async () => {
    const r = (await lesen("fahrgemeinschaft")).quellen.fahrt_person;
    expect(r.basis).toBe(4);
    expect(r.faelle.map((f) => f.text).sort()).toEqual(["Mitfahrt abgesagt — Fahrt fehlt", "Mitfahrt ohne „Ich komme“"]);
    expect(J(r)).not.toMatch(/Anna|Carla|anna-a/);
  });
  it.runIf(hat("wirtschaft"))("327 Statistiker : deux chantiers actifs, jamais vérifiés", async () => {
    const r = (await lesen("statistiker")).quellen.wirtschaft;
    expect(r.basis).toBe(2);
    expect(r.faelle.map((f) => [f.ref, f.seit, f.text])).toEqual([["p1", null, "A7 Nord · noch nie geprüft"], ["p2", null, "B3 Süd · noch nie geprüft"]]);
  });
});

describe("④b ligne 124 — Notation : des points proposés depuis les faits", () => {
  const FUEL = { anfragen: [
      { id: "a1", maId: "ma-anna", name: "Anna Arndt", schichtInfo: { datum: tag(-10) } },
      { id: "a2", maId: "ma-bernd", name: "Bernd Baum", schichtInfo: { datum: tag(-10) } },
      { id: "a3", maId: "ma-anna", name: "Anna Arndt", schichtInfo: { datum: tag(-3) } },
      { id: "a4", maId: "ma-anna", name: "Anna Arndt", schichtInfo: { datum: tag(-10) }, belegVerlust: { am: tag(-2) } },
      { id: "a5", maId: "ma-anna", name: "Anna Arndt", schichtInfo: { datum: tag(-10) } },
      { id: "a6", maId: "ma-anna", name: "Anna Arndt", betragFreigegeben: 0, schichtInfo: { datum: tag(-10) } },
    ],
    transaktionen: [
      { id: "t1", anfrageId: "a1", betrag: 40, gesendetAm: vor(9) },
      { id: "t2", anfrageId: "a2", betrag: 40, gesendetAm: vor(9) },
      { id: "t3", anfrageId: "a3", betrag: 40, gesendetAm: vor(3) },
      { id: "t4", anfrageId: "a4", betrag: 40, gesendetAm: vor(9) },
      { id: "t5", anfrageId: "a5", betrag: 40, gesendetAm: vor(9) },
      { id: "t6", anfrageId: "a6", betrag: 0, gesendetAm: vor(9) },
    ],
    belege: [{ id: "b2", transaktionId: "t2", status: "eingereicht" }, { id: "b5", transaktionId: "t5", status: "fehlt" }],
    rueckzahlungen: [] };
  it.runIf(hat("notenpunkte"))("Tankbeleg fehlt ≥ 7 jours (a1, a5) compté « noch nicht in der Notation » ; Beleg là, trop récent, Belegverlust, 0 € : rien ; rien écrit ni proposé", async () => {
    await schalter({ [KEY]: "an" });
    await kv("state:fuelreq", FUEL);
    await kv("state:notation", { bewertungEreignisse: [], stellungnahmen: [], regeln: { deltas: { tankbeleg_fehlt: -3 } },
      notenVorschlaege: [{ id: "v1", quelle: "puenktlichkeit", status: "vorgeschlagen", createdAt: vor(3) }, { id: "v2", status: "angenommen" }] });
    const vorher = (await q("select value r from public.app_state where key = 'state:notation'"))[0].r;
    const r = (await lesen("einsatzleiter")).quellen.notenpunkte;
    expect(r.faelle.map((f) => f.ref)).toEqual(["tb:a1", "tb:a5", `pv:${r.faelle[2].ref.slice(3)}`]);
    expect(r.faelle.find((f) => f.ref === "tb:a1").text).toBe("Anna Arndt: Tankbeleg fehlt seit 9 Tagen · noch nicht in der Notation");
    expect(r.faelle[2].text).toBe("Pünktlichkeit: Vorschlag offen (in der Notation entscheiden)");
    expect(r.faelle.every((f) => f.geste === "notation" && !f.vorschlag)).toBe(true);   // la mesure ne propose ni ne pose
    expect(J(r)).not.toMatch(/"betrag"|€|Euro|Punkte|delta/);
    expect((await q("select value r from public.app_state where key = 'state:notation'"))[0].r).toBe(vorher);
    expect(J((await lesen("chefin")).quellen.notenpunkte)).toBe(J(r));
  });
  it.runIf(hat("notenpunkte_eine_quelle"))("une seule source (t2 propose, la mesure compte) : un même fait n'est JAMAIS compté deux fois", async () => {
    const AM = vor(4);
    const nv = (status, extra = {}) => ({ id: "f1", mitarbeiterId: "ma-anna", quelle: "tankbeleg_fehlt", refTabelle: "fuelreq", refId: "a1", status, createdAt: AM, ...extra });
    // proposé par le bloc de la Notation, en attente : compté une fois (②), plus en ①
    await kv("state:notation", { bewertungEreignisse: [], notenVorschlaege: [nv("vorgeschlagen"), { id: "d1", quelle: "dokument_verspaetung", refTabelle: "ma_dokumente", refId: "doc1", status: "vorgeschlagen", createdAt: vor(1) }] });
    let f = (await lesen("einsatzleiter")).quellen.notenpunkte.faelle;
    expect(f.map((x) => x.text)).toEqual(["Anna Arndt: Tankbeleg fehlt seit 9 Tagen · noch nicht in der Notation",
      "Tankbeleg fehlt: Vorschlag offen (in der Notation entscheiden)", "Nachweis abgelaufen: Vorschlag offen (in der Notation entscheiden)"]);
    expect(f.filter((x) => x.ref === "tb:a1")).toEqual([]);
    expect(f.filter((x) => /Tankbeleg/.test(x.text))).toHaveLength(2);   // a5 (pas encore proposé) + a1 (proposé) : deux faits, chacun une fois
    expect(f.find((x) => /Vorschlag offen/.test(x.text)).seit).toBe(AM);
    // décidé dans la Notation : ni ① ni ②
    for (const st of ["angenommen", "abgelehnt"]) {
      await kv("state:notation", { bewertungEreignisse: st === "angenommen" ? [{ id: "e1", quelle: "tankbeleg_fehlt", refId: "a1", delta: -2 }] : [], notenVorschlaege: [nv(st)] });
      expect((await lesen("einsatzleiter")).quellen.notenpunkte.faelle.map((x) => x.ref)).toEqual(["tb:a5"]);
    }
    // point posé mais proposition restée « vorgeschlagen » (course) : pas compté
    await kv("state:notation", { bewertungEreignisse: [{ id: "e1", quelle: "tankbeleg_fehlt", refId: "a1", delta: -2 }], notenVorschlaege: [nv("vorgeschlagen")] });
    expect((await lesen("einsatzleiter")).quellen.notenpunkte.faelle.map((x) => x.ref)).toEqual(["tb:a5"]);
    // inverse : le corps de 630950
    await W.exec(lies("supabase/rollback/20261213631200_zwilling_messung_notenpunkte_eine_quelle_inverse.sql"));
    expect((await lesen("einsatzleiter")).quellen.notenpunkte.faelle.some((x) => x.vorschlag)).toBe(true);
    await W.exec(lies("supabase/migrations/20261213631200_zwilling_messung_notenpunkte_eine_quelle.sql"));
  });
  it.runIf(hat("notenpunkte"))("source désactivée → aucun point ; point posé ou refusé → le fait se tait ; droits", async () => {
    await kv("state:notation", { bewertungEreignisse: [], regeln: { aktiv: { tankbeleg_fehlt: false } }, notenVorschlaege: [] });
    expect((await lesen("einsatzleiter")).quellen.notenpunkte.faelle).toEqual([]);
    await kv("state:notation", { bewertungEreignisse: [{ id: "e1", quelle: "tankbeleg_fehlt", refId: "a1", delta: -2 }], notenVorschlaege: [] });
    expect((await lesen("einsatzleiter")).quellen.notenpunkte.faelle.map((f) => f.ref)).toEqual(["tb:a5"]);
    expect(await als("lnb", "select public.zwilling_messung_geste_setzen('notenpunkt_abgelehnt', 'tb:a5') r")).toBe("42501");
    expect((await als("einsatzleiter", "select public.zwilling_messung_geste_setzen('notenpunkt_abgelehnt', 'tb:a5') r")).ok).toBe(true);
    expect((await lesen("einsatzleiter")).quellen.notenpunkte.faelle).toEqual([]);
    expect((await q("select profil r from public.zwilling_messung_geste where art = 'notenpunkt_abgelehnt'"))[0].r).toBe("einsatzleiter");
    expect(await als("lnb", "select public.zwilling_messung_lesen('einsatzleiter') r")).toBe("42501");
  });
});

describe("⑤ donnée vide et « seit »", () => {
  it.runIf(hat("miete"))("magasin vide → basis 0 ; illisible → la source manque (jamais un zéro)", async () => {
    await kv("state:material", { miete: [] });
    const r = (await lesen("material")).quellen.miete;
    expect([r.basis, r.faelle.length]).toEqual([0, 0]);
    await q("update public.app_state set value = 'kaputt{' where key = 'state:material'");
    expect((await lesen("material")).quellen).toEqual({});
  });
  it.runIf(hat("diagnose"))("« seit » posé une fois, jamais avancé", async () => {
    await q("update public.zwilling_messung_beginn set seit = '2026-12-01T08:00:00Z' where quelle = 'diagnose'");
    expect((await lesen("master")).quellen.diagnose.seit).toBe("2026-12-01");
  });
});

describe("⑦ 76 — heures en jeu stockées au serveur", () => {
  const setzen = (k, m) => als(k, "select public.zwilling_messung_stunden_setzen($1::jsonb) r", [J(m)]);
  it.runIf(hat("fakt_stunden"))("dépôt par le Träger du fait seulement ; un fait invisible est ignoré ; valeurs refusées", async () => {
    expect(await setzen("unterkunft", [{ id: "ereignis:planaenderung:aa", h: 12.54, schichten: 2 }, { id: "ereignis:planaenderung:bb", h: 4 }, { id: "gibt:es:nicht", h: 3 }])).toEqual({ gespeichert: 2 });
    expect(await setzen("statistiker", [{ id: "ereignis:planaenderung:aa", h: 99 }])).toEqual({ gespeichert: 0 });
    expect(await setzen("ma", [{ id: "ereignis:planaenderung:aa", h: 99 }])).toBe("42501");
    expect(await setzen("anon", [])).toBe("42501");
    expect(await setzen("unterkunft", [{ id: "ereignis:planaenderung:aa", h: -1 }])).toBe("22023");
    expect(await setzen("unterkunft", [{ id: "ereignis:planaenderung:aa", h: "12" }])).toBe("22023");
    expect(await setzen("unterkunft", Array.from({ length: 201 }, () => ({ id: "ereignis:planaenderung:aa", h: 1 })))).toBe("22023");
    expect((await q("select h::text, schichten from public.zwilling_fakt_stunden order by fakt_id"))).toEqual([{ h: "12.5", schichten: 2 }, { h: "4.0", schichten: null }]);
  });
  it.runIf(hat("fakt_stunden"))("somme serveur : connues sommées, inconnues comptées à part (jamais zéro), meilleure action ; droits ; AUS", async () => {
    const r = await als("unterkunft", "select public.zwilling_messung_im_spiel('unterkunft') r");
    expect([Number(r.summe), r.gemessen, r.unbekannt, Number(r.beste.h), r.beste.titel]).toEqual([16.5, 2, 1, 12.5, "Planänderung · KW 50"]);
    expect(r.stand).toBeTruthy();
    expect(r.quelle).toMatch(/Wochenplan/);
    expect(await als("lohn", "select public.zwilling_messung_im_spiel('unterkunft') r")).toBe("42501");
    expect(await als("ma", "select public.zwilling_messung_im_spiel('unterkunft') r")).toBe("42501");
    expect(await als("unterkunft", "select count(*)::int r from public.zwilling_fakt_stunden")).toBe("42501");
    const leer = await als("statistiker", "select public.zwilling_messung_im_spiel('statistiker') r");
    expect([leer.summe, leer.gemessen, leer.unbekannt, leer.beste]).toEqual([null, 0, 0, null]);
    await ohne(KEY);
    expect(await setzen("unterkunft", [{ id: "ereignis:planaenderung:aa", h: 1 }])).toBe("55000");
    expect(await als("unterkunft", "select public.zwilling_messung_im_spiel('unterkunft') r")).toBe("42501");
    await schalter({ [KEY]: "an" });
    expect(Number((await q("select h from public.zwilling_fakt_stunden where fakt_id = 'ereignis:planaenderung:aa'"))[0].h)).toBe(12.5);
  });
  it.runIf(hat("fakt_stunden"))("inverse : droits retirés, lignes gardées", async () => {
    const n = (await q("select count(*)::int r from public.zwilling_fakt_stunden"))[0].r;
    const inv = lies("supabase/rollback/20261213631000_zwilling_messung_fakt_stunden_inverse.sql");
    await W.exec(inv);
    expect(await setzen("unterkunft", [])).toBe("42501");
    expect(await als("unterkunft", "select public.zwilling_messung_im_spiel('unterkunft') r")).toBe("42501");
    await W.exec("grant execute on function public.zwilling_messung_stunden_setzen(jsonb) to authenticated; grant execute on function public.zwilling_messung_im_spiel(text) to authenticated");
    expect((await q("select count(*)::int r from public.zwilling_fakt_stunden"))[0].r).toBe(n);
  });
});

describe("⑧ 361 — fraîcheur de chaque source, datée par le serveur", () => {
  it.runIf(hat("stand"))("stand_quelle = la dernière écriture de la source ; sans donnée : null ; inverse : le corps d'hier", async () => {
    await q("update public.app_state set updated_at = '2026-12-12T13:05:00Z' where key = 'state:projekte'");
    const w = (await lesen("statistiker")).quellen.wirtschaft;
    const geste = (await q("select max(am) m from public.zwilling_messung_geste where art = 'wirtschaft_geprueft'"))[0].m;
    const erwartet = geste && new Date(geste) > new Date("2026-12-12T13:05:00Z") ? new Date(geste).toISOString() : "2026-12-12T13:05:00.000Z";
    expect(new Date(w.stand_quelle).toISOString()).toBe(erwartet);
    expect(await als("statistiker", "select public.zwilling_messung_stand('wirtschaft') r")).toBe("42501");
    expect((await q("select public.zwilling_messung_stand('gibt_es_nicht') r"))[0].r).toBe(null);
    for (const z of Object.values((await lesen("unterkunft")).quellen)) expect(z).toHaveProperty("stand_quelle");
    await W.exec(lies("supabase/rollback/20261213631100_zwilling_messung_stand_inverse.sql"));
    expect((await lesen("statistiker")).quellen.wirtschaft).not.toHaveProperty("stand_quelle");
    await W.exec(lies("supabase/migrations/20261213631100_zwilling_messung_stand.sql"));
  });
});

describe("⑨ rattachements incertains tranchés (après 183)", () => {
  it.runIf(hat("anker_entscheid"))("trois décisions avec preuve, jumelles de ankerEntscheid.js ; zwilling_anker intact ; droits ; AUS ; inverse", async () => {
    const { ANKER_ENTSCHEID } = await import("../../ankerEntscheid.js");
    const rows = await q("select art, element, katalog_id id, sicher, weg, beweis from public.zwilling_anker_entscheid order by art, element");
    const js = [...ANKER_ENTSCHEID].map((e) => ({ art: e.art, element: e.element, id: e.id, sicher: e.sicher, weg: e.weg, beweis: e.beweis }))
      .sort((a, b) => (a.art + a.element).localeCompare(b.art + b.element));
    expect(rows).toEqual(js);
    expect((await q("select count(*)::int r from public.zwilling_anker where not sicher"))[0].r).toBeGreaterThan(0);   // la table d'hier n'est pas touchée
    const r = await als("chefin", "select public.zwilling_anker_entscheid_lesen() r");
    expect(r.map((x) => x.element).sort()).toEqual(["chat_nachricht", "fahrzeug_bedarf", "rechnung_fehlt"]);
    expect(await als("ma", "select public.zwilling_anker_entscheid_lesen() r")).toBe("42501");
    expect(await als("chefin", "select count(*)::int r from public.zwilling_anker_entscheid")).toBe("42501");
    await ohne(KEY);
    expect(await als("chefin", "select public.zwilling_anker_entscheid_lesen() r")).toBe("55000");
    await schalter({ [KEY]: "an" });
    await W.exec(lies("supabase/rollback/20261213631300_zwilling_messung_anker_entscheid_inverse.sql"));
    expect(await als("chefin", "select public.zwilling_anker_entscheid_lesen() r")).toBe("42501");
    expect((await q("select count(*)::int r from public.zwilling_anker_entscheid"))[0].r).toBe(3);
    await W.exec("grant execute on function public.zwilling_anker_entscheid_lesen() to authenticated");
  });
});

describe("⑩ ligne 50 — la condition System dans sa propre unité (Planzeilen, Belege)", () => {
  it.runIf(hat("system_daten"))("qualité des données : lignes nommées sans identité, 28 jours, par semaine ; Lexoffice : en panne ou bloqué > 24 h ; sans nom ni montant ; droits ; inverse", async () => {
    await schalter({ [KEY]: "an" });
    await q("insert into public.baustellen (id, name) values ('00000000-0000-4000-8000-0000000b0050', 'Probe-Baustelle')");
    const sch = async (id, n) => q("insert into public.schichten (id, baustelle_id, datum, source_key) values ($1, '00000000-0000-4000-8000-0000000b0050', $2, $3)", [id, tag(n), `probe50:${id.slice(-4)}`]);
    const A = "00000000-0000-4000-8000-0000000c5001", B = "00000000-0000-4000-8000-0000000c5002", C = "00000000-0000-4000-8000-0000000c5003";
    await sch(A, 0); await sch(B, 14); await sch(C, 40);
    const zeile = (s, i, felder) => q(`insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_kv_id, abgerechnet_name, abgerechnet_kv_id)
      values ($1, $2, $3, $4, $5, $6)`, [s, i, felder.gm ?? null, felder.gmId ?? null, felder.ab ?? null, felder.abId ?? null]);
    await zeile(A, 0, { gm: "Anna Arndt" });                         // nommée, sans identité → cas
    await zeile(A, 1, { gm: "Bernd Baum", gmId: "ma-b" });           // identité → bien
    await zeile(A, 2, { gm: "N.N." });                               // place libre → pas une personne
    await zeile(A, 3, { gm: "Carla Cord", ab: "Dora Dorn", abId: "ma-d" });   // abgerechnet prime, identifiée → bien
    await zeile(A, 4, { gm: "Emil Eck", gmId: "ma-e", ab: "Fritz Fink" });    // abgerechnet prime, SANS identité → cas
    await zeile(B, 0, { gm: "Gerd Gans" });                          // semaine B → cas
    await zeile(C, 0, { gm: "Hans Hut" });                           // hors 28 jours → rien
    const lx = (nr, status, extra = "") => q(`insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, beleg_datum, betrag_gesendet, versuche, eingereiht_am)
      values ($1, $2, $3, $4, 1234, $5, now() - ($6 || ' hours')::interval)`, [`b${nr}`, `TB-${String(nr).padStart(10, "0")}`, status, tag(-3), extra.v || 0, String(extra.h || 1)]);
    // Z1 (25.12.2026) : seit 20261224009000 gibt nur ein Mensch frei (Wächter auf der Tabelle) ; hier stehen erfundene Zeilen, die schon da wären, also ohne den Wächter geschrieben
    await q("set session_replication_role = replica");
    await lx(1, "fehler", { v: 3, h: 50 }); await lx(2, "aufgegeben", { v: 9, h: 80 }); await lx(3, "wartet", { h: 30 });
    await lx(4, "wartet", { h: 2 }); await lx(5, "wartet_freigabe", { h: 90 }); await lx(6, "gesendet", { h: 90 });
    await q("set session_replication_role = origin");
    const r = (await lesen("master")).quellen;
    const dq = r.datenqualitaet;
    expect(dq.basis).toBe(5);
    expect(dq.faelle.map((f) => f.text)).toEqual([`KW ${(await q("select to_char($1::date, 'IW') r", [tag(0)]))[0].r}: 2 Planzeilen mit Namen ohne Personen-ID`,
      `KW ${(await q("select to_char($1::date, 'IW') r", [tag(14)]))[0].r}: 1 Planzeile mit Namen ohne Personen-ID`]);
    const lxr = r.lexoffice;
    expect(lxr.basis).toBe(5);
    expect(lxr.faelle.map((f) => f.text)).toEqual(["Tankbeleg an Lexoffice: Übertragung aufgegeben", "Tankbeleg an Lexoffice: Übertragung fehlgeschlagen (3 Versuche)",
      "Tankbeleg an Lexoffice: wartet seit über 24 Stunden"]);
    expect(J(r)).not.toMatch(NAMEN_VERBOTEN);
    expect(J(r)).not.toMatch(/TB-|Fritz|Gerd|Emil/);
    expect(await als("chefin", "select public.zwilling_messung_q_lexoffice('master') r")).toBe("42501");
    expect((await lesen("chefin")).quellen).not.toHaveProperty("lexoffice");
    await W.exec(lies("supabase/rollback/20261213631400_zwilling_messung_system_daten_inverse.sql"));
    const nach = (await lesen("master")).quellen;
    expect(nach).not.toHaveProperty("lexoffice");
    expect(nach).not.toHaveProperty("datenqualitaet");
    expect((await q("select count(*)::int r from public.kraftstoff_lexoffice_belege"))[0].r).toBe(6);
    await W.exec(lies("supabase/migrations/20261213631400_zwilling_messung_system_daten.sql"));
  });
});

describe("⑪ ligne 30 — les sous-étapes du LN par Schicht (Freigabe, Versand, Rücklauf, Prüfung)", () => {
  it.runIf(hat("ln_stufen"))("une étape par sid, la plus avancée ; version courante ; archiviert et hors période ignorés ; sans nom ; droits ; inverse", async () => {
    await schalter({ [KEY]: "an" });
    const dok = (id, wurzel, version, zustand, sids, daten = {}, zr = { von: tag(-5), bis: tag(-1) }, extra = {}) => q(`insert into public.ausgangsdokumente
      (id, wurzel, version, vorlage, sids, zeitraum, zustand, daten, rueckgabe) values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8::jsonb, $9::jsonb)`,
      [id, wurzel, version, extra.vorlage || "LNW-FWD", sids, J(zr), zustand, J(daten), extra.rueckgabe ? J(extra.rueckgabe) : null]);
    const E = (art, version, am) => ({ art, version, am, von: "Anna Arndt" });
    await dok("d30a", "d30a", 1, "Entwurf", ["s30-1"]);                                                            // vorbereitet
    await dok("d30b", "d30b", 1, "Entwurf", ["s30-2"], { unterschriften: [{ zone: "ln_management", name: "Anna Arndt" }] });  // Büro
    await dok("d30c", "d30c", 1, "Entwurf", ["s30-3"], { entscheidungen: [E("freigabe", 1, vor(3))] });           // freigegeben
    await dok("d30d", "d30d", 1, "gesendet", ["s30-4", "s30-1"], { entscheidungen: [E("freigabe", 1, vor(3))] });  // versendet (et s30-1 : la plus avancée)
    await dok("d30e", "d30e", 1, "zurück erhalten", ["s30-5"], {}, undefined, { rueckgabe: { name: "Bernd Baum.pdf" } });  // Rücklauf da
    await dok("d30f", "d30f", 1, "unterschrieben", ["s30-6"], { entscheidungen: [E("angenommen", 1, vor(2))] });  // akzeptiert
    await dok("d30g", "d30g", 1, "unterschrieben", ["s30-7"], { entscheidungen: [E("angenommen", 1, vor(3)), E("korrektur_angefordert", 1, vor(1))] });  // korrektur (la plus récente)
    await dok("d30h1", "d30h", 1, "gesendet", ["s30-8"]);                                                          // ancienne version…
    await dok("d30h2", "d30h", 2, "Entwurf", ["s30-8"], { entscheidungen: [E("freigabe", 1, vor(3))] });          // …version 2 : Freigabe de v1 ne vaut pas → vorbereitet
    await dok("d30i", "d30i", 1, "archiviert", ["s30-9"]);                                                        // archiviert : rien
    await dok("d30j", "d30j", 1, "gesendet", ["s30-10"], {}, { von: tag(-200), bis: tag(-190) });                // hors période : rien
    await dok("d30k", "d30k", 1, "gesendet", ["s30-11"], {}, undefined, { vorlage: "JOS-QM-CL-BAU-001" });       // pas un LN : rien
    const r = await als("lnb", "select public.zwilling_messung_ln_stufen($1::date, $2::date) r", [tag(-14), tag(0)]);
    expect(r.sids).toEqual({ "s30-1": "versendet", "s30-2": "buero", "s30-3": "freigegeben", "s30-4": "versendet", "s30-5": "unterschrieben",
      "s30-6": "akzeptiert", "s30-7": "korrektur", "s30-8": "vorbereitet" });
    expect(r.dokumente).toBe(8);
    expect(r.quelle).toMatch(/LN-Dokumente/);
    expect(J(r)).not.toMatch(NAMEN_VERBOTEN);
    expect(await als("anon", "select public.zwilling_messung_ln_stufen($1::date, $2::date) r", [tag(-14), tag(0)])).toBe("42501");
    expect(await als("ma", "select public.zwilling_messung_ln_stufen($1::date, $2::date) r", [tag(-14), tag(0)])).toBe("42501");
    expect(await als("lnb", "select public.zwilling_messung_ln_stufen($1::date, $2::date) r", [tag(0), tag(-14)])).toBe("22023");
    await ohne(KEY);
    expect(await als("lnb", "select public.zwilling_messung_ln_stufen($1::date, $2::date) r", [tag(-14), tag(0)])).toBe("55000");
    await schalter({ [KEY]: "an" });
    await W.exec(lies("supabase/rollback/20261213631500_zwilling_messung_ln_stufen_inverse.sql"));
    expect(await als("lnb", "select public.zwilling_messung_ln_stufen($1::date, $2::date) r", [tag(-14), tag(0)])).toBe("42501");
    expect((await q("select count(*)::int r from public.ausgangsdokumente where id like 'd30%'"))[0].r).toBe(12);
    await q("grant execute on function public.zwilling_messung_ln_stufen(date, date) to authenticated");
  });
});

describe("⑥ gestes", () => {
  it("le mauvais profil, un secondaire, une ref invalide : refusés", async () => {
    expect(await als("lohn", "select public.zwilling_messung_geste_setzen('belegung_angepasst', 'ereignis:planaenderung:aa') r")).toBe("42501");
    expect(await als("chefin", "select public.zwilling_messung_geste_setzen('wirtschaft_geprueft', 'p1') r")).toBe("42501");
    expect(await als("statistiker", "select public.zwilling_messung_geste_setzen('wirtschaft_geprueft', 'p 1; drop') r")).toBe("22023");
    expect(await als("statistiker", "select public.zwilling_messung_geste_setzen('anderes', 'p1') r")).toBe("22023");
  });
  it.runIf(hat("unterkunft_anpassung"))("Belegung angepasst → le cas aa se ferme ; un nouvel envoi le rouvre", async () => {
    const r = await als("unterkunft", "select public.zwilling_messung_geste_setzen('belegung_angepasst', 'ereignis:planaenderung:aa') r");
    expect(r.ok).toBe(true);
    expect((await lesen("unterkunft")).quellen.anpassung.faelle.map((f) => f.ref)).toEqual(["ereignis:planaenderung:bb"]);
    await q("update public.zwilling_fakten set letzte_am = now() + interval '1 minute' where id = 'ereignis:planaenderung:aa'");
    expect((await lesen("unterkunft")).quellen.anpassung.faelle.map((f) => f.ref)).toEqual(["ereignis:planaenderung:bb", "ereignis:planaenderung:aa"]);
  });
  it.runIf(hat("wirtschaft"))("Wirtschaftlichkeit geprüft → p1 porte sa date", async () => {
    await als("statistiker", "select public.zwilling_messung_geste_setzen('wirtschaft_geprueft', 'p1') r");
    const f = (await lesen("statistiker")).quellen.wirtschaft.faelle;
    expect(f[0].ref).toBe("p2");
    expect(f[1].ref).toBe("p1");
    expect(f[1].seit).toBeTruthy();
    expect(f[1].text).toBe("A7 Nord");
  });
  it.runIf(hat("wirtschaft"))("inverses : la source disparaît (null), rien n'est effacé", async () => {
    const n = (await q("select count(*)::int r from public.zwilling_messung_geste"))[0].r;
    await W.exec(lies("supabase/rollback/20261213630800_zwilling_messung_wirtschaft_inverse.sql"));
    expect((await lesen("statistiker")).quellen).toEqual({});
    await W.exec(lies("supabase/rollback/20261213630000_zwilling_messung_alles_inverse.sql"));
    expect(await lesen("statistiker")).toBe("42501");
    expect((await q("select count(*)::int r from public.zwilling_messung_geste"))[0].r).toBe(n);
  });
});
