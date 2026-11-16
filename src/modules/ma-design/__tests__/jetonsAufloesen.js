// 08.11.2026 · MA-DESIGN (digue wortlaut-444, A 14:28Z) — pour les bancs : les jetons de la coque lus en VALEURS.
// La coque n'écrit plus une valeur que la maison déclare déjà une fois (--rfp-<hex> sur :root, refonte/index.js) ni
// deux fois la même chez elle (--mx-team-abt-*-hell) : elle les lit par var(). Ce lecteur remplace chaque var() par la
// valeur DÉCLARÉE — et rougit si --rfp-<hex> n'est pas déclaré, ou pas avec cette valeur (le lien se vérifie, il ne se
// suppose pas).
import { REFONTE_CSS } from "../../../styles/refonte/index.js";

export function jetonsAufgeloest(tokCss) {
  const rfp = (h) => {
    const m = new RegExp(`--rfp-${h}:(#[0-9A-Fa-f]{6})`).exec(REFONTE_CSS);
    if (!m || m[1].toLowerCase() !== "#" + h) throw new Error(`--rfp-${h} n'est pas déclaré (ou pas à #${h}) dans REFONTE_CSS`);
    return m[1].toUpperCase();
  };
  let s = tokCss.replace(/var\(--rfp-([0-9a-f]{6})\)/g, (_, h) => rfp(h));
  s = s.replace(/var\((--mx-team-abt-[a-z]{2}-hell)\)/g, (_, n) => {
    const m = new RegExp(`${n}:(#[0-9A-Fa-f]{6})`).exec(tokCss);
    if (!m) throw new Error(`${n} n'est pas déclaré`);
    return m[1];
  });
  return s;
}
