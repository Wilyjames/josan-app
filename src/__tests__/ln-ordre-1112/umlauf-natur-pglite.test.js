// ============================================================
//  LN-ORDRE · UMLAUF-NATUR (20261112990100, numéro provisoire) — banc.
//  Droits de PROD (daten/rollenrechte-prod-1112.json, paires rôle → permission).
//  ① AUS = aujourd'hui : les lecteurs ajoutent « angenommen » (la fuite, prouvée
//    sur m3/ln-ordre-preuve-empfang-1112) ; EIN : refusé, part par part, relu en base.
//  ② 17 comptes (15 profils Dispo, le MA, le compte « dispo ») : pour chaque geste
//    légitime de l'app par ces parts, le résultat AUS = EIN.
//  ③ anon → 42501. ④ la migration ne crée aucune fonction.
//  Noms neutres, aucune donnée de personne.
// ============================================================
import { describe, it, expect, beforeAll, vi } from "vitest";
import fs from "node:fs";
import { aendern, setzen, lesen } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../w4/_r32.js";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

const MIG = "supabase/migrations/20261112990100_ln_ordre_umlauf_natur.sql";
const PROD = JSON.parse(fs.readFileSync("src/__tests__/ln-ordre-1112/daten/rollenrechte-prod-1112.json", "utf8"));
const ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung", lnb: "ln_manager", material: "materialwirtschaft", qm: "qualitaetsmanagement" };
const hatPerm = (d, perm) => PROD.zeilen.some(([r, p]) => r === (ROLLE[d] || d) && p === perm);
const KONTEN = [...PROFILE, "anna", "dispo"];

const DOK = (id, zustand, mehr = {}) => ({ id, wurzel: id, version: 1, vorlage: "lnw:InfraGO", vorlageVersion: "1", zustand,
  baustelle: "KW46|0", zeitraum: { von: "2026-11-09", bis: "2026-11-13" }, felder: {}, tabellen: {},
  entscheidungen: [], umlauf: [], unterschriften: [], verlauf: [],
  erstelltAm: "2026-11-10T08:00:00.000Z", geaendertAm: "2026-11-10T08:00:00.000Z", ...mehr });
const FRISCH = () => [DOK("d-zurueck", "zurück erhalten"), DOK("d-unterschrieben", "unterschrieben"), DOK("d-gesendet", "gesendet"), DOK("d-entwurf", "Entwurf")];
const AM = "2026-11-12T21:00:00.000Z";
const eintrag = (art, wer) => ({ art, von: wer, am: AM, version: 1, grund: art === "korrektur_angefordert" ? "Zeile 3" : "", beweise: [] });
const an = (id, fn) => (l) => l.map((d) => (d.id === id ? fn(d) : d));

// les gestes LÉGITIMES de l'app par les parts de circulation (ablage.js)
const GESTEN = {
  korrektur: (w) => an("d-zurueck", (d) => ({ ...d, entscheidungen: [...d.entscheidungen, eintrag("korrektur_angefordert", w)], geaendertAm: AM })),
  versenden: (w) => an("d-entwurf", (d) => ({ ...d, zustand: "gesendet", umlauf: [...d.umlauf, { id: `u-${w}`, an: "Kunde-A", am: AM }], geaendertAm: AM })),
  unterschreiben: (w) => an("d-gesendet", (d) => ({ ...d, zustand: "unterschrieben", unterschriften: [...d.unterschriften, { id: `s-${w}`, zone: "kunde", am: AM }], geaendertAm: AM })),
  archivieren: (w) => an("d-unterschrieben", (d) => ({ ...d, zustand: "archiviert", verlauf: [...d.verlauf, { id: `v-${w}`, was: "archiviert", am: AM }], geaendertAm: AM })),
  qm: (w) => an("d-zurueck", (d) => ({ ...d, felder: { pruefung: "ok" }, geaendertAm: AM })),
};

// comparaison de CONTENU : la base peut réécrire le texte (ordre des clés) sans rien changer
const kanon = (v) => (Array.isArray(v) ? v.map(kanon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, kanon(v[k])])) : v);
const inhalt = async () => JSON.stringify(kanon((await lesen(db, "state:dokumente")).value));
let db;
const schalter = async (wert) => {
  await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await db.query(wert ? "update public.app_config set value = value || '{\"dokumente:umlauf_natur\": \"ein\"}'::jsonb where key = 'read_from'"
    : "update public.app_config set value = value - 'dokumente:umlauf_natur' where key = 'read_from'");
};
const versuch = async (wer, fn) => { await setzen(db, "state:dokumente", FRISCH()); return aendern(db, wer, "state:dokumente", fn); };
const angenommenRelu = async (id, wer) => (await lesen(db, "state:dokumente")).value.find((x) => x.id === id).entscheidungen.filter((e) => e.art === "angenommen" && e.von === wer).length;
const ohnePerm = async (d, perm, fn) => {
  const r = ROLLE[d] || d;
  await db.query("delete from public.role_permissions where rolle = $1 and permission = $2", [r, perm]);
  try { return await fn(); } finally { if (hatPerm(d, perm)) await db.query("insert into public.role_permissions (rolle, permission) values ($1, $2) on conflict do nothing", [r, perm]); }
};

beforeAll(async () => {
  db = await r32Base();
  await db.exec("delete from public.role_permissions");
  for (const [r, p] of PROD.zeilen) await db.query("insert into public.role_permissions (rolle, permission) values ($1, $2) on conflict do nothing", [r, p]);
}, 240000);

const LESER = ["statistiker", "projektmanager", "material", "unterkunft", "fahrgemeinschaft", "qm"];

describe("① la fuite : AUS = aujourd'hui, EIN = refusée", () => {
  it("la migration a posé la forme schalter dans les 4 parts", async () => {
    const r = await db.query("select bereich, regel #>> '{fremd,teile,entscheidungen,schalter}' s from public.app_state_teilrecht where grundschluessel = 'state:dokumente' order by bereich");
    const m = Object.fromEntries(r.rows.map((x) => [x.bereich, x.s]));
    for (const b of ["empfang", "dokument-senden", "dokument_archivieren", "qm_freigabe"]) expect(m[b], b).toBe("dokumente:umlauf_natur");
    expect(m.dateien ?? null).toBeNull();
    expect(m.dateien_umlauf ?? null).toBeNull();
  });
  it("les lecteurs sont bien sans dateien ni ln en prod", () => {
    for (const d of LESER) expect([d, hatPerm(d, "schreiben.dateien") || hatPerm(d, "schreiben.ln")]).toEqual([d, false]);
  });
  for (const [z, id] of [["zurück erhalten", "d-zurueck"], ["unterschrieben", "d-unterschrieben"]]) {
    it(`AUS : les lecteurs ajoutent « angenommen » sur un LN ${z} (état d'aujourd'hui)`, async () => {
      await schalter(false);
      const durch = [];
      for (const d of LESER) { await versuch(d, an(id, (x) => ({ ...x, entscheidungen: [...x.entscheidungen, eintrag("angenommen", d)] }))); if (await angenommenRelu(id, d)) durch.push(d); }
      expect(durch).toEqual(LESER);
    });
    it(`EIN : aucun lecteur n'ajoute « angenommen », « freigabe » ni « zuordnung » sur un LN ${z}`, async () => {
      await schalter(true);
      const durch = [];
      for (const d of LESER) for (const art of ["angenommen", "freigabe", "zuordnung"]) {
        const r = await versuch(d, an(id, (x) => ({ ...x, entscheidungen: [...x.entscheidungen, eintrag(art, d)] })));
        const relu = (await lesen(db, "state:dokumente")).value.find((x) => x.id === id).entscheidungen.some((e) => e.von === d);
        if (r.ok || relu) durch.push(`${d}:${art}`);
      }
      expect(durch).toEqual([]);
    });
  }
  it("EIN, part par part : empfang seule, dokument-senden seule, qm_freigabe seule → refusé", async () => {
    await schalter(true);
    const add = (d, id) => an(id, (x) => ({ ...x, entscheidungen: [...x.entscheidungen, eintrag("angenommen", d)] }));
    const nurEmpfang = await ohnePerm("statistiker", "schreiben.dokument-senden", async () => { await versuch("statistiker", add("statistiker", "d-gesendet")); return angenommenRelu("d-gesendet", "statistiker"); });
    const nurSenden = await ohnePerm("statistiker", "dateien.select", async () => { await versuch("statistiker", add("statistiker", "d-unterschrieben")); return angenommenRelu("d-unterschrieben", "statistiker"); });
    const nurQm = await ohnePerm("qm", "dateien.select", async () => { await versuch("qm", add("qm", "d-zurueck")); return angenommenRelu("d-zurueck", "qm"); });
    expect({ nurEmpfang, nurSenden, nurQm }).toEqual({ nurEmpfang: 0, nurSenden: 0, nurQm: 0 });
  });
  it("le témoin ln_manager accepte toujours (part dateien), sous EIN", async () => {
    await schalter(true);
    const r = await versuch("lnb", an("d-zurueck", (x) => ({ ...x, entscheidungen: [...x.entscheidungen, eintrag("angenommen", "lnb")] })));
    expect(r, `lnb : ${r.message}`).toMatchObject({ ok: true });
    expect(await angenommenRelu("d-zurueck", "lnb")).toBe(1);
  });
});

describe("② 17 comptes : chaque geste légitime donne le même résultat AUS et EIN", () => {
  it("AUS = EIN, compte par compte, geste par geste", async () => {
    const lauf = async (wert) => {
      await schalter(wert);
      const out = {};
      for (const k of KONTEN) for (const [g, fn] of Object.entries(GESTEN)) {
        await setzen(db, "state:dokumente", FRISCH());
        const vor = await inhalt();
        const r = await aendern(db, k, "state:dokumente", fn(k));
        const nach = await inhalt();
        out[`${k}:${g}`] = `${r.ok}|${nach !== vor}`;
      }
      return out;
    };
    const aus = await lauf(false);
    const ein = await lauf(true);
    const diff = Object.keys(aus).filter((k) => aus[k] !== ein[k]).map((k) => `${k} AUS=${aus[k]} EIN=${ein[k]}`);
    expect(diff).toEqual([]);
    // la correction du destinataire passe bien pour ceux qui lisent les documents
    const korr = KONTEN.filter((k) => ein[`${k}:korrektur`] === "true|true");
    expect(korr.length, `korrektur sous EIN : ${korr.join(",")}`).toBeGreaterThan(10);
  }, 240000);
});

describe("③ anon, ④ pas de fonction neuve", () => {
  it("anon → 42501 (EIN)", async () => {
    await schalter(true);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "anon" })]);
    await db.exec("set role anon");
    let code = null;
    try { await db.query("update public.app_state set value = value where key = 'state:dokumente'"); } catch (e) { code = e.code; }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(code).toBe("42501");
  });
  it("la migration ne crée aucune fonction (rien à révoquer)", () => {
    const sql = fs.readFileSync(MIG, "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/create\s+(or\s+replace\s+)?function/i);
  });
});
