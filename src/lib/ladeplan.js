// ============================================================
//  Bloc 4 (mission 48) — « Ne charge pas toutes les années en une seule
//  fois. Utilise une navigation performante : pagination ; sélection de
//  période ; chargement progressif ; filtres. »
//
//  L'index des semaines (plan:index) peut porter des décennies. Au boot,
//  seule la FENÊTRE récente se charge (peinture rapide) ; le reste
//  s'hydrate en arrière-plan par vagues — à la fin, tout est là, mais
//  jamais « toutes les années en une seule fois ». L'ordre de l'index
//  fait foi ; la semaine affichée se ré-ancre par TAG, jamais par index
//  numérique (sinon l'écran sauterait quand l'historique arrive).
// ============================================================
import { today0, weekTagFor, revDate } from "./dates.js";

/** La FIN de semaine encodée dans le tag « 13.07-19.07.26 » → Date.
 *  yy < 70 → 20yy, sinon 19yy (personne ne planifie 1926). */
export function tagEnde(tag) {
  const m = /-(\d{2})\.(\d{2})\.(\d{2})$/.exec(String(tag || ""));
  if (!m) return null;
  const jj = +m[3];
  const d = new Date(jj < 70 ? 2000 + jj : 1900 + jj, +m[2] - 1, +m[1]);
  return isNaN(d) ? null : d;
}

/** Découpe l'index en { sofort, spaeter } : `sofort` = la fenêtre autour
 *  d'aujourd'hui (assez large pour Lohn/AZK des derniers mois et tout
 *  l'horizon de planification proche), `spaeter` = le reste, hydraté en
 *  arrière-plan. Un tag illisible reste dans `sofort` (prudence). */
export function wochenFenster(idx, heute = today0(), { vorTage = 240, nachTage = 420 } = {}) {
  const von = heute.getTime() - vorTage * 86400000;
  const bis = heute.getTime() + nachTage * 86400000;
  const sofort = [], spaeter = [];
  for (const tag of idx || []) {
    const e = tagEnde(tag);
    if (e && (e.getTime() < von || e.getTime() > bis)) spaeter.push(tag);
    else sofort.push(tag);
  }
  return { sofort, spaeter };
}

/** Vagues de chargement — assez petites pour ne jamais bloquer l'écran. */
export function inBloecken(arr, n = 20) {
  const out = [];
  for (let i = 0; i < (arr || []).length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

/** Range les semaines chargées dans l'ORDRE DE L'INDEX. En cas de doublon
 *  de tag, la PREMIÈRE occurrence gagne — l'appelant met l'état vivant
 *  (édition en cours, temps réel) AVANT les vagues d'hydratation, qui ne
 *  peuvent donc jamais écraser une version plus fraîche. */
export function ordneNachIndex(idx, weeks) {
  const byTag = new Map();
  for (const w of weeks || []) {
    if (w && w.tag != null && !byTag.has(w.tag)) byTag.set(w.tag, w);
  }
  return (idx || []).map((t) => byTag.get(t)).filter(Boolean);
}

// ============================================================
//  05.09.2026 · DÉCISION 25 DE WILFRID — « Semaine courante absente du
//  plan (S99/S100) : CRÉER LA SEMAINE COURANTE ET Y SAUTER. »
//
//  CE QUI ÉTAIT MESURÉ, et c'est un constat de code autant que d'écran. Le
//  démarrage pose la semaine affichée avec `weekIndexForDate(...)`
//  (App.jsx) ; `woche.js#weekIndexForDate` rend `-1` quand AUCUNE semaine
//  chargée ne contient la date du jour ; l'appelant écrivait alors
//  `if (t >= 0) setWi(t)` — donc rien, et `wi` restait à sa valeur de
//  naissance, `0`. Zéro n'est pas « aujourd'hui » : c'est la PREMIÈRE
//  semaine de la fenêtre de chargement, c'est-à-dire la PLUS ANCIENNE
//  (−240 jours, `wochenFenster` ci-dessus).
//
//  CONSÉQUENCE EN EXPLOITATION, lue deux fois par les mesureurs (S99 puis
//  S100, dossiers `100.fix.json`) : le Kasten semé avec « ＋ Baustelle » —
//  P-BST-HANAU-NORD, puis P-BST-KASSEL-OST — était bien écrit, confirmé
//  présent juste après le geste, et INTROUVABLE à la relecture. Il n'était
//  pas perdu : il avait été posé dans une semaine vieille de plusieurs
//  mois, celle que le plan ouvrait sans le dire. Le sélecteur de semaine
//  nomme bien son tag, mais personne ne le lit quand il attend la semaine
//  d'aujourd'hui. C'est aussi la lecture rendue en S53 (« bouton ＋
//  Baustelle cliqué, aucune Baustelle apparue ensuite »).
//
//  LA RÈGLE, ET SES DEUX BORDS. La semaine courante manquante est CRÉÉE
//  vide et l'écran s'ouvre dessus (décision 25). Mais :
//   · un monde ENTIÈREMENT VIDE garde son écran de démarrage (`leerStarten`,
//     doctrine n°105 : « la Disposition commence DANS l'app », par un geste
//     humain qui dit ce qu'il fait). Écrire une semaine dans une base neuve
//     au premier boot venu la remplirait à l'insu de tous ;
//   · la semaine n'est créée que si elle n'existe NI dans les semaines
//     chargées NI dans l'index complet — une semaine courante qui dort
//     hors de la fenêtre de chargement ne doit pas être écrasée par une
//     jumelle vide.
//
//  Cette fonction ne fabrique QUE la décision et l'objet ; elle n'écrit
//  rien. C'est l'appelant qui persiste — et c'est pour cela qu'elle se
//  mesure sans DOM ni magasin.
// ============================================================
/** Le lundi 00:00 de la semaine (ISO) qui contient `d`. */
export function montagVon(d) {
  const x = revDate(d);
  if (!x || isNaN(x)) return null;
  const m = new Date(x.getTime());
  m.setHours(0, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}

/** La semaine courante à créer, ou `null` s'il n'y a rien à faire.
 *  Rendu : `{ tag, monday, blocks: [] }` — la forme exacte d'`addWeek`. */
export function laufendeWocheFehlt(weeks, heute = today0(), idx = []) {
  const geladen = Array.isArray(weeks) ? weeks.filter(Boolean) : [];
  if (!geladen.length) return null;            // monde vide : `leerStarten` a la main
  const m = montagVon(heute);
  if (!m) return null;
  const t = m.getTime();
  // Déjà chargée ? (même question que `weekIndexForDate`, mêmes bornes.)
  for (const w of geladen) {
    const mo = revDate(w.monday);
    if (mo && !isNaN(mo) && t >= mo.getTime() && t < mo.getTime() + 7 * 86400000) return null;
  }
  const tag = weekTagFor(m);
  if (!tag) return null;
  if ((idx || []).includes(tag)) return null;  // elle existe, hors fenêtre de chargement
  if (geladen.some((w) => w.tag === tag)) return null;
  return { tag, monday: m.toISOString(), blocks: [] };
}

/** Le tag glissé à SA place dans l'index, sans toucher au reste. L'ordre de
 *  `plan:index` fait foi pour `ordneNachIndex` : un tag ajouté à la fin
 *  ferait apparaître la semaine courante après les archives lointaines. */
export function indexMitWoche(idx, tag) {
  const liste = Array.isArray(idx) ? idx.slice() : [];
  if (!tag || liste.includes(tag)) return liste;
  const ende = tagEnde(tag);
  if (!ende) return [...liste, tag];
  const pos = liste.findIndex((t) => { const e = tagEnde(t); return e && e.getTime() > ende.getTime(); });
  return pos < 0 ? [...liste, tag] : [...liste.slice(0, pos), tag, ...liste.slice(pos)];
}
