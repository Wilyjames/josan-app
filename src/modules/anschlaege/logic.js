// ============================================================
//  Schwarzes Brett — logique PURE des annonces (Anschläge).
//  (PLAN-V2 §2.8 / §7-P6 ; « le centre des messages doit être refondé ».)
//
//  Une annonce (Anschlag) : titre + texte + pièce jointe optionnelle, une
//  ZIELGRUPPE (tous, ou un ensemble de rôles/groupes) et une validité
//  (gueltigBis). Accusés de lecture (anschlag_lesungen) : qui a lu quoi.
//  Remplace/absorbe l'ancien « Schwarzes Brett » legacy (state:brett /
//  state:brettack) — voir migriereBrett().
//
//  Testable sans React ni base.
// ============================================================
import { clean, slug, emLow } from "../../lib/format.js";
import { berlinTag } from "../../lib/dates.js"; import { gesehenGueltig } from "./versionSigniert.js";   // n°94 : la signature-objet se juge par la version vue
// S62 (05.09) — le libellé allemand d'un profil de bureau, et le prénom dont
// l'écran fabrique sa clé de signature. Deux constantes pures : `roles.js` ne
// tire que `format.js`, il n'entre donc aucune base ni aucun React ici.
import { DROLE_LABEL, vornameVon, darfSchreiben, istProfil, schreibRechteAktuell } from "../../lib/roles.js";

// ------------------------------------------------------------
//  Zielgruppen (destinataires d'une annonce)
// ------------------------------------------------------------
export const ZIELGRUPPE_ALLE = "alle";

/** Options proposées à la création (labels = clés i18n DE). */
export const ZIELGRUPPEN = [
  { id: "alle",         label: "Alle" },
  { id: "mitarbeiter",  label: "Alle Mitarbeiter" },
  { id: "sakra",        label: "Sakras" },
  { id: "dispo",        label: "Disposition (alle Profile)" },
];

/** Tokens d'appartenance d'un lecteur — sert au filtrage par Zielgruppe.
 *  MA : ["mitarbeiter" (+"sakra")] ; Dispo : ["dispo", <drole>]. */
export function leserTokens({ istDispo = false, drole = null, istSakra = false } = {}) {
  if (istDispo) return ["dispo", ...(drole ? [drole] : [])];
  return ["mitarbeiter", ...(istSakra ? ["sakra"] : [])];
}

/** Une annonce est-elle destinée à ce lecteur (selon sa Zielgruppe) ? */
export function sichtbarFuer(anschlag, tokens = []) {
  const z = anschlag && anschlag.zielgruppe;
  if (!z || z === ZIELGRUPPE_ALLE) return true;
  const liste = Array.isArray(z) ? z : [z];
  if (liste.includes(ZIELGRUPPE_ALLE)) return true;
  return liste.some((t) => tokens.includes(t));
}

// ------------------------------------------------------------
//  Test final 10.08 · DÉFAUT n°52 — UN AVIS QUI EXIGE UN ACCUSÉ SANS
//  PRÉVENIR PERSONNE.
//
//  Mesuré à l'écran : un Anschlag publié vers « Disposition (alle Profile) »
//  n'émettait AUCUNE notification. Le module n'a jamais touché la cloche —
//  aucune ligne, nulle part. Le destinataire ne le découvrait qu'en ouvrant
//  par hasard l'écran des Mitteilungen.
//
//  Or l'annonce est ADRESSÉE (elle a une Zielgruppe) et elle RÉCLAME une
//  preuve de lecture (Lesebestätigung). Demander à quelqu'un de confirmer
//  qu'il a lu une chose dont on ne l'a jamais averti, c'est la même faute que
//  le n°31 : un fait écrit sans destinataire.
//
//  Cette fonction dit QUI doit être prévenu — en logique pure, pour que la
//  règle vive à un seul endroit.
// ------------------------------------------------------------
/** Adresses de cloche visées par un Anschlag : `ma:<id>` et `dispo:<drole>`.
 *
 *  `mitarbeiter` : [{ id, name, funktion }]  ·  `droles` : ["master", …]
 *  `istSakra(m)` : reconnaît un Sakra (sa fonction), pour la Zielgruppe dédiée.
 */
export function anschlagEmpfaenger(anschlag, quellen = {}) { const { mitarbeiter = [], droles = [], istSakra = () => false } = quellen || {};
  const z = (anschlag && anschlag.zielgruppe) || ZIELGRUPPE_ALLE;
  const liste = Array.isArray(z) ? z : [z];
  const alle = liste.includes(ZIELGRUPPE_ALLE);
  const out = new Set();

  const willMa = alle || liste.includes("mitarbeiter");
  const willSakra = liste.includes("sakra");
  if (willMa || willSakra) {
    for (const m of mitarbeiter || []) {
      if (!m || !m.id) continue;
      if (willMa || istSakra(m)) out.add("ma:" + m.id);
    }
  }

  // « dispo » vise tous les profils de bureau ; un rôle nommé ne vise que lui.
  const willDispo = alle || liste.includes("dispo"); const besetzt = besetzteRollen(quellen);   // AUDIT2-1113 A2-gestes-10 (interrupteur AUS) : annuaire chargé → seuls les rôles qu'une personne porte
  for (const d of droles || []) {
    if (!d || (besetzt && !besetzt.has(d))) continue;
    if (willDispo || liste.includes(d)) out.add("dispo:" + d);
  }
  return [...out];
}

// ------------------------------------------------------------
//  R16 A13 — « L'AUSHANG PUBLIÉ ARRIVAIT À LA CLOCHE SANS SON IDENTITÉ »
//  (02.09.2026, agents).
//
//  hooks.js l.82 construisait la cible ainsi :
//     { ...(r || {}), ...payload, id: (r && r.id) || payload.id }
//  Or `anschlaegeRepository.erstellen` rend { store, anschlag } : il n'existe
//  AUCUN `r.id`, et l'écran ne passe pas d'id. La cible partait donc sans id —
//  et `notificationsRepository.sende` AJOUTE quand l'avis n'a pas d'id au lieu
//  de remplacer. Republier (ou double-cliquer « Veröffentlichen ») empilait des
//  cloches jumelles dont aucune ne disait de quel Aushang elle parlait. Le banc
//  n°52 ⑬ promettait l'inverse, mais il testait `anschlagNotif` avec un id
//  déjà posé : la fonction était verte, le câblage troué.
//
//  La cible se construit désormais sur l'annonce TELLE QU'ÉCRITE (elle porte
//  son id), complétée du payload pour ce que le magasin ne renvoie pas.
// ------------------------------------------------------------
export function anschlagZiel(payload = {}, ergebnis = null) {
  const geschrieben = (ergebnis && ergebnis.anschlag) || null;
  return {
    ...(payload || {}),
    ...(geschrieben || {}),
    id: (geschrieben && geschrieben.id) || (payload && payload.id) || null,
  };
}

// ------------------------------------------------------------
//  R16 A12 — « UNE DATE DE FIN NON NORMALISÉE FAIT DISPARAÎTRE L'ANNONCE EN
//  SILENCE » (02.09.2026, agents).
//
//  `new Date(bis + "T23:59:59")` supposait que `gueltigBis` soit TOUJOURS un
//  YYYY-MM-DD nu — ce que rend l'<input type="date"> de SchwarzesBrett.jsx,
//  et lui seul. Un horodatage complet (restauration de backup : state:anschlaege
//  passe par lib/backup.js, import, tout autre appelant) donnait
//  « 2026-12-31T00:00:00.000ZT23:59:59 » → Invalid Date → `false` : l'avis
//  quittait la vue de TOUS les lecteurs sans un mot, pendant qu'`alleAnschlaege`
//  (vue gestion) continuait de l'afficher. Deux écrans, deux vérités.
//
//  On normalise donc AVANT de comparer ; et une date qu'on n'arrive pas à lire
//  ne cache plus rien — montrer un avis un jour de trop se voit et se corrige,
//  le cacher en silence ne se voit jamais.
// ------------------------------------------------------------
/** Le JOUR (YYYY-MM-DD) d'un `gueltigBis`, ou `null` s'il est illisible. */
export function gueltigBisTag(bis) {
  if (bis instanceof Date) return isNaN(bis.getTime()) ? null : berlinTag(bis);   // audit modA 08.12 : le jour de Berlin, pas celui de l'appareil
  const s = clean(bis);
  if (!s) return null;
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);           // 2026-12-31[T…]
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const de = s.match(/^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})$/); // 31.12.2026
  if (de) return `${de[3]}-${de[2].padStart(2, "0")}-${de[1].padStart(2, "0")}`;
  return null;
}

/** Encore valide ? (pas de date de fin, ou date de fin ≥ aujourd'hui.) */
/** R3.3 (Koordinator-Entscheid) — liegt ein « Gültig bis » schon in der
 *  Vergangenheit ? Beim ANLEGEN fragt das Brett dann nach : der Aushang wäre
 *  sofort für alle Leser unsichtbar (`istGueltig`). Beim Bearbeiten nicht —
 *  dort ist « gestern » der Weg, einen Aushang außer Kraft zu setzen (S62). */
export function gueltigBisVorbei(gueltigBis, now = new Date()) {
  return !!gueltigBisTag(gueltigBis) && !istGueltig({ gueltigBis }, now);
}

export function istGueltig(anschlag, now = new Date()) {
  const bis = anschlag && anschlag.gueltigBis;
  if (!bis) return true;
  const tag = gueltigBisTag(bis);
  if (!tag) return true; // illisible → on ne retire RIEN de la vue en silence
  // audit modA 08.12 — LE JOUR DE BERLIN. « minuit local » et « 23:59:59 local » suivaient le fuseau de
  // l'APPAREIL : un téléphone resté à l'heure d'ailleurs (ou un banc en UTC) gardait l'avis en vigueur une
  // heure de trop, ou le retirait trop tôt. Deux jours ISO se comparent comme deux chaînes.
  const heute = berlinTag(now);
  return !heute || tag >= heute;
}

// ------------------------------------------------------------
//  Listes
// ------------------------------------------------------------
/** Toutes les annonces triées, la plus récente d'abord. */
export function alleAnschlaege(store) {
  const arr = (store && Array.isArray(store.items) ? store.items : []).filter(Boolean);   // 11.11 : une entrée nulle ne blanchit plus l'écran
  arr.sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
  return arr;
}

/** Annonces visibles pour un lecteur (Zielgruppe ∩ tokens) et encore valides. */
export function anschlaegeFuer(store, tokens = [], now = new Date()) {
  return alleAnschlaege(store).filter((a) => istGueltig(a, now) && sichtbarFuer(a, tokens));
}

/** M3 fix-gros2 (08.12.2026) · BLOQUANT 1 — LES AUSHÄNGE DU DOSSIER D'UN CHANTIER.
 *  Le Baustellen-Postfach montrait les cinq derniers Aushänge de TOUTE la maison,
 *  sans la Zielgruppe : un profil y lisait ce que le Brett lui cache. Ici, la même
 *  règle que le Brett (`anschlaegeFuer`) et, quand l'Aushang nomme une Baustelle
 *  (`baustelleKey`, sinon `baustelle` = titre), seulement CE chantier. Un Aushang
 *  sans Baustelle vaut pour toute la maison : il reste, s'il est destiné au lecteur.
 *  Fuite entre profils : corrigée SANS interrupteur. */
export function anschlaegeFuerBaustelle(store, tokens = [], baustelle = null, now = new Date()) {
  const key = clean(baustelle && baustelle.key);
  const titel = clean(baustelle && baustelle.title).toLowerCase();
  return anschlaegeFuer(store, tokens, now).filter((a) => {
    const ak = clean(a.baustelleKey);
    const at = clean(a.baustelle).toLowerCase();
    if (ak) return !!key && ak === key;
    if (at) return !!titel && at === titel;
    return true;
  });
}

// ------------------------------------------------------------
//  Accusés de lecture
// ------------------------------------------------------------
/** A-t-il déjà lu cette annonce ? */
export function hatGelesen(lesungen, anschlagId, leserId) {
  if (!leserId) return false;
  const l = (lesungen || {})[anschlagId] || {};
  return !!l[leserId];
}

/** Une clé de lecture appartenant à la DISPOSITION, pas à un Mitarbeiter.
 *  `d:<email>` est la clé par personne (dpAvatarId) ; `drole:<rôle>` est
 *  l'ancienne clé par rôle, laissée reconnaissable pour que les lectures
 *  historiques ne polluent plus le compte. */
export const istDispoLesung = (k) => /^(d:|drole:)/.test(String(k || ""));

// ------------------------------------------------------------
//  05.09.2026, scenario terrain S72 — UNE SIGNATURE NE VAUT QUE POUR LE
//  TEXTE QU ELLE A SIGNE.
//
//  S72 pose la question centrale mot pour mot : « la modification remet-elle
//  a zero les accuses de lecture ? Oui, quand la modification touche le fond
//  (`titel`/`text`) » ; tableau d impact : `lesungenBilanz` « 1/6 → 0/6 » ;
//  signature d echec : « la modification garde les anciens accuses (donc
//  "tout le monde a lu" un texte que personne n a lu) ».
//
//  DEUX DOCTRINES ECRITES SEMBLAIENT S OPPOSER — ELLES NE S OPPOSENT PAS.
//  Le depot dit depuis le 02.09 (decision de Proprietaire, les 245) et le 04.09
//  (R7, `aendern`) qu une signature DATE UN FAIT : Ayse a bien lu, le 24.09 a
//  11 h 05, le texte d alors ; l effacer detruirait une preuve VRAIE, et
//  `aendern` ne touche pas `state:anschlag_lesungen` d un octet.
//  S72 dit qu apres correction du fond, le compteur doit retomber a 0.
//  Les deux tiennent ensemble des qu on cesse de confondre GARDER une
//  signature et la COMPTER pour le texte d aujourd hui : on garde tout
//  (le magasin est intact, le Verlauf porte toujours `signaturenBehalten`),
//  et on ne compte comme lue que la signature POSTERIEURE au dernier
//  changement de fond. Rien n est detruit, rien n est menti.
//
//  `inhaltGeaendertAm` (pose par `repository.aendern`, et par lui seul) ne
//  bouge QUE si `titel` ou `text` a reellement change : corriger la seule
//  Zielgruppe ou la seule date de fin n invalide aucune signature (bord 1 de
//  S72 : « Silke enregistre la modification deux fois → une seule remise a
//  zero »), et une annonce d avant ce jour n en porte pas — son bilan est
//  donc exactement celui d hier.
// ------------------------------------------------------------
/** Horodatage du dernier changement de FOND d'une annonce (ou `null`). */
export function inhaltStandVon(anschlag) {
  return (anschlag && anschlag.inhaltGeaendertAm) || null;
}

/** Cette signature porte-t-elle sur le texte ACTUEL ?
 *  Deux ISO se comparent comme deux chaînes (même règle que MaAnschlaege). */
export function lesungGueltig(anschlag, wann) {
  const stand = inhaltStandVon(anschlag); if (wann && typeof wann === "object") return gesehenGueltig(stand, wann);   // n°94 (21.11) : signature { wann, stand } → la version, pas deux horloges
  if (!stand) return !!wann;
  if (!wann) return false;
  return String(wann) > String(stand);
}

// ============================================================
//  07.10.2026 — CE QU'UNE PERSONNE A ENCORE À CONFIRMER, ET POURQUOI.
//
//  Concept SMART, table des rôles : « Sakra : consigne modifiée depuis sa
//  dernière consultation ». `offeneLesebestaetigungen` rend un COMPTE par
//  personne (le bandeau du Wochenplan n'a besoin que de lui) ; la Mappe du
//  Mitarbeiter, elle, doit dire QUEL avis et POURQUOI : jamais confirmé
//  (« neu »), ou confirmé sur un texte qui a changé depuis (« geaendert »).
//  Mêmes règles, appelées et non recopiées : `istGueltig`, `sichtbarFuer`,
//  `hatGueltigGelesen`.
//
//  `null` quand l'une des deux sources n'a pas été lue : « rien à confirmer »
//  serait alors un fait inventé. `[]` = lu, et tout est confirmé.
// ============================================================
export function aushaengeZuBestaetigen(anschlaege, lesungen, leser = {},
  { jetzt = new Date() } = {}) {
  if (anschlaege == null || lesungen == null) return null;
  const id = leserId(leser);
  if (!id) return null;
  const tokens = leserTokens({ istSakra: !!(leser && leser.istSakra) });
  return alleAnschlaege(anschlaege)
    .filter((a) => istGueltig(a, jetzt) && sichtbarFuer(a, tokens) && !hatGueltigGelesen(a, lesungen, id))
    .map((a) => {
      const wann = ((lesungen || {})[a.id] || {})[id] || null;
      return { id: a.id, titel: a.titel || "", grund: wann ? "geaendert" : "neu",
        geaendertAm: inhaltStandVon(a) || a.geaendertAm || null };
    });
}

/** A-t-il lu la VERSION ACTUELLE de cette annonce ?
 *  R3.3 : `leserId` peut être une LISTE de clés de la même personne (sa clé
 *  d'aujourd'hui et celles qu'elle portait avant, voir `dispoLeser`). */
export function hatGueltigGelesen(anschlag, lesungen, leserId) {
  const ids = (Array.isArray(leserId) ? leserId : [leserId]).filter(Boolean);
  if (!ids.length || !anschlag) return false;
  const fuer = (lesungen || {})[anschlag.id] || {};
  return ids.some((k) => lesungGueltig(anschlag, fuer[k] || null));
}

/** Bilan de lecture d'une annonce : { gelesen, gesamt }.
 *
 *  Test final 11.08 · DÉFAUT n°54 (2ᵉ moitié) — LE RATIO MÉLANGEAIT DEUX
 *  POPULATIONS. On comptait TOUTES les clés de lecture — Mitarbeiter ET
 *  Disposition — contre un `gesamt` qui ne compte QUE les Mitarbeiter. Le
 *  ratio pouvait donc dépasser son propre total (« 5/3 gelesen ») et ne
 *  mesurait plus rien : c'est ce qui rendait la Lesebestätigung illisible.
 *
 *  On compte désormais dans la MÊME population que `gesamt`. Les lecteurs de
 *  la Disposition restent visibles à part — un chiffre écarté doit rester un
 *  chiffre, jamais disparaître. */
/*  S72 — 4ᵉ paramètre `anschlag` : sans lui, le bilan est celui d'avant, au
 *  chiffre près (une annonce sans `inhaltGeaendertAm` ne perd rien). Avec lui,
 *  les signatures ANTÉRIEURES au dernier changement de fond sortent du compte
 *  et se disent à part (`veraltet`) — un chiffre écarté reste un chiffre. */
export function lesungenBilanz(lesungen, anschlagId, gesamt = 0, anschlag = null) {
  const l = (lesungen || {})[anschlagId] || {};
  const keys = Object.keys(l);
  const alle = anschlag ? keys.filter((k) => lesungGueltig(anschlag, l[k])) : keys;
  const dispo = alle.filter(istDispoLesung).length;
  return { gelesen: alle.length - dispo, gesamt, dispo, alle: alle.length,
    veraltet: keys.length - alle.length };
}

/** Nombre d'annonces non lues par ce lecteur, dans une liste déjà filtrée.
 *  S72 : une annonce dont le fond a changé APRÈS ma signature redevient non
 *  lue — sinon le badge dirait « 0 neu » sur un texte que je n'ai pas lu. */
export function ungeleseneAnzahl(anschlaege, lesungen, leserId) {
  if (!leserId || (Array.isArray(leserId) && !leserId.filter(Boolean).length)) return 0;
  return (anschlaege || []).reduce((n, a) => n + (hatGueltigGelesen(a, lesungen, leserId) ? 0 : 1), 0);
}

// ------------------------------------------------------------
//  Fabrique
// ------------------------------------------------------------
export function baueAnschlag({ id, titel, text, dateiName, dateiId, zielgruppe, gueltigBis, von, vonRolle, ts } = {}) {
  const z = zielgruppe == null || zielgruppe === "" ? ZIELGRUPPE_ALLE : zielgruppe;
  return {
    id: id || ("an-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7)),
    titel: clean(titel) || kurzTitel(text) || "Aushang",
    text: anschlagText(text),
    dateiName: dateiName || null,
    dateiId: dateiId || null,
    zielgruppe: z === ZIELGRUPPE_ALLE ? ZIELGRUPPE_ALLE : (Array.isArray(z) ? z : [z]),
    gueltigBis: gueltigBis || null,
    von: von || "—",
    vonRolle: vonRolle || null,
    ts: ts || new Date().toISOString(),
  };
}

// ------------------------------------------------------------
//  Migration depuis l'ancien Schwarzes Brett (state:brett / state:brettack)
// ------------------------------------------------------------
/** Convertit les entrées legacy `brett` en Anschläge (Zielgruppe = alle) et
 *  reporte les accusés `brettack`. Idempotent : ne réimporte pas un id déjà
 *  présent dans `store.items`. Retour : { items, lesungen, migriert }. */
/** R16 A6 — « LA MIGRATION N'EST IDEMPOTENTE QUE SI L'ENTRÉE A UN ID »
 *  (02.09.2026, agents). Une entrée `state:brett` SANS id passait la garde
 *  (`vorhanden.has(undefined)` est toujours faux) et `baueAnschlag` lui
 *  fabriquait un id ALÉATOIRE : `migriereVomLegacy()` étant appelée au
 *  démarrage, le même vieil avis revenait en copie à chaque ouverture de
 *  l'app, chacune réclamant sa propre Lesebestätigung. L'id se déduit donc du
 *  CONTENU (horodatage + texte) : rejouer la migration retombe sur le même. */
function legacyAnschlagId(b) {
  if (b && b.id) return String(b.id);
  return "brett-" + slug(String((b && b.ts) || "") + "-" + String((b && b.text) || "")).slice(0, 48);
}

export function migriereBrett(brett = [], brettAck = {}, store = { items: [] }, lesungen = {}) {
  const vorhanden = new Set(((store && store.items) || []).map((a) => a && a.id));
  const neu = [];
  const neuLesungen = { ...(lesungen || {}) };
  let migriert = 0;
  for (const b of brett || []) {
    if (!b) continue;
    const bId = legacyAnschlagId(b);
    if (vorhanden.has(bId)) continue;
    vorhanden.add(bId); // deux entrées identiques dans le MÊME lot ne font qu'une
    const a = baueAnschlag({
      id: bId, titel: b.wichtig ? "Wichtig" : "Aushang", text: b.text,
      von: b.von || "Disposition", zielgruppe: ZIELGRUPPE_ALLE, ts: b.ts,
    });
    a.migriert = true;
    neu.push(a);
    // brettAck[id] = { <leserId>: iso } → repris tel quel (mêmes ids lecteur).
    const ack = (brettAck || {})[b.id != null ? b.id : bId];
    if (ack && Object.keys(ack).length) neuLesungen[bId] = { ...ack };
    migriert++;
  }
  return {
    items: [...((store && store.items) || []), ...neu],
    lesungen: neuLesungen,
    migriert,
  };
}

// ------------------------------------------------------------
//  04.09.2026 — R7 · « 2/6 » NE DIT PAS QUI MANQUE.
//
//  (SZENARIEN S62 / l.113 : « `lesungenBilanz` ne rend que des nombres,
//  l'écran n'affiche qu'un ratio 2/6 ».) Un ratio est une statistique : on ne
//  peut RIEN en faire. Quatre noms, si — on va les voir, on les appelle, on
//  leur renvoie la cloche. C'est la même leçon que `ohneNamen` du GeoLauf
//  (« 25 / 69 » → la liste des hommes sans adresse) et que `reparaturenListe`
//  d'E9 : un constat qui ne nomme personne ne se répare jamais.
//
//  On NOMME dans la même population que le dénominateur — et, depuis S62
//  (05.09.2026), les DEUX populations que ce dénominateur contient.
// ------------------------------------------------------------
//  05.09.2026 — S62 · « ERINNERN » NE RELANÇAIT QUE LES OUVRIERS.
//  (ENTSCHEIDUNGEN-26-2026-09-05.md, dernière ligne : « S62 — “Erinnern” vers
//  le bureau : une signature de bureau se range sous `d:<slug>`, pas
//  `ma:<id>` ».)
//
//  MESURE DU TORT. Un Aushang `zielgruppe: alle` vise DEUX populations :
//  `anschlagEmpfaenger` rend `ma:<id>` pour les ouvriers et `dispo:<rôle>`
//  pour les profils de bureau — et c'est CETTE liste qui remplit aussi le
//  dénominateur affiché. Or cette fonction jetait tout ce qui ne commençait
//  pas par `ma:`, et le geste ③ des hooks recollait « ma: » devant chaque id.
//  Les quatorze profils de bureau comptaient donc dans le rapport et ne
//  recevaient JAMAIS la relance : un chiffre qui monte sans que personne ne
//  soit appelé, c'est le n°52 à l'envers.
//
//  POURQUOI LE FILTRE EXISTAIT. Les deux populations ne signent pas sous la
//  même clé. Un ouvrier signe sous son id NU (`leserId`, `me.id`) ; le bureau
//  signe sous une clé par PERSONNE — `d:` + le prénom de l'acteur de session
//  (App.jsx, écran des Mitteilungen) — ou, pour les lectures d'avant le n°54,
//  sous `drole:<rôle>`. Trois formes, une seule question : « la personne
//  derrière CETTE adresse a-t-elle signé ? »
//
//  UNE SEULE FONCTION Y RÉPOND — `leserAdresse` — et les deux gestes
//  l'appellent. La règle du QUI EST VISÉ ne bouge pas d'un mot : elle reste
//  `anschlagEmpfaenger`, c'est-à-dire `sichtbarFuer` + `leserTokens`. Ce qui
//  change ici est la TRADUCTION d'une adresse en clés de signature, rien
//  d'autre — et le n°54 tient toujours, parce que `lesungenBilanz` continue
//  de compter ses deux colonnes à part.
// ------------------------------------------------------------
/** L'annuaire des profils de bureau, normalisé. `quellen.dispoProfile` accepte
 *  la forme sous laquelle la maison le range (`state:dispoprofiles` : un objet
 *  e-mail → fiche) comme une simple liste de fiches. */
function dispoProfile(quellen) {
  const src = (quellen && quellen.dispoProfile) || null;
  const paare = Array.isArray(src)
    ? src.map((p) => [(p && p.email) || "", p])
    : Object.entries(src || {});
  return paare
    .map(([schluessel, p]) => ({
      drole: clean(p && p.drole),
      name: clean(p && p.name),
      email: clean((p && p.email) || schluessel),
    }))
    .filter((p) => p.drole);
}

/** Toutes les clés sous lesquelles la signature de CETTE personne de bureau
 *  peut se trouver dans `state:anschlag_lesungen`. Elles désignent la même
 *  personne : en accepter plusieurs ne mélange donc aucun rôle. */
function dispoLesungSchluessel(p, alle = [p]) {
  const out = [];
  const vor = vornameVon(p.name);
  // R3.3 · Signatur je Person — la clé d'AUJOURD'HUI est l'e-mail (plus bas,
  // `emLow`). Celle d'avant, `d:` + prénom, ne désigne cette personne que si
  // personne d'autre au bureau ne porte ce prénom : sinon deux « Anna »
  // signaient l'une pour l'autre. Ambiguë, elle ne compte plus pour personne
  // (« bitte erneut bestätigen »).
  if (vor && eindeutigUnter(alle, (x) => slug(vornameVon(x.name)), slug(vor))) out.push("d:" + slug(vor));
  // Le nom entier, quand l'acteur en porte un (rejeu, import, restauration) — même règle.
  if (p.name && slug(p.name) !== slug(vor) && eindeutigUnter(alle, (x) => slug(x.name), slug(p.name)))
    out.push("d:" + slug(p.name));
  // Et l'e-mail, sous ses deux graphies : `slug` quand le profil n'a aucun nom
  // (App.jsx retombe alors sur l'e-mail), `emLow` pour la clé `dpAvatarId` que
  // le reste de la maison emploie (photo, Showroom, chat).
  if (p.email) { out.push("d:" + slug(p.email)); out.push("d:" + emLow(p.email)); }
  return out;
}

/** Exactement UN profil porte cette valeur ? */
function eindeutigUnter(profile, wert, v) {
  return !!v && profile.filter((x) => x && wert(x) === v).length === 1;
}

/** R3.3 · Inhaber-Entscheid — SIGNATUR JE PERSON. Le bureau signait sous
 *  `d:` + le PRÉNOM de l'acteur de session : deux personnes du même prénom
 *  partageaient donc une signature. La clé est désormais l'e-mail du compte
 *  (`d:` + emLow, la clé `dpAvatarId` de la maison).
 *
 *  Règle de transition (Koordinator) : une ancienne signature `d:Vorname`
 *  reste valable SEULEMENT si ce prénom est unique au bureau ; sinon la
 *  personne relit et confirme à nouveau. Rend `{ id, frueher }` : `id` est la
 *  clé sous laquelle on signe, `frueher` les anciennes clés qu'on accepte
 *  encore pour « déjà lu ». Sans e-mail, rien ne change : la clé d'avant. */
export function dispoLeser({ email = "", name = "", drole = "" } = {}, quellen = {}) {
  const em = clean(email);
  const n = clean(name);
  if (!em) return { id: n ? "d:" + slug(n) : (drole ? "drole:" + drole : null), frueher: [] };
  const id = "d:" + emLow(em);
  const alle = dispoProfile(quellen);
  const ich = alle.find((p) => emLow(p.email) === emLow(em)) || { name: n, email: em, drole };
  const frueher = dispoLesungSchluessel({ ...ich, name: ich.name || n }, alle.length ? alle : [ich])
    .filter((k) => k !== id);
  return { id, frueher: [...new Set(frueher)] };
}

/** Le PORTEUR d'une adresse d'Anschlag : la même adresse pour la cloche, les
 *  clés sous lesquelles sa signature se range, et de quoi le nommer.
 *
 *  `ma:<id>`      → un ouvrier ; sa signature est rangée sous son id NU.
 *  `dispo:<rôle>` → un profil de bureau ; sa signature est rangée sous
 *                   `d:<clé de la personne>` ou `drole:<rôle>` (n°54).
 *
 *  @returns { an, art, id, drole, name, personen, schluessel } — ou `null` si
 *  l'adresse n'est d'aucune des deux formes : on n'invente pas un destinataire.
 */
export function leserAdresse(adresse, quellen = {}) {
  const a = String(adresse == null ? "" : adresse);
  if (a.startsWith("ma:")) {
    const id = a.slice(3);
    if (!id) return null;
    const m = ((quellen && quellen.mitarbeiter) || []).find((x) => x && x.id === id) || null;
    return { an: a, art: "ma", id, drole: null, name: (m && m.name) || id,
      personen: [], schluessel: [id] };
  }
  if (a.startsWith("dispo:")) {
    const drole = a.slice(6);
    if (!drole) return null;
    const traeger = dispoProfile(quellen).filter((p) => p.drole === drole);
    const schluessel = new Set(["drole:" + drole]);
    const alle = dispoProfile(quellen);
    for (const p of traeger) for (const k of dispoLesungSchluessel(p, alle)) schluessel.add(k);
    return { an: a, art: "dispo", id: drole, drole,
      // Le libellé ALLEMAND du profil, traduit chez le lecteur par `tt()` —
      // jamais figé dans la langue de celui qui écrit (même règle que le titre
      // d'une cloche). Sans libellé connu, le rôle nu : jamais un trou.
      name: DROLE_LABEL[drole] || drole,
      personen: traeger.map((p) => p.name).filter(Boolean),
      schluessel: [...schluessel] };
  }
  return null;
}

/** Les destinataires d'un Anschlag qui n'ont PAS signé — ouvriers ET profils
 *  de bureau, chacun avec l'adresse à laquelle on peut le relancer.
 *  @returns [{ an, art, id, drole, name, personen, schluessel }] — les ouvriers
 *  d'abord, puis le bureau, et par nom à l'intérieur de chaque population :
 *  une liste relue deux fois se lit deux fois dans le même ordre. */
/** R3.3 — wie viele angesprochene BÜRO-Profile haben gültig gelesen ? Das
 *  Brett zeigte « b.dispo / gesamtDispo » : Zähler = jede Signatur-Clé `d:*`
 *  (Personen), Nenner = angesprochene ROLLEN — « 2/1 Disposition », und der
 *  Satz widersprach der Liste « ohne Lesebestätigung ». Hier zählt dieselbe
 *  Regel wie `offeneLeser` : ein Profil, eine Adresse, gültig gelesen. */
export function dispoGelesenAnzahl(anschlag, lesungen, quellen = {}) {
  const gelesen = (lesungen || {})[(anschlag && anschlag.id) || ""] || {};
  return anschlagEmpfaenger(anschlag, quellen)
    .map((a) => leserAdresse(a, quellen))
    .filter((p) => p && p.art === "dispo")
    .filter((p) => p.schluessel.some((k) => lesungGueltig(anschlag, gelesen[k])))
    .length;
}

export function offeneLeser(anschlag, lesungen, quellen = {}) {
  // R3.3 — ein abgelaufener Aushang verlangt keine Lesebestätigung mehr : die
  // Leser sehen ihn nicht (`anschlaegeFuer`), « Erinnern » schickte sie also
  // zu einer Bestätigung, die niemand geben konnte.
  if (anschlag && !istGueltig(anschlag, (quellen && quellen.jetzt) || new Date())) return [];
  const gelesen = (lesungen || {})[(anschlag && anschlag.id) || ""] || {};
  return anschlagEmpfaenger(anschlag, quellen)
    .map((a) => leserAdresse(a, quellen))
    .filter(Boolean)
    // S72 — « qui n'a pas signé » vaut pour le texte D AUJOURD HUI : celui
    // dont la signature precede le dernier changement de fond y revient, et
    // le bouton « Erinnern » l atteint. Sans cela on relance 5 personnes sur
    // 6 alors que 6 doivent relire.
    .filter((p) => !p.schluessel.some((k) => lesungGueltig(anschlag, gelesen[k])))
    .sort((a, b) => (a.art === b.art
      ? String(a.name).localeCompare(String(b.name))
      : (a.art === "ma" ? -1 : 1)));
}

/** Petit utilitaire : id de lecteur stable pour un Mitarbeiter (id sinon slug). */
export function leserId(me) {
  return (me && (me.id || slug(me.name || ""))) || null;
}

// ------------------------------------------------------------
//  05.09.2026 — S62, LA CELLULE DU WOCHENPLAN QUI N'EXISTAIT PAS.
//
//  Le cahier (SZENARIEN-100-TERRAIN.md l.2409) : « 11 h 05 — Jörg planifie
//  Ionuț sur P-4103 le Lu 14.09 : le Wochenplan lui rappelle en bandeau
//  “Unterweisung nicht bestätigt” — mais NE BLOQUE PAS la planification. »
//  Tableau d'impact : « Wochenplan · bandeau d'avertissement sur Ionuț ·
//  Kasten P-4103, ligne Ionuț · avertissement affiché, planification
//  AUTORISÉE ». Signature d'échec nommée : « le bandeau du Wochenplan BLOQUE
//  la planification (nommer n'est pas condamner) ».
//
//  MESURÉ : le mot « Unterweisung » n'existait NULLE PART dans `src/` — ni
//  bandeau, ni règle, ni fonction. La cellule n'était pas « non lue », elle
//  était absente : celui qui planifie ne savait pas, à l'endroit où il
//  planifie, que l'homme n'a pas signé l'avis obligatoire.
//
//  AUCUNE RÈGLE NEUVE. Ce que « pas signé » veut dire est déjà écrit et déjà
//  employé par trois écrans : l'avis me VISE (`sichtbarFuer` + `leserTokens`),
//  il est ENCORE EN VIGUEUR (`istGueltig`), et ma signature porte sur le texte
//  D'AUJOURD'HUI (`lesungGueltig`, S72). Une quatrième copie de ces trois
//  tests aurait divergé au premier correctif ; celle-ci les APPELLE.
//
//  ET ELLE NE BLOQUE RIEN : c'est une fonction de LECTURE. Elle rend des
//  noms, jamais un verdict — la planification ne lui demande pas la
//  permission, elle lui demande de quoi prévenir.
// ------------------------------------------------------------
/** Qui, parmi ces personnes, doit encore signer un Aushang en vigueur ?
 *
 *  `personen` : [{ id, name, funktion }] — les gens planifiés sur ce Kasten.
 *  `istSakra(m)` : reconnaît un Sakra, pour la Zielgruppe dédiée (même
 *  fonction que celle passée à `anschlagEmpfaenger`).
 *  @returns [{ id, name, anzahl }] — trié par nom, [] si tout est signé.
 */
export function offeneLesebestaetigungen(anschlaege, lesungen, personen = [],
  { istSakra = () => false, jetzt = new Date() } = {}) {
  const liste = alleAnschlaege(anschlaege).filter((a) => istGueltig(a, jetzt));
  if (!liste.length) return [];
  const out = [];
  const gesehen = new Set();
  for (const p of personen || []) {
    const id = leserId(p);
    if (!id || gesehen.has(id)) continue;
    gesehen.add(id);
    const tokens = leserTokens({ istSakra: !!istSakra(p) });
    const anzahl = liste.filter((a) => sichtbarFuer(a, tokens)
      && !hatGueltigGelesen(a, lesungen, id)).length;
    if (anzahl) out.push({ id, name: (p && p.name) || id, anzahl });
  }
  return out.sort((a, b) => String(a.name).localeCompare(String(b.name)));
}

// 27.10.2026 (Release 3.1) — QUI LANCE LA BASCULE DU VIEUX BRETT AU DÉMARRAGE.
// Le Mitarbeiter n'a pas de règle pour state:anschlaege (trg_15), et un profil
// sans `anschlaege` est refusé par la base (20261027110000) : leur démarrage
// recevait un 403. La question se pose CHEZ L'APPELANT (App.jsx, bootVorab),
// pas dans la porte : la porte reste ce qu'elle était, et la session suivante
// d'un ayant droit migre. Acteur inconnu = on ne décide pas (la base juge).
export function brettMigrationErlaubt(akteur) {
  const drole = clean(akteur && akteur.drole);
  if (drole === "mitarbeiter") return false;
  return !(istProfil(drole) && !darfSchreiben("anschlaege", drole, schreibRechteAktuell()));
}

// ============================================================
//  11.11.2026 · audit du domaine (mod-anschlaege) — quatre petites règles,
//  posées EN FIN de fichier pour ne déplacer aucune ligne existante.
// ============================================================
/** Le TEXTE d'un Aushang tel qu'on le range : les SAUTS DE LIGNE restent.
 *  `clean()` écrasait tout blanc en une espace : un avis saisi sur cinq lignes
 *  (le champ est un <textarea>, l'écran le rend en `white-space:pre-wrap`)
 *  partait en un seul pavé — et ✎ rangeait le texte BRUT : une espace en fin
 *  de ligne passait pour un changement de fond et faisait tomber toutes les
 *  signatures. Une seule forme, à la création comme à la correction : chaque
 *  ligne nettoyée, au plus une ligne vide de suite. Texte d'une ligne = `clean`. */
export function anschlagText(x) {
  return String(x == null ? "" : x).replace(/\r\n?/g, "\n").split("\n")
    .map((zeile) => clean(zeile)).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Le titre tiré du texte (60 signes) — compté en SIGNES, pas en demi-signes :
 *  `.slice(0, 60)` coupait un emoji en deux et laissait « \uFFFD » au titre. */
export function kurzTitel(text) {
  return Array.from(clean(text)).slice(0, 60).join("");
}

/** Le JOUR LOCAL (YYYY-MM-DD) d'un horodatage ISO. `iso.slice(0, 10)` lisait
 *  le jour UTC : une correction faite à 00 h 30 s'affichait « Geändert am »
 *  la VEILLE. Illisible → les dix premiers signes, comme avant. */
export function tagLokal(iso) {
  const s = String(iso || "");   // un jour nu reste ce jour ; rien ne devient « 1970 »
  return (s.length > 10 && berlinTag(s)) || s.slice(0, 10);   // audit modA 08.12 : le jour de Berlin (lib/dates.js), pas celui de l'appareil
}

/** Combien de Mitarbeiter VISÉS ont valablement signé ? Le numérateur comptait
 *  toute clé de lecture qui n'est pas du bureau — donc aussi ceux que l'avis ne
 *  vise plus (Zielgruppe resserrée de « alle » à « sakra », Mitarbeiter parti) :
 *  « 3/1 gelesen », à côté de « 1 ohne Lesebestätigung ». Même règle que
 *  `dispoGelesenAnzahl` et `offeneLeser` : une adresse visée, sa signature. */
export function maGelesenAnzahl(anschlag, lesungen, quellen = {}) {
  const gelesen = (lesungen || {})[(anschlag && anschlag.id) || ""] || {};
  return anschlagEmpfaenger(anschlag, quellen)
    .filter((a) => a.startsWith("ma:") && lesungGueltig(anschlag, gelesen[a.slice(3)]))
    .length;
}

// AUDIT2-1113 · A2-gestes-10 — LE BRETT NE COMPTE PAS DES RÔLES QUE PERSONNE N'OCCUPE.
// Les appelants passent les 15 rôles (`["master", ...DROLE_ORDER]`) : avec un annuaire de 2 profils, tous deux
// signés, le Brett disait « 2/15 Disposition » et « Erinnern » sonnait 13 adresses que personne ne lit.
// Sous l'interrupteur `anschlaege:nur_besetzte_rollen` (AUS = la prod d'aujourd'hui) et SEULEMENT quand l'annuaire
// est chargé et non vide : un rôle sans titulaire n'est plus visé. « master » reste toujours visé (le compte du
// propriétaire n'est pas forcément dans l'annuaire). Fiche : docs/schalter/anschlaege-nur-besetzte-rollen.md.
export const NUR_BESETZTE_ROLLEN_SCHALTER = "anschlaege:nur_besetzte_rollen";
// L'interrupteur est lu par l'APPELANT (SchwarzesBrett.jsx) et voyage dans `quellen.nurBesetzteRollen` : ce module
// reste pur (sans import de la carte des interrupteurs), comme le reste de logic.js.
function besetzteRollen(quellen) {
  if (!(quellen && quellen.nurBesetzteRollen === true)) return null;
  const profile = dispoProfile(quellen || {});
  if (!profile.length) return null;
  return new Set(["master", ...profile.map((p) => p.drole)]);
}
