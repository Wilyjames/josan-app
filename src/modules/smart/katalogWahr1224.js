// ============================================================
//  « Was kann ich dich fragen? » — LE CATALOGUE DIT LA MÊME CHOSE QUE WILY (S1, 24.12.2026).
//
//  L'écran jugeait chaque phrase sur le menu seul : il promettait « Kopiere eine Woche » au Material (Wily refuse : le plan
//  n'est pas à lui) et grisait « Was ist überfällig? » pour neuf profils à qui Wily répond. Ici le jugement est celui de la
//  réponse elle-même : `darfFrage` pour une question, la porte du geste (`ordreDarf`) pour un ordre. Aucun droit n'est
//  changé : l'écran cesse seulement de dire autre chose. Appelé sous josan:zwilling_eins_1223 ; AUS : l'écran d'hier.
//  Les deux morceaux sont ceux que Wily charge de toute façon à la première phrase.
// ============================================================
import { ART, MA_PROFIL } from "../../lib/smart/katalog.js";
import { DROLE_LABEL, DARF_RECHTE_AENDERN } from "../../lib/roles.js"; import { kurzAtmen } from "../../lib/leerlauf.js";

/** Ces gestes jugent leur droit en lisant ; leur règle est la même, demandée ici d'avance. */
const eigene = async () => {
  const [{ radarRecht }, { rechtOderStandard }] = await Promise.all([import("./radarRepository.js"), import("../../lib/rechteSpeicher.js")]);
  return { "qm-a3": radarRecht, "sys-a2": (d) => DARF_RECHTE_AENDERN.includes(d), "sys-a3": (d) => rechtOderStandard("sonder.werksreset", d, ["master"]) };
};
/** @returns {Promise<{ darf(e, profil): boolean, profile(e): string[] }>} */
export async function katalogWahrLaden() {
  const [{ fragenTuerLaden }, { ordreDarf }, nur] = await Promise.all([import("../../lib/assistent/wissen/fragen/tuer.js"), import("../assistent/handelnBuero.js"), eigene()]);
  const tuer = await fragenTuerLaden();
  /** `menu` : ce que le menu disait, pour ce que personne ici ne juge. */
  const darf = (e, p, menu) => {
    if (e.domaene === MA_PROFIL) return menu; if (p === MA_PROFIL) return false;
    if (e.art === ART.FRAGE) return tuer.darfFrage(e.id, { drole: p });
    const w = ordreDarf(e.satz, { drole: p }); return w === null ? menu : w && (!nur[e.id] || nur[e.id](p));
  };
  const profile = (e, menu = []) => (e.domaene === MA_PROFIL ? [MA_PROFIL] : Object.keys(DROLE_LABEL).sort().filter((p) => darf(e, p, menu.includes(p))));
  /** Z2 26.12 : dasselbe Urteil für die ganze Liste, Satz für Satz, und dazwischen gehört die Seite dem Menschen (am Telefon stand sie 2 s still). `zeilen` : [Satz, was das Menü sagt, Profile des Menüs]. */
  const urteilen = async (zeilen, p) => { const ja = [], nein = []; for (const [e, menu, wer] of zeilen) { if (darf(e, p, menu)) ja.push(e); else nein.push({ ...e, profile: profile(e, wer) }); await kurzAtmen(); } return { erlaubt: ja, gesperrt: nein }; };
  return { darf, profile, urteilen };
}
