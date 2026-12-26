// ============================================================
//  Repository Koordination — point de passage unique des todos,
//  ziele et berichte (PLAN-V2 §7-P5, décision 18.07).
//
//  Backend :
//    'kv' → sidecar state:koordination { todos, ziele, berichte }.
//  Le miroir 'tables' (public.todos + ziele/berichte au staging) arrive
//  avec la bascule tables — comme les autres modules P5, le KV reste le
//  modèle de lecture. Mode DÉMO = adapter 'kv' sur la mémoire : le banc
//  de recette exerce EXACTEMENT le code de prod (seedeDemoKoordination).
//
//  Cycle Organisation (Wortlaut 18.07) : une tâche zugewiesen part en
//  'offen' ; le porteur propose une organisation (organisationStatus
//  'vorgeschlagen' + deadline) → le demandeur (zugewiesenVon) est
//  « notifié » (log) → il peut passer 'akzeptiert' ; à la clôture,
//  retour au demandeur (überwachung de l'avancée).
//
//  03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », banc SPUR A13) :
//  les DEUX décisions muettes du module écrivent au journal universel.
//  `todoStatus` gardait son histoire dans l'objet (`statusVerlauf`),
//  `zielStatus` n'en gardait aucune ; les deux nomment désormais ancien →
//  nouveau, la personne et l'horodatage — sans rien perdre de l'histoire
//  locale, qui sert le module. La règle n°158 s'applique ici comme ailleurs :
//  une écriture qui ne laisse rien derrière elle n'a pas eu lieu.
//
//  03.09.2026 — RENVOI #13 : `todoLoeschen` ferme le cycle de la délégation.
//  Assigner, proposer, accepter prévenaient déjà l'autre bout ; SUPPRIMER —
//  le seul geste irréversible — ne prévenait personne. Il appelle désormais
//  `aufgabeGeloeschtNotif` vers le `zugewiesenVon`, et sa trace cesse de
//  faire signer le PORTEUR un acte qui est celui de la session.
//
//  03.09.2026 — LA DETTE DES ÉCRITURES MUETTES EST VIDÉE (n°158, « corrige
//  tout »). Le module traçait la FIN des histoires (suppression, statut,
//  objectif jugé) et jamais leur DÉBUT : les SIX portes restantes —
//  todoSpeichern, todoOrganisation, todoOrganisationAkzeptieren,
//  todoNachricht, zielSpeichern, berichtSpeichern — écrivent désormais au
//  journal universel, APRÈS l'écriture réussie. « Aufgaben · Aufgabe
//  hinzugefügt » était le tout premier silence mesuré par le TEST 5 du
//  15.08 ; il aura duré dix-neuf jours. Banc :
//  __tests__/agenten-koordination-stille-schreibungen.test.js.
// ============================================================
import { DROLE_LABEL } from "../../lib/roles.js"; import { sGet, sSet, DEMO, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { clean } from "../../lib/format.js"; import { unterGeste, dateienGeste } from "./schirmRegeln.js";   // PR-gf-c-05 (rev-koordination 1111) : un geste par élément
import { isoDay } from "../../lib/dates.js"; import { faktenVerlaufLauf } from "./faktenVerlauf.js";   // GF-21 · K23.7 : le journal des faits, en fichier PUR — rien n'est inséré ici, les numéros de ce fichier sont cités par les registres
import { schalterAn } from "../../data/backendFlag.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js";   // M3 audit-fix 08.12 (11)
// 11.11.2026 · R6 — la cloche de la pièce nachgereicht suit le droit
// `berichte_lesen` ; l'aligner sur la cloche du rapport enlève une cloche à un
// profil : interrupteur, AUS par défaut (docs/schalter/koordination-anhang-glocke-wie-bericht.md).
export const ANHANG_GLOCKE_WIE_BERICHT = "koordination:anhang_glocke_wie_bericht";
const anhangGlockeWieBericht = () => { try { return schalterAn(ANHANG_GLOCKE_WIE_BERICHT) === true; } catch { return false; } }; const erinnerungAntwortAn = () => { try { return schalterAn("concept:v2_erinnerung_antwort_1222") === true; } catch { return false; } };
import { darfAufgabeZuweisen, todoFehler, zielFehler, berichtFehler, TODO_STATUS, ZIEL_STATUS, ZIEL_AN_ALLE, zielAnAllePlan,   // HOTFIX Nr. 3 (30.10.2026)
  // 04.09.2026 - R6 : qui defait quoi (« le decideur ou plus haut »).
  darfOrganisationZuruecknehmen, darfPruefungAufheben,
  // 04.09.2026 (19 h 55 / 20 h 00) - le CYCLE DE SUIVI : Ruckmeldung de
  // l Abteilung, puis Prufung de celui qui a pose (abschliessen ou rendre).
  ZIEL_URTEIL, ZIEL_MELDBAR, ZIEL_POSEUR_STANDARD, zielPoseur,
  darfZielMelden, darfZielPruefen,
  // 29.09.2026 — D2 : `darfAufgabeMelden` et `darfAufgabePruefen` ne sont
  // plus appelés ICI, mais ils n'ont pas bougé d'un mot : c'est
  // `aufgabeStatusFehler` (todo/aufgabe.js) qui les consulte, avec les trois
  // règles neuves, pour que l'écran et la porte lisent le MÊME juge.
  aufgabePoseur,
  // BUGS-947 S144-4 — les deux predicats reviennent ICI, en gardes
  // FACULTATIVES : voir `todoOrganisation` et `todoLoeschen`.
  darfAufgabeMelden, darfAufgabePruefen,
  // 04.09.2026 (14 h 25 / 14 h 32) - la cloche des trois lecteurs, et
  // l archive d un rapport (qui a le droit, et ce que l archive change).
  berichtGemeldetNotifs, darfBerichtArchivieren,
  // 05.09.2026 (09 h 05), ORDRE DE PROPRIETAIRE - LA BOITE DES BERICHTE RECUS :
  // le droit de lecture (`berichte_lesen`), le classement (neu -> gelesen ->
  // in Bearbeitung -> erledigt), l accuse de reception chez l auteur et la
  // piece jointe. La porte ne recopie AUCUNE de ces regles : elle les lit.
  darfBerichteLesen, sichtbareBerichte, istBerichtStatus, berichtStatusRoh,
  berichtAnlagen, darfAnlageEntfernen, berichtGelesenNotif,
  // 29.09.2026 - MISSION D3 (update 6) : les deux champs neufs du rapport
  // (Baustelle, Schicht), le complement date apres depot et sa cloche. La
  // porte ne recopie aucune de ces regles : elle les lit.
  darfAnlageNachreichen, anlageFehler, berichtAnlageNachgereichtNotifs, berichtText,
  // 27.10.2026 · R3.3 — les états finaux d une Aufgabe (Inhaber-Entscheid).
  istEndzustand, aufgabeWiedergeoeffnetNotifs, wiederoeffnenNr, befundWiederkehrAn, wiederkehrAufgabe, WIEDERKEHR_REF_TABELLE,   /* GF-21 · K23.7 : la porte ne recopie NI le seuil NI le libellé — elle les lit */
} from "./logic.js";
// ------------------------------------------------------------
//  29.09.2026 — MISSION D2 (F6) : la colonne vertébrale de la tâche.
//  Le SENS de l'import : `todo/aufgabe.js` ne lit que `koordination/logic.js`
//  (une feuille : elle n'importe aucun repository), donc aucun cycle ne se
//  referme. La porte appelle les règles ; elle n'en recopie pas une seule,
//  et le panneau de D2 appellera les mêmes pour poser ses `title`.
// ------------------------------------------------------------
import { aufgabeStatusFehler, urteilRolle, anlagenVerbot, erinnerungsId }
  from "../todo/aufgabe.js";
// 03.09.2026 — Renvoi #13 : `verlaufAkteur()` rejoint les imports. C'est la
// MÊME source de personne que `logEreignis` consulte en dernier recours
// (n°159) : la cloche et le journal nomment donc le même auteur, ou personne.
import { logEreignis, ohneWarten, verlaufAkteur } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js"; import { zielGesendetNotif } from "../notifications/zielAdresseNotif.js";   // HOTFIX Nr. 3 : module propre (ereignisse.js reste à 2081 lignes)
import { aufgabeZugewiesenNotif, organisationVorgeschlagenNotif, organisationAkzeptiertNotif, aufgabeEskalationTraeger,   // vague 4 G1 (C43) : le porteur, pour dater la réattribution (uebergabeAm)
  aufgabeGeloeschtNotif,
  // 04.09.2026 - R6 : le porteur apprend que l acceptation est reprise.
  organisationZurueckgezogenNotif,
  // 04.09.2026 (16 h 35) - PROPRIETAIRE : « les Ziele fixes doivent etre RECUS
  // par les differentes Abteilungen ».
  zielZugewiesenNotif,
  // 04.09.2026 (19 h 55 / 20 h 00) - les cloches qui REMONTENT vers celui qui
  // a pose, et le verdict qu il rend sur une Aufgabe.
  zielRueckmeldungNotif, aufgabeRueckmeldungNotif,
  aufgabeUrteilNotif, aufgabePruefungAufgehobenNotif,
  // 29.09.2026 · D4 — l Abteilung qui attendait le fait apprend qu il a ete
  // tranche, et par quel motif ; et elle apprend aussi qu on est revenu
  // dessus. Une decision muette laisserait chercher une anomalie close.
  entscheidungGeschlossenNotif, entscheidungGeoeffnetNotif,
  // 01.10.2026 · S4 (Wortlaut 274, §9) — le report, le refus motivé et leur
  // retrait sonnent chez le propriétaire du fait. Sans cloche, sa tâche
  // changerait d'état sans un mot, et le Gate Sweep le dit déjà (N1).
  entscheidungVertagtNotif, entscheidungAbgelehntNotif,
  entscheidungAufschubZurueckNotif } from "../notifications/ereignisse.js"; import { aufgabeZugewiesenId } from "../notifications/aufgabeZugewiesenId.js"; import { glockeErledigtRaeumtAn } from "../notifications/erledigtRaeumt.js";   /* n°1061-a */ import { neueGlocke, mitGlockeFehler } from "./glockeVerdikt.js";   /* AUDIT A1 : la cloche tombée se dit */

// Envoi de notification best-effort : ne casse jamais l'écriture du todo.
async function melde(payload, glocke) {   // AUDIT A1 : rend false et le dit (console.warn) ; `glocke` (neueGlocke) garde le verdict du geste
  try { if (payload) await notificationsRepository.sende(payload); return true; } catch (e) { console.warn("[koordination] Benachrichtigung nicht zugestellt", e); if (glocke) glocke.ok = false; return false; }
}

/** Retrait best-effort d'une cloche devenue fausse (§11.1 : « retirer la
 *  cloche quand le fait est réglé »). Utilisé quand un Ziel CHANGE
 *  d'Abteilung : l'ancienne ne doit pas garder sous les yeux un objectif
 *  qui ne la vise plus. */
async function ziehZurueck(id) {
  try { if (id) await notificationsRepository.zurueckziehen(id); } catch { /* notif indisponible */ }
}

/** Trace best-effort au Verlauf central (doctrine n°158 : une écriture qui
 *  ne laisse rien derrière elle n'a pas eu lieu) — sans jamais faire
 *  échouer l'action métier. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: "koordination", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[koordination] Verlauf", err); }
}

export const KOORD_KEY = "state:koordination";

export function koordinationBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "ko-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// 29.09.2026 · D4 — LE REGISTRE DES DÉCISIONS NOMMÉES (F5).
//
// `entscheidungen` n'est PAS une liste d'anomalies : les faits sont produits
// par les quinze règles de `lib/entscheidungen.js` et ne se stockent nulle
// part. Ce registre ne garde QUE les décisions qu'un humain a nommées —
// « ce fait est clos, et voici pourquoi ». C'est le `welt.akten` que la file
// consulte pour savoir ce qui ne doit plus revenir, et la SEULE façon de
// fermer un fait qui n'a pas disparu de lui-même.
//
// Un registre absent vaut liste vide, et c'est juste ICI — contrairement à
// une mesure, ce magasin EST la source : s'il ne porte rien, c'est que
// personne n'a rien décidé. Une source de mesure, elle, ne se remplit jamais
// d'un zéro par défaut (n°450) — voir `weltFuerKoordination`, sichten.js.
// 01.10.2026 · S4 (Wortlaut 274, §9) — `entscheidungAufschuebe` EST UN
// CINQUIÈME TIROIR, ET PAS UNE SECONDE FILE. Un report ou un refus ne FERME
// pas un fait : `entscheidungen` est le registre des décisions qui ferment,
// celui-ci porte celles qui ne ferment rien. Les mêler aurait fait
// disparaître de la file un fait simplement repoussé — « un refus répété
// n'efface pas une obligation active », et un report encore moins.
const LEER = { todos: [], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [], faktenVerlauf: [] };   /* GF-21 · K23.7 : `faktenVerlauf` = par fait de la file, les JOURS où il a été vu. La seule mémoire que la répétition demande, et elle est bornée (fenêtre de quatre semaines, remise à zéro après un signalement). Dans LEER pour que les magasins d'avant aujourd'hui la lisent comme une liste VIDE, jamais `undefined`. */
const norm = (s) => ({ ...LEER, ...(s || {}),
  entscheidungAufschuebe: (s && s.entscheidungAufschuebe) || [], faktenVerlauf: (s && Array.isArray(s.faktenVerlauf)) ? s.faktenVerlauf : [] });   // GF-21 · K23.7
const jetzt = () => new Date().toISOString();

// ------------------------------------------------------------
//  29.09.2026 · MISSION D3 — LA LISTE DE LECTURE, REPRISE ET JAMAIS
//  FABRIQUÉE.
//
//  Avant aujourd'hui, le magasin ne gardait qu'UN fait de lecture : la
//  PREMIÈRE ouverture (`gelesenAm` / `gelesenVon` / `gelesenRolle`). Le
//  reprendre dans la liste n'invente rien — c'est la seule ligne qui ait
//  jamais existé, et l'ignorer la perdrait. Ce qu'on ne reprend PAS, c'est
//  ce que personne n'a écrit : aucun lecteur n'est deviné.
// ------------------------------------------------------------
function leseListe(b) {
  const x = b || {};
  if (Array.isArray(x.leseHistorie)) return x.leseHistorie;
  return x.gelesenAm
    ? [{ ts: x.gelesenAm, wer: clean(x.gelesenVon) || null, rolle: clean(x.gelesenRolle) || null }]
    : [];
}

/** Cette PERSONNE est-elle déjà inscrite ? La liste nomme les lecteurs, pas
 *  les ouvertures : sans cette garde elle grandirait d'une ligne par clic. */
function schonGelesenVon(liste, wer, rolle) {
  return (liste || []).some((e) => e
    && (clean(e.wer) || null) === (wer || null)
    && (clean(e.rolle) || null) === (rolle || null));
}

const kv = {   async faktenGesehen(a) { return faktenGesehenLauf(a); },   mitRueckweg: (a) => rueckweg.mitRueckweg(a), zurueckstellen: (a) => rueckweg.zurueckstellen(a),   /* JUMEAU-2 24.12 : rueckweg1224.js */   /* GF-21 · K23.7 — la porte qui se souvient ; son corps est en FIN DE FICHIER, et cet ajout tient sur la ligne existante : aucun numéro de ce fichier ne bouge */
  // ------------------------------------------------------------
  //  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — « les Berichte reçus ne
  //  peuvent être lus QUE PAR CEUX QUI ONT LE DROIT DE LIRE LES BERICHTE ».
  //
  //  CE QUI ÉTAIT MESURÉ : cette lecture rendait la TOTALITÉ des rapports de
  //  toutes les Abteilungen à qui l'appelait — le droit ne vivait qu'aux deux
  //  écrans qui les affichent (`DISPO_ALLOW`), et le masquage d'écran n'est
  //  pas une frontière (TEST 2 du 13.08, n°403). Un profil kraftstoff qui
  //  ouvrait sa Todo-Ecke recevait dans le même paquet la Lage de la paie.
  //
  //  LA RÈGLE, ET SA LIMITE ASSUMÉE. Qui SE NOMME est jugé : `drole` renseigné
  //  → `sichtbareBerichte` (le droit `berichte_lesen`, sinon SES rapports et
  //  ceux de son Abteilung). Un appelant qui ne se nomme pas passe comme avant
  //  — c'est mot pour mot la doctrine que le Datencenter écrit déjà en tête de
  //  sa porte (« un drole vide passe : l'appelant qui ne se nomme pas n'est pas
  //  juge »), et la seule qui ne casse pas les semis, les bancs et les cinq
  //  écrans qui lisent ce magasin pour ses TODOS. La frontière réseau, elle,
  //  se ferme par RLS, jamais par un défaut d'argument.
  //
  //  LES TODOS ET LES ZIELE NE BOUGENT PAS : ils ont leur propre routage
  //  (`todosNachRolle`, `zieleDerPeriode`) et leurs propres bancs ; un filtre
  //  de plus ici volerait à un profil ses propres tâches.
  // ------------------------------------------------------------
  async uebersicht({ drole = "", akteur = "", schreibRechte = null } = {}) {
    const S = norm(await sGet(KOORD_KEY, null));
    const wer = clean(drole);
    return { todos: S.todos, ziele: S.ziele,
      berichte: wer ? sichtbareBerichte(S.berichte, { drole: wer, akteur, schreibRechte }) : S.berichte,
      // 29.09.2026 · D4 — le registre des décisions nommées voyage avec le
      // reste : sans lui, la file rouvrirait à chaque chargement un fait que
      // quelqu'un a fermé hier, avec son motif.
      entscheidungen: S.entscheidungen,
      // 01.10.2026 · S4 — les reports et les refus motivés voyagent avec le
      // reste. Sans eux, le Kompass redemanderait chaque matin ce qu'on a
      // accepté de repousser hier, et le refus d'avant-hier serait muet.
      entscheidungAufschuebe: S.entscheidungAufschuebe,
      // M3 audit-fix 08.12 (11) : `sGet` ne lève jamais — une lecture tombée rend le repli (aucune tâche). Le dire : « nicht
      // gelesen » n'est pas « keine Aufgabe ».
      leseFehler: !!leseFehlerFuer(KOORD_KEY) };
  },

  // ---------- TODOS ----------
  /** Ajout / édition d'une tâche (3 sources). Validation via la logic. */
  async todoSpeichern(t) {
    const fehler = t && t.id ? null : todoFehler(t);   // rev-koordination 3 : une ÉDITION se juge sur la tâche qui en RÉSULTE (plus bas, une fois le magasin lu)
    if (fehler) throw new Error(fehler);
    // 29.09.2026 — D2 : LES PIÈCES RESTENT SUR LEUR SOURCE. Une tâche née
    // d'un Bericht ou d'un LN ne recopie pas les pièces du dossier : elle le
    // RÉFÉRENCE (`refTabelle` + `refId`). Deux copies d'une même pièce
    // divergent au premier retrait, et c'est celle du dossier qui fait foi.
    const anlagen = anlagenVerbot(t && t.dateiDazu ? { ...t, dateien: [t.dateiDazu] } : t);   // PR-gf-c-05 : la pièce ajoutée par geste passe la même garde que la liste
    if (anlagen) throw new Error(anlagen);
    const S = norm(await sGet(KOORD_KEY, null));
    const bisher = t.id && S.todos.find((x) => x.id === t.id); { const f2 = !t.id ? null : bisher ? todoFehler({ ...bisher, ...Object.fromEntries(Object.entries(t).filter(([, v]) => v !== undefined)) }) : todoFehler(t); if (f2) throw new Error(f2); }   // une édition partielle ({ id, unteraufgaben }) ne renvoie plus titre et porteur d'un écran peut-être périmé
    // GF-03 (07.11.2026, relectures C.aud-gf r1/r2 puis d1/d2) : le profil qui propose (qm, Wortlaut 287)
    // ne pose pas de tâche chez un autre service. On juge le profil de SESSION (verlaufAkteur().drole, comme
    // torWache), jamais un champ fourni par l'appelant ; hors session, rien n'est jugé. Est refusée, pour
    // ce profil, une tâche dont le besitzerRolle qui en RÉSULTE n'est pas le sien et qui
    //   - est NOUVELLE ou change de besitzerRolle, quelle que soit `quelle` (d1, d2) ;
    //   - ou DEVIENT « zugewiesen ».
    // L'édition sans changement de besitzerRolle et les tâches de la QM elle-même passent (r2).
    const _sitzungGf03 = verlaufAkteur();
    const _droleGf03 = _sitzungGf03 && _sitzungGf03.drole ? String(_sitzungGf03.drole).trim() : "";
    if (_droleGf03 && !darfAufgabeZuweisen(_droleGf03)) {
      // Le porteur est le TRIPLET besitzerRolle / besitzerId / besitzerName (relecture vh7e,
      // p1/p2 : todoFehler admet une tâche confiée à une seule personne). Ce que l'appelant ne
      // nomme pas est conservé (règle `uebernehmen` plus bas) ; vide = absent.
      const leer = (v) => (v == null || String(v).trim() === "" ? null : String(v).trim());
      const PORTEUR = ["besitzerRolle", "besitzerId", "besitzerName"];
      const vorher = PORTEUR.map((f) => (bisher ? leer(bisher[f]) : null));
      const nachher = PORTEUR.map((f, i) => (t[f] !== undefined ? leer(t[f]) : vorher[i]));
      const besitzerNachher = nachher[0];
      const quelleNachher = t.quelle !== undefined ? t.quelle : (bisher ? bisher.quelle : undefined);
      const neuOderUmgehaengt = nachher.some((v, i) => v !== vorher[i]);
      const wirdZugewiesen = quelleNachher === "zugewiesen" && (!bisher || bisher.quelle !== "zugewiesen");
      if (besitzerNachher !== _droleGf03 && (neuOderUmgehaengt || wirdZugewiesen))
        throw new Error("Der Qualitätsmanager schlägt vor, er weist keine Aufgabe zu");
    }
    // 27.10.2026 · R3.3 (Inhaber-Entscheid) — une correction ne fait pas
    // sortir une tâche close de son état final : seul `todoStatus` le peut,
    // par le Wiederöffnen (motif, GF/Administrator).
    if (bisher && istEndzustand(bisher) && t.status !== undefined && t.status !== bisher.status)
      throw new Error("Abgeschlossene Aufgabe — Status nur über „Wieder öffnen“ änderbar");
    // « Une correction de titre efface la delegation (quelle, zugewiesenVon,
    // status, deadline, organisation) » (02.09.2026, agents). La leçon des
    // quatre champs du Bloc 26 — « une édition du titre n'efface pas la
    // checklist » — valait pour TOUS les champs qu'un écran ne renvoie pas.
    // Un formulaire qui renvoie {id, besitzerRolle, titel} corrige une faute
    // de frappe ; il ne révoque pas une assignation, ne recule pas un statut
    // de « in Bearbeitung » à « offen » et n'efface pas une échéance.
    // Régle : ce que l'appelant ne NOMME pas (undefined) est conservé ; ce
    // qu'il met explicitement à null/"" est bien effacé.
    const uebernehmen = (feld, standard) =>
      (t[feld] !== undefined
        ? (t[feld] || standard)
        : (bisher && bisher[feld] != null ? bisher[feld] : standard));
    const felder = {
      // Bloc 26 : collaborateurs + sous-tâches — préservés quand l'appelant
      // ne les renvoie pas (une édition du titre n'efface pas la checklist).
      mitwirkende: Array.isArray(t.mitwirkende) ? t.mitwirkende
        : ((bisher && bisher.mitwirkende) || []),
      unteraufgaben: Array.isArray(t.unteraufgaben) || t.unteraufgabe || t.unteraufgabeDazu   // PR-gf-c-05 : le geste s'applique à la liste RELUE
        ? unterGeste(t, bisher).filter((u) => u && clean(u.titel))
            .map((u) => ({ id: u.id || uid(), titel: clean(u.titel), erledigt: !!u.erledigt }))
        : ((bisher && bisher.unteraufgaben) || []),
      // BUGS-947 S144-3 — QUATRE CHAMPS CONTREDISAIENT LE COMMENTAIRE DE LA
      // PORTE. La regle du module, ecrite plus haut, est « ce que l'appelant
      // ne NOMME pas est conserve » — c'est ce que fait `uebernehmen`, et ce
      // que `besitzerName` fait juste en dessous. `besitzerRolle`,
      // `besitzerId`, `refTabelle` et `refId` lisaient `t.x || null` : un
      // appelant partiel (une file hors-ligne, un script, une porte deleguee
      // qui ne renvoie que le statut) EFFACAIT donc le service porteur, la
      // personne porteuse et le lien vers le fait d'origine. Une tache qui
      // perd son besitzerRolle sort de la vue de son Abteilung et ne revient
      // par aucun ecran.
      besitzerRolle: uebernehmen("besitzerRolle", null),
      besitzerId: uebernehmen("besitzerId", null),
      // Bloc 26 : le RESPONSABLE — une personne nommée, en plus du service.
      besitzerName: t.besitzerName !== undefined
        ? (clean(t.besitzerName) || null)
        : ((bisher && bisher.besitzerName) || null),
      titel: t.titel !== undefined ? clean(t.titel) : clean(bisher && bisher.titel),   // rev-koordination 3 : le titre non nommé est conservé (todoFehler a jugé la tâche résultante)
      beschreibung: t.beschreibung !== undefined ? berichtText(t.beschreibung) : ((bisher && bisher.beschreibung) || null),   // 11.11.2026 (mod-koordination 01) : la règle du module vaut aussi pour la description — « Verknüpfen » (berichtAufgabeVerweis ne la nomme pas) l'effaçait
      prioritaet: uebernehmen("prioritaet", "wichtig"),
      deadline: uebernehmen("deadline", null),
      status: uebernehmen("status", "offen"),
      quelle: uebernehmen("quelle", "selbst"),
      vorschlagKey: uebernehmen("vorschlagKey", null),   // idempotence des Vorschläge auto repris
      zugewiesenVon: uebernehmen("zugewiesenVon", null),
      // 04.09.2026 (20 h 00) — QUI A DONNÉ LA TÂCHE, quand ce n'est pas le
      // délégant du cycle Organisation. Champ RELAIS, jamais un doublon :
      // `aufgabePoseur` lit `gesetztVon` puis `zugewiesenVon` (le champ qui
      // existe depuis le 18.07 et porte déjà un rôle) — deux champs qui
      // diraient la même chose auraient divergé au premier correctif.
      gesetztVon: uebernehmen("gesetztVon", null),
      organisationStatus: uebernehmen("organisationStatus", null),
      organisationDeadline: uebernehmen("organisationDeadline", null),
      // BUGS-947 S144-3 (suite) — le lien vers le fait d'origine se conserve
      // lui aussi : c'est par lui qu'un Bericht retrouve ses taches.
      refTabelle: uebernehmen("refTabelle", null),
      refId: uebernehmen("refId", null),
      // ------------------------------------------------------------
      //  29.09.2026 — MISSION D2 (F6), concept update 8. SIX CHAMPS QUE LA
      //  PORTE JETAIT EN SILENCE.
      //
      //  `felder` est une liste BLANCHE : ce qu'elle ne nomme pas n'entre
      //  pas dans le magasin, sans erreur et sans trace. D1 (la file unique)
      //  passe déjà `baustelle` et `sid` à cette porte depuis le 29.09
      //  (`uebernahmeAufgabe`) — les deux tombaient ici, et la tâche née
      //  d'une décision arrivait chez son porteur sans dire de QUEL chantier
      //  ni de quelle Schicht elle parle. C'est le tort le plus discret de
      //  tous : la porte répond « enregistré » et la moitié du fait manque.
      //
      //  Les quatre autres sont ceux que le concept ajoute : le motif de
      //  blocage, la dépendance, la preuve de réalisation, et le fait que le
      //  poseur l'EXIGE ou non. Même règle de conservation que les voisins :
      //  ce que l'appelant ne NOMME pas est conservé.
      // ------------------------------------------------------------
      baustelle: uebernehmen("baustelle", null),
      sid: uebernehmen("sid", null),
      blockGrund: uebernehmen("blockGrund", null),
      abhaengigVon: uebernehmen("abhaengigVon", null),
      nachweis: uebernehmen("nachweis", null),
      // Un booléen ne passe pas par `uebernehmen` : `false || null` vaudrait
      // `null`, et « le poseur a décidé que non » se lirait « il n'a rien dit ».
      nachweisPflicht: t.nachweisPflicht !== undefined
        ? !!t.nachweisPflicht
        : !!(bisher && bisher.nachweisPflicht),
      // Cahier §13 (Bloc 5.2) : une tâche porte ses PIÈCES JOINTES —
      // [{dateiId, name}] via le mécanisme file: existant. Bloc 26 : comme
      // les sous-tâches, préservées quand l'appelant ne les renvoie pas.
      dateien: Array.isArray(t.dateien) || t.dateiDazu ? dateienGeste(t, bisher).filter((d) => d && d.dateiId)   // PR-gf-c-05
        : ((bisher && bisher.dateien) || []),
    };
    const alt = t.id && S.todos.find((x) => x.id === t.id); if (alt && clean(alt.besitzerId) && clean(t.besitzerId) && clean(t.besitzerId) !== clean(alt.besitzerId) && felder.status === "in_arbeit" && t.status !== undefined) throw new Error("Schon übernommen");   // H3 (rev-koordination 1111) : deux « übernehmen » simultanés — le second ne remplace pas en silence le porteur déjà posé (une réattribution passe par « zugewiesen »)
    // 23.09.2026 (Gate Sweep ⑦) — UN DOUBLE CLIC N'EST PAS DEUX TÂCHES. Une
    // tâche NEUVE n'a pas d'id : un second envoi du même formulaire (réseau
    // lent, doigt qui insiste) fabriquait une seconde tâche identique, et la
    // cloche « Aufgabe zugewiesen » sonnait deux fois chez l'Abteilung. Le
    // formulaire frappe sa clef en s'ouvrant (`clientRequestId`, le mot de la
    // maison, kraftstoff l.359) : le second envoi rend la tâche déjà née.
    // Deux formulaires ouverts l'un après l'autre restent deux tâches.
    const clientRequestId = !t.id ? (clean(t.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.todos.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    const neu = alt
      ? { ...alt, ...felder, ...(alt.status !== felder.status ? { statusVerlauf: [...(alt.statusVerlauf || []), { von: alt.status || "offen", nach: felder.status, wer: (verlaufAkteur() && verlaufAkteur().name) || null, rolle: (verlaufAkteur() && verlaufAkteur().drole) || null, ts: jetzt() }] } : {}), ...(aufgabeEskalationTraeger(alt) !== aufgabeEskalationTraeger({ ...alt, ...felder }) ? { uebergabeAm: jetzt() } : {}), updatedAt: jetzt() }   // H2 (rev-koordination 1111) : un statut changé ici laisse aussi sa ligne au Verlauf   // vague 4 G1 (C43, 20261130196100) : le porteur change → uebergabeAm, départ du délai d'escalade sous koordination:eskalation_ab_uebergabe_1130
      : { id: t.id || uid(), ...felder, clientRequestId,
          erledigtAm: null, createdAt: jetzt(), updatedAt: jetzt() };
    await sSet(KOORD_KEY, {
      ...S,
      todos: alt ? S.todos.map((x) => x.id === neu.id ? neu : x) : [...S.todos, neu],
    });
    // 03.09.2026 — DETTE DES ÉCRITURES MUETTES (n°158) : la tâche NAÎT et se
    // MODIFIE au journal universel. C'est le tout premier fait mesuré du
    // n°158 — « Aufgaben · Aufgabe hinzugefügt » figurait dans la colonne
    // MUET du TEST 5 — et il l'était encore. Une délégation dont la
    // suppression est tracée (RENVOI #13) mais pas la CRÉATION laisse un
    // Verlauf qui n'explique rien : on y lit la fin d'une histoire dont le
    // début n'existe pas. Deux verbes distincts, parce que créer et corriger
    // ne se relisent pas pareil ; ancien → nouveau titre, et dans `details`
    // ce qu'un lecteur veut savoir (à qui, par qui, pour quand, quel statut).
    await spure({ aktion: alt ? "aufgabe_geaendert" : "aufgabe_angelegt", ref: neu.id,
      vorher: alt ? (alt.titel || null) : null, nachher: neu.titel || null,
      details: { titel: neu.titel || null, status: neu.status || null,
        quelle: neu.quelle || null, prioritaet: neu.prioritaet || null,
        besitzerRolle: neu.besitzerRolle || null, besitzerName: neu.besitzerName || null,
        zugewiesenVon: neu.zugewiesenVon || null, deadline: neu.deadline || null,
        // Une correction qui recule un statut doit se voir SANS ouvrir la tâche.
        ...(alt && alt.status !== neu.status ? { statusVorher: alt.status || null } : {}) } });
    // Wortlaut 18.07 : une NOUVELLE tâche assignée à une Abteilung → ce profil
    // reçoit la notification (organiser + tenir la Frist).
    const glocke = neueGlocke(); if (!alt && neu.quelle === "zugewiesen" && neu.besitzerRolle)
      await melde(aufgabeZugewiesenNotif(neu.besitzerRolle,
        { titel: neu.titel, deadline: neu.deadline, prioritaet: neu.prioritaet, von: neu.zugewiesenVon, aufgabeId: neu.id }), glocke);   if (alt && neu.besitzerRolle && alt.besitzerRolle !== neu.besitzerRolle && neu.quelle === "zugewiesen" && !["erledigt", "geprueft"].includes(neu.status)) { await melde(aufgabeZugewiesenNotif(neu.besitzerRolle, { titel: neu.titel, deadline: neu.deadline, prioritaet: neu.prioritaet, von: neu.zugewiesenVon, aufgabeId: neu.id }), glocke); await ziehZurueck(aufgabeZugewiesenId(neu.id, alt.besitzerRolle)); } if (alt && alt.besitzerRolle && alt.besitzerRolle !== neu.besitzerRolle && erinnerungAntwortAn()) await ziehZurueck(erinnerungsId(neu.id));   // C2-KONZEPT-RESTE 22.12 (concept 4.1) : l'ancien porteur perd aussi son RAPPEL d'échéance.  // 06.11.2026 · notif-bout-en-bout A7 (Wortlaut 12) : une tâche RÉATTRIBUÉE à une autre Abteilung la prévient (s'organiser, tenir la Frist) et l'ancienne perd la cloche qui ne la vise plus ; une tâche close ne réclame plus d'organisation. Sur UNE ligne : les citations de lignes de ce fichier (kontrollen.mjs) ne bougent pas.
    return mitGlockeFehler(neu, glocke);   // AUDIT A1 : `glockeFehler: true` (non énumérable) si l'Abteilung n'a pas été prévenue
  },

  /** Changement de statut — Bloc 26 : les sept statuts de la mission, un
   *  HISTORIQUE par tâche (statusVerlauf : ancien → nouveau, qui, quand),
   *  et la VALIDATION FINALE (« geprüft » porte son prüfer). */
  // ------------------------------------------------------------
  //  04.09.2026 (20 h 00) · PROPRIETAIRE — « ÇA DOIT ÊTRE PAREIL QUAND UNE AUFGABE
  //  EST DONNÉE : LE MÊME CYCLE DE SUIVI. »
  //
  //  QUATRE AJOUTS, dans la porte qui existait déjà — parce que le cycle des
  //  Aufgaben avait déjà ses deux premiers temps (`erledigt` par le porteur,
  //  `geprueft` par la Leitung) et qu'en inventer une porte parallèle aurait
  //  fabriqué deux histoires du même fait :
  //   ① `erledigt` EST la Rückmeldung : le poseur l'apprend (il ne le savait
  //     pas — aucune cloche ne remontait, l'audit de ce soir l'a mesuré) ;
  //   ② `unzureichend` : le renvoi motivé, avec ce qui reste à faire ;
  //   ③ `geprueft` : l'Abteilung apprend que c'est clos (elle ne le savait
  //     pas davantage) et l'avis « bitte prüfen » est retiré, réglé ;
  //   ④ les gardes de rôle, facultatives comme `wer` : nommées par l'écran,
  //     elles refusent la Rückmeldung d'un service tiers et la Prüfung de qui
  //     n'a pas donné la tâche.
  // ------------------------------------------------------------
  async todoStatus({ id, status, wer, rolle, nachbesserung, blockGrund, nachweis, grund, konto = "" }) {   // AUDIT2-1113 A2-gestes-14 : `konto` (compte de l'écran) pour la tâche Team d'une personne
    if (!TODO_STATUS.includes(status)) throw new Error("Unbekannter Status");
    const S = norm(await sGet(KOORD_KEY, null));
    const t = S.todos.find((x) => x.id === id);
    if (!t) throw new Error("Aufgabe nicht gefunden");
    // ------------------------------------------------------------
    //  29.09.2026 — MISSION D2 (F6), concept update 8 : « UN EXÉCUTANT NE
    //  S'AUTO-VALIDE PAS ; LA GARDE DE RÔLE EST FERMÉE. »
    //
    //  ELLE NE L'ÉTAIT PAS, ET LE TROU AVAIT UN NOM : `if (alsRolle)`. Les
    //  deux gardes du 04.09 ne se levaient que si l'appelant NOMMAIT sa
    //  rolle — taire l'argument suffisait à passer. L'écran « Alle
    //  Aufgaben » l'avait déjà payé une fois (17.09 : « les deux gardes
    //  étaient dormantes ici »), et le correctif d'alors nommait la rolle
    //  À L'ÉCRAN : il corrigeait UN appelant, pas la porte.
    //
    //  DEUX FERMETURES, DE NATURES DIFFÉRENTES (todo/aufgabe.js, ③) :
    //   · la rolle se RÉSOUT — à défaut d'argument, celle de la SESSION
    //     (`verlaufAkteur().drole`, posée au login). Hors session la garde se
    //     tait, exactement comme `lib/torwache.js` : ajouter une garde ne
    //     retire rien à un banc, à un semis ni à un rejeu serveur ;
    //   · L'EXÉCUTANT NE SIGNE PAS SA PROPRE ENDABNAHME — et cette
    //     fermeture-là ne demande AUCUN argument : elle lit l'histoire de la
    //     tâche. Qui a rendu compte ne juge pas. Taire sa rolle ne contourne
    //     donc plus rien.
    //
    //  UNE SEULE FONCTION DIT TOUS LES REFUS. Les quatre règles vivaient
    //  ici, en ligne, et l'écran en recopiait des moitiés pour griser ses
    //  boutons : le panneau de D2 appelle la MÊME fonction pour poser son
    //  `title` — le motif affiché est celui que la porte rendra.
    // ------------------------------------------------------------
    const alsRolle = urteilRolle(rolle);
    const nb = clean(nachbesserung);
    const verbot = aufgabeStatusFehler(t, { status, rolle: alsRolle, wer,
      nachbesserung: nb, blockGrund, nachweis, todos: S.todos, grund, konto });
    if (verbot) throw new Error(verbot);
    // 05.11.2026 — LE MÊME STATUT, DEUX FOIS, N'EST PAS DEUX ÉTAPES. Un rejeu
    // (ou un double clic) de « erledigt » sur une tâche déjà « erledigt »
    // ajoutait une ligne erledigt→erledigt au Verlauf. Rien de neuf : la
    // tâche est rendue telle quelle.
    if (t.status === status && !nb
      && (status !== "blockiert" || !clean(blockGrund) || clean(blockGrund) === t.blockGrund)
      && (status !== "erledigt" || !clean(nachweis) || clean(nachweis) === t.nachweis)) return t;
    // 27.10.2026 · R3.3 (Inhaber-Entscheid) — le WIEDERÖFFNEN d'une tâche
    // close : la porte ci-dessus a déjà exigé GF/Administrator et le motif.
    const wieder = istEndzustand(t) && status !== t.status;
    const wGrund = wieder ? clean(grund) : "";
    // La rolle entre dans l'histoire LOCALE : sans elle, « qui a rendu
    // compte » n'est lisible que par le nom de la personne — et deux profils
    // d'une même personne se confondraient. C'est cette ligne que relit
    // `melderDerErledigung`, donc la garde ci-dessus.
    const eintrag = { von: t.status || "offen", nach: status, wer: wer || null,
      rolle: alsRolle || null, ts: jetzt(), ...(wieder ? { grund: wGrund } : {}) };
    const neu = { ...t, status, updatedAt: jetzt(),
      statusVerlauf: [...(t.statusVerlauf || []), eintrag],
      // Le motif du blocage vit tant que la tâche est bloquée, et s'efface
      // quand elle repart : un motif périmé sous les yeux du porteur vaudrait
      // un écran qui ment (même règle que `nachbesserung`, 04.09).
      ...(status === "blockiert"
        ? { blockGrund: clean(blockGrund) || t.blockGrund || null, blockiertAm: jetzt() }
        : { blockGrund: null, blockiertAm: null }),
      // La preuve, elle, RESTE : elle est le fait, pas une consigne.
      ...(status === "erledigt" && clean(nachweis) ? { nachweis: clean(nachweis) } : {}),
      // 27.10.2026 · R3.3 — une tâche REPARTIE (rouverte, blockiert,
      // unzureichend) n'est plus faite : `erledigtAm` s'efface. Geprüft et
      // storniert gardent la date à laquelle le travail avait été rendu.
      erledigtAm: status === "erledigt" ? jetzt()
        : (["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"].includes(status) ? null : t.erledigtAm),
      // Le Wiederöffnen d'une tâche geprüft : la marque cesse d'affirmer, et
      // le fait reste daté — même forme que `todoPruefungAufheben`.
      ...(wieder && t.status === "geprueft"
        ? { geprueftVon: null, geprueftAm: null,
            pruefungVerlauf: [...(t.pruefungVerlauf || []),
              { von: t.geprueftVon || null, am: t.geprueftAm || null,
                aufgehobenVon: wer || alsRolle || null, aufgehobenAm: jetzt(), grund: wGrund }] }
        : {}),
      // Ce qui reste à compléter vit sur la tâche tant qu'elle est rendue, et
      // s'efface dès qu'elle repart : une consigne périmée sous les yeux du
      // porteur vaudrait un écran qui ment.
      ...(status === "unzureichend"
        ? { nachbesserung: nb, nachbesserungAm: jetzt(), nachbesserungVon: alsRolle || wer || null }
        : { nachbesserung: null, nachbesserungAm: null, nachbesserungVon: null }),
      ...(status === "geprueft" ? { geprueftVon: wer || null, geprueftAm: jetzt() } : {}) };
    await sSet(KOORD_KEY, { ...S, todos: S.todos.map((x) => x.id === id ? neu : x) });
    // 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », A13) : une
    // DECISION ne s'écrit plus en silence. `statusVerlauf` est l'histoire
    // PRIVÉE de la tâche — l'écran Verlauf, dont le titre annonce « Jede
    // Entscheidung der App steht hier », ne la lisait pas ; les deux
    // coexistent désormais, comme chez abschluss. Mesuré : les sept statuts
    // de la mission, « geprüft » (la validation finale) compris, changeaient
    // sans une ligne au journal universel.
    // Cahier §1 : ancien → nouveau statut, la personne, l'horodatage.
    // n°159 : `besitzerRolle` est l'Abteilung QUI PORTE la tâche, pas le rôle
    // de qui décide — elle reste dans `details` et ne prend jamais la colonne
    // « rôle », que `logEreignis` remplit avec le rôle de la SESSION.
    // 29.09.2026 — D2 : un BLOCAGE a son verbe et son motif. « Status der
    // Aufgabe geändert » ne disait pas la seule chose qu'un lecteur cherche
    // quand une tâche s'arrête : pourquoi. Le motif prend la colonne `grund`
    // du journal, celle que `aufgabe_unzureichend` occupe déjà depuis le 04.09.
    const blockG = clean(neu.blockGrund);
    await spure({ aktion: status === "unzureichend" ? "aufgabe_unzureichend"
      : (status === "blockiert" ? "aufgabe_blockiert" : "aufgabe_status_geaendert"),
      akteur: wer || null, ref: id,
      vorher: t.status || "offen", nachher: status,
      ...(status === "unzureichend" ? { grund: nb } : {}),
      ...(status === "blockiert" ? { grund: blockG } : {}),
      ...(wieder ? { grund: wGrund } : {}),
      details: { titel: t.titel || null, quelle: t.quelle || null,
        besitzerRolle: t.besitzerRolle || null,
        zugewiesenVon: t.zugewiesenVon || null, deadline: t.deadline || null,
        gesetztVon: aufgabePoseur(t),
        // Qui a poussé la porte, résolu (argument ou session) : sans lui, la
        // garde « qui a rendu compte ne juge pas » serait invérifiable au
        // journal — on lirait un refus possible sans savoir contre qui.
        alsRolle: alsRolle || null,
        ...(wieder ? { wiedergeoeffnet: true, wiederGrund: wGrund } : {}),
        ...(status === "blockiert" ? { blockGrund: blockG } : {}),
        ...(status === "erledigt" && neu.nachweis ? { nachweis: clean(neu.nachweis) } : {}),
        ...(status === "unzureichend" ? { nachbesserung: nb } : {}),
        ...(status === "geprueft" ? { geprueftVon: wer || null } : {}) } });
    // ------------------------------------------------------------
    //  04.09.2026 (20 h 00) — LES DEUX SENS DE LA CLOCHE.
    //  ① Le porteur a fini : celui qui a donné la tâche l'apprend et sait
    //     qu'il a une Prüfung à faire. C'était le trou mesuré ce soir — la
    //     tâche passait « erledigt » et le demandeur ne le savait que s'il
    //     rouvrait son écran par hasard.
    //  ② Le poseur a tranché : l'Abteilung apprend que c'est clos, ou ce
    //     qu'elle doit compléter — et la question « bitte prüfen » cesse
    //     d'attendre une réponse qui est arrivée (§11.1).
    //  Une tâche sans poseur (`selbst`, `auto_vorschlag`) ne réveille
    //  personne : on ne diffuse pas.
    // ------------------------------------------------------------
    const kr = status === "erledigt" || status === "blockiert" ? await ketteRueckmeldung(t, S.todos.map((x) => (x.id === id ? neu : x))) : null, poseur = kr ? kr.an : aufgabePoseur(t); const glocke = neueGlocke();   // SMART · KETTE 26.12 : une tâche de chaîne porte un NOM comme poseur ; la cloche va au profil qui a ouvert la chaîne
    if (status === "erledigt" && poseur)
      await melde(aufgabeRueckmeldungNotif(poseur, { aufgabeId: id, titel: t.titel,
        rolle: t.besitzerRolle || null, deadline: t.deadline || null, notiz: (kr && kr.notiz) || null }), glocke); if (status === "blockiert" && poseur && poseur !== t.besitzerRolle && (kr || schalterAn("zwilling:dossier_1225") === true)) await melde(aufgabeRueckmeldungNotif(poseur, { aufgabeId: id, titel: t.titel, rolle: t.besitzerRolle || null, blockiert: blockG }), glocke);   // V7 25.12. : wer sie gegeben hat, erfährt auch, dass sie steht, und warum
    if ((status === "geprueft" || status === "unzureichend") && t.besitzerRolle)
      await melde(aufgabeUrteilNotif(t.besitzerRolle, { aufgabeId: id, titel: t.titel,
        status, nachbesserung: nb || null, wer: wer || null }), glocke);
    // 27.10.2026 · R3.3 — storniert/verworfen rouverte : les anciens
    // responsables et le poseur l'apprennent, une cloche par Vorgang.
    if (wieder && t.status !== "geprueft")
      for (const n of aufgabeWiedergeoeffnetNotifs(t, { nr: wiederoeffnenNr(t),
        grund: wGrund, wer: wer || alsRolle || null, status }))
        await melde(n, glocke);
    if (wieder && t.status === "geprueft" && t.besitzerRolle)
      await melde(aufgabePruefungAufgehobenNotif(t.besitzerRolle, { aufgabeId: id,
        titel: t.titel, status, grund: wGrund, wer: wer || alsRolle || null }), glocke);
    if (status !== "erledigt") await ziehZurueck(`aufgabe:${id}:rueckmeldung`); if (status !== "blockiert" && t.status === "blockiert") await ziehZurueck(`aufgabe:${id}:blockiert`);
    // 29.09.2026 — D2 : LE RAPPEL S'ÉTEINT AVEC LE FAIT. Une tâche close
    // garderait sinon sa relance sous les yeux de son porteur jusqu'à la
    // prochaine ouverture, et §11.1 l'interdit : on retire la cloche quand
    // le fait est réglé. Best-effort, comme les deux autres.
    if (["erledigt", "geprueft", "storniert", "verworfen"].includes(status))
      await ziehZurueck(erinnerungsId(id)); if (glockeErledigtRaeumtAn() && ["erledigt", "geprueft", "storniert", "verworfen"].includes(status)) await ziehZurueck(aufgabeZugewiesenId(id, t.besitzerRolle));   // n°1061-a · glocke:erledigt_raeumt_1123 : la cloche « Neue Aufgabe zugewiesen » du porteur s'éteint avec le fait
    return mitGlockeFehler(neu, glocke);
  },

  /** Le porteur propose une organisation (deadline) → retour au demandeur. */
  async todoOrganisation({ id, organisationDeadline, wer, rolle }) {
    const S = norm(await sGet(KOORD_KEY, null));
    const t = S.todos.find((x) => x.id === id);
    if (!t) throw new Error("Aufgabe nicht gefunden");
    // Q34 · « Une organisation ACCEPTEE se retrograde en silence par une
    // re-proposition » (02.09.2026, agents). Proprietaire a tranché : on REFUSE
    // une re-proposition sur une organisation acceptée tant qu'elle n'est
    // pas retirée explicitement, et le refus dit son motif. L'acceptation
    // du demandeur n'est pas au porteur de l'effacer.
    if (t.organisationStatus === "akzeptiert")
      throw new Error("Organisation bereits akzeptiert — erst zurückziehen");
    // ------------------------------------------------------------
    //  BUGS-947 S144-4 — UNE TACHE CLOSE NE PREND PLUS D'ENGAGEMENT, ET LE
    //  PORTEUR EST LE SEUL A S'ENGAGER.
    //
    //  ① LE STATUT. Cette porte ne regardait pas l'etat de la tache : une
    //  tache `erledigt`, `geprueft`, `storniert` ou `verworfen` acceptait une
    //  proposition d'organisation. Et elle ne la prenait pas pour rien — le
    //  `status` deux lignes plus bas la laisse telle quelle, mais
    //  `organisationStatus` passe a « vorgeschlagen » et une cloche part au
    //  demandeur pour une tache qu'il a DEJA close. S'engager sur ce qui est
    //  fini n'est pas un engagement.
    //
    //  ② LE ROLE, quand l'appelant le nomme. S'engager sur une echeance est
    //  l'acte du PORTEUR : c'est lui que la Frist opposera (decision 22).
    //  La garde suit l'idiome de la maison (`zielStatus`, `todoStatus`) :
    //  facultative, donc aucun appelant existant ne change, et des que
    //  l'ecran nomme sa rolle, seul le porteur — ou plus haut — propose.
    // ------------------------------------------------------------
    if (["erledigt", "geprueft", "storniert", "verworfen"].includes(t.status))
      throw new Error("Diese Aufgabe ist abgeschlossen — keine Organisation mehr");
    if (rolle !== undefined && rolle !== null && rolle !== "" && !darfAufgabeMelden(t, rolle))
      throw new Error("Nur die zuständige Abteilung kann sich auf eine Frist festlegen");
    // 05.11.2026 — LA MÊME PROPOSITION, DEUX FOIS, N'EST PAS DEUX PROPOSITIONS
    // (banc LAUF 4, DOUBLE CLICK : une seconde ligne de Verlauf et une seconde
    // cloche au demandeur, qui s'empile faute d'id). Déjà « vorgeschlagen »
    // avec la même Frist : rien de neuf, la tâche est rendue telle quelle.
    if (t.organisationStatus === "vorgeschlagen"
      && (organisationDeadline || t.deadline || null) === (t.organisationDeadline || null)) return t;
    const status = t.status === "offen" ? "in_arbeit" : t.status;
    // « Proposer une organisation change le statut SANS trace au Verlauf »
    // (02.09.2026, agents). `todoStatus` inscrit { von, nach, wer, ts } à
    // CHAQUE changement du même champ ; cette porte-ci changeait le statut
    // en silence. L'historique d'une Aufgabe est son histoire, pas
    // l'histoire d'un seul de ses chemins (A13).
    const eintrag = { von: t.status || "offen", nach: status,
      wer: wer || t.besitzerRolle || null, ts: jetzt() };
    const neu = { ...t, organisationStatus: "vorgeschlagen",
      organisationDeadline: organisationDeadline || t.deadline || null,
      status, updatedAt: jetzt(),
      ...(status !== t.status
        ? { statusVerlauf: [...(t.statusVerlauf || []), eintrag] }
        : {}) };
    await sSet(KOORD_KEY, { ...S, todos: S.todos.map((x) => x.id === id ? neu : x) });
    // 03.09.2026 — DETTE DES ÉCRITURES MUETTES (n°158) : la PROPOSITION
    // d'organisation entre au journal universel. Le commentaire ci-dessus
    // disait déjà le tort — « proposer une organisation change le statut SANS
    // trace au Verlauf » — et la réparation du 02.09 n'avait rempli que
    // l'histoire LOCALE (`statusVerlauf`), celle que l'écran Verlauf ne lit
    // pas. Or c'est ici que le porteur ENGAGE une échéance devant son
    // demandeur : la Frist proposée est la promesse qu'on relira.
    // n°159 : `besitzerRolle` est l'Abteilung qui porte, pas le rôle de qui
    // décide — elle reste dans `details`.
    await spure({ aktion: "aufgabe_organisation_vorgeschlagen", akteur: wer || null, ref: id,
      vorher: t.organisationStatus || null, nachher: "vorgeschlagen",
      details: { titel: t.titel || null, besitzerRolle: t.besitzerRolle || null,
        zugewiesenVon: t.zugewiesenVon || null,
        organisationDeadline: neu.organisationDeadline || null,
        deadline: t.deadline || null,
        // Le statut bouge dans la foulée (offen → in_arbeit) : on le dit,
        // sinon deux entrées du Verlauf se contredisent à la lecture.
        ...(status !== t.status ? { statusVorher: t.status || "offen", statusNachher: status } : {}) } });
    // Retour à l'Auftraggeber:in (Teamleiter/GF) : organisation à valider.
    const glocke = neueGlocke(); if (neu.zugewiesenVon)
      await melde(organisationVorgeschlagenNotif(neu.zugewiesenVon,
        { titel: neu.titel, besitzerRolle: neu.besitzerRolle, organisationDeadline: neu.organisationDeadline }), glocke);
    return mitGlockeFehler(neu, glocke);
  },

  // ------------------------------------------------------------
  //  04.09.2026 — R6 · LE MESSAGE D'ERREUR DÉSIGNAIT UNE PORTE INEXISTANTE.
  //  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.168 et l.288 : « Organisation
  //  akzeptiée · IRRÉVERSIBLE — le code PROMET le geste manquant : `:225`
  //  lève "Organisation bereits akzeptiert — erst zurückziehen" alors
  //  qu'AUCUN `zurückziehen` n'existe. Doctrine `:219-223` (Q34) : "on REFUSE
  //  une re-proposition… tant qu'elle n'est pas retirée explicitement" — LA
  //  SECONDE MOITIÉ N'A JAMAIS ÉTÉ CONSTRUITE. » Recommandation, mot pour
  //  mot : `todoOrganisationZurueckziehen({id, wer, grund})`.)
  //
  //  La doctrine Q34 est JUSTE et ne bouge pas : l'acceptation du demandeur
  //  n'est pas au porteur de l'effacer par une re-proposition silencieuse.
  //  Ce qui manquait, c'est le geste EXPLICITE que cette doctrine annonçait —
  //  et sans lui, une Frist acceptée par erreur engageait le porteur pour
  //  toujours devant son demandeur.
  //
  //  QUI ? Le demandeur (`zugewiesenVon`) — celui-là même qui a accepté ;
  //  et au-dessus de lui, la Geschäftsführung et l'Administrateur, parce que
  //  la règle du 04.09 dit « le décideur OU PLUS HAUT ». Le porteur, lui, ne
  //  retire pas l'acceptation d'un autre : ce serait rouvrir le tort que Q34
  //  a fermé.
  //  MOTIF OBLIGATOIRE, ancien → nouveau au Verlauf, ET LA CLOCHE AU PORTEUR :
  //  il y a ici un demandeur en face — celui qui avait reçu la promesse que
  //  l'on retire (audit l.1361 : la cloche part déjà dans l'autre sens).
  async todoOrganisationZurueckziehen({ id, wer, grund }) {
    const S = norm(await sGet(KOORD_KEY, null));
    const t = S.todos.find((x) => x.id === id);
    if (!t) throw new Error("Aufgabe nicht gefunden");
    if (t.organisationStatus !== "akzeptiert")
      throw new Error("Organisation ist nicht akzeptiert");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    if (!darfOrganisationZuruecknehmen(t, wer))
      throw new Error("Keine Berechtigung für diese Korrektur");
    const neu = { ...t, organisationStatus: "vorgeschlagen",
      organisationAkzeptiertAm: null, updatedAt: jetzt() };
    await sSet(KOORD_KEY, { ...S, todos: S.todos.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "aufgabe_organisation_zurueckgezogen", akteur: wer || null,
      ref: id, vorher: "akzeptiert", nachher: "vorgeschlagen", grund: clean(grund),
      details: { titel: t.titel || null, besitzerRolle: t.besitzerRolle || null,
        zugewiesenVon: t.zugewiesenVon || null,
        organisationDeadline: t.organisationDeadline || null,
        akzeptiertAm: t.organisationAkzeptiertAm || null } });
    // Le porteur avait reçu une promesse tenue pour acquise : il apprend
    // qu'elle est reprise, sinon il continue d'organiser contre une Frist qui
    // n'engage plus personne.
    const glocke = neueGlocke(); if (neu.besitzerRolle)
      await melde(organisationZurueckgezogenNotif(neu.besitzerRolle,
        { titel: neu.titel, organisationDeadline: neu.organisationDeadline, grund: clean(grund) }), glocke);
    return mitGlockeFehler(neu, glocke);
  },

  // ------------------------------------------------------------
  //  04.09.2026 — R6 · LA PRÜFUNG SE DÉFAIT SANS EFFACER SON PRÜFER.
  //  (audit l.169 et l.285 : « Aufgabe `geprueft` (Endabnahme) · AUCUN retour
  //  pour le validateur — les cinq gardes de TeamleiterBereich.jsx:272-286
  //  excluent toutes `geprueft` ; il ne reste que le 🗑 · RÉVISABLE SANS
  //  ÉCRAN ». Et l'effet de bord nommé au même endroit : « le PORTEUR peut la
  //  défaire (TodoEcke.jsx:277, :279 n'excluent pas `geprueft`) SANS QUE
  //  `geprueftVon`/`geprueftAm` SOIENT EFFACÉS → le chip 🔎 prüfer continue
  //  d'affirmer une Endabnahme sur une tâche redevenue `in_arbeit` ».)
  //
  //  DEUX TORTS, DEUX RÉPARATIONS DISTINCTES :
  //   ① le validateur récupère son geste de retour, motivé et tracé ;
  //   ② la marque `geprueft*` cesse d'affirmer une Endabnahme qui n'existe
  //     plus. Elle n'est PAS effacée pour autant — elle est ARCHIVÉE dans
  //     `pruefungVerlauf` : quelqu'un A validé ce jour-là, c'est un fait daté,
  //     et l'effacer serait la faute que `loeschen` d'anschlaege refuse déjà
  //     (« les signatures survivent : elles datent un fait »). L'écran cesse
  //     d'affirmer ; le journal continue de savoir.
  // ------------------------------------------------------------
  // 27.10.2026 R3.3: bleibt, kein Inhaber-Entscheid für Verengung; „Wiederöffnen
  // nur GF/Admin“ betrifft End-Zustände, nicht das Aufheben der Endabnahme
  // (auch Teamleiter und geprueftVon dürfen aufheben, darfPruefungAufheben).
  async todoPruefungAufheben({ id, wer, grund, status = "erledigt" }) {
    const S = norm(await sGet(KOORD_KEY, null));
    const t = S.todos.find((x) => x.id === id);
    if (!t) throw new Error("Aufgabe nicht gefunden");
    if (t.status !== "geprueft") throw new Error("Aufgabe ist nicht geprüft");
    if (!TODO_STATUS.includes(status) || status === "geprueft")
      throw new Error("Unbekannter Status");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    if (!darfPruefungAufheben(t, wer))
      throw new Error("Keine Berechtigung für diese Korrektur");
    const eintrag = { von: "geprueft", nach: status, wer: wer || null, ts: jetzt() };
    const neu = { ...t, status, updatedAt: jetzt(),
      statusVerlauf: [...(t.statusVerlauf || []), eintrag],
      // ② la marque cesse d'affirmer — elle n'est pas effacée, elle est datée.
      geprueftVon: null, geprueftAm: null,
      pruefungVerlauf: [...(t.pruefungVerlauf || []),
        { von: t.geprueftVon || null, am: t.geprueftAm || null,
          aufgehobenVon: wer || null, aufgehobenAm: jetzt(), grund: clean(grund) }] };
    await sSet(KOORD_KEY, { ...S, todos: S.todos.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "aufgabe_pruefung_aufgehoben", akteur: wer || null,
      ref: id, vorher: "geprueft", nachher: status, grund: clean(grund),
      details: { titel: t.titel || null, besitzerRolle: t.besitzerRolle || null,
        geprueftVon: t.geprueftVon || null, geprueftAm: t.geprueftAm || null } });
    // 23.09.2026 (Gate Sweep ⑩) — ET L'ABTEILUNG L'APPREND. Elle avait reçu
    // « geprüft » (`aufgabeUrteilNotif`, l.330) ; l'Endabnahme levée, cette
    // cloche affirmait une réception qui n'existe plus. MÊME id : l'avis n'est
    // pas doublé, il est REMPLACÉ par son issue, avec le motif du Prüfer.
    const glocke = neueGlocke(); if (t.besitzerRolle)
      await melde(aufgabePruefungAufgehobenNotif(t.besitzerRolle, { aufgabeId: id,
        titel: t.titel, status, grund: clean(grund), wer: wer || null }), glocke);
    return mitGlockeFehler(neu, glocke);
  },

  /** Le demandeur (Teamleiter/GF) accepte l'organisation proposée. */
  async todoOrganisationAkzeptieren({ id }) {
    const S = norm(await sGet(KOORD_KEY, null));
    const t = S.todos.find((x) => x.id === id);
    if (!t) throw new Error("Aufgabe nicht gefunden");
    // BUGS-947 S144-5 — ON N'ACCEPTE PAS CE QUI N'A PAS ETE PROPOSE.
    // Cette porte ecrivait « akzeptiert » sur N'IMPORTE QUELLE tache, sans
    // regarder s'il y avait une proposition a accepter. Une tache sans
    // organisation devenait donc « acceptee », avec sa date d'acceptation et
    // sa cloche au porteur — et, par decision 22, son `organisationDeadline`
    // (vide) devenait la Frist OPPOSABLE, celle que le retard et le tri
    // lisent. Un etat qui n'existe pas dans le cycle, atteint par une seule
    // ligne. Le rejeu idempotent reste JUSTE EN DESSOUS, pour qu'un second
    // clic sur une acceptation deja posee rende la tache au lieu de ce refus.
    if (t.organisationStatus !== "akzeptiert" && t.organisationStatus !== "vorgeschlagen")
      throw new Error("Kein Vorschlag");
    // « Accepter deux fois la meme organisation : rejeu non idempotent,
    // deuxieme notification » (02.09.2026, agents). A6 : le même fait, UNE
    // entrée. L'acceptation porte désormais SA date, posée une seule fois ;
    // le double-clic relit cette marque, ne re-date rien et ne ré-annonce
    // rien au porteur.
    if (t.organisationStatus === "akzeptiert" && t.organisationAkzeptiertAm) return t;
    const neu = { ...t, organisationStatus: "akzeptiert",
      organisationAkzeptiertAm: t.organisationAkzeptiertAm || jetzt(), updatedAt: jetzt() };
    await sSet(KOORD_KEY, { ...S, todos: S.todos.map((x) => x.id === id ? neu : x) });
    // 03.09.2026 — DETTE DES ÉCRITURES MUETTES (n°158) : l'ACCEPTATION est
    // la décision du demandeur, celle qui rend la Frist opposable au porteur.
    // Elle s'écrivait en silence. Elle est posée APRÈS le rejeu idempotent
    // (A6 : le même fait, UNE entrée — le double-clic sort plus haut par
    // `return t`, sans écriture, donc sans seconde ligne au journal).
    await spure({ aktion: "aufgabe_organisation_akzeptiert", ref: id,
      vorher: t.organisationStatus || null, nachher: "akzeptiert",
      details: { titel: t.titel || null, besitzerRolle: t.besitzerRolle || null,
        zugewiesenVon: t.zugewiesenVon || null, status: t.status || null,
        organisationDeadline: neu.organisationDeadline || null,
        akzeptiertAm: neu.organisationAkzeptiertAm || null } });
    // Le porteur est informé que son organisation est acceptée.
    if (neu.besitzerRolle)
      await melde(organisationAkzeptiertNotif(neu.besitzerRolle, { titel: neu.titel }));
    return neu;
  },

  /** Fil de messages d'une tâche (Wortlaut 18.07 : « le GF/Teamleiter …
   *  peut envoyer des messages tout au long » ; le porteur répond). Chaque
   *  entrée = { id, von, text, ts }. Utilisé par l'Überwachung ET le coin todo. */
  async todoNachricht({ id, von, text }) {
    const nachricht = clean(text);
    if (!nachricht) throw new Error("Nachricht ist leer");
    const S = norm(await sGet(KOORD_KEY, null));
    const t = S.todos.find((x) => x.id === id);
    if (!t) throw new Error("Aufgabe nicht gefunden");
    // 17.10.2026 (BUGS-947 · train 4, D1) — LE MEME MOT REPOSE N'EST PAS UNE
    // SECONDE PAROLE (la forme du Sakra-Kanal) : le meme texte du meme auteur
    // dans les quatre secondes est un doigt qui a glisse, pas un rappel. On
    // rend le fil tel quel ; au-dela de quatre secondes, reposer le meme mot
    // est une relance voulue et passe.
    const zwilling = (t.nachrichten || []).find((n) => n && n.text === nachricht
      && (n.von || null) === (von || null)
      && Math.abs(Date.now() - Date.parse(n.ts || 0)) < 4000);
    if (zwilling) return t;
    const eintrag = { id: uid(), von: von || null, text: nachricht, ts: jetzt() };
    const neu = { ...t, nachrichten: [...(t.nachrichten || []), eintrag], updatedAt: jetzt() };
    await sSet(KOORD_KEY, { ...S, todos: S.todos.map((x) => x.id === id ? neu : x) });
    // 03.09.2026 — DETTE DES ÉCRITURES MUETTES (n°158) : le fil de la
    // délégation entre au journal. Ce n'est pas du bavardage : c'est PAR ce
    // fil que le demandeur relance, que le porteur signale un empêchement et
    // qu'une échéance se renégocie — l'Überwachung n'a pas d'autre canal. Un
    // message effacé avec la tâche (todoLoeschen emporte `nachrichten`) ne
    // laissait alors AUCUNE trace qu'il ait existé.
    // L'« avant » d'un message est vide ; le « après » porte son début, pour
    // que la ligne du Verlauf se lise sans rouvrir la tâche. Le texte entier
    // reste dans la tâche : le journal en cite, il ne recopie pas.
    const auszug = nachricht.length > 120 ? nachricht.slice(0, 117) + "…" : nachricht;
    await spure({ aktion: "aufgabe_nachricht_gesendet", akteur: von || null, ref: id,
      vorher: null, nachher: auszug,
      details: { titel: t.titel || null, von: von || null,
        besitzerRolle: t.besitzerRolle || null, zugewiesenVon: t.zugewiesenVon || null,
        nachrichtId: eintrag.id, zeichen: nachricht.length,
        anzahl: neu.nachrichten.length } });
    return neu;
  },

  async todoLoeschen(id, grund, { rolle, eigene = false } = {}) {
    const S = norm(await sGet(KOORD_KEY, null));
    // « Supprimer une Aufgabe qui n'existe pas repond "fait", et sans aucune
    // trace » (02.09.2026, agents). Les trois portes voisines (todoStatus,
    // todoOrganisation, todoNachricht) disent « Aufgabe nicht gefunden » ;
    // celle-ci réécrivait tout le magasin et annonçait un succès pour une
    // action qui n'avait rien fait (le second clic de la corbeille).
    const t = S.todos.find((x) => x.id === id);
    if (!t) throw new Error("Aufgabe nicht gefunden");
    // 23.09.2026 (Gate Sweep ⑤) — ET ELLE DIT POURQUOI. Une délégation
    // détruite est précisément ce qu'on doit pouvoir relire (n°158, plus
    // bas) : le journal disait qui l'avait effacée et ce qu'elle portait,
    // jamais la raison — et le délégant, prévenu par la cloche du renvoi #13,
    // apprenait qu'on avait jeté sa tâche sans savoir pourquoi.
    if (!clean(grund)) throw new Error("Grund der Löschung ist Pflicht");
    // BUGS-947 S144-4 — ET QUI EFFACE UNE DELEGATION EST CELUI QUI L'A POSEE.
    // Cette porte n'avait AUCUNE garde de droit : seul l'ecran decidait qui
    // voit la corbeille, et une porte qu'un seul ecran garde n'est pas gardee
    // (Q30/A1 — la doctrine que ce fichier applique partout ailleurs). Jeter
    // la tache de quelqu'un d'autre efface aussi son histoire et sa
    // Ruckmeldung. Meme idiome facultatif que ci-dessus : aucun appelant
    // existant ne change, et des que l'appelant nomme sa rolle, seul le
    // poseur — ou plus haut — jette. `darfAufgabePruefen` est exactement ce
    // juge-la (« celui qui a donne la tache, ou plus haut »).
    if (rolle !== undefined && rolle !== null && rolle !== "" && !darfAufgabePruefen(t, rolle))
      throw new Error("Nur wer die Aufgabe gegeben hat, kann sie löschen");
    // 03.09.2026 — RENVOI #13 : QUI SUPPRIME N'EST PAS QUI PORTAIT.
    // La trace nommait `t.besitzerName || t.besitzerRolle` — le PORTEUR de
    // la tâche, c'est-à-dire celui qui la SUBIT — dans la colonne « qui a
    // agi ». Le Teamleiter qui efface la délégation d'Anna faisait signer
    // Anna. C'est le même défaut que Q7 côté objectifs, à l'envers : on
    // nommait quelqu'un, mais pas l'auteur. L'auteur est la personne de la
    // SESSION (n°159) ; le porteur redescend dans `details`, avec le reste,
    // et la colonne « rôle » revient au rôle de session que `logEreignis`
    // pose lui-même — `t.besitzerRolle` est l'Abteilung visée, pas un rôle
    // de décideur.
    const wer = (verlaufAkteur() && verlaufAkteur().name) || null;
    await sSet(KOORD_KEY, { ...S, todos: S.todos.filter((x) => x.id !== id) });
    // Doctrine n°158 : une écriture sans trace est une faute — et une
    // délégation détruite est précisément ce qu'on doit pouvoir relire.
    await spure({ aktion: "aufgabe_geloescht", akteur: wer, ref: id, grund: clean(grund),
      vorher: t.titel || null, nachher: null,
      details: { titel: t.titel, status: t.status, quelle: t.quelle,
        besitzerRolle: t.besitzerRolle || null, besitzerName: t.besitzerName || null,
        zugewiesenVon: t.zugewiesenVon || null, deadline: t.deadline || null } });
    // 03.09.2026 — RENVOI #13 : LE QUATRIÈME GESTE DE LA DÉLÉGATION PARLE.
    // Le trio assigner / proposer / accepter prévenait déjà l'autre bout ;
    // la SUPPRESSION — la seule irréversible — laissait le `zugewiesenVon`
    // devant une ligne disparue de son « Überwachung », sans un mot : ni
    // « c'est fait », ni « c'est annulé ». Le payload existait
    // (notifications/ereignisse.js, posé sans appelant) ; il est appelé ici,
    // APRÈS l'écriture et la trace, et seulement s'il y a quelqu'un à
    // prévenir : une tâche prise pour soi-même (`quelle: "selbst"`) n'a pas
    // de délégant, et `melde` n'échoue jamais la suppression.
    // 25.12.2026 (vu au banc) : `zugewiesenVon` porte parfois le NOM de qui a donné la tâche (la main du Zwilling, KoordBereich) ; la cloche partait à « dispo:<Name> » et n'atteignait
    // personne. L'adresse est un PROFIL : celui du poseur ; et qui reprend sa propre tâche n'apprend pas qu'il vient de la reprendre.
    const profil = (x) => !!x && Object.prototype.hasOwnProperty.call(DROLE_LABEL, x), poseur = aufgabePoseur(t), an = eigene ? "" /* « Rückgängig » sur son propre appui (JUMEAU-3, 25.12.) */ : profil(t.zugewiesenVon) ? t.zugewiesenVon : t.zugewiesenVon && profil(poseur) && poseur !== rolle ? poseur : "";
    if (an)
      await melde(aufgabeGeloeschtNotif(an,
        { titel: t.titel, besitzerRolle: t.besitzerRolle, wer, deadline: t.deadline || null }));
    // 04.09.2026 (20 h 00) — la tâche n'existe plus : les deux cloches du
    // cycle de suivi non plus. Un « bitte prüfen » qui ouvre une ligne
    // disparue est le clic mort que §11.1 interdit, et c'est déjà la règle
    // appliquée aux Ziele depuis 16 h 35.
    await ziehZurueck(`aufgabe:${id}:rueckmeldung`);
    if (t.besitzerRolle) { await ziehZurueck(`aufgabe:${id}:${t.besitzerRolle}:status`); await ziehZurueck(aufgabeZugewiesenId(id, t.besitzerRolle)); }   // et « Neue Aufgabe » : elle ouvrait une tâche qui n'existe plus (JUMEAU-3, 25.12.)
    // 29.09.2026 — D2 : la TROISIÈME cloche du cycle part avec les deux
    // autres. Un rappel qui ouvre une tâche effacée est le clic mort de §11.1.
    await ziehZurueck(erinnerungsId(id));
    return { id };
  },

  // ---------- ZIELE ----------
  async zielSpeichern(z) {
    const fehler = zielFehler(z);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(KOORD_KEY, null));
    const alt = z.id && S.ziele.find((x) => x.id === z.id);
    // 03.09.2026 — VAGUE DE REJEU (R20, A2/A12) : `zielSpeichern` n'avait pas
    // le repli que `todoSpeichern` a reçu. `status: z.status || "offen"` et
    // `rolle: z.rolle || null` ÉCRASAIENT l'existant : un objectif ATTEINT
    // redevenait « offen » — et perdait son rôle — dès qu'on corrigeait son
    // titre. Le passé se réécrivait sans qu'aucun homme ait dit que
    // l'objectif était manqué, et `zielFortschritt` reculait tout seul.
    // Même règle que pour les Aufgaben : ce que l'appelant ne NOMME pas
    // (undefined) est conservé ; ce qu'il met explicitement à null/"" est
    // bien effacé. Un statut hors catalogue est refusé ici comme au geste
    // `zielStatus` — la porte d'écriture ne doit pas être plus permissive
    // que la porte de jugement.
    if (z.status !== undefined && z.status !== null && z.status !== ""
        && !ZIEL_STATUS.includes(z.status)) throw new Error("Unbekannter Status");
    const uebernehmen = (feld, standard) =>
      (z[feld] !== undefined
        ? (z[feld] || standard)
        : (alt && alt[feld] != null ? alt[feld] : standard));
    const felder = {
      // ------------------------------------------------------------
      //  BUGS-947 S144-6 — REJETE : LE DEFAUT N'EST PAS ATTEIGNABLE PAR CETTE
      //  PORTE, ET LA LIGNE AU-DESSOUS EST INERTE. On la garde parce qu'elle
      //  rend la liste blanche UNIFORME (tout y applique la meme regle), pas
      //  parce qu'elle repare quoi que ce soit.
      //
      //  Le constat dit : « une edition partielle — un script, une file
      //  hors-ligne, une porte qui ne renvoie que le titre — efface la periode
      //  et la date, l'objectif sort de sa semaine et `zieleDerPeriode` ne le
      //  rend plus ». La MESURE dit le contraire : `zielFehler` (logic.js
      //  l.534-540), appelee en TETE de cette porte avant toute lecture du
      //  magasin, exige les deux — « Periode wählen (Tag/Woche) » si
      //  `periode` n'est pas exactement `tag` ou `woche`, « Datum ist Pflicht »
      //  si `datum` manque. Une edition qui ne les nomme pas ne franchit donc
      //  jamais la porte : elle leve avant. `z.periode` et `z.datum` sont
      //  toujours definis et valides ici, `uebernehmen` rend donc exactement
      //  ce que `z.x` rendait hier, a la valeur pres.
      //  (Et c'est bien la difference avec S143-7 juste a cote, qui est REEL :
      //  `berichtFehler` n'exige NI `periode` NI `datum` NI `autor` — elle les
      //  refuse seulement s'ils sont ECRITS faux — et ces trois-la etaient
      //  bien ecrases par un defaut. Deux portes voisines, deux validateurs
      //  differents : c'est le validateur qui decide si le trou existe.)
      //  La ligne redevient utile le jour ou `zielFehler` relache l'une des
      //  deux exigences ; banc : MEDIUM-koordination-portes.test.js.
      // ------------------------------------------------------------
      periode: uebernehmen("periode", null), datum: uebernehmen("datum", null),
      titel: clean(z.titel),
      beschreibung: z.beschreibung !== undefined
        ? berichtText(z.beschreibung)   // 11.11.2026 (mod-koordination 15) : les retours à la ligne restent
        : ((alt && alt.beschreibung) || null),
      rolle: uebernehmen("rolle", null), status: uebernehmen("status", "offen"),
      // 04.09.2026 (19 h 55) — LE ZIEL MÉMORISE QUI L'A FIXÉ. Sans ce champ,
      // la Rückmeldung de l'Abteilung n'aurait aucune adresse : « celui qui a
      // fixé le Ziel » n'existait nulle part dans l'objet — le Verlauf le
      // savait (n°158), l'objet non, et une cloche ne se poste pas au journal.
      // Le repli est écrit UNE fois, dans la logic (`zielPoseur`) : les Ziele
      // d'avant ce soir sont tous nés de l'écran `ziele`, celui du Teamleiter.
      gesetztVon: uebernehmen("gesetztVon", ZIEL_POSEUR_STANDARD),
    };
    if (felder.rolle === ZIEL_AN_ALLE || (z.empfaenger && typeof z.empfaenger === "object")) return zielAnAlleSchreiben(S, felder, alt, z);   // HOTFIX Nr. 3 : plusieurs Empfänger = un Ziel par cible, UNE écriture (voir fin de fichier)
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE ENVOI N'EST PAS DEUX OBJECTIFS. La garde du dessus est armee par l'id : elle
    // tient sur une MODIFICATION rejouee et reste inerte sur une CREATION, le
    // seul chemin qu'un double clic emprunte. Mesure du banc rouge : deux envois du meme objectif posaient 2 objectifs dans la semaine 48, et le taux d'atteinte comptait deux fois le meme objectif.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison : `todoSpeichern` l.334 et
    // `berichtSpeichern` l.1152) : une clef deja vue rend l'ecriture deja
    // faite, sans erreur rendue a l'appelant et sans second effet.
    const clientRequestId = !z.id ? (clean(z.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.ziele.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    const neu = alt ? { ...alt, ...felder } : { id: z.id || uid(), ...felder, clientRequestId, createdAt: jetzt() };
    await sSet(KOORD_KEY, {
      ...S,
      ziele: alt ? S.ziele.map((x) => x.id === neu.id ? neu : x) : [...S.ziele, neu],
    });
    // 03.09.2026 — DETTE DES ÉCRITURES MUETTES (n°158) : un objectif
    // d'Abteilung NAÎT et se REFORMULE au journal universel. `zielStatus`
    // (atteint / manqué) et `zielLoeschen` parlaient déjà ; la POSE de
    // l'objectif — ce qui fut visé, par qui, pour quelle période — restait
    // muette. Sans elle, la ligne « offen → erreicht » que la GF relit au
    // bilan juge une Abteilung sur une cible dont personne ne peut dire
    // qui l'a fixée, ni si elle a été réécrite entre-temps.
    // Un objectif reformulé après coup est exactement le fait qu'il faut
    // pouvoir relire : ancien → nouveau titre le disent.
    await spure({ aktion: alt ? "ziel_geaendert" : "ziel_angelegt", ref: neu.id,
      vorher: alt ? (alt.titel || null) : null, nachher: neu.titel || null,
      details: { titel: neu.titel || null, rolle: neu.rolle || null,
        periode: neu.periode || null, datum: neu.datum || null,
        status: neu.status || null, gesetztVon: neu.gesetztVon || null,
        ...(alt && alt.status !== neu.status ? { statusVorher: alt.status || null } : {}) } });
    // 04.09.2026 (16 h 35) — PROPRIETAIRE : « LES ZIELE FIXÉS DOIVENT ÊTRE REÇUS
    // PAR LES DIFFÉRENTES ABTEILUNGEN ». La trace disait au JOURNAL qu'un
    // objectif était posé ; l'Abteilung visée, elle, n'en savait rien — et
    // l'écran `ziele` n'est ouvert qu'à master / chefin / teamleiter
    // (roles.js). On fixait une cible à huit services qui ne pouvaient la
    // lire nulle part. La cloche part APRÈS l'écriture et la trace,
    // best-effort (`melde` n'échoue jamais l'enregistrement), et seulement
    // s'il y a quelqu'un à prévenir : un Ziel « — alle — » (rolle vide) ne
    // vise personne en propre.
    // L'id est déterministe (`ziel:<id>:<rolle>`) : une REFORMULATION
    // remplace sa propre cloche au lieu d'en empiler une seconde.
    if (neu.rolle)
      await melde(zielZugewiesenNotif(neu.rolle, { zielId: neu.id, titel: neu.titel,
        periode: neu.periode, datum: neu.datum, status: neu.status, neu: !alt }));
    // Le Ziel a CHANGÉ d'Abteilung : la nouvelle vient d'être prévenue
    // (ci-dessus) ; l'ancienne ne doit pas garder sous les yeux un objectif
    // qui ne la vise plus. Son id est l'ADRESSE du fait — on retire
    // exactement celui-là, et rien d'autre.
    if (alt && alt.rolle && alt.rolle !== neu.rolle)
      await ziehZurueck(`ziel:${neu.id}:${alt.rolle}`);
    return neu;
  },

  // ------------------------------------------------------------
  //  04.09.2026 (19 h 55) · PROPRIETAIRE — LA RÜCKMELDUNG DE L'ABTEILUNG.
  //  « Celui chez qui c'est fixé doit pouvoir faire une Rückmeldung comme quoi
  //  le Ziel est erledigt. »
  //
  //  PORTE À PART, et non un `zielStatus({status:"gemeldet"})` : ce geste-ci
  //  n'est pas un jugement, c'est une DÉCLARATION, elle a son auteur, sa date
  //  et sa note, et elle n'appartient qu'à l'Abteilung visée. Mélangée à la
  //  porte du verdict, n'importe quel poseur aurait pu signer une Rückmeldung
  //  à la place du service — le tort exact que `darfPruefungAufheben` ferme de
  //  l'autre côté (« le porteur ne défait pas la validation d'un autre »).
  //
  //  `wer` est ici un RÔLE (l'Abteilung qui rend compte), pas une personne :
  //  c'est lui qui ouvre la porte, et c'est lui qu'on relit dans `gemeldetVon`.
  //  Sur `zielStatus`, plus bas, `wer` est resté la PERSONNE (héritage du
  //  03.09, tous ses appelants passent `verlaufAkteur().name`) et le rôle qui
  //  tranche arrive par `rolle` : deux noms différents pour deux choses
  //  différentes, plutôt qu'un seul nom qui voudrait dire les deux.
  // ------------------------------------------------------------
  async zielRueckmelden({ id, wer, notiz }) {
    const S = norm(await sGet(KOORD_KEY, null));
    const z = S.ziele.find((x) => x.id === id);
    if (!z) throw new Error("Ziel nicht gefunden");
    if (!darfZielMelden(z, wer))
      throw new Error("Nur die betroffene Abteilung kann dieses Ziel melden");
    // On ne remonte pas un objectif déjà jugé, et on ne remonte pas deux fois
    // la même Rückmeldung : la porte dit lequel des deux cas elle refuse.
    if (!ZIEL_MELDBAR.includes(z.status || "offen"))
      throw new Error(z.status === "gemeldet"
        ? "Rückmeldung liegt bereits vor — sie wartet auf Prüfung"
        : "Dieses Ziel ist bereits bewertet");
    const neu = { ...z, status: "gemeldet", gemeldetAm: jetzt(),
      gemeldetVon: clean(wer) || null, gemeldetNotiz: clean(notiz) || null,
      // La consigne du renvoi précédent a été traitée — c'est le sens même de
      // cette seconde Rückmeldung. La garder afficherait au service une chose
      // à faire qu'il vient de faire ; le Verlauf, lui, la conserve pour
      // toujours (`ziel_unzureichend`, avec son motif).
      nachbesserung: null, nachbesserungAm: null, nachbesserungVon: null };
    await sSet(KOORD_KEY, { ...S, ziele: S.ziele.map((x) => x.id === id ? neu : x) });
    // Doctrine n°158 : la déclaration est une écriture, elle laisse une ligne.
    // Ancien → nouveau, qui, quand — et la note, qui est le contenu du geste.
    await spure({ aktion: "ziel_gemeldet", akteur: clean(wer) || null, ref: id,
      vorher: z.status || "offen", nachher: "gemeldet",
      details: { titel: z.titel || null, rolle: z.rolle || null,
        periode: z.periode || null, datum: z.datum || null,
        gesetztVon: zielPoseur(z), notiz: neu.gemeldetNotiz } });
    // Et le poseur l'apprend — sinon la Rückmeldung serait un mot écrit dans
    // une base que personne n'attend.
    await melde(zielRueckmeldungNotif(zielPoseur(z), { zielId: id, titel: z.titel,
      rolle: z.rolle || null, periode: z.periode, datum: z.datum,
      notiz: neu.gemeldetNotiz }));
    return neu;
  },

  // 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », A13) : `wer` est
  // ACCEPTÉ ici, jamais exigé. Aucun appelant ne le passe encore
  // (components/TeamleiterBereich.jsx l.500 appelle `ko.zielStatus({ id,
  // status })`) ; quand il manque, `logEreignis` reprend l'acteur de session
  // déclaré au login (n°159). Lecture la plus prudente : on n'invente pas
  // d'auteur et on ne casse aucun appel existant.
  //
  // 04.09.2026 (19 h 55) — LA PRÜFUNG DU POSEUR. Deux ajouts, et rien d'autre
  // n'a bougé : ① `unzureichend` — « dire que c'est insuffisant, avec les
  // choses à compléter » — refusé SANS ces choses-là, parce qu'un renvoi qui
  // ne dit pas quoi compléter renvoie le service à la devinette ; ② la garde
  // de rôle (`rolle`, facultative comme `wer` l'est depuis le matin) : quand
  // l'écran la nomme, seul le poseur — ou plus haut — tranche.
  async zielStatus({ id, status, wer, rolle, nachbesserung }) {
    // « `zielStatus` accepte n'importe quel statut » (02.09.2026, agents).
    // `todoStatus` refuse un statut hors catalogue depuis toujours ; ici un
    // état inventé s'écrivait, `zielFortschritt` le comptait « offen » et le
    // chip l'affichait « offen » : l'écran mentait sans le savoir.
    // `gemeldet` est CONNU mais n'est pas un verdict : il a sa porte, et le
    // refus le dit au lieu de faire croire à un statut inventé.
    if (status === "gemeldet")
      throw new Error("Die Rückmeldung meldet die Abteilung selbst");
    if (!ZIEL_URTEIL.includes(status)) throw new Error("Unbekannter Status");
    const S = norm(await sGet(KOORD_KEY, null));
    const z = S.ziele.find((x) => x.id === id);
    if (!z) throw new Error("Ziel nicht gefunden");
    // BUGS-947 S144-7 — REFUSE, PREUVE A L'APPUI, et la preuve est ici pour
    // qui reprendra le sujet. Le rapport propose d'EXIGER `rolle`
    // (« if (!rolle || !darfZielPruefen(...)) throw »). Essaye : 33 mesures
    // tombent dans NEUF bancs (agenten-jede-abteilung-ziele,
    // agenten-nachspiel-ziel-bleibt-erreicht, repository.test, …). Ce n'est
    // pas une forme perimee, c'est une DECISION, ecrite en toutes lettres
    // vingt lignes plus haut : « 03.09.2026 — PROPRIETAIRE TRANCHE (toutes les
    // corrections, A13) : `wer` est ACCEPTE ici, jamais exige » — et `rolle`
    // a suivi la meme regle le 04.09 (« facultative comme `wer` l'est depuis
    // le matin »). La garde s'applique des que l'ecran NOMME sa rolle, et les
    // ecrans de la maison la nomment (`ZieleTab#setStatus` passe
    // `rolle: akteur`). Rendre le champ obligatoire est un changement de
    // politique, pas une correction de defaut : il appartient a Proprietaire, et
    // il demande un balayage de tous les appelants.
    if (rolle !== undefined && rolle !== null && rolle !== "" && !darfZielPruefen(z, rolle))
      throw new Error("Nur wer das Ziel gesetzt hat, kann es prüfen");
    const nb = clean(nachbesserung);
    if (status === "unzureichend" && !nb)
      throw new Error("Ohne Angabe, was nachzubessern ist, geht das Ziel nicht zurück");
    // ------------------------------------------------------------
    //  05.09.2026 · S74 — « UN ZIEL ATTEINT RESTE ATTEINT, AVEC SA DATE
    //  D'ATTEINTE ». Le scénario pose la question et y répond : le 25.09 la
    //  mesure passe le seuil, le Ziel bascule `erreicht` ; le 28.09 un
    //  nouveau chantier fait retomber la mesure — « le Ziel déjà atteint
    //  doit-il retomber ? Non : un Ziel atteint reste atteint, AVEC SA DATE
    //  D'ATTEINTE. Un nouvel écart ouvre une alarme distincte, il ne réécrit
    //  pas le passé. »
    //
    //  CE QUI MANQUAIT : le Ziel ne portait AUCUNE date de verdict. `status`
    //  était un mot seul ; le QUAND ne vivait qu'au Verlauf, un écran plus
    //  loin, et la ligne du Ziel ne pouvait donc pas dire « erreicht am
    //  25.09.2026 » — la valeur que le tableau d'impact de S74 demande de
    //  LIRE sur cette ligne-là. Famille (i) : un fait écrit nulle part.
    //
    //  DEUX CHAMPS, ET UNE RÈGLE D'ÉCRITURE DIFFÉRENTE POUR CHACUN :
    //   · `entschiedenAm` / `entschiedenVon` — LE DERNIER verdict. Il suit le
    //     statut : une révision (R6 : « toute décision tranchée reste
    //     révisable ») réécrit sa propre date, c'est son objet.
    //   · `erreichtAm` / `erreichtVon` — LA PREMIÈRE atteinte. Elle s'écrit
    //     UNE fois et ne se réécrit JAMAIS : c'est le passé que le scénario
    //     interdit de toucher. Elle survit donc à un retour `offen` comme à
    //     un `verfehlt` postérieur — l'objectif a bien été atteint ce jour-là,
    //     et l'effacer serait exactement la signature d'échec nommée.
    //     Seule `zielSpeichern` (une REFORMULATION du Ziel) ne la porte pas :
    //     elle n'a jamais eu de raison de la produire.
    // ------------------------------------------------------------
    const jetztIso = jetzt();
    const werVerdikt = clean(rolle) || clean(wer) || null;
    const neu = { ...z, status,
      entschiedenAm: jetztIso, entschiedenVon: werVerdikt,
      ...(status === "erreicht" && !z.erreichtAm
        ? { erreichtAm: jetztIso, erreichtVon: werVerdikt }
        : {}),
      // Le renvoi PORTE ce qu'il demande ; un objectif qui repart vers un
      // autre état ne garde pas sous les yeux une consigne périmée.
      ...(status === "unzureichend"
        ? { nachbesserung: nb, nachbesserungAm: jetzt(), nachbesserungVon: clean(rolle) || clean(wer) || null }
        : { nachbesserung: null, nachbesserungAm: null, nachbesserungVon: null }) };
    await sSet(KOORD_KEY, { ...S, ziele: S.ziele.map((x) => x.id === id ? neu : x) });
    // 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », A13) :
    // DÉCISION MUETTE réparée. `zielLoeschen` nommait déjà son objet ; le
    // passage « offen → erreicht / verfehlt » — celui que la GF relit au
    // trimestre pour juger une Abteilung — ne laissait RIEN. Un objectif
    // déclaré atteint sans que personne ne sache qui l'a déclaré, ni quand,
    // n'est pas un objectif : c'est une affirmation.
    // Cahier §1 : ancien → nouveau statut, la personne, l'horodatage.
    // n°159 : `z.rolle` est l'ABTEILUNG visée par l'objectif, pas le rôle de
    // qui tranche — elle reste dans `details` ; la colonne « rôle » revient
    // au rôle de la SESSION, que `logEreignis` pose lui-même.
    // 04.09.2026 (19 h 55) — le RENVOI porte son propre verbe au journal
    // (`ziel_unzureichend`) : « status changé » ne dit pas qu'on a rendu un
    // objectif à son service, ni ce qu'on lui demande de compléter.
    await spure({ aktion: status === "unzureichend" ? "ziel_unzureichend" : "ziel_status_geaendert",
      akteur: wer || null, ref: id,
      vorher: z.status || "offen", nachher: status,
      ...(status === "unzureichend" ? { grund: nb } : {}),
      details: { titel: z.titel || null, rolle: z.rolle || null,
        periode: z.periode || null, datum: z.datum || null,
        gesetztVon: zielPoseur(z),
        // S74 : la date d'atteinte voyage AVEC le verdict. Quand un statut
        // postérieur passe dessus, le journal montre qu'elle n'a pas bougé —
        // c'est là que « le passé ne se réécrit pas » devient lisible.
        erreichtAm: neu.erreichtAm || null,
        ...(status === "unzureichend" ? { nachbesserung: nb } : {}) } });
    // 04.09.2026 (16 h 35) — PROPRIETAIRE : L'ABTEILUNG APPREND LE VERDICT PORTÉ
    // SUR ELLE. « offen → erreicht / verfehlt » est la ligne que la GF relit
    // au trimestre pour juger un service ; ce service-là était le seul à ne
    // pas la voir passer. Sa cloche porte son PROPRE id
    // (`ziel:<id>:<rolle>:status`) : le verdict n'efface pas l'avis de pose,
    // et un jugement révisé remplace le sien au lieu d'en empiler un second.
    if (z.rolle)
      await melde(zielZugewiesenNotif(z.rolle, { zielId: id, titel: z.titel,
        periode: z.periode, datum: z.datum, status, urteil: true,
        nachbesserung: nb || null })); else if (z.an) await melde(zielGesendetNotif(z.an, { zielId: id, titel: z.titel, periode: z.periode, datum: z.datum, status, urteil: true, nachbesserung: nb || null }));   // HOTFIX Nr. 3 : le verdict sonne aussi à l'adresse
    // 04.09.2026 (19 h 55) — LA QUESTION EST RÉPONDUE, LA CLOCHE PART. Le
    // poseur avait été appelé par la Rückmeldung ; il vient de trancher, donc
    // l'avis « bitte prüfen » ne dit plus rien de vrai et il est RETIRÉ
    // (§11.1 : « retirer la cloche quand le fait est réglé »). Une seule
    // exception ne serait pas une exception : le renvoi « unzureichend »
    // referme aussi la question — la balle est repassée à l'Abteilung, qui
    // remeldera, ce qui reposera la cloche.
    await ziehZurueck(`ziel:${id}:rueckmeldung`);
    return neu;
  },

  async zielLoeschen(id, grund) {
    const S = norm(await sGet(KOORD_KEY, null));
    // 03.09.2026 — banc SPUR (A10) : un objectif d'Abteilung s'efface avec son
    // titre et son état, sinon le trimestre suivant ne sait plus ce qui fut visé.
    const z = S.ziele.find((x) => x.id === id) || null;
    // 23.09.2026 (Gate Sweep ⑦) — UN OBJECTIF DÉJÀ PARTI NE REPART PAS. Le
    // second clic réécrivait tout le magasin pour une pièce que plus rien ne
    // nomme. Le geste, lui, garde sa ligne `{ unbekannt: true }` — même règle
    // que le rapport (banc n°158, ③c) : un clic qui n'a rien trouvé se dit.
    if (!z) {
      await spure({ aktion: "ziel_geloescht", ref: id, grund: clean(grund) || null,
        vorher: null, nachher: null, details: { unbekannt: true } });
      return { id };
    }
    // 23.09.2026 (Gate Sweep ⑤) — ET IL DIT POURQUOI. Le Ziel emporte avec lui
    // ce qui était déjà atteint (l'écran le dit) : le lecteur du trimestre
    // suivant doit savoir si l'objectif était faux, dépassé ou abandonné.
    if (!clean(grund)) throw new Error("Grund der Löschung ist Pflicht");
    await sSet(KOORD_KEY, { ...S, ziele: S.ziele.filter((x) => x.id !== id) });
    // 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections ») : la trace
    // nomme les champs QUE LE ZIEL PORTE. Elle citait `abteilung` et `frist`,
    // deux noms que `zielSpeichern` n'écrit nulle part (les champs réels sont
    // periode / datum / rolle) : la ligne du Verlauf affichait donc deux
    // « null » constants et taisait la période visée. Une trace qui nomme un
    // champ inexistant ment aussi sûrement qu'une trace absente.
    await spure({ aktion: "ziel_geloescht", ref: id, grund: clean(grund),
      vorher: z ? (z.titel || null) : null, nachher: null,
      details: z ? { titel: z.titel || null, rolle: z.rolle || null,
        status: z.status || null, periode: z.periode || null,
        datum: z.datum || null } : { unbekannt: true } });
    // 04.09.2026 (16 h 35) — le Ziel n'existe plus : ses DEUX cloches non plus.
    // Un avis qui envoie lire un objectif effacé est un clic mort, et le pire
    // des mensonges d'écran — celui qui promet quelque chose qui n'est nulle
    // part (§11.1 : « retirer la cloche quand le fait est réglé »).
    if (z && z.rolle) {
      await ziehZurueck(`ziel:${id}:${z.rolle}`);
      await ziehZurueck(`ziel:${id}:${z.rolle}:status`);
    }
    // 04.09.2026 (19 h 55) — la TROISIÈME cloche du Ziel : celle qui remonte.
    // Un poseur invité à « prüfen » un objectif effacé cliquerait dans le vide.
    if (z) await ziehZurueck(`ziel:${id}:rueckmeldung`); if (z && z.an) { await ziehZurueck(`ziel:${id}:${z.an}`); await ziehZurueck(`ziel:${id}:${z.an}:status`); }   // HOTFIX Nr. 3 : la cloche d'une adresse (dispo, ma:*, ma:<id>) part avec le Ziel
    return { id };
  },

  // ---------- BERICHTE ----------
  async berichtSpeichern(b) {
    const fehler = berichtFehler(b);
    if (fehler) throw new Error(fehler);
    const S = norm(await sGet(KOORD_KEY, null));
    const alt = b.id && S.berichte.find((x) => x.id === b.id);
    // ------------------------------------------------------------
    //  29.09.2026 · MISSION D3 — LES DEUX CHAMPS NEUFS, ET CE QU'UNE
    //  CORRECTION NE DOIT PAS EMPORTER.
    //
    //  `felder` est une liste BLANCHE, exactement comme celle de
    //  `todoSpeichern` : ce qu'elle ne nomme pas n'entre pas dans le magasin,
    //  sans erreur et sans trace. La Baustelle et la Schicht (`sid`) entrent
    //  donc ici, sinon un rapport dirait « 3 Baustellen ohne LN » sans jamais
    //  dire lesquelles, et le lecteur n'aurait plus qu'à deviner.
    //
    //  ET ELLES SUIVENT LA RÈGLE DE CONSERVATION DU MODULE : ce que l'appelant
    //  ne NOMME pas (undefined) est conservé ; ce qu'il met explicitement à
    //  null ou "" est bien effacé. Un formulaire qui corrige une faute de
    //  frappe dans le titre ne doit pas emporter le chantier dont le rapport
    //  parle — c'est le tort que D2 vient de réparer sur la tâche.
    // ------------------------------------------------------------
    const behalten = (feld) => (b[feld] !== undefined
      ? (clean(b[feld]) || null)
      : (alt && alt[feld] != null ? alt[feld] : null));
    // ------------------------------------------------------------
    //  BUGS-947 S143-7 — QUATRE CHAMPS NE SUIVAIENT PAS LA REGLE DU MODULE.
    //
    //  Le commentaire ci-dessus la dit en toutes lettres : « ce que l'appelant
    //  ne NOMME pas (undefined) est conserve ». `baustelle` et `sid`
    //  l'appliquaient (`behalten`), et seulement eux. `abteilung`, `periode`,
    //  `datum` et `autor` lisaient `b.x` directement, puis `{ ...alt,
    //  ...felder }` ecrasait l'ancien avec cette lecture. Une edition
    //  PARTIELLE — un ecran, un script, une file hors-ligne qui ne renvoie
    //  que le titre — remettait donc `datum` A AUJOURD'HUI, `periode` a
    //  « woche », et effacait `autor` et `abteilung`. Le rapport changeait de
    //  semaine et perdait son auteur pour une faute de frappe corrigee.
    //  (MEDIUM parce que les formulaires de la maison renvoient tout
    //  l'enregistrement ; mais la regle est la regle, et elle est ecrite.)
    //
    //  `mitStandard` dit les deux choses ensemble : ce qui est NOMME gagne
    //  (vide = on retombe sur le defaut, comme avant), ce qui est ABSENT
    //  garde l'ancien, et une CREATION — qui n'a pas d'ancien — prend le
    //  defaut, donc le jour du jour pour `datum`.
    // ------------------------------------------------------------
    const mitStandard = (feld, standard) => {
      if (b[feld] !== undefined) return clean(b[feld]) || standard;
      if (alt && clean(alt[feld])) return clean(alt[feld]);
      return standard;
    };
    const felder = {
      abteilung: behalten("abteilung"), titel: clean(b.titel),
      // 29.09.2026 (D3) : `clean` ecrasait les retours a la ligne, donc les
      // PARAGRAPHES. `berichtText` fait le meme nettoyage, ligne par ligne.
      text: berichtText(b.text), kennzahlen: b.kennzahlen || null,
      periode: mitStandard("periode", "woche"),
      datum: mitStandard("datum", isoDay(new Date())),
      autor: behalten("autor"),
      baustelle: behalten("baustelle"), sid: behalten("sid"),
    };
    // ------------------------------------------------------------
    //  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — L'ANLAGE, ET LE STATUT.
    //
    //  ① LA PIÈCE JOINTE. Le rapport ne transporte que la RÉFÉRENCE
    //    (`dateiId` + nom + type + poids) : le binaire vit dans `file:<id>`,
    //    déposé par la porte de fichiers (`lib/files.js#saveFile`), comme le
    //    Leistungsnachweis et l'Aushang. La forme est normalisée ICI — un
    //    écran qui enverrait une pièce sans `dateiId` n'écrit pas une ligne
    //    vide dans la liste.
    //    UNE ÉDITION QUI NE NOMME PAS `anlagen` NE LES EFFACE PAS : c'est la
    //    règle du module (`todoSpeichern`, « ce que l'appelant ne NOMME pas est
    //    conservé »), et un formulaire de correction de titre ne doit pas
    //    emporter le PDF de la semaine.
    //    ET RIEN N'EST DÉTRUIT : une pièce retirée porte `archiviert: true`
    //    (voir `berichtAnlageEntfernen`), elle reste au Datencenter.
    //
    //  ② LE STATUT DE DÉPART. Un rapport qui NAÎT est « neu » — c'est du
    //    courrier que personne n'a ouvert. Une CORRECTION garde le statut
    //    atteint : re-poster un rapport déjà traité ne le renvoie pas dans la
    //    pile du lundi. Les rapports d'AVANT ce matin ne portent aucun champ
    //    `status` et se lisent « gelesen » (`berichtStatus`, logic.js) : leur
    //    absence de champ EST la signature de leur ancienneté, et cette porte
    //    ne la réécrit pas.
    // ------------------------------------------------------------
    const anlagenRoh = b.anlagen !== undefined
      ? berichtAnlagen({ anlagen: b.anlagen })
      : (alt ? berichtAnlagen(alt) : berichtAnlagen({ anlagen: [], dateiId: b.dateiId, dateiName: b.dateiName }));
    const anlagen = anlagenRoh.map((a) => ({ ...a, ts: a.ts || jetzt(), von: a.von || felder.autor || null }));
    // 23.09.2026 (Gate Sweep ⑦) — UN DOUBLE ENVOI N'EST PAS DEUX RAPPORTS.
    // Même clef que les tâches (`clientRequestId`, frappée par le formulaire
    // en s'ouvrant) : le second envoi rend le rapport déjà remonté, au lieu
    // d'en poser un second que la Geschäftsführung lirait deux fois — et dont
    // les Kennzahlen compteraient double dans la série de la semaine.
    const clientRequestId = !b.id ? (clean(b.clientRequestId) || null) : null;
    const gleicherRuf = clientRequestId
      && S.berichte.find((x) => x && x.clientRequestId === clientRequestId);
    if (gleicherRuf) return gleicherRuf;
    const neu = alt
      ? { ...alt, ...felder, anlagen }
      : { id: b.id || uid(), ...felder, anlagen, clientRequestId, status: "neu", createdAt: jetzt() };
    await sSet(KOORD_KEY, {
      ...S,
      berichte: alt ? S.berichte.map((x) => x.id === neu.id ? neu : x) : [...S.berichte, neu],
    });
    // 03.09.2026 — DETTE DES ÉCRITURES MUETTES (n°158) : le rapport de
    // période entre au journal universel. `berichtLoeschen` disait déjà
    // qu'un rapport DISPARAISSAIT (« la série statistique a un trou que rien
    // n'explique ») ; son dépôt et ses corrections ne disaient rien. Un
    // rapport de semaine réécrit après coup — ses Kennzahlen changées une
    // fois la semaine close — est précisément ce qu'un lecteur doit pouvoir
    // constater : ancien → nouveau titre le portent, et `kennzahlen` dit
    // COMBIEN de chiffres accompagnaient le texte (le journal compte, il ne
    // recopie pas la série : elle vit dans le rapport).
    const kz = felder.kennzahlen && typeof felder.kennzahlen === "object"
      ? (Array.isArray(felder.kennzahlen) ? felder.kennzahlen.length
        : Object.keys(felder.kennzahlen).length)
      : 0;
    await spure({ aktion: alt ? "bericht_geaendert" : "bericht_erstellt",
      akteur: neu.autor || null, ref: neu.id,
      vorher: alt ? (alt.titel || null) : null, nachher: neu.titel || null,
      details: { titel: neu.titel || null, abteilung: neu.abteilung || null,
        periode: neu.periode || null, datum: neu.datum || null,
        autor: neu.autor || null, kennzahlen: kz,
        // 29.09.2026 (D3) — D'OÙ PARLE CE RAPPORT. Le journal le nomme, pour
        // qu'on puisse retrouver au Verlauf tous les rapports d'un chantier.
        baustelle: neu.baustelle || null, sid: neu.sid || null,
        // 05.09.2026 : le journal COMPTE les pièces jointes (il ne recopie pas
        // leurs noms — la pièce vit au Datencenter). Un rapport qui perd son
        // PDF d'une correction à l'autre se lit alors dans le Verlauf.
        anlagen: (neu.anlagen || []).filter((a) => a && !a.archiviert).length } });
    // 04.09.2026 (14 h 25) — PROPRIETAIRE : un Bericht remonte « au Teamleiter, a
    // la Geschaeftsfuehrung ou a l Admin ». La trace disait au JOURNAL qu un
    // rapport etait arrive ; personne n en etait AVERTI. Les trois cloches
    // partent apres l ecriture reussie, best-effort (`melde` n echoue jamais
    // le depot), et leur id deterministe fait qu une correction remplace sa
    // propre cloche au lieu d en empiler une seconde.
    for (const n of berichtGemeldetNotifs(neu)) await melde(n);
    return neu;
  },

  // ---------- ARCHIV (04.09.2026, 14 h 32 — Proprietaire : « le Bericht doit
  //  aussi etre ARCHIVABLE ») ----------
  //  Archiver n EFFACE rien : le rapport garde son texte, ses Kennzahlen, sa
  //  date et son autrice ; il quitte seulement les listes courantes
  //  (`berichteVon` / `letzteBerichte`, logic.js) pour le bloc « Archiv ».
  //  C est le geste REVERSIBLE que la suppression n est pas — d ou l absence
  //  de question de danger a l ecran, et la porte de retour ci-dessous.
  //  05.09.2026 : le droit se lit dans la matrice (`berichte_lesen`) — ranger
  //  ce qu'on a lu fait partie de le lire. `schreibRechte` porte la surcharge
  //  de la GF quand l'écran la connaît ; sans elle, le standard répond.
  async berichtArchivieren({ id, akteur = null, rolle = null, schreibRechte = null } = {}) {
    if (!darfBerichtArchivieren(rolle, schreibRechte)) throw new Error("Keine Berechtigung");
    const S = norm(await sGet(KOORD_KEY, null));
    const b = S.berichte.find((x) => x.id === id);
    if (!b) throw new Error("Bericht nicht gefunden");
    if (b.archiviert) return b;
    const neu = { ...b, archiviert: true, archiviertAm: jetzt(),
      archiviertVon: clean(akteur) || clean(rolle) || null };
    await sSet(KOORD_KEY, { ...S, berichte: S.berichte.map((x) => x.id === id ? neu : x) });
    // n°159 : la PERSONNE dans « qui », le PROFIL dans sa propre colonne —
    // jamais le role a la place du nom.
    await spure({ aktion: "bericht_archiviert", ref: id,
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: "aktiv", nachher: "archiviert",
      details: { titel: neu.titel || null, abteilung: neu.abteilung || null,
        periode: neu.periode || null, datum: neu.datum || null } });
    return neu;
  },

  //  Le retour. Le MOTIF est obligatoire : une decision qui se defait doit
  //  dire pourquoi, sinon le journal montre un aller-retour que rien
  //  n explique (meme doctrine que `todoOrganisationZurueckziehen`).
  async berichtWiederherstellen({ id, grund = "", akteur = null, rolle = null, schreibRechte = null } = {}) {
    if (!darfBerichtArchivieren(rolle, schreibRechte)) throw new Error("Keine Berechtigung");
    const g = clean(grund);
    if (!g) throw new Error("Grund ist Pflicht");
    const S = norm(await sGet(KOORD_KEY, null));
    const b = S.berichte.find((x) => x.id === id);
    if (!b) throw new Error("Bericht nicht gefunden");
    // 17.10.2026 (BUGS-947 · train 4, D1) — UN RAPPORT DEJA ACTIF NE SE
    // RESTAURE PAS : le premier clic l'a sorti de l'archive ; le second le
    // rend tel quel, sans ligne « archiviert -> aktiv » qui mentirait sur
    // l'etat d'avant.
    if (!b.archiviert) return b;
    const neu = { ...b, archiviert: false, archiviertAm: null, archiviertVon: null,
      wiederhergestelltAm: jetzt(), wiederhergestelltGrund: g };
    await sSet(KOORD_KEY, { ...S, berichte: S.berichte.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "bericht_wiederhergestellt", ref: id,
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: "archiviert", nachher: "aktiv", grund: g,
      details: { titel: neu.titel || null, abteilung: neu.abteilung || null,
        grund: g } });
    return neu;
  },

  // ============================================================
  //  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — LE CLASSEMENT DE LA BOÎTE :
  //  « neu → gelesen → in Bearbeitung → erledigt / archiviert … “gelesen von
  //  <nom> le <date>” tracé, accusé visible chez l'auteur ».
  //
  //  UNE SEULE PORTE POUR LES QUATRE ÉTATS, et pas quatre verbes : le jour où
  //  un cinquième état naît, il n'y a rien à rebrancher. Trois choses s'y font
  //  ensemble, parce qu'elles ne peuvent pas se faire à moitié :
  //   ① LE DROIT — `berichte_lesen` (la matrice), pas la liste gravée d'hier ;
  //   ② LE « GELESEN VON … » — apposé à la PREMIÈRE ouverture, jamais réécrit
  //     ensuite : « qui l'a ouvert le premier » est un fait, et le second
  //     lecteur ne l'efface pas. Il porte le NOM dans « qui » et le PROFIL
  //     dans sa colonne (n°159) ;
  //   ③ L'ACCUSÉ chez l'auteur — une cloche, une seule, au moment où le
  //     rapport cesse d'être du courrier non ouvert.
  //
  //  UN NO-OP N'EST PAS UN ACTE (Q20) : re-marquer « gelesen » un rapport déjà
  //  lu ne trace rien et ne sonne rien. Sans cette garde, un écran qui marque
  //  la lecture à l'ouverture ferait une ligne de Verlauf par regard.
  // ============================================================
  async berichtStatusSetzen({ id, status, akteur = null, rolle = null, schreibRechte = null } = {}) {
    if (!darfBerichteLesen(rolle, schreibRechte)) throw new Error("Keine Berechtigung");
    if (!istBerichtStatus(status)) throw new Error("Unbekannter Status");
    const S = norm(await sGet(KOORD_KEY, null));
    const b = S.berichte.find((x) => x.id === id);
    if (!b) throw new Error("Bericht nicht gefunden");
    const vorher = berichtStatusRoh(b);
    // Le premier regard laisse sa marque, quel que soit l'état visé : passer
    // un rapport « neu » directement à « erledigt », c'est l'avoir lu.
    const erstesMal = !b.gelesenAm;
    if (vorher === status && !erstesMal) return b;
    // ------------------------------------------------------------
    //  29.09.2026 · MISSION D3 — L'HISTORIQUE DE TRAITEMENT, DATÉ.
    //
    //  La boîte savait dans QUEL état elle était ; elle ne savait pas COMMENT
    //  elle y était venue. « Erledigt » ne disait ni quand, ni par qui, ni
    //  depuis quel état — l'écran ne pouvait montrer qu'un mot.
    //
    //  ET LA LISTE NAÎT AVEC SON TROU QUAND ELLE NAÎT TARD. Un rapport déjà
    //  « in Bearbeitung » avant ce jour n'a jamais eu sa transition écrite :
    //  la liste qui commence ici ne doit PAS se présenter comme entière.
    //  `bearbeitungLueckenhaft` NOMME ce trou, et `berichtBearbeitungsHistorie`
    //  le rend à l'écran — un inconnu montré comme un fait est la faute que
    //  n°450 a coûté à la fiche de paie.
    // ------------------------------------------------------------
    const bearbBisher = Array.isArray(b.bearbeitungsHistorie) ? b.bearbeitungsHistorie : null;
    const lueckenhaft = b.bearbeitungLueckenhaft != null
      ? !!b.bearbeitungLueckenhaft
      : (bearbBisher == null && (vorher === "in_bearbeitung" || vorher === "erledigt"));
    const ts = jetzt();
    const wer = clean(akteur) || null;
    const alsRolle = clean(rolle) || null;
    const leseBisher = leseListe(b);
    const leseNeu = schonGelesenVon(leseBisher, wer, alsRolle)
      ? leseBisher
      : [...leseBisher, { ts, wer, rolle: alsRolle }];
    const neu = { ...b, status,
      leseHistorie: leseNeu,
      bearbeitungsHistorie: [...(bearbBisher || []),
        { ts, von: vorher, nach: status, wer, rolle: alsRolle }],
      bearbeitungLueckenhaft: lueckenhaft,
      ...(erstesMal ? { gelesenAm: ts, gelesenVon: wer,
        gelesenRolle: alsRolle } : {}) };
    await sSet(KOORD_KEY, { ...S, berichte: S.berichte.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "bericht_status", ref: id,
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher, nachher: status,
      details: { titel: neu.titel || null, abteilung: neu.abteilung || null,
        periode: neu.periode || null, datum: neu.datum || null,
        gelesenAm: neu.gelesenAm || null } });
    // L'ACCUSÉ ne part qu'à la première ouverture — l'auteur veut savoir que
    // la Leitung l'a lu, pas suivre le rangement interne de sa boîte.
    if (erstesMal) await melde(berichtGelesenNotif(neu));
    return neu;
  },

  // ============================================================
  //  29.09.2026 · MISSION D3 (update 6) — LA MARQUE DE LECTURE, ET
  //  L'HISTORIQUE COMPLET DE CEUX QUI ONT OUVERT.
  //
  //  POURQUOI UNE PORTE À ELLE. `berichtGelesen` marquait la PREMIÈRE
  //  ouverture et se taisait ensuite : le second lecteur n'existait nulle
  //  part, et l'auteur ne pouvait pas savoir que la GF ET le Teamleiter
  //  l'avaient tous deux lu. La liste nomme donc les LECTEURS.
  //
  //  UN SECOND REGARD N'EST PAS UN SECOND FAIT (Q20). La liste s'allonge
  //  d'une ligne par PERSONNE, jamais par clic : sans cette garde, un écran
  //  qui marque la lecture à l'ouverture écrirait une ligne de Verlauf par
  //  regard — c'est mot pour mot ce que l'en-tête de `berichtStatusSetzen`
  //  refuse depuis le 05.09.
  //
  //  ELLE NE RECULE RIEN. Un rapport « in Bearbeitung » qu'on rouvre reste
  //  « in Bearbeitung » : seul un rapport « neu » passe « gelesen ». Marquer
  //  un regard ne doit pas défaire le travail de quelqu'un d'autre.
  //
  //  SON NOM DIT CE QU'ELLE EST : une marque de lecture (…AlsGelesen), et
  //  une marque de lecture n'a pas de chemin de retour — elle ne décide
  //  rien, elle date ce qui est déjà arrivé.
  // ============================================================
  async berichtAlsGelesen({ id, akteur = null, rolle = null, schreibRechte = null } = {}) {
    if (!darfBerichteLesen(rolle, schreibRechte)) throw new Error("Keine Berechtigung");
    const S = norm(await sGet(KOORD_KEY, null));
    const b = S.berichte.find((x) => x.id === id);
    if (!b) throw new Error("Bericht nicht gefunden");
    const wer = clean(akteur) || null;
    const alsRolle = clean(rolle) || null;
    const bisher = leseListe(b);
    const erstesMal = !b.gelesenAm;
    // UN NO-OP N'EST PAS UN ACTE : cette personne a déjà sa ligne, la liste
    // est déjà tenue, et le rapport a déjà son accusé. Rien n'a changé, donc
    // rien ne s'écrit, rien ne se trace et rien ne sonne.
    if (!erstesMal && Array.isArray(b.leseHistorie) && schonGelesenVon(bisher, wer, alsRolle)) return b;
    const ts = jetzt();
    const liste = schonGelesenVon(bisher, wer, alsRolle)
      ? bisher
      : [...bisher, { ts, wer, rolle: alsRolle }];
    // Seul un rapport NEUF change d'état en s'ouvrant. « In Bearbeitung » et
    // « erledigt » sont du travail : un regard ne les défait pas.
    const status = berichtStatusRoh(b) === "neu" ? "gelesen" : berichtStatusRoh(b);
    const neu = { ...b, status, leseHistorie: liste,
      ...(erstesMal ? { gelesenAm: ts, gelesenVon: wer, gelesenRolle: alsRolle } : {}) };
    await sSet(KOORD_KEY, { ...S, berichte: S.berichte.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "bericht_gelesen_markiert", ref: id,
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: berichtStatusRoh(b), nachher: status,
      details: { titel: neu.titel || null, abteilung: neu.abteilung || null,
        periode: neu.periode || null, datum: neu.datum || null,
        leser: liste.length } });
    // L'ACCUSÉ ne part qu'à la première ouverture — l'auteur attend « la
    // Leitung l'a lu », pas un compteur de lecteurs.
    if (erstesMal) await melde(berichtGelesenNotif(neu));
    return neu;
  },

  /** Le geste le plus courant, nommé : ouvrir le courrier. Il délègue à la
   *  marque de lecture ci-dessus — un seul chemin, une seule histoire. Le nom
   *  reste : App.jsx et les deux écrans l'appellent ainsi depuis le 05.09. */
  async berichtGelesen({ id, akteur = null, rolle = null, schreibRechte = null } = {}) {
    return kv.berichtAlsGelesen({ id, akteur, rolle, schreibRechte });
  },

  // ============================================================
  //  29.09.2026 · MISSION D3 — LA PIÈCE NACHGEREICHT (« en complément daté
  //  après dépôt »).
  //
  //  Le rapport pouvait porter ses pièces AU DÉPÔT et rien après : le tableau
  //  qui arrive le mardi n'avait aucun chemin, et il finissait dans un mail.
  //  Cette porte l'ajoute, DATÉE et SIGNÉE (`ts`, `von`, `nachgereicht`), sans
  //  toucher à une seule des pièces déjà là — « fermeture ou correction ne
  //  supprime pas ses preuves ».
  //
  //  LE REFUS DIT POURQUOI (09.08) : `anlageFehler` rend la phrase exacte
  //  (type, taille, fichier vide, nom manquant), la même que l'écran affiche
  //  AVANT d'appeler — l'écran ne recopie pas la règle, il l'appelle.
  //
  //  SON CHEMIN DE RETOUR est sa sœur `berichtAnlageEntfernen`, qui ARCHIVE
  //  la pièce au lieu de la détruire (Proprietaire : « jamais détruite »).
  // ============================================================
  async berichtAnlageNachreichen({ id, anlage = null, akteur = null, rolle = null, schreibRechte = null } = {}) {
    const S = norm(await sGet(KOORD_KEY, null));
    const b = S.berichte.find((x) => x.id === id);
    if (!b) throw new Error("Bericht nicht gefunden");
    if (!darfAnlageNachreichen(b, akteur, rolle, schreibRechte)) throw new Error("Keine Berechtigung");
    const d = anlage || {};
    const dateiId = clean(d.dateiId);
    if (!dateiId) throw new Error("Datei fehlt");
    const fehler = anlageFehler(d);
    if (fehler) throw new Error(fehler);
    const liste = berichtAnlagen(b);
    // DOUBLE CLIC : le même fichier ne s'ajoute pas deux fois. Une pièce
    // ARCHIVÉE, elle, peut revenir — c'est un fait neuf, pas un doublon.
    if (liste.some((a) => a.dateiId === dateiId && !a.archiviert)) return b;
    const groesse = Number(d.groesse != null ? d.groesse : d.size);
    const eintrag = {
      id: clean(d.id) || dateiId,
      dateiId,
      dateiName: clean(d.dateiName) || clean(d.name) || "Anhang",
      groesse: Number.isFinite(groesse) && groesse > 0 ? groesse : null,
      typ: clean(d.typ) || clean(d.type) || null,
      ts: jetzt(),
      von: clean(akteur) || clean(rolle) || null,
      nachgereicht: true,
    };
    const neu = { ...b, anlagen: [...liste, eintrag] };
    await sSet(KOORD_KEY, { ...S, berichte: S.berichte.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "bericht_anlage_nachgereicht", ref: id,
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: null, nachher: eintrag.dateiName,
      details: { titel: neu.titel || null, abteilung: neu.abteilung || null,
        dateiId: eintrag.dateiId, dateiName: eintrag.dateiName,
        groesse: eintrag.groesse, typ: eintrag.typ } });
    for (const n of berichtAnlageNachgereichtNotifs(neu, eintrag, schreibRechte, { wieBericht: anhangGlockeWieBericht() })) await melde(n);   // R6 11.11 : Schalter AUS (Standard) → wie in Prod, jedes Profil mit `berichte_lesen`
    return neu;
  },

  // ------------------------------------------------------------
  //  05.09.2026 · PROPRIETAIRE — « retirable par l'auteur tant que le Bericht
  //  n'est pas lu ; ARCHIVÉE, jamais détruite ».
  //
  //  La pièce garde son `dateiId` : le binaire reste dans `file:<id>` et la
  //  ligne reste au Datencenter, sous le drapeau `archiviert`. C'est le même
  //  geste que le retrait d'un Aushang (S72), et pour la même raison — un
  //  document qui a existé dans une décision ne s'efface pas de l'histoire.
  //  Le DROIT est celui de la logique (`darfAnlageEntfernen`) : l'auteur, ou
  //  son Abteilung quand le rapport n'est pas signé, et seulement tant que
  //  personne ne l'a ouvert.
  // ------------------------------------------------------------
  async berichtAnlageEntfernen({ id, anlageId, akteur = null, rolle = null } = {}) {
    const S = norm(await sGet(KOORD_KEY, null));
    const b = S.berichte.find((x) => x.id === id);
    if (!b) throw new Error("Bericht nicht gefunden");
    if (!darfAnlageEntfernen(b, akteur, rolle)) throw new Error("Keine Berechtigung");
    const liste = berichtAnlagen(b);
    const treffer = liste.find((a) => a.id === anlageId || a.dateiId === anlageId);
    if (!treffer) throw new Error("Anhang nicht gefunden");
    if (treffer.archiviert) return b;
    const anlagen = liste.map((a) => (a === treffer
      ? { ...a, archiviert: true, archiviertAm: jetzt(), archiviertVon: clean(akteur) || clean(rolle) || null }
      : a));
    const neu = { ...b, anlagen };
    await sSet(KOORD_KEY, { ...S, berichte: S.berichte.map((x) => x.id === id ? neu : x) });
    await spure({ aktion: "bericht_anlage_archiviert", ref: id,
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: treffer.dateiName || "Anhang", nachher: null,
      details: { titel: neu.titel || null, abteilung: neu.abteilung || null,
        dateiId: treffer.dateiId, dateiName: treffer.dateiName } });
    return neu;
  },

  async berichtLoeschen(id, grund) {
    const S = norm(await sGet(KOORD_KEY, null));
    // 03.09.2026 — banc SPUR (A10) : un rapport de semaine retiré emporte ses
    // Kennzahlen ; sans trace, la série statistique a un trou que rien n'explique.
    const b = S.berichte.find((x) => x.id === id) || null;
    // 23.09.2026 (Gate Sweep ⑦) — UN RAPPORT DÉJÀ PARTI NE REPART PAS, MAIS LE
    // GESTE SE DIT. Le banc n°158 (③c) tient la règle : un clic sur un rapport
    // disparu laisse sa ligne `{ unbekannt: true }`, sinon on cherche un
    // coupable. Ce qui tombe, c'est la réécriture du magasin (et de sa
    // version) pour une pièce qui n'y est plus.
    if (!b) {
      await spure({ aktion: "bericht_geloescht", ref: id, grund: clean(grund) || null,
        akteur: (verlaufAkteur() && verlaufAkteur().name) || null,
        vorher: null, nachher: null, details: { unbekannt: true } });
      return { id };
    }
    // 23.09.2026 (Gate Sweep ⑤) — ET LE TROU DE LA SÉRIE S'EXPLIQUE. La trace
    // dit ce qui part ; elle ne disait pas pourquoi, et c'est exactement ce
    // que la Geschäftsführung cherchera devant une semaine sans chiffres.
    if (!clean(grund)) throw new Error("Grund der Löschung ist Pflicht");
    await sSet(KOORD_KEY, { ...S, berichte: S.berichte.filter((x) => x.id !== id) });
    await spure({ aktion: "bericht_geloescht", ref: id, grund: clean(grund),
      akteur: (verlaufAkteur() && verlaufAkteur().name) || (b ? (b.autor || null) : null),
      vorher: b ? (b.titel || null) : null, nachher: null,
      details: b ? { titel: b.titel || null, abteilung: b.abteilung || null,
        periode: b.periode || null, datum: b.datum || null } : { unbekannt: true } });
    return { id };
  },

  // ============================================================
  //  29.09.2026 · D4 — LES DEUX PORTES DU REGISTRE DES DÉCISIONS (F5).
  //
  //  POURQUOI ELLES EXISTENT. Un fait de la file se ferme de DEUX façons, et
  //  de deux seulement (`lib/entscheidungen.js`) : ① le fait disparaît ET sa
  //  source a répondu — personne n'a rien à écrire ; ② quelqu'un DÉCIDE que
  //  ce fait est clos, et dit pourquoi. La seconde n'avait aucune porte :
  //  l'écran de D1 rendait un bouton « Mit Grund schließen » que rien ne
  //  pouvait enregistrer. Un geste sans porte est un geste qui n'existe pas.
  //
  //  LE MOTIF EST OBLIGATOIRE, À LA PORTE ET PAS SEULEMENT À L'ÉCRAN (règle
  //  A1 : « l'écran refuse ce que la porte refuse » ; 09.08 : « un refus
  //  exige son motif »). Fermer sans motif serait exactement le faux vert que
  //  cette file existe pour empêcher : le fait disparaîtrait de l'écran sans
  //  que personne sache par quelle main.
  //
  //  RIEN N'EST ÉCRASÉ. Une décision déjà inscrite ne se réécrit pas en
  //  silence : `entscheidungSchliessen` REFUSE un identifiant déjà fermé, et
  //  `entscheidungZuruecknehmen` est le seul chemin de retour — avec son
  //  propre motif. La décision reprise ne s'efface pas non plus : elle rejoint
  //  `verlauf`, parce que quelqu'un A décidé ce jour-là, et que c'est un fait
  //  daté (même doctrine que `pruefungVerlauf`, 04.09).
  // ============================================================
  async entscheidungSchliessen({ id, grund, wer, regel = null, sid = null,
    baustelle = null, besitzer = null, ziel = null, text = null }) {
    const kennung = clean(id);
    if (!kennung) throw new Error("Entscheidung nicht gefunden");
    // JUMEAU-2 24.12 (COORD 12:40 : personne n'a demandé un motif obligatoire) : le motif est facultatif ; sans motif, l'acte le dit (« ohne Angabe »), il reste daté et signé.
    const S = norm(await sGet(KOORD_KEY, null));
    if (S.entscheidungen.some((x) => x && clean(x.id) === kennung))
      throw new Error("Diese Entscheidung ist bereits geschlossen");
    const akte = {
      id: kennung,
      grund: clean(grund) || "ohne Angabe",
      wer: clean(wer) || (verlaufAkteur() && verlaufAkteur().name) || null,
      zeit: jetzt(),
      regel: clean(regel) || null,
      sid: clean(sid) || null,
      baustelle: clean(baustelle) || null,
      besitzer: clean(besitzer) || null,
      // Le libellé du fait au moment où on le ferme : la règle peut changer
      // de phrase, la décision garde la sienne.
      text: clean(text) || null,
      verlauf: [],
    };
    await sSet(KOORD_KEY, { ...S, entscheidungen: [...S.entscheidungen, akte] });
    await spure({ aktion: "entscheidung_geschlossen", akteur: akte.wer, ref: kennung,
      grund: akte.grund, vorher: "offen", nachher: "entschieden",
      details: { regel: akte.regel, sid: akte.sid, baustelle: akte.baustelle,
        besitzer: akte.besitzer } });
    // L'ABTEILUNG QUI ATTENDAIT L'APPREND. Le fait était chez elle ; il est
    // clos par une main qui n'est pas forcément la sienne, et le motif part
    // avec la cloche — sinon elle continue de chercher une anomalie que
    // quelqu'un a déjà tranchée.
    if (akte.besitzer)
      await melde(entscheidungGeschlossenNotif(akte.besitzer,
        { id: kennung, text: akte.text, grund: akte.grund, wer: akte.wer, view: clean(ziel) || null }));
    return akte;
  },

  // ============================================================
  //  01.10.2026 · S4 — LE REPORT ET LE REFUS MOTIVÉ (Wortlaut 274, §9).
  //
  //  « Un report ou un refus motivé est respecté ; une situation revient à la
  //  date convenue ou lorsqu'un fait pertinent change. Un refus répété
  //  n'efface pas une obligation active. »
  //
  //  CE QUE CES PORTES NE FONT PAS : elles ne ferment rien. Le fait reste
  //  produit par sa règle, l'entrée reste dans la file, et les compteurs de
  //  menu la comptent encore. Ce qui change, c'est ce que le KOMPASS en fait
  //  (`lib/kompass.js#aufschubFuer`) : un report range la tâche à part
  //  jusqu'à SA date, un refus l'accompagne de son motif sans la retirer.
  //
  //  POURQUOI DEUX PORTES ET PAS UNE. Elles n'ont pas les mêmes exigences : le
  //  report DOIT porter une date (sans date, ce n'est pas un report, c'est un
  //  oubli), le refus DOIT porter un motif et n'a pas de date. Une porte
  //  unique aurait rendu la date facultative, et la première situation
  //  repoussée « plus tard » n'aurait jamais eu de retour.
  //
  //  L'EMPREINTE DU FAIT EST GRAVÉE AVEC LE REPORT (`abdruck`, calculée par
  //  `lib/kompass.js#faktAbdruck` : état rapporté, nombre, sévérité). C'est ce
  //  qui rend mesurable la phrase « ou lorsqu'un fait pertinent change » :
  //  sans cette empreinte, la clause serait une intention que rien n'exécute,
  //  et un fait aggravé dormirait jusqu'à sa date. Une empreinte ABSENTE
  //  (`null`) se distingue d'une empreinte VIDE (une chaîne) : le Kompass ne
  //  fait pas revenir une tâche sur une devinette.
  // ============================================================
  async entscheidungVertagen({ id, bis, grund, wer, regel = null, sid = null,
    baustelle = null, besitzer = null, text: titel = null, abdruck = null }) {
    const kennung = clean(id);
    if (!kennung) throw new Error("Entscheidung nicht gefunden");
    if (!clean(bis)) throw new Error("Ohne Datum ist das keine Vertagung");
    if (!clean(grund)) throw new Error("Ohne Grund wird nichts vertagt");
    const S = norm(await sGet(KOORD_KEY, null));
    const liste = Array.isArray(S.entscheidungAufschuebe) ? S.entscheidungAufschuebe : [];
    const eintrag = {
      // L'IDENTIFIANT DE LA LIGNE porte le fait, le geste et la date : deux
      // clics sur le même bouton, la même seconde, écrivent la même ligne.
      lfd: `${kennung}|vertagt|${clean(bis)}`,
      id: kennung, art: "vertagt", bis: clean(bis), grund: clean(grund),
      wer: clean(wer) || (verlaufAkteur() && verlaufAkteur().name) || null,
      zeit: jetzt(),
      regel: clean(regel) || null, sid: clean(sid) || null,
      baustelle: clean(baustelle) || null, besitzer: clean(besitzer) || null,
      text: clean(titel) || null,
      abdruck: typeof abdruck === "string" ? abdruck : null,
    };
    // IDEMPOTENCE — la même vertagung, à la même date, ne s'écrit pas deux
    // fois. Elle ne se refuse pas non plus : la ligne existante est rendue.
    const schon = liste.find((x) => x && x.lfd === eintrag.lfd && !x.zurueckgezogen);
    if (schon) return schon;
    await sSet(KOORD_KEY, { ...S, entscheidungAufschuebe: [...liste, eintrag] });
    await spure({ aktion: "entscheidung_vertagt", akteur: eintrag.wer, ref: kennung,
      grund: eintrag.grund, vorher: "offen", nachher: eintrag.bis,
      details: { regel: eintrag.regel, sid: eintrag.sid, baustelle: eintrag.baustelle,
        besitzer: eintrag.besitzer, bis: eintrag.bis } });
    if (eintrag.besitzer)
      await melde(entscheidungVertagtNotif(eintrag.besitzer,
        { id: kennung, text: eintrag.text, bis: eintrag.bis, grund: eintrag.grund,
          wer: eintrag.wer }));
    return eintrag;
  },

  /** LE REFUS MOTIVÉ. Il n'enlève RIEN de la file : il s'écrit à côté du fait.
   *  Un deuxième refus s'écrit aussi, et le Kompass les compte — c'est le
   *  « refus répété » du §9, rendu lisible plutôt qu'absorbé. */
  async entscheidungAblehnen({ id, grund, wer, regel = null, sid = null,
    baustelle = null, besitzer = null, text: titel = null }) {
    const kennung = clean(id);
    if (!kennung) throw new Error("Entscheidung nicht gefunden");
    if (!clean(grund)) throw new Error("Ohne Grund wird nichts abgelehnt");
    const S = norm(await sGet(KOORD_KEY, null));
    const liste = Array.isArray(S.entscheidungAufschuebe) ? S.entscheidungAufschuebe : [];
    const zeit = jetzt();
    const eintrag = {
      // BUGS-947 S143-8 — LA PROMESSE ETAIT A LA MILLISECONDE, PAS A LA
      // SECONDE. Le commentaire ci-dessous dit « deux clics dans la MEME
      // SECONDE ne font pas deux refus : l'horodatage fait partie de
      // l'identifiant de la ligne, et il ne change pas entre deux clics du
      // meme instant ». Mais `jetzt()` rend un ISO AVEC ses millisecondes :
      // deux clics a 3 ms d'intervalle rendent deux chaines differentes, donc
      // deux `lfd` differents, donc DEUX refus ecrits et DEUX lignes de
      // Verlauf — exactement ce que la garde annonce empecher. On coupe
      // l'identifiant a la SECONDE (`slice(0, 19)`, « 2026-10-16T04:12:33 »),
      // la granularite que la promesse nomme. Le champ `zeit` garde, lui, son
      // instant complet : c'est l'heure du fait, pas sa clef.
      lfd: `${kennung}|abgelehnt|${zeit.slice(0, 19)}`,
      id: kennung, art: "abgelehnt", bis: null, grund: clean(grund),
      wer: clean(wer) || (verlaufAkteur() && verlaufAkteur().name) || null,
      zeit,
      regel: clean(regel) || null, sid: clean(sid) || null,
      baustelle: clean(baustelle) || null, besitzer: clean(besitzer) || null,
      // UN REFUS NE PORTE PAS D'EMPREINTE : il ne masque rien, donc il n'y a
      // rien qui doive « revenir » quand le fait change. Il reste, et il se
      // répète s'il le faut.
      text: clean(titel) || null, abdruck: null,
    };
    // DEUX CLICS DANS LA MÊME SECONDE ne font pas deux refus : l'horodatage
    // fait partie de l'identifiant de la ligne, et il ne change pas entre
    // deux clics du même instant. Un refus SÉPARÉ dans le temps, lui, est un
    // fait de plus, et il s'écrit — c'est précisément le « refus répété ».
    const schon = liste.find((x) => x && x.lfd === eintrag.lfd);
    if (schon) return schon;
    await sSet(KOORD_KEY, { ...S, entscheidungAufschuebe: [...liste, eintrag] });
    await spure({ aktion: "entscheidung_abgelehnt", akteur: eintrag.wer, ref: kennung,
      grund: eintrag.grund, vorher: "offen", nachher: "offen",
      details: { regel: eintrag.regel, sid: eintrag.sid, baustelle: eintrag.baustelle,
        besitzer: eintrag.besitzer,
        // LE FAIT RESTE OUVERT, et le journal le dit en toutes lettres :
        // personne ne doit lire ce refus comme une clôture.
        bleibtOffen: true } });
    if (eintrag.besitzer)
      await melde(entscheidungAbgelehntNotif(eintrag.besitzer,
        { id: kennung, text: eintrag.text, grund: eintrag.grund, wer: eintrag.wer,
          zeit: eintrag.zeit }));
    return eintrag;
  },

  /** LE CHEMIN DE RETOUR DES DEUX PORTES CI-DESSUS. Un report accordé par
   *  erreur, ou un refus posé sur le mauvais dossier, se RETIRE avec son
   *  motif. La ligne ne disparaît pas : elle est marquée, et son motif de
   *  retrait reste lisible — quelqu'un a décidé ce jour-là. */
  async entscheidungAufschubZuruecknehmen({ lfd, grund, wer }) {
    const schluessel = clean(lfd);
    if (!schluessel) throw new Error("Vertagung nicht gefunden");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const S = norm(await sGet(KOORD_KEY, null));
    const liste = Array.isArray(S.entscheidungAufschuebe) ? S.entscheidungAufschuebe : [];
    const treffer = liste.filter((x) => x && clean(x.lfd) === schluessel); const ziel = treffer.filter((x) => x.zurueckgezogen !== true).pop() || treffer[treffer.length - 1]; const alt = ziel;   // AUDIT2-1113 A2-gestes-02 : une même date re-vertagée porte le MÊME lfd ; c'est la ligne VIVANTE qu'on retire
    if (!alt) throw new Error("Vertagung nicht gefunden");
    if (alt.zurueckgezogen === true) return alt;
    const mich = clean(wer) || (verlaufAkteur() && verlaufAkteur().name) || null;
    const neu = { ...alt, zurueckgezogen: true, zurueckGrund: clean(grund),
      zurueckVon: mich, zurueckAm: jetzt() };
    await sSet(KOORD_KEY, { ...S,
      entscheidungAufschuebe: liste.map((x) => (x === ziel ? neu : x)) });
    await spure({ aktion: "entscheidung_aufschub_zurueckgenommen", akteur: mich,
      ref: alt.id, grund: clean(grund), vorher: alt.art, nachher: "offen",
      details: { regel: alt.regel || null, sid: alt.sid || null,
        baustelle: alt.baustelle || null, besitzer: alt.besitzer || null,
        frueherGrund: alt.grund || null, frueherWer: alt.wer || null,
        frueherBis: alt.bis || null } });
    if (alt.besitzer)
      await melde(entscheidungAufschubZurueckNotif(alt.besitzer,
        { id: alt.id, text: alt.text || null, art: alt.art,
          grund: clean(grund), wer: mich }));
    return neu;
  },

  /** LE CHEMIN DE RETOUR. Le fait redevient ouvert : la file le reproduira au
   *  prochain tour SI sa règle le produit encore — on ne ressuscite pas un
   *  fait par décret, on retire seulement ce qui l'empêchait de revenir. */
  async entscheidungZuruecknehmen({ id, grund, wer }) {
    const kennung = clean(id);
    if (!kennung) throw new Error("Entscheidung nicht gefunden");
    if (!clean(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
    const S = norm(await sGet(KOORD_KEY, null));
    const alt = S.entscheidungen.find((x) => x && clean(x.id) === kennung);
    if (!alt) throw new Error("Entscheidung nicht gefunden");
    const mich = clean(wer) || (verlaufAkteur() && verlaufAkteur().name) || null;
    await sSet(KOORD_KEY, {
      ...S,
      // BUGS-947 S144-1 — `clean(x.id)` SUR UNE ENTREE NULLE JETTE. Le `find`
      // deux lignes plus haut se garde (`x && clean(x.id) === …`) ; ce filtre,
      // non. Une entree nulle dans le registre — un magasin corrompu, un
      // import a moitie, une migration interrompue — faisait donc lever ici
      // APRES que la lecture ait reussi : le retour de decision tombait sur
      // une TypeError au lieu de retirer ce qu'on lui demandait. Meme garde
      // des deux cotes.
      // CE QU'ON NE FAIT PAS : balayer les entrees nulles au passage. Ce geste
      // retire UNE decision nommee ; nettoyer le registre par la meme
      // occasion serait une seconde ecriture que personne n'a demandee, dans
      // une porte qui n'est pas celle du menage.
      entscheidungen: S.entscheidungen.filter((x) => !(x && clean(x.id) === kennung)),
    });
    await spure({ aktion: "entscheidung_wieder_geoeffnet", akteur: mich, ref: kennung,
      grund: clean(grund), vorher: "entschieden", nachher: "offen",
      details: { regel: alt.regel || null, sid: alt.sid || null,
        baustelle: alt.baustelle || null, besitzer: alt.besitzer || null,
        // CE QUI A ÉTÉ DÉCIDÉ NE S'EFFACE PAS : le motif d'hier et sa main
        // restent lisibles au journal, même si le registre ne les porte plus.
        frueherGrund: alt.grund || null, frueherWer: alt.wer || null,
        frueherZeit: alt.zeit || null } });
    if (alt.besitzer)
      await melde(entscheidungGeoeffnetNotif(alt.besitzer,
        { id: kennung, text: alt.text || null, grund: clean(grund), wer: mich }));
    return { id: kennung };
  },
};

// ============================================================
//  Façade (miroir tables best-effort plus tard, comme les autres modules)
// ============================================================
const _koordinationRepositoryRoh = {   async faktenGesehen(a) { return kv.faktenGesehen(a); },   async mitRueckweg(a) { return kv.mitRueckweg(a); }, async mitRueckwegZiel(a) { return kv.mitRueckweg(a); }, async zurueckstellen(a) { return kv.zurueckstellen(a); }, async zielZurueckstellen(a) { return kv.zurueckstellen(a); },   /* JUMEAU-2 24.12 */   /* GF-21 · K23.7 : ce que le digest a VU, et la tâche qui naît de la répétition */
  // 05.09.2026 — la lecture porte désormais QUI lit (voir `kv.uebersicht`) :
  // sans argument elle rend tout, comme hier ; avec un `drole`, elle applique
  // le droit `berichte_lesen` aux rapports remontés.
  async uebersicht(a) { return kv.uebersicht(a); },
  async todoSpeichern(a) { return kv.todoSpeichern(a); },
  async todoStatus(a) { return kv.todoStatus(a); },
  async todoOrganisation(a) { return kv.todoOrganisation(a); },
  async todoOrganisationAkzeptieren(a) { return kv.todoOrganisationAkzeptieren(a); },
  // 04.09.2026 — R6 : la seconde moitié de la doctrine Q34, enfin construite.
  async todoOrganisationZurueckziehen(a) { return kv.todoOrganisationZurueckziehen(a); },
  async todoPruefungAufheben(a) { return kv.todoPruefungAufheben(a); },
  async todoNachricht(a) { return kv.todoNachricht(a); },
  // BUGS-947 S144-4 — les options (dont `rolle`) traversent la facade.
  async todoLoeschen(id, grund, opt) { return kv.todoLoeschen(id, grund, opt); },
  async zielSpeichern(a) { return kv.zielSpeichern(a); },
  // 04.09.2026 (19 h 55) — la Rückmeldung de l Abteilung, sa propre porte.
  async zielRueckmelden(a) { return kv.zielRueckmelden(a); },
  async zielStatus(a) { return kv.zielStatus(a); },
  async zielLoeschen(id, grund) { return kv.zielLoeschen(id, grund); },
  async berichtSpeichern(a) { return kv.berichtSpeichern(a); },
  // 04.09.2026 (14 h 32) — l archive d un rapport, et son retour.
  async berichtArchivieren(a) { return kv.berichtArchivieren(a); },
  async berichtWiederherstellen(a) { return kv.berichtWiederherstellen(a); },
  // 05.09.2026 (09 h 05) — la boîte des Berichte reçus : le classement, son
  // accusé chez l'auteur, et la pièce jointe qu'on retire sans la détruire.
  async berichtStatusSetzen(a) { return kv.berichtStatusSetzen(a); },
  async berichtGelesen(a) { return kv.berichtGelesen(a); },
  // 29.09.2026 (D3) — la marque de lecture et son historique complet, et la
  // pièce qui arrive APRÈS le dépôt (datée, signée, jamais à la place d'une
  // autre). Le retrait, lui, n'a pas bougé : il ARCHIVE.
  async berichtAlsGelesen(a) { return kv.berichtAlsGelesen(a); },
  async berichtAnlageNachreichen(a) { return kv.berichtAnlageNachreichen(a); },
  async berichtAnlageEntfernen(a) { return kv.berichtAnlageEntfernen(a); },
  // 29.09.2026 · D4 — le registre des décisions nommées (F5) : fermer avec
  // son motif, et le chemin de retour qui va avec. Rangées AVANT la porte de
  // suppression, comme les autres portes d'écriture : `berichtLoeschen` est
  // le seul geste irréversible de cette façade, et il ferme la liste.
  async entscheidungSchliessen(a) { return kv.entscheidungSchliessen(a); },
  async entscheidungZuruecknehmen(a) { return kv.entscheidungZuruecknehmen(a); },
  // 01.10.2026 · S4 (Wortlaut 274, §9) — le report et le refus motivé, et le
  // chemin de retour qu'ils partagent. Les trois se suivent : la clause 232
  // veut qu'une porte qui pose puisse se reprendre, et le Gate Sweep lit la
  // parenté par `@rueckweg`.
  /** @rueckweg entscheidungAufschubZuruecknehmen — un report accordé par erreur se retire, motif obligatoire. */
  async entscheidungVertagen(a) { return kv.entscheidungVertagen(a); },
  /** @rueckweg entscheidungAufschubZuruecknehmen — un refus posé sur le mauvais dossier se retire, motif obligatoire. */
  async entscheidungAblehnen(a) { return kv.entscheidungAblehnen(a); },
  async entscheidungAufschubZuruecknehmen(a) { return kv.entscheidungAufschubZuruecknehmen(a); },
  async berichtLoeschen(id, grund) { return kv.berichtLoeschen(id, grund); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const koordinationRepository = seriellesRepository(KOORD_KEY, _koordinationRepositoryRoh, { nurLesen: ["uebersicht"],
  // 17.09.2026 — domaine `koordination` : une tache se pose et se reprend
  // dans toute la maison (les quatorze ont la vue « todos »). LES OBJECTIFS,
  // eux, sont le domaine `ziele` — la vue du meme nom n'est ouverte qu'a la
  // Geschaeftsfuehrung et au Teamleiter.
  wache: torWache("koordination", {
    // 29.09.2026 (D3) — LA MARQUE DE LECTURE SE JUGE SUR SON PROPRE DOMAINE.
    // `berichte_lesen` est le domaine de la matrice qui dit QUI ouvre la boîte
    // (roles.js) : c'est lui, et pas le domaine « koordination », qui doit
    // garder la porte — un Teamleiter à qui la GF ouvre les rapports doit
    // pouvoir les marquer lus sans qu'on lui demande d'écrire ailleurs. La
    // même serrure vaut pour le complément déposé après coup.
    je: { zielSpeichern: "ziele", zielLoeschen: "ziele", mitRueckwegZiel: "ziele", zielZurueckstellen: "ziele",
      berichtAlsGelesen: "berichte_lesen", berichtAnlageNachreichen: "berichte_lesen" },
    // `berichtGelesen` reste sans garde propre : elle DÉLÈGUE à
    // `berichtAlsGelesen`, qui juge le droit deux fois — à la porte et dans
    // son corps (`darfBerichteLesen`). Une seconde garde ici jugerait la même
    // chose une troisième fois, sous un domaine qui n'est pas le sien.
    ohneWache: ["berichtGelesen"],
  }),
});

// ============================================================
//  Seed DÉMO — todos des 3 sources, objectifs jour/semaine (dont un
//  atteint / un manqué / un ouvert) et rapports remontés par plusieurs
//  Abteilungen. Cohérent avec le reste de la démo (rôles, escalades).
// ============================================================
// BUGS-947 S144-2 — `async`, PARCE QUE L'ECRITURE DOIT PRECEDER L'INVALIDATION.
// `sSet` etait appele SANS `await` et son resultat jete : l'invalidation des
// requetes partait donc AVANT que le magasin soit ecrit — React relisait
// l'ancien monde — et une ecriture refusee devenait un rejet non capture.
// Plusieurs appelants attendaient DEJA cette fonction (`await
// seedeDemoKoordination(NOW)`), ce qui ne servait a rien tant qu'elle ne
// rendait pas de promesse ; maintenant, si. Deux appelants hors de ce lot ne
// l'attendent pas (src/legacy/App.jsx l.1485 et
// src/__tests__/demo.integritaet.test.js l.69) : ils ne sont pas plus mal
// qu'avant, et un `await` leur donnerait la meme garantie — signale au rapport.
export async function seedeDemoKoordination(jetztD = new Date()) {
  const inTagen = (t) => new Date(jetztD.getTime() + t * 86400000).toISOString();
  const tag = (t) => isoDay(new Date(jetztD.getTime() + t * 86400000));
  const vor = (t) => new Date(jetztD.getTime() - t * 86400000).toISOString();

  // --- TODOS : 3 sources (auto_vorschlag / zugewiesen / selbst) ---
  const todos = [
    // (a) Auto-Vorschläge recensés par le système depuis l'activité MA
    { id: "td-auto-ln", besitzerRolle: "lnb", besitzerId: null,
      titel: "3 Baustellen ohne LN zuordnen", beschreibung: "System-Radar: Baustellen dieser Woche ohne Leistungsnachweis.",
      prioritaet: "wichtig", deadline: inTagen(2), status: "offen", quelle: "auto_vorschlag",
      zugewiesenVon: null, organisationStatus: null, organisationDeadline: null,
      refTabelle: "leistungsnachweise", refId: null, erledigtAm: null, createdAt: vor(1), updatedAt: vor(1) },
    { id: "td-auto-beleg", besitzerRolle: "kraftstoff", besitzerId: null,
      titel: "2 Tankbelege fehlen — Mitarbeiter erinnern", beschreibung: "Genehmigte Anfragen ohne hochgeladenen Tankbeleg.",
      prioritaet: "wichtig", deadline: inTagen(1), status: "in_arbeit", quelle: "auto_vorschlag",
      zugewiesenVon: null, organisationStatus: null, organisationDeadline: null,
      refTabelle: "kraftstoff_anfragen", refId: null, erledigtAm: null, createdAt: vor(2), updatedAt: vor(1) },
    { id: "td-auto-dok", besitzerRolle: "verwaltung", besitzerId: null,
      titel: "Dokument abgelaufen — Mitarbeiter nicht planbar", beschreibung: "Ein Voraussetzungs-Dokument ist abgelaufen; Verlängerung anfordern.",
      prioritaet: "kritisch", deadline: vor(1), status: "offen", quelle: "auto_vorschlag",
      zugewiesenVon: null, organisationStatus: null, organisationDeadline: null,
      refTabelle: "ma_dokumente", refId: null, erledigtAm: null, createdAt: vor(3), updatedAt: vor(3) },

    // (b) Zugewiesen par le Teamleiter/GF (avec cycle Organisation)
    { id: "td-zu-fuhrpark", besitzerRolle: "fuhrpark", besitzerId: null,
      titel: "Sprinter aus der Werkstatt zurückholen", beschreibung: "Teil ist da — Termin Werkstatt Rodgau vereinbaren und einplanen.",
      prioritaet: "wichtig", deadline: inTagen(4), status: "in_arbeit", quelle: "zugewiesen",
      zugewiesenVon: "teamleiter", organisationStatus: "vorgeschlagen", organisationDeadline: inTagen(3),
      refTabelle: null, refId: null, erledigtAm: null, createdAt: vor(2), updatedAt: vor(1) },
    { id: "td-zu-stat", besitzerRolle: "statistiker", besitzerId: null,
      titel: "Defizitäre Baustelle Kaiserslautern analysieren", beschreibung: "Maßnahmen vorschlagen, damit die Baustelle wieder ins Plus kommt.",
      prioritaet: "wichtig", deadline: inTagen(6), status: "offen", quelle: "zugewiesen",
      zugewiesenVon: "chefin", organisationStatus: null, organisationDeadline: null,
      refTabelle: null, refId: null, erledigtAm: null, createdAt: vor(1), updatedAt: vor(1) },
    { id: "td-zu-lohn", besitzerRolle: "lohn", besitzerId: null,
      titel: "DATEV-Export Vormonat vorbereiten", beschreibung: "Für den Steuerberater — bis zum 5. bereitstellen.",
      prioritaet: "info", deadline: inTagen(5), status: "erledigt", quelle: "zugewiesen",
      zugewiesenVon: "teamleiter", organisationStatus: "akzeptiert", organisationDeadline: inTagen(2),
      refTabelle: null, refId: null, erledigtAm: vor(0), createdAt: vor(4), updatedAt: vor(0) },

    // (c) Selbst — le profil ajoute sa propre tâche
    { id: "td-selbst-mat", besitzerRolle: "material", besitzerId: null,
      titel: "Lagerbestand Sicherungsmaterial prüfen", beschreibung: "Eigene Notiz: Mindestbestand kontrollieren, ggf. nachbestellen.",
      prioritaet: "info", deadline: inTagen(3), status: "offen", quelle: "selbst",
      zugewiesenVon: null, organisationStatus: null, organisationDeadline: null,
      refTabelle: null, refId: null, erledigtAm: null, createdAt: vor(1), updatedAt: vor(1) },
  ];

  // --- ZIELE : jour (2) + semaine (2) — un atteint, un manqué, deux ouverts ---
  const ziele = [
    { id: "zl-tag-1", periode: "tag", datum: tag(0), titel: "Alle Schicht-Bestätigungen bis 12 Uhr",
      beschreibung: "Keine roten Namen mehr im Wochenplan.", rolle: "einsatzleiter", status: "offen", createdAt: vor(0) },
    { id: "zl-tag-2", periode: "tag", datum: tag(-1), titel: "Alle Kraftstoff-Anfragen des Tages beantwortet",
      beschreibung: null, rolle: "kraftstoff", status: "erreicht", createdAt: vor(1) },
    { id: "zl-woche-1", periode: "woche", datum: tag(0), titel: "Jede Baustelle hat LN + Rechnung zugeordnet",
      beschreibung: "Wochenziel LN-Management.", rolle: "lnb", status: "offen", createdAt: vor(2) },
    { id: "zl-woche-2", periode: "woche", datum: tag(-7), titel: "TÜV-Rückstände aufgeholt",
      beschreibung: "Ziel der Vorwoche.", rolle: "fuhrpark", status: "verfehlt", createdAt: vor(9) },
  ];

  // --- BERICHTE : rapports remontés à la GF par plusieurs Abteilungen ---
  const berichte = [
    { id: "br-kraftstoff", abteilung: "kraftstoff", titel: "Wochenbericht Kraftstoff",
      text: "34 Anfragen bearbeitet, 2 Belege ausstehend. Budget im Rahmen.",
      kennzahlen: { anfragen: 34, betrag: 1280, belegeFehlen: 2 }, periode: "woche", datum: tag(-1), autor: "Kraftstoff", createdAt: vor(1) },
    { id: "br-fuhrpark", abteilung: "fuhrpark", titel: "Statusbericht Fuhrpark",
      text: "Sprinter noch in der Werkstatt (Getriebe). Corsa TÜV in 3 Wochen fällig.",
      kennzahlen: { fahrzeuge: 4, tuevFaellig: 1, kfzKosten: 5390 }, periode: "woche", datum: tag(-2), autor: "Fuhrpark", createdAt: vor(2) },
    { id: "br-verwaltung", abteilung: "verwaltung", titel: "Personal & Dokumente",
      text: "1 Mitarbeiter nicht planbar (Dokument abgelaufen). Schulung ATWS geplant.",
      kennzahlen: { nichtPlanbar: 1, dokLaeuftAb: 1 }, periode: "woche", datum: tag(-2), autor: "Verwaltung", createdAt: vor(2) },
    { id: "br-lnb", abteilung: "lnb", titel: "LN-Management Wochenlage",
      text: "3 Baustellen ohne LN, davon 1 Baustelle 2× abgelehnt (Eskalation).",
      kennzahlen: { offen: 3, abgelehnt2x: 1 }, periode: "woche", datum: tag(-1), autor: "LN-Management", createdAt: vor(1) },
  ];

  await sSet(KOORD_KEY, { todos, ziele, berichte });

  try {
    queryClient.invalidateQueries({ queryKey: ["koordination"] });
  } catch { /* hors React */ }
}

// ============================================================
//  30.10.2026 · HOTFIX Nr. 3 (#43) — PLUSIEURS EMPFÄNGER, DÉPLIÉS EN UNE FOIS.
//  Appelée par `zielSpeichern` APRÈS `zielFehler`, le contrôle du statut et la
//  garde de la porte (domaine « ziele ») : elle ne juge aucun droit elle-même.
//  Le plan est pur (`zielAnAllePlan`, logic.js) ; ici, les trois effets — et
//  chacun UNE fois, au lieu de N écritures concurrentes sur la même clef :
//    · UNE écriture de `state:koordination` (tous les Ziele dépliés) ;
//    · UNE ligne au Verlauf (`ziel_angelegt`, ref = la clef de l'envoi, qui
//      nomme chaque Ziel et sa cible) — pas N écritures du journal ;
//    · UN lot de cloches (`sendeAlle` : une seule photo de la liste), à l'id
//      déterministe `ziel:<id>:<cible>`.
//  Un rejeu dont toutes les clefs existent déjà n'écrit RIEN.
// ============================================================
async function zielAnAlleSchreiben(S, felder, alt, z) {
  if (alt) throw new Error("Ein bestehendes Ziel kann nicht an mehrere Empfänger oder alle Abteilungen gehen — bitte neu anlegen");
  const auswahl = (z.empfaenger && typeof z.empfaenger === "object") ? z.empfaenger : { alleAbteilungen: true };
  const plan = zielAnAllePlan(S.ziele, { ...felder, rolle: null }, { clientRequestId: z.clientRequestId,
    neueId: uid, jetztIso: jetzt(), auswahl });
  if (!plan.angelegt.length) return plan.alle;
  await sSet(KOORD_KEY, { ...S, ziele: plan.ziele });
  await spure({ aktion: "ziel_angelegt", ref: plan.gruppe, vorher: null, nachher: felder.titel || null,
    details: { titel: felder.titel || null, rolle: null, mehrereEmpfaenger: true,
      rollen: plan.angelegt.filter((x) => x.rolle).map((x) => x.rolle),
      adressen: plan.angelegt.filter((x) => x.an).map((x) => x.an),
      ziele: plan.angelegt.map((x) => ({ id: x.id, rolle: x.rolle || null, an: x.an || null })),
      periode: felder.periode || null, datum: felder.datum || null,
      status: felder.status || null, gesetztVon: felder.gesetztVon || null } });
  const glocken = plan.angelegt.map((x) => (x.rolle
    ? zielZugewiesenNotif(x.rolle, { zielId: x.id, titel: x.titel, periode: x.periode, datum: x.datum, status: x.status, neu: true })
    : zielGesendetNotif(x.an, { zielId: x.id, titel: x.titel, periode: x.periode, datum: x.datum }))).filter(Boolean);
  const glocke = neueGlocke(); try { if (glocken.length) await notificationsRepository.sendeAlle(glocken); } catch (e) { console.warn("[koordination] Benachrichtigung nicht zugestellt", e); glocke.ok = false; }   // AUDIT A1 : la cloche tombée se dit
  return mitGlockeFehler(plan.alle, glocke);
}

// ============================================================
//  GF-21 · K23.7 — LA PORTE QUI SE SOUVIENT, ET CE QU'ELLE FAIT AU TROISIÈME JOUR.
//  EN FIN DE FICHIER À DESSEIN : les numéros de `koordination/repository.js` sont cités par des
//  milliers de références (registres, docs, bancs). Rien n'est inséré plus haut : LEER, norm, `kv`
//  et le repository ne reçoivent qu'un ajout sur une ligne existante.
//  Le calcul lui-même est PUR et vit dans ./faktenVerlauf.js ; ici il ne reste que la lecture du
//  magasin, l'écriture, et le passage par la PORTE des tâches.
//
//  DERRIÈRE L'INTERRUPTEUR AUS `koordination:befund_wiederkehr` : AUS, cette porte n'écrit RIEN et
//  ne pose AUCUNE Aufgabe — elle rend la même forme de réponse, vide. L'app d'aujourd'hui.
// ============================================================
async function faktenGesehenLauf({ fakten = [], tag = null, ungelesen = null } = {}) {
  if (!befundWiederkehrAn()) return { neueAufgaben: [] }; if (ungelesen !== null) return sammelGesehen({ fakten, tag, ungelesen });   // K7 (24.12) : le Morgen-Digest dit TOUT ce qu'il montre → une seule Aufgabe (wiederkehrSammel.js) ;  AUS : rien n'est écrit, rien n'est posé
  const heute = clean(tag) || isoDay(new Date());
  const S = norm(await sGet(KOORD_KEY, null));
  const { verlauf, faellig } = faktenVerlaufLauf({ verlauf: S.faktenVerlauf, fakten, heute, jetzt });
  if (!faellig.length && verlauf === S.faktenVerlauf) return { neueAufgaben: [] };
  await sSet(KOORD_KEY, { ...S, faktenVerlauf: verlauf });
  // Les tâches passent par la PORTE des tâches — mêmes règles, même trace, même cloche. Une tâche
  // encore OUVERTE sur le même fait suffit : on n'en empile pas une seconde.
  const neueAufgaben = [];
  for (const e of faellig) {
    const schonOffen = S.todos.some((t) => t && t.refTabelle === WIEDERKEHR_REF_TABELLE
      && t.refId === e.faktId && !istEndzustand(t) && t.status !== "erledigt");
    if (schonOffen) continue;
    const vorlage = wiederkehrAufgabe(e);
    if (!vorlage) continue;
    try { neueAufgaben.push(await kv.todoSpeichern(vorlage)); }
    catch (err) { console.warn("[koordination] K23.7 Aufgabe", err); }
  }
  // `todoSpeichern` rafraîchit déjà quand il a écrit ; le journal des faits vit dans la MÊME clef,
  // donc l'écran le relit avec.
  queryClient.invalidateQueries({ queryKey: ["koordination"] });
  return { neueAufgaben };
}
// RACCORD (19.12) · « Heute zuerst » (E-1/E-2) : ce module, chargé au démarrage par la coque et déjà maître de la lecture des Ziele,
// pose la porte de Tagesbericht (tagesbericht/zieleQuelle.js) ; Tagesbericht ne le nomme jamais (Brandmauer ⑨ de ziele-pglite).
import { zieleQuellePorteSetzen } from "../tagesbericht/zieleQuelle.js";
zieleQuellePorteSetzen((drole) => koordinationRepository.uebersicht({ drole }));
// K7 (24.12.2026) — UNE seule Aufgabe pour tout ce qui revient (calcul PUR : ./wiederkehrSammel.js). Naître et changer passent par la porte des
// tâches ; la clôture automatique est écrite ici, signée « Automatisch », jamais au nom de la personne dont l'écran l'a constatée.
import { sammelLauf, sammelGeschlossen } from "./wiederkehrSammel.js";
async function sammelGesehen({ fakten, tag, ungelesen }) {
  const heute = clean(tag) || isoDay(new Date()), S = norm(await sGet(KOORD_KEY, null));
  const r = sammelLauf({ todos: S.todos, verlauf: S.faktenVerlauf, fakten, ungelesen, heute, jetzt });
  let id = r.aendern ? r.aendern.id : null; const neueAufgaben = [];
  if (r.anlegen) { const t = await kv.todoSpeichern(r.anlegen); id = t.id; neueAufgaben.push(t); } else if (r.aendern) await kv.todoSpeichern(r.aendern);
  const S2 = norm(await sGet(KOORD_KEY, null)), alt = r.schliessen ? S2.todos.find((x) => x.id === r.schliessen) : null, zu = alt ? sammelGeschlossen(alt, jetzt()) : null;
  const verlauf = id || zu ? r.zuordnen(id) : r.verlauf;
  if (zu || JSON.stringify(verlauf) !== JSON.stringify(S2.faktenVerlauf)) await sSet(KOORD_KEY, { ...S2, faktenVerlauf: verlauf, ...(zu ? { todos: S2.todos.map((x) => (x.id === zu.id ? zu : x)) } : {}) });
  if (zu) { await spure({ aktion: "aufgabe_status_geaendert", akteur: "Automatisch", ref: zu.id, vorher: alt.status || "offen", nachher: "erledigt", details: { titel: zu.titel, quelle: zu.quelle || null, besitzerRolle: zu.besitzerRolle || null, nachweis: zu.nachweis } }); await ziehZurueck(erinnerungsId(zu.id)); }
  queryClient.invalidateQueries({ queryKey: ["koordination"] });
  return { neueAufgaben, geschlossen: zu ? zu.id : null };
}
// JUMEAU-2 (24.12.2026) — Rückgängig : la porte de retour de tout ce magasin, corps dans rueckweg1224.js.
import { rueckTueren } from "./rueckweg1224.js";
const rueckweg = rueckTueren({ kv, jetzt, spure, ziehZurueck, lesen: async () => norm(await sGet(KOORD_KEY, null)), schreiben: (S) => sSet(KOORD_KEY, S), danach: () => { queryClient.invalidateQueries({ queryKey: ["koordination"] }); } });
import { ketteRueckmeldung } from "../../lib/ketten/ketteGlocken1226.js";   // SMART · KETTE 26.12 (clé smart:kette_klar_1226 ; AUS : null, la cloche d'hier)
