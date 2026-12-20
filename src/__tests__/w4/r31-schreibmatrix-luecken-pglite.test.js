// ============================================================
//  Release 3.1 · Befund A1 (27.10.2026) — LES CLÉS SANS LIGNE DE MATRICE
//
//  20261027110000_w4_schreibmatrix_luecken.sql juge les clés de domaine que
//  la matrice écarte (une méthode hors porte les écrit). Ce banc :
//   ① 16 rôles (15 profils Dispo + Mitarbeiter) × les clés des lacunes :
//      écrit exactement qui porte l'un des domaines (SCHREIB_BEREICHE de
//      roles.js, pas une liste recopiée) ; le Mitarbeiter garde son repli ;
//   ② le semis des droits nommés schreiben.<bereich> est celui de roles.js ;
//   ③ les chemins hors porte mesurés (cascade plan, Verwaltung
//      mitarbeiterEntfernt, Durchführung → notation) passent ;
//   ④ le levier de la matrice désarme aussi les lacunes ;
//   ⑤ l'inventaire est complet : toute clé que la dérivation écarte est soit
//      jugée ici, soit nommée comme restant au repli lesbar.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SCHREIB_BEREICHE, ALLE_PROFILE } from "../../lib/roles.js";
import { matrixAusDemCode } from "../bugs947/l15/_matrix-aus-dem-code.js";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

/** La table des lacunes, telle que la migration la pose (clé → domaines). */
export const LUECKEN = {
  "state:notation": ["notation", "durchfuehrung", "plan"],
  "state:fuhrpark": ["fuhrpark", "verwaltung", "plan"],
  "state:material": ["material", "verwaltung", "plan"],
  "state:anschlaege": ["anschlaege"],
  "state:anschlag_lesungen": ["lesequittung", "anschlaege"],
  "state:koordination": ["koordination"],
  "state:unterkunft": ["unterkunft", "verwaltung", "plan"],
  "state:fahrgemeinschaft": ["fahrgemeinschaft", "verwaltung", "plan"],
  "state:personalakte": ["verwaltung"],
  "state:dateien_status": ["dateien", "plan", "anschlaege"],
  "state:dateien_archiv": ["dateien", "plan"],
};

/** Clés que la dérivation écarte et qui RESTENT au repli lesbar (doc §Reste). */
export const REST_LESBAR = [
  "app:demoglobal", "state:anwesen", "state:aufgabenerinnerung",
  "state:brett", "state:brettack", "state:chatindex", "state:conf", "state:conf2",
  "state:dokumente", "state:dossiers",
  "state:durchfuehrung", "state:eventlog", "state:eventlog_archiv", "state:eventlog_archiv_stand",
  "state:eventlog_stand", "state:fahrgemeinschaften", "state:fileindex",
  "state:hinweise", "state:sentinelle",
  "state:wa",
  "state:wa_ohne", // 06.11.2026 LAUF 4 · ma-erreichbarkeit tour 9 : la liste des orphelines de state:wa, même droit (Ergänzung S1, 20261106150500)
  "state:dispomsgs", // 03.11.2026 Dispo-Team : écrit sans porte, comme le Showroom — aucun droit nouveau (Inhaber)
];
/** G41 (Proprietaire 09.11.2026, 20261109110100) : les deux journaux quittent le repli
 *  lesbar ; ils sont jugés par la table des lacunes et écrits en ajout seul
 *  (banc g41-planwoche-journale-pglite). */
export const G41_JOURNALE = ["state:admin_reset_audit", "state:kaskade_journal"];
/** Lacunes passées dans la matrice, avec leurs domaines (R33 : 20261029120200). */
const IN_DER_MATRIX = ["state:material"];
/** Clés écartées mais jugées par une branche NOMMÉE de app_state_schreibbar. */
const EIGENE_ZWEIGE = ["state:verwaltung", "state:woerterbuch", "state:nachweis",
  // 11.11.2026 · express 31l (PR-dispo-c-07) : setMsgs rejoue une fonction après collision par un
  // sSet("state:msgs") direct. Avant, la même écriture passait par spiegelSchreiben → sSet (même clé,
  // même RLS) que la dérivation ne lit pas. Aucun droit ne change : côté Dispo, la clé est jugée par la
  // branche S1 app_state_dispo_schreib_urteil (Ergänzung 'state:msgs', 20261103180000, EIN 180290) ;
  // côté Mitarbeiter, le repli lesbar reste (r35 : ses seules lignes). Prouvé par ⑥.
  "state:msgs"];
/** rot-c (10.12) · Nachtrag terrain (M3-NT 08.12, 1b269350b1 / 2f79cb9fd4, clé projekte:nachtrag_terrain_1208) : la dérivation
 *  écarte ces deux clés — nachtragTerrainRepository.js les écrit par sSet derrière torWache(NACHWEIS_BEREICH) / torWache("nachtrag")
 *  tenues dans des variables (pruefen(wacheTerrain|wacheVoll, …)), forme qu'elle ne lit pas. Le serveur les juge : la matrice
 *  (20261208011700 ② : nachtraege + nachtrag_nachweis ; mehrleistungen + nachtrag_nachweis, nachtrag) ET la garde de champ
 *  trg_18n_nachtrag_terrain (③). Vérifié en base au ⑤. */
const NACHTRAG_TERRAIN = { "state:nachtraege": ["nachtrag_nachweis"], "state:mehrleistungen": ["nachtrag", "nachtrag_nachweis"] };

const soll = (key) => new Set(LUECKEN[key].flatMap((b) => SCHREIB_BEREICHE[b].standard));
const uid = (i) => `00000000-0000-4000-8000-0000031a${String(i).padStart(4, "0")}`;
const MA = uid(99);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

async function als(sub, fn) {
  const claims = JSON.stringify({ sub, user_role: "dispo", role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Réécrit la valeur stockée telle quelle : seule la RLS juge, aucune garde de champ. */
const zuruecksetzen = (sub, key) => als(sub, () =>
  q("update public.app_state set value = value, updated_at = now() where key = $1 returning key", [key]));
const urteil = (sub, fn, key) => als(sub, async () =>
  (await q(`select public.${fn}($1) as u`, [key]))[0].u);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const konten = ALLE_PROFILE.map((p, i) => [uid(i), `${p}31@test`, "dispo", p]);
  konten.push([MA, "ma31@test", "mitarbeiter", null]);
  for (const [id, email, role, drole] of konten) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)", [id, email, role, drole]);
  }
  for (const k of Object.keys(LUECKEN))
    await db.query("insert into public.app_state (key, value) values ($1, '{}') on conflict (key) do nothing", [k]);
}, 300000);   // S1 03.11 : toute la chaîne rejouée dépasse les 20 s par défaut sous charge

describe("R3.1 · Schreibmatrix-Lücken", () => {
  it("① 16 rôles × clés des lacunes : écrit exactement qui porte l'un des domaines", async () => {
    const ist = {}, erwartet = {};
    for (const key of Object.keys(LUECKEN)) {
      ist[key] = []; erwartet[key] = [...soll(key)].sort();
      for (const [i, p] of ALLE_PROFILE.entries())
        if ((await zuruecksetzen(uid(i), key)).length > 0) ist[key].push(p);
      ist[key].sort();
    }
    expect(ist).toEqual(erwartet);
  });

  it("① le Mitarbeiter : la lacune se tait, son repli d'avant reste", async () => {
    for (const key of Object.keys(LUECKEN)) {
      expect(await urteil(MA, "app_state_luecken_urteil", key), key).toBeNull();
      expect(await urteil(MA, "app_state_schreibbar", key), key)
        .toBe(await urteil(MA, "app_state_lesbar", key));
    }
  });

  it("② le semis de schreiben.<bereich> est celui de roles.js (administrator toujours)", async () => {
    const bereiche = [...new Set(Object.values(LUECKEN).flat())];
    for (const b of bereiche) {
      const ist = (await q(
        "select rolle::text as r from public.role_permissions where permission = $1 order by 1", ["schreiben." + b]))
        .map((x) => x.r);
      const erw = (await q(
        "select distinct public.rolle_aus_drole('dispo', d)::text as r from unnest($1::text[]) d order by 1",
        [SCHREIB_BEREICHE[b].standard])).map((x) => x.r);
      expect(ist, b).toEqual(erw);
      expect(ist, b).toContain("administrator");
    }
  });

  it("③ les chemins hors porte mesurés passent", async () => {
    const wer = (p) => uid(ALLE_PROFILE.indexOf(p));
    // Durchführung → notation (bewertungEinmalig / Zuruecknehmen) : teamleiter, lohn
    for (const p of ["teamleiter", "lohn"])
      expect((await zuruecksetzen(wer(p), "state:notation")).length, p).toBe(1);
    // Verwaltung mitarbeiterEntfernt → fuhrpark, material
    for (const k of ["state:fuhrpark", "state:material"])
      expect((await zuruecksetzen(wer("verwaltung"), k)).length, k).toBe(1);
    // Baustellen-Kaskade (plan) → les trois
    for (const k of ["state:notation", "state:fuhrpark", "state:material"])
      expect((await zuruecksetzen(wer("einsatzleiter"), k)).length, k).toBe(1);
  });

  it("④ le levier de la matrice désarme aussi les lacunes", async () => {
    const kraft = uid(ALLE_PROFILE.indexOf("kraftstoff"));
    expect((await zuruecksetzen(kraft, "state:material")).length).toBe(0);
    await db.exec("update public.app_state_matrix_schalter set scharf = false");
    try {
      expect((await zuruecksetzen(kraft, "state:material")).length).toBe(1);
    } finally {
      await db.exec("update public.app_state_matrix_schalter set scharf = true");
    }
  });

  it("⑤ l'inventaire est complet : chaque clé écartée est jugée ici ou nommée au repli", async () => {
    const aus = matrixAusDemCode(process.cwd());
    const gardee = new Set(aus.paare.map(([k]) => k));
    const ecartees = new Set([...aus.offen.keys(), ...aus.ausnahmen.keys(), ...aus.befreit.keys(),
      ...aus.exaktAlle.map((e) => e.schluessel)].filter((k) => !gardee.has(k)));
    const bekannt = new Set([...Object.keys(LUECKEN), ...REST_LESBAR, ...G41_JOURNALE, ...EIGENE_ZWEIGE, ...Object.keys(NACHTRAG_TERRAIN)]);
    expect([...ecartees].filter((k) => !bekannt.has(k)).sort(), "clé écartée sans verdict").toEqual([]);
    // rot-c (10.12) : le verdict Nachtrag terrain — la matrice serveur porte EXACTEMENT ces domaines (au moins), et la garde existe
    for (const [k, bs] of Object.entries(NACHTRAG_TERRAIN))
      expect((await q("select bereich from public.app_state_schreibmatrix where grundschluessel = $1", [k])).map((r) => r.bereich).filter((b) => bs.includes(b)).sort(), k).toEqual([...bs].sort());
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_18n_nachtrag_terrain' and tgrelid = 'public.app_state'::regclass"))[0].n).toBe(1);
    // R33 · 27.10.2026 (coordination, variante A) : state:material est passee
    // dans la matrice (20261029120200) avec EXACTEMENT les domaines de sa lacune.
    expect(Object.keys(LUECKEN).filter((k) => gardee.has(k) && !IN_DER_MATRIX.includes(k)),
      "une lacune entrée dans la matrice").toEqual([]);
    for (const k of IN_DER_MATRIX)
      expect(aus.paare.filter(([x]) => x === k).map(([, b]) => b).sort(), k).toEqual([...LUECKEN[k]].sort());
  }, 120000);

  it("⑥ state:msgs : la branche nommée S1 juge le Dispo, le Mitarbeiter garde son repli", async () => {
    const [e] = await q("select recht from public.app_state_schreibmatrix_ergaenzung where muster = 'state:msgs'");
    expect(e && e.recht).toBe("schreiben.nachrichten|schreiben.plan|plan.write");
    const [{ schreiben_scharf }] = await q("select schreiben_scharf from public.app_state_matrix_schalter");
    expect(schreiben_scharf).toBe(true);
    for (const [i, p] of ALLE_PROFILE.entries()) {
      const zweig = await urteil(uid(i), "app_state_dispo_schreib_urteil", "state:msgs");
      expect(zweig, p).not.toBeNull();
      expect(await urteil(uid(i), "app_state_schreibbar", "state:msgs"), p).toBe(zweig);
    }
    expect(await urteil(MA, "app_state_dispo_schreib_urteil", "state:msgs")).toBeNull();
    expect(await urteil(MA, "app_state_schreibbar", "state:msgs"))
      .toBe(await urteil(MA, "app_state_lesbar", "state:msgs"));
  });

  it("la migration pose exactement la table des lacunes de ce banc", async () => {
    for (const [key, bs] of Object.entries(LUECKEN)) {
      const [{ r }] = await q("select public.app_state_luecken_rechte($1) as r", [key]);
      expect(r, key).toEqual(bs.map((b) => "schreiben." + b));
    }
    const [{ r }] = await q("select public.app_state_luecken_rechte('state:unbekannt') as r");
    expect(r).toBeNull();
  });
});
