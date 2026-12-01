// ============================================================
//  08.11.2026 · B.k5 · lot ma-heute-srv — « Unterkunft-Bedarf offen » mené par le SERVEUR
//  (migration 20261108250800_waechter_uk_bedarf.sql), PGlite, toutes les migrations.
//  DONNÉES INVENTÉES. Conditions de B : ① plan borné, ② parité cas par cas, ③ les
//  deux formes de clé, ④ inerte avant la passation, ⑤ 3 mutants tués.
//   ① PARITÉ : pour le même plan (semaines PACKÉES au magasin, dépliées par
//     woche.js#unpackWeek pour le navigateur), les mêmes Stammdaten, Zuordnungen et
//     règles, _uk_bedarf_soll rend EXACTEMENT ce que rend unterkunft/glocken.js#
//     bedarfGlocken(planEintraegeAb(…)) : ids, destinataires, titres, textes, ziel ;
//     « warnung » devient « info » — avec fern ET mittel (bedarfAbStufe)
//   ② les aides, cas par cas contre le JS : plzVon (\b), ortVon, naehe, clean (\s
//     de JS : nbsp, U+2003…), namensSchluessel, slugig (äöüß, ẞ), baustellenAdresse
//     (clé exacte, NFD), Number(x) || 0, String(n), le jour de Berlin d'un lundi
//   ③ mener : poser chez Unterkunft et Einsatzleitung ; rejouer n'écrit rien ; la
//     Zuordnung qui couvre RETIRE la cloche (zurueckgezogen_am, sans DELETE) —
//     MUTANT UKB_MUTANT=2 (retrait ôté) : ③ tombe
//   ④ le plan est BORNÉ : une semaine finie n'est pas lue (wochen), une semaine
//     sans clé non plus ; les clés demo: (plan, Stammdaten, Zuordnungen) ne sont
//     jamais lues par le tick de Production
//   ⑤ le tick : inerte tant que uk-bedarf n'est pas « uebernommen » ; le CHECK
//     accepte ks-beleg-mahnung et uk-bedarf, refuse uk-leerstand et uk-freigabe ;
//     après la passation, le tick mène la famille — MUTANT UKB_MUTANT=3 (CHECK ôté) : ⑤ tombe
//   ⑥ personne n'exécute la règle, ses aides, le meneur ni le tick
//  Hors de l'heure de Berlin (TZ du banc ≠ Europe/Berlin), « aujourd'hui » des deux côtés
//  peut différer autour de minuit : les bancs tournent en TZ=Europe/Berlin.
//  MUTANT UKB_MUTANT=1 (la règle compte « nah » au lieu de « fern ») : ① tombe.
//  Delta C.rel-trig (jzqg), dans le monde 250800 :
//   ⑦ U6 : le tick redéfini mène AUSSI la relance Tank (bloc ks) — UKB_MUTANT=U6 (bloc ks ôté) : ⑦ tombe
//   ⑧ U4 : le retrait ne touche que sa famille (typ ET préfixe) — UKB_MUTANT=U4 : ⑧ tombe
//   ⑨ U5 : retrait par paire (empfaenger, quelle) — UKB_MUTANT=U5 (quelle seule) : ⑨ tombe
//   ⑩ U7 : limite exacte lundi + 6 = aujourd'hui (Berlin) — UKB_MUTANT=U7 (+7) : ⑩ tombe
//   ⑪ clé présente au JSON illisible → { fehler }, 0 retrait — UKB_MUTANT=J (plan:index illisible = absent) : ⑪ tombe ;
//     J3 (C.rel-trig bjhl) : state:unterkunft_regeln illisible, aucune règle par défaut — UKB_MUTANT=J3 (traité comme {}) : ⑪ tombe
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { bedarfGlocken, planEintraegeAb } from "../../modules/unterkunft/glocken.js";
import { baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { unpackWeek } from "../../lib/woche.js";
import { plzVon, ortVon, naehe } from "../../lib/geo.js";
import { clean, namensSchluessel } from "../../lib/format.js";
import { slugig } from "../../modules/fahrgemeinschaft/glocken.js";
import { isoDay } from "../../lib/dates.js";

const UK = "00000000-0000-4000-8000-0000000b7001";
const EL = "00000000-0000-4000-8000-0000000b7002";
// « aujourd'hui » de Berlin, et les lundis autour (ISO comme packWeek les écrit : minuit local en UTC)
const HEUTE = isoDay(new Date());
const tagPlus = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return isoDay(d); };
const montagVon = (iso) => { const d = new Date(iso + "T12:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return isoDay(d); };
const mondayIso = (iso) => new Date(iso + "T00:00:00").toISOString();
const M0 = montagVon(HEUTE), M_ALT = tagPlus(M0, -14), M_NEXT = tagPlus(M0, 7);
const HEUTE_D = (new Date(HEUTE + "T12:00:00").getDay() + 6) % 7;   // l'index du jour d'aujourd'hui dans sa semaine
// une cellule de personnel : [funktion, gemeldet, abgerechnet, auto]
const P = (g, a = "") => ["SIPO", g, a, ""];
const LEER = ["", "", "", ""];
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
// les semaines PACKÉES (comme au magasin plan:week:<tag>)
const WOCHE_ALT = { tag: "w-alt", monday: mondayIso(M_ALT), blocks: [
  { a: "", t: tage(() => "BS Alt"), d: tage(() => null), p: [tage(() => P("Fern Fritz"))] }] };
const WOCHE_JETZT = { tag: "w-jetzt", monday: mondayIso(M0), blocks: [
  // BS Nord : Heidelberg — Fritz (Berlin, fern), Mia (691xx, mittel), Nina (69117, nah), Otto (pas d'adresse), Paul (Heidelberg sans PLZ = nah)
  { a: "", t: tage(() => "BS Nord"), d: tage(() => null), p: [
    tage((d) => (d >= HEUTE_D ? P("Fern Fritz") : LEER)),
    tage((d) => (d >= HEUTE_D ? P("Mia  Mittel") : LEER)),           // double espace : clean
    tage((d) => (d >= HEUTE_D ? P("Nina Nah") : LEER)),
    tage((d) => (d >= HEUTE_D ? P("Otto Ohne") : LEER)),
    tage((d) => (d >= HEUTE_D ? P("Paul Ort") : LEER)),
    tage((d) => (d >= HEUTE_D ? P("gemeldet Gustav", "Abger Anton") : LEER)),   // abgerechnet l'emporte
    tage((d) => (d < HEUTE_D ? P("Vergangen Viktor") : LEER)),        // seulement avant aujourd'hui : ignoré
  ] },
  // Straßenbau Öhringen : adresse par le nom normalisé, slug äöüß ; deux fern, une place prévue (1,5 → texte « 1.5 »)
  { a: "", t: tage(() => "Straßenbau  Öhringen"), d: tage(() => null), p: [
    tage(() => P("Fern Fritz")), tage(() => P("Ludwig Lang")), tage(() => P("Dora Doppel")), tage(() => P("Dora Doppel "))] },
  // Café Süd : storniert / Ausfallschicht chaque jour → aucun lit
  { a: "", t: tage(() => "Café Süd"), d: tage((d) => (d % 2 ? ["", "", "", "", "", "", "Storniert"] : ["", "", "", "", "", "", "Ausfallschicht bezahlt"])), p: [tage(() => P("Fern Fritz"))] },
  // BS Gedeckt : deux fern, deux places prévues → rien
  { a: "", t: tage(() => "BS Gedeckt"), d: tage(() => null), p: [tage(() => P("Fern Fritz")), tage(() => P("Ludwig Lang"))] },
  // un titre vide, une ligne sans nom
  { a: "", t: tage(() => ""), d: tage(() => null), p: [tage(() => P("Fern Fritz"))] },
] };
const WOCHE_NEXT = { tag: "w-next", monday: mondayIso(M_NEXT), blocks: [
  { a: "", t: ["BS Ost", "", "", "", "", "", ""], d: tage(() => null), p: [tage((d) => (d === 0 ? P("Fern Fritz") : LEER))] }] };
const SD = {
  mitarbeiter: [
    { id: "m1", name: "Fern Fritz", start: "Alexanderplatz 1, D-10178 Berlin" },
    { id: "m2", name: "mia mittel", start: "Bahnhofstr. 3, 69120 Heidelberg" },
    { id: "m3", name: "Nina Nah", start: "69117 Heidelberg" },
    { id: "m4", name: "Otto Ohne", start: "" },
    { id: "m5", name: "Paul Ort", start: "Heidelberg" },
    { id: "m6", name: "Abger Anton", start: "20095 Hamburg" },
    { id: "m7", name: "gemeldet Gustav", start: "69117 Heidelberg" },
    { id: "m8", name: "Ludwig Lang", start: "80331 München" },
    { id: "m9", name: "Dora Doppel", start: "01067 Dresden" },
    { id: "m10", name: "Vergangen Viktor", start: "10115 Berlin" },
  ],
  baustellenAdr: {
    "BS Nord": "Hauptstraße 1, 69117 Heidelberg",
    "strassenbau ohringen": "unused",
    "Straßenbau Öhringen": "  Marktplatz 2, 74613 Öhringen  ",
    "Cafe Sud": "Gartenweg 4, 79098 Freiburg",
    "BS Gedeckt": "Ring 9, 50667 Köln",
    "BS Ost": "Oststr. 5, 04109 Leipzig",
    "BS Alt": "Altweg 1, 50667 Köln",
  },
};
const ZUO = [
  { id: "z1", baustelle: "straßenbau  öhringen", geplant: "1.5", von: HEUTE, bis: "" },
  { id: "z2", baustelle: "BS Gedeckt", geplant: 2, von: tagPlus(HEUTE, -3), bis: tagPlus(HEUTE, 5) },
  { id: "z3", baustelle: "BS Nord", geplant: 5, von: tagPlus(HEUTE, -30), bis: tagPlus(HEUTE, -1) },   // finie : ne couvre pas
  { id: "z4", baustelle: "BS Nord", geplant: 5, von: HEUTE, bis: "", beendet: true },                  // beendet
  { id: "z5", baustelle: "BS Nord", geplant: "abc", von: HEUTE, bis: "" },                              // NaN → 0
  { id: "z6", baustelle: "BS Nord", geplant: 3, von: "", bis: "" },                                     // sans von : ne couvre pas
];
const PRIO = { warnung: "info", info: "info", wichtig: "wichtig", kritisch: "kritisch" };
const js = (wochen, sd, zuo, regeln) => bedarfGlocken({
  planEintraege: planEintraegeAb(wochen.map(unpackWeek), sd.mitarbeiter, HEUTE),
  baustellenAdr: (n) => baustellenAdresse(sd.baustellenAdr, n), zuordnungen: zuo, unterkuenfte: [],
  regeln, heute: HEUTE }).lot
  .map((m) => ({ an: m.an, quelle: m.id, prio: PRIO[m.prioritaet], titel: m.titel, text: m.text, ziel: m.ziel }))
  .sort((x, y) => (x.quelle + x.an).localeCompare(y.quelle + y.an));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const sql = async (wochen, sd, zuo, regeln) => (await q(
  "select o_an an, o_quelle quelle, o_prio prio, o_titel titel, o_text text, o_ziel ziel from public._uk_bedarf_soll($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5::date)",
  [JSON.stringify(wochen), JSON.stringify(sd), JSON.stringify(zuo), JSON.stringify(regeln), HEUTE]))
  .sort((x, y) => (x.quelle + x.an).localeCompare(y.quelle + y.an));
const kv = async (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const glocken = async () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel, zurueckgezogen_am, created_at from public.notifications where typ = 'unterkunft_bedarf_offen' order by quelle_id, empfaenger_id");
const welt = async (zuo = ZUO) => {
  await kv("plan:index", ["w-alt", "w-jetzt", "w-next", "w-fehlt"]);
  await kv("plan:week:w-alt", WOCHE_ALT); await kv("plan:week:w-jetzt", WOCHE_JETZT); await kv("plan:week:w-next", WOCHE_NEXT);
  await kv("app:stammdaten", SD);
  await kv("state:unterkunft_zuordnungen", { zuordnungen: zuo });
  await kv("state:unterkunft_regeln", { bedarfAbStufe: "fern" });
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'uk@ukb.test'), ($2, 'el@ukb.test')", [UK, EL]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'uk@ukb.test', 'disposition', 'unterkunft', 'Uta Unterkunft', true), ($2, 'el@ukb.test', 'disposition', 'einsatzleiter', 'Egon Einsatz', true)", [UK, EL]);
  // le monde de démonstration : un fern sur une autre Baustelle, sans couverture — ne doit JAMAIS sonner en Production
  await kv("demo:plan:index", ["w-demo"]);
  await kv("demo:plan:week:w-demo", { tag: "w-demo", monday: mondayIso(M0), blocks: [{ a: "", t: tage(() => "BS Demo"), d: tage(() => null), p: [tage(() => P("Fern Fritz"))] }] });
  await kv("demo:app:stammdaten", { ...SD, baustellenAdr: { ...SD.baustellenAdr, "BS Demo": "Demo 1, 20095 Hamburg" } });
  await kv("demo:state:unterkunft_zuordnungen", { zuordnungen: [] });
  await welt();
  const mutant = async (fn, alt, neu) => {
    const src = (await q(`select pg_get_functiondef('${fn}'::regprocedure) d`))[0].d;
    const n = src.replace(alt, neu); if (n === src) throw new Error("Mutant : motif introuvable " + fn); await db.exec(n);
  };
  if (process.env.UKB_MUTANT === "1") await mutant("public._uk_bedarf_soll(jsonb,jsonb,jsonb,jsonb,date)", "v_stufe = 'fern' or", "v_stufe = 'nah' or");
  if (process.env.UKB_MUTANT === "2") await mutant("public.uk_bedarf_fuehren()", "set zurueckgezogen_am = now()", "set zurueckgezogen_am = n.zurueckgezogen_am");
  if (process.env.UKB_MUTANT === "3") await q("alter table public.waechter_uhr drop constraint waechter_uhr_nur_gefuehrte");
  // C.rel-trig (jzqg) : U4 à U7, et la garde du JSON illisible
  if (process.env.UKB_MUTANT === "U6") await mutant("public.waechter_uhr_ticken()", "if 'ks-beleg-mahnung' = any (u.uebernommen) then", "if false then");
  if (process.env.UKB_MUTANT === "U4") await mutant("public.uk_bedarf_fuehren()", "where n.typ = 'unterkunft_bedarf_offen'\n     and n.quelle_id like 'uk-bedarf:%'\n     and n.zurueckgezogen_am is null", "where n.zurueckgezogen_am is null");
  if (process.env.UKB_MUTANT === "U5") await mutant("public.uk_bedarf_fuehren()", "s.empfaenger = n.empfaenger_id and s.quelle = n.quelle_id", "s.quelle = n.quelle_id");
  if (process.env.UKB_MUTANT === "U7") await mutant("public.uk_bedarf_fuehren()", "v_mon + 6 < v_heute", "v_mon + 7 < v_heute");
  if (process.env.UKB_MUTANT === "J3") await mutant("public.uk_bedarf_fuehren()", "exception when others then\n    return jsonb_build_object('fehler', 'state:unterkunft_regeln illisible', 'wochen', jsonb_array_length(v_wochen)); end;", "exception when others then v_reg := null; end;");
  if (process.env.UKB_MUTANT === "J") await mutant("public.uk_bedarf_fuehren()", "exception when others then\n    return jsonb_build_object('fehler', 'plan:index illisible', 'wochen', 0); end;", "exception when others then v_index := null; end;");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("uk-bedarf · le serveur mène « Unterkunft-Bedarf offen »", () => {
  it("① parité avec le navigateur (fern, puis mittel)", async () => {
    const W = [WOCHE_ALT, WOCHE_JETZT, WOCHE_NEXT];
    for (const regeln of [{ bedarfAbStufe: "fern" }, { bedarfAbStufe: "mittel" }, {}]) {
      const a = js(W, SD, ZUO, regeln), b = await sql(W, SD, ZUO, regeln);
      expect(a.length, JSON.stringify(regeln) + " : le navigateur sonne").toBeGreaterThanOrEqual(4);
      expect(b, JSON.stringify(regeln)).toEqual(a);
    }
    // ce que la parité couvre, nommé : BS Nord (Fritz fern + Anton fern ; Mia compte en mittel), Straßenbau (4 − 1,5 : « Dora Doppel » et « Dora Doppel  » sont deux noms pour la Map, comme en JS), BS Ost (semaine suivante)
    const ids = [...new Set((await sql(W, SD, ZUO, { bedarfAbStufe: "fern" })).map((x) => x.quelle))].sort();
    expect(ids).toEqual(["uk-bedarf:einsatzleiter:bs-nord", "uk-bedarf:einsatzleiter:bs-ost", "uk-bedarf:einsatzleiter:straßenbau-öhringen",
      "uk-bedarf:unterkunft:bs-nord", "uk-bedarf:unterkunft:bs-ost", "uk-bedarf:unterkunft:straßenbau-öhringen"]);
    const nord = (await sql(W, SD, ZUO, { bedarfAbStufe: "mittel" })).find((x) => x.quelle === "uk-bedarf:unterkunft:bs-nord");
    expect(nord.text).toBe("BS Nord: 3 Personen mit Bedarf, 0 Plätze vorgesehen — 3 ohne Unterkunft");
    const sb = (await sql(W, SD, ZUO, {})).find((x) => x.quelle === "uk-bedarf:unterkunft:straßenbau-öhringen");
    expect(sb.text).toBe("Straßenbau  Öhringen: 4 Personen mit Bedarf, 1.5 Plätze vorgesehen — 2.5 ohne Unterkunft");
  });

  it("② les aides, cas par cas contre le JS", async () => {
    const t = async (f, ...a) => (await q(`select public.${f}(${a.map((_, i) => "$" + (i + 1)).join(", ")}) r`, a))[0].r;
    for (const s of ["D-10178 Berlin", "a12345 x", "123456 und 12345", "PLZ 69117, Heidelberg", "ü12345", "12345_x", "", "Berlin", "0123 4567"])
      expect(await t("_uk_js_plz", s), "plz " + s).toBe(plzVon(s));
    for (const s of ["Hauptstr. 1, 69117 Heidelberg", "Heidelberg", " ,  , Köln 50667 Mitte ", "69117", "A, B,  ", "", "Bad  Homburg"])
      expect(await t("_uk_js_ort", s), "ort " + s).toBe(ortVon(s));
    for (const [a, b] of [["10178 Berlin", "69117 Heidelberg"], ["69120 X", "69117 Y"], ["69117", "69117 Z"], ["Heidelberg", "1, Heidelberg"], ["Köln", "Bonn"], ["", "69117"]])
      expect(await t("_uk_js_naehe", a, b), `naehe ${a} | ${b}`).toBe(naehe(a, b).stufe);
    for (const s of ["  Anna   Muster ", "a b", "x\t\ny", "﻿z", "a\u0085b", "  ", "Ünal  Öz"])
      expect(await t("_uk_js_clean", s), "clean " + JSON.stringify(s)).toBe(clean(s));
    for (const s of ["ÜNAL ÖZ", "Anna  MUSTER", "ẞtraße"])
      expect((await q("select lower(public._uk_js_clean($1)) r", [s]))[0].r, "nom " + s).toBe(namensSchluessel(s));
    for (const s of ["Straßenbau  Öhringen", " BS Nord ", "ÄÖÜ ẞ-Weg 3", "Café Süd!", "---", "", "Ä"])
      expect(await t("_uk_js_slug", s), "slug " + s).toBe(slugig(s));
    const buch = SD.baustellenAdr;
    for (const n of ["BS Nord", "Straßenbau  Öhringen", "Café  Süd", "bs nord", "Unbekannt", ""])
      expect((await q("select public._uk_js_bs_adresse($1::jsonb, $2) r", [JSON.stringify(buch), n]))[0].r, "adresse " + n).toBe(baustellenAdresse(buch, n));
    for (const v of [3, "3", " 2.5 ", "", "abc", true, false, null, "1e2", ".5", "-4", "Infinity", "1e400"])
      expect((await q("select public._uk_js_zahl($1::jsonb) r", [JSON.stringify(v)]))[0].r, "zahl " + JSON.stringify(v)).toBe(+v || 0);
    for (const v of [0, 3, 1.5, 0.1 + 0.2, -2, 1e21])
      expect((await q("select public._uk_js_zahl_text($1::float8) r", [v]))[0].r, "String " + v).toBe(String(v));
    for (const m of [mondayIso(M0), M0, M0 + "T00:00:00", "2026-03-30T00:00:00+02:00", "kaputt", "2026-13-40"]) {
      const d = new Date(m); const erwartet = isNaN(d) ? null : berlinIsoDay(d);   // M9 (01.12) : le jour de Berlin du navigateur, quel que soit le TZ du banc (hier : isoDay(d), jour du TZ du processus — rouge sous TZ=UTC pour « 2026-03-30T00:00:00+02:00 » depuis 2b131cc364)
      const r = (await q("select to_char(public._uk_js_berlin_tag($1), 'YYYY-MM-DD') r", [m]))[0].r;
      expect(r, "lundi " + m).toBe(erwartet);
    }
  });

  it("③ mener : poser, rejouer sans rien écrire, retirer quand la Zuordnung couvre", async () => {
    await welt();
    const r1 = (await q("select public.uk_bedarf_fuehren() r"))[0].r;
    expect(r1).toEqual({ gesetzt: 6, zurueckgezogen: 0, wochen: 2 });
    const g = await glocken();
    expect(g.filter((x) => x.empfaenger_id === UK).map((x) => x.quelle_id)).toEqual(["uk-bedarf:unterkunft:bs-nord", "uk-bedarf:unterkunft:bs-ost", "uk-bedarf:unterkunft:straßenbau-öhringen"]);
    expect(g.filter((x) => x.empfaenger_id === EL).map((x) => x.an)).toEqual(["dispo:einsatzleiter", "dispo:einsatzleiter", "dispo:einsatzleiter"]);
    expect(g[0]).toMatchObject({ p: "info", titel: "Unterkunft-Bedarf offen", ziel: { view: "unterkunft" } });
    expect((await q("select public.uk_bedarf_fuehren() r"))[0].r).toEqual({ gesetzt: 0, zurueckgezogen: 0, wochen: 2 });
    expect((await glocken()).map((x) => String(x.created_at))).toEqual(g.map((x) => String(x.created_at)));
    // BS Ost reçoit sa place : sa cloche part, chez les deux lecteurs
    await welt([...ZUO, { id: "z7", baustelle: "BS Ost", geplant: 1, von: M_NEXT, bis: "" }]);
    expect((await q("select public.uk_bedarf_fuehren() r"))[0].r).toEqual({ gesetzt: 0, zurueckgezogen: 2, wochen: 2 });
    const ost = (await glocken()).filter((x) => x.quelle_id.endsWith(":bs-ost"));
    expect(ost.length).toBe(2);
    expect(ost.every((x) => x.zurueckgezogen_am !== null), "retirées, jamais supprimées").toBe(true);
    await welt();
  });

  it("④ le plan est borné, et le monde démo n'est jamais lu", async () => {
    await welt();
    // trois semaines à l'index + une sans clé : la finie et la manquante ne sont pas lues
    expect((await q("select public.uk_bedarf_fuehren() r"))[0].r.wochen).toBe(2);
    // la semaine finie porte un fern sur « BS Alt » sans couverture : jamais de cloche
    expect((await glocken()).some((x) => x.quelle_id.endsWith(":bs-alt"))).toBe(false);
    // une semaine sans lundi lisible est gardée, comme le JS (iso "" : aucun jour écarté)
    const ohne = { ...WOCHE_ALT, tag: "w-ohne", monday: "kaputt" };
    await kv("plan:index", ["w-alt", "w-jetzt", "w-next", "w-ohne"]); await kv("plan:week:w-ohne", ohne);
    expect((await q("select public.uk_bedarf_fuehren() r"))[0].r.wochen).toBe(3);
    expect(await sql([WOCHE_JETZT, WOCHE_NEXT, ohne], SD, ZUO, {})).toEqual(js([WOCHE_JETZT, WOCHE_NEXT, ohne], SD, ZUO, {}));
    expect((await glocken()).filter((x) => x.zurueckgezogen_am === null).some((x) => x.quelle_id.endsWith(":bs-alt"))).toBe(true);
    await welt();   // l'index revient sans w-ohne : elle n'est plus lue
    await q("select public.uk_bedarf_fuehren()");
    // demo: jamais
    expect((await glocken()).some((x) => x.quelle_id.endsWith(":bs-demo"))).toBe(false);
    expect((await q("select count(*)::int n from public.notifications where quelle_id like 'uk-bedarf:%bs-demo'"))[0].n).toBe(0);
  });

  it("⑤ le tick : inerte sans passation, mène la famille après", async () => {
    await welt();
    await q("update public.notifications set zurueckgezogen_am = now() where typ = 'unterkunft_bedarf_offen'");
    await q("update public.waechter_uhr set aktiv = true, uebernommen = '{}' where id = 1");
    await q("select public.waechter_uhr_ticken()");
    expect((await q("select letzte_zahlen z from public.waechter_uhr"))[0].z).not.toHaveProperty("uk_bedarf");
    expect((await glocken()).every((x) => x.zurueckgezogen_am !== null), "rien de remis").toBe(true);
    for (const f of ["uk-leerstand", "uk-freigabe"]) {
      let c = "ok"; try { await q(`update public.waechter_uhr set uebernommen = array['${f}'] where id = 1`); } catch (e) { c = e.code; }
      expect(c, f).toBe("23514");
    }
    let c2 = "ok"; try { await q("update public.waechter_uhr set uebernommen = array['uk-bedarf', 'uk-leerstand'] where id = 1"); } catch (e) { c2 = e.code; }
    expect(c2).toBe("23514");
    await q("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung', 'uk-bedarf'] where id = 1");
    expect((await q("select public.waechter_uhr_ticken() r"))[0].r).toBe("gelaufen");
    expect((await q("select letzte_zahlen z from public.waechter_uhr"))[0].z.uk_bedarf).toEqual({ gesetzt: 6, zurueckgezogen: 0, wochen: 2 });
    expect((await glocken()).filter((x) => x.zurueckgezogen_am === null).length).toBe(6);
    await q("update public.waechter_uhr set uebernommen = '{}', aktiv = false where id = 1");
  });

  it("⑥ personne n'exécute la règle, ses aides, le meneur ni le tick", async () => {
    const fns = ["public._uk_bedarf_soll(jsonb,jsonb,jsonb,jsonb,date)", "public.uk_bedarf_fuehren()", "public.waechter_uhr_ticken()",
      "public._uk_js_clean(text)", "public._uk_js_text(jsonb)", "public._uk_js_wahr(jsonb)", "public._uk_js_zahl(jsonb)", "public._uk_js_zahl_text(float8)",
      "public._uk_js_berlin_tag(text)", "public._uk_js_plz(text)", "public._uk_js_ort(text)", "public._uk_js_naehe(text,text)",
      "public._uk_js_slug(text)", "public._uk_js_bs_norm(text)", "public._uk_js_bs_adresse(jsonb,text)"];
    for (const r of ["anon", "authenticated", "service_role"])
      for (const f of fns)
        expect((await q(`select has_function_privilege('${r}', '${f}', 'execute') v`))[0].v, r + " " + f).toBe(false);
  });

  it("⑦ (U6) dans le monde 250800, le tick mène AUSSI la relance Tank", async () => {
    await welt();
    const MA = "00000000-0000-4000-8000-0000000b7003";
    await q("insert into auth.users (id, email) values ($1, 'ma@ukb.test') on conflict do nothing", [MA]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'ma@ukb.test', 'mitarbeiter', 'm-1', 'Anna Muster', true) on conflict (id) do nothing", [MA]);
    const vor4 = new Date(Date.now() - 4 * 86400000).toISOString();
    await kv("state:fuelreq", { anfragen: [{ id: "a-uk", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 }],
      transaktionen: [{ id: "t-uk", anfrageId: "a-uk", betrag: 40, gesendetAm: vor4 }], belege: [], rueckzahlungen: [], lohnabzuege: [], bewegungen: [], chats: [], konten: {}, verbrauchRegeln: {} });
    await q("update public.waechter_uhr set aktiv = true, uebernommen = array['ks-beleg-mahnung', 'uk-bedarf'] where id = 1");
    expect((await q("select public.waechter_uhr_ticken() r"))[0].r).toBe("gelaufen");
    const ks = await q("select zurueckgezogen_am z from public.notifications where typ = 'tankbeleg_mahnung' and quelle_id = 'ks-beleg-mahnung:a-uk:3' and empfaenger_id = $1", [MA]);
    expect(ks.length, "la relance Tank due est posée par le tick de 250800").toBe(1);
    expect(ks[0].z).toBeNull();
    expect((await glocken()).filter((x) => x.zurueckgezogen_am === null).length, "et uk-bedarf aussi").toBe(6);
    await q("update public.waechter_uhr set uebernommen = '{}', aktiv = false where id = 1");
  });

  it("⑧ (U4) le retrait ne touche que sa famille", async () => {
    await welt();
    await q("select public.uk_bedarf_fuehren()");
    await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id) values
      ($1, 'dispo:unterkunft', 'nachricht', 'info', 'Andere Familie', 'x', 'uk-bedarf:fremd:1'),
      ($1, 'dispo:unterkunft', 'unterkunft_bedarf_offen', 'info', 'Anderer Präfix', 'x', 'uk-anders:1')`, [UK]);
    await q("select public.uk_bedarf_fuehren()");
    const leben = async (quelle, wer) => (await q("select zurueckgezogen_am z from public.notifications where quelle_id = $1 and empfaenger_id = $2", [quelle, wer]))[0];
    expect((await leben("uk-bedarf:fremd:1", UK)).z, "autre typ, même préfixe").toBeNull();
    expect((await leben("uk-anders:1", UK)).z, "même typ, autre préfixe").toBeNull();
    expect((await leben("uk-bedarf:einsatzleiter:bs-nord", EL)).z, "la cloche encore due d'un autre destinataire").toBeNull();
  });

  it("⑨ (U5) un destinataire retiré de glocke_empfaenger : SA ligne est retirée, l'autre reste", async () => {
    await welt();
    const UK2 = "00000000-0000-4000-8000-0000000b7004";
    await q("insert into auth.users (id, email) values ($1, 'uk2@ukb.test') on conflict do nothing", [UK2]);
    await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'uk2@ukb.test', 'disposition', 'unterkunft', 'Ulla Unterkunft', true) on conflict (id) do update set aktiv = true", [UK2]);
    await q("select public.uk_bedarf_fuehren()");
    const nord = async (wer) => (await q("select zurueckgezogen_am z from public.notifications where quelle_id = 'uk-bedarf:unterkunft:bs-nord' and empfaenger_id = $1", [wer]))[0];
    expect((await nord(UK)).z).toBeNull();
    expect((await nord(UK2)).z).toBeNull();
    await q("update public.profiles set aktiv = false where id = $1", [UK2]);
    await q("select public.uk_bedarf_fuehren()");
    expect((await nord(UK2)).z, "UK2 : retirée").not.toBeNull();
    expect((await nord(UK)).z, "UK : reste").toBeNull();
  });

  it("⑩ (U7) la limite exacte, en heure de Berlin : lundi + 6 = aujourd'hui est lue, lundi + 7 ne l'est pas", async () => {
    const woche = (tag, mon) => ({ tag, monday: mondayIso(mon), blocks: [{ a: "", t: tage(() => "BS Rand"), d: tage(() => null), p: [tage(() => P("Fern Fritz"))] }] });
    await kv("plan:week:w-rand6", woche("w-rand6", tagPlus(HEUTE, -6)));
    await kv("plan:week:w-rand7", woche("w-rand7", tagPlus(HEUTE, -7)));
    await kv("plan:index", ["w-rand6"]);
    expect((await q("select public.uk_bedarf_fuehren() r"))[0].r.wochen, "lundi + 6 = aujourd'hui").toBe(1);
    await kv("plan:index", ["w-rand7"]);
    expect((await q("select public.uk_bedarf_fuehren() r"))[0].r.wochen, "lundi + 7 = aujourd'hui").toBe(0);
    await welt();
    await q("select public.uk_bedarf_fuehren()");
  });

  it("⑪ une clé PRÉSENTE au JSON illisible fait sortir avant la règle et le retrait ; une clé absente reste « rien »", async () => {
    await welt();
    await q("select public.uk_bedarf_fuehren()");
    const vivantes = async () => (await glocken()).filter((x) => x.zurueckgezogen_am === null && x.quelle_id.startsWith("uk-bedarf:")).map((x) => x.quelle_id + "|" + x.empfaenger_id).sort();
    const avant = await vivantes();
    expect(avant.length).toBe(6);
    const roh = (k, v) => q("update public.app_state set value = $2 where key = $1", [k, v]);
    for (const [k, fehler] of [["plan:index", "plan:index illisible"], ["plan:week:w-jetzt", "plan:week:w-jetzt illisible"],
      ["state:unterkunft_zuordnungen", "state:unterkunft_zuordnungen illisible"], ["state:unterkunft_regeln", "state:unterkunft_regeln illisible"]]) {
      await welt();
      await roh(k, "{kaputt");
      const r = (await q("select public.uk_bedarf_fuehren() r"))[0].r;
      expect(r.fehler, k).toBe(fehler);
      expect(r, k).not.toHaveProperty("zurueckgezogen");
      expect(await vivantes(), k + " : 0 retrait, 0 cloche neuve").toEqual(avant);
    }
    // une clé ABSENTE reste « rien » : sans Zuordnungen, la règle court (et rien ne couvre)
    await welt();
    await q("delete from public.app_state where key = 'state:unterkunft_zuordnungen'");
    expect((await q("select public.uk_bedarf_fuehren() r"))[0].r).not.toHaveProperty("fehler");
    await welt();
    await q("select public.uk_bedarf_fuehren()");
  });

});

// M9 (01.12) : isoDay(d) tel que le rend un navigateur à l'heure de Berlin (== isoDay(d) sous TZ=Europe/Berlin), indépendant du TZ du processus
function berlinIsoDay(d) { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
