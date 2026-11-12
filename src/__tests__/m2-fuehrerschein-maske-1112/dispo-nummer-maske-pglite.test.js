// =============================================================================
// M2.chef-serveur-2 · 12.11.2026 — banc de 20261112431500 (FUITE DES PERMIS,
// étage 1). Monde : toutes les migrations + droits rollenrechte-produktion.json
// (src/__tests__/audit-droits/_welt.js). Permis FICTIFS ; « zora-z » est un
// tiers, « anna-a » est le MA du monde (son propre permis).
// ROUGE sans la migration (fonctions absentes, numéro lisible sous AN) ;
// VERT avec. AUS (Standard) = comportement d'aujourd'hui, prouvé.
// =============================================================================
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als } from "../audit-droits/_welt.js";

const NR = "FIKTIV-NR-ZORA-9";
const EIGEN = "FIKTIV-NR-ANNA-1";
const WERT = {
  fahrzeuge: [{ id: "f1", kennzeichen: "X-FIKTIV-1" }],
  fuehrerscheine: {
    "zora-z": { nummer: NR, klasse: "C", gueltigBis: "2027-03-01", geprueftAm: "2026-10-01" },
    "anna-a": { nummer: EIGEN, klasse: "B", gueltigBis: "2028-01-01" },
  },
};
const NUR_DISPO = ["unterkunft", "statistiker", "projektmanager", "material", "lnb"];
const GANZ = ["master", "chefin", "teamleiter", "einsatzleiter", "fahrgemeinschaft", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "qm"];

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const schalter = async (wert) => {
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await q(wert == null
    ? `update public.app_config set value = value - 'fuhrpark:fuehrerschein_maske' where key = 'read_from'`
    : `update public.app_config set value = value || jsonb_build_object('fuhrpark:fuehrerschein_maske', $1::text) where key = 'read_from'`,
    wert == null ? [] : [wert]);
  return (await q(`select public.fuhrpark_fs_maske_anwenden() r`))[0].r;
};
const dispoOhne = async () => (await q(`select spec -> 'dispo' -> 'ohne' o from public.app_state_eigen_spec where grundschluessel = 'state:fuhrpark'`))[0].o;
const eigen = (wer) => als(db, wer, async () => {
  const r = (await q(`select public.app_state_eigen_lesen('state:fuhrpark') r`))[0].r;
  return r && r.value ? JSON.parse(r.value) : null;
});
const direkt = (wer) => als(db, wer, async () => {
  const r = await q(`select value::text v from public.app_state where key = 'state:fuhrpark'`);
  return r.length ? JSON.parse(r[0].v) : null;
});
const wertSetzen = () => q(`insert into public.app_state (key, value) values ('state:fuhrpark', $1)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(WERT)]);

describe("20261112431500 · numéro du permis hors de la projection dispo de state:fuhrpark", () => {
  let vorher;
  beforeAll(async () => {
    db = await weltAufbauen();
    await wertSetzen();
    vorher = await dispoOhne();
  }, 600000);

  it("① AUS (Standard) : la spec dispo est celle d'aujourd'hui, et le témoin lit encore le numéro", async () => {
    expect(await schalter(null)).toBe("aus");
    expect(await dispoOhne()).toEqual(vorher);
    expect(vorher.some((r) => JSON.stringify(r).includes("fuehrerscheine"))).toBe(false);
    const u = await eigen("unterkunft");
    expect(u.fuehrerscheine["zora-z"].nummer).toBe(NR);   // la fuite d'aujourd'hui, mesurée
  });

  it("② AN : les 5 profils « dispo » ne lisent plus le numéro d'un tiers ; classe et validité restent", async () => {
    expect(await schalter("an")).toBe("an");
    for (const wer of NUR_DISPO) {
      const v = await eigen(wer);
      expect(v, wer).not.toBeNull();
      const z = v.fuehrerscheine["zora-z"];
      expect(z.nummer, wer).toBeUndefined();
      expect(z.klasse, wer).toBe("C");
      expect(z.gueltigBis, wer).toBe("2027-03-01");
      expect(JSON.stringify(v), wer).not.toContain(NR);
      expect(v.fahrzeuge, wer).toEqual(WERT.fahrzeuge);
    }
  });

  it("② bis AN : les 10 lecteurs de la ligne entière sont inchangés (étage 2 hors de ce fichier)", async () => {
    for (const wer of GANZ) {
      const v = await direkt(wer);
      expect(v, wer).not.toBeNull();
      expect(v.fuehrerscheine["zora-z"].nummer, wer).toBe(NR);
    }
  });

  it("② ter AN : le MA lit toujours SON permis, jamais celui d'un tiers", async () => {
    const v = await eigen("ma");
    expect(JSON.stringify(v || {})).not.toContain(NR);
    expect(JSON.stringify(v || {})).toContain(EIGEN);
  });

  it("③ AN : une réécriture « dispo » ne peut ni effacer ni remplacer le numéro masqué ; elle passe ou échoue comme sous AUS", async () => {
    const versuch = async (wer, wert) => als(db, wer, async () => {
      const ver = (await q(`select version from public.app_state where key = 'state:fuhrpark'`))[0]?.version ?? null;
      try { await q(`select public.app_state_eigen_schreiben('state:fuhrpark', $1, $2)`, [JSON.stringify(wert), ver]); return "ok"; }
      catch (e) { return "refus:" + (e.code || "?"); }
    });
    const ohneNr = structuredClone(WERT); delete ohneNr.fuehrerscheine["zora-z"].nummer;
    const falsch = structuredClone(WERT); falsch.fuehrerscheine["zora-z"].nummer = "FALSCH-0";
    const stand = async () => JSON.parse((await q(`select value::text v from public.app_state where key = 'state:fuhrpark'`))[0].v);
    for (const wer of NUR_DISPO) {
      await schalter(null); await wertSetzen();
      const ausErg = await versuch(wer, structuredClone(WERT));
      await schalter("an"); await wertSetzen();
      const anErg = await versuch(wer, ohneNr);
      expect(anErg.split(":")[0], `${wer} : même issue que sous AUS`).toBe(ausErg.split(":")[0]);
      expect((await stand()).fuehrerscheine["zora-z"].nummer, `${wer} efface`).toBe(NR);
      await wertSetzen();
      await versuch(wer, falsch);
      expect((await stand()).fuehrerscheine["zora-z"].nummer, `${wer} remplace`).toBe(NR);
    }
  });

  it("④ retour AUS : la spec redevient EXACTEMENT celle d'avant ; AN deux fois = une seule règle", async () => {
    await schalter("an"); await schalter("an");
    const o = await dispoOhne();
    expect(o.filter((r) => JSON.stringify(r).includes("fuehrerscheine")).length).toBe(1);
    expect(await schalter("aus")).toBe("aus");
    expect(await dispoOhne()).toEqual(vorher);
    expect(await schalter(null)).toBe("aus");
    expect(await dispoOhne()).toEqual(vorher);
  });

  it("⑤ droits : ni authenticated ni anon n'exécutent les deux fonctions", async () => {
    for (const f of ["fuhrpark_fs_maske_anwenden()", "fuhrpark_fs_maske_regel()"]) {
      for (const r of ["authenticated", "anon"]) {
        const ok = (await q(`select has_function_privilege($1, $2, 'execute') ok`, [r, "public." + f]))[0].ok;
        expect(ok, `${r} ${f}`).toBe(false);
      }
    }
  });
});
