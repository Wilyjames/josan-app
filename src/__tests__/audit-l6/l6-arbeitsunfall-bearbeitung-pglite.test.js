// ============================================================
//  AUDIT L6 (30.11.2026) · C26 — le Verbandbuch a une suite : « bearbeitet » et la BG-Unfallanzeige
//  (migration 20261130160200, read_from["arbeitsunfall:bearbeitung_1130"], AUS).
//  PGlite, toutes les migrations (monde team-t2k). Un seul monde : d'abord SANS la migration (le rouge :
//  aucune suite possible), puis avec.
//  DONNÉES INVENTÉES.
//   ① SANS : la table n'a aucune colonne d'état ; aucune porte pour noter la suite
//   ② AVEC, clé AUS : la porte refuse (42501) ; la ligne reste telle quelle
//   ③ AVEC, AN : Verwaltung (lesen.verbandbuch) marque bearbeitet, puis BG erstattet (date) ; nicht_noetig
//      vide la date ; le registre (Hergang, Körperteil…) n'est jamais réécrit ; le compte et l'heure de la
//      première main restent
//   ④ date future / avant l'accident / valeur inconnue → 22023 ; ligne inconnue → 42501
//   ⑤ Teamleiter, Einsatzleitung, MA : 42501
//   ⑥ verbandbuch_lesen rend les colonnes neuves ; la règle d'affichage (unfallStand) les lit
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN, code } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { unfallStand } from "../../modules/arbeitsunfall/logic.js";

const MIG = "20261130160200_arbeitsunfall_bearbeitung.sql";
// t7 (13.12.2026) : 20261213200200_n3_bg_frist (lot N3, cloche BG à échéance) exige les colonnes de MIG et s'arrête sans
// elles ; le monde « sans MIG » la laisse donc de côté, puis la rejoue après MIG (hier : absente du dépôt).
const N3 = migrationsListe().includes("20261213200200_n3_bg_frist.sql") ? ["20261213200200_n3_bg_frist.sql"] : [];
let db, rot;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'ma:arbeitsunfall' - 'arbeitsunfall:bearbeitung_1130') || excluded.value`,
  [JSON.stringify(o)]);
const ID = (n) => "00000000-0000-4000-8000-00000000a6a" + n;
const melden = (id, au, am = new Date(Date.now() - 2 * 86400e3).toISOString()) => als(db, "anna", () => q(
  "select public.arbeitsunfall_melden($1, $2, $3, $4, $5, $6, $7, $8, $9) r",
  [id, am, "Probe-Baustelle", "Beim Abladen gestolpert", "rechte Hand", null, true, au, null])).then((r) => r[0].r);
const bearbeiten = (wer, id, bg = null, am = null) => als(db, wer, () => q("select public.verbandbuch_bearbeiten($1, $2, $3) r", [id, bg, am])).then((r) => r[0].r);
const buch = (wer) => als(db, wer, () => q("select public.verbandbuch_lesen() r")).then((r) => r[0].r);
const heute = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG, ...N3] });
  await q("update public.profiles set aktiv = true where id = $1", [KONTEN.alt.sub]);   // une Verwaltung active
  await schalter({ "ma:arbeitsunfall": "an", "arbeitsunfall:bearbeitung_1130": "an" });
  await melden(ID(1), true);
  await melden(ID(2), false);
  rot = {
    spalten: (await q("select column_name from information_schema.columns where table_schema = 'public' and table_name = 'arbeitsunfaelle' and column_name in ('bearbeitet_am', 'bg_anzeige') order by 1")).map((x) => x.column_name),
    porte: await code(bearbeiten("alt", ID(1), "erstattet")),
  };
  await spielen(db, MIG); await spielen(db, MIG);   // rejouable
  for (const f of N3) await spielen(db, f);   // t7 : la migration dépendante, après MIG
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("L6 · C26 — la suite du Verbandbuch", () => {
  it("① SANS la migration (la prod d'aujourd'hui) : aucun état, aucune porte — le circuit s'arrête à la déclaration", () => {
    expect(rot.spalten).toEqual([]);
    expect(rot.porte).toBe("42883");   // la fonction n'existe pas
  });
  it("② AVEC, clé AUS : la porte refuse, la ligne ne bouge pas", async () => {
    await schalter({ "ma:arbeitsunfall": "an" });
    expect(await code(bearbeiten("alt", ID(1)))).toBe("42501");
    const [z] = await q("select bearbeitet_am, bg_anzeige from public.arbeitsunfaelle where id = $1", [ID(1)]);
    expect(z).toEqual({ bearbeitet_am: null, bg_anzeige: null });
    await schalter({ "ma:arbeitsunfall": "an", "arbeitsunfall:bearbeitung_1130": "an" });
  });
  it("③ AN : bearbeitet, puis BG erstattet ; la première main reste ; le registre n'est pas réécrit", async () => {
    const vor = (await q("select hergang, koerperteil, baustelle, unfall_am, gemeldet_am from public.arbeitsunfaelle where id = $1", [ID(1)]))[0];
    const r1 = await bearbeiten("alt", ID(1));
    expect(r1).toMatchObject({ bearbeitet_von: KONTEN.alt.sub, bg_anzeige: null, bg_anzeige_am: null });
    expect(r1.bearbeitet_am).toBeTruthy();
    expect(unfallStand(r1).key).toBe("bg_offen");
    const r2 = await bearbeiten("probe", ID(1), "erstattet");
    expect(r2).toMatchObject({ bearbeitet_von: KONTEN.alt.sub, bearbeitet_am: r1.bearbeitet_am, bg_anzeige: "erstattet", bg_anzeige_am: heute() });
    expect(unfallStand(r2).key).toBe("erledigt");
    const r3 = await bearbeiten("alt", ID(1), "nicht_noetig");
    expect(r3).toMatchObject({ bg_anzeige: "nicht_noetig", bg_anzeige_am: null });
    const nach = (await q("select hergang, koerperteil, baustelle, unfall_am, gemeldet_am from public.arbeitsunfaelle where id = $1", [ID(1)]))[0];
    expect(nach).toEqual(vor);
  });
  it("④ date future, avant l'accident, valeur inconnue → 22023 ; ligne inconnue → 42501", async () => {
    const morgen = new Date(Date.now() + 2 * 86400e3).toISOString().slice(0, 10);
    expect(await code(bearbeiten("alt", ID(2), "erstattet", morgen))).toBe("22023");
    expect(await code(bearbeiten("alt", ID(2), "erstattet", "2020-01-01"))).toBe("22023");
    expect(await code(bearbeiten("alt", ID(2), "vielleicht"))).toBe("22023");
    expect(await code(bearbeiten("alt", ID(9)))).toBe("42501");
  });
  it("⑤ Teamleiter, Einsatzleitung, MA : 42501", async () => {
    for (const wer of ["tom", "eva", "anna", "ben"]) expect(await code(bearbeiten(wer, ID(2))), wer).toBe("42501");
  });
  it("⑥ verbandbuch_lesen rend l'état ; unfallStand le dit", async () => {
    const l = await buch("alt");
    const z2 = l.find((x) => x.id === ID(2));
    expect(z2).toMatchObject({ bearbeitet_am: null, bg_anzeige: null, bg_anzeige_am: null, arbeitsunfaehig: false });
    expect(unfallStand(z2)).toEqual({ key: "offen", text: "Offen" });
    expect(unfallStand({ arbeitsunfaehig: true }).key).toBe("bg_offen");
    expect(unfallStand({ arbeitsunfaehig: false, bearbeitet_am: "x" })).toEqual({ key: "erledigt", text: "Bearbeitet" });
  });
});
