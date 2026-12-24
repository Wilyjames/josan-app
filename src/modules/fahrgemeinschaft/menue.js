// ============================================================
//  02.10.2026 · CONCEPT SMART v1, §5 ET §6 — LA SOURCE `fahrtNachPlanaenderung`.
//
//  Wortlaut 268, 290 et 340 ; exécuté sur la Wortlaut 368. Le §5 du concept concret donne une ligne du
//  compas à chaque rôle, et celle de la Fahrgemeinschaft dit : « Place et point
//  de rendez-vous à réexaminer après le remplacement ». Aucune règle de la file
//  ne le disait : le résumé du matin écrivait même, pour ce profil, « keine
//  Regel meldet sie ».
//
//  CE FICHIER NE JUGE RIEN. Le verdict « cette personne n est plus au plan de
//  ce chantier ce jour-là » a déjà UNE autorité, `fgAktualitaet` (logic.js), et
//  la cascade d annulation lit la même chose par `nochGeplantNamen`. Ce que la
//  maison n avait pas, c est le CHEMIN de ce verdict vers la file : il ne
//  tombait qu à l ouverture de l écran des propositions, et un remplacement
//  fait ailleurs ne le réveillait jamais. Ici il est relu à chaque rendu de la
//  coque, sans rien écrire.
//
//  SEULS LES DEUX MOTIFS DU PLAN. `fgAktualitaet` juge aussi le véhicule et le
//  permis quand on les lui donne. On ne les lui donne pas : ce sont les faits
//  du Fuhrpark, qui a ses écrans, et les mêler ici ferait deux tâches pour un
//  seul manque le jour où le Fuhrpark aura sa règle.
//
//  LA PLACE LIBÉRÉE A UN CANDIDAT. Quand quelqu un a quitté le covoiturage,
//  ceux qui sont au plan du même chantier le même jour sans aucune place sont
//  nommés : c est le remplaçant, presque toujours, et c est le geste que le
//  concept attend. On les NOMME, on ne les assied pas.
//
//  `undefined` TANT QUE RIEN N EST LU, JAMAIS UNE LISTE VIDE. Sans semaine,
//  sans Einsätze ou sans covoiturages, une liste vide dirait « tout colle au
//  plan », et ce faux s afficherait en vert. Un Einsatz dont le jour ne se
//  dérive pas rend aussi `undefined` s il n y a aucun cas : on ne sait pas.
//
//  Aucune donnée personnelle dans ce fichier.
// ============================================================
import { clean } from "../../lib/format.js";
import { berlinTag, dayDate } from "../../lib/dates.js";
import { niemandVorOrt } from "../../lib/woche.js"; import { wocheAbHeute } from "../../lib/wocheAbHeute1224.js";
import { fgAktualitaet, fgNichtDabei } from "./logic.js";

// ------------------------------------------------------------
//  BUGS-947 · 16.10.2026 — LE JOUR D UN EINSATZ EST CELUI DE BERLIN.
//
//  `lib/dates.js#isoDay` lit `getFullYear`/`getMonth`/`getDate`, donc
//  l horloge DU POSTE. Un jour du plan est stocke a minuit UTC : a l ouest de
//  Greenwich il se relit comme la VEILLE. Mesure, sous
//  TZ=America/Los_Angeles : `isoDay(dayDate("2026-08-10T00:00:00.000Z", 0))`
//  rend « 2026-08-09 », donc AUCUN Einsatz du lundi ne correspondait plus au
//  jour demande — `planVorschlaege` rendait zero suggestion, et trois clauses
//  de `erkennung.test.js` (plus une de n°477) tombaient sur la base intacte.
//
//  La racine vit dans `lib/dates.js`, hors du perimetre de ce lot : elle est
//  routee a la coordination (un seul mot y suffit — `isoDay` doit rendre
//  `berlinTag(d)`, que le meme fichier exporte deja). En attendant, CE module
//  nomme son fuseau : etalon n°252, l entreprise decide, pas le navigateur.
// ------------------------------------------------------------

/** Les statuts d un covoiturage qui roule encore, ou qui devait rouler. */
export const FG_LEBENDE_STATUS = Object.freeze(["Bestätigt", "Problem"]);
/** Les deux motifs de `fgAktualitaet` qui viennent du PLAN. */
export const FG_PLAN_MOTIFS = Object.freeze(["fahrer_ausgefallen", "passagier_offen"]);

const norm = (s) => clean(s).toLowerCase();

/**
 *  Les covoiturages de la semaine ouverte qui ne collent plus au plan, NOMMÉS.
 *
 *  Un fait par covoiturage : ses personnes qui ne sont plus au plan de ce
 *  chantier ce jour-là, et ceux qui y sont sans aucune place.
 */
export function fahrtNachPlanaenderungListe({ week, einsaetze, fahrgemeinschaften, heute } = {}) {
  if (!week || !Array.isArray(einsaetze) || !Array.isArray(fahrgemeinschaften)) return undefined;

  // Le jour d un Einsatz se DÉRIVE du lundi et de son index (il ne porte pas
  // de date) : le défaut de `abwesenheitOffen`, que ce lecteur ne refait pas.
  const jeTag = new Map();
  let unklar = 0;
  for (const e of einsaetze) {
    if (!e || !clean(e.name)) continue;
    const tag = dayDate(week.monday, e.tag);
    if (!tag) { unklar += 1; continue; }
    const datum = berlinTag(tag);
    if (!jeTag.has(datum)) jeTag.set(datum, []);
    jeTag.get(datum).push({ name: clean(e.name), maId: clean(e.maId), baustelle: clean(e.baustelle), status: e.status });
  }
  const ab = wocheAbHeute(week.monday, heute), tage = new Set([...jeTag.keys()].filter((t) => t >= ab));   // 24.12.2026 : un trajet passé ne se répare plus

  const faelle = [];
  for (const fg of fahrgemeinschaften) {
    if (!fg || !FG_LEBENDE_STATUS.includes(fg.status) || !tage.has(fg.datum)) continue;
    const eintraege = jeTag.get(fg.datum) || [];
    // `fgAktualitaet` ne juge qu un covoiturage confirmé : un « Problem » est
    // un covoiturage confirmé dont on a déjà vu un manque, et on veut savoir
    // s il manque encore.
    const probleme = fgAktualitaet({ ...fg, status: "Bestätigt" }, { eintraege })
      .filter((p) => FG_PLAN_MOTIFS.includes(p.typ));
    if (!probleme.length) continue;
    const da = new Set(eintraege.filter((x) => !niemandVorOrt(x.status)
      && (!x.baustelle || norm(x.baustelle) === norm(fg.baustelle))).map((x) => norm(x.name)));
    const weg = [fg.fahrer, ...(fg.mitfahrer || [])]
      .filter((p) => p && clean(p.name) && !da.has(norm(p.name)))
      .map((p) => clean(p.name));
    // 12.10.2026 · n°477 — cette lecture était ÉCRITE ICI, et nulle part
    // ailleurs : la carte de l'équipage ne pouvait donc pas dire qu'il manque
    // quelqu'un. Elle vit maintenant dans `logic.js` (`fgNichtDabei`), qui est
    // aussi l'autorité de la carte. Même semantique, à la lettre : la Baustelle
    // doit correspondre, et un homme organisé ailleurs n'est pas sans place.
    const ohnePlatz = fgNichtDabei(fg, { eintraege, fahrgemeinschaften });
    // BUGS-947 S133-3 — UN CAS SANS PERSONNE N EST PAS UN CAS. `fgAktualitaet`
    // emet le MEME `passagier_offen` pour un depassement de capacite
    // (regle 8) que pour un passager qui n est plus planifie. Le motif est
    // dans `FG_PLAN_MOTIFS`, donc un depassement ouvrait un cas « Fahrt nach
    // Planänderung » alors que TOUT LE MONDE est encore planifie : `weg` vide,
    // `ohnePlatz` vide, et une phrase « Nicht mehr eingeplant: » qui ne nomme
    // personne. La capacite se juge ailleurs ; ici, sans nom, il n y a rien a
    // dire a l homme.
    if (!weg.length && !ohnePlatz.length) continue;
    const baustelle = clean(fg.baustelle);
    faelle.push({
      id: `fahrt_nach_planaenderung_${clean(fg.id) || `${norm(baustelle)}|${fg.datum}`}`,
      // Le chantier une fois, par son champ : le compas dédoublonne les noms
      // et le jour arrive par `tag` (clause 311, « deux fois le même nom »).
      name: baustelle, baustelle, tag: fg.datum,
      person: weg.join(", "),
      // Deux états, deux phrases (`textJeStand`) : une voiture sans conducteur
      // ne roule pas, une place libérée attend seulement quelqu un.
      stand: probleme.some((p) => p.typ === "fahrer_ausgefallen") ? "fahrer_weg" : "platz_frei",
      weg, ohnePlatz: [...new Set(ohnePlatz)],
      treffpunkt: clean(fg.treffpunkt) || clean(fg.unterkunftName) || "",
      grund: ohnePlatz.length
        ? `Nicht mehr eingeplant: ${weg.join(", ")} · ohne Platz eingeplant: ${[...new Set(ohnePlatz)].join(", ")}`
        : `Nicht mehr eingeplant: ${weg.join(", ")}`,
    });
  }

  if (faelle.length) return faelle;
  return unklar > 0 ? undefined : [];
}
