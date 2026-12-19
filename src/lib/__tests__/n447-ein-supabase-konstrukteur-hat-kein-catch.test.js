// ============================================================
//  n°447 — LE CONSTRUCTEUR SUPABASE N'A PAS DE `catch`, ET LA MARQUE
//          N'AVAIT PAS LE BON MOT.
//
//  MESURÉ À L'ÉCRAN, en production, le 24.09.2026, par une sonde authentifiée
//  qui lisait enfin le CORPS de la réponse et la PILE de l'appelant. Deux
//  défauts empilés, dans la même branche de la cascade de suppression.
//
//  ① `supabase.rpc(...)` NE REND PAS UNE PROMESSE. Il rend un
//  `PostgrestFilterBuilder` : un thenable, qui porte `then` et rien d'autre.
//  `baustelleCascade.js` écrivait `.catch(() => {})` dessus pour refermer le
//  passage de suppression « au mieux ». La ligne levait donc
//  « rpc(...).catch is not a function » — non pas en cas de refus du serveur,
//  mais TOUJOURS, dès la première exécution.
//
//  ELLE SE TROUVAIT APRÈS LES SUPPRESSIONS. Les tables étaient réellement
//  vidées, la boucle avait rendu ses comptes, puis la ligne jetait. Le `catch`
//  de la cascade concluait alors « je n'ai pas pu regarder » : le compte passé
//  à null, la branche marquée TOMBÉE, le passage jamais refermé, et le Verlauf
//  privé du mot plein. Une suppression complète s'enregistrait en échec. Et la
//  reprise de `OfflineLeiste` rejouait la cascade à CHAQUE chargement de page :
//  trois reprises en six secondes, mesurées en production.
//
//  ② LA MARQUE QUI DEVAIT AVERTIR TOMBAIT AUSSI. Le `catch` postait une marque
//  de divergence avec le geste « baustelle_kaskade ». Or `divergenz_marken`
//  porte, depuis la migration k2 du 12.09, un `check` qui n'accepte que cinq
//  mots, et celui-là n'en fait pas partie. L'insertion mourait sur 23514, que
//  PostgREST rend en 400, et le refus était avalé par un `catch` volontaire
//  (« la marque est un appui »). Deux silences l'un sur l'autre.
//
//  POURQUOI AUCUN BANC NE L'A VU, et c'est la leçon. Le banc n°446 fabrique un
//  faux serveur dont le `rpc` est une fonction `async` : elle rend une VRAIE
//  promesse, qui a un `catch`. Le faux était plus généreux que le vrai, donc le
//  piège était invisible au banc et certain à l'écran. Celui-ci fabrique un
//  thenable NU, exactement ce que la bibliothèque rend.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../storage.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../baustelleCascade.js";

const BAU = "N447-BAU-01";
const TAG = "31.08-06.09.26";
const woche = () => ({
  tag: TAG, monday: "2026-08-31T00:00:00.000Z",
  blocks: [{ addr: "", rechnr: "", titles: [BAU, "", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })),
    pers: [], mat: [] }],
});
const plan = () => baustellenLoeschplan([woche()], { baustelle: BAU });

globalThis.__n447Appels = [];

/** LE FAUX FIDÈLE : un thenable nu, comme `PostgrestFilterBuilder`. Il porte
 *  `then` et RIEN d'autre — surtout pas `catch`, surtout pas `finally`. Tout
 *  code qui enchaîne autre chose que `await` ou `.then` casse ici, comme il
 *  casse dans un navigateur. */
const konstrukteur = (wert) => ({
  then: (aufloesen) => { aufloesen(wert); return Promise.resolve(wert); },
});

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (nom, args) => {
      globalThis.__n447Appels.push({ nom, args });
      if (nom === "baustellen_loeschlauf_oeffnen") {
        return konstrukteur({ data: "11111111-2222-3333-4444-555555555555", error: null });
      }
      if (nom === "baustelle_tabellen_loeschen") return konstrukteur({ data: { zeilen: 7 }, error: null });
      // HOTFIX 06.11.2026 : le verrou des mois clos rend une LISTE, la sonde un TEXTE, comme le
      //  vrai serveur — un `null` y est désormais une lecture tombée, qui arrête la cascade
      //  avant l'intention (incident staging, point 1 ; audit prod H1.2).
      if (nom === "baustelle_lohnmonate_gesperrt") return konstrukteur({ data: [], error: null });
      if (nom === "app_state_probe") return konstrukteur({ data: "ok", error: null });
      return konstrukteur({ data: null, error: null });
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  globalThis.__n447Appels = [];
});

// ---------------------------------------------------------------------------
//  ① LE COMPORTEMENT, contre un faux aussi avare que le vrai.
// ---------------------------------------------------------------------------
describe("n°447 ① — la branche des tables survit à un constructeur sans catch", () => {
  it("le faux est aussi avare que le vrai : ni catch, ni finally", () => {
    // Sans ce contrôle, il suffirait qu'une main distraite rende `konstrukteur`
    //  plus généreux — un `async`, un `Promise.resolve` — pour que le banc
    //  ci-dessous redevienne vert en mesurant autre chose que le monde. C'est
    //  la faute exacte du n°446, écrite ici pour qu'elle ne se refasse pas.
    const k = konstrukteur({ data: null, error: null });
    expect(typeof k.then).toBe("function");
    expect(k.catch).toBeUndefined();
    expect(k.finally).toBeUndefined();
    expect(k).not.toBeInstanceOf(Promise);
  });

  it("elle referme le passage, et n'appelle AUCUNE marque de divergence", async () => {
    // HOTFIX 06.11.2026 (audit prod H1.1) : « sans `drole`, la garde rend
    //  rôle non déclaré et le chemin passe » était le passe-droit — un rôle
    //  inconnu est désormais un refus. Le banc déclare donc un rôle qui a le
    //  droit (comme le n°446) : il mesure toujours la branche des tables, pas
    //  la matrice des droits (elle a ses propres bancs).
    await baustelleSidecarsLoeschen(plan(), { wer: "Banc", grund: "n447", drole: "master" });
    const noms = globalThis.__n447Appels.map((a) => a.nom);

    // Le chemin nominal est allé jusqu'au bout : ouvrir, supprimer, refermer.
    expect(noms).toContain("baustellen_loeschlauf_oeffnen");
    expect(noms).toContain("baustelle_tabellen_loeschen");
    expect(noms).toContain("baustellen_loeschlauf_schliessen");

    // Et surtout : rien n'est tombé, donc rien ne réclame de marque. C'est
    // EXACTEMENT le signal que la production émettait trois fois par page.
    expect(noms).not.toContain("divergenz_setzen");
  });
});

// ---------------------------------------------------------------------------
//  ② LA FORME, pour que le piège ne revienne nulle part ailleurs.
// ---------------------------------------------------------------------------
const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
/** Tous les fichiers de code de `src/`, hors bancs. */
function quellen(dossier = SRC, acc = []) {
  for (const nom of readdirSync(dossier)) {
    if (nom === "node_modules" || nom === "__tests__") continue;
    const p = join(dossier, nom);
    if (statSync(p).isDirectory()) { quellen(p, acc); continue; }
    if (/\.(js|jsx)$/.test(nom)) acc.push(p);
  }
  return acc;
}
const FICHIERS = quellen();

/** Le texte, COMMENTAIRES SEULS remplacés par des espaces — même longueur,
 *  mêmes retours à la ligne, donc mêmes indices et mêmes numéros de ligne
 *  qu'au fichier d'origine. Les chaînes sont TRAVERSÉES sans être effacées,
 *  pour deux raisons : un `//` dans une adresse ne doit pas passer pour un
 *  commentaire, et effacer les chaînes ferait perdre les `p_geste: "…"` que
 *  le troisième contrôle vient lire dans le même texte.
 *
 *  CE BANC S'EST PRIS LUI-MÊME AU PIÈGE, et c'est pourquoi la précaution est
 *  ici plutôt que dans un commentaire. Le commentaire que j'ai écrit dans
 *  `baustelleCascade.js` pour expliquer le défaut cite la phrase d'erreur
 *  « rpc(...).catch is not a function ». Le balayage l'a lue comme du code et
 *  a accusé le fichier réparé : la maison connaît déjà cette forme, un banc
 *  qui lit un commentaire comme une instruction. Une chaîne de caractères
 *  porterait le même risque. */
function ohneKommentare(t) {
  const out = t.split("");
  const effacer = (a, b) => { for (let k = a; k < b && k < out.length; k++) if (out[k] !== "\n") out[k] = " "; };
  let i = 0;
  while (i < t.length) {
    const c = t[i], d = t[i + 1];
    if (c === "/" && d === "/") { let j = i; while (j < t.length && t[j] !== "\n") j++; effacer(i, j); i = j; continue; }
    if (c === "/" && d === "*") { const j = t.indexOf("*/", i + 2); const f = j === -1 ? t.length : j + 2; effacer(i, f); i = f; continue; }
    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1;
      while (j < t.length) { if (t[j] === "\\") { j += 2; continue; } if (t[j] === c) break; j++; }
      i = j + 1; continue; // traversée, pas effacée
    }
    i++;
  }
  return out.join("");
}

describe("n°447 ② — personne n'enchaîne un catch sur un constructeur Supabase", () => {
  it("aucun .rpc(...) ni .from(...) n'est suivi d'un .catch", () => {
    // UNE EXPRESSION RÉGULIÈRE NE SAIT PAS COMPTER LES PARENTHÈSES, et ma
    //  première version le prouvait : partie d'un `.rpc(` quelconque, elle
    //  franchissait cent lignes pour atteindre le `.catch` PARFAITEMENT LÉGAL
    //  posé sur un `import(...)`, et accusait le fichier réparé. On remonte
    //  donc depuis chaque `.catch` jusqu'à SA parenthèse ouvrante, en
    //  équilibrant, puis on lit le mot qui la précède. `import` est alors
    //  distingué de `rpc` sans effort, parce que c'est le vrai critère.
    const coupables = [];
    for (const f of FICHIERS) {
      const t = ohneKommentare(readFileSync(f, "utf8"));
      for (const m of t.matchAll(/\)\s*\.catch\b/g)) {
        let i = m.index, profondeur = 0;
        for (; i >= 0; i--) {
          if (t[i] === ")") profondeur++;
          else if (t[i] === "(") { profondeur--; if (profondeur === 0) break; }
        }
        if (i < 0) continue;
        const avant = t.slice(Math.max(0, i - 40), i).match(/\.?([A-Za-z_$][\w$]*)\s*$/);
        if (avant && (avant[1] === "rpc" || avant[1] === "from")) {
          const ligne = t.slice(0, i).split("\n").length;
          coupables.push(`${f.slice(SRC.length + 1).replace(/\\/g, "/")}:${ligne} (.${avant[1]})`);
        }
      }
    }
    expect(coupables, "un constructeur Supabase n'a que `then` : utiliser `try { await … } catch`").toEqual([]);
  });
});

// ---------------------------------------------------------------------------
//  ③ LE VOCABULAIRE, lu dans la migration et non recopié ici.
// ---------------------------------------------------------------------------
const MIGRATIONS = resolve(SRC, "..", "supabase", "migrations");

/** Les gestes que la table accepte, lus dans le `check` de la migration k2.
 *  Recopier cette liste dans le banc serait la meilleure façon de ne jamais
 *  voir le jour où la table change d'avis. */
function gesteVokabular() {
  for (const nom of readdirSync(MIGRATIONS)) {
    const texte = readFileSync(join(MIGRATIONS, nom), "utf8");
    const m = texte.match(/geste\s+text\s+not\s+null\s+check\s*\(\s*geste\s+in\s*\(([^)]*)\)/i);
    if (m) return m[1].split(",").map((s) => s.trim().replace(/^'|'$/g, "")).filter(Boolean);
  }
  return null;
}

describe("n°447 ③ — chaque geste envoyé est un mot que la table accepte", () => {
  it("la migration porte bien le vocabulaire des marques", () => {
    const mots = gesteVokabular();
    expect(mots, "le `check (geste in (…))` de divergenz_marken est introuvable").not.toBeNull();
    expect(mots.length).toBeGreaterThanOrEqual(3);
  });

  it("aucun p_geste de src/ ne sort de ce vocabulaire", () => {
    const mots = gesteVokabular() || [];
    const hors = [];
    for (const f of FICHIERS) {
      const texte = readFileSync(f, "utf8");
      for (const m of ohneKommentare(texte).matchAll(/p_geste\s*:\s*"([^"]*)"/g)) {
        if (!mots.includes(m[1])) hors.push(`${f.slice(SRC.length + 1).replace(/\\/g, "/")} → « ${m[1]} »`);
      }
    }
    expect(hors, `la table n'accepte que ${mots.map((w) => `« ${w} »`).join(", ")}`).toEqual([]);
  });

  it("et au moins un appelant existe, sinon ce banc ne garde rien", () => {
    const combien = FICHIERS
      .map((f) => (readFileSync(f, "utf8").match(/p_geste\s*:\s*"/g) || []).length)
      .reduce((a, b) => a + b, 0);
    expect(combien).toBeGreaterThan(0);
  });
});
