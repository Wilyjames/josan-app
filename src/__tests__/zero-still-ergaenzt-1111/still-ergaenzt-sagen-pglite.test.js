// ============================================================
//  ZÉRO still_ergaenzt (M2.chef-serveur-2, campagne 1111) — 20261111429960, interrupteur
//  read_from["kv.still_ergaenzt_sagen"] (AUS par défaut = comportement d'aujourd'hui).
//
//  LA FAUTE : trg_17 (app_state_feldprojektion_garde, branche still_ergaenzt,
//  20261028020000:489) laisse passer SANS ÉCRIRE une écriture qui n'AJOUTE que des clés
//  hors des groupes de la session : « ok », version +1, rien d'écrit. Voulu pour la
//  normalisation de normSd, menteur pour une vraie donnée.
//
//  ① MESURE (AUS, figée) : toutes les clés still_ergaenzt ∧ scharf × 16 profils + MA ×
//     ajouts (normalisation N*, vraies données M*) ; la branche still est repérée par une
//     sonde greffée dans une transaction annulée.
//  ② EIN : M* dans la branche still → 42501 dit (hint feld_nicht_erlaubt, chemins) ; N* →
//     silence inchangé ; toutes les autres cases (écrivains de leur groupe, refus) = AUS.
//  ③ le catalogue des défauts (app_state_still_normwerte) = normSd du client.
//  ④ L21 (429600) : le Lohn écrit ses réglages dans les deux positions ; les autres sont dits.
//  ⑤ rejeu : le 42501 est un refus définitif côté client (istVerweigert) ; migration
//     rejouable (marque 1 fois) ; ⑥ retour AUS ; ⑦ ROLLBACK de la greffe.
//  Harnais : droits-fuites/_basis.js (toutes migrations, droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";
import { normSd } from "../../lib/lohn.js";
import { ohneLohnTeil, KONFIG_FELDER_STRENG } from "../../lib/lohnsaetze.js";

const MIG = "20261111429960_still_ergaenzt_sagen.sql";
const MARKE = "/* 20261111429960 still_ergaenzt_sagen */";
const ROLLEN = [...DROLES, "ma"];
// lohnsaetze.js ohneKonfigTeil : sans config.write (CONFIG_WRITE_SERVER = master, chefin), rollen/dispoPin ne partent pas
const KONFIG = ["master", "chefin"];
const client = (sd, rolle) => { const o = ohneLohnTeil(normSd(sd)); if (!KONFIG.includes(rolle)) for (const k of KONFIG_FELDER_STRENG) delete o[k]; return o; };
const ohne = (o, ks) => { const c = { ...o }; for (const k of ks) delete c[k]; return c; };

const ROH = { mitarbeiter: [{ id: "ma-t1", name: "Testperson Eins", vertrag: "vollzeit", tel: "0151 0000001" }],
  vertragStunden: { vollzeit: 40 }, kunden: ["Kunde Test"], baustellenAdr: { "Baustelle Nord": "Musterweg 1" },
  funktionen: [{ code: "301", kuerzel: "TF", name: "Testfunktion" }] };
const B = ohneLohnTeil(normSd(ROH));          // ce que la maison a déjà écrit (normalisé)
const NORM_KEYS = ["zielStunden", "istToleranz", "urlaubTage", "chefTel", "fuelBudget", "psa", "verbrauch", "preis", "pausenregel"];

// N* = normalisation légitime (le client renvoie normSd(lu) sans rien saisir) ; M* = vraie donnée ajoutée
const FAELLE = {
  N1_formfelder: { basis: ohne(B, NORM_KEYS), neu: (a, r) => client(a, r), ziel: NORM_KEYS },
  N2_kombination_alt: { basis: { ...B, kombinationen: [{ code: "302", kuerzel: "SAS", erste: "TF", zweite: "TF" }] }, neu: (a, r) => client(a, r),
    pfad: (v) => v.kombinationen && v.kombinationen[0] && v.kombinationen[0].aktiv },
  N3_altblob_ohne_alles: { basis: { mitarbeiter: ROH.mitarbeiter, vertragStunden: ROH.vertragStunden, funktionen: [{ code: "301", kuerzel: "TF" }] }, neu: (a, r) => client(a, r) },
  M1_azkModus: { basis: B, neu: (a, r) => ({ ...client(a, r), azkModus: { "ma-t1": "vortragen" } }), weg: ["azkModus"] },
  M2_kundenStammdaten: { basis: B, neu: (a, r) => ({ ...client(a, r), kundenStammdaten: [{ name: "Kunde Test", lnwTyp: "A" }] }), weg: ["kundenStammdaten"] },
  M3_chefTel: { basis: ohne(B, ["chefTel"]), neu: (a, r) => ({ ...client(a, r), chefTel: "0171 0000000" }), weg: ["chefTel"] },
  M4_verbrauch: { basis: ohne(B, ["verbrauch"]), neu: (a, r) => ({ ...client(a, r), verbrauch: 9 }), weg: ["verbrauch"] },
  M5_baustellenAdr: { basis: B, neu: (a, r) => ({ ...client(a, r), baustellenAdr: { ...a.baustellenAdr, "Baustelle Sued": "Weg 2" } }), weg: ["baustellenAdr.Baustelle Sued"] },
  M6_neuer_schluessel: { basis: B, neu: (a, r) => ({ ...client(a, r), unterkunftRegel: { maxProZimmer: 2 } }), weg: ["unterkunftRegel"] },
  M7_null_ist_wert: { basis: ohne(B, ["fuelBudget"]), neu: (a, r) => ({ ...client(a, r), fuelBudget: 0, verbrauchBus: 0 }), weg: ["verbrauchBus"] },
};

// 429600 (L21) dans l'arbre (train) : le Lohn ÉCRIT azkModus — il sort du constat (sa faute est réparée là-bas)
const L21_DATEI = path.join(process.cwd(), "supabase/migrations/20261111429600_l21_lohn_stammdaten_felder.sql");
const MIT_L21 = fs.existsSync(L21_DATEI);
// ① le constat AUS, figé : les cases (fall/rolle) qui passent par la branche still_ergaenzt
const STILL_AUS = {
  N1_formfelder: ["unterkunft"],
  N2_kombination_alt: ["einsatzleiter", "kraftstoff", "lohn", "teamleiter", "unterkunft"],
  // N3_altblob_ohne_alles : aucune (normSd ajoute aussi des champs que la session tient → projection écrite, pas de branche still)
  M1_azkModus: MIT_L21 ? ["kraftstoff", "unterkunft"] : ["kraftstoff", "lohn", "unterkunft"],
  M2_kundenStammdaten: ["kraftstoff", "lohn", "unterkunft"],
  M3_chefTel: ["kraftstoff", "lohn", "unterkunft"],
  M4_verbrauch: ["einsatzleiter", "lohn", "teamleiter", "unterkunft", "verwaltung"],
  M5_baustellenAdr: ["kraftstoff", "lohn"],
  M6_neuer_schluessel: ["kraftstoff", "lohn", "unterkunft"],
  M7_null_ist_wert: ["einsatzleiter", "lohn", "teamleiter", "unterkunft", "verwaltung"],
};

const SONDE = `do $m$ declare d text := pg_get_functiondef('public.app_state_feldprojektion_garde()'::regprocedure); begin
  execute replace(d, 'new.value := coalesce(v_alt_text, v_alt::text);', 'perform set_config(''mess.still'', ''x'', true); new.value := coalesce(v_alt_text, v_alt::text);'); end $m$;
  select set_config('mess.still', '', true);`;
const SCHALTER = (w) => w == null
  ? "update public.app_config set value = value - 'kv.still_ergaenzt_sagen' where key = 'read_from'"
  : `update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('kv.still_ergaenzt_sagen', '${w}') where key = 'read_from'`;
const L21_SQL = () => {
  if (MIT_L21) return fs.readFileSync(L21_DATEI, "utf8");
  // 429600 pas encore dans l'arbre : son geste, le même (chaque réglage = {"g":["stamm","lohn"]})
  return `update public.app_state_feldprojektion set form = form
    || jsonb_build_object('teile', (form -> 'teile') || '{"azkModus":{"g":["stamm","lohn"]},"azkAuszahlung":{"g":["stamm","lohn"]},"urlaubsentgelt":{"g":["stamm","lohn"]},"upRegelAb":{"g":["stamm","lohn"]},"vmaAussendienstEur":{"g":["stamm","lohn"]},"aussendienst":{"g":["stamm","lohn"]},"lohngruppeAbrechnung":{"g":["stamm","lohn"]}}'::jsonb)
    where grundschluessel = 'app:stammdaten'`;
};

let db;
const q = async (s, p) => (await db.query(s, p)).rows;

/** Une écriture, dans une transaction ANNULÉE. → { c, hint, detail, msg, still, urteil, ver } */
async function versuch(fall, rolle, { schalter = null, vor = [] } = {}) {
  const f = FAELLE[fall];
  await db.exec("begin");
  try {
    for (const s of vor) await db.exec(s);
    await db.exec(SCHALTER(schalter));
    await db.exec(SONDE);
    await db.exec("set session_replication_role = replica");
    await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(f.basis)]);
    await db.exec("set session_replication_role = origin");
    const neu = f.neu(f.basis, rolle);
    const e = await als(db, rolle, async () => {
      await db.exec("savepoint s");
      try { await q("select public.app_state_eigen_schreiben('app:stammdaten', $1, 1)", [JSON.stringify(neu)]); await db.exec("release savepoint s"); return { c: "ok" }; }
      catch (x) { await db.exec("rollback to savepoint s"); return { c: x.code || String(x.message), hint: x.hint, detail: x.detail, msg: x.message }; }
    });
    const still = ((await q("select current_setting('mess.still', true) s"))[0].s || "") === "x";
    const r = (await q("select value, version from public.app_state where key = 'app:stammdaten'"))[0];
    const v = JSON.parse(r.value);
    let urteil;
    if (f.pfad) urteil = JSON.stringify(f.pfad(v)) === JSON.stringify(f.pfad(neu)) ? "ecrit" : "rien";
    else {
      const zs = f.ziel || Object.keys(neu).filter((k) => JSON.stringify(neu[k]) !== JSON.stringify(f.basis[k]));
      const da = zs.filter((k) => JSON.stringify(v[k]) === JSON.stringify(neu[k]));
      urteil = !zs.length ? "rien_a_ecrire" : da.length === zs.length ? "ecrit" : da.length ? "partiel" : "rien";
    }
    return { ...e, still, urteil, ver: r.version - 1, wert: r.value };
  } finally { await db.exec("rollback"); }
}
const kurz = (r) => (r.c === "ok" ? `ok/${r.urteil}/v+${r.ver}${r.still ? "/still" : ""}` : r.hint ? `${r.c}/${r.hint}` : r.c);

beforeAll(async () => {
  db = await basisAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
}, 300_000);
afterAll(async () => { if (db) await db.close(); });

const AUS = {};
describe("still_ergaenzt dit ce qu'il ne garde pas — 20261111429960 (kv.still_ergaenzt_sagen)", () => {
  it("① MESURE AUS (figée) : clés still_ergaenzt, branche still par case, valeur inchangée et version +1", async () => {
    const keys = (await q("select grundschluessel from public.app_state_feldprojektion where still_ergaenzt and scharf order by 1")).map((r) => r.grundschluessel);
    expect(keys).toEqual(["app:stammdaten"]);
    const tab = {};
    const still = {};
    for (const fall of Object.keys(FAELLE)) for (const rolle of ROLLEN) {
      const r = await versuch(fall, rolle);
      AUS[`${fall}/${rolle}`] = r;
      (tab[fall] ||= {})[rolle] = kurz(r);
      if (r.still) {
        (still[fall] ||= []).push(rolle);
        // le mensonge : « ok », version +1, la base n'a pas bougé
        expect([r.c, r.ver, r.urteil === "ecrit"], `${fall}/${rolle}`).toEqual(["ok", 1, false]);
        expect(r.wert, `${fall}/${rolle}`).toBe(JSON.stringify(FAELLE[fall].basis));
      }
    }
    if (process.env.STILL_TABELLE) fs.writeFileSync(process.env.STILL_TABELLE, JSON.stringify(tab, null, 1));
    for (const k of Object.keys(still)) still[k].sort();
    expect(still).toEqual(STILL_AUS);
  }, 600_000);

  it("② EIN : vraie donnée hors groupe → 42501 dit (hint feld_nicht_erlaubt, chemins) ; normalisation → silence ; tout le reste = AUS", async () => {
    const abw = [];
    let gesagt = 0, still = 0;
    for (const fall of Object.keys(FAELLE)) for (const rolle of ROLLEN) {
      const a = AUS[`${fall}/${rolle}`];
      const e = await versuch(fall, rolle, { schalter: "ein" });
      if (a.still && fall.startsWith("M")) {
        if (e.c !== "42501" || e.hint !== "feld_nicht_erlaubt") abw.push(`${fall}/${rolle} : ${kurz(e)} (attendu 42501/feld_nicht_erlaubt)`);
        else {
          gesagt++;
          expect(JSON.parse(e.detail), `${fall}/${rolle}`).toEqual(FAELLE[fall].weg);
          for (const p of FAELLE[fall].weg) expect(e.msg, `${fall}/${rolle}`).toContain(p);
          expect(e.msg).toMatch(/^Keine Berechtigung — nicht gespeichert/);
          expect(e.wert, `${fall}/${rolle} : rien d'écrit`).toBe(JSON.stringify(FAELLE[fall].basis));
          expect(e.ver).toBe(0);
          // les valeurs ne sortent jamais dans le refus
          expect(e.msg + e.detail).not.toContain("0171");
        }
      } else if (kurz(e) !== kurz(a) || e.wert !== a.wert) abw.push(`${fall}/${rolle} : AUS ${kurz(a)} ≠ EIN ${kurz(e)}`);
      else if (e.still) still++;
    }
    expect(abw).toEqual([]);
    // 24 cases menteuses dites (M1–M7 du constat ; 23 avec L21) ; 6 normalisations restées silencieuses (N1 : 1, N2 : 5)
    expect([gesagt, still]).toEqual([MIT_L21 ? 23 : 24, 6]);
  }, 600_000);

  it("③ le catalogue des défauts du serveur = normSd du client (sinon une normalisation serait refusée)", async () => {
    const norm = (await q("select public.app_state_still_normwerte('app:stammdaten') n"))[0].n;
    const leer = (v) => v == null || v === "" || (Array.isArray(v) ? v.every(leer) : typeof v === "object" ? Object.values(v).every(leer) : false);
    const d = ohneLohnTeil(normSd({}));
    const erwartet = Object.fromEntries(Object.entries(d).filter(([, v]) => !leer(v)));
    erwartet["kombinationen[].aktiv"] = normSd({ kombinationen: [{ code: "1" }] }).kombinationen[0].aktiv;
    // rollen : réservé à config.write (ganz) ; vide de toute façon
    expect(leer(d.rollen)).toBe(true);
    expect(norm).toEqual(erwartet);
    expect((await q("select public.app_state_still_normwerte('state:qualis') n"))[0].n).toEqual({});
  });

  it("④ L21 (429600) : le Lohn écrit ses réglages dans les deux positions ; kraftstoff / unterkunft : AUS still, EIN dit", async () => {
    for (const schalter of [null, "ein"]) {
      const l = await versuch("M1_azkModus", "lohn", { schalter, vor: [L21_SQL()] });
      expect(kurz(l), `lohn ${schalter}`).toBe("ok/ecrit/v+1");
      for (const rolle of ["kraftstoff", "unterkunft"]) {
        const r = await versuch("M1_azkModus", rolle, { schalter, vor: [L21_SQL()] });
        expect(kurz(r), `${rolle} ${schalter}`).toBe(schalter ? "42501/feld_nicht_erlaubt" : "ok/rien/v+1/still");
      }
      // témoin : l'écrivain de son groupe (Verwaltung, stamm) et master (ganz)
      for (const rolle of ["verwaltung", "master"]) expect(kurz(await versuch("M1_azkModus", rolle, { schalter, vor: [L21_SQL()] })), rolle).toBe("ok/ecrit/v+1");
    }
  }, 120_000);

  it("⑤ rejeu : refus définitif côté client (pas de boucle) ; migration rejouable, marque 1 fois, motif 1 fois", async () => {
    const S = await import("../../lib/storage.js");
    const e = await versuch("M1_azkModus", "kraftstoff", { schalter: "ein" });
    const fehler = { code: e.c, message: e.msg, hint: e.hint, details: e.detail, status: 403 };
    expect(S.istVerweigert(fehler)).toBe(true);   // storage.js:14 → « verweigert » ∈ HALTEGRUENDE (l.20) : retenu, jamais renvoyé seul
    const koerper = async () => (await q("select pg_get_functiondef('public.app_state_feldprojektion_garde()'::regprocedure) d"))[0].d;
    const k1 = await koerper();
    expect(k1.split(MARKE).length - 1).toBe(1);
    expect(k1.split("/* 428900 loehne_entfernen_lohn */").length - 1).toBe(1);
    await db.exec("begin");
    try {
      await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8")));
      expect(await koerper()).toBe(k1);
    } finally { await db.exec("rollback"); }
    // motif changé → la greffe s'arrête (corps sans marque, motif absent)
    await db.exec("begin");
    try {
      await db.exec(`do $x$ declare d text := pg_get_functiondef('public.app_state_feldprojektion_garde()'::regprocedure); begin
        execute replace(replace(d, '${MARKE}', ''), 'if v_def.still_ergaenzt and public.app_state_feld_nur_ergaenzt(v_alt, v_neu) then', 'if v_def.still_ergaenzt and public.app_state_feld_nur_ergaenzt(v_neu, v_neu) then'); end $x$`);
      await expect(db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8")))).rejects.toThrow(/429960 : motif/);
    } finally { await db.exec("rollback"); }
  }, 60_000);

  it("⑥ retour AUS : clé retirée, « aus », « EIN », « true » → le silence d'aujourd'hui", async () => {
    for (const w of [null, "aus", "EIN", "true"]) {
      expect(kurz(await versuch("M1_azkModus", "kraftstoff", { schalter: w })), String(w)).toBe("ok/rien/v+1/still");
    }
    expect(kurz(await versuch("M1_azkModus", "kraftstoff", { schalter: "ein" }))).toBe("42501/feld_nicht_erlaubt");
  }, 60_000);

  it("⑦ ROLLBACK de la greffe : corps sans la ligne marquée → EIN sans effet ; fonctions retirées", async () => {
    await db.exec("begin");
    try {
      await db.exec(`do $x$ declare d text := pg_get_functiondef('public.app_state_feldprojektion_garde()'::regprocedure); begin
        execute replace(d, E'\\n      perform public.app_state_still_ergaenzt_sagen(v_gk, v_alt, v_neu); ${MARKE}', ''); end $x$`);
      const d = (await q("select pg_get_functiondef('public.app_state_feldprojektion_garde()'::regprocedure) d"))[0].d;
      expect(d).not.toContain("20261111429960");
      await db.exec(`drop function public.app_state_still_ergaenzt_sagen(text, jsonb, jsonb); drop function public.app_state_still_zusaetze(jsonb, jsonb, text, text);
        drop function public.app_state_still_leer(jsonb); drop function public.app_state_still_normwerte(text); drop function public.app_state_still_ergaenzt_sagen_an()`);
      await db.exec("savepoint r");
    } catch (x) { await db.exec("rollback"); throw x; }
    try {
      // la mesure, dans la même transaction (versuch ouvre la sienne : on la joue ici à la main)
      await db.exec(SCHALTER("ein"));
      await db.exec("set session_replication_role = replica");
      await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(B)]);
      await db.exec("set session_replication_role = origin");
      const c = await als(db, "kraftstoff", async () => {
        try { await q("select public.app_state_eigen_schreiben('app:stammdaten', $1, 1)", [JSON.stringify({ ...client(B, "kraftstoff"), azkModus: { "ma-t1": "x" } })]); return "ok"; }
        catch (x) { return x.code; }
      });
      expect(c).toBe("ok");
      expect((await q("select value from public.app_state where key = 'app:stammdaten'"))[0].value).toBe(JSON.stringify(B));
    } finally { await db.exec("rollback"); }
  }, 60_000);
});
