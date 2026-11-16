// ============================================================
//  R3.5.5 · EXT-27 · P18 (Audit 26.10, 28.10.2026) — DIE CSS-KOMMENTARE
//  BLEIBEN IM DEPOT, NICHT IM PAKET.
//  Gemessen (src/styles.js @ 8b5fefa15, AST) : ≈ 579 KB Kommentare in den
//  CSS-Template-Strings (Audit : 578 147 o) — der Minifier lässt String-
//  Inhalt stehen ; `geteilt-*.js` lädt sie schon auf der Login-Maske. Die Kommentare sind Wortlaut-Belege und
//  bleiben in der Quelle (zeilenneutral) ; nur der BUILD nimmt sie heraus.
//  Per AST : nur VOLLSTÄNDIGE /* … */ innerhalb EINES Template-Teils ; ein
//  offener Kommentar über ein ${…} hinweg bleibt, wie er ist ; JS-Strings,
//  Regex und alles außerhalb von Template-Strings werden nie angefasst.
//  Banc : src/__tests__/r355-css-kommentare-build.test.js
//  06.11.2026 · r355-2 : le filtre du plugin (cssKommentareFilter, en bas) prend
//  src/styles/** à toute profondeur ; l'étape des blancs garde son périmètre.
// ============================================================
import { parseAst } from "vite";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const KOMMENTAR = /\/\*[\s\S]*?\*\//g;

function templateTeile(knoten, aus) {
  if (!knoten || typeof knoten !== "object") return aus;
  if (Array.isArray(knoten)) { for (const k of knoten) templateTeile(k, aus); return aus; }
  if (knoten.type === "TemplateElement") aus.push(knoten);
  for (const [k, v] of Object.entries(knoten)) if (k !== "parent" && v && typeof v === "object") templateTeile(v, aus);
  return aus;
}

/** → { code, entfernt } ; `entfernt` = entfernte Zeichen. */
export function cssKommentareEntfernen(code) {
  const teile = templateTeile(parseAst(code), []).sort((a, b) => b.start - a.start);
  let aus = code; let entfernt = 0;
  for (const t of teile) {
    const roh = code.slice(t.start, t.end);
    if (!roh.includes("/*")) continue;
    const neu = roh.replace(KOMMENTAR, "");
    // Ein offenes /* (Kommentar über ${…} hinweg) : der Teil bleibt. Ein übrig gebliebenes */ ist CSS-Text :
    // CSS-Kommentare schachteln nicht, der Browser schließt beim ERSTEN */ — genau wie dieser Ausdruck.
    if (neu.includes("/*")) continue;
    entfernt += roh.length - neu.length;
    aus = aus.slice(0, t.start) + neu + aus.slice(t.end);
  }
  return { code: aus, entfernt };
}

// R3.5.5 · EXT-27 · P18-Zusatz (Koordinator #20 6479380000) — DER LEERRAUM.
// Je Template-Teil, NACH den Kommentaren : jede Folge von Leerraum wird EIN
// Leerzeichen ; neben { } ; fällt es ganz weg. Nie angefasst : "…", '…',
// url(…) ; neben , : + > ~ ( ) bleibt der Leerraum (`a :hover`, calc(1px + 2px)).
// Ein Teil mit offenem Anführungszeichen oder url( bleibt, wie er ist. Die
// Ränder eines Teils (vor/nach ${…}) behalten ihr eines Leerzeichen.
const LEER = /\s/;
const WEG_NEBEN = new Set(["{", "}", ";"]);
export function cssLeerraumTeil(roh) {
  let aus = ""; let i = 0;
  while (i < roh.length) {
    const c = roh[i];
    if (c === '"' || c === "'") {
      let e = i + 1;
      while (e < roh.length && roh[e] !== c && roh[e] !== "\n") e += roh[e] === "\\" ? 2 : 1;
      if (e >= roh.length || roh[e] !== c) return roh;
      aus += roh.slice(i, e + 1); i = e + 1; continue;
    }
    if (/^url\(/i.test(roh.slice(i, i + 4))) {
      const e = roh.indexOf(")", i);
      if (e < 0) return roh;
      aus += roh.slice(i, e + 1); i = e + 1; continue;
    }
    if (LEER.test(c)) {
      let e = i; while (e < roh.length && LEER.test(roh[e])) e++;
      const vor = aus[aus.length - 1]; const nach = roh[e];
      const rand = i === 0 || e >= roh.length;
      if (rand || !(WEG_NEBEN.has(vor) || WEG_NEBEN.has(nach))) aus += " ";
      i = e; continue;
    }
    aus += c; i++;
  }
  return aus;
}

/** → { code, entfernt } : der Leerraum aller Template-Teile (nach `cssKommentareEntfernen`). */
export function cssLeerraumKuerzen(code) {
  const teile = templateTeile(parseAst(code), []).sort((a, b) => b.start - a.start);
  let aus = code; let entfernt = 0;
  for (const t of teile) {
    const roh = code.slice(t.start, t.end);
    if (roh.includes("/*") || roh.includes("\\")) continue;   // ein offener Kommentar, ein Escape : der Teil bleibt
    const neu = cssLeerraumTeil(roh);
    if (neu === roh) continue;
    entfernt += roh.length - neu.length;
    aus = aus.slice(0, t.start) + neu + aus.slice(t.end);
  }
  return { code: aus, entfernt };
}

// 06.11.2026 · r355-2 (décision du coordinateur, 00:08 UTC) — LE FILTRE DU PLUGIN, SOUS SA SEULE FORME.
// Mesuré sur la prod (ca85b48a4, stil-DMY4Xo0K.js) : l'ancien motif /\/src\/styles(\.js|\/[^/]+\.js)$/
// ne prenait que src/styles.js et les fichiers posés directement dans src/styles ; les 19 fichiers du
// sous-dossier refonte/ (branché par qualitaet.js) n'étaient jamais nettoyés : 188 commentaires CSS servis.
// Le filtre est désormais exporté ; le plugin ci-dessous et le banc r355 emploient le même.
//  · Il prend src/styles.js et tout fichier .js de src/styles, À TOUTE PROFONDEUR, et rien d'autre.
//  · Il ne regarde que sous la racine de CE dépôt (celle de ce fichier, scripts/lib → ../..) : un dépôt
//    cloné sous un dossier nommé …/src/styles/ ne fait pas transformer toute l'app ni node_modules.
//  · L'étape des blancs (P18-Zusatz) garde son périmètre d'origine, src/styles.js et les fichiers posés
//    directement dans src/styles : la CSS servie, commentaires retirés, reste identique octet pour
//    octet (point 4 de la décision). L'étendre à refonte/ changerait des blancs servis : autre décision.
const RACINE = (() => {
  const r = fileURLToPath(new URL("../../", import.meta.url));
  let echt = r;
  try { echt = fs.realpathSync(r); } catch { echt = r; }
  return echt.split("\\").join("/").replace(/\/$/, "");
})();

/** Le chemin d'un id de Vite sous la racine du dépôt (sans requête ?…, barres \ admises) ; null hors de la racine. */
function sousRacine(id) {
  const p = String(id).split("?")[0].split("\\").join("/");
  return p.startsWith(RACINE + "/") ? p.slice(RACINE.length + 1) : null;
}

/** LE filtre du plugin : src/styles.js et tout fichier .js de src/styles, à toute profondeur (refonte/ compris).
 *  `id` : l'identifiant de module que Vite passe à `transform` (chemin absolu). */
export function cssKommentareFilter(id) {
  const r = sousRacine(id);
  return r !== null && /^src\/styles(?:\.js|\/(?:[^/]+\/)*[^/]+\.js)$/.test(r);
}

/** Le périmètre de l'étape des blancs, inchangé depuis P18-Zusatz : src/styles.js et les seuls fichiers .js
 *  posés directement dans src/styles (pas les sous-dossiers). */
export function cssLeerraumFilter(id) {
  const r = sousRacine(id);
  return r !== null && /^src\/styles(?:\.js|\/[^/]+\.js)$/.test(r);
}

/** Vite : seulement au build. Le plugin ne prend que ce que prend `cssKommentareFilter` : il en retire les
 *  commentaires CSS ; puis, dans le seul périmètre de `cssLeerraumFilter`, les blancs (tablet.js … insérés par ${…}). */
export function cssKommentarePlugin() {
  return {
    name: "josan-css-kommentare",
    apply: "build",
    transform(code, id) {
      if (!cssKommentareFilter(id)) return null;
      const k = cssKommentareEntfernen(code);
      const l = cssLeerraumFilter(id) ? cssLeerraumKuerzen(k.code) : { code: k.code, entfernt: 0 };
      // 14.11.2026 · r355 ⑦(b) — « RIEN À FAIRE » SE MESURE SUR LES OCTETS, PAS SUR UN COMPTE.
      //  Le garde-fou lisait `k.entfernt + l.entfernt`, un nombre de caractères RETIRÉS.
      //  L'étape des blancs peut changer un octet SANS en retirer aucun : mesuré sur
      //  src/styles/team-kollision.js, le gabarit commence par « ` \n .teamapp » et le
      //  raccourcissement rend un ESPACE à la place du retour à la ligne — même
      //  longueur, donc `entfernt` à 0, donc transform rendait null et le build servait
      //  le retour à la ligne. Un fichier sur lequel le plugin n'a rien à dire se
      //  reconnaît à ce que sa sortie EST son entrée ; c'est ce qu'on compare.
      return l.code === code ? null : { code: l.code, map: null };
    },
  };
}
