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
import { schalterAn } from "../../data/backendFlag.js";   // B4 (14.11) : datencenter:fakt_ohne_ids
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

// ============================================================
//  14.11.2026 · TRAIN 42 · B4 (preuves-k3-t3:207) — L'EMPREINTE D'UN REPORT NE
//  PORTE PLUS LES IDS.
//
//  Le report vit dans la table PARTAGÉE `datencenter_zurueckstellungen`, que
//  lit tout appareil ayant la vue du Datencenter. Son champ `fakt` portait
//  `[a.id, a.wurzeln, a.werte]` EN CLAIR : les identifiants pseudonymes des
//  pièces et des personnes, et leurs valeurs, dans une ligne que l'on n'a pas
//  besoin du droit de LECTURE pour lire.
//
//  Or `fakt` ne sert qu'à une question : « le fait a-t-il bougé depuis le
//  report ? » Une empreinte y répond sans rien porter.
//
//  CE QUE L'EMPREINTE N'EST PAS : un chiffrement, ni un secret. Elle ne se LIT
//  pas, mais qui tient déjà un id candidat peut le tester. Pour aller plus
//  loin il faudrait une empreinte à clé, côté serveur — donc du SQL, hors de
//  ce couloir (à demander à M4 si le propriétaire le veut).
//
//  LES REPORTS DÉJÀ POSÉS tiennent : une empreinte de l'ancienne forme se
//  compare à l'ancienne forme (`ausgeblendet` regarde la forme). Changer de
//  format ne réveille pas toutes les anomalies rangées.
// ============================================================

/** L'interrupteur de B4 (carte `read_from`, valeur « an »). AUS au 42. */
export const FAKT_OHNE_IDS_SCHALTER = "datencenter:fakt_ohne_ids";

/** L'ANCIENNE forme : le fait en clair. Gardée pour relire les reports déjà
 *  posés — elle n'est plus écrite dès que l'interrupteur est allumé. */
export function faktRoh(a) {
  return JSON.stringify([a && a.id, a && a.wurzeln, a && a.werte]);
}

//  FNV-1a sur 32 bits, quatre fois, avec quatre départs différents : 128 bits
//  en tout, de quoi ne pas se croiser par hasard. Même patron que
//  `lib/dokument/unterwegs-sync.js` : une empreinte de COMPARAISON, jamais une
//  preuve.
const DEPARTS = [0x811c9dc5, 0x01000193, 0x7fffffff, 0x9e3779b9];
const fnv1a = (s, depart) => {
  let h = depart >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, "0");
};

/** La NOUVELLE forme : « h1: » et 128 bits d'empreinte, rien de lisible. */
export function faktEmpreinte(a) {
  const roh = faktRoh(a);
  return "h1:" + DEPARTS.map((d, i) => fnv1a(i % 2 ? roh + "|" + i : i + "|" + roh, d)).join("");
}

/** L'empreinte du fait au moment du report : la même anomalie avec les mêmes
 *  pièces et les mêmes valeurs. Un fait nouveau la change. `an` vient de
 *  l'interrupteur : éteint, l'ancienne forme, mot pour mot. */
export function faktVon(a, an = schalterAn(FAKT_OHNE_IDS_SCHALTER)) {
  return an ? faktEmpreinte(a) : faktRoh(a);
}

/** Cette anomalie est-elle encore rangée aujourd'hui ? (`heute` : AAAA-MM-JJ)
 *  L'empreinte rangée est comparée DANS SA FORME : ancienne avec ancienne,
 *  nouvelle avec nouvelle. */
export function ausgeblendet(report, a, heute) {
  if (!report) return false;
  const gelegt = report.fakt == null ? null : String(report.fakt);
  const jetzt = gelegt && gelegt.startsWith("h1:") ? faktEmpreinte(a) : faktRoh(a);
  return !wiedervorlage({ bis: report.bis, fakt: report.fakt }, { heute, faktJetzt: jetzt }).zurueck;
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
