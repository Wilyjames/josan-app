// ============================================================
//  P50 · E4 (train 42 = le RAPPORT ; les gestes sont au 43) — « paie prod contre documents
//  (Lohnnachweise) », par personne. Ordre du propriétaire, via M4 → M5 (…7md2, 14.11).
//  Outil : scripts/paie/e4/e4-bloecke.sql (32 SELECT, une requête par bloc) +
//          scripts/paie/e4/e4-rapport.mjs (met les résultats en rapport, HORS du dépôt).
//  Le script est lancé par M4 SEUL ; personne d'autre ne lit la prod.
//  Ce banc : PGlite + toutes les migrations du dépôt + un monde INVENTÉ (5 personnes, aucune donnée réelle).
//  Il prouve :
//   ① chaque bloc est UNE requête SELECT (WITH … SELECT), sans mot d'écriture ;
//   ② chaque bloc tourne en transaction READ ONLY, et chaque table public a le même nombre de lignes avant et après ;
//   ③ chaque contrôle compte juste sur son cas posé ;
//   ④ le rapport LISIBLE ne porte que des clés (maId) et des codes : aucun nom, aucun montant ;
//   ⑤ il finit par la liste des PARAMÈTRES qui diffèrent, avec l'écran où les réaligner (au 43, par l'app) ;
//   ⑥ le rapport ne s'écrit jamais dans le dépôt.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { bloeckeLesen, rapport, LEGENDE, ausserhalbDesRepos, schreiben, maKleeSicher } from "../../../scripts/paie/e4/e4-rapport.mjs";

const SQL = fs.readFileSync(path.join(process.cwd(), "scripts/paie/e4/e4-bloecke.sql"), "utf8");
const NAMEN = ["Probe Eins", "Probe Zwei", "Probe Drei", "Probe Vier", "Probe Fünf"];
const blob = { mitarbeiter: [
  { id: "m1", name: NAMEN[0], vertrag: "vollzeit_168", urlaubTage: 26 },
  { id: "m2", name: NAMEN[1], vertrag: "teilzeit_80_oz" },
  { id: "m3", name: NAMEN[2], vertrag: "" },
  { id: "m4", name: NAMEN[3], vertrag: "minijob_x" },
  { id: "m5", name: NAMEN[4], vertrag: "vollzeit_168", archiviert: true },
], absenzRegeln: { teilzeit_80_oz: { urlaub: true } }, pausenregelAb: "2026-09-01", minijobGrenze: 603 };
// Monde du banc : ses refs m1…m4 ne sont pas de la forme uid() ; le banc les déclare lisibles, la garde réelle reste derrière (…38hi).
const WELT = { kleeSicher: (k) => maKleeSicher(k) || /^m\d$/.test(String(k)) };
const lohn = { loehne: { m1: { std: "15,50", zusaetze: { VA: 1 } }, m2: { std: 14 } }, funktionsZusaetze: { VA: 1.5, SAKRA: 2 },
  zuschlaege: { regeln: [{ id: "z-nacht", name: "Nacht", proz: 25, aktiv: true }, { id: "z-fei", name: "Feiertag", proz: 125, aktiv: true }] } };

let db, bloecke, resultate, vorher, nachher, schreibVersuch;
const zaehlen = async () => {
  const t = (await db.query("select tablename from pg_tables where schemaname='public' order by 1")).rows.map((r) => r.tablename);
  const out = {};
  for (const n of t) out[n] = Number((await db.query(`select count(*)::int as n from public."${n}"`)).rows[0].n);
  return out;
};

beforeAll(async () => {
  bloecke = bloeckeLesen(SQL);
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.query("insert into public.app_state(key,value) values ('app:stammdaten',$1),('state:lohnsaetze',$2) on conflict (key) do update set value=excluded.value", [JSON.stringify(blob), JSON.stringify(lohn)]);
  await db.exec(`set session_replication_role = replica;
insert into public.lohn_stundensaetze(mitarbeiter_ref,art,satz,gueltig_ab) values ('m1','grundlohn',15.5,'2026-01-01'),('m2','grundlohn',13,'2026-01-01'),('m4','grundlohn',12,'2026-01-01');
insert into public.lohn_funktionszusaetze(funktion,zusatz,gueltig_ab) values ('VA',1.5,'2026-01-01'),('SAKRA',2.5,'2026-01-01');
insert into public.lohn_zuschlagsregeln(regel_ref,name,proz,typ,aktiv) values ('z-nacht','Nacht',25,'nacht',true),('z-fei','Feiertag',100,'feiertag',true);
insert into public.lohn_abrechnungen(mitarbeiter_ref,monat) values ('m1',to_char(current_date,'YYYY-MM')),('m2',to_char(current_date,'YYYY-MM'));
insert into public.lohn_freigaben(mitarbeiter_ref,monat,status) values ('m1',to_char(current_date,'YYYY-MM'),'freigegeben'),('m3',to_char(current_date,'YYYY-MM'),'freigegeben');
insert into public.lohn_abrechnungsstand(mitarbeiter_ref,monat,abgerechnet) values ('m2',to_char(current_date,'YYYY-MM'),true);
set session_replication_role = origin;`);
  vorher = await zaehlen();
  resultate = {};
  for (const b of bloecke) {
    await db.exec("begin transaction read only");
    try { resultate[b.id] = (await db.query(b.sql)).rows; } finally { await db.exec("rollback"); }
  }
  await db.exec("begin transaction read only");
  try { await db.exec("insert into public.lohn_konfig default values"); schreibVersuch = "accepté"; } catch { schreibVersuch = "refusé"; }
  await db.exec("rollback");
  nachher = await zaehlen();
}, 240000);

describe("P50 · E4 — le rapport de lecture seule", () => {
  it("① 32 blocs, chacun UNE requête SELECT sans mot d'écriture", () => {
    expect(bloecke.length).toBe(32);
    for (const b of bloecke) {
      expect(b.sql, b.titel).toMatch(/^(with|select)\b/i);
      const nu = b.sql.replace(/--[^\n]*/g, "").replace(/'[^']*'/g, "''");
      expect(nu, b.titel).not.toMatch(/\b(insert|update|delete|merge|create|alter|drop|truncate|grant|revoke|copy|call|do|lock|vacuum|set)\b/i);
      expect(nu.includes(";"), b.titel).toBe(false);
    }
  });
  it("② lecture seule : la transaction refuse une écriture, et aucune table ne change", () => {
    expect(schreibVersuch).toBe("refusé");
    expect(Object.keys(vorher).length).toBeGreaterThan(20);
    expect(nachher).toEqual(vorher);
  });
  it("③ chaque contrôle compte juste sur son cas posé", () => {
    const r = rapport(resultate, WELT);
    const erwartet = { "E4-06": 3, "E4-07": 3 };
    for (const code of Object.keys(LEGENDE)) expect(r.zaehler[code], code).toBe(erwartet[code] ?? 1);
    expect(r.aktive).toBe(4);
    expect(resultate.TABLEAU.length).toBe(4);
  });
  it("④ le rapport LISIBLE : des clés et des codes, jamais un nom ni un montant", () => {
    const { lisible } = rapport(resultate, WELT);
    for (const n of NAMEN) expect(lisible).not.toContain(n);
    for (const m of ["15,50", "15.5", "15,5", "13", "14", "12", "1.5", "2.5", "125", "€"]) expect(lisible, m).not.toMatch(new RegExp(`(^|[^\\w-])${m.replace(".", "\\.")}([^\\w]|$)`));
    expect(lisible).not.toMatch(/^\| m1 \| /m);   // m1 n'a aucun écart : pas de ligne
    expect(lisible).toMatch(/^\| m2 \| E4-02 · E4-06 · E4-07 · E4-08 · E4-09 · E4-11 \|$/m);
    expect(lisible).not.toMatch(/^\| m5 \| /m);   // archivée : hors du contrôle
    for (const ligne of lisible.split("\n").filter((l) => /^\| m\d /.test(l))) expect(ligne).toMatch(/^\| m\d \| (E4-\d\d)( · E4-\d\d)* \|$/);
  });
  it("⑤ il finit par les PARAMÈTRES qui diffèrent, chacun avec son écran", () => {
    const { lisible, parameter } = rapport(resultate, WELT);
    expect(parameter.map((p) => p.code)).toEqual(Object.keys(LEGENDE).sort());
    const fin = lisible.slice(lisible.lastIndexOf("## PARAMÈTRES"));
    for (const p of parameter) expect(fin).toContain(`| ${p.code} | ${LEGENDE[p.code].parameter} | ${p.personen} | ${LEGENDE[p.code].schirm} |`);
  });
  it("⑤bis un monde sans écart : aucun paramètre à réaligner", () => {
    const leer = Object.fromEntries(Object.keys(resultate).map((k) => [k, /COMPTE|DETAIL/.test(k) ? [] : resultate[k]]));
    const r = rapport(leer, WELT);
    expect(r.parameter).toEqual([]);
    expect(r.lisible).toContain("Aucun paramètre ne diffère.");
  });
  it("⑦ garde de clé (…wsqg) : une clé qui n'a pas la forme d'un maId sort en rang anonyme ; le lien ne va qu'au privé", () => {
    const mit = { ...resultate, "E4-01:DETAIL": [...(resultate["E4-01:DETAIL"] || []), { ref: NAMEN[0], name: NAMEN[0] }, { ref: "meier", name: "x" }, { ref: "Probe|Sieben" }] };
    const { lisible, privat } = rapport(mit, WELT);
    expect(lisible).not.toContain(NAMEN[0]);
    expect(lisible).not.toMatch(/meier|Sieben/);
    expect(lisible).toMatch(/^\| k-00[1-3] \| E4-01 \|$/m);
    for (const ligne of lisible.split("\n").filter((l) => /^\| k-/.test(l))) expect(ligne).toMatch(/^\| k-\d{3} \| (E4-\d\d)( · E4-\d\d)* \|$/);
    expect(privat).toMatch(/\| k-00\d \| Probe Eins \|/);
    expect(lisible).toMatch(/^\| m2 \| /m);   // un vrai maId reste lisible
  });
  it("⑧ garde à la forme exacte de uid() (lib/format.js:323) : un nom avec un chiffre ne passe pas (…38hi)", () => {
    for (const k of ["k7x2m9q", "0a1b2c3", "abcdefg"]) expect(maKleeSicher(k), k).toBe(true);
    for (const k of ["meier2026", "probe3", "m2", "Probe7x", "anna 12", "k7x2m9q8", "", null]) expect(maKleeSicher(k), String(k)).toBe(false);
    const mit = { ...resultate, "E4-01:DETAIL": [{ ref: "meier2026" }, { ref: "k7x2m9q" }], TABLEAU: [...resultate.TABLEAU, { ref: "k7x2m9q", name: "Probe Acht" }] };
    const { lisible, privat } = rapport(mit);   // la garde RÉELLE, sans le monde du banc
    expect(lisible).not.toContain("meier2026");
    expect(lisible).toMatch(/^\| k7x2m9q \| E4-01 \|$/m);
    expect(lisible).not.toMatch(/^\| m\d \| /m);   // hors du monde du banc, m1…m4 sortent eux aussi anonymes
    expect(privat).toMatch(/\| k-\d{3} \| meier2026 \|/);
  });
  it("⑨ garde v3 (…0tco) : en clair seulement un id de fiche connue, qui ne ressemble à aucun nom de fiche", () => {
    const fiches = [...resultate.TABLEAU, { ref: "k7x2m9q", name: "Probe Acht" }, { ref: "schmidt", name: "Ulla Schmidt" }, { ref: "x9y8z7w", name: "X9y8z7w Neun" }];
    const mit = { ...resultate, TABLEAU: fiches, "E4-01:DETAIL": [{ ref: "schmidt" }, { ref: "weberin" }, { ref: "k7x2m9q" }, { ref: "x9y8z7w" }, { ref: "a1b2c3d" }] };
    const { lisible, privat } = rapport(mit);   // la garde RÉELLE
    for (const k of ["schmidt", "weberin", "x9y8z7w", "a1b2c3d"]) expect(lisible, k).not.toContain(k);
    expect(lisible).toMatch(/^\| k7x2m9q \| E4-01 \|$/m);   // forme uid, fiche connue, aucun nom semblable
    for (const k of ["schmidt", "weberin", "x9y8z7w", "a1b2c3d"]) expect(privat, k).toMatch(new RegExp(`\\| k-\\d{3} \\| ${k} \\|`));
    expect(rapport({ ...mit, TABLEAU: [] }).lisible).not.toContain("k7x2m9q");   // sans liste de fiches, rien en clair
  });
  it("⑩ E4-01 lit aussi les Konditionen datées (state:lohnkonditionen) : la version en vigueur passe avant le taux non daté (…2kzh)", async () => {
    const e401 = async (konditionen) => {
      await db.exec("begin");
      try {
        await db.query("insert into public.app_state(key,value) values ('state:lohnkonditionen',$1) on conflict (key) do update set value=excluded.value", [JSON.stringify(konditionen)]);
        const out = {};
        for (const b of bloecke.filter((x) => x.id.startsWith("E4-01:"))) out[b.id] = (await db.query(b.sql)).rows;
        return out;
      } finally { await db.exec("rollback"); }
    };
    const n = (r) => Number(((r["E4-01:COMPTE"] || [])[0] || {}).lignes || 0);
    const refs = (r) => (r["E4-01:DETAIL"] || []).map((x) => x.ref).sort();
    expect(refs(resultate)).toEqual(["m3"]);   // sans Konditionen : m3 seule, comme avant
    const posee = await e401([{ id: "a", mitarbeiterId: "m3", art: "grundlohn", wert: 13, gueltigAb: "2026-01-01" }]);
    expect(n(posee)).toBe(0);                  // posée par « Konditionen mit Gültig-ab » : payée, plus comptée
    expect(refs(posee)).toEqual([]);
    const nichtInKraft = await e401([
      { id: "b", mitarbeiterId: "m3", art: "grundlohn", wert: 13, gueltigAb: "2099-01-01" },
      { id: "c", mitarbeiterId: "m3", art: "grundlohn", wert: 13, gueltigAb: "2026-01-01", zurueckgenommen: { am: "2026-02-01" } },
      { id: "d", mitarbeiterId: "m3", art: "fest", schluessel: "Helfer", wert: 13, gueltigAb: "2026-01-01" },
    ]);
    expect(refs(nichtInKraft)).toEqual(["m3"]); // future, reprise, autre art : rien ne paie m3 aujourd'hui
    const null_ = await e401([{ id: "e", mitarbeiterId: "m3", art: "grundlohn", wert: 13, gueltigAb: "2026-01-01" }, { id: "f", mitarbeiterId: "m3", art: "grundlohn", wert: 0, gueltigAb: "2026-02-01" }]);
    expect(refs(null_)).toEqual(["m3"]);        // la plus récente en vigueur dit 0 : elle passe avant la plus ancienne
    const plusRecente = await e401([{ id: "g", mitarbeiterId: "m3", art: "grundlohn", wert: 0, gueltigAb: "2026-01-01" }, { id: "h", mitarbeiterId: "m3", art: "grundlohn", wert: 13, gueltigAb: "2026-02-01" }]);
    expect(refs(plusRecente)).toEqual([]);
    expect(await zaehlen()).toEqual(vorher);    // rollback : le monde du banc est intact
  });
  it("⑥ le rapport ne s'écrit jamais dans le dépôt ; hors du dépôt, deux fichiers", () => {
    expect(ausserhalbDesRepos(path.join(process.cwd(), "tmp-e4"))).toBe(false);
    expect(ausserhalbDesRepos(process.cwd())).toBe(false);
    expect(() => schreiben(rapport(resultate, WELT), path.join(process.cwd(), "tmp-e4"))).toThrow(/dépôt/);
    const aus = fs.mkdtempSync(path.join(os.tmpdir(), "e4-banc-"));
    expect(ausserhalbDesRepos(aus)).toBe(true);
    const f = schreiben(rapport(resultate, WELT), aus);
    expect(f.map((x) => path.basename(x)).sort()).toEqual(["E4-LISIBLE.md", "E4-PRIVE.md"]);
    expect(fs.readFileSync(path.join(aus, "E4-PRIVE.md"), "utf8")).toContain(NAMEN[0]);   // le privé garde le détail, chez M4
    fs.rmSync(aus, { recursive: true, force: true });
    expect(fs.existsSync(path.join(process.cwd(), "tmp-e4"))).toBe(false);
  });
});
