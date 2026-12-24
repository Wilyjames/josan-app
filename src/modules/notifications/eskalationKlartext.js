// JUMEAU-2 (24.12.2026) — LA CLOCHE « Aufgabe eskaliert — keine Rückmeldung » NOMME LE MÉTIER, PAS SON CODE.
//  Le texte de l'escalade (notifications/ereignisse.js aufgabeEskalationNotifikationen, et sa jumelle au serveur
//  aufgabe_eskalation_fuehren, 20261130131000) porte `besitzerRolle` tel quel : « … — einsatzleiter hat seit über 24 Stunden nicht
//  reagiert », « lnb hat … », « qm hat … ». Le texte en base ne change PAS (un contenu changé ferait sonner de nouveau toutes les
//  escalades ouvertes, et l'écran et le serveur doivent écrire le même caractère) : seul ce que la cloche LIT est mis au propre,
//  à la sortie de notificationsRepository.list (table ou magasin, la même porte). Un autre type, un code inconnu, un texte d'une autre forme : rendu tel quel. PUR.
import { DROLE_LABEL } from "../../lib/roles.js";

const TYP = "aufgabe_eskaliert";
const FORM = / — ([a-z_]+) (hat seit über \d+ Stunden nicht reagiert)/;

export function eskalationKlartext(typ, text) {
  if (typ !== TYP || typeof text !== "string") return text;
  return text.replace(FORM, (alles, code, rest) => (Object.hasOwn(DROLE_LABEL, code) ? ` — ${DROLE_LABEL[code]} ${rest}` : alles));
}

/** Une cloche de la liste : la même si rien ne change, sinon une copie avec le texte au propre. */
export function eskalationZeile(n) {
  if (!n || n.typ !== TYP) return n;
  const t = eskalationKlartext(n.typ, n.text);
  return t === n.text ? n : { ...n, text: t };
}
