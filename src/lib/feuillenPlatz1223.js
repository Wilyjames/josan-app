// MA-1 · 24.12.2026 — LA PLACE DE LA FEUILLE DE L'APP. Les feuilles du Mitarbeiter (geteilt-ma, geteilt-ma-spaet) passent APRÈS elle : à force égale,
// la dernière gagne. Sans perf:ma_leicht_1223 elles arrivent toujours après, à la demande. Avec lui, l'assistant, le moteur ou le bureau les tirent plus
// tôt : Material montrait 13 px au lieu de 12, Team 14 px de marge en trop à l'ordinateur. L'ordre se tient donc ici, d'où qu'elles viennent. N'importe rien.
export const NACH_DER_APP = /\/geteilt-ma(?:-spaet)?-[\w-]{8}\.css$/;
export const kommtNachher = (n) => !!n && n.nodeName === "LINK" && n.rel === "stylesheet" && NACH_DER_APP.test(n.href || "");
/** Pose `el` dans <head> : à la fin, ou devant la première de ces feuilles si l'une est déjà là. */
export function appStilStellen(kopf, el) {
  const vor = Array.from(kopf.children || []).find(kommtNachher);
  return vor ? kopf.insertBefore(el, vor) : kopf.appendChild(el);
}
