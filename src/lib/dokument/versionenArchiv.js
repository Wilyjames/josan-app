// ============================================================
//  K3-DOKUMENT-VERSIONEN · DOK-SCHLANK A (#43 6533023223, Ergänzung 6533064417)
//  — LES VERSIONS DÉPASSÉES QUITTENT LA CLÉ CHAUDE, ET RIEN N'EST SUPPRIMÉ.
//
//  MESURÉ EN PRODUCTION (Deploy, lecture seule, 30.10.2026 20:15Z) :
//  `state:dokumente` porte 1055 fiches et 8,4 Mo pour 171 CHAÎNES. 880 fiches
//  (87 %, 7,3 Mo) sont des versions dépassées, jusqu'à 71 par chaîne, dont 674
//  nées dans la seule semaine du 26.10 par le défaut du planFolger (corrigé
//  depuis r363). La clé entière est lue au démarrage et réécrite à chaque geste.
//
//  CE FICHIER EST PUR. Il dit QUI peut partir, et il ne range rien : la porte
//  serveur `dokument_version_archivieren` (migration 20261031124000) juge
//  elle-même, par la MÊME règle, avant de déplacer quoi que ce soit — le banc
//  `w4/k3-dokumente-vorversionen-pglite` compare les deux verdicts fiche par
//  fiche. Une règle à deux endroits qui divergent, c'est deux règles ; ici les
//  deux sont pesées l'une contre l'autre.
//
//  LA RÈGLE, EN UN MOT. Une fiche part SI elle ne fait pas foi dans sa chaîne
//  (objekt.js#geltendeFassung) ET qu'elle n'a NI SIGNATURE NI SORTIE :
//  pas de signature, pas de pièce de retour, pas de tirage, pas de
//  distribution, pas d'Umlauf, pas de réponse, et un état qui ne dit pas
//  qu'elle a quitté la maison. Sinon elle a un `haltegrund`, qui est NOMMÉ :
//  « gehalten » sans motif ne se relit pas six mois plus tard.
//
//  L'INTERRUPTEUR NE TIENT QUE L'ÉCRITURE. Depuis R3 (#36), LIRE n'en dépend
//  plus : `dokumentAblage.kette()` complète toujours la chaîne depuis
//  l'archive — ÉTEINT, l'archive peut déjà être pleine, et le passage en masse
//  (`scripts/daten/dokumente-vorversionen-auslagern.mjs`, la main de Deploy)
//  n'en a jamais dépendu. `read_from["dokumente:archiv"] = "an"` — absent en
//  Prod, et c'est le Standard — n'allume plus que le départ automatique de la
//  version dépassée (`ablage.js#vorgaengerAuslagern`, `grund: "schalter_aus"`).
//
//  Bancs : src/__tests__/w4/k3-dokumente-vorversionen-pglite.test.js
//          src/lib/dokument/__tests__/k3-versionen-archiv.test.js
// ============================================================
import {
  normDokument, versionsOrdnung, geltendeFassung,
  Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN,
} from "./objekt.js";

/** Le domaine de l'interrupteur. `read_from["dokumente:archiv"]`. */
export const ARCHIV_DOMAENE = "dokumente:archiv";

/** Les états qui disent, à eux seuls, que la fiche a quitté la maison. */
const ZUSTAND_HAELT = [Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN];

/** Vrai quand la valeur est « quelque chose » : ni absente, ni nulle, ni vide.
 *  `[]` et `{}` ne sont PAS quelque chose — une liste vide d'Umlauf dit « rien
 *  n'a circulé », exactement comme son absence (le serveur juge pareil :
 *  `not in ('null', '[]', '{}')`). */
const etwas = (v) => {
  if (v === null || v === undefined) return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.keys(v).length > 0;
  return !!v;
};

/**
 *  POURQUOI cette fiche reste dans la clé chaude — ou `null` si elle peut
 *  partir. `geltend` vient de l'appelant : c'est la chaîne qui le sait, pas la
 *  fiche (objekt.js#geltendeFassung), et une fiche seule ne peut pas deviner
 *  qu'une autre la dépasse.
 *  L'ordre des motifs est celui du serveur, pour que les deux rendent le MÊME
 *  mot sur une fiche qui en cumule deux.
 */
export function haltegrundVon(dok, { geltend = false } = {}) {
  const d = normDokument(dok);
  if (!d) return "unlesbar";
  if (geltend) return "geltend";
  // LES FAITS SE LISENT SUR LA FICHE BRUTE, PAS SUR SA FORME NORMALE — et ce
  // n'est pas un détail. `normDokument` JETTE une entrée de signature dont le
  // `bild` n'est pas un data-URL d'image (objekt.js#unterschriftEintrag) ;
  // pesée après elle, une fiche qui porte une signature à demi lisible
  // passerait pour nue. Le serveur, lui, compte le tableau TEL QU'IL EST
  // (`jsonb_array_length`) : juger sur la forme normale ferait DEUX règles,
  // et le banc pglite les pèse l'une contre l'autre, fiche par fiche.
  // Entre les deux lectures, c'est la PLUS PRUDENTE qui est la bonne : « il y
  // a là quelque chose qui ressemble à une signature » suffit à tenir la
  // version. Rien ne se perd en gardant une fiche de trop dans la clé.
  const roh = dok && typeof dok === "object" ? dok : {};
  if (etwas(roh.unterschriften)) return "unterschrift";
  if (etwas(roh.rueckgabe)) return "rueckgabe";
  if (etwas(roh.ausgabe)) return "ausgabe";
  if (etwas(roh.verteilt)) return "verteilt";
  if (etwas(roh.umlauf)) return "umlauf";
  if (etwas(roh.rueckmeldung)) return "rueckmeldung";
  if (ZUSTAND_HAELT.includes(d.zustand)) return "zustand:" + d.zustand;
  return null;
}

/** Cette fiche peut-elle quitter la clé ? (`haltegrundVon` === null) */
export function istAuslagerbar(dok, opts = {}) {
  return haltegrundVon(dok, opts) === null;
}

/**
 *  LE PLAN d'une liste entière : une ligne par fiche, avec sa racine, son
 *  rang, si elle fait foi et son motif de rétention. C'est la copie cliente de
 *  `dokumente_vorversionen_plan_text` (migration 20261031124000), et le banc
 *  pglite pèse les deux l'une contre l'autre.
 *  PUR : ne lit rien, n'écrit rien, ne range rien.
 */
export function auslagerPlan(liste) {
  // La fiche BRUTE voyage à côté de sa forme normale : la première dit les
  // FAITS (signature, sortie — cf. haltegrundVon), la seconde dit la place
  // dans la chaîne (racine, rang, état). Normaliser avant de juger les faits
  // perdrait une signature à demi lisible, et la règle cesserait d'être celle
  // du serveur.
  const paare = (Array.isArray(liste) ? liste : [])
    .map((roh) => ({ roh, d: normDokument(roh) }))
    .filter((x) => x.d && x.d.id);
  const ketten = new Map();
  for (const { d } of paare) {
    const w = d.wurzel || d.id;
    if (!ketten.has(w)) ketten.set(w, []);
    ketten.get(w).push(d);
  }
  const gilt = new Set();
  for (const [, kette] of ketten) {
    const g = geltendeFassung(kette.slice().sort(versionsOrdnung));
    if (g) gilt.add(g.id);
  }
  return paare.map(({ roh, d }) => {
    const geltend = gilt.has(d.id);
    return {
      id: d.id, wurzel: d.wurzel || d.id, version: d.version, zustand: d.zustand,
      geltend, haltegrund: haltegrundVon(roh, { geltend }),
    };
  });
}

/** Les ids qui peuvent partir, dans l'ordre de la liste. */
export function auslagerbareIds(liste) {
  return auslagerPlan(liste).filter((p) => p.haltegrund === null).map((p) => p.id);
}

/** Les nombres de la vue d'avant, côté client (le script, lui, les demande au
 *  serveur : `dokumente_vorversionen_vorschau`). Des NOMBRES, pas des valeurs. */
export function auslagerBilanz(liste) {
  const plan = auslagerPlan(liste);
  const gruende = {};
  for (const p of plan) {
    if (p.haltegrund === null || p.geltend) continue;
    gruende[p.haltegrund] = (gruende[p.haltegrund] || 0) + 1;
  }
  return {
    gesamt: plan.length,
    ketten: new Set(plan.map((p) => p.wurzel)).size,
    geltend: plan.filter((p) => p.geltend).length,
    auslagerbar: plan.filter((p) => p.haltegrund === null).length,
    gehalten: plan.filter((p) => p.haltegrund !== null && !p.geltend).length,
    haltegruende: gruende,
  };
}

/**
 *  LA CHAÎNE ENTIÈRE : celle de la clé, complétée par ce qui est parti.
 *  `kv` est la chaîne que l'appelant a déjà (objekt.js#versionsKette) ;
 *  `vomArchiv` rend les fiches archivées de cette racine. Une fiche présente
 *  des deux côtés n'apparaît QU'UNE fois, et c'est celle de la CLÉ qui gagne :
 *  elle est la source (le passage archive puis retire ; entre les deux, la
 *  clé a le dernier mot).
 *  Le tri est `versionsOrdnung`, le même partout — chemin KV = chemin serveur.
 */
export function ketteVereinen(kv, archiv) {
  const aus = new Map();
  for (const d of (Array.isArray(archiv) ? archiv : []).map(normDokument).filter(Boolean)) aus.set(d.id, d);
  for (const d of (Array.isArray(kv) ? kv : []).map(normDokument).filter(Boolean)) aus.set(d.id, d);
  return [...aus.values()].sort(versionsOrdnung);
}

/**
 *  LA CHAÎNE D'UN ÉCRAN, COMPLÉTÉE — OU LA MÊME, À L'IDENTIQUE.
 *
 *  Rien à ajouter (archive vide, pas encore lue, porte en panne) : rend
 *  `kette` ELLE-MÊME, la même référence. Ce n'est pas une optimisation : les
 *  écrans passent la chaîne à des `useMemo` et à un `useEffect` qui fait
 *  sauter MaDokument vers la version non dépassée (ablage R35) ; un tableau
 *  neuf à chaque rendu relancerait ce saut en boucle. L'interrupteur éteint
 *  doit être INVISIBLE, pas « presque invisible ».
 *
 *  C'est la décision entière du crochet `useVolleVersionsKette`
 *  (useVersionenArchiv.js) : lui ne fait que lire l'archive et appeler ceci.
 *  Elle est ici parce qu'elle se MESURE ici — le banc de la maison rend les
 *  composants par `renderToStaticMarkup`, qui n'exécute aucun `useEffect` :
 *  un banc de crochet y mesurerait l'état de départ et rien d'autre.
 */
export function ketteErgaenzt(kette, archiv) {
  if (!Array.isArray(archiv) || !archiv.length) return kette;
  return ketteVereinen(kette, archiv);
}

// ============================================================
//  LE BRANCHEMENT. Tout ce qui suit touche au monde ; la règle au-dessus, non.
//  Imports paresseux : ni supabase.js ni backendFlag.js au chargement (les
//  bancs purs de la règle se rendent sans eux).
// ============================================================

/** L'INTERRUPTEUR. ÉTEINT au moindre doute — c'est le Standard et l'état de
 *  Prod : sans lui, aucune fiche ne part d'elle-même. Il ne tient que
 *  l'ÉCRITURE ; depuis R3 (#36), LIRE ne passe plus par ici. Asynchrone parce
 *  que `backendFlag` est chargé paresseusement ; les portes d'ablage.js sont
 *  asynchrones de toute façon. Les bancs passent l'interrupteur à la main
 *  (`schalter`) plutôt que de bricoler un global : une porte qui lit un global
 *  ne se mesure pas deux fois de suite dans le même processus. */
export async function archivAktiv({ schalter = null } = {}) {
  if (typeof schalter === "boolean") return schalter;
  try {
    const { schalterAn } = await import("../../data/backendFlag.js");
    return schalterAn(ARCHIV_DOMAENE);
  } catch { return false; }
}

/** Les fiches archivées d'une racine, par la porte `dokumente_versionen_lesen`.
 *  `[]` quand il n'y en a pas, quand le droit manque, ou quand la porte est
 *  absente (base d'avant la migration) — jamais un jet : une chaîne qui ne se
 *  complète pas reste la chaîne de la clé, et l'écran montre ce qu'il a. */
export async function archivKette(wurzel, opts = {}) {
  return (await archivKetteStand(wurzel, opts)).kette;
}

/** l-revue-b (11.11.2026) — la même lecture, AVEC son état : `gelesen` vaut
 *  `false` quand la porte a jeté ou rendu autre chose qu'une chaîne (hors
 *  ligne, 503, droit, porte absente). L'appelant qui MÉMORISE la réponse
 *  (`archivNachladen`) ne retient pas une panne comme « pas d'archive ». */
export async function archivKetteStand(wurzel, { demo = false, rpc = null } = {}) {
  const w = String(wurzel == null ? "" : wurzel).trim();
  if (!w) return { kette: [], gelesen: true };
  try {
    const ruf = rpc || (async (p) => {
      const { supabase } = await import("../../supabase.js");
      const { data, error } = await supabase.rpc("dokumente_versionen_lesen", p);
      if (error) throw error;
      return data;
    });
    const r = await ruf({ p_wurzel: w, p_demo: !!demo });
    if (!r || typeof r !== "object" || !Array.isArray(r.kette)) return { kette: [], gelesen: false };
    return { kette: r.kette.map(normDokument).filter(Boolean), gelesen: true };
  } catch { return { kette: [], gelesen: false }; }
}

/** r3638 · 01.11.2026 — UNE PORTE EN PANNE NE SE TAIT PLUS. Mesuré en
 *  Staging (Deploy, 01:35Z) : « An den Sakra senden » (lnb) → la porte
 *  `dokument_version_archivieren` rendait 403 42501 « permission denied for
 *  table dokumente_versionen », et rien ne le disait. Les réponses de la porte
 *  (`ok`, `gehalten`, `kollision`, `schalter_aus` …) restent des réponses ; une
 *  porte qui JETTE (`grund: "porte"`) devient une trace nommée au Verlauf du
 *  document. Rend les détails de cette trace, ou `null` quand il n'y a rien à
 *  dire. Le geste, lui, reste bon : la version neuve est déjà rangée. */
export function archivFehlerSpur(r, alt = null) {
  if (!r || typeof r !== "object" || r.ok || r.grund !== "porte") return null;
  const d = alt && typeof alt === "object" ? alt : {};
  return {
    wurzel: d.wurzel || d.id || null, version: d.version == null ? null : d.version,
    fehler: String(r.fehler || "unbekannt").slice(0, 300),
  };
}

/** UNE version dépassée s'en va, par la porte serveur — qui juge elle-même.
 *  Rend `{ ok, grund? }` et ne jette pas : un départ qui n'a pas lieu n'est
 *  pas une erreur du geste qui l'a déclenché. Le geste (la version NEUVE) est
 *  déjà rangé ; l'archivage de l'ancienne est un ménage, pas une condition. */
export async function versionArchivieren(key, id, version, { rpc = null } = {}) {
  const i = String(id == null ? "" : id).trim();
  if (!i || version == null) return { ok: false, grund: "ohne_id" };
  try {
    const ruf = rpc || (async (p) => {
      const { supabase } = await import("../../supabase.js");
      const { data, error } = await supabase.rpc("dokument_version_archivieren", p);
      if (error) throw error;
      return data;
    });
    const r = await ruf({ p_key: key, p_id: i, p_version: version });
    return r && typeof r === "object" ? r : { ok: false, grund: "leer" };
  } catch (e) { return { ok: false, grund: "porte", fehler: String((e && e.message) || e) }; }
} /** HF13 (17.11.2026) · `dokumente:archiv_nachholen` = "an" (clé neuve, AUS) — un refus DOUX de la porte (blob en rattrapage, ligne tenue, version dépassée) se rattrape : on attend que le cron de la minute soit passé, on RELIT la version de la clé, on redemande ; au plus trois fois. Le serveur rejuge chaque fois. `warte`, `kopf`, `rpc` : injectables (banc). Ne jette pas. */ export const ARCHIV_NACHHOLEN_SCHALTER = "dokumente:archiv_nachholen"; export const ARCHIV_NACHHOLEN_GRUENDE = Object.freeze(["nachzug_ausstehend", "beschaeftigt", "kollision"]); export const ARCHIV_NACHHOLEN_WARTEN_MS = 75000; export async function archivNachholen({ key, alt, rpc = null, kopf = null, warte = null, max = 3 } = {}) { const id = alt && alt.id ? String(alt.id).trim() : ""; if (!id) return { ok: false, grund: "ohne_id", versuche: 0 }; const schlafe = warte || ((ms) => new Promise((r) => setTimeout(r, ms))); const lies = kopf || (async (k) => { const { sKopf } = await import("../storage.js"); return sKopf(k); }); let letzter = { ok: false, grund: "ohne_version" }; for (let n = 1; n <= max; n++) { await schlafe(ARCHIV_NACHHOLEN_WARTEN_MS); let k = null; try { k = await lies(key); } catch { k = null; } if (!k || k.v == null) { letzter = { ok: false, grund: "ohne_version" }; if (n === max) return { ...letzter, versuche: n }; continue; } const r = await versionArchivieren(key, id, k.v, { rpc }); if (r && r.ok) return { ok: true, versuche: n }; letzter = r || { ok: false, grund: "leer" }; if (!ARCHIV_NACHHOLEN_GRUENDE.includes(letzter.grund) || n === max) return { ...letzter, versuche: n }; } return { ...letzter, versuche: max }; }
