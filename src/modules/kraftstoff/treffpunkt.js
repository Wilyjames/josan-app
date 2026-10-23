// ============================================================
//  KRAFTSTOFF, 3e REGLE DE WILFRID — LE TREFFPUNKT DU CHANTIER, PROPOSE.
//
//  « les adresses des chantier sont pour la plus par les adresse donner dans
//  le treffpunkt... dans le anfrage de carburant ca doit donner la possibilite
//  d ubernehmen le treffpunkt quand il s agit d un chantier » — « ca doit
//  proposer le treffpunkt qui est lier au chantier » (22.10, 23 h 45).
//
//  CE QUI MANQUAIT, MESURE : le mot « Treffpunkt » est ABSENT du module
//  kraftstoff. Il vit ailleurs — la bibliotheque lib/treffpunkt.js et le champ
//  `tp` d'une cellule de plan (woche.js, `leererTag`). La maison le connait ;
//  la Tankanfrage ne le connait pas. C'est un LIEN a faire, pas une donnee a
//  creer, et c'est pourquoi ce fichier ne contient aucun magasin.
//
//  LE PIEGE EST NOMME PAR LA MAISON (App.jsx:373) : « le Treffpunkt est un
//  champ LIBRE — parfois une adresse, parfois… ». dispoImport.js compte CENT
//  QUATRE-VINGT-DIX-NEUF cellules du genre « Treffpunkt: 07:00 ». Proposer le
//  `tp` tel quel remplirait une Tankanfrage avec UNE HEURE — et « jamais
//  impose en silence » serait devenu « impose, et faux ».
//
//  D'OU UNE LECTURE CONSERVATRICE. Elle rend une adresse SEULEMENT quand elle
//  en reconnait une ; sinon `null`, qui veut dire « rien a proposer » — et
//  l'ecran n'affiche alors AUCUN bouton. Un bouton absent est honnete ; un
//  bouton qui colle « 07:00 » dans une adresse apprend a ne plus lire les
//  propositions.
//
//  AUCUNE AUTORITE NEUVE (n°326) : le code postal vient de `plzVon`
//  (lib/geo.js), le decoupage du lien de `treffpunktTeile` (lib/treffpunkt.js),
//  et la reconnaissance d'un nom de chantier de `gleicherName` (lib/format.js).
//  Je n'ecris pas un second juge de PLZ a cote du leur.
//
//  ET CE FICHIER NE REND QUE DES FAITS. Le bouton « Treffpunkt ubernehmen »
//  est un ecran ; le champ reste modifiable ; rien n'est ecrit ici.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { treffpunktTeile } from "../../lib/treffpunkt.js";
import { plzVon } from "../../lib/geo.js";

/** Le motif du refus — ce que le banc relit, et ce que l'ecran peut dire au
 *  lieu de se taire. Un refus dit toujours pourquoi. */
export const TREFFPUNKT_GRUND = Object.freeze({
  zeit: "une heure, pas un lieu",
  ohneStrasse: "ni code postal ni rue avec numero — on ne devine pas",
  nurLink: "un lien de carte, pas un texte d adresse",
});

//  « 07:00 », « 7:00 », « 07.00 », « 07:00 Uhr », « 6:30 h » — les 199 cellules
//  de dispoImport. Ancree des deux cotes : « Gleis 7, 07:00 » n'est PAS une
//  heure nue, c'est un lieu AVEC une heure, et son adresse compte.
const ZEIT_RE = /^\d{1,2}\s*[:.]\s*\d{2}(\s*(uhr|h))?$/i;

//  UNE RUE AVEC SON NUMERO : au moins trois lettres, puis un chiffre quelque
//  part apres. « Rheinhafenstr. 4 » passe, « Herr Berger » non, « 07:00 » non
//  (aucune lettre). Volontairement grossier : ce juge doit se TROMPER DU BON
//  COTE — refuser une vraie adresse coute un bouton qui ne s'affiche pas,
//  accepter une heure coute une Tankanfrage fausse.
const STRASSE_RE = /[A-Za-zÀ-ÿ]{3,}[^\d]*\d/;

/** UN TREFFPUNKT LIBRE, JUGE. Rend `null` quand il n'y a rien du tout ;
 *  sinon `{ adresse, url, host, plz, grund }` ou `adresse` vaut `null` tant
 *  qu'on n'a pas reconnu un lieu — et `grund` dit alors pourquoi. */
export function treffpunktAdresse(tp) {
  const roh = clean(tp);
  if (!roh) return null;
  const { text, url, host } = treffpunktTeile(roh);
  const t = clean(text);
  const lien = url || null;
  if (!t)
    return lien ? { adresse: null, url: lien, host: host || "", plz: "",
      grund: TREFFPUNKT_GRUND.nurLink } : null;
  if (ZEIT_RE.test(t))
    return { adresse: null, url: lien, host: host || "", plz: "",
      grund: TREFFPUNKT_GRUND.zeit };
  const plz = plzVon(t);
  if (plz || STRASSE_RE.test(t))
    return { adresse: t, url: lien, host: host || "", plz, grund: "" };
  return { adresse: null, url: lien, host: host || "", plz: "",
    grund: TREFFPUNKT_GRUND.ohneStrasse };
}

/** LA PROPOSITION A L'ECRAN DE L'ANFRAGE (ordre de Wilfrid, 23.10, §0 bis
 *  point 7, A3) : « ca doit proposer le treffpunkt qui est lier au
 *  chantier », et « ubernehmen » reste un GESTE du Mitarbeiter, jamais un
 *  remplissage automatique. AUCUNE AUTORITE NEUVE : ceci appelle
 *  `treffpunktFuerBaustelle` ci-dessous, rien de plus — pas un second juge.
 *
 *  Rend `null` quand il n'y a RIEN A PROPOSER : pas de Treffpunkt lisible
 *  pour ce chantier, un desaccord entre deux Treffpunkte differents (on ne
 *  choisit pas a la place du demandeur), ou la Ziel-Adresse courante est
 *  DEJA ce Treffpunkt (rien de neuf). Sinon, rend `{ adresse, url, host,
 *  plz }`, pret pour un bouton « Treffpunkt ubernehmen ». */
export function treffpunktVorschlag({ baustelle = "", schichten = [], aktuelleAdresse = "" } = {}) {
  const r = treffpunktFuerBaustelle({ baustelle, eintraege: schichten });
  if (!r || !r.adresse) return null;
  if (clean(r.adresse) === clean(aktuelleAdresse)) return null;
  return r;
}

/** LE TREFFPUNKT LIE A UN CHANTIER, lu dans les cellules du plan.
 *
 *  « ca doit proposer le treffpunkt qui est lier au chantier » : on rassemble
 *  les `tp` LISIBLES des cellules de CE chantier.
 *
 *  ET ON N'IMPOSE PAS EN CAS DE DESACCORD. Deux adresses differentes pour un
 *  meme chantier sont un fait, pas une erreur (un chantier long demenage son
 *  point de rendez-vous) : `eindeutig: false`, `adresse: null`, et les
 *  candidats sont rendus — l'ecran DEMANDE au lieu de choisir a la place du
 *  demandeur. Choisir la premiere serait imposer en silence, ce que l'ordre
 *  refuse mot pour mot.
 *
 *  Rend `null` quand ce chantier n'a aucun Treffpunkt lisible : il n'y a
 *  alors rien a proposer, et rien a afficher. */
export function treffpunktFuerBaustelle({ baustelle = "", eintraege = [] } = {}) {
  const b = clean(baustelle);
  if (!b) return null;
  const gelesen = [];
  for (const e of eintraege || []) {
    if (!e || !gleicherName(e.baustelle, b)) continue;
    const r = treffpunktAdresse(e.tp);
    if (r && r.adresse) gelesen.push(r);
  }
  if (!gelesen.length) return null;
  const kandidaten = [...new Set(gelesen.map((x) => x.adresse))];
  const eindeutig = kandidaten.length === 1;
  const erste = gelesen[0];
  return {
    adresse: eindeutig ? kandidaten[0] : null,
    url: eindeutig ? erste.url : null,
    host: eindeutig ? erste.host : "",
    plz: eindeutig ? erste.plz : "",
    eindeutig,
    kandidaten,
    quelle: "wochenplan",
  };
}
