// Copie exacte de src/__tests__/c2-vsk-1219/_paieAttrappe.js (I150k, 6868796b28), partagée par I150q (fristen-echt-1219, echt-r-serie-1219).
// C2-VSK (I150k) · l'attrappe d'un module de paie (voir ./_ohnePaie.js) : un espace de noms dont CHAQUE export est une
// fonction qui lève à l'appel (« banc : appel de paie »). Le fichier de paie n'est jamais ouvert ; rien n'est calculé.
//  Seule exception : la POSE d'un lecteur au chargement de l'app (`lohnEntscheideQuelle(schalterAn)`, `…QuelleSetzen(fn)` dans
//  data/backendFlag.js) — un nom de pose (…Quelle, …Setzen, …Leser) appelé avec des fonctions seulement : ne fait rien, rend
//  undefined (la paie reçoit un lecteur qu'elle n'utilisera jamais ; aucun calcul). Tout autre appel lève.
export const POSE = /(Quelle|Setzen|setzen|Leser|LeserSetzen)$/;
export const POSEN = [];   // relevé des poses acceptées (le banc ohne-paie les liste)
export function attrappe(pfad) {
  const ruf = (name) => Object.freeze(function paieAttrappe(...a) {
    if (POSE.test(String(name)) && a.length > 0 && a.every((x) => typeof x === "function" || x == null)) { POSEN.push(`${pfad} · ${String(name)}`); return undefined; }
    throw new Error(`banc : appel de paie refusé (${pfad} · ${String(name)})`);
  });
  const cache = new Map();
  return new Proxy({ __esModule: true }, {
    get: (t, k) => {
      if (k === "__esModule") return true;
      if (typeof k === "symbol" || k === "then") return undefined;
      if (!cache.has(k)) cache.set(k, ruf(k));
      return cache.get(k);
    },
    has: (t, k) => typeof k === "string" && k !== "then",
  });
}
