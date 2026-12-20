// ============================================================
//  Banc seulement (rouges-1202). rolldown 1.1.x garde certains modules chargés par import("…") dans un morceau à part,
//  même avec codeSplitting: false : un bundle IIFE refuse alors de se construire (« UMD and IIFE are not supported for
//  code-splitting builds »). Cause : deux import() qui cassent une boucle dans l'app (azkAuszahlungRegel → stammdatenRueckleser,
//  ketten/lnPapier/erfahrung → dokument/ablage) ; rolldown ne sait pas les remettre dans le fichier unique.
//  Ce greffon change, pour la scène de banc SEULEMENT et pour CES deux cibles par défaut, import("littéral") en import
//  statique d'espace de noms rendu par Promise.resolve : un seul fichier, même API pour l'appelant. Tout hisser casse la
//  scène (le client de production serait évalué) : on reste étroit. import.meta.env.VITE_* (vide dans un IIFE de banc)
//  se lit comme un objet vide au lieu de planter — la valeur reste « absente », comme avant.
//  Rien du code de l'app ne change ; vite build n'utilise pas ce greffon.
// ============================================================
export const dynStatisch = (nur = /stammdatenRueckleser|dokument\/ablage/) => ({
  name: "dyn-statisch",
  transform(code, id) {
    if (id.includes("node_modules") || id.startsWith("\0")) return null;
    let n = 0;
    const vorher = code;
    code = code.replace(/\bimport\.meta\.env\b(?!\.(DEV|PROD|MODE)\b)/g, "({})");
    const kopf = [];
    const aus = code.replace(/\bimport\(\s*(["'])([^"']+)\1\s*\)/g, (m, q, spec) => {
      if (/\?(url|worker)(&|$)/.test(spec) || (nur && !nur.test(spec))) return m;
      const v = `__dynStatisch${n++}`;
      kopf.push(`import * as ${v} from ${JSON.stringify(spec)};`);
      return `Promise.resolve(${v})`;
    });
    if (!n) return code === vorher ? null : { code, map: null };
    return { code: kopf.join("\n") + "\n" + aus, map: null };
  },
});
