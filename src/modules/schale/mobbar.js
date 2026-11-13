// ============================================================
//  CODE NON MONTÉ (FAUTE-A2-modules-05, 13.11.2026) : aucun écran n'importe ce
//  fichier. Ses bancs le jouent seul ; ses promesses ne sont PAS tenues à
//  l'écran par lui. Où vit le vrai code : la vraie barre du bas est `mobbarAnsichten` de lib/menue.js, rendue par App.jsx (nav.mobbar) ; la barre MA est modules/maTabbar/MaNav.jsx.
//  ----
//  P3 · LA COQUE — LA BARRE MOBILE : QUATRE ENTRÉES, PLUS « MEHR ».
//  29.09.2026 — section 4A règle 5 du concept : « Sur téléphone : une barre
//  de quatre entrées par profil, choisies par l'usage, plus "Mehr" qui
//  ouvre le menu complet. »
//
//  CE QUI A ÉTÉ MESURÉ AVANT D'ÉCRIRE. La classe `.mobbar` existe dans la
//  feuille — P0 l'a posée le 29.09 et l'a écrite « P0 pose la pièce, la
//  coque (P3) la remplit ». La sonde de cascade hors ligne la lit à 375 px
//  en `display:flex; position:fixed`, collée en bas, zone sûre comprise ;
//  à 1280 px elle est `display:none`. Et AUCUN fichier de `src/` ne rend
//  cette barre : `grep -rn mobbar src/` ne trouve que la feuille et le banc
//  de P0. Sur téléphone, la seule navigation était donc le tiroir ☰ : deux
//  gestes (ouvrir, choisir) pour chaque écran, sur l'appareil de chantier.
//
//  « CHOISIES PAR L'USAGE » — CE QUE JE NE PEUX PAS PROUVER, ET QUE JE NE
//  FABRIQUE PAS. L'usage réel se mesure au Verlauf, par profil (c'est la
//  règle 4A.3, pour l'ordre des groupes). Ce dépôt ne porte aucune mesure
//  de ce genre, et un classement inventé ici aurait l'air d'une mesure.
//  La règle employée est donc DÉCLARÉE, déterministe, et tirée de ce que
//  la maison dit déjà elle-même de chaque profil :
//
//    ① l'écran de départ du profil (`startAnsicht`, lib/roles.js) — la
//       maison a déjà désigné l'écran sur lequel ce profil ouvre l'app ;
//    ② puis l'ordre de SON menu (`DISPO_ALLOW[profil]`), qui est écrit
//       profil par profil et non repris du code ;
//    ③ jamais un écran que le profil n'a pas le droit de voir.
//
//  `MOBBAR_ERKLAERUNG` porte ce motif en clair, et `quelle` le rend avec
//  la barre : personne ne lira ces quatre entrées comme une mesure.
//
//  LA BARRE NE BOUGE PAS SOUS LE POUCE. Les quatre ne se réordonnent pas
//  quand un compteur apparaît. Une barre dont les entrées se déplacent au
//  moment où l'on vise est exactement le défaut que la maison a déjà payé
//  sur l'Import-Vorschau (« la liste se décalait de 10 px sous le doigt au
//  moment même où on venait de la décider »). Les compteurs DÉCORENT les
//  quatre ; ils ne les choisissent pas.
//
//  ET CE QUI ATTEND AILLEURS NE SE PERD PAS. « Mehr » porte le nombre de
//  décisions qui attendent dans les écrans que les quatre ne montrent PAS.
//  Sans cela, un téléphone dont les quatre sont calmes laisserait croire
//  que tout est calme.
// ============================================================
import { startAnsicht, DISPO_ALLOW, istProfil, ansichtenVon } from "../../lib/roles.js";
import { zaehlerFuerMenue, pastille } from "./zaehler.js";

/** Combien d'entrées la barre porte avant « Mehr ». Quatre, dit la règle. */
export const MOBBAR_PLAETZE = 4;

/** Le motif des quatre, en un mot, pour l'infobulle et pour le rapport. */
export const MOBBAR_ERKLAERUNG = "Startbildschirm des Profils, dann die Reihenfolge seines Menüs";

/** Les quatre déclarés à la main, profil par profil, le jour où l'usage
 *  sera mesuré. VIDE aujourd'hui, et c'est le fait : rien n'a été mesuré,
 *  donc rien n'est déclaré. Une table pré-remplie « au jugé » se lirait
 *  comme une décision de la maison alors qu'elle n'en serait pas une. */
export const MOBBAR_ERKLAERT = Object.create(null);

/** Le libellé et l'icône d'une vue, lus dans le menu — jamais recopiés.
 *  Un libellé recopié divergerait au premier correctif du menu. */
function ausMenue(nav, id) {
  for (const [, eintraege] of Array.isArray(nav) ? nav : []) {
    for (const e of eintraege || []) if (Array.isArray(e) && e[0] === id) return { id, label: e[1], icon: e[2] };
  }
  return null;
}

/** Les écrans que CE menu porte, et eux seuls. `nav` est le menu DÉJÀ filtré
 *  par les droits (la forme de `NAV` dans la coque) : ce qui n'y est pas est
 *  hors de portée de cette personne, et ne compte nulle part. */
function navAnsichten(nav) {
  const aus = new Set();
  for (const [, eintraege] of Array.isArray(nav) ? nav : []) {
    for (const e of eintraege || []) if (Array.isArray(e)) aus.add(e[0]);
  }
  return aus;
}

/** Les quatre identifiants de vue de ce profil, dans l'ordre, sans doublon.
 *  `nav` est le menu DÉJÀ filtré par les droits (la forme de `NAV` dans la
 *  coque) : ce qui n'y est pas ne peut pas entrer dans la barre. */
export function mobbarAnsichten(drole, nav) {
  const erklaert = Object.prototype.hasOwnProperty.call(MOBBAR_ERKLAERT, drole) ? MOBBAR_ERKLAERT[drole] : null;
  const imMenue = navAnsichten(nav);
  const aus = [];
  const nimm = (id) => {
    if (typeof id !== "string" || !id) return;
    if (!imMenue.has(id) || aus.includes(id)) return;
    if (aus.length < MOBBAR_PLAETZE) aus.push(id);
  };
  if (Array.isArray(erklaert)) {
    for (const id of erklaert) nimm(id);
    return { ansichten: aus, quelle: "erklaert" };
  }
  nimm(startAnsicht(drole));
  const eigene = istProfil(drole) && Array.isArray(DISPO_ALLOW[drole]) ? ansichtenVon(drole) : [];   // W4 · 27.10.2026 : le menu vivant (`ansicht.<vue>`)
  for (const id of eigene) nimm(id);
  // Un profil dont la matrice ne dit rien garde tout de même une barre :
  // l'ordre du menu qu'il a sous les yeux. Sans ce repli, la barre serait
  // VIDE pour lui — un écran de moins, sans une erreur pour le dire.
  for (const [, eintraege] of Array.isArray(nav) ? nav : []) {
    for (const e of eintraege || []) if (Array.isArray(e)) nimm(e[0]);
  }
  return { ansichten: aus, quelle: eigene.length ? "menue-reihenfolge" : "menue-des-profils" };
}

/** La barre entière, prête à rendre : les quatre, puis « Mehr ».
 *  Chaque entrée porte son compteur (forme de `zaehler.js`) et sa pastille
 *  déjà décidée — `zeigen:false` quand le chiffre est nul OU inconnu, et le
 *  motif dans `titel` quand il est inconnu.
 *  `file` est la file unique de F5, ou `null` quand elle n'a pas pu être lue. */
export function mobbarBauen({ drole, nav, file, view } = {}) {
  const { ansichten, quelle } = mobbarAnsichten(drole, nav);
  const { ansichten: za } = zaehlerFuerMenue(file === undefined ? null : file, nav);
  const eintraege = ansichten.map((id) => {
    const m = ausMenue(nav, id) || { id, label: id, icon: null };
    const c = za[id] || { wert: null, grund: "nicht gemessen" };
    return { ...m, aktiv: id === view, zaehler: c, pastille: pastille(c) };
  });
  // « Mehr » porte ce qui attend AILLEURS : la somme des faits distincts des
  // écrans que les quatre ne montrent pas. Un fait compté dans les quatre
  // n'y est pas compté deux fois.
  const gezeigt = new Set(ansichten);
  let rest;
  if (file === null || file === undefined || !Array.isArray(file)) {
    rest = { wert: null, grund: "Die Entscheidungsliste konnte nicht gelesen werden." };
  } else {
    // BUGS-947 · S187-3 — « MEHR » PROMETTAIT CE QUI N'EST DERRIÈRE AUCUNE
    // PORTE, ET COMPTAIT DEUX FOIS LE MÊME FAIT.
    //
    // ① Un fait rangé sous un écran ABSENT DU MENU était compté. Or `nav` est
    //    déjà filtré par les droits : un écran qui n'y est pas n'existe pas
    //    pour cette personne. La pastille annonçait donc une décision que
    //    « Mehr » ne peut pas ouvrir — on touche, on cherche, et il n'y a
    //    rien. Un compteur qu'aucun geste ne peut vider apprend à ignorer
    //    tous les compteurs.
    // ② Un MÊME identifiant de fait peut être rangé sous deux écrans — un
    //    des quatre, et un autre. Il était alors compté dans la pastille de
    //    l'un des quatre ET dans « Mehr » : deux fois à l'écran pour une
    //    seule décision à prendre. Or l'en-tête de ce bloc le dit lui-même,
    //    « un fait compté dans les quatre n'y est pas compté deux fois ».
    //
    // On passe donc la file UNE fois en séparant les deux côtés, puis on
    // retire de « Mehr » tout ce qui est déjà visible dans les quatre.
    const imMenue = navAnsichten(nav);
    const kennung = (f, rang) => (f.id != null ? String(f.id) : `#ohne-id-${rang}`);
    const anderswo = new Set();   // ce qui attend derrière « Mehr »
    const obenSchon = new Set();  // ce que les quatre montrent déjà
    let rang = 0;
    for (const f of file) {
      rang++;
      if (!f || typeof f !== "object" || typeof f.ansicht !== "string") continue;
      if (!imMenue.has(f.ansicht)) continue;
      const k = kennung(f, rang);
      if (gezeigt.has(f.ansicht)) obenSchon.add(k);
      else anderswo.add(k);
    }
    for (const k of obenSchon) anderswo.delete(k);
    rest = { wert: anderswo.size, grund: null };
  }
  return {
    eintraege,
    quelle,
    erklaerung: MOBBAR_ERKLAERUNG,
    mehr: { id: "__mehr", label: "Mehr", zaehler: rest, pastille: pastille(rest) },
  };
}
