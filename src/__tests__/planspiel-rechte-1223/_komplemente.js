// ============================================================
//  RECHTE-1223 (23.12.2026, clé planspiel:rechte_1223, AUS) — LA LISTE FERMÉE de ses ajouts dans NetzCockpit.jsx et steuerung.js, que d'autres bancs figent à
//  l'octet. Paires exactes [aujourd'hui, avant], chacune trouvée EXACTEMENT une fois. Aucune ligne ajoutée ni retirée. Clé AUS : tiefZu() rend null.
//  Composée dans c2-parcours-1222/_komplemente.js.
// ============================================================
const PAUSE = "{an.steuerung === true && laufendAn && !pauseFragtAn()", WEITER = "{an.steuerung === true && (status === \"test\" || status === \"pausiert\") ? ", SATZ = "tiefZu() ? <NurAnsehen klasse=\"tb-hinweis\" /> : ";
export const RECHTE_COCKPIT = Object.freeze([
  Object.freeze([" import { tiefZu } from \"../../../lib/planspielRecht1223.js\"; import NurAnsehen from \"../../zwillingRegler/NurAnsehen.jsx\";", ""]),
  Object.freeze([`weiter={<>${PAUSE} && !tiefZu()`, `weiter={<>${PAUSE}`]),
  Object.freeze([`          ${PAUSE} && !tiefZu()`, `          ${PAUSE}`]),
  Object.freeze([` : null}${WEITER}${SATZ}`, ` : null}${WEITER}`]),
  Object.freeze([`          ${WEITER}${SATZ}`, `          ${WEITER}`]),
]);
// steuerung.js (Planspiel, onglet « Einstellen »), figé par trois bancs. Clé AUS : simulierenDarf rend ce qu'on lui donne, nurAnsehen aussi.
export const RECHTE_STEUERUNG = Object.freeze([
  Object.freeze([' import { NUR_ANSEHEN, nurAnsehen, planspielRechteAn, simulierenDarf } from "../../../../lib/planspielRechtPult1223.js";', ""]),
  Object.freeze(["  if (planspielRechteAn()) return NUR_ANSEHEN; if (!LEITUNG", "  if (!LEITUNG"]),
  Object.freeze(["!warum || simulierenDarf(LEITUNG.includes(profil) && !(g.rechte && Array.isArray(g.rechte.profile) && !g.rechte.profile.includes(profil)));", "!warum || (LEITUNG.includes(profil) && !(g.rechte && Array.isArray(g.rechte.profile) && !g.rechte.profile.includes(profil)));"]),
  Object.freeze(["satz: zeile.warum || nurAnsehen(TEXT.nurLesen)", "satz: zeile.warum || TEXT.nurLesen"]),
]);
/** steuerung.js sans ces quatre ajouts ; chacun doit s'y trouver exactement une fois, sinon une erreur. */
export function ohneRechteSteuerung(text) {
  return RECHTE_STEUERUNG.reduce((t, [heute, vorher]) => { if (t.split(heute).length !== 2) throw new Error(`RECHTE-1223, attendu une fois : ${heute.slice(0, 60)}`); return t.replace(heute, () => vorher); }, text);
}
