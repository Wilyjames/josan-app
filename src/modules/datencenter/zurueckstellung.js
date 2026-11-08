// ============================================================
//  K3/fn-datencenter : REPORTER UNE AUFFÄLLIGKEIT (`wiedervorlage`).
//
//  « Un report ne revient qu'à sa date ou sur un fait nouveau » (aktionsplan.js).
//  Le report est une commodité DE CET APPAREIL (comme un filtre mémorisé) : il
//  ne touche ni le registre ni les données des autres, donc il ne passe par
//  aucune porte et ne se trace pas. Ce que le report ne fait jamais : il ne
//  ferme rien — la veille continue de trouver l'anomalie, on ne l'a que
//  rangée. Le stockage du navigateur peut manquer : alors rien n'est rangé.
// ============================================================
import { wiedervorlage } from "../../lib/dokument/aktionsplan.js";
import { verlaufAkteur } from "../../lib/verlauf.js";

export const ZURUECK_KEY = "josan.datencenter.zurueckgestellt";
/** K3 t4 (relecture K3-t3) : la clé est SUIVIE DU PROFIL de la session —
 *  deux profils sur le même appareil ne se masquent pas leurs Auffälligkeiten.
 *  Le préfixe `josan.datencenter.` (sammler) couvre cette forme. */
export function zurueckKey() {
  const a = verlaufAkteur();
  const p = a && a.drole ? String(a.drole).trim().replace(/[^\w-]/g, "_") : "";
  return `${ZURUECK_KEY}.${p || "ohne-profil"}`;
}

/** L'empreinte du fait au moment du report : la même anomalie avec les mêmes
 *  pièces et les mêmes valeurs. Un fait nouveau la change. */
export function faktVon(a) {
  return JSON.stringify([a && a.id, a && a.wurzeln, a && a.werte]);
}

/** Cette anomalie est-elle encore rangée aujourd'hui ? (`heute` : AAAA-MM-JJ) */
export function ausgeblendet(report, a, heute) {
  if (!report) return false;
  return !wiedervorlage({ bis: report.bis, fakt: report.fakt }, { heute, faktJetzt: faktVon(a) }).zurueck;
}

// t5 (relecture K3-t4) : les reports posés AVANT la clé par profil vivent sous
// l'ancienne clé, sans profil. Lecture DOUBLE : la clé du profil, puis l'ancienne
// tant que ce profil ne l'a pas reprise. La première écriture (un clic) range le
// tout sous la clé du profil avec la marque `ALT_UEBERNOMMEN` ; dès lors,
// l'ancienne n'est plus lue pour ce profil. L'ancienne clé n'est JAMAIS écrite
// ni effacée : un autre profil du même appareil la lit encore.
const ALT_UEBERNOMMEN = "__altUebernommen";
const lies = (k) => {
  const o = JSON.parse(localStorage.getItem(k) || "{}");
  return o && typeof o === "object" && !Array.isArray(o) ? o : {};
};
export function zurueckLesen() {
  try {
    const neu = lies(zurueckKey());
    const { [ALT_UEBERNOMMEN]: uebernommen, ...rest } = neu;
    if (uebernommen) return rest;
    let alt = {};
    try { alt = lies(ZURUECK_KEY); } catch { alt = {}; }
    return { ...alt, ...rest };
  } catch { return {}; }
}
export function zurueckSchreiben(o) {
  try { localStorage.setItem(zurueckKey(), JSON.stringify({ ...o, [ALT_UEBERNOMMEN]: true })); return true; } catch { return false; }
}
