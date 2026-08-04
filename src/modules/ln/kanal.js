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
import { isSakraFn, maByName } from "../../lib/lohn.js";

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

/** Tous les Sakras de l'entreprise (fonction Sakra sur ≥1 Schicht), dédupliqués
 *  et enrichis du tel/mail des Stammdaten quand disponible. Triés par nom. */
export function sakraKanalMitglieder(data) {
  const namen = new Set();
  (data && data.weeks || []).forEach((week) =>
    weekEinsaetze(week).forEach((e) => { if (isSakraFn(e.funktion)) namen.add(e.name); }));
  const sd = (data && data.stammdaten) || { mitarbeiter: [] };
  return [...namen].sort((a, b) => a.localeCompare(b)).map((name) => {
    const m = maByName(sd, name);
    return { name, id: (m && m.id) || null, tel: (m && m.tel) || "", mail: (m && m.email) || "", sprache: (m && m.sprache) || "de" };
  });
}

/** Messages triés du plus ancien au plus récent (affichage type chat). */
export function kanalNachrichten(store) {
  const arr = (store && Array.isArray(store.messages) ? store.messages : []).slice();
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
 *  Cahier §5 (Bloc 4.4) : le message peut viser UN destinataire précis
 *  (`an`), porter des PIÈCES (`dateien`) et se rattacher à UNE Schicht
 *  (`schichtRef` — typ 'bericht'). Archivé avec date, heure, expéditeur,
 *  destinataire et Schicht : tous les champs sont là. */
export function baueNachricht({ id, text, vonName, vonRolle, vonId, ts, gepinnt,
  an = null, dateien = [], schichtRef = null, typ = null }) {
  return {
    id: id || ("k-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8)),
    text: String(text || "").trim(),
    vonName: vonName || "—",
    vonRolle: vonRolle || null, // 'lnb' | 'chefin' | 'master' | 'teamleiter' | 'einsatzleiter' | 'sakra'
    vonId: vonId || null,
    ts: ts || new Date().toISOString(),
    gepinnt: !!gepinnt, // annonce épinglée de la direction (Wortlaut §14)
    an: an && (an.id || an.name) ? { id: an.id || null, name: an.name || "" } : null, // null = tout le canal
    dateien: Array.isArray(dateien) ? dateien.filter(Boolean) : [],
    schichtRef: schichtRef && schichtRef.weekTag != null
      ? { weekTag: schichtRef.weekTag, bi: +schichtRef.bi, tag: +schichtRef.tag,
          baustelle: schichtRef.baustelle || "" } : null,
    typ: typ || (schichtRef ? "bericht" : "nachricht"),
    gelesenVon: [],
  };
}

/** Ce que CE lecteur voit : les messages du groupe + ceux qui LE visent +
 *  ceux qu'il a envoyés. Un message adressé à un autre ne le regarde pas. */
export function nachrichtenFuerLeser(store, { michId = null, michName = "" } = {}) {
  return kanalNachrichten(store).filter((m) => {
    if (!m.an) return true;
    if (michId && (m.vonId === michId || m.an.id === michId)) return true;
    if (michName && (m.vonName === michName || m.an.name === michName)) return true;
    return false;
  });
}

/** Les RAPPORTS d'une Schicht précise — archivés, retrouvables par sa réf. */
export function berichteFuer(store, ref) {
  if (!ref) return [];
  return kanalNachrichten(store).filter((m) => m.schichtRef
    && m.schichtRef.weekTag === ref.weekTag
    && m.schichtRef.bi === +ref.bi && m.schichtRef.tag === +ref.tag);
}
