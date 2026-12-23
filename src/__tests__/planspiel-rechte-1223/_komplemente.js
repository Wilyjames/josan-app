// ============================================================
//  RECHTE-1223 (23.12.2026, clé planspiel:rechte_1223, AUS) — LA LISTE FERMÉE de ses ajouts dans NetzCockpit.jsx, que d'autres bancs figent à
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
