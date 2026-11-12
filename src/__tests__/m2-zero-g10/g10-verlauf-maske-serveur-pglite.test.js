// ============================================================
//  G10 (GESAMT-K4 ; AUDIT-1111 lohn.md n° 72) — LE SERVEUR TAIT-IL LE
//  FIXGEHALT DU VERLAUF, PAR TOUS LES CHEMINS ? Migration 20261111429910,
//  interrupteur read_from["verlauf.lohn_maske_serveur"] = 'ein'
//  (docs/schalter/verlauf-lohn-maske-serveur.md).
//
//  Le monde : toutes les migrations, droits de PRODUCTION
//  (rollenrechte-produktion.json), 15 profils Dispo + MA + anon (m2-s-droits).
//  Six chemins de lecture : verlauf_seite, verlauf_gezielt,
//  verlauf_richtigstellungen, verlauf_zu_refs (RPC), event_log en direct
//  (REST), le journal KV app_state state:eventlog* (REST).
//  « Sans droit lohn » = sans lohn.betraege_lesen (le critère des RPC).
//
//  ⓪ MESURE (prod, AVANT la migration) : ROUGE documenté — la correction d'une
//     ligne de Fixgehalt sort en clair par les quatre RPC, la ligne brute par
//     event_log et par le KV ;
//  ① AUS : chaque chemin, chaque compte, octet pour octet comme avant ;
//  ② EIN : aucun Fixgehalt ne sort, par aucun chemin, pour aucun profil sans
//     droit ; les taux restent l'affaire de n° 26 (inchangés) — n° 26 posé
//     aussi : aucun montant du tout, KV compris ;
//  ③ témoins : master/chefin/lohn lisent tout ; les lignes sans montant et les
//     tranches KV sans montant restent lisibles ;
//  ④ client ↔ serveur : verlauf_seite (EIN) = gehaltMaskieren (lohnMaske.js),
//     mot pour mot, sur les lignes de Fixgehalt et leurs corrections ;
//  ⑤ forme : rejouable, marques, SECURITY/search_path, role_permissions intact,
//     ROLLBACK (clé retirée = avant). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen, als, DROLES } from "../m2-s-droits/_welt.js";
import { gehaltMaskieren } from "../../modules/verlauf/lohnMaske.js";

const MIG = "20261111429910_g10_verlauf_lohn_maske_serveur.sql";
const SQL = fs.readFileSync(path.resolve(process.cwd(), "supabase/migrations", MIG), "utf8");
const KONTEN = [...DROLES, "ma", "anon"];
const PFADE = ["seite", "gezielt", "richt", "refs", "direkt", "kv"];
// Montants inventés, choisis pour ne rien rencontrer d'autre dans les réponses (aucune date n'est relue).
const FIX = /2617|2833|2941|3157|3379|3412/;
const SATZ = /16,47|18,23|18,59|19,07|"wert": ?19\b|"std": ?17\b|"SIPO": ?18\b/;

const ZEILEN = [
  // ref, aktion, vorher, nachher, payload
  ["g10-fix", "buero_kondition", '{"modus":"fix","fixgehalt":2617}', '{"modus":"fix","fixgehalt":2833}', { id: "fix-1" }],
  ["g10-fix-weg", "buero_kondition_entfernt", '{"modus":"fix","fixgehalt":2833}', null, { id: "fix-2" }],
  ["g10-korr-fix", "eintrag_richtiggestellt", '{"modus":"fix","fixgehalt":2833}', "2941",
    { details: { art: "korrektur", korrigiert: "fix-1", vorher: { aktion: "buero_kondition" }, richtig: "2941" } }],
  // la correction qui dit sa ligne par korrigierteAktion (vorher.aktion d'un autre nom) : le client la tait (korrigiertGehalt)
  ["g10-korr-fix2", "eintrag_richtiggestellt", "3157", "Fixgehalt 3412",
    { details: { art: "korrektur", korrigiert: "fix-2", vorher: { aktion: "anders" }, korrigierteAktion: "buero_kondition_entfernt", richtig: "3412" } }],
  ["g10-grund", "grundlohn_geaendert", "16,47", "18,23", { details: null }],
  ["g10-korr-satz", "eintrag_richtiggestellt", "18,23", "18,59",
    { details: { art: "korrektur", korrigiert: "x", vorher: { aktion: "grundlohn_geaendert" }, richtig: "18,59" } }],
  ["g10-kond", "lohn_kondition_gesetzt", null, "Fix SIPO: 19,07 €", { details: { mitarbeiterId: "ma-7", art: "fix", wert: 19 } }],
  ["g10-waise", "verwaister_stundenlohn_entfernt", "17", null, { details: { id: "ma-x", std: 17, feste: { SIPO: 18 } } }],
  ["g10-regel", "zuschlag_regel_geaendert", "2", "3", { details: null }],
  ["g10-plan", "schicht_bestaetigt", "offen", "bestaetigt", { details: { maId: "ma-7" } }],
];
const REFS = ZEILEN.map((z) => z[0]);
const AKTIONEN = [...new Set(ZEILEN.map((z) => z[1]))];
const kvE = (id, aktion, vorher, nachher, details = null) => ({ id, ts: "2026-11-10T08:00:00.000Z", domaene: "lohn", aktion, akteur: "Test", rolle: "lohn", vorher, nachher, ref: id, details, demo: false });
const KV = {
  "state:eventlog_tag_2026-11-10": [kvE("kv-fix", "buero_kondition", '{"modus":"fix","fixgehalt":3379}', '{"modus":"fix","fixgehalt":2617}'),
    kvE("kv-plan", "schicht_bestaetigt", "offen", "bestaetigt")],
  "state:eventlog_archiv_tag_2026-10-01": [kvE("kv-korr", "eintrag_richtiggestellt", "3157", "3412",
    { art: "korrektur", korrigiert: "fix-9", vorher: { aktion: "anders" }, korrigierteAktion: "buero_kondition" })],
  "state:eventlog_tag_2026-11-08": [kvE("kv-grund", "grundlohn_geaendert", "16,47", "18,23")],
  "state:eventlog_tag_2026-11-09": [kvE("kv-neutral", "zuschlag_regel_geaendert", "2", "3")],
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const versuch = async (fn) => { try { return await fn(); } catch (e) { return { fehler: e.code || String(e.message) }; } };
const schalter = async (key, wert) => {
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await q(wert == null ? `update public.app_config set value = value - $1::text where key = 'read_from'`
    : `update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'`,
  wert == null ? [key] : [key, wert]);
};
const G10 = (w) => schalter("verlauf.lohn_maske_serveur", w);
const N26 = (w) => schalter("verlauf:lohnsatz_maske", w);

const lies = (konto) => als(db, konto, async () => ({
  seite: await versuch(() => q(`select ref, aktion, vorher, nachher, details from public.verlauf_seite(p_limit => 500) where ref = any($1) order by ref`, [REFS])),
  gezielt: await versuch(async () => (await q(`select coalesce(jsonb_agg(jsonb_build_object('ref', z ->> 'ref', 'vorher', z -> 'vorher', 'nachher', z -> 'nachher', 'details', z -> 'details') order by z ->> 'ref'), '[]'::jsonb) j
      from jsonb_array_elements(public.verlauf_gezielt($1::text[]) -> 'zeilen') z where z ->> 'ref' = any($2)`, [AKTIONEN, REFS]))[0].j),
  richt: await versuch(() => q(`select ref, vorher, nachher, details from public.verlauf_richtigstellungen() where ref = any($1) order by ref`, [REFS])),
  refs: await versuch(() => q(`select ref, vorher, nachher, details from public.verlauf_zu_refs($1::text[]) where ref = any($1) order by ref`, [[...REFS, "fix-1", "fix-2"]])),
  direkt: await versuch(() => q(`select ref_text as ref, vorher, nachher, payload from public.event_log where ref_text = any($1) order by ref_text`, [REFS])),
  kv: await versuch(() => q(`select key, value from public.app_state where key = any($1) order by key`, [Object.keys(KV)])),
}));
const alleLesen = async () => { const o = {}; for (const k of KONTEN) o[k] = await lies(k); return o; };
/** Pour chaque compte et chaque chemin : la classe de montant qui sort (fix / satz), ou rien. */
const inhalt = (v) => { if (v == null) return v; try { return { json: JSON.parse(v) }; } catch { return { text: v }; } };
const lecks = (stand, muster) => {
  const o = {};
  for (const [k, r] of Object.entries(stand)) for (const p of PFADE) if (muster.test(JSON.stringify(r[p]))) (o[k] ||= []).push(p);
  return o;
};

let VOR, OHNE_RECHT, MIT_RECHT, rpVor;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });   // la PROD d'aujourd'hui : toute la chaîne sans 20261111429910
  for (const [ref, aktion, vorher, nachher, payload] of ZEILEN)
    await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
             values (now(), 'lohn.g10', 'lohn', $1, null, 'Test', 'lohn', $2, $3, $4, $5::jsonb, false, 'verlauf')`,
    [aktion, ref, vorher, nachher, JSON.stringify(payload)]);
  await db.exec("set session_replication_role = replica");
  for (const [k, v] of Object.entries(KV)) await q("insert into public.app_state (key, value) values ($1, $2)", [k, JSON.stringify(v)]);
  await db.exec("set session_replication_role = origin");
  OHNE_RECHT = []; MIT_RECHT = [];
  for (const k of KONTEN) {
    const r = k === "anon" ? false : await als(db, k, async () => (await q("select public.app_state_lese_recht('lohn.betraege_lesen') r"))[0].r);
    (r ? MIT_RECHT : OHNE_RECHT).push(k);
  }
  rpVor = (await q("select count(*)::int n, md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) h from public.role_permissions"))[0];
  VOR = await alleLesen();
  await db.exec(SQL);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("G10 · ⓪ la mesure sur la prod (avant 20261111429910)", () => {
  it("le droit lohn est celui de la prod : master, chefin, lohn", () => {
    expect(MIT_RECHT.sort()).toEqual(["chefin", "lohn", "master"]);
  });
  it("ROUGE documenté : le Fixgehalt sort, à des profils sans droit, par les six chemins", () => {
    const fix = lecks(Object.fromEntries(OHNE_RECHT.map((k) => [k, VOR[k]])), FIX);
    expect(fix).toEqual({
      teamleiter: ["seite", "gezielt", "richt", "refs", "direkt", "kv"],
      einsatzleiter: ["seite", "gezielt", "richt", "refs"],
      qm: ["seite", "gezielt", "richt", "refs", "direkt", "kv"],
    });
    // la LIGNE buero_kondition elle-même était déjà masquée par les RPC : c'est la correction qui parlait
    const z = Object.fromEntries(VOR.qm.seite.map((x) => [x.ref, x]));
    expect(JSON.parse(z["g10-fix"].vorher)).toEqual({ modus: "fix", fixgehalt: "—" });
    expect(z["g10-korr-fix"].nachher).toBe("2941");
  });
});

describe("G10 · ① AUS = octet pour octet", () => {
  it("clé absente, puis toute autre valeur que 'ein' : chaque chemin, chaque compte, comme avant", async () => {
    await G10(null);
    expect(await alleLesen()).toEqual(VOR);
    await G10("an");
    expect(await alleLesen()).toEqual(VOR);
    await G10(null);
  }, 300000);
});

describe("G10 · ② EIN", () => {
  it("aucun Fixgehalt ne sort, par aucun chemin, pour aucun profil sans droit lohn", async () => {
    await G10("ein");
    const nach = await alleLesen();
    expect(lecks(Object.fromEntries(OHNE_RECHT.map((k) => [k, nach[k]])), FIX)).toEqual({});
    // les taux par personne : décision n° 26, interrupteur à part — EIN ne les touche pas
    expect(lecks(Object.fromEntries(OHNE_RECHT.map((k) => [k, nach[k]])), SATZ))
      .toEqual(lecks(Object.fromEntries(OHNE_RECHT.map((k) => [k, VOR[k]])), SATZ));
    // la correction parle comme le client : vorher masqué, nachher et richtig « — »
    const z = Object.fromEntries(nach.qm.seite.map((x) => [x.ref, x]));
    expect(JSON.parse(z["g10-korr-fix"].vorher)).toEqual({ modus: "fix", fixgehalt: "—" });
    expect(z["g10-korr-fix"].nachher).toBe("—");
    expect(z["g10-korr-fix"].details.richtig).toBe("—");
    expect([z["g10-korr-fix2"].vorher, z["g10-korr-fix2"].nachher, z["g10-korr-fix2"].details.richtig]).toEqual(["—", "—", "—"]);
    // la lecture directe ne rend plus les lignes de Fixgehalt ; les autres, oui
    const d = nach.teamleiter.direkt.map((x) => x.ref);
    for (const r of ["g10-fix", "g10-fix-weg", "g10-korr-fix", "g10-korr-fix2"]) expect(d).not.toContain(r);
    expect(d).toEqual(VOR.teamleiter.direkt.map((x) => x.ref).filter((r) => !["g10-fix", "g10-fix-weg", "g10-korr-fix", "g10-korr-fix2"].includes(r)));
    // le KV : les tranches qui portent un Fixgehalt se taisent ; les autres restent
    expect(nach.qm.kv.map((x) => x.key)).toEqual(["state:eventlog_tag_2026-11-08", "state:eventlog_tag_2026-11-09"]);
    await G10(null);
  }, 300000);
  it("EIN + n° 26 posé : plus aucun montant (Fixgehalt ni taux) par aucun chemin, KV compris", async () => {
    await G10("ein"); await N26("an");
    const nach = await alleLesen();
    const ohne = Object.fromEntries(OHNE_RECHT.map((k) => [k, nach[k]]));
    expect(lecks(ohne, FIX)).toEqual({});
    expect(lecks(ohne, SATZ)).toEqual({});
    expect(nach.qm.kv.map((x) => x.key)).toEqual(["state:eventlog_tag_2026-11-09"]);
    await N26(null); await G10(null);
  }, 300000);
  it("n° 26 seul (sans EIN) : le KV reste comme avant — c'est EIN qui le ferme", async () => {
    await N26("an");
    const nach = await alleLesen();
    for (const k of KONTEN) expect(nach[k].kv, k).toEqual(VOR[k].kv);
    await N26(null);
  }, 300000);
});

describe("G10 · ③ témoins", () => {
  it("EIN : master, chefin, lohn lisent tout comme avant ; MA et anon comme avant", async () => {
    await G10("ein");
    for (const k of [...MIT_RECHT, "ma", "anon"]) expect(await lies(k), k).toEqual(VOR[k]);
    await G10(null);
  }, 300000);
  it("EIN : les lignes sans montant, chez tous, inchangées", async () => {
    await G10("ein");
    for (const k of OHNE_RECHT) {
      const r = await lies(k);
      for (const p of ["seite", "richt", "refs"]) {
        if (!Array.isArray(r[p])) { expect(r[p], `${k}/${p}`).toEqual(VOR[k][p]); continue; }
        const pick = (l) => l.filter((x) => ["g10-regel", "g10-plan", "g10-grund", "g10-kond", "g10-waise"].includes(x.ref));
        expect(pick(r[p]), `${k}/${p}`).toEqual(pick(VOR[k][p]));
      }
    }
    await G10(null);
  }, 300000);
});

describe("G10 · ④ client ↔ serveur, mot pour mot", () => {
  it("verlauf_seite (EIN, profil sans droit) = gehaltMaskieren(lohnMaske.js) sur les lignes de Fixgehalt et leurs corrections", async () => {
    await G10("ein");
    const s = Object.fromEntries((await lies("qm")).seite.map((x) => [x.ref, x]));
    for (const [ref, aktion, vorher, nachher, payload] of ZEILEN.filter((z) => /fix/.test(z[0]))) {
      const client = gehaltMaskieren({ aktion, vorher, nachher, details: payload.details ?? null }, "qm", false);
      // le texte JSON du serveur (jsonb::text) espace ses clés (« "modus": "fix" ») : on compare le CONTENU
      expect({ vorher: inhalt(s[ref].vorher), nachher: inhalt(s[ref].nachher), details: s[ref].details }, ref)
        .toEqual({ vorher: inhalt(client.vorher), nachher: inhalt(client.nachher), details: client.details });
    }
    await G10(null);
  }, 300000);
  it("la même liste : les actions de Fixgehalt du serveur sont GEHALT_AKTIONEN du client", async () => {
    const { GEHALT_AKTIONEN, korrigiertGehalt } = await import("../../modules/verlauf/lohnMaske.js");
    expect(SQL.match(/in \('buero_kondition', 'buero_kondition_entfernt'\)/g).length).toBeGreaterThanOrEqual(3);
    expect([...GEHALT_AKTIONEN].sort()).toEqual(["buero_kondition", "buero_kondition_entfernt"]);
    for (const [, aktion, , , payload] of ZEILEN) {
      const srv = (await q("select public.verlauf_fix_korrektur($1, $2::jsonb) k", [aktion, JSON.stringify(payload)]))[0].k;
      expect(srv, aktion).toBe(korrigiertGehalt({ aktion, details: payload.details ?? null }));
    }
  });
});

describe("G10 · ⑤ forme", () => {
  it("rejouable ; les greffes portent leur marque une seule fois", async () => {
    await G10("ein");
    const vor = await alleLesen();
    await db.exec(SQL);
    expect(await alleLesen()).toEqual(vor);
    await G10(null);
    for (const f of ["public.verlauf_wert_maske(text, text, jsonb, boolean, text)", "public.verlauf_details_maske(text, jsonb, boolean)",
      "public.verlauf_direkt_verdeckt(text, jsonb)", "public.app_state_lesbar(text)"]) {
      const def = (await q(`select pg_get_functiondef('${f}'::regprocedure) d`))[0].d;
      expect(def.split("/* 20261111429910 */").length - 1, f).toBe(1);
    }
  }, 300000);
  it("SECURITY et search_path ; role_permissions intact ; anon n'appelle rien", async () => {
    for (const f of ["verlauf_lohn_maske_serveur_an()", "verlauf_kv_lohn_verdeckt(text)", "verlauf_fix_korrektur(text, jsonb)", "verlauf_fix_zeile(text, jsonb)"]) {
      const r = (await q(`select p.proconfig, has_function_privilege('anon', p.oid, 'execute') a from pg_proc p where p.oid = 'public.${f}'::regprocedure`))[0];
      expect(String(r.proconfig), f).toMatch(/search_path=public, pg_temp/);
      expect(r.a, f).toBe(false);
    }
    for (const f of ["public.app_state_lesbar(text)", "public.verlauf_direkt_verdeckt(text, jsonb)"])
      expect((await q(`select prosecdef from pg_proc where oid = '${f}'::regprocedure`))[0].prosecdef, f).toBe(true);
    expect((await q("select count(*)::int n, md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) h from public.role_permissions"))[0]).toEqual(rpVor);
  });
  it("ROLLBACK : la clé retirée, tout est comme avant", async () => {
    await G10("ein"); await G10(null);
    expect(await alleLesen()).toEqual(VOR);
  }, 300000);
});
