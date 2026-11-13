// ============================================================
//  01.10.2026 · F3 (update 14, clauses 218 a 220 ; Wortlaut 277 et 281)
//  L'ECRITURE PASSE PAR LA LIGNE, ET LE BLOC DEVIENT LE MIROIR.
//
//  LE DEFAUT QUE CE MODULE FERME, mot pour mot dans la section F3 du concept
//  de professionnalisation : « l'ecriture ligne par ligne dans App.jsx (une
//  ecriture au KV suivie d'un miroir en echec montrerait la valeur d'avant) ».
//  Jusqu'ici l'ordre etait : paie, bloc, puis miroir vers les lignes, et ce
//  miroir etait best-effort au sens strict — une ligne qui echouait etait
//  journalisee en console et rien d'autre. Le jour ou l'ecran LIT les lignes
//  (`read_from.verwaltung = tables`), ce silence devient un mensonge visible :
//  la personne enregistre, le bloc tient, la ligne tombe, et l'ecran relit la
//  ligne — donc la valeur d'AVANT la saisie. C'est exactement ce que la
//  doctrine B refuse : « une ecriture echouee se remet dans la file, elle ne
//  se maquille pas en succes ».
//
//  CE QUE CE MODULE FAIT, ET RIEN D'AUTRE.
//   ① Il DIT CE QUI A CHANGE. Le bloc entier partait a chaque frappe ; si les
//      lignes partaient de meme, on aurait refait le defaut du bloc en seize
//      requetes. Le diff se fait sur les LIGNES deja projetees par
//      `stammdatenTeilen` / `lohnsaetzeTeilen` — donc sur ce qui serait
//      vraiment ecrit, et pas sur la fiche telle que l'ecran la tient.
//   ② Il ECRIT CES LIGNES-LA, et il JETTE au premier echec, en NOMMANT la
//      ligne. L'appelant (`lohnsaetze.js`) n'ecrit alors pas le bloc : rien
//      n'est pose nulle part, la saisie reste dans la file, et la personne
//      l'apprend. C'est l'inverse exact du miroir d'hier.
//
//  TROIS ETATS, JAMAIS DEUX. `alt == null` veut dire « cette page n'a pas lu
//  l'etat d'avant » — ce n'est pas « rien n'a change ». Dans ce cas le diff
//  rend `alleZeilen: true` et TOUTES les lignes partent : on ne devine pas,
//  on ecrit tout, et on le DIT dans le compte rendu. Un `[]` rendu a la place
//  aurait fait croire qu'il n'y avait rien a ecrire, et la premiere saisie
//  d'une page fraiche ne serait jamais arrivee dans sa ligne.
//
//  CE MODULE N'INTERROGE AUCUN DRAPEAU et n'ouvre aucune porte reseau de
//  lui-meme : les ecrivains lui sont passes. Le banc le joue donc sans
//  client, et le choix du chemin reste au seul endroit qui a le droit de le
//  faire — le point de passage unique des deux cles, `lib/lohnsaetze.js`.
// ============================================================
import {
  stammdatenTeilen, lohnsaetzeTeilen,
  lohnsatzQuelle, funktionszusatzQuelle,
  mitarbeiterZeileSchreiben, lohnsatzZeileSchreiben, funktionszusatzZeileSchreiben,
  austrittZeileSchreiben,
} from "../data/repositories/stammdatenTabellen.js";

// ---------------------------------------------------------------------------
//  ① LE PUR — aucun reseau, aucun drapeau.
// ---------------------------------------------------------------------------

/** JSON STABLE : deux objets qui portent les memes champs rendent la meme
 *  chaine, quel que soit l'ordre des cles. `JSON.stringify` ne le promet pas,
 *  et `stammdatenTeilen` recompose chaque ligne champ par champ : sans cette
 *  normalisation, un simple reordonnancement aurait compte comme une
 *  modification et aurait renvoye les seize lignes a chaque frappe — le
 *  defaut du bloc, refait ligne par ligne.
 *
 *  `undefined` n'est pas `null` et ne doit pas se confondre avec lui : un
 *  champ absent et un champ ecrit a `null` sont deux faits differents, et
 *  `JSON.stringify(undefined)` rend `undefined` (pas une chaine). */
export function stabil(v) {
  if (v === undefined) return "\u0000undefined";
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stabil).join(",") + "]";
  return "{" + Object.keys(v).sort()
    .map((k) => JSON.stringify(k) + ":" + stabil(v[k])).join(",") + "}";
}

/** Les trois clefs de ligne, reprises des memes fonctions que l'ecriture
 *  utilise (`source_key`) : une clef de diff qui divergerait de la clef
 *  d'ecriture ferait croire a un changement la ou la base ecrase la meme
 *  ligne, et inversement. */
// S085-2 — `maSchluessel(null)` JETAIT. `&&` lie plus fort que `?:`, donc
// `z && z.ref == null` vaut `null` pour `z === null` : le ternaire partait dans
// la branche ELSE et lisait `.ref` sur `null`. La garde se dit dans le bon sens.
export const maSchluessel = (z) => String(z && z.ref != null ? z.ref : "");
export const satzSchluessel = (z) => lohnsatzQuelle(z.ref, z.art, z.funktion);
export const zusatzSchluessel = (z) => funktionszusatzQuelle(z.funktion);

/** Le diff d'un jeu de lignes. Rend `null` quand `altZeilen` vaut `null` —
 *  « pas encore lu » n'est pas « lu et rien n'a change », et les deux ne
 *  rendent donc pas la meme chose. */
export function zeilenUnterschied(altZeilen, neuZeilen, schluessel) {
  if (altZeilen == null) return null;
  const alt = new Map();
  for (const z of altZeilen) alt.set(schluessel(z), stabil(z));
  const geaendert = [];
  const gesehen = new Set();
  for (const z of neuZeilen || []) {
    const k = schluessel(z);
    gesehen.add(k);
    if (alt.get(k) !== stabil(z)) geaendert.push(z);
  }
  const entfernt = [];
  for (const k of alt.keys()) if (!gesehen.has(k)) entfernt.push(k);
  return { geaendert, entfernt };
}

/** Les lignes `mitarbeiter` qu'une saisie change. `altSd == null` (la page
 *  n'a pas lu le magasin) rend TOUTES les lignes, et le dit par
 *  `alleZeilen: true`. */
export function stammdatenUnterschied(altSd, neuSd) {
  const neu = stammdatenTeilen(neuSd).satz.mitarbeiter;
  if (altSd == null) return { geaendert: neu, entfernt: [], alleZeilen: true };
  const d = zeilenUnterschied(stammdatenTeilen(altSd).satz.mitarbeiter, neu, maSchluessel);
  return { geaendert: d.geaendert, entfernt: d.entfernt, alleZeilen: false };
}

/** Les lignes de paie qu'une saisie change, pour les deux tables. */
export function lohnUnterschied(altLs, neuLs) {
  const neu = lohnsaetzeTeilen(neuLs).satz;
  if (altLs == null) {
    return {
      saetze: neu.loehne, zusaetze: neu.funktionsZusaetze,
      entfernt: { saetze: [], zusaetze: [] }, alleZeilen: true,
    };
  }
  const alt = lohnsaetzeTeilen(altLs).satz;
  const a = zeilenUnterschied(alt.loehne, neu.loehne, satzSchluessel);
  const b = zeilenUnterschied(alt.funktionsZusaetze, neu.funktionsZusaetze, zusatzSchluessel);
  return {
    saetze: a.geaendert, zusaetze: b.geaendert,
    entfernt: { saetze: a.entfernt, zusaetze: b.entfernt }, alleZeilen: false,
  };
}

// ---------------------------------------------------------------------------
//  ②  NOMMER LA LIGNE — ce que le message de collision recevra.
//
//  Le livrable de l'update 14, mot pour mot : « le message ne se produit plus
//  qu'entre deux appareils sur la meme ligne d'une table, et IL NOMME LA
//  LIGNE ». Ces trois fonctions rendent la DESIGNATION, pas la phrase :
//  `lib/kollisionsText.js` seul fabrique du texte, et il est pur.
//
//  ON NE FABRIQUE PAS DE NOM. Une ligne sans `name` rend `name: null` — pas
//  une chaine vide, pas « Unbekannt » : l'ecran montrera la clef, qui est
//  vraie. Meme regle que `schluesselText` depuis le 05.09.
// ---------------------------------------------------------------------------
const nameOder = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);

export function maZeileNennen(z) {
  if (!z) return null;
  return { tabelle: "mitarbeiter", id: maSchluessel(z), name: nameOder(z.name) };
}
/** `name` arrive de l'appelant : la ligne de taux ne porte que la reference
 *  du salarie, et chercher le nom ici obligerait ce module a connaitre le
 *  bloc. `nameVon` est une fonction `(ref) => nom|null`, ou rien. */
export function satzZeileNennen(z, nameVon) {
  if (!z) return null;
  const nom = typeof nameVon === "function" ? nameOder(nameVon(z.ref)) : null;
  return { tabelle: "lohn_stundensaetze", id: String(z.ref == null ? "" : z.ref), name: nom };
}
export function zusatzZeileNennen(z) {
  if (!z) return null;
  return { tabelle: "lohn_funktionszusaetze", id: String(z.funktion == null ? "" : z.funktion), name: nameOder(z.funktion) };
}

/** L'erreur d'une ligne, qui PORTE la ligne. Le message d'origine n'est pas
 *  remplace — il dit la cause (la base, la RLS, le reseau) et c'est lui qui
 *  sert au diagnostic ; la designation voyage a cote, pour l'ecran. */
export function zeilenFehler(ursache, ziel) {
  const grund = String((ursache && ursache.message) || ursache || "");
  const e = new Error(grund);
  e.zeile = ziel || null;
  e.zeilenSchreibfehler = true;
  e.ursache = ursache || null;
  return e;
}

// ---------------------------------------------------------------------------
//  ③ L'ECRITURE — les lignes d'abord, et un echec qui se dit.
// ---------------------------------------------------------------------------

/** Les ecrivains par defaut : ceux du repository, et aucun autre chemin. */
export const STANDARD_SCHREIBER = {
  mitarbeiter: (z) => mitarbeiterZeileSchreiben(z),
  satz: (z) => lohnsatzZeileSchreiben(z),
  zusatz: (z) => funktionszusatzZeileSchreiben(z),
  austritt: (ref, eintrag) => austrittZeileSchreiben(ref, eintrag),
};

/** Le registre des departs du bloc NEUF, tel que `lib/stammdaten.js` le pose :
 *  `{ <id>: { name, datum, … } }`. On ne le reconstruit pas, on le lit. */
const registerVon = (sd) => (sd && sd.austritte && typeof sd.austritte === "object"
  && !Array.isArray(sd.austritte) ? sd.austritte : null);

/** LES LIGNES D'ABORD.
 *
 *  Rend un compte rendu `{mitarbeiter, loehne, zusaetze, ausgetreten,
 *  verschwunden, alleZeilen, ersteZeile}` — `ersteZeile` est la designation
 *  de la premiere ligne ecrite, celle que le message de collision du BLOC
 *  nommera ensuite.
 *
 *  JETTE au premier echec, avec la ligne nommee. L'appelant ne pose alors
 *  RIEN dans le bloc. FAUTE-A2-plan-13 : les lignes DEJA ecrites avant
 *  l'echec, elles, RESTENT (une ligne part a la fois, sans transaction) ;
 *  l'erreur les nomme dans `e.dejaGeschrieben` ({mitarbeiter, ausgetreten,
 *  loehne, zusaetze}) pour que l'appelant le dise. Le tout-ou-rien demande
 *  une fonction serveur (une transaction), hors de ce module.
 *
 *  UNE FICHE DISPARUE N'EST PAS UNE LIGNE SUPPRIMEE. Si le registre des
 *  departs du bloc neuf nomme l'id qui vient de disparaitre, la ligne passe
 *  `aktiv=false` / `austritt=<jour du registre>` — exactement ce que
 *  `uebernahme_stammdaten()` ecrit, pour que le deversement rejoue ne change
 *  rien. Si le registre ne le nomme pas, ON NE TOUCHE PAS LA LIGNE : effacer
 *  en aveugle une ligne de `mitarbeiter` emporterait tout ce qui la
 *  reference, et « qui a decide ? » est une question de Proprietaire, pas une
 *  consequence d'un diff. Ces ids sont rendus dans `verschwunden`. */
export async function zeilenZuerstSchreiben({
  altSd, neuSd, altLs = null, neuLs = null, darfLohn = false,
  nameVon = null, schreiber = null,
} = {}) {
  const s = schreiber || STANDARD_SCHREIBER;
  const sd = stammdatenUnterschied(altSd, neuSd);
  const bericht = {
    mitarbeiter: [], loehne: [], zusaetze: [], ausgetreten: [], verschwunden: [],
    // S085-3 — LES LIGNES DE PAIE RETIREES N'ETAIENT DITES A PERSONNE.
    // `lohnUnterschied` calcule `entfernt.saetze` et `entfernt.zusaetze` et
    // RIEN ne les lisait : un Lohnsatz ou un Funktionszusatz retire de la
    // saisie restait dans sa table, et le compte rendu n'en disait pas un mot
    // — alors qu'une fiche disparue, elle, est nommee dans `verschwunden`.
    // Elles sont donc NOMMEES. Les EFFACER demande une primitive d'ecriture
    // que ce module n'a pas (`STANDARD_SCHREIBER` ne porte que des ecritures,
    // et les quatre vivent hors d'ici) : ce volet est signale a la coordination.
    lohnVerschwunden: { saetze: [], zusaetze: [] },
    alleZeilen: sd.alleZeilen, lohnAlleZeilen: null, ersteZeile: null,
  };
  const merken = (ziel) => { if (!bericht.ersteZeile) bericht.ersteZeile = ziel; };
  const zeilenFehlerHier = (e, ziel) => {
    const f = zeilenFehler(e, ziel);
    f.dejaGeschrieben = { mitarbeiter: [...bericht.mitarbeiter], ausgetreten: [...bericht.ausgetreten],
      loehne: [...bericht.loehne], zusaetze: [...bericht.zusaetze] };
    return f;
  };

  for (const z of sd.geaendert) {
    const ziel = maZeileNennen(z);
    try { await s.mitarbeiter(z); } catch (e) { throw zeilenFehlerHier(e, ziel); }
    bericht.mitarbeiter.push(ziel.id);
    merken(ziel);
  }

  const register = registerVon(neuSd);
  for (const ref of sd.entfernt) {
    const eintrag = register ? register[ref] : undefined;
    if (!eintrag) { bericht.verschwunden.push(ref); continue; }
    const ziel = { tabelle: "mitarbeiter", id: ref, name: nameOder(eintrag.name) };
    try { await s.austritt(ref, eintrag); } catch (e) { throw zeilenFehlerHier(e, ziel); }
    bericht.ausgetreten.push(ref);
    merken(ziel);
  }

  // La part paie ne part que si le profil a le droit de regler les taux : le
  // meme garde que la cle `state:lohnsaetze` elle-meme (garde-fou ①). Sans
  // lui, on poserait dans `lohn_stundensaetze` ce que le magasin n'a pas recu.
  if (darfLohn) {
    const lohn = lohnUnterschied(altLs, neuLs);
    bericht.lohnAlleZeilen = lohn.alleZeilen;
    for (const z of lohn.saetze) {
      const ziel = satzZeileNennen(z, nameVon);
      try { await s.satz(z); } catch (e) { throw zeilenFehlerHier(e, ziel); }
      bericht.loehne.push(satzSchluessel(z));
      merken(ziel);
    }
    for (const z of lohn.zusaetze) {
      const ziel = zusatzZeileNennen(z);
      try { await s.zusatz(z); } catch (e) { throw zeilenFehlerHier(e, ziel); }
      bericht.zusaetze.push(zusatzSchluessel(z));
      merken(ziel);
    }
    // S085-3 : ce que la saisie a RETIRE, nomme par sa clef de ligne. `null`
    // (« pas encore lu ») ne fabrique aucune disparition.
    const weg = lohn.entfernt || { saetze: [], zusaetze: [] };
    bericht.lohnVerschwunden = {
      saetze: Array.isArray(weg.saetze) ? [...weg.saetze] : [],
      zusaetze: Array.isArray(weg.zusaetze) ? [...weg.zusaetze] : [],
    };
  }
  return bericht;
}
