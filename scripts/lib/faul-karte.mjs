// ============================================================
//  LENTEUR 06.11 · RELECTURE T3 B-1bis — LA CARTE DES FICHIERS DES ÉCRANS FAUL.
//  src/lib/faulVorladen.js précharge par fetch() (jamais import() : un import
//  tombé émet vite:preloadError → rechargement dur qui efface les caches).
//  fetch() a besoin des URL des chunks, connues seulement au build : ce plugin
//  lit FAUL_ZIELE dans faulVorladen.js, trouve le chunk qui CONTIENT chaque
//  module (un écran aussi importé statiquement ailleurs vit dans un chunk
//  partagé), ajoute ses imports statiques (fermeture) et leurs CSS, et écrit la
//  liste à la place du marqueur `__JOSAN_FAUL_URLS__`. Un écran introuvable ou
//  un marqueur absent = build en erreur (jamais une liste vide en silence).
//  Banc : src/__tests__/lenteur-0611/l1b-faul-vorladen.test.js
// ============================================================
import fs from "node:fs";

export const MARQUEUR = "__JOSAN_FAUL_URLS__";
export const MARQUEUR_MA = "__JOSAN_FAUL_URLS_MA__";   // 11.11.2026 · PR-ma-l-03 : la liste du Mitarbeiter (FAUL_ZIELE_MA)
const norm = (id) => String(id).split("\\").join("/");

/** Les chemins (sous src/) de FAUL_ZIELE, lus dans le texte du module. */
export function zieleAus(text) {
  const bloc = /export const FAUL_ZIELE = Object\.freeze\(\[([\s\S]*?)\]\);/.exec(String(text));
  return bloc ? [...bloc[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
}
/** PR-ma-l-03 : les chemins de FAUL_ZIELE_MA (sous-liste du MA). */
export function zieleMaAus(text) {
  const bloc = /export const FAUL_ZIELE_MA = Object\.freeze\(\[([\s\S]*?)\]\);/.exec(String(text));
  return bloc ? [...bloc[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
}

/** Pur : depuis les chunks ({ fileName, moduleIds, imports, viteMetadata }) et les cibles, la liste d'URL. */
export function faulUrlsAus(chunks, ziele, base = "/") {
  const parDatei = new Map(chunks.map((c) => [c.fileName, c]));
  const urls = []; const vu = new Set();
  const plus = (f) => { if (vu.has(f)) return; vu.add(f); urls.push(base + f); };
  const fermer = (f) => {
    const c = parDatei.get(f); if (!c || vu.has(f)) return;
    plus(f);
    for (const css of (c.viteMetadata && c.viteMetadata.importedCss) || []) plus(css);
    for (const i of c.imports || []) fermer(i);
  };
  const fehlt = [];
  for (const z of ziele) {
    const c = chunks.find((k) => (k.moduleIds || []).some((id) => norm(id).endsWith("/src/" + z)));
    if (c) fermer(c.fileName); else fehlt.push(z);
  }
  return { urls, fehlt };
}

export function faulKarte({ quelle = new URL("../../src/lib/faulVorladen.js", import.meta.url) } = {}) {
  return {
    name: "lenteur-faul-karte",
    apply: "build",
    generateBundle(opts, bundle) {
      const text = fs.readFileSync(quelle, "utf8");
      const ziele = zieleAus(text); const zieleMa = zieleMaAus(text);
      if (ziele.length === 0) this.error("faul-karte : FAUL_ZIELE introuvable dans faulVorladen.js");
      if (zieleMa.length === 0) this.error("faul-karte : FAUL_ZIELE_MA introuvable dans faulVorladen.js");
      if (zieleMa.some((z) => !ziele.includes(z))) this.error("faul-karte : FAUL_ZIELE_MA doit être une sous-liste de FAUL_ZIELE");
      const chunks = Object.values(bundle).filter((c) => c.type === "chunk");
      const { urls, fehlt } = faulUrlsAus(chunks, ziele, "/");
      if (fehlt.length) this.error("faul-karte : écran sans chunk : " + fehlt.join(", "));
      const traeger = chunks.filter((c) => c.code.includes(MARQUEUR));
      if (traeger.length !== 1) this.error(`faul-karte : marqueur trouvé dans ${traeger.length} chunk(s), 1 attendu`);
      const lit = JSON.stringify(JSON.stringify(urls));
      traeger[0].code = traeger[0].code.replace(/(["'`])__JOSAN_FAUL_URLS__\1/g, lit);
      const ma = faulUrlsAus(chunks, zieleMa, "/");
      const traegerMa = chunks.filter((c) => c.code.includes(MARQUEUR_MA));
      if (traegerMa.length > 1) this.error(`faul-karte : marqueur MA trouvé dans ${traegerMa.length} chunk(s), 1 au plus`);
      if (traegerMa.length) traegerMa[0].code = traegerMa[0].code.replace(/(["'`])__JOSAN_FAUL_URLS_MA__\1/g, JSON.stringify(JSON.stringify(ma.urls)));
    },
  };
}
