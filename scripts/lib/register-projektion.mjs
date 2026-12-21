// ============================================================
//  PERF 05.11.2026 — LES DEUX REGISTRES DE LA DIAGNOSE, SANS CE QUE
//  L'ÉCRAN NE LIT JAMAIS.
//
//  `src/diagnose/gate-sweep.json` et `src/diagnose/seiten-abdeckung.json`
//  se chargent à la demande (src/modules/diagnose/registerLaden.js). Leurs
//  morceaux portaient aussi les champs que les scripts du cahier écrivent
//  pour EUX (provenance, critères, profils déclarés, clés de jointure…) et
//  qu'aucun lecteur de l'app ne touche : GateSweepTafel.jsx,
//  registerSpalten.js, aktionenFuerDiagnose / aktionenQuelleFuerDiagnose
//  (sammler.js, diagnose ⑥).
//
//  Ici, une LISTE NOIRE (jamais une liste blanche) : un champ que le cahier
//  ajoute demain passe tel quel, seul ce qui est nommé ci-dessous sort. Les
//  fichiers sources restent où ils sont et tels quels ; seul le BUILD
//  (apply: "build") sert la projection — les bancs (vitest) et les scripts
//  du cahier lisent toujours les fichiers entiers.
//  Banc : src/__tests__/perf-0511/diagnose-register-projektion.test.jsx
//  (rendu de la Tafel et diagnose ⑥ identiques octet pour octet).
// ============================================================

/** Racine du Gate Sweep : champs du cahier, jamais lus par l'app. */
export const GATE_WURZEL_WEG = Object.freeze([
  "cahier", "kriterien", "regelGeaendert", "verlusteDieserMessung",
  "spalten", "summeSpalten", "ausserRegister", "herkunft",
]);
/** Une porte (`tore[]`) : champs jamais lus. */
export const GATE_TOR_WEG = Object.freeze(["repository", "geschwisterFelder", "ohneGarde"]);
/** Une cellule jouée (`tore[].kontrollen[K].banc|ecran`) : jamais lu. */
export const ZELLE_WEG = Object.freeze(["n"]);

/** Racine de la Seiten-Abdeckung : jamais lus (la `summe` reste entière). */
export const ABDECKUNG_WURZEL_WEG = Object.freeze([
  "cahier", "pdf", "quelle", "quellen", "spalten", "summeLauf4",
  "herkunft", "herkunftKampagne",
]);
/** Une ligne (`zeilen[]`) : jamais lus, ni par le tableau ni par le détail. */
export const ZEILE_WEG = Object.freeze([
  "kanal", "schluessel", "gesten", "rolle", "fremdesProfil", "fremdeProfile",
  "profileDeklariert", "profilGespielt", "profilBelegt", "zusicherungen",
  "selbstErklaert", "gegenCommit", "quelle", "schirm", "brauchtStaging", "ausgelassen",
]);
/** Une suite (`zeilen[].folgen[f].banc|ecran`) : jamais lus (l'écran lit stand, beweis, fehlt). */
export const FOLGE_ZELLE_WEG = Object.freeze(["grund", "tore", "n"]);
/** `quellenLauf4.banc|ecran` : l'écran lit dateien (sa longueur), unlesbar, nichtZuordenbar. */
export const QUELLE_WEG = Object.freeze(["ordner"]);

const ohne = (o, weg) => {
  if (!o || typeof o !== "object" || Array.isArray(o)) return o;
  const aus = {};
  for (const k of Object.keys(o)) if (!weg.includes(k)) aus[k] = o[k];
  return aus;
};

function quellenOhne(q) {
  if (!q || typeof q !== "object" || Array.isArray(q)) return q;
  const aus = {};
  for (const k of Object.keys(q)) aus[k] = ohne(q[k], QUELLE_WEG);
  return aus;
}

/** Le Gate Sweep tel que l'app le lit. Ne modifie pas son argument. */
export function gateProjektion(gate) {
  const aus = ohne(gate, GATE_WURZEL_WEG);
  if ("quellenLauf4" in aus) aus.quellenLauf4 = quellenOhne(aus.quellenLauf4);
  if (Array.isArray(aus.tore)) {
    aus.tore = aus.tore.map((t) => {
      const tor = ohne(t, GATE_TOR_WEG);
      if (tor && tor.kontrollen && typeof tor.kontrollen === "object") {
        const ks = {};
        for (const k of Object.keys(tor.kontrollen)) {
          const c = tor.kontrollen[k];
          if (!c || typeof c !== "object") { ks[k] = c; continue; }
          const z = { ...c };
          for (const sp of ["banc", "ecran"]) if (sp in z) z[sp] = ohne(z[sp], ZELLE_WEG);
          ks[k] = z;
        }
        tor.kontrollen = ks;
      }
      return tor;
    });
  }
  return aus;
}

/** La Seiten-Abdeckung telle que l'app la lit. Ne modifie pas son argument. */
export function abdeckungProjektion(abdeckung) {
  const aus = ohne(abdeckung, ABDECKUNG_WURZEL_WEG);
  if ("quellenLauf4" in aus) aus.quellenLauf4 = quellenOhne(aus.quellenLauf4);
  if (Array.isArray(aus.zeilen)) {
    aus.zeilen = aus.zeilen.map((z) => {
      const zeile = ohne(z, ZEILE_WEG);
      for (const sp of ["banc", "ecran"]) if (zeile && sp in zeile) zeile[sp] = ohne(zeile[sp], ZELLE_WEG);
      if (zeile && zeile.folgen && typeof zeile.folgen === "object") {
        const fs = {};
        for (const f of Object.keys(zeile.folgen)) {
          const fo = zeile.folgen[f];
          if (!fo || typeof fo !== "object") { fs[f] = fo; continue; }
          const n = { ...fo };
          for (const sp of ["banc", "ecran"]) if (sp in n) n[sp] = ohne(n[sp], FOLGE_ZELLE_WEG);
          fs[f] = n;
        }
        zeile.folgen = fs;
      }
      return zeile;
    });
  }
  return aus;
}

const ZIELE = [
  [/[\\/]src[\\/]diagnose[\\/]gate-sweep\.json$/, gateProjektion],
  [/[\\/]src[\\/]diagnose[\\/]seiten-abdeckung\.json$/, abdeckungProjektion],
];

/** La projection d'un id de module, ou null s'il n'est pas l'un des deux registres. */
export function projektionFuer(id) {
  const rein = String(id || "").split("?")[0];
  const z = ZIELE.find(([re]) => re.test(rein));
  return z ? z[1] : null;
}

/**
 * Le plugin du BUILD : il réécrit le texte JSON des deux registres avant que
 * le greffon JSON de Vite ne le transforme en module (enforce: "pre"). Le
 * module reste du JSON : même forme de morceau, mêmes exports.
 */
export function registerProjektionPlugin() {
  return {
    name: "josan-register-projektion",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      const p = projektionFuer(id);
      if (!p) return null;
      return { code: JSON.stringify(p(JSON.parse(code))), map: null };
    },
  };
}
