// K7 · S3 (24.12, audit du serveur) — ce que l'app envoie à la page de la ville y est peint en HTML : un nom ou un texte écrit
// par une personne ne doit pas y devenir une balise. Seul ce qui ouvrirait une balise (« <x », « </ », « <! ») ou sortirait
// d'un attribut est remplacé par un signe qui se lit pareil ; tout autre texte, accents et apostrophes compris, passe tel quel,
// et un objet sans rien à changer reste LE MÊME objet.
// Les « <Funktion> », « <Name> » des catalogues de la ville sont des places à remplir, pas des balises : laissées telles quelles.
export const BALISE = /<(?=(?:a|abbr|animate|area|audio|b|base|body|br|button|canvas|details|dialog|div|em|embed|font|form|frame|frameset|h[1-6]|head|hr|html|i|iframe|image|img|input|label|li|link|map|marquee|math|menu|meta|meter|object|ol|option|p|picture|portal|pre|progress|script|section|select|set|slot|small|source|span|strong|style|sub|summary|sup|svg|table|tbody|td|template|textarea|tfoot|th|thead|title|tr|track|u|ul|use|video)(?![\p{L}\p{N}_-])|[\/!?]|[A-Za-z][\w:-]*[^<>]{0,300}?[\s/"']on[a-z]+\s*=)/giu;
export const SORTIE = /"(?=\s*\/?>|[^"<>]{0,80}[\s/"']on[a-z]+\s*=)/g;

// Même réponse que `search`, sans le prix : dans un bloc de 2 Mo, SORTIE relit 80 signes après CHAQUE guillemet (50 ms au téléphone lent, à chaque lecture).
// Elle ne peut trouver que là où il y a « "> » ou un « on…= » : sans l'un des deux, inutile de la lancer. BALISE commence toujours par « < ».
const ZU = /"\s*\/?>/, ON = /[\s/"']on[a-z]+\s*=/;
export const hatBalise = (s) => s.includes("<") && s.search(BALISE) >= 0;
export const hatSortie = (s) => ((s.includes(">") && ZU.test(s)) || (s.includes("=") && ON.test(s))) && s.search(SORTIE) >= 0;

// Un bloc peut arriver en TEXTE JSON : on l'ouvre et on le referme, sans quoi un guillemet remplacé le casserait.
const text = (s) => {
  if (!hatBalise(s) && !hatSortie(s)) return s;
  if (s[0] === "{" || s[0] === "[") {
    let j; try { j = JSON.parse(s); } catch { j = undefined; }
    if (j !== undefined) { const h = harmlos(j); return h === j ? s : JSON.stringify(h); }
  }
  return s.replace(SORTIE, "”").replace(BALISE, "‹");
};

export function harmlos(v, gesehen = new Map()) {
  if (typeof v === "string") return text(v);
  if (!v || typeof v !== "object") return v;
  const eben = Array.isArray(v) || v instanceof Map || v instanceof Set || Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null;
  if (!eben) return v;
  if (gesehen.has(v)) return gesehen.get(v);
  gesehen.set(v, v);
  let anders = false;
  const h = (x) => { const y = harmlos(x, gesehen); if (y !== x) anders = true; return y; };
  const neu = Array.isArray(v) ? v.map(h)
    : v instanceof Map ? new Map([...v].map(([k, x]) => [h(k), h(x)]))
    : v instanceof Set ? new Set([...v].map(h))
    : Object.fromEntries(Object.entries(v).map(([k, x]) => [h(k), h(x)]));
  const aus = anders ? neu : v;
  gesehen.set(v, aus);
  return aus;
}
