// ============================================================
//  S5 · 01.10.2026 — CE QUE L'AUDIT-PROBE REÇOIT, MIS EN FORME ICI.
//
//  POURQUOI CE FICHIER EXISTE. `probe.js` est pur et ne lit aucun magasin ;
//  l'écran, lui, a des magasins mais pas le droit d'écrire une règle métier.
//  Entre les deux il faut une couche qui TRADUIT, et elle doit être pure, sans
//  quoi la seule façon de la vérifier serait de monter un écran — et un banc
//  qui monte un écran pour juger une règle de validité est un banc qui ne juge
//  plus la règle.
//
//  LA LIGNE DES QUALIFICATIONS, et pourquoi elle ne se calcule pas ici. C'est
//  la ligne que la lettre de la Deutsche Bahn cite en premier, et la seule où
//  un manque engage la maison sur une personne nommée. Le jugement appartient
//  donc au registre des obligations (S1, `lib/pflichten/`) : `pflichtenFuer`
//  dit ce qui est EXIGÉ pour une fonction, `deckungVon` dit si c'est COUVERT à
//  une date, avec la dominance des sept résultats écrite une seule fois. Ce
//  fichier n'ajoute aucun jugement : il appelle, il traduit, il compte.
//
//  LA PÉRIODE VOYAGE TOUJOURS AVEC. Sans elle, le registre juge à l'instant
//  présent, et une pièce parfaitement valable le jour de la prestation
//  sortirait « non évalué » : un faux « non évalué » est aussi grave qu'un faux
//  vert, parce que c'est une ignorance posée sur un fait.
//
//  ET CE QU'ON NE SAIT PAS, ON NE LE CACHE PAS. La date de DÉPÔT d'un titre
//  n'est enregistrée nulle part dans la maison. On ne peut donc pas établir
//  qu'un titre était là le jour de l'affectation — et c'est exactement ce que
//  la lettre reproche. `spaetEingegangen` reste donc absent, la probe compte la
//  pièce comme « sans date d'entrée connue », et la ligne reste non évaluée
//  jusqu'au jour où la maison enregistrera ce jour-là.
// ============================================================
import { clean, slug } from "../format.js";
import { pflichtenFuer, deckungVon, DECKUNG, PFLICHT_ART } from "../pflichten/index.js";

/** LES TITRES D'UNE PERSONNE, dans la forme que `deckungVon` attend.
 *  `state:qualis` porte `{ maId, name, ablauf }` ; la couverture lit `titel`,
 *  `gueltigVon` et `gueltigBis`.
 *
 *  `null` quand la source n'est pas une liste — et c'est important : une source
 *  muette rend « non évalué », une liste vide rend « manquant », et les deux ne
 *  disent pas la même chose.
 *
 *  Le rattachement passe par `slug`, la fonction de la maison, celle que
 *  `qualifikationFuer` emploie déjà : une seconde règle écrite à la main
 *  divergerait au premier nom accentué. */
export function nachweiseAusQualis(qualis, name) {
  if (!Array.isArray(qualis)) return null;
  const id = slug(name);
  if (!id) return [];
  return qualis
    .filter((q) => q && slug(q.maId) === id)
    .map((q) => ({ titel: clean(q.name), gueltigVon: null, gueltigBis: clean(q.ablauf) || null }));
}

/**
 *  LES QUALIFICATIONS DU PÉRIMÈTRE, pour la ligne ③ de l'Audit-Probe.
 *
 *  @param team      `[{ name, funktion }]` — l'équipe du chantier.
 *  @param qualis    `state:qualis`, ou `null` quand il n'a pas été lu.
 *  @param zeitraum  `{ von, bis }` en jours ISO. OBLIGATOIRE pour juger à la
 *                   date des prestations ; sans lui on rend `null`, c'est-à-dire
 *                   « pas évalué », plutôt qu'un jugement pris au mauvais jour.
 *  @param jetzt     l'instant de référence, passé par l'appelant.
 *
 *  Rend la liste que `auditProbe` attend sous `quellen.qualifikationen`, ou
 *  `null` quand rien ne peut être évalué.
 */
export function qualifikationenFuerProbe({ team = null, qualis = null, zeitraum = null, jetzt = null } = {}) {
  if (!Array.isArray(team)) return null;
  if (!zeitraum || !zeitraum.von) return null;
  const moment = jetzt instanceof Date && !Number.isNaN(jetzt.getTime()) ? jetzt : new Date();
  const aus = [];
  for (const p of team) {
    const name = clean(p && p.name);
    if (!name) continue;
    const r = pflichtenFuer({
      objekt: { art: "person", id: name, name },
      taetigkeit: { funktion: clean(p && p.funktion) },
      zeitraum,
      quellen: { qualis },
      arten: [PFLICHT_ART.QUALIFIKATION],
      jetzt: moment,
    });
    // Aucune famille n'a répondu : on ne sait rien de cette personne, et on le
    // dit plutôt que de la compter comme en règle.
    if (!r.gemessen || !Array.isArray(r.pflichten)) {
      aus.push({ personId: name, dokumentId: null });
      continue;
    }
    // Aucune obligation de titre pour cette fonction : il n'y a rien à
    // couvrir, donc rien à montrer comme manque. C'est un FAIT, pas une
    // ignorance — le registre le dit par une limite, pas par une obligation.
    if (!r.pflichten.length) continue;
    for (const pflicht of r.pflichten) {
      const d = deckungVon(pflicht, nachweiseAusQualis(qualis, name));
      aus.push({
        personId: name,
        dokumentId: pflicht.id,
        // Les sept résultats du §5 se ramènent aux trois états de la probe, et
        // la réduction est écrite ICI, une seule fois : couvert est couvert ;
        // échu, pas encore valable et manquant sont des manques CONNUS ; tout
        // le reste (à vérifier, refusé, non évalué) reste un inconnu.
        gueltigAmTag: d.ergebnis === DECKUNG.GEDECKT ? true
          : (d.ergebnis === DECKUNG.ABGELAUFEN || d.ergebnis === DECKUNG.FEHLT ? false : null),
        deckung: d.ergebnis,
      });
    }
  }
  return aus;
}
