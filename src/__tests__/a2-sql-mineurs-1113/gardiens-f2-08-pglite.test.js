// ============================================================
//  M2.a2-sql (13.11.2026) — GARDIENS de deux mineures de l'audit SQL laissées à la conception
//  écrite (« un humain décide » / « n'efface rien ») en attendant le choix de M1 (…58i8) :
//  ① FAUTE-A2-sql-24 (F2) : une écriture qui retire > 20 taux ne retire rien, mais RESTE VISIBLE
//    (kv_spiegel_fehler PKV02 + parité « ueberzaehlig ») — si cela cesse d'être visible, rouge ;
//  ② FAUTE-A2-sql-08 : la confirmation retirée au KV reste dans wochen_/schicht_bestaetigungen ;
//    ce n'est sans effet QUE tant qu'aucun lecteur ne s'y branche → la liste des fonctions SQL
//    qui lisent ces tables est épinglée, et src/ ne les cite que dans le registre des sources.
//  Aucune migration. DONNÉES INVENTÉES, PGlite locale.
// ============================================================
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

let db;
const rows = async (sql, p) => (await db.query(sql, p)).rows;
const J = (x) => JSON.stringify(x);

beforeAll(async () => { db = await basisAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("① F2 — la garde des > 20 retraits reste visible", () => {
  it("25 taux retirés d'un coup : aucun retiré, PKV02 noté, parité « ueberzaehlig » 25", async () => {
    const loehne = Object.fromEntries(Array.from({ length: 25 }, (_, i) => [`ma-a2m-f2-${i}`, { std: 13 + i / 100 }]));
    await db.query("select public.kvs_lohnsaetze(null, $1, 1, 'state:lohnsaetze')", [J({ loehne })]);
    const vor = (await rows("select count(*)::int n from public.lohn_stundensaetze where source_key like 'state:lohnsaetze|loehne|ma-a2m-f2-%'"))[0].n;
    expect(vor).toBe(25);
    await db.query("select public.kvs_lohnsaetze($1, $2, 2, 'state:lohnsaetze')", [J({ loehne }), J({ loehne: {} })]);
    expect((await rows("select count(*)::int n from public.lohn_stundensaetze where source_key like 'state:lohnsaetze|loehne|ma-a2m-f2-%'"))[0].n).toBe(25);
    expect((await rows("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'lohnsaetze' and sqlstate = 'PKV02' and kv_version = 2"))[0].n).toBe(1);
  });
  it("la sonde docs/sonden/a2-sql-f2-08.sql (décision M1 « A ») le montre, en agrégats seulement", async () => {
    const s = (await rows(fs.readFileSync("docs/sonden/a2-sql-f2-08.sql", "utf8")))[0];
    expect(Object.keys(s).sort()).toEqual(["bestaetigungen_ueberzaehlig", "lohnsaetze_ueberzaehlig", "pkv02_lohnsaetze", "pkv02_verwaltung_dokumente"]);
    expect(s.pkv02_lohnsaetze).toBeGreaterThanOrEqual(1);
    expect(s.lohnsaetze_ueberzaehlig).toBeGreaterThanOrEqual(25);
  });
});

describe("② 08 — personne ne lit wochen_/schicht_bestaetigungen hors du miroir et de sa parité", () => {
  it("les fonctions SQL qui citent ces tables : liste épinglée (un lecteur neuf = rouge, à juger)", async () => {
    const f = (await rows(`select distinct p.proname n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and p.prosrc ~ '\\m(wochen|schicht)_bestaetigungen\\M' order by 1`)).map((x) => x.n);
    expect(f).toEqual(ERLAUBT);
  });
  it("src/ (hors bancs) ne les cite que dans le registre des sources", () => {
    const aus = [], gelesen = [];
    // 26.12.2026, jugé : le Planspiel direct NOMME ces tables dans ses listes de dépendances (« cette pièce est à refaire si … change ») et demande au
    // serveur « vide ou fermée ? » (planspiel_lese_sicht_1223 : un nombre, aucune ligne). Il ne lit aucune confirmation : aucune requête sur la table.
    const LISTEN = "src/modules/planspielFassung/direkt/", ABFRAGE = /(?:from\(\s*["'`]|\/rest\/v1\/)(?:wochen|schicht)_bestaetigungen\b/;
    const lauf = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__") lauf(p); continue; }
      if (/\.(m?js|jsx|ts|tsx)$/.test(e.name) && /\b(wochen|schicht)_bestaetigungen\b/.test(fs.readFileSync(p, "utf8"))) { (p.startsWith(LISTEN) ? gelesen : aus).push(p); }
    } };
    lauf("src");
    expect(aus.sort()).toEqual(["src/data/quellenRegister.js"]);
    for (const p of gelesen) {
      const t = fs.readFileSync(p, "utf8"); expect(ABFRAGE.test(t), `${p} : lit la table`).toBe(false);
      for (const m of t.matchAll(/(.)\b(?:wochen|schicht)_bestaetigungen\b\\?(.)/g)) expect(`${m[1]}${m[2]}`, `${p} : autre chose qu'un nom dans une liste`).toMatch(p.endsWith("/rechte.js") ? /^ :$/ : /^(["'])\1$/);   // rechte.js : table → le mot qu'une personne lit
    }
  });
});
// Lu le 13.11.2026 : le miroir (écrivain), sa parité, et une table de noms — aucun lecteur métier.
const ERLAUBT = [
  "bestaetigungen_abweichende_gruppen",       // miroir incrémental (lot G2) : quoi réécrire
  "kvs_bestaetigungen_paritaet",              // parité : montre « ueberzaehlig »
  "uebernahme_bestaetigungen",                // miroir (écrivain)
  "uebernahme_bestaetigungen_aenderungen",    // miroir incrémental (écrivain)
  "umzug_d6_ziel",                            // métadonnée : nom de table « prozess », ne lit rien
];
