// ============================================================
//  Repository Bestätigung — point de passage unique des réponses
//  du Mitarbeiter (PLAN-V2 §2.2 / §7 P2, cahier §3).
//
//  Interface : list(tag) / antwort({...}) / wocheBestaetigen({...})
//
//  Backends :
//    'kv'     → extension RÉTROCOMPATIBLE de state:conf :
//               · state:conf (v1) n'est JAMAIS écrit ici — la projection
//                 semaine (entrée = « Woche bestätigt ») reste écrite par le
//                 setConf legacy, seul écrivain historique de cette clé ;
//               · le tri-état par Schicht (+ version + horodatage) vit dans
//                 la clé À PART state:conf2 — l'ancien format reste lisible
//                 (une entrée v1 vaut « tout bestätigt », sans version).
//    'tables' → RPCs P2 (schicht_bestaetigen/_ablehnen/_pendeln,
//               woche_bestaetigen) appelées en plus du sidecar KV : le KV
//               reste le modèle de lecture tant que le mapping des ids
//               (zuweisung_id ↔ Einsatz) n'est pas câblé (P3).
//  Mode DÉMO : backend 'kv' sur la mémoire (sGet/sSet gèrent MEM) — le banc
//  de recette exerce EXACTEMENT le code de prod, seedé par
//  seedeDemoBestaetigung() avec les 4 états visibles.
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js"; import { antwortenUngelesen } from "../../lib/antwortenUngelesen.js"; import { offeneFaelleAlleWochen } from "./planungsfaelleAlle.js";   // F3 C03 (30.11)
import { nachZeilenLoeschungReindexieren } from "../../lib/schichtSpeicher.js"; import { abbildNachEinfuegen, abbildNachLoeschung, positionsSchluessel, rueckPositionenNachziehen, faellePositionenNachziehen } from "./positionen.js";   // revue 11.11 (D3)
import { positionsUmbau } from "../../lib/umzug/d6Ziele.js";   // UMZUG U6 R9 : Umnummerierung über den heutigen Weg
import { isoWeek, montagVonWeekTag, dayDate, dateLabel } from "../../lib/dates.js"; import { monatGeschlossenSperre } from "./monatSperre.js";   // AUDIT2-1113 A2-gestes-03
// AUD-D05-G2-002 (04.11.2026) : le jour de la Schicht, lisible (« Mi 04.11.26 »), pour l'avis de réponse.
const SCHICHT_TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const schichtDatumText = (weekTag, tag) => { const d = dayDate(montagVonWeekTag(weekTag), tag);
  return d ? `${SCHICHT_TAGE[Number(tag)] || ""} ${dateLabel(d)}`.trim() : ""; };
import { clean, gleicherName, schluesselKarteNormalisieren } from "../../lib/format.js";
import { lesungVollstaendigAn } from "../../lib/lesungVollstaendig1222.js"; import { weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js"; import { appTorSetzen } from "../../modules/v2/kern/appTor.js";   /* C2 I161b (besoin C1) : la porte chargée, déposée comme RÉSULTAT pour la V2 */
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository, schichtGlockenErledigen, schichtenGlockenErledigen } from "../notifications/repository.js";
import { zuweisungStatusNotif } from "../notifications/ereignisse.js"; import { mitInstant } from "./glockeInstant.js";
import { fingerprint, schnappschuss, sKey, wKey, leseLegacyConf, wochenStatus, schichtEnde } from "./logic.js"; import { schalterAn } from "../../data/backendFlag.js";   // revue 11.11 (D2)
import { eigeneSchichtenVon } from "./logic.js";   // I157d (19.12) : ma:sicht_nur_ich_1219, AUS = rien
import { wKeyFuerEintrag, wKeySuchen, maIdAusFaellige, nameFuerEintrag, eintragLesen, homonymKeinNamensrueckfallAn } from "./homonymSchluessel.js"; import { nachMaIdAn } from "./abwesendNachMaId1224.js"; import { gehoertPerson } from "./rueckMaId.js";   // A22 : deux homonymes, deux cles de semaine (ma:homonym_kein_namensrueckfall, AUS) import { schalterAn } from "../../data/backendFlag.js";   // revue 11.11 (D2) : interrupteur WOCHE_ABLEHNUNG_KOMMEND
import { wendeRueckAn, gedeckteEinsaetze, istRueckwirkend, nimmRueckZurueck } from "./rueck.js"; import { sperreAlleSchichtenAn } from "./sperreAlleSchichtenSchalter.js";   // T42 mois clos : rueck:sperre_alle_schichten (AUS)
import { rueckwirkendFehler, ablehnungGrundFehler } from "./versionierung.js";
import { erfassenNachConf2An } from "./erfassenNachConf2Schalter.js"; import { planTor, planTorWoche } from "./planTor.js"; import { gehalteneAntwortMelden, gehalteneGlockeErledigen, gehalteneWocheMelden } from "./gehalteneGlocke.js"; import { gehalteneAntwortSpuren } from "./gehaltenerVerlauf.js"; import { ohneNetzMerken, ohneNetzVorher, ohneNetzGehaltenMerken, conf2RejeuTorEinrichten } from "./conf2RejeuTor.js";   // LOHN 18.11 ticket M3 (b) : bestaetigung:erfassen_nach_conf2_1118 (AUS) · CONF2-1 (21.11) : planTor, la clé du moment relue au plan du magasin
import { ficheSchluessel, ficheNameVon, ficheFelder } from "./zellnameFiche.js"; import { abwesenheitsKonflikte, abwesenheitFallText, abwesenheitGrundFuer, abwesenheitStatusFuer, abwesenheitNotif, abwesenheitMaNotif } from "./absenz.js"; import { krankTagAn, krankTagBeantwortet } from "../../lib/krankTagAntwort1224.js";
import { logEreignis, ohneWarten, verlaufAkteur } from "../../lib/verlauf.js"; import { istSchrittBestaetigung } from "../zeitbefund/istSchritte.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { nurAblehnungenBehalten } from "./zuruecknehmenRefus.js";   // n°181 (M8 nuit 21.11) : sous clé AUS, la reprise garde les refus
// 05.09.2026 — S99 : la phrase de refus se traduit AU MOMENT DU THROW.
import { tt } from "../../i18n.js"; import { nachLadefenster } from "../../lib/sentinelle.js"; import { nurVorschlagAn } from "../../lib/vernetzung/nurVorschlag1225.js"; import { glockenErledigt } from "../notifications/erledigtSieben1223.js";   // AUD-D19-G1-004
import { ausfallRepoAnmelden } from "../zwillingZustand/ausfall.js";   // rouge-t3 (13.12) : sans effet au chargement

/** Trace best-effort (Bloc 2, mission 48) : une confirmation/refus DOIT
 *  apparaître dans le Verlauf central (date+heure, utilisateur, rôle,
 *  ancien→nouveau statut, motif) — mais une trace qui échoue ne doit
 *  jamais faire échouer la réponse du Mitarbeiter. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "bestaetigung", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[bestaetigung] Verlauf", err); }
}

/** Notification best-effort (miroir des benachrichtige_* serveur) — un échec
 *  de cloche ne doit jamais faire échouer l'action métier. */
async function melde(n) {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[bestaetigung] notification", e); }
}

const v1 = (conf, k, { tag, name }, maId = null) => (k === wKey(tag, name) || !homonymKeinNamensrueckfallAn() ? conf[k] : eintragLesen(conf, tag, name, maId)); export const CONF_KEY = "state:conf";   // v1 — lecture seule ici · HF 19.11 (homonym-lesen) : `v1` — la marque v1 (state:conf) s'écrit TOUJOURS sous le nom (MaPlan, écran WhatsApp) ; quand la clé conf2 est celle par maId (A22), on la cherche par eintragLesen (maId, puis le nom) ; A22 AUS : conf[k] comme hier (la clé k peut être celle de la fiche, CONF2-2)
export const CONF2_KEY = "state:conf2"; // extension tri-état (sidecar)
export const RUECK_KEY = "state:warueck";         // retours WhatsApp erfasst (sidecar v2)
export const FAELLE_KEY = "state:planungsfaelle"; // miroir KV de planungs_faelle (table P1)
// ============================================================
//  10.09.2026 · VT10F-G1-004 — LA FRONTIÈRE NEGATIVE RIGHTS DE LA RÉPONSE.
//  `antwort()` ne lisait ni le profil ni l'identité de l'appelant : n'importe
//  quel acteur pouvait répondre au nom de `name`, sans procuration. Règle :
//   · un Mitarbeiter répond pour SA Schicht (même nom, `gleicherName`) ;
//     pour un autre, il faut la Einsatzplanung, « stellvertretend » ;
//   · un profil de disposition répond à la place d'un Mitarbeiter s'il a le
//     domaine `bestaetigung` (master, chefin, einsatzleiter, surcharge des
//     Stammdaten comprise) ;
//   · sans acteur ou sans code de profil, la porte passe comme avant — le
//     doute ne refuse jamais (cloche du MA en rejeu, bancs, machine).
//  La garde est posée sur le repository EXTERNE, avant la RPC : un refus
//  n'écrit ni en KV ni sur le serveur.
// ============================================================
export function antwortRechtFehler(name, maId = null) {
  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole).trim() : "";
  if (!drole) return null;
  if (drole === "mitarbeiter") {
    if (!a.name || !name || gleicherName(a.name, name) || (a.maId && maId && clean(a.maId) === clean(maId))) return null;   // LAUF 4 · D3 (06.11) : nom de cellule ≠ fiche — le maId de la SESSION égal au maId effectif de la Schicht suffit
    return `Nur die eigene Schicht: ${a.name} kann nicht für ${name} antworten — stellvertretend antwortet die Einsatzplanung`;
  }
  if (darfSchreiben("bestaetigung", drole, schreibRechteAktuell())) return null;
  return `Keine Berechtigung: Rolle „${drole}“ hat kein Schreibrecht „Bestätigungen (stellvertretend)“`;
}

export const ERINNER_KEY = "state:erinner";       // relances par TAG_Name (stufe = 1 + länge)
// 16.10.2026 · BUGS-947 (F09/S098-3) — la fenêtre dans laquelle deux appels
// de relance comptent pour UN SEUL geste. Une minute : le double-clic, le F5
// pendant l'envoi et le rejeu hors-ligne tiennent dedans ; deux relances
// réellement décidées à une minute d'intervalle, non.
export const REJEU_FENSTER_MS = 60000;

export function bestaetigungBackend() {
  if (DEMO) return "kv"; // démo = adapter kv sur la mémoire (recette réelle)
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// ============================================================
//  Backend KV
// ============================================================
const nurWoche = (o, tag) => {
  const out = {};
  for (const k in o || {}) if (k.startsWith(tag + "_")) out[k] = o[k];
  return out;
};

/** Matérialisation à la PREMIÈRE écriture : une confirmation v1 couvrait
 *  toute la semaine — on la déplie par Schicht pour qu'une réponse unitaire
 *  (p. ex. un refus) ne fasse pas retomber les AUTRES Schichten à « offen ».
 *
 *  ------------------------------------------------------------
 *  16.10.2026 · BUGS-947 S097-1 — ET ELLE SE REFAISAIT À CHAQUE ÉCRITURE.
 *
 *  La clé v1 `conf[k]` ne part jamais (son écrivain historique est le
 *  `setConf` legacy) : tant qu'elle est là, CHAQUE écriture repliait la
 *  confirmation de semaine sur toutes les Schichten qui n'avaient pas encore
 *  d'entrée conf2 — y compris celles que la Disposition a AJOUTÉES après la
 *  confirmation. Une Schicht neuve se retrouvait « bestaetigt », horodatée au
 *  jour de la confirmation d'avant, sans que personne l'ait vue : c'est
 *  exactement ce que le §3.4 refuse (« toute la semaine ne signe pas pour ce
 *  que la Disposition ajoutera demain »), et le commentaire au-dessus le
 *  promettait déjà — « à la PREMIÈRE écriture ».
 *
 *  `schonMaterialisiert` est vrai dès que la semaine a son entrée conf2 : le
 *  dépliage a alors déjà eu lieu, et ce qui manque manque pour une raison.
 *  ------------------------------------------------------------ */
function materialisiereLegacy(schichten, legacyVal, alleSchichten, schonMaterialisiert = false) {
  const legacy = leseLegacyConf(legacyVal);
  if (!legacy || !alleSchichten || schonMaterialisiert) return schichten;
  const neu = { ...schichten };
  for (const s of alleSchichten) {
    if (!neu[s.schichtKey])
      neu[s.schichtKey] = { st: "bestaetigt", ts: legacy.ts, quelle: legacy.quelle,
        v: fingerprint(s.snap), snap: s.snap };
  }
  return neu;
}

const kv = {
  async list(tag) {
    const [conf, conf2] = await Promise.all([sGet(CONF_KEY, {}), sGet(CONF2_KEY, {})]);
    // La porte de confirmation (lib/woche.js) lit ces deux cartes : chaque
    // list() — donc chaque invalidation après une réponse, un retour WhatsApp
    // ou un événement temps réel — la rafraîchit. Un seul point de passage.
    try { setBestaetigungsTor({ conf: schluesselKarteNormalisieren(conf), conf2: schluesselKarteNormalisieren(conf2) }); appTorSetzen({ bestaetigungsTorGeladen: !antwortenUngelesen() }); } catch { /* hors app */ }   // P002-1 (revue 11.11) : la MÊME normalisation que le chargement de l'App — une clé à l'ancienne graphie ne sort plus la Schicht de Stunden et de la paie
    return { conf: nurWoche(conf, tag), conf2: nurWoche(conf2, tag) };
  },

  async antwort({ tag, name, schichtKey, status, grund, snap, quelle, alleSchichten,
    stellvertretend = false, erfasstVon = null, gesteTs = null, maId = null, rejeuTs = null }) {
    // Le magasin est le point de passage unique — donc le dernier verrou.
    // La cloche du Mitarbeiter appelle ce repository DIRECTEMENT, sans
    // passer par la commande : c'est exactement par là que le verrou
    // rétroactif avait déjà fui une fois (JOSAN-P1-023).
    const gFehler = ablehnungGrundFehler({ status, grund });
    // 05.09.2026 — S99 : ce magasin est aussi appelé DIRECTEMENT par la cloche
    // du Mitarbeiter (l.109) ; le refus y arrive donc sur SON écran, dans SA
    // langue. Traduit au moment du throw, comme partout ailleurs
    // (`abschluss/repository.js` l.17-23) — `ablehnungGrundFehler` reste la
    // clef allemande que le banc A8 pèse.
    if (gFehler) throw new Error(tt(gFehler));
    // I157d (ma:sicht_nur_ich_1219, AUS = rien) : le geste du MA lui-même (cloche App.jsx l. 19884, befehle l. 223 — `alleSchichten`
    // y est calculé SANS maId) ne déplie la confirmation v1 que sur les Schichten à SON maId. Procuration et gestes Dispo : inchangés.
    if (!stellvertretend && (quelle || "app") === "app") alleSchichten = eigeneSchichtenVon(alleSchichten, maId);
    const [conf, conf2] = await Promise.all([sGet(CONF_KEY, {}), sGet(CONF2_KEY, {})]);
    const fk = ficheSchluessel(tag, name, maId, await ficheNameVon(maId, { akteur: verlaufAkteur(), lesen: (x) => sGet(x, null) })); const k = fk || wKeyFuerEintrag(conf2, tag, name, maId);   // A22 · CONF2-2 (21.11) : cellule au maId, nom ≠ fiche → clé de la fiche (bestaetigung:zellname_fiche_1121, AUS)
    const alt = conf2[k] || { schichten: {} };
    const schichten = materialisiereLegacy({ ...alt.schichten }, v1(conf, k, { tag, name }, maId), alleSchichten, k in conf2);   // HF 19.11
    const ts = (!stellvertretend && rejeuTs) || new Date().toISOString();   // CONF2-1 (b) : une réponse hors ligne rejouée par la porte garde SON heure (comme la file la renvoyait)
    const vorher = (schichten[schichtKey] && schichten[schichtKey].st) || "offen";   const altEintrag = schichten[schichtKey] || null;   // HOTFIX 10.11 (Proprietaire) : la réponse que cette écriture remplace — un refus corrigé reste lisible (l.198)
    // PR-dispo-c-06 (11.11.2026) : le geste du MA, REJOUÉ par la file après un 409, ne passe pas
    // par-dessus une décision stellvertretend de la Dispo écrite APRÈS ce geste — l'écran du MA
    // ne le permet pas non plus (carte « abgelehnt » sans bouton). La Dispo garde « la dernière vaut ».
    if (!stellvertretend && gesteTs && altEintrag && altEintrag.stellvertretend && String(altEintrag.ts || "") > String(gesteTs))
      throw new Error(tt("Die Einsatzleitung hat diese Schicht inzwischen eingetragen — bitte neu ansehen"));
    const eintrag = { st: status, ts, quelle: quelle || "app" };
    if (status === "bestaetigt") { eintrag.v = fingerprint(snap); eintrag.snap = snap; }
    // 07.11.2026 · PS-02 : un refus (ou « pendeln ») porte l'empreinte de la
    // version refusée — modifiée ensuite par la Dispo, la Schicht redevient une
    // question (statusFuer, logic.js).
    else if ((status === "abgelehnt" || status === "pendeln") && snap) { eintrag.v = fingerprint(snap); eintrag.snap = snap; }
    if (status === "abgelehnt" && grund) eintrag.grund = grund;
    // 03.09.2026 · R09/A13 — LA PROCURATION PORTE LE NOM DE QUI ÉCRIT.
    // l.167 du Wortlaut : « le einsatzplanner peut néanmoins confirmer à sa
    // place ». À SA place, donc sous SON nom — et l'entrée elle-même doit le
    // dire, pas seulement le journal : six mois plus tard, c'est l'entrée que
    // relit l'écran de la Schicht.
    if (stellvertretend) {
      eintrag.stellvertretend = true;
      eintrag.erfasst_von = erfasstVon || "";
      if (grund) eintrag.grund = grund;   if (altEintrag && altEintrag.st === "abgelehnt" && status !== "abgelehnt") eintrag.ablehnung_korrigiert = { st: altEintrag.st, ts: altEintrag.ts || null, grund: altEintrag.grund || null, quelle: altEintrag.quelle || null, ...(altEintrag.stellvertretend ? { stellvertretend: true, erfasst_von: altEintrag.erfasst_von || "" } : {}) };   // HOTFIX 10.11 (Proprietaire) : « rattraper une Schicht abgelehnt, avec Grund » — le refus (motif, heure, source) voyage dans la nouvelle entrée ; rien ne disparaît
    }
    schichten[schichtKey] = eintrag;
    // §3.4 : répondre à UNE Schicht, c'est aussi l'avoir vue. Sans cette
    // ligne, une Schicht ajoutée après la confirmation groupée resterait
    // marquée « neue Schicht » même une fois répondu.
    const gedeckt = alt.gedeckt
      ? { ...alt.gedeckt, schluessel: [...new Set([...(alt.gedeckt.schluessel || []), schichtKey])] }
      : alt.gedeckt;
    await sSet(CONF2_KEY, { ...conf2, [k]: { ...alt, ...nameFuerEintrag(k, tag, name), ...(fk ? ficheFelder(maId, name) : {}), ts, schichten, gedeckt } }).catch((e) => { gehalteneAntwortSpuren(e, { tag, name, maId, schichtKey, status, gesteTs }, spure, () => ({ aktion: "schicht_" + status, akteur: (stellvertretend && erfasstVon) ? erfasstVon : name, vorher, nachher: status, grund: grund || null, ref: { tag, schichtKey, name }, details: { quelle: eintrag.quelle, baustelle: (snap && snap.b) || null, ...(stellvertretend ? { stellvertretend: true, fuer: name } : {}), ...(eintrag.ablehnung_korrigiert ? { ablehnungKorrigiert: true, vorherGrund: eintrag.ablehnung_korrigiert.grund, vorherTs: eintrag.ablehnung_korrigiert.ts } : {}) } })); throw e; });   // A22 : sous une cle par maId, l'entree porte le nom · CONF2-2 : sous la fiche, l'entrée dit sa cellule · n°200 (bestaetigung:gehalten_verlauf_1121, AUS) : la réponse GARDÉE écrit au geste la même ligne que la spure ci-dessous (gehaltenerVerlauf.js)
    // 03.09.2026 · R09/A13 — L'AUTEUR RÉEL, ET LUI SEUL, DANS LA CASE « QUI ».
    // Ce que cela remplace : `akteur: name` — le nom du SALARIÉ, quel que soit
    // le chemin. Une inscription faite par l'Einsatzleitung en procuration se
    // relisait donc comme une confirmation donnée par l'homme lui-même : le
    // n°159 (« un rôle n'est jamais un auteur ») avait nettoyé la colonne,
    // mais ici c'est une PERSONNE qui en remplaçait une autre — la garde de
    // `akteurPerson` ne pouvait rien voir. Le salarié POUR QUI on signe reste
    // nommé dans `ref.name`, comme il l'était déjà.
    await spure({ aktion: "schicht_" + status,
      akteur: (stellvertretend && erfasstVon) ? erfasstVon : name,
      vorher, nachher: status,
      grund: grund || null, ref: { tag, schichtKey, name },
      details: { quelle: eintrag.quelle, baustelle: (snap && snap.b) || null,
        ...(stellvertretend ? { stellvertretend: true, fuer: name } : {}), ...(eintrag.ablehnung_korrigiert ? { ablehnungKorrigiert: true, vorherGrund: eintrag.ablehnung_korrigiert.grund, vorherTs: eintrag.ablehnung_korrigiert.ts } : {}) } });   // HOTFIX 10.11 : le Verlauf dit aussi QUEL refus a été corrigé
    return eintrag;
  },

  // 02.09.2026 — décision de Proprietaire, les 245 : LE VERROU RÉTROACTIF DE LA
  // SEMAINE EST POSÉ, ET IL EST POSÉ À LA PORTE — `wocheBestaetigen.pruefen`
  // (befehle.js), exactement là où la porte UNITAIRE porte déjà le §3.4
  // (befehle.js l.74-78). Ce que cela remplace : « la règle rétroactive vit
  // UNIQUEMENT dans le hook React (`faelligeVon`, hooks.js:68) » — une règle
  // qui ne vit que dans un écran n'est pas une règle, et la fenêtre mordait
  // même par cet écran (liste `faellige` calculée à 14:59, postée à 15:01).
  // Ici, dans le magasin, le refus n'est PAS dupliqué : `antwort` ne le porte
  // pas non plus, et dix bancs de la maison (szenario.02, szenario.27b,
  // lauf500.familie02, n°246, n°192…) écrivent par ce magasin des semaines
  // historiques déjà finies — il est tenu, et voulu, comme un magasin.
  async wocheBestaetigen({ tag, name, faellige, alleSchichten,
    stellvertretend = false, erfasstVon = null, maId = null }) {
    const [conf, conf2] = await Promise.all([sGet(CONF_KEY, {}), sGet(CONF2_KEY, {})]);
    if (!stellvertretend) alleSchichten = eigeneSchichtenVon(alleSchichten, maId || maIdAusFaellige(faellige));   // I157d : Ganze Woche du MA, même règle (AUS = rien)
    const fm = maId || maIdAusFaellige(faellige); const fk = ficheSchluessel(tag, name, fm, await ficheNameVon(fm, { akteur: verlaufAkteur(), lesen: (x) => sGet(x, null) })); const k = fk || wKeyFuerEintrag(conf2, tag, name, fm);   // A22 · CONF2-2 (21.11) : même clé de fiche que `antwort`
    const alt = conf2[k] || { schichten: {} };
    const schichten = materialisiereLegacy({ ...alt.schichten }, v1(conf, k, { tag, name }, maId || maIdAusFaellige(faellige)), alleSchichten, k in conf2);   // HF 19.11
    const ts = new Date().toISOString();
    // 16.10.2026 · BUGS-947 S097-2 — « GANZE WOCHE » PORTE AUSSI LE NOM DE
    // QUI SIGNE. `antwort` le fait depuis le 03.09 (R09/A13) : une
    // confirmation posée en procuration dit, DANS L'ENTRÉE, qu'elle l'a été
    // et par qui — c'est l'entrée que relit l'écran de la Schicht six mois
    // plus tard, pas seulement le Verlauf. La semaine entière, elle,
    // s'inscrivait toujours sous le nom du salarié.
    for (const f of faellige || [])
      schichten[f.schichtKey] = { st: "bestaetigt", ts, quelle: "app",
        v: fingerprint(f.snap), snap: f.snap,
        ...(stellvertretend ? { stellvertretend: true, erfasst_von: erfasstVon || "" } : {}) };
    // §3.4 — CE QUE LE CLIC A COUVERT, écrit noir sur blanc : les Schichten
    // qui existaient à cet instant. « Toute la semaine » ne signe pas pour ce
    // que la Disposition ajoutera demain ; l'ajout d'après se voit comme tel.
    // La liste s'ACCUMULE : une confirmation ne fait jamais oublier la
    // précédente.
    const gedeckt = { am: ts, schluessel: [...new Set([
      ...(((alt.gedeckt || {}).schluessel) || []),
      ...Object.keys(schichten),
      ...(alleSchichten || []).map((s) => s.schichtKey),
    ])] };
    await sSet(CONF2_KEY, { ...conf2, [k]: { ...alt, ...nameFuerEintrag(k, tag, name), ...(fk ? ficheFelder(fm, name) : {}), ts, schichten, gedeckt } });   // A22 : sous une cle par maId, l'entree porte le nom · CONF2-2 : sous la fiche, l'entrée dit sa cellule
    if ((faellige || []).length)
      await spure({ aktion: "woche_bestaetigt",
        akteur: (stellvertretend && erfasstVon) ? erfasstVon : name,
        nachher: "bestaetigt",
        ref: { tag, name }, details: { anzahl: faellige.length,
          schichten: faellige.map((f) => f.schichtKey),
          ...(stellvertretend ? { stellvertretend: true, fuer: name } : {}) } });
    return (faellige || []).length;
  },
};

// ============================================================
//  Backend TABLES — RPCs P2 (best-effort tant que les ids arrivent en P3)
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}

function isoJahrKw(mondayIso) {
  const m = new Date(mondayIso);
  if (isNaN(m)) return null;
  const donnerstag = new Date(m); donnerstag.setDate(m.getDate() + 3);
  return { jahr: donnerstag.getFullYear(), kw: isoWeek(m) };
}

/** Bascule 24.07 : résout l'uuid de la Zuweisung tables depuis la clé KV —
 *  source_key canonique `plan:<tag>:b<bi>:t<d>` (écrit par le miroir
 *  Doppelschreiben ET le backfill v5) + eigene_mitarbeiter_id() (RLS).
 *  Best-effort : null si la ligne n'est pas (encore) dans les tables. */
async function zuweisungIdFinden({ tag, schichtKey }) {
  const m = String(schichtKey || "").match(/^b(\d+):t(\d+)/); // clé conf2 b<bi>:t<d>[:p<pi>]
  if (!m || !tag) return null;
  try {
    const supabase = await sb();
    const { data: s } = await supabase.from("schichten").select("id")
      .eq("source_key", `plan:${tag}:b${m[1]}:t${m[2]}`).maybeSingle();
    if (!s) return null;
    const { data: mid } = await supabase.rpc("eigene_mitarbeiter_id");
    if (!mid) return null;
    const { data: z } = await supabase.from("zuweisungen").select("id")
      .eq("schicht_id", s.id).eq("mitarbeiter_id", mid).maybeSingle();
    return z ? z.id : null;
  } catch { return null; }
}

async function rpcAntwort({ zuweisungId, status, grund }) {
  if (!zuweisungId) {
    console.warn("[bestaetigung] RPC übersprungen — Zuweisung (noch) nicht in den Tables");
    return null;
  }
  const supabase = await sb();
  const fn = status === "bestaetigt" ? "schicht_bestaetigen"
    : status === "abgelehnt" ? "schicht_ablehnen" : "schicht_pendeln";
  const args = { p_zuweisung_id: zuweisungId, p_request_id: uid() };
  if (fn === "schicht_ablehnen") args.p_grund = grund || null;
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(fn + ": " + error.message);
  return data;
}

async function rpcWoche({ monday }) {
  const jk = isoJahrKw(monday);
  if (!jk) return null;
  const supabase = await sb();
  const { data, error } = await supabase.rpc("woche_bestaetigen",
    { p_jahr: jk.jahr, p_kw: jk.kw, p_request_id: uid() });
  if (error) throw new Error("woche_bestaetigen: " + error.message);
  return data;
}

/** J2 · 13.12 (Z1 c) — interrupteur `read_from["bestaetigung:woche_nur_gezeigt_1213"] = "an"` (docs/schalter/bestaetigung-woche-nur-gezeigt-1213.md).
 *  AUS : `woche_bestaetigen(jahr, kw)`, qui confirme au serveur TOUTES les Zuweisungen offen/pendeln envoyées de la semaine.
 *  AN : seulement les Schichten du clic (`faellige`, ce que l'écran a montré), une par une par `schicht_bestaetigen`
 *  (même juge serveur `schicht_antwort_richter`) ; une Schicht pas (encore) en tables est sautée comme pour `antwort`. */
export const WOCHE_NUR_GEZEIGT = "bestaetigung:woche_nur_gezeigt_1213";
const wocheNurGezeigt = () => { try { return schalterAn(WOCHE_NUR_GEZEIGT); } catch { return false; } };
async function rpcWocheGezeigt({ tag, faellige }) {
  const ergebnisse = [];
  for (const f of faellige || []) {
    const zid = (f && f.zuweisungId) || await zuweisungIdFinden({ tag, schichtKey: f && f.schichtKey });
    ergebnisse.push(await rpcAntwort({ zuweisungId: zid, status: "bestaetigt" }));
  }
  return ergebnisse;
}

// ============================================================
//  Façade
// ============================================================
// revue 11.11 (D3, positionen.js) : les retours (state:warueck) et les cas (state:planungsfaelle) suivent la renumérotation de state:conf2 — sinon « Rückgängig » répond « übersprungen ». Appelé DANS la file de state:conf2 (celle de rueckRepository aussi).
/** D2 (revue 11.11, POUR PROPRIETAIRE) — interrupteur `read_from["bestaetigung:woche_ablehnung_kommend"] = "an"` (docs/schalter/bestaetigung-woche-ablehnung.md). AUS : comportement d'hier, byte pour byte. */
export function bestaetigungAntwortRoh(a) { return _bestaetigungRepositoryRoh.antwort(a); } export const WOCHE_ABLEHNUNG_KOMMEND = "bestaetigung:woche_ablehnung_kommend";   // hf/1128 : nur für ./istzeitTor.js (dort bewacht) — antwort urteilt weiter selbst (antwortRechtFehler)
const wocheAblehnungNurKommend = (rueck) => !!(rueck && rueck.umfang === "woche" && rueck.antwort === "abgelehnt") && (() => { try { return schalterAn(WOCHE_ABLEHNUNG_KOMMEND); } catch { return false; } })();
async function positionenNachziehen(tag, abbildFuer) { const [rueck, faelle] = await Promise.all([sGet(RUECK_KEY, []), sGet(FAELLE_KEY, [])]); const abbild = abbildFuer(positionsSchluessel(rueck, faelle, tag)); const r = rueckPositionenNachziehen(rueck, tag, abbild); const f = faellePositionenNachziehen(faelle, tag, abbild); if (r.geaendert) await sSet(RUECK_KEY, r.liste); if (f.geaendert) await sSet(FAELLE_KEY, f.liste); return { rueck: r.geaendert, faelle: f.geaendert }; }
const _bestaetigungRepositoryRoh = {
  /** { conf, conf2 } de la semaine `tag` (formes v1 + extension). */
  async list(tag) { return kv.list(tag); },

  /** Réponse unitaire du MA. 'tables' : RPC en plus (best-effort), le
   *  sidecar KV reste le modèle de lecture jusqu'au câblage P3. */
  /** @rueckweg zuruecknehmen — une confirmation posée à la place d'un homme se reprend. */
  async antwort(args) {
    // VT10F-G1-004 — le droit AVANT le magasin, et avant la RPC.
    const rf = istSchrittBestaetigung(args, (verlaufAkteur() || {}).drole) ? null : antwortRechtFehler(args && args.name, args && args.maId);   // 17.11 : unter lohn:ist_schritte_schreiben_1117 bestätigt die Istzeit der Lohnbuchhaltung stellvertretend
    if (rf) throw new Error(rf);
    // 16.10.2026 · BUGS-947 S098-1 — ET LE MOTIF AUSSI AVANT LA RPC. La
    // garde `ablehnungGrundFehler` vivait dans `kv.antwort`, c'est-à-dire
    // APRÈS le bloc `dualSchreiben` : un refus sans motif appelait d'abord
    // `schicht_ablehnen` sur le serveur (dont l'erreur est avalée par le
    // `.catch`), puis échouait en KV. Le serveur gardait un refus que le
    // magasin de lecture n'a jamais eu. La même question, posée d'abord.
    const gFehlerVorab = ablehnungGrundFehler(args || {});
    if (gFehlerVorab) throw new Error(tt(gFehlerVorab)); const gesteKey = args && args.schichtKey; args = await planTor(args);   // CONF2-1 (21.11) : la réponse s'écrit sous la clé DU MOMENT — introuvable ou ambiguë : refus, rien d'écrit (planTor.js)
    const vorTor = ohneNetzVorher(); const res = await kv.antwort(args).catch((e) => { try { if (e && typeof e === "object" && args && typeof args.schichtKey === "string" && args.schichtKey) { e.schichtKey = args.schichtKey; e.gesteSchichtKey = gesteKey; } } catch { /* n°235 : erreur figée */ } gehalteneAntwortMelden(e, args, melde, schichtDatumText); gehalteneGlockeErledigen(e, args, schichtGlockenErledigen); ohneNetzGehaltenMerken("schicht", args, args.gesteTs || null, vorTor); throw e; }); ohneNetzMerken("schicht", args, res && res.ts, vorTor);   // CONF2-1 (b) : partie en file hors ligne, la réponse est notée — elle repassera par la porte (conf2RejeuTor.js)
    // M3 audit-fix 08.12 (14) : le magasin de LECTURE (KV) d'abord, la RPC ensuite. Dans l'ordre d'hier, une RPC passée puis
    // un KV refusé laissait au serveur une réponse que l'écran ne lit jamais ; ici un KV refusé lève AVANT la RPC.
    if (dualSchreiben())
      await (async () => {
        const zid = args.zuweisungId || await zuweisungIdFinden(args);
        return rpcAntwort({ ...args, zuweisungId: zid });
      })().catch((e) => console.error("[bestaetigung] RPC", e));
    // Wortlaut 18.07 : la réponse du MA (accept/absage/pendeln) remonte EN
    // PRIORITÉ à l'Einsatzplanung ; le ziel ouvre le Kasten concerné.
    if (args && args.status)
      // 16.10.2026 · BUGS-947 S180-6 (etape 3) — L'AVIS PORTE L'IDENTITE, PAS
      // LE NOM. `zuweisungStatusId` keye par `maId || name` : sans le champ,
      // deux homonymes qui repondent la meme chose sur la meme Schicht
      // ecrasaient le meme avis. Le `maId` est DEJA la — il sert quatre lignes
      // plus bas pour solder la cloche — il ne manquait qu'au keyage.
      melde(mitInstant(zuweisungStatusNotif({ name: args.name, maId: args.maId || null,
        status: args.status, baustelle: args.baustelle,
        tag: args.tag, datum: schichtDatumText(args.tag, args.ziel && args.ziel.tag), schichtKey: args.schichtKey, grund: args.grund, ziel: args.ziel || {} }), (res && res.ts) || new Date().toISOString()));   // NUIT 21.11 : l'instant de la RÉPONSE dans la cloche — sans lui, le même refus redonné après correction gardait la cloche LUE (id fixe, texte identique)
    // 477 : la réponse donnée solde la cloche qui la demandait, quel que soit
    // le chemin (carte du plan, cloche, procuration). Best-effort.
    if (args && args.status && args.maId && args.ziel)
      { const z = { weekTag: args.tag, block: args.ziel.bi, tag: args.ziel.tag }; await schichtGlockenErledigen(args.maId, z); await ersatzHatGeantwortet([{ maId: args.maId, ziel: z }], args.name, args.status); }
    return res;
  },

  /** « Ganze Woche bestätigen » — uniquement offen/pendeln (comme la RPC). */
  /** @rueckweg zuruecknehmen — la semaine se reprend jour par jour. */
  async wocheBestaetigen(args) {
    // VT10F-G1-004 — même garde que `antwort` : la semaine entière aussi.
    const rf = antwortRechtFehler(args && args.name, args && args.maId && (args.faellige || []).length && (args.faellige || []).every((f) => f && clean(f.maId || "") === clean(args.maId)) ? args.maId : null);   // LAUF 4 · M3 : nom de CELLULE ≠ session — le maId de session vaut s'il est celui de CHAQUE Schicht
    if (rf) throw new Error(rf); args = await planTorWoche(args);   // CONF2-1 (21.11) : même porte pour la semaine entière
    if (dualSchreiben())
      await (wocheNurGezeigt() ? rpcWocheGezeigt(args) : rpcWoche(args)).catch((e) => console.error("[bestaetigung] RPC", e));   // J2 (13.12) : sous WOCHE_NUR_GEZEIGT (AUS), le serveur ne confirme que les Schichten montrées
    const vorTor = ohneNetzVorher(); const n = await kv.wocheBestaetigen(args).catch((e) => { gehalteneWocheMelden(e, args, melde); ohneNetzGehaltenMerken("woche", args, null, vorTor); throw e; }); if (n > 0) ohneNetzMerken("woche", args, null, vorTor);   // CONF2-1 (b) · le trou (21.11) : la semaine GARDÉE en file est notée aussi · bestaetigung:gehalten_woche_glocke_1121 (AUS) : la semaine GARDÉE sonne chez l'Einsatzplanung (gehalteneGlocke.js)
    // 16.10.2026 · BUGS-947 S180-6 (etape 3) — LA CLEF DE SEMAINE, ET LE CHAMP
    // QU'IL FAUT ALLER CHERCHER. La maison a tranche
    // `zuweisung-status-woche:<maId>:<tag>` (porte de L11). Mais cette porte-ci
    // recoit { tag, name, faellige, alleSchichten } : elle n'a PAS d'args.maId,
    // parce que le magasin keye sa semaine par `wKey(tag, name)`. Les `maId`
    // vivent dans `faellige[]`, et ils designent tous la MEME personne, celle
    // que `name` nomme. On prend donc le premier qui en porte un — pas le
    // premier tout court : une entree sans `maId` ne doit pas voler la place.
    //
    // Et le garde `n > 0` au-dessus ne promet rien ici : il vient de
    // `(faellige || []).length` rendu par la porte KV, donc il dit seulement
    // que `faellige` n'est pas vide. Sans `maId`, `zuweisungStatusWocheId`
    // rend `null` et l'avis part SANS id — c'est le comportement d'hier,
    // deliberement garde par L11 (pas de repli par le nom pour la semaine :
    // deux homonymes qui confirment la meme semaine sont le cas que cette
    // clef doit separer).
    if (n > 0) {
      const mitId = (args.faellige || []).find((f) => f && f.maId);
      melde(mitInstant(zuweisungStatusNotif({ name: args.name, maId: (mitId && mitId.maId) || null,
        woche: true, status: "bestaetigt",
        baustelle: `Ganze Woche · ${args.tag}`, tag: args.tag,
        ziel: { weekTag: args.tag } }), new Date().toISOString()));   // NUIT 21.11 : idem — la semaine reconfirmée après un plan changé sonne de nouveau
    }
    // 477 : chaque Schicht confirmée solde sa cloche « bitte bestätigen ».
    if (n > 0) await glockenUndErsatz(args.name, (args.faellige || []).map((f) => {
      const m = String((f && f.schichtKey) || "").match(/^b(\d+):t(\d+)/);
      return m && f.maId ? { maId: f.maId, ziel: { weekTag: args.tag, block: Number(m[1]), tag: Number(m[2]) } } : null;
    }).filter(Boolean));
    return n;
  },

  /** « Bestätigung zurücknehmen » (Dispo, vue WhatsApp) : efface AUSSI le
   *  tri-état du MA pour la semaine — sinon une réponse matérialisée
   *  garderait la semaine verte alors que l'entrée v1 vient d'être retirée. */
  async zuruecknehmen(tag, name, grund) {
    const conf2 = await sGet(CONF2_KEY, {});
    const k = wKeySuchen(conf2, tag, name, null);   // A22 : l'entree peut vivre sous une cle par maId
    if (!k || !(k in conf2)) return;
    // 23.09.2026 (Gate Sweep ⑤) — LA CONFIRMATION REPRISE DIT POURQUOI. Elle
    // remet la semaine d'un homme à « offen » : la Disposition le relance, la
    // paie cesse de compter ce qu'il avait confirmé. Le geste partait d'un
    // clic nu dans le plan ; la boîte demande désormais le mot (App.jsx,
    // `toggleConf`), et la porte le refuse sans lui.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const neu = { ...conf2 };
    const behalten = nurAblehnungenBehalten(conf2[k]); if (behalten) neu[k] = behalten; else delete neu[k];   // n°181 : clé AN → les refus restent (zuruecknehmenRefus.js) ; AUS : l'entrée part entière, comme hier
    await sSet(CONF2_KEY, neu);
    // Annulation tracée (Bloc 2) — l'acteur/rôle Dispo viennent de la session.
    await spure({ aktion: "bestaetigung_zurueckgenommen", vorher: "bestaetigt",
      nachher: "offen", grund: clean(grund), ref: { tag, name } });   void import("./zurueckGlocke.js").then((m) => m.bitteBestaetigenWiederSetzen({ tag, name, schichtKeys: m.wiederOffenNachWoche(conf2[k]).filter((sk) => !(behalten && behalten.schichten[sk])) })).catch(() => {});   // M8 nuit 21.11 (n°63) : la semaine redevient « offen », la cloche « bitte bestätigen » revient — en tâche de fond
  },

  // ============================================================
  //  03.09.2026, agents (REJEU du refus R08) — LE SIDECAR POSITIONNEL DOIT
  //  SUIVRE LE SPLICE, COMME LES FILS DE CHAT LE FONT DEPUIS LE 23.07.
  //
  //  La loi du lieu est écrite dans `App.jsx#delP` : « JAMAIS de splice au
  //  milieu : les Bestätigungen (conf2) sont clées par POSITION de ligne …
  //  décaler les lignes suivantes ferait passer un MA vert à "offen" ».
  //  `dupB` fait exactement ce splice, un cran au-dessus (les KASTEN), et
  //  ne déplaçait QUE `chatRepository.bloeckeVerschieben`.
  //
  //  Le 02.09 avait réfuté la sortie annoncée en jouant un scénario où la
  //  personne confirmée n'est PAS dans le Kasten dupliqué — alors la clé
  //  rangée sous son nom n'atteint effectivement aucun clone. REJOUÉ avec
  //  la même personne des deux côtés (le cas ordinaire : une équipe revient
  //  sur deux Baustellen dans la semaine), la sortie se produit, mesurée
  //  par la VRAIE `wochenStatus` :
  //    · le clone, que personne n'a jamais confirmé, s'affiche BESTÄTIGT ;
  //    · et le Kasten voisin, réellement confirmé, retombe à « offen ».
  //  Deux mensonges d'un seul splice, dans les deux sens.
  //
  //  On ne change pas la forme des clés (elles portent la position depuis
  //  l'origine, et les migrer serait un autre chantier) : on fait ce que le
  //  chat fait déjà — décaler ce qui suit. Trace n°158 comme toute écriture
  //  de décision.
  // ============================================================
  /** Décale d'un cran les Bestätigungen des blocs ≥ `abBi` de la semaine
   *  `tag` (insertion d'un Kasten). Rend le nombre d'entrées déplacées. */
  // 18.10.2026 · train 4 — LE MÊME DÉCALAGE NE SE REJOUE PAS. Ce geste est un
  // DELTA positionnel : rejoué, il décale UNE FOIS DE PLUS (b7 → b8 → b9), et
  // le banc le mesurait (DOUBLE CLICK et IDEMPOTENCE : les clefs de la semaine
  // glissent au rejeu). L'unicité vit chez l'appelant (`dupB` insère UN
  // Kasten, donc UN décalage) ; le temps ne peut pas trancher deux insertions
  // légitimes coup sur coup. C'est la CLEF DU FORMULAIRE qui tranche (règle
  // 19, l'idiome de la maison) : la même clef est le même geste, et sa trace
  // vit dans le magasin même (`__verschiebungen`, une entrée méta sans
  // `schichten` — chaque lecteur de conf2 a été relu : tous la traversent,
  // baustelleCascade la rend telle quelle, les lectures par clef ne la voient
  // pas). Un appelant sans clef garde le comportement d'hier.
  async bloeckeVerschieben(tag, abBi, clientRequestId = null) {
    const ab = Number(abBi);
    if (!tag || !Number.isFinite(ab)) return 0;
    const conf2 = await sGet(CONF2_KEY, {});
    const ruf = String(clientRequestId || "").trim() || null;
    const rufe = (conf2.__verschiebungen && conf2.__verschiebungen[tag]) || {};
    if (ruf && Object.prototype.hasOwnProperty.call(rufe, ruf)) return rufe[ruf];
    let verschoben = 0;
    const neu = {};
    for (const wk of Object.keys(conf2 || {})) {
      const eintrag = conf2[wk];
      if (!wk.startsWith(tag + "_") || !eintrag || !eintrag.schichten) { neu[wk] = eintrag; continue; }
      const schichten = {};
      for (const sk of Object.keys(eintrag.schichten)) {
        const m = /^b(\d+)(:.*)$/.exec(sk);
        // Un bloc décalé ne peut jamais retomber sur un bloc resté en place :
        // les mouvants partent de `ab`, les immobiles s'arrêtent à `ab - 1`.
        if (!m || Number(m[1]) < ab) { schichten[sk] = eintrag.schichten[sk]; continue; }
        schichten[`b${Number(m[1]) + 1}${m[2]}`] = eintrag.schichten[sk];
        verschoben++;
      }
      // ------------------------------------------------------------
      //  16.10.2026 · BUGS-947 S097-4 — LA COUVERTURE DU §3.4 NE SUIVAIT PAS
      //  LE SPLICE. Seules les clés de `schichten` étaient décalées ;
      //  `gedeckt.schluessel` — la liste de ce que le clic a COUVERT — gardait
      //  ses anciens `b<n>`. Le bloc décalé s'affichait donc « neue Schicht »
      //  (sa clé n'est plus dans la couverture) et le clone resté à l'ancien
      //  index se lisait couvert par un clic qui ne l'a jamais vu. Deux
      //  mensonges d'un seul splice, comme pour les clés elles-mêmes.
      // ------------------------------------------------------------
      const gedeckt = eintrag.gedeckt && Array.isArray(eintrag.gedeckt.schluessel)
        ? { ...eintrag.gedeckt, schluessel: eintrag.gedeckt.schluessel.map((sk) => {
          const g = /^b(\d+)(:.*)$/.exec(String(sk || ""));
          return !g || Number(g[1]) < ab ? sk : `b${Number(g[1]) + 1}${g[2]}`;
        }) }
        : eintrag.gedeckt;
      neu[wk] = { ...eintrag, schichten, gedeckt };
    }
    // AV-11 (AUDIT-1111) : plus de sortie ici sans clé — l'appel de prod n'en passe pas, et les retours / cas ouverts doivent suivre le bloc (positionenNachziehen, deux lignes plus bas) même quand aucune confirmation ne bouge.
    // La clef se garde MÊME pour un décalage à vide : le rejeu d'un geste qui
    // n'a rien déplacé ne doit pas déplacer non plus ce qu'un autre a posé
    // entre-temps. L'entrée méta ne porte pas de `schichten` : la boucle
    // ci-dessus l'ignore (elle ne commence pas par `tag + "_"`).
    if (ruf) neu.__verschiebungen = { ...(conf2.__verschiebungen || {}),
      [tag]: { ...rufe, [ruf]: verschoben } };
    if (!verschoben) { if (ruf) await positionsUmbau(() => sSet(CONF2_KEY, neu)); await positionenNachziehen(tag, () => abbildNachEinfuegen(ab)); return 0; }   // D3 : un retour/cas peut nommer un bloc décalé même sans confirmation à décaler
    await positionsUmbau(() => sSet(CONF2_KEY, neu));   // UMZUG U6 R9 : Duplikation nummeriert um
    const nach = await positionenNachziehen(tag, () => abbildNachEinfuegen(ab));   // D3
    await spure({ aktion: "bestaetigungen_verschoben", ref: tag,
      vorher: `b>=${ab}`, nachher: `b>=${ab + 1}`,
      details: { tag, abBlock: ab, verschoben, rueckmeldungen: nach.rueck, faelle: nach.faelle } });
    return verschoben;
  },

  // 08.10.2026 · Wortlaut 456 ③ — la rangée `pi` du Kasten `bi` a été effacée
  // (`delPersonenZeile`) : les Bestätigungen des rangées suivantes remontent
  // d'un cran, celle de la rangée effacée part avec elle. La règle est pure
  // (lib/baustelleCascade.js `nachZeilenLoeschungReindexieren`) ; ici la
  // lecture, l'écriture sérialisée et la trace n°158.
  //
  // 08.10.2026 · LAUF 3 (Gate Sweep, contrôle MISSING REASON, motif G2) — LE
  // MOTIF DE LA SUPPRESSION VOYAGE JUSQU'ICI. La porte effaçait la
  // Bestätigung de la rangée effacée sans motif : une réponse d'un Mitarbeiter
  // disparaissait sans que personne ait dit pourquoi. Le motif est demandé une
  // fois, à l'écran qui efface la rangée (`delPersonenZeile`, App.jsx), et il
  // arrive ici ; sans lui, la porte refuse d'effacer une réponse. Une rangée
  // dont rien ne part (seuls des décalages) n'a rien à justifier.
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 R2-47 — LA GARDE NE COUVRAIT QU'UN SEUL CHEMIN.
  //
  //  Le Gate Sweep lisait `if (r.zahl.entfernt && !sauberGrund)` et comptait le
  //  contrôle MISSING REASON comme VERT. Le banc, lui, le relevait FAIL
  //  (BEWEIS-BANC-2026-12-10 l.6 : « sans grund, l'écriture passe »), parce que
  //  cette condition ne regarde QUE le chemin où une réponse part. Les deux
  //  autres passaient sans motif : celui qui ne fait que DÉCALER — une
  //  Bestätigung change de clé, donc de rangée, et la décision d'un homme
  //  change de place sans que personne dise pourquoi — et celui qui ne trouve
  //  rien à faire, qui rendait « ok ».
  //
  //  Règle de Proprietaire pour cette campagne : une écriture refusée faute de motif
  //  l'est sur TOUS les chemins de la fonction. Le motif se demande une fois, à
  //  l'écran qui efface la rangée (`delPersonenZeile`, App.jsx l.9390-9398, qui
  //  pose « leere Zeile » quand la rangée ne porte aucun nom) : aucun appel de
  //  l'app n'arrive ici sans lui.
  // ------------------------------------------------------------
  /** Rend `{ verschoben, entfernt }`, ou `{ ..., refus: "ohne_grund" }`. */
  async zeileEntfernt(tag, bi, pi, grund = "") {
    if (!tag) return { verschoben: 0, entfernt: 0 };
    const sauberGrund = String(grund ?? "").trim();
    // BUGS-947 R2-47 (voir le bloc au-dessus) : le motif d'abord, sur TOUS
    // les chemins — y compris le simple décalage et le « rien à faire ».
    if (!sauberGrund) return { verschoben: 0, entfernt: 0, refus: "ohne_grund" };
    const conf2 = await sGet(CONF2_KEY, {});
    const r = nachZeilenLoeschungReindexieren({ weekTag: tag, speicher: { [CONF2_KEY]: conf2 || {} } }, bi, pi);
    const nach = await positionenNachziehen(tag, (sl) => abbildNachLoeschung(nachZeilenLoeschungReindexieren, tag, bi, pi, sl));   // D3 : retours et cas suivent la rangée (le motif est déjà exigé plus haut)
    if (!r.geaendert.length) return r.zahl;
    // La garde d'origine reste en place : elle est CITÉE par le registre
    // (gate-sweep.json, contrôle MISSING REASON) et par le banc du Wortlaut
    // 456 ③. Elle est désormais couverte par celle du dessus.
    if (r.zahl.entfernt && !sauberGrund) return { ...r.zahl, refus: "ohne_grund" };
    await positionsUmbau(() => sSet(CONF2_KEY, r.speicher[CONF2_KEY]));   // UMZUG U6 R9 : Zeilen-Löschung nummeriert um
    await spure({ aktion: "bestaetigungen_verschoben", ref: tag,
      // 18.10.2026 · train 4 — le motif vivait dans `details`, invisible à la
      // colonne Grund que l'écran du Verlauf relit : il monte au premier
      // étage, et reste dans details pour les lecteurs d'hier.
      ...(sauberGrund ? { grund: sauberGrund } : {}),
      vorher: `b${bi}:p>=${pi}`, nachher: `b${bi}:p>=${pi}-1`,
      details: { tag, block: bi, zeile: pi, ...r.zahl, rueckmeldungen: nach.rueck, faelle: nach.faelle, ...(sauberGrund ? { grund: sauberGrund } : {}) } });
    return r.zahl;
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const bestaetigungRepository = seriellesRepository(CONF2_KEY, _bestaetigungRepositoryRoh, { nurLesen: ["list"],
  // 17.09.2026 — domaine `bestaetigung` : « qui repond A LA PLACE du
  // Mitarbeiter ». Le Mitarbeiter qui repond pour lui-meme n'a pas de profil
  // Dispo — la garde se tait, exactement comme le domaine le dit.
  wache: torWache("bestaetigung"),
});
// PR-dispo-c-06 : l'instant du geste est frappé UNE fois, avant la file — le rejeu (409) garde le même.
{ const antwortSeriell = bestaetigungRepository.antwort;
  bestaetigungRepository.antwort = (args) => antwortSeriell(args && !args.gesteTs ? { ...args, gesteTs: new Date().toISOString() } : args); } try { conf2RejeuTorEinrichten(bestaetigungRepository, melde); } catch { /* bancs avec storage.js doublé : pas de porte de rejeu */ }   // CONF2-1 (b)

// ============================================================
//  Repository Rückmeldung WhatsApp + relances + planungs_faelle
//  (cahier §19 : erfasst par l'Einsatzplaner, PRÜFUNG et validation
//  par l'Einsatzleiter AVANT tout update du tableau — tout horodaté).
//  Sidecars KV purs (state:warueck / state:planungsfaelle /
//  state:erinner) — aucune clé v1 touchée ; en backend 'tables' les
//  conflits sont EN PLUS documentés dans la table P1 planungs_faelle
//  (best-effort : zuweisung_id nullable tant que le mapping P3 manque).
// ============================================================
// LOHN 18.11 · ticket M3 (b) (EIN seulement) : le retour saisi par l'écran (`erfassen` avec `nachConf2`) attend ICI sa
// validation, qui écrit state:conf2 PUIS state:warueck. conf2 refusée → rien rangé ; le second essai (même clef d'envoi) le reprend.
const AUSSTEHEND = new Map();
// M3 (OUI staging, avant la prod) : un retour saisi et pas encore rangé ne se perd pas en SILENCE — tant qu'il attend,
// quitter ou recharger la page demande confirmation (beforeunload) ; le hôte d'avertissement tombe dès que la file est vide.
export const AUSSTEHEND_WARNUNG = "Rückmeldung noch nicht gespeichert";
let ausstehendHoerer = null;
function ausstehendWache() {
  const w = typeof window !== "undefined" ? window : null;
  if (!w || typeof w.addEventListener !== "function") return;
  if (AUSSTEHEND.size && !ausstehendHoerer) {
    ausstehendHoerer = (e) => { if (e && typeof e.preventDefault === "function") e.preventDefault(); if (e) e.returnValue = AUSSTEHEND_WARNUNG; return AUSSTEHEND_WARNUNG; };
    w.addEventListener("beforeunload", ausstehendHoerer);
  } else if (!AUSSTEHEND.size && ausstehendHoerer) { w.removeEventListener("beforeunload", ausstehendHoerer); ausstehendHoerer = null; }
}
const ausstehendVon = (all, id) => ((all || []).some((r) => r.id === id) ? null : (AUSSTEHEND.get(id) || null));
const _rueckRepositoryRoh = {
  /** F3 C03 (30.11) : les Planungs-Fälle OUVERTS de toutes les semaines — lecture seule (clé bestaetigung:planungsfaelle_alle_1130, l'écran la lit). */
  async offeneFaelleAlle() { return offeneFaelleAlleWochen(await sGet(FAELLE_KEY, [])); },
  /** Tout ce que voit le board d'une semaine : retours, fälle, relances. */
  async uebersicht(tag) {
    const [rueck, faelle, erinner] = await Promise.all([
      sGet(RUECK_KEY, []), sGet(FAELLE_KEY, []), sGet(ERINNER_KEY, {})]);
    return {
      rueck: (rueck || []).filter((r) => r.tag === tag),
      faelle: (faelle || []).filter((f) => f.tag === tag),
      erinnerungen: nurWoche(erinner, tag),
    };
  },

  /** Erfassen (Einsatzplaner) : le retour rejoint la file — RIEN n'est appliqué.
   *  §3.4 : si le retour couvre une Schicht déjà terminée, on le dit TOUT DE
   *  SUITE plutôt qu'au moment de valider — la vraie barrière est dans
   *  `validieren` (rien ne s'applique sans passer par elle), celle-ci évite
   *  simplement de laisser saisir ce qui sera refusé. */
  async erfassen(rueck, { week, istEinsatzleiter = true, nachConf2 = false } = {}) {
    const rueckwirkend = !!(week && istRueckwirkend(week, rueck));
    if (rueckwirkend) {
      const fehler = rueckwirkendFehler({ istEinsatzleiter, grund: rueck.grund, quelle: rueck.quelle });
      if (fehler) throw new Error(fehler);
    }
    const all = await sGet(RUECK_KEY, []);
    // 23.09.2026 (Gate Sweep ⑦) — LE MÊME RETOUR NE SE TRANSCRIT PAS DEUX
    // FOIS. Le retour porte son identifiant dès sa fabrication
    // (`neueRueckmeldung`, « wr-<instant>-<hasard> ») ; un rejeu de la même
    // saisie — la commande relancée après une coupure, le même objet repassé
    // deux fois — l'ajoutait une seconde fois à la file. L'Einsatzleitung
    // aurait alors validé DEUX fois la même parole, et le Verlauf porté deux
    // `whatsapp_rueckmeldung_erfasst` pour un seul appel reçu. Déjà rangé :
    // on rend ce qui est rangé.
    const schon = rueck && rueck.id ? (all || []).find((r) => r && r.id === rueck.id) : null;
    if (schon) return schon;
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — LE MEME
    // RETOUR NE SE TRANSCRIT PAS DEUX FOIS, Y COMPRIS QUAND LA TRANSCRIPTION
    // EST NEUVE. La garde du dessus est armee par l'`id` du retour, et une
    // transcription a la main n'en apporte pas : elle en RECOIT un a sa
    // fabrication, et deux fabrications font deux ids. Mesure du banc rouge :
    // deux transcriptions de la meme parole posaient 2 retours dans la file de
    // l'Einsatzleitung, chacun se laissant valider — la maison croyait avoir
    // recu deux reponses d'un homme qui n'avait parle qu'une fois. L'envoi
    // porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de `todoSpeichern` l.334).
    const ruf = clean(rueck && rueck.clientRequestId) || null;
    const gleicherRuf = ruf
      && (all || []).find((r) => r && r.clientRequestId === ruf);
    if (gleicherRuf) return gleicherRuf;
    if (nachConf2 && rueck && rueck.id && erfassenNachConf2An()) {   // ticket M3 (b), EIN : rien rangé ici — `validieren` écrit conf2 PUIS state:warueck
      const wartet = Array.from(AUSSTEHEND.values()).find((x) => x.rueck.id === rueck.id || (ruf && x.rueck.clientRequestId === ruf));
      if (wartet) return wartet.rueck;
      const eintrag = ruf ? { ...rueck, clientRequestId: ruf } : rueck;
      AUSSTEHEND.set(eintrag.id, { rueck: eintrag, rueckwirkend }); ausstehendWache();
      return eintrag;
    }
    // Le champ n'entre que s'il a ete DIT : une transcription sans clef garde
    // la forme exacte qu'elle avait hier.
    await sSet(RUECK_KEY, [...(all || []), ruf ? { ...rueck, clientRequestId: ruf } : rueck]);
    // 03.09.2026 — n°158, DETTE DES ÉCRITURES MUETTES. La saisie était le
    // SEUL geste durable de ce magasin sans une ligne au Verlauf : ses deux
    // voisins immédiats tracent (`whatsapp_rueckmeldung_validiert`,
    // `..._verworfen`), et `befehle.js` justifiait le silence par « la trace
    // est portée par la validation, qui est la décision ». C'est vrai de
    // l'EFFET — rien ne s'applique ici — et faux du FAIT : quelqu'un vient
    // d'écrire une réponse À LA PLACE d'un Mitarbeiter, avec un canal
    // (WhatsApp, téléphone) et, si la Schicht est déjà passée, un motif
    // qu'exige `rueckwirkendFehler`. Un retour saisi puis JAMAIS validé —
    // ou verworfen — ne laissait alors aucune trace universelle de qui
    // l'avait transcrit ni d'où il venait, alors que le §3.4 promet que
    // « le motif et le canal restent dans le dossier ». On trace le FAIT
    // (vorher rien → nachher « offen », l'état de la file), pas l'effet.
    await spure({ aktion: "whatsapp_rueckmeldung_erfasst",
      akteur: (rueck && rueck.erfasst_von) || null,
      vorher: null, nachher: "offen",
      grund: (rueck && rueck.grund) || null,
      ref: { tag: rueck && rueck.tag, name: rueck && rueck.name, rueckId: rueck && rueck.id },
      details: { antwort: (rueck && rueck.antwort) || null, quelle: (rueck && rueck.quelle) || null,
        umfang: (rueck && rueck.umfang) || null, schichtKey: (rueck && rueck.schichtKey) || null,
        empfangen_am: (rueck && rueck.empfangen_am) || null, rueckwirkend } });
    return rueck;
  },

  /** Relance groupée : horodate une Erinnerung par MA (stufe = 1 + länge).
   *
   *  « La relance n'est pas idempotente au rejeu : un double-clic fait passer
   *  l'escalade de 1 à 3 » (02.09.2026, agents). Rien ne comparait, donc rien
   *  ne pouvait dédoublonner : deux appels du MÊME geste (double-clic, F5
   *  pendant l'envoi, retry hors-ligne rejoué à la reconnexion) empilaient le
   *  MÊME horodatage sous la même clé, et `stufeFuer` sautait de 1 à 3 —
   *  c'est-à-dire directement à l'escalade Teamleiter — pour un homme relancé
   *  une seule fois. Le verrou `busy` de l'écran est un useState : il protège
   *  l'écran, pas le magasin. RÈGLE RETENUE PAR PROPRIETAIRE (02.09.2026) : bug
   *  franc — deux relances du même instant comptent pour UN cran. Le geste,
   *  pas le nombre d'appels ni le nombre de cellules : deux orthographes d'un
   *  même nom retombent sur la même clé (n°345) et n'y posent qu'un rappel.
   *
   *  Doctrine n°158 : cette écriture fait bouger le compteur d'escalade vers
   *  l'alerte Teamleiter — elle laisse donc sa ligne au Verlauf, comme toutes
   *  les autres écritures de ces deux repositories. */
  async erinnern(tag, namen, jetzt = new Date()) {
    const erinner = await sGet(ERINNER_KEY, {});
    const ts = jetzt.toISOString();
    const neu = { ...(erinner || {}) };
    const erinnert = [];
    for (const n of namen || []) {
      const k = wKey(tag, n);
      const bisher = neu[k] || [];
      // 16.10.2026 · BUGS-947 JOSAN-V2-F09 / S098-3 — LE REJEU N'EST PAS
      // SEULEMENT L'INSTANT EXACT. La comparaison portait sur l'horodatage à
      // la milliseconde : deux appels du même geste (double-clic sur le lien
      // WhatsApp de la ligne, qui n'a aucun verrou `busy`, F5 pendant l'envoi,
      // retry hors-ligne rejoué) tombent presque jamais sur la MÊME
      // milliseconde — ils empilaient donc deux crans pour un homme relancé
      // une seule fois, et `stufeFuer` sautait à l'escalade Teamleiter. La
      // règle de Proprietaire parle du GESTE : on dédoublonne sur une FENÊTRE.
      if (bisher.some((b) => Math.abs(Date.parse(ts) - Date.parse(b)) < REJEU_FENSTER_MS)) continue;
      neu[k] = [...bisher, ts];
      erinnert.push(n);
    }
    // Le retour reste ce qu'il a toujours dit : COMBIEN DE MA la relance
    // visait. Le dédoublonnage porte sur le compteur d'escalade stocké, pas
    // sur ce qu'on annonce à celui qui vient de cliquer.
    if (erinnert.length) {
      await sSet(ERINNER_KEY, neu);
      await spure({ aktion: "bestaetigung_erinnert", ref: { tag },
        details: { namen: erinnert, anzahl: erinnert.length, erinnert_am: ts } });
    }
    return (namen || []).length;
  },
  /** 25.12.2026 — un rappel repris (« Rückgängig » du Zwilling) : son cran, et lui seul (`ts` = l'heure de ce geste), sort du compteur ; sinon la personne reste « gerade erinnert » et monte d'un cran
   *  vers le Teamleiter pour un message qu'elle n'a plus. Rend le nombre de personnes. */
  async erinnerungZurueck(tag, namen, ts) {
    const neu = { ...((await sGet(ERINNER_KEY, {})) || {}) }, raus = [];
    for (const n of namen || []) { const k = wKey(tag, n), da = neu[k] || []; if (!da.includes(ts)) continue; const rest = da.filter((x) => x !== ts); if (rest.length) neu[k] = rest; else delete neu[k]; raus.push(n); }
    if (raus.length) { await sSet(ERINNER_KEY, neu); await spure({ aktion: "bestaetigung_erinnert_zurueck", ref: { tag }, details: { namen: raus, anzahl: raus.length, erinnert_am: ts } }); }
    return raus.length;
  },

  /** 12.10.2026 — Proprietaire : « le chemin retour doit pouvoir se faire ».
   *  Reprend une décision validée : chaque Schicht qu'elle a écrite retrouve
   *  son entrée d'avant (`vorher`), sauf celles auxquelles quelqu'un a
   *  répondu depuis (`nimmRueckZurueck`). Le retour reste au registre, marqué
   *  « zurueckgenommen », et le Verlauf le dit.
   *  @rueckweg validieren — une décision reprise se redécide par le même geste. */
  async zuruecknehmen({ id, week, entschiedenVon, grund }) {
    // 17.10.2026 (BUGS-947 · train 4, G2) — REPRENDRE UNE DECISION VALIDEE
    // EXIGE SON MOTIF (n°228 : tout chemin de retour porte le sien) : des
    // Schichten retrouvent leur etat d'avant, et le Verlauf doit pouvoir
    // dire POURQUOI. Le refus precede toute lecture.
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const all = await sGet(RUECK_KEY, []);
    const rueck = (all || []).find((r) => r.id === id && r.st === "validiert");
    if (!rueck || !week || !rueck.vorher) return null;
    const conf2 = await sGet(CONF2_KEY, {});
    const k = wKeyFuerEintrag(conf2, rueck.tag, rueck.name, rueck.maId);   // A22
    const alt = conf2[k] || { schichten: {} };
    const { schichten, wiederhergestellt, uebersprungen } = nimmRueckZurueck(alt.schichten, rueck); await monatGeschlossenSperre(week, wiederhergestellt);   // AUDIT2-1113 A2-gestes-03
    const ts = new Date().toISOString();
    if (wiederhergestellt.length)
      await sSet(CONF2_KEY, { ...conf2, [k]: { ...alt, ts, schichten } });
    await sSet(RUECK_KEY, (all || []).map((r) => r.id === id
      ? { ...r, st: "zurueckgenommen", zurueckgenommen_von: entschiedenVon || "",
          zurueckgenommen_am: ts, zurueckgenommen_grund: clean(grund),
          wiederhergestellt, nicht_zurueck: uebersprungen }
      : r));
    await spure({ aktion: "whatsapp_rueckmeldung_zurueckgenommen", akteur: entschiedenVon || null,
      vorher: "validiert", nachher: "zurueckgenommen", grund: clean(grund),
      ref: { tag: rueck.tag, name: rueck.name, rueckId: id },
      details: { antwort: rueck.antwort, wiederhergestellt: wiederhergestellt.length,
        uebersprungen: uebersprungen.length } });   void import("./zurueckGlocke.js").then((m) => m.bitteBestaetigenWiederSetzen({ tag: rueck.tag, name: rueck.name, week, schichtKeys: m.wiederOffenNachRueck(schichten, wiederhergestellt) })).catch(() => {});   // M8 nuit 21.11 (n°63) : idem, pour les Schichten rendues « offen »
    return { rueck: { ...rueck, st: "zurueckgenommen", zurueckgenommen_am: ts },
      wiederhergestellt, uebersprungen };
  },

  /** Validation Einsatzleiter : applique le statut (quelle:'whatsapp') sur les
   *  Schichten couvertes en LAST-WRITE-WINS (Wortlaut 18.07 : la dernière
   *  décision gagne, quelle que soit la source ; le MA peut toujours re-changer).
   *  Plus de blocage ni de planungs_fall décisionnel : une décision app
   *  strictement plus récente reste simplement gagnante (uebersprungen). */
  /** @rueckweg verwerfen — valider et écarter sont les deux faces du même cas. */
  async validieren({ id, week, entschiedenVon, maId = null }) {
    const all = await sGet(RUECK_KEY, []);
    const rueck = (all || []).find((r) => r.id === id && r.st === "offen") || (ausstehendVon(all, id) || {}).rueck;   // M3 (b)
    if (!rueck || !week) return null;
    // §3.4 — LA BARRIÈRE EST ICI, parce que c'est ici que le retour prend
    // effet. Valider un retour qui couvre une Schicht déjà travaillée, c'est
    // écrire une confirmation à la place de quelqu'un qui ne peut plus
    // répondre : le motif et le canal doivent rester dans le dossier.
    // Une Schicht à venir n'est pas concernée — le MA peut encore répondre.
    if (istRueckwirkend(week, rueck)) {
      const fehler = rueckwirkendFehler({ istEinsatzleiter: true,
        grund: rueck.grund, quelle: rueck.quelle });
      if (fehler) throw new Error(fehler);
    }
    const [conf, conf2] = await Promise.all([sGet(CONF_KEY, {}), sGet(CONF2_KEY, {})]);
    const k = wKeyFuerEintrag(conf2, rueck.tag, rueck.name, rueck.maId);   // A22
    const alt = conf2[k] || { schichten: {} };
    const alle = weekEinsaetze(week)
      // n°321 : même appariement que `rueck.js` — retour SAISI contre cellule.
      .filter((e) => (e.wirk.zaehlt || e.unbestaetigt) && gehoertPerson(e, rueck))
      .map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) }));
    const vorbeiAusgelassen = [];   // D2 (POUR PROPRIETAIRE, interrupteur AUS) : « Ganze Woche abgelehnt » ne touche pas une Schicht déjà terminée quand le MA a parlé
    const anwendungen = gedeckteEinsaetze(week, rueck)
      .filter((e) => { if (!wocheAblehnungNurKommend(rueck)) return true; const en = schichtEnde(e, week.monday); const gesagt = new Date(rueck.empfangen_am || rueck.erfasst_am || Date.now()); if (en && Number.isFinite(gesagt.getTime()) && en <= gesagt) { vorbeiAusgelassen.push(sKey(e)); return false; } return true; })
      .map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) }));
    const basis = materialisiereLegacy({ ...alt.schichten }, v1(conf, k, rueck, rueck.maId), alle, k in conf2);
    const jetzt = new Date();
    const { schichten, angewendet, uebersprungen } = wendeRueckAn(basis, rueck, anwendungen); await monatGeschlossenSperre(week, sperreAlleSchichtenAn() ? anwendungen.map((a) => a.schichtKey) : angewendet);   // AUDIT2-1113 A2-gestes-03 : un mois clos ne bouge plus, par AUCUNE porte · T42 (rueck:sperre_alle_schichten, AUS) : EIN, toutes les Schichten couvertes, sautées comprises
    if (angewendet.length)
      await sSet(CONF2_KEY, { ...conf2, [k]: { ...alt, ...(rueck.maId ? nameFuerEintrag(k, rueck.tag, rueck.name) : {}), ts: jetzt.toISOString(), schichten } });
    // 12.10.2026 — l'état d'AVANT, Schicht par Schicht : c'est lui que le
    // chemin retour (`zuruecknehmen`) remet en place. `null` = sans réponse.
    const vorher = Object.fromEntries(angewendet.map((sk) => [sk, basis[sk] && basis[sk].rueck_id === id ? (schichten[sk].davor || null) : (basis[sk] || null)]));   // PR-gf-c-14 : au rejeu, l'entrée de CE retour n'est pas un « avant »
    // décision horodatée / tracée sur le retour
    const ts = jetzt.toISOString();
    const wartend = ausstehendVon(all, id);   // ticket M3 (b) : saisi, pas encore rangé (EIN)
    const entschieden = (r) => ({ ...r, st: "validiert", entschieden_von: entschiedenVon || "", entschieden_am: ts, angewendet, uebersprungen, vorher, ...(vorbeiAusgelassen.length ? { vorbei_ausgelassen: vorbeiAusgelassen } : {}) });
    if (wartend) {   // ticket M3 (b), EIN : conf2 a passé — le retour entre dans state:warueck déjà validé, puis la ligne erfasst du Verlauf
      await sSet(RUECK_KEY, [...(all || []), entschieden(rueck)]);
      AUSSTEHEND.delete(id); ausstehendWache();
      await spure({ aktion: "whatsapp_rueckmeldung_erfasst", akteur: rueck.erfasst_von || null, vorher: null, nachher: "offen", grund: rueck.grund || null,
        ref: { tag: rueck.tag, name: rueck.name, rueckId: rueck.id },
        details: { antwort: rueck.antwort || null, quelle: rueck.quelle || null, umfang: rueck.umfang || null, schichtKey: rueck.schichtKey || null,
          empfangen_am: rueck.empfangen_am || null, rueckwirkend: wartend.rueckwirkend } });
    } else
    await sSet(RUECK_KEY, (all || []).map((r) => r.id === id
      ? entschieden(r)
      : r));
    await spure({ aktion: "whatsapp_rueckmeldung_validiert", akteur: entschiedenVon || null,
      vorher: "offen", nachher: "validiert",
      ref: { tag: rueck.tag, name: rueck.name, rueckId: id },
      details: { antwort: rueck.antwort, angewendet: angewendet.length,
        uebersprungen: uebersprungen.length, ...(vorbeiAusgelassen.length ? { vorbeiAusgelassen: vorbeiAusgelassen.length } : {}) } });
    // 12.10.2026 — Wortlaut 477, « la cloche tombe quand la réponse est
    // donnée, quel que soit le chemin » : la carte du plan, la cloche et
    // « Ganze Woche » la soldaient, la réponse inscrite ici par l'Einsatzleitung
    // non. Vérifié en production : une personne confirmée par l'Einsatzleitung
    // gardait « Bitte bestätigen » et ses boutons dans son app. Toute Schicht
    // couverte est répondue (appliquée, ou sautée parce qu'une réponse plus
    // récente existe déjà). Best-effort, comme ailleurs (doctrine B).
    if (maId && anwendungen.length)
      await schichtenGlockenErledigen(anwendungen.map((a) => {
        const m = String(a.schichtKey || "").match(/^b(\d+):t(\d+)/);
        return m ? { maId, ziel: { weekTag: rueck.tag, block: Number(m[1]), tag: Number(m[2]) } } : null;
      }).filter(Boolean));
    return { rueck: { ...rueck, st: "validiert", entschieden_am: ts }, angewendet, uebersprungen, vorbeiAusgelassen };
  },

  /** Refus Einsatzleiter : le retour est rejeté, rien n'est appliqué (tracé).
   *
   *  04.09.2026 (règle de Proprietaire, audit A1-20) — l'écran demande désormais un
   *  MOTIF avant de jeter la réponse d'un Mitarbeiter. Il se garde sur le
   *  retour et part au Verlauf : sans lui, le registre dirait « verworfen »
   *  sans que personne puisse dire pourquoi la parole du MA n'a pas été
   *  retenue. Le paramètre est facultatif — les appels d'avant ce jour
   *  continuent de fonctionner et écrivent simplement `null`.
   *
   *  @grund-am-schirm modules/bestaetigung/components/UnbestaetigtBoard.jsx
   *
   *  23.09.2026 (Gate Sweep ⑤) — LE MOT SE DEMANDE À L'ÉCRAN, et c'est une
   *  décision mesurée : le banc bauD (« un appel SANS motif reste possible :
   *  le paramètre est facultatif ») la tient. La boîte de l'écran nommé
   *  ci-dessus exige le motif (`eingabe.pflicht`, bouton OK mort tant que le
   *  champ est vide — components/Bestaetigen.jsx:46) et la porte l'écrit dès
   *  qu'il vient (`entscheid_grund`). */
  async verwerfen({ id, entschiedenVon, grund = null }) {
    const all = await sGet(RUECK_KEY, []);
    const alt = (all || []).find((r) => r.id === id && r.st === "offen");
    // 23.09.2026 (Gate Sweep ⑦) — UN RETOUR DÉJÀ ÉCARTÉ (ou déjà validé) NE
    // SE REJETTE PAS UNE SECONDE FOIS. Le second clic relisait la file, n'y
    // trouvait plus rien d'ouvert, et réécrivait quand même tout le magasin :
    // une version de plus, et une écriture qui pouvait écraser la décision
    // d'un collègue posée entre-temps. Rien d'ouvert : rien à écrire.
    if (!alt) return null;
    const ts = new Date().toISOString();
    await sSet(RUECK_KEY, (all || []).map((r) => r.id === id && r.st === "offen"
      ? { ...r, st: "verworfen", entschieden_von: entschiedenVon || "", entschieden_am: ts,
          entscheid_grund: (grund && String(grund).trim()) || null }
      : r));
    if (alt)
      await spure({ aktion: "whatsapp_rueckmeldung_verworfen", akteur: entschiedenVon || null,
        vorher: "offen", nachher: "verworfen",
        grund: (grund && String(grund).trim()) || null,
        ref: { tag: alt.tag, name: alt.name, rueckId: id } });
  },

  /** Clôture d'un planungs_fall (aligné sur l'enum P1 offen/entschieden).
   *
   *  « Clore un planungs_fall se fait en silence, alors que son ouverture est
   *  tracée » (02.09.2026, agents) : la bascule qui OUVRE le cas écrit sa ligne
   *  (`abwesenheit_abgeglichen`), la clôture n'écrivait rien — un dossier qui
   *  s'ouvre au journal et se ferme en dehors. Doctrine n°158 : une écriture
   *  sans trace est une faute. */
  async fallErledigt(id, entschiedenVon) {
    const all = await sGet(FAELLE_KEY, []);
    const ts = new Date().toISOString();
    const alt = (all || []).find((f) => f.id === id);
    // 23.09.2026 (Gate Sweep ⑦) — UN CAS DÉJÀ TRANCHÉ NE SE TRANCHE PAS
    // DEUX FOIS. Le second clic sur « erledigt » réécrivait `entschieden_von`
    // et `entschieden_am` : le dossier disait alors que le SECOND clic avait
    // décidé (l'heure et parfois la main changeaient), et le Verlauf portait
    // deux `planungs_fall_entschieden` « entschieden → entschieden ». Le cas
    // introuvable n'a rien à écrire non plus.
    if (!alt || alt.status === "entschieden") return alt || null;
    await sSet(FAELLE_KEY, (all || []).map((f) => f.id === id
      ? { ...f, status: "entschieden", entschieden_von: entschiedenVon || "", entschieden_am: ts }
      : f));
    if (alt)
      await spure({ aktion: "planungs_fall_entschieden", akteur: entschiedenVon || null,
        vorher: alt.status || "offen", nachher: "entschieden",
        ref: { tag: alt.tag, name: alt.name, fallId: id },
        details: { quelle: alt.quelle || null, schichtKey: alt.schichtKey || null } });
    if (alt.quelle === "abwesenheit") glockenErledigt([`abwesenheit-konflikt:${alt.tag}:${alt.schichtKey}`]);   // A5 (23.12, clé glocke:erledigt_sieben_1223) : le cas est tranché
  },

  /** A2 — réconcilie les absences avec les Zuweisungen VERTES d'une semaine :
   *  chaque Zuweisung bestätigt dont le MA est absent (Urlaub/Krank genehmigt
   *  ou state:verf 'nein') ce jour-là repasse en « pendeln », un planungs_fall
   *  documente le conflit (quelle:'abwesenheit', visible Admin/GF/Teamleiter/
   *  Einsatzleiter) et l'Einsatzleiter est notifié (routage strict).
   *  Idempotent : un fall OUVERT existant (tag|name|schichtKey) n'est pas
   *  recréé — et une entrée déjà repassée pendeln ne redéclenche pas (seul le
   *  vert bascule). N'écrit RIEN sans conflit neuf (pas de boucle de rendu).
   *    istAbwesend(name, maId, isoTag) → raison | falsy · maId(name) → id */
  async abwesenheitAbgleichen({ week, istAbwesend, maId, jetzt = new Date(), nur = null, nurLesen = false }) {   /* Z4 25.12. (ordre du Chef : le plan ne change jamais tout seul), clé planung:nur_einsatzleitung_1225 : sans `nur` (l'écran qui s'ouvre), rien ne s'écrit ; lib/vernetzung/wirkung/abwesendMitJa1225.js en fait un ordre, son Ja passe `nur`. `nurLesen` : les conflits, sans écrire. */
    if (!week || !week.tag || typeof istAbwesend !== "function")
      return { faelle: [], notifs: [], ...(nurLesen ? { konflikte: [] } : {}) };
    if (!nur && !nurLesen && nurVorschlagAn()) return { faelle: [], notifs: [] };
    // AUD-D19-G1-004 (04.11.2026) : le rapprochement automatique écrivait
    // state:conf2 et state:planungsfaelle AVANT tout geste (l'écran le lance en
    // s'ouvrant). Il attend le premier geste ou la fin du chargement, PUIS lit :
    // idempotent, il ne perd rien à partir quelques secondes plus tard.
    await nachLadefenster();
    const [conf, conf2, bestand] = await Promise.all([
      sGet(CONF_KEY, {}), sGet(CONF2_KEY, {}), sGet(FAELLE_KEY, [])]);
    const statusMap = wochenStatus(week, conf, conf2);
    // PS-05 (07.11.2026) : jamais une Schicht d'un mois clos. Les mois clos se
    // lisent dans state:monatsabschluss (abschluss/repository.js ABSCHLUSS_KEY) ;
    // illisible → tout est réputé clos (fail-closed : un écrivain automatique
    // ne fabrique pas un changement de paie dans le doute).
    // M3.perf-plan (11.11) : le filtre « mois clos » ne fait qu'ENLEVER des conflits. Sans candidat même
    // mois ouverts, rien à basculer : on ne relit pas state:monatsabschluss (GET + eigen_lesen à chaque ouverture du Wochenplan Dispo).
    if (!abwesenheitsKonflikte(week, statusMap, istAbwesend, maId, { geschlossen: () => false }).length) return { faelle: [], notifs: [], ...(nurLesen ? { konflikte: [] } : {}) };
    let abschluss = null;
    try { abschluss = await sGet("state:monatsabschluss", {}); } catch { abschluss = null; }
    const geschlossen = (monat) => !abschluss || typeof abschluss !== "object"
      || ((abschluss[monat] || {}).status === "geschlossen");
    // lohn:krank_tag_antwort_1224 : une Schicht qui porte la réponse « a travaillé » ou « parti malade » n'est plus un conflit ; la rendre « noch unsicher » lui ôterait ses heures. Réponses pas lues : rien n'est touché.
    let beantwortet = null;
    if (krankTagAn()) try { beantwortet = krankTagBeantwortet(await sGet("state:durchfuehrung", {}), week.tag); } catch { return { faelle: [], notifs: [], ...(nurLesen ? { konflikte: [] } : {}) }; } try { const m = await import("../lohn/abwesendSofort1224.js"); if (m.abwesendSofortAn()) { const vor = beantwortet, [durchfuehrung, ist] = await Promise.all([sGet("state:durchfuehrung", {}), sGet("state:ist", {})]); beantwortet = (e) => !!(vor && vor(e)) || m.arbeitBelegt(e, week.tag, { durchfuehrung, ist }); } } catch { return { faelle: [], notifs: [], ...(nurLesen ? { konflikte: [] } : {}) }; }   // lohn:abwesend_sofort_1224 : belegte Arbeit bleibt bezahlt
    const alleKonflikte = abwesenheitsKonflikte(week, statusMap, istAbwesend, maId, { geschlossen, beantwortet }), konflikte = nur ? [] : alleKonflikte; if (nur) for (const k of alleKonflikte) if (await nur(k)) konflikte.push(k);
    if (!konflikte.length || nurLesen) return { faelle: [], notifs: [], ...(nurLesen ? { konflikte } : {}) };
    // dédup sur les fälle « abwesenheit » ENCORE ouverts (un conflit re-jugé
    // après clôture peut légitimement re-remonter).
    const offen = new Set((bestand || [])
      .filter((f) => f.quelle === "abwesenheit" && f.status === "offen")
      .map((f) => `${f.tag}|${f.name}|${f.schichtKey}`));
    const ts = jetzt.toISOString();
    const neuConf2 = { ...conf2 };
    const neueFaelle = [];
    const notifs = [];
    const vorher = []; const geschrieben = new Set();   // P3 P48 : les statuts réellement écrits, pour la trace
    for (const k of konflikte) {
      const dk = `${k.tag}|${k.name}|${k.schichtKey}`;
      if (offen.has(dk)) continue;
      offen.add(dk);
      const nr = (nachMaIdAn() && k.maId) || null, wk = nr ? wKeyFuerEintrag(neuConf2, k.tag, k.name, nr) : wKeySuchen(neuConf2, k.tag, k.name, null) || wKey(k.tag, k.name);   // A22 ; abwesenheit:nach_maid_1224 : la semaine de CETTE personne, pas celle de son homonyme
      const alt = neuConf2[wk] || { schichten: {} };
      // ------------------------------------------------------------
      //  16.10.2026 · BUGS-947 S098-4 — LA BASCULE AUTOMATIQUE FAISAIT ROUGIR
      //  TOUTE LA SEMAINE.
      //
      //  Cette porte écrivait la PREMIÈRE entrée conf2 de la semaine d'un
      //  homme — avec la seule Schicht passée en « pendeln » — sans jamais
      //  déplier la confirmation v1 qui couvrait les autres. `statusFuer`
      //  (logic.js) rendait alors « offen » pour chacune des autres : un
      //  conflit d'absence sur UN jour repeignait la semaine entière en
      //  rouge, et la Disposition relançait un homme qui avait répondu.
      //  On déplie d'abord, comme `antwort` et `validieren` le font.
      // ------------------------------------------------------------
      const seine = weekEinsaetze(week)
        .filter((e) => (e.wirk.zaehlt || e.unbestaetigt) && gleicherName(e.name, k.name))
        .map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) }));
      const basis = materialisiereLegacy({ ...alt.schichten }, v1(conf, wk, k, nr), seine, wk in conf2);   // HF 19.11
      //  P3 P48 (14.11.2026) : « abgelehnt » pour un jour STRICTEMENT à venir, sous
      //  `abwesenheit:kollision_zukunft_abgelehnt` ; « pendeln » partout ailleurs, et
      //  partout sous AUS. Le fall, la cloche et la trace disent le MÊME mot que l'entrée.
      const st48 = abwesenheitStatusFuer(k, jetzt);
      geschrieben.add(st48); vorher.push({ k: wk, schichtKey: k.schichtKey, alt: basis[k.schichtKey] || null, ts });
      neuConf2[wk] = { ...alt, ...(nr ? nameFuerEintrag(wk, k.tag, k.name) : {}), ts, schichten: { ...basis,
        [k.schichtKey]: { st: st48, ts, quelle: "app", grund: abwesenheitGrundFuer(k, st48) } } };
      neueFaelle.push({
        id: uid(), tag: k.tag, name: k.name, schichtKey: k.schichtKey, day: k.day,
        beschreibung: abwesenheitFallText(k, st48), status: "offen",
        quelle: "abwesenheit", created_at: ts,
      });
      notifs.push(abwesenheitNotif(k, st48));
      { const maN = abwesenheitMaNotif(k); if (maN) notifs.push(maN); }   // AUD-D05-G2-007
    }
    if (!neueFaelle.length) return { faelle: [], notifs: [] };
    await sSet(CONF2_KEY, neuConf2);
    if (lesungVollstaendigAn()) { try { setBestaetigungsTor({ conf2: schluesselKarteNormalisieren(neuConf2) }); } catch { /* hors app */ } }   // C2-PLAN-QUELLEN 1222 : la porte voit ce que l'app vient d'écrire (sans cela : l'ancien « bestätigt » jusqu'à la prochaine lecture)
    await sSet(FAELLE_KEY, [...(bestand || []), ...neueFaelle]);
    // Changement de statut AUTOMATIQUE (vert → pendeln) : tracé comme tel.
    await spure({ aktion: "abwesenheit_abgeglichen", akteur: "System", rolle: "system",
      vorher: "bestaetigt", nachher: [...geschrieben].sort().join("+") || "pendeln",   // P3 P48 : le vrai statut, pas « pendeln » en dur
      ref: { tag: week.tag },
      details: { anzahl: neueFaelle.length,
        betroffen: neueFaelle.map((f) => `${f.name} ${f.schichtKey}`) } });
    // best-effort : table P1 en backend 'tables' (même schéma que validieren)
    if (dualSchreiben()) {
      try {
        const supabase = await sb();
        // 16.10.2026 · BUGS-947 S097-8 — supabase ne LÈVE pas : il rend
        // `{ error }`. Un refus RLS ou une contrainte violée passait donc en
        // silence, et le `catch` d'à côté n'attrapait rien. Le KV porte le
        // cas, c'est pourquoi on ne fait que le DIRE ; mais on le dit.
        const { error } = await supabase.from("planungs_faelle")
          .insert(neueFaelle.map((f) => ({ beschreibung: f.beschreibung, status: "offen" })));
        if (error) console.error("[abwesenheit] planungs_faelle", error);
      } catch (e) { console.error("[abwesenheit] planungs_faelle", e); }
    }
    try { await notificationsRepository.sendeAlle(notifs); } catch (e) { console.warn("[bestaetigung] notifications", e); }   // A5 (23.12) : un appel pour toutes, plus un par cloche ; tombé faute de réseau, le lot attend sur l'appareil
    try {
      queryClient.invalidateQueries({ queryKey: ["bestaetigung", week.tag] });
      queryClient.invalidateQueries({ queryKey: ["unbestaetigt", week.tag] });
    } catch { /* hors React */ }
    return { faelle: neueFaelle, notifs, ...(nur ? { vorher } : {}) };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
// Bloc 27b (n°85 SYNCHRONISATION) : validieren/abwesenheitAbgleichen écrivent
// AUSSI le magasin des confirmations (CONF2_KEY). Sous une file à part
// (RUECK_KEY), une réponse in-app simultanée à une validation WhatsApp se
// perdait (lost update). Une seule file — celle des confirmations — protège
// les deux magasins ; le débit ne compte pas ici, l'exactitude oui.
export const rueckRepository = seriellesRepository(CONF2_KEY, _rueckRepositoryRoh, { nurLesen: ["uebersicht", "offeneFaelleAlle"],   // audit 11.11 (M2) : « list » n'existe pas ici — la lecture du board faisait la queue derrière chaque écriture (jusqu'à 8 s derrière abwesenheitAbgleichen)
  // 17.09.2026 — meme domaine que les confirmations : c'est le meme magasin
  // et le meme metier (le retour de la Schicht).
  wache: torWache("bestaetigung", {
    ohneWache: ["uebersicht", "offeneFaelleAlle"],   // F3 C03 : une lecture, comme uebersicht
  }),
});
{ const inDerFile = rueckRepository.abwesenheitAbgleichen; rueckRepository.abwesenheitAbgleichen = async (...a) => { await nachLadefenster(); return inDerFile(...a); }; }   // revue 11.11 (D5) : la fenêtre de chargement (≤ 8 s) s'attend DEVANT la file de state:conf2 — dedans, elle retenait toute confirmation et le verrou
ausfallRepoAnmelden(rueckRepository);   // rouge-t3 (13.12) : le dépôt s'annonce au pont Ausfall du Zwilling ; rien n'est posé tant que la clé zwilling:ein_zustand_1213 n'a pas demandé le pont (AUS = hier)

// ============================================================
//  Seed DÉMO — la semaine courante montre les 4 états (recette) :
//    Mitarbeiter 115  → bestätigt (vert, cohérent avec state:conf seedé)
//    Mitarbeiter 84     → pendeln (orange)
//    Mitarbeiter 90      → abgelehnt + motif (rouge — colle à sa Krankmeldung)
//    Mitarbeiter 114      → bestätigt sur une ANCIENNE version → geändert (orange,
//                       bandeau « Geändert » : Uhrzeit puis Ort modifiés)
//    Mitarbeiter 71 → aucune réponse → offen (rouge « non répondu »)
// ============================================================
export function seedeDemoBestaetigung(week, jetzt = new Date()) {
  if (!week || !week.tag) return;
  const vor = (h) => new Date(jetzt.getTime() - h * 3600000).toISOString();
  const E = weekEinsaetze(week).filter((e) => e.wirk.zaehlt || e.unbestaetigt);
  const conf2 = {};
  const setz = (name, st, extra = {}, ts = vor(5)) => {
    const eigene = E.filter((e) => gleicherName(e.name, name));   // n°320
    if (!eigene.length) return;
    const schichten = {};
    for (const e of eigene) {
      const snap = schnappschuss(e, week.monday);
      const eintrag = { st, ts, quelle: "app", ...extra };
      if (st === "bestaetigt") { eintrag.v = fingerprint(snap); eintrag.snap = snap; }
      schichten[sKey(e)] = eintrag;
    }
    conf2[wKey(week.tag, name)] = { ts, schichten };
  };
  setz("Enno Sandmark", "bestaetigt", {}, vor(26));
  setz("Linus Tannreich", "pendeln", {}, vor(3));
  setz("Sverre Morgental", "abgelehnt", { grund: "Bin krank — AU kommt" }, vor(2));
  // Mitarbeiter 114 : confirmé AVANT la modification du plan → geändert.
  const fn = E.filter((e) => e.name === "Arvid Brachfeld");
  if (fn.length) {
    const schichten = {};
    fn.forEach((e, i) => {
      const alt = schnappschuss(e, week.monday);
      if (i === 0) alt.u = "06:00-14:00";              // Uhrzeit geändert
      else if (i === 1) alt.b = alt.b + " (Süd)";      // Ort geändert
      schichten[sKey(e)] = { st: "bestaetigt", ts: vor(30), quelle: "app",
        v: fingerprint(alt), snap: alt };
    });
    conf2[wKey(week.tag, "Arvid Brachfeld")] = { ts: vor(30), schichten };
  }
  // Mitarbeiter 71 : volontairement absent → offen.
  sSet(CONF2_KEY, conf2);
  // ---- Retours WhatsApp en attente de validation (recette Einsatzleiter) :
  //   Timon — « Woche bestätigt » reçu APRÈS son pendeln → validable sans conflit.
  //   Milan — « bestätigt » reçu AVANT son refus app (vor 2 h, plus récent)
  //           → à la validation : conflit → planungs_fall documenté.
  const rueck = [];
  // §3.4 : motif + source renseignés — la semaine de démo contient des
  // Schichten déjà passées, et sur celles-là la validation les exige.
  if (E.some((e) => e.name === "Linus Tannreich"))
    rueck.push({ id: "wr-demo-timon", tag: week.tag, name: "Linus Tannreich",
      umfang: "woche", schichtKey: null, antwort: "bestaetigt",
      grund: "Antwort kam per Sprachnachricht, App-Zugang gesperrt", quelle: "whatsapp",
      empfangen_am: vor(1), erfasst_von: "Einsatzplanung (Demo)", erfasst_am: vor(1), st: "offen" });
  const milan = E.find((e) => e.name === "Sverre Morgental");
  if (milan)
    rueck.push({ id: "wr-demo-milan", tag: week.tag, name: "Sverre Morgental",
      umfang: "schicht", schichtKey: sKey(milan), antwort: "bestaetigt",
      grund: "telefonisch zugesagt, danach in der App abgelehnt", quelle: "telefon",
      empfangen_am: vor(4), erfasst_von: "Einsatzplanung (Demo)", erfasst_am: vor(4), st: "offen" });
  sSet(RUECK_KEY, rueck);
  sSet(FAELLE_KEY, []);
  sSet(ERINNER_KEY, {});
  try {
    queryClient.invalidateQueries({ queryKey: ["bestaetigung"] });
    queryClient.invalidateQueries({ queryKey: ["unbestaetigt"] });
  } catch { /* hors React */ }
}
/** JUMEAU-2 (24.12.2026) — les portes nues pour rueckweg1224.js : lui tient déjà la file et la garde du droit. */
export const bestaetigungTueren1224 = Object.freeze({ woche: _bestaetigungRepositoryRoh, rueck: _rueckRepositoryRoh });
// SMART · KETTE 26.12 (clé smart:kette_klar_1226 ; AUS : rien n'est chargé) : la réponse d'un remplaçant arrive aussi chez qui a ouvert la chaîne (lib/ketten/ketteGlocken1226.js).
async function ersatzHatGeantwortet(paare, name, status) { if (schalterAn("smart:kette_klar_1226") !== true) return; try { await (await import("../../lib/ketten/ketteGlocken1226.js")).ersatzAntwortMelden(paare, { name, status }); } catch (e) { console.warn("[bestaetigung] Kette", e); } }
async function glockenUndErsatz(name, paare) { await schichtenGlockenErledigen(paare); await ersatzHatGeantwortet(paare, name, "bestaetigt"); }
