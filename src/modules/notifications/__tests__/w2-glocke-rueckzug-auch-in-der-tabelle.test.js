// ============================================================
//  27.10.2026 · W2 (Glocke) — LES CHEMINS QUI RÉÉCRIVENT `state:notifv2` D'UN
//  BLOC RETIRENT AUSSI LEURS CLOCHES DE LA TABLE.
//
//  MESURÉ (Staging, lecture seule) : 132 cloches émises par le client, non
//  lues, ouvertes dans `notifications` mais absentes du KV — retirées du KV
//  seulement (journal `notifications_zurueckgezogen`). La cascade d'un
//  chantier était déjà corrigée (91f5e215) ; ici les trois autres :
//   ① `kvVerschwundeneIds(vorher, nachher)` nomme les ids disparus, et la porte
//     gardée existante `zurueckziehenAlle` les retire de la table (pas de porte
//     neuve : le registre LAUF 4 refuse une écriture sans garde) ;
//   ② la remise à zéro des tableaux de bord (`dashboardsZuruecksetzen`) ;
//   ③ la restauration (`backupWiederherstellen`) — la photo ne porte pas la
//     cloche d'aujourd'hui : elle quitte la table, celle que la photo porte reste ;
//   ④ la purge d'une semaine (`kw41Loeschplan` + l'outil) : le plan nomme les
//     ids, et le SQL de l'outil les marque retirés, jamais effacés (PGlite).
//  Le Werksreset n'en a pas besoin : `notifications` est de classe `betrieb`,
//  `werksreset_tabellen` la vide (⑤).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture

const faux = vi.hoisted(() => ({ aufrufe: [], backend: "tables", kvAus: true }));
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? faux.backend : "kv"), kvAus: () => faux.kvAus };
});
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-1" } } } }) },
    rpc: async (nom, args) => { faux.aufrufe.push({ nom, args }); return { data: (args && args.p_ids && args.p_ids.length) || 0, error: null }; },
  },
}));

const { notificationsRepository } = await import("../repository.js");

beforeEach(() => { faux.aufrufe = []; faux.backend = "tables"; faux.kvAus = true; });

describe("① les ids disparus, puis la porte gardée qui les retire de la table", () => {
  it("kvVerschwundeneIds : les ids partis, et eux seuls", async () => {
    const { kvVerschwundeneIds } = await import("../logic.js");
    expect(kvVerschwundeneIds([{ id: "a" }, { id: "b" }, { id: "c" }, null, { titel: "ohne id" }, { id: "a" }], [{ id: "b" }])).toEqual(["a", "c"]);
    expect(kvVerschwundeneIds([{ id: "a" }], [{ id: "a" }])).toEqual([]);
    expect(kvVerschwundeneIds(null, undefined)).toEqual([]);
  });
  it("zurueckziehenAlle en mode tables passe par glocke_zurueckziehen", async () => {
    await notificationsRepository.zurueckziehenAlle(["a", "c"]);
    expect(faux.aufrufe).toEqual([{ nom: "glocke_zurueckziehen", args: { p_ids: ["a", "c"] } }]);
  });
  it("aucune porte neuve sur la façade", () => {
    expect(notificationsRepository.kvRueckzugNachziehen).toBeUndefined();
  });
});

describe("②③ remise à zéro et restauration lisent l'avant et retirent la différence", () => {
  const quelle = fs.readFileSync("src/lib/backup.js", "utf8");
  const koerper = (name) => {
    const i = quelle.indexOf(`export async function ${name}(`);
    const j = quelle.indexOf("\nexport ", i + 10);
    return quelle.slice(i, j < 0 ? undefined : j);
  };
  for (const name of ["dashboardsZuruecksetzen", "backupWiederherstellen"]) {
    it(`${name} : lit les cloches AVANT d'écrire, puis retire la différence`, () => {
      const k = koerper(name);
      const vor = k.indexOf("const notifVorher = await notifVorherLesen();");
      const zug = k.indexOf("await notifRueckzugNachziehen(notifVorher, ");
      const schreiben = name === "dashboardsZuruecksetzen" ? k.indexOf("for (const k of STATE_KEYS)") : k.indexOf("geschriebeneKeys.push(k)");
      expect(vor, "lecture d'avant").toBeGreaterThan(0);
      expect(zug, "retrait").toBeGreaterThan(schreiben);
      expect(schreiben).toBeGreaterThan(vor);
    });
  }
  it("le retrait passe par zurueckziehenAlle, par paquets de 50, en best effort", () => {
    const i = quelle.indexOf("async function notifRueckzugNachziehen(");
    const k = quelle.slice(i, quelle.indexOf("\n}\n", i));
    expect(k).toContain("kvVerschwundeneIds(vorher, await sGet(\"state:notifv2\", []))");
    expect(k).toContain("notificationsRepository.zurueckziehenAlle(weg.slice(i, i + 50))");
    expect(k).toContain("catch (e)");
  });
});

describe("④ la purge d'une semaine nomme ses cloches et l'outil les retire de la table", () => {
  it("le plan rend les ids, le SQL les marque retirés (PGlite)", async () => {
    const { kw41Loeschplan, glockenZurueckziehenSql } = await import("../../../lib/dispo/kw41Loeschplan.js");
    const plan = kw41Loeschplan({ tag: "05.10-11.10.26", werte: {
      "state:notifv2": [{ id: "g-woche", titel: "Plan 05.10-11.10.26" }, { id: "g-andere", titel: "KW 50" }] } });
    expect(plan.glockenWeg).toEqual(["g-woche"]);
    expect(glockenZurueckziehenSql([])).toBeNull();

    const { PGlite } = await import("@electric-sql/pglite");
    const db = new PGlite();
    try {
      await db.exec(`create table public.notifications (quelle_id text, zurueckgezogen_am timestamptz);
        insert into public.notifications values ('g-woche', null), ('g-andere', null), ('g-woche', null);`);
      await db.exec(glockenZurueckziehenSql(plan.glockenWeg));
      const r = (await db.query("select quelle_id, zurueckgezogen_am is not null as weg from public.notifications order by 1, 2")).rows;
      expect(r).toEqual([{ quelle_id: "g-andere", weg: false }, { quelle_id: "g-woche", weg: true }, { quelle_id: "g-woche", weg: true }]);
    } finally { await db.close(); }
  });
  it("l'outil exécute ce SQL après l'écriture des clés", () => {
    const t = fs.readFileSync("scripts/dispo/kw41-loeschen.mjs", "utf8");
    expect(t.indexOf("glockenZurueckziehenSql(plan.glockenWeg)")).toBeGreaterThan(t.indexOf("fait.push(f.key)"));
  });
});

describe("⑤ le Werksreset vide déjà la table", () => {
  it("notifications reste de classe « betrieb » (règle par défaut de 20260912270000, aucune migration ne la change)", () => {
    const dateien = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql"));
    const k1 = fs.readFileSync("supabase/migrations/20260912270000_k1_tabellenklassen_und_bestand.sql", "utf8");
    expect(k1).toMatch(/select c\.relname, 'betrieb'/);
    const anders = dateien.filter((f) => /\(\s*'notifications'\s*,\s*'(referenz|system|gemischt)'/.test(fs.readFileSync("supabase/migrations/" + f, "utf8")));
    expect(anders).toEqual([]);
  });
});
