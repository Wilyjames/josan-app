// ============================================================
//  SIM5 · O6 — LES MOIS QUE LA COLONNE DU PLAN FAIT CHANGER.
//
//  POURQUOI UN FICHIER, ET PAS TROIS LIGNES DANS LA PORTE.
//  `src/modules/unterkunft/repository.js` est cité PAR NUMÉRO DE LIGNE par
//  les artefacts du LAUF 4 — 373 lignes distinctes, 1 751 citations : on y
//  REMPLACE, on n'y insère jamais. Le calcul vit donc ici, la porte ne
//  gagne pas une ligne, et le banc peut l'éprouver seul. Même partage que
//  `planFreigabe.js` / `entscheidung.js`.
//
//  CE QUE CE FICHIER NE FAIT PAS. Il ne lit aucun Abschluss, n'interroge
//  aucun magasin, ne refuse rien. Il répond à UNE question : quels mois
//  voient leur contenu changer si l'on pose (ou retire) ce jour-là ce
//  logement pour cet homme. Le refus reste où il a toujours été, dans
//  `monatSperrePruefen`, seule autorité du verrou.
//
//  LA RÈGLE EST CELLE DE LA MAISON, PAS UNE AUTRE. `belegungPatchen`
//  (repository.js l.445, train 4 du 18.10.2026) l'énonce : « les mois
//  CHANGÉS se demandent au verrou — l'ancienne borne comme la nouvelle ».
//  Des BORNES, pas des étendues. On la suit au mot : pour chaque séjour que
//  le geste déplace, le mois de ses anciennes bornes et celui des nouvelles.
//
//  LIMITE CONNUE, ET DITE PLUTÔT QUE CACHÉE. Un séjour 25.09 → 10.12
//  raccourci au 27.09 fait aussi changer OCTOBRE et NOVEMBRE, que la règle
//  des bornes ne regarde pas. C'est vrai de `belegungPatchen` depuis le
//  train 4 : la convention de la maison est celle des bornes. Rendre CETTE
//  porte plus stricte que sa voisine créerait deux vocabulaires pour un
//  seul fait — exactement ce que la maison se reproche ailleurs
//  (`logic.js:belegverlustErlaubt`). La question « bornes ou étendues »
//  porte sur une vingtaine d'appels : elle est ROUTÉE, pas tranchée ici.
//
//  Toutes les autorités sont empruntées : `deckt` et `tagVorher`
//  (./logic.js), `gleicherName` (lib/format.js), `berlinTagPlus`
//  (lib/dates.js) — aucune seconde autorité de mot.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { berlinTagPlus } from "../../lib/dates.js";
import { deckt, tagVorher } from "./logic.js";

const TAG_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Le mois d'une date, ou rien. Une date absente n'est pas un mois : une
 *  borne ouverte (`bis` vide) n'a rien à demander au verrou. */
const monatVon = (x) => {
  const t = clean(x).slice(0, 10);
  return TAG_RE.test(t) ? t.slice(0, 7) : null;
};

const setze = (menge, ...daten) => {
  for (const d of daten) { const m = monatVon(d); if (m) menge.add(m); }
};

/** Les mois dont le contenu change si `tagSetzen` pose (ou vide) ce jour-là.
 *  PUR : aucune lecture de magasin, aucun refus — la liste des mois, triée.
 *
 *  @param {object} p
 *  @param {Array}  p.liste         les logements, tels que `liste()` les rend
 *  @param {string} p.maId          l'identifiant de l'homme, s'il en a un
 *  @param {string} p.name          son nom, sinon (même autorité que la porte)
 *  @param {string} p.datum         le jour touché
 *  @param {string|null} p.unterkunftId  le logement choisi ; vide = auszug
 */
export function tagSetzenMonate({ liste = [], maId = null, name = "",
  datum = "", unterkunftId = null } = {}) {
  const tag = clean(datum).slice(0, 10);
  if (!TAG_RE.test(tag)) return [];
  // La MÊME reconnaissance de la tête que `tagSetzen` et `belegen` (n°319) :
  // `maId` quand les deux l'ont, sinon le nom normalisé.
  const wer = (b) => !!b && ((maId && b.maId === maId) || (!!clean(name) && gleicherName(b.name, name)));
  const monate = new Set();
  for (const u of Array.isArray(liste) ? liste : []) {
    if (!u) continue;
    const belegungen = Array.isArray(u.belegungen) ? u.belegungen : [];
    if (u.id !== unterkunftId) {
      // Les AUTRES maisons : la journée s'en va. Le séjour d'un seul jour
      // disparaît (ses deux bornes changent) ; celui qui commençait ce
      // jour-là repart au lendemain ; les autres sont bornés à la veille.
      for (const b of belegungen) {
        if (!wer(b) || !deckt(b, tag)) continue;
        setze(monate, b.von, b.bis);
        if (clean(b.von).slice(0, 10) === tag) {
          if (clean(b.bis).slice(0, 10) === tag) continue;
          setze(monate, berlinTagPlus(tag, 1));
        } else {
          setze(monate, tagVorher(tag));
        }
      }
    } else if (!belegungen.some((b) => wer(b) && deckt(b, tag))) {
      // La maison CIBLE : une journée NAÎT. Un loyer qui apparaît dans un
      // mois arrêté le fausse autant qu'un loyer qui en part.
      setze(monate, tag);
    }
  }
  return [...monate].sort();
}
