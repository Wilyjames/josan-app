// ============================================================
//  S3 · 01.10.2026 — LA PORTE DES HANDLUNGSKETTEN.
//  (Concept « entreprise vivante » v1, §10 ; concept concret v1, §6 ;
//   Wortlaut 268 et Wortlaut 274.)
//
//  ────────────────────────────────────────────────────────────────────
//  CE QU'ELLE FAIT, ET SURTOUT CE QU'ELLE NE FAIT PAS.
//
//  Elle tient le DOSSIER d'une chaîne : l'ouvrir, y inscrire un oui avec son
//  auteur et son heure, exécuter une étape, la reprendre, la retirer,
//  interrompre la chaîne. Elle n'invente AUCUN effet : chaque étape franchit
//  une porte DÉJÀ ÉCRITE de la maison, et cette porte garde son propre
//  domaine de droit.
//
//   étape 1 → `planungRepository.writeWeekZusammengefuehrt` (domaine `plan`)
//   étape 2 → `notificationsRepository.sende`                (`meldungen`)
//   étape 3 → `notificationsRepository.sendeAlle`            (`meldungen`)
//   étape 4 → `dokumentAblage.nachfuehren`                   (`dateien`)
//   étape 5 → `todoRepository.todoSpeichern`                 (`koordination`)
//   étape 6 → `todoRepository.todoSpeichern`, et l'envoi au client restera
//             `dokumentAblage.versenden`, poussé par le profil habilité avec
//             SON droit (`dokument-senden`, Wortlaut 251/252)
//
//  ELLE NE REJUGE RIEN. La planifiabilité reste au Planungsassistent
//  (`qualifikationFuer`, `maPlanbar`, `darfEingeplantWerden`) ; le
//  chevauchement d'une absence reste à `abwesenheitTor` ; le gel d'un contenu
//  signé reste à `inhaltGesperrt` ; la fusion du plan reste à sa porte. Une
//  seconde règle écrite ici serait une seconde vérité.
//
//  ELLE NE DOUBLE PAS LA FILE DES DÉCISIONS. `lib/entscheidungen.js` dérive
//  ses entrées de SOURCES ; ce magasin-ci est l'une de ces sources possibles,
//  pas un second registre d'anomalies. Les étapes assignées deviennent des
//  AUFGABEN par `todoSpeichern` — la porte que `uebernahmeAufgabe` emploie
//  déjà pour la même chose.
//
//  ────────────────────────────────────────────────────────────────────
//  AUCUN EFFET SANS UN OUI, ET LE OUI EST TRACÉ. C'est la règle payée trois
//  fois le 01.10. `schrittAusfuehren` demande `schrittAusfuehrbar`
//  (kette.js) AVANT de toucher une porte ; sans `freigabe`, elle rend le
//  refus `ohne_freigabe` et rien ne part. Il n'existe dans ce fichier aucun
//  chemin — ni `starten`, ni `vorbereiten`, ni `wiederholen` — qui pose un
//  effet sans ce oui.
//
//  LE OUI COLLECTIF ATTEND PROPRIETAIRE (§16). `SAMMEL_JA_ERLAUBT` vaut `false` :
//  `starten` n'autorise donc QUE l'étape noyau, et les cinq autres passent à
//  `zu_genehmigen`, chacune avec son propre oui à donner.
//
//  ────────────────────────────────────────────────────────────────────
//  L'ORDRE DES FAITS SE LIT SUR LE RANG, PAS SUR L'HORLOGE (piège mesuré le
//  01.10). Chaque dossier porte son compteur ; chaque oui et chaque résultat
//  reçoivent leur rang. Deux écritures du même tour portent le même `ts` à la
//  milliseconde — l'horloge ne les départage pas, le rang si.
//
//  ────────────────────────────────────────────────────────────────────
//  LA RELECTURE AVANT L'ÉCRITURE. Comme `abwesenheitTor` (S36) : la porte
//  relit le magasin dans la file d'écriture de SA clé, et une précondition
//  NON LUE bloque l'étape avec son nom au lieu de la laisser passer. `null`
//  n'est pas `false`, et `false` n'est pas `[]`.
// ============================================================
import { sGet, sSet, seriellesRepository, aufSchreiben } from "../storage.js";
import { queryClient } from "../../data/queryClient.js";
import { torWache } from "../torwache.js";
import { logEreignis, ohneWarten, akteurPerson, verlaufAkteur } from "../verlauf.js";
import { clean } from "../format.js"; import { fehlerKlartext } from "../fehlerKlartext.js"; import { schalterAn } from "../../data/backendFlag.js";   // FAUTE-A2-partiels-13 (13.11) : interrupteur en fin de fichier
import { darfSchreiben, schreibRechteAktuell, schreibRollen, DROLE_LABEL, istProfil } from "../roles.js";
import {
  SAMMEL_JA_ERLAUBT, ausfuehrungsSchluessel, naechsterRang, freigabe as freigabeMachen,
  sammelFreigabe, schrittNeu, schrittStand, schrittVon, ketteStand, ketteZaehler,
  schrittAusfuehrbar, schrittUmkehrbar, schrittWiederholbar, schrittRefus,
  basisSignatur, kettenVorschau, dossierAbschluss, SPAETERE_SCHRITTE, KETTE_ABBRECHEN_VERBOTEN, ketteDefinition,
} from "./kette.js";
import {
  ABWESENHEIT_KETTE, KETTE_ABWESENHEIT, BEDINGUNG, bestaetigungNachErsatz,
  dokumentNachErsatz, ersatzSichtbarkeit,
} from "./abwesenheit.js";
// 02.10.2026 · SMART v1 §6 — la seconde chaîne, celle de la fin de chantier.
import { BAUSTELLENENDE_KETTE, KETTE_BAUSTELLENENDE, BAUSTELLENENDE_AUFGABE } from "./baustellenende.js";
// 07.10.2026 · SMART v2, lot J partie 2 (clause 385) — les trois chaînes qui
// manquaient au concept : nouveau chantier, entrée d'une personne, audit.
import { NEUER_AUFTRAG_KETTE, KETTE_NEUER_AUFTRAG, NEUER_AUFTRAG_AUFGABE } from "./neuerAuftrag.js";
import { AUFNAHME_KETTE, KETTE_AUFNAHME, AUFNAHME_AUFGABE } from "./aufnahme.js";
import { AUDIT_PROBE_KETTE, KETTE_AUDIT_PROBE, AUDIT_PROBE_AUFGABE } from "./auditProbe.js";
import { ersatzEinsetzen, ersatzZurueck, planLage } from "./planErsatz.js";

export const KETTEN_KEY = "state:ketten";

// 08.10.2026 (Wortlaut 455, rouge corrigé en amont par le lot D) : la liste
// des dossiers (Wortlaut 454) se lit par cache sous la racine « ketten »
// (App.jsx) et AUCUNE écriture ne l'invalidait : un dossier fermé ou ajourné
// attendait le balayage global des 15 s (n°39). Toute écriture de la clé,
// par n'importe quelle porte de ce fichier, invalide désormais sa racine.
// n°250 : la clé d'invalidation est écrite EN TOUTES LETTRES.
aufSchreiben((key) => {
  if (key !== "state:ketten" && key !== "state:koordination") return;   // 26.12 : une étape finit par sa tâche ; sans cela la Lage montrait la chaîne encore bloquée
  try { queryClient.invalidateQueries({ queryKey: ["ketten"] }); } catch { /* hors React */ }
});
export const KETTEN_QK = ["ketten"];
/** Le domaine de la matrice qui garde le DOSSIER (roles.js). Les EFFETS
 *  gardent le leur. */
export const KETTEN_BEREICH = "kette";

/** Les définitions connues, par code. Une chaîne absente de cette table ne
 *  s'ouvre pas : un code inconnu serait une chaîne dont personne ne peut
 *  prévisualiser les étapes, donc une chaîne qu'on ne peut pas approuver. */
export const KETTEN_DEFINITIONEN = Object.freeze({
  [KETTE_ABWESENHEIT]: ABWESENHEIT_KETTE,
  // 02.10.2026 · SMART v1 §6 : « la même logique s applique à une fin de chantier ».
  [KETTE_BAUSTELLENENDE]: BAUSTELLENENDE_KETTE,
  [KETTE_NEUER_AUFTRAG]: NEUER_AUFTRAG_KETTE,
  [KETTE_AUFNAHME]: AUFNAHME_KETTE,
  [KETTE_AUDIT_PROBE]: AUDIT_PROBE_KETTE, ...ERNEUERUNG_KETTEN,   // SMART CH8 (12.11.) : les cinq chaînes qu'une échéance propose (erneuerung.js), inertes tant que personne ne les ouvre
});

/**
 *  07.10.2026 · clause 385 — LES CHAÎNES À TÂCHES, DÉCRITES UNE FOIS.
 *
 *  Toutes les chaînes sauf l'absence posent leurs étapes comme des tâches
 *  chez leur responsable (aucune ne touche le plan). Ce qui les distingue :
 *  le dossier qu'elles ouvrent (`id`, déterministe donc idempotent), ce
 *  qu'il leur faut pour s'ouvrir (`pflicht`, avec son refus nommé), et le
 *  titre de chaque tâche. La fin de chantier était écrite à part dans
 *  `ketteId`, `vorbereiten` et `zurueck` ; elle est maintenant UNE ligne de
 *  cette table, et se comporte exactement comme avant.
 */
export const AUFGABEN_KETTEN = Object.freeze({
  [KETTE_BAUSTELLENENDE]: Object.freeze({
    id: (k) => txt(k.baustelleKey) || txt(k.baustelle).toLowerCase(),
    pflicht: (k) => (txt(k.baustelleKey) || txt(k.baustelle) ? null : "ohne_baustelle"),
    titel: BAUSTELLENENDE_AUFGABE,
  }),
  [KETTE_NEUER_AUFTRAG]: Object.freeze({
    id: (k) => txt(k.auftragId) || txt(k.anr).toLowerCase(),
    pflicht: (k) => (txt(k.auftragId) || txt(k.anr) ? null : "ohne_auftrag"),
    titel: NEUER_AUFTRAG_AUFGABE,
  }),
  [KETTE_AUFNAHME]: Object.freeze({
    id: (k) => txt(k.maId) || txt(k.name).toLowerCase(),
    pflicht: (k) => (txt(k.maId) || txt(k.name) ? null : "ohne_person"),
    titel: AUFNAHME_AUFGABE,
  }),
  ...ERNEUERUNG_AUFGABEN_KETTEN, [KETTE_AUDIT_PROBE]: Object.freeze({   // SMART CH8 : un dossier par (chaîne × objet de l'échéance)
    id: (k) => txt(k.akte) || txt(k.baustelleKey) || txt(k.baustelle).toLowerCase(),
    pflicht: (k) => (txt(k.akte) || txt(k.baustelleKey) || txt(k.baustelle) ? null : "ohne_ziel"),
    titel: AUDIT_PROBE_AUFGABE,
  }),
});
export const aufgabenKette = (code) =>
  Object.prototype.hasOwnProperty.call(AUFGABEN_KETTEN, txt(code)) ? AUFGABEN_KETTEN[txt(code)] : folgeAufgabenKette(txt(code));   // G2 (tagesbericht:ablauf) : null hors `funktion_folge` sous la clé — l'ancien `null` au bit près

const txt = (v) => clean(v);
const nurListe = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);

/** Qui agit. La personne et le rôle sont DEUX colonnes depuis le n°159 : un
 *  rôle n'est jamais un auteur. */
function handelnde(von, drole) {
  const a = verlaufAkteur();
  const person = akteurPerson(von) || (a && a.name) || null;
  const rolle = txt(drole) || (a && a.drole ? txt(a.drole) : "") || null;
  return { person, rolle };
}

/** Le prédicat de droit, pris de la matrice — jamais une seconde liste écrite
 *  ici. Sans rôle (banc, semis, Mitarbeiter), il laisse passer, exactement
 *  comme `torWache` se tait hors session : ajouter cette logique ne retire
 *  rien à qui écrivait hier. */
export function darfBereichFuer(drole) {
  const d = txt(drole);
  if (!d || !istProfil(d)) return () => true;
  const rechte = schreibRechteAktuell();
  return (bereich) => darfSchreiben(bereich, d, rechte);
}

/** Trace best-effort : un journal muet ne fait jamais échouer un geste. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "kette", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[kette] Verlauf", err); }
}

/** L'identifiant d'un dossier — DÉTERMINISTE, donc idempotent. Rejouer
 *  « Ersatz vorbereiten » sur la même Schicht pour la même personne absente
 *  ne fabrique pas un second dossier (§10 : « peut être reprise sans produire
 *  deux fois le même effet »). Le remplaçant n'y entre PAS : changer d'avis
 *  sur le remplaçant ne doit pas ouvrir un deuxième dossier pour le même
 *  trou. */
export function ketteId(code, kontext) {
  const k = kontext || {};
  // La fin d UN chantier est UN dossier : rejouer « Abschluss vorbereiten » sur
  // la même Akte rend le même, quel que soit le jour où on le rouvre.
  const ak = aufgabenKette(code);
  if (ak) return `${txt(code)}:${ak.id(k)}`;
  const schicht = txt(k.sid) || [txt(k.weekTag), txt(k.block), txt(k.tag), txt(k.pi)].join("_");
  return `${txt(code)}:${schicht}:${txt(k.abwesender).toLowerCase()}`;
}

const ohneMedizin = (k) => { const c = k && kontextOhneMedizin(k.kontext); return k && c !== k.kontext ? { ...k, kontext: { ...c, objektId: k.kontext.objektId } } : k; };   // l'id reste celui du dossier : les gestes en dépendent
const findeK = (liste, id) => liste.find((k) => k && k.id === txt(id)) || liste.find((k) => k && gleichesDossier(k.id, txt(id))) || null;   // 24.12 : un dossier médical ouvert sous l'ancien id

/** La définition d'une chaîne, ou `null`. */
export const definitionVon = (code, kontext = null) =>   // PLAN SMART 12.11 · CH10 : + les étapes de leçon du contexte (fin de chantier seulement ; voir mitLektionSchritten en fin de fichier)
  Object.prototype.hasOwnProperty.call(KETTEN_DEFINITIONEN, txt(code))
    ? mitSendePflicht(mitLektionSchritten(KETTEN_DEFINITIONEN[txt(code)], kontext)) : folgeDefinition(txt(code), kontext);   // G2 (tagesbericht:ablauf) : null hors `funktion_folge` sous la clé ; L1 · 30.11 : mitSendePflicht (fin de fichier, AUS = la définition d'hier)

export const KETTEN_REFUS = Object.freeze({
  unbekannte_kette: "Diese Handlungskette ist nicht definiert.",
  ohne_kontext: "Ohne Schicht und ohne abwesende Person wird keine Kette geöffnet.",
  ohne_baustelle: "Ohne Baustelle wird kein Abschluss vorbereitet.",
  // 07.10.2026 · clause 385 : les trois chaînes du lot J partie 2.
  ohne_auftrag: "Ohne Auftrag wird keine neue Baustelle vorbereitet.",
  ohne_person: "Ohne benannte Person wird keine Aufnahme vorbereitet.",
  ohne_ziel: "Ohne Akte oder Baustelle wird keine Audit-Probe vorbereitet.",
  ohne_ersatz: "Ohne benannten Ersatz wird keine Kette geöffnet.", ohne_objekt: "Ohne die Frist, um die es geht, wird keine Kette geöffnet.",   // SMART CH8
  ohne_grund: "Ohne Grund wird nichts zurückgenommen.", ohne_ablauf: "Ohne vollständigen Ablauf (Funktionen, Anlass) wird keine Kette geöffnet.",   // G2 (tagesbericht:ablauf) : le refus de la seule chaîne `funktion_folge`
  schon_abgebrochen: "Diese Kette ist schon abgebrochen.", ersatz_gesperrt: "Der Ersatz ist schon eingeplant — ein anderer Ersatz geht erst, wenn Schritt 1 zurückgezogen ist.",   // FAUTE-A2-partiels-01 (audit 13.11) : une étape est partie — le remplaçant ne change plus, et cela se DIT
});
const kRefus = (code, extra) => ({ refus: { code, text: KETTEN_REFUS[code], ...(extra || null) } });

// ------------------------------------------------------------
//  LA LECTURE DE LA LAGE — les préconditions, RELUES à l'exécution.
//
//  Chaque valeur vaut `true`, `false` ou `null`. `null` est NON LU, et une
//  précondition non lue BLOQUE : c'est la seule forme qui empêche le faux
//  vert. Rien ici ne retombe sur un `|| {}` ni sur un `|| 0`.
// ------------------------------------------------------------

/**
 * Les préconditions de cette chaîne, maintenant.
 *
 * `tuerKontext` : le contexte de la porte unique de planification (celui que
 *   l'écran et `setP` partagent, App.jsx `planKontext`). ABSENT ⇒
 *   `ersatz_planbar` vaut `null` — NON LU, donc bloquant. On ne déclare pas
 *   quelqu'un planifiable parce qu'on n'a pas su demander.
 * `kundenregelGeprueft` : la règle client de l'étape 6 n'existe pas encore
 *   dans la maison (décision ouverte de Proprietaire). Sans jugement humain
 *   explicite, elle vaut `null` : l'étape 6 reste bloquée et NOMME ce qui
 *   manque, au lieu d'envoyer ou de se taire.
 */
export async function lageLesen(kette, {
  woche = null, tuerKontext = null, kundenregelGeprueft = null, darfEingeplant = null,
} = {}) {
  const k = kette || {};
  // Les préconditions lues ici sont celles de l ABSENCE ; une autre chaîne
  // n en déclare aucune, et lire le magasin des absences pour elle serait un
  // travail sans lecteur.
  if (txt(k.kette) && txt(k.kette) !== KETTE_ABWESENHEIT) return {};
  const ktx = k.kontext || {};
  const raus = {
    abwesenheit_belegt: null,
    ersatz_planbar: null,
    plan_basis_frisch: null,
    plan_geschrieben: null,
    kundenregel_geprueft: kundenregelGeprueft === true ? true
      : kundenregelGeprueft === false ? false : null,
  };
  // ① L'ABSENCE EST-ELLE AU MAGASIN ? La source est `state:antraege`, lue par
  // SA porte (`abwesenheitTor.liste`). Une lecture qui LÈVE laisse `null` :
  // « je n'ai pas pu lire » n'est pas « il n'y a pas d'absence ».
  try {
    const { abwesenheitTor } = await import("../../modules/abwesenheit/repository.js");
    const antraege = await abwesenheitTor.liste();
    const nm = txt(ktx.abwesender).toLowerCase();
    const tagDatum = txt(ktx.datum);
    raus.abwesenheit_belegt = nurListe(antraege).some((a) => {
      if (txt(a.name).toLowerCase() !== nm || a.deletedAt || ["abgelehnt", "storniert"].includes(txt(a.status))) return false;   // revue 11.11 (ketten H-5) : un Antrag refusé, retiré ou effacé ne « belegt » aucune absence
      if (!tagDatum) return true;
      const von = txt(a.von), bis = txt(a.bis) || txt(a.von);
      return !!von && von <= tagDatum && tagDatum <= bis;
    }); if (!raus.abwesenheit_belegt && tagDatum) { const { austrittsDatum } = await import("../stammdaten.js"), ab = txt(austrittsDatum(await sGet("app:stammdaten", null), ktx.abwesender)); if (ab && ab < tagDatum) raus.abwesenheit_belegt = true; }   // Z5 23.12 : partie avant ce jour — un fait des Stammdaten, sans Antrag ; sinon la Schicht d'une personne partie ne se remplaçait jamais
  } catch (e) { console.warn("[kette] Abwesenheit nicht gelesen", e); }
  // ② LE REMPLAÇANT EST-IL PLANIFIABLE ? La question part à la PORTE UNIQUE,
  // jamais à une règle écrite ici.
  if (typeof darfEingeplant === "function") {
    try {
      const r = darfEingeplant({ name: ktx.ersatz, maId: ktx.ersatzMaId,
        datum: ktx.datum, funktion: ktx.funktion });
      raus.ersatz_planbar = r === true ? true : r === false ? false : null;
    } catch (e) { console.warn("[kette] Planbarkeit nicht gelesen", e); }
  } else if (tuerKontext) {
    try {
      const { darfEingeplantWerden } = await import("../../modules/einsatzsteuerung/logic.js");
      const sd = await sGet("app:stammdaten", null);
      const alle = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null;
      if (alle) {
        const ma = alle.find((m) => m && (txt(m.id) === txt(ktx.ersatzMaId)
          || txt(m.name).toLowerCase() === txt(ktx.ersatz).toLowerCase())) || null;
        const r = darfEingeplantWerden(ma,
          { datum: ktx.datum || null, funktion: ktx.funktion || null, name: ktx.ersatz },
          tuerKontext) || null;
        raus.ersatz_planbar = r && typeof r.erlaubt === "boolean" ? r.erlaubt : null;
      }
    } catch (e) { console.warn("[kette] Planbarkeit nicht gelesen", e); }
  }
  // ③ LA BASE DU PLAN EST-ELLE FRAÎCHE ? Sans base, la porte du plan n'a pas
  // de fusion possible (n°428) et l'étape ne doit pas partir à l'aveugle.
  if (woche) {
    const frisch = planLage(woche, ktx);
    raus.plan_basis_frisch = frisch ? true : false;
  }
  // ④ LE PLAN A-T-IL ÉTÉ ÉCRIT ? C'est l'état de l'étape 1, lu sur le dossier.
  const s1 = schrittStand(k, "plan_ersetzen");
  raus.plan_geschrieben = s1 ? s1.stand === "erledigt" : null;
  if (sendePflichtAn()) raus.ersatz_plan_gesendet = await ersatzSiehtSchicht(ktx, woche);   // L1 · 30.11 (fin de fichier) ; AUS : la clé n'existe pas
  return raus;
}

// ------------------------------------------------------------
//  LES EXÉCUTEURS — UN PAR ÉTAPE, CHACUN DEVANT SA PORTE.
//
//  Chacun rend `{ ok, ergebnis }` ou `{ ok: false, fehler }`. Aucun n'avale
//  une erreur : une étape qui échoue le DIT, et la chaîne reste partiellement
//  réussie (§10).
// ------------------------------------------------------------

/** La clé de Kasten que tout le Postfach emploie : `${week.tag}|${bi}`. */
const baustelleKeyVon = (ktx) => `${txt(ktx.weekTag)}|${txt(ktx.block)}`;

/**
 * F47 (audit ketten H-4) · 11.11.2026 — L'IDENTITÉ DU REMPLAÇANT QUAND LE
 * DOSSIER NE LA PORTE PAS. Un dossier ouvert avant le 11.11 nomme le
 * remplaçant sans identifiant : la demande de confirmation échouait à chaque
 * essai, et le plan recevait un nom sans identité. L'identifiant se lit, dans
 * l'ordre : au contexte ; à ce que l'étape 1 a écrit au plan ; aux Stammdaten,
 * par le nom — et là SEULEMENT si une seule personne le porte (deux
 * homonymes : aucun identifiant, comme l'hôte depuis rev-ketten 5). Une
 * lecture qui lève rend « » : on ne devine pas un destinataire.
 */
async function ersatzKennungVon(kette) {
  const ktx = (kette && kette.kontext) || {};
  if (txt(ktx.ersatzMaId)) return txt(ktx.ersatzMaId);
  const s1 = schrittStand(kette, "plan_ersetzen");
  const amPlan = s1 && s1.stand === "erledigt" && s1.ergebnis && s1.ergebnis.nachher
    ? txt(s1.ergebnis.nachher.abMaId) : "";
  if (amPlan) return amPlan;
  const nm = txt(ktx.ersatz).toLowerCase();
  if (!nm) return "";
  try {
    const sd = await sGet("app:stammdaten", null);
    const ids = new Set(nurListe(sd && sd.mitarbeiter)
      .filter((m) => txt(m.name).toLowerCase() === nm && txt(m.id)).map((m) => txt(m.id)));
    return ids.size === 1 ? [...ids][0] : "";
  } catch (e) { console.warn("[kette] Stammdaten nicht gelesen", e); return ""; }
}

async function fuehrePlanErsatz(kette, { woche, person }) {
  const ktx = kette.kontext || {};
  if (!woche) return { ok: false, fehler: { code: "woche_nicht_gelesen" } };
  const r = ersatzEinsetzen(woche, {
    block: ktx.block, tag: ktx.tag, pi: ktx.pi,
    abwesender: ktx.abwesender, ersatz: ktx.ersatz, ersatzMaId: await ersatzKennungVon(kette),
  });
  if (r.refus) return { ok: false, fehler: r.refus };
  const { planungRepository } = await import("../../data/repositories/planung.js");
  const bericht = await planungRepository.writeWeekZusammengefuehrt(txt(ktx.weekTag), r.woche);
  // La porte rend TOUJOURS un compte rendu. `gespeichert` faux avec
  // `unveraendert` vrai n'est pas un échec : le magasin porte déjà le geste.
  const gespeichert = !!(bericht && (bericht.gespeichert || bericht.unveraendert));
  if (!gespeichert) return { ok: false, fehler: { code: "plan_nicht_gespeichert" } };
  return {
    ok: true,
    ergebnis: {
      tor: "planungRepository.writeWeekZusammengefuehrt",
      vorher: r.vorher, nachher: r.nachher, sid: r.sid,
      zusammengefuehrt: !!(bericht && bericht.zusammengefuehrt),
      unveraendert: !!(bericht && bericht.unveraendert),
      konflikte: (bericht && Array.isArray(bericht.konflikte)) ? bericht.konflikte.length : null,
      von: person,
    },
    // La semaine fusionnée DOIT remonter à l'appelant : sans elle, sa
    // prochaine sauvegarde se comparerait à une base qui contient déjà le
    // travail du collègue (l'avertissement de `writeWeekZusammengefuehrt`).
    woche: (bericht && bericht.woche) || r.woche,
    // ------------------------------------------------------------
    //  LA BASE SE REPOSE ICI, ET C'EST LE SEUL ENDROIT OÙ ELLE LE FAIT.
    //
    //  MESURÉ le 01.10 en écrivant le banc de chaîne : après l'étape 1, la
    //  cellule ne porte plus l'absent mais le remplaçant. La lage a donc
    //  changé — par NOTRE propre geste — et le contrôle de base bloquait les
    //  cinq étapes suivantes avec `basis_veraendert`, en nommant le champ
    //  `abwesender`. La garde était juste et son verdict faux : elle
    //  reprochait à l'accord un changement que l'accord avait autorisé.
    //
    //  Ce qu'il ne faut PAS faire : affaiblir la garde (la sauter pour les
    //  étapes 2 à 6). Elle existe pour qu'un changement VENU D'AILLEURS —
    //  un collègue qui remet quelqu'un d'autre, une Schicht déplacée — rende
    //  l'ancien accord insuffisant. Ce qu'il faut faire : reposer la base sur
    //  ce que la chaîne vient d'écrire, et le TRACER. La garde reste entière
    //  pour tout ce qui viendra après.
    // ------------------------------------------------------------
    neueBasis: basisSignatur(planLage((bericht && bericht.woche) || r.woche, ktx)),
  };
}

async function fuehreBestaetigung(kette, { person }) {
  const ktx = kette.kontext || {};
  const maId = await ersatzKennungVon(kette);   // F47 : par le nom quand le dossier ne la porte pas
  if (!maId) return { ok: false, fehler: { code: "ersatz_ohne_kennung" } };
  const { notificationsRepository } = await import("../../modules/notifications/repository.js");
  // L'IDENTIFIANT EST DÉTERMINISTE : réémettre à l'identique n'écrit rien
  // (`sende`, S-085), donc un rejeu ne demande pas deux fois la confirmation.
  const id = ausfuehrungsSchluessel(kette.id, "bestaetigung_anfordern");
  const n = await notificationsRepository.sende({
    id, an: "ma:" + maId, typ: "schicht_bestaetigung", prioritaet: "wichtig",
    // 01.10.2026 — LA CLOCHE PORTE UNE PHRASE, PAS UN CODE. Elle portait
    // `kette.meldung.bestaetigung.titel`, et RIEN dans l'app ne composait ce
    // code : l'écran rend le titre tel qu'il est rangé, donc le salarié aurait
    // lu une ligne de programme. La règle était juste et rien ne l'appelait.
    // La phrase est en allemand comme toutes les autres cloches de la maison,
    // l'écran la traduit dans la langue de son lecteur, et `stuecke` garde les
    // valeurs, qui ne se traduisent pas.
    titel: "Ersatzschicht — bitte bestätigen",
    text: "Du bist als Ersatz für eine Schicht eingeplant. Bitte bestätige sie.",
    ref: { kette: kette.id, sid: txt(ktx.sid) || null, weekTag: txt(ktx.weekTag) || null },
    stuecke: { baustelle: txt(ktx.baustelle) || null, datum: txt(ktx.datum) || null,
      funktion: txt(ktx.funktion) || null },
    ...ersatzZiel(ktx, kette),   // L1 · 30.11 (C03) : la cloche ouvre la Schicht dans le plan du Mitarbeiter (sans ziel, le clic n'ouvrait rien)
  });
  return { ok: true, ergebnis: { tor: "notificationsRepository.sende",
    meldung: (n && n.id) || id, an: "ma:" + maId, von: person } };
}

async function fuehreInformationen(kette, { person, empfaenger = null }) {
  const ktx = kette.kontext || {};
  // LES DESTINATAIRES VIENNENT DE L'APPELANT quand il les nomme ; sinon ce
  // sont les rôles que le §5 du concept concret désigne pour un remplacement
  // (Materialverwaltung, Fahrgemeinschaft, LN-Management). On n'invente pas un
  // destinataire : une cloche adressée à un profil que `DISPO_ALLOW` ne connaît
  // pas n'atterrit chez personne, sans un mot d'erreur (mesuré le 01.10).
  const ziele = Array.isArray(empfaenger) && empfaenger.length
    ? empfaenger.map(txt).filter(Boolean)
    : ["material", "fahrgemeinschaft", "lnb"];
  const { notificationsRepository } = await import("../../modules/notifications/repository.js");
  const basis = ausfuehrungsSchluessel(kette.id, "informationen");
  const liste = ziele.map((r) => ({
    id: `${basis}:${r}`, an: "dispo:" + r, typ: "ersatz_information", prioritaet: "info",
    titel: "Ersatz eingeplant", text: "Für eine gemeldete Abwesenheit wurde ein Ersatz eingeplant.",
    ref: { kette: kette.id, sid: txt(ktx.sid) || null, weekTag: txt(ktx.weekTag) || null },
    stuecke: { baustelle: txt(ktx.baustelle) || null, datum: txt(ktx.datum) || null,
      abwesender: txt(ktx.abwesender) || null, ersatz: txt(ktx.ersatz) || null },
  }));
  const raus = await notificationsRepository.sendeAlle(liste);
  return { ok: true, ergebnis: { tor: "notificationsRepository.sendeAlle",
    an: ziele, anzahl: Array.isArray(raus) ? raus.length : null, von: person } };
}

async function fuehreDokumente(kette, { person }) {
  const ktx = kette.kontext || {};
  const key = baustelleKeyVon(ktx);
  const { dokumentAblage } = await import("../dokument/ablage.js");
  const { inhaltGesperrt } = await import("../dokument/objekt.js");
  let dokumente = null;
  try { dokumente = await dokumentAblage.fuerBaustelle(key); }
  catch (e) { console.warn("[kette] Dokumente nicht gelesen", e); }
  const befund = dokumentNachErsatz({ dokumente, gesperrt: inhaltGesperrt });
  // UNE SOURCE NON LUE N'EST PAS « AUCUN DOCUMENT ». L'étape échoue en le
  // disant, au lieu de déclarer les documents en ordre.
  if (befund.nichtGelesen) return { ok: false, fehler: { code: "dokumente_nicht_gelesen" } };
  // Les documents à contenu GELÉ reçoivent une VERSION NEUVE par la porte de
  // l'Ablage : c'est elle, et elle seule, qui décide si le contenu a bougé
  // (`angelegt` / `unveraendert` / `neue_version`). Les signatures restent sur
  // la version précédente — `neueVersion` les laisse derrière (Wortlaut 260),
  // et c'est exactement le garde-fou ② du §6.
  const neue = [], unveraendert = [], gescheitert = [];
  for (const id of befund.neueVersion) {
    const dok = nurListe(dokumente).find((d) => txt(d.id) === id) || null;
    if (!dok) { gescheitert.push(id); continue; }
    try {
      const r = await dokumentAblage.nachfuehren({
        vorlage: dok.vorlage, akte: dok.akte || null, anr: dok.anr || null,
        baustelle: dok.baustelle || key, sids: dok.sids || null,
        zeitraum: dok.zeitraum || null, felder: dok.felder || null,
        tabellen: dok.tabellen || null,
        zuErgaenzen: dok.zuErgaenzen || null,
        von: person, grund: "kette.grund.ersatz",
      });
      if (r && r.refus) { gescheitert.push(id); continue; }
      if (r && r.art === "unveraendert") unveraendert.push(id);
      else neue.push((r && r.dokument && r.dokument.id) || id);
    } catch (e) { console.warn("[kette] nachfuehren", e); gescheitert.push(id); }
  }
  return {
    ok: !gescheitert.length,
    ...(gescheitert.length ? { fehler: { code: "dokumente_teilweise", ids: gescheitert } } : null),
    ergebnis: {
      tor: "dokumentAblage.nachfuehren",
      // La phrase du §6, rendue comme un fait mesurable.
      unterschriftenUebernommen: false,
      neueVersion: neue, unveraendert, unberuehrt: befund.unberuehrt,
      gescheitert, von: person,
    },
  };
}

/** Les tâches qu une étape assignée a posées, par leur clé. Son résultat les
 *  nomme (`ergebnis.aufgaben`) depuis le 02.10 ; un dossier d avant ne les
 *  nomme pas et n en avait qu une, la clé nue de l étape. */
function aufgabenDesSchritts(kette, code) {
  const s = nurListe(kette && kette.schritte).find((x) => x && x.code === code) || null;
  const liste = s && s.ergebnis && Array.isArray(s.ergebnis.aufgaben) ? s.ergebnis.aufgaben.filter(Boolean) : [];
  return liste.length ? liste : [ausfuehrungsSchluessel(kette.id, code)];
}

/** Une Aufgabe assignée, avec son contexte — la porte est celle que la file
 *  des décisions emploie déjà (`uebernahmeAufgabe` → `todoSpeichern`). Son
 *  `id` est la clé d'exécution : un rejeu met à jour LA MÊME tâche, jamais
 *  deux. */
async function aufgabeFuer(kette, schritt, { person, besitzerRolle, titel, deadline = null, teil = null }) {
  const ktx = kette.kontext || {};
  const { todoRepository } = await import("../../modules/todo/repository.js");
  // `teil` : une étape qui pose PLUSIEURS tâches leur donne chacune sa clé,
  // sur le modèle des cloches de l étape 3 (`<clé>:<profil>`). La première
  // garde la clé nue, pour que les dossiers d avant se relisent tels quels.
  const id = ausfuehrungsSchluessel(kette.id, schritt) + (teil ? ":" + teil : "");
  const t = await todoRepository.todoSpeichern({
    id, titel, besitzerRolle,
    // Le motif et le contexte, en MORCEAUX : l'écran de la tâche compose.
    beschreibung: null,
    // `auto_vorschlag` est le mot de la maison pour « née d'un automatisme »
    // (`TODO_QUELLE`, koordination/logic.js). Une source inventée ferait
    // refuser la porte, et la tâche d'un responsable n'arriverait jamais.
    prioritaet: "wichtig", status: "offen", quelle: "auto_vorschlag",
    gesetztVon: person || null,
    baustelle: txt(ktx.baustelle) || null, sid: txt(ktx.sid) || null,
    refTabelle: "ketten", refId: kette.id,
    ...(deadline ? { deadline } : null),
  });
  if (t && t.id) await ketteAufgabeMelden(kette, t); return { ok: !!(t && t.id), ergebnis: { tor: "todoRepository.todoSpeichern",
    aufgabe: (t && t.id) || id, besitzerRolle, von: person } };
}

/**
 * LA CLOCHE DU OUI QUI MANQUE. Elle porte le mot de la maison — `glocke` — pour
 * que la lecture de la source dise ce que la porte fait : le balayage des
 * portes cherche cet idiome, et un nom qui le cacherait ferait passer un fait
 * réel pour une omission. Pour chaque étape refusée faute de DROIT, elle
 * sonne chez les profils que la matrice désigne pour ce domaine. Elle ne sonne
 * PAS pour un refus d'une autre nature (étape déjà terminée, étape inconnue) :
 * il n'y a alors aucun accord à demander.
 *
 * Deux garde-fous d'adressage, tous deux mesurés dans la maison : on ne sonne
 * jamais chez un profil que la matrice ne connaît pas (une cloche adressée à un
 * profil inconnu de `DISPO_ALLOW` n'atterrit chez personne, sans un mot
 * d'erreur), et l'identifiant est déterministe, donc une réémission à
 * l'identique n'écrit rien.
 */
async function glockeFuerFehlendeFreigabe(kette, verweigert) {
  const bereiche = [...new Set(nurListe(verweigert)
    .filter((v) => v && v.grund === "falsche_rolle" && txt(v.bereich))
    .map((v) => txt(v.bereich)))];
  if (!bereiche.length) return;
  const rechte = schreibRechteAktuell();
  const ktx = kette.kontext || {};
  const liste = [];
  for (const bereich of bereiche) {
    for (const r of schreibRollen(bereich, rechte)) {
      if (!istProfil(r)) continue;
      liste.push({
        id: `kette:${kette.id}:ja-noetig:${bereich}:${r}`,
        an: "dispo:" + r, typ: "kette_freigabe_noetig", prioritaet: "wichtig",
        titel: "Freigabe für einen Ketten-Schritt nötig", text: "Ein Schritt einer Handlungskette wartet auf eine Freigabe.",
        ref: { kette: kette.id, sid: txt(ktx.sid) || null, weekTag: txt(ktx.weekTag) || null },
        stuecke: { baustelle: txt(ktx.baustelle) || null, datum: txt(ktx.datum) || null, bereich },
      });
    }
  }
  if (!liste.length) return;
  try {
    const { notificationsRepository } = await import("../../modules/notifications/repository.js");
    await notificationsRepository.sendeAlle(liste);
  } catch (e) { console.warn("[kette] Freigabe-Glocke", e); }
}

const AUSFUEHRER = {
  plan_ersetzen: fuehrePlanErsatz,
  bestaetigung_anfordern: fuehreBestaetigung,
  informationen: fuehreInformationen,
  dokumente_pruefen: fuehreDokumente,
  // 02.10.2026 · CONCEPT SMART v1, §5 ET §6 — DEUX RESPONSABLES, DEUX TÂCHES.
  //  « Réexaminer logement et Fahrgemeinschaft : traitement par les
  //  responsables compétents. » La Fahrgemeinschaft est un profil à part depuis
  //  le 30.09 ; la question de la voiture partait pourtant chez l Unterkunft,
  //  qui n en a pas la porte. Chacun reçoit la sienne, et l étape n est
  //  satisfaite que quand les deux sont examinées.
  unterkunft_fahrt: async (kette, opt) => {
    const u = await aufgabeFuer(kette, "unterkunft_fahrt", {
      ...opt, besitzerRolle: "unterkunft", titel: "Unterkunft für den Ersatz prüfen" });
    if (!u.ok) return u;
    const f = await aufgabeFuer(kette, "unterkunft_fahrt", {
      ...opt, teil: "fahrgemeinschaft", besitzerRolle: "fahrgemeinschaft",
      titel: "Fahrgemeinschaft für den Ersatz prüfen" });
    return { ok: u.ok && f.ok, ergebnis: { ...u.ergebnis,
      aufgaben: [u.ergebnis.aufgabe, f.ergebnis.aufgabe],
      besitzerRollen: ["unterkunft", "fahrgemeinschaft"] } };
  },
  // 02.10.2026 · SMART v1 §6 — LES CINQ TÂCHES DE LA FIN DE CHANTIER. Chacune
  //  chez son responsable, avec le titre qu il lira ; aucune ne fait le geste.
  // 07.10.2026 · clause 385 : les étapes de TOUTES les chaînes à tâches, par
  // la même table (fin de chantier comprise, à l'identique).
  ...Object.fromEntries(Object.entries(AUFGABEN_KETTEN).flatMap(([code, ak]) =>
    KETTEN_DEFINITIONEN[code].schritte.map((s) => [s.code, (kette, opt) =>
      aufgabeFuer(kette, s.code, { ...opt, besitzerRolle: s.traeger, titel: ak.titel[s.code] })]))),
  ...lektionAusfuehrer(), kundeninformation: (kette, opt) => aufgabeFuer(kette, "kundeninformation", {   // CH10 : + les tâches des étapes de leçon
    ...opt, besitzerRolle: "teamleiter", titel: "Kunden über den Personalwechsel informieren" }),
};

// ------------------------------------------------------------
//  LA PORTE.
// ------------------------------------------------------------
const _kettenRoh = {
  /** Lecture pure — hors file d'attente. Chaque dossier porte son état DÉRIVÉ
   *  et ses compteurs : aucun champ `stand` ne se saisit, donc aucun ne peut
   *  contredire ses propres étapes. */
  async listeMitBedingungen() { return mitBedingungen(await this.liste(), (ketteId, vor = {}) => this.dossierStand({ ketteId, ...vor }), { todosLesen: aufgabenLesen, definitionVon }); }, async liste() {
    return nurListe(await sGet(KETTEN_KEY, null)).map((k) => ({ ...ohneMedizin(k), stand: ketteStand(k), zaehler: ketteZaehler(k) }));
  },

  /** UN dossier, ou `null`. `null` n'est pas un objet vide. */
  async holen(id) {
    const k = findeK(nurListe(await sGet(KETTEN_KEY, null)), id);
    return k ? { ...ohneMedizin(k), stand: ketteStand(k), zaehler: ketteZaehler(k) } : null;
  },

  /**
   * LA PRÉVISUALISATION — aucun effet, aucune écriture. Elle existe comme
   * PORTE et non seulement comme fonction pure parce que le droit du profil
   * courant en fait partie (§10 : « les autorisations nécessaires »), et que
   * ce droit se lit dans la matrice, pas dans l'écran.
   */
  async vorschau({ kette = KETTE_ABWESENHEIT, drole = null, kontext = null } = {}) {
    const def = definitionVon(kette, kontext);
    if (!def) return kRefus("unbekannte_kette", { kette: txt(kette) });
    return {
      vorschau: kettenVorschau(def, {
        darfBereich: darfBereichFuer(drole), sammelErlaubt: SAMMEL_JA_ERLAUBT, hand: await eineHandLesen(),   // Z1 fix 4 (zwilling:alle_sinne_1213 ; AUS : null, sans appel)
      }),
      sammelJaErlaubt: SAMMEL_JA_ERLAUBT,
    };
  },

  /**
   * ① OUVRIR LE DOSSIER — SANS AUCUN EFFET ET SANS AUCUN OUI.
   *
   * L'identifiant est déterministe : rejouer sur la même Schicht pour la même
   * personne absente rend LE MÊME dossier (`neu: false`). Changer de
   * remplaçant met à jour le contexte d'un dossier dont AUCUNE étape n'est
   * encore partie ; dès qu'une étape est terminée, le remplaçant ne change
   * plus — il faudrait reprendre l'étape 1, et cela se voit.
   *
   * @rueckweg abbrechen
   */
  async vorbereiten({ kette = KETTE_ABWESENHEIT, kontext = null, von = null, drole = null, jetzt = null } = {}) {
    const def = definitionVon(kette, kontext);
    if (!def) return kRefus("unbekannte_kette", { kette: txt(kette) });
    const ktx = kontext && typeof kontext === "object" ? { ...kontext } : null;
    // Chaque chaîne dit ce qu il lui faut pour s ouvrir : une Schicht et deux
    // personnes pour l absence, un chantier pour la fin de chantier.
    // 07.10.2026 · clause 385 : la table des chaînes à tâches dit ce qu'il faut
    // à chacune ; la fin de chantier en est une ligne (même refus qu'avant).
    const ak = aufgabenKette(def.code);
    const ende = !!ak;
    if (ak) {
      const fehlt = ak.pflicht(ktx || {});
      if (!ktx || fehlt) return kRefus(fehlt || "ohne_kontext");
    } else {
      if (!ktx || (!txt(ktx.sid) && !txt(ktx.weekTag)) || !txt(ktx.abwesender)) return kRefus("ohne_kontext");
      if (!txt(ktx.ersatz)) return kRefus("ohne_ersatz");
    }
    // La base du oui est celle d une CELLULE du plan : la fin de chantier n en
    // touche aucune, elle n a donc pas de base à relire.
    const basisVon = (x) => (ende ? null : basisSignatur(x));
    const alt = nurListe(await sGet(KETTEN_KEY, null));
    const id = ketteId(def.code, ktx);
    const eigen = findeK(alt, id); if (eigen && eigen.abgebrochen) return kRefus("schon_abgebrochen");   // revue 11.11 (revue ketten) : une chaîne interrompue ne se réécrit pas
    // ------------------------------------------------------------
    //  F47 (audit ketten H-4) · 11.11.2026 — LE DOSSIER D'AVANT EST LE MÊME
    //  DOSSIER. Avant le 11.11 le Wochenplan ouvrait la chaîne en nommant la
    //  cellule par sa PLACE (ni `sid`, ni identifiant du remplaçant). Rejouée
    //  avec le `sid`, la clé change : un SECOND dossier s'ouvrait pour le même
    //  trou, et l'ancien restait bloqué pour toujours (sa base sans `sid` ne
    //  peut pas égaler le plan, et son contexte était gelé dès le premier
    //  refus). On reprend donc le dossier de la place :
    //   · rien n'est parti de lui → il passe sous la clé du `sid` (celle que
    //     l'hôte relit), `vorherId` garde l'ancienne, ses ouis restent ;
    //   · une étape est partie → ses effets portent sa clé (cloches, tâches) :
    //     il la garde, et reçoit seulement ce qui lui manque.
    //  Un dossier d'avant INTERROMPU reste interrompu : un neuf s'ouvre.
    // ------------------------------------------------------------
    const platzId = !ende && txt(ktx.sid) ? ketteId(def.code, { ...ktx, sid: "" }) : "";
    const vorgaenger = !eigen && platzId && platzId !== id ? findeK(alt, platzId) : null;
    const da = eigen || (vorgaenger && !vorgaenger.abgebrochen ? vorgaenger : null);
    const { person, rolle } = handelnde(von, drole);
    const am = txt(jetzt) || new Date().toISOString();
    // Le contexte ne se réécrit que tant que RIEN n'est parti. Changer le
    // remplaçant d'un dossier dont le plan est déjà écrit ferait croire que la
    // personne au plan est l'autre.
    const angefangen = !!da && nurListe(da.schritte).some((s) => s.stand !== "offen" && s.stand !== "zu_genehmigen"); if (angefangen && !ende && txt(ktx.ersatz) && txt((da.kontext || {}).ersatz) && txt(da.kontext.ersatz).toLowerCase() !== txt(ktx.ersatz).toLowerCase()) return { ...kRefus("ersatz_gesperrt", { ersatz: txt(da.kontext.ersatz) }), neu: false, geaendert: false, unveraendert: true, kette: { ...da, stand: ketteStand(da), zaehler: ketteZaehler(da) } };   // FAUTE-A2-partiels-01 (audit 13.11) : un AUTRE remplaçant sur un dossier commencé rendait `unveraendert` sans un mot (kette.js:345 « il refuse le changement ») — rien n'a changé (F47 ⑤), et le refus dit pourquoi
    // Une étape dont un effet a pu partir (un refus « blockiert » n'en est pas une).
    const effektWeg = !!da && nurListe(da.schritte).some((s) => s.stand === "erledigt" || s.stand === "fehlgeschlagen" || !!s.ergebnis);
    // F47 : un contexte gelé se COMPLÈTE, il ne se réécrit pas. Le `sid` de la
    // même cellule et l'identifiant du MÊME remplaçant s'ajoutent quand ils
    // manquent ; une valeur inscrite n'est jamais remplacée.
    const ergaenzt = () => {
      const alt0 = da.kontext || {}, r = { ...alt0 };
      if (!txt(alt0.sid) && txt(ktx.sid)) r.sid = txt(ktx.sid);
      if (!txt(alt0.ersatzMaId) && txt(ktx.ersatzMaId)
        && txt(alt0.ersatz).toLowerCase() === txt(ktx.ersatz).toLowerCase()) r.ersatzMaId = txt(ktx.ersatzMaId);
      return r;
    };
    const neuKtx = da ? (angefangen ? ergaenzt() : { ...da.kontext, ...ktx }) : ktx;
    // La base d'un dossier commencé ne bouge pas — sauf le `sid` appris, tant
    // qu'aucun effet n'est parti : c'est la même cellule, enfin nommée.
    const sidGelernt = !!da && angefangen && !effektWeg && da.basis
      && !txt((da.kontext || {}).sid) && !!txt(neuKtx.sid);
    const basis = da ? (angefangen ? (sidGelernt ? basisSignatur({ ...da.basis, sid: txt(neuKtx.sid) }) : da.basis)
      : (basisVon(ktx) || da.basis)) : basisVon(ktx);
    const zielId = da && da !== eigen && !effektWeg ? id : (da ? da.id : id);
    const geaendert = !!da && (zielId !== da.id
      || JSON.stringify([da.kontext, da.basis]) !== JSON.stringify([neuKtx, basis]));
    // LE SECOND APPEL N'ÉCRIT RIEN. Rejouer « Ersatz vorbereiten » sur la même
    // Schicht rend LE MÊME dossier ; s'il n'y a rien à corriger, aucune
    // écriture ne part, et le geste se NOMME (doctrine K1690 : une écriture
    // qui ne change rien se dit `unveraendert`, elle ne disparaît pas du récit).
    if (da && !geaendert) return { neu: false, geaendert: false, unveraendert: true,
      kette: { ...da, stand: ketteStand(da), zaehler: ketteZaehler(da) } };
    if (da) { const jaZurueck = !angefangen && jaAnErsatzAn() && txt(da.kontext && da.kontext.ersatz).toLowerCase() !== txt(neuKtx && neuKtx.ersatz).toLowerCase() ? nurListe(da.schritte).filter((s) => s && s.freigabe).map((s) => s.code) : [];   /* FAUTE-A2-partiels-13 (13.11, OUI M1) : sous EIN, un oui donné pour l'ancien remplaçant ne vaut pas pour le nouveau */
      await sSet(KETTEN_KEY, alt.map((k) => (k.id === da.id
        ? { ...k, id: zielId, ...(zielId !== da.id ? { vorherId: da.id } : null),
          kontext: neuKtx, basis, geaendertAm: am, ...(jaZurueck.length ? { schritte: nurListe(k.schritte).map((s) => (s && s.freigabe ? { ...s, freigabe: null, stand: s.stand === "zu_genehmigen" ? "offen" : s.stand } : s)) } : null) } : k)));
      await spure({ aktion: "kette_kontext_geaendert", akteur: person,
        rolle: DROLE_LABEL[rolle] || rolle, ref: zielId,
        vorher: txt(da.kontext && da.kontext.ersatz) || null,
        nachher: txt(neuKtx && neuKtx.ersatz) || null,
        details: { kette: def.code, angefangen, ...(zielId !== da.id ? { vorherId: da.id } : null), ...(jaZurueck.length ? { jaZurueckgesetzt: jaZurueck } : null) } });   if (jaZurueck.length) { try { await glockeFuerFehlendeFreigabe({ ...da, id: zielId, kontext: neuKtx }, jaZurueck.map((code) => { const d = schrittVon(def, code); return { code, grund: "falsche_rolle", bereich: d ? d.bereich : "" }; })); } catch (e) { console.warn("[kette] ja-zurück Glocke", e); } }   // FAUTE-A2-partiels-13 : les oui retombés sont NOMMÉS au Verlauf, et qui peut redonner le oui est prévenu (cloche)
      const frisch = findeK(nurListe(await sGet(KETTEN_KEY, null)), zielId);
      return { neu: false, geaendert: true, unveraendert: false,
        kette: { ...frisch, stand: ketteStand(frisch), zaehler: ketteZaehler(frisch) } };
    }
    const dossier = {
      id, kette: def.code,
      kontext: ktx,
      // LA BASE DU OUI : ce que la lage disait quand le dossier s'est ouvert.
      // L'exécution la relit et refuse l'ancien accord si elle a bougé (§10).
      basis,
      schritte: def.schritte.map((s) => schrittNeu(s.code)),
      abgebrochen: null,
      eroeffnetAm: am, eroeffnetVon: person || null, eroeffnetRolle: rolle || null,
      geaendertAm: am,
    };
    await sSet(KETTEN_KEY, [...alt, dossier]);
    await spure({ aktion: "kette_eroeffnet", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
      ref: id, nachher: def.code,
      details: { kette: def.code, sid: txt(ktx.sid) || null,
        schritte: def.schritte.map((s) => s.code) } });
    return { neu: true, geaendert: false,
      kette: { ...dossier, stand: ketteStand(dossier), zaehler: ketteZaehler(dossier) } };
  },

  /**
   * ② LE OUI — inscrit avec son auteur, son heure et son RANG.
   *
   * `schritte` nomme les étapes approuvées. Chaque oui est un FAIT distinct :
   * approuver trois étapes inscrit trois `freigabe`, chacune avec son rang.
   * Une étape dont le profil n'a pas le droit d'écrire le domaine est REFUSÉE
   * et nommée — elle ne devient jamais « approuvée en silence ».
   *
   * ET LE OUI QUI MANQUE TROUVE SON LECTEUR. Une étape refusée pour DROIT
   * attend le oui d'un autre profil, et jusqu'au 01.10 RIEN ne le lui disait :
   * la règle était juste et personne ne l'appelait (le défaut « le déclencheur
   * manquant »). Chaque domaine refusé fait donc sonner les profils que la
   * MATRICE désigne pour lui (`schreibRollen`, jamais une seconde liste), avec
   * un identifiant déterministe : réémettre n'écrit rien.
   *
   * @rueckweg abbrechen
   */
  async freigeben({ ketteId: id, schritte = [], von = null, drole = null, jetzt = null, sammel = false } = {}) {
    const alt = nurListe(await sGet(KETTEN_KEY, null));
    const k = findeK(alt, id);
    if (!k) return schrittRefus("kette_unbekannt");
    if (k.abgebrochen) return schrittRefus("kette_abgebrochen");
    const def = definitionVon(k.kette, k.kontext);
    if (!def) return kRefus("unbekannte_kette", { kette: txt(k.kette) });
    const { person, rolle } = handelnde(von, drole);
    if (!person) return schrittRefus("ohne_freigabe");
    const darf = darfBereichFuer(rolle);
    const am = txt(jetzt) || new Date().toISOString();
    let rang = naechsterRang(k);
    const gegeben = [], verweigert = [], schon = []; const spaeter = def.schritte.filter((d) => SPAETERE_SCHRITTE.has(d.code) && nurListe(schritte).map(txt).includes(d.code) && !schrittStand(k, d.code)).map((d) => schrittNeu(d.code));   // un dossier ouvert avant une étape ajoutée plus tard : le oui la lui ajoute, au lieu de ne rien faire sans le dire (24.12.)
    const schrittListe = [...nurListe(k.schritte), ...spaeter].map((s) => {
      if (!nurListe(schritte).map(txt).includes(s.code)) return s;
      const d = schrittVon(def, s.code);
      if (!d) { verweigert.push({ code: s.code, grund: "unbekannt" }); return s; }
      if (!darf(d.bereich)) { verweigert.push({ code: s.code, grund: "falsche_rolle", bereich: d.bereich }); return s; }
      if (s.stand === "erledigt") { verweigert.push({ code: s.code, grund: "schon_erledigt" }); return s; }
      // LE SECOND CLIC N'EST PAS UN SECOND OUI : un oui déjà posé par la même
      // personne ne se réinscrit pas (ni rang neuf, ni ligne de Verlauf).
      if (s.freigabe && txt(s.freigabe.von) === person) { schon.push(s.code); return s; }
      gegeben.push(s.code);
      return { ...s, stand: s.stand === "offen" ? "zu_genehmigen" : s.stand,
        freigabe: freigabeMachen({ von: person, rolle, am, rang: rang++, sammel }) };
    });
    if (!gegeben.length) {
      await glockeFuerFehlendeFreigabe(k, verweigert);
      return { gegeben: [], verweigert, schon, unveraendert: schon.length > 0,
        kette: { ...k, stand: ketteStand(k), zaehler: ketteZaehler(k) } };
    }
    const neu = { ...k, schritte: schrittListe, geaendertAm: am };
    await sSet(KETTEN_KEY, alt.map((x) => (x.id === k.id ? neu : x)));
    // LA CLOCHE DU OUI QUI MANQUE, posée APRÈS l'écriture : un avis émis pour
    // une écriture qui n'a pas tenu demanderait un accord sur rien.
    await glockeFuerFehlendeFreigabe(k, verweigert);
    // UNE LIGNE PAR OUI, pas une pour le lot : le oui est l'acte que l'on
    // relit six mois plus tard, et « qui a autorisé cette étape-là » doit se
    // lire sur l'étape, non sur un paquet.
    for (const code of gegeben) {
      const f = schrittStand(neu, code);
      await spure({ aktion: "kette_schritt_freigegeben", akteur: person,
        rolle: DROLE_LABEL[rolle] || rolle, ref: k.id, nachher: code,
        details: { kette: k.kette, schritt: code, sammel: !!sammel,
          rang: f && f.freigabe ? f.freigabe.rang : null } });
    }
    return { gegeben, verweigert, schon, kette: { ...neu, stand: ketteStand(neu), zaehler: ketteZaehler(neu) } };
  },

  /**
   * ③ LE BOUTON UNIQUE — « Ersatz bestätigen und Kette starten ».
   *
   * Il N'EXÉCUTE RIEN. Il inscrit le oui là où il a le droit de l'inscrire et
   * marque les autres `zu_genehmigen` avec leur contexte (§6 : « Les autres
   * deviennent des étapes assignées avec leur contexte »). L'exécution est un
   * geste séparé, et c'est voulu : « Accepter une proposition, envoyer une
   * demande et résoudre un manque sont trois événements différents » (§10).
   *
   * Tant que `SAMMEL_JA_ERLAUBT` est faux (décision ouverte, §16), le oui ne
   * couvre QUE l'étape noyau.
   *
   * @rueckweg abbrechen
   */
  async starten({ ketteId: id, von = null, drole = null, jetzt = null } = {}) {
    const k = findeK(nurListe(await sGet(KETTEN_KEY, null)), id);
    if (!k) return schrittRefus("kette_unbekannt");
    const def = definitionVon(k.kette, k.kontext);
    if (!def) return kRefus("unbekannte_kette", { kette: txt(k.kette) });
    const { rolle } = handelnde(von, drole);
    const plan = sammelFreigabe(def, {
      darfBereich: darfBereichFuer(rolle), sammelErlaubt: SAMMEL_JA_ERLAUBT, hand: await eineHandLesen(),   // Z1 fix 4 : le même niveau que l'aperçu
    });
    const r = await _kettenRoh.freigeben({
      ketteId: id, schritte: plan.freigegeben, von, drole, jetzt, sammel: true,
    });
    if (r && r.refus) return r;
    return { ...r, plan, label: "kette.start.label", sammelJaErlaubt: SAMMEL_JA_ERLAUBT };
  },

  /**
   * ④ EXÉCUTER UNE ÉTAPE — relire, vérifier, puis franchir SA porte.
   *
   * L'ordre est celui du refus : le oui, le droit, la base relue, les
   * préconditions. Rien ne part avant les quatre.
   *
   * → { art: "erledigt"|"wiederholt", schritt, ergebnis, woche?, kette }
   *   | { refus } | { art: "fehlgeschlagen", fehler, kette }
   */
  async schrittAusfuehren({ ketteId: id, schritt, von = null, drole = null, jetzt = null,
    woche = null, tuerKontext = null, darfEingeplant = null, kundenregelGeprueft = null,
    empfaenger = null, wiederholung = false, kundeNein = false /* A1 24.12 : « Muss der Kunde informiert werden? Nein » */ } = {}) {
    const alt = nurListe(await sGet(KETTEN_KEY, null));
    const k = findeK(alt, id);
    if (!k) return schrittRefus("kette_unbekannt");
    const def = definitionVon(k.kette, k.kontext);
    if (!def) return kRefus("unbekannte_kette", { kette: txt(k.kette) });
    const code = txt(schritt);
    const d = schrittVon(def, code);
    if (!d) return schrittRefus("unbekannt");
    if (wiederholung) {
      const w = schrittWiederholbar(def, k, code);
      if (w.refus) return w;
    }
    // LA LAGE, RELUE. `woche` vient de l'appelant parce que la porte du plan
    // exige que la semaine ait été LUE par cette page (sa base de fusion) :
    // la relire ici déplacerait la base et ferait passer le travail du
    // collègue pour le nôtre.
    const vorbedingungen = await lageLesen(k, { woche, tuerKontext, darfEingeplant, kundenregelGeprueft });
    const frischeBasis = woche ? basisSignatur(planLage(woche, k.kontext || {})) : null;
    const { person, rolle } = handelnde(von, drole);
    const pruef = schrittAusfuehrbar(def, k, code, {
      vorbedingungen, frischeBasis, darfBereich: darfBereichFuer(rolle), ...(def.folge === true ? { vorgaenger: await folgeVorgaengerLesen(k, d) } : null),   // G2 : relu pour la seule chaîne séquentielle (kette.js ③bis)
    });
    if (pruef.refus) {
      // ------------------------------------------------------------
      //  JOSAN-V2-R15 (BUGS-947) — DEUX REFUS NE DISENT PAS « BLOQUÉ », ET
      //  L'ÉTAPE PERDAIT SON ÉTAT EN LES RECEVANT.
      //
      //  « blockiert » veut dire : l'étape ATTEND que la lage le permette, et
      //  elle se reprend telle quelle. Deux refus ne sont pas cela.
      //    `schon_erledigt`     — l'étape est FAITE. L'écrire « blockiert »
      //      effaçait un état terminé : un second clic, ou le rejeu d'une file
      //      hors-ligne, faisait reculer une étape réussie, et son résultat
      //      (`ergebnis`) n'avait plus d'étape pour le porter.
      //    `kette_abgebrochen`  — la CHAÎNE est interrompue. Interrompre
      //      « n'efface rien » (§6) : écrire dans ses étapes après coup est
      //      exactement ce que l'interruption promet de ne pas faire.
      //  Dans les deux cas le refus se REND, avec le dossier tel qu'il est, et
      //  rien n'est écrit ni tracé : il n'y a pas de fait neuf à tracer.
      // ------------------------------------------------------------
      if (pruef.refus.code === "schon_erledigt" || pruef.refus.code === "kette_abgebrochen") {
        return { ...pruef, kette: { ...k, stand: ketteStand(k), zaehler: ketteZaehler(k) } };
      }
      // UN REFUS N'EST PAS UN ÉCHEC D'EXÉCUTION, et l'écran doit les séparer :
      // l'étape passe à `blockiert` avec son motif, et elle se REPREND telle
      // quelle dès que la lage le permet — sans recréer le remplacement (§6).
      const neu = {
        ...k, geaendertAm: txt(jetzt) || new Date().toISOString(),
        schritte: nurListe(k.schritte).map((s) => (s.code === code
          ? { ...s, stand: "blockiert", refus: pruef.refus, rang: naechsterRang(k) } : s)),
      };
      await sSet(KETTEN_KEY, alt.map((x) => (x.id === k.id ? neu : x)));
      await spure({ aktion: "kette_schritt_blockiert", akteur: person,
        rolle: DROLE_LABEL[rolle] || rolle, ref: k.id, nachher: code,
        grund: pruef.refus.text || null,
        details: { kette: k.kette, schritt: code, code: pruef.refus.code } });
      return { ...pruef, kette: { ...neu, stand: ketteStand(neu), zaehler: ketteZaehler(neu) } };
    }
    const fuehre = kundeNein && code === "kundeninformation" ? async () => ({ ok: true, ergebnis: { entscheidung: KUNDE_NICHT_NOETIG, von: person } }) : AUSFUEHRER[code] || (def.folge === true ? (kk, opt) => folgeAusfuehren(kk, code, opt) : null);   // G2 : l'exécutant de `funktion_folge` (modules/tagesbericht/ablaufKette.js)
    if (!fuehre) return schrittRefus("unbekannt");
    let r = null;
    try { r = await fuehre(k, { woche, person, empfaenger }); }
    catch (e) { r = { ok: false, fehler: { code: "tor_fehler", text: fehlerKlartext(e) || String((e && e.message) || e) } }; }   // A1 24.12 : plus de « plan_woche_lesen: … » à l'écran
    const am = txt(jetzt) || new Date().toISOString();
    const frisch = nurListe(await sGet(KETTEN_KEY, null));
    const kFrisch = findeK(frisch, id) || k;
    const rang = naechsterRang(kFrisch);
    const stand = r && r.ok ? "erledigt" : "fehlgeschlagen";
    // LA BASE REPOSÉE PAR LA CHAÎNE ELLE-MÊME (voir `fuehrePlanErsatz`). Elle
    // ne se repose QUE sur une étape réussie, et seulement si l'exécuteur la
    // rend : aucune autre étape n'y touche.
    const neueBasis = (r && r.ok && r.neueBasis) ? r.neueBasis : null;
    const neu = {
      ...kFrisch, geaendertAm: am,
      ...(neueBasis ? { basis: neueBasis } : null),
      schritte: nurListe(kFrisch.schritte).map((s) => (s.code === code ? {
        ...s, stand, rang,
        ergebnis: (r && r.ergebnis) || null,
        refus: r && r.ok ? null : ((r && r.fehler) || { code: "unbekannt" }),
        versuche: (Number(s.versuche) || 0) + 1,
        am,
      } : s)),
    };
    await sSet(KETTEN_KEY, frisch.map((x) => (x.id === id ? neu : x))); eineHandMessen(kFrisch.kette, d.nr, id, rang, stand); if (stand === "erledigt") await ketteJaRaeumen(kFrisch, d);   // Z1 fix 4 : l'historique du Regler (AUS : rien ne part ; jamais d'exception)
    await spure({
      aktion: r && r.ok ? "kette_schritt_erledigt" : "kette_schritt_fehlgeschlagen",
      akteur: person, rolle: DROLE_LABEL[rolle] || rolle, ref: id,
      vorher: (schrittStand(kFrisch, code) || {}).stand || null, nachher: stand,
      details: { kette: kFrisch.kette, schritt: code, tor: d.tor, rang,
        // La base reposée se LIT au journal : sans cette ligne, un accord
        // couvrirait une lage que personne ne pourrait retrouver.
        ...(neueBasis ? { basis_neu: neueBasis } : null),
        ...(r && r.fehler ? { fehler: r.fehler.code } : null) },
    });
    return {
      art: r && r.ok ? (wiederholung ? "wiederholt" : "erledigt") : "fehlgeschlagen",
      schritt: code,
      ergebnis: (r && r.ergebnis) || null,
      ...(r && r.fehler ? { fehler: r.fehler } : null),
      ...(r && r.woche ? { woche: r.woche } : null),
      kette: { ...neu, stand: ketteStand(neu), zaehler: ketteZaehler(neu) },
    };
  },

  /** ⑤ REPRENDRE UNE ÉTAPE ÉCHOUÉE OU BLOQUÉE, sans recréer le remplacement
   *  (§6). Son oui reste valable : c'est le MÊME geste qu'on retente. */
  async schrittWiederholen(args) {
    return _kettenRoh.schrittAusfuehren({ ...args, wiederholung: true });
  },

  /**
   * ⑥ RETIRER UNE ÉTAPE — et seulement si elle est réellement réversible.
   *
   * « Un message déjà envoyé ou une signature donnée ne sont pas effacés »
   * (§10). La porte de RETOUR a été écrite avec celle de l'aller : l'étape 1
   * remet la cellule EXACTEMENT où elle était (`ersatzZurueck`, qui refuse si
   * un collègue a écrit entre-temps).
   */
  async schrittZurueckziehen({ ketteId: id, schritt, grund = "", von = null, drole = null,
    jetzt = null, woche = null } = {}) {
    if (!clean(grund)) return kRefus("ohne_grund");   // Grund ist Pflicht
    const alt = nurListe(await sGet(KETTEN_KEY, null));
    const k = findeK(alt, id);
    if (!k) return schrittRefus("kette_unbekannt");
    const def = definitionVon(k.kette, k.kontext);
    if (!def) return kRefus("unbekannte_kette", { kette: txt(k.kette) });
    const code = txt(schritt);
    const u = schrittUmkehrbar(def, k, code);
    if (u.refus) return u;
    const st = schrittStand(k, code);
    const { person, rolle } = handelnde(von, drole);
    let r = { ok: true, ergebnis: null };
    if (code === "plan_ersetzen") {
      if (!woche) return { art: "fehlgeschlagen", fehler: { code: "woche_nicht_gelesen" } };
      const erg = (st && st.ergebnis) || null;
      const zu = ersatzZurueck(woche, { block: (k.kontext || {}).block, tag: (k.kontext || {}).tag,
        pi: (k.kontext || {}).pi, vorher: erg && erg.vorher, nachher: erg && erg.nachher });
      if (zu.refus) return { art: "fehlgeschlagen", fehler: zu.refus };
      const { planungRepository } = await import("../../data/repositories/planung.js");
      const bericht = await planungRepository.writeWeekZusammengefuehrt(txt((k.kontext || {}).weekTag), zu.woche);
      if (!(bericht && (bericht.gespeichert || bericht.unveraendert)))
        return { art: "fehlgeschlagen", fehler: { code: "plan_nicht_gespeichert" } };
      const zurueckWoche = (bericht && bericht.woche) || zu.woche;
      r = { ok: true, ergebnis: { tor: "planungRepository.writeWeekZusammengefuehrt",
        zurueck: true, vorher: zu.vorher, nachher: zu.nachher },
        woche: zurueckWoche,
        // LA BASE SE REPOSE AUSSI AU RETOUR — voir le bloc du dessous.
        neueBasis: basisSignatur(planLage(zurueckWoche, k.kontext || {})) };
    } else if (code === "bestaetigung_anfordern") {
      const { notificationsRepository } = await import("../../modules/notifications/repository.js");
      const nid = ausfuehrungsSchluessel(k.id, code);
      try { await notificationsRepository.zurueckziehen(nid); }
      catch (e) { return { art: "fehlgeschlagen", fehler: { code: "meldung_nicht_zurueck", text: String((e && e.message) || e) } }; }
      r = { ok: true, ergebnis: { tor: "notificationsRepository.zurueckziehen", zurueck: true } };
    } else if (code === "unterkunft_fahrt" || code === "kundeninformation"
      || (aufgabenKette(def.code) && (schrittVon(def, code) || {}).zugewiesen)) {
      const { todoRepository } = await import("../../modules/todo/repository.js");
      // Toutes les tâches que l étape a posées, telles que son résultat les
      // nomme ; un dossier d avant n en nomme aucune et n en avait qu une.
      const ids = aufgabenDesSchritts(k, code);
      try { if (((st || {}).ergebnis || {}).entscheidung !== KUNDE_NICHT_NOETIG) { const da = await aufgabenLesen(); for (const aid of ids) if (!da || da.some((t) => t && t.id === aid)) await todoRepository.todoLoeschen(aid, txt(grund)); } /* 26.12 : une tâche déjà effacée ailleurs bloquait la chaîne pour toujours */ }
      catch (e) { return { art: "fehlgeschlagen", fehler: { code: "aufgabe_nicht_zurueck", text: String((e && e.message) || e) } }; }
      r = { ok: true, ergebnis: { tor: "todoRepository.todoLoeschen", zurueck: true } };
    } else {
      // Aucune porte de retour n'est écrite pour cette étape : on le DIT au
      // lieu de marquer le dossier comme défait. Une étape déclarée réversible
      // sans chemin de retour serait le pire des faux verts.
      return schrittRefus("nicht_umkehrbar", { grund: "kette.unumkehrbar.kein_weg" });
    }
    const am = txt(jetzt) || new Date().toISOString();
    const frisch = nurListe(await sGet(KETTEN_KEY, null));
    const kFrisch = findeK(frisch, id) || k;
    const rang = naechsterRang(kFrisch);
    // ------------------------------------------------------------
    //  16.10.2026 · BUGS-947 (constat L14, tranché par Proprietaire) — UNE ÉTAPE
    //  DÉFAITE NE SE REJOUAIT PLUS JAMAIS DANS SON DOSSIER.
    //
    //  MESURÉ en écrivant le banc de S066-8. L'aller repose `kette.basis` sur
    //  la lage d'APRÈS le geste (`fuehrePlanErsatz`, et c'était juste : la
    //  garde reprochait sinon à l'accord un changement que l'accord avait
    //  autorisé). Le RETOUR, lui, remet la cellule exactement comme elle était
    //  — c'est sa promesse — mais ne touchait PAS `basis`. La signature
    //  enregistrée décrivait donc un plan qui n'existe plus, et
    //  `schrittAusfuehrbar` refusait `basis_veraendert` à chaque essai.
    //  `vorbereiten` ne la repose pas non plus : dès que la chaîne est
    //  commencée, elle garde sa base. Défaire puis refaire était donc
    //  IMPOSSIBLE, et le motif affiché parlait d'un changement de lage alors
    //  que la lage était revenue à son point de départ.
    //
    //  POURQUOI REPOSER LA BASE NE DESSERRE RIEN, ET C'EST TOUT LE POINT. La
    //  reposer SEULE re-validerait la lage en silence : l'ancien accord
    //  passerait. Mais l'étape repart à « zu_genehmigen » AVEC `freigabe: null`
    //  (S066-8) : il faut donc un oui NEUF, donné sur la lage telle qu'elle est
    //  maintenant. L'écran redemande l'accord — c'est la voie choisie contre
    //  celle qui aurait affaibli la garde. Et la base reposée se LIT au
    //  journal : sans cette ligne, un accord couvrirait une lage que personne
    //  ne pourrait retrouver.
    // ------------------------------------------------------------
    const neueBasis = r && r.neueBasis ? r.neueBasis : null;
    const neu = {
      ...kFrisch, geaendertAm: am,
      ...(neueBasis ? { basis: neueBasis } : null),
      // S066-8 (BUGS-947) : l'étape repartait à « zu_genehmigen » en GARDANT son
      //  ancien oui (`freigabe`). Or `schrittAusfuehrbar` ne demande qu'un
      //  `freigabe` posé : une étape défaite se rejouait donc sans qu'on la
      //  réapprouve, et l'état « à approuver » était un mot sans garde derrière.
      //  Ce qui est défait redemande un oui ; l'ancien reste dans la trace.
      schritte: nurListe(kFrisch.schritte).map((s) => (s.code === code
        ? { ...s, stand: "zu_genehmigen", rang, ergebnis: r.ergebnis, refus: null, am,
          freigabe: null }
        : s)),
    };
    await sSet(KETTEN_KEY, frisch.map((x) => (x.id === id ? neu : x)));
    await spure({ aktion: "kette_schritt_zurueckgezogen", akteur: person,
      rolle: DROLE_LABEL[rolle] || rolle, ref: id, vorher: "erledigt", nachher: "zu_genehmigen",
      grund: txt(grund), details: { kette: kFrisch.kette, schritt: code, rang,
        ...(neueBasis ? { basis_neu: neueBasis } : null) } });
    return { art: "zurueckgezogen", schritt: code, ergebnis: r.ergebnis,
      ...(r.woche ? { woche: r.woche } : null),
      kette: { ...neu, stand: ketteStand(neu), zaehler: ketteZaehler(neu) } };
  },

  /** ⑦ INTERROMPRE LA CHAÎNE, avec son motif. Ce qui est DÉJÀ FAIT reste
   *  fait : interrompre n'efface rien, et l'écran continue de montrer les
   *  étapes terminées comme telles. */
  async abbrechen({ ketteId: id, grund = "", von = null, drole = null, jetzt = null } = {}) {
    if (!clean(grund)) return kRefus("ohne_grund");   // Grund ist Pflicht
    const alt = nurListe(await sGet(KETTEN_KEY, null));
    const k = findeK(alt, id);
    if (!k) return schrittRefus("kette_unbekannt");
    if (k.abgebrochen) return kRefus("schon_abgebrochen");
    const { person } = handelnde(von, drole);
    // K3/fn-kette : interrompre une chaîne relève du domaine « kette » de la
    // matrice (roles.js « Handlungsketten »), surcharge des Stammdaten comprise,
    // comme l'écran (`darfKetteSteuern`). Un profil vide est REFUSÉ, même quand
    // la session en porte un : le profil AGISSANT est celui passé à la porte,
    // jamais celui de la session pris en repli (K3/mineurs).
    const rolle = txt(drole) || null;
    if (!rolle || !darfSchreiben(KETTEN_BEREICH, rolle, schreibRechteAktuell()))
      return schrittRefus("falsche_rolle", { bereich: KETTEN_BEREICH, text: KETTE_ABBRECHEN_VERBOTEN });
    const am = txt(jetzt) || new Date().toISOString();
    const neu = { ...k, geaendertAm: am,
      abgebrochen: { am, von: person || null, rolle: rolle || null, grund: txt(grund),
        rang: naechsterRang(k) } };
    await sSet(KETTEN_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await spure({ aktion: "kette_abgebrochen", akteur: person, rolle: DROLE_LABEL[rolle] || rolle,
      ref: id, grund: txt(grund), details: { kette: k.kette } });
    return { art: "abgebrochen", kette: { ...neu, stand: ketteStand(neu), zaehler: ketteZaehler(neu) } };
  },

  /**
   * ⑧ LE DOSSIER PEUT-IL SE FERMER ? « Le dossier se termine lorsque les
   * conditions annoncées sont réellement satisfaites » (§6) — jamais par le
   * oui seul, et jamais parce qu'un geste a été posé.
   *
   * Les conditions sont RELUES sur leurs sources : la confirmation chez
   * `bestaetigungRepository`, la tâche d'Unterkunft et celle du client chez
   * `todoRepository`. Une source muette rend `ungelesen`, et le dossier RESTE
   * ouvert — la neuvième forme du faux vert est un badge qui s'éteint parce
   * qu'un `useMemo` n'a pas vu passer sa donnée.
   */
  async dossierStand({ ketteId: id, kette: vor = null, todos: schonGelesen = undefined } = {}) {
    const k = vor || findeK(nurListe(await sGet(KETTEN_KEY, null)), id);
    if (!k) return schrittRefus("kette_unbekannt");
    const def = definitionVon(k.kette, k.kontext);
    if (!def) return kRefus("unbekannte_kette", { kette: txt(k.kette) });
    const ktx = k.kontext || {};
    const beobachtet = {};
    // ① LA CONFIRMATION DU REMPLAÇANT — lue chez sa porte, et traitée par le
    // garde-fou ① : ce que l'absent avait confirmé n'entre jamais dans son
    // compte.
    let bestaetigung = null;
    // La confirmation d un remplaçant n existe que dans la chaîne de l absence.
    if (def.code === KETTE_ABWESENHEIT) try {
      const { bestaetigungRepository } = await import("../../modules/bestaetigung/repository.js");
      // LES DEUX CLÉS VIENNENT DU MODULE QUI LES FABRIQUE (`wKey`, `sKey`),
      // jamais d'une recopie : `wKey` normalise le nom (`namensSchluessel`)
      // depuis le n°321, et une clé recopiée à la main vaudrait zéro pour
      // l'homme dont la casse diverge — il passerait pour non confirmé.
      const { sKey } = await import("../../modules/bestaetigung/logic.js"); const { wochenEintrag } = await import("../wochenEintrag.js");
      const { conf, conf2 } = await bestaetigungRepository.list(txt(ktx.weekTag));
      const sk = sKey({ block: Number(ktx.block), tag: Number(ktx.tag), pi: Number(ktx.pi) });
      const stand = (name) => {   // HF 19.11 (homonym-lesen) : sous A22, l'entrée vit sous « <tag>_<maId> » — maId du remplaçant quand la chaîne la connaît, le nom inscrit sinon (lib/wochenEintrag.js). AUS : conf2[wKey], conf[wKey]
        const mid = txt(name) && txt(name) === txt(ktx.ersatz) ? txt(ktx.ersatzMaId) || null : null;
        const e2 = conf2 && wochenEintrag(conf2, txt(ktx.weekTag), name, mid);
        if (e2 && e2.schichten && e2.schichten[sk]) return txt(e2.schichten[sk].st) || "offen";
        if (conf && wochenEintrag(conf, txt(ktx.weekTag), name, mid)) return "bestaetigt";
        return "offen";
      };
      bestaetigung = bestaetigungNachErsatz({ abwesender: ktx.abwesender, ersatz: ktx.ersatz, confStand: stand });
      beobachtet[BEDINGUNG.bestaetigung_erhalten] = bestaetigung.stand === "bestaetigt";
    } catch (e) { console.warn("[kette] Bestaetigung nicht gelesen", e); }
    // ② ET ③ LES DEUX TÂCHES — « geprueft » est le mot du cycle de suivi de la
    // maison : le porteur dit `erledigt`, le poseur clôt par `geprueft`.
    try {
      // 26.12 : une lecture tombée rend une liste vide (`leseFehler`) : ce n'est pas « Aufgabe nicht erledigt », c'est « nicht gelesen ».
      //  La liste des chaînes apporte les tâches déjà lues, une fois pour toutes.
      const todos = schonGelesen !== undefined ? schonGelesen : await aufgabenLesen();
      if (todos) {
        // Une étape qui a posé plusieurs tâches n est examinée que quand TOUTES
        // le sont : la place en voiture ne se ferme pas avec le lit.
        const fertig = (code) => aufgabenDesSchritts(k, code).every((aid) => {
          const t = todos.find((x) => x && x.id === aid) || null;
          if (!t) return false;
          return t.status === "erledigt" || t.status === "geprueft";
        });
        beobachtet[BEDINGUNG.unterkunft_geprueft] = fertig("unterkunft_fahrt");
        beobachtet[BEDINGUNG.kunde_entschieden] = fertig("kundeninformation") || ((schrittStand(k, "kundeninformation") || {}).ergebnis || {}).entscheidung === KUNDE_NICHT_NOETIG;
        // Toute étape ASSIGNÉE d une autre chaîne : sa condition est la réponse
        // de son responsable à SA tâche, lue de la même façon.
        if (def.code !== KETTE_ABWESENHEIT) {
          delete beobachtet[BEDINGUNG.unterkunft_geprueft];
          delete beobachtet[BEDINGUNG.kunde_entschieden];
          for (const s of def.schritte) if (s.zugewiesen && s.bedingungCode) beobachtet[s.bedingungCode] = fertig(s.code);
        }
      }
    } catch (e) { console.warn("[kette] Aufgaben nicht gelesen", e); }
    const abschluss = dossierAbschluss(def, k, { beobachtet });
    return {
      abschluss, beobachtet,
      zaehler: ketteZaehler(k),
      // ④ LE REMPLAÇANT INSCRIT MAIS NON CONFIRMÉ RESTE VISIBLE COMME TEL.
      sichtbarkeit: def.code !== KETTE_ABWESENHEIT ? null : ersatzSichtbarkeit({
        imPlan: (schrittStand(k, "plan_ersetzen") || {}).stand === "erledigt" ? true
          : (schrittStand(k, "plan_ersetzen") ? false : null),
        bestaetigungsStand: bestaetigung ? bestaetigung.stand : null,
      }),
      kette: { ...k, stand: ketteStand(k), zaehler: ketteZaehler(k) },
    };
  },
};

export const _kettenRepositoryRoh = _kettenRoh;

/** La porte, dans la file d'écriture de SA clé, avec la garde de son domaine.
 *  `liste`, `holen`, `vorschau` et `dossierStand` sont des LECTURES : le droit
 *  de regarder vit dans les vues (DISPO_ALLOW), jamais dans la matrice
 *  d'écriture — un refus posé ici viderait des écrans entiers. */
export const kettenRepository = seriellesRepository(KETTEN_KEY, _kettenRoh, {
  nurLesen: ["liste", "listeMitBedingungen", "holen", "vorschau", "dossierStand"],
  wache: torWache("kette"),
});

// SMART CH8 · 12.11.2026 — les chaînes qu'une échéance propose
// (docs/PLAN-SMART-1112.md CH8). Import EN FIN de fichier (hissé) : les lignes
// au-dessus ne bougent pas.
import { ERNEUERUNG_KETTEN, ERNEUERUNG_AUFGABEN_KETTEN, kontextOhneMedizin, gleichesDossier } from "./erneuerung.js";

// ============================================================
//  PLAN SMART 12.11 · CH10 — L'ÉTAPE QU'UNE LEÇON EXIGE (V5 §3 : « les Ketten
//  ajoutent une étape si une leçon l'exige »). Code neuf en FIN de fichier :
//  ce fichier est cité par numéro de ligne.
//
//  L'hôte (Akte, sous AUS smart.erfahrung_verbunden) pose dans le CONTEXTE de
//  la fin de chantier `lektionSchritte` (modules/erfahrung/verbundenLehren.js).
//  Ici, seules les étapes de leçon NOMMÉES passent (`lektion_beachten_<ln|
//  unterkunft|material>`), et chacune reprend la forme fixe d'une tâche
//  réversible chez le responsable du domaine : un contexte stocké ne peut rien
//  ajouter d'autre. Sans elles : la définition d'hier, LA MÊME instance.
// ============================================================
const LEKTION_CODE = /^lektion_beachten_(ln|unterkunft|material)$/;
function lektionTraeger(b) { return b === "ln" ? "lnb" : b; }
function mitLektionSchritten(def, kontext) {
  if (!def || def.code !== KETTE_BAUSTELLENENDE) return def;
  const roh = kontext && Array.isArray(kontext.lektionSchritte) ? kontext.lektionSchritte : [];
  const gesehen = new Set(def.schritte.map((s) => s.code));
  const extra = [];
  for (const r of roh) {
    const m = LEKTION_CODE.exec(txt(r && r.code));
    if (!m || gesehen.has(m[0])) continue;
    gesehen.add(m[0]);
    extra.push({ nr: def.schritte.length + extra.length + 1, code: m[0], label: "kette.schritt.lektion_beachten",
      wirkung: "kette.wirkung.lektion_beachten", tor: "todoRepository.todoSpeichern", zielTor: "Erfahrung",
      bereich: "koordination", umkehrbar: true, zugewiesen: true, traeger: lektionTraeger(m[1]),
      vorbedingungen: [], bedingungCode: "lektion_beachtet_" + m[1] });
  }
  if (!extra.length) return def;
  try { return ketteDefinition({ code: def.code, label: def.label, schritte: [...def.schritte, ...extra] }); } catch { return def; }
}
/** Le titre de la tâche : l'action de la leçon, telle que le contexte la porte. */
function lektionTitel(kette, code) {
  const r = ((kette && kette.kontext && kette.kontext.lektionSchritte) || []).find((x) => x && txt(x.code) === code);
  return txt(r && r.aufgabe) || "Lektion der Baustelle beachten";
}
/** Les trois exécutants : chacun pose UNE tâche, comme les cinq autres étapes. */
function lektionAusfuehrer() {
  return Object.fromEntries(["ln", "unterkunft", "material"].map((b) => ["lektion_beachten_" + b, (kette, opt) =>
    aufgabeFuer(kette, "lektion_beachten_" + b, { ...opt, besitzerRolle: lektionTraeger(b), titel: lektionTitel(kette, "lektion_beachten_" + b) })]));
} export const JA_AN_ERSATZ_SCHALTER = "ketten.ja_an_ersatz"; function jaAnErsatzAn() { try { return schalterAn(JA_AN_ERSATZ_SCHALTER); } catch { return false; } }   // FAUTE-A2-partiels-13 (OUI M1 …zgkh) : interrupteur read_from["ketten.ja_an_ersatz"], fiche docs/schalter/ketten-ja-an-ersatz.md

// G2 · 25.11.2026 (Tagesbericht, clé tagesbericht:ablauf) — le code générique `funktion_folge` (chaînes de
// fonctions). Import EN FIN de fichier (hissé) : les lignes au-dessus ne bougent pas. Clé AUS : chacune de ces
// fonctions rend null / n'est jamais appelée → les chaînes d'hier au bit près (banc ablauf-kette.test.js).
import { folgeDefinition, folgeAufgabenKette, folgeAusfuehren, folgeVorgaengerLesen } from "../../modules/tagesbericht/ablaufKette.js";

// ============================================================
//  L1 · 30.11.2026 (audit des circuits, C03-ERSATZ) — LA DEMANDE DE CONFIRMATION
//  AU REMPLAÇANT, ET CE QU'IL PEUT EN FAIRE.
//
//  ① LA CLOCHE N'AVAIT PAS DE CIBLE. `fuehreBestaetigung` posait « Ersatzschicht —
//     bitte bestätigen » (typ `schicht_bestaetigung`) sans `ziel` : chez le
//     Mitarbeiter, le clic n'ouvrait rien. Elle porte désormais la Schicht
//     (onglet plan, semaine, bloc, jour) — la forme des cloches de Schicht de la
//     maison (`schichtZuweisungNotif`). Correctif pur, sans interrupteur.
//  ② LA DEMANDE PARTAIT AVANT QUE LE REMPLAÇANT PUISSE VOIR LA CASE. Sous
//     `ma:schichten_nur_versendet` (AN en prod), une case posée APRÈS l'envoi de
//     la semaine est invisible au Mitarbeiter jusqu'au prochain « Plan senden »
//     (ordre de la propriétaire du 06.11, « aucune exception » ; `zellUrteil`,
//     planSenden.js). L'étape 1 de la chaîne POSE justement la case : l'étape 2
//     demandait donc de confirmer une Schicht que l'homme ne voyait pas. Sous
//     `read_from["ketten:bestaetigung_nach_senden_1130"] = "an"`, l'étape 2 attend
//     la précondition `ersatz_plan_gesendet` : la case du remplaçant est visible
//     et confirmable pour lui (`zelleBestaetigbar`, le juge de son écran). AUS (défaut) : la définition d'hier,
//     au bit près. La logique d'envoi n'est pas touchée : la chaîne la LIT.
// ============================================================
export const SENDE_PFLICHT_SCHALTER = "ketten:bestaetigung_nach_senden_1130";
function sendePflichtAn() { try { return schalterAn(SENDE_PFLICHT_SCHALTER) === true; } catch { return false; } }

/** ① La cible de la cloche du remplaçant : la Schicht, ou rien quand le contexte ne la nomme pas. */
function ersatzZiel(ktx, kette = null) {
  const k = ktx || {};
  if (!txt(k.weekTag) || k.block == null || k.tag == null) return {};
  return { ziel: { tab: "plan", weekTag: txt(k.weekTag), block: Number(k.block), tag: Number(k.tag), ...ketteImZiel(kette) } };
}

/** ② La définition, avec `ersatz_plan_gesendet` devant l'étape 2 de l'absence — sous AN seulement. */
function mitSendePflicht(def) {
  if (!def || def.code !== KETTE_ABWESENHEIT || !sendePflichtAn()) return def;
  try {
    return ketteDefinition({ code: def.code, label: def.label, schritte: def.schritte.map((s) => (s.code === "bestaetigung_anfordern"
      && !(s.vorbedingungen || []).includes("ersatz_plan_gesendet") ? { ...s, vorbedingungen: [...(s.vorbedingungen || []), "ersatz_plan_gesendet"] } : s)) });
  } catch { return def; }
}

/** ② La case du remplaçant est-elle visible ET confirmable POUR LUI (le juge de son écran, `zelleBestaetigbar`) ?
 *  `null` = non lu (semaine absente) : bloque avec son nom. */
async function ersatzSiehtSchicht(ktx, woche) {
  const k = ktx || {};
  if (!woche || !Array.isArray(woche.blocks) || !txt(k.ersatz)) return null;
  const block = woche.blocks[Number(k.block)];
  if (!block) return null;
  try {
    const { zelleBestaetigbar } = await import("../../modules/einsatzsteuerung/planSenden.js");
    const waState = (await sGet("state:wa", null)) || {};
    return zelleBestaetigbar({ week: woche, block, d: Number(k.tag), zellName: txt(k.ersatz), waState,
      bi: Number(k.block), pi: k.pi == null ? null : Number(k.pi) }) === true;
  } catch (e) { console.warn("[kette] Sichtbarkeit des Ersatzes nicht gelesen", e); return null; }
}

// Z1 · fix 4 (13.12.2026) — « une seule main » (zwilling:alle_sinne_1213) : import EN FIN de fichier (hissé).
import { mitBedingungen } from "./bedingungenLesen1224.js"; import { eineHandLesen, eineHandMessen } from "./eineHand.js"; const KUNDE_NICHT_NOETIG = "nicht_noetig";   // A1 24.12 : la personne a répondu « Nein » ; aucune tâche posée, la question est tranchée
// SMART · KETTE 26.12 (clé smart:kette_klar_1226) : la cloche de qui reçoit une étape ; et la lecture des tâches, `null` quand elle est tombée.
import { ketteAufgabeMelden, ketteImZiel, ketteJaRaeumen } from "./ketteGlocken1226.js";
async function aufgabenLesen() { const { todoRepository } = await import("../../modules/todo/repository.js"), u = await todoRepository.uebersicht(); return u && Array.isArray(u.todos) && !u.leseFehler ? u.todos : null; }
