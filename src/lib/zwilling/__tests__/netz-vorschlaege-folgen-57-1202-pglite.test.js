// ============================================================
//  M9 (02.12) — 20261202000900 : banc NOMINATIF. Les 57 propositions ouvertes lues en prod par M3 (02.12, 20:18Z, lecture
//  seule ; fixture vorschlaege-offen-1202.json : ids, tun, ablauf_id, nr, quelle, draht_id, erstellt_am ; dans anlass, tout
//  jeton non structurel est masqué en xN). Monde : le modèle prod, les deux décisions, le moteur en réel ; rien d'autre.
//  + les 4 gestes moteur réels exécutés du 02.12 (fixture motor-ausgefuehrt-1202.json, même masquage) : chacun a fermé une
//  des 57 (vorschlag_id = la ligne elle-même), qui restait « offen » (masquée seulement) → motor_erledigt.
//  Pour chaque ligne, le sort attendu. Aucun nom de personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const J = (x) => JSON.stringify(x);
const CLE = "netz:vorschlaege_folgen_1202";
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json"), "utf8")).ablaeufe;
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an" };

// rot-nv (12.12, PIN harnais) : 20261208014700 pose l'index unique partiel tagesbericht_netz_vorschlaege_offen_eindeutig
// (une proposition OUVERTE par tun/ablauf/nr/objet) APRÈS avoir fermé (⑥) les doublons ouverts. La fixture est l'état prod du
// 02.12, antérieur à cet index : elle contient la Glocke fz_protokoll primaire ET sa jumelle MA du protocole x19
// (4a9a6b12/6cb630be, d6126bfb/e39ca2ea) — un état que l'index interdit, d'où l'échec à l'insertion depuis 4130f47af5.
// Le monde est donc celui du 02.12 (sans 014700, dont aucune migration plus tardive ne dépend) ; 014700 est rejouée à la fin
// sur le résultat, dans l'ordre de prod. Aucune assertion d'hier touchée (hier : weltAufbauen()).
const EINDEUTIG_1208 = "20261208014700_netz_vorschlag_eindeutig.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const folgen = async () => (await eins("select public.netz_vorschlaege_folgen() r")).r;
const zeile = async (id) => eins("select stand, automatisch_grund, automatisch_aktion from public.tagesbericht_netz_vorschlaege where id = $1", [id]);
const geste = async (id) => eins("select aktion, zustand, stufe, simuliert from public.netz_motor_aktionen where schluessel = $1", ["starten:vorschlag:" + id]);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [EINDEUTIG_1208] });
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-02', false)");
  await schalter(KEYS);
  // chaque fonction du modèle a un titulaire (sinon le moteur note « kein_empfaenger » et la proposition reste)
  const funktionen = [...new Set(PROD.flatMap((a) => a.schritte.map((x) => x.funktion_id ?? x[0])))];
  for (const [i, f] of funktionen.entries()) {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $1, $2) on conflict do nothing", [f, i + 1]);
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
      (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01', null)`, [KONTEN.teamleiter.sub, f]);
  }
  for (const a of PROD) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing",
      [a.id, a.name, J(a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id ?? s[0], titel: s.titel ?? s[1], frist_werktage: 1 })))]);
  }
  await eins("select public.netz_echt_anwenden() r");
  await schalter({ "netz:echt_alles_1202": "an" });
  await eins("select public.netz_echt_alles_anwenden() r");
  await eins("select public.netz_motor_ticken() r");
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("les 57 propositions ouvertes de prod (02.12, 20:18Z ; ids et ablauf_id, Anlass masqué) : le sort de chacune", () => {
  // Sort attendu : S3 = automatisch/stufe3 (comme le Ja) ; PV = automatisch/periode_vorbei ; GO = un geste moteur
  // starten:vorschlag réel (niveau 3) ; RESTE = proposition à la Leitung (paie : niveau 1, le juge du moteur).
  const SORT = {
    ME: ["aa279742", "4a5ec52f", "8ba9add1", "13f3e109"],                      // fermées par le moteur lui-même (les 4 gestes)
    S3: ["9e036ea8", "2faef9d5", "74941a1b", "dda3e29c", "f95fab4c", "eec4dbb2", "7c18d33c", "f187eb53", "64dc3e61", "fec5ab02",
      "53b2e165", "1d362c6d", "4a9a6b12", "d6126bfb", "6cb630be", "e39ca2ea", "d9aa947e", "272fdcc4", "3512e9ad", "7b5a3a81",
      "b0476553", "65e88f8c", "26252e85", "165834fd", "515c8ebe", "882b77d7", "8685d16c", "cf659eaa", "d56b7bb6",
    ],
    PV: ["226a0292", "dac38ac9", "9c7015c4"],                                  // semaine 48, novembre ×2
    GO: ["30f53ce7", "e7ad4d03", "5a4a4c09", "b7427752", "40c7a1f1", "a897445c", "dba79758"],
    RESTE: ["dcf0a606", "a2ff480b", "552c6682", "411cd8b7", "6a19549c",        // tank_beleg_fehlt (paie)
      "aff356e4", "f16a0d8b", "c94c372d", "43c64749", "d3115547",              // fahrzeug_schaden (paie)
      "5a1e2d84", "ed39f7f1", "efe75845", "c9f50c68"],                         // projekt_controlling, monatsabschluss_lohn
  };
  const R = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/vorschlaege-offen-1202.json"), "utf8"));
  const MA = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/motor-ausgefuehrt-1202.json"), "utf8"));
  let passagen = 0;
  let vorAn = 0;
  beforeAll(async () => {
    for (const x of R) await q(`insert into public.tagesbericht_netz_vorschlaege (id, tun, ablauf_id, nr, anlass, quelle, draht_id, stufe, erstellt_am)
      values ($1, $2, $3, $4, $5, $6, $7, 1, $8)`, [x.id, x.tun, x.ablauf_id, x.nr, x.anlass, x.quelle, x.draht_id, x.erstellt_am]);
    for (const [i, a] of MA.entries()) await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorschlag_id, ablauf_id, nr, anlass,
        signal, stufe, schutz, simuliert, zustand, erstellt_am, erledigt_am, erledigt_von)
      values ($1, $2, $3, $4, $5, $6, 'glocke:tankbeleg_eingereicht', 3, 'kunde', false, 'ausgefuehrt', $7, $7, 'motor')`,
      [`prod:ausgefuehrt:${i}`, a.aktion, a.vorschlag_id, a.ablauf_id, a.nr, a.anlass, a.erledigt_am]);
    const liste0 = (await q("select count(*)::int n from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen' and not public.netz_motor_vorschlag_zu(v.id)"))[0].n;
    vorAn = liste0;
    await schalter({ [CLE]: "an" });
    for (;;) { const r = await folgen(); passagen += 1; if (r.stufe3 + r.motor_erledigt + r.periode_vorbei + r.gestartet === 0 || passagen > 9) break; }
    await eins("select public.netz_motor_ticken() r");
  });
  it("la liste couvre les 57, chaque id une seule fois ; deux passages de 25 + un passage vide", () => {
    expect(R).toHaveLength(57);
    const alle = Object.values(SORT).flat();
    expect(alle).toHaveLength(57);
    expect(new Set(alle).size).toBe(57);
    expect(new Set(R.map((x) => x.id.slice(0, 8)))).toEqual(new Set(alle));
    expect(passagen).toBe(3);
    expect(vorAn).toBe(53);   // ce que la Leitung voyait : 57 lignes « offen », dont 4 déjà fermées par le moteur (masquées)
  });
  it("chaque proposition a le sort attendu", async () => {
    const id = (k) => R.find((x) => x.id.startsWith(k)).id;
    for (const k of SORT.ME) {
      const z = await zeile(id(k));
      expect(z, k).toMatchObject({ stand: "automatisch", automatisch_grund: "motor_erledigt" });
      expect((await eins("select vorschlag_id from public.netz_motor_aktionen where id = $1", [z.automatisch_aktion])).vorschlag_id, k).toBe(id(k));
    }
    for (const k of SORT.S3) expect(await zeile(id(k)), k).toEqual({ stand: "automatisch", automatisch_grund: "stufe3", automatisch_aktion: null });
    for (const k of SORT.PV) expect(await zeile(id(k)), k).toMatchObject({ stand: "automatisch", automatisch_grund: "periode_vorbei" });
    for (const k of SORT.GO) {
      expect((await zeile(id(k))).stand, k).toBe("offen");
      expect(await geste(id(k)), k).toMatchObject({ aktion: "starten", stufe: 3, simuliert: false });
    }
    for (const k of SORT.RESTE) {
      expect(await zeile(id(k)), k).toEqual({ stand: "offen", automatisch_grund: null, automatisch_aktion: null });
      expect(await geste(id(k)), k).toBeUndefined();
    }
  });
  it("la paie reste une proposition : aucun geste moteur sur monatsabschluss_lohn, projekt_controlling, tank_beleg_fehlt, fahrzeug_schaden", async () => {
    const n = (await eins(`select count(*)::int n from public.netz_motor_aktionen where ablauf_id in
      ('monatsabschluss_lohn', 'projekt_controlling', 'tank_beleg_fehlt', 'fahrzeug_schaden') and not simuliert`)).n;
    expect(n).toBe(0);
  });
  it("20261208014700 rejouée ensuite (ordre de prod) : passe sur ce résultat, ne ferme aucune des 57 en doppelt_1208, l'index tient", async () => {
    await spielen(db, EINDEUTIG_1208);
    expect((await eins("select to_regclass('public.tagesbericht_netz_vorschlaege_offen_eindeutig')::text r")).r).toBe("tagesbericht_netz_vorschlaege_offen_eindeutig");
    const n = (await eins("select count(*)::int n from public.tagesbericht_netz_vorschlaege where id = any($1::uuid[]) and automatisch_grund = 'doppelt_1208'",
      [R.map((x) => x.id)])).n;
    expect(n).toBe(0);
  });
});

