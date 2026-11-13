// ============================================================
//  M2 · REGISTRE n473 (12.11.2026) — funktions_code ET LES ANCIENNES GRAPHIES.
//
//  Constat (docs/AUDIT-1111/serveur.md:77, REGISTRE-DEFAUTS n473) : le serveur
//  compare les fonctions par public.funktions_code, qui ne connaît pas la table
//  ALTE_SCHREIBWEISEN du client (src/lib/funktionen.js). Les portes de l'app
//  normalisent, mais une écriture REST DIRECTE garde « HIBA » : le serveur ne
//  la rapproche de rien, le client la lit 375. Une pièce requise pour 375
//  périmée ne ferme donc pas l'homme écrit « HIBA » (Plansperre) ; un type
//  écrit « HIBA » n'est dû à personne.
//
//  Base de bout en bout (toutes les migrations MOINS 20261111429860, droits de
//  PRODUCTION) : PROD (sans la migration) = constat ; la migration posée, AUS =
//  mot pour mot la prod ; EIN = anciennes graphies normalisées, graphie
//  actuelle inchangée, valeur inconnue rendue comme aujourd'hui ; table du
//  serveur = table du client, entrée par entrée ; rejeu ; retour AUS.
//  Variable N473_PROD=1 : joue les attentes EIN sur la prod nue (doit ROUGIR).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { funktionsCode } from "../../lib/funktionen.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js";

const MIG = "20261111429860_m2_n473_funktions_code_alte_schreibweisen.sql";
const PROD = process.env.N473_PROD === "1";
const KLEF = "funktion.code_normalisieren";

// la table du client, LUE dans son fichier (pas retapée)
const CLIENT_TABELLE = (() => {
  const s = fs.readFileSync("src/lib/funktionen.js", "utf8");
  const m = /const ALTE_SCHREIBWEISEN = (\{[\s\S]*?\n\});/.exec(s);
  if (!m) throw new Error("ALTE_SCHREIBWEISEN n'est plus là où ce banc la lit");
  return new Function(`return ${m[1]}`)();
})();
const ALIAS = Object.keys(CLIENT_TABELLE);
// variantes d'écriture d'un alias (casse, espaces, tabulation, nombre inconnu en tête)
const VARIANTEN = ALIAS.flatMap((k) => [k.toLowerCase(), `  ${k}  `, k.replace(/ /g, "   "), `\t${k}`, `3751 ${k}`]);
const AKTUELL = ["100 SI", "150 SA", "175 SA W", "200 HELFER", "250 BAE", "300 SAS", "325 BÜP", "350 HBÜP", "375 HIB", "400 ATWS BED", "425 WS HFE", "375-HIB", "100", "375"];
const UNBEKANNT = ["Kranführer", "KRANFÜHRER", "  flapo ", "SAS/BE", "302 SAS/BE", "3751", "", "x y  z", "999 HIBA"];

const U = (n) => `e0000000-0000-4000-8000-00000047${String(n).padStart(4, "0")}`;
const TYP = { t375: U(1), thiba: U(2), t325: U(3) };
// [clé, fonctions écrites par REST, type dont la pièce est PÉRIMÉE]
const MA = [
  ["hiba", ["HIBA"], "t375"],          // ancienne graphie chez l'homme
  ["helferFa", ["helfer fa"], "t375"], // ancienne graphie, casse libre
  ["buep", ["BUEP"], "t325"],          // ancienne graphie sans tréma
  ["hibTyp", ["375 HIB"], "thiba"],    // ancienne graphie dans le TYPE
  ["hib", ["375 HIB"], "t375"],        // témoin : graphie actuelle des deux côtés
  ["kran", ["Kranführer"], "t375"],    // témoin : valeur inconnue
  ["sipo", ["100 SI"], "t375"],        // témoin : autre fonction, rien de dû
];
const ID = Object.fromEntries(MA.map(([k], i) => [k, U(11 + i)]));
const TYPEN = [
  { id: "t375", name: "Prüfschein HIB n473", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["375 HIB"] },
  { id: "thiba", name: "Prüfschein HIBA n473", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["HIBA"] },
  { id: "t325", name: "Prüfschein BÜP n473", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["325 BÜP"] },
];
const tag = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const akte = ([k, , alt]) => Object.keys(TYP).map((t) => ({ id: `${k}-${t}`, mitarbeiterId: k, typId: t, createdAt: "2026-01-15T08:00:00.000Z", ablaufAm: tag(t === alt ? -10 : 300) }));
const clientOffen = (m) => !maPlanbar(akte(m), TYPEN, m[1], new Date(), { dokumentRegel: "nur_abgelaufen" }, { lokal: true }).planbar;

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const schalter = async (wert) => (wert == null
  ? q("update public.app_config set value = value - $1 where key = 'read_from'", [KLEF])
  : q("update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [KLEF, wert]));
const fcode = async (liste) => (await q("select x, public.funktions_code(x) c from unnest($1::text[]) x", [liste])).map((r) => r.c);
const spiegel = async () => Object.fromEntries(await Promise.all(MA.map(async ([k]) => {
  const [r] = await q("select public.ma_voraussetzung_offen($1::uuid) offen, public.ma_gesperrte_funktionen($1::uuid) gesperrt", [ID[k]]);
  return [k, { offen: r.offen, gesperrt: [...r.gesperrt].sort() }];
})));
// planbar tel que trg_60_planbar le pose à la prochaine écriture de pièce
const planbarNachSchreiben = async () => {
  await q("update public.ma_dokumente set ablauf_am = ablauf_am where mitarbeiter_id = any($1::uuid[])", [Object.values(ID)]);
  return Object.fromEntries((await q("select id, planbar from public.mitarbeiter where id = any($1::uuid[])", [Object.values(ID)])).map((r) => [MA.find(([k]) => ID[k] === r.id)[0], r.planbar]));
};
const zeilen = async () => (await q(`select md5(string_agg(id::text || coalesce(funktionen::text, ''), '|' order by id)) ma,
  (select md5(string_agg(id::text || coalesce(voraussetzung_fuer_funktionen::text, ''), '|' order by id)) from public.dokument_typen) typ
  from public.mitarbeiter`))[0];
const attribute = async () => (await q(`select p.proname, p.provolatile, p.prosecdef, p.proconfig::text cfg, p.proacl::text acl
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'funktions_code'`))[0];
const messen = async () => ({
  alias: await fcode(ALIAS), varianten: await fcode(VARIANTEN), aktuell: await fcode(AKTUELL), unbekannt: await fcode(UNBEKANNT),
  spiegel: await spiegel(), planbar: await planbarNachSchreiben(),
});

let VOR, AUS, EIN, ZURUECK, REST;
beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  // les types et les hommes, posés proprement (graphies actuelles) ...
  await db.exec("set session_replication_role = replica");
  await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen) values
    ($1, 'Prüfschein HIB n473', 'sonstiges', false, '{375 HIB}'), ($2, 'Prüfschein HIBA n473', 'sonstiges', false, '{375 HIB}'),
    ($3, 'Prüfschein BÜP n473', 'sonstiges', false, '{325 BÜP}')`, Object.values(TYP));
  for (const [k, , alt] of MA) {
    await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, '{}')", [ID[k], "Testperson " + k]);
    for (const t of Object.keys(TYP))
      await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + $3::int)", [ID[k], TYP[t], t === alt ? -10 : 300]);
  }
  await db.exec("set session_replication_role = origin");
  // ... puis les graphies écrites par la porte REST directe (master, droits de prod)
  REST = {};
  for (const [k, fn] of MA) REST[k] = await als(db, "master", () => code(q("update public.mitarbeiter set funktionen = $2 where id = $1", [ID[k], fn])));
  REST.typ = await als(db, "master", () => code(q("update public.dokument_typen set voraussetzung_fuer_funktionen = '{HIBA}' where id = $1", [TYP.thiba])));
  VOR = await messen();
  VOR.zeilen = await zeilen(); VOR.attribute = await attribute();
  if (PROD) { AUS = EIN = ZURUECK = VOR; return; }   // prod nue : les attentes EIN doivent rougir
  await spielen(db, MIG);
  AUS = await messen(); AUS.zeilen = await zeilen(); AUS.attribute = await attribute();
  await schalter("ein");
  EIN = await messen(); EIN.zeilen = await zeilen();
  await schalter(null);
  ZURUECK = await messen();
}, 1800000);
afterAll(async () => { if (db) await db.close(); });

describe("n473 · ① le constat sur la prod", () => {
  it("la porte REST accepte l'ancienne graphie telle quelle (master, droits de prod)", async () => {
    expect(REST).toEqual(Object.fromEntries([...MA.map(([k]) => [k, "ok"]), ["typ", "ok"]]));
    const [r] = await q("select funktionen from public.mitarbeiter where id = $1", [ID.hiba]);
    expect(r.funktionen).toEqual(["HIBA"]);
  });
  it("prod : funktions_code rend les anciennes graphies telles quelles — le client les ramène sur leur code", () => {
    const ab = ALIAS.filter((k, i) => VOR.alias[i] !== funktionsCode(k));
    expect(ab.length, ab.join(",")).toBe(ALIAS.length);
    expect(VOR.alias[ALIAS.indexOf("HIBA")]).toBe("HIBA");
  });
  it("prod : l'homme écrit par REST en ancienne graphie échappe à la Plansperre que le client applique", () => {
    for (const m of MA) expect(clientOffen(m), `client · ${m[0]}`).toBe(!["kran", "sipo"].includes(m[0]));
    expect(Object.fromEntries(MA.map(([k]) => [k, VOR.spiegel[k].offen])))
      .toEqual({ hiba: false, helferFa: false, buep: false, hibTyp: false, hib: true, kran: false, sipo: false });
    expect(VOR.planbar).toMatchObject({ hiba: true, helferFa: true, buep: true, hibTyp: true, hib: false });
  });
});

describe("n473 · ② la migration posée, AUS : la prod mot pour mot", () => {
  it("funktions_code, ma_voraussetzung_offen, ma_gesperrte_funktionen, planbar : identiques à la prod", () => {
    for (const f of ["alias", "varianten", "aktuell", "unbekannt", "spiegel", "planbar"]) expect(AUS[f], f).toEqual(VOR[f]);
  });
  it("aucune donnée réécrite par la migration ; seul la volatilité passe IMMUTABLE → STABLE ; droits et search_path gardés", () => {
    expect(AUS.zeilen).toEqual(VOR.zeilen);
    expect([VOR.attribute.provolatile, AUS.attribute.provolatile]).toEqual(["i", "s"]);
    expect({ ...AUS.attribute, provolatile: "i" }).toEqual(VOR.attribute);
    expect(String(AUS.attribute.cfg)).toContain("search_path=public, pg_temp");
  });
  it("aucun index, aucune colonne générée, aucune contrainte ne dépend de funktions_code (STABLE est sans risque)", async () => {
    const r = await q(`select d.classid::regclass::text c from pg_depend d where d.refobjid = 'public.funktions_code(text)'::regprocedure
      and d.classid in ('pg_class'::regclass, 'pg_attrdef'::regclass, 'pg_constraint'::regclass)`);
    expect(r).toEqual([]);
  });
});

describe("n473 · ③ EIN : les anciennes graphies rendent le code du client", () => {
  it("chaque entrée de la table, et ses variantes (casse, espaces, tabulation, nombre inconnu en tête) : serveur = client", () => {
    const ab = [...ALIAS, ...VARIANTEN].map((k, i) => [k, [...EIN.alias, ...EIN.varianten][i], funktionsCode(k)]).filter(([, s, c]) => s !== c);
    expect(ab, JSON.stringify(ab)).toEqual([]);
  });
  it("graphie actuelle : inchangée ; valeur inconnue : la réponse d'aujourd'hui (aucun refus, aucun effacement)", () => {
    expect(EIN.aktuell).toEqual(VOR.aktuell);
    expect(EIN.unbekannt).toEqual(VOR.unbekannt);
    expect(EIN.unbekannt).toEqual(["KRANFÜHRER", "KRANFÜHRER", "FLAPO", "SAS/BE", "302", "3751", "", "X Y Z", "999"]);
  });
  it("l'homme écrit « HIBA » / « helfer fa » / « BUEP », et le type écrit « HIBA » : le serveur ferme comme le client", () => {
    for (const m of MA) expect(EIN.spiegel[m[0]].offen, m[0]).toBe(clientOffen(m));
    expect(EIN.planbar).toEqual({ hiba: false, helferFa: false, buep: false, hibTyp: false, hib: false, kran: true, sipo: true });
  });
  it("ma_gesperrte_funktionen nomme la fonction dans l'écriture de l'homme (rien n'est réécrit)", () => {
    expect(EIN.spiegel.hiba.gesperrt).toEqual(["HIBA"]);
    expect(EIN.spiegel.helferFa.gesperrt).toEqual(["helfer fa"]);
    expect(EIN.spiegel.hibTyp.gesperrt).toEqual(["375 HIB"]);
    expect(EIN.spiegel.hib).toEqual(VOR.spiegel.hib);
    expect([EIN.spiegel.kran, EIN.spiegel.sipo]).toEqual([VOR.spiegel.kran, VOR.spiegel.sipo]);
  });
  it("aucune donnée réécrite à l'allumage", () => { expect(EIN.zeilen).toEqual(VOR.zeilen); });
});

describe("n473 · ④ la table du serveur = la table du client", () => {
  it("funktions_alte_schreibweisen() = ALTE_SCHREIBWEISEN de src/lib/funktionen.js, entrée par entrée", async () => {
    const [r] = await q("select public.funktions_alte_schreibweisen() t");
    expect(Object.keys(r.t).sort()).toEqual([...ALIAS].sort());
    for (const k of ALIAS) expect(r.t[k], k).toBe(CLIENT_TABELLE[k]);
    expect(ALIAS.length).toBe(42);
  });
  it("droits : authenticated et service_role seulement ; l'interrupteur se lit sans lire app_config", async () => {
    const r = await q(`select proname, proacl::text acl, prosecdef from pg_proc where proname in ('funktions_alte_schreibweisen', 'funktion_code_normalisieren_ein') order by 1`);
    for (const x of r) { expect(x.acl).not.toMatch(/(^|[{,])=X/); expect(x.acl).not.toContain("anon="); expect(x.acl).toContain("authenticated=X"); }
    expect(r.map((x) => x.prosecdef)).toEqual([true, false]);
    expect(await als(db, "ma", () => code(q("select public.funktion_code_normalisieren_ein()")))).toBe("ok");
  });
});

describe("n473 · ⑤ rejeu et retour", () => {
  it("retour AUS : la prod mot pour mot", () => {
    for (const f of ["alias", "varianten", "aktuell", "unbekannt", "spiegel", "planbar"]) expect(ZURUECK[f], f).toEqual(VOR[f]);
  });
  it("rejouable : la greffe ne se pose qu'une fois, la fonction ne change pas", async () => {
    const vor = (await q("select pg_get_functiondef('public.funktions_code(text)'::regprocedure) d"))[0].d;
    await spielen(db, MIG);
    const nach = (await q("select pg_get_functiondef('public.funktions_code(text)'::regprocedure) d"))[0].d;
    expect(nach).toBe(vor);
    expect(nach.split("/* 20261111429860").length).toBe(2);
    await schalter("ein");
    expect(await fcode(["HIBA", "375 HIB", "Kranführer"])).toEqual(["375", "375", "KRANFÜHRER"]);
    await schalter(null);
    expect(await fcode(["HIBA"])).toEqual(["HIBA"]);
  });
  it("le fichier ne réécrit aucune donnée et ne recopie aucun corps", () => {
    const sql = fs.readFileSync(`supabase/migrations/${MIG}`, "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n").toLowerCase();
    for (const w of ["drop ", "delete ", "truncate", "insert ", "update ", "alter table"]) expect(sql.includes(w), w).toBe(false);
    expect(sql).toContain("pg_get_functiondef");
    expect(sql.match(/create or replace function public\.funktions_code/g)).toBeNull();
  });
});

describe("n473 · ⑥ la requête de comptage de la fiche (lecture seule)", () => {
  it("se joue en transaction READ ONLY et trouve les lignes écrites par REST en ancienne graphie, et elles seules", async () => {
    const fiche = fs.readFileSync("docs/schalter/funktion-code-normalisieren.md", "utf8");
    const sql = /## Avant d'allumer[\s\S]*?```sql\n([\s\S]*?)```/.exec(fiche)[1];
    await db.exec("begin read only");
    try {
      const r = await q(sql);
      expect(r.map((x) => [x.tab, x.zeilen, x.eintraege, [...x.graphien].sort()]).sort())
        .toEqual([["dokument_typen", 1, 1, ["HIBA"]], ["mitarbeiter", 3, 3, ["BUEP", "HIBA", "helfer fa"]]]);
    } finally { await db.exec("rollback"); }
  });
});
