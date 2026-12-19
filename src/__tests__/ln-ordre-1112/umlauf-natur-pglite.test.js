// ============================================================
//  LN-ORDRE · UMLAUF-NATUR (20261112432100) + W6 (20261112432110) — banc.
//  Droits de PROD (daten/rollenrechte-prod-1112.json, paires rôle → permission).
//  ① fuite v_umlauf : AUS = aujourd'hui ; EIN (dokumente:umlauf_natur) : refusée, part par part.
//  ② W6 (ln:ordre_entscheid_ln) : sur un LN, Annehmen / Korrektur (manager) = droit « ln ».
//  ③ 17 comptes : gestes légitimes AUS = EIN (umlauf-natur).
//  ④ AUS = la base SANS la migration, mot pour mot (17 comptes, gestes légitimes et fuites).
//  ⑤ retour exact (rollback → mêmes règles, mêmes fonctions md5) ; anon → 42501 ; aucune fonction neuve.
//  Noms neutres, aucune donnée de personne.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, vi } from "vitest";
import fs from "node:fs";
import { aendern, setzen, lesen } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../w4/_r32.js";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

const MIGFS = ["20261112432100_ln_ordre_umlauf_natur.sql", "20261112432110_ln_ordre_w6_porte_ln.sql"];
const MIGTEXT = () => MIGFS.map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
const PROD = JSON.parse(fs.readFileSync("src/__tests__/ln-ordre-1112/daten/rollenrechte-prod-1112.json", "utf8"));
const ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung", lnb: "ln_manager", material: "materialwirtschaft", qm: "qualitaetsmanagement" };
const hatPerm = (d, perm) => PROD.zeilen.some(([r, p]) => r === (ROLLE[d] || d) && p === perm);
const KONTEN = [...PROFILE, "anna", "dispo"];
const LESER = ["statistiker", "projektmanager", "material", "unterkunft", "fahrgemeinschaft", "qm"];
const UMLAUF = "dokumente:umlauf_natur", W6 = "ln:ordre_entscheid_ln";

const DOK = (id, zustand, vorlage = "LNW-INFRAGO") => ({ id, wurzel: id, version: 1, vorlage, vorlageVersion: "1", zustand,
  baustelle: "KW46|0", zeitraum: { von: "2026-11-09", bis: "2026-11-13" }, felder: {}, tabellen: {},
  entscheidungen: [], umlauf: [], unterschriften: [], verlauf: [],
  erstelltAm: "2026-11-10T08:00:00.000Z", geaendertAm: "2026-11-10T08:00:00.000Z" });
const FRISCH = () => [DOK("d-zurueck", "zurück erhalten"), DOK("d-unterschrieben", "unterschrieben"), DOK("d-gesendet", "gesendet"),
  DOK("d-entwurf", "Entwurf"), DOK("d-check", "zurück erhalten", "CHECKLISTE-A")];
const AM = "2026-11-12T21:00:00.000Z";
const eintrag = (art, wer, anfrageArt = null) => ({ art, von: wer, am: AM, version: 1, grund: art === "korrektur_angefordert" ? "Zeile 3" : "", beweise: [], ...(anfrageArt ? { anfrageArt } : {}) });
const an = (id, fn) => (l) => l.map((d) => (d.id === id ? fn(d) : d));
const plus = (id, e) => an(id, (d) => ({ ...d, entscheidungen: [...d.entscheidungen, e], geaendertAm: AM }));

// gestes LÉGITIMES de l'app par les parts de circulation (ablage.js)
const GESTEN = {
  korrektur: (w) => plus("d-zurueck", eintrag("korrektur_angefordert", w, "feld")),
  papier: (w) => plus("d-gesendet", eintrag("korrektur_angefordert", w, "papier")),
  versenden: (w) => an("d-entwurf", (d) => ({ ...d, zustand: "gesendet", umlauf: [...d.umlauf, { id: `u-${w}`, an: "Kunde-A", am: AM }], geaendertAm: AM })),
  unterschreiben: (w) => an("d-gesendet", (d) => ({ ...d, zustand: "unterschrieben", unterschriften: [...d.unterschriften, { id: `s-${w}`, zone: "kunde", am: AM }], geaendertAm: AM })),
  archivieren: (w) => an("d-unterschrieben", (d) => ({ ...d, zustand: "archiviert", verlauf: [...d.verlauf, { id: `v-${w}`, was: "archiviert", am: AM }], geaendertAm: AM })),
  qm: (w) => an("d-zurueck", (d) => ({ ...d, felder: { pruefung: "ok" }, geaendertAm: AM })),
  freigabe: (w) => plus("d-entwurf", eintrag("freigabe", w)),
  zuordnung: (w) => plus("d-zurueck", eintrag("zuordnung", w)),
  checkAnnehmen: (w) => plus("d-check", eintrag("angenommen", w)),
};
// gestes de DÉCISION sur un LN (W6) et fuites (umlauf)
const ENTSCHEID = {
  annehmenOffen: (w) => plus("d-zurueck", eintrag("angenommen", w)),
  annehmenGeloest: (w) => plus("d-unterschrieben", eintrag("angenommen", w)),
  korrekturManager: (w) => plus("d-zurueck", eintrag("korrektur_angefordert", w, "manager")),
};

const kanon = (v) => (Array.isArray(v) ? v.map(kanon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, kanon(v[k])])) : v);
const inhalt = async (db) => JSON.stringify(kanon((await lesen(db, "state:dokumente")).value));
async function schalter(db, key, ein) {
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await db.query(ein ? "update public.app_config set value = value || jsonb_build_object($1::text, 'ein') where key = 'read_from'"
    : "update public.app_config set value = value - $1::text where key = 'read_from'", [key]);
}
async function versuch(db, wer, fn) {
  await setzen(db, "state:dokumente", FRISCH());
  const vor = await inhalt(db);
  const r = await aendern(db, wer, "state:dokumente", fn(wer));
  return `${r.ok}|${(await inhalt(db)) !== vor}`;
}
async function tafel(db, gesten) {
  const out = {};
  for (const k of KONTEN) for (const [g, fn] of Object.entries(gesten)) out[`${k}:${g}`] = await versuch(db, k, fn);
  return out;
}
const durch = (t, g) => KONTEN.filter((k) => t[`${k}:${g}`] === "true|true");
async function prodRechte(db) {
  await db.exec("delete from public.role_permissions");
  for (const [r, p] of PROD.zeilen) await db.query("insert into public.role_permissions (rolle, permission) values ($1, $2) on conflict do nothing", [r, p]);
}
const ohnePerm = async (db, d, perm, fn) => {
  const r = ROLLE[d] || d;
  await db.query("delete from public.role_permissions where rolle = $1 and permission = $2", [r, perm]);
  try { return await fn(); } finally { if (hatPerm(d, perm)) await db.query("insert into public.role_permissions (rolle, permission) values ($1, $2) on conflict do nothing", [r, perm]); }
};

let db, roh;
beforeAll(async () => {
  db = await r32Base(); await prodRechte(db);
  roh = await r32Base({ ohne: MIGFS }); await prodRechte(roh);
}, 480000);

describe("① fuite v_umlauf (dokumente:umlauf_natur)", () => {
  it("la migration a posé ses règles (4 parts umlauf, dateien/dateien_umlauf W6, part ln)", async () => {
    const r = await db.query("select bereich, recht, regel from public.app_state_teilrecht where grundschluessel = 'state:dokumente' order by bereich");
    const m = Object.fromEntries(r.rows.map((x) => [x.bereich, x]));
    for (const b of ["empfang", "dokument-senden", "dokument_archivieren", "qm_freigabe"]) expect(m[b].regel.fremd.teile.entscheidungen.schalter, b).toBe(UMLAUF);
    for (const b of ["dateien", "dateien_umlauf", "ln"]) expect(m[b].regel.schalter, b).toBe(W6);
    expect(m.ln.recht).toBe("schreiben.ln");
  });
  it("AUS : les 6 lecteurs ajoutent « angenommen » (état d'aujourd'hui)", async () => {
    await schalter(db, UMLAUF, false); await schalter(db, W6, false);
    const t = {};
    for (const d of LESER) t[d] = await versuch(db, d, ENTSCHEID.annehmenGeloest);
    expect(Object.values(t).every((x) => x === "true|true"), JSON.stringify(t)).toBe(true);
  });
  it("EIN : aucun lecteur n'ajoute angenommen / freigabe / zuordnung / korrektur « manager », LN ouvert ou signé", async () => {
    await schalter(db, UMLAUF, true);
    const offen = [];
    for (const d of LESER) for (const id of ["d-zurueck", "d-unterschrieben"]) {
      for (const art of ["angenommen", "freigabe", "zuordnung"]) if ((await versuch(db, d, () => plus(id, eintrag(art, d)))).endsWith("|true")) offen.push(`${d}:${id}:${art}`);
      if ((await versuch(db, d, () => plus(id, eintrag("korrektur_angefordert", d, "manager")))).endsWith("|true")) offen.push(`${d}:${id}:korrektur-manager`);
    }
    expect(offen).toEqual([]);
  });
  it("EIN, part par part : empfang seule, dokument-senden seule, qm_freigabe seule → refusé", async () => {
    await schalter(db, UMLAUF, true);
    const nurEmpfang = await ohnePerm(db, "statistiker", "schreiben.dokument-senden", () => versuch(db, "statistiker", ENTSCHEID.annehmenOffen));
    const nurSenden = await ohnePerm(db, "statistiker", "dateien.select", () => versuch(db, "statistiker", ENTSCHEID.annehmenGeloest));
    const nurQm = await ohnePerm(db, "qm", "dateien.select", () => versuch(db, "qm", ENTSCHEID.annehmenOffen));
    expect({ nurEmpfang, nurSenden, nurQm }).toEqual({ nurEmpfang: "false|false", nurSenden: "false|false", nurQm: "false|false" });
  });
});

describe("② W6 (ln:ordre_entscheid_ln) : la décision sur un LN = droit « ln »", () => {
  it("les deux EIN : Annehmen et Korrektur (manager) sur un LN = exactement les profils « ln » ; le reste garde ses gestes", async () => {
    await schalter(db, UMLAUF, true); await schalter(db, W6, true);
    const t = await tafel(db, { ...ENTSCHEID, zuordnung: GESTEN.zuordnung, freigabe: GESTEN.freigabe, checkAnnehmen: GESTEN.checkAnnehmen });
    const ln = KONTEN.filter((k) => k === "dispo" ? hatPerm("einsatzleiter", "schreiben.ln") : hatPerm(k, "schreiben.ln"));
    expect(ln.sort()).toEqual(["chefin", "dispo", "einsatzleiter", "lnb", "master"]);
    for (const g of Object.keys(ENTSCHEID)) expect(durch(t, g).sort(), g).toEqual(ln.slice().sort());
    // zuordnung / freigabe : le dépôt (schreiben.dateien) les garde ; un document hors LN : inchangé
    const dateien = KONTEN.filter((k) => hatPerm(k === "dispo" ? "einsatzleiter" : k, "schreiben.dateien"));
    expect(durch(t, "zuordnung").sort()).toEqual(dateien.slice().sort());
    expect(durch(t, "freigabe").sort()).toEqual(dateien.slice().sort());
    expect(durch(t, "checkAnnehmen").length).toBeGreaterThanOrEqual(dateien.length);
  }, 240000);
  it("W6 EIN seul (umlauf AUS) : la part dateien ne donne plus Annehmen à teamleiter (il ne passe que par la fuite umlauf)", async () => {
    await schalter(db, UMLAUF, false); await schalter(db, W6, true);
    const nurDateien = (f) => ohnePerm(db, "teamleiter", "dateien.select", () => ohnePerm(db, "teamleiter", "schreiben.dokument-senden", () => ohnePerm(db, "teamleiter", "schreiben.qm_freigabe", f)));
    const tl = await nurDateien(() => versuch(db, "teamleiter", ENTSCHEID.annehmenOffen));
    expect(tl).toBe("false|false");
    await schalter(db, W6, false);
    const tlAus = await nurDateien(() => versuch(db, "teamleiter", ENTSCHEID.annehmenOffen));
    expect(tlAus).toBe("true|true");
  });
});

describe("③ 17 comptes : gestes légitimes, umlauf-natur AUS = EIN", () => {
  it("AUS = EIN, compte par compte, geste par geste ; chaque geste passe pour quelqu'un", async () => {
    await schalter(db, W6, false);
    await schalter(db, UMLAUF, false); const aus = await tafel(db, GESTEN);
    await schalter(db, UMLAUF, true); const ein = await tafel(db, GESTEN);
    // freigabe / zuordnung / checkAnnehmen sont légitimes pour le DÉPÔT (schreiben.dateien) seulement ;
    // pour les autres comptes ce sont des fuites, que EIN ferme (voir ①).
    const DEPOT = ["freigabe", "zuordnung", "checkAnnehmen"];
    const depot = (k) => hatPerm(k === "dispo" ? "einsatzleiter" : k, "schreiben.dateien");
    const legitim = (key) => { const [k, g] = key.split(":"); return !DEPOT.includes(g) || depot(k); };
    expect(Object.keys(aus).filter(legitim).filter((k) => aus[k] !== ein[k]).map((k) => `${k} AUS=${aus[k]} EIN=${ein[k]}`)).toEqual([]);
    for (const g of Object.keys(GESTEN)) expect(durch(ein, g).length, g).toBeGreaterThan(1);
    expect(Object.keys(ein).filter((k) => !legitim(k) && ein[k] === "true|true")).toEqual([]);
  }, 240000);
});

describe("④ AUS = la base sans la migration, mot pour mot", () => {
  it("17 comptes × (gestes légitimes + décisions + fuites) : même résultat", async () => {
    await schalter(db, UMLAUF, false); await schalter(db, W6, false);
    const alle = { ...GESTEN, ...ENTSCHEID };
    const mit = await tafel(db, alle), ohne = await tafel(roh, alle);
    expect(Object.keys(mit).filter((k) => mit[k] !== ohne[k]).map((k) => `${k} mit=${mit[k]} ohne=${ohne[k]}`)).toEqual([]);
  }, 300000);
});

describe("⑤ retour exact, anon, fonctions", () => {
  const regeln = async (x) => (await x.query("select bereich, recht, md5(regel::text) m from public.app_state_teilrecht where grundschluessel = 'state:dokumente' order by bereich")).rows;
  const fn = async (x) => (await x.query("select p.oid::regprocedure::text n, md5(p.prosrc) m from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' order by 1")).rows;
  it("aucune fonction changée ni ajoutée (md5 de prosrc identiques à la base sans la migration)", async () => {
    expect(await fn(db)).toEqual(await fn(roh));
    const sql = MIGTEXT().replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/create\s+(or\s+replace\s+)?(function|trigger)/i);
  });
  it("rejouable : un second passage ne change rien", async () => {
    const vor = await regeln(db);
    for (const f of MIGFS) await db.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${f}`, "utf8")));
    expect(await regeln(db)).toEqual(vor);
  });
  it("anon → 42501", async () => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "anon" })]);
    await db.exec("set role anon");
    let code = null;
    try { await db.query("update public.app_state set value = value where key = 'state:dokumente'"); } catch (e) { code = e.code; }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(code).toBe("42501");
  });
  it("le ROLLBACK de la migration rend les règles exactes d'avant (md5)", async () => {
    const rb = MIGTEXT().split("\n").filter((l) => l.startsWith("-- RB| ")).map((l) => l.slice(7));
    const sql = rb.join("\n").split(";").map((s) => s.trim()).filter((s) => /^(update|delete)\s/i.test(s));
    expect(sql.length).toBe(3);
    for (const s of sql) await db.exec(s);
    expect(await regeln(db)).toEqual(await regeln(roh));
  });
});
