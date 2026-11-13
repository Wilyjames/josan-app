// AUDIT-1111 Lohn · L21 (BLOQUANTE, porteur chef-serveur-2) — la Lohnbuchhaltung pose un réglage de paie à la racine
// d'app:stammdaten (azkModus, azkAuszahlung, urlaubsentgelt, upRegelAb, vmaAussendienstEur, aussendienst ; et
// lohngruppeAbrechnung, décision F) : AVANT 20261111429600 le serveur répond « ok », la version monte, rien n'est écrit
// (projection : ces clés tombent dans « rest » = groupe stamm, 20261028020400:91-125 ; moteur cas still_ergaenzt
// 20261028020000:489) ; modifier une valeur existante = 42501. L'écran dit succès (AzkModusJeMa.jsx:25-27).
// CORRIGÉ (20261111429600, sans interrupteur : purement additif) : chaque clé = {"g":["stamm","lohn"]}.
// Le banc joue TOUJOURS (plus de LOHN_AUDIT_ROUGE). Il mesure dans UNE base :
//   ① les 6 cas de l'audit : le Lohn pose → valeur relue ;
//   ② 16 rôles × 7 champs × (ajouter | modifier) : AVANT (forme ramenée par le ROLLBACK de la migration, dans une
//      transaction annulée) et APRÈS ; seul le Lohn change (still / 42501 → écrit) ; tous les autres : identiques ;
//   ③ interrupteur stammdaten.schreiben_ohne_plan EIN : mêmes égalités (l'Einsatzleitung suit le groupe stamm) ;
//   ④ écriture mêlée (champ lohn + champ du groupe stamm) : comme AUJOURD'HUI pour vertragStunden — la part du
//      Lohn est écrite, le champ hors part est ignoré, pas d'erreur ;
//   ⑤ rejouable (2e passage : forme identique) ; ROLLBACK (forme d'avant, la faute revient).
// Harnais local PGlite (droits-fuites/_basis.js : migrations, droits de PRODUCTION, 16 rôles), sans réseau.
// DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../../../../__tests__/droits-fuites/_basis.js";

const MIG = "20261111429600_l21_lohn_stammdaten_felder.sql";
const ROLLBACK = `update public.app_state_feldprojektion
   set form = form #- '{teile,azkModus}' #- '{teile,azkAuszahlung}' #- '{teile,urlaubsentgelt}'
                   #- '{teile,upRegelAb}' #- '{teile,vmaAussendienstEur}' #- '{teile,aussendienst}'
                   #- '{teile,lohngruppeAbrechnung}'
 where grundschluessel = 'app:stammdaten'`;

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const roh = async () => { const r = (await q("select value, version from public.app_state where key = 'app:stammdaten'"))[0]; return { v: typeof r.value === "string" ? JSON.parse(r.value) : r.value, ver: r.version }; };
const lesen = async () => { const r = (await q("select public.app_state_eigen_lesen('app:stammdaten') r"))[0].r; return { v: typeof r.value === "string" ? JSON.parse(r.value) : r.value, ver: r.version }; };
const BASIS = { mitarbeiter: [{ id: "ma-t1", name: "Testperson Eins", vertrag: "vollzeit" }], vertragStunden: { vollzeit: 40 }, kunden: ["Kunde Test"] };

// valeur posée par l'écran ; « alt » = valeur déjà là pour le cas « modifier »
const FELDER = {
  azkModus: { neu: { "ma-t1": "vortragen" }, alt: { "ma-t1": "auszahlen" } },                  // AzkModusJeMa.jsx:25
  azkAuszahlung: { neu: { aufbauAusgezahlt: false }, alt: { aufbauAusgezahlt: true } },          // azkAuszahlungRegel.js:203
  urlaubsentgelt: { neu: "13wochen", alt: "standard" },                                          // LohnBereich.jsx:2056
  upRegelAb: { neu: "2026-12-01", alt: "2026-11-01" },                                           // LohnBereich.jsx:2602
  vmaAussendienstEur: { neu: 9, alt: 8 },                                                        // lnOptimierung.js:217
  aussendienst: { neu: { "ma-t1": ["2026-10-14"] }, alt: { "ma-t1": ["2026-10-01"] } },          // lnOptimierung.js:289
  lohngruppeAbrechnung: { neu: { "ma-t1": "B" }, alt: { "ma-t1": "A" } },                        // décision F (d'avance)
};
const ROLLEN = [...DROLES, "ma"];

async function setzeBasis(extra = {}) {
  await db.exec("set session_replication_role = replica");
  await db.query("update public.app_state set value = $1, version = 1 where key = 'app:stammdaten'", [JSON.stringify({ ...BASIS, ...extra })]);
  await db.exec("set session_replication_role = origin");
}

/** Écrit, dans une transaction ANNULÉE, et classe : geschrieben | still | <code>. vorher = forme d'avant (ROLLBACK). */
async function versuch(rolle, { vorher = false, extra = {}, aendern, ohnePlan = false }) {
  await db.exec("begin");
  try {
    if (vorher) await db.exec(ROLLBACK);
    if (ohnePlan) await db.exec(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"stammdaten.schreiben_ohne_plan":"ein"}'::jsonb where key = 'read_from'`);
    await setzeBasis(extra);
    const a = await roh();
    const neu = aendern(a.v);
    const c = await als(db, rolle, async () => {
      await db.exec("savepoint s");
      try { await q("select public.app_state_eigen_schreiben('app:stammdaten', $1, $2)", [JSON.stringify(neu), a.ver]); await db.exec("release savepoint s"); return "ok"; }
      catch (e) { await db.exec("rollback to savepoint s"); return e.code || String(e.message || e); }
    });
    const b = await roh();
    return { c, nach: b.v, neu, ver: b.ver - a.ver };
  } finally { await db.exec("rollback"); }
}
const urteil = (r, feld) => (r.c !== "ok" ? r.c : JSON.stringify(r.nach[feld]) === JSON.stringify(r.neu[feld]) ? "geschrieben" : "still");

beforeAll(async () => {
  db = await basisAufbauen();
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(BASIS)]);
  await db.exec("set session_replication_role = origin");
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
}, 300_000);
afterAll(async () => { if (db) await db.close(); });

describe("L21 · la Lohnbuchhaltung écrit ses réglages de paie (app:stammdaten) — 20261111429600", () => {
  it("① les 6 cas de l'audit : le Lohn pose → ce qui est relu est ce qui a été écrit", async () => {
    for (const feld of Object.keys(FELDER).filter((f) => f !== "lohngruppeAbrechnung")) {
      const r = await als(db, "lohn", async () => {
        await db.exec("begin");
        try {
          const a = await lesen(); const neu = { ...a.v, [feld]: FELDER[feld].neu };
          await q("select public.app_state_eigen_schreiben('app:stammdaten', $1, $2)", [JSON.stringify(neu), a.ver]);
          return { relu: (await lesen()).v[feld], voulu: neu[feld] };
        } finally { await db.exec("rollback"); }
      });
      expect(r.relu, `${feld} : « ok » rendu, valeur perdue`).toEqual(r.voulu);
    }
  }, 120_000);

  const tabelle = {};
  it("② 16 rôles × 7 champs × (ajouter | modifier) : seul le Lohn gagne, personne ne perd", async () => {
    const abw = [];
    for (const rolle of ROLLEN) for (const [feld, w] of Object.entries(FELDER)) for (const art of ["neu", "aendern"]) {
      const opt = art === "neu"
        ? { aendern: (sd) => ({ ...sd, [feld]: w.neu }) }
        : { extra: { [feld]: w.alt }, aendern: (sd) => ({ ...sd, [feld]: w.neu }) };
      const vor = urteil(await versuch(rolle, { ...opt, vorher: true }), feld);
      const nach = urteil(await versuch(rolle, opt), feld);
      (tabelle[`${feld}/${art}`] ||= {})[rolle] = vor === nach ? vor : `${vor}→${nach}`;
      const soll = rolle === "lohn" ? "geschrieben" : vor;
      if (nach !== soll) abw.push(`${rolle} ${feld}/${art} : avant ${vor}, après ${nach}, attendu ${soll}`);
      if (rolle === "lohn" && vor !== (art === "neu" ? "still" : "42501")) abw.push(`lohn ${feld}/${art} : avant ${vor} (la faute de l'audit n'est pas reproduite)`);
    }
    if (process.env.L21_TABELLE) fs.writeFileSync(process.env.L21_TABELLE, JSON.stringify(tabelle, null, 1));   // tableau champ × rôle (avant→après)
    expect(abw).toEqual([]);
    // témoins : master/chefin (config.write → ganz) et verwaltung (groupe stamm) écrivent avant comme après
    for (const r of ["master", "chefin", "verwaltung"]) expect(tabelle["azkModus/aendern"][r]).toBe("geschrieben");
  }, 600_000);

  it("③ interrupteur stammdaten.schreiben_ohne_plan EIN : avant = après pour tous sauf le Lohn (qui écrit)", async () => {
    const abw = [];
    for (const rolle of ROLLEN) for (const feld of ["azkModus", "upRegelAb"]) {
      const opt = { ohnePlan: true, extra: { [feld]: FELDER[feld].alt }, aendern: (sd) => ({ ...sd, [feld]: FELDER[feld].neu }) };
      const vor = urteil(await versuch(rolle, { ...opt, vorher: true }), feld);
      const nach = urteil(await versuch(rolle, opt), feld);
      const soll = rolle === "lohn" ? "geschrieben" : vor;
      if (nach !== soll) abw.push(`${rolle} ${feld} (EIN) : avant ${vor}, après ${nach}`);
    }
    expect(abw).toEqual([]);
  }, 300_000);

  it("④ écriture mêlée (part lohn + kunden du groupe stamm) : comme aujourd'hui vertragStunden — part écrite, reste ignoré, sans erreur", async () => {
    const zeuge = await versuch("lohn", { vorher: true, aendern: (sd) => ({ ...sd, vertragStunden: { vollzeit: 39 }, kunden: ["Kunde Neu"] }) });
    expect(zeuge.c).toBe("ok");
    expect(zeuge.nach.vertragStunden).toEqual({ vollzeit: 39 });
    expect(zeuge.nach.kunden).toEqual(["Kunde Test"]);
    for (const feld of Object.keys(FELDER)) {
      const r = await versuch("lohn", { extra: { [feld]: FELDER[feld].alt }, aendern: (sd) => ({ ...sd, [feld]: FELDER[feld].neu, kunden: ["Kunde Neu"] }) });
      expect(r.c, feld).toBe(zeuge.c);
      expect(r.nach[feld], feld).toEqual(FELDER[feld].neu);
      expect(r.nach.kunden, feld).toEqual(["Kunde Test"]);
    }
    // la Verwaltung (groupe stamm) écrit les deux, avant comme après
    for (const vorher of [true, false]) {
      const v = await versuch("verwaltung", { vorher, aendern: (sd) => ({ ...sd, azkModus: FELDER.azkModus.neu, kunden: ["Kunde Neu"] }) });
      expect([v.c, v.nach.azkModus, v.nach.kunden]).toEqual(["ok", FELDER.azkModus.neu, ["Kunde Neu"]]);
    }
  }, 120_000);

  it("⑤ rejouable (2e passage : forme identique) ; ROLLBACK : la forme revient et la faute avec", async () => {
    const form = async () => (await q("select form from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'"))[0].form;
    const f1 = await form();
    for (const feld of Object.keys(FELDER)) expect(f1.teile[feld], feld).toEqual({ g: ["stamm", "lohn"] });
    await db.exec("begin");
    try {
      await db.exec(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8"));
      expect(await form()).toEqual(f1);
      await db.exec(ROLLBACK);
      const f0 = await form();
      for (const feld of Object.keys(FELDER)) expect(f0.teile[feld], feld).toBeUndefined();
      await db.exec(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8"));
      expect(await form()).toEqual(f1);
    } finally { await db.exec("rollback"); }
  }, 60_000);
});
