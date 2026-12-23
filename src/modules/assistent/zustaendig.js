// ============================================================
//  JOSAN · LA RELANCE VA AU RESPONSABLE (PLAN-SMART-1112 §5, étape JA6).
//
//  But (plan) : « lire la matrice `zustaendigkeitLesen` pour savoir à qui va
//  une relance ou un relais ; « niemand zuständig » est dit comme un manque ».
//
//  La matrice des responsabilités (`lib/zustaendigkeit.js`) nomme, par
//  processus du système qualité, QUI décide, qui exécute, qui contrôle. Elle
//  n'avait aucun lecteur. Ici, un relais (refus de droit → « Soll ich
//  fragen? ») est rattaché au PROCESSUS de la vue demandée, et la matrice dit
//  la personne qui en répond :
//   - « führt aus » d'abord (c'est elle qui fait), sinon « entscheidet » ;
//   - personne de nommé, ou aucun processus pour cette vue → « niemand
//     zuständig » est DIT, comme un manque de la matrice, jamais deviné.
//
//  CE QUI NE CHANGE PAS. Le relais part toujours par la même porte (`sende`,
//  après le oui) vers le profil qui porte la vue : la matrice nomme une
//  PERSONNE (`personId`, `name`), pas un compte, et l'app ne devine pas un
//  compte à partir d'un nom. La personne responsable voyage dans le message
//  (`zustaendig`) et s'affiche des deux côtés.
//
//  INTERRUPTEUR `josan.zustaendig` (AUS par défaut) : AUS, `mitZustaendig`
//  rend le relais TEL QUEL (même référence).
// ============================================================
import { zustaendigkeitLesen, PROZESS_TEXT, ROLLEN_TEXT } from "../../lib/zustaendigkeit.js";
import { JOSAN_SCHALTER, josanSchalterAn } from "./josanSchalter.js";
import { fragenAn } from "../../lib/assistent/wissen/fragen/schalter.js";

/** La vue demandée → le processus du système qualité qui la porte. Une vue
 *  absente n'a pas de processus : c'est un manque, il se dit. */
export const ANSICHT_PROZESS = Object.freeze({
  plan: "planung",
  ln: "nachweis",
  durchfuehrung: "nachweis",
  abweichungen: "nichtkonformitaet",
  qmcockpit: "nichtkonformitaet",
  lohn: "abrechnung",
  lohnmonat: "abrechnung",
  loehne: "abrechnung",
  bestaetigungen: "freigabe",
  dokumentation: "kontrolle",
  auditmappe: "audit",
});

/** Les textes (clés de traduction, sans nom ni chiffre). */
export const ZUSTAENDIG_TEXT = Object.freeze({
  laut_matrix: "Zuständig laut Matrix",
  niemand: "Niemand zuständig",
  niemand_grund: "In der Zuständigkeitsmatrix ist für diesen Vorgang niemand benannt.",
  ohne_prozess: "Diese Ansicht gehört zu keinem Prozess der Zuständigkeitsmatrix.",
});

/** L'ordre de lecture des rôles : qui fait, puis qui décide. */
const REIHENFOLGE = Object.freeze(["fuehrtAus", "entscheidet"]);

/**
 *  QUI RÉPOND DE CETTE VUE, selon la matrice.
 *  @returns `{ prozess, prozessText, person: {personId, name, rolle, rolleText} | null,
 *             niemand: boolean, grund }` — jamais `null` : un manque se rend.
 */
export function zustaendigFuer({ ansicht = null, matrixRoh = null } = {}) {
  const prozess = ANSICHT_PROZESS[String(ansicht || "")] || null;
  if (!prozess) {
    return { prozess: null, prozessText: null, person: null, niemand: true, grund: ZUSTAENDIG_TEXT.ohne_prozess };
  }
  const matrix = zustaendigkeitLesen(matrixRoh);
  const rollen = (matrix[prozess] && matrix[prozess].rollen) || {};
  for (const r of REIHENFOLGE) {
    const slot = rollen[r];
    if (slot && (slot.name || slot.personId)) {
      return { prozess, prozessText: PROZESS_TEXT[prozess], niemand: false, grund: null,
        person: { personId: slot.personId || null, name: slot.name || slot.personId, rolle: r, rolleText: ROLLEN_TEXT[r] } };
    }
  }
  return { prozess, prozessText: PROZESS_TEXT[prozess], person: null, niemand: true, grund: ZUSTAENDIG_TEXT.niemand_grund };
}

/** Le relais de l'écran, avec sa personne responsable. AUS → même référence. */
export function mitZustaendig(vorschlag, { ansicht = null, matrixRoh = null } = {}) {
  if (!vorschlag || !josanSchalterAn(JOSAN_SCHALTER.ZUSTAENDIG)) return vorschlag;
  const z = zustaendigFuer({ ansicht, matrixRoh });
  if (z.niemand && fragenAn()) return vorschlag;   // S1-FRAGEN : « Niemand zuständig » juste au-dessus de « Zuständig: Verwaltung … » se contredisait
  const zustaendig = z.person
    ? { prozess: z.prozess, personId: z.person.personId, name: z.person.name, rolle: z.person.rolle }
    : { prozess: z.prozess, niemand: true, grund: z.grund };
  return {
    ...vorschlag,
    zustaendig: z,
    meldung: vorschlag.meldung ? { ...vorschlag.meldung, zustaendig } : vorschlag.meldung,
  };
}

/** La ligne d'écran : « Zuständig laut Matrix: Name (Führt aus · Planung) »
 *  ou « Niemand zuständig: … ». `t` traduit les clés. */
export function zustaendigZeile(z, t = (x) => x) {
  if (!z) return null;
  if (z.person) {
    return `${t(ZUSTAENDIG_TEXT.laut_matrix)}: ${z.person.name} (${t(z.person.rolleText)} · ${t(z.prozessText)})`;
  }
  return `${t(ZUSTAENDIG_TEXT.niemand)}${z.prozessText ? ` (${t(z.prozessText)})` : ""}: ${t(z.grund)}`;
}
