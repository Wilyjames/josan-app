// ============================================================
//  M2 (12.11.2026) — 431220 · PREUVE DES PROFILS avant l'allumage de
//  read_from["dokumente:archiv_ohne_warten"] = "an".
//  Monde : toutes les migrations du tree, droits de PRODUCTION
//  (rollenrechte-produktion.json), les 15 profils Dispo + 2 MA (audit-droits/_welt.js).
//  Pour chaque compte (et anon) : la même geste « archiver a1v1 » sous AUS et sous AN,
//  sur deux copies du même monde. Attendu : résultat (ok/grund ou code d'erreur) et
//  état final (version, md5 de state:dokumente, lignes dokumente_versionen) IDENTIQUES.
//  Aucun profil ne gagne ni ne perd le geste. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, DROLES } from "../audit-droits/_welt.js";

const KEY = "state:dokumente";
const fiche = (id, wurzel, version, extra = {}) => ({
  id, wurzel, version, zustand: "Entwurf", erstelltAm: `2026-10-0${version}T08:00:00Z`, vorlage: "lnw", akte: "A", ...extra,
});
const LISTE = [
  fiche("a1v1", "a1", 1), fiche("a1v2", "a1", 2, { vorgaenger: "a1v1" }),
  fiche("e1v1", "e1", 1),
];
const KONTO_NAMEN = [...DROLES, "ma", "ma2"];

let welt;
const q = async (db, s, p) => (await db.query(s, p)).rows;
const schalter = (db, an) => an
  ? q(db, `insert into public.app_config (key, value) values ('read_from', '{"dokumente:archiv_ohne_warten": "an"}'::jsonb)
           on conflict (key) do update set value = public.app_config.value || '{"dokumente:archiv_ohne_warten": "an"}'::jsonb`)
  : q(db, "update public.app_config set value = value - 'dokumente:archiv_ohne_warten' where key = 'read_from'");

async function geste(db, name) {
  const v = (await q(db, "select version::int v from public.app_state where key = $1", [KEY]))[0].v;
  const ruf = async () => {
    try {
      const r = (await q(db, "select public.dokument_version_archivieren($1, 'a1v1', $2) r", [KEY, v]))[0].r;
      return { ok: r.ok, grund: r.grund ?? null };
    } catch (e) { return { code: e.code || "?" }; }
  };
  let res;
  if (name === "anon") {
    await db.exec("set role anon");
    try { res = await ruf(); } finally { await db.exec("reset role"); }
  } else {
    res = await als(db, name, ruf);
  }
  const ende = {
    app_state: (await q(db, "select version::int v, md5(value) m from public.app_state where key = $1", [KEY]))[0],
    versionen: await q(db, "select id, md5(daten_text) d, kv_version::int from public.dokumente_versionen where key = $1 order by id", [KEY]),
  };
  return { res, ende };
}

beforeAll(async () => {
  welt = await weltAufbauen();
  await q(welt, `insert into public.app_state (key, value, version) values ($1, $2, 50)
                 on conflict (key) do update set value = excluded.value, version = 50`, [KEY, JSON.stringify(LISTE)]);
}, 900000);
afterAll(async () => { await welt?.close(); });

describe("431220 · AN = AUS pour chaque profil (droits de production)", () => {
  const tabelle = {};
  for (const name of [...KONTO_NAMEN, "anon"]) {
    it(`${name} : même résultat et même état final sous AUS et sous AN`, async () => {
      const aus = await welt.clone(); const an = await welt.clone();
      try {
        await schalter(aus, false);
        await schalter(an, true);
        const a = await geste(aus, name);
        const n = await geste(an, name);
        tabelle[name] = a.res.code ? `refus ${a.res.code}` : (a.res.ok ? "archive" : `ok:false ${a.res.grund}`);
        expect(n).toEqual(a);
      } finally { await aus.close(); await an.close(); }
    }, 300000);
  }
  it("la liste « qui peut archiver » est la même sous AN et sous AUS (imprimée pour la fiche)", () => {
    expect(Object.keys(tabelle).length).toBe(KONTO_NAMEN.length + 1);
    if (process.env.DA_PROFIL_OUT) fs.writeFileSync(process.env.DA_PROFIL_OUT, JSON.stringify(tabelle, null, 1));
    // au moins un profil archive (sinon la preuve ne prouverait rien) et anon est refusé
    expect(Object.values(tabelle)).toContain("archive");
    expect(tabelle.anon.startsWith("refus")).toBe(true);
  });
});

