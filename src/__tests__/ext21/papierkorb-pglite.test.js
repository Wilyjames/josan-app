// ============================================================
//  EXT-21 · 28.10.2026 — HOTFIX 3.5.2 · LE PAPIERKORB (Stufe 1, state:dokumente)
//  (20261030270000_ext21_papierkorb.sql).
//
//  INHABER (28.10, 12:15Z) : « crée une corbeille où les choses effacées
//  transitent d'abord ». VORFALL : 127 lignes de ausgangsdokumente effacées
//  par le miroir, sans trace de leur contenu.
//
//  ① la geste EXT-19 (dokumente_entfernen) : chaque fiche retirée est au
//    Papierkorb, texte à l'octet, ligne du miroir comprise, qui / quand /
//    rôle / grund / version d'avant ; dokument_setzen n'y dépose rien.
//  ② wiederherstellen : la fiche revient dans la liste (à l'octet) et dans le
//    miroir (daten égales) ; une seconde fois / un id présent → refusé.
//  ③ 16 rôles : lire = Admin, GF, Verwaltung (Rechte-Einheit) ; restaurer =
//    Admin, GF ; leeren = Admin ; ablegen / einlegen / frist_leeren : aucun.
//  ④ aucun client n'écrit ni n'efface le Papierkorb directement.
//  ⑤ les autres chemins de sortie (service, ligne supprimée) déposent aussi ;
//    trg_93 APRÈS, avant trg_95.
//  ⑥ Frist 30 jours (constante) ; ⑦ rejouable.
//  ROUGE SANS LE FIX : EXT21_OHNE=1 (la base sans la migration).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261030270000_ext21_papierkorb.sql";
const OHNE = process.env.EXT21_OHNE === "1";
const KEY = "state:dokumente";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000e21${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const LESER = ["administrator", "geschaeftsfuehrung", "verwaltung"];
const WIEDER = ["administrator", "geschaeftsfuehrung"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
/** Comme `versuch`, mais rend aussi le nombre de lignes touchées. */
async function versuchZeilen(rolle, sql) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
    await db.exec("set local role authenticated; savepoint s");
    try { return { code: null, zeilen: (await db.query(sql)).affectedRows ?? 0 }; }
    catch (e) { return { code: e.code, zeilen: null }; }
  } finally { await db.exec("rollback"); }
}
/** Une instruction sous un rôle, dans une transaction ANNULÉE : rend null ou { code, message }. */
async function versuch(rolle, sql, p) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)",
      [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
    await db.exec("set local role authenticated; savepoint s");
    return await fehler(db.query(sql, p));
  } finally { await db.exec("rollback"); }
}

// Des fiches au texte NON canonique (ordre de clés, espaces, unicode) : le
// « à l'octet » ne passe pas par hasard.
const fiche = (p, i) => ({ zustand: "gesendet", id: `${p}-${i}`, vorlage: "lnw", vorlageVersion: "1", version: 1,
  akte: "AKTE-2026-" + String(i).padStart(4, "0"), baustelle: "BS-" + (i % 7), felder: { b: { wert: "Grüße ✓" }, a: { wert: i } },
  umlauf: [{ id: "u" + i, art: "geoeffnet", von: "Egon Muster" }], unterschriften: [], entscheidungen: [], verlauf: [] });
const roh = (d) => JSON.stringify(d, null, 1);
/** La liste écrite en TEXTE, chaque fiche avec son propre texte (indentation non canonique). */
async function listeSetzen(fichen) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
                  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
  [KEY, "[" + fichen.map(roh).join(",") + "]"]);
}
const version = async () => Number((await q("select version from public.app_state where key = $1", [KEY]))[0].version);
const wert = async () => (await q("select value from public.app_state where key = $1", [KEY]))[0].value;
/** La geste EXT-19 (20261030250100) : dokumente_entfernen(clé, ids, version, grund). */
const entfernenAls = (rolle, ids, grund = null) => als(rolle, async () =>
  (await q("select public.dokumente_entfernen($1, $2, $3, $4) r", [KEY, ids, await version(), grund]))[0].r);
const korb = (ids) => q("select * from public.papierkorb where eintrag_id = any($1) order by eintrag_id, entfernt_am", [ids]);
const spiegelZeile = async (id) => (await q("select * from public.ausgangsdokumente where id = $1", [id]))[0] || null;

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.ext21@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.ext21@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}')
                  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"dokumente":"an"}'`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① la geste EXT-19 dépose au Papierkorb, à l'octet", () => {
  it("dokumente_entfernen (administrator) : 2 fiches au Papierkorb, texte, miroir, qui, quand, grund", async () => {
    const L = Array.from({ length: 6 }, (_, i) => fiche("e1", i));
    await listeSetzen(L);
    const vorher = { v: await version(), s1: await spiegelZeile("e1-1"), s4: await spiegelZeile("e1-4") };
    expect(vorher.s1, "le miroir porte la fiche avant").not.toBeNull();
    const t0 = Date.now();
    const r = await entfernenAls("administrator", ["e1-1", "e1-4"], "Dublette");
    expect(r).toMatchObject({ ok: true });
    const k = await korb(["e1-1", "e1-4"]);
    expect(k.length).toBe(2);
    for (const [z, i, s] of [[k[0], 1, vorher.s1], [k[1], 4, vorher.s4]]) {
      expect(z.daten_text, "le texte de la fiche, à l'octet").toBe(roh(L[i]));
      expect(z.daten).toEqual(L[i]);
      expect(z.spiegel_zeile.daten, "la ligne du miroir telle qu'elle était").toEqual(s.daten);
      expect(z.spiegel_zeile.id).toBe(s.id);
      expect(z.entfernt_von).toBe(SUB.administrator);
      expect(z.rolle).toMatch(/administrator/);
      expect(z.grund).toBe("Dublette");
      expect(z.quelle).toBe("loeschgeste");   // 28.10 12:47Z, Koordinator #30 : « quelle = loeschgeste »
      expect(z.domaene).toBe("dokumente");
      expect(z.schluessel).toBe(KEY);
      expect(Number(z.kv_version_vorher)).toBe(vorher.v);
      expect(Math.abs(new Date(z.entfernt_am).getTime() - t0)).toBeLessThan(60000);
    }
    expect(await spiegelZeile("e1-1"), "le miroir a bien retiré sa ligne").toBeNull();
  });
  it("dokument_setzen (une fiche changée, une ajoutée) ne dépose rien", async () => {
    const L = Array.from({ length: 3 }, (_, i) => fiche("e1s", i));
    await listeSetzen(L);
    const n0 = (await q("select count(*)::int n from public.papierkorb"))[0].n;
    await als("administrator", async () => {
      await q("select public.dokument_setzen($1, $2, $3)", [KEY, JSON.stringify({ ...L[1], zustand: "Entwurf" }), await version()]);
      await q("select public.dokument_setzen($1, $2, $3)", [KEY, JSON.stringify(fiche("e1s", 9)), await version()]);
    });
    expect((await q("select count(*)::int n from public.papierkorb"))[0].n).toBe(n0);
  });
});

describe("② wiederherstellen : retour dans la liste et le miroir, à l'octet", () => {
  it("chefin (geschaeftsfuehrung) restaure ; liste et miroir identiques ; trace", async () => {
    const L = Array.from({ length: 4 }, (_, i) => fiche("e2", i));
    await listeSetzen(L);
    const s2 = await spiegelZeile("e2-2");
    expect((await entfernenAls("administrator", ["e2-2"])).ok).toBe(true);
    expect(await wert()).not.toContain('"e2-2"');
    const [z] = await korb(["e2-2"]);
    const r = await als("geschaeftsfuehrung", async () => (await q("select public.papierkorb_wiederherstellen($1) r", [z.id]))[0].r);
    expect(r).toMatchObject({ ok: true, id: "e2-2" });
    expect(await wert(), "la fiche revient avec son texte d'origine").toContain(roh(L[2]));
    const s2neu = await spiegelZeile("e2-2");
    expect(s2neu, "le miroir la reprend").not.toBeNull();
    expect(s2neu.daten).toEqual(s2.daten);
    const [z2] = await korb(["e2-2"]);
    expect(z2.wiederhergestellt_von).toBe(SUB.geschaeftsfuehrung);
    expect(z2.wiederhergestellt_am).not.toBeNull();
    expect(Number(z2.wiederhergestellt_version)).toBe(Number(r.version));
    expect(z2.daten_text, "le Papierkorb garde sa ligne (rien n'est effacé)").toBe(roh(L[2]));
    const nochmal = await als("administrator", async () => (await q("select public.papierkorb_wiederherstellen($1) r", [z.id]))[0].r);
    expect(nochmal).toMatchObject({ ok: false, grund: "schon_wiederhergestellt" });
  });
  // 28.10.2026 (3.5.5, Koordinator #20 6478885382, FRAGE C) : la fiche reste à
  // l'octet ET une ligne au Verlauf, ET le Vermerk au Papierkorb.
  it("la trace : exactement une ligne event_log, fiche à l'octet, Vermerk au Papierkorb", async () => {
    const L = Array.from({ length: 3 }, (_, i) => fiche("e9", i));
    await listeSetzen(L);
    expect((await entfernenAls("administrator", ["e9-1"], "Dublette")).ok).toBe(true);
    const [z] = await korb(["e9-1"]);
    const vorher = Number((await q("select count(*)::int n from public.event_log"))[0].n);
    expect((await als("geschaeftsfuehrung", async () => (await q("select public.papierkorb_wiederherstellen($1) r", [z.id]))[0].r)).ok).toBe(true);
    const ev = await q("select * from public.event_log where ref_id = $1", [z.id]);
    expect(ev.length, "une ligne, une seule").toBe(1);
    expect(Number((await q("select count(*)::int n from public.event_log"))[0].n) - vorher).toBe(1);
    expect(ev[0]).toMatchObject({ aktion: "papierkorb_wiederhergestellt", akteur: SUB.geschaeftsfuehrung, tabelle: "papierkorb", grund: "Dublette" });
    expect(ev[0].nachher).toMatch(/^wiederhergestellt von .+ am \d\d\.\d\d\.\d{4} \d\d:\d\d, Grund: Dublette$/);
    expect(await wert(), "la fiche, à l'octet").toContain(roh(L[1]));
    const [z2] = await korb(["e9-1"]);
    expect(z2.wiederhergestellt_von).toBe(SUB.geschaeftsfuehrung);
    // un refus (déjà restauré) n'écrit rien
    await als("geschaeftsfuehrung", async () => q("select public.papierkorb_wiederherstellen($1) r", [z.id]));
    expect((await q("select count(*)::int n from public.event_log where ref_id = $1", [z.id]))[0].n).toBe(1);
  });
  it("une fiche du même id déjà présente n'est jamais écrasée", async () => {
    const L = Array.from({ length: 3 }, (_, i) => fiche("e2b", i));
    await listeSetzen(L);
    expect((await entfernenAls("administrator", ["e2b-0"])).ok).toBe(true);
    const [z] = await korb(["e2b-0"]);
    const neu = { ...fiche("e2b", 0), zustand: "Entwurf" };
    await als("administrator", async () => q("select public.dokument_setzen($1, $2, $3)", [KEY, JSON.stringify(neu), await version()]));
    const vorher = await wert();
    const r = await als("administrator", async () => (await q("select public.papierkorb_wiederherstellen($1) r", [z.id]))[0].r);
    expect(r).toMatchObject({ ok: false, grund: "id_vorhanden" });
    expect(await wert()).toBe(vorher);
  });
});

describe("③ les 16 rôles : lire, restaurer, leeren", () => {
  let zid;
  beforeAll(async () => {
    const L = Array.from({ length: 3 }, (_, i) => fiche("e3", i));
    await listeSetzen(L);
    await entfernenAls("administrator", ["e3-1"]);
    zid = (await korb(["e3-1"]))[0]?.id;
  });
  for (const rolle of ROLLEN) {
    it(`${rolle} : lit ${LESER.includes(rolle) ? "oui" : "non"} ; restaure ${WIEDER.includes(rolle) ? "oui" : "non"} ; leert ${rolle === "administrator" ? "oui" : "non"}`, async () => {
      expect(zid).toBeTruthy();
      const n = await als(rolle, async () => (await q("select count(*)::int n from public.papierkorb where id = $1", [zid]))[0].n);
      expect(n, `${rolle} : lecture`).toBe(LESER.includes(rolle) ? 1 : 0);
      const w = await versuch(rolle, "select public.papierkorb_wiederherstellen($1)", [zid]);
      if (WIEDER.includes(rolle)) expect(w, `${rolle} : ${w && w.message}`).toBeNull();
      else expect(w && w.code, `${rolle} : restauration refusée`).toBe("42501");
      const l = await versuch(rolle, "select public.papierkorb_leeren($1)", [zid]);
      if (rolle === "administrator") expect(l).toBeNull();
      else expect(l && l.code, `${rolle} : leeren refusé`).toBe("42501");
      for (const sql of ["select public.papierkorb_ablegen('dokumente', 'state:dokumente', '[{\"id\":\"x\"}]'::jsonb, 'x')",
        "select public.papierkorb_frist_leeren()",
        "select public.papierkorb_einlegen('state:dokumente', '[{\"id\":\"x\"}]', '[]', null, 1, 'x', 'x')"]) {
        const r = await versuch(rolle, sql);
        expect(r && r.code, `${rolle} : ${sql}`).toBe("42501");
      }
    });
  }
});

describe("④ aucun client n'écrit ni n'efface le Papierkorb", () => {
  for (const rolle of ROLLEN) {
    it(`${rolle} : insert / update / delete / truncate refusés`, async () => {
      const vorher = await q("select id, daten_text, wiederhergestellt_am from public.papierkorb order by id");
      for (const sql of [
        "insert into public.papierkorb (domaene, schluessel, eintrag_id, daten, daten_text, quelle) values ('dokumente', 'state:dokumente', 'faux', '{}', '{}', 'client')",
        "update public.papierkorb set grund = 'x', wiederhergestellt_am = now()",
        "delete from public.papierkorb",
        "truncate public.papierkorb"]) {
        // refusé (42501 : GRANT ou RLS) ou sans effet (RLS sans policy d'écriture :
        // 0 ligne). Le décor du banc rouvre les GRANT de Supabase après les
        // migrations (supabaseTischrechte) : la RLS seule doit tenir.
        const r = await versuchZeilen(rolle, sql);
        expect(r.code === "42501" || r.zeilen === 0, `${rolle} : ${sql} → ${JSON.stringify(r)}`).toBe(true);
      }
      expect(await q("select id, daten_text, wiederhergestellt_am from public.papierkorb order by id")).toEqual(vorher);
    });
  }
});

describe("⑤ les autres chemins de sortie ; l'ordre des déclencheurs", () => {
  it("le service (claims vides) qui réécrit la liste : la fiche perdue est au Papierkorb", async () => {
    const L = Array.from({ length: 3 }, (_, i) => fiche("e5", i));
    await listeSetzen(L);
    await listeSetzen([L[0], L[2]]);
    const [z] = await korb(["e5-1"]);
    expect(z).toMatchObject({ quelle: "dienst", rolle: "service", daten_text: roh(L[1]) });
    expect(z.entfernt_von).toBeNull();
  });
  it("la ligne supprimée (service) : toutes ses fiches au Papierkorb", async () => {
    const L = Array.from({ length: 2 }, (_, i) => fiche("e5d", i));
    await db.query("insert into public.app_state (key, value, version) values ('demo:state:dokumente', $1, 1) on conflict (key) do update set value = excluded.value", ["[" + L.map(roh).join(",") + "]"]);
    await db.query("delete from public.app_state where key = 'demo:state:dokumente'");
    const k = await korb(["e5d-0", "e5d-1"]);
    expect(k.map((z) => [z.schluessel, z.quelle, z.daten_text])).toEqual(L.map((d) => ["demo:state:dokumente", "zeile_geloescht", roh(d)]));
  });
  it("papierkorb_ablegen (appelant serveur) dépose ; le doublon est ignoré", async () => {
    const d = fiche("e5a", 0);
    expect(Number((await q("select public.papierkorb_ablegen('dokumente', $1, $2::jsonb, 'Probe') n", [KEY, JSON.stringify([d])]))[0].n)).toBe(1);
    expect(Number((await q("select public.papierkorb_ablegen('dokumente', $1, $2::jsonb, 'Probe') n", [KEY, JSON.stringify(d)]))[0].n)).toBe(0);
    const [z] = await korb(["e5a-0"]);
    expect(z).toMatchObject({ quelle: "papierkorb_ablegen", grund: "Probe" });
    expect(z.daten).toEqual(d);
  });
  it("trg_93 (Papierkorb) APRÈS, avant trg_95 (miroir)", async () => {
    const t = await q(`select tgname, (tgtype & 2) <> 0 as vorher from pg_trigger
                        where tgrelid = 'public.app_state'::regclass and not tgisinternal
                          and tgname in ('trg_93_dokumente_papierkorb', 'trg_95_kv_spiegel', 'trg_95_kv_spiegel_weg')
                        order by tgname`);
    expect(t).toEqual([{ tgname: "trg_93_dokumente_papierkorb", vorher: false },
      { tgname: "trg_95_kv_spiegel", vorher: false }, { tgname: "trg_95_kv_spiegel_weg", vorher: false }]);
  });
});

describe("⑤b la Notbremse (EXT-19) refuse : rien au Papierkorb (Koordinator #30)", () => {
  for (const rolle of ["administrator", "geschaeftsfuehrung", "verwaltung"]) {
    it(`${rolle} : PATCH partiel refusé (Notbremse) → liste intacte, aucun dépôt`, async () => {
      const L = Array.from({ length: 4 }, (_, i) => fiche("e5n" + rolle.slice(0, 3), i));
      await listeSetzen(L);
      const v = await version(), vorher = await wert();
      const r = await fehler(als(rolle, () => q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3",
        [KEY, "[" + L.slice(0, 2).map(roh).join(",") + "]", v])));
      expect(r, `${rolle} a retiré deux fiches sans la geste`).not.toBeNull();
      expect(await wert()).toBe(vorher);
      expect(await korb(L.map((d) => d.id))).toEqual([]);
    });
  }
  it("DELETE de la ligne entière en session (administrator) : refusé, aucun dépôt", async () => {
    const L = Array.from({ length: 2 }, (_, i) => fiche("e5x", i));
    await listeSetzen(L);
    // refusé par la Notbremse (ou ignoré par la RLS) : dans les deux cas la ligne reste
    await fehler(als("administrator", () => q("delete from public.app_state where key = $1", [KEY])));
    expect((await q("select count(*)::int n from public.app_state where key = $1", [KEY]))[0].n).toBe(1);
    expect(await korb(L.map((d) => d.id))).toEqual([]);
  });
});

describe("⑥ la Frist (30 jours, constante)", () => {
  it("frist_leeren : ce qui a plus de 30 jours part, le reste reste", async () => {
    expect((await q("select public.papierkorb_frist()::text f"))[0].f).toBe("30 days");
    await db.query("insert into public.papierkorb (domaene, schluessel, eintrag_id, daten, daten_text, quelle, entfernt_am) values ('dokumente', $1, 'e6-alt', '{}', '{}', 'probe', now() - interval '31 days'), ('dokumente', $1, 'e6-neu', '{}', '{}', 'probe', now() - interval '29 days')", [KEY]);
    expect(Number((await q("select public.papierkorb_frist_leeren() n"))[0].n)).toBe(1);
    expect((await korb(["e6-alt", "e6-neu"])).map((z) => z.eintrag_id)).toEqual(["e6-neu"]);
  });
});

describe("⑦ rejouable", () => {
  it("la migration jouée deux fois : un seul déclencheur, le Papierkorb garde ses lignes et marche", async () => {
    const n0 = (await q("select count(*)::int n from public.papierkorb"))[0].n;
    await db.exec(__anwenden(() => readFileSync("supabase/migrations/" + MIGRATION, "utf8")));
    // 28.10.2026 (EXT-21 Stufe 2, 20261030300000) : un second trg_93 (trg_93_app_state_listen_papierkorb) existe
    // désormais ; la zusicherung reste « un seul déclencheur de la Stufe 1 », par son nom.
    expect((await q("select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_93_dokumente_papierkorb'"))[0].n).toBe(1);
    expect((await q("select count(*)::int n from public.papierkorb"))[0].n).toBe(n0);
    // la migration retire les GRANT d'écriture que Supabase pose par défaut
    expect((await q(`select has_table_privilege('authenticated', 'public.papierkorb', 'SELECT') s,
                            has_table_privilege('authenticated', 'public.papierkorb', 'INSERT,UPDATE,DELETE,TRUNCATE') w,
                            has_table_privilege('anon', 'public.papierkorb', 'SELECT') a`))[0]).toEqual({ s: true, w: false, a: false });
    const L = Array.from({ length: 2 }, (_, i) => fiche("e7", i));
    await listeSetzen(L);
    expect((await entfernenAls("administrator", ["e7-0"])).ok).toBe(true);
    expect((await korb(["e7-0"])).length).toBe(1);
  });
});

describe("⑧ coût à 1 200 fiches — TÉMOIN COMPTÉ (appels de fonction), le temps au rapport", () => {
  //  11.11.2026 · l-revue-b, VERDICT de A (bus …tgkw), ordre d'A.chef-lib —
  //  CE CAS ÉTAIT ROUGE SOUS CHARGE, ET IL NE DISAIT PAS POURQUOI.
  //
  //  Il mesurait « trg_93 allumé − éteint », médiane de 5 paires d'horloge, et
  //  exigeait « ≤ +30 ms » pour `dokument_setzen`. Deux machines, deux
  //  verdicts ; une machine chargée, un rouge qui n'apprend rien. Une borne de
  //  temps n'est pas un fait de la base : c'est un fait de la machine.
  //
  //  LE FAIT QU'IL VOULAIT TENIR, lui, est exact et se COMPTE. `dokument_setzen`
  //  pose `josan.dokument_teil` + le md5 de la valeur qu'il vient d'écrire ;
  //  le déclencheur lit ces deux réglages et REND LA MAIN AVANT
  //  `papierkorb_einlegen` (20261030270000, la garde `md5(new.value) = …`).
  //  C'est cette sortie qui vaut les millisecondes — et elle se lit sans
  //  horloge, par le compteur d'appels de Postgres
  //  (`pg_stat_get_xact_function_calls`, exact et par transaction, avec
  //  `track_functions`).
  //
  //  CE N'EST PAS RETIRER UNE ASSERTION : les deux cas ci-dessous disent plus
  //  que l'ancienne borne, et ils le disent À L'APPEL PRÈS —
  //   · le déclencheur a bien tourné (+1) dans les DEUX chemins : un témoin
  //     qui compterait 0 partout serait vert sur rien ;
  //   · `papierkorb_einlegen` : 0 pour `dokument_setzen`, EXACTEMENT 1 pour la
  //     réécriture entière. Le travail ne se multiplie pas par fiche, et c'est
  //     la seule chose que les 30 ms protégeaient.
  //  Le TEMPS reste disponible, au rapport, derrière EXT21_ZEIT=1 : il
  //  s'imprime, il ne juge plus.
  const OID = `(select p.oid from pg_proc p join pg_namespace x on x.oid = p.pronamespace
                 where x.nspname = 'public' and p.proname = $1)`;
  const rufe = async () => (await q(
    `select coalesce(pg_stat_get_xact_function_calls(${OID}), 0)::int wache,
            coalesce(pg_stat_get_xact_function_calls(${OID.replace("$1", "$2")}), 0)::int einlegen`,
    ["app_state_dokumente_papierkorb", "papierkorb_einlegen"]))[0];
  /** Les appels des deux fonctions PENDANT `fn`, comptés dans UNE transaction. */
  const zaehlen = async (fn) => {
    await db.exec("begin");
    try {
      const a = await rufe();
      await fn();
      const b = await rufe();
      return { wache: b.wache - a.wache, einlegen: b.einlegen - a.einlegen };
    } finally { await db.exec("commit"); }
  };

  it("la garde de dokument_setzen sort AVANT papierkorb_einlegen : 0 appel, et le déclencheur a bien tourné", async () => {
    const L = Array.from({ length: 1200 }, (_, i) => fiche("e8", i));
    await listeSetzen(L);
    await db.exec("set track_functions = 'all'");
    try {
      const setzen = await zaehlen(async () => als("administrator", async () =>
        q("select public.dokument_setzen($1, $2, $3)", [KEY, JSON.stringify({ ...L[3], grund: "s1" }), await version()])));
      expect(setzen.wache, "le déclencheur a tourné (sinon ce banc serait vert sur rien)").toBe(1);
      expect(setzen.einlegen, "dokument_setzen ne doit JAMAIS entrer dans papierkorb_einlegen").toBe(0);

      const patch = await zaehlen(async () => listeSetzen(L.map((d, j) => (j === 7 ? { ...d, grund: "r1" } : d))));
      expect(patch.wache, "le déclencheur a tourné").toBe(1);
      expect(patch.einlegen, "une réécriture entière : UN passage, pas un par fiche").toBe(1);

      expect((await korb(L.map((d) => d.id))).length, "rien de retiré, rien au Papierkorb").toBe(0);

      //  LE TEMPS, AU RAPPORT SEULEMENT (EXT21_ZEIT=1). Il n'est plus un juge :
      //  il reste là pour qui veut le chiffre sur SA machine.
      if (process.env.EXT21_ZEIT === "1") {
        const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
        const patch1 = async (i) => { const t = performance.now(); await listeSetzen(L.map((d, j) => (j === 7 ? { ...d, grund: "r" + i } : d))); return performance.now() - t; };
        const setzen1 = async (i) => { const t = performance.now(); await als("administrator", async () => q("select public.dokument_setzen($1, $2, $3)", [KEY, JSON.stringify({ ...L[3], grund: "s" + i }), await version()])); return performance.now() - t; };
        const mess = async (f) => {
          const d = [];
          for (let i = 0; i < 5; i++) {
            await db.exec("alter table public.app_state disable trigger trg_93_dokumente_papierkorb");
            const aus = await f(i * 2);
            await db.exec("alter table public.app_state enable trigger trg_93_dokumente_papierkorb");
            d.push((await f(i * 2 + 1)) - aus);
          }
          return median(d);
        };
        //  `process.stdout.write`, comme le banc r3638-tempo-diagnose : un
        //  rapport qui ne s'imprime pas n'est pas un rapport.
        globalThis.process.stdout.write(`⑧ trg_93 (indicatif, EXT21_ZEIT=1) : PATCH entier +${(await mess(patch1)).toFixed(1)} ms ;`
          + ` dokument_setzen +${(await mess(setzen1)).toFixed(1)} ms (1 200 fiches)\n`);
      }
    } finally { await db.exec("reset track_functions"); }
  }, 300000);
});
