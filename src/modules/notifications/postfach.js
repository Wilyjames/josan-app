// ============================================================
//  POSTFACH DES PROFILS — les sous-boîtes de la boîte générale de l'app.
//
//  L'ORDRE DE PROPRIETAIRE (24.10.2026, Wortlaut) :
//    « chaque profil doit avoir son Postfach.. mais qui sont des
//      sous-Postfach du Postfach général de l'app » ;
//    « même les Mitarbeiter doivent avoir leur Postfach » ;
//    « l'administrateur est le Dieu de l'app, il voit tout, il sait tout,
//      il peut tout ».
//
//  CE QUE CE MODULE EST, ET CE QU'IL N'EST PAS. Il n'invente AUCUNE adresse :
//  les cinq formes de `an=` restent celles de logic.js — `dispo` (tronc
//  commun), `dispo:<drole>` (domaine ciblé), `ma:*` (tous les salariés),
//  `ma:<id>` (un salarié) et `konto:<id>` (un compte nommé, Q21). Un Postfach
//  n'est donc rien de neuf dans les données : c'est une LECTURE de ce qui
//  existe, groupée par DESTINATAIRE. Le Postfach général est l'UNION ; chaque
//  sous-Postfach en est une tranche.
//
//  LA DÉCISION FRAÎCHE DU 24.10, QUI COMMANDE TOUT LE RESTE :
//    « on ne doit pas voir ce que l'admin fait.. toutes les traces de l'admin
//      sont invisibles ».
//  Conséquence, et c'est la raison d'être de la moitié de ce fichier : la
//  consultation par l'Administrator de la boîte d'un autre n'écrit RIEN. Pas
//  de `gelesen_am` (doctrine n°302 — une quittance de lecture n'appartient
//  qu'à celui qui lit), pas de ligne de Verlauf, pas une clé de stockage
//  fabriquée. Ce module n'importe DONC aucune porte d'écriture : `sGet` et
//  rien d'autre. C'est une propriété que le banc lit dans la source
//  (sim5-postfach-profile), parce qu'une règle qu'on peut casser par
//  inadvertance n'est pas une règle.
//
//  ET LE COROLLAIRE CÔTÉ ÉCRAN : une boîte étrangère se lit comme une VUE
//  EMPRUNTÉE. Ce levier existe depuis le n°302 (`quittiert === false` :
//  « on navigue, on n'accuse rien »), et toutes les gardes du panneau
//  (« sans handler, pas de bouton ») y sont déjà pendues. On ne fabrique
//  donc aucun second régime de droits : `istFremdesPostfach` éteint le
//  levier d'hier, et les deux chemins qui journalisent par `spure`
//  (`notifications_alle_gelesen`, `notifications_lesemarkierung_
//  zurueckgenommen`) deviennent INATTEIGNABLES faute de bouton.
//
//  LA SOURCE DE L'UNION, dite franchement : `state:notifv2`, le sidecar que
//  les deux backends écrivent (Doppelschreiben du 24.07 — « elles
//  travaillent TOUJOURS sur le KV, qui reste écrit même en mode tables »).
//  C'est la seule clé qui porte le courrier de TOUT LE MONDE : la table, en
//  mode équipe, est bornée par la RLS au destinataire connecté, donc lire
//  « par les yeux » de quelqu'un d'autre n'y rendrait rien. Lire le sidecar
//  est la seule façon honnête de tenir « il voit tout » sans demander au
//  serveur un droit que personne ne lui a donné.
// ============================================================
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { sGet, aufSchreiben } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { DISPO_ALLOW, DROLE_IC, DROLE_LABEL } from "../../lib/roles.js";
import { istDispoZiel, wendeStatusAn, wirdGeliefert, SIEHT_ALLE_DISPO } from "./logic.js";
import { KV_NOTIF_V2_KEY, KV_STATUS_KEY, notificationsRepository } from "./repository.js";
import { kvAus } from "../../data/backendFlag.js";
import { schalterAn } from "../../lib/schalterKarte.js"; import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions) · M3 10.12 : schalterAn pour la clé glocke:union_nur_offen_1210

/** Le Postfach GÉNÉRAL de l'app : l'union de toutes les boîtes. Ce n'est pas
 *  une adresse — aucun émetteur ne peut y écrire — c'est une vue. */
export const ALLGEMEIN = "allgemein";

/** L'identifiant de la boîte PROPRE d'un destinataire. Mot pour mot le
 *  `nsVon` du repository : une boîte et un carnet de lecture portent le même
 *  nom, et c'est ce qui permet de lire l'état lu du propriétaire. */
export function postfachId(who) {
  if (!who) return null;
  return who.art === "ma" ? "ma:" + (who.id || "?") : "dispo:" + (who.drole || "master");
}

/** « l'administrateur est le Dieu de l'app » — le seul à voir les autres
 *  boîtes. C'est la même porte que le n°59 (`SIEHT_ALLE_DISPO`), étendue de
 *  la Disposition à l'app entière : lui seul ouvrait déjà tous les écrans. */
export function istAllesSeher(who) {
  return !!who && who.art === "dispo" && rechtOderStandard("sonder.alle_postfaecher", who.drole || "master", [SIEHT_ALLE_DISPO]);   // W4 · 27.10.2026
}

/** Vrai si l'avis `n` appartient à la boîte `boxId`.
 *
 *  C'est `passtZuWho` (logic.js) dit par BOÎTE au lieu de par personne — et
 *  délibérément à l'identique, règle pour règle : la boîte `dispo:master`
 *  reçoit toute adresse de la Dispo (n°59) et refuse une adresse fautive
 *  (szenario 15F ④) ; une boîte de salarié reçoit la diffusion `ma:*` ; une
 *  boîte de compte ne reçoit QUE son adresse nommée (Q21, lecture (a) : elle
 *  est personnelle, elle ne se lit ni comme un service ni comme un salarié).
 *  Si les deux divergeaient un jour, le Postfach mentirait sur ce que la
 *  cloche délivre — c'est pourquoi `istDispoZiel` est importé plutôt que
 *  recopié. */
export function imPostfach(n, boxId) {
  const box = String(boxId || "");
  if (!box) return false;
  if (box === ALLGEMEIN) return true;
  const an = String((n && n.an) || "");
  if (box.startsWith("ma:")) return an === box || an === "ma:*";
  if (box.startsWith("konto:")) return an === box;
  if (box.startsWith("dispo:")) {
    const drole = box.slice(6);
    // R33 : der Tronc commun (`an: "dispo"`) erreicht ein Profil nur, wenn es
    // das Ziel öffnen darf (A5, `wirdGeliefert`) — die Box zeigt dasselbe.
    if (an === "dispo") return wirdGeliefert(n, { art: "dispo", drole });
    if (drole === SIEHT_ALLE_DISPO) return istDispoZiel(an);
    return an === "dispo:" + drole;
  }
  return false;
}

/** Le courrier d'UNE boîte, dans l'ordre où il est arrivé.
 *
 *  `fremd` ESTAMPILLE chaque avis `nurAnsicht` — sur la COPIE que cette
 *  lecture rend, jamais sur l'objet du magasin (le banc mesure que
 *  `state:notifv2` reste identique octet pour octet). L'estampille voyage
 *  jusqu'à `aktionenFuer`, qui n'offre alors plus que l'ouverture : sans
 *  elle, un « ⏰ Erinnerung » serait peint sur chaque avis que le
 *  PROPRIÉTAIRE n'a pas encore lu, et le clic appellerait `erinnern` — qui
 *  déplace la Frist par id seul, sans destinataire, et trace une ligne au nom
 *  du lecteur. C'est la moitié « on n'offre pas » de la règle ; l'autre
 *  moitié est la barrière d'écriture de la cloche. */
export function postfachFilter(liste, boxId, { fremd = false } = {}) {
  const aus = (Array.isArray(liste) ? liste : []).filter((n) => imPostfach(n, boxId));
  return fremd ? aus.map((n) => ({ ...n, nurAnsicht: true })) : aus;
}

/** Vrai quand `boxId` n'est PAS la boîte propre du lecteur — le drapeau qui
 *  désarme toute mutation. Le Postfach général en fait partie : il porte le
 *  courrier des autres, donc il se consulte, il ne se gère pas. */
export function istFremdesPostfach(who, boxId) {
  if (!boxId) return false;
  return String(boxId) !== postfachId(who);
}

/** Le nom d'écran d'une boîte — jamais un identifiant nu. Les libellés des
 *  profils sont ceux du reste de l'app (`DROLE_LABEL`, roles.js) : une boîte
 *  ne baptise pas un profil une deuxième fois. */
export function postfachLabel(box) {
  const id = String((box && box.id) || "");
  if (id === ALLGEMEIN) return "Allgemeines Postfach";
  if (id.startsWith("dispo:")) {
    const drole = id.slice(6);
    return (DROLE_IC[drole] ? DROLE_IC[drole] + " " : "") + (DROLE_LABEL[drole] || drole);
  }
  if (id.startsWith("ma:")) return "👷 " + id.slice(3);
  if (id.startsWith("konto:")) return "🪪 " + id.slice(6);
  return id;
}

/** Les boîtes VISIBLES pour ce lecteur.
 *
 *  Un profil et un salarié n'en ont qu'UNE, la leur : le sélecteur ne se
 *  monte pas au-dessus d'un seul choix, donc leur cloche est celle d'hier,
 *  au pixel. L'Administrator les a toutes — SA boîte D'ABORD (c'est la vue
 *  qu'il ouvrait hier, et la seule où ses gestes restent armés), puis le
 *  Postfach général, puis tous les profils de la matrice, puis les boîtes
 *  personnelles que le courrier présent fait connaître.
 *
 *  `adressen` = les `an` du courrier lu. On DÉCOUVRE les boîtes de salariés
 *  et de comptes plutôt que de réclamer un annuaire : la cloche n'en a pas,
 *  et une boîte vide n'a rien à montrer. Le jour où l'annuaire descendra
 *  jusqu'ici, il entrera par ce même paramètre. */
export function postfaecherFuer(who, { adressen = [] } = {}) {
  const eigen = postfachId(who);
  if (!eigen) return [];
  const art = who.art === "ma" ? "ma" : "dispo";
  if (!istAllesSeher(who)) return [{ id: eigen, art, eigen: true }];
  const aus = [{ id: eigen, art: "dispo", eigen: true },
    { id: ALLGEMEIN, art: "allgemein", eigen: false }];
  const gesehen = new Set([eigen, ALLGEMEIN]);
  const dazu = (id, a) => {
    if (gesehen.has(id)) return;
    gesehen.add(id); aus.push({ id, art: a, eigen: false });
  };
  for (const drole of Object.keys(DISPO_ALLOW)) dazu("dispo:" + drole, "dispo");
  for (const an of adressen) {
    const a = String(an || "");
    // `ma:*` est une DIFFUSION, pas une boîte : elle se lit dans chacune.
    if (a.startsWith("ma:") && a !== "ma:*") dazu(a, "ma");
    else if (a.startsWith("konto:") && a.length > 6) dazu(a, "konto");
  }
  return aus;
}

// ------------------------------------------------------------
//  L'ÉTAT LU D'UNE BOÎTE EST CELUI DE SON PROPRIÉTAIRE.
//
//  « il sait tout » : quand l'Administrator ouvre la boîte de Dorian, il doit
//  voir ce que DORIAN a lu — sinon la consultation raconte une boîte neuve et
//  ne sert à rien. Le sidecar de statut est rangé PAR DESTINATAIRE depuis le
//  n°54 (`state:notifstatus` → `{ "ma:enno-sandmark": { id: {g,b} } }`), et
//  le nom du carnet est celui de la boîte : il suffit de lire le bon.
//
//  Trois adresses n'ont pas de carnet unique — le tronc commun `dispo`, la
//  diffusion `ma:*` et le compte nommé `konto:<id>` (son courrier atterrit
//  dans la cloche d'une personne dont le carnet porte le nom de SON profil,
//  que l'adresse ne dit pas). Pour celles-là on ne garde que l'ancien format
//  à plat, migré pour tout le monde — exactement ce que fait `statusFuer`
//  côté repository. Aucune n'est ÉCRITE ici : on lit, et c'est tout.
// ------------------------------------------------------------
const istNsKey = (k) => /^(ma:|dispo:|global$)/.test(String(k));

/** Le carnet de lecture qui parle pour cette adresse, ou `null`. */
export function nsFuerAdresse(an) {
  const a = String(an || "");
  if (a === "ma:*" || a === "dispo") return null;
  return a.startsWith("ma:") || a.startsWith("dispo:") ? a : null;
}

/** Applique à chaque avis l'état lu de SON propriétaire (jamais celui du
 *  lecteur). Fonction pure : elle rend une liste neuve, elle n'écrit rien.
 *  R33 · Etappe 2 — `box` : in einer FREMDEN Box gehören der Tronc commun
 *  (`dispo`) und die Rundmeldung (`ma:*`) dem Box-Besitzer; sie zeigen
 *  seinen Lesestatus (wie seine eigene Glocke: flach + sein Carnet). */
export function statusJeBesitzer(liste, statusRaw, { box = null } = {}) {
  const raw = statusRaw && typeof statusRaw === "object" ? statusRaw : {};
  const flach = {}; // ancien format (id → {g,b}) : base migrée pour tous
  for (const [k, v] of Object.entries(raw)) if (!istNsKey(k)) flach[k] = v;
  const b = String(box || "");
  const nsVon = (an) => nsFuerAdresse(an)
    || (an === "dispo" && b.startsWith("dispo:") ? b : null)
    || (an === "ma:*" && b.startsWith("ma:") && b !== "ma:*" ? b : null);
  const nachNs = new Map();
  for (const n of Array.isArray(liste) ? liste : []) {
    const ns = nsVon(n && n.an);
    const schluessel = ns || "";
    if (!nachNs.has(schluessel)) nachNs.set(schluessel, { ...flach, ...((ns && raw[ns]) || {}) });
  }
  // un seul passage, et le statut de chaque avis vient de son propre carnet
  return (Array.isArray(liste) ? liste : []).flatMap((n) =>
    wendeStatusAn([n], nachNs.get(nsVon(n && n.an) || "") || flach));
}

/** LE POSTFACH GÉNÉRAL — tout le courrier du sidecar, chacun avec l'état lu
 *  de son destinataire. Deux lectures, aucune écriture. */
export async function postfachUnion() {
  const { v2, statusRaw } = await postfachUnionRoh();
  return statusJeBesitzer(v2, statusRaw);
}

/** Die zwei Lesungen der Union, roh — damit die Box ihren Besitzer-Status
 *  anwenden kann (R33 · Etappe 2). Aucune écriture. */
export async function postfachUnionRoh() {
  const [v2, statusRaw] = await Promise.all([
    // Plan KV, étape 3 : la copie du magasin n'est plus tenue → la table.
    kvAus("notifications") ? notificationsRepository.meldungenVomTyp() : sGet(KV_NOTIF_V2_KEY, []),
    sGet(KV_STATUS_KEY, {}),
  ]);
  return { v2: Array.isArray(v2) ? v2 : [], statusRaw };
}

// ------------------------------------------------------------
//  LE HOOK DE L'ÉCRAN — une seule ligne dans la cloche.
//
//  Il rend tout ce que la cloche a besoin de savoir : les boîtes offertes, la
//  boîte choisie, si elle est étrangère, et la liste à montrer. Quand la
//  boîte choisie est la SIENNE, `liste` vaut `null` : la cloche garde alors
//  SA liste, celle de `useNotifications` — même requête, même cache, même
//  badge qu'hier. L'union n'est lue que pour l'Administrator, et jamais pour
//  personne d'autre (`enabled`), donc aucune cloche existante ne paie une
//  lecture de plus.
// ------------------------------------------------------------
/** Le sidecar bouge peu à l'échelle d'un panneau ouvert ; au-delà, la cloche
 *  se relit déjà par ses propres chemins (Wortlaut 526 ②). */
export const UNION_FRISCH_MS = 20_000;

// ------------------------------------------------------------
//  26.10.2026 · PERF WP3 — L'UNION NE SE RELIT QUE QUAND SA SOURCE BOUGE.
//
//  MESURÉ (staging, Admin, 240 s sans un geste) : 85 lectures de l'union,
//  donc 85 × `state:notifv2` (~115 kB) + `state:notifstatus`. Sa clé vivait
//  sous la racine `["notifications"]`, que TOUT invalide — chaque `sende` de
//  sentinelle, chaque ligne de la table `notifications` arrivée par le temps
//  réel, chaque réémission identique qui n'avait rien écrit. Or l'union ne lit
//  que DEUX clés du magasin. Elle a donc sa propre racine, relancée par ces
//  deux clés seules : une écriture LOCALE (bus `aufSchreiben`, rafale
//  regroupée) ou DISTANTE (`ECHTZEIT_ZIELE`, lib/echtzeitAbgleich.js). La
//  relecture totale (filet, retour au premier plan) la relance comme avant.
// ------------------------------------------------------------
export const POSTFACH_UNION_QK = ["postfach", "union"];
export const UNION_QUELLEN = [KV_NOTIF_V2_KEY, KV_STATUS_KEY];
export const UNION_RAFALE_MS = 400;
let unionHorcher = null;
/** Pose (une fois) le relais « écriture locale d'une source → relecture ».
 *  Rend la fonction qui le retire (bancs). */
export function unionHorcherSetzen({ qc = queryClient, rafaleMs = UNION_RAFALE_MS } = {}) {
  if (unionHorcher) return unionHorcher;
  let t = null;
  let ab = () => {};
  try {
    ab = aufSchreiben((key) => {
      const k = String(key || "");   // monde démo global : la clé porte son préfixe
      if (t || !UNION_QUELLEN.some((q) => k === q || k.endsWith(":" + q))) return;
      t = setTimeout(() => {
        t = null;
        try { qc.invalidateQueries({ queryKey: POSTFACH_UNION_QK }); } catch { /* hors React */ }
      }, rafaleMs);
    });
  } catch { /* magasin sans bus (banc) : la relecture totale reste */ }
  unionHorcher = () => { try { ab(); } catch { /* déjà retiré */ } if (t) clearTimeout(t); t = null; unionHorcher = null; };
  return unionHorcher;
}

export function usePostfach(who, { offen = true } = {}) {   // EXT-04 : la cloche FERMÉE est la sienne (la boîte étrangère ne survit pas à la fermeture)
  const [box, setBox] = useState(() => postfachId(who));
  const alles = istAllesSeher(who);
  if (alles && !unionHorcher) unionHorcherSetzen();
  const q = useQuery({
    queryKey: POSTFACH_UNION_QK,
    queryFn: postfachUnionRoh,
    enabled: alles && (offen || !glockeUnionNurOffenAn()),   // M3 10.12 (clé glocke:union_nur_offen_1210) : cloche FERMÉE, l'union (~1,5 Mo) n'est plus lue ; AUS : comme avant
    staleTime: UNION_FRISCH_MS,
  });
  const roh = alles && q.data && Array.isArray(q.data.v2) ? q.data : null;
  const union = roh ? statusJeBesitzer(roh.v2, roh.statusRaw) : [];
  const boxen = postfaecherFuer(who, { adressen: union.map((n) => n && n.an) });
  const eigen = postfachId(who);
  // Une boîte qui disparaît de la liste (le courrier qui la faisait connaître
  // est parti) ne laisse pas l'écran devant une boîte qui n'existe plus : on
  // retombe sur la sienne, celle qui ne peut pas manquer.
  if (!offen && eigen && box !== eigen) setBox(eigen); const gewaehlt = offen && boxen.some((b) => b.id === box) ? String(box) : eigen;
  const fremd = istFremdesPostfach(who, gewaehlt);
  return {
    box: gewaehlt, setBox, boxen, eigen, fremd,
    liste: fremd ? postfachFilter(statusJeBesitzer(roh ? roh.v2 : [], roh && roh.statusRaw, { box: gewaehlt }),
      gewaehlt, { fremd: true }) : null,
    laedt: fremd && q.isLoading,
  };
}

// ------------------------------------------------------------
//  M3 · 10.12.2026 — LA CLOCHE FERMÉE NE LIT PLUS LE POSTFACH GÉNÉRAL.
//  Propriétaire : « l'app plante, on ne peut plus changer de menu » ; « allège la cloche ». Mesuré (prod, lecture seule,
//  compte de test master) : l'union de l'Administrator = glocke_meldungen sans filtre ≈ 1,5 Mo, relue dans l'en-tête de
//  CHAQUE écran (staleTime 20 s, et à chaque invalidation ["postfach","union"]), cloche fermée ou non — et, regroupée avec
//  les sentinelles du même tour (tabelleMeldungen, lot.alle), elle leur imposait aussi la lecture totale.
//  Or, cloche fermée, rien n'en est montré : `liste` vaut null (la boîte est la sienne) et `boxen` ne sert qu'au panneau
//  ouvert (PostfachWahl). Sous la clé : l'union n'est lue qu'à l'ouverture du panneau. Aucun hook ajouté ni retiré.
//  Clé AUS (absente, « aus ») : la lecture d'avant, à l'identique.
// ------------------------------------------------------------
export const GLOCKE_UNION_NUR_OFFEN_SCHALTER = "glocke:union_nur_offen_1210";
export function glockeUnionNurOffenAn() {
  try { return schalterAn(GLOCKE_UNION_NUR_OFFEN_SCHALTER) === true; } catch { return false; }
}
