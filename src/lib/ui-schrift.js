// Wortlaut n°202 : « on doit pouvoir agrandir et baisser la taille à volonté
// de la police, et changer également la police d'écriture, à volonté ».
// Neuf crans, vingt-quatre familles, toutes prises sur la machine.
// ============================================================
//  LA TYPOGRAPHIE, RÉGLABLE PAR CELUI QUI LIT.
//
//  Ordre de Proprietaire (12.09.2026) : « on doit pouvoir agrandir et baisser la
//  taille à volonté de la police, et changer également la police d'écriture,
//  à volonté. »
//
//  CE QUI EXISTAIT : un seul interrupteur « normal / gross », rendu par
//  `[data-fs=big] .content{zoom:1.15}` — un zoom, sur DEUX conteneurs
//  seulement. La barre latérale, l'en-tête, les fenêtres modales et les
//  toasts gardaient leur taille : celui qui a besoin de grandes lettres les
//  obtenait au milieu de l'écran et nulle part ailleurs. Et le `zoom` n'est
//  pas une taille de police : il grossit aussi les bordures, les images et
//  les espaces, et il décale les mesures de position.
//
//  CE QUI LE REMPLACE : l'échelle `--fs-*` elle-même est recalculée à la
//  racine du document. Tout ce qui écrit `font-size:var(--fs-…)` suit, d'un
//  bout à l'autre de l'app, sans qu'aucune règle n'ait à le savoir. La police
//  suit le même chemin par `--jf`.
//
//  CE QUI NE BOUGE PAS : les documents imprimés et les PDF. Ce sont des pages
//  autonomes avec leur propre mise en page (`lib/export/pdf.js` et les gabarits
//  d'impression écrivent leurs tailles en dur) : la lisibilité à l'écran d'un
//  lecteur ne doit pas déplacer le texte d'une pièce qui part chez un client.
// ============================================================
import { FS_SKALA, SEITE_SKALA, FONT_STACK, FONT_MONO } from "../styles/tokens.js";
import { UI_LOKAL_KEY } from "./geraete-schluessel.js";
import { anzeigeStand, anzeigeSchreiben } from "./geraete-konto.js";
import { kontoAktuell } from "./storage.js"; import { maSchriftFolgen } from "./maSchrift1224.js";
/** Les crans, en pour cent. Du plus petit lisible au très grand. */
export const SCHRIFT_STUFEN = [80, 90, 100, 110, 125, 140, 160, 180, 200];
export const SCHRIFT_STANDARD = 100;

/** Les polices offertes. Toutes prises sur la machine : l'app fonctionne hors
 *  ligne et ne va chercher aucune fonte sur un serveur. */
export const SCHRIFTEN = [
  // Les six de départ.
  { id: "standard", label: "Standard", stack: FONT_STACK },
  { id: "system", label: "System", stack: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" },
  { id: "humanist", label: "Gut lesbar", stack: "Verdana,Geneva,'DejaVu Sans',Tahoma,sans-serif" },
  { id: "serif", label: "Serif", stack: "Georgia,'Times New Roman','Liberation Serif',serif" },
  { id: "schmal", label: "Schmal", stack: "'Arial Narrow','Liberation Sans Narrow','Segoe UI',sans-serif" },
  { id: "mono", label: "Feste Breite", stack: FONT_MONO },
  // 12.09.2026, ordre de Proprietaire : « ajoute également une multitude de polices,
  // même 20 polices très stylées ». Toutes prises sur la machine — l'app
  // fonctionne hors ligne et ne va chercher aucune fonte sur un serveur. Chaque
  // pile nomme d'abord la fonte de Windows, puis son équivalent macOS et Linux,
  // et finit par une famille générique : si aucune n'est installée, le texte
  // reste lisible, il n'y a jamais de trou.
  { id: "technisch", label: "Technisch", stack: "Bahnschrift,'DIN Alternate','Roboto Condensed','Segoe UI',sans-serif" },
  { id: "geometrisch", label: "Geometrisch", stack: "'Century Gothic',Futura,'Avenir Next','Trebuchet MS',sans-serif" },
  { id: "elegant", label: "Elegant", stack: "Didot,'Bodoni MT','Playfair Display',Georgia,serif" },
  { id: "klassisch", label: "Klassisch", stack: "Garamond,'EB Garamond','Apple Garamond','Palatino Linotype',serif" },
  { id: "buch", label: "Buchschrift", stack: "'Palatino Linotype','Book Antiqua',Palatino,'Times New Roman',serif" },
  { id: "zeitung", label: "Zeitung", stack: "Cambria,Constantia,'Liberation Serif',Georgia,serif" },
  { id: "englisch", label: "Englische Antiqua", stack: "Baskerville,'Libre Baskerville','Baskerville Old Face',Georgia,serif" },
  { id: "kraeftig", label: "Kräftig", stack: "'Franklin Gothic Medium','Franklin Gothic','Arial Black','Segoe UI',sans-serif" },
  { id: "weich", label: "Weich", stack: "Candara,Optima,'Gill Sans','Segoe UI',sans-serif" },
  { id: "ruhig", label: "Ruhig", stack: "Corbel,'Lucida Grande','Segoe UI',sans-serif" },
  { id: "kompakt", label: "Kompakt", stack: "Tahoma,'Segoe UI',Verdana,sans-serif" },
  { id: "freundlich", label: "Freundlich", stack: "'Trebuchet MS','Lucida Sans Unicode','Segoe UI',sans-serif" },
  { id: "schreibmaschine", label: "Schreibmaschine", stack: "'Courier New',Courier,'Liberation Mono',monospace" },
  { id: "konsole", label: "Konsole", stack: "'Cascadia Mono',Consolas,'SF Mono','Liberation Mono',monospace" },
  { id: "plakat", label: "Plakat", stack: "Impact,Haettenschweiler,'Arial Narrow Bold','Arial Black',sans-serif" },
  { id: "graviert", label: "Graviert", stack: "'Copperplate Gothic Light',Copperplate,'Century Gothic',serif" },
  { id: "handschrift", label: "Handschrift", stack: "'Segoe Script','Bradley Hand','Brush Script MT',cursive" },
  { id: "notiz", label: "Notizzettel", stack: "'Ink Free','Segoe Print',Chalkboard,'Comic Sans MS',cursive" },
];

export const schriftVon = (id) => SCHRIFTEN.find((s) => s.id === id) || SCHRIFTEN[0];

/** Le cran le plus proche d'un pourcentage quelconque (une valeur écrite à la
 *  main dans le magasin ne casse rien). */
export function naechsteStufe(prozent) {
  // `Number(null)` vaut 0, et 0 tomberait sur le plus PETIT cran : une absence
  // de réglage rendrait la plus petite écriture. Rien veut dire « le défaut ».
  if (prozent == null || prozent === "") return SCHRIFT_STANDARD;
  const p = Number(prozent);
  if (!Number.isFinite(p)) return SCHRIFT_STANDARD;
  return SCHRIFT_STUFEN.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a), SCHRIFT_STUFEN[0]);
}

/** Un cran plus haut / plus bas. Rend le MÊME cran aux extrémités : un bouton
 *  qui ne peut plus rien faire le dit par son `disabled`, pas en tournant. */
export function stufeVerschieben(prozent, richtung) {
  const i = SCHRIFT_STUFEN.indexOf(naechsteStufe(prozent));
  const j = Math.min(SCHRIFT_STUFEN.length - 1, Math.max(0, i + (richtung > 0 ? 1 : -1)));
  return SCHRIFT_STUFEN[j];
}

/** Les variables à poser sur la racine pour ce pourcentage. Les tailles
 *  restent des px entiers : un demi-pixel rend les petites lettres floues. */
export function fsVariablen(prozent, telefon = telefonSchirm()) {   // K4-FIX-MOBILE-SCHRIFT (G37) : la marche Telefon entre ICI (voir fin de fichier)
  const p = naechsteStufe(prozent) / 100;
  const out = {};
  for (const [nom, px] of Object.entries(FS_SKALA)) out[nom] = `${Math.max(7, Math.round((telefon ? Math.max(px, TELEFON_FS[nom] || 0) : px) * p))}px`;
  // Clause 441 (et non 437, le Planungsassistent) : la largeur du MENU suit le même cran que la police. Sans
  // elle, le texte grandissait dans un contenant écrit en pixels, et cinq
  // libellés se coupaient au cran 140 %. Le plancher n'est pas 7 px comme
  // pour une lettre : une colonne de menu sous sa valeur de cent pour cent
  // ne tiendrait plus ses libellés dans AUCUNE langue, donc elle ne
  // rétrécit pas en dessous.
  for (const [nom, px] of Object.entries(SEITE_SKALA)) out[nom] = `${Math.max(px, Math.round(px * p))}px`;
  return out;
}

/** L'état d'affichage, normalisé — jamais `{}` nu, et l'ancien réglage
 *  « gross » est repris tel qu'il était vécu : un cran au-dessus. */
export function normUi(u) {
  const o = u && typeof u === "object" ? u : {};
  const prozent = o.fsProzent != null ? naechsteStufe(o.fsProzent)
    : o.fs === "gross" ? 115 : SCHRIFT_STANDARD;
  return {
    theme: o.theme === "dunkel" ? "dunkel" : "hell",
    lang: o.lang || "de",
    fs: o.fs === "gross" ? "gross" : "normal",   // gardé : d'anciens écrans le lisent
    fsProzent: naechsteStufe(prozent),
    schrift: schriftVon(o.schrift).id,
  };
}

/** Pose tout sur le document. Pure sauf le dernier geste, volontairement
 *  isolée pour que le banc puisse la jouer sur un faux élément. */
export function schriftAnwenden(wurzel, u) {
  const r = schriftSetzen(wurzel, u);
  if (r) angezeigtVermerken();
  return r;
}

/** Le geste de pose lui-même, sans noter à qui il appartient : l'écoute du
 *  seuil téléphone (`schriftHoerer`) repose le MÊME réglage, elle ne change
 *  pas de propriétaire (défaut (c), plus bas). */
function schriftSetzen(wurzel, u) {
  if (!wurzel || !wurzel.style) return null;
  const n = normUi(u);
  const vars = fsVariablen(n.fsProzent, telefonBeobachten(wurzel, u));
  for (const [nom, wert] of Object.entries(vars)) wurzel.style.setProperty(nom, wert);
  wurzel.style.setProperty("--jf", schriftVon(n.schrift).stack);
  if (wurzel.dataset) {
    wurzel.dataset.fsProzent = String(n.fsProzent);
    wurzel.dataset.schrift = n.schrift;
  }
  maSchriftFolgen(wurzel.ownerDocument, n.fsProzent);   // MA-TELEFON 24.12 : à 100 %, rien
  return { ...n, vars };
}

// ============================================================
//  05.11.2026 · PERF S2, DÉFAUT (c) — LE COMPTE SUIVANT VOYAIT L'ÉCRAN DU
//  PRÉCÉDENT.
//
//  Déconnexion puis reconnexion DANS LE MÊME ONGLET : `data-theme`, `data-fs`,
//  les `--fs-*` / `--s-*`, `--jf` et `data-schrift` que le compte A avait
//  posés sur <html> restaient en place jusqu'à la première pose du compte B
//  (App.jsx, `vorab.ui()`), donc après un aller-retour réseau. B voyait le
//  chargement dans le thème et la taille de A.
//
//  CE QUI SUIT LA LOGIQUE EXISTANTE. `geraete-konto.js` le dit à la porte :
//  « on n'éteint pas la lumière : l'écran garde ce qu'il montrait ». La
//  déconnexion ne touche donc à rien. C'est l'ARRIVÉE d'un AUTRE compte qui
//  change la donne — le moment même où `angleichen` gare le réglage de A et
//  rend à B le sien. On pose alors, sans attendre le réseau, ce que B a
//  choisi sur CE poste (rien : le défaut de la maison). Le même compte qui
//  revient, un jeton rafraîchi, un départ : rien ne bouge. `vorab.ui()`
//  repasse ensuite comme avant.
//
//  TROIS GARDES :
//   ① le propriétaire noté n'est JAMAIS effacé par une pose faite sans
//     compte, et l'écoute du seuil téléphone (`schriftHoerer`) ne le note pas
//     du tout : une fenêtre qui franchit 640 px sur l'écran de connexion ne
//     fait plus oublier que <html> montre encore A ;
//   ② on ne repeint QUE si <html> porte l'affichage d'un compte connu ET
//     autre que celui qui arrive : là où aucun compte n'a rien posé (la
//     MA-App, qui ne pose jamais `data-theme`, même App.jsx préchargé), rien
//     ne change ;
//   ③ aucun standard de la maison n'est repris de A : le dernier posé
//     pouvait être un standard que l'administrateur n'avait pas enregistré
//     (`setUiStandard` peint avant d'écrire). B part de l'appareil seul ;
//     `vorab.ui()` apporte ensuite le standard ENREGISTRÉ, comme avant.
//
//  Le geste de pose reste celui de l'app (`applyUi`, App.jsx), qui se
//  déclare ici à son chargement : une seule façon de peindre l'affichage.
// ============================================================
let angezeigtKonto = null;   // à qui appartient ce que <html> montre (null : à aucun compte connu)
let anzeigeAnwender = null;  // `applyUi` de l'app, déclaré à son chargement

function angezeigtVermerken() {
  let konto;
  try { konto = kontoAktuell(); } catch { konto = null; }
  if (typeof konto === "string" && konto) angezeigtKonto = konto;   // ① « personne » n'efface pas
}

/** L'app déclare son geste de pose (`applyUi`) — une seule façon de peindre. */
export function anzeigeAnwenderMelden(f) { anzeigeAnwender = typeof f === "function" ? f : null; }

/** À l'arrivée d'une session : si <html> montre encore l'affichage d'un AUTRE
 *  compte, pose tout de suite celui du compte qui arrive, lu sur CE poste.
 *  Rend vrai quand l'écran a été repeint ici — la preuve que le banc mesure. */
export function anzeigeBeiKontowechsel(kontoId) {
  const id = typeof kontoId === "string" && kontoId ? kontoId : null;
  if (!id || !anzeigeAnwender || !angezeigtKonto || angezeigtKonto === id) return false;   // ②
  try {
    if (kontoAktuell() !== id) return false;   // la case lue doit être celle de CE compte
    anzeigeAnwender(mitLokalerAnzeige({}));     // ③ l'appareil seul : aucun standard repris de A
    return true;
  } catch { return false; /* l'affichage ne coûte jamais l'arrivée */ }
}

// ============================================================
//  Wortlaut n°207 — L'AFFICHAGE APPARTIENT À L'APPAREIL, PAS À L'ENTREPRISE.
//
//  ORDRE DE PROPRIETAIRE : « la sélection de la taille ou de la fonte ne doit agir
//  que sur la session locale et pas influencer tout le monde qui se connecte…
//  chacun doit être libre de sélectionner la fonte ou la taille pour sa propre
//  session, ça ne serait valable que pour sa propre session. »
//
//  CE QUI SE PASSAIT VRAIMENT, et c'est un défaut, pas un détail : `app:ui`
//  part par `sSet`, c'est-à-dire dans le magasin PARTAGÉ, au même titre que
//  les semaines ou les Stammdaten. Le thème, la taille et la police choisis
//  par un profil descendaient donc chez TOUS les autres à leur prochaine
//  lecture. Personne ne l'avait voulu : la clef date d'un temps où l'app
//  n'avait qu'un utilisateur.
//
//  CE QUI CHANGE. Les trois réglages d'affichage (thème, taille, police) ne
//  passent plus par le magasin partagé : ils vivent dans le `localStorage` du
//  navigateur, donc par appareil et par personne. Ils sont RETIRÉS de ce qui
//  est écrit dans `app:ui`, et, à la lecture, ce que le magasin partagé
//  contiendrait encore est IGNORÉ au profit du réglage local — sans quoi
//  d'anciennes valeurs déjà écrites continueraient de s'imposer.
//
//  Wortlaut n°208 — LA LANGUE SUIT LA MÊME RÈGLE QUE LA TAILLE ET LA POLICE. Elle était d'abord restée dans
//  `app:ui` : même fuite, mais elle sort aussi dans des libellés que d'autres
//  bancs surveillent, et je ne voulais pas la déplacer sans décision. Proprietaire
//  a tranché le 12.09.2026 : « la langue se change aussi localement. » Elle
//  rejoint donc l'appareil. Celui qui lit en polonais ne met plus toute
//  l'entreprise en polonais, et un poste neuf démarre dans la langue de la
//  maison, l'allemand.
//
//  CE QUI NE CHANGE PAS : la langue d'un SALARIÉ reste celle de son dossier
//  (`stammdaten.sprache`), qui l'emporte sur ce réglage dans son portail — un
//  homme ne dépend pas du navigateur sur lequel il tombe.
//
//  Chaque accès est protégé : en navigation privée, avec les données de site
//  bloquées, ou dans un banc sans `localStorage`, la lecture rend {} et
//  l'écriture ne jette pas — l'app affiche alors les valeurs de la maison.
// ============================================================
// 13.09.2026 — LE NOM DE LA CLÉ A QUITTÉ CE FICHIER pour `geraete-schluessel.js`,
// où il se dit une seule fois : la liste des préfixes de la diagnose l'ignorait
// et dénonçait ce réglage comme une clé étrangère. Il se relit ici sous le même
// nom qu'avant — aucun appelant ne change.
export { UI_LOKAL_KEY };
export const UI_LOKALE_FELDER = ["theme", "fs", "fsProzent", "schrift", "lang"];

// 21.10.2026 · DÉCISION DE PROPRIETAIRE, lecture (c) — PAR COMPTE, SUR L'APPAREIL.
// « Chacun retrouve SON choix sur CE poste ; le compte suivant n'hérite plus
// de rien. » Wortlaut 207 et 208 tiennent entiers : rien ne monte au serveur,
// la clef ne change ni de nom ni de forme pour ses lecteurs. Le cloisonnement
// se dit à UN SEUL endroit, `geraete-konto.js` — trois autorités pour un fait,
// c'est le défaut du 13.09. Les cinq accès de ce fichier passent par lui.
const GERAET = () => globalThis.localStorage;

/** Le réglage d'affichage de CET appareil, POUR LE COMPTE CONNECTÉ. {} si
 *  rien, si le compte n'a rien choisi ici, ou si le navigateur refuse. */
export function lokaleAnzeige() {
  try {
    const o = anzeigeStand(GERAET());
    const aus = {};
    for (const k of UI_LOKALE_FELDER) if (o[k] != null) aus[k] = o[k];
    return aus;
  } catch { return {}; }
}

/** Range le réglage d'affichage sur CET appareil. Rend false si le navigateur refuse.
 *
 *  30.09.2026 · D5 — ON RELIT AVANT D'ÉCRIRE, ET CE QU'ON NE CONNAÎT PAS RESTE.
 *  Cette fonction repartait d'un objet VIDE : tout champ de la clé qui n'était
 *  pas dans `UI_LOKALE_FELDER` disparaissait au premier clic sur le thème. Le
 *  jour où le menu a posé son repli dans la même clé (règle ② de la section
 *  4A — « même doctrine que la taille et la police »), une bascule clair/sombre
 *  aurait déplié tous les groupes sans qu'un mot le dise. C'est le défaut
 *  « archive hors miroir, lecture fraîche » du 24.09, à l'échelle d'un poste :
 *  lire, fusionner, réécrire.
 *
 *  30.09.2026 · P5 (fusion D5 + P3) — LES DEUX CONSTATS SE TIENNENT, ET LE
 *  CORPS LES PORTE TOUS LES DEUX : la lecture fraîche est enveloppée dans son
 *  propre `try` (une clé illisible ne fait pas perdre le geste en cours, D5),
 *  et un champ ABSENT de `u` est retiré (P3), sans quoi
 *  `lokaleAnzeigeLoeschen` ne rendrait plus la main au standard de la maison.
 *
 *  29.09.2026, P3 — CE QUE CETTE FONCTION EFFAÇAIT SANS LE DIRE. Elle
 *  fabriquait un objet NEUF et l'écrivait par-dessus la clé entière. Tout ce
 *  que `josan:anzeige` portait d'autre disparaissait donc au premier
 *  changement de thème ou de police, en silence. Tant que la clé n'a porté
 *  que ces cinq champs, personne ne pouvait le voir ; la règle 4A.2 y range
 *  désormais le repli des groupes du menu (« l'état de repli est mémorisé
 *  par appareil, josan:anzeige, même doctrine que la taille et la police »),
 *  et le premier clic sur ☀️ l'aurait emporté.
 *
 *  Elle écrit donc ses cinq champs SUR une lecture fraîche, et laisse
 *  intact ce qui ne lui appartient pas. La lecture fraîche, plutôt qu'un
 *  objet gardé en mémoire, est la leçon « archive hors miroir » : un autre
 *  écran a pu écrire entre-temps.
 *
 *  CE QUI NE CHANGE PAS : `lokaleAnzeige()` ne remonte toujours QUE
 *  `UI_LOKALE_FELDER`, donc rien d'étranger n'entre dans l'objet `ui` ;
 *  `ohneAnzeige()` retire toujours ces cinq champs de ce qui part au
 *  magasin partagé. Aucun garde ne s'affaiblit.
 *
 *  21.10.2026 — ET LA LECTURE FRAÎCHE EST DÉSORMAIS CELLE DU COMPTE CONNECTÉ.
 *  Le corps de la relecture-fusion-réécriture n'a pas changé de nature : il a
 *  changé de PROPRIÉTAIRE. `anzeigeSchreiben` le joue sur la case de la
 *  personne, pas sur la case du poste, et ce qui est garé pour les autres
 *  comptes traverse l'écriture intact — un écrivain ne peut pas l'atteindre,
 *  puisque les deux champs réservés ne lui sont jamais montrés. Les trois
 *  leçons ci-dessus tiennent donc mot pour mot, une case plus bas. */
export function lokaleAnzeigeSchreiben(u) {
  return anzeigeSchreiben(GERAET(), (o) => {
    // Un champ absent de `u` est RETIRÉ, comme avant : c'est ainsi que
    // `lokaleAnzeigeLoeschen` rend la main au standard de la maison. Et `o`
    // est la lecture FRAÎCHE des champs du compte connecté, pas un objet
    // neuf : ce qui ne nous appartient pas reste (D5, P3, P5, R18).
    for (const k of UI_LOKALE_FELDER) {
      if (u && u[k] != null) o[k] = u[k]; else delete o[k];
    }
    return o;
  });
}

// ------------------------------------------------------------
//  30.09.2026 · D5 (clause 219, section 4A, règle ②) — LE MENU DE CET APPAREIL.
//
//  Le repli des groupes et l'ordre par usage sont des DÉCISIONS d'affichage,
//  exactement comme la police et la taille (Wortlaut 207) : ils ne voyagent
//  pas, personne d'autre ne les garde, et vider le cache ne les emporte pas
//  (`wirdVomCacheGeleert` protège la clé entière).
//
//  ILS VIVENT DANS LA MÊME CLÉ, ET ELLE N'A QU'UN PROPRIÉTAIRE. `josan:anzeige`
//  est écrite ici et nulle part ailleurs — « une file par clé : tous les
//  écrivains ». La FORME du réglage, elle, appartient à `lib/menue.js`
//  (`menueAnsichtNorm`) ; ce fichier-ci ne fait que ranger et relire, sans rien
//  juger : deux autorités sur la même forme divergeraient au premier champ neuf.
// ------------------------------------------------------------
/** Le champ de `josan:anzeige` qui porte le réglage du menu. */
export const UI_MENUE_FELD = "menue";

/** Le réglage de menu de CET appareil, BRUT. `null` quand rien n'a été décidé
 *  — et `null` n'est pas `{}` : l'appelant sait la différence entre « cet
 *  appareil n'a rien choisi » et « il a choisi de ne rien replier ». */
export function lokalesMenue() {
  try {
    const m = anzeigeStand(GERAET())[UI_MENUE_FELD];
    return m && typeof m === "object" ? m : null;
  } catch { return null; }
}

/** Range le réglage de menu sur CET appareil, sans toucher au reste de la clé. */
export function lokalesMenueSchreiben(m) {
  return anzeigeSchreiben(GERAET(), (o) => {
    if (m && typeof m === "object") o[UI_MENUE_FELD] = m;
    else delete o[UI_MENUE_FELD];
    return o;
  });
}

/** Ce qui a le droit de partir dans le magasin PARTAGÉ : tout sauf l'affichage. */
export function ohneAnzeige(u) {
  const o = { ...(u && typeof u === "object" ? u : {}) };
  for (const k of UI_LOKALE_FELDER) delete o[k];
  return o;
}

// ------------------------------------------------------------
//  LE STANDARD DE LA MAISON, POSÉ PAR L'ADMINISTRATEUR.
//  Ordre de Proprietaire (12.09.2026) : « mais l'admin, de son profil, peut setzen
//  la fonte standard qui s'impose à tout le monde, ainsi que la taille
//  standard qui s'impose à tout le monde, dans ses réglages. »
//
//  TROIS ÉTAGES, du plus faible au plus fort :
//    ① les valeurs de la maison (100 %, police « Standard ») ;
//    ② le STANDARD posé par l'administrateur, qui vit dans `app:ui.standard`,
//      donc dans le magasin partagé — c'est lui qui « s'impose à tout le
//      monde », et il est le seul réglage d'affichage qui voyage ;
//    ③ le choix PERSONNEL, sur l'appareil, qui l'emporte sur les deux autres
//      pour celui qui l'a fait, et pour lui seul.
//  12.09.2026, ordre de Proprietaire : « seul le master peut changer ces détails
//  pour toute l'app ». La LANGUE fait donc partie du standard, au même titre
//  que la police et la taille : un poste qui n'a rien choisi démarre dans la
//  langue que le master a posée. Le THÈME, lui, n'a pas de standard : clair
//  ou sombre ne se décide pas pour autrui.
// ------------------------------------------------------------
export const UI_STANDARD_FELDER = ["fsProzent", "schrift", "lang"];

/** Le standard posé par l'administrateur, lu dans l'objet partagé. */
export function hausStandard(u) {
  const o = u && typeof u === "object" && u.standard && typeof u.standard === "object" ? u.standard : {};
  const aus = {};
  for (const k of UI_STANDARD_FELDER) if (o[k] != null) aus[k] = o[k];
  return aus;
}

/** Le réglage complet à poser : maison, puis standard de l'administrateur,
 *  puis le choix de CET appareil, qui gagne. `standard` est conservé tel quel
 *  pour que l'écran de l'administrateur puisse le relire et le modifier. */
export function mitLokalerAnzeige(u) {
  const std = hausStandard(u);
  return { ...normUi({ ...ohneAnzeige(u), ...std, ...lokaleAnzeige() }), standard: std };
}

/** Efface UN champ du réglage personnel : la personne revient au standard de
 *  la maison pour ce champ-là. Sans cela, toucher une fois à la police
 *  couperait définitivement du standard que l'administrateur pose ensuite. */
export function lokaleAnzeigeLoeschen(feld) {
  try {
    // JOSAN-V2-R18 — ON RELIT AVANT D'ECRIRE, ICI AUSSI.
    // Cette fonction repartait de `lokaleAnzeige()`, qui ne remonte QUE les
    // cinq champs de `UI_LOKALE_FELDER`, et reecrivait toute la cle avec ce
    // seul extrait : le repli du menu (`menue`) et tout autre champ de
    // `josan:anzeige` partaient a la premiere remise au standard, sans un mot.
    // C'est le defaut que `lokaleAnzeigeSchreiben` et `lokalesMenueSchreiben`
    // ont deja repare le 30.09 (D5) ; cette troisieme ecriture etait restee nue.
    return anzeigeSchreiben(GERAET(), (l) => { delete l[feld]; return l; });
  } catch { return false; }
}

// ============================================================
//  K4-FIX-MOBILE-SCHRIFT · 30.10.2026 — AUDIT G37 (LUECKEN-STAND 36-1).
//
//  La marche « Telefon » de la feuille (`@media(max-width:640px)`, styles.js,
//  « ① L'ÉCHELLE ») ne s'appliquait JAMAIS : `schriftAnwenden` pose les
//  `--fs-*` EN LIGNE sur la racine, et un style en ligne bat toute règle de
//  la feuille. Mesuré à 390 px : onglets du Mitarbeiter à 9 px, 49–65 % des
//  nœuds de texte sous 12 px — et une tablette (sans marche) lisait plus
//  grand qu'un téléphone.
//
//  La marche entre donc dans le calcul : sous 640 px, le BAS de l'échelle
//  part des planchers du téléphone (les mêmes chiffres que la feuille), et
//  le cran CHOISI par le lecteur s'applique par-dessus — il n'est ni écrasé
//  ni remis à 100 %. Les titres (lg … 5xl) ne bougent pas. Un changement de
//  largeur (rotation, fenêtre) recalcule, une seule écoute pour la page.
// ============================================================
export const TELEFON_MEDIA = "(max-width:640px)";
export const TELEFON_FS = { "--fs-3xs": 12, "--fs-xxs": 12, "--fs-xs": 12, "--fs-sm": 13, "--fs-md": 14 };

/** `true` quand l'écran est un téléphone (même seuil que la feuille). */
export function telefonSchirm() {
  try {
    const mm = globalThis.matchMedia;
    return typeof mm === "function" ? !!mm.call(globalThis, TELEFON_MEDIA).matches : false;
  } catch { return false; }
}

let schriftZuletzt = null;
let schriftHoerer = null;
/** Retient la dernière racine et le dernier réglage, et pose UNE écoute sur
 *  le seuil : au passage téléphone ↔ large, les variables sont recalculées
 *  avec le même réglage du lecteur. Rend l'état actuel du seuil. */
function telefonBeobachten(wurzel, u) {
  schriftZuletzt = { wurzel, u };
  try {
    const mm = globalThis.matchMedia;
    if (!schriftHoerer && typeof mm === "function") {
      const mq = mm.call(globalThis, TELEFON_MEDIA);
      schriftHoerer = () => { if (schriftZuletzt) schriftSetzen(schriftZuletzt.wurzel, schriftZuletzt.u); };   // même réglage, même propriétaire (défaut (c) ①)
      if (typeof mq.addEventListener === "function") mq.addEventListener("change", schriftHoerer);
      else if (typeof mq.addListener === "function") mq.addListener(schriftHoerer);
    }
  } catch { /* sans matchMedia : la largeur reste celle du bureau */ }
  return telefonSchirm();
}
