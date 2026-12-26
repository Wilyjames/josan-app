// ============================================================
//  26.12.2026 · LE CHEMIN D'UNE AFFAIRE SUR LA CARTE (JUMEAU-1 ; ZWILLING-LEITSTAND-1226.md, partie D ; clé zwilling:leitstand_1226). PUR : ni horloge, ni mémoire, ni écran.
//  Cause → qui est touché → suite. Ici : la cause et la suite, en noms de service. Qui est touché, seule la ville le sait : ce sont les chantiers des choses du dossier.
//   · ursache  le service où l'affaire prend naissance : une personne manque → « mitarbeiter » ; un compte ou un droit → « master » (l'administrateur) ; sinon le service à qui la chose appartient (loesen/vertrag.js#dienstVon, la même règle que les boutons)
//   · weiter   le service qui l'a DÉJÀ en main (dossier.liegtBei), sinon "" : la suite est alors la décision de la personne qui regarde. Jamais une supposition.
// ============================================================
import { URSACHEN, dienstVon } from "./loesen/vertrag.js";

const LEUTE = new Set(["person", "absage", "zusage", "abwesend"]), KONTO = new Set(["recht", "konto"]);
/** DOSSIER (dossier1225.js) → { ursache, weiter } | null : pas de dossier, ou une cause inconnue */
export function fallWeg(dossier) {
  const d = dossier || {}, art = String(d.art || ""); if (!Object.hasOwn(URSACHEN, art)) return null;
  const dinge = (Array.isArray(d.dinge) ? d.dinge : []).filter((x) => x && x.id && x.gewaehlt !== false);
  return { ursache: LEUTE.has(art) ? "mitarbeiter" : KONTO.has(art) ? "master" : dienstVon(art, dinge), weiter: String((d.liegtBei && d.liegtBei.dienst) || "") };
}
