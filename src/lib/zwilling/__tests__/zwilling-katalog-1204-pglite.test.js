// ============================================================
//  ZWILLING · T13 — LE CATALOGUE À JOUR, REJOUÉ DANS PGLITE (M10, 04.12 ; clé client zwilling:katalog_1204). AUCUNE LECTURE DE LA PROD.
//   ① l'INVENTAIRE : les migrations datées du 28.11 et après qui écrivent un Ablauf modèle, une étape ou une fonction (ou leur
//      porte) sont exactement celles de INVENTAIRE (scripts/lib/netz-katalog-rejeu.mjs) ; une migration de plus échoue ici ;
//   ② la base reconstruite depuis le dépôt EST l'export du 28.11 sur tout ce que le catalogue lit (katalogModelle.gen.json) ;
//      et le générateur, sans option, rend la même sortie qu'hier (même `_quelle`) ;
//   ③ monde SANS geste : les migrations datées du 28.11 et après ne changent, seules, aucun des 48 modèles ;
//   ④ monde AVEC le geste Q-E (fait une fois en prod) : la fiche répond 5 Abläufe neufs et 3 étapes ajoutées ; l'instantané
//      régénéré = katalogModelle-1204.gen.json À L'OCTET (c'est le mode --pruefen : rouge si une migration ou un geste change
//      les Abläufe sans régénération) ; une écriture d'Ablauf (simulée, annulée) le rend rouge ;
//   ⑤ les garde-fous client des 24 étapes neuves (5 Abläufe Q-E, X1…X3) = les classes du serveur (table netz_schutz_klassen :
//      Ablauf et étape, netz_schutz_klasse_von ; juges de mots netz_reglage_schutz / netz_motor_schutz), paie / argent ≤ 1.
//  DONNÉES : l'export lecture seule du 28.11 reconstruit du dépôt (aucun nom de personne) ; les Aufgaben comptées par la fiche
//  Q-E portent un titre neutre. Le monde est en mémoire ; rien n'est écrit ailleurs.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  INVENTAR, GESTEN, STICHTAG, SCHREIBT_ABLAUF, migrationenMitAblauf, basisAusRepo, rejeuWelt, exportAusWelt, exportRoh,
} from "../../../../scripts/lib/netz-katalog-rejeu.mjs";
import { katalogModelleInhalt, katalogVergleich, QUELLE_1204, QUELLE_2811 } from "../../../../scripts/netz-katalog-generieren.mjs";
import { katalogSchritte, niveauMax, niveauDefaut, SCHUTZ_ARTEN, NIVEAU_SCHUTZ_MAX, KATALOG_1204_SCHALTER } from "../katalog.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";

const ROOT = process.cwd();
const GEN = JSON.parse(fs.readFileSync(path.join(ROOT, "src/lib/zwilling/katalogModelle.gen.json"), "utf8"));
const GEN_1204_ROH = fs.readFileSync(path.join(ROOT, "src/lib/zwilling/katalogModelle-1204.gen.json"), "utf8");
const QE = ["altfall_klaerung", "ausschreibung_angebot", "projekt_wochenstatus", "qm_jahresbewertung", "steuer_finanzamt"];
const X = { jahresabschluss: 6, neue_baustelle: 7, nichtkonformitaet: 5 };
const PROD_SCHALTER = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:echtbetrieb_freigabe": "an", "netz:steuerung_1201": "an",
  "netz:schutz_erweitert_1202": "an", "netz:echt_anwenden_1202": "an", "netz:echt_alles_1202": "an", "netz:schutz_liste_1202": "an" };   // la carte prod du 03.12 (clés du réseau)
const WORT_AUS = { "netz:schutz_erweitert_1202": "aus", "netz:echt_anwenden_1202": "aus", "netz:echt_alles_1202": "aus" };
const ART = { irreversibel: "unumkehrbar" };
const nachArt = (k) => (k == null ? null : ART[k] || k);

let BASIS, ohne, mit;
const q = async (db, sql, p) => (await db.query(sql, p)).rows;
const schalter = (db, o) => q(db, `insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const reduziert = async (db) => JSON.parse(katalogModelleInhalt(exportRoh(await exportAusWelt(db)), { quelle: QUELLE_1204 }));

beforeAll(async () => {
  BASIS = basisAusRepo(ROOT);
  ohne = await rejeuWelt(BASIS, { gesten: false });
  mit = await rejeuWelt(BASIS);
}, 1_200_000);
afterAll(async () => { await ohne?.db.close(); await mit?.db.close(); });

describe("T13 · zwilling:katalog_1204 — rejeu pglite", () => {
  it("① inventaire : les migrations ≥ 28.11 qui écrivent un Ablauf, une étape ou une fonction = INVENTAIRE ; le geste rejoué y est « geste »", () => {
    expect(STICHTAG).toBe("20261128");
    expect(migrationenMitAblauf(ROOT)).toEqual(Object.keys(INVENTAR).sort());
    for (const g of GESTEN) expect(INVENTAR[g.migration], g.migration).toBe("geste");
    expect(Object.values(INVENTAR).filter((a) => a === "geste")).toHaveLength(GESTEN.length);
    // le détecteur voit une écriture future (et pas un commentaire)
    expect(SCHREIBT_ABLAUF.test("update public.tagesbericht_ablaeufe set schritte = '[]' where id = 'x'")).toBe(true);
    expect(SCHREIBT_ABLAUF.test("insert into public.tagesbericht_funktionen (id, name) values ('x', 'X')")).toBe(true);
    expect(SCHREIBT_ABLAUF.test("perform public.tagesbericht_ablauf_schreiben(v)")).toBe(true);
    expect(SCHREIBT_ABLAUF.test("select 1 from public.tagesbericht_ablaeufe")).toBe(false);
  });

  it("② la base reconstruite = l'export du 28.11 sur ce que le catalogue lit ; sans option, le générateur rend la sortie d'hier", () => {
    const v = katalogVergleich(GEN, JSON.parse(katalogModelleInhalt(JSON.stringify(BASIS))));
    expect(v.gleich, JSON.stringify(v)).toBe(true);
    expect(JSON.parse(katalogModelleInhalt(JSON.stringify(BASIS)))._quelle).toBe(GEN._quelle);
    expect(QUELLE_2811).toBe(GEN._quelle);
    expect(BASIS.ablaeufe).toHaveLength(48);
    expect(BASIS.funktionen).toHaveLength(17);
  });

  it("③ sans geste : les migrations datées du 28.11 et après ne changent, seules, aucun des 48 modèles ni des 17 fonctions", async () => {
    const v = katalogVergleich(GEN, await reduziert(ohne.db));
    expect(v.gleich, JSON.stringify(v)).toBe(true);
  });

  it("④ avec le geste Q-E : 5 Abläufe neufs, 3 étapes ajoutées ; l'instantané régénéré = katalogModelle-1204.gen.json à l'octet (--pruefen)", async () => {
    expect(mit.gesten).toHaveLength(1);
    expect(mit.gesten[0].ablaeufe).toEqual({ neu: 5, schon_da: 0 });
    expect(mit.gesten[0].ergaenzt).toEqual({ neu: 3, schon_da: 0 });
    const roh = katalogModelleInhalt(exportRoh(await exportAusWelt(mit.db)), { quelle: QUELLE_1204 });
    expect(roh).toBe(GEN_1204_ROH);
    const v = katalogVergleich(GEN, JSON.parse(roh));
    expect(v.neu).toEqual(QE);
    expect(v.weg).toEqual([]);
    expect(v.geaendert).toEqual(Object.keys(X).sort());
    expect(v.funktionen).toEqual({ neu: [], weg: [], geaendert: [], ordnung: true });
    expect(roh).not.toMatch(/"(titel|name)"/);
  });

  it("④bis une écriture d'Ablauf non régénérée (simulée, annulée) rend --pruefen rouge", async () => {
    await mit.db.exec("begin");
    try {
      await q(mit.db, "update public.tagesbericht_ablaeufe set version = version + 1, schritte = jsonb_set(schritte, '{0,frist_werktage}', '9') where id = 'qm_jahresbewertung'");
      const roh = katalogModelleInhalt(exportRoh(await exportAusWelt(mit.db)), { quelle: QUELLE_1204 });
      expect(roh).not.toBe(GEN_1204_ROH);
      expect(katalogVergleich(JSON.parse(GEN_1204_ROH), JSON.parse(roh)).geaendert).toEqual(["qm_jahresbewertung"]);
    } finally { await mit.db.exec("rollback"); }
  });

  it("⑤ garde-fous : les 24 étapes neuves sont classées côté client comme au serveur ; paie / argent ≤ 1", async () => {
    const db = mit.db;
    const ziel = [...QE.flatMap((id) => JSON.parse(GEN_1204_ROH).modelle.find((m) => m.id === id).schritte.map((s) => [id, s.nr])),
      ...Object.entries(X)];
    expect(ziel).toHaveLength(24);
    const urteil = {};
    await schalter(db, PROD_SCHALTER);
    for (const [a, nr] of ziel) {
      const r = (await q(db, `select public.netz_schutz_klasse('ablauf', $1) ka, public.netz_schutz_klasse('schritt', $1 || '#' || $2::int::text) ks,
        public.netz_schutz_klasse_von($1, $2::int, null) kv, public.netz_reglage_schutz($1, $2::int) rg`, [a, nr]))[0];
      urteil[`${a}#${nr}`] = { klasse_von: r.kv, teile: [r.ka, r.ks, r.kv, r.rg] };
    }
    await schalter(db, WORT_AUS);
    for (const [a, nr] of ziel) {
      const r = (await q(db, "select public.netz_motor_schutz($1, $2::int, null) m, public.netz_reglage_schutz($1, $2::int) rg", [a, nr]))[0];
      urteil[`${a}#${nr}`].teile.push(r.m, r.rg);
    }
    await schalter(db, PROD_SCHALTER);
    schalterLeserSetzen(() => ({ [KATALOG_1204_SCHALTER]: "an" }));
    try {
      const ist = {}; const soll = {};
      for (const [a, nr] of ziel) {
        const k = `${a}#${nr}`;
        const s = katalogSchritte(a).find((x) => x.seite === "modell" && x.nr === nr);
        expect(s, k).toBeTruthy();
        ist[k] = [...s.schutz].sort();
        soll[k] = [...new Set(urteil[k].teile.map(nachArt).filter((x) => SCHUTZ_ARTEN.includes(x)))].sort();
        // la classe de netz_schutz_klasse_von (la plus stricte de la table) est dans le classement client, sauf « frei »
        if (urteil[k].klasse_von !== "frei") expect(ist[k], `${k} klasse_von ${urteil[k].klasse_von}`).toContain(nachArt(urteil[k].klasse_von));
        if (ist[k].includes("paie") || ist[k].includes("geld")) {
          expect(niveauMax(s), k).toBeLessThanOrEqual(NIVEAU_SCHUTZ_MAX);
          expect(niveauDefaut(s), k).toBeLessThanOrEqual(NIVEAU_SCHUTZ_MAX);
        }
      }
      expect(ist).toEqual(soll);
      // au moins une étape d'argent, aucune de paie parmi les neuves (le serveur non plus)
      expect(Object.values(soll).some((x) => x.includes("geld"))).toBe(true);
      expect(Object.values(soll).some((x) => x.includes("paie"))).toBe(false);
    } finally { schalterLeserSetzen(null); }
  });

  it("⑥ la commande de M3 (export lecture seule) jouée dans le monde : --1204 --pruefen dit « égal » ; l'export du 28.11 diffère", async () => {
    const sql = fs.readFileSync(path.join(ROOT, "scripts/netz-katalog-export-prod.sql"), "utf8");
    expect(sql).toMatch(/^begin transaction read only;$/m);
    expect(sql).toMatch(/^rollback;$/m);
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\b(insert|update|delete|truncate|alter|create|drop|grant)\b/i);
    const res = await mit.db.exec(sql);
    const zeile = res.find((r) => r.rows && r.rows.length);
    const roh = Object.values(zeile.rows[0])[0];
    expect(roh).not.toMatch(/"titel"/);
    const v = katalogVergleich(JSON.parse(GEN_1204_ROH), JSON.parse(katalogModelleInhalt(roh)));
    expect(v.gleich, JSON.stringify(v)).toBe(true);
    const alt = katalogVergleich(JSON.parse(GEN_1204_ROH), JSON.parse(katalogModelleInhalt(JSON.stringify(BASIS))));
    expect(alt.gleich).toBe(false);
    expect(alt.weg).toEqual(QE);
  });
});
