// L'ordre de la collection : d'abord ceux qui exécutent, puis ceux qui pilotent.
import mitarbeiter from "./p-mitarbeiter.mjs";
import sakra from "./p-sakra.mjs";
import einsatzleiter from "./p-einsatzleiter.mjs";
import kraftstoff from "./p-kraftstoff.mjs";
import fuhrpark from "./p-fuhrpark.mjs";
import material from "./p-material.mjs";
import lnb from "./p-lnb.mjs";
import verwaltung from "./p-verwaltung.mjs";
import lohn from "./p-lohn.mjs";
import statistiker from "./p-statistiker.mjs";
import projektmanager from "./p-projektmanager.mjs";
import teamleiter from "./p-teamleiter.mjs";
import chefin from "./p-geschaeftsfuehrung.mjs";
import master from "./p-administrator.mjs";

export const PROFILE = [
  mitarbeiter, sakra, einsatzleiter, kraftstoff, fuhrpark, material, lnb,
  verwaltung, lohn, statistiker, projektmanager, teamleiter, chefin, master,
];
