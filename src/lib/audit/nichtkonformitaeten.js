// ============================================================
//  S5 · 01.10.2026 — LE REGISTRE DES NICHTKONFORMITÄTEN (R13).
//  (Concept DB, docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md,
//  réforme R13, phase G, déclaration due le 13.10.2026 ; Wortlaut 268 et 274.)
//
//  CE QUE LA LETTRE DE LA DB EXIGE, mot pour mot dans le concept : « toute
//  non-conformité, d'où qu'elle vienne (Kontrolle, Ereignis, réclamation
//  client, dépassement d'heures, Schuldfrage, audit, signalement d'un
//  collaborateur), entre dans UN SEUL registre avec sa saisie, son évaluation
//  (gravité, “wesentlich” ou non au sens de la DB), sa mesure immédiate, son
//  analyse des causes (les cinq pourquoi, écrits), ses mesures correctives et
//  préventives avec responsable et délai, sa vérification d'efficacité datée
//  avec preuve, sa clôture ».
//
//  CE QUI EXISTAIT, ET POURQUOI CELA NE SUFFISAIT PAS. Le constat du concept :
//  « Partiel et dispersé : les Mängel de la Kontrolle, les Ereignisse du
//  Baustellen-Postfach, la Klärung des LN, la Schuldfrage de la Notation, les
//  Befunde de la Wirtschaft. Aucun de ces endroits ne s'appelle
//  Nichtkonformität, et aucun ne les réunit. » Ce fichier est l'endroit qui
//  les réunit ; il ne vide aucun des cinq, il les reçoit.
//
//  LA RÈGLE QUI PORTE TOUT LE RESTE : UNE CORRECTION DÉCLARÉE N'EST PAS UNE
//  EFFICACITÉ VÉRIFIÉE. Le concept l'écrit dans la liste des risques : « un
//  registre des non-conformités qui reste une liste sans analyse des causes ni
//  efficacité (R13 exige les six étapes, sinon il ne vaut rien) ». Donc :
//    · déclarer une correction ne ferme RIEN ;
//    · vérifier l'efficacité est un geste séparé, daté, avec sa preuve, et
//      il peut conclure que la mesure n'a PAS été efficace ;
//    · la clôture est refusée tant que l'efficacité n'est pas vérifiée, et le
//      refus dit pourquoi ;
//    · l'auteur d'une correction ne vérifie pas seul son efficacité (concept
//      du Qualitätsmanager, §7 : « l'auteur d'une correction importante ne
//      doit pas assurer seul sa validation finale ») : le registre le signale
//      au lieu de l'interdire, parce que l'humain décide et que son choix se
//      trace.
//
//  TROIS ÉTATS, JAMAIS DEUX. Comme l'Audit-Probe (lib/audit/probe.js) :
//  « wesentlich » vaut `true`, `false` ou `null` (pas encore évalué), et
//  l'efficacité vaut « vérifiée efficace », « vérifiée NON efficace » ou
//  « pas encore vérifiée ». Un inconnu ne se montre jamais comme un fait.
//
//  LE MAGASIN. `state:nichtkonformitaeten`, inscrit dans `STATE_KEYS`
//  (lib/backup.js) : il se sauvegarde ET il part à la sortie d'usine, parce
//  que c'est du SAISI et non du paramétré. Une maison remise à zéro n'hérite
//  pas des manquements d'une autre.
//
//  LA CLOCHE. Elle sonne chez le Teamleiter et la Geschäftsführung. PAS chez
//  un Qualitätsmanager : ce profil n'existe pas encore dans la matrice, et
//  une cloche adressée à un profil que `DISPO_ALLOW` ne connaît pas
//  n'atterrit chez personne, sans un mot d'erreur (mesuré par la fenêtre 5 le
//  01.10). Le jour où Proprietaire crée le profil, il entre dans cette liste.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../storage.js"; import { neueElementSid, gleichesElement, ELEMENT_SID_PRAEFIX } from "../elementSid.js";   // LOT C (11.11.2026)
import { torWache } from "../torwache.js";
import { logEreignis, ohneWarten, akteurPerson, verlaufAkteur } from "../verlauf.js";
import { clean, gleicherName } from "../format.js"; const nkTitel = (n) => clean(n && n.titel) || "Abweichung ohne Titel";   // Z3 25.12. : alte Dossiers ohne Titel ; die Glocke las « undefined · Korrektur »
import { berlinTag, anzeigeTag } from "../dates.js"; import { kennungsTag } from "./kennungsTag.js";   // M3 c3ox (29.11)
import { DROLE_LABEL, darfSchreiben } from "../roles.js"; import { nkErfasstMaId, nkAbschlussMaNach } from "./nkAbschlussMa.js";   // n°154 (M8 nuit 21.11) : audit:nk_abschluss_ma, AUS
import { notificationsRepository } from "../../modules/notifications/repository.js"; import { nkMassnahmeMaNach } from "./nkMassnahmeMa.js"; import { schalterAn } from "../../data/backendFlag.js"; export const NK_EIGENE_GLOCKE_SCHALTER = "qm:nk_eigene_glocke"; const nkEigeneGlocke = () => { try { return schalterAn(NK_EIGENE_GLOCKE_SCHALTER); } catch { return false; } }; const nkMassnahmeFehltAn = () => { try { return schalterAn("qm:nk_massnahme_fehlt_1226") === true; } catch { return false; } }; const nkBewertungAn = () => { try { return schalterAn("qm:nk_bewertung_offen"); } catch { return false; } }; export const NK_KEINE_DOPPEL_SCHALTER = "nk:keine_doppel_massnahme"; const nkKeineDoppel = () => { try { return schalterAn(NK_KEINE_DOPPEL_SCHALTER); } catch { return false; } }; export const NK_ERKLAERUNG_GLOCKE_SCHALTER = "qm:erklaerung_glocke_faellt_1121"; const nkErklaerungGlockeAn = () => { try { return schalterAn(NK_ERKLAERUNG_GLOCKE_SCHALTER) === true; } catch { return false; } }; export const nkErklaerungGlockeWeg = (eid, lauf) => { if (!nkErklaerungGlockeAn()) return lauf; return lauf.then((r) => { if (r && !r.refus) void Promise.resolve().then(() => notificationsRepository.zurueckziehen("nk-erklaerung:" + String(eid == null ? "" : eid).trim())).catch(() => {}); return r; }); }; import { uploadsVerbundenAn, istNkFoto } from "../../modules/zwillingZustand/uploadsVerbunden1214.js"; /* ULTRA 14.12 · zwilling:uploads_verbunden_1214 (photo de Meldung) */   // P86 (T41) : D1 Gate Sweep ⑦ (l4c-d1 @17d296bb40), Standard AUS   // P84 (T41) : QCM E4.b derrière un Schalter, Standard AUS = la liste commune d'hier (le QM y reste) ; fiche docs/schalter/qm-nk-eigene-glocke.md   // NUIT 21.11 (M8) : clé AUS — la réponse du Mitarbeiter retire « Deine Erklärung ist gefragt », jamais attendue (docs/schalter/qm-erklaerung-glocke-faellt-1121.md)

export const NK_KEY = "state:nichtkonformitaeten";
export const NK_QK = ["nichtkonformitaeten"];

/** D'où une non-conformité peut venir. La liste est celle du concept, et
 *  elle est FERMÉE : une origine inconnue serait une origine non traçable. */
export const NK_HERKUNFT = Object.freeze({
  kontrolle: "Baustellenkontrolle",
  ereignis: "Ereignis im Baustellen-Postfach",
  reklamation: "Reklamation eines Auftraggebers",
  arbeitszeit: "Überschreitung der Arbeitszeit",
  schuldfrage: "Schuldfrage einer Notation",
  audit: "Audit",
  meldung: "Meldung einer Mitarbeiterin oder eines Mitarbeiters",
});

/** La gravité. `null` tant que personne n'a évalué. */
export const NK_SCHWERE = Object.freeze(["gering", "mittel", "hoch"]);

/** Les deux natures de mesure que le concept nomme. */
export const NK_MASSNAHME_ART = Object.freeze(["korrektur", "vorbeugung"]);

/** Les six étapes, dans l'ordre de la lettre. Le statut d'un dossier est
 *  TOUJOURS dérivé de ce qu'il porte : aucun champ « status » ne se saisit,
 *  donc aucun ne peut mentir sur l'état réel. */
export const NK_STATUS = Object.freeze([
  "erfasst", "bewertet", "massnahmen", "korrektur_gemeldet",
  "wirksamkeit_geprueft", "wirksamkeit_fehlgeschlagen", "geschlossen",
]);

/** Les refus, chacun avec son motif : un refus sans motif n'apprend rien
 *  (règle de la maison du 09.08). */
export const NK_REFUS = {
  unbekannte_herkunft: "Unbekannte Herkunft: eine Nichtkonformität ohne nachvollziehbare Quelle wird nicht erfasst.",
  ohne_titel: "Ohne Titel: die Nichtkonformität muss benannt sein.",
  ohne_ziel: "Ohne Bezug: zu welcher Baustelle, Person oder Sache gehört die Nichtkonformität?",
  unbekannt: "Diese Nichtkonformität steht nicht im Register.",
  schon_erfasst: "Dieselbe Nichtkonformität ist für dieses Objekt schon offen: sie wird nicht ein zweites Mal erfasst.",
  schon_zurueckgezogen: "Diese Maßnahme ist bereits zurückgezogen.",
  ohne_ruecknahmegrund: "Ohne Grund: warum wird die Maßnahme zurückgezogen?",
  schwere_unbekannt: "Unbekannte Schwere: gering, mittel oder hoch.",
  ohne_wesentlich: "Es fehlt die Angabe, ob die Abweichung im Sinne des Auftraggebers wesentlich ist.",
  ohne_warum: "Die Ursachenanalyse ist leer: mindestens ein „Warum“ muss geschrieben sein.",
  ohne_ergebnis: "Bitte wählen: besser, unverändert oder schlechter.", ergebnis_zukunft: "Der Tag liegt in der Zukunft: eingetragen wird, was schon zu sehen ist.", ergebnis_zu_frueh: "Diese Maßnahme ist noch nicht erledigt gemeldet: ein Ergebnis gibt es erst danach.", ohne_verantwortlich: "Ohne verantwortliche Person: eine Maßnahme ohne Namen wird nicht nachgehalten.",
  ohne_frist: "Ohne Frist: eine Maßnahme ohne Termin wird nicht nachgehalten.",
  unbekannte_art: "Unbekannte Art der Maßnahme: Korrektur oder Vorbeugung.",
  massnahme_unbekannt: "Diese Maßnahme steht nicht in diesem Dossier.",
  schon_gemeldet: "Diese Maßnahme ist bereits als erledigt gemeldet.",
  ohne_massnahme: "Noch keine Maßnahme erfasst: es gibt nichts, dessen Wirksamkeit geprüft werden könnte.",
  keine_korrektur_gemeldet: "Keine Korrektur gemeldet: erst wird die Maßnahme durchgeführt, dann ihre Wirksamkeit geprüft.",
  // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, Punkt 3) : la verification
  //  attend que TOUTES les mesures vivantes soient declarees faites.
  massnahme_offen: "Noch nicht alle Maßnahmen sind erledigt gemeldet: die Wirksamkeit wird geprüft, wenn alle durchgeführt sind.",
  ohne_nachweis: "Ohne Nachweis: eine geprüfte Wirksamkeit ohne Beleg ist eine Behauptung.",
  wirksamkeit_offen: "Die Wirksamkeit ist nicht geprüft: das Dossier bleibt offen. Eine gemeldete Korrektur schließt nichts.",
  wirksamkeit_fehlgeschlagen: "Die geprüfte Maßnahme war nicht wirksam: das Dossier bleibt offen, bis eine neue Maßnahme wirkt.",
  // AUD-D15-002 (04.11.2026) : R13 exige les six étapes (concept DB, Erklärung M6/M7) — la clôture les attend, ou une Ausnahme motivée.
  schritte_offen: "Es fehlen Schritte des Dossiers (Bewertung, Sofortmaßnahme oder die fünf Warum): geschlossen wird erst, wenn sie festgehalten sind — oder mit begründeter Ausnahme.",
  schon_geschlossen: "Dieses Dossier ist bereits geschlossen.",
  ohne_grund: "Ohne Grund: warum wird das Dossier wieder geöffnet?",
  // S040-2 (BUGS-947) : `wirksamkeitPruefen` rendait `ohne_wesentlich` quand
  //  l avis d efficacite manquait. L utilisateur lisait alors une phrase sur la
  //  question « wesentlich » de l Auftraggeber, qui n a rien a voir avec le geste
  //  qu il vient de faire. Deux questions, deux refus.
  //  LE LIBELLE EST UN LIBELLE EXISTANT, deja traduit dans les cinq langues
  //  (garde `i18n.logik`) : les cles neuves de `src/i18n.auto.js` appartiennent
  //  au lot L02. La phrase plus longue qu on aurait voulue
  //  (« Es fehlt die Angabe, ob die Maßnahme wirksam war. ») est signalee dans
  //  le rapport du lot. Ce qui compte pour S040-2 est tenu : le refus ne parle
  //  plus de la question « wesentlich » de l Auftraggeber.
  ohne_wirksam: "Wirksamkeit nicht geprüft",
  //  01.10.2026 · QM2 — LE REFUS DE DROIT PREND LA MÊME FORME QUE LES AUTRES.
  //  Sans lui, la garde du dépôt LÈVE une exception pendant que les vingt et
  //  un refus ci-dessus se RENDENT : l'écran aurait eu deux manières de
  //  recevoir un non, et la seconde l'aurait fait tomber. Le motif précis de
  //  la garde (quel profil, quel domaine) voyage dans `grund`, parce qu'un
  //  refus sans motif n'apprend rien.
  keine_berechtigung: "Keine Berechtigung für diesen Schritt.",
  //  07.10.2026 — l'explication du Mitarbeiter (concept QM, table des rôles).
  ohne_frage: "Ohne Frage: wozu soll die Person Stellung nehmen?",
  ohne_person: "Ohne Person: wer soll seine Erklärung geben?",
  erklaerung_unbekannt: "Diese Anfrage steht nicht in diesem Dossier.",
  nicht_angefragt: "Diese Frage ist an eine andere Person gerichtet.",
  ohne_erklaerung: "Ohne Text: die Erklärung muss geschrieben sein.",
  schon_erklaert: "Diese Frage ist bereits beantwortet.",
  erklaerung_zurueckgezogen: "Diese Frage wurde zurückgezogen.",
  ohne_rueckzugsgrund: "Ohne Grund: warum wird die Frage zurückgezogen?",
};

// ============================================================
//  07.10.2026 — L'EXPLICATION DU MITARBEITER LORS D'UNE ANALYSE.
//
//  Concept Qualitätsmanager, table des rôles, mot pour mot : « Mitarbeiter :
//  peut signaler une erreur et apporter son explication lors d'une analyse
//  qualité. … aucune sanction automatique liée au constat QM ». Et au §7 :
//  « recueillir les explications ». Rien ne le permettait : le Mitarbeiter ne
//  voyait que ses propres signalements.
//
//  UNE QUESTION ADRESSÉE À UNE PERSONNE, PAS À UN PROFIL. C'est pourquoi le
//  fil de fait entre profils (Q5, `chat/faktFaden.js`, « jamais à une
//  personne ») ne la porte pas : la question est rangée DANS le dossier, avec
//  sa réponse, et part dans le paquet de preuves avec lui.
//
//  LE MITARBEITER NE VOIT QUE SA QUESTION. `erklaerungenFuer` rend le titre du
//  dossier, la question et sa propre réponse — jamais l'évaluation, les
//  mesures ni d'autres noms : il explique, il ne lit pas le dossier.
// ============================================================
/** Le même homme ? Par l'identifiant d'abord, puis par le nom. */
const gleichePerson = (e, person) => {
  const p = person && typeof person === "object" ? person : { name: person };
  const id = txt(p.maId || p.id);
  if (id && txt(e.maId)) return txt(e.maId) === id;
  return !!txt(p.name) && txt(e.name).toLowerCase() === txt(p.name).toLowerCase();
};

/** CE MITARBEITER peut-il répondre à CETTE question ? Il le peut s'il est la
 *  personne interrogée, et si la question attend encore sa réponse. */
export function darfErklaerungAbgeben(n, erklaerungId, person) {
  const e = liste(n && n.erklaerungen).find((x) => x && x.id === txt(erklaerungId));
  if (!e) return { ok: false, code: "erklaerung_unbekannt" };
  if (!gleichePerson(e, person)) return { ok: false, code: "nicht_angefragt" };
  if (e.zurueckgezogenAm) return { ok: false, code: "erklaerung_zurueckgezogen" };
  if (e.antwortAm) return { ok: false, code: "schon_erklaert" };
  return { ok: true, code: null };
}

/** Les questions posées à cette personne, sur tous les dossiers : ce qu'elle
 *  voit, et rien de plus. `null` quand le registre n'a pas été lu. */
export function erklaerungenFuer(alle, person) {
  if (alle == null) return null;
  const aus = [];
  for (const n of liste(alle)) {
    for (const e of liste(n && n.erklaerungen)) {
      // Une question retirée ne l'attend plus : elle sort de sa vue, et reste
      // dans le dossier avec son motif.
      if (!e || !gleichePerson(e, person) || e.zurueckgezogenAm) continue;
      aus.push({ nkId: n.id, titel: txt(n.titel), erklaerungId: e.id, frage: e.frage,
        angefordertAm: e.angefordertAm, antwort: e.antwort || null, antwortAm: e.antwortAm || null });
    }
  }
  return aus.sort((a, b) => txt(b.angefordertAm).localeCompare(txt(a.angefordertAm)));
}

export const nkRefus = (code, extra) => ({ refus: { code, text: NK_REFUS[code], ...(extra || null) } });

const txt = (v) => clean(v);
const liste = (v) => (Array.isArray(v) ? v : []);
const jaNein = (v) => (v === true ? true : v === false ? false : null);

// ------------------------------------------------------------
//  JOSAN-V2-R10 (BUGS-947) — UNE VERIFICATION RATEE NE SE PERIMAIT JAMAIS.
//
//  `wirksamkeitPruefen` peut dire NON, et c est voulu : un controle qui ne
//  pourrait que confirmer ne serait pas un controle. Mais le NON restait au
//  dossier pour toujours. Une mesure NEUVE declaree faite apres lui ne
//  changeait rien : `nkStatus` rendait « wirksamkeit_fehlgeschlagen » a vie, et
//  `wirksamkeitOffen` exige `!n.wirksamkeit` — la correction fraiche
//  n apparaissait donc dans AUCUNE file. Personne n etait prevenu qu une
//  seconde verification etait due, et `schliessen` refusait pour toujours.
//
//  CE QUI PERIME LE CONTROLE, et c est volontairement etroit : une mesure
//  VIVANTE (non retiree) declaree faite APRES la date du controle. Le controle
//  reste au dossier avec sa date, son auteur et sa preuve — il ne s efface
//  pas, il cesse seulement de decrire l etat present. Un controle sans date ne
//  se compare a rien : il reste tel quel.
// ------------------------------------------------------------
/** La verification d'efficacite au dossier est-elle PERIMEE ? */
export function nkWirksamkeitVeraltet(n) {
  if (!n || typeof n !== "object") return false;
  const w = n.wirksamkeit;
  if (!w) return false; const lebend = liste(n.massnahmen).filter((m) => m && !m.zurueckgezogenAm);   // AUDIT2-1113 A2-outils-01 (R3.3, jeton M1 13.11 04:58Z)
  if (w.wirksam === true && lebend.some((m) => !m.gemeldetAm)) return true;   // un contrôle POSITIF ne décrit plus l'état présent tant qu'une mesure vivante est ouverte (lignes gardées : fichier cité par numéro)
  const am = txt(w.am);
  if (!am) return false;
  return lebend.some((m) => m.gemeldetAm && txt(m.gemeldetAm) > am);
}

/** 27.10.2026 R3.3 — INHABER-ENTSCHEID (Etappe 2, point 3) : LA VERIFICATION
 *  D EFFICACITE ATTEND QUE TOUTES LES MESURES SOIENT FAITES.
 *
 *  Le bouton de l ecran attendait deja que plus aucune mesure vivante ne soit
 *  ouverte ; la file (`nk_wirksamkeit_offen`), le filtre « Wirksamkeit offen »
 *  et la porte `wirksamkeitPruefen` se contentaient d UNE correction declaree.
 *  Le Qualitaetsmanager etait donc appele a verifier un dossier sur lequel il
 *  n avait pas de bouton. Une seule regle, ici, pour les quatre.
 *  Vrai quand le dossier a au moins une mesure vivante et qu elles sont TOUTES
 *  declarees faites. */
export function nkAlleMassnahmenGemeldet(n) {
  const lebend = liste(n && n.massnahmen).filter((m) => m && !m.zurueckgezogenAm);
  return lebend.length > 0 && lebend.every((m) => m.gemeldetAm);
}

/** Le statut DÉRIVÉ d'un dossier. Il se lit, il ne se pose pas. */
export function nkStatus(n) {
  if (!n || typeof n !== "object") return null;
  if (n.abschluss) return "geschlossen";
  // R10 : une verification perimee ne tient plus le statut — le dossier
  // retombe a « korrektur_gemeldet », donc a l etape qui attend un controle.
  if (n.wirksamkeit && !nkWirksamkeitVeraltet(n)) {
    return n.wirksamkeit.wirksam === true ? "wirksamkeit_geprueft" : "wirksamkeit_fehlgeschlagen";
  }
  const massnahmen = liste(n.massnahmen);
  if (massnahmen.some((m) => m && m.gemeldetAm && !m.zurueckgezogenAm)) return "korrektur_gemeldet";
  // Une mesure RETIRÉE ne tient plus le dossier : si toutes le sont, il
  // retombe à l'étape d'avant, et la clôture redevient impossible.
  if (massnahmen.some((m) => m && !m.zurueckgezogenAm)) return "massnahmen";
  if (n.bewertung) return "bewertet";
  return "erfasst";
}

/** Les étapes de R13 qui manquent encore, nommées. L'écran les montre, et le
 *  bordereau du Nachweis-Paket les reprend : un dossier à moitié rempli ne se
 *  lit pas comme un dossier traité. */
/** AUD-D15-002 (04.11.2026) : les étapes R13 que la clôture attend — celles de
 *  nkFehlendeSchritte AVANT les mesures (Bewertung, Sofortmaßnahme, les cinq Warum). */
const NK_VOR_ABSCHLUSS = ["bewertung", "sofortmassnahme", "ursache", "ursache_unvollstaendig"];
export function nkSchritteVorAbschluss(n) {
  return nkFehlendeSchritte(n).filter((k) => NK_VOR_ABSCHLUSS.includes(k));
}

export function nkFehlendeSchritte(n) {
  const fehlt = [];
  if (!n || typeof n !== "object") return fehlt;
  if (!n.bewertung) fehlt.push("bewertung");
  if (!n.sofortmassnahme) fehlt.push("sofortmassnahme");
  if (!n.ursache) fehlt.push("ursache");
  else if (liste(n.ursache.warum).length < 5) fehlt.push("ursache_unvollstaendig");
  if (!liste(n.massnahmen).some((m) => m && !m.zurueckgezogenAm)) fehlt.push("massnahmen");
  else if (!liste(n.massnahmen).some((m) => m && m.gemeldetAm && !m.zurueckgezogenAm)) fehlt.push("korrektur");
  // R10 : une verification perimee manque autant qu une verification absente.
  if (!n.wirksamkeit || nkWirksamkeitVeraltet(n)) fehlt.push("wirksamkeit");
  if (!n.abschluss) fehlt.push("abschluss");
  return fehlt;
}

/** CE QUI ATTEND QUELQU'UN, pour la file unique de décision.
 *
 *  Deux faits, et DEUX QUESTIONS qui ne se confondent pas, parce qu'elles
 *  n'appellent ni le même geste ni forcément la même personne :
 *    `wirksamkeitOffen` — « un écart constaté attend sa vérification
 *      d'efficacité » : la correction est déclarée, personne n'a encore
 *      vérifié qu'elle a agi ;
 *    `fristUeberschritten` — « une mesure corrective a dépassé son
 *      échéance » : la date convenue est passée et rien n'est déclaré fait.
 *
 *  `null` quand le registre n'a pas été lu. C'est la règle de la file : une
 *  source muette rend « non mesuré », jamais zéro.
 *
 *  `jetzt` vient de l'appelant : un banc ne lit jamais l'horloge, et une file
 *  qui se rejoue doit rendre la même chose.
 */
export function nkOffeneSchritte(alle, { jetzt = null } = {}) {
  if (!Array.isArray(alle)) return null;
  // S039-7 (BUGS-947) : le jour se prenait par une tranche de la chaine ISO,
  //  donc le jour UTC. Entre 00:00 et 02:00 a Berlin, c etait encore la veille :
  //  une echeance d hier n etait pas en retard, et la file se taisait. Le jour
  //  de l entreprise est celui de Berlin — `berlinTag`, la porte de la maison.
  const heute = berlinTag(jetzt || new Date()) || clean(jetzt || "").slice(0, 10);
  const wirksamkeitOffen = [];
  const fristUeberschritten = [], massnahmeFehlt = []; const bewertungOffen = [];   // QCM E4 (30.10.2026) : « Liste de travail QM pour les écarts » — ein neuer Fall ohne Bewertung steht in der Arbeitsliste des QM, nicht nur in der Glocke (Audit 24-5)
  for (const n of alle) {
    if (!n || n.abschluss) continue; if (!n.bewertung) bewertungOffen.push({ id: n.id, titel: clean(n.titel), ziel: n.ziel || null, erfasstAm: clean(n.erfasstAm) || null }); const luecke = nkMassnahmeLuecke(n); if (luecke) massnahmeFehlt.push({ id: n.id, titel: clean(n.titel), ziel: n.ziel || null, stand: luecke });
    const massnahmen = liste(n.massnahmen).filter((m) => m && !m.zurueckgezogenAm);
    // Une efficacité déjà confirmée ne demande plus rien ; une efficacité
    // vérifiée NON EFFICACE, si : le dossier attend une mesure qui agit.
    if (n.wirksamkeit && n.wirksamkeit.wirksam === true && !nkWirksamkeitVeraltet(n)) continue;   // 24.12 : une mesure ajoutée APRÈS le contrôle positif attend de nouveau quelqu'un (nkStatus le disait, la file se taisait)
    // R10 : une verification perimee rouvre la question — sinon une correction
    // declaree apres un NON n attendait plus personne.
    // R3.3 (Etappe 2, point 3) : TOUTES les mesures faites, pas une.
    if ((!n.wirksamkeit || nkWirksamkeitVeraltet(n)) && nkAlleMassnahmenGemeldet(n)) {
      wirksamkeitOffen.push({ id: n.id, titel: clean(n.titel), ziel: n.ziel || null });
    }
    for (const m of massnahmen) {
      if (m.gemeldetAm) continue;                       // elle est faite : plus de retard
      const frist = clean(m.frist).slice(0, 10);
      if (!frist || frist >= heute) continue;           // sans date, pas de retard
      fristUeberschritten.push({
        id: n.id, massnahme: m.id, titel: clean(n.titel),
        verantwortlich: clean(m.verantwortlich), frist, ziel: n.ziel || null,
      });
    }
  }
  return { wirksamkeitOffen, fristUeberschritten, bewertungOffen, massnahmeFehlt, stichtag: heute };
}

/**
 *  01.10.2026 · CLAUSE 305 (mission MENU-305) : LES DEUX SOURCES DE LA FILE,
 *  SOUS LEUR NOM.
 *
 *  Les deux cockpits écrivent chacun
 *  `nkQ.data === undefined ? null : nkOffeneSchritte(nkQ.data || [], …)`, et la
 *  coque du menu n'écrivait rien : les deux règles `nk_*` y disaient
 *  « nicht gemessen » pour toujours. Cette fonction est le calcul de
 *  `nkOffeneSchritte`, rendu sous les deux clés que la file lit, sans second
 *  compte. Une liste non lue (`undefined`, `null`, ou ce qui n'est pas une
 *  liste) rend deux `undefined` : la clé reste ABSENTE du monde et la file
 *  écrit « nicht gemessen ». Elle ne devient jamais une liste vide.
 *
 *  @returns {{nkWirksamkeitOffen:Array|undefined, nkFristUeberschritten:Array|undefined}}
 */
export function nkQuellen(alle, { jetzt = null } = {}) {
  const s = nkOffeneSchritte(alle, { jetzt }), q = nkQuellenVonGestern(s);
  return nkMassnahmeFehltAn() ? { ...q, nkMassnahmeFehlt: s === null ? undefined : s.massnahmeFehlt } : q;   // RADAR 26.12 : AUS = les clés d'hier
}
/** RADAR 26.12 (Z4, clé qm:nk_massnahme_fehlt_1226) — CE QUE PERSONNE NE RÉCLAMAIT. Une Abweichung évaluée sans mesure, une mesure sans Frist, une correction jugée sans
 *  effet que rien ne remplace : aucune des trois files ne les voyait, le dossier dormait. Une seule raison par dossier, la plus grave. null = rien ne manque. */
export function nkMassnahmeLuecke(n) {
  if (!n || n.abschluss || !n.bewertung) return null;
  const gueltig = n.wirksamkeit && !nkWirksamkeitVeraltet(n) ? n.wirksamkeit.wirksam : null; if (gueltig === true) return null;
  const lebend = liste(n.massnahmen).filter((m) => m && !m.zurueckgezogenAm), offen = lebend.filter((m) => !m.gemeldetAm);
  if (gueltig === false && !offen.length) return "wirkung";
  if (!lebend.length) return "keine";
  return offen.some((m) => !clean(m.frist)) ? "frist" : null;
}
function nkQuellenVonGestern(s) {
  if (s === null) return nkBewertungAn() ? { nkWirksamkeitOffen: undefined, nkFristUeberschritten: undefined, nkBewertungOffen: undefined } : { nkWirksamkeitOffen: undefined, nkFristUeberschritten: undefined };   // P84 : la 3e clé seulement sous Schalter qm:nk_bewertung_offen EIN
  return nkBewertungAn() ? { nkWirksamkeitOffen: s.wirksamkeitOffen, nkFristUeberschritten: s.fristUeberschritten, nkBewertungOffen: s.bewertungOffen } : { nkWirksamkeitOffen: s.wirksamkeitOffen, nkFristUeberschritten: s.fristUeberschritten };   // QCM E4 ; P84 : AUS = les deux clés d'hier
}

/** Ce que l'Audit-Probe lit. Elle ne connaît pas le modèle complet : elle lit
 *  trois choses, et c'est volontaire. « Correction déclarée » et « efficacité
 *  vérifiée » y restent deux colonnes distinctes. */
/** CE QU'UN PROFIL VOIT DU REGISTRE.
 *
 *  01.10.2026 · QM2, décision relayée par la fenêtre intégratrice : l'écran du
 *  registre s'ouvre aux QUINZE profils, parce que signaler est ouvert à tous
 *  et qu'un geste caché dans un autre écran serait moins franc. Mais voir le
 *  registre entier n'est pas signaler : les onze qui ne peuvent que signaler
 *  ne voient que ce qu'ils ont eux-mêmes signalé.
 *
 *  POURQUOI LA RÈGLE VIT ICI ET PAS DANS L'ÉCRAN. Un second juge dans un
 *  composant diverge du premier au premier correctif ; et la chronique, la
 *  file de décision et l'Audit-Probe lisent le registre ENTIER par `liste()`,
 *  chacune derrière sa propre vue. Cette fonction est la seule qui restreint,
 *  elle est pure, et elle se joue sans DOM.
 *
 *  SANS PERSONNE NOMMÉE, ON NE MONTRE RIEN plutôt que tout : une session sans
 *  acteur n'est pas une session qui a tous les droits.
 *
 *  Elle ne remplace AUCUNE garde d'écriture : les onze restent refusés à la
 *  porte d'évaluation, et c'est `torWache` qui le dit, pas elle.
 */
export function nkSichtbarFuer(alle, { drole = "", person = null, schreibRechte = null } = {}) {
  const liste0 = liste(alle);
  if (darfSchreiben("nichtkonformitaet", txt(drole), schreibRechte)) return liste0;
  // ------------------------------------------------------------
  //  07.10.2026 · Q4 — QUI DOIT TRAITER DOIT VOIR, SINON LA BOUCLE EST MORTE.
  //
  //  Le domaine `nichtkonformitaet_massnahme` donne à l'Einsatzleitung le
  //  droit de poser une mesure et de déclarer la correction faite. Sans cette
  //  ligne, elle ne verrait que les écarts qu'elle a signalés ELLE-MÊME :
  //  l'écart que le Qualitätsmanager lui adresse resterait invisible, la
  //  cloche mènerait à un dossier vide, et l'ordre du 07.10 — « il les reçoit
  //  et les bearbeiten » — serait tenu dans la matrice et faux à l'écran.
  //
  //  Le nom du domaine est écrit ici EN TOUTES LETTRES, et pas importé de
  //  `modules/audit/rechte.js` : la couche `lib` ne dépend d'aucun module, et
  //  l'inverse la rendrait inchargeable hors de l'app. Le banc de ce lot
  //  compare les deux écritures pour qu'elles ne divergent jamais.
  // ------------------------------------------------------------
  if (darfSchreiben("nichtkonformitaet_massnahme", txt(drole), schreibRechte)) return liste0;
  // 01.10.2026 · QM2 — ON DEMANDE QUI C'EST À CELUI QUI SAIT RÉPONDRE.
  //
  //  MESURÉ dès que la porte fut posée : l'hôte passe `{ name: "…" }`, parce
  //  que c'est la forme qu'il a sous la main. `clean()` d'un objet rend
  //  « [object Object] », qui n'est l'auteur de rien : les onze profils qui ne
  //  peuvent que signaler n'auraient vu AUCUN dossier, pas même les leurs.
  //  Le tort penchait du bon côté — on ne montre rien plutôt que tout — mais
  //  il rendait l'écran muet pour onze profils sur quinze, sans un mot.
  //
  //  `akteurPerson` est la réponse de la maison à « qui est-ce ? » : elle
  //  accepte une chaîne comme un objet, et elle refuse ce qui n'est pas
  //  quelqu'un (un cadavre textuel, un identifiant brut). C'est elle qui a
  //  écrit `erfasstVon` à la saisie ; la relire ici compare donc le même avec
  //  le même, au lieu de comparer une forme à une autre.
  const wer = akteurPerson(person);
  if (!wer) return [];
  // R3.3 (Inhaber, Etappe 2 point 5) : celui qui a COMPLETE un dossier par
  //  sa propre Meldung le voit aussi.
  return liste0.filter((n) => n && (txt(n.erfasstVon) === wer
    || liste(n.ergaenzungen).some((e) => e && txt(e.von) === wer)));
}

export function nkFuerProbe(alle, { ziel = null, zeitraum = null } = {}) {
  const art = txt(ziel && ziel.art);
  const id = txt(ziel && ziel.id);
  return liste(alle)
    .filter((n) => {
      if (!n) return false;
      if (art && id && !(n.ziel && n.ziel.art === art && n.ziel.id === id)) return false;
      // S039-7 : le jour de la saisie est celui de BERLIN. Une NK saisie a
      //  00:30 a Berlin porte un `erfasstAm` dont la tranche UTC dit la veille :
      //  elle tombait dans la periode d avant, et l Audit-Probe d un mois
      //  comptait un ecart du mois precedent (ou perdait le sien).
      const tag = berlinTag(n.erfasstAm) || txt(n.erfasstAm).slice(0, 10);
      if (zeitraum && zeitraum.von && tag < zeitraum.von) return false;
      if (zeitraum && zeitraum.bis && tag > zeitraum.bis) return false;
      return true;
    })
    .map((n) => ({
      id: n.id,
      korrekturGemeldet: liste(n.massnahmen).some((m) => m && m.gemeldetAm && !m.zurueckgezogenAm),
      wirksamkeitGeprueft: !!(n.wirksamkeit && n.wirksamkeit.wirksam === true),
      status: nkStatus(n),
    }));
}

// ------------------------------------------------------------
//  LE MAGASIN ET SES PORTES.
// ------------------------------------------------------------
const nurListe = (roh) => (Array.isArray(roh) ? roh.filter((n) => n && txt(n.id)) : []);

/** La personne et le profil de celui qui agit : un rôle n'est jamais pris
 *  pour une personne (règle du 01.10, ProjekteBereich). */
function handelnde(von, drole) {
  const sitzung = verlaufAkteur() || {};
  return {
    person: akteurPerson(von) || akteurPerson(sitzung) || null,
    rolle: clean(sitzung.drole) || clean(drole) || null,
  };
}

/** Trace : un journal muet ne fait jamais échouer l'acte, mais il se plaint. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "audit", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[nichtkonformitaet] Verlauf", err); }
}

/** Qui la cloche prévient.
 *
 *  01.10.2026 · QM2 — LE JOUR EST ARRIVÉ. Ce commentaire disait, le matin
 *  même : « Le Qualitätsmanager y entrera le jour où le profil existera dans
 *  la matrice ; aujourd'hui sa cloche se perdrait en silence. » Le profil
 *  existe depuis QM1, il est dans `DISPO_ALLOW`, et l'écran du registre lui
 *  donne un endroit où atterrir. Il entre donc, et c'est la raison même de ce
 *  profil : ce qui attend une vérification d'efficacité est sa matière.
 *
 *  CE N'EST PAS UNE CLOCHE DE PLUS. C'est le MÊME lot avec un destinataire de
 *  plus : `melde` parcourt cette liste une seule fois, l'identifiant reste
 *  déterministe et porte le destinataire (`<id>:<profil>`), et celui qui AGIT
 *  ne se prévient pas lui-même. Personne ne sonne deux fois.
 *
 *  07.10.2026 · Q4 — L'EINSATZLEITUNG ENTRE, ET C'EST L'ORDRE MÊME DE PROPRIETAIRE :
 *  « Les abweichungen doivent etre egalement envoyer au Einsatzlleiter ». Elle
 *  est désormais celle qui TRAITE (`nichtkonformitaet_massnahme`) : une cloche
 *  qui ne l'atteindrait pas lui demanderait de deviner qu'un écart l'attend.
 *  Le mécanisme ne change pas d'un mot — un destinataire de plus dans la même
 *  liste, le même lot, le même identifiant déterministe, et celui qui agit ne
 *  se prévient toujours pas lui-même. */
export const NK_MELDEN_AN = Object.freeze(["teamleiter", "chefin", "qm", "einsatzleiter"]);

/** L'écran où une cloche du registre atterrit.
 *
 *  Elles visaient `postfach`, qui ne montre pas le registre : la cloche menait
 *  à un écran où le fait n'est pas. Depuis QM2 elles visent le registre
 *  lui-même, et le lecteur voit le dossier dont on lui parle. */
export const NK_ZIEL_VIEW = "abweichungen"; /* QCM E4.b (Inhaber, 30.10.2026) : « Cloche QM pour chaque écart nouveau » → « Oui, règle propre ». Eine EIGENE Regel : jede neu erfasste Abweichung läutet beim QM mit eigenem Typ und eigener Kennung, unabhängig von der Liste NK_MELDEN_AN (fällt das QM dort einmal heraus, bleibt diese Glocke). Wer selbst QM ist und erfasst, wird nicht von sich selbst geweckt ; der gemeinsame Lauf überspringt das QM für dieses Ereignis, damit niemand zweimal läutet. */ export const NK_QM_NEU = Object.freeze({ an: "dispo:qm", rolle: "qm", typ: "nichtkonformitaet_qm_neu" }); export function nkQmNeuMeldung(n, herkunftWort = "") { return n && n.id ? { id: `nk-qm-neu:${n.id}`, an: NK_QM_NEU.an, typ: NK_QM_NEU.typ, prioritaet: "wichtig", titel: "Neue Abweichung — bitte bewerten", text: `${txt(n.titel)}${herkunftWort ? " · " + herkunftWort : ""}${n.ziel && n.ziel.bezeichnung ? " · " + n.ziel.bezeichnung : ""}`, ziel: { view: NK_ZIEL_VIEW, anker: "nk.dossier", nk: n.id } } : null; }

// AUD-D15-008 (04.11.2026) — UN GESTE, TROIS LOTS DE CLOCHES : une
// `sende` par destinataire, en série (glocke_unveraendert_lesen + glocke_senden
// chacune, 4,2–4,5 s par geste). Un seul lot (`sendeAlle`) : mêmes avis, mêmes
// ids, un aller-retour. Un refus du lot reste un avertissement, jamais un échec du geste.
async function melde(n, rolle, ohne = []) {   // QCM E4.b (P84) : `ohne` — un destinataire qui a sa propre règle pour cet événement (vide sous Schalter AUS)
  const lot = NK_MELDEN_AN.filter((an) => an !== rolle && !ohne.includes(an))
    .map((an) => ({ ...n, an: "dispo:" + an, id: `${n.id}:${an}` }));
  if (!lot.length) return;
  try { await notificationsRepository.sendeAlle(lot); }
  catch (e) { console.warn("[nichtkonformitaet] notification", e); }
}

const _nkRoh = {
  /** Tout le registre, du plus récent au plus ancien. */
  async liste() {
    return nurListe(await sGet(NK_KEY, null))
      .map((n) => ({ ...n, status: nkStatus(n), fehlendeSchritte: nkFehlendeSchritte(n) }))
      .sort((a, b) => txt(b.erfasstAm).localeCompare(txt(a.erfasstAm)));
  },

  /** ① LA SAISIE. D'où qu'elle vienne, elle entre ici. */
  async erfassen({ herkunft, herkunftRef = null, ziel = null, titel = "", beschreibung = "",
    von = null, drole = null, jetzt = null } = {}) {
    const h = txt(herkunft);
    if (!Object.prototype.hasOwnProperty.call(NK_HERKUNFT, h)) return nkRefus("unbekannte_herkunft");
    if (!txt(titel)) return nkRefus("ohne_titel");
    const zArt = txt(ziel && ziel.art);
    const zId = txt(ziel && ziel.id);
    if (!zArt || !zId) return nkRefus("ohne_ziel");
    const { person, rolle } = handelnde(von, drole);
    const am = jetzt || new Date().toISOString();
    const alt = nurListe(await sGet(NK_KEY, null));
    // ------------------------------------------------------------
    //  LE SECOND APPUI N'OUVRE PAS UN SECOND DOSSIER (balayage, D1).
    //  Mesuré par la fenêtre intégratrice le 01.10 sur la tête fusionnée :
    //  entre la relecture du registre et l'écriture, rien ne refusait, donc un
    //  second clic sur « erfassen » créait une DEUXIÈME non-conformité pour le
    //  même fait. Ce n'est pas un défaut d'ergonomie : le nombre de
    //  non-conformités ouvertes est un chiffre que la Deutsche Bahn lira, et
    //  deux dossiers pour un seul manquement le fausseraient dans le sens qui
    //  nous accuse.
    //
    //  CE QUI FAIT « LE MÊME FAIT », et c'est volontairement étroit : la même
    //  origine, la MÊME référence d'origine (ce Kontrollbogen-là, cet
    //  Ereignis-là), le même objet, le même titre — et le dossier pas encore
    //  clos. Deux manquements réellement distincts diffèrent par au moins un
    //  de ces quatre points. Et une RÉCIDIVE après clôture est un fait neuf :
    //  elle s'ouvre, parce que le dossier clos ne compte plus ici (c'est aussi
    //  pour cela qu'une réouverture existe).
    // ------------------------------------------------------------
    const fotoWeg = h === "meldung" && uploadsVerbundenAn(); const refGleich = (a, b) => (fotoWeg && istNkFoto(a) ? "" : txt(a)) === (fotoWeg && istNkFoto(b) ? "" : txt(b));   /* ULTRA 14.12 · zwilling:uploads_verbunden_1214 : une PHOTO de Meldung (« nkf-… ») n'est pas une référence d'origine — deux MA, deux photos, le même fait = UN dossier (R3.3), la seconde photo dans l'Ergänzung ; AUS : à l'identique */ const zwilling = alt.find((x) => x && !x.abschluss && txt(x.titel) === txt(titel)
      && x.herkunft && x.herkunft.art === h && refGleich(x.herkunft.ref, herkunftRef)
      && x.ziel && x.ziel.art === zArt && x.ziel.id === zId);
    // 27.10.2026 R3.3 — INHABER-ENTSCHEID (Etappe 2, point 5) : LA SECONDE
    //  MELDUNG D UN MEME FAIT COMPLETE LE DOSSIER OUVERT. Le refus jetait la
    //  description, la date et le nom du second Mitarbeiter, qui ne voyait pas
    //  non plus le cas. Un seul dossier (le compte que la DB lira ne double
    //  pas) ; le second temoignage s y range comme ERGAENZUNG. Le double clic
    //  de la meme personne avec le meme texte ne range rien deux fois. Les
    //  autres origines (Kontrolle, Ereignis …) gardent le refus.
    if (zwilling && h === "meldung") {
      const text = txt(beschreibung) || null;
      const ergaenzungen = liste(zwilling.ergaenzungen);
      const schon = (txt(zwilling.erfasstVon) === txt(person) && (txt(zwilling.beschreibung) || null) === text)
        || ergaenzungen.some((e) => e && txt(e.von) === txt(person) && (txt(e.beschreibung) || null) === text);
      if (schon) return { art: "ergaenzt", unveraendert: true, nichtkonformitaet: { ...zwilling, status: nkStatus(zwilling) } };
      const e = { sid: neueElementSid(), von: person, rolle, am, beschreibung: text, ref: txt(herkunftRef) || null };
      const neu = { ...zwilling, ergaenzungen: [...ergaenzungen, e] };
      await sSet(NK_KEY, alt.map((x) => (gleichesElement(x, zwilling) ? neu : x)));
      await spure({
        aktion: "nichtkonformitaet_ergaenzt", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
        ref: zwilling.id, vorher: null, nachher: text, details: { herkunft: h, titel: zwilling.titel },
      });
      await melde({
        id: `nk-ergaenzt:${zwilling.id}:${ergaenzungen.length + 1}`, typ: "nichtkonformitaet", prioritaet: "info",
        titel: "Meldung ergänzt", text: `${nkTitel(zwilling)}${text ? " · " + text : ""}`,
        ziel: { view: NK_ZIEL_VIEW, anker: "nk.dossier", nk: zwilling.id },
      }, rolle);
      return { art: "ergaenzt", nichtkonformitaet: { ...neu, status: nkStatus(neu) } };
    }
    if (zwilling) return nkRefus("schon_erfasst", { id: zwilling.id });
    // L'identifiant ne vient PAS de l'horloge seule : deux saisies dans la
    // même milliseconde se confondraient (défaut mesuré par L3 le 01.10 sur
    // les décisions du Postfach). Le rang dans le registre tranche.
    const n = {
      ...nkNeueKennung(`NK-${kennungsTag(am)}-${String(alt.length + 1).padStart(4, "0")}`, rolle),   // LOT C : le rang se calcule pareil sur deux appareils, la sid non   // M3 c3ox (29.11) : le JOUR DE BERLIN pour une NK neuve (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00) (lib/audit/kennungsTag.js)   // M9 nk-rang (29.11) : le rang compte ce que la session LIT ; lue « à part » (Mitarbeiter, sicht), c'est SA part, et deux sessions tirent le même rang : l'id prend alors `~<8 de la sid>` (convention LOT C, nkNeueKennung en fin de fichier) ; la Dispo garde NK-AAAAMMJJ-NNNN (hier : « le rang est global : aucune collision », FAUX pour une part — 42501 au serveur, écrasement sous scharf=false)
      erfasstAm: am, erfasstVon: person, erfasstRolle: rolle, ...nkErfasstMaId(h),   // n°154 : sous audit:nk_abschluss_ma, le maId du signaleur d'une Meldung
      herkunft: { art: h, ref: txt(herkunftRef) || null },
      ziel: { art: zArt, id: zId, bezeichnung: txt(ziel.bezeichnung) || null },
      titel: txt(titel), beschreibung: txt(beschreibung) || null,
      bewertung: null, sofortmassnahme: null, ursache: null,
      massnahmen: [], wirksamkeit: null, abschluss: null,
    };
    await sSet(NK_KEY, [...alt, n]);
    await spure({
      aktion: "nichtkonformitaet_erfasst", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
      ref: n.id, vorher: null, nachher: `${NK_HERKUNFT[h]} · ${nkTitel(n)}`,
      details: { herkunft: h, ziel: n.ziel },
    });
    await melde({
      id: `nk:${n.id}`, typ: "nichtkonformitaet", prioritaet: "wichtig",
      titel: "Nichtkonformität erfasst",
      text: `${nkTitel(n)} · ${NK_HERKUNFT[h]}${n.ziel.bezeichnung ? " · " + n.ziel.bezeichnung : ""}`,
      ziel: { view: NK_ZIEL_VIEW, anker: "nk.dossier", nk: n.id },
    }, rolle, nkEigeneGlocke() ? [NK_QM_NEU.rolle] : []); if (nkEigeneGlocke() && rolle !== NK_QM_NEU.rolle) { try { await notificationsRepository.sende(nkQmNeuMeldung(n, NK_HERKUNFT[h])); } catch (e) { console.warn("[nichtkonformitaet] QM-Glocke", e); } }   // QCM E4.b : die eigene Regel des QM
    return { art: "erfasst", nichtkonformitaet: { ...n, status: nkStatus(n) } };
  },

  /** ② L'ÉVALUATION : gravité, et « wesentlich » au sens de l'Auftraggeber.
   *  Les deux sont exigés : une gravité sans l'avis « wesentlich » ne dit pas
   *  à la DB ce qu'elle demande. */
  async bewerten({ id, schwere, wesentlich, begruendung = "", von = null, drole = null, jetzt = null } = {}) {
    const s = txt(schwere);
    if (!NK_SCHWERE.includes(s)) return nkRefus("schwere_unbekannt");
    const w = jaNein(wesentlich);
    if (w === null) return nkRefus("ohne_wesentlich");
    return aendern(id, von, drole, jetzt, (n, person, rolle, am) => ({
      neu: { ...n, bewertung: { schwere: s, wesentlich: w, begruendung: txt(begruendung) || null, am, von: person } },
      spur: {
        aktion: "nichtkonformitaet_bewertet",
        vorher: n.bewertung ? `${n.bewertung.schwere} · ${n.bewertung.wesentlich ? "wesentlich" : "nicht wesentlich"}` : null,
        nachher: `${s} · ${w ? "wesentlich" : "nicht wesentlich"}`,
        details: { schwere: s, wesentlich: w },
      },
      art: "bewertet",
      rolleDesAktes: rolle,
    }));
  },

  /** ③ LA MESURE IMMÉDIATE : ce qui a été fait tout de suite, avant toute
   *  analyse. Elle ne ferme rien et ne remplace aucune mesure corrective. */
  async sofortmassnahme({ id, text = "", von = null, drole = null, jetzt = null } = {}) {
    if (!txt(text)) return nkRefus("ohne_titel");
    return aendern(id, von, drole, jetzt, (n, person, rolle, am) => ({
      neu: { ...n, sofortmassnahme: { text: txt(text), am, von: person } },
      spur: { aktion: "nichtkonformitaet_sofortmassnahme", vorher: null, nachher: txt(text) },
      art: "sofortmassnahme", rolleDesAktes: rolle,
      // 24.10.2026 · LOT T10 (gate sweep ⑩) — CE PAS NE SONNAIT PAS.
      // Mesuré : BEWEIS-BANC-2026-12-02.jsonl:162, `avis: []`. La cause est
      // UNE pour les trois pas de ce lot : `aendern` sonne quand la fermeture
      // pose `meldung` (l. « if (r.meldung) ») et celle-ci n'en posait aucune.
      // Le registre prévenait à la saisie et à l'efficacité, et se taisait
      // pendant tout l'instruction du dossier — or ce qui est fait TOUT DE
      // SUITE, avant l'analyse, est précisément ce que l'Einsatzleitung et la
      // Geschäftsführung doivent apprendre sans ouvrir l'écran.
      meldung: {
        id: `nk-sofort:${n.id}`, typ: "nichtkonformitaet", prioritaet: "wichtig",
        titel: "Sofortmaßnahme eingetragen",
        text: `${nkTitel(n)} · ${txt(text)}`,
        ziel: { view: NK_ZIEL_VIEW, anker: "nk.dossier", nk: n.id },
      },
    }));
  },

  /** ④ L'ANALYSE DES CAUSES : les cinq pourquoi, ÉCRITS. Moins de cinq n'est
   *  pas refusé — un dossier s'écrit en plusieurs fois — mais le dossier
   *  déclare alors `ursache_unvollstaendig`, et le bordereau le montre. Une
   *  analyse VIDE, elle, est refusée : elle ne vaudrait rien. */
  async ursacheFesthalten({ id, warum = [], ergebnis = "", von = null, drole = null, jetzt = null } = {}) {
    const w = liste(warum).map(txt).filter(Boolean);
    if (!w.length) return nkRefus("ohne_warum");
    return aendern(id, von, drole, jetzt, (n, person, rolle, am) => ({
      neu: { ...n, ursache: { warum: w, vollstaendig: w.length >= 5, ergebnis: txt(ergebnis) || null, am, von: person } },
      spur: {
        aktion: "nichtkonformitaet_ursache",
        vorher: n.ursache ? `${liste(n.ursache.warum).length} Warum` : null,
        nachher: `${w.length} Warum${w.length < 5 ? " (unvollständig)" : ""}`,
        details: { anzahlWarum: w.length },
      },
      art: "ursache", rolleDesAktes: rolle,
      // LOT T10 — même cause, même correction (BEWEIS-BANC-2026-12-03.jsonl:187).
      // L'analyse des causes est la pièce que la Deutsche Bahn lit : son
      // arrivée, complète ou non, est ce qui dit au cercle que le dossier
      // avance. Le mot « unvollständig » voyage dans la cloche, sinon elle
      // annoncerait une analyse finie là où il manque des pourquoi.
      meldung: {
        id: `nk-ursache:${n.id}`, typ: "nichtkonformitaet", prioritaet: "info",
        titel: "Ursache festgehalten",
        text: `${nkTitel(n)} · ${w.length} Warum${w.length < 5 ? " (unvollständig)" : ""}`,
        ziel: { view: NK_ZIEL_VIEW, anker: "nk.dossier", nk: n.id },
      },
    }));
  },

  /** ⑤ UNE MESURE, avec son responsable et son délai. Les deux sont exigés :
   *  « des tâches de la file unique » ne se suivent pas sans nom ni date. */
  async massnahmeHinzufuegen({ id, art = "korrektur", text = "", verantwortlich = "", frist = "",
    aufgabeId = null, von = null, drole = null, jetzt = null, clientRequestId = null, verantwortlichId = null } = {}) {   // L7 v2 (C38) : verantwortlichId, lu seulement sous qm:massnahme_ma_glocke_1130 (nkMassnahmeMa.js)
    const a = txt(art);
    if (!NK_MASSNAHME_ART.includes(a)) return nkRefus("unbekannte_art");
    if (!txt(text)) return nkRefus("ohne_titel");
    if (!txt(verantwortlich)) return nkRefus("ohne_verantwortlich");
    if (!txt(frist)) return nkRefus("ohne_frist");
    // Mesure du banc rouge : deux departs du meme clic posaient DEUX mesures
    // (`-M01`, `-M02`) pour UNE decision — et chacune porte son `verantwortlich`
    // et sa `frist`, donc deux echeances a tenir pour une seule promise.
    const ruf = txt(clientRequestId) || null;
    return nkMassnahmeMaNach(verantwortlichId, aendern(id, von, drole, jetzt, (n, person, rolle, am) => {
      const schon = ruf && liste(n.massnahmen).find((x) => x && x.clientRequestId === ruf);
      if (schon) return { unveraendert: true, art: "massnahme" }; if (nkKeineDoppel()) { const gleich = liste(n.massnahmen).find((x) => x && !x.zurueckgezogenAm && txt(x.art) === a && txt(x.text) === txt(text) && txt(x.verantwortlich) === txt(verantwortlich) && txt(x.frist) === txt(frist)); if (gleich) return { unveraendert: true, art: "massnahme", rolleDesAktes: rolle, zusatz: { massnahme: gleich } }; }   // P86 · D1 : LA MÊME MESURE EST UNE SEULE MESURE (mêmes art, texte, responsable, délai ; une mesure retirée ne compte plus) — seulement sous Schalter EIN
      const m = {
        id: `${n.id}-M${String(liste(n.massnahmen).length + 1).padStart(2, "0")}`, sid: neueElementSid(),
        art: a, text: txt(text), verantwortlich: txt(verantwortlich), frist: txt(frist),
        aufgabeId: txt(aufgabeId) || null, erfasstAm: am, erfasstVon: person,
        clientRequestId: ruf,
        gemeldetAm: null, gemeldetVon: null, gemeldetText: null,
      };
      return {
        neu: { ...n, massnahmen: [...liste(n.massnahmen), m] },
        spur: {
          aktion: "nichtkonformitaet_massnahme", vorher: null,
          nachher: `${a === "korrektur" ? "Korrektur" : "Vorbeugung"} · ${m.verantwortlich} · ${anzeigeTag(m.frist)}`,
          details: { massnahme: m.id, art: a },
        },
        art: "massnahme", rolleDesAktes: rolle, zusatz: { massnahme: m },
        // LOT T10 — même cause, même correction
        // (BEWEIS-BANC-2026-12-04.jsonl:148). C'est le pas qui ENGAGE : une
        // mesure porte un responsable et un délai, et le cercle qui devra
        // vérifier son efficacité n'apprenait pas qu'elle existe. La cloche
        // NOMME les deux — sans eux, le lecteur devrait ouvrir le dossier
        // pour savoir ce qu'on lui demande de suivre.
        //
        // L'IDENTIFIANT PORTE LA MESURE, pas le dossier : deux mesures
        // VOULUES sur un même écart sont deux promesses, et chacune a sa
        // ligne. Le double départ d'un seul clic, lui, est déjà arrêté plus
        // haut par `clientRequestId` (`unveraendert`), qui ne trace ni ne
        // sonne une seconde fois.
        meldung: {
          id: `nk-massnahme:${n.id}:${m.id}`, typ: "nichtkonformitaet", prioritaet: "wichtig",
          titel: "Maßnahme eingetragen",
          text: `${nkTitel(n)} · ${a === "korrektur" ? "Korrektur" : "Vorbeugung"}`
            + ` · ${m.verantwortlich} · ${String(m.frist || "").replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1")}`,   // P027-2 (11.11.2026) : la Frist se lit « 04.11.2026 » dans l'avis ; la date rangée reste ISO
          ziel: { view: NK_ZIEL_VIEW, anker: "nk.dossier", nk: n.id },
        },
      };
    }));
  },

  /** ⑤ bis · LE CHEMIN DE RETOUR D'UNE MESURE (balayage, R1).
   *
   *  Mesuré par la fenêtre intégratrice le 01.10 : une mesure ajoutée ne
   *  pouvait plus être retirée ni corrigée. C'est la règle que la maison
   *  applique avant de poser — on vérifie la porte de sortie avant d'entrer —
   *  et elle vaut doublement ici : une mesure corrective inscrite par erreur,
   *  ou remplacée par une autre, resterait dans le dossier que la Deutsche
   *  Bahn lira, avec son responsable et son délai, comme si elle courait
   *  encore.
   *
   *  CE QUE LE RETRAIT NE FAIT PAS. Il n'EFFACE rien. La mesure reste dans le
   *  dossier avec sa date, son auteur, son responsable et, le cas échéant, sa
   *  correction déclarée ; elle reçoit une marque de retrait avec son MOTIF et
   *  son auteur. Un retrait sans motif ne se relit pas six mois plus tard
   *  devant un auditeur, et un dossier dont les mesures disparaîtraient ne
   *  prouverait plus rien. Une efficacité DÉJÀ vérifiée reste un fait daté :
   *  elle ne se retire pas avec la mesure.
   *
   *  CE QUE LE RETRAIT CHANGE. Une mesure retirée ne compte plus comme
   *  « correction déclarée » : si c'était la seule, le dossier retombe à
   *  « massnahmen » et la clôture redevient impossible. C'est voulu.
   */
  async massnahmeZurueckziehen({ id, massnahmeId, grund = "", von = null, drole = null, jetzt = null } = {}) {
    // `clean` et non l'alias local `txt` : c'est la fonction de la maison, et
    // une garde écrite derrière un alias privé est une garde que personne ne
    // retrouve — ni un relecteur, ni le balayage des portes.
    if (!clean(grund)) return nkRefus("ohne_ruecknahmegrund");
    const mid = txt(massnahmeId);
    return aendern(id, von, drole, jetzt, (n, person, rolle, am) => {
      // S040-1 (BUGS-947) : un dossier CLOS se laissait encore amputer de sa
      //  mesure, et `nkStatus` continuait de dire « geschlossen » parce qu il ne
      //  regarde que `abschluss`. Ce qui est clos se rouvre d abord
      //  (`wiedereroeffnen`, avec son motif), puis se corrige.
      if (n.abschluss) return { refus: nkRefus("schon_geschlossen").refus };
      const m = liste(n.massnahmen).find((x) => x && x.id === mid);
      if (!m) return { refus: nkRefus("massnahme_unbekannt").refus };
      if (m.zurueckgezogenAm) return { refus: nkRefus("schon_zurueckgezogen").refus };
      return {
        neu: {
          ...n,
          massnahmen: liste(n.massnahmen).map((x) => (x.id === mid
            ? { ...x, zurueckgezogenAm: am, zurueckgezogenVon: person, zurueckgezogenGrund: txt(grund) } : x)),
        },
        spur: {
          aktion: "nichtkonformitaet_massnahme_zurueckgezogen",
          vorher: `${m.art === "korrektur" ? "Korrektur" : "Vorbeugung"} · ${m.verantwortlich} · ${anzeigeTag(m.frist)}`,
          nachher: null, grund: txt(grund),
          details: { massnahme: mid },
        },
        art: "massnahme_zurueckgezogen", rolleDesAktes: rolle,
      };
    });
  },

  /** ⑤ ter · LA CORRECTION DÉCLARÉE. Elle dit qu'on a fait ; elle ne dit pas
   *  que cela a marché, et elle ne ferme rien. */
  async korrekturMelden({ id, massnahmeId, text = "", von = null, drole = null, jetzt = null } = {}) {
    const mid = txt(massnahmeId);
    return aendern(id, von, drole, jetzt, (n, person, rolle, am) => {
      // S040-1 : une correction ne se declare pas sur un dossier clos.
      if (n.abschluss) return { refus: nkRefus("schon_geschlossen").refus };
      const m = liste(n.massnahmen).find((x) => x && x.id === mid);
      if (!m) return { refus: nkRefus("massnahme_unbekannt").refus };
      if (m.zurueckgezogenAm) return { refus: nkRefus("schon_zurueckgezogen").refus };
      if (m.gemeldetAm) return { refus: nkRefus("schon_gemeldet").refus };
      const stellvertretend = !!(txt(m.verantwortlich) && person && !gleicherName(person, m.verantwortlich)); return { // AUD-D15-007 — déclaré pour autrui : le fait se nomme (signaler, pas imposer)
        neu: {
          ...n,
          massnahmen: liste(n.massnahmen).map((x) => (x.id === mid
            ? { ...x, gemeldetAm: am, gemeldetVon: person, gemeldetText: txt(text) || null, gemeldetStellvertretend: stellvertretend } : x)),
        },
        spur: {
          aktion: "nichtkonformitaet_korrektur_gemeldet",
          vorher: "offen", nachher: stellvertretend ? `Korrektur gemeldet (stellvertretend für ${txt(m.verantwortlich)}), Wirksamkeit noch nicht geprüft` : "Korrektur gemeldet, Wirksamkeit noch nicht geprüft",
          details: { massnahme: mid, stellvertretend, verantwortlich: txt(m.verantwortlich) || null },
        },
        art: "korrektur_gemeldet", rolleDesAktes: rolle,
        // ------------------------------------------------------------
        //  LA CLOCHE QUI MANQUAIT (01.10, trouvée par la fenêtre 5 en passant
        //  la déclaration au crible).
        //
        //  Le registre prévenait à deux moments — la saisie, et l'efficacité
        //  vérifiée — et RIEN entre les deux. Or c'est ici, et nulle part
        //  ailleurs, que quelqu'un apprend qu'une vérification est due : la
        //  correction vient d'être déclarée. Sans cette cloche, la porte était
        //  juste et le processus n'existait pas ; un auditeur ne lit pas le
        //  code, il demande qui vous prévient.
        //
        //  LA CLOCHE DIT LE FAIT UNE FOIS, la file porte l'état. Son
        //  identifiant est celui de la MESURE, donc une correction déclarée
        //  deux fois ne sonnerait pas deux fois — et de toute façon le second
        //  appui est refusé plus haut. Un même écart ne fait pas deux tâches.
        // ------------------------------------------------------------
        meldung: {
          id: `nk-korrektur:${n.id}:${mid}`, typ: "nichtkonformitaet", prioritaet: "wichtig",
          titel: "Wirksamkeit prüfen",
          text: `${nkTitel(n)} · Korrektur gemeldet, Wirksamkeit noch nicht geprüft`,
          ziel: { view: NK_ZIEL_VIEW, anker: "nk.dossier", nk: n.id },
        },
      };
    });
  },

  /** ⑥ LA VÉRIFICATION D'EFFICACITÉ : datée, avec sa preuve, et elle peut
   *  dire NON. Un contrôle qui ne pourrait que confirmer ne serait pas un
   *  contrôle. On ne vérifie que ce qui a été déclaré fait. */
  async wirksamkeitPruefen({ id, wirksam, nachweis = "", text = "", von = null, drole = null, jetzt = null } = {}) {
    const w = jaNein(wirksam);
    if (w === null) return nkRefus("ohne_wirksam");   // S040-2 : pas « wesentlich »
    if (!txt(nachweis)) return nkRefus("ohne_nachweis");
    return aendern(id, von, drole, jetzt, (n, person, rolle, am) => {
      // S040-1 : un dossier clos ne recoit plus de verdict d efficacite — sinon
      //  on pouvait poser `wirksam: false` sur un dossier que `nkStatus`
      //  continuait d annoncer « geschlossen ».
      if (n.abschluss) return { refus: nkRefus("schon_geschlossen").refus };
      const massnahmen = liste(n.massnahmen).filter((m) => m && !m.zurueckgezogenAm);
      if (!massnahmen.length) return { refus: nkRefus("ohne_massnahme").refus };
      const gemeldet = massnahmen.filter((m) => m && m.gemeldetAm && !m.zurueckgezogenAm);
      if (!gemeldet.length) return { refus: nkRefus("keine_korrektur_gemeldet").refus };
      // R3.3 (Etappe 2, point 3) : la porte attend, comme le bouton, que
      // toutes les mesures vivantes soient declarees faites.
      if (!nkAlleMassnahmenGemeldet(n)) return { refus: nkRefus("massnahme_offen").refus };
      // QUATRE YEUX, SIGNALÉS ET NON IMPOSÉS : l'app nomme le fait, l'humain
      // décide. Interdire bloquerait une maison de quatre personnes ; taire
      // rendrait la vérification sans valeur.
      const selbst = gemeldet.some((m) => m.gemeldetVon && person && m.gemeldetVon === person);
      return {
        neu: {
          ...n,
          wirksamkeit: {
            wirksam: w, nachweis: txt(nachweis), text: txt(text) || null, am, von: person,
            selbstgeprueft: selbst,
          },
        },
        spur: {
          aktion: w ? "nichtkonformitaet_wirksam" : "nichtkonformitaet_nicht_wirksam",
          vorher: "Korrektur gemeldet",
          nachher: w ? "Wirksamkeit geprüft und bestätigt" : "Wirksamkeit geprüft: nicht wirksam",
          grund: txt(text) || null,
          details: { wirksam: w, selbstgeprueft: selbst },
        },
        art: w ? "wirksam" : "nicht_wirksam", rolleDesAktes: rolle,
        meldung: {
          // S040-3 (BUGS-947) : l identifiant etait fixe par dossier. Un SECOND
          //  controle au meme verdict et au meme texte etait donc « inchange »
          //  pour `meldungUnveraendert` : l ancienne entree restait, avec son etat
          //  « deja lu », et le nouvel echec ne se signalait pas comme neuf.
          id: `nk-wirksam:${n.id}:${am}`, typ: "nichtkonformitaet",
          prioritaet: w ? "info" : "wichtig",
          titel: w ? "Wirksamkeit bestätigt" : "Maßnahme nicht wirksam",
          text: `${nkTitel(n)}${selbst ? " · von derselben Person geprüft, die die Korrektur gemeldet hat" : ""}`,
          ziel: { view: NK_ZIEL_VIEW, anker: "nk.dossier", nk: n.id },
        },
      };
    });
  },

  /** L'EXPLICATION DEMANDÉE. Le profil qui évalue pose UNE question à UNE
   *  personne ; la question entre dans le dossier, la cloche part chez elle
   *  (`ma:<id>`), le Verlauf la garde. Ni question ni personne : refusé. */
  async erklaerungAnfordern({ id, maId = "", name = "", frage = "", von = null, drole = null,
    jetzt = null, clientRequestId = null } = {}) {
    if (!txt(frage)) return nkRefus("ohne_frage");
    // Le NOM est exigé : c'est sous lui que la personne répondra, et la porte
    // de réponse juge la personne de la session, pas ce qu'on lui passe.
    if (!txt(name)) return nkRefus("ohne_person");
    let anfrage = null;
    // Mesure du banc rouge : deux departs du meme clic posaient DEUX demandes
    // (`-E01`, `-E02`) pour UNE question — et la personne recevait deux fois
    // la meme, sans savoir laquelle repondre.
    const ruf = txt(clientRequestId) || null;
    const r = await aendern(id, von, drole, jetzt, (n, person, rolle, am) => {
      const deja = ruf && liste(n.erklaerungen).find((x) => x && x.clientRequestId === ruf);
      if (deja) {
        // La cloche repart telle quelle : elle porte l'id DETERMINE de la
        // demande d'origine, et la maison ne reecrit pas une reemission a
        // l'identique (`meldungUnveraendert`).
        anfrage = deja;
        return { unveraendert: true, art: "erklaerung_angefordert", zusatz: { erklaerung: deja } };
      } if (nkKeineDoppel()) { const gleich = liste(n.erklaerungen).find((x) => x && !x.zurueckgezogenAm && !x.antwortAm && txt(x.frage) === txt(frage) && (txt(x.maId) || "") === (txt(maId) || "") && (txt(x.name) || "") === (txt(name) || "")); if (gleich) { anfrage = gleich; return { unveraendert: true, art: "erklaerung_angefordert", rolleDesAktes: rolle, zusatz: { erklaerung: gleich } }; } }   // P86 · D1 : LA MÊME QUESTION À LA MÊME PERSONNE EST UNE SEULE QUESTION (encore ouverte) — seulement sous Schalter EIN
      const e = {
        id: `${n.id}-E${String(liste(n.erklaerungen).length + 1).padStart(2, "0")}`, sid: neueElementSid(),
        maId: txt(maId) || null, name: txt(name) || null, frage: txt(frage),
        clientRequestId: ruf,
        angefordertAm: am, angefordertVon: person, antwort: null, antwortAm: null,
      };
      anfrage = e;
      return {
        neu: { ...n, erklaerungen: [...liste(n.erklaerungen), e] },
        spur: { aktion: "nichtkonformitaet_erklaerung_angefordert", vorher: null,
          nachher: `${e.name || e.maId} · ${e.frage}`, details: { erklaerung: e.id } },
        art: "erklaerung_angefordert", rolleDesAktes: rolle, zusatz: { erklaerung: e },
      };
    });
    if (r && !r.refus && anfrage && anfrage.maId) {
      try {
        await notificationsRepository.sende({
          id: `nk-erklaerung:${anfrage.id}`, an: `ma:${anfrage.maId}`, typ: "nichtkonformitaet",
          prioritaet: "wichtig", titel: "Deine Erklärung ist gefragt",
          text: anfrage.frage, ziel: { tab: "antr" },
        });
      } catch (err) { console.warn("[nichtkonformitaet] Erklärung", err); }
    }
    return r;
  },

  /** LE CHEMIN DE RETOUR D'UNE DEMANDE, avec son motif. Une question posée
   *  par erreur, ou à la mauvaise personne, se retire tant qu'elle n'a pas
   *  reçu sa réponse. Rien ne s'efface : la question reste au dossier, marquée
   *  retirée, avec qui, quand et pourquoi ; la cloche partie chez la personne
   *  est retirée. Une réponse déjà donnée est un fait daté, elle ne se retire
   *  pas avec la question.
   *  @rueckweg erklaerungAnfordern */
  async erklaerungZurueckziehen({ id, erklaerungId, grund = "", von = null, drole = null, jetzt = null } = {}) {
    if (!clean(grund)) return nkRefus("ohne_rueckzugsgrund");
    const r = await aendern(id, von, drole, jetzt, (n, person, rolle, am) => {
      const e = liste(n.erklaerungen).find((x) => x && x.id === txt(erklaerungId));
      if (!e) return { refus: nkRefus("erklaerung_unbekannt").refus };
      if (e.zurueckgezogenAm) return { refus: nkRefus("erklaerung_zurueckgezogen").refus };
      if (e.antwortAm) return { refus: nkRefus("schon_erklaert").refus };
      return {
        neu: { ...n, erklaerungen: liste(n.erklaerungen).map((x) => (x.id === e.id
          ? { ...x, zurueckgezogenAm: am, zurueckgezogenVon: person, zurueckgezogenGrund: clean(grund) } : x)) },
        spur: { aktion: "nichtkonformitaet_erklaerung_zurueckgezogen", vorher: e.frage, nachher: null,
          grund: clean(grund), details: { erklaerung: e.id } },
        art: "erklaerung_zurueckgezogen", rolleDesAktes: rolle,
      };
    });
    if (r && !r.refus) {
      try { await notificationsRepository.zurueckziehen(`nk-erklaerung:${txt(erklaerungId)}`); }
      catch (err) { console.warn("[nichtkonformitaet] Erklärung zurückziehen", err); }
    }
    return r;
  },

  /** L'EXPLICATION DONNÉE, sous le nom de la personne interrogée et d'elle
   *  seule. Elle n'emporte aucune décision : le dossier la range, la file
   *  prévient ceux qui l'évaluent. */
  async erklaerungAbgeben({ id, erklaerungId, antwort = "", von = null, drole = null, jetzt = null } = {}) {
    if (!txt(antwort)) return nkRefus("ohne_erklaerung");
    return nkErklaerungGlockeWeg(erklaerungId, aendern(id, von, drole, jetzt, (n, person, rolle, am) => {
      // La personne de la SESSION (`handelnde`), jamais celle qu'un appelant
      // prétend : on ne répond pas à la place d'un autre.
      // R3.3 : l IDENTIFIANT du Mitarbeiter d abord (`gleichePerson`), le
      //  nom seulement en repli — et l identifiant vient de la SESSION
      //  (`setVerlaufAkteur`, App.jsx), jamais de l appelant (Inhaber 27.10,
      //  Etappe 2 point 6) : une maId passee en argument se choisirait.
      //  Une correction du nom n empeche plus de repondre.
      const d = darfErklaerungAbgeben(n, erklaerungId,
        { name: akteurPerson(verlaufAkteur()) || person, maId: txt((verlaufAkteur() || {}).maId) });
      if (!d.ok) return { refus: nkRefus(d.code).refus };
      const erklaerungen = liste(n.erklaerungen).map((e) => (e.id === txt(erklaerungId)
        ? { ...e, antwort: txt(antwort), antwortAm: am } : e));
      return {
        neu: { ...n, erklaerungen },
        spur: { aktion: "nichtkonformitaet_erklaerung_abgegeben", vorher: null, nachher: txt(antwort),
          details: { erklaerung: txt(erklaerungId) } },
        art: "erklaerung_abgegeben", rolleDesAktes: rolle,
        meldung: {
          id: `nk-erklaerung-antwort:${txt(erklaerungId)}`, typ: "nichtkonformitaet", prioritaet: "info",
          titel: "Erklärung eingegangen",
          text: `${nkTitel(n)} · ${txt(antwort)}`,
          ziel: { view: NK_ZIEL_VIEW, anker: "nk.dossier", nk: n.id },
        },
      };
    }));
  },

  /** LA CLÔTURE. Refusée tant que l'efficacité n'est pas vérifiée ET
   *  confirmée : c'est le point que la lettre de la DB regarde. */
  async schliessen({ id, text = "", ausnahme = "", von = null, drole = null, jetzt = null } = {}) {
    return nkAbschlussMaNach(aendern(id, von, drole, jetzt, (n, person, rolle, am) => {   // n°154 : après la clôture, la cloche neutre au signaleur (tâche de fond ; AUS : le lauf tel quel)
      if (n.abschluss) return { refus: nkRefus("schon_geschlossen").refus };
      // R10 : une verification perimee (une mesure declaree faite APRES un NON)
      //  ne vaut pas verification — le dossier attend la suivante, et le refus le
      //  dit avec le mot juste (« offen », non « fehlgeschlagen »).
      if (!n.wirksamkeit || nkWirksamkeitVeraltet(n)) return { refus: nkRefus("wirksamkeit_offen").refus };
      if (n.wirksamkeit.wirksam !== true) return { refus: nkRefus("wirksamkeit_fehlgeschlagen").refus };
      // AUD-D15-002 (04.11.2026) — LE DOSSIER SE FERMAIT MALGRÉ « Sofortmaßnahme
      //  fehlt / Ursachenanalyse unvollständig » : seule la Wirksamkeit était
      //  lue. R13 (concept DB, en-tête de ce fichier) : « les six étapes, sinon
      //  il ne vaut rien ». Les étapes que l'écran déclare manquantes
      //  (nkFehlendeSchritte, NK_FEHLT_WORT) bloquent la clôture ; une
      //  Ausnahme MOTIVÉE la permet et se trace (l'humain décide, son choix
      //  se lit dans le dossier et le Verlauf).
      const offen = nkSchritteVorAbschluss(n);
      if (offen.length && !txt(ausnahme)) return { refus: nkRefus("schritte_offen", { fehlt: offen }).refus };
      const ausn = offen.length ? { fehlt: offen, grund: txt(ausnahme) } : null;
      return {
        neu: { ...n, abschluss: { am, von: person, text: txt(text) || null, ...(ausn ? { ausnahme: ausn } : {}) } },
        spur: { aktion: "nichtkonformitaet_geschlossen", vorher: "offen", nachher: "geschlossen", grund: txt(text) || null,
          ...(ausn ? { details: { ausnahme: ausn } } : {}) },
        art: "geschlossen", rolleDesAktes: rolle,
      };
    }));
  },

  /** LA RÉOUVERTURE, avec son motif. Une clôture n'est pas une porte à sens
   *  unique : ce qui revient se rouvre, et on dit pourquoi. */
  async wiedereroeffnen({ id, grund = "", von = null, drole = null, jetzt = null } = {}) {
    if (!clean(grund)) return nkRefus("ohne_grund");
    return aendern(id, von, drole, jetzt, (n, person, rolle) => {
      if (!n.abschluss) return { refus: nkRefus("unbekannt").refus };
      // ------------------------------------------------------------
      //  JOSAN-V2-R09 (BUGS-947) — ROUVRIR N ANNULAIT QUE LE CHAMP `abschluss`.
      //  La cloture n est possible QUE sur une efficacite verifiee ET confirmee
      //  (`schliessen`). En ne rendant que `abschluss: null`, la reouverture
      //  laissait `wirksamkeit { wirksam: true }` debout : le dossier rouvert se
      //  refermait aussitot, sans AUCUN controle neuf. Et il etait invisible dans
      //  la file (`nkOffeneSchritte` saute `wirksam === true`) comme a
      //  l Audit-Probe, qui le declarait « wirksamkeitGeprueft ». Une reouverture
      //  annule donc tout ce que la cloture supposait pose : le dossier retombe a
      //  « korrektur_gemeldet » et attend une nouvelle verification.
      //  RIEN N EST PERDU : le controle d avant reste dans la trace du Verlauf
      //  (`nichtkonformitaet_wirksam`), avec sa date, son auteur et sa preuve.
      // ------------------------------------------------------------
      return {
        neu: { ...n, abschluss: null, wirksamkeit: null },
        spur: { aktion: "nichtkonformitaet_wiedereroeffnet", vorher: "geschlossen", nachher: "offen", grund: txt(grund) },
        art: "wiedereroeffnet", rolleDesAktes: rolle,
      };
    });
  },
};

/** Le geste commun : lire, trouver, appliquer, tracer, sonner. Il n'écrit
 *  JAMAIS si la fonction rend un refus, et il ne tait aucun refus. */
async function aendern(id, von, drole, jetzt, machen) {
  const ref = txt(id);
  const alt = nurListe(await sGet(NK_KEY, null));
  const n = alt.find((x) => x.id === ref);
  if (!n) return nkRefus("unbekannt");
  const { person, rolle } = handelnde(von, drole);
  const am = jetzt || new Date().toISOString();
  const r = machen(n, person, rolle, am);
  if (!r || r.refus) return { refus: (r && r.refus) || NK_REFUS.unbekannt };
  // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — LE MEME
  // ENVOI, LIVRE DEUX FOIS, EST UN SEUL ACTE. Quand le geste porte la clef de
  // son envoi (`clientRequestId`) et que cette clef est DEJA au dossier, le
  // `machen` le dit par `unveraendert: true` : on ne reecrit pas le dossier,
  // on ne trace pas une seconde fois, on ne fait pas sonner une seconde fois,
  // et on rend ce qui est deja ecrit — sans erreur a l'appelant. C'est le
  // chemin du double clic, du F5 pendant l'envoi et du rejeu de la file
  // hors-ligne ; deux envois DELIBERES, eux, portent deux clefs.
  if (r.unveraendert) {
    return {
      art: r.art,
      nichtkonformitaet: { ...n, status: nkStatus(n), fehlendeSchritte: nkFehlendeSchritte(n) },
      ...(r.zusatz || null),
    };
  }
  await sSet(NK_KEY, alt.map((x) => (gleichesElement(x, n) ? r.neu : x)));   // LOT C : par sid, repli sur id (ancien dossier sans sid)
  await spure({ akteur: person, rolle: DROLE_LABEL[rolle] || rolle, ref, ...r.spur, details: { ...(r.spur && r.spur.details), titel: n.titel } });   // la ligne nomme son écart, comme « nichtkonformitaet_erfasst »
  if (r.meldung) await melde(r.meldung, r.rolleDesAktes);
  return {
    art: r.art,
    nichtkonformitaet: { ...r.neu, status: nkStatus(r.neu), fehlendeSchritte: nkFehlendeSchritte(r.neu) },
    ...(r.zusatz || null),
  };
}

// ------------------------------------------------------------
//  01.10.2026 · QM2 — LA GARDE NE LISAIT QU'UN DROIT SUR TROIS.
//
//  CE QUI A ÉTÉ MESURÉ. La matrice porte TROIS domaines pour ce registre
//  depuis ce matin, avec trois listes différentes et voulues :
//    · `nichtkonformitaet_melden`      — SIGNALER, les quinze profils ;
//    · `nichtkonformitaet`             — ÉVALUER et agir, quatre ;
//    · `nichtkonformitaet_abschluss`   — CLORE et rouvrir, trois.
//  La garde du dépôt, elle, nommait `nichtkonformitaet` pour les ONZE portes.
//  Deux torts en découlaient, dans les deux sens :
//    · onze profils qui ont le droit de SIGNALER étaient refusés à la porte ;
//    · le Qualitätsmanagement, qui ne doit PAS clore, pouvait clore et
//      rouvrir — exactement ce que le cloisonnement écrit le matin refuse.
//
//  POURQUOI PERSONNE NE L'AVAIT VU. Aucun écran n'appelle encore ces portes :
//  le tort était inerte. Il cesse de l'être au moment où l'écran du registre
//  les branche, et c'est pour cela qu'il se ferme AVANT lui et pas après.
//
//  AUCUN DROIT NEUF N'EST CRÉÉ ICI. Les trois domaines existaient déjà, avec
//  leurs listes ; la garde cesse simplement d'en ignorer deux. C'est à cela
//  que sert l'option `je` de `torWache`, et la maison s'en sert déjà ailleurs
//  (ln/anfrageRepository.js, ln/managementRepository.js).
// ------------------------------------------------------------
export const nichtkonformitaetenRepository = seriellesRepository(NK_KEY, _nkRoh,
  {
    nurLesen: ["liste"],
    wache: torWache("nichtkonformitaet", {
      je: {
        erfassen: "nichtkonformitaet_melden",
        // 07.10.2026 — répondre est le geste de la personne interrogée : le
        // domaine de ceux qui signalent (tous), et le prédicat
        // `darfErklaerungAbgeben` dans la porte ne laisse passer qu'ELLE.
        erklaerungAbgeben: "nichtkonformitaet_melden",
        // 18.10.2026 · train 4 — LA GARDE IGNORAIT ENCORE LE TROISIÈME
        // DOMAINE. QM2 (01.10) a appris à cette garde `_melden` et
        // `_abschluss` ; `nichtkonformitaet_massnahme` (« Maßnahmen …
        // erfassen & melden », master/chefin/teamleiter/qm/einsatzleiter)
        // restait ignoré : la mesure immédiate d'un Einsatzleiter sur son
        // chantier — le cas même pour lequel la liste le nomme — était
        // refusée au domaine « évaluer », réservé au QM (mesuré par la course
        // 5, geste B03 du 15.12). Les quatre portes de MESURE s'y rangent :
        // la saisie, son retrait (le Rückweg vit sous le droit de son aller)
        // et le signalement de la correction faite. AUCUN droit neuf : la
        // liste existe depuis QM2, la garde cesse de l'ignorer — le même
        // geste exactement.
        sofortmassnahme: "nichtkonformitaet_massnahme",
        massnahmeHinzufuegen: "nichtkonformitaet_massnahme",
        massnahmeZurueckziehen: "nichtkonformitaet_massnahme",
        korrekturMelden: "nichtkonformitaet_massnahme",
        schliessen: "nichtkonformitaet_abschluss",
        wiedereroeffnen: "nichtkonformitaet_abschluss",
      },
    }),
    //  Le refus de droit se REND, comme les vingt et un autres, au lieu de
    //  lever. Même forme, donc un seul chemin dans l'écran qui appellera ces
    //  portes. C'est l'idiome de `lib/dokument/ablage.js`.
    verweigert: (grund) => nkRefus("keine_berechtigung", { grund }),
  });

// ------------------------------------------------------------
//  27.10.2026 R3.3 — INHABER-ENTSCHEID (Etappe 2, point 7) : L AUDIT-PROBE DE
//  L AKTE LIT LES ECARTS DE SON CHANTIER.
//
//  Le registre, la Meldung du Mitarbeiter et la Demo-Welt rangent un ecart
//  sous `{ art: "baustelle", id: <titre du Kasten> }`. AkteAnsicht demandait
//  `{ art: "akte", id: <numero> }` : la ligne de la probe restait vide. Ici
//  la question porte sur TOUS les noms de la grappe (et, en plus, sur le
//  numero d Akte quand un dossier le porte), sans doublon. Sans nom ni
//  numero : rien — jamais le registre entier.
//  Pose en FIN de fichier : les lignes des portes au-dessus ne bougent pas.
// ------------------------------------------------------------
export function nkFuerBaustellen(alle, { namen = [], akte = null, zeitraum = null } = {}) {
  const ziele = [...new Set(liste(namen).map(txt).filter(Boolean))].map((id) => ({ art: "baustelle", id }));
  if (txt(akte)) ziele.push({ art: "akte", id: txt(akte) });
  const gesehen = new Set();
  const aus = [];
  for (const ziel of ziele) {
    for (const x of nkFuerProbe(alle, { ziel, zeitraum })) {
      if (gesehen.has(x.id)) continue;
      gesehen.add(x.id);
      aus.push(x);
    }
  }
  return aus;
}

// ------------------------------------------------------------
//  EXT-03 · 28.10.2026 — LES MOTS DU DOSSIER, UNE SEULE FOIS.
//
//  « Inhalt = Bildschirm » : le registre (NkRegister.jsx) et le livre de
//  l'Abteilung Qualität (dokumentation/buecher/qualitaet.js), qui part en PDF,
//  disaient le même dossier avec deux vocabulaires — le livre écrivait les
//  clés nues (`korrektur_gemeldet`, `hoch`) et ses propres phrases d'étapes.
//  Les tables vivent ici, hors de l'écran (un fichier de composant n'exporte
//  que des composants), et les deux les lisent. `tt` les traduit à la lecture.
//  Pose en FIN de fichier : les lignes des portes au-dessus ne bougent pas.
// ------------------------------------------------------------
/** Le mot de chaque état. Le statut est DÉRIVÉ du dossier. */
export const NK_STATUS_WORT = Object.freeze({
  erfasst: "Erfasst",
  bewertet: "Bewertet",
  massnahmen: "Maßnahmen festgelegt",
  korrektur_gemeldet: "Korrektur gemeldet",
  wirksamkeit_geprueft: "Wirksamkeit bestätigt",
  wirksamkeit_fehlgeschlagen: "Maßnahme nicht wirksam",
  geschlossen: "Geschlossen",
});
/** Les étapes manquantes, mot à mot ; aucune phrase ne porte de nombre. */
export const NK_FEHLT_WORT = Object.freeze({
  bewertung: "Bewertung fehlt",
  sofortmassnahme: "Sofortmaßnahme fehlt",
  ursache: "Ursachenanalyse fehlt",
  ursache_unvollstaendig: "Ursachenanalyse unvollständig",
  massnahmen: "Maßnahme fehlt",
  korrektur: "Korrektur noch nicht gemeldet",
  wirksamkeit: "Wirksamkeit nicht geprüft",
  abschluss: "Noch nicht geschlossen",
});
export const NK_SCHWERE_WORT = Object.freeze({ gering: "Gering", mittel: "Mittel", hoch: "Hoch" });
export const NK_ART_WORT = Object.freeze({ korrektur: "Korrektur", vorbeugung: "Vorbeugung" });
/** La Wirksamkeit telle que l'écran la dit. */
export function nkWirksamkeitWort(n) {
  if (!n || !n.wirksamkeit) return "Nicht geprüft";
  return n.wirksamkeit.wirksam === true ? "Bestätigt" : "Nicht wirksam";
}
/** Les mesures que l'écran montre : une mesure retirée n'en est plus une. */
export function nkSichtbareMassnahmen(n) {
  return (n && Array.isArray(n.massnahmen) ? n.massnahmen : []).filter((m) => m && !m.zurueckgezogenAm);
}

// ============================================================
//  M9 · 29.11.2026 — L'ID D'UNE NK NEUVE (erfassen, l.590).
//  Le rang `alt.length + 1` compte ce que la session LIT. La Dispo lit la ligne
//  entière : son rang est celui du registre, l'id reste `NK-AAAAMMJJ-NNNN`.
//  Une session qui lit la clé « à part » (Mitarbeiter, sicht : la porte du
//  magasin le sait, `window.storage.alsTeilGelesen`, supabase.js:224) ne voit
//  que SA part : deux sessions tirent le même rang, le serveur refuse la
//  seconde (trg_15, 42501) ou, sous scharf=false, l'écrit À LA PLACE du dossier
//  caché (app_state_ma_einblenden). Pour elle, l'id prend le suffixe de la
//  convention LOT C (`idsEntkollidieren`, lib/elementSid.js:165) : `~` puis les
//  8 premiers caractères de la sid née ici, tirets ôtés.
//  Exemple : `NK-20261129-0001~1a2b3c4d`. Les ids existants ne sont jamais
//  réécrits. Sans porte (démo, local, hôte ancien) : l'ancien format.
//  Banc : lib/audit/__tests__/nk-rang-mitarbeiter-kollision-pglite.test.js.
// ============================================================
function nkTeilGelesen() {
  try { const s = typeof window !== "undefined" && window.storage; return !!(s && typeof s.alsTeilGelesen === "function" && s.alsTeilGelesen(NK_KEY) === true); }
  catch { return false; }
}
// A1 ∨ A2 (décision M3, 29.11, réponse à dj27) : le suffixe vient aussi quand la SESSION est un Mitarbeiter
// (App.jsx:1349 pose drole:"mitarbeiter"), même si la porte n'a encore rien lu « à part » : démarrage à froid
// hors ligne. A2 n'est PAS « !istProfil(rolle) » au pied de la lettre : un compte de bureau peut porter
// drole "" (App.jsx:1351) ou "kein_profil", aucun des deux n'est un profil, et la Dispo doit rester sans suffixe.
function nkNeueKennung(rangId, rolle = null) {
  const sid = neueElementSid();
  if (!nkTeilGelesen() && rolle !== "mitarbeiter") return { id: rangId, sid };
  return { id: `${rangId}~${sid.slice(ELEMENT_SID_PRAEFIX.length).replace(/-/g, "").slice(0, 8)}`, sid };
}

// ------------------------------------------------------------
//  N6 · 24.12.2026 (Z3) — DAS ERGEBNIS JE MASSNAHME : was nach der erledigten Maßnahme zu sehen ist, an welchem Tag, womit belegt.
//  Die geprüfte Wirksamkeit gilt für das ganze Dossier ; hier steht die einzelne Maßnahme. Es schließt nichts und ersetzt keine Prüfung.
//  Ein zweiter Eintrag ersetzt den ersten, der Verlauf hält beide. Dasselbe Recht wie « Erledigt melden ».
// ------------------------------------------------------------
export const NK_ERGEBNIS_WORT = Object.freeze({ besser: "Besser", gleich: "Unverändert", schlechter: "Schlechter" });
/** Der Eintrag einer Maßnahme, wenn er zählt : { wert, am, nachweis } oder null. */
export const nkErgebnis = (m) => { const e = m && m.ergebnis; return e && Object.prototype.hasOwnProperty.call(NK_ERGEBNIS_WORT, e.wert) ? e : null; };
async function ergebnisFesthalten({ id, massnahmeId, ergebnis = "", beobachtetAm = "", nachweis = "", von = null, drole = null, jetzt = null } = {}) {
  const mid = txt(massnahmeId), wert = txt(ergebnis), tag = txt(beobachtetAm);
  if (!Object.prototype.hasOwnProperty.call(NK_ERGEBNIS_WORT, wert)) return nkRefus("ohne_ergebnis");
  if (!txt(nachweis)) return nkRefus("ohne_nachweis");
  return aendern(id, von, drole, jetzt, (n, person, rolle, am) => {
    if (n.abschluss) return { refus: nkRefus("schon_geschlossen").refus };
    const m = liste(n.massnahmen).find((x) => x && x.id === mid);
    if (!m) return { refus: nkRefus("massnahme_unbekannt").refus };
    if (m.zurueckgezogenAm) return { refus: nkRefus("schon_zurueckgezogen").refus };
    if (!m.gemeldetAm) return { refus: nkRefus("ergebnis_zu_frueh").refus };
    const heute = berlinTag(am), gesehen = /^\d{4}-\d{2}-\d{2}$/.test(tag) ? tag : heute;
    if (gesehen > heute) return { refus: nkRefus("ergebnis_zukunft").refus };
    if (gesehen < berlinTag(m.gemeldetAm)) return { refus: nkRefus("ergebnis_zu_frueh").refus };
    const alt = nkErgebnis(m);
    if (alt && alt.wert === wert && alt.beobachtetAm === gesehen && alt.nachweis === txt(nachweis)) return { unveraendert: true, art: "ergebnis" };
    return {
      neu: { ...n, massnahmen: liste(n.massnahmen).map((x) => (x.id === mid ? { ...x, ergebnis: { wert, beobachtetAm: gesehen, nachweis: txt(nachweis), am, von: person } } : x)) },
      spur: { aktion: "nichtkonformitaet_massnahme_ergebnis", vorher: alt ? NK_ERGEBNIS_WORT[alt.wert] : null, nachher: NK_ERGEBNIS_WORT[wert], details: { massnahme: mid } },
      art: "ergebnis", rolleDesAktes: rolle,
    };
  });
}
nichtkonformitaetenRepository.ergebnisFesthalten = seriellesRepository(NK_KEY, { ergebnisFesthalten }, {
  wache: torWache("nichtkonformitaet", { je: { ergebnisFesthalten: "nichtkonformitaet_massnahme" } }),
  verweigert: (grund) => nkRefus("keine_berechtigung", { grund }),
}).ergebnisFesthalten;

// ------------------------------------------------------------
//  24.12.2026 (Z3) — DIE FRIST EINER OFFENEN MASSNAHME VERSCHIEBEN. Bisher ging das nur mit Zurückziehen und Neuanlegen.
//  Jede frühere Frist bleibt an der Maßnahme stehen (`fristen`), mit Tag und Name ; der Verlauf hält beide. Dasselbe Recht wie « Erledigt melden ».
// ------------------------------------------------------------
async function fristSetzen({ id, massnahmeId, frist = "", grund = "", von = null, drole = null, jetzt = null } = {}) {
  const mid = txt(massnahmeId), neu = txt(frist);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(neu)) return nkRefus("ohne_frist");
  return aendern(id, von, drole, jetzt, (n, person, rolle, am) => {
    if (n.abschluss) return { refus: nkRefus("schon_geschlossen").refus };
    const m = liste(n.massnahmen).find((x) => x && x.id === mid);
    if (!m) return { refus: nkRefus("massnahme_unbekannt").refus };
    if (m.zurueckgezogenAm) return { refus: nkRefus("schon_zurueckgezogen").refus };
    if (m.gemeldetAm) return { refus: nkRefus("schon_gemeldet").refus };
    if (txt(m.frist) === neu) return { unveraendert: true, art: "massnahme_frist" };
    return {
      neu: { ...n, massnahmen: liste(n.massnahmen).map((x) => (x.id === mid ? { ...x, frist: neu, fristen: [...liste(x.fristen), { frist: x.frist, bis: am, von: person, grund: txt(grund) || null }] } : x)) },
      spur: { aktion: "nichtkonformitaet_massnahme_frist", vorher: txt(m.frist) || null, nachher: neu, ...(txt(grund) ? { grund: txt(grund) } : {}), details: { massnahme: mid } },
      art: "massnahme_frist", rolleDesAktes: rolle, zusatz: { fristVorher: txt(m.frist) },
    };
  });
}
nichtkonformitaetenRepository.fristSetzen = seriellesRepository(NK_KEY, { fristSetzen }, {
  wache: torWache("nichtkonformitaet", { je: { fristSetzen: "nichtkonformitaet_massnahme" } }),
  verweigert: (grund) => nkRefus("keine_berechtigung", { grund }),
}).fristSetzen;
