// ============================================================
//  JOSAN-P1-009 — « L'ACTE EST RÉVERSIBLE » DEVAIT ÊTRE VRAI (06.08.2026).
//
//  Cahier §1, « Historique et traçabilité ». Le Werksreset écrit noir sur
//  blanc, en commentaire de son propre code :
//
//      // 1) La sauvegarde COMPLÈTE — l'acte est réversible.
//      const backup = await sammleBackup();
//
//  Elle ne l'était pas. `sammleBackup` parcourait `STATE_KEYS`, une liste
//  qui sert AUSSI à décider ce qu'un reset vide — deux rôles distincts,
//  confondus dans une seule constante. Les modules ajoutés après elle
//  (Projekte, Unterkunft, Fahrgemeinschaft, Büro, Durchführung…) n'y ont
//  jamais été inscrits.
//
//  SEPT magasins étaient détruits par le Werksreset sans être dans la
//  sauvegarde qui le précédait. Huit autres n'étaient pas sauvegardés du
//  tout : un export puis une restauration rendait les semaines d'hier et
//  gardait les projets d'aujourd'hui — un état MIXTE, donc indétectable.
//  Pire qu'une perte franche : une perte qui ne se voit pas.
//
//  Ces tests sont STRUCTURELS. Ils ne vérifient pas un cas, ils vérifient
//  que les listes ne peuvent plus diverger — parce que c'est la divergence,
//  et non un bug de calcul, qui a produit le défaut.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { STATE_KEYS, BACKUP_KEYS, ZUSATZ_BACKUP_KEYS } from "../lib/backup.js";

const RACINE = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(RACINE, rel), "utf8");

function fichiers(dir) {
  return fs.readdirSync(path.join(RACINE, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(rel);
    return /\.jsx?$/.test(e.name) ? [rel] : [];
  });
}

/** Les clés `state:…` citées par un fichier. */
const clefsDe = (src) => [...src.matchAll(/["'`](state:[a-z0-9_]+)["'`]/g)].map((m) => m[1]);

describe("ce que le Werksreset détruit, la sauvegarde doit le porter", () => {
  const global = lire("modules/demo/global.js");

  it("chaque magasin vidé par KOMPLETT_LEEREN est dans BACKUP_KEYS", () => {
    const bloc = global.match(/const KOMPLETT_LEEREN\s*=\s*\[([\s\S]*?)\]/);
    expect(bloc, "la liste du Werksreset doit rester lisible par ce test").toBeTruthy();
    const vides = clefsDe(bloc[1]);
    expect(vides.length, "le Werksreset vide bien une liste non vide").toBeGreaterThan(20);
    const orphelins = vides.filter((k) => !BACKUP_KEYS.includes(k));
    expect(orphelins,
      "détruits par le reset SANS être dans la sauvegarde qui le précède — "
      + "c'était le cas de durchfuehrung, datencenter, lnklaerung, buero, "
      + "nachweis, fahrgemeinschaft").toEqual([]);
  });

  it("les magasins MIXTES du Werksreset y sont aussi", () => {
    // Étape 3 : la configuration reste, les opérations partent. Ces magasins
    // sont modifiés, donc leur état d'avant doit être récupérable.
    for (const k of ["state:material", "state:fuhrpark", "state:verwaltung",
      "state:finanzen", "state:fuelreq", "state:unterkunft", "state:koordination"])
      expect(BACKUP_KEYS, k).toContain(k);
  });
});

describe("la Démo globale photographie AUTANT que la sauvegarde", () => {
  // JOSAN-P1-019 — `globalDemoAktivieren` copiait `STATE_KEYS`, la portée du
  // RESET. Quinze magasins n'étaient donc jamais copiés, et la Démo globale
  // les ouvrait VIDES : ni projet, ni logement, ni trajet, les mois clos
  // redevenus ouverts. Le n°68 exige pourtant qu'elle tourne « comme en
  // conditions NORMALES, tous les modules ». Troisième liste du même trio.
  const global = lire("modules/demo/global.js");

  it("elle parcourt BACKUP_KEYS, pas la portée du reset", () => {
    expect(global).toContain("for (const k of BACKUP_KEYS)");
    expect(global, "STATE_KEYS ici, c'est le défaut d'origine")
      .not.toContain("for (const k of STATE_KEYS)");
  });

  it("et le Werksreset vide bien le magasin VIVANT des annonces", () => {
    // JOSAN-P1-020 : `state:brett` est le magasin LEGACY, migré vers
    // `state:anschlaege` à chaque boot. Vider le premier seulement laissait
    // les annonces de test au tableau d'affichage le jour de la mise en
    // service réelle.
    const bloc = global.match(/const KOMPLETT_LEEREN\s*=\s*\[([\s\S]*?)\]/)[1];
    expect(clefsDe(bloc)).toContain("state:anschlaege");
    expect(clefsDe(bloc)).toContain("state:anschlag_lesungen");
  });
});

describe("aucun magasin de module n'échappe à la sauvegarde", () => {
  const sources = [...fichiers("modules"), ...fichiers("lib"), ...fichiers("data")];

  it("toute clé state: écrite par un module est dans BACKUP_KEYS", () => {
    const vues = new Map();
    for (const f of sources) {
      if (f === "lib/backup.js") continue; // c'est la liste elle-même
      for (const k of clefsDe(lire(f))) if (!vues.has(k)) vues.set(k, f);
    }
    const absents = [...vues].filter(([k]) => !BACKUP_KEYS.includes(k))
      .map(([k, f]) => `${k} (${f})`);
    expect(absents,
      "un magasin non sauvegardé se perd sans bruit : la restauration "
      + "n'écrase pas ce qu'elle ne contient pas, elle laisse l'ancien").toEqual([]);
  });

  it("et la sauvegarde ne cite pas de magasin fantôme", () => {
    const tous = new Set(sources.flatMap((f) => clefsDe(lire(f))));
    // Ces trois-là ne vivent que dans backup.js (audit, garde-fous).
    const propres = new Set(["state:admin_reset_audit", "state:baustelle_delete_audit"]);
    const fantomes = BACKUP_KEYS.filter((k) => !tous.has(k) && !propres.has(k));
    expect(fantomes, "une clé sauvegardée que plus personne n'écrit").toEqual([]);
  });
});

describe("les deux portées restent distinctes — c'est la leçon du défaut", () => {
  it("STATE_KEYS (reset) est strictement inclus dans BACKUP_KEYS", () => {
    for (const k of STATE_KEYS) expect(BACKUP_KEYS, k).toContain(k);
    expect(BACKUP_KEYS.length).toBeGreaterThan(STATE_KEYS.length);
  });

  it("l'ajout n'a PAS élargi ce qu'un reset détruit", () => {
    // `dashboardsZuruecksetzen` itère STATE_KEYS. Si un jour quelqu'un lui
    // fait itérer BACKUP_KEYS, les projets et les logements seraient vidés
    // par une remise à zéro des tableaux de bord. Ce test le refuse.
    const src = lire("lib/backup.js");
    const fn = src.slice(src.indexOf("export async function dashboardsZuruecksetzen"));
    const corps = fn.slice(0, fn.indexOf("\nexport "));
    expect(corps).toContain("for (const k of STATE_KEYS)");
    expect(corps, "un reset ne doit pas parcourir la portée de sauvegarde")
      .not.toContain("for (const k of BACKUP_KEYS)");
  });

  it("aucun doublon entre les deux listes", () => {
    const communs = ZUSATZ_BACKUP_KEYS.filter((k) => STATE_KEYS.includes(k));
    expect(communs, "une clé dans les deux serait vidée par le reset").toEqual([]);
    expect(new Set(BACKUP_KEYS).size).toBe(BACKUP_KEYS.length);
  });
});
