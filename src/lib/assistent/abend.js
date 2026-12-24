// ============================================================
//  LOT E · 02.10.2026 — LE COMPTE RENDU DU SOIR (concept v4 §5.6 ;
//  clause 340).
//
//  « Le soir, il rend compte. À la demande ou programmé : ce qui a été fait
//  aujourd'hui, ce qui reste, ce qui attend demain. »
//
//  CE FICHIER NE LIT AUCUNE SOURCE. Il reçoit ce que deux lecteurs rendent
//  déjà : la liste des travaux (`auftraege.js`) et la journée telle que le
//  Faktenraum la rend (`tagesAntwort`, FRAGE.TAGESLAGE). Il les range en trois
//  temps, et il ne compte que ce qu'on lui a donné.
//
//  TROIS ÉTATS, ET DEUX SILENCES DIFFÉRENTS. La liste non lue et la journée
//  non mesurée ne sont pas la même absence : le compte rendu les distingue
//  (`auftraegeGelesen`, `tagGemessen`), parce qu'un soir où l'on ne sait rien
//  de la journée n'est pas un soir où l'on n'a rien eu à faire.
//
//  CE QUI EST « FAIT AUJOURD'HUI » se juge sur le JOUR, pas sur les dernières
//  vingt-quatre heures : un travail soldé hier à 23 h n'appartient pas au
//  compte rendu de ce soir. Sans heure lisible sur une ligne, elle n'entre
//  dans aucun des trois temps, et le compte rendu le dit.
// ============================================================
import { STAND, istSolde, schonAlsAuftrag } from "./auftraege.js"; import { zahlenUngewiss } from "../planUngelesen.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Le jour d'une date ISO, à l'heure locale ; `""` si elle est illisible. */
function tagVon(iso) {
  const d = new Date(txt(iso));
  if (isNaN(d)) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Le lendemain d'un jour ISO. */
function tagDanach(isoTag) {
  const d = new Date(txt(isoTag) + "T12:00:00");
  if (isNaN(d)) return "";
  d.setDate(d.getDate() + 1);
  return tagVon(d.toISOString());
}

/**
 *  LE COMPTE RENDU DU SOIR.
 *
 *  @param auftraege  la liste des travaux, ou `null` : non lue.
 *  @param tag        ce que `tagesAntwort` a rendu, ou `null` : non demandée.
 *  @param opts       `{ jetzt }` — l'heure du compte rendu (une ISO).
 *  @returns `{ heute, auftraegeGelesen, tagGemessen,
 *              getan, bleibt, morgen, ohneZeit, nichts }`
 */
export function abendBericht(auftraege, tag = null, { jetzt = null } = {}) {
  const jetztIso = txt(jetzt) || new Date().toISOString();
  const heute = tagVon(jetztIso);
  const morgenTag = tagDanach(heute);
  const gelesen = Array.isArray(auftraege);
  const liste = gelesen ? auftraege.filter((a) => a && typeof a === "object") : [];

  // ① CE QUI A ÉTÉ FAIT AUJOURD'HUI : soldé, et soldé CE JOUR-CI. 24.12. : un « Ja » compte une fois (l'ordre, pas aussi son brouillon), un ordre retiré n'est plus fait.
  const doppelt = schonAlsAuftrag(liste), getan = liste.filter((a) => istSolde(a.stand) && a.zurueck !== true && !doppelt(a) && tagVon(a.geaendert || a.zeit) === heute);
  // ② CE QUI RESTE : ouvert, quelle que soit sa date.
  const bleibt = liste.filter((a) => txt(a.stand) === STAND.OFFEN);
  // ③ CE QUI ATTEND DEMAIN : les faits de la journée dont l'échéance tombe
  //    demain. Un fait sans échéance n'attend pas demain : il attend.
  const fakten = tag && tag.gemessen && Array.isArray(tag.geplant) ? tag.geplant : [];
  const morgen = (tag && tag.gemessen && Array.isArray(tag.offen) ? tag.offen : [])
    .filter((e) => e && tagVon(e.frist) === morgenTag);

  // LES LIGNES SANS HEURE LISIBLE sont NOMMÉES : les taire ferait un soir qui
  // ment par omission.
  //
  //  BUGS-947/S033-1 — ET LA PHRASE DISAIT UNE CHOSE FAUSSE. Elle annonçait
  //  « sie stehen in keinem der drei Abschnitte », alors qu'un Auftrag OUVERT
  //  sans heure lisible est bel et bien dans « Bleibt offen » : `bleibt` prend
  //  tout ce qui est ouvert, avec ou sans heure, et c'est voulu — le banc
  //  lot-e-abend ② l'exige, et cacher un travail ouvert serait pire. Ce qui est
  //  vrai de ces lignes, c'est qu'on ne peut les RANGER DANS UN JOUR. C'est ce
  //  que la phrase dit maintenant (voir `abendSaetze`).
  const ohneZeit = liste.filter((a) => !tagVon(a.geaendert || a.zeit));

  return {
    heute,
    // Deux silences différents, dits séparément.
    auftraegeGelesen: gelesen,
    tagGemessen: !!(tag && tag.gemessen),
    getan,
    bleibt,
    morgen,
    geplantHeute: fakten.length,
    ohneZeit,
    // « Rien à dire » n'est vrai que si l'on a LU. Sans la liste, ce n'est pas
    // un soir vide, c'est un soir inconnu.
    nichts: gelesen && !!(tag && tag.gemessen) && !getan.length && !bleibt.length && !morgen.length && !(Array.isArray(tag.offen) && tag.offen.length),   // Z4 23.12 : 165 tâches ouvertes, et l'écran disait « Heute ist nichts offen geblieben. »
  };
}

/**
 *  LE COMPTE RENDU EN PHRASES ALLEMANDES, prêtes pour `tt`.
 *
 *  Une phrase par temps, et AUCUN nombre dans une phrase : les comptes
 *  voyagent à part (`zahl`), pour que l'écran les mette dans leur pastille et
 *  que le dictionnaire n'ait pas à traduire un chiffre.
 */
export function abendSaetze(bericht) {
  if (!bericht) return [];
  const aus = [];
  if (!bericht.auftraegeGelesen) {
    aus.push({ id: "ungelesen", text: "Die Auftragsliste wurde nicht gelesen.", grenze: true });
  } else {
    aus.push({ id: "getan", text: "Heute erledigt", zahl: bericht.getan.length });
    aus.push({ id: "bleibt", text: "Bleibt offen", zahl: bericht.bleibt.length });
  }
  if (!bericht.tagGemessen) {
    aus.push({ id: "tag_ungemessen", text: "Der Tag wurde nicht gemessen: was morgen ansteht, kann ich nicht sagen.", grenze: true });
  } else {
    aus.push({ id: "morgen", text: "Wartet auf morgen", ...(!bericht.morgen.length && zahlenUngewiss() ? { text: "Was morgen ansteht, ist gerade nicht ganz gelesen.", grenze: true } : { zahl: bericht.morgen.length }) });
  }
  if (bericht.ohneZeit.length) {
    //  S033-1 : la phrase ne prétend plus qu'elles sont hors de tout abschnitt.
    //  À ROUTER (la coordination tient src/i18n.auto.js) : cinq traductions à
    //  refaire ; leurs valeurs sont dans RAPPORT-L05.md §2.1 —
    //  d'ici là, `tt` rend l'allemand, qui est juste.
    aus.push({ id: "ohne_zeit", text: "Einige Aufträge tragen keine lesbare Zeit; sie lassen sich keinem Tag zuordnen.", zahl: bericht.ohneZeit.length, grenze: true });
  }
  if (bericht.nichts) aus.push({ id: "nichts", text: zahlenUngewiss() ? "Ob heute etwas offen blieb, ist gerade nicht ganz gelesen." : "Heute ist nichts offen geblieben." });
  return aus;
}
