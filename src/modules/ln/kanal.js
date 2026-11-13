// ============================================================
//  Sakra-Kanal — logique pure du canal groupe (PLAN-V2 §2.6 « konversationen
//  typ sakra_kanal », P4 ; cahier §14). Version légère : un fil de groupe unique
//  où le LN-Manager communique avec TOUS les Sakras de l'entreprise ; la
//  Geschäftsführung, l'Administrator et le (futur) Teamleiter en sont membres et
//  peuvent interagir.
//
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md §14) :
//    « son profil doit egalement lui permetre de communiquer avec tout les sakra
//      de l entreprise.. dans cette communication ( comme un groupe) la chefin ,
//      ladministrator , chef d equipe. est egalement presente elle peut
//      egalement interargir. »
//
//  Le fil vit dans state:sakrakanal ; ces fonctions sont pures/testables.
// ============================================================
import { weekEinsaetze } from "../../lib/woche.js";
import { maByName } from "../../lib/lohn.js";
import { gleicherName } from "../../lib/format.js";
// n°94 : « Sakra » signifie ici « responsable du Nachweis » — donc BÜP compris.
import { traegtLn } from "./logic.js";

// Rôles Dispo membres du canal (au-delà des Sakras). Wortlaut §14 : la Chefin/GF,
// l'Administrator et le Teamleiter en sont membres et peuvent interagir. Le rôle
// teamleiter existe depuis P5 (décision 18.07) — plus de fallback vers master.
export const KANAL_ROLLEN = [
  { drole: "lnb",           label: "LN-Management" },
  { drole: "chefin",        label: "Geschäftsführung" },
  { drole: "teamleiter",    label: "Teamleiter" },
  // Cahier §5 (Bloc 4.4) : « communiquer avec l'Einsatzleiter et le
  // Leistungsnachweis Manager » — l'Einsatzleitung est membre du canal.
  { drole: "einsatzleiter", label: "Einsatzleitung" },
  { drole: "master",        label: "Administrator" },
];

/** true si ce rôle Dispo peut écrire dans le canal (membres non-Sakra). */
export const istKanalRolle = (drole) => KANAL_ROLLEN.some((r) => r.drole === drole);

/** ============================================================
 *  12.08 · DÉFAUT n°94 — LE CANAL EXCLUAIT CEUX QUI PORTENT LE MÊME LN.
 *
 *  `traegtLn` affirme depuis toujours : « Le BÜP porte le LN comme le Sakra
 *  (codes 325 BÜP / 350 HBÜP). » Le canal, lui, ne rassemblait que
 *  `isSakraFn` — 150 SA et 175 HSA.
 *
 *  Un BÜP à qui l'app RÉCLAME un Leistungsnachweis n'avait donc aucun accès
 *  au fil où l'on parle de ces mêmes justificatifs : ni pour lire la consigne,
 *  ni pour répondre. La règle était écrite, et un seul des deux lecteurs la
 *  suivait.
 *
 *  `isSakraFn` reste la fonction de PAIE (la Zulage Sakra n'est pas due au
 *  BÜP) : on ne la touche pas. Ici, « Sakra » veut dire « responsable du
 *  Nachweis » — c'est `traegtLn` qu'il faut lire.
 *  ============================================================ */
/** Tous ceux qui portent un Leistungsnachweis (Sakra ET BÜP/HBÜP, ≥1 Schicht),
 *  dédupliqués et enrichis du tel/mail des Stammdaten. Triés par nom. */
export function sakraKanalMitglieder(data) {
  const namen = new Set();
  (data && data.weeks || []).forEach((week) =>
    weekEinsaetze(week).forEach((e) => { if (traegtLn(e.funktion)) namen.add(e.name); }));
  const sd = (data && data.stammdaten) || { mitarbeiter: [] };
  return [...namen].sort((a, b) => a.localeCompare(b)).map((name) => {
    const m = maByName(sd, name);
    return { name, id: (m && m.id) || null, tel: (m && m.tel) || "", mail: (m && m.email) || "", sprache: (m && m.sprache) || "de" };
  });
}

/** T49 (12.11.2026) — un message RETIRÉ par son auteur (kanalRepository.zuruecknehmen) reste dans le magasin
 *  (on archive) ; à l'écran, pour tous, il ne dit plus que « Nachricht zurückgenommen » : ni texte, ni pièce, ni
 *  épingle. Lecture non gardée par l'interrupteur : éteindre komm:zuruecknehmen ne remet pas un texte retiré à l'écran. */
export const ZURUECKGENOMMEN_TEXT = "Nachricht zurückgenommen";
export function nachrichtAnzeige(m) {
  if (!(m && m.zurueckgenommen)) return m;
  return { ...m, text: ZURUECKGENOMMEN_TEXT, dateien: [], gepinnt: false };
}

/** Messages triés du plus ancien au plus récent (affichage type chat). */
export function kanalNachrichten(store) {
  const arr = (store && Array.isArray(store.messages) ? store.messages : []).map(nachrichtAnzeige);
  arr.sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
  return arr;
}

/** Annonces épinglées (gepinnt) de la direction, la plus récente d'abord.
 *  Wortlaut §14 : la Chefin/Admin/Teamleiter peut afficher des annonces en tête
 *  du canal pour tous les Sakras. */
export function gepinnteNachrichten(store) {
  return kanalNachrichten(store)
    .filter((m) => m && m.gepinnt)
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
}

/** Bilan pour le badge : total + non lus par CE lecteur (`michId`). Un message
 *  écrit par le lecteur lui-même n'est jamais compté comme non lu. */
export function kanalBilanz(store, michId = null) {
  const msgs = kanalNachrichten(store);
  let ungelesen = 0;
  for (const m of msgs) {
    if (michId && m.vonId === michId) continue;
    const gel = m.gelesenVon || [];
    if (!michId || !gel.includes(michId)) ungelesen++;
  }
  return { gesamt: msgs.length, ungelesen };
}

/** Fabrique un message normalisé (rôle-émetteur OU Sakra).
 *  Cahier §5 (Bloc 4.4) : le message peut viser un destinataire précis
 *  (`an`), porter des PIÈCES (`dateien`) et se rattacher à UNE Schicht
 *  (`schichtRef` — typ 'bericht'). Bloc 8 (mission 48) : `an` accepte
 *  aussi une LISTE (« choisir plusieurs destinataires ») — `an` reste le
 *  premier pour les anciens lecteurs, `anListe` porte tout le monde — et
 *  `baustelleRef` rattache le message à une BAUSTELLE sans Schicht précise.
 *  Archivé avec date+heure complètes, expéditeur, destinataires, Schicht/Baustelle. */
export function baueNachricht({ id, text, vonName, vonRolle, vonId, ts, gepinnt,
  an = null, dateien = [], schichtRef = null, baustelleRef = null, typ = null }) {
  const liste = Array.isArray(an)
    ? an.filter((x) => x && (x.id || x.name)).map((x) => ({ id: x.id || null, name: x.name || "" }))
    : null;
  const einzeln = liste ? (liste[0] || null)
    : (an && (an.id || an.name) ? { id: an.id || null, name: an.name || "" } : null);
  const sRef = schichtRef && schichtRef.weekTag != null
    ? { weekTag: schichtRef.weekTag, bi: +schichtRef.bi, tag: +schichtRef.tag,
        baustelle: schichtRef.baustelle || "" } : null;
  const bName = baustelleRef && (typeof baustelleRef === "string" ? baustelleRef : baustelleRef.baustelle);
  return {
    id: id || ("k-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8)),
    text: String(text || "").trim(),
    vonName: vonName || "—",
    vonRolle: vonRolle || null, // 'lnb' | 'chefin' | 'master' | 'teamleiter' | 'einsatzleiter' | 'sakra'
    vonId: vonId || null,
    ts: ts || new Date().toISOString(),
    gepinnt: !!gepinnt, // annonce épinglée de la direction (Wortlaut §14)
    an: einzeln, // null = tout le canal
    ...(liste && liste.length > 1 ? { anListe: liste } : {}),
    dateien: Array.isArray(dateien) ? dateien.filter(Boolean) : [],
    schichtRef: sRef,
    baustelleRef: !sRef && bName ? { baustelle: String(bName) } : null,
    typ: typ || (sRef || bName ? "bericht" : "nachricht"),
    gelesenVon: [],
  };
}

/** Tous les destinataires d'un message — [] = tout le canal. */
export const nachrichtZiele = (m) =>
  (m && m.anListe && m.anListe.length ? m.anListe : (m && m.an ? [m.an] : []));

/** Ce que CE lecteur voit : les messages du groupe + ceux qui LE visent +
 *  ceux qu'il a envoyés. Un message adressé à d'autres ne le regarde pas. */
export function nachrichtenFuerLeser(store, { michId = null, michName = "" } = {}) {
  return kanalNachrichten(store).filter((m) => {
    const ziele = nachrichtZiele(m);
    if (!ziele.length) return true;
    if (michId && m.vonId === michId) return true;
    // n°321 : « ce message m'est-il adressé ? » est une question d'identité.
    // À l'octet près, un nom qui diverge d'une espace ne reçoit plus rien —
    // et ne voit même plus ses PROPRES messages.
    if (michName && gleicherName(m.vonName, michName)) return true;
    return ziele.some((z) => (michId && z.id === michId) || (michName && gleicherName(z.name, michName)));
  });
}

/** R3.3 — CE QUE CE LECTEUR VOIT, en entier : ses messages, les épinglés et
 *  le badge se calculent sur la MÊME liste filtrée. Les épinglés et le compte
 *  « non lus » lisaient le magasin entier : un message adressé nommément à un
 *  seul Sakra, une fois épinglé, s'affichait en tête du canal de tous, et
 *  chacun comptait comme non lu ce qu'il ne pourrait jamais lire. */
export function kanalSichtFuerLeser(store, { michId = null, michName = "" } = {}) {
  const nachrichten = nachrichtenFuerLeser(store, { michId, michName });
  const sicht = { messages: nachrichten };
  return { nachrichten, gepinnt: gepinnteNachrichten(sicht), bilanz: kanalBilanz(sicht, michId) };
}

/** Les RAPPORTS d'une Schicht précise — archivés, retrouvables par sa réf. */
export function berichteFuer(store, ref) {
  if (!ref) return [];
  return kanalNachrichten(store).filter((m) => m.schichtRef
    && m.schichtRef.weekTag === ref.weekTag
    && m.schichtRef.bi === +ref.bi && m.schichtRef.tag === +ref.tag);
}

/** Bloc 8 : les messages rattachés à une BAUSTELLE — via une Schicht précise
 *  OU directement (baustelleRef). Comparaison insensible à la casse/espaces. */
export function berichteFuerBaustelle(store, baustelle) {
  const b = String(baustelle || "").trim().toLowerCase();
  if (!b) return [];
  const gleich = (x) => String(x || "").trim().toLowerCase() === b;
  return kanalNachrichten(store).filter((m) =>
    (m.schichtRef && gleich(m.schichtRef.baustelle))
    || (m.baustelleRef && gleich(m.baustelleRef.baustelle)));
}
