// ============================================================
//  NETZ · T11 (M10-A10, 04.12) — « DAS COCKPIT FÜR ALLE » (20261204201100, clé netz:cockpit_alle_1204) ET LA VRAIE PAUSE
//  « FRAGT VORHER » (20261204201110, clé netz:pause_fragt_1204). Contre la vraie base : monde de la matrice RLS (droits de
//  PRODUCTION, toutes les migrations), chaque appel dans la session REST du compte.
//  A · netz_cockpit_teil()
//   A① clé absente / « aus » : 55000 pour tout compte, AVANT toute autre lecture (netz_leitstand retirée le temps de l'appel) ;
//      anon : 42501 (aucun EXECUTE) ;
//   A② clé « an », netz:leitstand_1201 éteinte : le 55000 de netz_leitstand, tel quel ;
//   A③ la GF : tout (5 lignes, avancement n/m, « Heute erledigt » 2) ;
//   A④ l'Einsatzleitung : la partie planning (2 lignes, en entier), 1 étape faite aujourd'hui ; rien du Fuhrpark-Ablauf ;
//   A⑤ une Abteilung (Fuhrpark) : sa part (1 ligne, 1 étape) ; la Verwaltung : ses 3 lignes ;
//   A⑥ propositions : null tant que le filtre Q-V (netz:qv_vorschlaege_1203) est éteint ; allumé : { tun, ablauf_id, nr } seuls ;
//   A⑦ l'état (netz_echt_status) : null si illisible, sinon { echt, automatisch } ;
//   A⑧ Mitarbeiter, inactif, Büro sans fonction, sans profil, anon : 42501 ;
//   A⑨ aucun nom, titre, Anlass, uuid, clé de dossier ; STABLE, definer, search_path ; rien d'écrit ; l'inverse.
//  B · netz_pause_fragt_setzen / _fortsetzen / _status
//   B① clé absente : 55000 avant toute lecture (la garde de la Leitung retirée le temps de l'appel) ; rien écrit ;
//   B② hors Leitung, anon, service : 42501 ; Steuerung éteinte : 55000 ;
//   B③ en Testbetrieb : rien à mettre en pause, rien écrit ;
//   B④ ⏸ en réel : UNE version ; le réseau RESTE en réel (testmodus false) ; chaque niveau ≤ 1 ; « automatisch » false ;
//      aucune ligne de niveau, aucun défaut, aucun garde-fou, aucune horloge touchés ; la paie ne monte pas ;
//   B⑤ pendant la pause : le moteur passe en RÉEL, ne fait rien seul (aucun geste de niveau ≥ 2), propose ; le « Ja » de la
//      Leitung EST exécuté (en Testbetrieb il serait refusé 55000) ;
//   B⑥ ▶ : UNE version ; l'état d'avant la pause, à l'identique (valeurs, lignes, niveaux, « in Kraft ») ; le moteur agit
//      de nouveau seul ; doubles clics : rien ;
//   B⑦ un changement de la Leitung pendant la pause reste (identisch false) ; le plafond d'avant, jamais plus ;
//   B⑧ plafond remonté par ailleurs pendant la pause : « extern », aucun réglage écrit ;
//   B⑨ sous « alles » (000520) : pause + reprise ne l'éteignent pas ; la paie ≤ 1 tout du long ;
//   B⑩ objets, droits des tables, aucune fonction du moteur redéfinie ; l'inverse (55000 sous la clé ou pause en cours).
//  ROUGE : T11_ROT=1 construit le monde SANS les deux migrations (preuve du rouge, sans toucher l'arbre).
//  DONNÉES INVENTÉES (fonctions, modèles, dossiers, tâches).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const M_A = "20261204201100_netz_cockpit_teil.sql";
const M_B = "20261204201110_netz_pause_fragt.sql";
const lies = (d, f) => { const p = path.join(process.cwd(), "supabase", d, f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
const MIG_A = lies("migrations", M_A);
const MIG_B = lies("migrations", M_B);
const INV_A = lies("rollback", "20261204201100_netz_cockpit_teil_inverse.sql");
const INV_B = lies("rollback", "20261204201110_netz_pause_fragt_inverse.sql");
const ROT = process.env.T11_ROT === "1";
const KA = "netz:cockpit_alle_1204";
const KB = "netz:pause_fragt_1204";
const CHEFIN = KONTEN.chefin.sub;
const VW = KONTEN.teamleiter.sub;
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const UUID = /[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}/i;
const J = (x) => JSON.stringify(x);

let db; let H;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p, vorher = null) {
  await db.exec("begin");
  try {
    if (vorher) await db.exec(vorher);
    if (k === "anon") {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]);
      await db.exec("set local role anon");
    } else if (k !== "dienst") {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql, p))[0].r;
    await db.exec(vorher ? "rollback" : "commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const ex = async (sql) => { try { await db.exec(sql); return null; } catch (e) { return e; } };
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const tag = (n) => { const d = new Date(`${H}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const zeit = (n) => `${tag(n)}T09:00:00.000Z`;

// ---- le monde de netz_leitstand (20261201002000), plus deux étapes faites AUJOURD'HUI --------------------------------------
const s = (nr, funktion_id, frist_werktage = 2) => ({ nr, funktion_id, funktion_name: funktion_id, titel: `Geheimtitel ${nr}`, frist_werktage });
const eintrag = (code, stand = "offen") => ({ code, stand, rang: 0, freigabe: stand === "erledigt" ? { von: "Gisela Musterfrau", rolle: "chefin", am: zeit(-6), rang: 1 } : null });
const dossier = (modell, anlass, schritte, eintraege, extra = {}) => ({ id: `funktion_folge:${modell}:${anlass}`, kette: "funktion_folge",
  kontext: { folge: { modell: { id: modell, version: 1, name: modell }, schritte }, anlass: "Anlass Klartext" },
  schritte: eintraege, abgebrochen: null, eroeffnetAm: zeit(-6), eroeffnetVon: "Gisela Musterfrau", ...extra });
const aufgabe = (dossierId, nr, status, extra = {}) => ({ id: `kette:${dossierId}:folge_${nr}`, besitzerId: "profil-geheim", besitzerName: "Otto Beispiel",
  status, titel: "Geheime Aufgabe", refTabelle: "ketten", refId: dossierId, ...extra });
const PLANUNG = [s(1, "disposition_el"), s(2, "fuhrpark_pruefen")];
const FUHRPARK = [s(1, "fuhrpark_pruefen", 1), s(2, "verwaltung_akte")];
const AKTE = [s(1, "akte_ohne_traeger")];
const teil = (k) => als(k, "select public.netz_cockpit_teil() r");
const zeile = (r, ablauf, nr) => r.laeufe.find((l) => l.ablauf_id === ablauf && l.nr === nr);

beforeAll(async () => {
  db = await weltAufbauen(ROT ? { ohne: [M_A, M_B] } : {});
  H = (await eins("select to_char(public.tagesbericht_heute(), 'YYYY-MM-DD') h")).h;
  await q(`insert into public.tagesbericht_funktionen (id, name, position) values
    ('disposition_el', 'Disposition', 1), ('fuhrpark_pruefen', 'Fuhrpark prüfen', 2), ('verwaltung_akte', 'Akte', 3), ('akte_ohne_traeger', 'Akte ohne', 4)`);
  await q(`insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values
    ('disposition_el', 'einsatzleiter'), ('fuhrpark_pruefen', 'fuhrpark'), ('verwaltung_akte', 'verwaltung'), ('akte_ohne_traeger', 'verwaltung')`);
  for (const [f, k] of [["disposition_el", "einsatzleiter"], ["fuhrpark_pruefen", "fuhrpark"], ["verwaltung_akte", "verwaltung"]]) {
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01')", [KONTEN[k].sub, f]);
  }
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('planung', 'Planung', 1, $1::jsonb), ('fuhrpark_check', 'Fuhrpark', 1, $2::jsonb), ('akte', 'Akte', 1, $3::jsonb)`,
  [PLANUNG, FUHRPARK, AKTE].map((l) => J(l.map(({ nr, funktion_id, titel, frist_werktage }) => ({ nr, funktion_id, titel, frist_werktage })))));
  const D1 = dossier("planung", "a1", PLANUNG, [eintrag("folge_1", "erledigt"), eintrag("folge_2")]);
  const D2 = dossier("planung", "a2", PLANUNG, [eintrag("folge_1", "erledigt"), eintrag("folge_2", "erledigt")]);
  const D3 = dossier("fuhrpark_check", "b1", FUHRPARK, [eintrag("folge_1", "erledigt"), eintrag("folge_2")]);
  const D4 = dossier("fuhrpark_check", "b2", FUHRPARK, [eintrag("folge_1", "erledigt"), eintrag("folge_2", "erledigt")]);
  const D5 = dossier("akte", "c1", AKTE, [eintrag("folge_1", "erledigt")]);
  const D6 = dossier("planung", "x9", PLANUNG, [eintrag("folge_1", "erledigt")], { abgebrochen: { grund: "doppelt", von: "Gisela Musterfrau", am: zeit(-1) } });
  const ANDERE = { id: "auf-1", kette: "neuer_auftrag", kontext: {}, schritte: [], abgebrochen: null };
  const todos = [
    aufgabe(D1.id, 1, "offen", { deadline: tag(-1), createdAt: zeit(-6) }),
    aufgabe(D2.id, 1, "erledigt", { deadline: tag(1), createdAt: zeit(-5), erledigtAm: zeit(0) }),         // faite AUJOURD'HUI (étape de l'Einsatzleitung)
    aufgabe(D2.id, 2, "in_arbeit", { deadline: tag(3), createdAt: zeit(0) }),
    aufgabe(D3.id, 1, "erledigt", { deadline: tag(0), createdAt: zeit(-4), erledigtAm: zeit(0) }),         // faite AUJOURD'HUI (étape du Fuhrpark)
    aufgabe(D4.id, 1, "geprueft", { deadline: tag(-1), createdAt: zeit(-3), erledigtAm: zeit(-3) }),       // faite il y a trois jours
    aufgabe(D5.id, 1, "offen", { deadline: tag(5), createdAt: zeit(-1) }),
    aufgabe(D6.id, 1, "offen", { deadline: tag(-9), createdAt: zeit(-6) }),
    { id: "t-andere", status: "erledigt", titel: "Fremd", besitzerName: "Otto Beispiel", erledigtAm: zeit(0) },   // pas une étape d'Ablauf : jamais comptée
  ];
  await q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1)
    on conflict (key) do update set value = excluded.value`, [J([ANDERE, D1, D2, D3, D4, D5, D6]), J({ todos })]);
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, entschieden_von) values
    ('starten', 'planung', null, 'x:1', 'glocke:x', 1, 'offen', null),
    ('starten', 'akte', null, 'x:4', 'glocke:x', 1, 'offen', null),
    ('starten', 'fuhrpark_check', null, 'x:2', 'glocke:x', 1, 'angenommen', null)`);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:leitstand_1201": "an" });
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · T11 A — netz_cockpit_teil : le cockpit en lecture, filtré au serveur", () => {
  it("A① clé absente / « aus » : 55000 avant toute autre lecture ; anon : 42501", async () => {
    const weg = "alter function public.netz_leitstand(date) rename to netz_leitstand_weg; alter function public.tagesbericht_ablauf_konto() rename to tagesbericht_ablauf_konto_weg;";
    for (const k of ["chefin", "einsatzleiter", "fuhrpark", "ma", "statistiker"]) {
      expect(await teil(k), k).toMatch(/^55000 Das Cockpit für alle ist ausgeschaltet \(netz:cockpit_alle_1204\)/);
      expect(await als(k, "select public.netz_cockpit_teil() r", [], weg), k).toMatch(/^55000 .*netz:cockpit_alle_1204/);
    }
    expect(await teil("anon")).toMatch(/^42501 permission denied/);
    for (const w of ["aus", "AN", "true", "", "ein"]) {
      await schalter({ [KA]: w });
      expect(await teil("einsatzleiter"), w).toMatch(/^55000 .*netz:cockpit_alle_1204/);
    }
  });

  it("A② clé « an », netz:leitstand_1201 éteinte : le refus de netz_leitstand, tel quel", async () => {
    await schalter({ [KA]: "an", "netz:leitstand_1201": "aus" });
    const direkt = await als("einsatzleiter", "select public.netz_leitstand(null) r");
    expect(direkt).toMatch(/^55000 /);
    expect(await teil("einsatzleiter")).toBe(direkt);
    await schalter({ "netz:leitstand_1201": "an" });
  });

  it("A③ la GF : tout — 5 lignes, avancement, « Heute erledigt » 2", async () => {
    const r = await teil("chefin");
    expect(typeof r).toBe("object");
    expect(r).toMatchObject({ heute: H, profil: "gf", gelesen: { dossiers: true, aufgaben: true }, heute_erledigt: 2 });
    expect(r.laeufe.map((l) => `${l.ablauf_id}#${l.nr} ${l.erledigt}/${l.gesamt} ${l.farbe}`).sort()).toEqual([
      "akte#1 0/1 rot", "fuhrpark_check#2 1/2 rot", "fuhrpark_check#2 1/2 rot", "planung#1 0/2 orange", "planung#2 1/2 gruen"]);
    expect(Object.keys(r.laeufe[0]).sort()).toEqual(["ablauf_id", "erledigt", "farbe", "frist", "funktion_id", "gesamt", "motiv", "nr"]);
    expect(Object.keys(r).sort()).toEqual(["fenster_tage", "gelesen", "heute", "heute_erledigt", "im_soll_anteil", "laeufe", "profil", "status", "vorschlaege", "vorschlaege_anzahl"]);
  });

  it("A④ l'Einsatzleitung : la partie planning, en entier ; 1 étape faite aujourd'hui ; rien d'un autre Ablauf", async () => {
    const r = await teil("einsatzleiter");
    expect(r).toMatchObject({ profil: "einsatzleitung", heute_erledigt: 1 });
    expect(r.laeufe.map((l) => `${l.ablauf_id}#${l.nr} ${l.erledigt}/${l.gesamt} ${l.motiv}`).sort()).toEqual(["planung#1 0/2 verspaetet", "planung#2 1/2 null"]);
    expect(zeile(r, "planung", 2).funktion_id).toBe("fuhrpark_pruefen");   // l'étape d'une autre Abteilung, dans un Ablauf de planning
    expect(zeile(r, "planung", 1).frist).toBe(tag(-1));
    expect(J(r)).not.toMatch(/fuhrpark_check|akte|verwaltung/);
    // exactement les lignes de netz_leitstand pour ce compte (le filtre d'hier, pas un autre)
    const l = await als("einsatzleiter", "select public.netz_leitstand(null) r");
    expect(r.laeufe.map((x) => [x.ablauf_id, x.nr, x.funktion_id, x.farbe, x.motiv, x.frist])).toEqual(l.netz.laeufe.map((x) => [x.ablauf_id, x.nr, x.funktion_id, x.farbe, x.motiv, x.frist]));
  });

  it("A⑤ une Abteilung : sa part seulement (Fuhrpark 1 ligne, 1 étape aujourd'hui ; Verwaltung ses 3 lignes, 0 étape)", async () => {
    const r = await teil("fuhrpark");
    expect(r).toMatchObject({ profil: "abteilung", heute_erledigt: 1 });
    expect(r.laeufe.map((l) => `${l.ablauf_id}#${l.nr} ${l.erledigt}/${l.gesamt}`)).toEqual(["planung#2 1/2"]);
    expect(J(r)).not.toMatch(/disposition_el|verwaltung|akte_ohne|einsatzleiter/);
    const v = await teil("verwaltung");
    expect(v).toMatchObject({ profil: "abteilung", heute_erledigt: 0 });
    expect(v.laeufe.map((l) => `${l.ablauf_id}#${l.nr}`).sort()).toEqual(["akte#1", "fuhrpark_check#2", "fuhrpark_check#2"]);
    expect(J(v)).not.toMatch(/planung|disposition_el/);
  });

  it("A⑥ propositions : null tant que le filtre Q-V est éteint ; allumé : { tun, ablauf_id, nr } seuls, filtrés", async () => {
    for (const k of ["chefin", "einsatzleiter", "fuhrpark"]) expect(await teil(k), k).toMatchObject({ vorschlaege: null, vorschlaege_anzahl: null });
    await schalter({ "netz:qv_vorschlaege_1203": "an" });
    expect(await teil("einsatzleiter")).toMatchObject({ vorschlaege: [{ tun: "starten", ablauf_id: "planung", nr: null }], vorschlaege_anzahl: 1 });
    expect(await teil("fuhrpark")).toMatchObject({ vorschlaege: [{ tun: "starten", ablauf_id: "planung", nr: null }], vorschlaege_anzahl: 1 });
    const v = await teil("verwaltung");
    expect(v).toMatchObject({ vorschlaege: [{ tun: "starten", ablauf_id: "akte", nr: null }], vorschlaege_anzahl: 1 });
    expect(Object.keys(v.vorschlaege[0]).sort()).toEqual(["ablauf_id", "nr", "tun"]);
    expect((await teil("chefin")).vorschlaege_anzahl).toBe(2);
    // le réseau éteint (tagesbericht:netz) : la lecture d'hier refuse — ici « nicht gelesen », pas une erreur
    await schalter({ "tagesbericht:netz": "aus" });
    expect(await teil("einsatzleiter")).toMatchObject({ profil: "einsatzleitung", vorschlaege: null, vorschlaege_anzahl: null });
    await schalter({ "tagesbericht:netz": "an" });
  });

  it("A⑦ l'état : null si netz_echt_status est illisible ; sinon { echt, automatisch } — jamais plus", async () => {
    expect((await teil("einsatzleiter")).status).toBeNull();
    await schalter({ "netz:echt_anwenden_1202": "an" });
    const r = await teil("einsatzleiter");
    expect(r.status).toEqual({ echt: false, automatisch: false });
    expect(await als("einsatzleiter", "select public.netz_echt_status() r")).toMatchObject(r.status);
  });

  it("A⑧ Mitarbeiter, inactif, Büro sans fonction, sans profil, anon : 42501", async () => {
    // 20261223145000 (C2-ROLLEN16) : le même refus, en réponse au lieu d'un 403 ; rien d'autre ne sort, l'app cache la carte comme avant
    for (const k of ["ma", "inaktiv", "statistiker", "lohn", "ohne"]) expect(await teil(k), k).toEqual({ fehler: expect.any(String), code: "42501" });
    await db.exec(lies("rollback", "20261223145000_cockpit_teil_ohne_funktion_leer_1223_inverse.sql"));
    for (const k of ["ma", "inaktiv", "statistiker", "lohn", "ohne"]) expect(await teil(k), k).toMatch(/^42501 /);
    await db.exec(lies("migrations", "20261223145000_cockpit_teil_ohne_funktion_leer_1223.sql"));
    expect(await teil("lohn")).toMatchObject({ code: "42501" });
    expect(await teil("anon")).toMatch(/^42501 permission denied/);
  });

  it("A⑨ aucun nom, titre, Anlass, uuid, clé de dossier ; STABLE + definer + search_path ; rien d'écrit ; l'inverse", async () => {
    for (const k of ["chefin", "einsatzleiter", "fuhrpark", "verwaltung"]) {
      const roh = J(await teil(k));
      expect(roh, k).not.toMatch(/Gisela|Otto|Musterfrau|Beispiel|Geheim|Klartext|profil-geheim|t-andere|funktion_folge:|"dossier"|anlass|x:1|x:4|glocke|quelle|draht/);
      expect(roh, k).not.toMatch(UUID);
      expect(Object.keys(JSON.parse(roh).gelesen || {}).sort(), k).toEqual(["aufgaben", "dossiers"]);   // la seule occurrence admise du mot : le drapeau « gelesen.dossiers » (un booléen)
    }
    const f = await q(`select p.oid::regprocedure::text s, p.prosecdef d, p.proconfig c, p.provolatile v, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('service_role', p.oid, 'execute') svc
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'netz\\_cockpit\\_%' order by 1`);
    expect(f.map((x) => [x.s, x.d, x.c, x.v, x.anon, x.auth, x.svc])).toEqual([
      ["netz_cockpit_alle_an()", true, ['search_path=""'], "s", false, false, true],
      ["netz_cockpit_teil()", true, ['search_path=""'], "s", false, true, true]]);
    const code = MIG_A.replace(/--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|\bupdate\s+public\.|\binsert\s+into\b|\bcreate\s+table\b|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|besitzer|'titel'|\bname\b|profiles|mitarbeiter/i);
    expect((code.match(/create or replace function public\.([a-z_]+)/g) || []).sort()).toEqual([
      "create or replace function public.netz_cockpit_alle_an", "create or replace function public.netz_cockpit_teil"]);
    // rejouable ; l'inverse refuse sous « an », puis retire les deux fonctions seulement
    await db.exec(MIG_A);
    expect((await teil("fuhrpark")).profil).toBe("abteilung");
    expect((await ex(INV_A))?.code).toBe("55000");
    expect((await eins("select to_regprocedure('public.netz_cockpit_teil()') f")).f).not.toBeNull();
    await schalter({ [KA]: "aus" });
    expect(await ex(INV_A)).toBeNull(); expect(await ex(INV_A)).toBeNull();
    expect((await eins("select to_regprocedure('public.netz_cockpit_teil()') f")).f).toBeNull();
    expect((await eins("select to_regprocedure('public.netz_leitstand(date)') f")).f).not.toBeNull();
    await db.exec(MIG_A);
    await schalter({ [KA]: "an" });
    expect((await teil("einsatzleiter")).profil).toBe("einsatzleitung");
  });
});

// ============================================================================================================================
const KEYS_B = { "netz:motor_1201": "an", "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an",
  "netz:steuerung_1201": "an", "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an", "netz:leitung_entscheid_1201": "an" };
const ABL = [
  ["pruefung_folge", "Prüfung", [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 0 }]],
  ["lohn_monat", "Monatsabschluss", [{ nr: 1, funktion_id: "verwaltung", titel: "Abschluss", frist_werktage: 0 }]],
  ["lohn_abrechnung", "Lohnabrechnung", [{ nr: 1, funktion_id: "verwaltung", titel: "Lohn prüfen", frist_werktage: 0 }]],
];
const SETZEN = "select public.netz_pause_fragt_setzen() r";
const FORT = "select public.netz_pause_fragt_fortsetzen() r";
const STATUS = "select public.netz_pause_fragt_status() r";
const zustand = async () => ({
  versionen: (await eins("select count(*)::int n from public.netz_steuerung_versionen")).n,
  einstellungen: await eins("select version, werte, grund from public.netz_motor_einstellungen where id = 1"),
  verlauf: (await eins("select count(*)::int n from public.netz_motor_einstellungen_verlauf")).n,
  stufen: await q("select art, element, aktion, stufe from public.netz_motor_stufen order by 1, 2, 3"),
  uhr: await eins("select echt_seit from public.netz_motor_uhr where id = 1"),
  pause: await eins("select aktiv, pause_version, vorher_version, vorher_stufe_max, von from public.netz_pause_fragt where id = 1"),
  journal: (await eins("select count(*)::int n from public.netz_pause_fragt_verlauf")).n,
});
const stufeVon = async (k, a, n) => (await eins("select public.netz_motor_stufe($1, $2, $3, null, false) r", [k, a, n])).r;
const alleStufen = async () => {
  const o = {};
  for (const a of ["pruefung_folge", "lohn_monat", "lohn_abrechnung", "banc_unbekannt"]) for (const k of AKT) o[`${a}/${k}`] = (await stufeVon(k, a, 1)).stufe;
  return o;
};
const einstufen = async (art, element) => {
  const rpc = "select public.netz_schutz_einstufen($1, $2, 'frei', $3, true, 'banc netz-t11') r";
  let r = await als("chefin", rpc, [art, element, 0]);
  const m = typeof r === "string" && r.match(/^PT409 .*Version (\d+)/);
  if (m) r = await als("chefin", rpc, [art, element, Number(m[1])]);
  if (typeof r === "string") throw new Error(`einstufen ${art} ${element}: ${r}`);
};
const werte = async () => (await eins("select public.netz_motor_werte() r")).r;
const zeilen = async () => (await eins("select public.netz_steuerung_stufen_jetzt() r")).r;
const gesten = async () => q("select id, aktion, ablauf_id, stufe, zustand, erledigt_von, simuliert from public.netz_motor_aktionen order by erstellt_am, id");

describe("NETZ · T11 B — la vraie pause « fragt vorher »", () => {
  let D; let vorPause; let stufenVor; let P; let R;
  beforeAll(async () => {
    // le monde du moteur : plus aucun dossier de la partie A (le moteur n'observe que ses propres étapes ci-dessous)
    await q("update public.app_state set value = '[]' where key = 'state:ketten'");
    await q("update public.app_state set value = $1 where key = 'state:koordination'", [J({ todos: [] })]);
    await q("update public.tagesbericht_netz_vorschlaege set stand = 'verworfen' where stand = 'offen'");
    await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
      as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
    await schalter(KEYS_B);
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 11), ('einsatzleitung', 'Einsatzleitung', 12) on conflict do nothing");
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values (gen_random_uuid(), $1, 'verwaltung', 'haupt', '2026-01-01', null)", [VW]);
    for (const [id, name, schritte] of ABL) {
      await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, J(schritte)]);
    }
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'lohn_monat', 'alle', 0)");
  }, 600_000);

  it("B① clé absente / « aus » : 55000 avant toute lecture (la garde de la Leitung retirée le temps de l'appel) ; rien écrit", async () => {
    const vor = await zustand();
    const weg = "alter function public.netz_steuerung_leitung() rename to netz_steuerung_leitung_weg; alter table public.netz_motor_einstellungen rename to netz_motor_einstellungen_weg;";
    for (const rpc of [SETZEN, FORT, STATUS]) {
      for (const k of ["chefin", "einsatzleiter", "ma"]) {
        expect(await als(k, rpc), `${k} ${rpc}`).toMatch(/^55000 Die Pause „fragt vorher“ ist nicht freigeschaltet \(netz:pause_fragt_1204\)/);
        expect(await als(k, rpc, [], weg), `${k} ${rpc}`).toMatch(/^55000 .*netz:pause_fragt_1204/);
      }
      expect(await als("anon", rpc), rpc).toMatch(/^42501 permission denied/);
    }
    for (const w of ["aus", "AN", "true", "", "ein"]) {
      await schalter({ [KB]: w });
      expect(await als("chefin", SETZEN), w).toMatch(/^55000 .*netz:pause_fragt_1204/);
    }
    expect(await zustand()).toEqual(vor);
    expect(vor.pause).toEqual({ aktiv: false, pause_version: null, vorher_version: null, vorher_stufe_max: null, von: null });
    expect(vor.journal).toBe(0);
  });

  it("B② clé « an » : hors Leitung, anon, service → 42501 ; Steuerung éteinte → 55000 ; rien écrit", async () => {
    await schalter({ [KB]: "an" });
    const vor = await zustand();
    for (const rpc of [SETZEN, FORT, STATUS]) {
      for (const k of ["einsatzleiter", "teamleiter", "fuhrpark", "ma", "inaktiv", "ohne"]) expect(await als(k, rpc), `${k} ${rpc}`).toMatch(/^42501 /);
      expect(await als("anon", rpc), rpc).toMatch(/^42501 permission denied/);
      expect(await als("dienst", rpc), rpc).toMatch(/^42501 /);   // sans compte : pas la Leitung
    }
    await schalter({ "netz:steuerung_1201": "aus" });
    for (const rpc of [SETZEN, FORT, STATUS]) expect(await als("chefin", rpc), rpc).toMatch(/^55000 .*Steuerung des Netzes ist ausgeschaltet/);
    await schalter({ "netz:steuerung_1201": "an" });
    expect(await zustand()).toEqual(vor);
  });

  it("B③ en Testbetrieb : rien à mettre en pause — { pausiert:false, grund:'testbetrieb' }, rien écrit", async () => {
    const vor = await zustand();
    expect((await eins("select public.netz_motor_testmodus() r")).r).toBe(true);
    expect(await als("chefin", STATUS)).toEqual({ aktiv: false, seit: null, testmodus: true, pausierbar: false, grund: "testbetrieb" });
    expect(await als("chefin", SETZEN)).toMatchObject({ pausiert: false, grund: "testbetrieb" });
    expect(await als("chefin", FORT)).toMatchObject({ fortgesetzt: false, schon_aktiv: true });
    expect(await zustand()).toEqual(vor);
  });

  it("B④ ⏸ en réel : UNE version ; le réseau reste en réel ; tout ≤ 1 ; rien d'autre touché ; la paie ne monte pas", async () => {
    await einstufen("ablauf", "pruefung_folge"); await einstufen("schritt", "pruefung_folge#1");
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('schritt', 'pruefung_folge#1', 'erinnern', 3)");
    const ent = await als("dienst", "select public.netz_echt_anwenden() r");
    expect(ent).toMatchObject({ schon_angewendet: false });
    D = await eins("select * from public.netz_steuerung_versionen where version = $1", [ent.version]);
    expect(await als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true });
    expect(await als("chefin", STATUS)).toEqual({ aktiv: false, seit: null, testmodus: false, pausierbar: true, grund: null });
    vorPause = await zustand(); stufenVor = await alleStufen();
    expect(stufenVor).toMatchObject({ "pruefung_folge/starten": 3, "pruefung_folge/erinnern": 3, "lohn_monat/starten": 0, "lohn_abrechnung/starten": 0 });
    expect(Math.max(stufenVor["banc_unbekannt/starten"], stufenVor["banc_unbekannt/erinnern"])).toBeLessThanOrEqual(1);

    P = await als("chefin", SETZEN);
    expect(P).toEqual({ pausiert: true, schon: false, version: ent.version + 1, vorher_version: ent.version, stufe_max_vorher: 3 });
    const nach = await zustand();
    expect(nach.versionen).toBe(vorPause.versionen + 1);
    expect(nach.verlauf).toBe(vorPause.verlauf + 1);
    expect(nach.stufen).toEqual(vorPause.stufen);                    // aucune ligne de niveau touchée
    expect(nach.uhr).toEqual(vorPause.uhr);                          // aucune horloge du moteur touchée
    expect(nach.einstellungen.werte).toEqual({ ...vorPause.einstellungen.werte, stufe_max: 1 });   // UNE clé change
    expect(nach.einstellungen).toMatchObject({ version: P.version, grund: "Im Cockpit pausiert: das Netz fragt vorher" });
    expect(nach.pause).toEqual({ aktiv: true, pause_version: P.version, vorher_version: ent.version, vorher_stufe_max: 3, von: CHEFIN });
    expect(nach.journal).toBe(1);
    const v = await eins("select * from public.netz_steuerung_versionen where version = $1", [P.version]);
    expect(v).toMatchObject({ art: "anwenden", zurueck_auf: null, grund: "Im Cockpit pausiert: das Netz fragt vorher", geaendert_von: CHEFIN, simulation_id: null });
    expect(v.simulation_bericht).toMatch(/Ohne Simulation: eine Senkung.*von 3 auf 1/);
    expect(v.werte).toEqual({ ...D.werte, stufe_max: 1 });
    expect(v.stufen).toEqual(D.stufen.concat([]).length ? await zeilen() : []);
    // PAS le Testbetrieb : le réseau reste en réel ; il demande avant chaque geste
    expect((await eins("select public.netz_motor_testmodus() r")).r).toBe(false);
    expect(await als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: false });
    expect(await als("chefin", STATUS)).toMatchObject({ aktiv: true, testmodus: false, pausierbar: false, grund: "pausiert" });
    const jetzt = await alleStufen();
    for (const [k, st] of Object.entries(jetzt)) {
      expect(st, k).toBeLessThanOrEqual(1);
      expect(st, k).toBe(Math.min(1, stufenVor[k]));                // jamais plus qu'avant : la pause ne fait que baisser
    }
    expect(jetzt["lohn_monat/starten"]).toBe(0);
    expect((await stufeVon("starten", "lohn_monat", 1)).schutz).toBe("paie");
    expect((await eins("select public.netz_echt_standard_frei() r")).r).toBe(true);   // la décision reste « in Kraft » (le défaut n'a pas bougé)
    expect(J(await als("chefin", "select public.netz_steuerung_versionen() r"))).not.toMatch(UUID);
    // double clic : rien
    const z = await zustand();
    expect(await als("chefin", SETZEN)).toEqual({ pausiert: true, schon: true, version: P.version });
    expect(await zustand()).toEqual(z);
  });

  it("B⑤ pendant la pause : le moteur passe en RÉEL, ne fait rien seul, propose ; le « Ja » de la Leitung est exécuté", async () => {
    const heute = (await eins("select (now() at time zone 'Europe/Berlin')::date::text t")).t;
    await q("select set_config('tb.heute', $1, false)", [heute]);
    for (let i = 0; i < 4; i += 1) {
      await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('pruefung_folge', 1, $1, 'motor', 'verwaltung', $2, '2026-10-01', '2026-10-01 08:00+00')`, [`p${i}`, VW]);
    }
    const vor = new Set((await gesten()).map((g) => g.id));
    const laeufe = [];
    for (let d = 0; d < 6; d += 1) {
      await q("select set_config('tb.heute', $1, false)", [(await eins("select ($1::date + $2::int)::text t", [heute, d])).t]);
      for (let k = 0; k < 2; k += 1) laeufe.push((await eins("select public.netz_motor_ticken() r")).r.lauf);
    }
    expect(new Set(laeufe)).toEqual(new Set(["echt"]));                                       // des passages RÉELS, pas des passages de test
    const neu = (await gesten()).filter((g) => !vor.has(g.id) && !g.simuliert);
    expect(neu.length).toBeGreaterThan(0);                                                     // le réseau propose
    for (const g of neu) {
      expect(g.stufe, J(g)).toBeLessThanOrEqual(1);
      expect(g.zustand, J(g)).not.toBe("ausgefuehrt");                                         // rien de fait seul
    }
    const offen = neu.filter((g) => g.zustand === "vorgeschlagen");
    expect(offen.length).toBeGreaterThan(0);
    // le « Ja » de la Leitung : exécuté (en Testbetrieb : 55000 « Testmodus »)
    const l = await als("chefin", "select public.netz_leitung_lesen() r");
    expect(l.testmodus).toBe(false);
    expect(l.offen.length).toBeGreaterThan(0);
    const ja = await als("chefin", "select public.netz_leitung_entscheiden($1, 'ja') r", [l.offen[0].ref]);
    expect(typeof ja, J(ja)).toBe("object");
    expect(ja.zustand).toBe("ausgefuehrt");
    expect((await gesten()).filter((g) => g.zustand === "ausgefuehrt" && g.erledigt_von === CHEFIN).length).toBe(1);
    expect((await gesten()).filter((g) => !vor.has(g.id) && g.zustand === "ausgefuehrt" && g.erledigt_von === "motor")).toEqual([]);   // le moteur signe « motor » (reprise 04.12 : « null » ne prouvait rien)
  });

  it("B⑥ ▶ : UNE version ; l'état d'avant la pause, à l'identique ; le moteur agit de nouveau seul ; double clic : rien", async () => {
    const vorZ = await zustand();
    R = await als("chefin", FORT);
    expect(R).toEqual({ fortgesetzt: true, schon_aktiv: false, version: P.version + 1, vorher_version: P.vorher_version, stufe_max: 3, identisch: true });
    const nach = await zustand();
    expect(nach.versionen).toBe(vorZ.versionen + 1);
    expect(nach.stufen).toEqual(vorPause.stufen);
    expect(nach.einstellungen.werte).toEqual(vorPause.einstellungen.werte);   // le réglage brut d'avant la pause, clé par clé
    expect(await werte()).toEqual(D.werte);                                   // … et les valeurs effectives de la décision
    expect(await zeilen()).toEqual(D.stufen);
    expect(await alleStufen()).toEqual(stufenVor);                            // chaque niveau d'avant, ni plus ni moins
    expect(nach.pause).toMatchObject({ aktiv: false, pause_version: P.version, vorher_version: P.vorher_version });
    expect(nach.journal).toBe(2);
    const v = await eins("select * from public.netz_steuerung_versionen where version = $1", [R.version]);
    expect(v).toMatchObject({ art: "zurueck", zurueck_auf: P.vorher_version, grund: "Im Cockpit fortgesetzt: wie vor der Pause", geaendert_von: CHEFIN, simulation_id: null });
    expect(v.simulation_bericht).toMatch(/genau der von vor der Pause/);
    expect(v.werte).toEqual(D.werte); expect(v.stufen).toEqual(D.stufen);
    expect((await eins("select public.netz_motor_testmodus() r")).r).toBe(false);
    expect((await eins("select public.netz_echt_standard_frei() r")).r).toBe(true);
    expect(await als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true });
    expect(await als("chefin", STATUS)).toEqual({ aktiv: false, seit: null, testmodus: false, pausierbar: true, grund: null });
    expect(await q("select art, stufe_max_alt, stufe_max_neu, identisch, von from public.netz_pause_fragt_verlauf order by nr")).toEqual([
      { art: "pause", stufe_max_alt: 3, stufe_max_neu: 1, identisch: null, von: CHEFIN },
      { art: "fortsetzen", stufe_max_alt: 1, stufe_max_neu: 3, identisch: true, von: CHEFIN }]);
    // double clic : rien
    const z = await zustand();
    expect(await als("chefin", FORT)).toEqual({ fortgesetzt: false, schon_aktiv: true, version: R.version });
    expect(await zustand()).toEqual(z);
    // le moteur agit de nouveau seul (niveau 3) : de nouvelles étapes en retard, quelques jours
    const heute = (await eins("select current_setting('tb.heute', true) t")).t;
    for (let i = 0; i < 4; i += 1) {
      await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('pruefung_folge', 1, $1, 'motor', 'verwaltung', $2, '2026-10-01', '2026-10-01 08:00+00')`, [`r${i}`, VW]);
    }
    const vor = new Set((await gesten()).map((g) => g.id));
    const paesse = [];
    for (let d = 1; d <= 8; d += 1) {
      await q("select set_config('tb.heute', $1, false)", [(await eins("select ($1::date + $2::int)::text t", [heute, d])).t]);
      for (let k = 0; k < 2; k += 1) { const t = (await eins("select public.netz_motor_ticken() r")).r; paesse.push(t); expect(t.lauf).toBe("echt"); }
    }
    const allein = (await gesten()).filter((g) => !vor.has(g.id) && g.zustand === "ausgefuehrt" && g.erledigt_von === "motor" && g.stufe === 3);   // reprise 04.12 : le moteur signe « motor » (le banc attendait null : faute du banc, prouvée par le diagnostic ci-dessous)
    // diagnostic (04.12, reprise) : si rien n'agit seul, dire pourquoi — les gestes nés depuis la reprise et les compteurs des passages
    const diag = () => J({ paesse: paesse.slice(-4) });
    expect(allein.length, `${diag()} ${J((await gesten()).filter((g) => !vor.has(g.id)))} ${J(await q("select id::text, ablauf_id, nr, anlass, stand, frist from public.netz_motor_vorgaenge where stand = 'offen' order by anlass"))}`).toBeGreaterThan(0);
    expect((await gesten()).filter((g) => g.ablauf_id === "lohn_monat" || g.ablauf_id === "lohn_abrechnung")).toEqual([]);   // la paie : rien, jamais
  });

  it("B⑦ un changement de la Leitung pendant la pause reste (identisch false) ; le plafond d'avant, jamais plus", async () => {
    const p = await als("chefin", SETZEN);
    expect(p).toMatchObject({ pausiert: true, schon: false, stufe_max_vorher: 3 });
    await q("update public.netz_motor_stufen set stufe = 1 where element = 'pruefung_folge#1' and aktion = 'erinnern'");   // une baisse de la Leitung, pendant la pause
    const r = await als("chefin", FORT);
    expect(r).toMatchObject({ fortgesetzt: true, stufe_max: 3, identisch: false, vorher_version: p.vorher_version });
    expect((await eins("select stufe from public.netz_motor_stufen where element = 'pruefung_folge#1' and aktion = 'erinnern'")).stufe).toBe(1);   // la baisse tient
    expect((await stufeVon("erinnern", "pruefung_folge", 1)).stufe).toBe(1);
    expect((await stufeVon("starten", "pruefung_folge", 1)).stufe).toBe(3);
    expect((await eins("select simulation_bericht b from public.netz_steuerung_versionen where version = $1", [r.version])).b).toMatch(/während der Pause sonst geändert hat, bleibt/);
    await q("update public.netz_motor_stufen set stufe = 3 where element = 'pruefung_folge#1' and aktion = 'erinnern'");
    // un plafond d'avant à 2 : la reprise rend 2, pas 3
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"stufe_max\": 2}' where id = 1");
    const p2 = await als("chefin", SETZEN);
    expect(p2).toMatchObject({ pausiert: true, stufe_max_vorher: 2 });
    expect((await werte()).stufe_max).toBe(1);
    expect(await als("chefin", FORT)).toMatchObject({ fortgesetzt: true, stufe_max: 2 });
    expect((await werte()).stufe_max).toBe(2);
    expect((await stufeVon("starten", "pruefung_folge", 1)).stufe).toBe(2);
    // déjà à 1 : « fragt schon », rien écrit
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"stufe_max\": 1}' where id = 1");
    const z = await zustand();
    expect(await als("chefin", STATUS)).toMatchObject({ aktiv: false, pausierbar: false, grund: "fragt_schon" });
    expect(await als("chefin", SETZEN)).toMatchObject({ pausiert: false, grund: "fragt_schon" });
    expect(await zustand()).toEqual(z);
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"stufe_max\": 3}' where id = 1");
  });

  it("B⑧ plafond remonté par ailleurs pendant la pause (⏸ / ▶ d'hier) : « extern », aucun réglage écrit", async () => {
    expect(await als("chefin", SETZEN)).toMatchObject({ pausiert: true, schon: false });
    // l'ancien ⏸ du Cockpit (retour vers une version de test) pendant la pause : il remonterait le plafond → refusé sans simulation
    // (conséquence produit, cf. rapport : sous la clé AN le vieux bouton reste visible tant que NetzCockpit.jsx l.355 n'est pas amendée)
    const z0 = await zustand();
    expect(await als("chefin", "select public.netz_steuerung_zurueck(1, 'Im Cockpit pausiert', null) r")).toMatch(/^55000 .*nur mit Simulation/);
    expect(await zustand()).toEqual(z0);
    // le plafond remonté par la Steuerung pendant la pause (le geste simulé et versionné d'hier, rejoué ici sur la table : ce banc
    // ne teste pas la Steuerung) : la pause est finie par ce geste-là
    await q("update public.netz_motor_einstellungen set werte = werte || '{\"stufe_max\": 3}' where id = 1");
    expect((await werte()).stufe_max).toBe(3);
    expect(await als("chefin", STATUS)).toMatchObject({ aktiv: false, pausierbar: true, grund: null });
    const z = await zustand();
    expect(await als("chefin", FORT)).toMatchObject({ fortgesetzt: false, schon_aktiv: true, extern: true });
    const n = await zustand();
    expect({ ...n, pause: null, journal: null }).toEqual({ ...z, pause: null, journal: null });   // ni version, ni réglage, ni ligne
    expect(n.pause.aktiv).toBe(false);
    expect((await eins("select art, version from public.netz_pause_fragt_verlauf order by nr desc limit 1"))).toEqual({ art: "extern", version: null });
    expect(await als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true });
  });

  it("B⑨ sous « alles » (000520) : pause + reprise ne l'éteignent pas ; la paie ≤ 1 tout du long", async () => {
    const frei = async () => (await eins("select public.netz_echt_alles_frei() r")).r;
    const lohn = async () => Math.max(...(await Promise.all(AKT.map(async (k) => (await stufeVon(k, "lohn_abrechnung", 1)).stufe))));
    await schalter({ "netz:echt_alles_1202": "an" });
    const a = await als("dienst", "select public.netz_echt_alles_anwenden() r");
    expect(a).toMatchObject({ schon_angewendet: false, in_kraft: true });
    expect(await frei()).toBe(true);
    const lohnVor = await lohn();
    expect(lohnVor).toBeLessThanOrEqual(1);
    const vor = await alleStufen();
    const p = await als("chefin", SETZEN);
    expect(p).toMatchObject({ pausiert: true, schon: false, vorher_version: a.version });
    expect(await frei()).toBe(true);
    expect(await lohn()).toBeLessThanOrEqual(lohnVor);
    for (const [k, st] of Object.entries(await alleStufen())) expect(st, k).toBe(Math.min(1, vor[k]));
    const r = await als("chefin", FORT);
    expect(r).toMatchObject({ fortgesetzt: true, identisch: true, vorher_version: a.version });
    expect(await frei()).toBe(true);                       // « alles » toujours en vigueur (aucun retour sur une version d'avant elle)
    expect(await lohn()).toBe(lohnVor);
    expect(await alleStufen()).toEqual(vor);
    expect((await als("chefin", "select public.netz_echt_status() r"))).toMatchObject({ echt: true, automatisch: true, alles: true });
  });

  it("B⑩ objets : definer, search_path, droits ; tables fermées ; aucune fonction existante redéfinie ; 0 DELETE ; l'inverse", async () => {
    const f = await q(`select p.oid::regprocedure::text s, p.prosecdef d, p.proconfig c, p.provolatile v, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('service_role', p.oid, 'execute') svc
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'netz\\_pause\\_fragt%' order by 1`);
    expect(f.map((x) => [x.s, x.d, x.c, x.v, x.anon, x.auth, x.svc])).toEqual([
      ["netz_pause_fragt_an()", true, ['search_path=""'], "s", false, false, true],
      ["netz_pause_fragt_fortsetzen()", true, ['search_path=""'], "v", false, true, false],
      ["netz_pause_fragt_max()", true, ['search_path=""'], "s", false, false, true],
      ["netz_pause_fragt_setzen()", true, ['search_path=""'], "v", false, true, false],
      ["netz_pause_fragt_status()", true, ['search_path=""'], "s", false, true, false]]);
    for (const t of ["netz_pause_fragt", "netz_pause_fragt_verlauf"]) {
      const r = await eins(`select c.relrowsecurity rls, has_table_privilege('anon', c.oid, 'select') a, has_table_privilege('authenticated', c.oid, 'select') u,
        has_table_privilege('authenticated', c.oid, 'insert') ui, has_table_privilege('service_role', c.oid, 'select') s, has_table_privilege('service_role', c.oid, 'update') su,
        (select count(*)::int from pg_policy p where p.polrelid = c.oid) pol from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, a: false, u: false, ui: false, s: true, su: false, pol: 0 });
      expect((await eins("select klasse from public.tabellen_klassen where tabelle = $1", [t])).klasse, t).toBe("system");
    }
    const code = MIG_B.replace(/--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|\btruncate\b/i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|profiles|mitarbeiter/i);
    expect((code.match(/create or replace function public\.([a-z_]+)/g) || []).map((x) => x.split("public.")[1]).sort()).toEqual([
      "netz_pause_fragt_an", "netz_pause_fragt_fortsetzen", "netz_pause_fragt_max", "netz_pause_fragt_setzen", "netz_pause_fragt_status"]);
    // rejouable (le journal et l'état restent) ; l'inverse refuse sous la clé, et pause en cours
    const j = (await eins("select count(*)::int n from public.netz_pause_fragt_verlauf")).n;
    await db.exec(MIG_B);
    expect((await eins("select count(*)::int n from public.netz_pause_fragt_verlauf")).n).toBe(j);
    expect((await ex(INV_B))?.code).toBe("55000");
    expect(await als("chefin", SETZEN)).toMatchObject({ pausiert: true, schon: false });
    await schalter({ [KB]: "aus" });
    const e = await ex(INV_B);
    expect(e?.code).toBe("55000"); expect(e?.message).toMatch(/Pause „fragt vorher“ läuft noch/);
    await schalter({ [KB]: "an" });
    expect(await als("chefin", FORT)).toMatchObject({ fortgesetzt: true });
    await schalter({ [KB]: "aus" });
    expect(await ex(INV_B)).toBeNull(); expect(await ex(INV_B)).toBeNull();
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_pause\\_fragt%'")).n).toBe(0);
    expect((await eins("select count(*)::int n from public.netz_pause_fragt_verlauf")).n).toBeGreaterThan(j);   // le journal reste
    expect((await eins("select to_regprocedure('public.netz_motor_stufe(text,text,int,text,boolean)') p")).p).not.toBeNull();
    await db.exec(MIG_B);
    expect((await eins("select aktiv from public.netz_pause_fragt where id = 1")).aktiv).toBe(false);
  });
});
