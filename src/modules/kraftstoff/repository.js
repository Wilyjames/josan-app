// ============================================================
//  Repository Kraftstoff — point de passage unique des Anfragen
//  du Mitarbeiter (PLAN-V2 §2.3 / §7 P3, cahier §1/§15).
//
//  Interface : uebersicht(maId) / einreichen(anfrage) /
//              belegEinreichen({...}) / fahrzeuge()
//
//  Backends :
//    'kv'     → sidecar state:fuelreq — le tableau Kraftstoff v1
//               (state:fuelwk) n'est JAMAIS touché ici : la vue
//               Dispo historique continue de fonctionner telle
//               quelle, les nouveautés v2 vivent À CÔTÉ.
//               Fuhrpark : state:fuhrpark (sidecar, embryon P3).
//    'tables' → RPCs P3 (kraftstoff_anfrage_einreichen,
//               tankbeleg_einreichen) appelées EN PLUS du sidecar
//               KV : le KV reste le modèle de lecture tant que le
//               mapping schicht_id ↔ Einsatz v1 n'est pas câblé.
//  Mode DÉMO : backend 'kv' sur la mémoire (sGet/sSet gèrent MEM) —
//  le banc de recette exerce EXACTEMENT le code de prod, seedé par
//  seedeDemoKraftstoff() : 3 Anfragen (eingereicht / angenommen /
//  abgelehnt), 1 transaction au Beleg manquant, saldo −12,40 €.
// ============================================================
import { sGet, sSet, DEMO, MEM, dualSchreiben, seriellesRepository, aufSchreiben, kuerzlichGeschrieben, sDateiMeta } from "../../lib/storage.js"; import { zuFehler } from "../../lib/monatUngelesen1224.js"; import { einreichDoppel, doppelSperrText } from "./doppelbeleg.js"; import { getFile } from "../../lib/files.js"; import { sha256VonDatenUrl } from "../../lib/dokument/empreinte.js"; import { darfDoppelbelegFreigeben, ksBadgeAn } from "./logic.js"; import { doppelServerBefund } from "./doppelServer.js"; import { alsTeilGelesen } from "./schreibZeile.js";   // N1 (13.12)   /* Z1 N3 (13.12) : + ksBadgeAn (fix:ks_glocken_badge_1213) */
import { torWache } from "../../lib/torwache.js"; import { tagAbsageAn, tagAbsageFehler, abgesagtSchreiben, fahrtenAbgesagtDer, absageText } from "./tagAbsage.js";   // T45.2 : le refus d'un jour, avec son motif (AUS kraftstoff:tag_absage_grund_1119)
import { logEreignis } from "../../lib/verlauf.js"; import { schichtNeuFehler, schichtBelegtDurch, korrekturAn, korrigierbar, korrekturAnwenden, KORREKTUR_AUS_TEXT, KORREKTUR_ZU_SPAET_TEXT, SCHICHT_BELEGT_TEXT } from "./anfrageKorrektur.js"; // HOTFIX TANK 13.11 (B)(C), interrupteur kraftstoff:anfrage_korrektur, AUS = aujourd'hui
import { backendFuer, readFromKarte } from "../../data/backendFlag.js"; import { wochenArchivAn, archivierenFehler, archivEintraege, archivAusMagazin } from "./wochenArchiv.js"; import { chatZuruecknehmenAn, darfChatZuruecknehmen, chatZuruecknehmenKnopfAn, chatGlockeNachZuruecknehmen, chatZuruecknehmenGehalten } from "./chatZuruecknehmen.js"; // M2.reste-non-fait 12.11 : Wortlaut 523 ① (dossier KW par MA), collé — aucune ligne ne bouge
import { queryClient } from "../../data/queryClient.js"; import { geldZuordnungAutopilot } from "./geldAutopilotLauf1214.js";
import { packWeek } from "../../lib/woche.js";
import { clean, euro, zahlAusDe } from "../../lib/format.js";
import { heuteMonat, berlinTag } from "../../lib/dates.js";
import { demoPreviewDataUrl } from "../../lib/files.js";
import { notificationsRepository } from "../notifications/repository.js"; import { glockeErledigtRaeumtAn, glockeIdWennAn } from "../notifications/erledigtRaeumt.js";   /* n°1061-a */ import { glockenErledigt } from "../notifications/erledigtSieben1223.js"; const verlustGlockenWeg = (verluste, transaktionId) => glockenErledigt((verluste || []).filter((v) => v && v.transaktionId === transaktionId).map((v) => "ks-belegverlust:" + v.id));   /* A5 (23.12, clé) : le Beleg est là, ou la perte est de nouveau reconnue */
// 04.09.2026 — LA RÉVISION D'UNE DÉCISION TRANCHÉE (audit ENTSCHEIDUNGEN-OHNE-
// RUECKWEG, § « 1. KRAFTSTOFF — le module le plus fermé »). Trois portes de
// retour s'ouvrent plus bas ; toutes trois demandent la MÊME chose que le
// modèle de la maison (`abschluss/repository.js#oeffnen`) : un rôle habilité,
// un motif, une ligne de Verlauf avant/après, la cloche au demandeur — et le
// refus quand le mois de paie est clos. Les deux imports ci-dessous sont ce
// qui manquait au module : `darfSchreiben` (la matrice, jamais une liste
// recopiée) et `istGeschlossen` (le verrou du mois, que ce module n'avait
// JAMAIS consulté — audit, ligne « Aucune écriture de ce module … »).
import { darfSchreiben } from "../../lib/roles.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { fuhrparkRepository, seedeDemoFuhrpark, FUHRPARK_KEY } from "../fuhrpark/repository.js";
// DÉCISION n°11 DE PROPRIETAIRE (05.09.2026, ENTSCHEIDUNGEN-26) — la porte refuse
// une demande de carburant qui cite un véhicule sans TÜV valable. La règle vit
// dans le Fuhrpark (c'est le droit de rouler du VÉHICULE, et l'homme doit lire
// le même mot aux trois portes) ; ici on la POSE sur la porte. Aucun cycle
// neuf : ce module importe déjà `fuhrpark/repository.js`, qui importe déjà
// `fuhrpark/logic.js`.
import { tuevAnfrageSperre, tuevAnfrageSperrText } from "../fuhrpark/logic.js"; import { stellvertretendAnwenden } from "./stellvertretendAnwenden.js";   // B4 (29.11) : le calcul de l'ersetzen/entfernen stellvertretend (porte kraftstoffStellvertretend, fin de fichier)
import { schichtBereitsFreigegeben, fahrtenDerAnfrage, fahrtenEinreichenFehler, fahrtenFreigabeFehler, fahrtenFreigegebenDer, fahrtenText, DOPPEL_FREIGABE_FEHLER, anfrageZeitpunkt, rund2, belegDifferenz, saldoAus, baustellenkaesten, ocrLuecken, darfFehlendesGeldBuchen, korrekturBrauchtHand, freigabeStand, freigabeZielFehler, freigabeZieleAusserhalb, rueckforderungBetrag, belegBasis, zuordnungMitStatus, istGenehmigt, betragDerAnfrage } from "./logic.js"; import { sSeriell } from "../../lib/storage.js"; import { vollVerrechnet, VOLL_VERRECHNET_HINWEIS } from "./k3Hinweise.js"; import { AUSNAHME_STATUS, AUSNAHME_AUS_TEXT, AUSNAHME_ERLEDIGT_TEXT, ausnahmeAn, ausnahmeBasis, ausnahmeEintrag, ausnahmeGrundFehler, ausnahmeNachAbschluss, ausnahmeSetzen, ausnahmeGlockenZeugen, ausnahmeGlockeZiel } from "./rueckzahlungAusnahme.js"; import { ausnahmeZuruecknehmenRoh } from "./ausnahmeZuruecknehmen.js"; // KS-08 · 10-K4 · 27.10.2026 (audit, défaut 8) : la carte des attributions s'écrit dans SA file (`zuordnungAendern`, fin de fichier)
import { freigabeZurueckRechnen, freigabeZurueckSperre } from "./freigabeZurueck1225.js"; import { belegverlustPruefung } from "./plausibilitaet.js"; import { rechtOderStandard } from "../../lib/rechteSpeicher.js"; import { SCHULD_STATT_ZAHLUNG_TEXT, freigabeSperrText, WIEDER_OEFFNEN_SCHULD_TEXT, AUSNAHME_NICHTS_OFFEN_TEXT, ablehnenSperrText } from "./geldSperren1224.js"; import { lohnzeileZurueckSperre, lohnzeileNeuSperre, lohnSperrFehler } from "./lohnFreigabeStand1224.js"; import { zuVielGlocke, zuVielListe, abzugErstattenRoh } from "./abzugZuViel1224.js"; import { erstattetSumme, erstattungenIm } from "./erstattung1224.js"; import { teilAn, teilAnfordern, teilFelder, teilForderung, teilOffenerBetrag } from "./teilRueckforderung1224.js";
import { verbuchtVon, belegAblehnenAn, darfAblehnen, ablehnbar, ablehnungFehler, lohnSperre, ablehnungAnwenden, ablehnungErbe, ablehnungProtokollieren, meldungText as ablehnungMeldungText, kommentarSatz } from "./belegAblehnen.js"; import { ersetzenAnwenden, belegTeilannahmeAn, teilannehmbar, teilannahmeFehler, teilannahmeAnwenden, teilannahmeProtokollieren, teilMeldungText, teilOffen } from "./belegTeilannahme.js";   // M3 28.11 : « Beleg ablehnen », clé kraftstoff:beleg_ablehnen (AUS = rien ne change) · ersetzenAnwenden : clé kraftstoff:beleg_teilannahme_1128 (AUS)
// Clauses 416 et 419 : la porte du motif hors planning (liste fermee, Sonstiges
// avec un mot) et le seuil de l alerte de la semaine.
import { motivFehler, VERBRAUCH_SCHWELLE_STANDARD } from "./verbrauchSchaetzung.js"; import { motivPflichtFehler } from "./motivPflicht.js"; import { begruendungFehler, begruendungEintrag, klasseFehler } from "./wochenPrognose.js"; import { WEG_TOLERANZ_STANDARD } from "./wegToleranz.js"; // Weg-Toleranz (ordre du 24.10) : collé, aucune ligne ne bouge
// DÉCISION n°245 : le §6 que ce fichier cite déjà (« bloquer une demande
// invalide MÊME SI L'UI EST CONTOURNÉE ») ne couvrait que l'identité du MA.
// Il couvre désormais aussi la Schicht. Motif complet : data/schichtTor.js.
import { schichtLage, SCHICHT_FINDET_NICHT_STATT } from "../../data/schichtTor.js";
import { wochenStatus } from "../bestaetigung/logic.js";
import { CONF_KEY, CONF2_KEY } from "../bestaetigung/repository.js"; import { textTag } from "../../lib/datumKlartext1121.js";   // n°211 (clé AUS)

/** Les dernières clefs d'envoi d'une relance retenues sur le Beleg (rejeux tardifs). */
const ERINNERUNG_RUF_MAX = 20;
export const FUELREQ_KEY = "state:fuelreq";    // sidecar v2 (jamais state:fuelwk)
// Même clé que le LN-Management (state:tankbelegzuordnung). Déclarée ici et
// pas importée : managementRepository importe déjà ce module — un import
// croisé créerait un cycle.
const TANKBELEG_ZUORDNUNG_KEY = "state:tankbelegzuordnung";
// Sidecar PARTAGÉ Tankbeleg → Baustellenkasten (défini aussi côté LN-Management —
// littéral pour garder le module kraftstoff découplé du module ln). Wortlaut 18.07.
const TB_ZUORDNUNG_KEY = "state:tankbelegzuordnung";
export { FUHRPARK_KEY };                       // Fuhrpark (module fuhrpark, P3)

export function kraftstoffBackend() {
  if (DEMO) return "kv"; // démo = adapter kv sur la mémoire (recette réelle)
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return backendFuer("kraftstoff"); // levier d'équipe (System-Health)
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "kf-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

/** 03.09.2026 — K-1726. La première station lue par l'OCR (Bloc 16,
 *  `ocrTickets[].station`), ou "". C'est un VORSCHLAG, au même rang que
 *  `ocrBetrag` : il ne décide rien, il donne au Datencenter la PARTIE sans
 *  laquelle le niveau ③ des doublons ne peut pas rapprocher deux dépôts du
 *  même ticket. Un multi-ticket rend la première : le Beleg est UNE pièce. */
const erstStation = (tickets) => {
  for (const t of Array.isArray(tickets) ? tickets : []) {
    const s = clean(t && (t.station || t.tankstelle));
    if (s) return s;
  }
  return "";
};

import { ALS_LISTE as alsListeRein, norm as fuelreqNorm, rueckzahlungAmVon, rueckzahlungStatusVon, leitstandAus, verbrauchRegelnAus } from "./fuelreqRein.js";   // T40 e5 (M3.t40e5, OUI M4 …zv0x) : les normaliseurs purs de state:fuelreq, partagés avec l'edge ks-schaetz-waechter
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
// 03.09.2026 · R15/A7 — UN MAGASIN ABÎMÉ FAISAIT EXPLOSER TOUTES LES PORTES.
// L'étalement `{...LEER, ...(s||{})}` ne remplaçait une collection que si elle
// était ABSENTE : un `state:fuelreq` dont `transaktionen` n'est pas un tableau
// (écriture interrompue, forme ancienne, valeur venue d'ailleurs) traversait la
// normalisation et faisait lever `.map is not a function` à `uebersicht`,
// `leitstand`, `einreichen` — l'écran du Mitarbeiter tombait en blanc au lieu
// de montrer une liste vide. La panne doit se LIRE, pas exploser.
const ALS_LISTE = (x) => alsListeRein(x);   // T40 e5 : le corps est dans fuelreqRein.js ; le nom local reste (relevé LAUF 4)
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
const norm = (s) => {   // T40 e5 : le corps est dans fuelreqRein.js ; le nom local reste (le relevé LAUF 4 suit les écrivains par lui)
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
  return fuelreqNorm(s);
};   let fuelreqLesung = null; try { aufSchreiben(() => { fuelreqLesung = null; }); } catch { /* doublure de banc sans bus d'écritures */ } const seitherGeschrieben = (ab) => { try { return kuerzlichGeschrieben(FUELREQ_KEY, Date.now() - ab + 1); } catch { return true; } }; const fuelreqGeteilt = (lesen) => { const l = fuelreqLesung; if (l && !seitherGeschrieben(l.ab)) return l.p; const e = fuelreqLesung = { ab: Date.now(), p: null }; e.p = lesen(); const fertig = () => { if (fuelreqLesung === e) fuelreqLesung = null; }; Promise.resolve(e.p).then(fertig, fertig); return e.p; };   // K4-PERF-KRAFTSTOFF (30.10.2026) : les LECTURES PURES lancées dans le même tour (le Leitstand ouvre leitstand + verbrauchRegeln + doppelVersuche ensemble) partagent UNE lecture de state:fuelreq au lieu de trois — seulement TANT QU'ELLE EST EN VOL : rendue, elle est oubliée, et toute écriture de CE poste l'oublie aussi : achevée (`aufSchreiben`) ou seulement COMMENCÉE depuis son départ (`kuerzlichGeschrieben`) — la réponse d'une lecture partie avant l'écriture porte l'état d'avant (30.10, K4-ROT : une lecture gardée jusqu'au tour suivant rendait l'état d'AVANT l'écriture) ; les écritures lisent toujours par `sGet`

// ------------------------------------------------------------
//  COUPURE SUR SALAIRE (Wortlaut 25.07, point 24)
//
//  « le montant de differenz peu etre zurucksezbar lorsquon coupe ca sur le
//    salaire … le montant abweichung doit pouvoir remonter dans le lohn de la
//    personne .. si c est confirmer comme Coupure par le lohn manager le
//    montant e zurucksztezen »
//
//  La dette carburant naît d'un Tankbeleg inférieur au montant versé
//  (bewegung négative, grund 'tankbeleg_differenz'). Elle avait jusqu'ici UNE
//  seule sortie : l'Aufrechnung sur la demande suivante. Si le Mitarbeiter ne
//  redemandait plus de carburant, elle restait ouverte indéfiniment.
//
//  Deuxième sortie, celle-ci : le Kraftstoff-Manager PROPOSE la coupure, elle
//  remonte dans la paie du mois, et c'est le LOHN-MANAGER qui tranche. Sa
//  confirmation — et elle seule — écrit la bewegung compensatoire : le compte
//  revient à zéro. Personne d'autre ne peut solder une dette d'argent.
// ------------------------------------------------------------
export const LOHNABZUG_STATUS = ["vorgeschlagen", "bestaetigt", "abgelehnt"];

/** Mois de paie « AAAA-MM » — celui d'aujourd'hui par défaut. */
const monatKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

/** Le mois de paie SUIVANT — « 2026-09 » → « 2026-10 », « 2026-12 » →
 *  « 2027-01 ». Rend "" si on ne lui donne pas un mois : un refus n'invente
 *  jamais une destination qu'il ne sait pas nommer. (S52, 05.09.2026) */
export const folgeMonat = (monat) => {
  const m = String(monat || "");
  if (!/^\d{4}-\d{2}$/.test(m)) return "";
  const j = +m.slice(0, 4), n = +m.slice(5, 7);
  if (!(n >= 1 && n <= 12)) return "";
  return n === 12 ? `${j + 1}-01` : `${j}-${String(n + 1).padStart(2, "0")}`;
};

// ------------------------------------------------------------
//  CLASSEMENT AUTOMATIQUE D'UN TANKBELEG APPROUVÉ (Wortlaut 25.07, 31)
//
//  « si un mitarbeiter envoit un tankbeleg ou un leistung Nachweis pour un
//    chantier, il doit entrer le einsatzeitraum et le nom du chantier,
//    Anummer .. et si ses documets sont approuver (tankbeleg par le
//    kraftstop) .. le document par directement etre zugeordnet au baustelle
//    corrrespondant dans le baustellepostfach »
//
//  Le classement se faisait au DÉPÔT, d'après ce que le Mitarbeiter voulait
//  bien déclarer. S'il ne déclarait rien — et sur un chantier, à 6 h du matin,
//  on ne déclare pas grand-chose — le justificatif restait orphelin POUR
//  TOUJOURS : approuvé, payé, et rangé nulle part. Le dossier du chantier
//  était incomplet sans que personne ne le sache.
//
//  L'approbation le range donc elle-même, à partir de la Schicht de sa
//  demande — l'information existait déjà, on ne la demandait simplement à
//  personne. Une attribution DÉJÀ faite (par le Mitarbeiter ou à la main par
//  le LN-Management) n'est jamais écrasée : le plus récent geste humain gagne.
// ------------------------------------------------------------
async function belegAutoZuordnen(beleg, anfrage, akteur) {
  try {
    if (!beleg || !beleg.id) return null;
    const z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    if (z && z[beleg.id]) return null;              // déjà rangé : on ne touche pas
    // `schichtId` = `${weekTag}_${bi}_${tag}` — les deux premiers segments
    // désignent le Baustellenkasten.
    const teile = String((anfrage && anfrage.schichtId) || "").split("_");
    if (teile.length < 2) return null;              // Besondere Fahrt : aucun chantier
    const baustelleKey = `${teile[0]}|${teile[1]}`;
    const baustelle = clean(anfrage.schichtInfo && anfrage.schichtInfo.baustelle) || "";
    const rec = {
      baustelleKey, baustelle,
      note: "Vorschlag aus der Prüfung — bitte freigeben",
      von: akteur || "Kraftstoff", ts: new Date().toISOString(),
      // Wortlaut (34) : la machine PROPOSE, l'homme libère. Tant que
      // `status` n'est pas « freigegeben », cette attribution ne compte
      // dans aucun calcul — elle attend une décision.
      automatisch: true, status: "vorschlag",
    };
    const w = await zuordnungAendern(beleg.id, (alt) => (alt ? undefined : rec)); if (!w.geschrieben) return null; // 27.10.2026 (audit, défaut 8) : « déjà rangé » se juge sur la carte RELUE dans la file de la clé — le geste humain simultané gagne
    try { await geldZuordnungAutopilot({ belegId: beleg.id }); } catch { /* AUTO-GELD C (14.12) : niveau geld ≥ 4 seulement, sinon rien ; jamais un échec de la Prüfung */ } return rec;
  } catch (e) { console.warn("[kraftstoff] Auto-Zuordnung", e); return null; }
}

/** La dette d'un Mitarbeiter, en positif (0 s'il ne doit rien). */
const schuldVon = (bewegungen, maId) => {
  const s = saldoAus((bewegungen || []).filter((b) => b.maId === maId));
  return s < 0 ? rund2(-s) : 0;
};

/** Notification best-effort (miroir des benachrichtige_* serveur) — un échec de cloche ne doit jamais faire échouer l'action métier. */
function quittiert(geschrieben, wert) { if (typeof geschrieben === "function") { try { geschrieben(wert); } catch (e) { console.warn("[kraftstoff] Quittung", e); } } return wert; } async function meldeAlle(liste) { try { await notificationsRepository.sendeAlle(liste); } catch (e) { console.warn("[kraftstoff] notification", e); } }   // 26.10 : le lot, une seule écriture — même contrat best-effort ·R3.4 (Kraftstoff zu langsam) : L'ÉCRITURE a passé — l'écran confirme ici ; cloche et Verlauf suivent sans retenir le bouton
async function melde(n) {   /* NUIT 21.11 (n°188 c) : Schalter neuf KS_ANFRAGE_GLOCKE_WEG_SCHALTER, Standard AUS (= hier) — la cloche « Neue Kraftstoff-Anfrage » (ks-anfrage:<id>) part quand le Manager tranche (annehmen / ablehnen), en tâche de fond ; fiche docs/schalter/kraftstoff-anfrage-glocke-weg-1121.md */
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[kraftstoff] notification", e); }
} async function zuVielMelden(maId, delta) { const g = delta > 0 && maId ? zuVielGlocke(await fuelreqSicht(), maId) : null; if (g) await melde(g); }   // 24.12.2026 : Beleg nach dem Lohnabzug korrigiert → der Lohn erfährt es (abzugZuViel1224.js), gebucht wird nichts

// ------------------------------------------------------------
//  04.09.2026 — L'OUTILLAGE COMMUN DES TROIS PORTES DE RETOUR.
//
//  · le DROIT se lit dans la matrice (`SCHREIB_BEREICHE`), jamais dans une
//    liste recopiée ici : le domaine `kraftstoff` est déjà celui qui décide
//    des Anfragen (master/chefin/kraftstoff par défaut, réglable au tableau
//    des droits). Réviser une décision de carburant est un acte de carburant.
//  · le MOIS : la retenue et la Freigabe s'imputent à un mois de paie. Le
//    module n'avait AUCUN appel à `istGeschlossen` (audit) — un mois clos se
//    laissait donc corriger dans le dos de la Lohnbuchhaltung. Les trois
//    portes neuves le demandent ; les portes anciennes restent à câbler
//    (nommé dans le rendu de la ronde).
//  · le DOUTE ne refuse jamais : un magasin illisible ou une date inconnue ne
//    se transforment pas en interdit (même règle que
//    `durchfuehrung/repository.js#korrekturKontext`).
// ------------------------------------------------------------
function revisionRechtFehler(rolle, schreibRechte) {
  return darfSchreiben("kraftstoff", rolle, schreibRechte) ? null
    : "Nur der Kraftstoff-Manager darf eine Entscheidung zurücknehmen";
}

// ============================================================
//  05.09.2026 · S71 — LE DROIT RETIRÉ NE MORDAIT PAS LA PORTE QUI LIBÈRE.
//
//  Le récit : 06 h 20, la Geschäftsführung retire à Ercan le droit d'écriture
//  `kraftstoff` (audit en cours) ; 06 h 21, Ercan — session ouverte, écran
//  intact — tente de porter le montant à 36,00 €. « Refus sur la session
//  vivante, pas au prochain rechargement. »
//
//  Ce que le module faisait déjà : les portes de RETOUR
//  (`freigabeKorrigieren`, `anfrageWiederOeffnen`, …) demandent le droit
//  depuis la ronde du 04.09. Ce qu'il ne faisait PAS : les DEUX portes qui
//  décident en PREMIER — `annehmen` (elle libère l'argent, fabrique la
//  transaction, l'Aufrechnung et la dette au compte) et `ablehnen` (elle
//  ferme la demande d'un homme) — ne regardaient AUCUN droit. Même asymétrie
//  que le mois clos réparée quinze lignes plus bas : on ne pouvait plus
//  CORRIGER sans droit, mais on pouvait encore LIBÉRER de l'argent neuf.
//
//  Et l'écran ne remplaçait rien : `LeitstandAnfragen` lisait
//  `darfSchreiben("kraftstoff", drole)` SANS la surcharge de la maison — le
//  tableau SCHREIBRECHTE des Stammdaten était donc ignoré des DEUX côtés,
//  écran et magasin. Le retrait mordait dans les Stammdaten, et nulle part
//  ailleurs.
//
//  LE DOUTE NE REFUSE JAMAIS (même règle que `monatsTor`) : un appel SANS
//  rôle — machine, rejeu d'outbox, banc ancien, semis — passe comme avant.
//  Ce qui est refusé, c'est un rôle NOMMÉ à qui la maison a retiré le domaine.
// ============================================================
export const PRUEFUNG_BETRAG_VERDECKT_TEXT = "Beträge sind in dieser Sitzung verdeckt — eine Korrektur des Betrags macht der Kraftstoff-Manager"; function entscheidungsRechtFehler(rolle, schreibRechte) {   // PRUEFUNG_BETRAG_VERDECKT_TEXT : 28.11.2026 · M3 audit KV (belegPruefen)
  if (rolle == null || String(rolle).trim() === "") return null;
  return darfSchreiben("kraftstoff", rolle, schreibRechte) ? null
    : "Kein Schreibrecht „Kraftstoff“ — die Freigabe wurde entzogen";
}

/** Le domaine de la PAIE : c'est elle qui a tranché la retenue, c'est elle
 *  (ou plus haut) qui la reprend — master / chefin / Lohnbuchhaltung. */
function lohnRevisionRechtFehler(rolle, schreibRechte) {
  return darfSchreiben("abschluss", rolle, schreibRechte) ? null
    : "Nur die Lohnbuchhaltung darf einen bestätigten Lohnabzug stornieren";
}

// ------------------------------------------------------------
//  17.09.2026 — LE VERROU DU MOIS CLOS NE MORDAIT SUR AUCUNE SCHICHT.
//
//  `schichtInfo.datum` n'est PAS de l'ISO. Il est écrit AU DÉPÔT par
//  `dateLabel(s.datum)` (KraftstoffAnfrage.jsx), qui rend « 07.10.26 » : un
//  libellé d'écran, figé dans l'instantané de la Schicht. La coupe à sept
//  caractères donnait « 07.10.2 », le test ISO échouait, `monatDerAnfrage`
//  rendait la chaîne vide — et `monatsTor` sortait à sa première ligne
//  (« date inconnue : pas un interdit »), sans jamais interroger la clôture.
//  Conséquence : annehmen, ablehnen, anfrageWiederOeffnen, freigabeKorrigieren,
//  belegPruefen et pruefungWiederOeffnen n'avaient AUCUN verrou de mois dès
//  que la demande tenait à une Schicht. Le verrou ne mordait que sur une
//  Besonderheit, qui n'a pas de `schichtInfo` et retombe sur `createdAt`.
//  La fiche d'Abbildung de `annehmen` exige pourtant le contraire, mot pour
//  mot : « Le mois de paie DE LA SCHICHT ne doit pas être clos ».
//
//  Pourquoi la lecture du libellé est sans ambiguïté : les six locales de la
//  maison (de-DE, fr-FR, en-GB, tr-TR, pl-PL, ro-RO) écrivent TOUTES le jour
//  en premier — aucune n'est en mois-jour. Ce qui ne se lit pas retombe sur
//  le dépôt, comme avant : le doute ne fabrique pas un mois.
// ------------------------------------------------------------
function monatAus(roh) {
  const s = String(roh || "");
  // ------------------------------------------------------------
  //  BUGS-947 S152-7 / S152-4 — UN `createdAt` EST UN INSTANT, PAS UN JOUR.
  //
  //  La coupe a sept caracteres d un ISO rend le mois DE UTC. Un depot du
  //  30.09.2026 a 22:30 UTC a eu lieu le 1er octobre a Berlin (00:30), et
  //  `monatAus` rendait 2026-09 : la porte interrogeait la cloture de
  //  SEPTEMBRE pour une piece d OCTOBRE. L ecart ne dure que deux heures
  //  par mois (une en hiver), mais il tombe exactement sur la nuit ou l on
  //  arrete un mois — le pire moment possible.
  //
  //  Un jour ECRIT EN CLAIR (« 2026-10-05 », « 07.10.26 ») n est pas un
  //  instant : il n a pas de fuseau, et il ne se deplace pas. Seule la forme
  //  qui porte une HEURE est relue a Berlin. L etalon n°252 : l entreprise
  //  decide, pas le navigateur — et le fuseau est NOMME, jamais ambiant.
  // ------------------------------------------------------------
  if (/^\d{4}-\d{2}-\d{2}[T ]/.test(s)) {
    const tag = berlinTag(s);
    if (tag) return tag.slice(0, 7);
  }
  if (/^\d{4}-\d{2}/.test(s)) return s.slice(0, 7);
  // L'année à QUATRE chiffres d'abord : l'alternance inverse mordait « 20 »
  // dans « 2026 » et rendait l'an 2020 pour une pièce d'octobre 2026.
  const m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)/);
  if (!m) return "";
  const monat = +m[2];
  if (!(monat >= 1 && monat <= 12)) return "";
  const jahr = m[3].length === 2 ? 2000 + +m[3] : +m[3];
  return `${jahr}-${String(monat).padStart(2, "0")}`;
}

/** Le mois de paie d'une Anfrage : celui de sa Schicht, sinon celui du dépôt. */
function monatDerAnfrage(a) {
  return monatAus(a && a.schichtInfo && a.schichtInfo.datum) || monatAus(anfrageZeitpunkt(a)) || monatAus(a && a.createdAt);   // R3.4 K2 : aussi l'id de la Schicht (un `datum` d'écran en « 11/03/26 » ne se lisait pas)
}


/** Le verrou du mois clos — il REFUSE, et il dit lequel.
 *
 *  05.09.2026 · S52 — ET IL DIT AUSSI PAR OÙ PASSER. Le scénario joue le
 *  bord ① : « Krug tente une troisième retenue sur 09/2026 : refus, mois
 *  clos, AVEC LA PROPOSITION DE LA PORTER EN 10/2026. Elle le fait ; la
 *  ligne naît en octobre, jamais en septembre. » Le refus ne connaissait
 *  qu'une sortie — rouvrir un mois arrêté — c'est-à-dire défaire une
 *  clôture pour une retenue qui pouvait parfaitement attendre le mois
 *  suivant. La seconde sortie est maintenant NOMMÉE dans le refus.
 *
 *  `ausweg` est OPTIONNEL et le texte d'origine ne bouge pas : les six
 *  autres portes de ce module (Rückgabe, Storno, Beleg…) n'ont pas de mois
 *  suivant où se poser, et gardent mot pour mot le refus qu'elles avaient. */
async function monatsTor(monat, ausweg) {
  if (!/^\d{4}-\d{2}$/.test(String(monat || ""))) return; // date inconnue : pas un interdit
  let zu;
  try { zu = await abschlussRepository.istGeschlossen(monat); }
  catch { return; } // magasin illisible : on ne fabrique pas un refus
  if (zu) throw zuFehler(`Monat ${monat} ist abgeschlossen — zuerst den Monat wieder öffnen`
    + (ausweg ? ` oder ${ausweg}` : ""));
}

// Montants überwacht (§15 / §3.3) : GF (Chefin), TEAMLEITER & Statistiker sont
// informés de chaque Freigabe — routage strict, jamais de diffusion générale.
//
// n°53 : la liste est EXPORTÉE. « Qui est prévenu » est une règle métier ;
// enfouie dans une boucle, elle échappe à toute vérification — c'est
// précisément ce qui a laissé deux profils sans cloche.
//
// ============================================================
//  12.08 · DÉFAUT n°109 — LA LISTE EXPORTÉE QUE PERSONNE N'A RELUE.
//
//  Le Wortlaut §1 nomme TROIS surveillants, mot pour mot :
//      « Ce montant est überwacht par le geschäftfürung , LE CHEF D EQUIPE
//        et le statistiquer. »
//  Cette liste en portait deux. Le Teamleiter — celui dont la fiche de poste
//  dit « Koordination · Eskalationen · überwacht tout ce qui se passe » —
//  n'apprenait aucune Freigabe de carburant.
//
//  Deux choses rendent l'omission grave plutôt que vénielle :
//
//  ① L'ÉCRAN LE PROMETTAIT. Au moment de justifier un écart, le gestionnaire
//     lit : « bitte unten begründen (für TEAMLEITUNG/GF/Administrator
//     sichtbar) ». On lui disait que la Teamleitung verrait. Elle ne voyait
//     rien. Même maladie que le n°102 : une promesse écrite tient lieu de
//     preuve.
//
//  ② LE n°53 AVAIT DÉJÀ CORRIGÉ CE GENRE DE TROU ICI MÊME, et exporté cette
//     liste pour qu'elle soit relisable — « enfouie dans une boucle, elle
//     échappe à toute vérification ». On l'a rendue lisible, et on ne l'a
//     pas relue. Rendre une règle visible ne la vérifie pas.
// ============================================================
export const KRAFTSTOFF_FREIGABE_UEBERWACHUNG = ["chefin", "teamleiter", "statistiker"];

function ueberwachungAvise(a, betrag) {   // 26.10 : les trois avis CONSTRUITS ici ; la porte les envoie en UN lot avec l'avis au Mitarbeiter (une écriture au lieu de quatre)
  const text = `${a.name || a.maId} — Vorschlag ${a.betragVorschlag != null ? euro(a.betragVorschlag) : "—"} → freigegeben ${euro(betrag)}.`;
  return KRAFTSTOFF_FREIGABE_UEBERWACHUNG.map((drole) =>
    ({ an: "dispo:" + drole, typ: "kraftstoff_freigabe", prioritaet: "info",
      titel: `Kraftstoff-Freigabe: ${euro(betrag)}`, text, ziel: { view: "fuel" } }));
}

// ============================================================
//  n°245 — LES DEUX PORTES DU BLOC 17, TENUES AU MAGASIN.
//
//  L'écran (`KraftstoffAnfrage.jsx`) pose les mêmes questions, mieux : il
//  montre la Schicht, motive le refus et ramène à l'étape manquante. Il garde
//  ce rôle. Ce qui change, c'est qu'il n'est plus la SEULE serrure.
//
//  ① « a-t-elle encore lieu ? »  → `niemandVorOrt` via schichtTor (n°185/244)
//  ② « est-elle confirmée ? »    → Bloc 17, la règle écrite du module
//
//  On juge la Schicht PRIMAIRE **et** chaque Baustelle du multi-Baustelle :
//  l'écran le fait déjà depuis le n°243 (« une Schicht peut avoir perdu sa
//  confirmation entre le choix et l'envoi »), et une porte fermée à côté
//  d'une porte ouverte ne ferme rien.
//
//  Le doute ne refuse jamais : plan illisible, semaine purgée ou Schicht
//  absente de la carte des confirmations → on laisse passer. Bloquer sur une
//  panne de lecture, ce serait retenir un remboursement de frais réels.
// ============================================================
async function torPruefen(anfrage) {
  const ids = [
    anfrage && anfrage.schichtId,
    ...(((anfrage && anfrage.baustellen) || []).map((b) => b && b.schichtId)), ...fahrtenDerAnfrage(anfrage).map((f) => f.schichtId), // cs4n : chaque jour de la période
  ].filter(Boolean);
  if (!ids.length) return;
  let conf = null, conf2 = null;
  const wochen = new Map();   // 11.11.2026 (M5) : une lecture du plan par SEMAINE (AUD-D06-G2-005), plus une par Schicht
  for (const id of [...new Set(ids)]) {
    const lage = await schichtLage(id, { wochen });
    if (!lage.gefunden) continue;
    if (!lage.findetStatt) throw new Error(SCHICHT_FINDET_NICHT_STATT);
    if (conf === null) { conf = await sGet(CONF_KEY, {}); conf2 = await sGet(CONF2_KEY, {}); }
    const stand = wochenStatus(lage.week, conf, conf2).get(id);
    if (stand && stand.st !== "bestaetigt")
      throw new Error("Erst bestätigen, dann Kraftstoff anfragen");
  }
}

// ============================================================
//  DÉCISION n°11 DE PROPRIETAIRE (05.09.2026) — LA TROISIÈME PORTE DU DÉPÔT :
//  PAS DE CARBURANT POUR UNE VOITURE QUI N'A PAS LE DROIT DE ROULER.
//
//  Le récit (S44, lun. 07.09, 08:02) : « Kowalski dépose une KraftstoffAnfrage
//  en désignant P-FZ-HAN-JS-207 comme véhicule du trajet. LA PORTE REFUSE et
//  nomme le manque : le véhicule n'a pas de TÜV valable. Il recommence avec
//  -412 : accepté. » Signature d'échec du scénario : « la Kraftstoff-Anfrage
//  passe sur un véhicule sans TÜV ».
//
//  ÉTAT MESURÉ LE 05.09 (44.fix.json) : `einreichen` n'avait AUCUNE garde TÜV
//  — l'écran avertissait deux fois sur la même ligne, le véhicule restait
//  choisissable et la demande partait. La question a été posée à Proprietaire avec
//  la doctrine contraire en regard (Q27 : « signaler sans refuser ») ; il a
//  tranché POUR le refus, en gardant Q27 pour les surfaces comptables.
//
//  TROIS CHOSES, DANS CET ORDRE, ET C'EST VOULU :
//  ① la TRACE (n°158) — un refus est un acte : il se relit, avec le véhicule,
//    sa date de TÜV et l'homme qui a demandé. Le tableau Verlauf de S44 le
//    nomme : « refus tracé pour -207 ».
//  ② la CLOCHE au FUHRPARK, jamais au Mitarbeiter — lui lit le refus en face,
//    à l'instant ; le Fuhrpark, lui, apprend qu'un homme a essayé de partir
//    avec une voiture interdite de route, et c'est à lui de la ranger.
//    (S44, ligne Notifications : « au Fuhrpark + Direction, PAS au
//    Mitarbeiter ».)
//  ③ le REFUS, qui porte le Kennzeichen ET la date, en clair.
//
//  LE DOUTE NE REFUSE JAMAIS (même règle que `monatsTor` et `torPruefen`) :
//  pas de véhicule nommé (le type suffit, ou c'est une voiture privée),
//  véhicule inconnu du parc, magasin illisible → on laisse passer. Bloquer
//  sur une panne de lecture retiendrait le remboursement de frais réels.
// ============================================================
/** LE JUGEMENT SEUL — la Sperre du véhicule cité, ou `null`. Le doute ne
 *  refuse jamais (voir l'en-tête) : pas de véhicule nommé, véhicule inconnu du
 *  parc, magasin illisible → `null`, la demande passe. */
async function tuevSperreVon(fzId) {
  if (!fzId) return null;
  let fahrzeuge;
  try {
    const S = await sGet(FUHRPARK_KEY, null);
    fahrzeuge = Array.isArray(S) ? S : ((S && S.fahrzeuge) || []);
  } catch { return null; } // magasin illisible : on ne fabrique pas un interdit
  const f = (fahrzeuge || []).find((x) => x && x.id === fzId);
  if (!f) return null; // véhicule inconnu du parc : rien à juger ici
  const sperre = tuevAnfrageSperre(f);
  return sperre ? { fahrzeug: f, sperre } : null;
}

/** L'ACTE DU REFUS — ① la trace, ② la cloche au Fuhrpark. Séparé du jugement
 *  le 06.09.2026 (K029) : il est aussi ce que l'ÉCRAN doit écrire quand c'est
 *  LUI qui a refusé le premier (façade `tuevAbweisen` plus bas). Une seule
 *  écriture pour les deux surfaces : même code, même cloche, même mot.
 *  Rend le motif ; ne lève pas — c'est l'appelant qui décide d'en faire une
 *  porte (`tuevTor`) ou un constat (`tuevAbweisen`). */
async function tuevAbweisungSchreiben(anfrage, f, sperre) {
  const a = anfrage || {};
  await logEreignis({ domaene: "kraftstoff", aktion: "anfrage_tuev_abgelehnt",
    ref: f.id, vorher: null, nachher: "abgelehnt",
    grund: tuevAnfrageSperrText(sperre),
    details: { mitarbeiter: clean(a.name) || a.maId || null,
      fahrzeug: sperre.kennzeichen, tuevBis: f.tuevBis || null,
      tuevSeit: sperre.datum, tage: sperre.tage,
      betrag: a.betragVorschlag == null ? null : euro(a.betragVorschlag) } });
  await melde({ an: "dispo:fuhrpark", typ: "fahrzeug_tuev", prioritaet: "hoch",
    id: "fz-tuev-anfrage:" + f.id,
    titel: "Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen",
    text: `${sperre.kennzeichen || "Fahrzeug"} — ${sperre.wort} ${textTag(sperre.datum)}.`
      + ` ${clean(a.name) || "Ein Mitarbeiter"} wollte damit fahren.`,
    ziel: { view: "fzliste" } });
  return tuevAnfrageSperrText(sperre);
}

async function tuevTor(anfrage) {
  const t = await tuevSperreVon(anfrage && anfrage.fahrzeugId);
  if (!t) return;
  throw new Error(await tuevAbweisungSchreiben(anfrage, t.fahrzeug, t.sperre));
}

// ============================================================
//  Backend KV — sidecar state:fuelreq (source de lecture partout)
// ============================================================
const kv = {
  /** Tout ce que voit le MA : SES anfragen (jointes transaction + beleg),
   *  son saldo (dérivé des bewegungen — invariant §2.3) et l'historique. */
  async uebersicht(maId) {
    const S = norm(await fuelreqGeteilt(() => sGet(FUELREQ_KEY, null)));
    const txVon = new Map(S.transaktionen.map((t) => [t.anfrageId, t]));
    // 04.09.2026 — la corbeille du Tankbeleg : une pièce retirée sort des
    // listes vivantes, elle n'est plus détruite. Sans ce filtre, elle
    // reviendrait par la porte de lecture (voir `tankbelegDirektLoeschen`).
    const belegVon = new Map(S.belege.filter((b) => !b.geloescht).map((b) => [b.transaktionId, b]));
    const anfragen = S.anfragen
      .filter((a) => a.maId === maId)
      .map((a) => {
        const transaktion = txVon.get(a.id) || null;
        return { ...a, transaktion, beleg: transaktion ? belegVon.get(transaktion.id) || null : null, rueckzahlungStatus: rueckzahlungStatusVon(S, a.id), rueckzahlungAm: rueckzahlungAmVon(S, a.id) }; // HOTFIX bureau ③ : le jour du remboursement range la Rückgabe · 27.10.2026 (défaut 4) : la réclamation voyage avec la carte — `belegFehlt` la lit
      })
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    const bewegungen = S.bewegungen
      .filter((b) => b.maId === maId)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    // Wortlaut 25.07 (25) : le fil de discussion du Tankbeleg doit être VISIBLE
    // chez le Mitarbeiter. Il ne recevait que les 120 premiers caractères dans sa
    // cloche et n'avait nulle part où lire la suite ni répondre. On ne rend que
    // les fils de SES transactions — la cloison entre collègues tient.
    const meineTx = new Set(anfragen.map((a) => a.transaktion && a.transaktion.id).filter(Boolean));
    const chats = (S.chats || [])
      .filter((c) => meineTx.has(c.transaktionId))
      .sort((a, b) => String(a.createdAt || "").localeCompare(String(b.createdAt || "")));
    // Coupures sur salaire le concernant : proposée, confirmée ou refusée.
    const lohnabzuege = (S.lohnabzuege || [])
      .filter((l) => l.maId === maId)
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    const aufrechnungFreigeschaltet = !!((S.konten || {})[maId] || {}).aufrechnungFreigeschaltet; return { anfragen, bewegungen, saldo: saldoAus(bewegungen), chats, lohnabzuege, aufrechnungFreigeschaltet };   // KS-08 · 10-K3 : son propre compte dit si l'Aufrechnung est ouverte (la projection MA garde konten[maId])
  },

  /** Le MA soumet — statut 'eingereicht', les montants restent des Vorschläge. */
  async einreichen(anfrage, { geschrieben } = {}) {
    // §6 (500 scenarios, famille 06) : « le repository doit bloquer une
    // demande invalide MEME SI L UI EST CONTOURNEE ». Une demande de
    // carburant sans Mitarbeiter est un virement sans destinataire : le
    // Kraftstoff-Manager voit un montant a liberer et ne sait pas a qui.
    // L ecran passait toujours l identite ; la regle, elle, n existait pas.
    if (!clean(anfrage && (anfrage.maId || anfrage.maName || anfrage.name)))
      throw new Error("Kraftstoff-Anfrage ohne Mitarbeiter — es gibt niemanden, an den ausgezahlt wird");
    const S = norm(await sGet(FUELREQ_KEY, null));
    // Idempotence (rejeu outbox/offline) : même clientRequestId → rien de ré-appliqué.
    if (anfrage.clientRequestId &&
        S.anfragen.some((a) => a.clientRequestId === anfrage.clientRequestId))
      return quittiert(geschrieben, S.anfragen.find((a) => a.clientRequestId === anfrage.clientRequestId));
    // n°245 — LA SCHICHT, ET PAS SEULEMENT LE DESTINATAIRE. La garde ci-dessus
    // est arrivée APRÈS l'idempotence à dessein : un rejeu d'outbox porte le
    // même clientRequestId, il rend l'enregistrement existant et n'a rien de
    // neuf à juger. Ce qui suit ne concerne donc que les demandes NEUVES.
    // Une Besonderheit (`schichtId: null`) se passe de Schicht : rien à juger.
    // Clause 419 ③ (07.10.2026) : le motif hors planning est une liste
    // fermee, et « Sonstiges » exige un mot. L ecran le dit a l etape ① ; la
    // porte le redit, pour qu un ecran contourne ne range pas un motif
    // inconnu. Une demande sans `motiv` (ancienne, rejeu) passe comme avant.
    const motivF = motivFehler(anfrage);
    if (motivF) throw new Error(motivF); { const pflichtF = motivPflichtFehler(anfrage); if (pflichtF) throw new Error(pflichtF); }   // gs0-d1 (12.11.2026, décision du propriétaire) : sous kraftstoff:motiv_pflicht = "ein", une demande NEUVE hors planning sans motif est refusée — même ligne, aucune ligne ne bouge
    await torPruefen(anfrage); { const bF = schichtNeuFehler(S.anfragen, anfrage); if (bF) throw new Error(bF); }   // HOTFIX TANK (B) 13.11 : sous EIN, une Schicht qui a déjà une demande offen/genehmigt du même MA ne se redemande pas ; refusée : elle se redemande (A)
    // DÉCISION n°11 (05.09.2026) : et le VÉHICULE, après la Schicht. Même
    // place que `torPruefen` — APRÈS l'idempotence : un rejeu d'outbox rend
    // l'enregistrement existant et n'a rien de neuf à juger ; le refuser
    // ferait sonner le Fuhrpark une seconde fois pour un geste déjà jugé.
    await tuevTor(anfrage);
    // 17.09.2026 (Gate Sweep ④) — ET LE MOIS, après le véhicule. La demande
    // ouvre un dossier d'argent dans le mois de sa Schicht : ses deux suites
    // (`annehmen`, `ablehnen`) refusent déjà sur un mois arrêté. Sans ce
    // verrou, l'homme déposait une demande qu'aucune porte ne pourrait plus
    // jamais trancher — une lettre morte, née close. Même lecture du mois que
    // les portes de retour (`monatDerAnfrage`), et le doute ne refuse jamais :
    // une Besonderheit sans Schicht passe.
    // ------------------------------------------------------------
    //  16.10.2026, TROISIEME TOUR — LE VERROU JUGE LE MOIS QUE LA MAISON VA
    //  ECRIRE, PAS CELUI QUE L APPELANT ANNONCE.
    //
    //  Histoire de cette ligne, parce qu elle vaut d etre lue en entier. Le
    //  releve S152-8 demandait que la maison pose l identite, pas le client :
    //  une demande pouvait naitre deja « angenommen », avec un `id` choisi et
    //  un `createdAt` RECULE. Je l ai fait. Le lot L13 a alors mesure a la
    //  fusion un banc rouge (`k345`), et nous avons tourne tous les deux
    //  autour du meme constat sans le nommer : le verrou lisait le `createdAt`
    //  DE L APPELANT, et la maison en ecrivait un AUTRE. La porte jugeait donc
    //  un mois pendant que la piece tombait dans un second.
    //
    //  J ai d abord cru qu il fallait garder le `createdAt` de l appelant pour
    //  les reconcilier. C etait rendre a l appelant exactement le pouvoir que
    //  le releve voulait lui retirer : choisir le mois dont la cloture protege
    //  sa demande. L13 a eu raison de retirer ce conseil, et moi tort de le
    //  suivre. **Le desaccord se repare par l autre bout** : la maison garde la
    //  main sur l instant, et c est le VERROU qui vient lire le mois qu elle va
    //  ecrire. Les deux parlent alors du meme mois, toujours, sans qu un seul
    //  gramme de pouvoir passe a l appelant.
    //
    //  ET CELA FERME UN TROU QUE PERSONNE N AVAIT NOMME. Une demande sans
    //  Schicht et sans date annoncee — une Besonderheit, le cas meme que
    //  `monatDerAnfrage` est ecrit pour servir — donnait `monatAus(undefined)`,
    //  c est-a-dire la chaine vide, et `monatsTor("")` ressort AUSSITOT (« date
    //  inconnue : pas un interdit »). Le verrou ne regardait donc RIEN. On
    //  pouvait deposer une Besonderheit dans un mois deja arrete, et c est
    //  precisement le geste que ce verrou existe pour refuser. Il lit
    //  maintenant l horloge de la maison, qui n est jamais inconnue.
    //
    //  Le mois de la SCHICHT garde la priorite quand il y en a une : c est la
    //  fiche d Abbildung de `annehmen`, mot pour mot — « le mois de paie DE LA
    //  SCHICHT ne doit pas etre clos ».
    // ------------------------------------------------------------
    const jetzt = new Date().toISOString();
    await monatsTor(monatDerAnfrage({ ...anfrage, createdAt: jetzt })); const fahrtFehler = fahrtenEinreichenFehler(anfrage); if (fahrtFehler) throw new Error(fahrtFehler); // cs4n
    // BUGS-947 S152-8 — LA MAISON POSE L IDENTITE, PAS LE CLIENT. `...anfrage`
    // venait APRES `id`, `status` et `createdAt` : tout ce que l ecran — ou un
    // appel direct — envoyait sous ces trois noms les ECRASAIT. Une demande
    // pouvait donc naitre deja « angenommen », avec un `id` choisi. `id` et
    // `status` passent donc APRES l etalement, et la maison seule les pose.
    // `createdAt` aussi : il reprend l instant que le verrou vient de juger
    // (voir le long motif du troisieme tour, a la ligne du verrou).
    const neu = {
      ...anfrage,
      id: uid(), status: "eingereicht",
      createdAt: jetzt,   // le MEME instant que le verrou vient de juger
      betragVorschlag: anfrage.betragVorschlag == null ? null : rund2(anfrage.betragVorschlag),
      betragFreigegeben: null, fahrtenFreigegeben: undefined, // cs4n : l'accord est au Manager seul
    };
    await sSet(FUELREQ_KEY, { ...S, anfragen: [...S.anfragen, neu] }); quittiert(geschrieben, neu);
    // Correctif 24.07 : une demande deposee n'alertait PERSONNE — le
    // gestionnaire devait ouvrir l'ecran par hasard pour la decouvrir.
    await melde({ an: "dispo:kraftstoff", typ: "kraftstoff_anfrage", prioritaet: "wichtig",
      id: "ks-anfrage:" + neu.id,
      titel: neu.nachtraeglich ? "Nachträgliche Tankung — zu prüfen" : "Neue Kraftstoff-Anfrage",   // T04 (12.11) : la Notfall-Tankung du MA (maNachtraeglich.js) ; sans elle, mot pour mot comme avant
      text: `${clean(neu.name) || "Mitarbeiter"} — ${neu.betragVorschlag != null ? euro(neu.betragVorschlag) : "Betrag offen"}`
        + (neu.besonderheit ? " · Besondere Fahrt" : ""),
      ziel: { view: "fuel" } });
    // 03.09.2026 — n°158, la dette des écritures muettes (banc SPUR). La
    // demande OUVRE le dossier d'argent : tout ce qui suit (annehmen, Beleg,
    // Prüfung, Lohnabzug) laissait sa ligne, et le premier geste — celui qui
    // pose un montant sur la table — n'en laissait aucune. Q7 : la trace porte
    // le Vorschlag, sinon on relit une demande sans savoir de combien elle
    // parlait.
    await logEreignis({ domaene: "kraftstoff", aktion: "anfrage_eingereicht",
      ref: neu.id, vorher: null, nachher: neu.status, grund: clean(neu.grund) || clean(neu.besonderheitGrund) || null,
      details: { mitarbeiter: clean(neu.name) || neu.maId || null,
        betrag: neu.betragVorschlag == null ? null : euro(neu.betragVorschlag),
        baustelle: (neu.schichtInfo && neu.schichtInfo.baustelle) || null,
        schicht: neu.schichtId || null, besonderheit: !!neu.besonderheit } });
    return neu;
  },

  // ============================================================
  //  DÉCISION n°11 — LA PORTE, ENFIN APPELÉE PAR L'ÉCRAN (06.09.2026, K026).
  //
  //  `tuevTor` (plus haut) fait les TROIS choses que la décision exige : la
  //  trace n°158 (`anfrage_tuev_abgelehnt`), la cloche au FUHRPARK, et le
  //  refus daté. Mais il ne vivait qu'à l'intérieur de `einreichen`, et
  //  l'écran refusait AVANT lui : bandeau en tête, ligne de liste inerte,
  //  bouton d'envoi `disabled` (`KraftstoffAnfrage.jsx`). Sous un clic normal
  //  du Stepper, la porte n'était donc JAMAIS atteinte — mesuré à l'écran le
  //  06.09 (K026 ROUGE) : « senden() retourne avant einreichen dès que
  //  tuevSperrZeile est vrai ; le chemin réseau n'est jamais exercé ».
  //
  //  CE QUE ÇA COÛTAIT VRAIMENT — et c'est le défaut, pas seulement une gêne
  //  de mesure : pour un vrai Mitarbeiter, les deux conséquences n'existaient
  //  pas. Aucune ligne de Verlauf (« refus tracé pour -207 », colonne Verlauf
  //  de S44) et le Fuhrpark JAMAIS prévenu (« au Fuhrpark + Direction, PAS au
  //  Mitarbeiter »), alors que le commentaire de `tuevTor` dit mot pour mot
  //  pourquoi cette cloche existe : « le Fuhrpark apprend qu'un homme a essayé
  //  de partir avec une voiture interdite de route, et c'est à lui de la
  //  ranger ». Elle ne sonnait que pour un appel qui contourne l'UI —
  //  c'est-à-dire pour personne.
  //
  //  L'écran DÉLÈGUE désormais son refus ici. Même fonction, mêmes trois
  //  conséquences, et RIEN ne peut être créé : `tuevTor` ne sait qu'écrire un
  //  refus, jamais une Anfrage. `einreichen` n'est pas touché — sa garde reste
  //  à sa place, APRÈS l'idempotence, pour l'UI contournée et le rejeu outbox.
  //
  //  Rend le motif daté quand la porte refuse, `null` quand elle laisse
  //  passer — LE DOUTE NE REFUSE JAMAIS, mêmes bords que `tuevTor` : pas de
  //  véhicule nommé, véhicule inconnu du parc, fiche sans date, magasin
  //  illisible. L'appelant ne juge pas : il rapporte ce que la porte a dit.
  // ============================================================
  async tuevAbweisen(anfrage) {
    try { await tuevTor(anfrage); return null; }
    catch (e) { return (e && e.message) || null; }
  },

  /** Upload du Tankbeleg par le MA (cahier §15) : la SAISIE du MA fait foi,
   *  l'OCR n'est stocké que comme Vorschlag ; Beleg < gesendet → bewegung
   *  négative (dette) sur le konto — miroir exact de la RPC serveur. */
  async belegEinreichen({ maId, transaktionId, dateiId, dateiIds = [], belegBetrag, ocrBetrag, ocrTickets = [], ocrNichtGelesen = [], baustellen = [], trajektReal = "", kmStand = null, tankstelle = "", clientRequestId = null, nurEigene = null, stellvertretend = null, geschrieben: geschriebenArg = null }, { geschrieben = geschriebenArg } = {}) {   // M3 27.11 : `stellvertretend` = la marque du dépôt au nom du Mitarbeiter (belegStellvertretend.js, clé kraftstoff:beleg_stellvertretend ; absente = rien ne change) · R3.4 : `geschrieben` voyage aussi DANS les arguments (la façade les passe tels quels)
    const S = norm(await sGet(FUELREQ_KEY, null));
    const tx = S.transaktionen.find((t) => t.id === transaktionId);
    if (!tx) throw new Error("Transaktion nicht gefunden"); if (nurEigene === true || (nurEigene == null && belegNurEigeneAn(readFromKarte()))) { const eigner = tx.maId || (S.anfragen.find((x) => x.id === tx.anfrageId) || {}).maId || null; if (clean(maId) && eigner && clean(maId) !== clean(eigner)) throw new Error(BELEG_NUR_EIGENE_TEXT); maId = eigner || maId; }   // FAUTE-KRAFTSTOFF-02 (audit ba-01, 12.11.2026) : sous read_from["kraftstoff:beleg_nur_eigene"] = "an", le Beleg ne se dépose que sur SA transaction (l'écart va au propriétaire, comme l.1425/1517/1564) ; AUS (défaut) : rien ne change
    const alt = S.belege.find((b) => b.transaktionId === transaktionId);
    if (alt && alt.status !== "fehlt") { if (clean(clientRequestId) && alt.clientRequestId === clean(clientRequestId)) return quittiert(geschrieben, { beleg: alt, differenz: 0, schon: true }); throw new Error("Tankbeleg bereits eingereicht"); }   // 27.10.2026 (R3.2) : le même envoi rejoué (double clic, file hors ligne) rend le Beleg déjà posé
    // Audit 10.11.2026 (tank-fuhrpark M1) : un Tankbeleg SANS pièce n'est pas un Tankbeleg. L'écran demande
    // « Foto oder PDF », la porte l'exige aussi : sans fichier, l'Anfrage ne passe plus à « Beleg erhalten » et la
    // relance continue. Le ticket perdu a son propre chemin (« Beleg verloren », `belegverlustErfassen`).
    if (![dateiId, ...(Array.isArray(dateiIds) ? dateiIds : [])].some((x) => clean(x))) throw new Error(BELEG_OHNE_DATEI_TEXT);
    // 17.09.2026 (Gate Sweep ④) — le dépôt du justificatif est le moment où
    // l'argent versé devient une DETTE : une différence négative part au konto
    // dans la même passe (`bewegungen`, plus bas). Elle tombe dans le mois de
    // la demande, et un mois clos ne la reprend plus.
    const aBeleg = S.anfragen.find((x) => x.id === tx.anfrageId) || null;
    await monatsTor(aBeleg ? monatDerAnfrage(aBeleg) : monatAus(tx.createdAt));
    const jetzt = new Date().toISOString(); const dateienSha256 = await belegShasLesen([dateiId, ...(Array.isArray(dateiIds) ? dateiIds : [])]); const doppel = await doppelTor(S, { id: alt ? alt.id : null, dateiId, dateien: [dateiId, ...(Array.isArray(dateiIds) ? dateiIds : [])], dateienSha256, ocrTickets, kmStand, belegBetrag, createdAt: jetzt }, { transaktionId, maId, weg: "app" });   // 27.10.2026 (R3.2) : un même Tankbeleg ne s'envoie pas deux fois
    const basis = aBeleg && aBeleg.betragFreigegeben != null ? rund2(aBeleg.betragFreigegeben) : tx.betrag; const gesperrt = vorschussAbgeschlossen(S, tx); const mbAn = mehrereAktiv(); const diff = gesperrt ? 0 : belegDifferenz(belegBetrag, basis);   // 06.11.2026 (AUDIT-KOSTEN K02/K03, décision A) : avance déjà tranchée → le Beleg est GARDÉ, aucune différence n'est posée   // 27.10.2026 : l'Aufrechnung compte comme versée — le Beleg se compare au montant LIBÉRÉ   // M9 (01.12) kraftstoff-mehrere-belege (hier : clé AN hors mode tables — `mbAn` ; le premier dépôt pose l'écart EXACTEMENT comme aujourd'hui)
    const beleg = {
      id: alt ? alt.id : uid(), transaktionId,
      dateiId: dateiId || null,
      // Cahier §7 (Bloc 4.2) : PLUSIEURS PDF par demande (Multitank) —
      // dateiId reste le premier (compat), dateien porte la liste complète.
      dateien: [...new Set([dateiId, ...(Array.isArray(dateiIds) ? dateiIds : [])].filter(Boolean))],
      belegBetrag: rund2(belegBetrag), betragGesendet: tx.betrag, betragAusgezahlt: basis,
      ocrBetrag: ocrBetrag == null ? null : rund2(ocrBetrag),
      ocrStatus: ocrBetrag == null ? null : "vorschlag",
      // Bloc 16 : TOUS les champs lus par l'OCR, ticket par ticket (datum,
      // station, kraftstoff, menge, ticketNr, fahrzeug, waehrung, unsicher)
      // — des VORSCHLÄGE archivés pour la Prüfung, jamais la vérité.
      ocrTickets: Array.isArray(ocrTickets) ? ocrTickets : [],
      // n°242 : ce que l'OCR n'a PAS su lire se mesure ICI, au dépôt — un
      // fichier qui a fait échouer la lecture ne produit aucun ticket, donc
      // rien en aval ne peut le déduire. Sans cette ligne, le gestionnaire
      // reprenait « OCR gelesen » pour un tout, alors qu'il n'en couvrait
      // qu'une partie.
      ocrNichtGelesen: (Array.isArray(ocrNichtGelesen) ? ocrNichtGelesen : [])
        .map((x) => ({ datei: (x && x.datei) || "", ticket: !!(x && x.ticket) })),
      status: "eingereicht", createdAt: jetzt, dateienSha256, clientRequestId: clean(clientRequestId) || null, doppelFreigabeId: doppel.freigabe ? doppel.freigabe.id : null,
      verbuchtDifferenz: Math.min(diff, 0), // pour le rebooking de la Prüfung
      ...(gesperrt ? { differenzGesperrt: gesperrt } : {}),   // K02/K03 : la raison, lue par l'écran de Prüfung
      // Wortlaut 19.07 : le MA déclare le trajet RÉEL + les Baustellen servies.
      baustellen: Array.isArray(baustellen) ? baustellen : [], trajektReal: clean(trajektReal),
      // km au compteur au moment du plein (Wortlaut).
      kmStand: kmStand == null || kmStand === "" ? null : +kmStand,
      // ------------------------------------------------------------
      //  03.09.2026 — K-1726 : LA PARTIE DU TANKBELEG ÉTAIT JETÉE.
      //  Le Bloc 16 lit DÉJÀ la station, ticket par ticket (`ocrTickets[].
      //  station`) — et personne ne la gardait sur le Beleg. Sans elle, le
      //  niveau ③ des doublons (« même partie, même montant, même jour »,
      //  dateien/qualitaet.js l.103) ne peut JAMAIS voir deux dépôts du même
      //  ticket : le Beleg Shell R-1 à 62,40 € photographié puis scanné
      //  restait invisible (konstat K-1726).
      //  Ce champ est un CONSTAT, pas une vérité comptable : la saisie du MA
      //  prime si elle existe, sinon la première station lue par l'OCR — le
      //  même rang que `ocrBetrag`, qui n'est qu'un Vorschlag.
      // ------------------------------------------------------------
      tankstelle: clean(tankstelle) || erstStation(ocrTickets), ...ablehnungErbe(alt, stellvertretend), ...(stellvertretend && typeof stellvertretend === "object" ? { stellvertretend } : {}),   // M3 28.11 : sur la case d'un Beleg REFUSÉ, la trace des refus (et la marque d'avant) reste — jamais son montant ; hors refus {}   // M3 27.11 : marque « im Auftrag » (protocole serveur 20261127140000)
    }; if (mbAn) Object.assign(beleg, belegAusTeilen(beleg, [teilNeu({ id: uid(), dateien: beleg.dateien, dateienSha256, betrag: belegBetrag, ocrBetrag, ocrTickets, ocrNichtGelesen, clientRequestId: beleg.clientRequestId, kmStand, tankstelle: beleg.tankstelle, stellvertretend, basis, vorher: 0, jetzt })]), { ocrNichtGelesen: beleg.ocrNichtGelesen });   // M9 (01.12) kraftstoff-mehrere-belege (hier : clé AN — le Beleg naît avec son PREMIER Teilbeleg, belegBetrag = sa saisie, comme aujourd'hui)
    const bewegungen = diff < 0
      ? [...S.bewegungen, { id: uid(), maId, betrag: diff, grund: "tankbeleg_differenz",
          refId: beleg.id, notiz: null, createdAt: jetzt }]
      : S.bewegungen;
    await sSet(FUELREQ_KEY, {
      ...S,
      belege: [...S.belege.filter((b) => b.transaktionId !== transaktionId), beleg],
      anfragen: S.anfragen.map((a) => a.id === tx.anfrageId ? { ...a, status: "beleg_erhalten" } : a),
      bewegungen, ...(doppel.freigabe ? { doppelFreigaben: freigabeVerbrauchen(S, doppel, beleg.id, jetzt) } : {}),
    }); quittiert(geschrieben, { beleg, differenz: diff });   // R3.4 : l'écran confirme ici ; Zuordnung, cloches et Verlauf suivent
    // Attribution par chantier : les Baustellen servies (schichtId → `${weekTag}|${bi}`)
    // deviennent la Zuordnung multi-cible du Tankbeleg (lue par kraftstoffProBaustelle
    // & le dossier). Le trajet réel est stocké en note.
    const ziele = (Array.isArray(baustellen) ? baustellen : []).map((b) => {
      const parts = String(b.schichtId || "").split("_");
      return parts.length >= 2 ? { baustelleKey: `${parts[0]}|${parts[1]}`, baustelle: b.baustelle || "" } : null;
    }).filter(Boolean).filter((z) => !freigabeZieleAusserhalb(aBeleg, [z]).length);   // 27.10.2026 (Inhaber 3) : le Beleg ne se range que sur les chantiers libérés
    if (ziele.length) {
      // 27.10.2026 (audit, défaut 8) : plus de lecture de toute la carte ici — `zuordnungAendern` la relit dans sa file.
      const note = [clean(trajektReal), ziele.length > 1 ? `${ziele.length} Baustellen` : ""].filter(Boolean).join(" · ");
      // ------------------------------------------------------------
      //  06.09.2026 — S51, CONFIRMATION KONF2 : LA SEULE ZUORDNUNG SANS NOM.
      //
      //  Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et
      //  la date ». Les TROIS autres portes qui écrivent ce sidecar le font :
      //  `tankbelegZuordnen` et `tankbelegMehrfachZuordnen` (`von: akteur ||
      //  "LN-Management"`), `belegAutoZuordnen` (`von: akteur ||
      //  "Kraftstoff"`). Celle-ci — le dépôt du Mitarbeiter, LE chemin du
      //  scénario S51 — mettait l'HORODATAGE dans `von`, le champ que la
      //  maison lit comme un NOM (lib/herkunft.js, `NAMENS_FELDER`). Seul le
      //  garde-fou « une date n'est pas un nom » empêchait le dossier
      //  d'afficher « 2026-09-11T05:54:00.000Z » comme auteur : la ligne du
      //  Tankbeleg au Baustellen-Postfach ne portait donc QUE la date, et le
      //  dossier ne pouvait pas dire QUI avait rattaché ce justificatif à ce
      //  chantier — alors qu'il le dit pour toutes les autres attributions.
      //  Le nom est celui de la demande (`a.name` — la même autorité que le
      //  `maName` du volet) ; à défaut, la qualité de l'auteur.
      // ------------------------------------------------------------
      const antragsteller = clean((S.anfragen.find((x) => x.id === tx.anfrageId) || {}).name) || "Mitarbeiter";
      const vorgeschlagen = new Set(((aBeleg && aBeleg.baustellen) || []).map((b) => b && b.schichtId).filter(Boolean).concat(aBeleg && aBeleg.schichtId ? [aBeleg.schichtId] : [])); const gewaehlt = new Set((Array.isArray(baustellen) ? baustellen : []).map((b) => b && b.schichtId).filter(Boolean)); const modus = gewaehlt.size === vorgeschlagen.size && [...gewaehlt].every((x) => vorgeschlagen.has(x)) ? "automatisch" : "manuell";   // R3.4 K3 : les Baustellen de la demande reprises telles quelles = « automatisch zugeordnet » (compte comme avant) ; « manuell » seulement quand le Mitarbeiter a changé le choix
      await zuordnungAendern(beleg.id, () => ({ ziele, note, modus, von: antragsteller, ts: jetzt })); // 27.10.2026 (audit, défaut 8) · E7 G6-013 : le dépôt du Mitarbeiter est un geste humain : la file pose « freigegeben » (`zuordnungMitStatus`, liste fermée)
    }
    // §11.1 — LE BELEG EST LÀ : la relance « Tankbeleg fehlt » n'a plus
    // d'objet. Elle se retire au lieu d'attendre que le Mitarbeiter la
    // marque lue — sinon il garde une cloche rouge pour un travail fait.
    verlustGlockenWeg(S.belegverluste, transaktionId); try { await notificationsRepository.zurueckziehen("beleg-fehlt:" + beleg.id); }
    catch (e) { console.warn("[kraftstoff] Meldung zurückziehen", e); }
    // Miroir des notifications serveur : différence au MA, Prüfung au gestionnaire.
    if (diff < 0)
      await melde({ an: "ma:" + maId, typ: "tankbeleg_differenz", prioritaet: "wichtig",
        titel: `Tankbeleg-Differenz: ${euro(diff)}`,
        text: `Beleg ${euro(rund2(belegBetrag))} < gesendet ${euro(tx.betrag)} — die Differenz wird deinem Konto belastet.`,
        ziel: { tab: "antr" } });
    await melde({ ...glockeIdWennAn("tankbeleg-eingereicht:" + beleg.id), ...(Array.isArray(beleg.ablehnungen) && beleg.ablehnungen.length ? { eingereichtAm: beleg.createdAt } : {}), an: "dispo:kraftstoff", typ: "tankbeleg_eingereicht", prioritaet: ksBadgeAn() ? "wichtig" : "info",   /* Z1 N3 (13.12) : fix:ks_glocken_badge_1213 — une Prüfung à faire compte */   // n°1061-a : sous AN, un id qui nomme le Beleg (retiré par belegPruefen) · 28.11 M3 audit KV : après un refus (même id, retiré par belegAblehnen), le NOUVEAU dépôt porte sa date — sinon, même montant (« unleserlich » : même ticket), glocke_senden le jugeait identique au retiré (glocke:keine_auferstehung_1064) et le manager n'apprenait rien
      titel: "Tankbeleg eingereicht — bitte prüfen",
      text: `Beleg ${euro(rund2(belegBetrag))} (gesendet ${euro(tx.betrag)})`
        + (ocrBetrag != null ? ` — OCR-Vorschlag ${euro(rund2(ocrBetrag))}` : "") + ".",
      ziel: { view: "fuel" } });
    // 03.09.2026 — n°158 (banc SPUR). Le dépôt du justificatif est le moment
    // où l'argent versé devient une DETTE : une différence négative part au
    // konto du Mitarbeiter dans la même passe, et rien ne le disait au Verlauf.
    // Q7 : le montant du Beleg, celui qui avait été envoyé, et l'écart porté au
    // compte — les trois chiffres qu'on vient relire quand la retenue arrive.
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_eingereicht",
      ref: beleg.id, vorher: alt ? alt.status : null, nachher: beleg.status,
      dateien: beleg.dateien.length ? beleg.dateien : undefined,
      details: { mitarbeiter: maId || null, betrag: euro(beleg.belegBetrag),
        gesendet: euro(tx.betrag), differenz: diff < 0 ? euro(diff) : null,
        ocrVorschlag: beleg.ocrBetrag == null ? null : euro(beleg.ocrBetrag),
        nichtGelesen: beleg.ocrNichtGelesen.length || null,
        baustellen: beleg.baustellen.length || null } });
    return { beleg, differenz: diff };
  },

  /** Ajout AUTONOME d'un Tankbeleg depuis le Baustellen-Postfach (Wortlaut 18.07 :
   *  « dans le baustelle postfack on doit pouvoir ajouter … les tankbeleg le tout
   *  en parametrant le einsatzzeitraum »). Contrairement à belegEinreichen (qui
   *  EXIGE une transaktion issue d'une Anfrage genehmigt), ce Beleg est autonome
   *  (transaktionId null) : fichier + Betrag + note + Einsatzzeitraum, destiné à
   *  être ensuite zugeordnet à un Kasten via lnManagementRepository.tankbelegZuordnen.
   *  Aucun impact konto/bewegung (pas de transaction de référence). */
  async tankbelegDirektAnlegen({ dateiId, belegBetrag = null, note = "", akteur = "", von = null, bis = null, tankstelle = "",
    clientRequestId = null, doppelFreigabe = null, rolle = null, schreibRechte = null }) {
    const S = norm(await sGet(FUELREQ_KEY, null));
    // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — LA GARDE
    // DU 17.09 CI-DESSOUS EST BONNE, ET ELLE NE POUVAIT PAS SE DECLENCHER.
    //  Elle compare le `dateiId`, et l'ecran qui l'appelle frappe le sien a
    // CHAQUE essai (`BaustellenPostfach.jsx:357`, `const fileId = uid()`) :
    // un nouvel essai presentait donc un justificatif « neuf » aux yeux de la
    // porte, et le chantier payait son plein deux fois dans
    // `kraftstoffProBaustelle`. La clef de l'ENVOI, elle, survit a l'essai.
    //  LES DEUX RESTENT : `dateiId` attrape le meme fichier depose par deux
    // chemins differents, la clef attrape le meme envoi rejoue. Elles ne
    // couvrent pas le meme geste.
    const ruf = clean(clientRequestId) || null;
    const gleicherRuf = ruf
      && (S.belege || []).find((b) => b && !b.geloescht && b.clientRequestId === ruf);
    if (gleicherRuf) return { beleg: gleicherRuf };
    // 17.09.2026 (Gate Sweep ⑦) — LE MÊME JUSTIFICATIF, DÉPOSÉ DEUX FOIS, EST
    // UN SEUL JUSTIFICATIF. Le Baustellen-Postfach envoie un fichier ; un
    // second clic (réseau lent, double-tap) fabriquait un deuxième Beleg avec
    // le même PDF et le même montant — et le chantier payait son plein deux
    // fois dans `kraftstoffProBaustelle`. On rend celui qui existe déjà.
    // 15.10.2026 · D1 — LA GARDE ÉTAIT ACCROCHÉE AU FICHIER, ET LE POSTFACH
    // EN ENVOIE SANS. La signature laisse `dateiId` absent, et la porte écrit
    // alors `dateiId: null` : un Tankbeleg du Postfach sans pièce passait donc
    // DEUX FOIS cette garde, et le chantier payait son plein deux fois dans
    // `kraftstoffProBaustelle` — exactement le dommage que le commentaire
    // ci-dessus dit empêcher. Mesuré : avec un fichier 1 Beleg, sans fichier 2.
    // (Relevé du banc de K12, `BEWEIS-BANC-2026-12-04.jsonl:78`, DOUBLE CLICK
    // et IDEMPOTENCE : le seul des neuf FAIL de ce lot qui était un défaut
    // d'app encore ouvert.)
    //
    // Faute de fichier, c'est le CONTENU qui identifie le dépôt : le montant,
    // la période de l'Einsatz, la station, la note. Un second plein réel en
    // diffère toujours par l'un des quatre — et s'il n'en diffère par aucun,
    // il est indiscernable d'un double-clic, ce que la maison a déjà tranché
    // pour la pièce jointe (« un seul justificatif »). Pour qu'un dépôt
    // vraiment distinct passe, il suffit de ce qui le distingue : son fichier,
    // son montant, sa période ou sa note.
    const gleich = (b) => b && b.direkt && !b.geloescht
      && (dateiId
        ? b.dateiId === dateiId
        : !b.dateiId
          && (b.belegBetrag == null ? null : b.belegBetrag)
             === (belegBetrag == null ? null : rund2(belegBetrag))
          && (b.von || null) === (von || null)
          && (b.bis || null) === (bis || null)
          && clean(b.tankstelle) === clean(tankstelle)
          && clean(b.note) === clean(note));
    const dubl = (S.belege || []).find(gleich);
    if (dubl) return { beleg: dubl };
    // 17.09.2026 (Gate Sweep ④) — ce Beleg n'a pas de transaction, mais il
    // porte un MONTANT que le Baustellenkasten compte dans ses Kosten et que
    // le Statistiker relit (`kraftstoffProBaustelle`). Il tombe dans le mois
    // de son Einsatzzeitraum, et un mois clos ne le reprend plus.
    await monatsTor(monatAus(von) || String(von || "").slice(0, 7));
    const jetzt = new Date().toISOString(); const dateienSha256 = await belegShasLesen([dateiId]); const doppel = await doppelTor(S, { id: null, dateiId, dateien: [dateiId], dateienSha256, belegBetrag, createdAt: jetzt }, { freigabe: doppelFreigabe, rolle, schreibRechte, akteur, weg: "postfach" });   // 27.10.2026 (R3.2) : le Postfach (Dispo, LN) ne pose pas deux fois le même Tankbeleg
    const beleg = {
      id: uid(), transaktionId: null, direkt: true, quelle: "postfach",
      dateiId: dateiId || null, clientRequestId: ruf, dateienSha256, doppelFreigabeId: doppel.freigabe ? doppel.freigabe.id : null,
      belegBetrag: belegBetrag == null ? null : rund2(belegBetrag),
      betragGesendet: null, ocrBetrag: null, ocrStatus: null,
      status: "eingereicht", createdAt: jetzt,
      note: clean(note), von: von || null, bis: bis || null, erfasstVon: akteur || "",
      // 03.09.2026 — K-1726 : la station, quand le Postfach la saisit. Même
      // motif que chez `belegEinreichen` : sans partie, le niveau ③ des
      // doublons est aveugle au même ticket déposé deux fois.
      tankstelle: clean(tankstelle),
    };
    await sSet(FUELREQ_KEY, { ...S, belege: [...S.belege, beleg], ...(doppel.freigabe ? { doppelFreigaben: freigabeVerbrauchen(S, doppel, beleg.id, jetzt) } : {}) });
    // 03.09.2026 — n°158 (banc SPUR). Sa jumelle tankbelegDirektLoeschen s'est
    // vue poser sa ligne ce matin ; la CRÉATION restait muette, donc le journal
    // savait dire qu'une pièce comptable avait disparu et jamais qu'elle était
    // entrée. Q7 : le montant, quand il est saisi — un Tankbeleg du Postfach
    // arrive parfois sans, et ce vide-là se relit aussi.
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_direkt_angelegt",
      ref: beleg.id, vorher: null, nachher: beleg.status,
      dateien: beleg.dateiId ? [beleg.dateiId] : undefined,
      details: { betrag: beleg.belegBetrag == null ? null : euro(beleg.belegBetrag),
        quelle: beleg.quelle, note: beleg.note || null,
        von: beleg.von, bis: beleg.bis, wer: beleg.erfasstVon || null } });
    return { beleg };
  },

  /** Suppression d'un Tankbeleg AUTONOME (direkt, quelle='postfach') — retire
   *  le beleg de la liste. Ne touche PAS aux belege normaux (issus d'une
   *  Anfrage MA) : on ne supprime que ce qui a été ajouté depuis le Postfach.
   *  Le fichier + la Zuordnung se suppriment séparément (tankbelegDateiLoeschen
   *  / tankbelegAufheben). */
  // ==========================================================
  //  04.09.2026 — LA CORBEILLE DU TANKBELEG, À LA PLACE DU `filter` SEC.
  //
  //  Règle de la maison (Proprietaire, 04.09) : « une suppression = corbeille
  //  (geloescht:true / deletedAt) + Papierkorb + wiederherstellen, jamais un
  //  filter sec sur une pièce qui porte de l'argent ou une preuve ».
  //
  //  Un Tankbeleg EST les deux à la fois : un montant (`belegBetrag`) et le
  //  justificatif photographié qui le prouve. Il partait pour de bon d'un
  //  simple clic dans le Baustellen-Postfach — la ligne du Verlauf disait
  //  qu'une pièce comptable avait disparu, et plus personne ne pouvait dire
  //  ce qu'elle portait, ni la ramener. Un doublon supprimé qui n'était pas
  //  un doublon était perdu.
  //
  //  Ce qui NE change pas : la trace, le fichier détaché, la sortie de toutes
  //  les listes (`leitstand`, `uebersicht` filtrent `geloescht`). Ce qui
  //  change : la pièce est MARQUÉE, elle vit au Papierkorb, et
  //  `tankbelegWiederherstellen` la rend telle quelle, avec un motif.
  // ==========================================================
  async tankbelegDirektLoeschen({ belegId, grund = "", akteur = "" }) {
    // 17.09.2026 (Gate Sweep ⑤) — LE MOTIF, COMME À LA PORTE DE RETOUR. La
    // règle de la maison du 04.09 veut une corbeille ET un motif pour une
    // pièce qui porte de l'argent ; `tankbelegWiederherstellen` l'exige déjà.
    // Ici le champ existait, il était écrit au Verlauf — et jamais demandé :
    // un justificatif partait du Postfach sans que personne sache pourquoi.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    // 03.09.2026 — banc SPUR (A10) : un Tankbeleg est une pièce comptable.
    // Il partait sans une ligne au Verlauf ; on relit son montant AVANT de
    // le retirer (n°129 : la suppression nomme son objet).
    const alt = (S.belege || []).find((b) => b.id === belegId && b.direkt && !b.geloescht) || null;
    // ============================================================
    //  BUGS-947 S153-2 — LA SORTIE N AVAIT NI GARDE DE MOIS NI OBJET.
    //
    //  Trois choses, et la premiere est la plus lourde. ① Aucun `monatsTor` :
    //  retirer un justificatif changeait `kraftstoffProBaustelle` — les Kosten
    //  d un chantier, que le Statistiker lit pour la rentabilite — dans un
    //  mois DEJA ARRETE, sans un mot. Sa porte de retour
    //  (`tankbelegWiederherstellen`) demandait pourtant le mois depuis le
    //  04.09 : la corbeille n ouvrait que dans un sens.
    //  ② Un `belegId` inconnu rendait `{ ok: true }` : l ecran annoncait un
    //  retrait qui n avait pas eu lieu.
    //  ③ Et le Verlauf lisait `alt.betrag` / `alt.datum`, deux champs qu un
    //  Tankbeleg DIRECT ne porte pas — il stocke `belegBetrag` et `von`
    //  (`tankbelegDirektAnlegen`). Le montant d une piece comptable retiree
    //  etait donc toujours journalise `null`.
    // ============================================================
    if (!alt) throw new Error("Tankbeleg nicht gefunden");
    await monatsTor(monatAus(alt.von || alt.datum) || monatAus(alt.createdAt));
    const jetzt = new Date().toISOString();
    // ------------------------------------------------------------
    //  17.09.2026 — LA PIÈCE REVIENT AUSSI AVEC SON CHANTIER.
    //
    //  Le retrait depuis le Baustellen-Postfach coupe le fil vers le
    //  Baustellenkasten EN DERNIER (`lnManagementRepository.tankbelegAufheben`),
    //  et cet effacement est SEC : le sidecar `state:tankbelegzuordnung` ne
    //  garde rien de l'attribution qu'il supprime. La corbeille rendait donc
    //  un montant qui ne comptait plus nulle part — ni dans les Kosten du
    //  Baustellenkasten, ni dans `kraftstoffProBaustelle` que le Statistiker
    //  lit pour la rentabilité — alors que la fiche promet la pièce « visible
    //  ET COMPTÉE dans les Kosten du chantier auquel elle était liée ».
    //  On photographie l'attribution ICI, tant qu'elle existe encore : c'est
    //  le seul instant où le module la voit avant qu'elle ne parte.
    // ------------------------------------------------------------
    let zuordnungKorb = null;
    try {
      const z = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
      if (z && z[belegId] && typeof z[belegId] === "object") zuordnungKorb = z[belegId];
    } catch (e) { console.warn("[kraftstoff] Zuordnung sichern", e); }
    await sSet(FUELREQ_KEY, { ...S,
      belege: S.belege.map((b) => (b.id === belegId && b.direkt && !b.geloescht
        ? { ...b, geloescht: true, deletedAt: jetzt,
            geloeschtVon: clean(akteur) || null, loeschGrund: clean(grund) || null,
            // Toujours réécrite — une photo périmée ne survit pas à un second retrait.
            zuordnungPapierkorb: zuordnungKorb }
        : b)) });
    try {
      // BUGS-947 S153-2 ③ : les noms que la piece porte vraiment.
      const betragAlt = alt.belegBetrag ?? alt.betrag ?? null;
      const datumAlt = alt.von || alt.datum || null;
      await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_geloescht", ref: belegId,
        vorher: betragAlt != null ? String(betragAlt) : (alt.dateiName || null),
        nachher: null,
        grund: clean(grund) || undefined,
        dateien: alt.dateiId ? [alt.dateiId] : undefined,
        details: { betrag: betragAlt, liter: alt.liter ?? null,
          datum: datumAlt, quelle: alt.quelle || "postfach",
          fahrzeugId: alt.fahrzeugId || null,
          // La pièce n'est pas détruite : le journal dit OÙ la retrouver.
          papierkorb: true } });
    } catch (err) { console.warn("[kraftstoff] Verlauf", err); }
    return { ok: true, papierkorb: true };
  },

  /** Le Papierkorb des Tankbelege — pure LECTURE : ce qui a été retiré, avec
   *  son montant, sa date de retrait et qui l'a retiré. */
  async tankbelegPapierkorb() {
    const S = norm(await sGet(FUELREQ_KEY, null));
    return (S.belege || [])
      .filter((b) => b.geloescht)
      .sort((a, b) => String(b.deletedAt || "").localeCompare(String(a.deletedAt || "")));
  },

  /** La porte de RETOUR de la corbeille : rôle habilité, motif obligatoire,
   *  mois clos refusé, ligne de Verlauf avant/après, et la cloche au
   *  gestionnaire — celui dont la file de contrôle regagne une pièce. */
  async tankbelegWiederherstellen({ belegId, grund, bearbeiter, rolle, schreibRechte = null }) {
    const rf = revisionRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = (S.belege || []).find((b) => b.id === belegId) || null;
    if (!alt) throw new Error("Tankbeleg nicht gefunden");
    if (!alt.geloescht) throw new Error("Dieser Tankbeleg liegt nicht im Papierkorb");
    // Le mois de la pièce : celui de sa date, sinon celui de son dépôt. Une
    // pièce comptable qui rentre change une somme — pas dans un mois arrêté.
    // BUGS-947 S153-3 : `slice(0, 7)` sur une date ALLEMANDE rendait
    // « 07.10.2 » — qui ne passe pas le `^\d{4}-\d{2}$` de `monatsTor`, donc
    // la garde rendait la main sans rien verifier. Un Tankbeleg date a
    // l allemande rentrait ainsi dans un mois arrete, avec son montant.
    // `tankbelegDirektAnlegen` emploie `monatAus` pour exactement ce cas.
    await monatsTor(monatAus(alt.datum || alt.von) || monatAus(alt.createdAt));
    const jetzt = new Date().toISOString();
    const revision = { id: uid(), aktion: "wiederhergestellt", vorher: "geloescht",
      nachher: alt.status || "eingereicht", grund: clean(grund),
      akteur: bearbeiter || null, ts: jetzt };
    // n°436 — LA PIÈCE REVIENT AVEC SA PREUVE. Le retrait depuis le
    // Baustellen-Postfach détache le fichier du Beleg et le range dans
    // `dateiPapierkorb` (ln/managementRepository.js, `tankbelegDateiLoeschen`) :
    // le binaire n'a jamais bougé, on le RACCROCHE ici. Sans cette ligne, la
    // corbeille rendait un montant sans le justificatif qui le prouve — c'est-
    // à-dire tout sauf ce que promet le n°430.
    const korb = alt.dateiPapierkorb && alt.dateiPapierkorb.fileId ? alt.dateiPapierkorb : null;
    const neu = { ...alt, geloescht: false, deletedAt: null,
      ...(korb ? { dateiId: korb.fileId, dateiGeloescht: false, dateiPapierkorb: null } : {}),
      wiederhergestelltAm: jetzt, wiederhergestelltVon: bearbeiter || null,
      revisionen: [...(alt.revisionen || []), revision], updatedAt: jetzt };
    await sSet(FUELREQ_KEY, { ...S,
      belege: S.belege.map((b) => (b.id === belegId ? neu : b)) });
    // La pièce est rentrée : on lui rend le chantier que le retrait lui avait
    // coupé, sauf si un humain en a écrit un autre entre-temps — le dernier
    // geste humain gagne, même règle que `belegAutoZuordnen`.
    let zuordnungZurueck = false;
    try {
      const korbZ = alt.zuordnungPapierkorb;
      if (korbZ && typeof korbZ === "object") {
        const w = await zuordnungAendern(belegId, (alt) => (alt ? undefined : korbZ)); // 27.10.2026 (audit, défaut 8) : « sauf si un humain en a écrit un autre » se juge dans la file de la clé
        if (w.geschrieben) {
          // (l'attribution photographiée est rendue, sur la carte relue)
          zuordnungZurueck = true;
          // Le sidecar a son propre lecteur : sans ce réveil, les Kosten du
          // Baustellenkasten restent à leur ancien total jusqu'au rechargement.
          try { queryClient.invalidateQueries({ queryKey: ["ln", "tankbelegzuordnung"] }); }
          catch { /* hors React */ }
        }
      }
    } catch (e) { console.warn("[kraftstoff] Zuordnung zurückgeben", e); }
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_wiederhergestellt",
      akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: belegId,
      vorher: "geloescht", nachher: neu.status || "eingereicht", grund: clean(grund),
      dateien: neu.dateiId ? [neu.dateiId] : undefined,
      details: { betrag: neu.belegBetrag == null ? null : euro(neu.belegBetrag),
        quelle: neu.quelle || "postfach", note: neu.note || null,
        // Le Verlauf dit si le montant recompte sur un chantier, ou seulement
        // s'il redevient lisible : les deux ne valent pas la même chose.
        zuordnung: zuordnungZurueck,
        geloeschtVon: alt.geloeschtVon || null, geloeschtAm: alt.deletedAt || null } });
    // La cloche à celui dont la file regagne une pièce à contrôler.
    await melde({ an: "dispo:kraftstoff", typ: "tankbeleg_wiederhergestellt", prioritaet: "wichtig",
      id: "ks-tankbeleg-zurueck:" + belegId, seit: jetzt,   // NUIT 21.11 : l'instant de l'acte dans la cloche — une seconde restauration au même motif re-sonne
      titel: "Tankbeleg wiederhergestellt",
      text: `${neu.belegBetrag == null ? "—" : euro(neu.belegBetrag)} — ${clean(grund)}`,
      ziel: { view: "fuel" } });
    return neu;
  },

  // ==========================================================
  //  Côté GESTIONNAIRE (Leitstand) — miroir exact des RPCs P3.
  // ==========================================================

  /** Tout ce que voit le gestionnaire : TOUTES les anfragen (jointes
   *  transaction + beleg), les konten, les bewegungen et les chats. */
  /** Clause 419 ④ : le seuil d alerte, en pour cent au-dessus de
   *  l estimation de la semaine. Absent = le defaut de la maison (20 %). */
  async verbrauchRegeln() {
    const S = norm(await fuelreqGeteilt(() => sGet(FUELREQ_KEY, null)));
    return verbrauchRegelnAus(S);   // T40 e5 : corps déplacé vers fuelreqRein.js (Weg-Toleranz : wegToleranzWert, seule autorité)
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
  },

  /** Le Kraftstoff-Manager regle le seuil : rien n est bloque pour l alarme
   *  (jusqu a 500 %), mais la Freigabe auto plafonne a +100 % (logic.js). */
  async verbrauchRegelnSpeichern({ schwelleProzent, akteur = null, rolle = null, schreibRechte = null } = {}) {
    const rf = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error("Kein Schreibrecht „Kraftstoff“ — die Toleranz wurde entzogen");
    const wert = Number(String(schwelleProzent == null ? "" : schwelleProzent).replace(",", "."));
    if (!(wert > 0) || wert > 500)
      throw new Error("Schwelle muss zwischen 1 und 500 % liegen");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = S.verbrauchRegeln || {};
    const gerundet = Math.round(wert * 10) / 10;
    // BUGS-947 S151-7 — LE SEUIL QUI DISPARAISSAIT EN S ECRIVANT. La porte
    // controlait `wert`, pas le nombre REELLEMENT pose : 0,04 passait le
    // `> 0`, s arrondissait a 0 au dixieme, et le lecteur juste au-dessus
    // (`+r.schwelleProzent > 0 ? … : VERBRAUCH_SCHWELLE_STANDARD`) tient 0
    // pour « jamais regle » et rend les 20 % standard. Le manager reglait
    // 0,04 %, l ecran lui montrait 20 %, et personne ne pouvait le voir.
    // Le controle porte donc sur la valeur ECRITE, dans les bornes que le
    // refus annonce deja mot pour mot.
    if (!(gerundet >= 1) || gerundet > 500)
      throw new Error("Schwelle muss zwischen 1 und 500 % liegen");
    // Le second clic trouve le meme seuil deja pose : rien ne s ecrit, et
    // le Verlauf ne porte pas deux fois la meme decision (doctrine K1690).
    if (+alt.schwelleProzent === gerundet) return { ...alt, unveraendert: true };
    // `...alt` : la Weg-Toleranz (champs wegToleranz*) survit à l'écriture du
    // seuil — deux règles, UN objet, aucune n'efface l'autre.
    const neu = { ...alt, schwelleProzent: gerundet, gesetztVon: clean(akteur) || null,
      gesetztAm: new Date().toISOString() };
    await sSet(FUELREQ_KEY, { ...S, verbrauchRegeln: neu });
    try { await logEreignis({ domaene: "kraftstoff", aktion: "verbrauch_schwelle_gespeichert",
      ref: "kraftstoff:verbrauchRegeln",
      vorher: `${String(+alt.schwelleProzent > 0 ? alt.schwelleProzent : VERBRAUCH_SCHWELLE_STANDARD).replace(".", ",")} %`,
      nachher: `${String(neu.schwelleProzent).replace(".", ",")} %`,
      details: { schwelleProzent: neu.schwelleProzent, akteur: neu.gesetztVon } }); } catch (err) { console.warn("[kraftstoff] Verlauf", err); } // best-effort (ln/repository.js:34)
    return neu;
  },

  /** ORDRE DE PROPRIETAIRE (24.10) — la Weg-Toleranz du Vorschlag : % ajouté au
   *  TRAJET (km) dans km × Verbrauch/100 × Preis (logic.js#betragVorschlag).
   *  Même porte de droit que le seuil ; 0 est PERMIS (la formule d'hier) ;
   *  bornes 0–100 % sur la valeur ÉCRITE (leçon S151-7). */
  async wegToleranzSpeichern({ wegToleranzProzent, akteur = null, rolle = null, schreibRechte = null } = {}) {
    const rf = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error("Kein Schreibrecht „Kraftstoff“ — die Toleranz wurde entzogen");
    // Une valeur ABSENTE ne s'invente pas en 0 (leçon R15/A7 : « fehlt » ne
    // tombe pas dans sa propre garde) — Number("") vaudrait 0 en silence.
    if (wegToleranzProzent == null || String(wegToleranzProzent).trim() === "")
      throw new Error("Weg-Toleranz muss zwischen 0 und 100 % liegen");
    const wert = Number(String(wegToleranzProzent).replace(",", "."));
    const gerundet = Math.round(wert * 10) / 10;
    if (!Number.isFinite(gerundet) || gerundet < 0 || gerundet > 100)
      throw new Error("Weg-Toleranz muss zwischen 0 und 100 % liegen");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = S.verbrauchRegeln || {};
    // Second clic sur la même tolérance : rien ne s'écrit, le Verlauf ne
    // porte pas deux fois la même décision (doctrine K1690).
    if (alt.wegToleranzProzent != null && +alt.wegToleranzProzent === gerundet)
      return { ...alt, unveraendert: true };
    // `...alt` : le seuil d'alerte (schwelleProzent) survit — deux règles,
    // UN objet, aucune n'efface l'autre.
    const neu = { ...alt, wegToleranzProzent: gerundet, wegToleranzVon: clean(akteur) || null,
      wegToleranzAm: new Date().toISOString() };
    await sSet(FUELREQ_KEY, { ...S, verbrauchRegeln: neu });
    try { await logEreignis({ domaene: "kraftstoff", aktion: "weg_toleranz_gespeichert",
      ref: "kraftstoff:verbrauchRegeln",
      vorher: alt.wegToleranzProzent == null
        ? `${String(WEG_TOLERANZ_STANDARD).replace(".", ",")} % (Standard)`
        : `${String(+alt.wegToleranzProzent).replace(".", ",")} %`,
      nachher: `${String(neu.wegToleranzProzent).replace(".", ",")} %`,
      details: { wegToleranzProzent: neu.wegToleranzProzent, akteur: neu.wegToleranzVon } }); } catch (err) { console.warn("[kraftstoff] Verlauf", err); } // best-effort (ln/repository.js:34)
    return neu;
  },

  // HOTFIX-FLOTTE K-PROGNOSE (11.11.2026) — LE LIVRE DE LA SEMAINE : la
  // Begründung par semaine (texte, auteur = profil, horodatage, Verlauf) et
  // le classement d'une dépense par le Tank-Manager. Même magasin que les
  // règles (state:fuelreq), même file sérialisée, même porte de droit.
  async wochenBuch() {
    const S = norm(await fuelreqGeteilt(() => sGet(FUELREQ_KEY, null)));
    const ob = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
    return { begruendungen: ob(S.wochenBegruendungen), klassen: ob(S.ausgabeKlassen) };
  },

  async wochenBegruendungSpeichern({ weekTag, text, akteur = null, akteurId = null, rolle = null, schreibRechte = null } = {}) {
    const rf = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error("Kein Schreibrecht „Kraftstoff“ — die Begründung wurde nicht gespeichert");
    const f = begruendungFehler({ weekTag, text });
    if (f) throw new Error(f);
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alle = { ...(S.wochenBegruendungen || {}) };
    const alt = alle[weekTag] || null;
    if (alt && clean(alt.text) === clean(text)) return { ...alt, unveraendert: true };
    const neu = begruendungEintrag(alt, { text, akteur, akteurId, rolle, am: new Date().toISOString() });
    alle[weekTag] = neu;
    await sSet(FUELREQ_KEY, { ...S, wochenBegruendungen: alle });
    try { await logEreignis({ domaene: "kraftstoff", aktion: "wochen_begruendung_gespeichert",
      ref: `kraftstoff:woche:${weekTag}`, vorher: alt ? alt.text : null, nachher: neu.text,
      details: { weekTag, akteur: neu.von, akteurId: neu.vonId } }); } catch (err) { console.warn("[kraftstoff] Verlauf", err); } // best-effort
    return neu;
  },

  async ausgabeKlassieren({ anfrageId, typ, akteur = null, akteurId = null, rolle = null, schreibRechte = null } = {}) {
    const rf = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error("Kein Schreibrecht „Kraftstoff“ — die Zuordnung wurde nicht gespeichert");
    const f = klasseFehler({ anfrageId, typ });
    if (f) throw new Error(f);
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alle = { ...(S.ausgabeKlassen || {}) };
    const alt = alle[anfrageId] || null;
    if (alt && alt.typ === typ) return { ...alt, unveraendert: true };
    const neu = { typ, von: clean(akteur) || null, vonId: akteurId || null, am: new Date().toISOString() };
    alle[anfrageId] = neu;
    await sSet(FUELREQ_KEY, { ...S, ausgabeKlassen: alle });
    try { await logEreignis({ domaene: "kraftstoff", aktion: "ausgabe_klassiert",
      ref: `kraftstoff:anfrage:${anfrageId}`, vorher: alt ? alt.typ : null, nachher: typ,
      details: { anfrageId, typ, akteur: neu.von } }); } catch (err) { console.warn("[kraftstoff] Verlauf", err); } // best-effort
    return neu;
  },

  async leitstand() {
    const S = norm(await fuelreqGeteilt(() => sGet(FUELREQ_KEY, null)));
    return leitstandAus(S);   // T40 e5 : corps déplacé vers fuelreqRein.js
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
  },

  /** Miroir de la RPC anfrage_annehmen : notiz OBLIGATOIRE, betrag fixé par
   *  le gestionnaire (les DEUX montants restent stockés), transaction +
   *  Beleg 'fehlt', Aufrechnung du saldo négatif si freigeschaltet. */
  async annehmen({ anfrageId, betragFreigegeben, notiz, bearbeiter, freigegebenFuer = null, fahrtenFreigegeben = null, fahrtenAbgesagt = null,
                   rolle = null, schreibRechte = null, geschrieben: geschriebenArg = null, doppelGrund = null }, { geschrieben = geschriebenArg } = {}) {
    // S71 (05.09.2026) — le droit AVANT le magasin : un rôle à qui la maison
    // vient de retirer `kraftstoff` ne libère plus rien, sur sa session vivante.
    const rf = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const S = norm(await sGet(FUELREQ_KEY, null));
    const a = S.anfragen.find((x) => x.id === anfrageId);
    if (!a) throw new Error("Anfrage nicht gefunden");
    if (a.status !== "eingereicht") throw new Error("Anfrage bereits bearbeitet (Status " + a.status + ")");
    if (!clean(notiz)) throw new Error("Bearbeitungs-Notiz ist Pflicht (Dokumentation der Annahme)");
    // AUD-D11-401 (04.11.2026) : une Schicht déjà payée ne se paie pas une seconde fois
    // en silence — la seconde Freigabe exige un motif, qui entre dans la Notiz (Verlauf).
    const fahrtFehler = fahrtenFreigabeFehler(a, fahrtenFreigegeben); if (fahrtFehler) throw new Error(fahrtFehler); const fahrtenFrei = Array.isArray(a.fahrten) && a.fahrten.length ? (Array.isArray(fahrtenFreigegeben) ? fahrtenFreigegeben.map((f) => ({ schichtId: clean(f.schichtId), wege: +f.wege })) : fahrtenDerAnfrage(a).map((f) => ({ schichtId: f.schichtId, wege: f.wege }))) : undefined; const schonFrei = schichtBereitsFreigegeben(S.anfragen, fahrtenFrei ? { ...a, fahrten: fahrtenFrei } : a); const absageAn = !!fahrtenFrei && tagAbsageAn(); const absageFehler = absageAn ? tagAbsageFehler(a, fahrtenFrei, fahrtenAbgesagt) : null; if (absageFehler) throw new Error(absageFehler); const abgesagt = absageAn ? abgesagtSchreiben(a, fahrtenAbgesagt) : [];   /* T45.2 (AN) : chaque jour non accordé a son motif — même règle que le serveur */ // cs4n : l'accord est TOUJOURS écrit par le Manager (défaut = tout ce qui est demandé)
    if (schonFrei && !clean(doppelGrund))
      throw new Error(`${DOPPEL_FREIGABE_FEHLER} (${euro(rund2(schonFrei.betragFreigegeben ?? 0))})`);
    if (schonFrei) notiz = `${clean(notiz)} · Zweite Freigabe für dieselbe Schicht: ${clean(doppelGrund)}`;
    // 03.09.2026 · R15/A7 — « FEHLT » NE TOMBAIT PAS DANS SA PROPRE GARDE.
    // `rund2(null)` vaut 0 et `0 >= 0` passe : un montant ABSENT (formulaire
    // coupé, rejeu d'outbox tronqué, appel hors écran) devenait une Freigabe
    // de 0,00 € — transaction à 0 €, Tankbeleg « fehlt » et ses Mahnungen
    // 3/7/14 pour un plein jamais payé, et une cloche « freigegeben: 0,00 € »
    // au Mitarbeiter. Le zéro VOULU reste permis (n°108, Fahrgemeinschaft) ;
    // l'absence, non — un montant qu'on n'a pas reçu ne s'invente pas.
    if (betragFreigegeben == null || String(betragFreigegeben).trim() === ""
        || !Number.isFinite(+betragFreigegeben))
      throw new Error("Freigegebener Betrag fehlt oder ist negativ");
    const betrag = rund2(betragFreigegeben);
    if (!(betrag >= 0)) throw new Error("Freigegebener Betrag fehlt oder ist negativ");
    // ============================================================
    //  04.09.2026 — LE VERROU DU MOIS CLOS SUR LES PORTES ANCIENNES.
    //
    //  Les SEPT portes de retour de ce module appellent `monatsTor` depuis la
    //  ronde 6 ; les CINQ portes qui décident en premier — celle-ci, `ablehnen`,
    //  `belegPruefen`, `lohnabzugVorschlagen`, `lohnabzugBestaetigen` — ne le
    //  faisaient pas. Le résultat était à l'envers de la règle : on ne pouvait
    //  plus CORRIGER une erreur dans un mois arrêté, mais on pouvait encore y
    //  libérer de l'argent neuf. Une Freigabe est une écriture de paie (elle
    //  fabrique un versement, une Aufrechnung, une dette au compte) : elle ne se
    //  glisse pas derrière une clôture.
    //
    //  Le mois est celui de la SCHICHT (sinon du dépôt) — même lecture que les
    //  portes de retour, `monatDerAnfrage`. Le doute ne refuse jamais : date
    //  illisible ou magasin muet laissent passer (`monatsTor`).
    // ============================================================
    await monatsTor(monatDerAnfrage(a));

    // Aufrechnung (cahier §15) : saldo négatif défalqué UNIQUEMENT si freigeschaltet.
    const konto = (S.konten || {})[a.maId] || {};
    const saldo = saldoAus(S.bewegungen.filter((b) => b.maId === a.maId));
    const aufrechnung = konto.aufrechnungFreigeschaltet && saldo < 0
      ? rund2(Math.min(betrag, -saldo)) : 0;
    const auszahlung = rund2(betrag - aufrechnung);

    const jetzt = new Date().toISOString();
    const tx = { id: uid(), anfrageId, betrag: auszahlung, gesendetAm: jetzt, gesendetVon: bearbeiter || null };
    const beleg = { id: uid(), transaktionId: tx.id, dateiId: null,
      belegBetrag: null, betragGesendet: auszahlung, betragAusgezahlt: betrag, ocrBetrag: null, ocrStatus: null,
      status: "fehlt", erinnerungsStufe: 1, createdAt: jetzt, verbuchtDifferenz: 0 };
    await sSet(FUELREQ_KEY, {
      ...S,
      anfragen: S.anfragen.map((x) => x.id === anfrageId
        ? { ...x, status: "angenommen", betragFreigegeben: betrag, bearbeitungNotiz: clean(notiz), bearbeiter: bearbeiter || null,
            freigegebenFuer: (Array.isArray(freigegebenFuer) && freigegebenFuer.length) ? freigegebenFuer : null, fahrtenFreigegeben: fahrtenFrei, ...(abgesagt.length ? { fahrtenAbgesagt: abgesagt } : {}) }
        : x),
      transaktionen: [...S.transaktionen, tx],
      belege: [...S.belege, beleg],
      bewegungen: aufrechnung > 0
        ? [...S.bewegungen, { id: uid(), maId: a.maId, betrag: aufrechnung, grund: "aufrechnung",
            refId: tx.id, notiz: null, createdAt: jetzt }]
        : S.bewegungen,
    }); ksAnfrageGlockeWeg(anfrageId);   // NUIT 21.11 (n°188 c) : sous clé, la demande tranchée quitte la cloche du Manager (tâche de fond)
    // ============================================================
    //  12.08 · DÉFAUT n°108 — LE REFUS TOTAL S'EXPLIQUE, LE REFUS PARTIEL NON.
    //
    //  S-053 : « le manager accorde un montant DIFFÉRENT, avec motif — le MA
    //  voit le montant ET le motif. » Mesuré à l'écran : Vorschlag 11,23 €,
    //  freigegeben 8,00 €, motif exigé et saisi… et l'avis au Mitarbeiter
    //  disait seulement « Gesendet: 8,00 €. Bitte Tankbeleg einreichen. »
    //
    //  Il apprenait le montant. Pas qu'il avait été rogné de 3,23 €, pas
    //  pourquoi.
    //
    //  Le contraste tranche la question : `ablehnen` — le refus TOTAL —
    //  envoie `Grund: …` depuis toujours. Rogner un montant est un refus
    //  PARTIEL, et il partait muet. L'écran allait jusqu'à qualifier ce motif
    //  de `Pflicht` et le déclarer « für Teamleitung/GF/Administrator
    //  sichtbar » : tout le monde, sauf la personne dont c'est l'argent.
    //
    //  On ne transmet le motif QUE s'il y a écart. Sans écart, la note
    //  documente l'acceptation pour l'interne (c'est le libellé même du
    //  champ) — l'envoyer à chaque fois serait du bruit, pas de la
    //  transparence.
    // ============================================================
    quittiert(geschrieben, { anfrageId, transaktionId: tx.id, tankbelegId: beleg.id, betragFreigegeben: betrag, auszahlung, aufrechnung }); const abw = a.betragVorschlag != null ? rund2(betrag - a.betragVorschlag) : 0;
    const weicht = a.betragVorschlag != null && Math.abs(abw) >= 0.005;
    const anMa = ({ an: "ma:" + a.maId, typ: "kraftstoff_anfrage_angenommen", prioritaet: "wichtig",
      titel: `Kraftstoff freigegeben: ${euro(betrag)}`,
      text: `Gesendet: ${euro(auszahlung)}.`
        + (weicht ? ` Abweichung zum Vorschlag (${euro(a.betragVorschlag)}): `
          + `${abw > 0 ? "+" : ""}${euro(abw)} — Grund: ${clean(notiz)}` : "")
        + (aufrechnung > 0 ? ` Aufrechnung offener Differenzen: ${euro(aufrechnung)}.` : "")
        + (fahrtenFrei ? ` Freigegeben für: ${fahrtenText(fahrtenFreigegebenDer({ ...a, status: "angenommen", fahrtenFreigegeben: fahrtenFrei }), { immer: true })}.` : "") + (abgesagt.length ? ` Abgesagt: ${absageText(fahrtenAbgesagtDer({ ...a, status: "angenommen", fahrtenAbgesagt: abgesagt }))}.` : "") + (vollVerrechnet({ auszahlung, aufrechnung }) ? " " + VOLL_VERRECHNET_HINWEIS : " Bitte Tankbeleg einreichen."),   // KS-08 · 10-K4 : la Freigabe toute mangée par l'Aufrechnung le dit
      ziel: { tab: "antr" } });
    await meldeAlle([anMa, ...ueberwachungAvise(a, betrag)]);
    // JOSAN-P1-021 — l'ACCEPTATION non plus n'entrait pas au Verlauf. C'est
    // pourtant elle qui libère l'argent : montant accordé, versement,
    // compensation d'un solde négatif. Le §1 la nomme parmi « les validations,
    // confirmations, annulations, refus et changements de statut ».
    await logEreignis({ domaene: "kraftstoff", aktion: "anfrage_angenommen",
      akteur: bearbeiter || "Kraftstoff", ref: anfrageId,
      details: { vorher: "eingereicht", nachher: "angenommen", maId: a.maId,
        // BUGS-947 S151-8 : une Anfrage range son montant demande sous
        // `betragVorschlag` (voir `einreichen`) — jamais sous `betrag`. Le
        // Verlauf de l acceptation portait donc TOUJOURS null, et l ecart
        // entre demande et accord etait illisible dans la trace.
        betragBeantragt: a.betragVorschlag ?? null, betragFreigegeben: betrag,
        auszahlung, aufrechnung, notiz: clean(notiz), ...(abgesagt.length ? { fahrtenAbgesagt: abgesagt } : {}) } });
    return { anfrageId, transaktionId: tx.id, tankbelegId: beleg.id,
      betragFreigegeben: betrag, auszahlung, aufrechnung };
  },

  /** Miroir de la RPC anfrage_ablehnen : motif OBLIGATOIRE, notification MA. */
  /** PDF SUPPLÉMENTAIRE sur un Beleg existant (cahier §7 : plusieurs PDF
   *  par demande — un deuxième ticket retrouvé se NACHREICHT, il n'écrase
   *  jamais le premier).
   *
   *  DÉFAUT n°249 — cette commande était écrite, documentée et testée, et
   *  AUCUN écran ne pouvait l'appeler (famille (iii), 2ᵉ occurrence après le
   *  n°248). N'ayant jamais rencontré d'écran, elle n'avait jamais eu à
   *  affronter les deux règles d'argent du module :
   *
   *  ① L'OCR N'EST QU'UN VORSCHLAG (Wortlaut 17.07 : « lecture automatique du
   *     montant sur la photo, mais ça doit être un Vorschlag validé par celui
   *     qui s'occupe des carburants »). Elle faisait GRANDIR `belegBetrag` —
   *     le montant qui FAIT FOI — avec le montant LU. Le MA n'avait aucun
   *     moyen de déclarer ce que son ticket portait vraiment : la machine
   *     décidait à sa place, dans le seul module dont chaque écran répète
   *     « Deine Eingabe zählt ». C'est désormais `belegBetrag` (sa saisie) qui
   *     s'ajoute ; l'OCR s'archive à côté, pour la Prüfung.
   *
   *  ② UN BELEG QUI GRANDIT REND DE L'ARGENT. La dette portée au konto au
   *     dépôt (`tankbeleg_differenz`) a été calculée sur l'ANCIEN montant.
   *     Sans rebooking, un ticket retrouvé laissait la dette intacte : le MA
   *     restait débiteur d'un euro qu'il venait de justifier. Même mécanique
   *     que la Prüfung — `verbuchtDifferenz` porte ce qui est déjà passé au
   *     compte, seul le DELTA est écrit.
   *
   *  ③ GARDE DE PHASE au point de passage unique (convention n°239/n°245 :
   *     elle tient quel que soit l'appelant). Après la Prüfung, le montant est
   *     tranché et l'Anfrage close — la faire grandir en douce rouvrirait une
   *     décision sans décideur. On refuse AVEC LE MOTIF (n°xxx : un refus
   *     exige son motif), le fil de discussion reste ouvert pour la suite. */
  async belegErgaenzen({ transaktionId, dateiId, dateiIds = [], belegBetrag = null,
    ocrBetrag = null, ocrTickets = [], ocrNichtGelesen = [], clientRequestId = null }, akteur) {
    const neueDateien = [dateiId, ...(Array.isArray(dateiIds) ? dateiIds : [])].filter(Boolean);
    if (!neueDateien.length) throw new Error("Datei fehlt");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = S.belege.find((b) => b.transaktionId === transaktionId); if (hatTeile(alt)) return teilStattNachreichen({ transaktionId, dateiId, dateiIds, belegBetrag, ocrBetrag, ocrTickets, ocrNichtGelesen, clientRequestId }, akteur);   // M9 (01.12) kraftstoff-mehrere-belege (hier : « Beleg nachreichen » sur un Beleg à Teile = un Teilbeleg de plus ; clé AUS ou mode tables : refus net)
    if (!alt) throw new Error("Kein Beleg zu dieser Transaktion"); if ((clientRequestId && (alt.ergaenzungIds || []).includes(clientRequestId)) || neueDateien.every((d) => (alt.dateien || [alt.dateiId]).includes(d))) return { beleg: alt, korrektur: 0 }; // 27.10.2026 (défaut 2) : le rejeu (même clef d'envoi, ou fichiers déjà portés) rend le Beleg tel quel — avant les gardes de phase, une réponse perdue n'est pas un refus
    // ③ — chaque refus dit POURQUOI, et ce qu'il faut faire à la place.
    if (alt.status === "fehlt")
      throw new Error("Noch kein Tankbeleg eingereicht — bitte zuerst den Beleg senden");
    const teilRest = alt.status === "geprueft" && belegTeilannahmeAn() && teilOffen(alt);   // M3 28.11 (kraftstoff:beleg_teilannahme_1128, AUS = false) : le reste ouvert d'une Teilannahme se nachreicht après la Prüfung
    if (alt.status !== "eingereicht" && !teilRest)
      throw new Error("Tankbeleg bereits geprüft — Nachreichen nicht mehr möglich (Status "
        + alt.status + "). Bitte im Chat zur Transaktion melden.");
    const tx = S.transaktionen.find((t) => t.id === alt.transaktionId);
    const a = tx && S.anfragen.find((x) => x.id === tx.anfrageId);
    const maId = (tx && tx.maId) || (a && a.maId) || null;
    // 17.09.2026 (Gate Sweep ④) — le complément S'AJOUTE au montant du Beleg
    // (`summe`, plus bas) et déplace donc la différence portée au konto :
    // même mois, même verrou que le dépôt.
    await monatsTor(a ? monatDerAnfrage(a) : monatAus(tx && tx.createdAt));

    const dateien = [...new Set([...(alt.dateien || [alt.dateiId].filter(Boolean)), ...neueDateien])];
    // ① la saisie du MA fait foi ; l'OCR s'accumule à côté, en Vorschlag.
    if (belegBetrag != null && belegBetrag !== "" && +belegBetrag < 0) throw new Error("Betrag ist negativ");   // 11.11.2026 (M4)
    const zusatz = belegBetrag == null || belegBetrag === "" ? 0 : rund2(+belegBetrag || 0);
    const summe = rund2((+alt.belegBetrag || 0) + zusatz);
    const ocrSumme = ocrBetrag == null
      ? (alt.ocrBetrag == null ? null : alt.ocrBetrag)
      : rund2((+alt.ocrBetrag || 0) + (+ocrBetrag || 0));
    // ② rebooking : seul le DELTA par rapport à ce qui est déjà au compte.
    const verbucht = alt.verbuchtDifferenz != null ? alt.verbuchtDifferenz
      : Math.min(belegDifferenz(alt.belegBetrag, belegBasis(alt)), 0);
    const neuDiff = vorschussAbgeschlossen(S, tx) ? verbucht : Math.min(belegDifferenz(summe, belegBasis(alt)), 0);   // 06.11.2026 (K02/K03) : avance tranchée → rien ne bouge au compte
    const delta = rund2(neuDiff - verbucht);

    const jetzt = new Date().toISOString(); const frischeDateien = neueDateien.filter((d) => !(alt.dateien || [alt.dateiId]).includes(d)); const neuSha = await belegShasLesen(frischeDateien); const doppel = await doppelTor(S, { id: null, dateiId: frischeDateien[0] || null, dateien: frischeDateien, dateienSha256: neuSha, ocrTickets, belegBetrag: zusatz, createdAt: jetzt }, { transaktionId, maId, akteur, weg: "nachreichen" });   // 27.10.2026 (R3.2) : le Nachreichen n'ajoute pas un Beleg déjà envoyé — ni un autre, ni une page déjà jointe à celui-ci
    const beleg = { ...alt, dateien, belegBetrag: summe, dateienSha256: [...new Set([...(alt.dateienSha256 || []), ...neuSha])],
      ocrBetrag: ocrSumme, ...(clientRequestId ? { ergaenzungIds: [...(alt.ergaenzungIds || []), clientRequestId] } : {}),
      ocrStatus: ocrSumme == null ? alt.ocrStatus : (alt.ocrStatus || "vorschlag"),
      ocrTickets: [...(alt.ocrTickets || []), ...(Array.isArray(ocrTickets) ? ocrTickets : [])],
      // MESURÉ À L'ÉCRAN, sur le chunk du correctif — un garde-fou qui cachait
      // le manque. `ocrLuecken` a DEUX régimes : tant que `ocrNichtGelesen`
      // est ABSENT (les Belege d'avant le n°242), il DÉDUIT les trous des
      // tickets sans montant ; dès que le champ existe, il ne fait plus
      // confiance qu'à lui. Ajouter naïvement la seule nouvelle mesure
      // transformait donc « absent » en « présent mais partiel », et le
      // gestionnaire PERDAIT un doute qu'il avait avant : le
      // `P-T55-beleg-C-unleserlich.pdf` a disparu de son avertissement au
      // premier nachreichen. On repart de l'AUTORITÉ (`ocrLuecken`), pas du
      // champ brut, et on dédoublonne par nom de fichier.
      ocrNichtGelesen: (() => {
        // Les DEUX régimes réunis, jamais l'un à la place de l'autre :
        //  · MESURÉ  — ce que le client a constaté au dépôt (un fichier qui
        //    fait échouer la lecture ne produit AUCUN ticket : rien en aval ne
        //    peut le déduire — c'est le n°242) ;
        //  · DÉDUIT  — les tickets dont le montant n'a pas pu être lu ; on le
        //    tire de l'autorité `ocrLuecken`, en la privant du champ mesuré
        //    pour la forcer sur sa branche de déduction.
        const ohneMessung = { ...alt };
        delete ohneMessung.ocrNichtGelesen;
        const abgeleitet = ocrLuecken(ohneMessung).dateien;
        const gemessen = (Array.isArray(alt.ocrNichtGelesen) ? alt.ocrNichtGelesen : [])
          .map((x) => ({ datei: (x && x.datei) || "", ticket: !!(x && x.ticket) }));
        const neue = (Array.isArray(ocrNichtGelesen) ? ocrNichtGelesen : [])
          .map((x) => ({ datei: (x && x.datei) || "", ticket: !!(x && x.ticket) }));
        const gesehen = new Set();
        return [...abgeleitet, ...gemessen, ...neue].filter((x) => {
          if (gesehen.has(x.datei)) return false;
          gesehen.add(x.datei); return true;
        });
      })(),
      verbuchtDifferenz: neuDiff, ...(teilRest ? { status: "eingereicht" } : {}) };   // M3 28.11 : Teilannahme — le Beleg repart en Prüfung (AUS : {})
    // 15.10.2026 · D1 (Gate Sweep ⑦) — LE MÊME FICHIER REDÉPOSÉ N'EST PAS UN
    // COMPLÉMENT. La garde du dessus (`alt.status !== "eingereicht" → refus`)
    // porte sur un statut que le SUCCÈS DE CETTE PORTE NE DÉPLACE PAS : un
    // Beleg complété reste « eingereicht ». Le second appel passait donc, et
    // n'écrivait rien — `dateien` est un `new Set`, le même fichier n'y entre
    // pas deux fois ; sans `belegBetrag` la somme ne bouge pas ; `delta` vaut
    // 0, donc aucune Bewegung — mais la cloche « bitte erneut prüfen » repartait
    // au gestionnaire, sans `id`, donc elle S'EMPILAIT : on le rappelait sur un
    // dossier qui n'avait pas changé. Une garde de transition ne suffit pas à
    // tenir une porte : il faut qu'elle surveille quelque chose que le succès
    // déplace. Ici, c'est le CONTENU qui tranche. Un vrai complément (fichier
    // neuf, montant, ticket OCR) change `beleg` et passe comme avant.
    if (JSON.stringify(beleg) === JSON.stringify(alt)) return { beleg: alt, korrektur: 0 };
    await sSet(FUELREQ_KEY, {
      ...S,
      belege: S.belege.map((b) => (b.id === alt.id ? beleg : b)), ...(doppel.freigabe ? { doppelFreigaben: freigabeVerbrauchen(S, doppel, alt.id, jetzt) } : {}),
      ...(teilRest && a ? { anfragen: S.anfragen.map((x) => (x.id === a.id && x.status === "abgeschlossen" ? { ...x, status: "beleg_erhalten" } : x)) } : {}),   // M3 28.11 : Teilannahme (AUS : rien)
      bewegungen: delta !== 0 && maId
        ? [...S.bewegungen, { id: uid(), maId, betrag: delta, grund: "korrektur",
            refId: alt.id, notiz: `Beleg nachgereicht: ${euro(summe)}`, createdAt: jetzt }]
        : S.bewegungen,
    });
    await logEreignis({ domaene: "kraftstoff", aktion: "beleg_ergaenzt", akteur: akteur || "Mitarbeiter",
      ref: alt.id, details: { transaktionId, dateien: dateien.length,
        betragVorher: alt.belegBetrag, betragNachher: summe, kontoKorrektur: delta } });
    // Le gestionnaire décide sur pièces : si une pièce arrive après qu'il a
    // ouvert la Prüfung, il doit l'apprendre — sinon il tranche sur un dossier
    // périmé (même raison que le n°242).
    await melde({ ...glockeIdWennAn("tankbeleg-ergaenzt:" + alt.id), an: "dispo:kraftstoff", typ: "tankbeleg_ergaenzt", prioritaet: "info",   // n°1061-a : idem
      titel: "Tankbeleg nachgereicht — bitte erneut prüfen",
      text: `${dateien.length} Datei(en) · Beleg jetzt ${euro(summe)} (gesendet ${euro(alt.betragGesendet)})`,
      ziel: { view: "fuel" } });
    await zuVielMelden(maId, delta); if (delta !== 0 && maId)
      await melde({ an: "ma:" + maId, typ: "tankbeleg_korrektur", prioritaet: "info",
        titel: "Tankbeleg-Konto angepasst",
        text: `Nachgereichter Beleg: ${euro(summe)} — Konto um ${euro(delta)} angepasst.`,
        ziel: { tab: "antr" } });
    return { beleg, korrektur: delta };
  },

  /** BELEGVERLUST — cahier §7 : « une fois par mois et par personne,
   *  enregistrable par le SEUL Tank-Manager ». Clôt la chasse au Beleg
   *  (badge + Mahnungen s'arrêtent), tracé avec motif. */
  async belegverlustErfassen({ transaktionId, grund }, akteur, rolle) {
    if (!clean(grund)) throw new Error("Der Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const tx = S.transaktionen.find((t) => t.id === transaktionId);
    if (!tx) throw new Error("Transaktion nicht gefunden");
    const a = S.anfragen.find((x) => x.id === tx.anfrageId);
    const maId = tx.maId || (a && a.maId);
    const monat = heuteMonat();
    const verluste = S.belegverluste || [];
    // §4.3 — profil, limite mensuelle et MOTIF DU REFUS viennent d'un seul
    // endroit. Le message dit désormais combien de fois et sur quelle limite,
    // au lieu de « nur EINMAL » quelle que soit la règle réglée.
    const pruefung = belegverlustPruefung({ maId, monat, verlauf: verluste,
      istTankManager: rechtOderStandard("sonder.fehlendes_geld_buchen", rolle, ["kraftstoff", "master"]) });   // Koordinator #36 6493588078 (A4) : das bestehende Recht « Fehlendes Geld / Belegverlust buchen », ohne Migration
    if (!pruefung.erlaubt) throw new Error(pruefung.grund);
    // BUGS-947 S152-1 : une Anfrage range le nom sous `name` (voir
    // `einreichen`) ; `maName` n existe que sur les pieces du Leitstand. La
    // trace du Belegverlust restait donc anonyme — un maId nu — alors que
    // c est precisement la piece qu on relit pour defendre un refus.
    const eintrag = { id: uid(), maId, maName: (a && (a.maName || a.name)) || null, monat,
      transaktionId, grund: clean(grund), akteur: akteur || "Kraftstoff", ts: new Date().toISOString() };
    await sSet(FUELREQ_KEY, { ...S,
      belegverluste: [...verluste, eintrag],
      anfragen: S.anfragen.map((x) => (x.id === tx.anfrageId ? { ...x, belegVerlust: true } : x)) });
    verlustGlockenWeg(verluste, transaktionId); await logEreignis({ domaene: "kraftstoff", aktion: "belegverlust", akteur: eintrag.akteur,
      grund: eintrag.grund, ref: transaktionId, details: { maId, monat } });
    return eintrag;
  },

  /** ARGENT MANQUANT — cahier §7 : « avance non remboursée sur Schicht
   *  annulée ». Le Tank-Manager tranche (Wortlaut 34) : la somme devient
   *  une dette au compte du MA — même canal que la Tankbeleg-Differenz,
   *  donc même remontée vers la coupure de salaire (Wortlaut 24). */
  async vorschussFehlend({ transaktionId, grund, schreibRechte = null }, akteur, rolle) {
    // BUGS-947 S147-5 : la liste etait recopiee en dur ici, et la surcharge
    // SCHREIBRECHTE des Stammdaten — la decision ECRITE de la maison — n etait
    // pas regardee. `darfFehlendesGeldBuchen` est le MEME predicat que celui
    // de l ecran : sans surcharge, le Wortlaut 34 tient mot pour mot (seul le
    // Tank-Manager, et le master) ; avec une surcharge qui nomme un role, elle
    // est suivie. Le refus garde sa phrase.
    if (!darfFehlendesGeldBuchen(rolle, schreibRechte))
      throw new Error("Fehlendes Geld bucht NUR der Kraftstoff-Manager");
    if (!clean(grund)) throw new Error("Der Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const tx = S.transaktionen.find((t) => t.id === transaktionId);
    const aF = (S.anfragen || []).find((x) => tx && x.id === tx.anfrageId) || null; if (!tx || !(+tx.betrag > 0 || +(aF && aF.betragFreigegeben) > 0)) throw new Error("Transaktion nicht gefunden");   // 27.10.2026 : une Freigabe entièrement compensée (0 € envoyé) se réclame aussi
    // 11.11.2026 (M1.c-kraft, M1) : « déjà acté » = une écriture que RIEN n'a contre-passée (même prédicat que
    // `vorschussAlsSchuld`). Jugé sur toute écriture, le second « fehlendes Geld » après un storno rendait null sans
    // rien écrire — et l'écran soldait la Rückzahlung : l'avance était perdue.
    if ((S.bewegungen || []).some((bw) => bw.grund === "storno_vorschuss" && bw.refId === transaktionId
      && !(S.bewegungen || []).some((x) => x && x.grund === "storno_vorschuss_storno" && x.refId === bw.id)))
      return null; // idempotent — déjà acté
    const a = S.anfragen.find((x) => x.id === tx.anfrageId);
    const maId = tx.maId || (a && a.maId);
    const jetzt = new Date().toISOString();
    // 17.09.2026 (Gate Sweep ④) — cette porte POSE une Bewegung négative sur
    // le compte carburant : de l'argent, dans le mois de la demande. Le retour
    // (`bewegungStornieren`) demande déjà ce verrou ; l'aller le devait aussi.
    // Après le droit et après l'idempotence (K035) : une porte qui juge le
    // magasin avant le droit a déjà ouvert.
    // AUDIT 08.12 (G17) : le mois jugé est celui de l ÉCRITURE (aujourd hui, Berlin), plus celui de la demande — une avance d un mois clos se constate encore.
    await monatsTor(String(berlinTag(jetzt) || jetzt).slice(0, 7)); const teilRest = teilOffenerBetrag(S, tx.anfrageId); const rest = rund2(-rueckforderungBetrag(teilRest != null ? { betragFreigegeben: teilRest } : a && a.betragFreigegeben != null ? a : { betragFreigegeben: tx.betrag }, teilRest != null ? null : S.belege.find((b) => b.transaktionId === transaktionId && !b.geloescht))); if (!(rest < 0)) throw new Error("Der Betrag steht bereits vollständig als Beleg-Differenz auf dem Kraftstoff-Konto");   // 27.10.2026 (défaut 1) : la différence déjà portée par le Beleg ne se compte pas deux fois — seul le RESTE devient fehlendes Geld
    const bewegung = { id: uid(), maId, betrag: rest, grund: "storno_vorschuss",
      refId: transaktionId, notiz: clean(grund), createdAt: jetzt };
    await sSet(FUELREQ_KEY, { ...S,
      bewegungen: [...S.bewegungen, bewegung],
      anfragen: S.anfragen.map((x) => (x.id === tx.anfrageId ? { ...x, fehlendesGeld: true } : x)) });
    await logEreignis({ domaene: "kraftstoff", aktion: "vorschuss_fehlend", akteur: akteur || "Kraftstoff",
      grund: clean(grund), ref: transaktionId,
      details: { maId, betrag: rund2(tx.betrag), gebucht: rest } }); await belegGlockenZurueckziehen(S, tx.anfrageId); if (maId) await melde({ an: "ma:" + maId, typ: "kraftstoff_fehlendes_geld", prioritaet: "wichtig", id: `ks-fehlendes-geld:${transaktionId}:${maId}`, titel: "Fehlendes Geld auf deinem Kraftstoff-Konto", text: `${euro(-rest)} — ${clean(grund)}. Der Betrag steht als offene Schuld auf deinem Kraftstoff-Konto (Saldo ${euro(saldoAus([...S.bewegungen, bewegung].filter((b) => b.maId === maId)))}).`, ziel: { tab: "antr", bereich: "kraftstoff" } }); // 27.10.2026 (défauts 4 et 5) : la chasse au Beleg s'arrête, et la dette SONNE chez l'homme — la boîte de dialogue le promet
    return bewegung;
  },

  async ablehnen({ anfrageId, grund, bearbeiter, rolle = null, schreibRechte = null, geschrieben: geschriebenArg = null }, { geschrieben = geschriebenArg } = {}) {
    // S71 (05.09.2026) — voir `annehmen` : fermer la demande d'un homme est
    // une décision de carburant, elle demande le droit du domaine.
    const rf = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const S = norm(await sGet(FUELREQ_KEY, null));
    const a = S.anfragen.find((x) => x.id === anfrageId);
    if (!a) throw new Error("Anfrage nicht gefunden");
    if (a.status !== "eingereicht") throw new Error("Anfrage bereits bearbeitet (Status " + a.status + ")");
    if (!clean(grund)) throw new Error("Ablehnungsgrund ist Pflicht");
    // 04.09.2026 — le verrou du mois clos (voir `annehmen`). Un REFUS aussi est
    // une écriture de paie : il ferme définitivement un remboursement de frais
    // réels, et sa porte de retour (`anfrageWiederOeffnen`) refuse déjà sur un
    // mois arrêté. Refuser d'un côté ce qu'on laisse entrer de l'autre ne
    // protège rien.
    await monatsTor(monatDerAnfrage(a));
    await sSet(FUELREQ_KEY, {
      ...S,
      anfragen: S.anfragen.map((x) => x.id === anfrageId
        ? { ...x, status: "abgelehnt", ablehnungsgrund: clean(grund), bearbeiter: bearbeiter || null }
        : x),
    }); quittiert(geschrieben, { anfrageId, status: "abgelehnt" }); ksAnfrageGlockeWeg(anfrageId);   // NUIT 21.11 (n°188 c) : idem au refus
    await melde({ an: "ma:" + a.maId, typ: "kraftstoff_anfrage_abgelehnt", prioritaet: "wichtig",
      titel: "Kraftstoff-Anfrage abgelehnt", text: `Grund: ${clean(grund)}`, ziel: { tab: "antr" } });
    // AUDIT 06.08 (JOSAN-P1-021) — le REFUS n'était daté nulle part. Le §1
    // exige, dans TOUS les modules, un Verlauf portant « date complète, heure,
    // utilisateur, ancien et nouveau statut, motif » pour « les validations,
    // confirmations, annulations, REFUS et changements de statut ».
    // Le Mitarbeiter recevait la cloche ; l'entreprise, elle, n'avait aucune
    // trace de qui avait refusé, ni quand. Un refus qu'on ne peut pas dater
    // ne se défend pas.
    await logEreignis({ domaene: "kraftstoff", aktion: "anfrage_abgelehnt",
      akteur: bearbeiter || "Kraftstoff", ref: anfrageId, vorher: "eingereicht", nachher: "abgelehnt", grund: clean(grund),   // 05.11.2026 (Gate Sweep, AUDIT) : le motif à sa place (verlauf.js:22), pas seulement dans details
      details: { vorher: "eingereicht", nachher: "abgelehnt", grund: clean(grund),
        // BUGS-947 S151-8 (second site) : meme champ, meme trou.
        maId: a.maId, betragBeantragt: a.betragVorschlag ?? null } });
    return { anfrageId, status: "abgelehnt" };
  },

  // ============================================================
  //  04.09.2026 — PROPRIETAIRE, 02 h 40 : « ce n'est pas possible de WIEDER
  //  BEARBEITEN quelque chose de déjà tranché ».
  //
  //  La carte mesurée est une Kraftstoff-Anfrage refusée (T4-MA-STORNO,
  //  Vorschlag 6,98 €, « Freigegeben — », Ablehnungsgrund). Deux lignes
  //  l'enfermaient : `LeitstandAnfragen.jsx#offen` (« eingereicht » seul) et
  //  la garde `ablehnen`/`annehmen` (« Anfrage bereits bearbeitet »). Décidée,
  //  la carte n'avait plus un seul bouton — et la porte aurait de toute façon
  //  refusé. Neuf décisions sur onze de ce module étaient dans ce cas.
  //
  //  La maison écrit pourtant la doctrine inverse depuis longtemps, deux fois :
  //    · `projekte/nachtrag.js` — « un refus se retravaille, il ne s'efface pas » ;
  //    · `antraege/timeline.js` — `abgelehnt: ["pruefung"]`, même phrase.
  //  Elle vaut désormais ici. RÈGLE POSÉE (Proprietaire, 04.09) : toute décision
  //  tranchée reste RÉVISABLE par un rôle habilité, avec un MOTIF obligatoire,
  //  une ligne de Verlauf avant/après, la cloche au demandeur, et le refus si
  //  le mois de paie est clos.
  //
  //  CE QUE CES PORTES NE FONT PAS : elles n'effacent rien. Le refus reste
  //  lisible dans `revisionen` — rouvrir n'est pas réécrire l'histoire, c'est
  //  la continuer (même principe que la photo du Monatsabschluss, qui survit
  //  à la réouverture du mois).
  // ============================================================

  /** Rouvrir une Anfrage REFUSÉE : elle retourne dans la file du gestionnaire.
   *  `abgelehnt → eingereicht`, le chemin exact de `antraege` (`abgelehnt →
   *  pruefung`). Une demande ACCEPTÉE ne passe pas par ici : son argent est
   *  parti, c'est `freigabeKorrigieren` qui la reprend. */
  async anfrageWiederOeffnen({ anfrageId, grund, bearbeiter, rolle, schreibRechte = null }) {
    const rf = revisionRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const a = S.anfragen.find((x) => x.id === anfrageId);
    if (!a) throw new Error("Anfrage nicht gefunden");
    if (a.status !== "abgelehnt")
      throw new Error("Nur eine abgelehnte Anfrage wird wieder geöffnet (Status " + a.status + ")");
    const monat = monatDerAnfrage(a);
    await monatsTor(monat);
    const jetzt = new Date().toISOString();
    const revision = { id: uid(), aktion: "wieder_geoeffnet", vorher: "abgelehnt",
      nachher: "eingereicht", grund: clean(grund), akteur: bearbeiter || null,
      betragAlt: a.betragFreigegeben ?? null, betragNeu: null,
      ablehnungsgrundAlt: a.ablehnungsgrund || null, ts: jetzt };
    const neu = { ...a, status: "eingereicht", ablehnungsgrund: null,
      // Le refus n'est pas effacé : il descend dans l'historique de la carte.
      revisionen: [...(a.revisionen || []), revision], updatedAt: jetzt };
    await sSet(FUELREQ_KEY, { ...S,
      anfragen: S.anfragen.map((x) => (x.id === anfrageId ? neu : x)) });
    // n°158 — l'acte laisse sa trace AVANT/APRÈS, avec son auteur et son motif.
    await logEreignis({ domaene: "kraftstoff", aktion: "anfrage_wieder_geoeffnet",
      akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: anfrageId,
      vorher: "abgelehnt", nachher: "eingereicht", grund: clean(grund),
      details: { mitarbeiter: a.name || a.maId, monat,
        ablehnungsgrundAlt: revision.ablehnungsgrundAlt } });
    // La cloche au DEMANDEUR : c'est sa demande qui repart. Id déterministe —
    // une seconde réouverture remplace l'annonce, elle ne la double pas.
    await melde({ an: "ma:" + a.maId, typ: "kraftstoff_anfrage_revision", prioritaet: "wichtig",
      id: "ks-anfrage-revision:" + anfrageId, seit: jetzt,   // NUIT 21.11 : l'instant de l'acte — une seconde réouverture au même motif re-sonne
      titel: "Deine Kraftstoff-Anfrage wird erneut geprüft",
      text: `${clean(grund)}`, ziel: { tab: "antr", bereich: "kraftstoff" } });
    return neu;
  },

  /** Corriger le montant DÉJÀ LIBÉRÉ d'une Anfrage acceptée (S71 : 30,00 € →
   *  33,50 €). L'Aufrechnung éventuelle est un fait acquis : elle ne bouge
   *  pas, c'est le versement qui suit le nouveau montant. Le Tankbeleg déjà
   *  CONTRÔLÉ ferme la porte — son écart est verbucht, on ne le rejoue pas. */
  async freigabeKorrigieren({ anfrageId, betragNeu, grund, bearbeiter, rolle, schreibRechte = null, stand = null }) {
    const rf = revisionRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    if (betragNeu == null || String(betragNeu).trim() === "" || !Number.isFinite(+betragNeu))
      throw new Error("Freigegebener Betrag fehlt oder ist negativ");
    const betrag = rund2(betragNeu);
    if (!(betrag >= 0)) throw new Error("Freigegebener Betrag fehlt oder ist negativ");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const a = S.anfragen.find((x) => x.id === anfrageId);
    if (!a) throw new Error("Anfrage nicht gefunden");
    const tx = S.transaktionen.find((t) => t.anfrageId === anfrageId) || null;
    const beleg = tx ? S.belege.find((b) => b.transaktionId === tx.id) || null : null;
    // 12.10.2026 · n°470 — UN REFUS QUI NE NOMMAIT PAS SA SORTIE, ET UN GARDE
    //  QUI NE SE LISAIT JAMAIS. Mesuré ce jour, la chaîne des états : une
    //  Anfrage passe de `angenommen` à `beleg_erhalten` dès que le Tankbeleg
    //  arrive, puis à `abgeschlossen` quand il est contrôlé. Ce garde-ci
    //  n'accepte que `angenommen` : dès le dépôt du Beleg, il refuse, et le
    //  garde du Beleg contrôlé plus bas ne pouvait donc JAMAIS parler.
    //
    //  La phrase, elle, s'arrêtait au constat : « Nur eine angenommene Anfrage
    //  wird korrigiert (Status abgeschlossen) ». Elle ne disait pas que le
    //  montant se corrige encore, par la porte du Beleg : rouvrir sa Prüfung
    //  (motif obligatoire), puis le contrôler avec le bon montant, l'écart
    //  partant au Lohnabzug comme pour toute différence de Tankbeleg. Sans
    //  cette phrase, le refus se lit comme une impasse, et la personne
    //  corrige à côté ou laisse l'erreur — de l'argent, et toujours dans le
    //  même sens. Même règle que le verrou du mois, qui dit sa sortie
    //  (« zuerst den Monat wieder öffnen »).
    if (a.status !== "angenommen") {
      const ausweg = beleg
        ? " Der Tankbeleg ist schon da: den Betrag über den Beleg korrigieren"
          + " (Prüfung wieder öffnen mit Grund, dann mit dem richtigen Betrag prüfen)."
        : "";
      throw new Error("Nur eine angenommene Anfrage wird korrigiert (Status " + a.status + ")." + ausweg);
    }
    // Deuxième barrière, pour une Anfrage restée `angenommen` alors que son
    // Beleg est déjà contrôlé : l'état ne devrait pas exister, le garde reste.
    if (beleg && beleg.status === "geprueft")
      throw new Error("Der Tankbeleg ist bereits geprüft — die Freigabe ist verbucht."
        + " Zuerst die Prüfung wieder öffnen (mit Grund), dann prüfen.");
    const alt = a.betragFreigegeben == null ? null : rund2(a.betragFreigegeben);
    // Ne pas journaliser un no-op (durchfuehrung/repository.js). Le même
    // montant re-signé n'est pas une décision : rien n'est écrit, rien ne sonne.
    if (alt != null && rund2(betrag - alt) === 0) return a; if (stand != null && String(stand) !== freigabeStand(a)) throw new Error(`Kollision: ${FUELREQ_KEY} — die Freigabe wurde inzwischen geändert (gelesen ${stand}, jetzt ${freigabeStand(a)}). Bitte neu laden und erneut korrigieren.`); // 05.11.2026 · LOT 10 (Drehbuch 02.12 cas-sitzung-b) : garde CAS — une lecture périmée est refusée, collision nommée, rien n'est écrasé ; APRÈS le no-op (le double clic déjà écrit reste un no-op) ; sans `stand`, l'ancien comportement
    const monat = monatDerAnfrage(a); const zuFk = freigabeSperrText(S, tx, vorschussAbgeschlossen(S, tx)); if (zuFk) throw new Error(zuFk);   // 24.12.2026 : schon zurückgefordert — die Senkung käme als zweite Schuld dazu
    await monatsTor(monat);
    // L'Aufrechnung passée reste : `betrag_freigegeben − versé` la porte.
    const aufrechnung = (alt != null && tx) ? rund2(alt - rund2(tx.betrag)) : 0;
    const auszahlungNeu = rund2(betrag - aufrechnung);
    if (auszahlungNeu < 0)
      throw new Error("Der neue Betrag liegt unter der bereits verrechneten Aufrechnung");
    const jetzt = new Date().toISOString();
    const revision = { id: uid(), aktion: "freigabe_korrigiert", vorher: "angenommen",
      nachher: "angenommen", grund: clean(grund), akteur: bearbeiter || null,
      betragAlt: alt, betragNeu: betrag, ts: jetzt }; const kontoBw = freigabeKorrekturBewegung(S, tx, auszahlungNeu, a.maId, `Freigabe korrigiert: ${alt == null ? "—" : euro(alt)} → ${euro(betrag)}`, jetzt); // 27.10.2026 (défaut 3) : l'argent est déjà parti — la baisse devient une dette au compte, la hausse reprend d'abord cette dette
    await sSet(FUELREQ_KEY, { ...S,
      anfragen: S.anfragen.map((x) => (x.id === anfrageId
        ? { ...x, betragFreigegeben: betrag,
            revisionen: [...(x.revisionen || []), revision], updatedAt: jetzt }
        : x)),
      transaktionen: tx
        ? S.transaktionen.map((t) => (t.id === tx.id ? { ...t, betrag: auszahlungNeu } : t))
        : S.transaktionen,
      // Le Beleg attend un justificatif POUR CE MONTANT : la relance et l'écart
      // se calculent sur `betragGesendet`. Le laisser à l'ancien chiffre ferait
      // réclamer au Mitarbeiter un ticket qui ne correspond plus à rien.
      belege: beleg
        ? S.belege.map((b) => (b.id === beleg.id ? { ...b, betragGesendet: auszahlungNeu, betragAusgezahlt: betrag } : b))
        : S.belege, ...(kontoBw ? { bewegungen: [...S.bewegungen, kontoBw] } : {}),
    });
    await logEreignis({ domaene: "kraftstoff", aktion: "freigabe_korrigiert",
      akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: anfrageId,
      vorher: alt == null ? null : euro(alt), nachher: euro(betrag), grund: clean(grund),
      details: { mitarbeiter: a.name || a.maId, monat, betragAlt: alt, betragNeu: betrag,
        auszahlung: auszahlungNeu, aufrechnung, toleranz: (() => { const schwelleProzent = +(S.verbrauchRegeln || {}).schwelleProzent > 0 ? +S.verbrauchRegeln.schwelleProzent : VERBRAUCH_SCHWELLE_STANDARD; return { schwelleProzent, innerhalb: !korrekturBrauchtHand({ betragVorschlag: a.betragVorschlag, betragNeu: betrag, schwelleProzent }) }; })() } }); // TRAIN 5 (#6) : la tolerance qui a joue et son verdict, calcules ICI sur le reglage du magasin (meme regle pure que l ecran) — jamais sur la parole de l ecran
    // C'est SON argent : il apprend le nouveau montant et le motif.
    await melde({ an: "ma:" + a.maId, typ: "kraftstoff_freigabe_korrigiert", prioritaet: "wichtig",
      id: "ks-freigabe-korrektur:" + anfrageId,
      titel: "Freigegebener Betrag korrigiert",
      text: `${alt == null ? "—" : euro(alt)} → ${euro(betrag)} — ${clean(grund)}` + (kontoBw ? ` · Kraftstoff-Konto ${kontoBw.betrag > 0 ? "+" : ""}${euro(kontoBw.betrag)}` : ""),
      ziel: { tab: "antr", bereich: "kraftstoff" } });
    return { anfrageId, betragAlt: alt, betragNeu: betrag, auszahlung: auszahlungNeu };
  }, /** 25.12.2026 (JUMEAU-1) : « Rückgängig » auf eine Freigabe öffnet die Anfrage wieder (freigabeZurueck1225.js) ; eine Zeile, damit die Zeilennummern bleiben. */ /** Dieselbe Prüfung, ohne zu schreiben : null oder der Satz, warum es nicht mehr geht. */ async freigabeZurueckPruefen({ anfrageId, stand = null }) { const S = norm(await sGet(FUELREQ_KEY, null)), a = S.anfragen.find((x) => x.id === anfrageId), tx = S.transaktionen.find((t) => t.anfrageId === anfrageId) || null, zu = freigabeZurueckSperre(S, a, { vorschuss: vorschussAbgeschlossen(S, tx), stand }); if (zu) return zu; try { await monatsTor(monatDerAnfrage(a)); return null; } catch (e) { return clean(e && e.message) || null; } }, async freigabeZuruecknehmen({ anfrageId, grund, bearbeiter, rolle, schreibRechte = null, stand = null }) { const rf = revisionRechtFehler(rolle, schreibRechte); if (rf) throw new Error(rf); if (!clean(grund)) throw new Error("Grund ist Pflicht"); const S = norm(await sGet(FUELREQ_KEY, null)), a = S.anfragen.find((x) => x.id === anfrageId), tx = S.transaktionen.find((t) => t.anfrageId === anfrageId) || null, zu = freigabeZurueckSperre(S, a, { vorschuss: vorschussAbgeschlossen(S, tx), stand }); if (zu) throw new Error(zu); await monatsTor(monatDerAnfrage(a)); const jetzt = new Date().toISOString(), n = freigabeZurueckRechnen(S, a, { grund: clean(grund), akteur: bearbeiter || null, jetzt, uid }); await sSet(FUELREQ_KEY, n.S); await logEreignis({ domaene: "kraftstoff", aktion: "freigabe_zurueckgenommen", akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: anfrageId, vorher: n.betragAlt == null ? "angenommen" : `angenommen, ${euro(n.betragAlt)}`, nachher: "eingereicht", grund: clean(grund), details: { mitarbeiter: a.name || a.maId, monat: monatDerAnfrage(a), betragAlt: n.betragAlt, aufrechnung: n.aufrechnung } }); await melde({ an: "ma:" + a.maId, typ: "kraftstoff_anfrage_revision", prioritaet: "wichtig", id: "ks-anfrage-revision:" + anfrageId, seit: jetzt, titel: "Deine Kraftstoff-Anfrage wird erneut geprüft", text: `Die Freigabe${n.betragAlt == null ? "" : ` über ${euro(n.betragAlt)}`} ist zurückgenommen: ${clean(grund)}`, ziel: { tab: "antr", bereich: "kraftstoff" } }); return n.anfrage; },

  /** Miroir de la RPC tankbeleg_pruefen : le gestionnaire TRANCHE — OCR repris
   *  seulement sur décision explicite (ocrUebernommen), correction manuelle
   *  (betragFinal), sinon la saisie du MA reste. L'écart avec la différence
   *  déjà portée au saldo est rebooké (bewegung 'korrektur'). */
  async belegPruefen({ belegId, betragFinal, ocrUebernommen, bearbeiter,
    rolle = null, schreibRechte = null }) {
    // ============================================================
    //  BUGS-947 S147-1 / S152-2 — LA PLUS LOURDE ECRITURE D ARGENT DU MODULE,
    //  ET ELLE N AVAIT NI DROIT NI NOMBRE.
    //
    //  ① Aucune serrure de role, alors que `vorschussFehlend` et
    //  `pruefungWiederOeffnen` en ont une : la Prüfung FIXE le montant qui
    //  compte et rebooke la difference au compte du Mitarbeiter. Un homme a qui
    //  la Geschäftsführung venait de retirer le droit « Kraftstoff » pouvait
    //  encore corriger des montants et porter des dettes (recit S71).
    //  ② Et `betragFinal` passait droit dans `rund2` : une valeur non
    //  numerique y devenait NaN, et ce NaN entrait dans la correction de
    //  solde — un compte de salarie ne se repare pas d un NaN.
    // ============================================================
    const rfBP = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rfBP) throw new Error(rfBP);
    if (betragFinal != null && !Number.isFinite(+betragFinal))
      throw new Error("Betrag ist keine Zahl");
    if (betragFinal != null && betragFinal !== "" && +betragFinal < 0)   // 11.11.2026 (M4) : la garde de `annehmen`, ici aussi
      throw new Error("Betrag ist negativ");
    const S = norm((arguments[0] && arguments[0][TEILE_S]) || await sGet(FUELREQ_KEY, null));   // M9 (01.12) kraftstoff-mehrere-belege (hier : la clôture d'un Beleg à Teile reçoit l'état déjà calculé — UNE écriture)
    const b = S.belege.find((x) => x.id === belegId);
    if (!b) throw new Error("Tankbeleg nicht gefunden");
    if (b.status !== "eingereicht") throw new Error("Tankbeleg nicht prüfbar (Status " + b.status + ")");   if (hatTeile(b) && !(arguments[0] && arguments[0][TEILE_ABSCHLUSS])) throw new Error(TEILE_SPERRE_TEXT); if (hatTeile(b) && (teilWartet(b) || !abschliessbar(b))) throw new Error(ABSCHLUSS_OFFEN_TEXT);   // M9 (01.12) kraftstoff-mehrere-belege (hier : un Beleg à Teile ne se prüft QUE par « Beleg abschließen » — jamais deux écritures)
    if (ocrUebernommen && b.ocrBetrag == null) throw new Error("Kein OCR-Betrag vorhanden — Übernahme nicht möglich"); if (betragFinal != null && betragFinal !== "" && b.belegBetrag === undefined && b.betragGesendet === undefined && b.betragAusgezahlt === undefined) throw new Error(PRUEFUNG_BETRAG_VERDECKT_TEXT);   // 28.11.2026 · M3 audit KV : sous kraftstoff:geld_einsatzleitung_maske = "an" (prod), la part de l'Einsatzleitung n'a aucun montant et le serveur les REMET à l'écriture (20261111422100) — un « Betrag korrigieren » devenait une Prüfung au montant du Mitarbeiter, Anfrage close, « Geprüfter Betrag: <saisie> » annoncé (banc kraftstoff-pruefung-maske-pglite) ; refusé à la porte, la Prüfung sans correction reste permise
    const tx = S.transaktionen.find((t) => t.id === b.transaktionId);
    const a = tx && S.anfragen.find((x) => x.id === tx.anfrageId);
    if (!a) throw new Error("Anfrage zum Tankbeleg nicht gefunden");
    // 04.09.2026 — le verrou du mois clos (voir `annehmen`). La Prüfung FIXE le
    // montant qui compte et rebooke la différence au compte du Mitarbeiter :
    // c'est l'écriture d'argent la plus lourde du module. `pruefungWiederOeffnen`
    // la protégeait déjà ; la décision première, non.
    await monatsTor(monatDerAnfrage(a));

    const final = ocrUebernommen ? rund2(b.ocrBetrag)
      : betragFinal != null ? rund2(betragFinal)
      : b.belegBetrag;
    const verbucht = b.verbuchtDifferenz != null ? b.verbuchtDifferenz
      : Math.min(belegDifferenz(b.belegBetrag, belegBasis(b)), 0);
    const neu = vorschussAbgeschlossen(S, tx) ? verbucht : Math.min(rund2(final - belegBasis(b)), 0);   // 06.11.2026 (K02/K03) : avance tranchée → la Prüfung ne rebooke rien
    const delta = rund2(neu - verbucht);

    const jetzt = new Date().toISOString();
    await sSet(FUELREQ_KEY, {
      ...S,
      belege: S.belege.map((x) => x.id === belegId
        ? { ...x, belegBetrag: final,
            ocrStatus: x.ocrBetrag == null ? x.ocrStatus : (ocrUebernommen ? "uebernommen" : "korrigiert"),
            status: "geprueft", geprueftVon: bearbeiter || null, geprueftAm: jetzt,
            verbuchtDifferenz: neu }
        : x),
      anfragen: S.anfragen.map((x) => x.id === a.id ? { ...x, status: "abgeschlossen" } : x),
      bewegungen: delta !== 0
        ? [...S.bewegungen, { id: uid(), maId: a.maId, betrag: delta, grund: "korrektur",
            refId: belegId, notiz: `Prüfung: Beleg ${euro(final)}`, createdAt: jetzt }]
        : S.bewegungen,
    });
    // 14.10.2026 · LAUF 4 · D1 — LA PRÜFUNG SONNE TOUJOURS, ET PAS SEULEMENT
    //  QUAND L'ARGENT BOUGE (`D-AVIS-QUI-NE-PART-PAS`, 3 gestes :
    //  `2026-12-03|kraftstoff|beleg-pruefen|nr7#v3`, `nr11#v3`, `nr26#v3`).
    //
    //  L'avis était sous condition d'argent : `if (delta !== 0)`. Quand le
    //  montant contrôlé ÉGALE ce qui avait été versé, rien ne partait — alors
    //  que la porte vient de mettre le ticket à `geprueft`, de FERMER la
    //  demande, de fixer le montant qui compte et de classer le justificatif.
    //  Le Mitarbeiter ne l'apprenait jamais : LA BONNE NOUVELLE ÉTAIT MUETTE,
    //  et seule la correction sonnait. Code N1 du catalogue, « le tore décide
    //  et ne prévient personne ».
    //
    //  L'asymétrie était interne au module, et c'est elle qui tranche : les
    //  trois autres décisions sur une demande sonnent SANS condition —
    //  `annehmen`, `ablehnen`, `revisionAnfordern`. La Prüfung est une
    //  décision comme elles.
    //
    //  DEUX AVIS DISTINCTS, JAMAIS DEUX À LA FOIS, et le second ne MENT pas :
    //  sans correction il ne parle pas de correction, il dit le montant
    //  retenu. Un avis qui annoncerait un ajustement de compte inexistant
    //  serait pire que le silence qu'il remplace.
    //  15.10.2026 · D1 — ET LA CLÉ DE LA PIÈCE SUR LES DEUX BRANCHES, parce
    //  que « jamais deux à la fois » doit être MÉCANIQUE et pas une intention.
    //  CE QUE ÇA PAIE : en coupant cette cloche en deux (plus haut, le
    //  14.10), j'ai fait monter de 8 à 9 les émissions SANS clé stable de ce
    //  fichier, et le compteur du Wortlaut 477 ③ « ne doit que baisser »
    //  (plafond 64, mesuré 65 sur ma branche contre 64 sur le socle). Un
    //  plafond est une GARDE : on ne le relève pas, on paie la dette.
    //  POURQUOI LA MÊME CLÉ POUR LES DEUX : c'est LE MÊME FAIT — la Prüfung
    //  de CE ticket — dit de deux façons selon que le compte bouge ou non.
    //  `sende` rend alors exactement ce que la phrase ci-dessus promet : même
    //  clé + même contenu → l'avis d'origine AVEC SA DATE DE NAISSANCE ; même
    //  clé + contenu neuf → la ligne est REMPLACÉE. L'homme ne porte donc
    //  jamais les deux avis contradictoires en même temps, et une Prüfung
    //  rejouée ne fait pas sonner une seconde cloche.
    const pruefGlocke = "tankbeleg-pruefung:" + belegId; if (glockeErledigtRaeumtAn()) { try { await notificationsRepository.zurueckziehenAlle(["tankbeleg-eingereicht:" + belegId, "tankbeleg-ergaenzt:" + belegId]); } catch (e) { console.warn("[kraftstoff] Prüf-Glocken zurückziehen", e); } }   // n°1061-a · glocke:erledigt_raeumt_1123 : geprüft → « eingereicht — bitte prüfen » et « nachgereicht » s'éteignent
    if (delta !== 0)
      await melde({ id: pruefGlocke,
        an: "ma:" + a.maId, typ: "tankbeleg_korrektur", prioritaet: "info",
        titel: "Tankbeleg korrigiert",
        text: `Geprüfter Betrag: ${euro(final)} — Konto um ${euro(delta)} angepasst.`,
        ziel: { tab: "antr" } });
    else if (pruefGlockeImmerAn())   // KS-11 (C5, train 41) : la cloche SANS correction est neuve → read_from["kraftstoff:pruefung_glocke_immer"] = "ein", STANDARD AUS (docs/schalter/kraftstoff-pruefung-glocke-immer.md)
      await melde({ id: pruefGlocke,
        an: "ma:" + a.maId, typ: "tankbeleg_geprueft", prioritaet: "info",
        titel: "Tankbeleg geprüft",
        text: `Geprüfter Betrag: ${euro(final)} — keine Korrektur, Anfrage abgeschlossen.`,
        ziel: { tab: "antr" } });
    // Wortlaut 25.07 (31) : « si ses documets sont approuver (tankbeleg par le
    // kraftstop) … le document par directement etre zugeordnet au baustelle
    // corrrespondant dans le baustellepostfach ».
    // Le classement se faisait au DÉPÔT, à partir de ce que le Mitarbeiter
    // déclarait. S'il ne déclarait rien, le justificatif restait orphelin pour
    // toujours — approuvé, payé, et rangé nulle part. L'approbation le range
    // maintenant elle-même, depuis la Schicht de sa demande.
    // Q7 (03.09) : le controle du ticket fixe le montant qui compte — il se lit
    // au Verlauf avec le montant retenu et la correction qui en decoule.
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_geprueft",
      ref: belegId, vorher: b.status || null, nachher: "geprueft",
      details: { mitarbeiter: a.maId, betrag: euro(final), gesendet: euro(b.betragGesendet),
        korrektur: delta !== 0 ? euro(delta) : null, ocrUebernommen: !!ocrUebernommen,
        wer: bearbeiter || null } });
    const zugeordnet = await belegAutoZuordnen(b, a, bearbeiter); await zuVielMelden(a.maId, delta);
    return { belegId, betragFinal: final, differenz: rund2(final - belegBasis(b)),
      korrektur: delta, zugeordnet };
  },

  // ---- Coupure sur salaire : proposer → confirmer / refuser (Wortlaut 24) ----

  /** Le Kraftstoff-Manager fait remonter la dette dans la paie du mois.
   *  Il PROPOSE, il ne coupe pas : la paie n'est pas son domaine. */
  async lohnabzugVorschlagen({ maId, maName, monat, bearbeiter, grund, rolle = null, schreibRechte = null }) {
    const rf = lohnabzugRechtStrengAn() ? entscheidungsRechtFehler(rolle, schreibRechte) : null; if (rf) throw new Error(rf);   // BA-05 · AB-60 : une retenue sur salaire est une décision d'ARGENT — même porte que `annehmen`
    const S = norm(await sGet(FUELREQ_KEY, null));
    if (!maId) throw new Error("Mitarbeiter fehlt");
    const schuld = schuldVon(S.bewegungen, maId);
    if (!(schuld > 0)) throw new Error("Keine offene Differenz — nichts abzuziehen");
    if ((S.lohnabzuege || []).some((l) => l.maId === maId && l.status === "vorgeschlagen"))
      throw new Error("Lohnabzug bereits vorgeschlagen");
    // 04.09.2026 — le verrou du mois clos (voir `annehmen`). Une retenue se
    // PROPOSE pour un mois de paie précis : la proposer sur un mois déjà arrêté
    // fabrique un travail que la Lohnbuchhaltung ne peut plus exécuter — la
    // confirmation, elle, refusera. Le refus arrive donc là où il se comprend.
    // S52 (05.09.2026) : le refus du mois clos nomme le mois SUIVANT — la
    // retenue n'oblige personne à rouvrir une clôture pour être portée.
    const abzugMonat = await ersterNichtGeschlossenerMonat(String(monat || monatKey()).slice(0, 7));   // AUDIT 08.12 (G1) : directement le premier mois ouvert (la paie libérée, elle, se juge à la confirmation)
    const weiter = folgeMonat(abzugMonat);
    await monatsTor(abzugMonat, weiter ? `den Abzug auf ${weiter} buchen` : "");
    const jetzt = new Date().toISOString();
    const neu = {
      id: uid(), maId, maName: maName || null,
      betrag: schuld, monat: abzugMonat,   // AUDIT 08.12 (G1) : le mois ouvert retenu
      grund: clean(grund) || "Tankbeleg-Differenz",
      status: "vorgeschlagen",
      // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ».
      vorgeschlagenVon: bearbeiter || null, vorgeschlagenAm: jetzt, createdAt: jetzt,
      bestaetigtVon: null, bestaetigtAm: null, ausgleichId: null, abgelehntGrund: null,
    };
    await sSet(FUELREQ_KEY, { ...S, lohnabzuege: [...(S.lohnabzuege || []), neu] });
    // La paie décide : c'est SA file, pas une diffusion générale.
    await melde({ an: "dispo:lohn", typ: "kraftstoff_lohnabzug", prioritaet: "wichtig",
      id: "ks-lohnabzug:" + neu.id,
      titel: `Lohnabzug prüfen: ${euro(neu.betrag)}`,
      text: `${neu.maName || maId} — ${neu.grund}. Bei Bestätigung wird das Kraftstoff-Konto auf 0 gesetzt.`,
      ziel: { view: "lohn" } });
    // Le Mitarbeiter apprend qu'une coupure est proposée AVANT qu'elle tombe.
    await melde({ an: "ma:" + maId, typ: "kraftstoff_lohnabzug", prioritaet: "wichtig",
      id: "ks-lohnabzug-ma:" + neu.id,
      titel: "Abzug vom Lohn vorgeschlagen",
      text: `${euro(neu.betrag)} — ${neu.grund}. Die Lohnbuchhaltung prüft; du wirst informiert.`,
      ziel: { tab: "antr", bereich: "kraftstoff" } });
    // 03.09.2026 — n°158 (banc SPUR). La PROPOSITION manquait au trio : ses
    // deux issues (bestaetigen, ablehnen) tracent depuis ce matin, l'ouverture
    // non — on relisait le verdict d'une retenue sans jamais retrouver qui
    // l'avait demandée, ni quand. Q7 : le montant proposé, qui n'est pas
    // toujours celui qui sera retenu (la confirmation le plafonne à la dette).
    await logEreignis({ domaene: "kraftstoff", aktion: "lohnabzug_vorgeschlagen",
      ref: neu.id, vorher: null, nachher: neu.status,
      details: { mitarbeiter: neu.maName || neu.maId, betrag: euro(neu.betrag),
        monat: neu.monat, grund: neu.grund, wer: bearbeiter || null } });
    return neu;
  },

  /** LE LOHN-MANAGER CONFIRME LA COUPURE → le compte revient à zéro.
   *  Le montant réellement crédité est PLAFONNÉ à la dette du moment : si une
   *  Aufrechnung est passée entre-temps, on ne rembourse jamais plus que dû —
   *  sinon la confirmation transformerait une dette en cadeau. */
  async lohnabzugBestaetigen({ id, bearbeiter, monat }) {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = (S.lohnabzuege || []).find((l) => l.id === id);
    if (!alt) throw new Error("Lohnabzug nicht gefunden");
    if (alt.status !== "vorgeschlagen") throw new Error("Lohnabzug bereits bearbeitet");
    // 04.09.2026 — le verrou du mois clos (voir `annehmen`). Ici l'argent SORT
    // de la fiche de paie : c'est la seule écriture du module qui coupe un
    // salaire. `lohnabzugStornieren` refusait déjà sur un mois arrêté — donc,
    // sans cette ligne, une retenue pouvait tomber dans un mois qu'on ne pouvait
    // plus défaire. Le mois visé prime sur celui de la proposition.
    // ------------------------------------------------------------
    //  Décision de Proprietaire du 10.11.2026 (audit tank-fuhrpark M4) : UNE PAIE « FREIGEGEBEN » NE CHANGE JAMAIS.
    //  La retenue tombait dans le mois visé même quand la ligne de paie de cet homme y était déjà libérée : le
    //  montant envoyé à la Lohnbuchhaltung changeait sous le cadenas, sans un mot. Elle est désormais REPORTÉE au
    //  premier mois suivant qui n'est pas libéré pour lui, et le Lohn reçoit une alerte. Aucun chiffre stocké
    //  n'est réécrit : seule la retenue NOUVELLE choisit son mois.
    // ------------------------------------------------------------
    const gewuenscht = String(monat || alt.monat || "").slice(0, 7);
    const zielMonat = await lohnabzugZielMonat(gewuenscht, alt.maId); const zuLb = await lohnzeileNeuSperre(zielMonat, alt.maId, true); if (zuLb) throw lohnSperrFehler(zuLb);   // 24.12.2026 : eine Freigabe, die nicht gelesen ist, gilt nicht als « offen »
    // 11.11.2026 (P053-1) : le refus nomme le mois SUIVANT, comme la proposition (S52) — une retenue proposée avant la
    // clôture n'oblige plus à rouvrir une paie ; rien n'est écrit dans le mois clos, le verrou reste.
    const weiterMonat = folgeMonat(zielMonat);
    await monatsTor(zielMonat, weiterMonat ? `den Abzug auf ${weiterMonat} buchen` : "");
    const verschobenVon = zielMonat !== gewuenscht ? gewuenscht : null;
    const jetzt = new Date().toISOString();
    const schuld = schuldVon(S.bewegungen, alt.maId);
    const betrag = rund2(Math.min(alt.betrag, schuld));
    if (!(betrag > 0)) throw new Error("Keine offene Differenz mehr — nichts abzuziehen"); const restNach = rund2(schuld - betrag);   // 24.12.2026 : die Glocken nennen den wirklichen Rest
    const ausgleich = {
      id: uid(), maId: alt.maId, betrag, grund: "lohnabzug", refId: alt.id,
      notiz: `${alt.grund} — mit Lohn ${zielMonat || alt.monat} verrechnet${verschobenVon ? ` (verschoben von ${verschobenVon}: Lohn dort schon freigegeben)` : ""}`,
      // La trace vit SUR la bewegung : le Verlauf du Mitarbeiter dit qui a coupé.
      zugeordnetVon: bearbeiter || null, zugeordnetAm: jetzt, createdAt: jetzt,
    };
    const neu = { ...alt, status: "bestaetigt", betrag,
      gekuerzt: betrag < alt.betrag ? alt.betrag : null,
      monat: zielMonat || monat || alt.monat, ...(verschobenVon ? { verschobenVon } : {}),
      bestaetigtVon: bearbeiter || null, bestaetigtAm: jetzt, ausgleichId: ausgleich.id };
    await sSet(FUELREQ_KEY, { ...S,
      bewegungen: [...S.bewegungen, ausgleich],
      lohnabzuege: (S.lohnabzuege || []).map((l) => (l.id === id ? neu : l)) });
    await glockeZurueckziehen("ks-lohnabzug:" + id);   // 06.11.2026 (AUDIT-KOSTEN K09) : la demande « Lohnabzug prüfen » est tranchée — elle quitte la Lohnbuchhaltung
    await melde({ an: "ma:" + alt.maId, typ: "kraftstoff_lohnabzug", prioritaet: "wichtig",
      id: "ks-lohnabzug-ma:" + id,
      titel: "Vom Lohn abgezogen",
      text: `${euro(betrag)} — ${alt.grund}, Lohn ${neu.monat}. ${restNach ? `Auf deinem Kraftstoff-Konto sind noch ${euro(restNach)} offen.` : "Dein Kraftstoff-Konto ist wieder ausgeglichen."}`,
      ziel: { tab: "antr", bereich: "kraftstoff" } });
    if (verschobenVon)   // décision Proprietaire 10.11 : le Lohn apprend le report
      await melde({ an: "dispo:lohn", typ: "kraftstoff_lohnabzug_verschoben", prioritaet: "wichtig",
        id: "ks-lohnabzug-verschoben:" + id,
        titel: "Lohnabzug verschoben — Lohn schon freigegeben",
        text: `${alt.maName || alt.maId}: ${euro(betrag)} (${alt.grund}) — Lohn ${verschobenVon} ist bereits freigegeben und bleibt unverändert; der Abzug läuft mit Lohn ${neu.monat}.`,
        ziel: { view: "lohn" } });
    await melde({ an: "dispo:kraftstoff", typ: "kraftstoff_lohnabzug", prioritaet: "normal",
      id: "ks-lohnabzug-kf:" + id,
      titel: "Lohnabzug bestätigt",
      text: `${alt.maName || alt.maId}: ${euro(betrag)} abgezogen — ${restNach ? `am Konto noch ${euro(restNach)} offen` : "Konto auf 0"}.`,
      ziel: { view: "fuel" } });
    // 03.09.2026 — PROPRIETAIRE TRANCHE (Q7). Les quatre décisions d'argent de ce
    // module étaient MUETTES : la retenue sur salaire se décidait, s'appliquait,
    // et le Verlauf de la maison n'en savait rien. Le cahier §1 n'exige que
    // « ancien et nouveau statut, motif » ; la décision ajoute LE MONTANT, parce
    // qu'une retenue sans son chiffre ne se relit pas : on saurait qu'on a coupé,
    // jamais combien. Le montant écrit est celui RÉELLEMENT retenu, plafonné à la
    // dette, jamais celui qui avait été proposé.
    await logEreignis({ domaene: "kraftstoff", aktion: "lohnabzug_bestaetigt",
      ref: id, vorher: alt.status, nachher: neu.status,
      details: { mitarbeiter: alt.maName || alt.maId, betrag: euro(betrag),
        gekuerzt: betrag < alt.betrag ? euro(alt.betrag) : null,
        monat: neu.monat, verschobenVon, grund: alt.grund, wer: bearbeiter || null } });
    return { lohnabzug: neu, ausgleich, verschobenVon, saldo: saldoAus(
      [...S.bewegungen, ausgleich].filter((b) => b.maId === alt.maId)) };
  },

  /** La paie refuse : la dette RESTE. Rien n'est écrit sur le compte. */
  /** Le refus d'une retenue sur salaire.
   *
   *  @grund-am-schirm modules/lohn/components/LohnabzuegeTab.jsx
   *
   *  17.09.2026 (Gate Sweep ⑤) — LE MOT SE DEMANDE A L'ECRAN, PAS ICI, et
   *  c'est une décision mesurée, pas un oubli : le banc n°237 la tient mot
   *  pour mot (« un refus sans motif écrit dit quand même que rien ne sera
   *  coupé »). Ce refus EST la seule nouvelle que le Mitarbeiter recevra —
   *  c'était exactement le défaut n°237, « le refus que personne
   *  n'apprenait ». Une porte qui lèverait faute de mot lui reprendrait la
   *  cloche qu'on vient de lui rendre, et la coupure resterait « en cours
   *  d'examen » pour toujours. L'écran nommé ci-dessus tient donc le bouton
   *  mort tant que le champ est vide (`disabled={busy || !clean(grund)}`), et
   *  la porte écrit le mot dès qu'il vient (`abgelehntGrund`). */
  async lohnabzugAblehnen({ id, grund, bearbeiter }) {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = (S.lohnabzuege || []).find((l) => l.id === id);
    if (!alt) throw new Error("Lohnabzug nicht gefunden");
    if (alt.status !== "vorgeschlagen") throw new Error("Lohnabzug bereits bearbeitet");
    // 17.09.2026 (Gate Sweep ④) — et le mois de la retenue : refuser un abzug
    // referme un compte de paie pour `alt.monat`. Sa sœur `lohnabzugBestaetigen`
    // demande déjà ce verrou ; refuser d'un côté ce qu'on laisse entrer de
    // l'autre ne protège rien.
    await monatsTor(String(alt.monat || "").slice(0, 7));
    const neu = { ...alt, status: "abgelehnt", abgelehntGrund: clean(grund) || null,
      bestaetigtVon: bearbeiter || null, bestaetigtAm: new Date().toISOString() };
    await sSet(FUELREQ_KEY, { ...S,
      lohnabzuege: (S.lohnabzuege || []).map((l) => (l.id === id ? neu : l)) });
    // n°237 — LA PROMESSE TOMBE ICI.
    //
    // En proposant, l'app écrit au Mitarbeiter : « Die Lohnbuchhaltung prüft;
    // du wirst informiert. » Le refus EST le moment où cette promesse arrive à
    // échéance — et personne ne l'appelait. Les deux soeurs de cette fonction
    // parlent à l'homme (vorschlagen, bestaetigen) ; seul le refus l'oubliait.
    // Il restait devant une coupure « en cours d'examen » tranchée depuis
    // longtemps, pendant que le motif partait chez le Kraftstoff-Manager.
    //
    // MÊME id que la proposition : l'annonce n'est pas doublée, elle est
    // REMPLACÉE par son issue — sinon la cloche annoncerait à la fois une
    // coupure à l'étude et une coupure abandonnée pour le même euro.
    await glockeZurueckziehen("ks-lohnabzug:" + id);   // 06.11.2026 (AUDIT-KOSTEN K09) : refusée = tranchée
    await melde({ an: "ma:" + alt.maId, typ: "kraftstoff_lohnabzug", prioritaet: "wichtig",
      id: "ks-lohnabzug-ma:" + id,
      titel: "Kein Abzug vom Lohn",
      text: `${euro(alt.betrag)} — ${alt.grund}. Nicht vom Lohn abgezogen${neu.abgelehntGrund ? " — " + neu.abgelehntGrund : ""}. Die Differenz bleibt offen.`,
      ziel: { tab: "antr", bereich: "kraftstoff" } });
    await melde({ an: "dispo:kraftstoff", typ: "kraftstoff_lohnabzug", prioritaet: "wichtig",
      id: "ks-lohnabzug-kf:" + id,
      titel: "Lohnabzug abgelehnt",
      text: `${alt.maName || alt.maId}: ${euro(alt.betrag)} NICHT abgezogen${neu.abgelehntGrund ? " — " + neu.abgelehntGrund : ""}. Die Differenz bleibt offen.`,
      ziel: { view: "fuel" } });
    // Q7 (03.09) : la décision d'argent laisse sa trace, avec son montant.
    await logEreignis({ domaene: "kraftstoff", aktion: "lohnabzug_abgelehnt",
      ref: id, vorher: alt.status, nachher: neu.status,
      details: { mitarbeiter: alt.maName || alt.maId, betrag: euro(alt.betrag),
        monat: alt.monat, grund: alt.grund,
        ablehnungsgrund: neu.abgelehntGrund, wer: bearbeiter || null } });
    return neu;
  },

  /** 04.09.2026 — ANNULER UNE RETENUE SUR SALAIRE CONFIRMÉE.
   *
   *  Rang 1 de l'audit : « l'argent qu'on prend à un homme, sans recours ».
   *  `lohnabzugBestaetigen` écrit une bewegung `lohnabzug` qui remet le compte
   *  carburant à zéro — la dette est réputée payée par la paie. Une erreur de
   *  personne, de mois ou de montant n'avait AUCUNE porte de retour : le
   *  salarié était coupé, et rien dans l'application ne pouvait le défaire.
   *
   *  On n'efface pas la bewegung — une écriture comptable ne disparaît pas :
   *  on écrit sa CONTRE-ÉCRITURE (`lohnabzug_storno`), qui rétablit exactement
   *  la dette d'origine. Les deux lignes se lisent l'une sous l'autre dans le
   *  Verlauf du compte, et l'homme voit les deux. */
  async lohnabzugStornieren({ id, grund, bearbeiter, rolle, schreibRechte = null }) {
    const rf = lohnRevisionRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = (S.lohnabzuege || []).find((l) => l.id === id);
    if (!alt) throw new Error("Lohnabzug nicht gefunden"); if (alt.rueckzahlungId) throw new Error("Dieser Lohnabzug ist eine mit dem Lohn aufgerechnete Rückzahlung — er wird über die Rückzahlung wieder geöffnet (Kraftstoff › Rückzahlungen)");   // 27.10.2026 (Inhaber 1) : un seul chemin de retour
    if (alt.status !== "bestaetigt")
      throw new Error("Nur ein bestätigter Lohnabzug wird storniert (Status " + alt.status + ")");
    await monatsTor(String(alt.monat || "").slice(0, 7)); if (erstattetSumme(alt) > 0) throw new Error("Zu diesem Abzug ist schon Geld zurückgegeben. Er bleibt so. Eine neue Differenz läuft wieder über das Kraftstoff-Konto."); const zuLs = await lohnzeileZurueckSperre(alt.monat, alt.maId); if (zuLs) throw new Error(zuLs);   // 24.12.2026 : ein freigegebener Lohn ändert sich nie
    const jetzt = new Date().toISOString();
    const betrag = rund2(alt.betrag);
    const gegen = { id: uid(), maId: alt.maId, betrag: -betrag, grund: "lohnabzug_storno",
      refId: alt.id, notiz: `Storno: ${clean(grund)}`,
      zugeordnetVon: bearbeiter || null, zugeordnetAm: jetzt, createdAt: jetzt };
    const neu = { ...alt, status: "storniert", storniertVon: bearbeiter || null,
      storniertAm: jetzt, stornoGrund: clean(grund), stornoBewegungId: gegen.id };
    await sSet(FUELREQ_KEY, { ...S,
      bewegungen: [...S.bewegungen, gegen],
      lohnabzuege: (S.lohnabzuege || []).map((l) => (l.id === id ? neu : l)) });
    // Même id de cloche que la proposition et la confirmation : l'annonce est
    // REMPLACÉE par son issue, jamais doublée (n°237).
    await melde({ an: "ma:" + alt.maId, typ: "kraftstoff_lohnabzug", prioritaet: "wichtig",
      id: "ks-lohnabzug-ma:" + id,
      titel: "Lohnabzug zurückgenommen",
      text: `${euro(betrag)} — ${clean(grund)}. Der Abzug gilt nicht mehr; die Differenz steht wieder offen.`,
      ziel: { tab: "antr", bereich: "kraftstoff" } });
    await melde({ an: "dispo:kraftstoff", typ: "kraftstoff_lohnabzug", prioritaet: "wichtig",
      id: "ks-lohnabzug-kf:" + id,
      titel: "Lohnabzug storniert",
      text: `${alt.maName || alt.maId}: ${euro(betrag)} zurückgenommen — ${clean(grund)}.`,
      ziel: { view: "fuel" } });
    await logEreignis({ domaene: "kraftstoff", aktion: "lohnabzug_storniert",
      akteur: bearbeiter || "Lohnbuchhaltung", rolle: rolle || null, ref: id,
      vorher: "bestaetigt", nachher: "storniert", grund: clean(grund),
      details: { mitarbeiter: alt.maName || alt.maId, betrag: euro(betrag),
        monat: alt.monat, ausgleichId: alt.ausgleichId || null } });
    return { lohnabzug: neu, gegenbewegung: gegen,
      saldo: saldoAus([...S.bewegungen, gegen].filter((b) => b.maId === alt.maId)) };
  },

  // ============================================================
  //  04.09.2026 (ronde 7) — LES QUATRE PORTES DE RETOUR QUI MANQUAIENT.
  //
  //  Même règle posée par Proprietaire le 04.09 : une décision tranchée reste
  //  RÉVISABLE par un rôle habilité, avec MOTIF obligatoire, ligne de Verlauf
  //  avant/après (n°158), cloche au demandeur et refus si le mois est clos.
  //  Rien n'est effacé : chaque reprise s'écrit SOUS la décision d'origine.
  // ============================================================

  /** ROUVRIR LA PRÜFUNG D'UN TANKBELEG (audit : « der Tankbeleg ist bereits
   *  geprüft » fermait tout). `belegPruefen` fixe LE montant qui compte et
   *  clôt l'Anfrage ; une erreur de lecture — un ticket à 84,10 € contrôlé à
   *  8,41 € — restait acquise, et `freigabeKorrigieren` refusait à son tour.
   *
   *  L'ARGENT NE BOUGE PAS ICI, et c'est voulu : `belegPruefen` calcule son
   *  écart CONTRE `verbuchtDifferenz`, qu'on laisse intact. Rouvrir ne rejoue
   *  donc aucune bewegung ; c'est la NOUVELLE Prüfung qui rebooke exactement
   *  la différence, comme si la première n'avait jamais tranché. Écrire ici
   *  une contre-écriture, puis laisser la seconde Prüfung en écrire une autre,
   *  compterait la même correction deux fois.
   *
   *  Le classement AUTOMATIQUE que la Prüfung avait proposé au Baustellen-
   *  Postfach est retiré — il portait « Vorschlag aus der Prüfung », et cette
   *  Prüfung n'existe plus. Une attribution LIBÉRÉE par un humain reste :
   *  le geste humain gagne (même règle que `belegAutoZuordnen`). */
  async pruefungWiederOeffnen({ belegId, grund, bearbeiter, rolle, schreibRechte = null }) {
    const rf = revisionRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const b = S.belege.find((x) => x.id === belegId);
    if (!b) throw new Error("Tankbeleg nicht gefunden");
    if (b.status !== "geprueft")
      throw new Error("Nur ein geprüfter Tankbeleg wird wieder geöffnet (Status " + b.status + ")");
    const tx = S.transaktionen.find((t) => t.id === b.transaktionId) || null;
    const a = tx ? S.anfragen.find((x) => x.id === tx.anfrageId) || null : null;
    const monat = a ? monatDerAnfrage(a) : "";
    await monatsTor(monat);
    const jetzt = new Date().toISOString();
    const revision = { id: uid(), aktion: "pruefung_wieder_geoeffnet", vorher: "geprueft",
      nachher: "eingereicht", grund: clean(grund), akteur: bearbeiter || null,
      betragGeprueft: b.belegBetrag == null ? null : rund2(b.belegBetrag),
      geprueftVonAlt: b.geprueftVon || null, ts: jetzt };
    const neuBeleg = { ...b, status: "eingereicht", geprueftVon: null, geprueftAm: null,
      revisionen: [...(b.revisionen || []), revision] };
    await sSet(FUELREQ_KEY, { ...S,
      belege: S.belege.map((x) => (x.id === belegId ? neuBeleg : x)),
      // La demande retourne à « beleg_erhalten » : elle n'est plus abgeschlossen,
      // puisque son justificatif attend de nouveau une décision.
      // WORTLAUT 473, LOT H2 (08.10.2026), mesuré au navigateur : elle retournait à
      // « angenommen », dont la phase est « FREIGEGEBEN — BELEG FEHLT ». La carte quittait
      // ABGESCHLOSSEN pour la file des Belege MANQUANTS, sans les boutons de la Prüfung : le
      // Beleg reçu n'avait plus de porte pour sa seconde décision, et le Mitarbeiter lisait
      // « Beleg fehlt » pour un ticket qu'il avait envoyé. Le justificatif est là : c'est
      // « BELEG ERHALTEN — PRÜFUNG », comme la fiche du document le promet.
      anfragen: a
        ? S.anfragen.map((x) => (x.id === a.id && x.status === "abgeschlossen"
          ? { ...x, status: "beleg_erhalten", updatedAt: jetzt } : x))
        : S.anfragen,
    });
    let zuordnungAufgehoben = false;
    try {
      const w = await zuordnungAendern(belegId, (rec) => (rec && rec.automatisch && rec.status === "vorschlag" ? null : undefined)); // 27.10.2026 (audit, défaut 8) : la proposition sort dans la file de la clé, jugée sur la carte relue
      // — et elle seule : les attributions posées entre-temps par le LN restent.
      if (w.geschrieben) {
        // (l'écriture vit dans `zuordnungAendern`,
        //  trois lignes plus haut :
        //  plus de réécriture de toute la carte)
        zuordnungAufgehoben = true;
      }
    } catch (e) { console.warn("[kraftstoff] Zuordnung aufheben", e); }
    await logEreignis({ domaene: "kraftstoff", aktion: "pruefung_wieder_geoeffnet",
      akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: belegId,
      vorher: "geprueft", nachher: "eingereicht", grund: clean(grund),
      details: { mitarbeiter: (a && (a.name || a.maId)) || null, monat,
        betrag: b.belegBetrag == null ? null : euro(b.belegBetrag),
        geprueftVonAlt: b.geprueftVon || null, zuordnungAufgehoben } });
    // C'est SON justificatif et SON compte : il apprend que le contrôle repart.
    if (a && a.maId)
      await melde({ an: "ma:" + a.maId, typ: "tankbeleg_korrektur", prioritaet: "wichtig",
        id: "ks-pruefung-revision:" + belegId, seit: jetzt,   // NUIT 21.11 : l'instant de l'acte dans la cloche — une seconde réouverture au même motif re-sonne
        titel: "Dein Tankbeleg wird erneut geprüft",
        text: `${clean(grund)}`, ziel: { tab: "antr", bereich: "kraftstoff" } });
    return { belegId, beleg: neuBeleg, anfrageId: a ? a.id : null, zuordnungAufgehoben };
  },

  /** M3 · 28.11.2026 — « BELEG ABLEHNEN » (clé kraftstoff:beleg_ablehnen, AUS = la porte refuse).
   *  Le Beleg déposé et pas encore geprüft est REFUSÉ : motif (liste fermée), commentaire ≥ 10
   *  caractères. Jamais supprimé : il redevient « fehlt » et garde tout dans `ablehnungen[]`
   *  (belegAblehnen.js `ablehnungAnwenden`). La différence déjà portée au compte est reprise par
   *  une contre-écriture « korrektur » ; si elle a pu entrer dans une retenue sur salaire ou une
   *  Aufrechnung, le refus est refusé (décision de la propriétaire, non codée). Droit : celui de
   *  la Prüfung ET kraftstoff.bearbeiten (`darfAblehnen`) ; le serveur juge aussi (20261128180000) et écrit le protocole. */
  async belegAblehnen({ belegId, grund, kommentar, bearbeiter, rolle = null, schreibRechte = null }) {
    if (!belegAblehnenAn()) throw new Error("Beleg ablehnen ist nicht eingeschaltet");
    if (!darfAblehnen(rolle, schreibRechte)) throw new Error("Keine Berechtigung — nur der Kraftstoff-Manager (oder die Leitung) lehnt Tankbelege ab");
    const fehler = ablehnungFehler({ grund });
    if (fehler.length) throw new Error(fehler[0].text);
    const S = norm(await sGet(FUELREQ_KEY, null));
    const b = S.belege.find((x) => x.id === belegId);
    if (!b) throw new Error("Tankbeleg nicht gefunden");
    if (!ablehnbar(b)) throw new Error("Nur ein eingereichter, noch nicht geprüfter Tankbeleg kann abgelehnt werden (Status " + (b.status || "fehlt") + ")");   // M9 (01.12) kraftstoff-mehrere-belege : un Beleg à Teile se refuse aussi EN ENTIER — ses Teile partent dans l'entrée du refus (teileInAblehnung)
    const tx = S.transaktionen.find((t) => t.id === b.transaktionId) || null;
    const a = tx ? S.anfragen.find((x) => x.id === tx.anfrageId) || null : null;
    const maId = (tx && tx.maId) || (a && a.maId) || null;
    const sperre = lohnSperre(S, b, maId);
    if (sperre) throw new Error(sperre.text); const zuAbl = ablehnenSperrText(vorschussAbgeschlossen(S, tx), verbuchtVon(b)); if (zuAbl) throw new Error(zuAbl);   // 24.12.2026
    await monatsTor(a ? monatDerAnfrage(a) : monatAus(tx && tx.createdAt));   // le compte peut bouger : même verrou que la Prüfung
    const prot = await ablehnungProtokollieren({ belegId, grund, kommentar });
    const jetzt = new Date().toISOString();
    const r = teileInAblehnung(ablehnungAnwenden(S, { belegId, grund, kommentar, prot, bearbeiter, jetzt, bewegungId: uid() }), b);
    await sSet(FUELREQ_KEY, r.S);
    if (glockeErledigtRaeumtAn()) { try { await notificationsRepository.zurueckziehenAlle(["tankbeleg-eingereicht:" + belegId, "tankbeleg-ergaenzt:" + belegId]); } catch (e) { console.warn("[kraftstoff] Prüf-Glocken zurückziehen", e); } }
    const an = r.maId || prot.mitarbeiterId;
    if (an)   // UNE cloche (id du refus : un rejeu ne l'empile pas), le motif seulement — le commentaire se lit sur l'écran du MA
      await melde({ id: "tankbeleg-abgelehnt:" + prot.id, an: "ma:" + an, typ: "tankbeleg_abgelehnt", prioritaet: "wichtig",
        titel: "Tankbeleg abgelehnt", text: ablehnungMeldungText(grund), ziel: { tab: "antr", bereich: "kraftstoff" } });
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_abgelehnt", akteur: bearbeiter || "Kraftstoff", rolle: rolle || null,
      ref: belegId, vorher: "eingereicht", nachher: "fehlt", grund: grund + " — " + kommentarSatz(kommentar),
      dateien: r.eintrag.dateien.length ? r.eintrag.dateien : undefined,
      details: { protokoll: prot.id, mitarbeiter: (a && (a.name || a.maId)) || an || null, transaktion: b.transaktionId,
        betrag: b.belegBetrag == null ? null : euro(b.belegBetrag), kontoKorrektur: r.korrektur ? euro(r.korrektur) : null } });
    return { belegId, beleg: r.beleg, protokoll: prot, korrektur: r.korrektur, anfrageId: a ? a.id : null };
  },

  /** M3 28.11 — TEILANNAHME (clé kraftstoff:beleg_teilannahme_1128, AUS) : sur un Beleg à plusieurs pièces, le manager
   *  accepte des pièces et un montant, refuse les autres avec motif (belegTeilannahme.js). Mêmes droits, mêmes gardes
   *  (paie, mois clos, version : sSet) que le refus ; le MA est prévenu ; le reste non couvert reste ouvert. */
  async belegTeilAnnehmen({ belegId, angenommen = [], betrag, grund, kommentar, bearbeiter, rolle = null, schreibRechte = null }) {
    if (!belegTeilannahmeAn()) throw new Error("Teilannahme ist nicht eingeschaltet");
    if (!darfAblehnen(rolle, schreibRechte)) throw new Error("Keine Berechtigung — nur der Kraftstoff-Manager (oder die Leitung) nimmt Tankbelege teilweise an");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const b = S.belege.find((x) => x.id === belegId);
    if (!b) throw new Error("Tankbeleg nicht gefunden");
    if (!teilannehmbar(b)) throw new Error("Teilannahme nur für einen eingereichten, noch nicht geprüften Beleg mit mehreren Dateien");   // M9 (01.12) kraftstoff-mehrere-belege : sur un Beleg à Teile, la Teilannahme décide Teil par Teil (teilannahmeMitTeilen, après les mêmes gardes)
    const fehler = teilannahmeFehler({ beleg: b, angenommen, betrag, grund });
    if (fehler.length) throw new Error(fehler[0].text);
    const tx = S.transaktionen.find((t) => t.id === b.transaktionId) || null;
    const a = tx ? S.anfragen.find((x) => x.id === tx.anfrageId) || null : null;
    const maId = (tx && tx.maId) || (a && a.maId) || null;
    const sperre = lohnSperre(S, b, maId);
    if (sperre) throw new Error(sperre.text);
    await monatsTor(a ? monatDerAnfrage(a) : monatAus(tx && tx.createdAt)); if (hatTeile(b)) return teilannahmeMitTeilen(S, b, { angenommen, betrag, grund, kommentar, bearbeiter, rolle, schreibRechte, tx, a, maId });   // M9 (01.12) kraftstoff-mehrere-belege
    const ang = (b.dateien && b.dateien.length ? b.dateien : [b.dateiId]).filter((d) => d && angenommen.includes(d));
    const prot = await teilannahmeProtokollieren({ belegId, angenommen: ang, betrag, grund, kommentar });
    const jetzt = new Date().toISOString();
    const r = teilannahmeAnwenden(S, { belegId, angenommen: ang, betrag, grund, kommentar, prot, bearbeiter, jetzt, bewegungId: uid(),
      gesperrt: !!vorschussAbgeschlossen(S, tx), dateienSha256: await belegShasLesen(ang) });
    await sSet(FUELREQ_KEY, r.S);
    if (glockeErledigtRaeumtAn()) { try { await notificationsRepository.zurueckziehenAlle(["tankbeleg-eingereicht:" + belegId, "tankbeleg-ergaenzt:" + belegId]); } catch (e) { console.warn("[kraftstoff] Prüf-Glocken zurückziehen", e); } }
    const an = r.maId || prot.mitarbeiterId;
    if (an)   // UNE cloche (id du protocole), le motif seulement — le commentaire et le reste se lisent sur l'écran du MA
      await melde({ id: "tankbeleg-teilannahme:" + prot.id, an: "ma:" + an, typ: "tankbeleg_abgelehnt", prioritaet: "wichtig",
        titel: "Tankbeleg teilweise angenommen", text: teilMeldungText(grund), ziel: { tab: "antr", bereich: "kraftstoff" } });
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_teilannahme", akteur: bearbeiter || "Kraftstoff", rolle: rolle || null,
      ref: belegId, vorher: "eingereicht", nachher: "geprueft", grund: grund + " — " + kommentarSatz(kommentar),
      dateien: r.eintrag.dateien.length ? r.eintrag.dateien : undefined,
      details: { protokoll: prot.id, mitarbeiter: (a && (a.name || a.maId)) || an || null, transaktion: b.transaktionId,
        angenommen: r.beleg.dateien.length, abgelehnt: r.eintrag.dateien.length, betrag: euro(r.beleg.belegBetrag),
        kontoKorrektur: r.korrektur ? euro(r.korrektur) : null } });
    return { belegId, beleg: r.beleg, protokoll: prot, korrektur: r.korrektur, rest: r.rest, anfrageId: a ? a.id : null };
  },

  /** REPRENDRE UNE ÉCRITURE DE DETTE POSÉE PAR ERREUR (`vorschussFehlend`,
   *  Bloc 17 : « si elle n'est pas remboursée → argent manquant »). La somme
   *  devenait une dette au compte carburant, qui remonte ensuite en coupure
   *  de salaire — et rien ne la défaisait. On n'efface pas la bewegung : on
   *  écrit sa CONTRE-ÉCRITURE, comme pour la retenue sur salaire. */
  async bewegungStornieren({ bewegungId, grund, bearbeiter, rolle, schreibRechte = null }) {
    const rf = revisionRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const bw = (S.bewegungen || []).find((x) => x.id === bewegungId);
    if (!bw) throw new Error("Buchung nicht gefunden");
    // Une seule famille passe ici : l'argent manquant reconnu à la main. La
    // différence d'un Tankbeleg se reprend par SA porte (`pruefungWiederOeffnen`),
    // la retenue de paie par la sienne — sinon deux portes corrigeraient la
    // même ligne et le compte serait crédité deux fois.
    if (bw.grund !== "storno_vorschuss")
      throw new Error("Nur eine Buchung „fehlendes Geld“ wird hier storniert — "
        + "Tankbeleg-Differenzen über die Prüfung, Lohnabzüge über die Lohnbuchhaltung");
    if ((S.bewegungen || []).some((x) => x.grund === "storno_vorschuss_storno" && x.refId === bewegungId))
      throw new Error("Diese Buchung ist bereits storniert");
    const tx = S.transaktionen.find((t) => t.id === bw.refId) || null;
    const a = tx ? S.anfragen.find((x) => x.id === tx.anfrageId) || null : null;
    await monatsTor(a ? monatDerAnfrage(a) : monatAus(bw.createdAt));
    const jetzt = new Date().toISOString();
    const betrag = rund2(bw.betrag);
    const gegen = { id: uid(), maId: bw.maId, betrag: rund2(-betrag),
      grund: "storno_vorschuss_storno", refId: bewegungId,
      notiz: `Storno: ${clean(grund)}`,
      zugeordnetVon: bearbeiter || null, zugeordnetAm: jetzt, createdAt: jetzt };
    await sSet(FUELREQ_KEY, { ...S,
      bewegungen: [...S.bewegungen, gegen],
      // Le drapeau de la carte suit l'écriture : sans cela l'écran continuerait
      // d'afficher « fehlendes Geld » pour une dette qui n'existe plus.
      anfragen: a
        ? S.anfragen.map((x) => (x.id === a.id ? { ...x, fehlendesGeld: false } : x))
        : S.anfragen });
    await logEreignis({ domaene: "kraftstoff", aktion: "bewegung_storniert",
      akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: bewegungId,
      vorher: euro(betrag), nachher: euro(0), grund: clean(grund),
      details: { mitarbeiter: (a && (a.name || a.maId)) || bw.maId,
        buchungsgrund: bw.grund, transaktion: bw.refId || null } });
    if (bw.maId)
      await melde({ an: "ma:" + bw.maId, typ: "kraftstoff_bewegung_storno", prioritaet: "wichtig",
        id: "ks-bewegung-storno:" + bewegungId,
        titel: "Buchung auf deinem Kraftstoff-Konto zurückgenommen",
        text: `${euro(Math.abs(betrag))} — ${clean(grund)}`,
        ziel: { tab: "antr", bereich: "kraftstoff" } });
    return { bewegungId, gegenbewegung: gegen,
      saldo: saldoAus([...S.bewegungen, gegen].filter((x) => x.maId === bw.maId)) };
  },

  /** REPRENDRE UN BELEGVERLUST RECONNU PAR ERREUR (§4.3). Le reconnaître
   *  arrête la chasse au justificatif (badge et Mahnungen) et consomme le
   *  droit du mois — « une fois par mois et par personne ». Reconnu sur la
   *  mauvaise transaction, il ne se défaisait pas. L'entrée n'est pas effacée
   *  (elle porte un motif et un auteur) : elle est MARQUÉE reprise, et cesse
   *  de compter dans la limite du mois. */
  async belegverlustZuruecknehmen({ verlustId, grund, bearbeiter, rolle, schreibRechte = null }) {
    const rf = revisionRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = (S.belegverluste || []).find((v) => v.id === verlustId);
    if (!alt) throw new Error("Belegverlust nicht gefunden");
    if (alt.zurueckgenommenAm) throw new Error("Dieser Belegverlust ist bereits zurückgenommen");
    const tx = S.transaktionen.find((t) => t.id === alt.transaktionId) || null;
    const a = tx ? S.anfragen.find((x) => x.id === tx.anfrageId) || null : null;
    await monatsTor(a ? monatDerAnfrage(a) : String(alt.monat || ""));
    const jetzt = new Date().toISOString();
    const neu = { ...alt, zurueckgenommenAm: jetzt, zurueckgenommenVon: bearbeiter || null,
      stornoGrund: clean(grund) };
    await sSet(FUELREQ_KEY, { ...S,
      belegverluste: (S.belegverluste || []).map((v) => (v.id === verlustId ? neu : v)),
      anfragen: a
        ? S.anfragen.map((x) => (x.id === a.id ? { ...x, belegVerlust: false } : x))
        : S.anfragen });
    await logEreignis({ domaene: "kraftstoff", aktion: "belegverlust_zurueckgenommen",
      akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: verlustId,
      vorher: "anerkannt", nachher: "zurueckgenommen", grund: clean(grund),
      details: { mitarbeiter: alt.maName || alt.maId, monat: alt.monat,
        transaktion: alt.transaktionId || null, grundAlt: alt.grund || null } });
    if (alt.maId)
      await melde({ an: "ma:" + alt.maId, typ: "kraftstoff_belegverlust", prioritaet: "wichtig",
        id: "ks-belegverlust:" + verlustId,
        titel: "Belegverlust zurückgenommen",
        text: `${clean(grund)} — der Tankbeleg wird wieder erwartet.`,
        ziel: { tab: "antr", bereich: "kraftstoff" } });
    return neu;
  },

  /** ROUVRIR UNE RÜCKZAHLUNG SOLDÉE. `rueckzahlungErledigen` est une
   *  QUITTANCE : elle dit qu'on ne redemandera plus rien. Marquée « zurück-
   *  gezahlt » par erreur — mauvaise ligne, mauvais salarié, virement jamais
   *  arrivé — elle laissait l'entreprise sans aucun moyen de rouvrir la
   *  créance. La quittance n'est pas effacée : elle descend dans l'historique
   *  de la ligne, et la créance redevient OFFEN. */
  async rueckzahlungWiederOeffnen({ id, grund, bearbeiter, rolle, schreibRechte = null }) {
    const rf = revisionRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = (S.rueckzahlungen || []).find((r) => r.id === id);
    if (!alt) throw new Error("Rückzahlung nicht gefunden");
    if (alt.status !== "erledigt")
      throw new Error("Nur eine erledigte Rückzahlung wird wieder geöffnet (Status " + alt.status + ")");
    if ((S.rueckzahlungen || []).some((r) => r.id !== id && r.anfrageId === alt.anfrageId
      && r.status === "offen"))
      throw new Error("Rückzahlung bereits angefordert"); if (vorschussAlsSchuld(S, alt.anfrageId)) throw new Error(WIEDER_OEFFNEN_SCHULD_TEXT);   // 24.12.2026 : Schuld am Konto UND offene Forderung wären zweimal dasselbe Geld
    const a = S.anfragen.find((x) => x.id === alt.anfrageId) || null;
    await monatsTor(a ? monatDerAnfrage(a) : monatAus(alt.createdAt)); const lzAlt = alt.lohnabzugId ? (S.lohnabzuege || []).find((l) => l.id === alt.lohnabzugId && l.status === "bestaetigt") || null : null; if (lzAlt) { await monatsTor(String(lzAlt.monat || "").slice(0, 7)); const zuWo = await lohnzeileZurueckSperre(lzAlt.monat, lzAlt.maId); if (zuWo) throw new Error(zuWo); }   // 27.10.2026 (Inhaber 1) : la ligne de paie se reprend avec la quittance
    const jetzt = new Date().toISOString();
    const revision = { id: uid(), aktion: "rueckzahlung_wieder_geoeffnet", vorher: "erledigt",
      nachher: "offen", grund: clean(grund), akteur: bearbeiter || null,
      artAlt: alt.erledigtArt || null, erledigtAmAlt: alt.erledigtAm || null, lohnabzugIdAlt: lzAlt ? lzAlt.id : null, ts: jetzt };
    const neu = { ...alt, status: "offen", erledigtArt: null, erledigtAm: null, lohnabzugId: null,
      revisionen: [...(alt.revisionen || []), revision] };
    await sSet(FUELREQ_KEY, { ...S, ...(lzAlt ? { lohnabzuege: S.lohnabzuege.map((l) => (l.id === lzAlt.id ? { ...l, status: "storniert", storniertVon: bearbeiter || null, storniertAm: jetzt, stornoGrund: clean(grund) } : l)) } : {}),
      rueckzahlungen: S.rueckzahlungen.map((r) => (r.id === id ? neu : r)) });
    await logEreignis({ domaene: "kraftstoff", aktion: "rueckzahlung_wieder_geoeffnet",
      akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: id,
      vorher: "erledigt", nachher: "offen", grund: clean(grund),
      details: { mitarbeiter: alt.maName || alt.maId, betrag: euro(alt.betrag),
        artAlt: revision.artAlt, anfrage: alt.anfrageId || null, lohnabzugStorniert: revision.lohnabzugIdAlt } });
    // Même id de cloche que la demande et la quittance : l'annonce est
    // REMPLACÉE par son issue, jamais doublée (n°237). Elle repart en
    // « kritisch » — on redemande de l'argent à un salarié.
    if (neu.maId)
      await melde({ an: "ma:" + neu.maId, typ: "kraftstoff_rueckzahlung", prioritaet: "kritisch",
        id: "ks-rueckzahlung:" + neu.anfrageId,
        titel: "Kraftstoff zurückzahlen",
        text: `${euro(neu.betrag)} — ${clean(grund)}. Die Rückzahlung ist wieder offen.`,
        ziel: { tab: "antr", bereich: "kraftstoff" } });
    return neu;
  },

  /** Ce que voit la Lohnbuchhaltung : les coupures d'un mois (toutes par défaut). */
  async lohnabzuege(monat = null) {
    const S = norm(await fuelreqGeteilt(() => sGet(FUELREQ_KEY, null)));
    return (S.lohnabzuege || [])
      .filter((l) => !monat || l.monat === monat || erstattungenIm(l, monat).length > 0)
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  },

  /** Freischaltung de l'Aufrechnung par MA (cahier §15) — miroir de la RPC. */
  async aufrechnungFreischalten({ maId, an, rolle = null, schreibRechte = null }) {
    const rfAF = entscheidungsRechtFehler(rolle, schreibRechte); if (rfAF) throw new Error(rfAF); const S = norm(await sGet(FUELREQ_KEY, null));   // Cockpit K13.14b (30.10) : la porte juge le droit, pas seulement l'écran
    // 17.09.2026 (Gate Sweep ⑦) — LE MÊME ÉTAT, REPOSÉ, N'EST PAS UNE NOUVELLE
    // DÉCISION. Cette porte touche le SALAIRE et fait sonner le Mitarbeiter :
    // un second clic lui annonçait une seconde fois une compensation déjà
    // ouverte (ou déjà levée), et le Verlauf portait deux décisions là où il
    // n'y en avait qu'une.
    const kontoVorher = (S.konten || {})[maId] || {};
    if (!!kontoVorher.aufrechnungFreigeschaltet === !!an)
      return { maId, aufrechnungFreigeschaltet: !!an,
        saldo: saldoAus(S.bewegungen.filter((b) => b.maId === maId)) };
    await sSet(FUELREQ_KEY, {
      ...S,
      konten: { ...(S.konten || {}), [maId]: { ...((S.konten || {})[maId] || {}), aufrechnungFreigeschaltet: !!an } },
    });
    // Cela touche le SALAIRE du MA : il doit en être informé, pas le découvrir
    // sur sa fiche de paie.
    if (maId) await melde({ an: "ma:" + maId, typ: "kraftstoff_aufrechnung",
      prioritaet: an ? "wichtig" : "info",
      id: "ks-aufrechnung:" + maId,
      titel: an ? "Verrechnung mit der nächsten Kraftstoff-Auszahlung freigeschaltet" : "Verrechnung mit der nächsten Kraftstoff-Auszahlung aufgehoben",   // 06.11.2026 (AUDIT-KOSTEN K16) : le drapeau ne sert qu'à `annehmen` — compensation sur la PROCHAINE avance, jamais sur la paie
      text: an
        ? "Dein offener Kraftstoff-Saldo wird mit der nächsten Kraftstoff-Auszahlung verrechnet."
        : "Dein Kraftstoff-Saldo wird nicht mehr mit der nächsten Kraftstoff-Auszahlung verrechnet.",
      ziel: { tab: "antr", bereich: "kraftstoff" } });
    // Q7 (03.09) : la levee ou le retrait du droit de compenser touche le
    // salaire — elle se lit au Verlauf, avec le solde en jeu.
    await logEreignis({ domaene: "kraftstoff", aktion: "aufrechnung_freigeschaltet",
      ref: maId, vorher: null, nachher: an ? "frei" : "gesperrt",
      details: { saldo: euro(saldoAus(S.bewegungen.filter((b) => b.maId === maId))) } });
    return { maId, aufrechnungFreigeschaltet: !!an,
      saldo: saldoAus(S.bewegungen.filter((b) => b.maId === maId)) };
  },

  /** Relance « Tankbeleg fehlt » — SANS blocage (§2.3) : notification au MA,
   *  stufe +1 sur le Beleg. Le MA peut toujours soumettre d'autres Anfragen. */
  async erinnern({ belegId, clientRequestId = null }) {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const b = S.belege.find((x) => x.id === belegId);
    if (!b) throw new Error("Tankbeleg nicht gefunden");
    if (b.status !== "fehlt") throw new Error("Beleg liegt bereits vor");
    const tx = S.transaktionen.find((t) => t.id === b.transaktionId);
    const a = tx && S.anfragen.find((x) => x.id === tx.anfrageId);
    if (!a) throw new Error("Anfrage zum Tankbeleg nicht gefunden");
    const jetzt = new Date().toISOString();
    // 05.11.2026 (Gate Sweep, revue du coordinateur) — UNE RELANCE RÉELLE =
    // UN CRAN. Le cran mène à la retenue sur salaire. La clef d'idempotence
    // est la SEULE clef d'envoi (clientRequestId) : un double clic ou un rejeu
    // la portent à l'identique et rendent le cran posé ; une seconde relance
    // VOLONTAIRE le même jour (autre personne, autre clic) en porte une neuve
    // et monte. Les clefs vues se gardent en courte liste bornée, pour qu'une
    // suite A, B, A rejoué ne remonte pas. (La règle « même jour à Berlin »
    // de la première garde avalait une relance réelle : retirée.)
    const ruf = clean(clientRequestId) || null;
    const gesehen = Array.isArray(b.erinnerungRufIds) ? b.erinnerungRufIds
      : (b.erinnerungRufId ? [b.erinnerungRufId] : []);
    // §11.1 — un id DÉTERMINISTE : sans lui, la relance s'empile à chaque
    // rappel et surtout personne ne peut la retirer quand le beleg arrive.
    const glocke = { an: "ma:" + a.maId, typ: "tankbeleg_fehlt", prioritaet: "wichtig",
      id: "beleg-fehlt:" + belegId,
      titel: "Tankbeleg fehlt — bitte einreichen",
      text: `Für die Zahlung von ${euro(b.betragGesendet)} fehlt noch der Beleg. Bitte Foto + Betrag einreichen.`, stufe: b.erinnerungsStufe || 1,   // 28.11.2026 · M3 audit KV : le cran voyage dans la cloche (daten) — sans lui, glocke_senden jugeait la 2e, 3e relance « identique » et ne la redonnait pas (prod : Beleg au cran 4, une seule cloche, du 26.11) ; le rejeu garde le cran posé, donc reste identique
      ziel: { tab: "antr" } };
    // Le rejeu renvoie la cloche (id fixe : une réémission identique ne touche
    // rien) — si l'envoi d'origine a posé le cran mais perdu la cloche (melde
    // est best-effort), le rejeu la rattrape, sans cran ni Verlauf.
    if (ruf && gesehen.includes(ruf)) { await melde(glocke); return { belegId, stufe: b.erinnerungsStufe || 1, schon: true }; }
    const stufe = (b.erinnerungsStufe || 1) + 1;
    const rufIds = ruf ? [...gesehen, ruf].slice(-ERINNERUNG_RUF_MAX) : gesehen;
    await sSet(FUELREQ_KEY, {
      ...S,
      belege: S.belege.map((x) => x.id === belegId
        ? { ...x, erinnerungsStufe: stufe, letzteErinnerungAm: jetzt, erinnerungRufId: ruf, erinnerungRufIds: rufIds } : x),
    });
    await melde({ ...glocke, stufe });
    // 03.09.2026 — n°158 (banc SPUR). La relance MONTE d'un cran sur le Beleg
    // et l'écrit dans le magasin : c'est un état durable, pas une cloche de
    // passage. Sans cette ligne, une troisième relance ne se distinguait plus
    // d'une première — or c'est le compteur des relances qu'on produit le jour
    // où la somme part en retenue sur salaire.
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_erinnert",
      ref: belegId, vorher: String(b.erinnerungsStufe || 1), nachher: String(stufe),
      details: { mitarbeiter: a.maId || null, betrag: euro(b.betragGesendet),
        stufe, letzteErinnerungAm: jetzt } });
    return { belegId, stufe };
  },

  /** Chat léger par transaction (fil attaché à la transaction). */
  /** Message sur une transaction (Abweichung / problème sur le Tankbeleg).
   *  Correctif 24.07 — Wortlaut : « quand le kraftstoff manager ecrit pour
   *  signaler un abweichung ou un probleme par rapport au beleg qui est
   *  upload, le mitarbeiter ne recoit pas le message ». Le message était
   *  simplement DÉPOSÉ dans le fil : aucune notification n'était émise, donc
   *  le destinataire n'avait AUCUN moyen d'apprendre qu'on lui écrivait — il
   *  aurait fallu qu'il rouvre le fil par hasard. On notifie désormais dans
   *  les DEUX sens (le gestionnaire doit aussi voir la réponse du MA). */
  async chatSenden({ transaktionId, von, name, text }) {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const tx = S.transaktionen.find((t) => t.id === transaktionId);
    if (!tx) throw new Error("Transaktion nicht gefunden");
    if (!clean(text)) throw new Error("Leere Nachricht");
    const absender = von || "kraftstoff";
    const msg = { id: uid(), transaktionId, von: absender, name: name || null,
      text: clean(text), createdAt: new Date().toISOString() };
    await sSet(FUELREQ_KEY, { ...S, chats: [...(S.chats || []), msg] });

    const auszug = clean(text).slice(0, 120);
    const anfrage = S.anfragen.find((a) => a.id === tx.anfrageId);
    const maId = anfrage && anfrage.maId;
    if (absender === "ma") {
      // Réponse du Mitarbeiter → la file du gestionnaire.
      await melde({ an: "dispo:kraftstoff", typ: "kraftstoff_nachricht", prioritaet: "normal",
        id: "ks-chat-ma:" + transaktionId, nachricht: msg.id,   // NUIT 21.11 : le MESSAGE dans la cloche — le même mot écrit deux fois est un second message, pas une réémission
        titel: "Antwort zum Tankbeleg",
        text: `${clean(name) || "Mitarbeiter"}: ${auszug}`,
        ziel: { view: "fuel" } });
    } else if (maId) {
      // Le gestionnaire signale un écart / un problème → le MA doit le savoir.
      await melde({ an: "ma:" + maId, typ: "kraftstoff_nachricht", prioritaet: "wichtig",
        id: "ks-chat:" + transaktionId, nachricht: msg.id,
        titel: "Nachricht zu deinem Tankbeleg",
        text: auszug,
        ziel: { tab: "antr", bereich: "kraftstoff" } });
    }
    // 03.09.2026 — n°158 (banc SPUR). Ce fil n'est pas un bavardage : c'est là
    // que le gestionnaire signale l'Abweichung d'un Tankbeleg et que le
    // Mitarbeiter s'explique — le CONTRADICTOIRE d'une décision d'argent. Il
    // partait au magasin sans une ligne, et une Prüfung tranchée trois jours
    // plus tard se relisait sans l'échange qui l'a motivée. On journalise QUI
    // a écrit, à quelle transaction, et l'extrait que la cloche portait déjà —
    // jamais le message entier : le Verlauf ancre l'échange, il ne le recopie
    // pas.
    await logEreignis({ domaene: "kraftstoff", aktion: "nachricht_gesendet",
      ref: transaktionId, vorher: null, nachher: null,
      details: { nachricht: msg.id, von: absender, name: msg.name,
        mitarbeiter: maId || null, auszug } });
    return msg;
  },

  /** Fuhrpark (module fuhrpark, P3) : liste pour l'étape ④ et le
   *  Leitstand — Verbrauch DÉJÀ résolu (fiche > Einstellung > Standard),
   *  stillgelegt exclus. Une seule source pour toute l'app. */
  async fahrzeuge() {
    return fuhrparkRepository.liste();
  },
  /** T50 voie (i) (13.11.2026) — L'AUTEUR RETIRE SON MESSAGE du fil d'un Tankbeleg, dans les 30 minutes, avec un motif.
   *  Interrupteur read_from["kraftstoff:chat_zuruecknehmen"] (AUS : refus, l'app d'aujourd'hui). Rien n'est effacé :
   *  le message reste, marqué `zurueckgenommen` {am, von, grund}. Idempotent. Fiche : docs/schalter/kraftstoff-chat-zuruecknehmen.md. */
  async chatZuruecknehmen({ id, von, maId = null, name = null, grund = "" }) {
    if (!chatZuruecknehmenAn()) throw new Error("Zurücknehmen ist noch nicht eingeschaltet");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const chats = S.chats || [];
    const alt = chats.find((m) => m && m.id === id);
    if (!alt) throw new Error("Nachricht nicht gefunden");
    if (alt.zurueckgenommen) { if (chatZuruecknehmenKnopfAn()) await chatZuruecknehmenGehalten({ id, key: FUELREQ_KEY }); return alt; }   // NUIT 21.11 : « déjà retiré » se vérifie aussi au serveur (la file locale d'un Mitarbeiter garde sa marque refusée)
    const tx = S.transaktionen.find((t) => t.id === alt.transaktionId);
    const anfrage = tx ? S.anfragen.find((a) => a.id === tx.anfrageId) : null;
    const anfrageMaId = anfrage ? anfrage.maId : null;
    if (alt.von !== von || (von === "ma" && (!maId || maId !== anfrageMaId)))
      throw new Error("Nur wer die Nachricht geschrieben hat, kann sie zurücknehmen");
    if (!darfChatZuruecknehmen(alt, { von, maId, anfrageMaId })) throw new Error("Zurücknehmen geht nur in den ersten 30 Minuten");
    const msg = { ...alt, zurueckgenommen: { am: new Date().toISOString(), von: clean(name) || alt.name || null, grund: clean(grund) } };
    await sSet(FUELREQ_KEY, { ...S, chats: chats.map((m) => (m && m.id === id ? msg : m)) }); if (chatZuruecknehmenKnopfAn()) await chatZuruecknehmenGehalten({ id, key: FUELREQ_KEY });   // NUIT 21.11 (ordre M6 4rfb) : la porte RELIT et refuse si le serveur n'a pas gardé la marque — sous la clé du bouton
    await logEreignis({ domaene: "kraftstoff", aktion: "nachricht_zurueckgenommen", ref: alt.transaktionId,
      vorher: "gesendet", nachher: "zurueckgenommen", grund: clean(grund),
      details: { nachricht: id, von: alt.von, name: msg.zurueckgenommen.von, auszug: String(alt.text || "").slice(0, 120) || null } });
    if (chatZuruecknehmenKnopfAn()) chatGlockeNachZuruecknehmen({ chats, msg, zurueckziehen: (gid) => notificationsRepository.zurueckziehen(gid) }); return msg;   // NUIT 21.11 : la cloche du fil suit, en tâche de fond, sous la clé neuve du bouton
  },
};

// ============================================================
//  Backend TABLES — RPCs P3 (best-effort en plus du sidecar KV)
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function rpcEinreichen(anfrage) {
  const supabase = await sb();
  // ------------------------------------------------------------
  //  BUGS-947 R1-26 — `fahrzeug_id` PARTAIT TOUJOURS VIDE. Il lisait
  //  `anfrage.fahrzeugUuid`, un champ que RIEN n ecrit dans cette maison :
  //  ni `einreichen`, ni le formulaire, ni le Leitstand. Le vehicule choisi
  //  est range sous `fahrzeugId` (« fz-caddy »).
  //
  //  CE QUI EST FAIT ICI, ET CE QUI NE PEUT PAS L ETRE : quand l id EST
  //  deja un uuid, il part — le champ porte enfin quelque chose. Quand il
  //  est un id v1, il n existe AUCUNE table de correspondance v1↔uuid pour
  //  les vehicules dans ce depot (`fuhrparkRepository.liste()` ne rend pas
  //  d uuid), exactement comme pour `schicht_id` deux lignes plus bas et
  //  pour la Zuordnung du Fuhrpark : la correspondance arrive avec la
  //  bascule tables. Le silence, lui, s arrete : la maison DIT ce qu elle
  //  n a pas pu envoyer, comme le fait `rpcBeleg` pour transaktion_uuid.
  //  Ce RPC reste best-effort a cote du KV, qui porte la verite.
  // ------------------------------------------------------------
  const fahrzeugUuid = anfrage.fahrzeugUuid
    || (UUID_RE.test(String(anfrage.fahrzeugId || "")) ? anfrage.fahrzeugId : null);
  if (!fahrzeugUuid && anfrage.fahrzeugId)
    console.warn("[kraftstoff] RPC kraftstoff_anfrage_einreichen: fahrzeug_id leer — fahrzeug-uuid fehlt (Mapping kommt mit der Bascule tables)");
  const payload = {
    schicht_id: anfrage.schichtUuid || null, // mapping v1↔uuid câblé avec la bascule tables
    besonderheit_grund: anfrage.besonderheitGrund || null,
    fahrzeug_id: fahrzeugUuid,
    fahrzeug_typ: anfrage.fahrzeugTyp || "auto",
    start_adresse: anfrage.startAdresse || null,
    endpunkte: anfrage.zielAdresse ? [anfrage.zielAdresse] : [],
    hin_rueck: anfrage.hinRueck !== false,
    km_einfach: anfrage.kmEinfach == null ? null : anfrage.kmEinfach,
    umwege: (anfrage.umwege || []).map((u) => ({ adresse: u.adresse, grund: u.grund, km: u.km == null ? null : u.km })),
  };
  const { data, error } = await supabase.rpc("kraftstoff_anfrage_einreichen",
    { p_payload: payload, p_request_id: anfrage.clientRequestId || uid() });
  if (error) throw new Error("kraftstoff_anfrage_einreichen: " + error.message);
  return data;
}

async function rpcBeleg({ transaktionUuid, dateiUuid, belegBetrag, ocrBetrag, requestId }) {
  if (!transaktionUuid) {
    console.warn("[kraftstoff] RPC tankbeleg_einreichen übersprungen — transaktion_uuid fehlt (Mapping kommt mit der Bascule tables)");
    return null;
  }
  const supabase = await sb();
  const { data, error } = await supabase.rpc("tankbeleg_einreichen", {
    p_transaktion_id: transaktionUuid, p_datei_id: dateiUuid || null,
    p_beleg_betrag: belegBetrag, p_ocr_betrag: ocrBetrag == null ? null : ocrBetrag,
    p_request_id: requestId || uid(),
  });
  if (error) throw new Error("tankbeleg_einreichen: " + error.message);
  return data;
}

/** RPC générique best-effort du Leitstand : tant que le mapping des ids
 *  v1 ↔ uuid n'est pas câblé (bascule tables), l'appel est sauté proprement
 *  — le sidecar KV reste le modèle de lecture (même contrat que rpcBeleg). */
async function rpcLeitstand(name, params, uuidNoetig) {
  if (uuidNoetig != null && !uuidNoetig) {
    console.warn(`[kraftstoff] RPC ${name} übersprungen — uuid fehlt (Mapping kommt mit der Bascule tables)`);
    return null;
  }
  const supabase = await sb();
  const { data, error } = await supabase.rpc(name, params);
  if (error) throw new Error(name + ": " + error.message);
  return data;
}

import { FAHRZEUG_AUSSER_DIENST as AUSSER_DIENST_REIN, FAHRZEUG_SPALTEN, fahrzeugZeileAus } from "./fuelreqRein.js"; export const FAHRZEUG_AUSSER_DIENST = AUSSER_DIENST_REIN; export async function tablesFahrzeuge() {   // T40 e5 : constante, projection et forme des lignes dans fuelreqRein.js (partagées avec l'edge) ;   // 03.11.2026 (audit serveur) : l'enum fahrzeug_status (20260717200000) = verfuegbar, unterwegs, werkstatt, stillgelegt ; « ausgemustert » n'existe pas (22P02 dès read_from.kraftstoff = tables) ; le chemin KV exclut « stillgelegt » — même règle ici (ligne neutre : registres LAUF 4)
  const supabase = await sb();
  // Test final 09.08 — `tuev_bis` MANQUAIT à cette projection.
  //
  // La Kraftstoff-Anfrage écrit pourtant l'avertissement, à deux endroits de
  // la même ligne : « · ⛔ TÜV » et « TÜV abgelaufen — bitte melden »
  // (KraftstoffAnfrage.jsx:483-493). Il se calcule depuis `f.tuevBis` — un
  // champ que cette requête ne demandait pas et ne recopiait pas. Sur le
  // backend « tables », l'avertissement ne pouvait donc JAMAIS s'afficher.
  //
  // Mesuré en production : DA-ERB 550 (tuev_bis = 2026-02-01, expiré depuis
  // février) apparaissait dans la liste des véhicules, sélectionnable, sans
  // un mot — alors que sa fiche Fuhrpark porte « TÜV abgelaufen — Fahrzeug
  // darf nicht genutzt/zugeordnet werden ». Le Fuhrpark savait ; le
  // Kraftstoff, lui, ne recevait pas de quoi le dire.
  const { data, error } = await supabase.from("fahrzeuge")
    .select(FAHRZEUG_SPALTEN)
    .neq("status", FAHRZEUG_AUSSER_DIENST).order("kennzeichen");
  if (error) throw new Error("fahrzeuge: " + error.message);
  return (data || []).map(fahrzeugZeileAus);
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
}

// ============================================================
//  Bascule 24.07 — résolution best-effort des uuid tables depuis
//  les ids KV (même patron que bestaetigung.zuweisungIdFinden) :
//  null si la ligne n'est pas (encore) dans les tables → la RPC
//  se saute proprement, le KV reste la vérité.
// ============================================================
async function schichtUuidFinden(kvSchichtId) {
  // `${tag}_${bi}_${d}_${pi}` (le tag peut contenir des _) → clé canonique.
  const teile = String(kvSchichtId || "").split("_");
  if (teile.length < 4) return null;
  teile.pop(); // pi
  const d = teile.pop(), bi = teile.pop(), tag = teile.join("_");
  if (!/^\d+$/.test(d) || !/^\d+$/.test(bi)) return null;
  try {
    const supabase = await sb();
    const { data } = await supabase.from("schichten").select("id")
      .eq("source_key", `plan:${tag}:b${bi}:t${d}`).maybeSingle();
    return data ? data.id : null;
  } catch { return null; }
}

async function anfrageUuidFinden(anfrageId) {
  if (!anfrageId) return null;
  try {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const a = S.anfragen.find((x) => x.id === anfrageId);
    // Anfrage créée en direct (clientRequestId) OU backfillée ('kv:<id>').
    const kandidaten = [a && a.clientRequestId, "kv:" + anfrageId].filter(Boolean);
    const supabase = await sb();
    const { data } = await supabase.from("kraftstoff_anfragen")
      .select("id").in("client_request_id", kandidaten).limit(1);
    return data && data[0] ? data[0].id : null;
  } catch { return null; }
}

async function transaktionUuidFinden(transaktionId) {
  if (!transaktionId) return null;
  try {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const tx = S.transaktionen.find((t) => t.id === transaktionId);
    const aUuid = tx ? await anfrageUuidFinden(tx.anfrageId) : null;
    if (!aUuid) return null;
    const supabase = await sb();
    const { data } = await supabase.from("kraftstoff_transaktionen")
      .select("id").eq("anfrage_id", aUuid).maybeSingle();
    return data ? data.id : null;
  } catch { return null; }
}

async function tankbelegUuidFinden(belegId) {
  if (!belegId) return null;
  try {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const beleg = S.belege.find((b) => b.id === belegId);
    const txUuid = beleg ? await transaktionUuidFinden(beleg.transaktionId) : null;
    if (!txUuid) return null;
    const supabase = await sb();
    const { data } = await supabase.from("tankbelege")
      .select("id").eq("transaktion_id", txUuid).maybeSingle();
    return data ? data.id : null;
  } catch { return null; }
}

async function mitarbeiterUuidFinden(maId) {
  if (!maId) return null;
  try {
    const supabase = await sb();
    const { data } = await supabase.from("mitarbeiter").select("id")
      .eq("source_key", maId).maybeSingle();
    return data ? data.id : null;
  } catch { return null; }
}

// ============================================================
//  Façade
// ============================================================
const _kraftstoffRepositoryRoh = {
  async uebersicht(maId) { return kv.uebersicht(maId); },

  /** 'tables' : RPC en plus (best-effort) — le sidecar KV reste le modèle
   *  de lecture jusqu'au câblage des ids (comme bestaetigung en P2). */
  async einreichen(anfrage, opt) {
    // S50 bord ① (05.09.2026) : la clef de l'appelant PRIME, et un
    // `clientRequestId: undefined` passé explicitement ne l'efface plus —
    // `{ clientRequestId: uid(), ...anfrage }` la remplaçait par undefined et
    // la porte d'idempotence de `kv.einreichen` (l.359-362) restait sans clef.
    // Sans clef d'appelant, on en frappe une : le comportement d'avant.
    const voll = { ...anfrage, clientRequestId: anfrage.clientRequestId || uid() };
    if (dualSchreiben())
      await (async () => {
        const schichtUuid = anfrage.schichtUuid || await schichtUuidFinden(anfrage.schichtId);
        return rpcEinreichen({ ...voll, schichtUuid });
      })().catch((e) => console.error("[kraftstoff] RPC", e));
    return kv.einreichen(voll, opt);
  },

  // ============================================================
  //  06.09.2026 · K029 — LE REFUS QUE PERSONNE N'APPRENAIT.
  //
  //  La décision n°11 demande TROIS choses (voir `tuevTor`) : ① la trace,
  //  ② la cloche au Fuhrpark, ③ le refus daté. Le ③ est vrai à l'écran ; les
  //  ① et ② ne l'étaient POUR PERSONNE — mesuré au Verlauf de la production
  //  le 06.09 (K029.confirm.json : ~450 lignes lues sur deux passages, ZÉRO
  //  ligne `anfrage_tuev_abgelehnt`, aucune cloche `fahrzeug_tuev`).
  //
  //  LA CAUSE N'EST PAS DANS LA PORTE, elle est dans l'ordre des serrures :
  //  l'écran refuse AVANT elle, et il refuse si bien qu'on ne peut même plus
  //  DÉSIGNER le véhicule bloqué (`KraftstoffAnfrage.jsx`, la ligne du
  //  véhicule est `disabled`, et le bouton d'envoi aussi). `einreichen` n'est
  //  donc jamais atteint par un geste de souris normal : la porte ne garde
  //  plus qu'un appel direct ou un rejeu d'outbox — et le Fuhrpark, lui,
  //  n'apprenait JAMAIS qu'un homme a voulu partir avec une voiture interdite
  //  de route, ce qui est exactement le ② de la décision.
  //
  //  Alors l'écran écrit le même acte, ici, par la même main : même code
  //  `anfrage_tuev_abgelehnt`, même cloche `dispo:fuhrpark` (id fixe par
  //  véhicule : deux tentatives ne font pas deux cloches), même mot daté.
  //  NE LÈVE PAS : ce n'est pas une porte — l'écran a déjà refusé ; c'est le
  //  procès-verbal de son refus. Et il ne s'écrit que si la Sperre est VRAIE
  //  au magasin : l'écran ne peut pas faire sonner le Fuhrpark tout seul.
  // ============================================================
  async tuevAbweisen(anfrage) {
    const t = await tuevSperreVon(anfrage && anfrage.fahrzeugId);
    if (!t) return null;
    return tuevAbweisungSchreiben(anfrage, t.fahrzeug, t.sperre);
  },

  async belegEinreichen(args) { const r = await kv.belegEinreichen(args);   // 27.10.2026 (R3.2) : la porte KV juge D'ABORD — un doublon refusé, ou un envoi rejoué, n'atteint pas la table
    if (dualSchreiben() && !(r && r.schon))
      await (async () => {
        const transaktionUuid = args.transaktionUuid || await transaktionUuidFinden(args.transaktionId);
        return rpcBeleg({
          transaktionUuid, dateiUuid: args.dateiUuid,
          belegBetrag: args.belegBetrag, ocrBetrag: args.ocrBetrag,
        });
      })().catch((e) => console.error("[kraftstoff] RPC", e));
    return r;
  },

  // Cahier §7 (Bloc 4.2) : Belegverlust / fehlendes Geld / PDF nachreichen.
  async belegErgaenzen(a, akteur) { return kv.belegErgaenzen(a, akteur); },
  async belegverlustErfassen(a, akteur, rolle) { return kv.belegverlustErfassen(a, akteur, rolle); },
  /** @rueckweg bewegungStornieren — la contre-écriture posée ici se reprend
   *  comme toute autre Bewegung du compte carburant. */
  async vorschussFehlend(a, akteur, rolle) { return kv.vorschussFehlend(a, akteur, rolle); },

  /** Tankbeleg autonome depuis le Baustellen-Postfach (Wortlaut 18.07) — KV
   *  seulement (pas de RPC : aucun transaktion/schicht à mapper). */
  async tankbelegDirektAnlegen(args) { return kv.tankbelegDirektAnlegen(args); },
  async tankbelegDirektLoeschen(args) { return kv.tankbelegDirektLoeschen(args); },
  // 04.09.2026 — la corbeille du Tankbeleg et sa porte de retour. Même régime
  // que les sept portes de révision : sidecar KV, file sérialisée, motif
  // obligatoire. `tankbelegPapierkorb` est une pure LECTURE (déclarée plus bas).
  async tankbelegPapierkorb() { return kv.tankbelegPapierkorb(); },
  async tankbelegWiederherstellen(args) { return kv.tankbelegWiederherstellen(args); },

  async fahrzeuge() {
    if (kraftstoffBackend() === "tables") {
      try { return await tablesFahrzeuge(); }
      catch (e) { console.error("[kraftstoff] fahrzeuge", e); }
    }
    return kv.fahrzeuge();
  },

  // ---- Leitstand (gestionnaire) : RPC best-effort EN PLUS du sidecar KV ----
  async leitstand() { return kv.leitstand(); },
  // Wortlaut 23.07 (8) — cycle Rückzahlung : anfordern (notif kritisch au MA)
  // → erledigt (zurückgezahlt / mit Lohn aufgerechnet, notif au MA).
  async rueckzahlungAnfordern({ anfrageId, maId, maName, betrag, grund, bearbeiter,
    rolle = null, schreibRechte = null, fahrten = null }) {
    // BUGS-947 S152-5 — LE DROIT DEVANT LE MAGASIN, COMME CHEZ `annehmen`.
    // Reclamer de l argent a un salarie est le geste le plus lourd de ce
    // module, et c etait l un des deux seuls de la file de l argent sans
    // serrure de parametre (`annehmen`, `ablehnen`, `vorschussFehlend` en ont
    // une). Comme partout : sans `rolle`, rien n est juge.
    const rfRA = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rfRA) throw new Error(rfRA);
    const S = norm(await sGet(FUELREQ_KEY, null)); const rgAn = rueckzahlungNurGenehmigtAn(readFromKarte());   // D4 rueckzahlung-garde (train 39, ex-201000, preuve ACCEPTÉ 54d382bcd) : sous read_from["kraftstoff:rueckzahlung_nur_genehmigt"] = "an" ; AUS (défaut) : rien ne change
    const teil = teilAn() && Array.isArray(fahrten); if (!teil && (S.rueckzahlungen || []).some((r) => (rgAn ? (r && r.anfrageId === anfrageId && r.status !== "storniert") : (r.anfrageId === anfrageId && r.status === "offen"))))   // D4 (T2, C1) sous EIN : une Anfrage, UNE Rückforderung tant qu elle n est pas storniert (= écran rueckzahlungsFaelle « schon », = serveur trg_12)
      throw new Error("Rückzahlung bereits angefordert");
    // 17.09.2026 (Gate Sweep ④) — réclamer un remboursement pose un montant
    // dû dans le mois de la demande, et sa suite (`rueckzahlungErledigt`)
    // demande déjà ce verrou. Même lecture du mois qu'elle.
    // BUGS-947 S152-3 : sans l Anfrage, `monatsTor("")` ne verifiait RIEN — un
    // anfrageId inconnu ou orphelin ouvrait donc une reclamation d argent dans
    // n importe quel mois, ferme compris. Une reclamation se rattache toujours
    // a une demande : si elle manque, on ne devine pas son mois, on refuse.
    const aRueck = (S.anfragen || []).find((x) => x.id === anfrageId) || null;
    if (!aRueck) throw new Error("Anfrage nicht gefunden"); if (rgAn && !istGenehmigt(aRueck.status)) throw new Error(RUECKZAHLUNG_NUR_GENEHMIGT_TEXT + " (Status " + (aRueck.status || "–") + ")");   // D4 (e4rr) sous EIN : l écran ne propose que les Anfragen genehmigt ; la porte et le serveur (trg_12) aussi
    await monatsTor(String(berlinTag(new Date().toISOString()) || "").slice(0, 7));   // AUDIT 08.12 (G17) : le mois de la RÉCLAMATION (aujourd'hui), plus celui de la demande — une Anfrage d'un mois clos se réclame encore · 24.12.2026 : Teil-Forderung (kraftstoff:teil_rueckforderung_1224, AUS), Zeile darunter
    if (teil) return teilAnfordern({ S, a: aRueck, args: { fahrten, betrag, grund, maId, maName, bearbeiter }, H: { KEY: FUELREQ_KEY, sSet, uid, clean, melde, logEreignis, alsSchuld: vorschussAlsSchuld, glockenWeg: belegGlockenZurueckziehen } }); const neu = { id: uid(), anfrageId, maId: maId || null, maName: maName || null,
      betrag: Math.round((+betrag || 0) * 100) / 100, grund: grund || null,
      status: "offen", createdAt: new Date().toISOString(), wer: bearbeiter || null };
    if (!(neu.betrag > 0)) throw new Error("Betrag fehlt");
    await sSet(FUELREQ_KEY, { ...S, rueckzahlungen: [...(S.rueckzahlungen || []), neu] });
    if (neu.maId) await melde({ an: "ma:" + neu.maId, typ: "kraftstoff_rueckzahlung",
      prioritaet: "kritisch", id: "ks-rueckzahlung:" + anfrageId,
      titel: "Kraftstoff zurückzahlen",
      text: `${euro(neu.betrag.toFixed(2))} — ${neu.grund || "Schicht entfallen"}. Bitte zurückzahlen oder mit dem Kraftstoff-Manager klären.`,
      ziel: { tab: "antr", bereich: "kraftstoff" } }); await belegGlockenZurueckziehen(S, anfrageId); // 27.10.2026 (défaut 4) : l'argent est réclamé, le Beleg n'est plus chassé
    // 03.09.2026 — n°158 (banc SPUR). Réclamer de l'argent à un salarié est la
    // demande la plus lourde du module — la cloche part en « kritisch » — et
    // elle n'existait que là : une notification se marque lue, puis disparaît.
    // Q7 : la somme réclamée EST la décision, elle s'écrit avec.
    await logEreignis({ domaene: "kraftstoff", aktion: "rueckzahlung_angefordert",
      ref: neu.id, vorher: null, nachher: neu.status,
      details: { mitarbeiter: neu.maName || neu.maId, betrag: euro(neu.betrag),
        anfrage: neu.anfrageId || null, grund: neu.grund, wer: neu.wer } });
    return neu;
  },
  async rueckzahlungErledigen({ id, art, mitLohn = false, bearbeiter = null, rolle = null, schreibRechte = null }) {
    // BUGS-947 S152-5 — solder une reclamation est une quittance : elle dit
    // qu on ne redemandera plus rien, et « mit Lohn aufgerechnet » prend
    // l argent sur la paie. Meme serrure que sa soeur `rueckzahlungAnfordern`
    // et que `annehmen`. Sans `rolle`, rien n est juge.
    const rfRE = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rfRE) throw new Error(rfRE);
    const S = norm(await sGet(FUELREQ_KEY, null));
    const alt = (S.rueckzahlungen || []).find((r) => r.id === id);
    if (!alt) throw new Error("Rückzahlung nicht gefunden"); if (alt.status !== "offen") throw new Error("Rückzahlung bereits erledigt");   // 27.10.2026 (Inhaber 1) : une quittance, une fois
    // ------------------------------------------------------------
    //  05.09.2026 — S99 · « Rückforderung 5,57 € FIGÉE » sur un mois clos.
    //  L'asymétrie que la mesure a rendue visible : ROUVRIR une Rückzahlung
    //  soldée demandait déjà le mois (`rueckzahlungWiederOeffnen`, l.1585) ;
    //  la SOLDER ne le demandait pas — alors que « mit Lohn aufgerechnet »
    //  prend l'argent SUR LA PAIE, donc sur le mois même que la clôture vient
    //  de figer. Le module l'annonçait de lui-même (l.199-205) : « les portes
    //  anciennes restent à câbler ». Celle-ci l'est.
    // ------------------------------------------------------------
    // AUDIT 08.12 (G17) : « zurückgezahlt » (l'argent est rendu) ne touche aucun mois — plus de contrôle ;
    // `mitLohn` pose sa ligne dans le PREMIER mois ouvert (`rueckzahlungsLohnzeile`). Les autres quittances (une
    // « Aufrechnung » sans ligne de paie, « fehlendes Geld gebucht ») gardent la garde d'hier : le mois de la demande.
    const zurueckgezahlt = (clean(art) || "zurückgezahlt") === "zurückgezahlt";
    const alsFehlend = !mitLohn && vorschussAlsSchuld(S, alt.anfrageId); if (alsFehlend && zurueckgezahlt) throw new Error(SCHULD_STATT_ZAHLUNG_TEXT); if (!mitLohn && !zurueckgezahlt && !alsFehlend) { const aRz = (S.anfragen || []).find((x) => x.id === alt.anfrageId) || null; await monatsTor(aRz ? monatDerAnfrage(aRz) : monatAus(alt.createdAt)); }   // 24.12.2026 : schon als Schuld gebucht — bar UND vom Lohn wäre doppelt ; die Quittung « fehlendes Geld gebucht » bewegt nichts und braucht keinen offenen Monat
    // 11.11.2026 (M1.c-kraft, M3) : l'avance déjà portée au compte comme « fehlendes Geld » (dette, qui ira à un Lohnabzug)
    // ne se reprend pas une seconde fois sur la paie. La quittance sans paie reste ouverte ; l'autre chemin : défaire
    // d'abord l'écriture (`bewegungStornieren`).
    if (mitLohn && vorschussAlsSchuld(S, alt.anfrageId))
      throw new Error("Dieser Vorschuss ist bereits als fehlendes Geld auf dem Konto gebucht — nicht zusätzlich mit dem Lohn verrechnen (zuerst die Buchung stornieren)");
    const lz = mitLohn ? await rueckzahlungsLohnzeile(alt, bearbeiter) : null; const neu = { ...alt, status: "erledigt", erledigtArt: art || "zurückgezahlt", erledigtAm: new Date().toISOString(), ...(lz ? { lohnabzugId: lz.id } : {}) };   // 27.10.2026 (Inhaber 1) : « mit Lohn aufgerechnet » est une ligne de paie
    await sSet(FUELREQ_KEY, { ...S, rueckzahlungen: S.rueckzahlungen.map((r) => (r.id === id ? neu : r)), ...(lz ? { lohnabzuege: [...(S.lohnabzuege || []), lz] } : {}) }); const alsSchuld = vorschussAlsSchuld(S, neu.anfrageId); if (alsSchuld) await glockeZurueckziehen("ks-rueckzahlung:" + neu.anfrageId); // 27.10.2026 (défaut 5) : rien n'a été rendu — la dette a déjà sonné (`vorschussFehlend`), la demande se retire, aucun « Danke »
    if (lz && lz.verschobenVon)   // même alerte que `lohnabzugBestaetigen` : le Lohn apprend le report
      await melde({ an: "dispo:lohn", typ: "kraftstoff_lohnabzug_verschoben", prioritaet: "wichtig",
        id: "ks-lohnabzug-verschoben:" + lz.id,
        titel: "Lohnabzug verschoben — Lohn schon freigegeben",
        text: `${alt.maName || alt.maId}: ${euro(lz.betrag)} (${lz.grund}) — Lohn ${lz.verschobenVon} ist bereits freigegeben und bleibt unverändert; der Abzug läuft mit Lohn ${lz.monat}.`,
        ziel: { view: "lohn" } });
    if (!alsSchuld && neu.maId) await melde({ an: "ma:" + neu.maId, typ: "kraftstoff_rueckzahlung",
      prioritaet: "normal", id: "ks-rueckzahlung:" + neu.anfrageId,
      titel: "Rückzahlung verbucht", text: `${euro((+neu.betrag).toFixed(2))} — ${neu.erledigtArt}. Danke!`,
      ziel: { tab: "antr", bereich: "kraftstoff" } });
    // 03.09.2026 — n°158 (banc SPUR). Solder une réclamation d'argent est une
    // quittance : elle dit qu'on ne redemandera plus rien. La MANIÈRE compte
    // autant que le montant — « zurückgezahlt » (le salarié a sorti l'argent)
    // et « mit Lohn aufgerechnet » (on l'a pris sur sa paie) ne se discutent
    // pas de la même façon six mois plus tard. Q7 : montant ET art.
    await logEreignis({ domaene: "kraftstoff", aktion: "rueckzahlung_erledigt",
      ref: neu.id, vorher: alt.status, nachher: neu.status,
      details: { mitarbeiter: neu.maName || neu.maId, betrag: euro(neu.betrag),
        art: neu.erledigtArt, anfrage: neu.anfrageId || null, grund: neu.grund, lohnabzug: lz ? lz.id : null, lohnMonat: lz ? lz.monat : null } });
    return lz ? { ...neu, lohnMonat: lz.monat } : neu;   // 24.12.2026 : der Schirm nennt den Monat der Lohnzeile (nicht gespeichert)
  },

  /** @rueckweg freigabeKorrigieren — une Freigabe se CORRIGE (montant, motif Pflicht, ligne de
   *  `revisionen[]`), elle ne se reprend pas : `anfrageWiederOeffnen` refuse tout statut autre
   *  que « abgelehnt » (« Nur eine abgelehnte Anfrage wird wieder geöffnet ») — l'argent est parti.
   *  23.09.2026 : cette ligne nommait `anfrageWiederOeffnen` et disait « une demande acceptée se
   *  rouvre » ; le contrôle ⑪ du Gate Sweep ne vérifie que l'EXISTENCE de la sœur, il la tenait
   *  donc pour vraie. */
  async annehmen(args, opt) {
    // S71 — le droit se demande AVANT le RPC : en mode 'tables' l'écriture
    // serveur partait la première, et un magasin KV qui refuse après coup
    // laisserait la table libérée. Le magasin KV garde sa propre garde.
    const rfA = entscheidungsRechtFehler(args && args.rolle, args && args.schreibRechte);
    if (rfA) throw new Error(rfA);
    if (dualSchreiben())
      await (async () => {
        const anfrageUuid = args.anfrageUuid || await anfrageUuidFinden(args.anfrageId);
        return rpcLeitstand("anfrage_annehmen", {
          p_anfrage_id: anfrageUuid, p_betrag_freigegeben: args.betragFreigegeben,
          p_notiz: args.notiz, p_request_id: uid(),
        }, !!anfrageUuid);
      })().catch((e) => console.error("[kraftstoff] RPC", e));
    return notfallBelegNachAnnahme(args, await kv.annehmen(args, opt));   // HF9 (17.11) : sous kraftstoff:notfall_beleg_uebernehmen, le ticket d'une Notfall-Tankung acceptée devient son Tankbeleg (fin du fichier) ; AUS : rien ne change
  },

  async ablehnen(args, opt) {
    const rfB = entscheidungsRechtFehler(args && args.rolle, args && args.schreibRechte);
    if (rfB) throw new Error(rfB);
    if (dualSchreiben())
      await (async () => {
        const anfrageUuid = args.anfrageUuid || await anfrageUuidFinden(args.anfrageId);
        return rpcLeitstand("anfrage_ablehnen", {
          p_anfrage_id: anfrageUuid, p_grund: args.grund, p_request_id: uid(),
        }, !!anfrageUuid);
      })().catch((e) => console.error("[kraftstoff] RPC", e));
    return kv.ablehnen(args, opt);
  },

  // ============================================================
  //  BUGS-947 S152-6 — LE MAGASIN TRANCHE, PUIS LE SERVEUR APPREND.
  //
  //  En mode double ecriture, ces deux portes envoyaient l appel SERVEUR en
  //  premier, et ses erreurs n etaient que journalisees. Si le magasin local
  //  refusait ensuite — droit retire, statut deja tranche, mois arrete — la
  //  table serveur portait la decision et le magasin local ne la portait pas :
  //  deux verites pour la meme piece d argent, et c est la table que la bascule
  //  prendra pour reference. `annehmen` et `ablehnen` jugent deja dans cet
  //  ordre (S71). On ecrit donc d abord LOCALEMENT : si l ecriture leve, le
  //  serveur n a rien appris, et c est exactement ce qu il faut.
  // ============================================================
  async belegPruefen(args) {
    const r = await kv.belegPruefen(args);
    if (dualSchreiben())
      await (async () => {
        const belegUuid = args.belegUuid || await tankbelegUuidFinden(args.belegId);
        return rpcLeitstand("tankbeleg_pruefen", {
          p_tankbeleg_id: belegUuid,
          p_betrag_final: args.ocrUebernommen ? null : (args.betragFinal == null ? null : args.betragFinal),
          p_ocr_uebernommen: !!args.ocrUebernommen, p_request_id: uid(),
        }, !!belegUuid);
      })().catch((e) => console.error("[kraftstoff] RPC", e));
    return r;
  },

  async aufrechnungFreischalten(args) {
    const r = await kv.aufrechnungFreischalten(args);
    if (dualSchreiben())
      await (async () => {
        const mitarbeiterUuid = args.mitarbeiterUuid || await mitarbeiterUuidFinden(args.maId);
        return rpcLeitstand("aufrechnung_freischalten", {
          p_mitarbeiter_id: mitarbeiterUuid, p_an: !!args.an, p_request_id: uid(),
        }, !!mitarbeiterUuid);
      })().catch((e) => console.error("[kraftstoff] RPC", e));
    return r;
  },

  // Relance & chat-transaction : côté serveur, la relance vit dans
  // `erinnerungen` (pg_cron) et le chat dans `konversationen` (P6) —
  // le KV porte la version légère jusqu'à ces bascules.
  async erinnern(args) { return kv.erinnern(args); },
  async chatSenden(args) { return kv.chatSenden(args); },
  /** T50 voie (i) : l'auteur retire son message (30 min, motif), sous interrupteur AUS — kv.chatZuruecknehmen. */ async chatZuruecknehmen(args) { return kv.chatZuruecknehmen(args); },
  // Coupure sur salaire (Wortlaut 25.07, 24) : proposée par le Kraftstoff,
  // tranchée par la Lohnbuchhaltung — elle seule remet le compte à zéro.
  async lohnabzugVorschlagen(args) { return kv.lohnabzugVorschlagen(args); },
  async lohnabzugBestaetigen(args) { return kv.lohnabzugBestaetigen(args); },
  /** Le refus d'une retenue sur salaire — @grund-am-schirm modules/lohn/components/LohnabzuegeTab.jsx
   *  (la raison entiere est sur l'implementation, plus haut : le mot se demande
   *  a l'ecran, et la porte ne se tait pas quand il manque — n°237). */
  async lohnabzugAblehnen(args) { return kv.lohnabzugAblehnen(args); },
  // 04.09.2026 — les trois portes de RETOUR. Elles n'ont pas encore de RPC
  // serveur : elles vivent au sidecar KV, comme la relance et le chat, et
  // passeront au P3 avec leur miroir. Elles restent SÉRIALISÉES par la file
  // ci-dessous — une révision et une décision simultanées ne se chevauchent pas.
  async anfrageWiederOeffnen(args) { return kv.anfrageWiederOeffnen(args); },
  async freigabeKorrigieren(args) { return kv.freigabeKorrigieren(args); }, async freigabeZuruecknehmen(args) { return kv.freigabeZuruecknehmen(args); }, async freigabeZurueckPruefen(args) { return kv.freigabeZurueckPruefen(args); },
  async lohnabzugStornieren(args) { return kv.lohnabzugStornieren(args); },
  // 04.09.2026 (ronde 7) — les QUATRE portes de retour suivantes. Même
  // régime : sidecar KV, file sérialisée, miroir RPC à venir au P3.
  async pruefungWiederOeffnen(args) { return kv.pruefungWiederOeffnen(args); },
  /** M3 28.11 : « Beleg ablehnen » (clé kraftstoff:beleg_ablehnen, AUS) — sidecar KV + protocole serveur, file sérialisée. */ async belegAblehnen(args) { return kv.belegAblehnen(args); }, async belegTeilAnnehmen(args) { return kv.belegTeilAnnehmen(args); },   async belegTeilHinzufuegen(args) { return kv.belegTeilHinzufuegen(args); }, async belegTeilPruefen(args) { return kv.belegTeilPruefen(args); }, async belegTeilAblehnen(args) { return kv.belegTeilAblehnen(args); }, async belegAbschliessen(args) { return kv.belegAbschliessen(args); },   // M9 (01.12) kraftstoff-mehrere-belege (hier : Teilbelege, clé kraftstoff:mehrere_belege_1201, AUS — les quatre portes, file sérialisée, torWache « kraftstoff »)   // M3 28.11 : Teilannahme (clé kraftstoff:beleg_teilannahme_1128, AUS)
  async bewegungStornieren(args) { return kv.bewegungStornieren(args); },
  async belegverlustZuruecknehmen(args) { return kv.belegverlustZuruecknehmen(args); },
  async rueckzahlungWiederOeffnen(args) { return kv.rueckzahlungWiederOeffnen(args); },
  // Clauses 416 et 419 ④ (07.10.2026) — LE SEUIL DE L ALERTE DE LA SEMAINE.
  // Lu par le Leitstand, le profil du Mitarbeiter et le Pruefassistent ;
  // ecrit par le Kraftstoff-Manager. Il vit dans le meme magasin que les
  // demandes : la file serialisee le garde comme elles.
  async verbrauchRegeln() { return kv.verbrauchRegeln(); },
  async verbrauchRegelnSpeichern(args) { return kv.verbrauchRegelnSpeichern(args); },
  // Ordre du 24.10 — la Weg-Toleranz du Vorschlag (même objet verbrauchRegeln,
  // même file sérialisée, même porte de droit que le seuil).
  async wegToleranzSpeichern(args) { return kv.wegToleranzSpeichern(args); },
  // HOTFIX-FLOTTE K-PROGNOSE : le livre de la semaine (Begründung, classement).
  async wochenBuch() { return kv.wochenBuch(); },
  async wochenBegruendungSpeichern(args) { return kv.wochenBegruendungSpeichern(args); },
  async ausgabeKlassieren(args) { return kv.ausgabeKlassieren(args); },
  async wochenArchiv() { return wochenArchivLesen(); },
  async wocheArchivieren(args) { return wocheArchivierenTor(args); }, // M2.reste-non-fait (Wortlaut 523 ①) : collé, fin de fichier
  // `lohnabzuege` reste la DERNIÈRE méthode de cette façade : le détecteur du
  // banc n°158 (⑦/⑩) découpe les corps entre deux `^  async nom(` et attribue
  // donc à la dernière tout ce qui suit l'objet — d'où sa dispense NOMMÉE
  // (« lohnabzuege : PURE LECTURE »). Glisser une méthode derrière elle
  // déplacerait cette dispense sur la nouvelle venue et ferait rougir la
  // maison pour une raison qui n'a rien à voir avec sa trace.
  async lohnabzuege(monat) { return kv.lohnabzuege(monat); },
  // 27.10.2026 (R3.2) : la décision du Kraftstoff-Manager sur un Tankbeleg refusé comme doublon (fin de fichier).
  async doppelbelegFreigeben(args) { return doppelbelegFreigebenTor(args); },
  async doppelVersuchVerwerfen(args) { return doppelVersuchVerwerfenTor(args); },
  async doppelVersuche() { return doppelVersucheLesen(); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const kraftstoffRepository = seriellesRepository(FUELREQ_KEY, _kraftstoffRepositoryRoh, { versuche: 2, nurLesen: ["uebersicht", "liste", "offeneAnfragen", "tankbelegPapierkorb", "verbrauchRegeln", "wochenBuch", "wochenArchiv", "doppelVersuche", "leitstand", "fahrzeuge", "lohnabzuege"],
  // 17.09.2026 — domaine `kraftstoff`, avec DEUX METIERS VOISINS nommes :
  // la RETENUE SUR SALAIRE se decide depuis l'ecran de la Lohnbuchhaltung
  // (LohnabzuegeTab.jsx) et releve donc de `lohn_abzuege` ; le TANKBELEG
  // depose au Baustellen-Postfach releve de `dateien` (l'ecran y admet
  // deja teamleiter et lnb). Les trois lectures que d'autres modules
  // appellent restent dehors.
  wache: torWache("kraftstoff", {
    je: { lohnabzugBestaetigen: "lohn_abzuege", lohnabzugAblehnen: "lohn_abzuege", lohnabzugStornieren: "lohn_abzuege", tankbelegDirektAnlegen: "dateien", tankbelegDirektLoeschen: "dateien" },
    ohneWache: ["fahrzeuge", "leitstand", "lohnabzuege", "verbrauchRegeln", "wochenBuch", "wochenArchiv"],
  }),
});

// ============================================================
//  Seed DÉMO — recette réaliste, DEUX perspectives :
//  · MA (Mitarbeiter 115) : les 3 statuts visibles + le cycle Beleg.
//    a1 eingereicht  → chip orange, « wird geprüft »
//    a2 angenommen   → chip verte, Vorschlag 24,80 € / freigegeben 24,00 €,
//                      transaction 24,00 € SANS Beleg → badge rouge
//                      « Tankbeleg fehlt » + upload (photo + OCR Vorschlag)
//    a3 abgelehnt    → chip rouge + motif du gestionnaire
//    saldo −12,40 €  → bewegung tankbeleg_differenz d'un cycle passé
//  · Gestionnaire (Leitstand) : 3 anfragen EINGEREICHT traitables de bout
//    en bout (a1 Dorian · a4 Milan avec Schicht · a5 Fabian avec Umweg +
//    pièce jointe), 1 Beleg fehlt seit 5 Tagen à relancer (a2), 1 Beleg
//    zu prüfen avec écart MA↔OCR (a6 Timon : 32,50 € saisi / 23,50 € OCR),
//    saldi (Dorian −12,40 €) + Freischaltung, chat sur la transaction a2.
//  Seed aussi : Fuhrpark (module fuhrpark — 4 véhicules, Zuordnungen
//  historisées, Bus au Verbrauch programmé 12,5 l/100 km) et les clés
//  plan:index / plan:week:* en mémoire — le Stepper liste les
//  Schichten via le repository planung (le vrai code path).
// ============================================================
// Pièce jointe de démo lisible (les anciens seeds 1×1 semblaient vides).
const DEMO_PNG = demoPreviewDataUrl("Tankbeleg", "Kraftstoff-Beleg", "beleg");
export function seedeDemoKraftstoff(weeks, jetzt = new Date()) {
  const vor = (h) => new Date(jetzt.getTime() - h * 3600000).toISOString();
  const maId = "enno-sandmark";
  const woche = (weeks || [])[weeks && weeks.length > 1 ? 1 : 0] || null;

  // Le repository planung lit plan:index/plan:week:* — en démo, MEM (sSet no-op réseau).
  if (weeks && weeks.length) {
    sSet("plan:index", weeks.map((w) => w.tag));
    for (const w of weeks) sSet("plan:week:" + w.tag, packWeek(w));
  }

  // Fuhrpark : seed du MODULE fuhrpark (4 véhicules — TÜV proche,
  // Werkstatt, Bus au Verbrauch programmé —, Zuordnungen historisées).
  // Les fahrzeug_id (fz-caddy/corsa/crafter) restent ceux des Anfragen.
  seedeDemoFuhrpark(jetzt);

  const schichtInfo = woche
    ? { baustelle: "Kaiserslautern Hbf", tagLabel: "Montag", uhrzeit: "07:00-19:00" }
    : null;

  const a1 = { id: "kfa-demo-1", maId, name: "Enno Sandmark",
    schichtId: woche ? woche.tag + "_0_0_0" : null, schichtInfo,
    besonderheit: !woche, besonderheitGrund: woche ? null : "Materialfahrt (Demo)",
    fahrzeugId: "fz-caddy", fahrzeugTyp: "auto",
    startAdresse: "Musterweg 5, Flörsheim-Dalsheim",
    zielAdresse: "Hauptbahnhof Kaiserslautern", hinRueck: true,
    umwege: [{ adresse: "Lager Rodgau", grund: "Sicherungsmaterial abholen", km: 9.4 }],
    kmEinfach: 78.2, kmBerechnet: 165.8, betragVorschlag: 24.87, betragFreigegeben: null,
    status: "eingereicht", createdAt: vor(3), clientRequestId: "demo-kf-1" };

  const a2 = { id: "kfa-demo-2", maId, name: "Enno Sandmark",
    schichtId: null, schichtInfo: null,
    besonderheit: true, motiv: "materialabholung", besonderheitGrund: "Material vom Lager zur Baustelle Wörth bringen",
    fahrzeugId: "fz-caddy", fahrzeugTyp: "auto",
    startAdresse: "Musterweg 5, Flörsheim-Dalsheim",
    zielAdresse: "Hafenbahn Wörth", hinRueck: true, umwege: [],
    kmEinfach: 82.7, kmBerechnet: 165.4, betragVorschlag: 24.8, betragFreigegeben: 24,
    status: "angenommen", bearbeitungNotiz: "Materialfahrt Wörth — freigegeben (Demo)",
    createdAt: vor(5 * 24 + 2), clientRequestId: "demo-kf-2" };

  const a3 = { id: "kfa-demo-3", maId, name: "Enno Sandmark",
    schichtId: null, schichtInfo: null,
    besonderheit: true, motiv: "sonstiges", besonderheitGrund: "Privatfahrt zum Steuerberater",
    fahrzeugId: null, fahrzeugTyp: "auto",
    startAdresse: "Musterweg 5, Flörsheim-Dalsheim",
    zielAdresse: "Mainz Innenstadt", hinRueck: true, umwege: [],
    kmEinfach: 34.1, kmBerechnet: 68.2, betragVorschlag: 10.23, betragFreigegeben: null,
    status: "abgelehnt", ablehnungsgrund: "Privatfahrten werden nicht erstattet.",
    createdAt: vor(50), clientRequestId: "demo-kf-3" };

  // a2 : transaction envoyée il y a 5 jours, toujours SANS Beleg → badge
  // « Beleg fehlt seit 5 Tagen » + bouton de relance côté gestionnaire.
  const tx = { id: "kft-demo-2", anfrageId: a2.id, betrag: 24, gesendetAm: vor(5 * 24) };
  const beleg = { id: "kfb-demo-2", transaktionId: tx.id, dateiId: null,
    belegBetrag: null, betragGesendet: 24, ocrBetrag: null, ocrStatus: null,
    status: "fehlt", erinnerungsStufe: 1, createdAt: vor(5 * 24), verbuchtDifferenz: 0 };

  // Saldo −12,40 € : différence d'un Tankbeleg passé (18,60 € < 31,00 €).
  const bewegung = { id: "kfw-demo-1", maId, betrag: -12.4, grund: "tankbeleg_differenz",
    refId: "kfb-demo-alt", notiz: "Beleg 18,60 € < gesendet 31,00 €", createdAt: vor(7 * 24) };

  // ---- File du gestionnaire : 2 anfragen eingereicht d'autres MA ----
  sSet("file:kfd-demo-5", { name: "lieferschein_lager.png", type: "image/png", data: DEMO_PNG });
  const a4 = { id: "kfa-demo-4", maId: "sverre-morgental", name: "Sverre Morgental",
    schichtId: woche ? woche.tag + "_1_1_1" : null,
    schichtInfo: woche ? { baustelle: "Mannheim Rbf", tagLabel: "Dienstag", uhrzeit: "06:00-16:00" } : null,
    besonderheit: !woche, besonderheitGrund: woche ? null : "Fahrt Mannheim Rbf (Demo)",
    fahrzeugId: null, fahrzeugTyp: "auto",
    startAdresse: "Beispielweg 7, Rodgau",
    zielAdresse: "Mannheim Hauptbahnhof", hinRueck: true, umwege: [],
    kmEinfach: 62.3, kmBerechnet: 124.6, betragVorschlag: 18.69, betragFreigegeben: null,
    status: "eingereicht", createdAt: vor(8), clientRequestId: "demo-kf-4" };
  const a5 = { id: "kfa-demo-5", maId: "arvid-brachfeld", name: "Arvid Brachfeld",
    schichtId: null, schichtInfo: null,
    besonderheit: true, motiv: "materialabholung", besonderheitGrund: "Werkzeug von der Baustelle zurück ins Lager bringen",
    fahrzeugId: "fz-corsa", fahrzeugTyp: "auto",
    startAdresse: "Musterallee 12, Griesheim",
    zielAdresse: "Lager Rodgau", hinRueck: false,
    umwege: [{ adresse: "Güterbahnhof Karlsruhe", grund: "Absperrmaterial einsammeln", km: 12.6 }],
    kmEinfach: 48.9, kmBerechnet: 61.5, betragVorschlag: 9.22, betragFreigegeben: null,
    status: "eingereicht", dateiId: "kfd-demo-5", dateiName: "lieferschein_lager.png",
    createdAt: vor(30), clientRequestId: "demo-kf-5" };

  // ---- Prüfung : Beleg eingereicht avec ÉCART saisie MA ↔ OCR ----
  sSet("file:kfd-demo-6", { name: "tankbeleg_timon.png", type: "image/png", data: DEMO_PNG });
  const a6 = { id: "kfa-demo-6", maId: "linus-tannreich", name: "Linus Tannreich",
    schichtId: null, schichtInfo: null,
    besonderheit: true, motiv: "werkstatt", besonderheitGrund: "Ersatzteile für die Sicherungstechnik abholen",
    fahrzeugId: "fz-crafter", fahrzeugTyp: "bus",
    startAdresse: "Beispielstraße 3, Messel",
    zielAdresse: "Fachhandel Mannheim", hinRueck: true, umwege: [],
    kmEinfach: 58.4, kmBerechnet: 116.8, betragVorschlag: 29.2, betragFreigegeben: 30,
    status: "beleg_erhalten", bearbeitungNotiz: "Ersatzteilfahrt — freigegeben (Demo)",
    createdAt: vor(48), clientRequestId: "demo-kf-6" };
  const tx6 = { id: "kft-demo-6", anfrageId: a6.id, betrag: 30, gesendetAm: vor(46) };
  const beleg6 = { id: "kfb-demo-6", transaktionId: tx6.id, dateiId: "kfd-demo-6",
    belegBetrag: 32.5, betragGesendet: 30, ocrBetrag: 23.5, ocrStatus: "vorschlag",
    status: "eingereicht", erinnerungsStufe: 1, createdAt: vor(6), verbuchtDifferenz: 0 };

  // ---- Wortlaut 18.07 §111 : 4 Tankbelege pour la ZUORDNUNG du KRAFTSTOFF-Manager
  //  (abgeschlossen → hors file de Prüfung) illustrant les 4 statuts de rattachement :
  //  (1) AUTO — Schicht (Mitarbeiter mit Auto) rattaché via schichtId à la Baustelle ;
  //  (2) MANUELL — Schicht confirmé/attribué manuellement au Baustellenkasten ;
  //  (3) PAUSCHAL — Besondere Fahrt non rattachable → Kosten sur toutes les Baustellen ;
  //  (4) BESONDERE MANUELL — Besondere Fahrt manuellement zugeordnet (Override).
  sSet("file:kfd-demo-za", { name: "tankbeleg_karlsruhe.png", type: "image/png", data: DEMO_PNG });
  const aZa = { id: "kfa-demo-za", maId: "joris-fernbach", name: "Joris Fernbach",
    schichtId: woche ? woche.tag + "_2_0_1" : null,
    schichtInfo: woche ? { baustelle: "Karlsruhe Gbf", tagLabel: "Montag", uhrzeit: "06:00-15:00" } : null,
    besonderheit: !woche, besonderheitGrund: woche ? null : "Fahrt Karlsruhe (Demo)",
    fahrzeugId: null, fahrzeugTyp: "auto",
    startAdresse: "Musterpfad 9, Kirrweiler", zielAdresse: "Güterbahnhof Karlsruhe", hinRueck: true, umwege: [],
    kmEinfach: 41.5, kmBerechnet: 83, betragVorschlag: 13.28, betragFreigegeben: 13,
    status: "abgeschlossen", bearbeitungNotiz: "Fahrt zur Schicht — freigegeben (Demo)",
    createdAt: vor(30), clientRequestId: "demo-kf-za" };
  const txZa = { id: "kft-demo-za", anfrageId: aZa.id, betrag: 13, gesendetAm: vor(29) };
  const belZa = { id: "kfb-demo-za", transaktionId: txZa.id, dateiId: "kfd-demo-za",
    belegBetrag: 13.4, betragGesendet: 13, ocrBetrag: 13.4, ocrStatus: "uebernommen",
    status: "geprueft", erinnerungsStufe: 1, createdAt: vor(28), geprueftAm: vor(27), verbuchtDifferenz: 0 };

  sSet("file:kfd-demo-zm", { name: "tankbeleg_mannheim.png", type: "image/png", data: DEMO_PNG });
  const aZm = { id: "kfa-demo-zm", maId: "sverre-morgental", name: "Sverre Morgental",
    schichtId: woche ? woche.tag + "_1_1_1" : null,
    schichtInfo: woche ? { baustelle: "Mannheim Rbf", tagLabel: "Dienstag", uhrzeit: "06:00-16:00" } : null,
    besonderheit: !woche, besonderheitGrund: woche ? null : "Fahrt Mannheim (Demo)",
    fahrzeugId: null, fahrzeugTyp: "auto",
    startAdresse: "Beispielweg 7, Rodgau", zielAdresse: "Mannheim Hauptbahnhof", hinRueck: true, umwege: [],
    kmEinfach: 62.3, kmBerechnet: 124.6, betragVorschlag: 19.94, betragFreigegeben: 20,
    status: "abgeschlossen", bearbeitungNotiz: "Fahrt zur Schicht — freigegeben (Demo)",
    createdAt: vor(34), clientRequestId: "demo-kf-zm" };
  const txZm = { id: "kft-demo-zm", anfrageId: aZm.id, betrag: 20, gesendetAm: vor(33) };
  const belZm = { id: "kfb-demo-zm", transaktionId: txZm.id, dateiId: "kfd-demo-zm",
    belegBetrag: 20.1, betragGesendet: 20, ocrBetrag: 20.1, ocrStatus: "uebernommen",
    status: "geprueft", erinnerungsStufe: 1, createdAt: vor(32), geprueftAm: vor(31), verbuchtDifferenz: 0 };

  sSet("file:kfd-demo-zp", { name: "tankbeleg_sammel.png", type: "image/png", data: DEMO_PNG });
  const aZp = { id: "kfa-demo-zp", maId: "linus-tannreich", name: "Linus Tannreich",
    schichtId: null, schichtInfo: null, besonderheit: true,
    besonderheitGrund: "Sammel-Betankung mehrerer Fahrzeuge am Autohof",
    fahrzeugId: "fz-crafter", fahrzeugTyp: "bus",
    startAdresse: "Beispielstraße 3, Messel", zielAdresse: "Autohof A6 Kirchheim", hinRueck: false, umwege: [],
    kmEinfach: 22.4, kmBerechnet: 22.4, betragVorschlag: 41.6, betragFreigegeben: 42,
    status: "abgeschlossen", bearbeitungNotiz: "Sammel-Betankung — freigegeben (Demo)",
    createdAt: vor(40), clientRequestId: "demo-kf-zp" };
  const txZp = { id: "kft-demo-zp", anfrageId: aZp.id, betrag: 42, gesendetAm: vor(39) };
  const belZp = { id: "kfb-demo-zp", transaktionId: txZp.id, dateiId: "kfd-demo-zp",
    belegBetrag: 42, betragGesendet: 42, ocrBetrag: 42, ocrStatus: "uebernommen",
    status: "geprueft", erinnerungsStufe: 1, createdAt: vor(38), geprueftAm: vor(37), verbuchtDifferenz: 0 };

  sSet("file:kfd-demo-zb", { name: "tankbeleg_material.png", type: "image/png", data: DEMO_PNG });
  const aZb = { id: "kfa-demo-zb", maId: "arvid-brachfeld", name: "Arvid Brachfeld",
    schichtId: null, schichtInfo: null, besonderheit: true,
    besonderheitGrund: "Material vom Zentrallager zu mehreren Baustellen",
    fahrzeugId: "fz-corsa", fahrzeugTyp: "auto",
    startAdresse: "Musterallee 12, Griesheim", zielAdresse: "Zentrallager Rodgau", hinRueck: true, umwege: [],
    kmEinfach: 18.2, kmBerechnet: 36.4, betragVorschlag: 11.65, betragFreigegeben: 12,
    status: "abgeschlossen", bearbeitungNotiz: "Materialfahrt — freigegeben (Demo)",
    createdAt: vor(44), clientRequestId: "demo-kf-zb" };
  const txZb = { id: "kft-demo-zb", anfrageId: aZb.id, betrag: 12, gesendetAm: vor(43) };
  const belZb = { id: "kfb-demo-zb", transaktionId: txZb.id, dateiId: "kfd-demo-zb",
    belegBetrag: 12.3, betragGesendet: 12, ocrBetrag: 12.3, ocrStatus: "uebernommen",
    status: "geprueft", erinnerungsStufe: 1, createdAt: vor(42), geprueftAm: vor(41), verbuchtDifferenz: 0 };

  sSet(FUELREQ_KEY, {
    anfragen: [a1, a2, a3, a4, a5, a6, aZa, aZm, aZp, aZb],
    transaktionen: [tx, tx6, txZa, txZm, txZp, txZb],
    belege: [beleg, beleg6, belZa, belZm, belZp, belZb],
    bewegungen: [bewegung],
    konten: { [maId]: { aufrechnungFreigeschaltet: false } },
    chats: [
      { id: "kfc-demo-1", transaktionId: tx.id, von: "kraftstoff", name: "Leo (Kraftstoff)",
        text: "Hallo Dorian, der Tankbeleg zur Materialfahrt Wörth fehlt noch — kannst du ihn hochladen?",
        createdAt: vor(28) },
      { id: "kfc-demo-2", transaktionId: tx.id, von: "ma", name: "Enno Sandmark",
        text: "Sorry — die Tankstelle hat keinen Bon gedruckt. Ich hole morgen einen Ersatzbeleg.",
        createdAt: vor(26) },
    ],
  });

  // Zuordnung manuelle démo (Wortlaut 18.07) : belZm = Schicht confirmé au Kasten,
  // belZb = Besondere Fahrt manuellement zugeordnet (Override). Écrite SYNCHRONE dans
  // le sidecar PARTAGÉ state:tankbelegzuordnung AVANT le seed LN — qui merge le sien
  // (kfb-demo-6/kfb-demo-ln7) sans écraser celui-ci (sSet écrit MEM immédiatement).
  if (woche) {
    const kaesten0 = baustellenkaesten(weeks);
    const kastenTitel = (key) => (kaesten0.find((k) => k.key === key) || {}).title || "";
    const nun = new Date().toISOString();
    const mannheimKey = `${woche.tag}|1`, klKey = `${woche.tag}|0`;
    sSet(TB_ZUORDNUNG_KEY, {
      ...(MEM[TB_ZUORDNUNG_KEY] || {}),
      [belZm.id]: { baustelleKey: mannheimKey, baustelle: kastenTitel(mannheimKey) || "Mannheim Rbf",
        note: "Manuell der Baustelle zugeordnet (Kraftstoff-Manager).", von: "Kraftstoff-Manager", ts: nun },
      [belZb.id]: { baustelleKey: klKey, baustelle: kastenTitel(klKey) || "Kaiserslautern Hbf",
        note: "Besondere Fahrt — Diesel überwiegend für dieses Chantier (manuell).", von: "Kraftstoff-Manager", ts: nun },
    });
  }

  try {
    queryClient.invalidateQueries({ queryKey: ["kraftstoff"] });
    queryClient.invalidateQueries({ queryKey: ["ln", "tankbelegzuordnung"] });
  } catch { /* hors React */ }
}

// ------------------------------------------------------------
//  27.10.2026 · AUDIT KRAFTSTOFF (défaut 3) — LA FREIGABE CORRIGÉE APRÈS LE
//  VERSEMENT. `annehmen` pose la transaction comme GESENDET : l'argent est
//  chez le Mitarbeiter. `freigabeKorrigieren` réécrit le montant attendu
//  (transaction + Beleg) ; sans mouvement de compte, une baisse 50 → 30
//  effaçait 20 € reçus. La baisse s'écrit donc au Kraftstoff-Konto
//  (`korrektur`, négative : il les doit). Une hausse reprend d'abord ce que
//  les baisses précédentes de la MÊME transaction ont porté au compte ; le
//  reste est un versement complémentaire, comme hier (S71 : 30 → 33,50 €).
//  Rend la bewegung à écrire, ou `null`.
// ------------------------------------------------------------
function freigabeKorrekturBewegung(S, tx, auszahlungNeu, maId, notiz, jetzt) {
  if (!tx || !maId) return null;
  const delta = rund2(auszahlungNeu - rund2(tx.betrag));
  if (delta === 0) return null;
  const offen = rund2((S.bewegungen || []).filter((b) => b && b.art === "freigabe_korrektur" && b.refId === tx.id)
    .reduce((s, b) => s + (+b.betrag || 0), 0));
  const betrag = delta < 0 ? delta : rund2(Math.min(delta, Math.max(0, -offen)));
  if (!betrag) return null;
  return { id: uid(), maId, betrag, grund: "korrektur", art: "freigabe_korrektur", refId: tx.id,
    notiz, createdAt: jetzt };
}

// ------------------------------------------------------------
//  27.10.2026 · AUDIT KRAFTSTOFF (défaut 4) — QUAND L'ARGENT EST RÉCLAMÉ,
//  LE BELEG N'EST PLUS CHASSÉ. Une Rückzahlung ouverte ou soldée (l'avance
//  revient ou est revenue) et l'argent manquant posé (`fehlendesGeld`)
//  ferment la chasse au justificatif comme le Belegverlust : plus de badge,
//  plus de Mahnungen. `rueckzahlungStatusVon` est la lecture DÉRIVÉE que les
//  deux modèles de lecture (`uebersicht`, `leitstand`) joignent à la carte —
//  aucun drapeau stocké qui mentirait après une réouverture.
//  `belegGlockenZurueckziehen` retire, au moment même, la cloche
//  `beleg-fehlt:` de la relance et les étages des Mahnungen (le Wächter les
//  balaierait aussi, mais seulement au prochain passage d'un écran ouvert).
// ------------------------------------------------------------
/** HOTFIX bureau ③ (11.11) — le jour où l'argent est REVENU (la réclamation
 *  « erledigt » la plus récente), pour ranger la Rückgabe ; `null` sinon. */
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne

//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne
//   ↳ déplacé vers ./fuelreqRein.js (T40 e5, OUI M4) — ligne gardée : le fichier est cité par numéro de ligne

async function belegGlockenZurueckziehen(S, anfrageId) {
  try {
    const tx = ((S && S.transaktionen) || []).find((t) => t && t.anfrageId === anfrageId);
    const b = tx && ((S && S.belege) || []).find((x) => x && x.transaktionId === tx.id);
    if (!b) return;
    await notificationsRepository.zurueckziehen("beleg-fehlt:" + b.id);
    await notificationsRepository.zurueckziehenAlle([3, 7, 14].flatMap((t) =>
      [`ks-beleg-mahnung:${b.id}:${t}`, `ks-beleg-mahnung:${b.id}:${t}:kf`]));
  } catch (e) { console.warn("[kraftstoff] Beleg-Glocken zurückziehen", e); }
}

// ------------------------------------------------------------
//  27.10.2026 · AUDIT KRAFTSTOFF (défaut 5) — UNE RÜCKZAHLUNG « SOLDÉE »
//  PAR L'ARGENT MANQUANT N'EST PAS UNE RÜCKZAHLUNG REÇUE. Vrai quand la
//  transaction de la demande porte une écriture `storno_vorschuss` que
//  rien n'a contre-passée : l'homme n'a rien rendu, il doit. Lu sur le
//  compte, jamais sur le libellé `art` (traduit par l'écran).
// ------------------------------------------------------------
function vorschussAlsSchuld(S, anfrageId) {
  const tx = ((S && S.transaktionen) || []).find((t) => t && t.anfrageId === anfrageId);
  if (!tx) return false;
  const bw = (S.bewegungen || []).filter((b) => b && b.grund === "storno_vorschuss" && b.refId === tx.id);
  return bw.some((b) => !(S.bewegungen || []).some((x) => x && x.grund === "storno_vorschuss_storno" && x.refId === b.id));
}

// ------------------------------------------------------------
//  06.11.2026 · AUDIT-KOSTEN K02 / K03 — UN BELEG TARDIF NE DOUBLE PAS LA
//  DETTE. Quand le Kraftstoff-Manager a déjà TRANCHÉ l'avance — « fehlendes
//  Geld » (`storno_vorschuss` non contre-passé sur la transaction) ou
//  Rückzahlung `offen` (réclamée en entier, K03b) ou `erledigt` sur l'Anfrage —, la dette du salarié est fixée. Un
//  Tankbeleg déposé ENSUITE (écran ouvert avant la décision, envoi rejoué par
//  la file hors ligne) ajoutait sa `tankbeleg_differenz` par-dessus : 50 €
//  reçus, 60 € proposés sur la paie. Décision de A (06.11) : AUCUNE
//  différence n'est posée — le Beleg est gardé (pièce justificative), ni le
//  dépôt, ni le nachreichen, ni la Prüfung ne bougent le compte. Jugé à
//  chaque porte sur l'état du moment : la contre-passation de l'argent
//  manquant (`bewegungStornieren`) ou la réouverture de la Rückzahlung rend
//  à la Prüfung son rebooking normal. Rend la raison, ou null.
// ------------------------------------------------------------
function vorschussAbgeschlossen(S, tx) {
  if (!tx) return null;
  const bw = (S.bewegungen || []).filter((b) => b && b.grund === "storno_vorschuss" && b.refId === tx.id);
  if (bw.some((b) => !(S.bewegungen || []).some((x) => x && x.grund === "storno_vorschuss_storno" && x.refId === b.id)))
    return "fehlendes_geld";
  const rz = (S.rueckzahlungen || []).filter((r) => r && r.anfrageId === tx.anfrageId);
  if (rz.some((r) => r.status === "erledigt")) return "rueckzahlung_erledigt";
  if (rz.some((r) => r.status === "offen")) return "rueckzahlung_offen";   // K03b (verdict de C.aud-kosten) : réclamée en entier = déjà tranchée
  return null;
}

async function glockeZurueckziehen(id) {
  try { await notificationsRepository.zurueckziehen(id); }
  catch (e) { console.warn("[kraftstoff] Meldung zurückziehen", e); }
}

// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF (défaut 8) — UNE SEULE FILE POUR LA CARTE
//  DES ATTRIBUTIONS `state:tankbelegzuordnung`.
//
//  Deux repositories l'écrivent : le Kraftstoff (dans la file
//  `state:fuelreq`) et le LN-Management (dans la file `state:ln`). Deux files
//  pour une clé : chacun lisait toute la carte, rendait la main au réseau et
//  la réécrivait ENTIÈRE — l'autre écriture disparaissait. `zuordnungAendern`
//  fait la lecture-modification-écriture DANS la file de la clé, et RELIT la
//  carte à l'intérieur : `fn` reçoit l'attribution ACTUELLE du Beleg (ou
//  `null`) et rend la nouvelle, `null` pour la retirer, `undefined` pour ne
//  rien écrire. Pas d'interblocage : cette file n'attend aucune autre file.
//
//  ICI, et pas dans un module à part : l'écriture de cette clé reste DANS le
//  dépôt gardé du Kraftstoff (la matrice serveur des droits, JOSAN-V2-001,
//  la range sous ses cinq domaines ; écrite depuis un fichier sans porte,
//  la clé sortait de la matrice). Le LN en garde la même copie, même raison.
// ============================================================
// ============================================================
//  06.11.2026 · AUDIT-KOSTEN K18 — LA ZUORDNUNG D'UN TANKBELEG EST UN COÛT DE
//  CHANTIER, ET UN MOIS CLOS NE BOUGE JAMAIS (décision 33). Les portes humaines
//  du LN-Management (poser, poser sur plusieurs cibles, lever, libérer une
//  proposition) déplaçaient le Beleg d'une Anfrage de septembre clos de BS-Nord
//  à BS-Süd sans rien demander. Le mois est celui que les portes d'argent de ce
//  module lisent déjà : celui de l'Anfrage (`monatDerAnfrage`), ou, pour un
//  Beleg direct du Postfach, celui de son Einsatzzeitraum (comme
//  `tankbelegDirektLoeschen`). La PREMIÈRE pose est refusée aussi (décision de
//  l'auditeur : un mois clos ne reçoit plus de coût). Beleg inconnu ou mois
//  illisible : pas d'interdit inventé (mêmes bords que `monatsTor`).
// ============================================================
export async function tankbelegMonatsTor(belegId) {
  let S;
  try { S = norm(await sGet(FUELREQ_KEY, null)); } catch { return; }
  const b = (S.belege || []).find((x) => x && x.id === belegId);
  if (!b) return;
  if (b.direkt || !b.transaktionId) return monatsTor(monatAus(b.von || b.datum) || monatAus(b.createdAt));
  const tx = (S.transaktionen || []).find((t) => t && t.id === b.transaktionId);
  const a = tx ? (S.anfragen || []).find((x) => x && x.id === tx.anfrageId) : null;
  return monatsTor(a ? monatDerAnfrage(a) : monatAus((tx && tx.createdAt) || b.createdAt));
}

// ============================================================
//  M3 · 28.11.2026 — « ERSETZEN » AU MONTANT DU NON-COUVERT (décision de la propriétaire 28.11,
//  clé read_from["kraftstoff:beleg_teilannahme_1128"], AUS = belegStellvertretend.js ne les appelle pas).
//  ① avant toute écriture : la même garde de paie que le refus (lohnSperre) et le même verrou de mois ;
//  ② l'écriture (belegTeilannahme.js `ersetzenAnwenden`) et, si le compte bouge, la cloche au Mitarbeiter.
// ============================================================
export async function ersetzenVorpruefen(transaktionId) {
  const S = norm(await sGet(FUELREQ_KEY, null));
  const alt = S.belege.find((b) => b && b.transaktionId === transaktionId);
  if (!alt) throw new Error("Kein Tankbeleg zu dieser Transaktion");   // M9 (01.12) kraftstoff-mehrere-belege : « ersetzen » d'un Beleg à Teile possible — ses Teile partent dans `ersetzteTeile` (teileNachErsetzen)
  const tx = S.transaktionen.find((t) => t && t.id === transaktionId) || null;
  const a = tx ? S.anfragen.find((x) => x && x.id === tx.anfrageId) || null : null;
  const sperre = lohnSperre(S, alt, (tx && tx.maId) || (a && a.maId) || null);
  if (sperre) throw new Error(sperre.text);
  await monatsTor(a ? monatDerAnfrage(a) : monatAus(tx && tx.createdAt));
}
export async function ersetzenMitBetrag({ transaktionId, dateiId, sha256, marke, archivEintrag, betrag }) {
  const r = await sSeriell(FUELREQ_KEY, async () => {
    const S = norm(await sGet(FUELREQ_KEY, null));
    const tx = S.transaktionen.find((t) => t && t.id === transaktionId) || null;   // M9 (01.12) kraftstoff-mehrere-belege (hier : la pièce neuve devient l'unique Teil, ci-dessous)
    const out = ersetzenAnwenden(S, { transaktionId, dateiId, sha256, marke, archivEintrag, betrag,
      gesperrt: !!vorschussAbgeschlossen(S, tx), bewegungId: uid(), jetzt: new Date().toISOString() });
    out.S = teileNachErsetzen(S, out.S, transaktionId, { dateiId, sha256, marke }); out.beleg = out.S.belege.find((b) => b && b.transaktionId === transaktionId) || out.beleg;   // M9 (01.12) kraftstoff-mehrere-belege
    await sSet(FUELREQ_KEY, out.S);
    return out;
  });
  if (r.delta !== 0 && r.maId)
    await melde({ id: kontoGlockeId(r.beleg.id, r.beleg.belegBetrag), an: "ma:" + r.maId, typ: "tankbeleg_korrektur", prioritaet: "info", titel: "Tankbeleg-Konto angepasst",
      text: `Tankbeleg im Auftrag ersetzt: ${euro(r.beleg.belegBetrag)} — Konto um ${euro(r.delta)} angepasst.`, ziel: { tab: "antr" } });
  return r;
}

function zuordnungAendern(belegId, fn) {
  return sSeriell(TANKBELEG_ZUORDNUNG_KEY, async () => {
    const roh = await sGet(TANKBELEG_ZUORDNUNG_KEY, {});
    const z = roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
    const alt = z[belegId] === undefined ? null : z[belegId];
    const neu = zuordnungMitStatus(fn(alt)); if (neu) { const fF = freigabeZielFehler(await sGet(FUELREQ_KEY, null), belegId, neu); if (fF) throw new Error(fF); }   // 27.10.2026 (Inhaber 3) : `freigegebenFuer` est tenu · E7 G6-013 : le statut toujours dans la liste fermée
    if (neu === undefined) return { geschrieben: false, zuordnung: z, rec: alt };
    const naechste = { ...z };
    if (neu === null) delete naechste[belegId];
    else naechste[belegId] = neu;
    await sSet(TANKBELEG_ZUORDNUNG_KEY, naechste);
    return { geschrieben: true, zuordnung: naechste, rec: neu };
  });
}

// ------------------------------------------------------------
//  27.10.2026 — ENTSCHEID DES INHABERS (1) : « mit Lohn aufgerechnet » passe
//  par la PAIE. La quittance pose une ligne `lohnabzuege[]` CONFIRMÉE, dans le
//  mois où elle est donnée — le chemin que `abzuegeJeMitarbeiter` lit déjà et
//  que le DATEV écrit en Lohnart 2000. Elle ne porte AUCUNE `bewegung` : la
//  Rückzahlung est une créance à part, pas une dette du compte carburant (la
//  dette, elle, se coupe par `lohnabzugVorschlagen`). Le mois de paie doit être
//  ouvert ; sans salarié identifié, pas de ligne de paie.
// ------------------------------------------------------------
async function rueckzahlungsLohnzeile(rz, bearbeiter) {
  if (!rz.maId) throw new Error("Mitarbeiter fehlt — ohne ihn gibt es keine Lohnzeile");
  const jetzt = new Date().toISOString();
  // 11.11.2026 (M1.c-kraft, M2) : décision de Proprietaire du 10.11 (« une paie freigegeben ne change jamais »), câblée pour
  // `lohnabzugBestaetigen`, pas pour cette sœur : la ligne tombait dans le mois courant même libéré pour cet homme.
  // Même report (`lohnabzugZielMonat`), même alerte au Lohn. Et le mois est celui de BERLIN, plus le mois UTC.
  const gewuenscht = String(berlinTag(jetzt) || jetzt).slice(0, 7);
  const monat = await ersterOffenerLohnMonat(gewuenscht, rz.maId); const zuRl = await lohnzeileNeuSperre(monat, rz.maId); if (zuRl) throw lohnSperrFehler(zuRl);   // AUDIT 08.12 (G17) : premier mois ni libéré ni clos
  await monatsTor(monat);
  return { id: uid(), maId: rz.maId, maName: rz.maName || null, betrag: rund2(rz.betrag), monat, ...(monat !== gewuenscht ? { verschobenVon: gewuenscht } : {}),
    grund: "Rückzahlung Kraftstoff" + (clean(rz.grund) ? " · " + clean(rz.grund) : ""),
    status: "bestaetigt", rueckzahlungId: rz.id, anfrageId: rz.anfrageId || null,
    vorgeschlagenVon: bearbeiter || null, vorgeschlagenAm: jetzt,
    bestaetigtVon: bearbeiter || null, bestaetigtAm: jetzt, createdAt: jetzt };
}

// ============================================================
//  27.10.2026 — ORDRE DU INHABER (R3.2) : « on ne doit pas envoyer un même
//  Tankbeleg deux fois ». LA PORTE, commune aux trois chemins d'envoi :
//  l'app du salarié (`belegEinreichen`), le Postfach de la Dispo et du LN
//  (`tankbelegDirektAnlegen`), le Nachreichen (`belegErgaenzen`). La règle
//  du « même » vit dans doppelbeleg.js (`einreichDoppel`, le certain
//  seulement) ; ici : lire les empreintes, refuser en le disant, garder la
//  trace du refus pour le Kraftstoff-Manager, et laisser passer un second
//  Beleg réel libéré avec motif — au Leitstand (`doppelbelegFreigeben`) ou
//  sur place par qui en a le droit. Le serveur tient la même règle
//  (migration 20261027120000) : un client qui contourne cette porte bute.
// ============================================================
const DOPPEL_RECHT_TEXT = "Einen zweiten Tankbeleg gibt nur der Kraftstoff-Manager frei (Recht „kraftstoff.doppelbeleg_freigeben“)";

/** Les empreintes sha256 des fichiers déposés — celle que `saveFile` a posée,
 *  sinon recalculée sur les octets. Un fichier illisible ne bloque rien. */
/** Audit 10.11.2026 (tank-fuhrpark M1) : le refus de la porte quand aucun fichier n'accompagne le Tankbeleg. */
export const BELEG_OHNE_DATEI_TEXT = "Tankbeleg fehlt — bitte Foto oder PDF des Belegs anhängen (kein Ticket mehr: « Beleg verloren » melden)";

// Décision de Proprietaire du 10.11.2026 (audit tank-fuhrpark M4) — le mois d'une retenue sur salaire : le mois demandé,
// sauf si la paie de cet homme y est déjà « freigegeben » ; alors le premier mois suivant qui ne l'est pas (au plus
// douze pas). Lecture du magasin des Freigaben (state:lohnfreigabe, lohn/repository.js — même clé, même statut que
// `istFreigegeben`) ; magasin illisible : le mois demandé (le doute ne fabrique pas de report).
export const naechsterMonat = (ym) => { const [y, m] = String(ym).split("-").map(Number); const d = new Date(Date.UTC(y, m, 1)); return d.toISOString().slice(0, 7); };
export async function lohnabzugZielMonat(monat, maId) {
  const ym = String(monat || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(ym) || !maId) return ym;
  let freigaben;
  try { freigaben = (await sGet(LOHN_FREIGABE_KEY_KS, {})) || {}; } catch { return ym; }
  const frei = (x) => { const f = freigaben[`${x}|${String(maId).trim()}`]; return !!(f && f.status === "freigegeben"); };
  let ziel = ym;
  for (let i = 0; i < 12 && frei(ziel); i++) ziel = naechsterMonat(ziel);
  return ziel;
}
/** AUDIT 08.12 (G1, G17) — le PREMIER mois de paie ouvert pour cet homme à
 *  partir de `monat` : ni libéré (`lohnabzugZielMonat`), ni clos (Abschluss).
 *  12 pas au plus ; lecture du mois illisible : on s'arrête là (la porte jugera). */
/** AUDIT 08.12 (G1) — le premier mois NON CLOS (Abschluss) à partir de `monat`, 12 pas au plus. */
export async function ersterNichtGeschlossenerMonat(monat) {
  let m = String(monat || "").slice(0, 7);
  for (let i = 0; i < 12 && /^\d{4}-\d{2}$/.test(m); i++) {
    let zu; try { zu = !!(await abschlussRepository.istGeschlossen(m)); } catch { return m; }
    if (!zu) return m;
    m = naechsterMonat(m);
  }
  return m;
}
export async function ersterOffenerLohnMonat(monat, maId) {
  let m = await lohnabzugZielMonat(monat, maId);
  for (let i = 0; i < 12 && /^\d{4}-\d{2}$/.test(String(m || "")); i++) {
    let zu; try { zu = !!(await abschlussRepository.istGeschlossen(m)); } catch { return m; }
    if (!zu) return m;
    m = await lohnabzugZielMonat(naechsterMonat(m), maId);
  }
  return m;
}
const LOHN_FREIGABE_KEY_KS = "state:lohnfreigabe";   // = lohn/repository.js#LOHN_FREIGABE_KEY (pas d'import : la paie importe déjà la moitié de la maison)

async function belegShasLesen(ids) {
  const aus = []; const liste = [...new Set((ids || []).map((x) => clean(x)).filter(Boolean))];
  // HOTFIX 07.12.2026 (H3) : l'empreinte posée au dépôt (saveFile) se lit dans les MÉTADONNÉES, sans les octets (sDateiMeta) ;
  // le binaire entier (getFile, jusqu'à 3,4 Mo) seulement quand elles ne disent rien (démo, hôte sans meta, pièce en file, fichier d'avant K0).
  let meta = null; if (liste.length) { try { meta = await sDateiMeta(liste.map((id) => "file:" + id)); } catch { meta = null; } }
  for (const id of liste) {
    const vonMeta = meta && meta["file:" + id] && clean(meta["file:" + id].sha256);
    if (vonMeta) { aus.push(String(vonMeta).toLowerCase()); continue; }
    try {
      const f = await getFile(id);
      const h = (f && clean(f.sha256)) || (f && f.data ? await sha256VonDatenUrl(f.data) : null);
      if (h) aus.push(String(h).toLowerCase());
    } catch { /* le doute ne refuse jamais */ }
  }
  return [...new Set(aus)];
}

/** Qui a envoyé le Beleg d'avant — pour la phrase du refus. */
function belegWer(S, b) {
  if (!b) return "";
  if (clean(b.erfasstVon)) return clean(b.erfasstVon);
  const tx = b.transaktionId ? S.transaktionen.find((t) => t.id === b.transaktionId) : null;
  const a = tx ? S.anfragen.find((x) => x.id === tx.anfrageId) : null;
  return clean(a && a.name);
}

/** La clef d'un ENVOI : la transaction (un Beleg par transaction), sinon la
 *  première empreinte, sinon le fichier. Elle survit à l'essai suivant, qui
 *  frappe pourtant un `dateiId` neuf (BaustellenPostfach) : la libération du
 *  Leitstand retrouve ainsi l'envoi qu'elle libère. */
function doppelSchluessel(transaktionId, kandidat) {
  if (clean(transaktionId)) return "tx:" + clean(transaktionId);
  const sha = (kandidat.dateienSha256 || [])[0];
  return sha ? "sha:" + sha : "datei:" + clean(kandidat.dateiId);
}

async function doppelTor(S, kandidat, { transaktionId = null, maId = null, freigabe = null, rolle = null, schreibRechte = null, akteur = "", weg = "" } = {}) {
  const befund = einreichDoppel(kandidat, S.belege) || (!DEMO && alsTeilGelesen(FUELREQ_KEY) ? await doppelServerBefund(kandidat, { transaktionId, rpc: async (n, p) => (await sb()).rpc(n, p) }) : null);   // N1 (13.12, 23514 du 07.12) : le MA lit la clé EN PART — ses Belege seulement ; le garde serveur (trg_11) voit ceux des collègues. Il est rejoué à blanc AVANT l'envoi (20261213600200) : même refus nommé, même trace, plus de « Eingabe ungültig »
  if (!befund) return { befund: null, freigabe: null };
  const gegen = befund.andere;
  const schluessel = doppelSchluessel(transaktionId, kandidat);
  const jetzt = new Date().toISOString();
  // ① libéré d'avance au Leitstand, pour CET envoi et CE Beleg-là
  const frei = ALS_LISTE(S.doppelFreigaben).find((f) => f && !f.verbrauchtVon
    && f.schluessel === schluessel && f.gegenBelegId === gegen.id);
  if (frei) return { befund, freigabe: frei };
  // ② libéré sur place, avec motif, par qui en a le droit
  if (freigabe) {
    if (!darfDoppelbelegFreigeben(rolle, schreibRechte)) throw new Error(DOPPEL_RECHT_TEXT);
    const grund = clean(freigabe.grund);
    if (!grund) throw new Error("Grund für den zweiten Beleg fehlt");
    // Le refus d'avant (même envoi) est tranché par ce geste : il quitte la
    // liste du Leitstand avec l'écriture du Beleg (les appelants écrivent `...S`).
    const offen = ALS_LISTE(S.doppelVersuche).find((v) => v && v.status === "offen" && v.schluessel === schluessel && v.gegenBelegId === gegen.id);
    const f = { id: uid(), schluessel, transaktionId: clean(transaktionId) || null, gegenBelegId: gegen.id, rang: befund.rang, grund,
      freigegebenVon: clean(akteur) || rolle || null, freigegebenAm: jetzt, versuchId: offen ? offen.id : null };
    if (offen) {
      S.doppelVersuche = S.doppelVersuche.map((v) => (v === offen
        ? { ...v, status: "freigegeben", freigabeId: f.id, entschiedenVon: f.freigegebenVon, entschiedenAm: jetzt } : v));
      await glockeZurueckziehen("ks-doppel:" + offen.id);
    }
    return { befund, freigabe: f };
  }
  // ③ refusé — dit, tracé une fois par envoi, signalé au Kraftstoff-Manager
  const text = doppelSperrText(befund, { wer: belegWer(S, gegen), am: gegen.createdAt });
  const versuchId = await doppelVersuchMerken(S, { schluessel, gegen, befund, transaktionId, maId, weg, akteur, kandidat, text, jetzt });
  const e = new Error(text);
  e.code = "DOPPELBELEG"; e.rang = befund.rang; e.gegenBelegId = gegen.id; e.versuchId = versuchId;
  throw e;
}

/** Le refus se garde (`doppelVersuche`) : un envoi rejoué ne fait pas deux
 *  traces ni deux cloches. Best-effort : la trace manquée ne lève pas le refus. */
async function doppelVersuchMerken(S, { schluessel, gegen, befund, transaktionId, maId, weg, akteur, kandidat, text, jetzt }) {
  const liste = ALS_LISTE(S.doppelVersuche);
  const basis = "dv:" + schluessel + ":" + gegen.id;
  const offen = liste.find((v) => v && v.status === "offen" && v.schluessel === schluessel && v.gegenBelegId === gegen.id);
  if (offen) return offen.id;
  const n = liste.filter((v) => v && String(v.id || "").startsWith(basis)).length;
  const id = n ? basis + ":" + (n + 1) : basis;
  const versuch = { id, schluessel, gegenBelegId: gegen.id, rang: befund.rang, grund: befund.grund,
    transaktionId: clean(transaktionId) || null, maId: maId || null, weg: weg || null, akteur: clean(akteur) || null,
    dateienSha256: kandidat.dateienSha256 || [], belegBetrag: kandidat.belegBetrag == null || kandidat.belegBetrag === "" ? null : rund2(kandidat.belegBetrag),
    text, status: "offen", am: jetzt };
  try { await sSet(FUELREQ_KEY, { ...S, doppelVersuche: [...liste, versuch] }); }
  catch (e) { console.warn("[kraftstoff] Doppelbeleg-Versuch", e); return id; }
  await melde({ an: "dispo:kraftstoff", typ: "tankbeleg_doppelt", prioritaet: "wichtig", id: "ks-doppel:" + id,
    titel: "Doppelter Tankbeleg abgewiesen", text, ziel: { view: "fuel" } });
  await logEreignis({ domaene: "kraftstoff", aktion: "doppelbeleg_abgelehnt",
    ref: gegen.id, vorher: null, nachher: "abgelehnt", grund: befund.grund,
    details: { weg: weg || null, transaktion: clean(transaktionId) || null, rang: befund.rang } });
  return id;
}

/** La libération est CONSOMMÉE par le Beleg qu'elle laisse passer : une
 *  libération, un Beleg. */
function freigabeVerbrauchen(S, doppel, belegId, jetzt) {
  const f = doppel.freigabe;
  return [...ALS_LISTE(S.doppelFreigaben).filter((x) => x && x.id !== f.id),
    { ...f, verbrauchtVon: belegId, verbrauchtAm: jetzt }];
}

function doppelVersuchEntscheiden(S, versuchId, rolle, schreibRechte) {
  if (!darfDoppelbelegFreigeben(rolle, schreibRechte)) throw new Error(DOPPEL_RECHT_TEXT);
  const v = ALS_LISTE(S.doppelVersuche).find((x) => x && x.id === versuchId);
  if (!v) throw new Error("Abgewiesener Tankbeleg nicht gefunden");
  if (v.status !== "offen") throw new Error("Über diesen Tankbeleg ist bereits entschieden");
  return v;
}

/** LE KRAFTSTOFF-MANAGER LIBÈRE UN VRAI SECOND BELEG (motif obligatoire) :
 *  le prochain envoi de la même clef contre le même Beleg passe, une fois. */
async function doppelbelegFreigebenTor({ versuchId, grund, bearbeiter = "", rolle = null, schreibRechte = null } = {}) {
  const S = norm(await sGet(FUELREQ_KEY, null));
  const v = doppelVersuchEntscheiden(S, versuchId, rolle, schreibRechte);
  if (!clean(grund)) throw new Error("Grund für den zweiten Beleg fehlt");
  const jetzt = new Date().toISOString();
  const f = { id: uid(), schluessel: v.schluessel, transaktionId: v.transaktionId || null, gegenBelegId: v.gegenBelegId, rang: v.rang, grund: clean(grund),
    freigegebenVon: clean(bearbeiter) || rolle || null, freigegebenAm: jetzt, versuchId: v.id, verbrauchtVon: null, verbrauchtAm: null };
  await sSet(FUELREQ_KEY, { ...S, doppelFreigaben: [...ALS_LISTE(S.doppelFreigaben), f],
    doppelVersuche: ALS_LISTE(S.doppelVersuche).map((x) => (x && x.id === v.id
      ? { ...x, status: "freigegeben", freigabeId: f.id, entschiedenVon: f.freigegebenVon, entschiedenAm: jetzt } : x)) });
  await glockeZurueckziehen("ks-doppel:" + v.id);
  if (v.maId)
    await melde({ an: "ma:" + v.maId, typ: "tankbeleg_doppelt_freigegeben", prioritaet: "wichtig",
      titel: "Zweiter Tankbeleg freigegeben — bitte erneut senden",
      text: `Der Kraftstoff-Manager hat den zweiten Beleg freigegeben (${clean(grund)}).`, ziel: { tab: "antr" } });
  await logEreignis({ domaene: "kraftstoff", aktion: "doppelbeleg_freigegeben",
    ref: v.gegenBelegId, vorher: "abgelehnt", nachher: "freigegeben", grund: clean(grund),
    details: { weg: v.weg || null, transaktion: v.transaktionId || null, rang: v.rang } });
  return { freigabe: f };
}

/** … ou confirme le refus : c'était bien le même Beleg. C'est aussi le
 *  RETOUR d'une libération tant que le second Beleg n'est pas arrivé : la
 *  libération non consommée est retirée, la Sperre revient (motif obligatoire). */
async function doppelVersuchVerwerfenTor({ versuchId, grund, bearbeiter = "", rolle = null, schreibRechte = null } = {}) {
  const S = norm(await sGet(FUELREQ_KEY, null));
  if (!darfDoppelbelegFreigeben(rolle, schreibRechte)) throw new Error(DOPPEL_RECHT_TEXT);
  const v = ALS_LISTE(S.doppelVersuche).find((x) => x && x.id === versuchId);
  if (!v) throw new Error("Abgewiesener Tankbeleg nicht gefunden");
  const frei = v.status === "freigegeben" ? ALS_LISTE(S.doppelFreigaben).find((f) => f && f.id === v.freigabeId) || null : null;
  if (v.status === "freigegeben" && (!frei || frei.verbrauchtVon)) throw new Error("Der zweite Beleg ist schon eingegangen — die Freigabe ist verbraucht");
  if (v.status !== "offen" && !frei) throw new Error("Über diesen Tankbeleg ist bereits entschieden");
  if (!clean(grund)) throw new Error("Grund für das Verwerfen fehlt");
  const jetzt = new Date().toISOString();
  await sSet(FUELREQ_KEY, { ...S, doppelVersuche: ALS_LISTE(S.doppelVersuche).map((x) => (x && x.id === v.id
    ? { ...x, status: "verworfen", grund: clean(grund), entschiedenVon: clean(bearbeiter) || rolle || null, entschiedenAm: jetzt,
      ...(frei ? { zurueckgenommeneFreigabeId: frei.id } : {}) } : x)),
    ...(frei ? { doppelFreigaben: ALS_LISTE(S.doppelFreigaben).filter((f) => f && f.id !== frei.id) } : {}) });
  await glockeZurueckziehen("ks-doppel:" + v.id);
  if (v.maId)
    await melde({ an: "ma:" + v.maId, typ: "tankbeleg_doppelt_verworfen", prioritaet: "normal",
      titel: frei ? "Freigabe des zweiten Tankbelegs zurückgenommen" : "Tankbeleg bleibt als doppelt abgewiesen",
      text: `Der Kraftstoff-Manager bestätigt: derselbe Beleg (${clean(grund)}).`, ziel: { tab: "antr" } });
  await logEreignis({ domaene: "kraftstoff", aktion: "doppelbeleg_verworfen",
    ref: v.gegenBelegId, vorher: frei ? "freigegeben" : "abgelehnt", nachher: "verworfen", grund: clean(grund),
    details: { weg: v.weg || null, transaktion: v.transaktionId || null, rang: v.rang, ...(frei ? { freigabe: frei.id } : {}) } });
  return { versuch: { ...v, status: "verworfen", grund: clean(grund) } };
}

/** Ce que le Leitstand décide encore : les refus ouverts, et les libérations
 *  qui attendent leur second Beleg (elles se reprennent par « Verwerfen »). */
async function doppelVersucheLesen() {
  const S = norm(await fuelreqGeteilt(() => sGet(FUELREQ_KEY, null)));
  const wartend = (v) => v.status === "freigegeben"
    && ALS_LISTE(S.doppelFreigaben).some((f) => f && f.id === v.freigabeId && !f.verbrauchtVon);
  return ALS_LISTE(S.doppelVersuche).filter((v) => v && (v.status === "offen" || wartend(v)))
    .map((v) => ({ ...v, wartet: v.status !== "offen", gegen: S.belege.find((b) => b.id === v.gegenBelegId) || null }));
}
/** KS-11 (C5) : la cloche de la Prüfung sans correction. « ein » seulement ; une lecture tombée = AUS. */
export const PRUEF_GLOCKE_SCHALTER = "kraftstoff:pruefung_glocke_immer";
export function pruefGlockeImmerAn(karte = null) { try { return (karte || readFromKarte())[PRUEF_GLOCKE_SCHALTER] === "ein"; } catch { return false; } }
/** KS-10 (C5, verdict M5) : lohnabzugVorschlagen exige le droit de décision Kraftstoff seulement si read_from["kraftstoff:lohnabzug_recht_streng"] = "ein" (STANDARD AUS = le contrôle d'aujourd'hui). */
export const LOHNABZUG_RECHT_SCHALTER = "kraftstoff:lohnabzug_recht_streng";
export const KS_ANFRAGE_GLOCKE_WEG_SCHALTER = "kraftstoff:anfrage_glocke_weg_1121"; export function ksAnfrageGlockeWegAn() { try { return readFromKarte()[KS_ANFRAGE_GLOCKE_WEG_SCHALTER] === "an"; } catch { return false; } } function ksAnfrageGlockeWeg(anfrageId) { if (anfrageId && ksAnfrageGlockeWegAn()) void glockeZurueckziehen("ks-anfrage:" + anfrageId); } export function lohnabzugRechtStrengAn(karte = null) { try { return (karte || readFromKarte())[LOHNABZUG_RECHT_SCHALTER] === "ein"; } catch { return false; } }
import "./schreibZeile.js";   // K1-UMZUG-U5 (31.10.2026) : fuelreq / tankbelegzuordnung / fuelwk schreiben je Zeile (Schalter schreib_zeile.<d>, Standard AUS) — en fin de fichier : les lignes citées restent

/** KA-<n> : le numéro lisible d'une demande, servi par le serveur (migration 250900, RPC kraftstoff_anfrage_nummern_lesen).
 *  Lecture seule, jamais d'écriture ; en mode démo / monde palette AUCUN appel serveur ; une demande sans numéro n'est pas dans le résultat. */
export async function anfrageNummernLesen(ids) {
  const liste = [...new Set((Array.isArray(ids) ? ids : []).filter((x) => typeof x === "string" && x))];
  if (!liste.length || DEMO) return {};
  try {
    const supabase = await sb();
    const { data, error } = await supabase.rpc("kraftstoff_anfrage_nummern_lesen", { p_ids: liste });
    if (error || !Array.isArray(data)) return {};
    const out = {}; for (const r of data) if (r && r.anfrage_id && r.nummer) out[r.anfrage_id] = r.nummer;
    return out;
  } catch { return {}; }
}

// ============================================================
//  WORTLAUT 523 ① (M2.reste-non-fait, 12.11.2026) — LE DOSSIER KRAFTSTOFF
//  PAR MITARBEITER : chaque semaine passée est FIGÉE (wochenArchiv.js), la
//  semaine en cours vit. Même magasin (state:fuelreq, champ `wochenArchiv`,
//  un tableau), même file sérialisée (la façade passe par seriellesRepository),
//  même porte de droit que le livre de la semaine. Une semaine archivée ne
//  s'écrase JAMAIS (le refus le dit). Interrupteur AUS
//  read_from["kraftstoff:wochen_archiv"] = "an" ; éteint, la porte refuse.
//  Fiche : docs/schalter/kraftstoff-wochen-archiv.md. Code en FIN de fichier :
//  ce fichier est cité par numéro de ligne.
// ============================================================
async function wochenArchivLesen() {
  const S = norm(await fuelreqGeteilt(() => sGet(FUELREQ_KEY, null)));
  return archivAusMagazin(S);
}

async function wocheArchivierenTor({ week, woche, heuteIso, akteur = null, akteurId = null, rolle = null, schreibRechte = null,
  an = wochenArchivAn(readFromKarte()) } = {}) {
  const rf = entscheidungsRechtFehler(rolle, schreibRechte);
  if (rf) throw new Error("Kein Schreibrecht „Kraftstoff“ — die Woche wurde nicht archiviert");
  const S = norm(await sGet(FUELREQ_KEY, null));
  const archiv = archivAusMagazin(S);
  // IDEMPOTENCE (36, M2 21:18Z) : sous AN, la semaine déjà archivée est RENDUE telle quelle (relue au magasin), sans
  // second ajout ni seconde ligne de Verlauf ; AUS, rien ne change (archivierenFehler refuse d'abord).
  const schon = an && week && archiv.find((e) => e && e.weekTag === week.tag);
  if (schon) return archiv.filter((e) => e && e.weekTag === week.tag);
  const f = archivierenFehler({ an, week, woche, heuteIso, archiv });
  if (f) throw new Error(f);
  const neu = archivEintraege(woche, { week, von: akteur, vonId: akteurId, am: new Date().toISOString() });
  await sSet(FUELREQ_KEY, { ...S, wochenArchiv: [...archiv, ...neu] });
  try { await logEreignis({ domaene: "kraftstoff", aktion: "woche_archiviert",
    ref: `kraftstoff:woche:${week.tag}`, vorher: null, nachher: `${neu.filter((e) => !e.leer).length} Mitarbeiter`,
    details: { weekTag: week.tag, akteur: clean(akteur) || null } }); } catch (err) { console.warn("[kraftstoff] Verlauf", err); } // best-effort
  return neu;
}
// FAUTE-KRAFTSTOFF-02 (audit ba-01, 12.11.2026) — interrupteur, AUS par défaut : sous « an », belegEinreichen refuse la transaction d'un autre Mitarbeiter.
export const BELEG_NUR_EIGENE_SCHALTER = "kraftstoff:beleg_nur_eigene"; export const BELEG_NUR_EIGENE_TEXT = "Diese Tankzahlung gehört zu einer anderen Anfrage — den Tankbeleg nur für die eigene Anfrage hochladen.";
export function belegNurEigeneAn(karte) { return !!karte && typeof karte === "object" && karte[BELEG_NUR_EIGENE_SCHALTER] === "an"; } export const RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER = "kraftstoff:rueckzahlung_nur_genehmigt"; export const RUECKZAHLUNG_NUR_GENEHMIGT_TEXT = "Rückzahlung nur für eine genehmigte Anfrage"; export function rueckzahlungNurGenehmigtAn(karte) { return !!karte && typeof karte === "object" && karte[RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER] === "an"; }   // D4 rueckzahlung-garde (train 39) : AUS par défaut

// HOTFIX TANK (C) 13.11 — le Mitarbeiter corrige SA demande tant qu'elle est offen (eingereicht, sans bearbeiter,
// sans ablehnungsgrund, pas retirée). Seuls les champs de saisie bougent (anfrageKorrektur.js#KORRIGIERBARE_FELDER) ;
// les portes d'aujourd'hui sont rejouées sur la fassung corrigée (Schicht/Baustellen, TÜV, période). Le serveur juge
// la même chose sur l'ANCIENNE valeur (règle MA state:fuelreq, migration hotfix_tank_anfrage_korrektur).
async function anfrageKorrigierenRoh({ anfrageId, maId, eingabe = {}, akteur = null, karte = null } = {}) {
  if (!korrekturAn(karte)) throw new Error(KORREKTUR_AUS_TEXT);
  const S = norm(await sGet(FUELREQ_KEY, null));
  const alt = S.anfragen.find((x) => x && x.id === anfrageId);
  if (!alt || !clean(maId) || alt.maId !== maId) throw new Error("Anfrage nicht gefunden");
  if (!korrigierbar(alt)) throw new Error(KORREKTUR_ZU_SPAET_TEXT);
  const { neu, geaendert } = korrekturAnwenden(alt, eingabe);
  if (!geaendert.length) return alt;
  if (neu.betragVorschlag != null) neu.betragVorschlag = rund2(neu.betragVorschlag);
  const motivF = motivFehler(neu); if (motivF) throw new Error(motivF);
  await torPruefen(neu);
  if (schichtBelegtDurch(S.anfragen, neu)) throw new Error(SCHICHT_BELEGT_TEXT);
  await tuevTor(neu);
  { const fahrtFehler = fahrtenEinreichenFehler(neu); if (fahrtFehler) throw new Error(fahrtFehler); }
  await sSet(FUELREQ_KEY, { ...S, anfragen: S.anfragen.map((x) => (x.id === alt.id ? neu : x)) });
  await logEreignis({ domaene: "kraftstoff", aktion: "anfrage_ma_korrigiert", akteur: clean(akteur) || clean(alt.name) || "Mitarbeiter",
    ref: alt.id, vorher: alt.betragVorschlag == null ? null : euro(alt.betragVorschlag),
    nachher: neu.betragVorschlag == null ? null : euro(neu.betragVorschlag), grund: clean(neu.grund) || null,
    details: { felder: geaendert, korrektur: neu.korrektur.anzahl, schicht: neu.schichtId || null } });
  await melde({ an: "dispo:kraftstoff", typ: "kraftstoff_anfrage", prioritaet: "info", id: "ks-anfrage:" + alt.id,
    titel: "Kraftstoff-Anfrage korrigiert", text: `${clean(alt.name) || "Mitarbeiter"} — ${neu.betragVorschlag != null ? euro(neu.betragVorschlag) : "Betrag offen"}`,
    ziel: { view: "fuel" } });
  return neu;
}
/** HOTFIX TANK (C) : la correction, dans la MÊME file que state:fuelreq (comme kraftstoffRepository), à la fin du fichier pour ne décaler aucune ligne citée. */
export const kraftstoffKorrektur = seriellesRepository(FUELREQ_KEY, { anfrageKorrigieren: anfrageKorrigierenRoh }, { versuche: 2, wache: torWache("kraftstoff") });
/** KS-04 (C5, train 41) — L'EXCEPTION DU TANKMANAGER (source t10-tank-rueckzahlung @20e016a407), à la fin du fichier
 *  pour ne décaler aucune ligne citée, dans la MÊME file que state:fuelreq. INTERRUPTEUR kraftstoff:rueckzahlung_ausnahme,
 *  STANDARD AUS : la porte refuse avant toute lecture. Le retour existe depuis le 02.12 : « Ausnahme zurücknehmen » (ausnahmeZuruecknehmen.js).
 *  La troisième sortie de la créance : posée SUR elle (status « ausnahme »), une créance ouverte est REPRISE, pas doublée ;
 *  motif Pflicht ; même serrure de rôle et même verrou de mois que réclamer et solder ; cloche aux témoins et à l'homme
 *  (sur l'id de la créance : elle REMPLACE l'avis kritisch « zurückzahlen ») ; Verlauf par changement. */
async function rueckzahlungAusnahmeGewaehrenRoh({ anfrageId, grund, forderungGrund = null, bearbeiter, rolle = null, schreibRechte = null, fahrten = null } = {}) {
  if (!ausnahmeAn()) throw new Error(AUSNAHME_AUS_TEXT);
  const rfAG = entscheidungsRechtFehler(rolle, schreibRechte); if (rfAG) throw new Error(rfAG);
  const gfAG = ausnahmeGrundFehler(grund); if (gfAG) throw new Error(gfAG);
  const S = norm(await sGet(FUELREQ_KEY, null));
  const aAG = (S.anfragen || []).find((x) => x.id === anfrageId) || null;   // sans l'Anfrage, pas de mois : on refuse
  if (!aAG) throw new Error("Anfrage nicht gefunden"); const txAG = S.transaktionen.find((t) => t.anfrageId === anfrageId), belegAG = txAG && S.belege.find((b) => b.transaktionId === txAG.id && !b.geloescht);
  await monatsTor(monatDerAnfrage(aAG));
  const basis = ausnahmeBasis(S.rueckzahlungen, anfrageId); if (ausnahmeNachAbschluss(S.rueckzahlungen, anfrageId)) throw new Error(AUSNAHME_ERLEDIGT_TEXT);   // KS-04 correctif : pas de second terminal
  const teilAG = !basis && teilAn() && Array.isArray(fahrten) ? teilForderung(aAG, belegAG || null, fahrten) : null; const neu = ausnahmeEintrag({ basis, anfrageId, maId: aAG.maId || null, maName: aAG.name || aAG.maName || aAG.maId || null,
    betrag: teilAG ? teilAG.betrag : rueckforderungBetrag(aAG, belegAG), forderungGrund, grund, wer: bearbeiter || null }); if (teilAG) Object.assign(neu, teilFelder(teilAG));
  if (!(neu.betrag > 0)) throw new Error(belegAG ? AUSNAHME_NICHTS_OFFEN_TEXT : "Betrag fehlt");   // 24.12.2026 : nur der Rest — die Beleg-Differenz steht schon am Konto (wie rueckzahlungsFaelle)
  await sSet(FUELREQ_KEY, { ...S, rueckzahlungen: ausnahmeSetzen(S.rueckzahlungen, neu, basis) });
  for (const drolle of ausnahmeGlockenZeugen()) {   // un id par destinataire : une cloche partagée se marquerait lue chez les autres   // M9 02.12 : + Einsatzleitung (témoin, sans cible d'écran)
    await melde({ an: "dispo:" + drolle, typ: "kraftstoff_rueckzahlung_ausnahme", prioritaet: "wichtig", id: "ks-ausnahme:" + anfrageId + ":" + drolle,
      titel: "Tank-Rückzahlung: Ausnahme genehmigt", text: `${neu.maName || neu.maId} · ${euro(neu.betrag.toFixed(2))} — ${neu.ausnahmeGrund}`, ziel: ausnahmeGlockeZiel(drolle) });
  }
  if (neu.maId) await melde({ an: "ma:" + neu.maId, typ: "kraftstoff_rueckzahlung", prioritaet: "normal", id: "ks-rueckzahlung:" + anfrageId,
    titel: "Keine Rückzahlung nötig", text: `${euro(neu.betrag.toFixed(2))} — ${neu.ausnahmeGrund}. Der Kraftstoff-Manager hat eine Ausnahme genehmigt.`,
    ziel: { tab: "antr", bereich: "kraftstoff" } });
  await logEreignis({ domaene: "kraftstoff", aktion: "rueckzahlung_ausnahme_gewaehrt", ref: neu.id, vorher: (basis && basis.status) || null, nachher: AUSNAHME_STATUS,
    grund: neu.ausnahmeGrund, details: { mitarbeiter: neu.maName || neu.maId, betrag: euro(neu.betrag), anfrage: neu.anfrageId || null, forderung: neu.grund, wer: neu.ausnahmeWer } });
  return neu;
}
export const kraftstoffAusnahme = seriellesRepository(FUELREQ_KEY, { rueckzahlungAusnahmeGewaehren: rueckzahlungAusnahmeGewaehrenRoh, rueckzahlungAusnahmeZuruecknehmen: (args) => ausnahmeZuruecknehmenRoh(args, { KEY: FUELREQ_KEY, sGet, sSet, norm, monatsTor, monatDerAnfrage, entscheidungsRechtFehler, melde, logEreignis }) }, { versuche: 2, wache: torWache("kraftstoff") }); /** 24.12.2026 : « Zu viel abgezogen: zurückzahlen » (abzugZuViel1224.js, lohn:abzug_erstattung_1224, AUS) */ export const kraftstoffErstattung = seriellesRepository(FUELREQ_KEY, { async zuViel() { return zuVielListe(await fuelreqSicht()); }, abzugErstatten: (args) => abzugErstattenRoh(args, { KEY: FUELREQ_KEY, sGet, sSet, norm, uid, monatsTor, melde, logEreignis, rechtFehler: lohnRevisionRechtFehler, freigabeSperre: lohnzeileNeuSperre, ersterOffenerMonat: ersterOffenerLohnMonat, glockeWeg: glockeZurueckziehen, monatHeute: () => String(berlinTag(new Date().toISOString())).slice(0, 7) }) }, { versuche: 2, nurLesen: ["zuViel"], wache: torWache("lohn_abzuege", { ohneWache: ["zuViel"] }) });   // M9 02.12 : le retour de l'exception (ausnahmeZuruecknehmen.js)
// ============================================================
//  M9 (01.12.2026) — HOTFIX « kraftstoff-mehrere-belege » : LES TEILBELEGE (clé read_from["kraftstoff:mehrere_belege_1201"],
//  AUS = aucun Teil NEUF ; le serveur refuse aussi, migrations 20261201005000 / 005010). En fin de fichier (avant la porte
//  stellvertretend, qui doit rester la dernière) pour ne décaler aucune ligne citée ; les portes sont posées sur `kv` ici et
//  exposées par la façade (l. « Beleg ablehnen »). Modèle et règles : mehrereBelege.js.
//  SUITE REVUE M3 (01.12) : l'argent suit le Beleg unique d'aujourd'hui À CHAQUE GESTE — belegBetrag = Σ de ce qui compte,
//  l'écart min(Σ − libéré, 0) rebooké à chaque dépôt / Prüfung / Ablehnung (helper `teileBuchen`) ; un Teil décidé se
//  corrige tant que le Beleg est « eingereicht » (après « Prüfung wieder öffnen » comme aujourd'hui) ; Ablehnung du Beleg
//  entier, Teilannahme 1128 et ersetzen / entfernen stellvertretend restent possibles ; clé remise AUS : les Teile déjà là
//  restent décidables, aucun Teil neuf ; mode tables (v2:write_to) : aucune porte des Teile n'écrit ; UNE écriture par geste.
// ============================================================
import { mehrereBelegeAn, hatTeile, teilNeu, belegAusTeilen, summeGeprueft, summeGezaehlt, freigegebenVon, teilWartet, automatischAbschliessbar, abschliessbar, teileUmbuchung, teilEntscheidbar, ABSCHLUSS_OFFEN_TEXT, ANFRAGE_ZU_TEXT, UEBERZOGEN_TEXT, TEILE_SPERRE_TEXT } from "./mehrereBelege.js";
const TEILE_ABSCHLUSS = Symbol("teileAbschluss");   // M9 (01.12) kraftstoff-mehrere-belege (hier : la seule entrée de belegPruefen sur un Beleg à Teile)
const TEILE_S = Symbol("teileZustand");   // M9 (01.12) kraftstoff-mehrere-belege (hier : l'état déjà calculé, pour UNE seule écriture)
const MEHRERE_AUS_TEXT = "Mehrere Tankbelege je Anfrage sind nicht eingeschaltet";
const TABELLEN_TEXT = "Teilbelege sind im Tabellen-Modus (v2:write_to = tables) nicht verfügbar";

/** La clé AN et pas le mode tables (le miroir des tables ne connaît pas les Teile : rien ne s'y écrit). */
function mehrereAktiv() { return mehrereBelegeAn() && !dualSchreiben(); }
function teileTor() { if (dualSchreiben()) throw new Error(TABELLEN_TEXT); }

/** L'écart porté au compte suit le nouveau Beleg (même règle qu'un Beleg unique : dépôt, Nachreichen, Prüfung). */
function teileBuchen(S, alt, neu, { tx, maId, jetzt, notiz }) {
  const { verbuchtDifferenz, delta } = teileUmbuchung(alt, neu, { gesperrt: !!vorschussAbgeschlossen(S, tx) });
  const beleg = { ...neu, verbuchtDifferenz };
  const bewegungen = delta !== 0 && maId
    ? [...S.bewegungen, { id: uid(), maId, betrag: delta, grund: "korrektur", refId: alt.id, notiz, createdAt: jetzt }]
    : S.bewegungen;
  return { beleg, bewegungen, delta };
}

/** « Beleg nachreichen » sur un Beleg à Teile : un Teilbeleg de plus (clé AN), sinon un refus clair. */
async function teilStattNachreichen({ transaktionId, dateiId, dateiIds, belegBetrag, ocrBetrag, ocrTickets, ocrNichtGelesen, clientRequestId }, akteur) {
  if (!mehrereBelegeAn()) throw new Error(MEHRERE_AUS_TEXT + " — kein weiterer Tankbeleg");
  return kv.belegTeilHinzufuegen({ transaktionId, dateiId, dateiIds, betrag: belegBetrag, ocrBetrag, ocrTickets, ocrNichtGelesen, clientRequestId, akteur });
}

function teilKontext(S, belegId, teilId) {
  const b = S.belege.find((x) => x.id === belegId);
  if (!b) throw new Error("Tankbeleg nicht gefunden");
  if (!hatTeile(b)) throw new Error("Dieser Tankbeleg hat keine Teilbelege");
  if (b.status !== "eingereicht") throw new Error("Tankbeleg nicht prüfbar (Status " + b.status + ")");
  const t = b.teile.find((x) => x && x.id === teilId);
  if (!t) throw new Error("Teilbeleg nicht gefunden");
  const tx = S.transaktionen.find((x) => x.id === b.transaktionId) || null;
  const a = tx ? S.anfragen.find((x) => x.id === tx.anfrageId) || null : null;
  if (!a) throw new Error("Anfrage zum Tankbeleg nicht gefunden");
  return { b, t, tx, a, maId: (tx && tx.maId) || a.maId || null };
}

/** Un Teil déjà décidé qu'on redécide garde la trace de la décision d'avant. */
function teilNeuEntschieden(t, patch, { jetzt, bearbeiter }) {
  const vorher = t.status === "eingereicht" ? null : { status: t.status, betragGeprueft: t.betragGeprueft == null ? null : t.betragGeprueft,
    geprueftAm: t.geprueftAm || null, geprueftVon: t.geprueftVon || null, ...(t.ablehnung ? { ablehnung: t.ablehnung } : {}), geaendertAm: jetzt, geaendertVon: bearbeiter || null };
  const n = { ...t, ...patch, ...(vorher ? { entscheidungen: [...(Array.isArray(t.entscheidungen) ? t.entscheidungen : []), vorher] } : {}) };
  if (patch.status !== "abgelehnt") delete n.ablehnung;
  return n;
}

/** Écrit le Beleg à Teile neu (et son compte) en UNE écriture ; s'il est couvert et que plus rien n'attend, la clôture
 *  (la Prüfung existante, sur l'état déjà calculé) part dans la MÊME écriture. */
async function teileSchreiben(S, b, teile, ctx, { bearbeiter, rolle, schreibRechte, notiz }) {
  const roh = belegAusTeilen(b, teile);
  const g = teileBuchen(S, b, roh, { tx: ctx.tx, maId: ctx.maId, jetzt: ctx.jetzt, notiz });
  const S1 = { ...S, belege: S.belege.map((x) => (x.id === b.id ? g.beleg : x)), bewegungen: g.bewegungen };
  if (automatischAbschliessbar(g.beleg)) {
    const abschluss = await kv.belegPruefen({ belegId: b.id, betragFinal: summeGeprueft(g.beleg), bearbeiter, rolle, schreibRechte, [TEILE_ABSCHLUSS]: true, [TEILE_S]: S1 }); await zuVielMelden(ctx.maId, g.delta);
    return { beleg: g.beleg, delta: g.delta, abschluss: { ...abschluss, automatisch: true } };
  }
  await sSet(FUELREQ_KEY, S1); await zuVielMelden(ctx.maId, g.delta);
  return { beleg: g.beleg, delta: g.delta, abschluss: null };
}

/** Wortlaut 477 ③ (M13, 04.12, décision M3) : la clé STABLE des cloches « Tankbeleg-Konto angepasst » — le Beleg et le
 *  montant annoncé, en cents. Même Beleg, même montant = la même cloche (une réémission la remplace, notifications/
 *  repository.js#sende) ; un autre montant = une cloche nouvelle. Sans Beleg : pas de clé inventée (l'id aléatoire reste). */
export function kontoGlockeId(belegId, betrag) {
  const ct = Math.round(Number(betrag) * 100);
  return belegId && Number.isFinite(ct) ? `tankbeleg-konto:${belegId}:${ct}` : undefined;
}
async function kontoGlocke(maId, delta, summe, belegId) {
  if (delta !== 0 && maId)
    await melde({ id: kontoGlockeId(belegId, summe), an: "ma:" + maId, typ: "tankbeleg_korrektur", prioritaet: "info", titel: "Tankbeleg-Konto angepasst",
      text: `Tankbelege jetzt ${euro(summe)} — Konto um ${euro(delta)} angepasst.`, ziel: { tab: "antr" } });
}

/** Le Beleg à Teile refusé EN ENTIER (« Beleg ablehnen ») : ses Teile partent avec le reste dans l'entrée du refus. */
function teileInAblehnung(r, b) {
  if (!hatTeile(b)) return r;
  r.eintrag.teile = b.teile;   // l'entrée est déjà dans r.beleg.ablehnungen (même objet)
  const beleg = { ...r.beleg };
  delete beleg.teile;
  return { ...r, beleg, S: { ...r.S, belege: r.S.belege.map((x) => (x === r.beleg ? beleg : x)) } };
}

/** « ersetzen » / « entfernen » stellvertretend d'un Beleg à Teile : les Teile d'avant partent dans `ersetzteTeile` ;
 *  « ersetzen » laisse UN Teil (la pièce neuve, au montant du Beleg remplacé), « entfernen » aucun. */
function teileNachErsetzen(Salt, Sneu, transaktionId, { dateiId = null, sha256 = null, marke = null } = {}) {
  const alt = ((Salt && Salt.belege) || []).find((b) => b && b.transaktionId === transaktionId);
  if (!hatTeile(alt)) return Sneu;
  const jetzt = new Date().toISOString();
  return { ...Sneu, belege: (Sneu.belege || []).map((nb) => {
    if (!nb || nb.transaktionId !== transaktionId) return nb;
    const archiv = { ...nb, ersetzteTeile: [...(Array.isArray(alt.ersetzteTeile) ? alt.ersetzteTeile : []), ...alt.teile] };
    if (nb.status === "fehlt" || !dateiId) { delete archiv.teile; return archiv; }
    const teil = teilNeu({ id: uid(), dateien: [dateiId], dateienSha256: [sha256].filter(Boolean), betrag: +nb.belegBetrag || 0, stellvertretend: marke, basis: belegBasis(nb), vorher: 0, jetzt });
    const neu = belegAusTeilen(archiv, [nb.status === "geprueft" ? { ...teil, status: "geprueft", betragGeprueft: teil.betrag, geprueftAm: jetzt } : teil]);
    return { ...neu, ocrBetrag: nb.ocrBetrag == null ? null : nb.ocrBetrag, ocrStatus: nb.ocrStatus == null ? null : nb.ocrStatus, ocrTickets: Array.isArray(nb.ocrTickets) ? nb.ocrTickets : [] };
  }) };
}

/** Teilannahme 1128 sur un Beleg à Teile : par Teil. Les Teile dont TOUTES les pièces sont acceptées sont geprüft (un seul :
 *  au montant accepté ; plusieurs : à leur saisie, dont la somme doit être le montant accepté), ceux dont aucune pièce ne
 *  l'est sont abgelehnt avec le motif ; le reste non couvert reste OUVERT (le Mitarbeiter dépose un Teil de plus), le
 *  Beleg se clôt de lui-même s'il est couvert. Une écriture, aucune ligne au protocole serveur (Teile : KV seul). */
async function teilannahmeMitTeilen(S, b, { angenommen, betrag, grund, kommentar, bearbeiter, rolle, schreibRechte, tx, a, maId }) {
  teileTor();
  const ang = new Set(angenommen || []);
  const an = [], ab = [];
  for (const t of b.teile) {
    const d = t.dateien || [];
    const n = d.filter((x) => ang.has(x)).length;
    if (n === d.length && n > 0) an.push(t); else if (n === 0) ab.push(t);
    else throw new Error("Teilannahme bei Teilbelegen: die Dateien eines Teilbelegs nur zusammen annehmen oder ablehnen");
  }
  if (!an.length || !ab.length) throw new Error("Angenommene Dateien: mindestens eine, nicht alle, nur Dateien dieses Belegs");
  const sumAn = rund2(an.reduce((s, t) => s + (+t.betrag || 0), 0));
  if (an.length > 1 && Math.abs(sumAn - rund2((zahlAusDe(betrag) ?? NaN))) > 0.005)
    throw new Error("Bei mehreren angenommenen Teilbelegen den Betrag je Teilbeleg prüfen");
  const jetzt = new Date().toISOString();
  const anIds = new Set(an.map((t) => t.id));
  const teile = b.teile.map((t) => (anIds.has(t.id)
    ? teilNeuEntschieden(t, { status: "geprueft", betragGeprueft: an.length === 1 ? rund2((zahlAusDe(betrag) ?? NaN)) : rund2(+t.betrag || 0), geprueftAm: jetzt, geprueftVon: bearbeiter || null }, { jetzt, bearbeiter })
    : teilNeuEntschieden(t, { status: "abgelehnt", betragGeprueft: null, ablehnung: { grund, kommentar: kommentarSatz(kommentar), am: jetzt, von: bearbeiter || null, teilannahme: true } }, { jetzt, bearbeiter })));
  const r = await teileSchreiben(S, b, teile, { tx, maId, jetzt }, { bearbeiter, rolle, schreibRechte, notiz: `Teilannahme (${grund})` });
  if (glockeErledigtRaeumtAn()) { try { await notificationsRepository.zurueckziehenAlle(["tankbeleg-eingereicht:" + b.id, "tankbeleg-ergaenzt:" + b.id]); } catch (e) { console.warn("[kraftstoff] Prüf-Glocken zurückziehen", e); } }
  if (maId) await melde({ id: "tankbeleg-teilannahme:" + b.id + ":" + jetzt, an: "ma:" + maId, typ: "tankbeleg_abgelehnt", prioritaet: "wichtig",
    titel: "Tankbeleg teilweise angenommen", text: teilMeldungText(grund), ziel: { tab: "antr", bereich: "kraftstoff" } });
  await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_teilannahme", akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: b.id,
    vorher: "eingereicht", nachher: r.abschluss ? "geprueft" : "eingereicht", grund: grund + " — " + kommentarSatz(kommentar),
    details: { teilbelege: true, angenommen: an.length, abgelehnt: ab.length, betrag: euro(r.beleg.belegBetrag), kontoKorrektur: r.delta ? euro(r.delta) : null, mitarbeiter: (a && (a.name || a.maId)) || null } });
  return { belegId: b.id, beleg: r.beleg, korrektur: r.delta, rest: Math.max(rund2(freigegebenVon(r.beleg) - summeGezaehlt(r.beleg)), 0), anfrageId: a ? a.id : null, abschluss: r.abschluss };
}

Object.assign(kv, {
  /** Le Mitarbeiter (ou le manager stellvertretend) dépose UN ticket de plus sur le Beleg de SA transaction, tant que
   *  l'Anfrage n'est pas abgeschlossen. Jamais refusé pour un dépassement : `ueberzogen` + l'avertissement. Mêmes gardes
   *  que belegEinreichen (fichier obligatoire, nurEigene, monatsTor, doppelTor, rejeu par clientRequestId). L'argent suit
   *  comme un Nachreichen d'aujourd'hui (belegBetrag += saisie, l'écart rebooké). */
  async belegTeilHinzufuegen({ maId = null, transaktionId, dateiId, dateiIds = [], betrag, ocrBetrag = null, ocrTickets = [], ocrNichtGelesen = [],
    kmStand = null, tankstelle = "", clientRequestId = null, nurEigene = null, stellvertretend = null, akteur = null }) {
    if (!mehrereBelegeAn()) throw new Error(MEHRERE_AUS_TEXT);
    teileTor();
    const dateien = [dateiId, ...(Array.isArray(dateiIds) ? dateiIds : [])].filter((x) => clean(x));
    if (!dateien.length) throw new Error(BELEG_OHNE_DATEI_TEXT);
    if (betrag == null || betrag === "" || !Number.isFinite(+betrag)) throw new Error("Betrag angeben");
    if (+betrag < 0) throw new Error("Betrag ist negativ");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const tx = S.transaktionen.find((t) => t.id === transaktionId);
    if (!tx) throw new Error("Transaktion nicht gefunden");
    const a = S.anfragen.find((x) => x.id === tx.anfrageId) || null;
    const eigner = tx.maId || (a && a.maId) || null;
    if (nurEigene === true || (nurEigene == null && belegNurEigeneAn(readFromKarte()))) { if (clean(maId) && eigner && clean(maId) !== clean(eigner)) throw new Error(BELEG_NUR_EIGENE_TEXT); }
    maId = eigner || maId;
    const alt = S.belege.find((b) => b.transaktionId === transaktionId && !b.geloescht);
    if (!alt || alt.status === "fehlt") throw new Error("Noch kein Tankbeleg eingereicht — bitte zuerst den Beleg senden");
    const schon = clean(clientRequestId) ? (alt.teile || []).find((t) => t && t.clientRequestId === clean(clientRequestId)) : null;
    if (schon) return { beleg: alt, teil: schon, ueberzogen: !!schon.ueberzogen, schon: true, korrektur: 0 };   // le même envoi rejoué (double clic, file hors ligne)
    if (!hatTeile(alt)) throw new Error("Dieser Tankbeleg wurde ohne Teilbelege eingereicht — bitte „Beleg nachreichen“");
    if (alt.status !== "eingereicht" || (a && a.status === "abgeschlossen")) throw new Error(ANFRAGE_ZU_TEXT);
    await monatsTor(a ? monatDerAnfrage(a) : monatAus(tx.createdAt));
    const jetzt = new Date().toISOString();
    const dateienSha256 = await belegShasLesen(dateien);
    const doppel = await doppelTor(S, { id: null, dateiId: dateien[0], dateien, dateienSha256, ocrTickets, kmStand, belegBetrag: betrag, createdAt: jetzt },
      { transaktionId, maId, akteur: akteur || "", weg: "teilbeleg" });
    const teil = teilNeu({ id: uid(), dateien, dateienSha256, betrag, ocrBetrag, ocrTickets, ocrNichtGelesen, clientRequestId: clean(clientRequestId) || null,
      kmStand, tankstelle: clean(tankstelle) || erstStation(ocrTickets), stellvertretend, basis: freigegebenVon(alt), vorher: summeGezaehlt(alt), jetzt });
    const roh = belegAusTeilen(alt, [...alt.teile, teil]);
    roh.ocrNichtGelesen = [...(Array.isArray(alt.ocrNichtGelesen) ? alt.ocrNichtGelesen : []), ...teil.ocrNichtGelesen];
    const g = teileBuchen(S, alt, roh, { tx, maId, jetzt, notiz: `Beleg nachgereicht: ${euro(roh.belegBetrag)}` });   // la Gutschrift d'un Nachreichen (garde L-D3)
    await sSet(FUELREQ_KEY, { ...S, belege: S.belege.map((b) => (b.id === alt.id ? g.beleg : b)), bewegungen: g.bewegungen,
      ...(doppel.freigabe ? { doppelFreigaben: freigabeVerbrauchen(S, doppel, alt.id, jetzt) } : {}) });
    await melde({ ...glockeIdWennAn("tankbeleg-teil:" + teil.id), an: "dispo:kraftstoff", typ: "tankbeleg_eingereicht", prioritaet: teil.ueberzogen ? "wichtig" : "info",
      titel: "Weiterer Tankbeleg eingereicht — bitte prüfen",
      text: `Teilbeleg ${euro(teil.betrag)} (freigegeben ${euro(freigegebenVon(alt))})` + (teil.ueberzogen ? ` — ${UEBERZOGEN_TEXT}` : "") + ".",
      ziel: { view: "fuel" } });
    await kontoGlocke(maId, g.delta, g.beleg.belegBetrag, g.beleg.id); await zuVielMelden(maId, g.delta);
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_teil_eingereicht", akteur: akteur || "Mitarbeiter", ref: alt.id,
      dateien: teil.dateien, details: { mitarbeiter: maId || null, teil: g.beleg.teile.length, betrag: euro(teil.betrag),
        ocrVorschlag: teil.ocrBetrag == null ? null : euro(teil.ocrBetrag), ueberzogen: teil.ueberzogen || null, kontoKorrektur: g.delta ? euro(g.delta) : null } });
    return { beleg: g.beleg, teil, ueberzogen: teil.ueberzogen, korrektur: g.delta };
  },

  /** Le manager prüft (ou corrige) UN Teil (droit de la Prüfung) : son montant devient celui qui compte, l'écart du Beleg
   *  est rebooké comme une Prüfung d'aujourd'hui. Couvert et plus rien en attente : la clôture suit, dans la même écriture.
   *  Sans clé : un Teil déjà posé reste décidable (le Beleg n'est jamais gelé). */
  async belegTeilPruefen({ belegId, teilId, betragFinal = null, ocrUebernommen = false, bearbeiter = null, rolle = null, schreibRechte = null }) {
    teileTor();
    const rf = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    if (betragFinal != null && betragFinal !== "" && !Number.isFinite(+betragFinal)) throw new Error("Betrag ist keine Zahl");
    if (betragFinal != null && betragFinal !== "" && +betragFinal < 0) throw new Error("Betrag ist negativ");
    const S = norm(await sGet(FUELREQ_KEY, null));
    const { b, t, tx, a, maId } = teilKontext(S, belegId, teilId);
    if (!teilEntscheidbar(b, t)) throw new Error("Teilbeleg nicht entscheidbar");
    if (t.betrag === undefined) throw new Error(PRUEFUNG_BETRAG_VERDECKT_TEXT);
    if (ocrUebernommen && t.ocrBetrag == null) throw new Error("Kein OCR-Betrag vorhanden — Übernahme nicht möglich");
    await monatsTor(monatDerAnfrage(a));
    const final = ocrUebernommen ? rund2(t.ocrBetrag) : (betragFinal != null && betragFinal !== "" ? rund2(+betragFinal) : rund2(+t.betrag || 0));
    const jetzt = new Date().toISOString();
    const teile = b.teile.map((x) => (x.id === teilId ? teilNeuEntschieden(x, { status: "geprueft", betragGeprueft: final, geprueftAm: jetzt, geprueftVon: bearbeiter || null,
      ocrStatus: x.ocrBetrag == null ? null : (ocrUebernommen ? "uebernommen" : "korrigiert") }, { jetzt, bearbeiter }) : x));
    const r = await teileSchreiben(S, b, teile, { tx, maId, jetzt }, { bearbeiter, rolle, schreibRechte, notiz: `Teilbeleg geprüft: Belege ${euro(summeGezaehlt({ ...b, teile }))}` });
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_teil_geprueft", akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: belegId,
      vorher: t.status, nachher: "geprueft", details: { teil: teilId, betrag: euro(final), eingabe: euro(t.betrag), ocrUebernommen: !!ocrUebernommen, kontoKorrektur: r.delta ? euro(r.delta) : null } });
    if (!r.abschluss) await kontoGlocke(maId, r.delta, r.beleg.belegBetrag, r.beleg.id);
    return { belegId, teilId, betragGeprueft: final, summeGeprueft: summeGeprueft(r.beleg), korrektur: r.delta, abschluss: r.abschluss };
  },

  /** Le manager refuse (ou re-refuse) UN Teil : motif de la liste fermée, commentaire ≥ 10. Il ne compte plus (l'écart est
   *  rebooké) ; ses fichiers restent sur le Teil ; les autres Teile ne bougent pas. */
  async belegTeilAblehnen({ belegId, teilId, grund, kommentar, bearbeiter = null, rolle = null, schreibRechte = null }) {
    teileTor();
    const rf = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const fehler = ablehnungFehler({ grund });
    if (fehler.length) throw new Error(fehler[0].text);
    const S = norm(await sGet(FUELREQ_KEY, null));
    const { b, t, tx, a, maId } = teilKontext(S, belegId, teilId);
    if (!teilEntscheidbar(b, t)) throw new Error("Teilbeleg nicht entscheidbar");
    await monatsTor(monatDerAnfrage(a));
    const jetzt = new Date().toISOString();
    const teile = b.teile.map((x) => (x.id === teilId ? teilNeuEntschieden(x, { status: "abgelehnt", betragGeprueft: null,
      ablehnung: { grund, kommentar: kommentarSatz(kommentar), am: jetzt, von: bearbeiter || null } }, { jetzt, bearbeiter }) : x));
    const r = await teileSchreiben(S, b, teile, { tx, maId, jetzt }, { bearbeiter, rolle, schreibRechte, notiz: `Teilbeleg abgelehnt (${grund})` });
    if (maId)
      await melde({ id: "tankbeleg-teil-abgelehnt:" + teilId, an: "ma:" + maId, typ: "tankbeleg_abgelehnt", prioritaet: "wichtig",
        titel: "Teilbeleg abgelehnt", text: ablehnungMeldungText(grund), ziel: { tab: "antr", bereich: "kraftstoff" } });
    await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_teil_abgelehnt", akteur: bearbeiter || "Kraftstoff", rolle: rolle || null, ref: belegId,
      vorher: t.status, nachher: "abgelehnt", grund: grund + " — " + kommentarSatz(kommentar), dateien: t.dateien, details: { teil: teilId, betrag: euro(t.betrag), kontoKorrektur: r.delta ? euro(r.delta) : null } });
    if (!r.abschluss) await kontoGlocke(maId, r.delta, r.beleg.belegBetrag, r.beleg.id);
    return { belegId, teilId, korrektur: r.delta, abschluss: r.abschluss };
  },

  /** « Beleg abschließen » : aucun Teil en attente ; la Prüfung EXISTANTE, une fois, au montant Σ geprüft (l'écart est déjà
   *  au compte : elle ne rebooke rien). Elle ferme l'Anfrage, sonne et range le Beleg. Pas de garde de clé. */
  async belegAbschliessen({ belegId, bearbeiter = null, rolle = null, schreibRechte = null }) {
    teileTor();
    const rf = entscheidungsRechtFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const S = norm(await sGet(FUELREQ_KEY, null));
    const b = S.belege.find((x) => x.id === belegId);
    if (!b) throw new Error("Tankbeleg nicht gefunden");
    if (!hatTeile(b)) throw new Error("Dieser Tankbeleg hat keine Teilbelege");
    if (b.status !== "eingereicht") throw new Error("Tankbeleg nicht prüfbar (Status " + b.status + ")");
    if (teilWartet(b) || !abschliessbar(b)) throw new Error(ABSCHLUSS_OFFEN_TEXT);
    const r = await kv.belegPruefen({ belegId, betragFinal: summeGeprueft(b), bearbeiter, rolle, schreibRechte, [TEILE_ABSCHLUSS]: true, [TEILE_S]: S });
    return { ...r, automatisch: false };
  },
});


// ============================================================
//  HF9 (17.11.2026, ordre du propriétaire : « corriger en profondeur le circuit Tank ») — LE TICKET D'UNE
//  NOTFALL-TANKUNG ACCEPTÉE EST SON TANKBELEG. `annehmen` pose pour toute demande un Tankbeleg vide (« fehlt ») :
//  le Mitarbeiter, qui avait joint son ticket à la demande (obligatoire, T04), se le voyait réclamer aussitôt.
//  Sous read_from["kraftstoff:notfall_beleg_uebernehmen"] = "ein" (clé NEUVE, ÉTEINTE ; absente ou autre valeur =
//  l'app d'aujourd'hui), le ticket de la demande est déposé par LA MÊME PORTE que l'envoi du Mitarbeiter
//  (`belegEinreichen` : doublons, mois, différence, miroir serveur). Un échec de ce dépôt ne défait pas
//  l'acceptation : le Beleg reste réclamé, comme aujourd'hui. Un accord à 0,00 € ne dépose rien (rien à justifier).
//  Banc : src/__tests__/hf9/hf9-notfall-beleg-nach-annahme.test.js. Fiche : docs/schalter/kraftstoff-notfall-beleg-uebernehmen.md.
// ============================================================
export const NOTFALL_BELEG_SCHALTER = "kraftstoff:notfall_beleg_uebernehmen";
async function notfallBelegNachAnnahme(args, r) {
  try {
    if (!r || !r.transaktionId || !(+r.betragFreigegeben > 0) || readFromKarte()[NOTFALL_BELEG_SCHALTER] !== "ein") return r;
    const S = norm(await sGet(FUELREQ_KEY, null));
    const a = S.anfragen.find((x) => x.id === (args && args.anfrageId));
    const n = a && a.nachtraeglich;
    const ids = n ? [...new Set((Array.isArray(n.dateiIds) ? n.dateiIds : []).map((x) => clean(x)).filter(Boolean))] : [];
    if (!n || !ids.length || !(+n.betrag > 0)) return r;
    await _kraftstoffRepositoryRoh.belegEinreichen({ maId: a.maId, transaktionId: r.transaktionId, dateiId: ids[0], dateiIds: ids.slice(1),
      belegBetrag: n.betrag, tankstelle: clean(n.tankstelle) || "", clientRequestId: "ks-notfall-beleg:" + a.id, nurEigene: false });
    return { ...r, notfallBelegUebernommen: true };
  } catch (e) { console.warn("[kraftstoff] Notfall-Beleg nicht übernommen — der Beleg bleibt angefordert", e); return r; }
} export async function fuelreqSicht() { return norm(await sGet(FUELREQ_KEY, null)); } kraftstoffRepository.doppelVersuchVorab = ({ transaktionId, maId = null, kandidat }) => sSeriell(FUELREQ_KEY, async () => { try { await doppelTor(norm(await sGet(FUELREQ_KEY, null)), kandidat, { transaktionId, maId, weg: "app" }); return null; } catch (e) { if (e && e.code === "DOPPELBELEG") return e; throw e; } });   // M9 (30.11) : doppelVersuchVorab — la porte doppelTor de belegEinreichen (même kandidat, même weg « app »), jouée AVANT le fichier par le geste stellvertretend (belegStellvertretend.js einreichVorpruefen) : refusé → la trace (doppelVersuche, cloche) comme hier, et SON erreur rendue ; une libération du Leitstand n'est PAS consommée ici (belegEinreichen la consomme) · M3 c2 (29.11) : la vue du client de state:fuelreq, en LECTURE SEULE, normalisée comme la lit belegEinreichen — le geste stellvertretend (belegStellvertretend.js, schreibVorpruefen) y juge, AVANT le fichier et le protocole serveur, ce qui ferait échouer l'écriture du magasin (même ligne : la fin du fichier est épinglée par le banc b4)
/** B4 (M3 t39p/t40p, 29.11.2026) — « ERSETZEN » (sans Teilannahme) ET « ENTFERNEN » DU TANKBELEG STELLVERTRETEND, à la fin du
 *  fichier pour ne décaler aucune ligne citée, dans la MÊME file que state:fuelreq et sous la MÊME garde que le « hochladen »
 *  stellvertretend (belegEinreichen : torWache « kraftstoff »). Hier, belegStellvertretend.js écrivait le magasin lui-même,
 *  hors de toute porte déclarée. Le calcul : stellvertretendAnwenden.js (pur), octet pour octet celui d'hier. */
export const kraftstoffStellvertretend = seriellesRepository(FUELREQ_KEY, {
  async belegStellvertretendAnwenden(args) { const S = (await sGet(FUELREQ_KEY, null)) || {}; const neu = args && args.aktion !== "hochladen" ? teileNachErsetzen(S, stellvertretendAnwenden(S, args), args.transaktionId, { dateiId: args.aktion === "ersetzen" ? args.dateiId : null, sha256: args.sha256, marke: args.marke }) : stellvertretendAnwenden(S, args); await sSet(FUELREQ_KEY, neu); const p = args.protokoll || {}, m = args.marke || {}; try { await logEreignis({ domaene: "kraftstoff", aktion: "tankbeleg_stellvertretend_" + args.aktion, ref: args.transaktionId, grund: p.grund, details: { protokoll: p.id, mitarbeiter: args.mitarbeiter || null, eingang: m.eingang, datei: args.dateiId || null, sha256: args.sha256 || null, abweichung: !!m.abweichung } }); } catch { /* le protocole serveur fait foi */ } return neu; },   // n°158 (30.11) : la trace part de la porte, plus de son seul appelant
}, { versuche: 2, wache: torWache("kraftstoff") });
