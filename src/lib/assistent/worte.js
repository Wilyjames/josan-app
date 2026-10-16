// ============================================================
//  LOT L · 02.10.2026 — LE REPLI DES MOTS, UNE SEULE FOIS.
//
//  POURQUOI CE FICHIER EXISTE, ALORS QU'IL NE FAIT QU'UNE CHOSE. L'index des
//  manuels est construit par un script, et il est cherché par la logique de
//  l'assistant. Les deux doivent plier les mots EXACTEMENT de la même façon :
//  si le script range « Lohnbuchhaltung » et que la recherche cherche
//  « lohnbuchhaltung », ils ne se rencontrent jamais. Deux copies d'une règle
//  finissent toujours par diverger, et la maison l'a déjà payé.
//
//  Le script `scripts/assistent/handbuch-index-bauen.mjs` et
//  `src/lib/assistent/handbuch.js` importent donc tous deux d'ici, et nulle
//  part ailleurs.
// ============================================================

/**
 *  LES MOTS QUI NE DISTINGUENT RIEN, dans les six langues de la maison.
 *
 *  Ils sont écartés de l'index ET de la question. Un mot vide gardé des deux
 *  côtés ne fausse pas le résultat, mais il le ralentit et il gonfle l'index
 *  pour rien ; gardé d'un seul côté, il fausse le compte des correspondances.
 */
export const LEERE_WOERTER = Object.freeze(new Set((
  "der die das dem den des ein eine einer eines und oder aber auch noch nur schon wenn dann dass sich "
  + "fuer mit ohne vom von zum zur bei nach aus auf ueber unter wird werden wurde sein ist sind war waren "
  + "hat haben hatte kann koennen muss muessen soll sollen man alle alles jede jeder jedes dieser diese "
  + "le la les un une des du de au aux et ou mais aussi encore seulement si alors que qui pour avec sans "
  + "sur sous dans par est sont etait sera peut doit tout toute tous toutes cette ces son sa ses leur "
  + "the and for with without from this that have has was were will can must should all each every "
  + "ve bir bu da ile icin olan var yok "
  + "jest sie nie tak oraz dla przez ten "
  + "este sunt pentru fara din care acest "
  // LES MOTS DE LA QUESTION ELLE-MEME. « Wie mache ich … ? », « comment
  // faire … ? » : ces mots-la disent qu on pose une question, pas de quoi
  // elle parle. Gardes, ils font gagner les sections dont le TITRE commence
  // par « Comment … », qui ne parlent pourtant pas du sujet demande.
  + "comment pourquoi quand wie warum wann wohin woher welche what where when why how "
  + "nasil neden nerede jak dlaczego gdzie cum unde cand"
).split(/\s+/).filter(Boolean)));

/**
 *  UN MOT REPLIÉ : minuscules, sans accent, lettres et chiffres seulement.
 *
 *  Les manuels de la maison sont écrits en français ET en allemand : « é »,
 *  « ü » et « ß » doivent se rencontrer quelle que soit la façon dont la
 *  question les écrit. Le repli NFD sépare la lettre de son accent, et
 *  l'accent part.
 */
export function wortNormal(w) {
  //  BUGS-947/S039-1 — « STRASSE » ET « STRASSE » NE SE RENCONTRAIENT PAS.
  //  Le repli NFD sépare la lettre de son accent, mais « ß » n'a pas d'accent
  //  à perdre : il tombait dans le filtre final et « Straße » devenait
  //  « strae », qui ne ressemble à rien — alors que « Strasse », la même rue
  //  écrite comme la moitié des manuels l'écrit, donnait « strasse ». Et les
  //  mots vides du fichier sont écrits en TRANSLITTÉRÉ (« fuer », « ueber »,
  //  « koennen ») : avec un simple retrait d'accent, « über » rendait « uber »,
  //  qui n'est dans aucune liste — ces mots vides ne filtraient donc rien.
  //  On translittère DONC AVANT le repli, à l'allemande, qui est la règle que
  //  la maison a déjà choisie pour ses propres listes.
  return String(w == null ? "" : w)
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
    .replace(/ł/g, "l").replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

/**
 *  LES MOTS PORTEURS d'un texte : repliés, d'au moins quatre lettres, sans
 *  les mots vides, sans répétition.
 *
 *  QUATRE LETTRES, ET C'EST UN CHOIX QUI SE DISCUTE. En dessous, on attrape
 *  « plan » mais aussi « und », « pour », « avec » que la liste des mots
 *  vides ne couvre pas toute. Les sigles courts de la maison (LN, FA, EG,
 *  Sh2) sont donc hors de l'index : ils se cherchent par le nom complet, que
 *  les manuels écrivent toujours au moins une fois.
 */
export function woerterVon(texte, max = 20) {
  const vus = new Set();
  for (const brut of String(texte == null ? "" : texte).split(/[^\p{L}\p{N}]+/u)) {
    const w = wortNormal(brut);
    if (w.length < 4) continue;
    if (LEERE_WOERTER.has(w)) continue;
    vus.add(w);
    if (vus.size >= max) break;
  }
  return [...vus];
}
