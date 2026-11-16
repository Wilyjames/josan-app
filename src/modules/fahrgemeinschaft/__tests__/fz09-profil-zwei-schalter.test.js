// ============================================================
//  T44.9 · FZ-09 — LES DEUX INTERRUPTEURS DU HANDWEG DANS L'ÉCRAN VIVANT.
//
//  POURQUOI UNE SECONDE CLÉ (M3 obmq, 16.11.2026, sur CTRL ik69).
//  `fahrgemeinschaft:handfahrten_ma` est POSÉE en V5 ce soir. Elle allume le
//  Handweg tel que le train 41 l'a écrit — dans la zone morte. Le portage
//  T44.9 branche la même lecture sur l'écran que le MA ouvre vraiment. Livré
//  derrière cette seule clé, il se serait allumé TOUT SEUL le soir de la pose,
//  sans que personne ne l'ait demandé ni regardé.
//
//  La carte vivante exige donc LES DEUX clés. La seconde,
//  `fahrgemeinschaft:handfahrten_ma_profil`, est neuve et AUS : tant qu'elle
//  n'est pas posée, la pose de V5 ne change RIEN pour l'écran vivant.
//
//  Les deux sont lues par `schalterAn(clé)` (M6 94ec) : `readFromKarte()` ne
//  prend aucun argument et rend la CARTE — la comparer à "an" est toujours
//  faux, et une clé lue ainsi ne s'allumerait jamais.
// ============================================================
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

const karte = { wert: {}, krach: false };
vi.mock("../../../data/backendFlag.js", async () => {
  const echt = await vi.importActual("../../../data/backendFlag.js");
  return {
    ...echt,
    schalterAn: (d) => { if (karte.krach) throw new Error("karte kaputt"); return karte.wert[d] === "an"; },
  };
});
const { handfahrtenProfilAn, handfahrtenRepo, HANDFAHRTEN_MA_SCHALTER, HANDFAHRTEN_MA_PROFIL_SCHALTER } =
  await import("../handfahrtenProfil.js");

//  un dépôt présent : ce que l'espace de noms rend quand le module n'est pas doublé
const DEPOT = { liste: async () => [] };
const an = () => handfahrtenProfilAn(DEPOT);

const V5 = "fahrgemeinschaft:handfahrten_ma";
const PROFIL = "fahrgemeinschaft:handfahrten_ma_profil";

beforeEach(() => { karte.wert = {}; karte.krach = false; });
afterEach(() => { karte.wert = {}; karte.krach = false; });

describe("T44.9 FZ-09 · les deux clés, dans les deux sens", () => {
  it("les noms sont ceux de la décision", () => {
    expect(HANDFAHRTEN_MA_SCHALTER).toBe(V5);
    expect(HANDFAHRTEN_MA_PROFIL_SCHALTER).toBe(PROFIL);
  });

  it("aucune des deux : éteint", () => {
    expect(an()).toBe(false);
  });

  it("LE CAS DE CE SOIR — V5 posée, clé du profil PAS posée : RIEN ne change", () => {
    karte.wert[V5] = "an";
    expect(an()).toBe(false);
  });

  it("l'autre sens — clé du profil posée, V5 pas encore : éteint aussi", () => {
    karte.wert[PROFIL] = "an";
    expect(an()).toBe(false);
  });

  it("LES DEUX : le Handweg arrive dans la carte vivante", () => {
    karte.wert[V5] = "an"; karte.wert[PROFIL] = "an";
    expect(an()).toBe(true);
  });

  it("rien d'autre que « an » n'allume : ni true, ni \"AN\", ni 1", () => {
    karte.wert[V5] = "an"; karte.wert[PROFIL] = true;
    expect(an()).toBe(false);
    karte.wert[PROFIL] = "AN";
    expect(an()).toBe(false);
    karte.wert[PROFIL] = 1;
    expect(an()).toBe(false);
  });

  it("une carte qui casse vaut AUS : la carte du MA ne tombe pas pour ça", () => {
    karte.wert[V5] = "an"; karte.wert[PROFIL] = "an"; karte.krach = true;
    expect(an()).toBe(false);
  });

  it("sans dépôt, les deux clés ne suffisent pas — un double de banc vaut AUS", () => {
    karte.wert[V5] = "an"; karte.wert[PROFIL] = "an";
    expect(handfahrtenProfilAn(null)).toBe(false);
    expect(handfahrtenProfilAn(undefined)).toBe(false);
    //  et la porte du dépôt ne lève jamais, même sur un espace de noms piégé
    const piege = {}; Object.defineProperty(piege, "fahrgemeinschaftRepository", { get() { throw new Error("export absent du double"); } });
    expect(handfahrtenRepo(piege)).toBe(null);
    expect(handfahrtenRepo(undefined)).toBe(null);
    expect(handfahrtenRepo({ fahrgemeinschaftRepository: DEPOT })).toBe(DEPOT);
  });

  it("la lecture passe par schalterAn, jamais par kastenKarte", () => {
    const brut = readFileSync("src/modules/fahrgemeinschaft/handfahrtenProfil.js", "utf8");
    const SRC = brut.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");   //  le commentaire a le droit de NOMMER le piège
    expect(SRC).toMatch(/schalterAn\(HANDFAHRTEN_MA_SCHALTER\)/);
    expect(SRC).toMatch(/schalterAn\(HANDFAHRTEN_MA_PROFIL_SCHALTER\)/);
    expect(SRC).not.toMatch(/kastenKarte|readFromKarte/);
  });

  it("l'écran vivant appelle cette porte, et elle seule", () => {
    const PM = readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8");
    const code = PM.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(code).toMatch(/const handAn = handfahrtenProfilAn\(handRepo\);/);
    expect(code).toMatch(/const handRepo = handfahrtenRepo\(fgRepo\);/);
    //  LA RACINE DE LA queryKey EST LITTÉRALE, ET CE N'EST PAS UN DÉTAIL DE STYLE.
    //  `scripts/echtzeit-karte.mjs` lit la racine dans le TEXTE. Écrite
    //  `handQK = (() => …)() || [...]`, elle était illisible : la racine
    //  « fahrgemeinschaft » perdait quatre liens d'invalidation
    //  (app:stammdaten, state:qualis, state:verwaltung, foto:) et l'écran du MA
    //  pouvait rester périmé après une écriture des Stammdaten.
    expect(code).toMatch(/const handQK = \["fahrgemeinschaft", "handweg"\];/);
    //  plus aucune lecture directe de la clé V5 dans l'écran
    expect(code).not.toMatch(/schalterAn\("fahrgemeinschaft:handfahrten_ma"\)/);
  });
});
