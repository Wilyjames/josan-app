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
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { STATE_KEYS, BACKUP_KEYS, ZUSATZ_BACKUP_KEYS } from "../lib/backup.js";
import { KV_PRAEFIXE } from "../lib/fehlerZaehler.js";   // M9 (01.12) : le registre de préfixes du compteur de refus (hier : absent)

const RACINE = path.resolve(process.cwd(), "src");

// ------------------------------------------------------------
//  10.08.2026 — CE TEST A ROUGI UNE FOIS SUR ~19 SUITES, SANS RAISON
//  STRUCTURELLE.
//
//  Ses entrées sont pourtant fixes : `BACKUP_KEYS` est un littéral, et les
//  fichiers scannés ne bougent pas pendant une suite. Mesuré sous charge :
//  112 ms — le délai d'expiration (5 s) n'était pas en cause non plus.
//
//  Reste ce que Windows fait parfois quand 250 fichiers de test tournent en
//  parallèle et qu'un indexeur, un antivirus ou une synchro tient une
//  poignée : `readFileSync` échoue en EBUSY / EPERM / EMFILE. L'erreur
//  remonte alors SOUS LE NOM DE CE TEST, et se lit comme « un magasin
//  échappe à la sauvegarde » — un verdict de structure, pour un incident de
//  disque. C'est le pire genre de rouge : il envoie chercher au mauvais
//  endroit.
//
//  Deux mesures, aucune ne relâche l'assertion :
//   ① chaque fichier n'est lu QU'UNE FOIS (il l'était deux à trois fois —
//     ~500 lectures par suite, autant d'occasions de tomber) ;
//   ② une lecture qui échoue est retentée, puis, si elle échoue encore,
//     déclarée POUR CE QU'ELLE EST : « lecture impossible », pas « défaut
//     de structure ». Le prochain rouge dira lequel des deux il est.
// ------------------------------------------------------------
const TRANSITOIRE = new Set(["EBUSY", "EPERM", "EMFILE", "ENFILE", "EAGAIN"]);
const cache = new Map();
const lire = (rel) => {
  if (cache.has(rel)) return cache.get(rel);
  let derniere = null;
  for (let essai = 0; essai < 3; essai++) {
    try {
      const txt = fs.readFileSync(path.join(RACINE, rel), "utf8");
      cache.set(rel, txt);
      return txt;
    } catch (e) {
      derniere = e;
      if (!TRANSITOIRE.has(e && e.code)) break;
    }
  }
  throw new Error(
    `LECTURE IMPOSSIBLE de src/${rel} (${(derniere && derniere.code) || derniere}) — `
    + "ce n'est PAS un défaut de structure : le fichier n'a pas pu être lu. "
    + "Relancer avant de chercher une clé manquante.");
};

function fichiers(dir) {
  return fs.readdirSync(path.join(RACINE, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(rel);
    return /\.jsx?$/.test(e.name) ? [rel] : [];
  });
}

/** Les clés `state:…` citées par un fichier, COMMENTAIRES ÔTÉS.
 *
 *  01.10.2026 : un commentaire qui NOMME une clé entre accents graves (la
 *  manière dont toute la maison cite une clé en prose) était compté comme un
 *  magasin écrit par le module. Un commentaire de VerwaltungBereich expliquant
 *  d'où vient le plan a suffi à faire rougir ce banc, alors qu'aucune ligne de
 *  code n'y touche. Le banc mesure donc le CODE, et la prose redevient de la
 *  prose. La règle qu'il garde ne bouge pas d'un mot : toute clé écrite par un
 *  module est dans la sauvegarde. */
const sansKommentare = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, " ")
  .replace(/(^|[^:])\/\/[^\n]*/g, "$1");
const clefsDe = (src) => [...sansKommentare(src).matchAll(/["'`](state:[a-z0-9_]+)["'`]/g)].map((m) => m[1]);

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
      if (f === REGISTRE_DIAG) continue;   // M9 (01.12) : registre de NOMS du compteur de refus (016386a208), il n'écrit rien — gardé ci-dessous (hier : compté comme écrivain, 16 « magasins » sans magasin)
      for (const k of clefsDe(lire(f))) if (!vues.has(k)) vues.set(k, f);
    }
    // 08.10.2026 · chaîne 14, clause 480 : DEUX LITTÉRAUX SONT DES PRÉFIXES
    // DE FAMILLE, pas des magasins. `state:eventlog_archiv_tag_` nomme les
    // tranches de jour du journal archivé, `state:eventlog_archiv_` la règle
    // « jamais de copie locale » (storage.js) et le filtre des traces
    // (baustelleCascade.js). Une famille dont les membres naissent en cours de
    // route n'entre pas dans une liste écrite à la main : elle entre dans la
    // photo par `archivScheiben`, comme `chat:konv:*` par son index. On ne
    // l'excuse donc qu'à condition que cette passe existe bien (garde
    // ci-dessous), et seulement ces deux noms-là.
    // 12.10.2026 · n°484 — UNE TROISIÈME FAMILLE, pour la même raison : la
    // FENÊTRE VIVE s'écrit elle aussi par tranches de jour
    // (`state:eventlog_tag_`), afin de cesser d'envoyer 250 Ko au serveur à
    // chaque acte. Elle entre dans la photo par `liveScheiben`, et on ne
    // l'excuse qu'à cette condition — la garde ci-dessous l'exige aussi.
    const FAMILIEN = ["state:eventlog_archiv_", "state:eventlog_archiv_tag_", "state:eventlog_tag_"];
    expect(lire("lib/backup.js"), "la photo emporte les tranches par leur famille")
      .toMatch(/const \{ zeilen, abgeschnitten \} = await archivScheiben\(\);\s*if \(abgeschnitten\) \{\s*throw new Error\("Sicherung abgebrochen/);
    expect(lire("lib/backup.js"), "et celles de la fenêtre vive aussi")
      .toMatch(/const live = await liveScheiben\(\);\s*if \(live\.abgeschnitten\) \{\s*throw new Error\("Sicherung abgebrochen/);
    // 31.10.2026 · r363.7 (K1-BAU-3637-R) — L'AUDIT DES REMISES À ZÉRO RESTE HORS DE LA PHOTO, EXPRÈS.
    // `state:admin_reset_audit` n'est écrit QUE par backup.js (ADMIN_RESET_AUDIT_KEY), et il doit
    // survivre (Q48, backup.js « l'AUDIT DES REMISES À ZÉRO survit ») : dans BACKUP_KEYS, une
    // restauration le réécrirait avec la photo (backupWiederherstellen) et la démo globale le
    // viderait (`for (const k of BACKUP_KEYS) await leer(k)`). UMZUG D9 (9e712e5a3) le NOMME dans
    // trois registres qui ne l'écrivent pas : la liste du KERN (lib/umzug/d9.js, « bleibt BLOB »),
    // la relecture de sa copie serveur (data/kvLeseQuellen.js, coupée par défaut) et la carte
    // générée (lib/echtzeitKarte.js). On l'excuse seulement à ces conditions, et seulement ces
    // trois fichiers-là : un quatrième qui le cite (un écrivain) rougit ici.
    // 02.11.2026 — ZEILE-A (8aa8e5ac6, K1-BAU-ZEILE-A) a sorti la clé de la liste « bleibt BLOB »
    // de lib/umzug/d9.js pour la poser dans lib/umzug/zeileA.js : un registre de DONNÉES PURES
    // (aucun import, la gruppe "ws" + son Wächter-Bereich « ruf »), qui ne l'écrit pas — l'écriture
    // reste celle de backup.js (zeileASchreiben de d9.js reçoit la clé, il ne la nomme pas). La carte
    // régénérée (5db2c1ae5) ne la cite plus non plus. Les registres sont donc désormais ces deux-là.
    const HORS_PHOTO = { "state:admin_reset_audit": ["data/kvLeseQuellen.js", "lib/umzug/zeileA.js"] };
    expect(lire("lib/backup.js"), "la clé d'audit vit dans backup.js")
      .toContain('export const ADMIN_RESET_AUDIT_KEY = "state:admin_reset_audit";');
    for (const [k, nur] of Object.entries(HORS_PHOTO)) {
      expect(BACKUP_KEYS, `${k} : hors de la photo, sinon la restauration écrase l'audit`).not.toContain(k);
      const nennen = sources.filter((f) => f !== "lib/backup.js" && clefsDe(lire(f)).includes(k)).sort();
      expect(nennen, `${k} : seuls ces registres le nomment, aucun écrivain`).toEqual(nur);
    }
    // 01.12.2026 (M9) — lib/fehlerZaehler.js (016386a208, diag:fehler_zaehler) NOMME des préfixes de clés
    // (KV_PRAEFIXE, miroir de client_fehler_ziel_pruefen) pour réduire une cible de refus à un mot du code ;
    // il n'écrit aucun magasin. On ne l'excuse qu'à ces deux conditions : module SANS import (il ne peut rien
    // écrire), et chaque clé state: qu'il cite est une entrée de ce registre. Une clé écrite ailleurs reste jugée.
    expect(lire(REGISTRE_DIAG), "le compteur de refus reste sans import : il ne peut écrire aucun magasin").not.toMatch(/^\s*import\b/m);
    expect(clefsDe(lire(REGISTRE_DIAG)).filter((k) => !KV_PRAEFIXE.includes(k)), "il ne cite que son registre").toEqual([]);
    const absents = [...vues].filter(([k]) => !BACKUP_KEYS.includes(k) && !FAMILIEN.includes(k) && !(k in HORS_PHOTO))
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

/** M9 (01.12) : le registre de préfixes du compteur de refus — nomme, n'écrit pas. */
const REGISTRE_DIAG = "lib/fehlerZaehler.js";
