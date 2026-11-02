// ============================================================
//  06.09.2026 (nuit) · S03 — KONF2 · « DIE GLOCKE NANNTE EINE HALBE ZAHL ».
//
//  D'OÙ VIENT CE MODULE. La confirmation KONF2 de S03 est revenue ROUGE sur
//  ses deux lignes lisibles : la cloche « Schicht geändert » qui doit nommer
//  l'ancienne ET la nouvelle heure, et la ligne de Verlauf `schicht_geaendert`
//  qui doit porter `vorher` / `nachher`. Le mesureur a joué le geste pour de
//  vrai — clic dans le champ, Ctrl+A, frappe de « 14:00-22:00 », Tab — et a
//  relevé, quatre passages de suite : « 0 ligne .vlf-e retournée par cette
//  recherche ». Il a lu le code et conclu à la précondition (`meldeAenderung`
//  sort si personne n'a confirmé). C'était vrai, et ce n'était pas tout.
//
//  LES DEUX DÉFAUTS, MESURÉS À LA LECTURE DU CHEMIN COMPLET :
//
//  ① LE JOURNAL MOURAIT AVEC LA CLOCHE. `meldeAenderung` (App.jsx) commençait
//     par `if(!betroffen.length)return;` — la règle du 18.07 « pas de spam en
//     planification initiale », qui décide À QUI ON SONNE. Sous ce même
//     `return` vivait le `logEreignis` du Verlauf. Résultat : changer l'heure
//     d'une Schicht que personne n'a encore confirmée ne laissait AUCUNE
//     TRACE. n°158 (« kein Akt ohne Spur ») et la décision 38 du 06.09
//     (« Trace oui, motif facultatif ») ne connaissent pas cette exception :
//     l'heure décide de la paie, elle se trace qu'il y ait ou non quelqu'un à
//     prévenir. La même garde (`aendNotifiziert`, une cloche par Schicht et
//     par session) bâillonnait en plus TOUT changement suivant : deuxième
//     correction de la même journée = zéro ligne, alors que c'est justement
//     l'enchaînement des corrections qu'on relit trois semaines plus tard.
//
//  ② LA VALEUR D'AVANT ÉTAIT CELLE DE LA LETTRE PRÉCÉDENTE. Le champ Uhrzeit
//     est un `StabilesFeld` branché en `onChange` : il émet à CHAQUE FRAPPE
//     (n°423, et le commentaire de `setTitle` le dit mot pour mot). `setDay`
//     appelait donc `meldeAenderung({alt, neu})` au PREMIER caractère : après
//     un Ctrl+A, la valeur du champ vaut « 1 ». La cloche promise par le
//     correctif — « Uhrzeit: 06:00-16:00 → 13:00-23:00 » — aurait donc
//     annoncé « Uhrzeit: 06:00-16:00 → 1 », et le Verlauf aurait écrit
//     `nachher: "1"`. La dédup fermait ensuite la porte : les neuf frappes
//     suivantes ne corrigeaient jamais le mensonge. Le banc du correctif
//     précédent ne pouvait pas le voir : il montait `schichtAenderungNotif`
//     avec un `{alt, neu}` propre, jamais l'appelant qui le fabrique.
//
//  POURQUOI UN MODULE, ET PAS TROIS LIGNES DANS App.jsx. C'est la leçon déjà
//  écrite par `baustellenName.js` (S18, même nuit) : une promesse enfermée
//  dans un composant de 10 000 lignes n'a pour preuve que « code lu », et la
//  confirmation KONF2 refuse — à juste titre — de compter « code lu » pour
//  vert. La DÉCISION sort donc ici, où un banc la joue frappe par frappe ;
//  l'écran ne garde que le branchement (focus, blur).
//
//  MÊME GARDIEN À DEUX TEMPS que le nom de la Baustelle : mémoire au focus,
//  fait au blur, un fait par pose. La différence tient en un mot — le nom
//  n'a qu'une case par Kasten, l'heure en a une par jour ET par champ : la
//  mémoire est donc une Map à clef, pas une case unique.
// ============================================================

/** Bords mangés, jamais `null` — même contrat que `clean` (lib/format.js). */
const rein = (x) => String(x == null ? "" : x).trim();

/** Les champs du Kasten dont le changement fait sonner et se tracer : l'heure
 *  (qui décide de la paie) et le point de rendez-vous (qui décide d'où l'homme
 *  doit être, et de quel trajet la Fahrgemeinschaft calcule). Écrits ici pour
 *  que l'écran et le banc lisent la même liste. */
export const ZEIT_FELDER = Object.freeze(["uhrzeit", "tp"]);

/** LE FAIT, ou rien.
 *
 *  Un fait, c'est un champ NOMMÉ dont la valeur a réellement bougé. Trois
 *  refus, chacun avec sa raison :
 *   ① sans nom de champ, il n'y a rien à dire (« Zeit/Ort/Datum » — les trois
 *      mots sous lesquels l'ancienne cloche cachait qu'elle ne savait pas) ;
 *   ② `alt === neu` n'est pas un acte : retaper la même heure, ou ajouter une
 *      espace puis la reprendre, ne doit pas encombrer une fenêtre de journal
 *      bornée à 500 entrées (décision 42) ;
 *   ③ une valeur vidée EST un fait (« 06:00-16:00 → — ») : une Schicht sans
 *      heure compte zéro heure à la paie, c'est le contraire d'un non-acte.
 */
export function zeitAenderungsFakt({ feld, alt, neu } = {}) {
  const f = rein(feld);
  if (!f) return null;                       // ①
  const a = rein(alt);
  const n = rein(neu);
  if (a === n) return null;                  // ②
  return { feld: f, alt: a, neu: n };        // ③ n peut être ""
}

/** LE GARDIEN À DEUX TEMPS — la valeur d'avant est celle d'avant LA FRAPPE.
 *
 *  `fokus(schluessel, wert)` retient la valeur au moment où la main entre
 *  dans le champ ; `blur(schluessel, wert, feld)` rend le fait à annoncer, ou
 *  `null`. Entre les deux, les dix `onChange` de « 14:00-22:00 » passent par
 *  `setDay` et écrivent la semaine, comme avant — mais ne sonnent plus.
 *
 *  Trois refus délibérés, hérités de `namensWaechter` et pour les mêmes
 *  raisons :
 *   ① un blur SANS focus mémorisé ne rend rien — un blur programmatique, ou
 *      un rendu qui repasse, n'est pas une main et n'a rien à annoncer ;
 *   ② la clef désigne UNE case (semaine, bloc, jour, champ) : le blur d'un
 *      autre jour ne consomme pas la mémoire de celui-ci — plusieurs champs
 *      peuvent être en vol, l'écran en montre sept par ligne ;
 *   ③ la mémoire est DÉPENSÉE au premier blur : un second blur d'affilée rend
 *      `null`, sinon un simple aller-retour de focus rejouerait le fait.
 */
export function zeitWaechter() {
  const merk = new Map();
  return {
    fokus(schluessel, wert) {
      merk.set(String(schluessel), rein(wert));
    },
    blur(schluessel, wert, feld) {
      const k = String(schluessel);
      if (!merk.has(k)) return null;         // ① et ②
      const alt = merk.get(k);
      merk.delete(k);                        // ③ dépensée
      return zeitAenderungsFakt({ feld, alt, neu: wert });
    },
    /** Pour le banc et pour un démontage d'écran : la mémoire se rend. */
    vergessen() { merk.clear(); },
    /** Lisible par le banc : combien de champs sont en vol. */
    get offen() { return merk.size; },
  };
}

/** QUI SONNE, QUI SE TRACE — les deux décisions, séparées pour de bon.
 *
 *  LA CLOCHE garde ses deux gardes d'origine, mot pour mot (Wortlaut 18.07) :
 *  elle ne part que vers des gens qui avaient DÉJÀ confirmé (« pas de spam en
 *  planification initiale ») et une seule fois par Schicht et par session.
 *
 *  LE JOURNAL, lui, ne dépend plus d'elles : un fait nommé se trace toujours,
 *  et chaque fait suivant se trace encore. C'est exactement le défaut ① —
 *  l'audit se taisait sur une heure changée tant que personne n'avait
 *  confirmé, c'est-à-dire précisément pendant la planification, là où les
 *  heures bougent le plus.
 *
 *  `bestaetigte` = combien d'Einsätze de ce jour sont `bestaetigt`/`geaendert`.
 *  `schonGeglockt` = la garde de session a déjà servi pour cette Schicht.
 *  L'appelant qui ne sait PAS ce qui a bougé (le renommage d'une Baustelle
 *  appelle sans `fakt`) retrouve le comportement d'avant, à l'identique :
 *  cloche et ligne seulement s'il y a des confirmés et pas encore de cloche.
 */
export function schichtAenderungsPlan({ fakt, bestaetigte, schonGeglockt } = {}) {
  const n = Number(bestaetigte);
  // R34 · B5 — l'heure seule ne demande plus de re-signer : sa cloche est une
  // INFORMATION, une par changement (son identifiant porte la nouvelle heure).
  // La garde « une cloche par Schicht et par session » ne la retient donc pas.
  const nurZeit = !!fakt && fakt.feld === "uhrzeit";
  const glocke = Number.isFinite(n) && n > 0 && (nurZeit || !schonGeglockt);
  return { glocke, verlauf: !!fakt || glocke };
}
