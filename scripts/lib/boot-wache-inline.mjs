// ============================================================
//  PR-off-l-04 · 12.11.2026 (M2.t-urgent, décision M2 14:30Z, forme (b') au build)
//  La garde des 12 s (public/boot-wache.js) manquait hors ligne juste après la
//  1re visite : index.html la cite par son nom non haché, la coquille du SW (KERN,
//  public/sw.js) ne la porte pas, et R24⑧ interdit tout .js dans KERN → 504.
//  Au BUILD seulement, ce plugin met le script DANS dist/index.html (que KERN
//  porte). Le dépôt ne change pas : index.html cite toujours /boot-wache.js
//  (k4-ma-spinner-netz), public/boot-wache.js reste la seule source (et sert en dev).
//  La CSP n'accepte un script inline que par son empreinte : le build S'ARRÊTE si
//  le sha256 du script n'est pas dans le script-src de public/_headers.
//  Banc : src/__tests__/off-l-04-inline/boot-wache-inline.test.js
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";

export const BALISE = '<script async src="/boot-wache.js"></script>';

/** L'empreinte CSP d'un script inline : 'sha256-<base64>' sur le texte exact entre les balises. */
export const empreinte = (code) => `'sha256-${crypto.createHash("sha256").update(String(code), "utf8").digest("base64")}'`;

/** Les sources de script-src lues dans public/_headers (toutes les lignes Content-Security-Policy). */
export function scriptSrcAus(headers) {
  const out = [];
  for (const m of String(headers).matchAll(/Content-Security-Policy:[^\n]*?script-src ([^;\n]*)/g)) out.push(...m[1].trim().split(/\s+/));
  return out;
}

/** Pur : remplace la balise par le script inline ; refuse ce qui casserait la page. */
export function inlineHtml(html, code) {
  const n = String(html).split(BALISE).length - 1;
  if (n !== 1) throw new Error(`boot-wache-inline : la balise ${BALISE} doit apparaître une fois dans index.html (trouvée ${n})`);
  if (/<\/script/i.test(code)) throw new Error("boot-wache-inline : le script contient « </script » : inline impossible");
  return String(html).replace(BALISE, () => `<script>${code}</script>`);
}

/** Pur : vérifie l'empreinte puis rend le HTML inline (lève une erreur sinon). */
export function bootWacheHtml(html, code, headers) {
  const e = empreinte(code);
  if (!scriptSrcAus(headers).includes(e)) {
    throw new Error(`boot-wache-inline : l'empreinte ${e} de public/boot-wache.js manque dans le script-src de public/_headers — l'ajouter (et retirer l'ancienne)`);
  }
  return inlineHtml(html, code);
}

export function bootWacheInline({
  quelle = new URL("../../public/boot-wache.js", import.meta.url),
  headers = new URL("../../public/_headers", import.meta.url),
} = {}) {
  return {
    name: "boot-wache-inline",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: (html) => bootWacheHtml(html, fs.readFileSync(quelle, "utf8"), fs.readFileSync(headers, "utf8")),
    },
  };
}
