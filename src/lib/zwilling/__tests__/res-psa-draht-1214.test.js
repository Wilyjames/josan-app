// Z1 / AUTO-RES (14.12.2026) — le lien S112 et le groupe « psa » : accroches pures, AUS = le même objet qu'hier.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import * as DV from "../drahtVorschlaege.js";
import { NETZ_EREIGNIS_GRUPPEN } from "../netzLauf.js";
import { resPsaSchalter, drahtKatalogResPsa, resPsaGruppen, resPsaDraht, DRAHT_RES_PSA_1214, RES_PSA_FAKT, NETZ_EREIGNIS_GRUPPE_RES_PSA } from "../drahtResPsa1214.js";

const AN = { "zwilling:autopilot_1214": "an", "autopilot:res_1214": "an" };

describe("S112 · clés", () => {
  it("seul « an » sur les DEUX clés allume ; carte ou lecteur ; toute erreur = AUS", () => {
    expect(resPsaSchalter(AN)).toBe(true);
    for (const k of [null, undefined, "an", [], {}, { "autopilot:res_1214": "an" }, { "zwilling:autopilot_1214": "an" },
      { "zwilling:autopilot_1214": "AN", "autopilot:res_1214": "an" }, { "zwilling:autopilot_1214": true, "autopilot:res_1214": true }]) {
      expect(resPsaSchalter(k)).toBe(false);
    }
    expect(resPsaSchalter((k) => AN[k] === "an")).toBe(true);
    expect(resPsaSchalter((k) => k === "autopilot:res_1214")).toBe(false);
    expect(resPsaSchalter(() => { throw new Error("x"); })).toBe(false);
  });
});

describe("S112 · catalogue et groupes", () => {
  it("AUS : le même objet (catalogue, groupes, texte) ; AN : S112 à la fin, une seule fois, « psa » après ceux d'hier", () => {
    const kat = DV.drahtKatalog(false);
    expect(drahtKatalogResPsa(kat, false)).toBe(kat);
    expect(drahtKatalogResPsa(kat, resPsaSchalter({}))).toBe(kat);
    expect(resPsaGruppen(NETZ_EREIGNIS_GRUPPEN, false)).toBe(NETZ_EREIGNIS_GRUPPEN);
    expect(resPsaDraht("S112", false)).toBeUndefined();
    const an = drahtKatalogResPsa(kat, true);
    expect(an.slice(0, -1)).toEqual([...kat]);
    expect(an[an.length - 1]).toMatchObject({ id: "S112", von: `ereignis:${RES_PSA_FAKT}`, nach: "materialbestellung", wirkung: "startet", schutz: ["geld"] });
    expect(drahtKatalogResPsa(an, true)).toBe(an);
    expect(kat.some((d) => d.id === "S112")).toBe(false);   // id libre dans le catalogue d'hier
    expect(resPsaGruppen(NETZ_EREIGNIS_GRUPPEN, true)).toEqual([...NETZ_EREIGNIS_GRUPPEN, NETZ_EREIGNIS_GRUPPE_RES_PSA]);
    expect(resPsaDraht("S112", true)).toBe(DRAHT_RES_PSA_1214[0]);
    expect(RES_PSA_FAKT.startsWith(`${NETZ_EREIGNIS_GRUPPE_RES_PSA}:`)).toBe(true);   // ereignisseSammeln : le type appartient à son groupe
  });
});

describe("S112 · accroches", () => {
  const datei = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
  it("la fonction edge appelle le groupe et ajoute le lien sous les deux clés, sans ligne neuve derrière un « // »", () => {
    const e = datei("supabase/functions/netz-vorschlaege/index.ts");
    expect(e).toContain('from "../../../src/lib/zwilling/drahtResPsa1214.js"');
    expect(e).toContain("const resPsa = resPsaSchalter(karte);");
    expect(e).toMatch(/const gruppen = resPsaGruppen\(t15Gruppen\(.*, t15\), resPsa\);/);
    expect(e).toContain("|| g === NETZ_EREIGNIS_GRUPPE_RES_PSA)");
    expect(e).toContain("vorschlaege: drahtKatalogResPsa(drahtKatalogNkVerw(drahtKatalogLnOffenbach(");
    for (const l of e.split("\n").filter((x) => !x.trim().startsWith("//") && (x.includes("resPsa") || x.includes("ResPsa")))) {
      const vorKommentar = l.split("//")[0];
      expect(vorKommentar.includes("resPsa") || vorKommentar.includes("ResPsa"), l.slice(0, 120)).toBe(true);
    }
  });
  it("les écrans du Netz (Verbindungen, propositions) connaissent S112 sous sa clé", () => {
    expect(datei("src/modules/tagesbericht/netzVerbindungen.js")).toContain("katalog = drahtKatalogResPsa(drahtKatalogNkVerw(drahtKatalogLnOffenbach(");
    const v = datei("src/modules/tagesbericht/netzVorschlaege.js");
    expect(v).toContain("|| resPsaDraht(txt(v && v.draht_id), netzResPsaSchalter())");
    expect(v).toContain("export function netzResPsaSchalter()");
  });
});

describe("S112 · composé avec les liens NK d'AUTO (S110, S111) — collision POSE 3 levée (décision DOK 14.12)", () => {
  it("ResPsa(NkVerw(…)) : S110, S111, S112 tous présents, distincts, chacun avec SON Ablauf ; ids uniques dans tout le catalogue", async () => {
    const { drahtKatalogNkVerw, DRAHT_NK_VERW_1214 } = await import("../drahtNkVerw1214.js");
    const basis = DV.drahtKatalog(false);
    const kat = drahtKatalogResPsa(drahtKatalogNkVerw(basis, true), true);
    const ids = kat.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ["S110", "S111", "S112"]) expect(ids.filter((x) => x === id)).toHaveLength(1);
    expect(kat.find((d) => d.id === "S112")).toBe(DRAHT_RES_PSA_1214[0]);
    expect(kat.find((d) => d.id === "S112").nach).toBe("materialbestellung");
    for (const d of DRAHT_NK_VERW_1214) expect(kat.find((x) => x.id === d.id)).toBe(d);
    expect(kat.find((d) => d.id === "S110").nach).toBe("nichtkonformitaet");
    expect(ids.slice(-3)).toEqual(["S110", "S111", "S112"]);
    // et dans l'autre sens, rien ne se perd non plus
    const umgekehrt = drahtKatalogNkVerw(drahtKatalogResPsa(basis, true), true).map((d) => d.id);
    for (const id of ["S110", "S111", "S112"]) expect(umgekehrt.filter((x) => x === id)).toHaveLength(1);
    // AUS des deux côtés : le même objet qu'hier
    expect(drahtKatalogResPsa(drahtKatalogNkVerw(basis, false), false)).toBe(basis);
    // aucun lien NK ne porte l'id du lien PSA
    expect(DRAHT_NK_VERW_1214.some((d) => d.id === DRAHT_RES_PSA_1214[0].id)).toBe(false);
  });
  it("l'edge, les Verbindungen et les textes composent ResPsa AUTOUR de NkVerw", () => {
    const edge = fs.readFileSync(path.join(process.cwd(), "supabase/functions/netz-vorschlaege/index.ts"), "utf8");
    expect(edge).toMatch(/vorschlaege: drahtKatalogResPsa\(drahtKatalogNkVerw\(drahtKatalogLnOffenbach\(.*\), nkVerwSchalter\(karte\)\), resPsa\), t2 \}\);/);
    const vb = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/netzVerbindungen.js"), "utf8");
    expect(vb).toMatch(/katalog = drahtKatalogResPsa\(drahtKatalogNkVerw\(/);
    const vs = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/netzVorschlaege.js"), "utf8");
    expect(vs).toMatch(/nkVerwDraht\(txt\(v && v\.draht_id\), nkVerwSchalter\(\(k\) => schalterAn\(k\) === true\)\) \|\| resPsaDraht\(/);
  });
});
