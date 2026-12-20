// ============================================================
//  NETZ — « AUTOMATIK FORTSETZEN » DU COCKPIT (M9, 02.12, lot netz-cockpit-1202 r2, 20261202000800, clé serveur
//  netz:echt_fortsetzen_1202). Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//   ① AUS : 55000 avant toute lecture, rien écrit (versions, réglage, niveaux, décision à l'identique) ;
//   ② refus : Mitarbeiter et anonyme (42501), aucune décision (55000 « Keine Entscheidung der Eigentümerin vorhanden ») ;
//   ③ juste après netz_echt_anwenden : déjà en vigueur → { schon_aktiv }, aucune version ;
//   ④ ⏸ (netz_steuerung_zurueck vers la version de test, comme le Cockpit) puis ▶ : l'état de la décision champ par champ
//      (testmodus, stufe_max, stufen_standard, lignes de niveau, « in Kraft » : netz_echt_standard_frei, netz_echt_status,
//      Stufe 3 du défaut pour un élément « frei ») ; la paie reste à 0 ; une ligne née après la décision n'est jamais
//      remontée ; double clic : { schon_aktiv }, aucune version de plus ;
//   ⑤ R3a : ⏸ puis ▶ sans passage intermédiaire → le passage réel suivant ne sonne pas (0 cloche), l'attente d'avant tombe ;
//   ⑥ la VRAIE 000520 : une décision « alles » PLUS RÉCENTE est celle remise (paie ≤ 1), son pointeur suit, son origine
//      reste ; la branche spéciale de netz_steuerung_zurueck (retour volontaire avant « alles ») puis ⏸/▶ : « alles » revient ;
//      000520 n° 6 : un élément non classé (« neu ») reste ≤ 1 après ⏸/▶, un élément classé « frei » revient à 3 ;
//      000520 n° 7 : une ligne de D à 3 sur un Ablauf devenu « neu » (étape ajoutée) : remise à 1, dans nicht_exakt ; classé : 3 ;
//   r3 : l'ORIGINE (netz_echt_ursprung) ne bouge jamais ; hors pause rien d'écrit ; deux cycles ⏸/▶ avec une baisse de la
//      Leitung entre les deux : la baisse tient ;
//   ⑦ objets (SECURITY DEFINER, search_path '', authenticated seul) ; ⑧ inverse (55000 sous la clé ; rien effacé).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const INV = fs.readFileSync(path.join(process.cwd(), "supabase", "rollback", "20261202000800_netz_echt_fortsetzen_inverse.sql"), "utf8");
const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const CHEFIN = KONTEN.chefin.sub;
const AKT = ["starten", "schliessen", "weitergeben", "erinnern"];
const J = (x) => JSON.stringify(x);
const RPC = "select public.netz_echt_fortsetzen() r";

let db; let H;
const helfer = (d) => {
  const q = async (sql, p) => (await d.query(sql, p)).rows;
  const eins = async (sql, p) => (await q(sql, p))[0];
  const als = async (k, sql, p) => {
    await d.exec("begin");
    try {
      if (k === "anon") await d.exec("set local role anon");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
        await d.exec("set local role authenticated");
      }
      const r = (await q(sql, p))[0].r;
      await d.exec("commit");
      return r;
    } catch (e) { await d.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  const roh = async (sql, p) => { try { return (await q(sql, p))[0].r; } catch (e) { return `${e.code} ${e.message}`; } };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  return { q, eins, als, roh, schalter };
};
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an" };
const ABL = [
  ["pruefung_folge", "Prüfung", [{ nr: 1, funktion_id: "verwaltung", titel: "Prüfen", frist_werktage: 0 }]],
  ["lohn_monat", "Monatsabschluss", [{ nr: 1, funktion_id: "verwaltung", titel: "Abschluss", frist_werktage: 0 }]],
  ["lohn_abrechnung", "Lohnabrechnung", [{ nr: 1, funktion_id: "verwaltung", titel: "Lohn prüfen", frist_werktage: 0 }]],   // r3 : la paie SANS ligne (le défaut juge)
];
const zustand = async () => ({
  versionen: (await H.eins("select count(*)::int n from public.netz_steuerung_versionen")).n,
  einstellungen: await H.eins("select version, werte from public.netz_motor_einstellungen where id = 1"),
  stufen: (await H.q("select art, element, aktion, stufe from public.netz_motor_stufen order by 1, 2, 3")),
  entscheidung: (await H.eins("select version from public.netz_echt_entscheidung where id = 1")).version,
  uhr: await H.eins("select echt_seit from public.netz_motor_uhr where id = 1"),
  ursprung: await H.q("select art, version from public.netz_echt_ursprung order by art"),
});
const stufeVon = async (k, a, n) => (await H.eins("select public.netz_motor_stufe($1, $2, $3, null, false) r", [k, a, n])).r;
const einstufen = async (art, element) => {
  const rpc = "select public.netz_schutz_einstufen($1, $2, 'frei', $3, true, 'banc netz-echt-fortsetzen') r";
  let r = await H.als("chefin", rpc, [art, element, 0]);
  const m = typeof r === "string" && r.match(/^PT409 .*Version (\d+)/);
  if (m) r = await H.als("chefin", rpc, [art, element, Number(m[1])]);
  if (typeof r === "string") throw new Error(`einstufen ${art} ${element}: ${r}`);
};
const glocken = async () => (await H.eins("select count(*)::int n from public.notifications where typ = 'netz_motor'")).n;

beforeAll(async () => {
  db = await weltAufbauen();
  H = helfer(db);
  await H.q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await H.schalter(KEYS);
  await H.q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await H.q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`, [EL, VW]);
  for (const [id, name, schritte] of ABL) {
    await H.q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, name, J(schritte)]);
  }
  // une ligne de niveau AVANT la décision (donc dans son instantané) : la paie à 0
  await H.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'lohn_monat', 'alle', 0)");
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · netz-echt-fortsetzen — ① AUS, ② refus", () => {
  it("① AUS : 55000 (Leitung, Mitarbeiter) avant toute lecture ; rien écrit", async () => {
    const vor = await zustand();
    expect(await H.als("chefin", RPC)).toMatch(/^55000 Fortsetzen im Cockpit ist nicht freigeschaltet \(netz:echt_fortsetzen_1202\)/);
    expect(await H.als("ma", RPC)).toMatch(/^55000 .*netz:echt_fortsetzen_1202/);
    await H.schalter({ "netz:echt_fortsetzen_1202": "aus" });
    expect(await H.als("chefin", RPC)).toMatch(/^55000 .*netz:echt_fortsetzen_1202/);
    expect(await zustand()).toEqual(vor);
  });

  it("② AN : Mitarbeiter et anonyme refusés (42501) ; aucune décision → « Keine Entscheidung der Eigentümerin vorhanden » ; rien écrit", async () => {
    await H.schalter({ "netz:echt_fortsetzen_1202": "an", "netz:echt_anwenden_1202": "an" });
    const vor = await zustand();
    expect(await H.als("ma", RPC)).toMatch(/^42501 /);
    expect(await H.als("anon", RPC)).toMatch(/^42501 /);
    expect(await H.roh(RPC)).toMatch(/^42501 /);   // service_role / sans compte : pas la Leitung
    expect(await H.als("chefin", RPC)).toMatch(/^55000 Keine Entscheidung der Eigentümerin vorhanden$/);
    expect(await zustand()).toEqual(vor);
  });
});

describe("NETZ · netz-echt-fortsetzen — ③ ④ pause puis fortsetzen = la décision", () => {
  let D; let ent; let pause; let fort;
  beforeAll(async () => {
    await einstufen("ablauf", "pruefung_folge"); await einstufen("schritt", "pruefung_folge#1");
    // classée « frei » : une ligne à 3 pour les rappels de l'étape, dans l'instantané de la décision
    await H.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('schritt', 'pruefung_folge#1', 'erinnern', 3)");
    ent = await H.roh("select public.netz_echt_anwenden() r");
    D = await H.eins("select * from public.netz_steuerung_versionen where version = $1", [ent.version]);
  });

  it("③ juste après netz_echt_anwenden : { schon_aktiv }, aucune version", async () => {
    expect(ent).toMatchObject({ version: 2, schon_angewendet: false });
    const vor = await zustand();
    expect(await H.als("chefin", RPC)).toEqual({ schon_aktiv: true, version: 2 });   // r3 : hors pause, rien d'écrit
    expect(await zustand()).toEqual(vor);
    expect((await stufeVon("starten", "pruefung_folge", 1)).stufe).toBe(3);
  });

  it("④ ⏸ : la version de test ; la décision n'est plus en vigueur (défaut 1, testmodus)", async () => {
    pause = await H.als("chefin", "select public.netz_steuerung_zurueck(1, 'Im Cockpit pausiert', null) r");
    expect(pause).toMatchObject({ version: 3, zurueck_auf: 1, mit_simulation: false });
    expect((await H.eins("select public.netz_motor_testmodus() r")).r).toBe(true);
    expect((await stufeVon("starten", "pruefung_folge", 1)).stufe).toBe(1);
    expect(await H.als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: false, automatisch: false });
    // pendant la pause : une ligne baissée en direct, une ligne née après la décision
    await H.q("update public.netz_motor_stufen set stufe = 1 where element = 'pruefung_folge#1' and aktion = 'erinnern'");
    await H.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'unbekannt_spaeter', 'alle', 1)");
    // netz_steuerung_zurueck vers la décision : refusé sans simulation (le problème que la RPC résout)
    expect(await H.als("chefin", "select public.netz_steuerung_zurueck(2, 'zurück', null) r")).toMatch(/^55000 .*nur mit Simulation/);
  });

  it("④ ▶ : UNE version (zurueck_auf = décision, grund, la Leitung) ; état = la décision champ par champ ; « in Kraft »", async () => {
    fort = await H.als("chefin", RPC);
    expect(fort).toMatchObject({ schon_aktiv: false, version: 4, entscheidung: 2, testmodus: false,
      nicht_exakt: [{ art: "ablauf", element: "unbekannt_spaeter", aktion: "alle", stufe: 1 }] });
    const v = await H.eins("select * from public.netz_steuerung_versionen where version = 4");
    expect(v).toMatchObject({ art: "zurueck", zurueck_auf: 2, grund: "Im Cockpit fortgesetzt", geaendert_von: CHEFIN, wer: null, simulation_id: null });
    expect(v.simulation_bericht).toMatch(/Ohne neue Simulation.*Version 2/);
    const w = (await H.eins("select public.netz_motor_werte() r")).r;
    expect(w).toEqual(D.werte);
    for (const k of ["testmodus", "stufe_max", "stufen_standard", "schutz_extra", "max_glocken_pro_lauf", "max_glocken_pro_empfaenger_tag"]) expect(w[k], k).toEqual(D.werte[k]);
    expect(w).toMatchObject({ testmodus: false, stufe_max: 3, stufen_standard: { starten: 3, schliessen: 3, erinnern: 3, weitergeben: 3 } });
    const zeilen = (await H.eins("select public.netz_steuerung_stufen_jetzt() r")).r;
    for (const z of D.stufen) expect(zeilen, J(z)).toContainEqual(z);
    expect(zeilen).toContainEqual({ art: "schritt", element: "pruefung_folge#1", aktion: "erinnern", stufe: 3 });   // baissée pendant la pause : rendue
    expect(zeilen).toContainEqual({ art: "ablauf", element: "unbekannt_spaeter", aktion: "alle", stufe: 1 });   // née après : jamais remontée
    expect(v.werte).toEqual(D.werte);   // l'instantané de la version neuve = celui de la décision
    // « in Kraft » : la condition R5 de 000510, l'état de l'écran, le défaut 3 pour un élément « frei »
    expect((await H.eins("select public.netz_echt_standard_frei() r")).r).toBe(true);
    expect(await H.als("chefin", "select public.netz_echt_status() r")).toEqual({ echt: true, automatisch: true });
    for (const k of AKT) expect((await stufeVon(k, "pruefung_folge", 1)).stufe, k).toBe(3);
    expect((await stufeVon("starten", "unbekannt_spaeter", 1)).stufe).toBe(1);
    expect((await H.eins("select version from public.netz_echt_entscheidung where id = 1")).version).toBe(4);   // le pointeur suit
    expect((await H.eins("select version from public.netz_motor_einstellungen where id = 1")).version).toBe(4);
    expect(J(await H.als("chefin", "select public.netz_steuerung_versionen() r"))).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
  });

  it("④ paie : toujours 0 (ligne et défaut) ; jamais plus que la décision", async () => {
    for (const k of AKT) expect((await stufeVon(k, "lohn_monat", 1)), k).toMatchObject({ stufe: 0, schutz: "paie" });
    expect((await H.eins("select stufe from public.netz_motor_stufen where element = 'lohn_monat'")).stufe).toBe(0);
    const s = await H.q("select stufe from public.netz_motor_stufen");
    expect(Math.max(...s.map((x) => x.stufe))).toBeLessThanOrEqual(3);
  });

  it("④ double clic : { schon_aktiv }, aucune version de plus", async () => {
    const vor = await zustand();
    expect(await H.als("chefin", RPC)).toEqual({ schon_aktiv: true, version: 4 });
    expect(await zustand()).toEqual(vor);
  });

  it("④ gardes de netz_echt_anwenden : clé de la décision, stufen, testmodus forcé, garde-fous élargis, Echtbetrieb → 55000", async () => {
    await H.als("chefin", "select public.netz_steuerung_zurueck(3, 'Im Cockpit pausiert', null) r");
    const vor = await zustand();
    for (const [k, w, re] of [["netz:echt_anwenden_1202", "aus", /netz:echt_anwenden_1202/], ["netz:stufen_1201", "aus", /netz:stufen_1201/],
      ["netz:testmodus_1201", "an", /netz:testmodus_1201/], ["netz:schutz_erweitert_1202", "aus", /netz:schutz_erweitert_1202/],
      ["netz:echtbetrieb_freigabe", "aus", /netz:echtbetrieb_freigabe/], ["netz:steuerung_1201", "aus", /Steuerung des Netzes ist ausgeschaltet/]]) {
      const alt = (await H.eins("select value->>$1 v from public.app_config where key = 'read_from'", [k])).v;
      await H.schalter({ [k]: w });
      const r = await H.als("chefin", RPC);
      expect(r, k).toMatch(/^55000 /); expect(r, k).toMatch(re);
      await H.schalter({ [k]: alt });
    }
    expect(await zustand()).toEqual(vor);
    expect(await H.als("chefin", RPC)).toMatchObject({ version: 6, entscheidung: 2 });   // r3 : toujours l'ORIGINE
  });

  it("r3 (2)(3) : hors pause rien d'écrit (une baisse de la Leitung tient, echt_seit intact) ; deux cycles ⏸/▶ : l'origine reste D, la baisse d'une ligne née après D tient", async () => {
    expect(await H.q("select art, version from public.netz_echt_ursprung")).toEqual([{ art: "entscheidung", version: 2 }]);
    // la Leitung baisse la ligne née après D (1 → 0) pendant le réel
    await H.q("update public.netz_motor_stufen set stufe = 0 where element = 'unbekannt_spaeter'");
    await H.q("update public.netz_motor_uhr set echt_seit = now() - interval '3 days' where id = 1");
    const vor = await zustand();
    expect(await H.als("chefin", RPC)).toEqual({ schon_aktiv: true, version: 6 });
    expect(await zustand()).toEqual(vor);   // ni version, ni ligne, ni echt_seit
    for (let zyklus = 1; zyklus <= 2; zyklus += 1) {
      expect(await H.als("chefin", "select public.netz_steuerung_zurueck(1, 'Im Cockpit pausiert', null) r"), `⏸ ${zyklus}`).toMatchObject({ zurueck_auf: 1 });
      const r = await H.als("chefin", RPC);
      expect(r, `▶ ${zyklus}`).toMatchObject({ schon_aktiv: false, entscheidung: 2, nicht_exakt: [{ element: "unbekannt_spaeter", stufe: 0 }] });
      expect((await H.eins("select stufe from public.netz_motor_stufen where element = 'unbekannt_spaeter'")).stufe, `▶ ${zyklus}`).toBe(0);
      expect((await H.eins("select public.netz_motor_werte() r")).r).toEqual(D.werte);
      expect((await H.eins("select version from public.netz_echt_entscheidung where id = 1")).version).toBe(r.version);   // le pointeur suit
      expect(await H.q("select art, version from public.netz_echt_ursprung")).toEqual([{ art: "entscheidung", version: 2 }]);   // l'origine ne bouge pas
    }
  });
});

describe("NETZ · netz-echt-fortsetzen — ⑤ R3a : pas de rattrapage, pas de salve", () => {
  let vorUhr; let n0; let tick;
  beforeAll(async () => {
    const heute = (await H.eins("select (now() at time zone 'Europe/Berlin')::date::text t")).t;
    await H.q("select set_config('tb.heute', $1, false)", [heute]);
    // un arriéré (échéances passées, sans dossier : herkunft motor) et un passage réel AVANT la pause
    for (let i = 0; i < 6; i += 1) {
      await H.q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, funktion_id, traeger, frist, eroeffnet_am)
        values ('pruefung_folge', 1, $1, 'motor', 'verwaltung', $2, '2026-10-01', '2026-10-01 08:00+00')`, [`r${i}`, VW]);
    }
    await H.q("select public.netz_motor_ticken() r");
    await H.q("select public.netz_motor_ticken() r");
    vorUhr = (await H.eins("select echt_seit from public.netz_motor_uhr where id = 1")).echt_seit;
    // une proposition réelle en attente, née avant la pause
    await H.q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, simuliert, erstellt_am)
      values ('erinnern:banc:fort', 'erinnern', 'pruefung_folge', 1, 'pruefung_folge:fort', 1, 'vorgeschlagen', false, now() - interval '1 hour')`);
    // ⏸ puis ▶, SANS passage entre les deux
    await H.als("chefin", "select public.netz_steuerung_zurueck(1, 'Im Cockpit pausiert', null) r");
    expect((await H.als("chefin", RPC)).schon_aktiv).toBe(false);
    n0 = await glocken();
    tick = (await H.eins("select public.netz_motor_ticken() r")).r;
  });

  it("⑤ ▶ remet echt_seit à nul ; le passage suivant est un départ réel NEUF : 0 cloche, l'attente d'avant tombe", async () => {
    expect(vorUhr).not.toBe(null);
    expect(tick.lauf).toBe("echt");
    const u = (await H.eins("select echt_seit from public.netz_motor_uhr where id = 1")).echt_seit;
    expect(u).not.toBe(null);
    expect(new Date(u).getTime()).toBeGreaterThan(new Date(vorUhr).getTime());
    expect(await glocken()).toBe(n0);
    expect((await H.eins("select zustand from public.netz_motor_aktionen where schluessel = 'erinnern:banc:fort'")).zustand).toBe("hinfaellig");
    const n1 = await glocken();
    await H.q("select public.netz_motor_ticken() r");
    expect((await glocken()) - n1).toBeLessThanOrEqual(10);   // plafond par passage (R3a/C)
  });
});

describe("NETZ · netz-echt-fortsetzen — ⑥ la VRAIE 000520 (« alles »)", () => {
  const frei = async () => (await H.eins("select public.netz_echt_alles_frei() r")).r;
  const lohn = async () => Math.max(...(await Promise.all(AKT.map(async (k) => (await stufeVon(k, "lohn_abrechnung", 1)).stufe))));
  // 000520 n° 6 (A) : sous la décision, un élément NON CLASSÉ (« neu ») reste ≤ 1 ; classé « frei » par la Leitung : 3
  const alle = async (a) => Promise.all(AKT.map(async (k) => (await stufeVon(k, a, 1))));
  const neuPruefen = async (wo) => {
    for (const x of await alle("banc_neu")) expect(x, `${wo} banc_neu`).toMatchObject({ schutz: "neu", darf_3: false });
    expect(Math.max(...(await alle("banc_neu")).map((x) => x.stufe)), `${wo} banc_neu ≤ 1`).toBeLessThanOrEqual(1);
  };
  it("⑥ « alles » plus récente : remise après ⏸ (paie ≤ 1, son pointeur suit, l'origine reste) ; la branche de netz_steuerung_zurueck ; cas voulu", async () => {
    await H.q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
      ('banc_neu', 'Fotodokumentation', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Fotos ablegen","frist_werktage":1}]'),
      ('banc_frei', 'Materialliste', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Liste schreiben","frist_werktage":1}]'),
      ('banc_drei', 'Werkzeugpflege', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Werkzeug prüfen","frist_werktage":1}]')`);
    // 000520 n° 7 : un Ablauf classé, avec une ligne de niveau 3 DANS l'instantané de « alles » (D)
    await einstufen("ablauf", "banc_drei"); await einstufen("schritt", "banc_drei#1");
    await H.q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'banc_drei', 'starten', 3)");
    await H.schalter({ "netz:echt_alles_1202": "an" });
    const a = await H.roh("select public.netz_echt_alles_anwenden() r");
    expect(a).toMatchObject({ schon_angewendet: false, in_kraft: true });
    const A = a.version;
    expect(await frei()).toBe(true);
    expect((await stufeVon("starten", "lohn_abrechnung", 1)).schutz).toBe("paie");
    expect(await lohn()).toBe(1);   // la paie à 1 sous la décision (proposée seulement)
    expect(await H.als("chefin", RPC)).toEqual({ schon_aktiv: true, version: A });   // en vigueur, réel : rien
    await neuPruefen("alles");
    expect(Math.max(...(await alle("banc_frei")).map((x) => x.stufe))).toBeLessThanOrEqual(1);   // pas encore classé : « neu »
    await einstufen("ablauf", "banc_frei"); await einstufen("schritt", "banc_frei#1");
    for (const x of await alle("banc_frei")) expect(x, "banc_frei classé").toMatchObject({ stufe: 3, schutz: null });
    // la branche spéciale : la Leitung revient VOLONTAIREMENT sur la version d'avant « alles » — le défaut 3 reste, « alles » s'éteint
    const vorher = (await H.eins("select vorher_version v from public.netz_echt_alles where id = 1")).v;
    const z = await H.als("chefin", "select public.netz_steuerung_zurueck($1, 'Zurück vor alles', null) r", [vorher]);
    expect(z).toMatchObject({ zurueck_auf: vorher, mit_simulation: false });
    expect((await H.eins("select public.netz_motor_werte() r")).r.stufen_standard).toEqual({ starten: 3, schliessen: 3, erinnern: 3, weitergeben: 3 });
    expect(await frei()).toBe(false);
    expect(await lohn()).toBe(0);
    expect((await H.als("chefin", RPC)).schon_aktiv).toBe(true);   // réel : fortsetzen ne fait rien
    // puis ⏸ + ▶ : la décision de la propriétaire (« alles ») revient — voulu (M3)
    for (let zyklus = 1; zyklus <= 2; zyklus += 1) {
      expect(await H.als("chefin", "select public.netz_steuerung_zurueck(1, 'Im Cockpit pausiert', null) r")).toMatchObject({ zurueck_auf: 1 });
      expect(await frei()).toBe(false);
      expect(await lohn()).toBe(0);
      const r = await H.als("chefin", RPC);
      expect(r, `▶ ${zyklus}`).toMatchObject({ schon_aktiv: false, entscheidung: A });
      expect(await frei(), `▶ ${zyklus}`).toBe(true);
      expect((await H.eins("select public.netz_echt_standard_frei() r")).r).toBe(true);
      expect(await lohn(), `▶ ${zyklus}`).toBe(1);   // jamais plus que 1
      await neuPruefen(`▶ ${zyklus}`);   // non classé : ≤ 1 après ⏸/▶
      for (const x of await alle("banc_frei")) expect(x, `▶ ${zyklus} banc_frei`).toMatchObject({ stufe: 3, schutz: null });   // classé « frei » : 3 de nouveau
      expect((await H.eins("select version from public.netz_echt_alles where id = 1")).version).toBe(r.version);
      expect((await H.eins("select vorher_version v from public.netz_echt_alles where id = 1")).v).toBe(vorher);
      expect(await H.q("select art, version from public.netz_echt_ursprung order by art")).toEqual([{ art: "alles", version: A }, { art: "entscheidung", version: 2 }]);
      expect(await H.als("chefin", "select public.netz_echt_status() r")).toMatchObject({ echt: true, automatisch: true, alles: true });
    }
    // 000520 n° 7 : banc_drei reçoit une étape 2 jamais classée — l'Ablauf devient « neu » (sujet par sujet) ; sa ligne de D est à 3
    const drei = async () => (await H.eins("select public.netz_motor_stufe('starten', 'banc_drei', null, null, false) r")).r;
    const dreiZeile = async () => (await H.eins("select stufe from public.netz_motor_stufen where art = 'ablauf' and element = 'banc_drei' and aktion = 'starten'")).stufe;
    expect((await H.q("select stufe from public.netz_steuerung_versionen v, jsonb_to_recordset(v.stufen) x(art text, element text, aktion text, stufe int) where v.version = $1 and x.element = 'banc_drei'", [A]))).toEqual([{ stufe: 3 }]);
    expect(await drei()).toMatchObject({ stufe: 3, schutz: null });
    await H.q(`update public.tagesbericht_ablaeufe set schritte = schritte || '[{"nr":2,"funktion_id":"verwaltung","titel":"Nachbestellen","frist_werktage":1}]'::jsonb where id = 'banc_drei'`);
    expect((await H.eins("select public.netz_motor_schutz_element('ablauf', 'banc_drei') r")).r).toBe("neu");
    expect(await dreiZeile()).toBe(3);
    expect(await drei()).toMatchObject({ stufe: 1, schutz: "neu" });   // plafond à la LECTURE (ligne encore à 3)
    // ⏸ / ▶ : la ligne de D (3) sur un sujet devenu « neu » est remise à 1 — pas d'erreur du setter — et dite dans nicht_exakt
    expect(await H.als("chefin", "select public.netz_steuerung_zurueck(1, 'Im Cockpit pausiert', null) r")).toMatchObject({ zurueck_auf: 1 });
    const n1 = await H.als("chefin", RPC);
    expect(n1).toMatchObject({ schon_aktiv: false, entscheidung: A });
    expect(n1.nicht_exakt).toEqual(expect.arrayContaining([{ art: "ablauf", element: "banc_drei", aktion: "starten", stufe: 1 }]));
    expect(await dreiZeile()).toBe(1);
    expect(await drei()).toMatchObject({ stufe: 1, schutz: "neu" });
    expect(await frei()).toBe(true);
    // la Leitung classe ce qui est ouvert pour banc_drei ; au ⏸ / ▶ suivant, le 3 de D revient (jamais plus)
    const offen = (await H.als("chefin", "select public.netz_schutz_einstufung() r")).offen.filter((z) => String(z.element).startsWith("banc_drei"));
    expect(offen.length).toBeGreaterThan(0);
    for (const z of offen) await einstufen(z.art, z.element);
    expect((await H.eins("select public.netz_motor_schutz_element('ablauf', 'banc_drei') r")).r).toBeNull();
    expect(await H.als("chefin", "select public.netz_steuerung_zurueck(1, 'Im Cockpit pausiert', null) r")).toMatchObject({ zurueck_auf: 1 });
    const n2 = await H.als("chefin", RPC);
    expect(n2).toMatchObject({ schon_aktiv: false, entscheidung: A });
    expect(n2.nicht_exakt.filter((x) => x.element === "banc_drei")).toEqual([]);
    expect(await dreiZeile()).toBe(3);
    expect(await drei()).toMatchObject({ stufe: 3, schutz: null });
    expect(await H.q("select art, version from public.netz_echt_ursprung order by art")).toEqual([{ art: "alles", version: A }, { art: "entscheidung", version: 2 }]);
    // l'origine « alles » est un instantané de 000520 : aucune ligne de paie au-dessus de 1
    expect((await H.q("select stufe from public.netz_motor_stufen s where public.netz_motor_schutz_element(s.art, s.element) = 'paie'")).every((x) => x.stufe <= 1)).toBe(true);
    expect((await H.q("select stufe from public.netz_motor_stufen s where public.netz_motor_schutz_element(s.art, s.element) = 'neu'")).every((x) => x.stufe <= 1)).toBe(true);
  });
});

describe("NETZ · netz-echt-fortsetzen — ⑦ objets, ⑧ inverse", () => {
  it("⑦ SECURITY DEFINER, search_path '', aucun paramètre ; authenticated seul", async () => {
    const r = await H.eins(`select p.prosecdef, p.proconfig, p.pronargs, has_function_privilege('authenticated', p.oid, 'execute') auth,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('service_role', p.oid, 'execute') srv,
        has_function_privilege('public', p.oid, 'execute') pub
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'netz_echt_fortsetzen'`);
    expect(r).toEqual({ prosecdef: true, proconfig: ['search_path=""'], pronargs: 0, auth: true, anon: false, srv: false, pub: false });
    expect(await H.eins(`select has_table_privilege('authenticated', 'public.netz_echt_ursprung', 'select') a, has_table_privilege('anon', 'public.netz_echt_ursprung', 'select') n,
        has_table_privilege('service_role', 'public.netz_echt_ursprung', 'update') u, (select relrowsecurity from pg_class where oid = 'public.netz_echt_ursprung'::regclass) rls`))
      .toEqual({ a: false, n: false, u: false, rls: true });   // r3 : la table des origines — personne ne l'écrit hors de la fonction
  });

  it("⑧ inverse : 55000 sous la clé ; AUS → la fonction seule tombe, rien effacé", async () => {
    expect(INV).not.toMatch(/\b(delete|truncate)\b/i);
    expect(INV.replace(/--[^\n]*/g, "")).not.toMatch(/drop\s+(table|column)/i);
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    const vor = await zustand();
    await H.schalter({ "netz:echt_fortsetzen_1202": "aus" });
    await db.exec(INV);
    expect((await H.eins("select count(*)::int n from pg_proc where proname = 'netz_echt_fortsetzen'")).n).toBe(0);
    expect(await zustand()).toEqual(vor);
  });
});
