// ============================================================
//  LOHN 18.11.2026 — HOTFIX M6, critères CTRL 1–8 : state:zeitbefunde — un compte Mitarbeiter ne reçoit plus les
//  détails de décompte de ses collègues ; le Sakra garde les minutes et le statut de SON équipe du jour.
//  Migration 20261118150000, clé lohn:sakra_zeitbefunde_server_1118 (absente = AUS). Deux mondes : SANS la migration
//  (= 813d, la prod) et AVEC. Droits de prod, 16 comptes, vraie session JWT du compte MA, read_from kvs:zeitbefunde = tables.
//  Personnes et contenus INVENTÉS ; lignes surtout SANS maId ; deux noms proches pour la garde du préfixe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";
import { letzteAbrechnung } from "../../modules/zeitbefund/abrechnung.js";

const MIG = "20261118150000_lohn_sakra_zeitbefunde_server.sql";
const MIG2 = "20261118150100_lohn_sakra_zeitbefunde_tempo.sql";   // vitesse (R9-D) : absente du monde SANS
const SCHALTER = "lohn:sakra_zeitbefunde_server_1118";
const ROLLEN = [...DROLES, "ma"];
const TAG = "16.11-22.11.26";
//  Le compte « ma » du décor est « Anna Arndt » (personne inventée). Bloc 0 = son équipe ; bloc 1 = une autre.
const ICH = "Anna Arndt", TEAM = "Bert Beispiel", PRAEFIX = "Anna Arndtner", FREMD = "Dora Dorn", MAID_FALLE = "Carl Clausen";
const k = (sid, n) => `s:${sid}|p:${n}`;
const GEHEIM = "GEHEIM-";   // marque de tout contenu qui ne doit pas sortir
const korr = (id, min) => ({ id, art: "abrechnung", feld: "abrechnung", kategorie: GEHEIM + "kat", text: GEHEIM + "text", beleg: { id: GEHEIM + "beleg" },
  akteur: GEHEIM + "akteur", rolle: "lohn", ts: "2026-11-16T10:00:00Z", version: 2, mindestGrund: GEHEIM + "mindest", clientRequestId: GEHEIM + "ruf",
  minuten: min, vorschlagMinuten: 480, abweichungMinuten: min - 480, satzCentProStunde: 1500, abweichungCent: -1,
  nachtrag: { grund: GEHEIM + "nachtrag", von: GEHEIM + "nvon", ts: "2026-11-16T12:00:00Z", monat: "2026-11" },
  gesehen: { von: GEHEIM + "gvon", rolle: "chefin", ts: "2026-11-16T11:00:00Z", kommentar: GEHEIM + "kommentar" },
  gesehenVon: { chefin: { von: GEHEIM + "gvon", rolle: "chefin", ts: "2026-11-16T11:00:00Z", kommentar: GEHEIM + "kommentar" } },
  zurueckgenommen: null });
const eintrag = (sid, name, bi, extra = {}) => ({ sid, tag: "2026-11-16", person: { name }, ort: { weekTag: TAG, bi, d: 0 },
  quellen: { praesenz: { kanal: "einsatzleiter", wer: GEHEIM + "wer", wann: "2026-11-16T07:00:00Z" } }, korrekturen: [korr(`k-${sid}`, 465)],
  klaerungRef: GEHEIM + "klaerung", ...extra });
const WERT = {
  [k("s1", ICH)]: eintrag("s1", ICH, 0),
  //  R-z1 (M3.paie) : des champs secrets dans « person » d'une entrée d'équipe — la forme réduite ne garde que le nom
  [k("s2", TEAM)]: eintrag("s2", TEAM, 0, { person: { name: TEAM, maId: "GEHEIM-maid", kv: GEHEIM + "kv", telefon: GEHEIM + "tel" } }),
  [k("s3", PRAEFIX)]: eintrag("s3", PRAEFIX, 1),
  [k("s4", FREMD)]: eintrag("s4", FREMD, 1),
  //  maId identique à celui du compte, nom différent, autre bloc : ne doit PAS passer (l'identité n'est jamais maId)
  [k("s5", MAID_FALLE)]: eintrag("s5", MAID_FALLE, 1, { person: { name: MAID_FALLE, maId: KONTEN.ma.maId } }),
};
function woche(ich = {}) {
  const b0 = emptyBlock(), b1 = emptyBlock();
  b0.titles[0] = "BANK-TEAM"; b1.titles[0] = "BANK-ANDERE";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00" }; b1.days[0] = { ...b1.days[0], uhrzeit: "07:00-15:00" };
  const zeile = (n, funktion = "100 SI", extra = {}) => ({ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion, gemeldet: n, abgerechnet: "", auto: "", ...extra } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  //  19.11 (hotfix 20261119120000) : la vue équipe n'est ouverte qu'au Sakra de la cellule — le lecteur est « 150 SA »
  b0.pers = [zeile(ICH, ich.funktion ?? "150 SA", ich.extra ?? {}), zeile(TEAM)];
  b1.pers = [zeile(PRAEFIX), zeile(FREMD), zeile(MAID_FALLE)];
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b0, b1] };
}

let alt, neu;
async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche()))]);
  await db.query("insert into public.app_state (key, value, version) values ('state:zeitbefunde', $1, 1)", [JSON.stringify(WERT)]);
  const sd = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const S = sd ? JSON.parse(sd.value) : {};
  S.mitarbeiter = [...(Array.isArray(S.mitarbeiter) ? S.mitarbeiter : []).filter((m) => m && m.id !== KONTEN.ma.maId), { id: KONTEN.ma.maId, name: ICH }];
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(S)]);
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"kvs:zeitbefunde": "tables"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || '{"kvs:zeitbefunde": "tables"}'::jsonb`);
  await db.query(`insert into public.zeitbefunde (befund_schluessel, sid, tag, ma_schluessel, ma_name, korrekturen)
    values ($1, 's2', '2026-11-16', 'bert beispiel', $2, $3)`, [k("s2", TEAM), TEAM, JSON.stringify([korr("k-s2", 465)])]);
}
const schalter = (db, an) => db.exec(an
  ? `update public.app_config set value = value || '{"${SCHALTER}": "an"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);
const lesen = (db, wer) => als(db, wer, async () => {
  const t = (await db.query("select public.app_state_eigen_lesen('state:zeitbefunde') v")).rows[0].v;
  return t ? JSON.parse(t.value) : null;
});
const md5 = async (db) => (await db.query("select md5(spec::text) m from public.app_state_eigen_spec where grundschluessel = 'state:zeitbefunde'")).rows[0].m;
//  La Meldung du Sakra : il relit ce qu'il reçoit, pose la présence de son collègue d'équipe, renvoie la map ENTIÈRE.
async function melden(db) {
  await db.exec("begin");
  try {
    const r = await als(db, "ma", async () => {
      const t = (await db.query("select public.app_state_eigen_lesen('state:zeitbefunde') v")).rows[0].v;
      const lu = JSON.parse(t.value);
      const z = lu[k("s2", TEAM)];
      const neuW = { ...lu, [k("s2", TEAM)]: { ...z, quellen: { ...z.quellen, praesenz: { kanal: "sakra", wer: ICH, wann: "2026-11-16T07:30:00Z" } } } };
      await db.exec("savepoint s");
      try { return (await db.query("select public.app_state_eigen_schreiben('state:zeitbefunde', $1, $2) r", [JSON.stringify(neuW), t.version])).rows[0].r; }
      catch (e) { await db.exec("rollback to savepoint s"); return { fehler: e.code, text: e.message }; }
    });
    return { r, nach: JSON.parse((await db.query("select value from public.app_state where key = 'state:zeitbefunde'")).rows[0].value) };
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG, MIG2, "20261118150300_lohn_sakra_zb_ma_id.sql"] });   // 150300 greffe la ligne de 150000 : exclue avec elle
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("state:zeitbefunde · MA sans détails des collègues, Sakra = minutes et statut de son équipe (lohn:sakra_zeitbefunde_server_1118)", () => {
  it("AVANT (813d, monde SANS) : constat — la session MA reçoit les 5 entrées et les contenus GEHEIM des collègues", async () => {
    const v = await lesen(alt, "ma");
    expect(Object.keys(v).sort()).toEqual(Object.keys(WERT).sort());
    expect(JSON.stringify(v[k("s4", FREMD)])).toContain(GEHEIM);
  });
  it("(4) AUS : spec intacte (md5 identique au monde SANS) et lecture identique à l'octet pour les 16 comptes", async () => {
    expect(await md5(neu)).toBe(await md5(alt));
    expect(await md5(neu)).toBe("9bdd62bd1b5a3538c797622d9cce3088");   // = la spec de prod (M6, lecture seule 13:11Z)
    for (const w of ROLLEN) expect(JSON.stringify(await lesen(neu, w)), w).toBe(JSON.stringify(await lesen(alt, w)));
  });
  it("(1)(2)(8) AN : la session MA reçoit SES entrées et son équipe réduite ; ni le nom proche, ni le piège maId, ni l'autre bloc", async () => {
    await schalter(neu, true);
    try {
      expect(await md5(neu)).toBe("9bdd62bd1b5a3538c797622d9cce3088");   // la ligne de spec n'a pas bougé
      const v = await lesen(neu, "ma");
      expect(Object.keys(v).sort()).toEqual([k("s1", ICH), k("s2", TEAM)].sort());
      const team = v[k("s2", TEAM)];
      expect(JSON.stringify(team)).not.toContain(GEHEIM);
      expect(team.person, "R-z1 : person réduite au nom").toEqual({ name: TEAM });
      expect(team).toEqual({ sid: "s2", tag: "2026-11-16", person: { name: TEAM }, ort: { weekTag: TAG, bi: 0, d: 0 },
        quellen: { praesenz: { kanal: "einsatzleiter" } },
        korrekturen: [{ id: "k-s2", art: "abrechnung", feld: "abrechnung", minuten: 465, vorschlagMinuten: 480, abweichungMinuten: -15, zurueckgenommen: null }] });
      expect(letzteAbrechnung(team.korrekturen).minuten).toBe(465);
      const ich = v[k("s1", ICH)];
      expect(ich.korrekturen[0].text).toBe(GEHEIM + "text");   // la sienne, entière
      expect(ich.korrekturen[0].satzCentProStunde).toBeUndefined();   // les cents restent fermés
    } finally { await schalter(neu, false); }
  });
  it("(3) AN : le bureau est inchangé — les 15 profils Dispo lisent la même valeur (md5) qu'en AUS", async () => {
    const h = (x) => JSON.stringify(x);
    const aus = {}; for (const w of DROLES) aus[w] = h(await lesen(neu, w));
    await schalter(neu, true);
    try { for (const w of DROLES) expect(h(await lesen(neu, w)), w).toBe(aus[w]); } finally { await schalter(neu, false); }
  });
  it("AN : la Meldung du Sakra s'écrit comme aujourd'hui ; la refusion ne perd AUCUNE entrée ni AUCUN champ", async () => {
    const heute = await melden(alt);
    expect(heute.r.fehler, JSON.stringify(heute.r)).toBeUndefined();
    await schalter(neu, true);
    try {
      const an = await melden(neu);
      expect(an.r.fehler, JSON.stringify(an.r)).toBeUndefined();
      expect(an.nach).toEqual(heute.nach);
      const erwartet = { ...WERT, [k("s2", TEAM)]: { ...WERT[k("s2", TEAM)], quellen: { praesenz: { kanal: "sakra", wer: ICH, wann: "2026-11-16T07:30:00Z" } } } };
      expect(an.nach).toEqual(erwartet);
    } finally { await schalter(neu, false); }
  });
  it("(6) chemin tables : la table zeitbefunde et kvl_zeilen restent fermés au MA, en AUS comme en AN", async () => {
    for (const an of [false, true]) {
      await schalter(neu, an);
      try {
        const o = await als(neu, "ma", async () => {
          const r = {};
          r.tabelle = (await neu.query("select count(*)::int n from public.zeitbefunde")).rows[0].n;
          try { await neu.query("select public.kvl_zeilen('zeitbefunde', 'state:zeitbefunde')"); r.kvl = "ok"; }
          catch (e) { r.kvl = e.code; }   // hors transaction : l'erreur ne laisse rien ouvert
          r.rls = (await neu.query("select count(*)::int n from public.app_state where key = 'state:zeitbefunde'")).rows[0].n;
          return r;
        });
        expect(o, `an=${an}`).toEqual({ tabelle: 0, kvl: "42501", rls: 0 });
      } finally { await schalter(neu, false); }
    }
    expect((await neu.query("select count(*)::int n from public.zeitbefunde")).rows[0].n).toBe(1);   // la ligne existe bien
  });
  it("(M6-a) AUS : app_state_eigen_spec_von('state:zeitbefunde') rend à l'octet la sortie de 813d, en session MA comme en session bureau", async () => {
    //  la fonction n'est pas exécutable par authenticated : on l'appelle comme la porte le fait (définisseur), sous les claims de la session
    const von = async (db, wer) => {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
      try { return JSON.stringify((await db.query("select public.app_state_eigen_spec_von('state:zeitbefunde') s")).rows[0].s); }
      finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
    };
    for (const w of ["ma", "master", "lohn", "einsatzleiter"]) expect(await von(neu, w), w).toBe(await von(alt, w));
    await schalter(neu, true);
    try {   // AN : seule la session MA prend la part « ma » ; la ligne lue reçoit la part, la spec stockée non
      expect(JSON.parse(await von(neu, "ma")).ma).toEqual({ projektor: "zeitbefunde", ohne: JSON.parse(await von(alt, "ma")).ohne });
      expect(await md5(neu)).toBe("9bdd62bd1b5a3538c797622d9cce3088");
    } finally { await schalter(neu, false); }
  });
  it("(M6-b) chemin tables : par REST sous RLS, le MA ne reçoit de public.zeitbefunde rien de plus que par la porte (0 ligne), AUS et AN", async () => {
    for (const an of [false, true]) {
      await schalter(neu, an);
      try {
        const rest = await als(neu, "ma", async () => (await neu.query("select befund_schluessel, korrekturen from public.zeitbefunde")).rows);
        const tuer = await lesen(neu, "ma");
        expect(rest, `an=${an}`).toEqual([]);
        for (const r of rest) expect(tuer).toHaveProperty([r.befund_schluessel]);
      } finally { await schalter(neu, false); }
    }
  });
  it("(M6-c) AN : un MA sans Block-Tag ce jour-là (pas planifié) ne reçoit que ses propres entrées, aucune ligne d'équipe", async () => {
    const w = woche(); w.blocks[0].pers = [w.blocks[0].pers[1]];   // il n'est plus au plan ; son collègue y reste
    await neu.exec("begin");
    try {
      await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify(packWeek(w)), "plan:week:" + TAG]);
      await neu.exec(`update public.app_config set value = value || '{"${SCHALTER}": "an"}'::jsonb where key = 'read_from'`);
      expect(Object.keys(await lesen(neu, "ma"))).toEqual([k("s1", ICH)]);
    } finally { await neu.exec("rollback"); }
  });
  //  19.11 — hotfix 20261119120000 et son interrupteur de retour 20261119130000 (lohn:zb_team_nur_sakra_1119)
  const RUECK = "lohn:zb_team_nur_sakra_1119";
  async function mitPlan(ich, rueck, fn) {   // plan et clés changés le temps de fn, dans une transaction annulée
    await neu.exec("begin");
    try {
      await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify(packWeek(woche(ich))), "plan:week:" + TAG]);
      await neu.exec(`update public.app_config set value = value || '{"${SCHALTER}": "an"}'::jsonb where key = 'read_from'`);
      if (rueck !== undefined) await neu.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ [RUECK]: rueck })]);
      return await fn();
    } finally { await neu.exec("rollback"); }
  }
  it("(hotfix 1119) AN : un MA NON-Sakra (« 100 SI », sans Zweitfunktion 150/175) ne voit que SES entrées, aucune ligne d'équipe", async () => {
    await mitPlan({ funktion: "100 SI" }, undefined, async () => {
      const v = await lesen(neu, "ma");
      expect(Object.keys(v)).toEqual([k("s1", ICH)]);
      expect(v[k("s1", ICH)].korrekturen[0].text).toBe(GEHEIM + "text");   // la sienne, entière
    });
  });
  it("(hotfix 1119) AN : Sakra par la Zweitfunktion (col. 6, « 175 SA W ») — il voit son équipe réduite", async () => {
    await mitPlan({ funktion: "100 SI", extra: { zweitfunktion: "175 SA W" } }, undefined, async () => {
      const v = await lesen(neu, "ma");
      expect(Object.keys(v).sort()).toEqual([k("s1", ICH), k("s2", TEAM)].sort());
      expect(JSON.stringify(v[k("s2", TEAM)])).not.toContain(GEHEIM);
    });
  });
  it("(retour 1119) lohn:zb_team_nur_sakra_1119 = « aus » : l'ancienne vue d'équipe revient pour le MA non-Sakra ; « an » ou autre : fermée", async () => {
    await mitPlan({ funktion: "100 SI" }, "aus", async () => {
      const v = await lesen(neu, "ma");
      expect(Object.keys(v).sort()).toEqual([k("s1", ICH), k("s2", TEAM)].sort());
      expect(JSON.stringify(v[k("s2", TEAM)])).not.toContain(GEHEIM);   // l'équipe reste réduite
    });
    for (const w of ["an", "AUS", "", "off"]) {
      await mitPlan({ funktion: "100 SI" }, w, async () => expect(Object.keys(await lesen(neu, "ma")), `« ${w} »`).toEqual([k("s1", ICH)]));
    }
  });
  it("(7) additive, rejouable, rollback écrit : jouée deux fois, une greffe par fonction ; aucun DELETE", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b/i);
    expect(sql).toMatch(/-- ROLLBACK/);
    await neu.exec(sql); await neu.exec(sql);
    for (const fn of ["public.app_state_eigen_spec_von(text)", "public.app_state_ma_zeitbefunde_sicht(jsonb, text, text)"]) {
      const d = (await neu.query("select pg_get_functiondef($1::regprocedure) d", [fn])).rows[0].d;
      expect(d.split("20261118150000 sakra_zb").length - 1, fn).toBe(1);
    }
    await schalter(neu, true);
    try { expect(Object.keys(await lesen(neu, "ma")).length).toBe(2); } finally { await schalter(neu, false); }
  });
});
