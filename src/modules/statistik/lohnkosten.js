// ============================================================
//  LE COÛT DU TRAVAIL, PAR CHANTIER, SANS UNE SEULE FICHE DE PAIE.
//
//  13.09.2026. Défaut de CLASSE A mesuré le même jour : sur le MÊME écran, le
//  MÊME jour et le MÊME monde, la ligne « Summe » de « Rentabilität je
//  Baustelle » rendait deux vérités.
//      master        Lohn  88 131,80 €   Kosten  131 181,80 €
//      statistiker   Lohn       0,00 €   Kosten   43 050,00 €
//  Le cahier attend 130 830 € et 30,89 % de marge : le master tombe juste, le
//  statistiker lisait 77 % de marge sur les mêmes chantiers. Une marge fausse
//  des deux tiers, et c'est le chiffre sur lequel une direction décide
//  d'ouvrir ou de fermer un chantier.
//
//  IL N'Y AVAIT PAS D'IMPORT À RÉPARER : IL N'Y EN AVAIT AUCUN. Le coût du
//  travail n'est transporté nulle part. Il est RECALCULÉ à chaque ouverture
//  d'écran, dans le navigateur de celui qui regarde, depuis les taux bruts
//  (`rateFor` → `sd.loehne[maId]`, lib/lohn.js l.725, qui rend 0 sans un mot
//  quand le barème manque). Vérifié le même jour : même la Freigabe d'un mois
//  n'enregistre aucun montant — `state:lohnfreigabe` ne garde que qui a libéré
//  et quand. Le Lohn-Monat affiche 52 631,06 € pour octobre, et ce nombre
//  n'existe plus dès que l'écran se ferme. Deux écrans refaisaient le même
//  calcul depuis la même source brute, et l'un des deux n'avait pas le droit
//  de lire cette source. Il manquait un TRANSPORT.
//
//  POURQUOI PAS SIMPLEMENT OUVRIR LES SALAIRES AU STATISTIKER. Les deux voies
//  directes ont été essayées le 13.09, et chacune ouvre une porte qu'il ne
//  faut pas ouvrir :
//   · lui donner la VUE `loehne` lui donnerait aussi le droit de MODIFIER les
//     salaires — `darfLohnsaetze` (lib/lohnsaetze.js l.128) est la garde
//     d'écriture des taux (l.240) et n'est rien d'autre que cette vue. Il n'y
//     a pas de lecture seule par ce chemin ;
//   · lui donner `lohnsatz.select` ferait arriver TOUS les barèmes dans son
//     navigateur. L'écran ne les montrerait pas, mais le réseau les livrerait,
//     et cela casse l'invariante que la maison tient depuis Q15 (03.09) :
//     « ce que l'écran cache, le réseau le cache aussi ».
//
//  CE QUE CE FICHIER TRANSPORTE, ET CE QU'IL NE TRANSPORTE JAMAIS.
//  Uniquement des sommes par chantier et par période :
//      { "2026-10": { "VT2609-B02 Mannheim": 1072020 } }   (centimes)
//  Jamais un nom, jamais un taux, jamais une heure, jamais un homme. On ne
//  remonte pas d'une somme de chantier à ce que gagne quelqu'un. C'est
//  exactement la frontière tracée par Q15 : « ce que coûte un chantier ce
//  mois-ci » d'un côté, « ce que gagne chaque personne à l'heure » de l'autre.
//  La clé s'appelle donc `state:lohnkosten` À DESSEIN : elle tombe sous le
//  `like 'state:lohn%'` de `app_state_ist_lohn`, donc sous `lohn.select` — la
//  permission du SUIVI, celle que l'Einsatzleitung porte déjà pour piloter.
//  Elle n'est pas nommée au hasard et ne doit pas être renommée sans relire
//  cette phrase : un nom qui échapperait au LIKE la rendrait lisible par tout
//  compte connecté.
//
//  QUI DÉPOSE, QUI LIT. Celui qui a les taux calcule déjà le vrai chiffre :
//  quand il ouvre la rentabilité, il dépose l'agrégat de la période regardée.
//  Celui qui ne les a pas le LIT au lieu de rendre zéro. Aucun geste nouveau
//  pour personne, et le dépôt est idempotent : il n'écrit que si le contenu a
//  bougé, sinon il se tait.
//
//  CE QU'IL NE PRÉTEND PAS ÊTRE. Un agrégat déposé est une PHOTO, pas la
//  vérité vivante : il porte sa date de dépôt. Si personne d'habilité n'a
//  jamais ouvert la période, il n'y a rien — et l'écran doit le dire, car se
//  taire reste préférable à afficher zéro.
// ============================================================
import { sGet, sSet, modus, istGlobalDemo } from "../../lib/storage.js";
import { torWache, mitWache } from "../../lib/torwache.js";
import { logEreignis } from "../../lib/verlauf.js";
import { baustellenBasis, inPeriode, periodenKey } from "./logic.js";

export const LOHNKOSTEN_KEY = "state:lohnkosten";
export const LOHNKOSTEN_QK = ["lohnkosten"];

const clean = (x) => String(x ?? "").replace(/\s+/g, " ").trim();
const ct = (euros) => Math.round((+euros || 0) * 100);
const eur2 = (c) => Math.round(c) / 100;

// ------------------------------------------------------------
//  08.10.2026 · WORTLAUT 482, DÉCISION 3 DU CONCEPT LAUF 3 — LES DEUX
//  CONSTANTES DE L'ÉTROITESSE, ÉCRITES UNE FOIS.
//
//  `KOEPFE` est la clé de service qui porte, par chantier, le NOMBRE de
//  personnes dont la paie entre dans la cellule. Son nom commence par un
//  souligné comme `_ts`, et la porte serveur écarte par ce souligné tout ce
//  qui n'est pas un chantier (`left(e.key, 1) <> '_'`). Les deux côtés se
//  relisent ensemble : renommer ici sans renommer là ferait apparaître
//  `_koepfe` comme un chantier dans la Rentabilität.
//
//  `MIN_KOEPFE` est le seuil, et il vaut DEUX. Motif, écrit ici et dans
//  l'en-tête de la migration pour pouvoir se défaire en une phrase : une
//  cellule portée par une seule personne EST un salaire individuel, la somme
//  ne la cache pas. Avec deux têtes la somme n'en donne aucun, et pour en
//  déduire un il faudrait connaître l'autre, que cette porte ne livre jamais.
//  Un seuil de trois coûterait le chiffre d'un chantier à deux personnes sans
//  fermer une fuite que celui-ci laisse ouverte.
// ------------------------------------------------------------
export const KOEPFE = "_koepfe";
export const MIN_KOEPFE = 2;

/** Les motifs qu'une cellule sans montant rend. Les mêmes mots que la porte
 *  serveur lève : l'écran n'a qu'un vocabulaire à connaître. */
export const GRUND = Object.freeze({
  EINZELPERSON: "einzelperson",
  KOEPFE_UNBEKANNT: "koepfe_unbekannt",
  NICHT_HINTERLEGT: "nicht_hinterlegt",
  NUR_MONATE: "nur_monate",
});

/** La forme attendue, sans rien inventer : un objet de périodes, chacune un
 *  objet de chantiers, chacun un entier de centimes. Tout le reste est jeté.
 *
 *  08.10.2026 · W482 — `_koepfe` TRAVERSE CETTE NORMALISATION. Jusqu'ici tout
 *  ce qui n'était pas un nombre tombait, et `_koepfe` (un objet) tombait avec.
 *  Les têtes sont ce qui autorise ou interdit de montrer une cellule : si
 *  elles se perdaient ici, le seuil de deux personnes ne pourrait pas se
 *  juger, et la porte se fermerait sur tout (motif `koepfe_unbekannt`) alors
 *  que le dépôt les portait. Ce sont des NOMBRES de personnes, jamais un nom. */
export function normLohnkosten(roh) {
  const out = {};
  if (!roh || typeof roh !== "object") return out;
  for (const [periode, chantiers] of Object.entries(roh)) {
    if (!chantiers || typeof chantiers !== "object") continue;
    const p = {};
    for (const [b, v] of Object.entries(chantiers)) {
      if (b === "_ts" || b === KOEPFE) continue;
      const n = Number(v);
      if (Number.isFinite(n)) p[clean(b)] = Math.round(n);
    }
    const k = chantiers[KOEPFE];
    if (k && typeof k === "object") {
      const kk = {};
      for (const [b, v] of Object.entries(k)) {
        const n = Number(v);
        if (Number.isFinite(n) && n >= 0) kk[clean(b)] = Math.round(n);
      }
      p[KOEPFE] = kk;
    }
    if (typeof chantiers._ts === "string") p._ts = chantiers._ts;
    out[clean(periode)] = p;
  }
  return out;
}

/** L'agrégat d'une période, tel que la rentabilité vient de le calculer.
 *  `zeilen` sont les lignes de `rentabilitaetJeBaustelle` (en euros). */
export function agregatVon(zeilen) {
  const out = {};
  for (const z of zeilen || []) {
    const b = clean(z && z.baustelle);
    if (!b) continue;
    out[b] = (out[b] || 0) + ct(z.lohn);
  }
  return out;
}

/** Deux agrégats disent-ils la même chose ? (le `_ts` ne compte pas)
 *
 *  08.10.2026 · W482 — LA COMPARAISON DESCEND DANS `_koepfe`. L'ancienne
 *  version comparait les valeurs par `===`. Depuis que la cellule porte
 *  `_koepfe`, un objet, deux cellules identiques se comparaient FAUSSES
 *  (deux objets distincts ne sont jamais `===`) : `hinterlegen` aurait réécrit
 *  à chaque ouverture d'écran, et la ligne du Verlauf avec, alors que son
 *  en-tête promet « rare par construction ». La comparaison passe donc par
 *  une forme canonique, clés triées, qui descend d'un étage et pas plus. */
export function gleich(a, b) {
  const form = (o) => JSON.stringify(Object.entries(o || {})
    .filter(([k]) => k !== "_ts")
    .sort(([x], [y]) => x.localeCompare(y))
    .map(([k, v]) => [k, (v && typeof v === "object")
      ? Object.entries(v).sort(([x], [y]) => x.localeCompare(y))
      : v]));
  return form(a) === form(b);
}

// ============================================================
//  08.10.2026 · WORTLAUT 482, DÉCISION 3 DU CONCEPT LAUF 3 — LA PORTE LA PLUS
//  ÉTROITE : LA SOMME PAR CHANTIER ET PAR MOIS, ET RIEN D'AUTRE.
//
//  CE QUI MANQUAIT ENCORE APRÈS LE 13.09. Ce jour-là, le chiffre est devenu
//  juste : le Statistiker a reçu `lohn.select` pour lire la clé
//  `state:lohnkosten`. Mais `lohn.select` n'est pas la permission d'un
//  agrégat, c'est celle de TOUT `state:lohn%` plus six clés nommées
//  (`app_state_ist_lohn`, migration 20260813120000). Relevé clé par clé le
//  08.10 : ce droit ouvre aussi `state:lohnabzuege` (les retenues d'un homme),
//  `state:nachweis` (le Leistungsnachweis d'un homme), `state:lohnkonditionen`
//  (les versions datées d'un barème, qui portent le TAUX : `{ mitarbeiterId,
//  art, wert }`), `state:lohnabschluss`, `state:lohnexporte`,
//  `state:lohnfreigabe`, `state:lohnklaerung`, `state:lohnkonfig`,
//  `state:buero`, `state:buerokonfig`, `state:bueroabschluss`. Le 13.09 a donc
//  fermé le mensonge du chiffre en ouvrant les fiches individuelles. La
//  décision 3 demande l'inverse : la somme, et pas les fiches.
//
//  CE QUE CE BLOC AJOUTE, ET CE QU'IL RETIRE. Il ajoute une porte qui demande
//  au serveur UN MOIS à la fois et n'en reçoit que quatre colonnes par
//  chantier : le nom du chantier, les centimes, le nombre de têtes, le motif
//  d'une cellule sans montant. Le serveur ne laisse jamais l'appelant nommer
//  sa clé (migration 20261008130000) ; la même migration retire `lohn.select`
//  à `statistiker` et `projektmanager`, donc le chemin d'avant ne répond plus
//  à moitié : il ne répond plus du tout, et l'écran dit « ? ».
//
//  POURQUOI LE MOIS, ET CE QUE CELA COÛTE. La décision dit « par Baustelle et
//  par mois », et c'est aussi la seule maille où le seuil des deux têtes se
//  juge honnêtement : un chantier à trois personnes en novembre et à une
//  seule en décembre a une cellule de décembre qui EST un salaire ; compter
//  les têtes sur la période entière l'aurait laissée passer. Les vues « Monat »
//  et « Jahr » se recomposent exactement en additionnant des mois. Les vues
//  « Tag » et « Woche » ne se recomposent PAS : elles rendent « ? » avec le
//  motif `nur_monate`. C'est le prix de la décision, et il est préféré à une
//  porte qui saurait découper un mois en semaines, car la semaine d'un homme
//  seul sur un chantier est, elle, un salaire.
//
//  LA SEULE AUTORITÉ DE CALCUL RESTE `src/lib/lohn.js`. Rien ici ne refait la
//  paie : `agregatJeMonat` appelle `baustellenBasis`, le même code que la
//  Rentabilität du master, avec l'arrondi par (mois, Lohnart) de la décision 4
//  du 05.09. Une porte serveur qui aurait recalculé la paie en SQL aurait été
//  une seconde loi écrite en arithmétique, et une seconde loi dérive.
// ============================================================

/** Les mois (AAAA-MM) qu'une période affichée recouvre EXACTEMENT, triés.
 *  Rend `null` quand la période n'est pas faite de mois entiers : la porte ne
 *  rend que des mois, et un « à peu près » ne vaut pas mieux qu'un refus. */
export function monateDerPeriode(periode, ankerIso, einsaetze = []) {
  if (periode !== "monat" && periode !== "jahr") return null;
  if (periode === "monat") {
    const k = periodenKey(ankerIso, "monat");
    return k ? [k] : null;
  }
  // « Jahr » : les mois où la période compte vraiment des Einsätze, pas douze
  // mois décrétés. Un mois sans Einsatz n'a pas de cellule à demander.
  const s = new Set();
  for (const e of einsaetze || []) {
    if (!e || !inPeriode(e.date, "jahr", ankerIso)) continue;
    const k = periodenKey(e.date, "monat");
    if (k) s.add(k);
  }
  return [...s].sort();
}

/** Le nombre de personnes dont la paie ENTRE dans la cellule (chantier, mois).
 *  Pas les présents : trois présents dont un seul payé font UNE tête, et une
 *  cellule à une tête est un salaire individuel. */
function koepfeJeBaustelle(einsaetze, lohnBy, lohnTeile, monat) {
  const parB = new Map();
  for (const e of einsaetze || []) {
    if (!e) continue;
    const k = periodenKey(e.date, "monat");
    if (k !== monat) continue;
    const t = lohnTeile && lohnTeile[e.id];
    const eur = t
      ? (+t.grund || 0) + (t.zu || []).reduce((s, z) => s + (+z.eur || 0), 0) + (+t.vma || 0)
      : (+(lohnBy || {})[e.id] || 0);
    if (!(eur > 0)) continue;
    const b = clean(e.baustelle) || "—";
    const nom = clean(e.name);
    if (!nom) continue;
    if (!parB.has(b)) parB.set(b, new Set());
    parB.get(b).add(nom);
  }
  const out = {};
  for (const [b, s] of parB) out[b] = s.size;
  return out;
}

/** L'agrégat de plusieurs mois, tel que celui qui a les taux vient de le
 *  calculer. Même moteur que la Rentabilität du master (`baustellenBasis`),
 *  donc même euro au centime. Rend `{ [mois]: { [chantier]: centimes,
 *  _koepfe: { [chantier]: n } } }` : aucun nom, aucun taux, aucune heure. */
export function agregatJeMonat({ einsaetze = [], lohnBy = {}, lohnTeile = {}, monate = [] } = {}) {
  const out = {};
  for (const monat of monate || []) {
    const m = /^(\d{4})-(\d{2})$/.exec(String(monat || ""));
    if (!m) continue;
    const anker = new Date(Number(m[1]), Number(m[2]) - 1, 15);
    const bs = baustellenBasis({ einsaetze, lohnBy, lohnTeile, fuelBy: {}, erloes: {},
      periode: "monat", ankerIso: anker });
    const zelle = {};
    for (const row of bs.values()) {
      const b = clean(row.baustelle);
      if (!b) continue;
      zelle[b] = Math.round(row.lohnCt || 0);
    }
    zelle[KOEPFE] = koepfeJeBaustelle(einsaetze, lohnBy, lohnTeile, monat);
    out[monat] = zelle;
  }
  return out;
}

/** LE SEUIL, APPLIQUÉ À UNE CELLULE MENSUELLE. Rend la MÊME forme que la porte
 *  serveur : une ligne par chantier, le montant absent quand il ne doit pas
 *  sortir, et son motif. Le manque de têtes se lit `koepfe_unbekannt`, jamais
 *  « beaucoup » : la porte se ferme sur ce qu'elle ne sait pas. */
export function zellenVon(zelle) {
  const kopf = (zelle && zelle[KOEPFE]) || null;
  const stand = (zelle && typeof zelle._ts === "string") ? zelle._ts : null;
  const out = [];
  for (const [b, v] of Object.entries(zelle || {})) {
    if (String(b).startsWith("_")) continue;
    const n = kopf && Number.isFinite(+kopf[b]) ? +kopf[b] : null;
    if (n == null) { out.push({ baustelle: b, lohn_ct: null, koepfe: null, grund: GRUND.KOEPFE_UNBEKANNT, stand }); continue; }
    if (n < MIN_KOEPFE) { out.push({ baustelle: b, lohn_ct: null, koepfe: n, grund: GRUND.EINZELPERSON, stand }); continue; }
    out.push({ baustelle: b, lohn_ct: Math.round(+v || 0), koepfe: n, grund: null, stand });
  }
  return out.sort((x, y) => x.baustelle.localeCompare(y.baustelle));
}

/** ADDITIONNE LES MOIS POUR LA PÉRIODE AFFICHÉE.
 *
 *  `parMonat` : `{ [mois]: lignes[] }`, les lignes telles que la porte les
 *  rend. Rend `{ agregat, grundJeBaustelle }` où `agregat` est au format que
 *  `mitLohnkosten` attend déjà (centimes par chantier).
 *
 *  UN CHANTIER CACHÉ UN SEUL MOIS EST CACHÉ POUR TOUTE LA PÉRIODE. Sinon la
 *  somme des mois restants se présenterait comme le total du chantier : un
 *  montant incomplet qui se fait passer pour complet est précisément le défaut
 *  du 13.09, en plus petit. Il reste alors compté comme manquant par
 *  `mitLohnkosten`, et l'écran le montre « ? » avec son motif. */
export function agregatAusMonaten(parMonat) {
  const somme = {}, grundJeBaustelle = {}, caches = new Set();
  // La date rendue est celle de la photo la PLUS ANCIENNE des mois additionnes.
  // Un total ne vaut que par son maillon le plus vieux : annoncer la plus
  // recente ferait passer une somme en partie perimee pour fraiche.
  let stand = null;
  for (const lignes of Object.values(parMonat || {})) {
    for (const l of lignes || []) {
      if (l && typeof l.stand === "string" && (!stand || l.stand < stand)) stand = l.stand;
      const b = clean(l && l.baustelle);
      if (!b) continue;
      if (l.lohn_ct == null) {
        caches.add(b);
        if (!grundJeBaustelle[b]) grundJeBaustelle[b] = l.grund || GRUND.KOEPFE_UNBEKANNT;
        continue;
      }
      somme[b] = (somme[b] || 0) + Math.round(+l.lohn_ct || 0);
    }
  }
  const agregat = {};
  for (const [b, v] of Object.entries(somme)) if (!caches.has(b)) agregat[b] = v;
  return { agregat, grundJeBaustelle, stand };
}

const _lohnkostenRepositoryRoh = {
  async liste() {
    return normLohnkosten(await sGet(LOHNKOSTEN_KEY, null));
  },

  /** LA PORTE ÉTROITE, VUE DE L'APP. Un mois à la fois, quatre colonnes par
   *  chantier, aucune autre clé.
   *
   *  EN MODE ÉQUIPE le serveur décide : `lohnkosten_je_baustelle` est security
   *  definer, elle lit la matrice `role_permissions` par `authorize()` et
   *  refuse avec son motif. L'app ne juge aucun droit ici, et c'est voulu :
   *  une garde en JavaScript serait une garde derrière un alias, invisible au
   *  réseau.
   *
   *  EN MODE LOCAL (ou monde de démonstration sans backend) il n'y a ni
   *  serveur, ni rôle, ni RLS : la même règle s'applique alors au même endroit
   *  logique, par `zellenVon`, sur la clé lue localement. Les deux chemins
   *  rendent la MÊME forme, pour que l'écran n'ait qu'une lecture à écrire.
   *
   *  Un refus du serveur REMONTE. Il ne se transforme pas en zéro ligne : un
   *  refus et un mois jamais photographié ne disent pas la même chose. */
  async jeBaustelle(monate) {
    const liste = (monate || []).filter((m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(m || "")));
    const out = {};
    if (!liste.length) return out;
    if (modus() !== "team") {
      const alle = await this.liste();
      for (const m of liste) out[m] = zellenVon(alle[m]);
      return out;
    }
    const mod = await import("../../supabase.js");
    const supabase = mod.supabase;
    const demo = !!istGlobalDemo();
    for (const m of liste) {
      const { data, error } = await supabase.rpc("lohnkosten_je_baustelle",
        { p_periode: m, p_demo: demo });
      if (error) throw new Error("lohnkosten_je_baustelle: " + error.message);
      out[m] = (data || []).map((r) => ({
        baustelle: clean(r.baustelle), lohn_ct: r.lohn_ct == null ? null : Math.round(+r.lohn_ct),
        koepfe: r.koepfe == null ? null : +r.koepfe, grund: r.grund || null,
        stand: r.stand || null,
      })).sort((x, y) => x.baustelle.localeCompare(y.baustelle));
    }
    return out;
  },

  /** DÉPOSE PLUSIEURS MOIS EN UNE ÉCRITURE. Celui qui a les taux dépose les
   *  mois de la période qu'il regarde ; un écran ouvert dix fois n'écrit pas
   *  dix fois, parce que seul un contenu qui a CHANGÉ arrive au `sSet`. */
  async monateHinterlegen(parMonat) {
    const neu = {};
    for (const [m, zelle] of Object.entries(parMonat || {})) {
      if (/^\d{4}-(0[1-9]|1[0-2])$/.test(m) && zelle && typeof zelle === "object") neu[m] = zelle;
    }
    if (!Object.keys(neu).length) return { geschrieben: false, grund: "keine Periode" };
    const alt = await this.liste();
    const geaendert = Object.keys(neu).filter((m) => !gleich(alt[m], neu[m]));
    if (!geaendert.length) return { geschrieben: false, grund: "unverändert" };
    const jetzt = new Date().toISOString();
    const voll = { ...alt };
    for (const m of geaendert) voll[m] = { ...neu[m], _ts: jetzt };
    await sSet(LOHNKOSTEN_KEY, voll);
    // Même raison qu'à `hinterlegen` (Gate Sweep ⑨, 23.09) : ce dépôt franchit
    // la frontière de la paie (Q15) et doit pouvoir se dater. SANS MONTANT.
    try {
      await logEreignis({ domaene: "statistik", aktion: "lohnkosten_hinterlegt",
        ref: geaendert.join(","), vorher: geaendert.every((m) => alt[m]) ? "vorhanden" : null,
        nachher: "aktualisiert",
        details: { monate: geaendert, baustellen: geaendert.reduce((s, m) =>
          s + Object.keys(neu[m]).filter((k) => !k.startsWith("_")).length, 0) } });
    } catch (e) { console.warn("[lohnkosten] Verlauf", e); }
    return { geschrieben: true, monate: geaendert };
  },

  /** Dépose l'agrégat d'UNE période. N'écrit que si le contenu a changé : un
   *  écran qui s'ouvre dix fois ne doit pas écrire dix fois. Rend ce qui s'est
   *  passé, pour que l'appelant puisse le mesurer au lieu de le croire. */
  async hinterlegen(periodeKey, agregat) {
    const p = clean(periodeKey);
    if (!p) return { geschrieben: false, grund: "keine Periode" };
    const alt = await this.liste();
    if (gleich(alt[p], agregat)) return { geschrieben: false, grund: "unverändert" };
    await sSet(LOHNKOSTEN_KEY, { ...alt, [p]: { ...agregat, _ts: new Date().toISOString() } });
    // 23.09.2026 (Gate Sweep ⑨) — LE DÉPÔT SE DIT. Cet agrégat franchit la
    // frontière de la paie (Q15) : il met les coûts salariaux d'une période à
    // la portée de la Statistik, qui ne lit pas les taux. Une publication
    // de ce genre doit pouvoir se dater — quand, par quelle main, pour
    // combien de chantiers. SANS MONTANT : la ligne du Verlauf se lit plus
    // largement que la paie, et Q15 garde les chiffres de l'autre côté.
    // Rare par construction : seul un agrégat qui a CHANGÉ arrive ici.
    try {
      await logEreignis({ domaene: "statistik", aktion: "lohnkosten_hinterlegt", ref: p,
        vorher: alt[p] ? "vorhanden" : null, nachher: "aktualisiert",
        details: { periode: p, baustellen: Object.keys(agregat).length } });
    } catch (e) { console.warn("[lohnkosten] Verlauf", e); }
    return { geschrieben: true, periode: p, baustellen: Object.keys(agregat).length };
  },
};
// 17.09.2026 — domaine `kosten` (Kosten-Zuordnung), celui de l'ecran qui
// depose cet agregat (StatistikBereich.jsx:320).
// 08.10.2026 · W482 — `jeBaustelle` est une LECTURE, et elle le declare : le
// Gate Sweep juge les onze controles d une porte qui ECRIT, et une porte de
// lecture qui ne se declare pas se fait reprocher l absence d un audit et d un
// retour qu elle n a pas a porter. `monateHinterlegen` ecrit, comme
// `hinterlegen`, et reste donc jugee.
export const lohnkostenRepository = mitWache(_lohnkostenRepositoryRoh, torWache("kosten"), { nurLesen: ["liste", "jeBaustelle"] });


// ------------------------------------------------------------
//  COMPLÉTER UN RÉSULTAT DE RENTABILITÉ AVEC L'AGRÉGAT DÉPOSÉ.
//
//  Appelé UNIQUEMENT quand le lecteur n'a pas les taux : ses lignes portent
//  alors un coût salarial nul, et tout ce qui en dérive (coûts, bénéfice,
//  marge, « déficitaire ») est faux du même montant. On réinjecte la somme du
//  chantier et l'on refait descendre le calcul comme
//  `rentabilitaetJeBaustelle` le fait lui-même : les euros se dérivent des
//  centimes, jamais l'inverse, sinon deux arrondis finissent par se
//  contredire.
//
//  Une ligne dont le chantier n'est PAS dans l'agrégat n'est pas touchée et
//  reste comptée comme manquante : un agrégat partiel ne doit pas pouvoir se
//  faire passer pour un agrégat complet.
// ------------------------------------------------------------
export function mitLohnkosten(res, agregat) {
  if (!res || !agregat) return { res, ergaenzt: 0, fehlend: 0 };
  let ergaenzt = 0, fehlend = 0;
  const zeilen = (res.zeilen || []).map((z) => {
    const lohnCt = agregat[clean(z.baustelle)];
    if (!Number.isFinite(lohnCt)) { fehlend++; return z; }
    ergaenzt++;
    const c = z._ct || {};
    const deltaCt = lohnCt - (c.lohn || 0);
    if (deltaCt === 0) return z;
    const kostenCt = (c.kosten || 0) + deltaCt;
    const gewinnCt = (c.erloes || 0) - kostenCt;
    return { ...z,
      lohn: eur2(lohnCt), kosten: eur2(kostenCt), gewinn: eur2(gewinnCt),
      marge: c.erloes > 0 ? Math.round((gewinnCt / c.erloes) * 1000) / 10 : null,
      defizit: c.erloes > 0 && gewinnCt < 0,
      _ct: { ...c, lohn: lohnCt, kosten: kostenCt, gewinn: gewinnCt } };
  });
  const s = zeilen.reduce((a, z) => {
    const c = z._ct || {};
    return { lohn: a.lohn + (c.lohn || 0), kosten: a.kosten + (c.kosten || 0),
      erloes: a.erloes + (c.erloes || 0), gewinn: a.gewinn + (c.gewinn || 0) };
  }, { lohn: 0, kosten: 0, erloes: 0, gewinn: 0 });
  return {
    res: { ...res, zeilen,
      summe: { ...res.summe,
        lohn: eur2(s.lohn), kosten: eur2(s.kosten), gewinn: eur2(s.gewinn),
        marge: s.erloes > 0 ? Math.round((s.gewinn / s.erloes) * 1000) / 10 : null,
        defizitaer: zeilen.filter((z) => z.defizit).length } },
    ergaenzt, fehlend,
  };
}
