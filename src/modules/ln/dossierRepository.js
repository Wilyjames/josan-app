// ============================================================
//  E3 · UPDATE 11 — LES DEUX PORTES DU DOSSIER (Wortlaut 219, clause 232).
//
//  CE QU'ELLES ÉCRIVENT, ET RIEN D'AUTRE. `state:ln` reste le magasin, le
//  rec v1 reste intact (`st`, `fileId`, `wer`, `ts`, `motiv`…) : ces portes
//  n'y ajoutent QU'UN champ, `phase`, qui porte les quatre états de
//  l'update 11 — `entwurf`, `rueckgabe_erhalten`, `in_korrektur`,
//  `archiviert`. Aucun lecteur d'avant ne change de comportement : un rec
//  sans `phase` se lit exactement comme hier (`mapStatus` de logic.js n'est
//  pas touché), et `dossier.js` reconnaissait déjà les quatre états AVANT
//  que ces portes n'existent — c'est l'ordre que le concept exige.
//
//  POURQUOI DEUX PORTES ET PAS UNE. Ce qu'une porte pose, une porte sœur le
//  reprend, avec un motif : une phase retirée sans raison est une
//  disparition, et personne ne peut plus dire pourquoi un dossier archivé
//  est redevenu ouvert. C'est le contrôle RÜCKWEG du Gate Sweep, et c'est
//  aussi la règle de la maison depuis le 29.09.
//
//  LES ONZE CONTRÔLES, NOMMÉS ICI :
//   ①②③ GOOD/WRONG ACTOR, LIVE RIGHT REMOVED — `wache: torWache("ln")`, en
//       clair au pied du fichier : la matrice de `lib/roles.js` tranche, et
//       un droit retiré en cours de session referme la porte au clic suivant.
//   ④ CLOSED MONTH — le mois se lit dans la clé du Kasten
//       (`01.09-07.09.26|2|3`) exactement comme `lnRepository.einreichen` le
//       fait déjà depuis le 17.09 ; un mois clos refuse. Une clé illisible
//       ne refuse jamais : l'absence de donnée n'est pas une preuve de faute.
//   ⑤ MISSING REASON — la reprise exige son motif (`Grund ist Pflicht`), et
//       poser `archiviert` aussi : archiver, c'est fermer.
//   ⑥ STALE VERSION/CAS — `sSet` par `sSeriell`, la file d'écriture de la
//       maison ; la relecture est DANS la file, jamais avant.
//   ⑦⑧ DOUBLE CLICK / IDEMPOTENCE — la clé `tag|bi|d` est l'adresse stable ;
//       reposer la même phase ne réécrit rien et ne sonne pas deux fois.
//   ⑨ AUDIT — `logEreignis`, code d'action nommé dans AKTION_LABEL (k1676),
//       traduit en cinq langues.
//   ⑩ NOTIFICATION — la porte DÉCIDE (elle change l'état d'un Nachweis) :
//       elle sonne chez le LN-Management, et la reprise retire sa cloche
//       avec le même identifiant (§11.1).
//   ⑪ RÜCKWEG — `phaseZuruecknehmen`, motif obligatoire.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { clean } from "../../lib/format.js";
// JOSAN-V2-L06 : l'unique regle de la maison pour le lundi d'un weekTag.
import { logEreignis } from "../../lib/verlauf.js";
import { abschlussRepository } from "../abschluss/repository.js"; import { monatSicherGelesen, MONAT_UNLESBAR } from "../abschluss/monatUnlesbar.js";   // H3 (06.11.2026)
import { notificationsRepository } from "../notifications/repository.js";
import { LN_STATUS_NEU, statusBekannt, uebergangErlaubt, dossierStatusMitBox, dossierMeta } from "./dossier.js";
import { lnMonatAusKey, lnRecMitInhalt } from "./logic.js";
import { readFromKarte } from "../../data/backendFlag.js"; import { inKorrekturGlocke, glockenIdInKorrektur, lnInKorrekturGlockeAn, fristIso } from "./inKorrekturGlocke.js";   // L3 v2 (C10) : ln:in_korrektur_glocke_1130 (AUS)

export const LN_DOSSIER_KEY = "state:ln"; // le magasin v1, inchangé

export const PHASE_UNBEKANNT = "Unbekannte Phase — diese Fassung schreibt sie nicht";
export const PHASE_OHNE_SCHLUESSEL = "Ohne Leistungsnachweis-Schlüssel gibt es nichts zu setzen";
export const PHASE_OHNE_GRUND = "Grund ist Pflicht";
export const PHASE_NICHT_GESETZT = "Auf diesem Nachweis liegt keine Phase — es gibt nichts zurückzunehmen";

/** Les phases que CES portes écrivent : les quatre neuves, et elles seules.
 *  `angefordert`, `eingereicht`, `abgelehnt`, `akzeptiert` ont déjà leurs
 *  portes (lnRepository, lnManagementRepository) — les doubler ici, ce
 *  serait deux vérités pour un même fait. */
export const SCHREIBBARE_PHASEN = LN_STATUS_NEU;

/** Les phases qui FERMENT : elles exigent leur motif dès la pose, parce que
 *  personne ne pourra plus dire ensuite pourquoi le dossier s'est fermé. */
const PHASEN_MIT_GRUND = ["archiviert", "in_korrektur"];

const jetztIso = () => new Date().toISOString();
const glockenId = (key) => `ln-phase:${key}`;

// 22.11.2026 · M8 — LA RELECTURE EST ATTENDUE. L'invalidation partait sans être attendue : sur
//  l'écran LN-Dossier (« Phase setzen » / « Phase zurücknehmen »), le toast de succès partait et
//  le champ Grund se vidait pendant que l'ancienne phase restait affichée, le temps d'une
//  relecture. Les deux portes attendent désormais la relecture des deux racines (comme
//  notation/hooks.js et projekte/repository.js) ; un échec de relecture ne défait pas l'écriture.
//  Les lecteurs de ["ln"] / ["lnDossier"] passent hors de la file de `state:ln` (`list` est
//  `nurLesen`) : attendre ici ne bloque pas la file sur elle-même.
const invalidiere = () => {
  try {
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: ["ln"] }),   // racines EN CLAIR : la garde interaktion.invalidation-clefs les lit
      queryClient.invalidateQueries({ queryKey: ["lnDossier"] }),
    ]).then(() => {}, (e) => { console.warn("[ln-dossier] Auffrischung", e); });
  } catch { return Promise.resolve(); /* hors React */ }
};

/**
 *  ④ LA SERRURE DU MOIS. La clé porte la semaine ET L'INDEX DU JOUR
 *  (`01.09-07.09.26|2|3`) : le mois est celui du JOUR, exactement comme
 *  `lnRepository.einreichen` le lit. Rend `null` quand la clé ne se lit pas —
 *  et alors la porte laisse passer : une clé exotique n'est pas une faute
 *  prouvée.
 */
async function monatGeschlossen(key) {
  // 16.10.2026 · BUGS-947 / partie C JOSAN-V2-L06 — UNE SEULE REGLE DE
  // CALENDRIER DANS LA MAISON, ET C'EST LE MOIS DU JOUR.
  //
  // Deux fautes vivaient dans la regex d'origine. ① L'ANNEE etait celle du
  // DIMANCHE : pour `29.12-04.01.27` elle demandait « 2027-12 », un mois
  // jamais clos, et une phase se posait dans decembre 2026 deja cloture.
  // ② LE MOIS etait celui du LUNDI, quel que soit le jour juge.
  //
  // La premiere correction (`JOSAN-V2-L06`, appliquee au mot de l'instruction)
  // ne reparait que l'annee et gardait le mois du lundi. Elle laissait donc
  // DEUX regles de calendrier dans la maison : sur la cle
  // `28.09-04.10.26|0|3` — jeudi 1er octobre — `einreichen` jugeait 2026-10
  // (S161-4, le mois du JOUR) et cette serrure-ci 2026-09. Le meme Nachweis
  // appartenait a deux mois selon la porte qui le regardait : octobre clos
  // n'empechait pas de l'archiver, et septembre clos l'en empechait pour un
  // jour d'octobre.
  //
  // La fenetre de bureau a tranche — « LE MOIS DU JOUR PARTOUT » — et a defait
  // elle-meme `JOSAN-V2-L06`, dont la vraie cible etait l'annee fausse. On
  // emploie donc `lnMonatAusKey` (logic.js), la fonction UNIQUE de la maison,
  // qui porte les deux regles d'un coup : l'annee se deduit du mois du lundi,
  // et le mois est celui du jour que la cle designe. Une cle de box (`…|box`)
  // y garde le mois du lundi — la box porte sa periode, et ses portes
  // recoivent leur mois par parametre.
  const monat = lnMonatAusKey(key);
  if (!monat) return null;
  let zu, unlesbar = false;
  try { zu = !!(await abschlussRepository.istGeschlossen(monat)); }
  catch { unlesbar = true; }   // H3 · 06.11.2026, décision (b) : un mois illisible est traité comme clos, et le refus le dit
  return zu ? monat : (unlesbar || !monatSicherGelesen()) ? { monat, unlesbar: true } : null;
}

/** La phrase de la serrure du mois — UNE source pour la porte (refus au clic) et pour l'écran (bouton grisé). */
export function monatSperrSatz(zu) {
  if (!zu) return "";
  return zu.unlesbar ? `${MONAT_UNLESBAR} (${zu.monat}) — an diesem Nachweis ändert sich nichts.` : `Monat ${zu} ist geschlossen — an diesem Nachweis ändert sich nichts mehr.`;
}

// 12.11.2026 · lot ln-dossier-props (M3 INVENTAIRE §D) — l'écran LnDossier voit le mois clos AVANT le clic.
// INTERRUPTEUR AUS par défaut : read_from["ln:dossier_monatssperre"] = "ein". À AUS, `monatSperre` rend ""
// sans rien lire : l'écran est celui de c502, la porte serveur ci-dessous refuse au clic comme avant.
// Fiche : docs/schalter/ln-dossier-monatssperre.md.
export const LN_DOSSIER_MONATSSPERRE_SCHALTER = "ln:dossier_monatssperre";
export function lnDossierMonatssperreAn(karte = readFromKarte()) {
  return !!karte && karte[LN_DOSSIER_MONATSSPERRE_SCHALTER] === "ein";
}

const _roh = {
  /** Lecture pure — la map `state:ln` telle quelle. */
  async list() { return sGet(LN_DOSSIER_KEY, {}); },
  /** Lecture pure — la phrase de la serrure du mois pour cette clé, ou "" (mois ouvert, ou interrupteur AUS). */
  async monatSperre(key) { if (!lnDossierMonatssperreAn() || !clean(key)) return ""; return monatSperrSatz(await monatGeschlossen(clean(key))); },

  // ============================================================
  //  PORTE ① — POSER UNE PHASE.
  //
  //  Le geste que l'update 11 attendait : dire qu'un Nachweis est un
  //  ENTWURF (préparé, jamais parti), que son RÜCKLAUF est arrivé (reçu,
  //  pas encore lu), qu'il est EN CORRECTION (rendu, encore dû), ou qu'il
  //  est ARCHIVÉ (fini, seulement lisible).
  //
  //  ELLE N'EFFACE RIEN. Le rec v1 reste entier : `st`, `fileId`, `motiv`,
  //  `anzahlAblehnungen`. Un lecteur d'avant lit le même rec qu'hier.
  // ============================================================
  async phaseSetzen({ key, phase, akteur, rolle, grund = "", frist = null, einreicher = null, baustelle = "" } = {}) { if (lnInKorrekturGlockeAn() && clean(frist) && !fristIso(frist)) throw new Error("Korrekturfrist unlesbar — bitte ein Datum wählen");   // L3 v2 : AN → une Frist illisible ne s'écrit pas
    const k = clean(key);
    if (!k) throw new Error(PHASE_OHNE_SCHLUESSEL);
    const p = clean(phase);
    if (!statusBekannt(p) || !SCHREIBBARE_PHASEN.includes(p)) throw new Error(`${PHASE_UNBEKANNT}: ${p || "—"}`);
    if (PHASEN_MIT_GRUND.includes(p) && !clean(grund)) throw new Error(PHASE_OHNE_GRUND);
    const zu = await monatGeschlossen(k);
    if (zu) throw new Error(monatSperrSatz(zu));

    // ⑥ La relecture est DANS la file : `seriellesRepository` sérialise déjà
    //    cette porte sur `state:ln` (une deuxième file sur la MÊME clé se
    //    bloquerait elle-même — la file de `lib/storage.js` est une chaîne de
    //    promesses, pas un verrou ré-entrant). Ce qui est lu ici est donc ce
    //    que la porte précédente vient d'écrire.
    const frisch = (await sGet(LN_DOSSIER_KEY, {})) || {};
    // La coquille `{}` que laisse `phaseZuruecknehmen` (gardée : aucun
    // retrait de données) se lit comme « pas de rec », comme à l'écran.
    // Sinon `dossierStatusVonRec({})` = « angefordert » et reposer
    // « entwurf » sur ce jour serait refusé.
    const alt = lnRecMitInhalt(frisch[k]);
    const kT = k.split("|"), kD = Number(kT.pop()), kBox = frisch[`${kT.join("|")}|box`], vorher = alt ? dossierStatusMitBox(alt, kBox, kD) : (dossierStatusMitBox(null, kBox, kD) === "akzeptiert" ? "akzeptiert" : null);   /* REV-LN 1111 · D1 : un jour sans rec propre couvert par la box acceptée EST accepté */   // MOD-LN 1111 · 22 : un jour accepté par son Leistungszeitraum EST accepté — il s'archive
    // ⑦⑧ Le deuxième clic ne réécrit rien et ne sonne pas : même adresse,
    //     même phase. Ce n'est pas une erreur — c'est un rejeu.
    if (alt && clean(alt.phase) === p) return { key: k, phase: p, unveraendert: true };
    // Le chemin doit exister dans la table étapes ↔ statuts : on ne passe
    // pas d'« akzeptiert » à « entwurf » par surprise. Le refus DIT lequel.
    const weg = uebergangErlaubt(vorher, p);
    if (!weg.erlaubt) throw new Error(weg.grund);
    const geschrieben = { ...(alt || {}), phase: p, phaseVon: clean(akteur) || null,
      phaseTs: jetztIso(), phaseGrund: clean(grund) || null,
      ...(clean(frist) ? { korrekturFrist: clean(frist) } : {}) };
    await sSet(LN_DOSSIER_KEY, { ...frisch, [k]: geschrieben });

    await logEreignis({ domaene: "ln", aktion: "ln_phase_gesetzt",
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: vorher || "—", nachher: p, grund: clean(grund) || null,
      ref: { key: k }, details: { frist: clean(frist) || null } });
    // ⑩ La porte décide : le LN-Management doit le savoir sans rafraîchir.
    //    L'identifiant est stable — un troisième changement REMPLACE la
    //    cloche, il n'en empile pas une de plus.
    try {
      await notificationsRepository.sende({
        id: glockenId(k), an: "dispo:lnb", typ: "ln_phase",
        prioritaet: p === "rueckgabe_erhalten" ? "wichtig" : "normal",
        titel: `Leistungsnachweis: ${dossierMeta(p).label || p}`,   // MOD-LN 1111 · 23 : le mot de l'état, pas son code (« rueckgabe_erhalten »)
        text: [k, clean(grund)].filter(Boolean).join(" · "),
        ziel: { view: "ln", unteransicht: "dossier", lnKey: k },
      });
    } catch (e) { console.warn("[ln-dossier] Glocke", e); } try { const g = inKorrekturGlocke({ key: k, phase: p, grund, frist, einreicher, baustelle }); if (g) await notificationsRepository.sende(g); } catch (e) { console.warn("[ln-dossier] Glocke Einreicher", e); }   // L3 v2 (C10) : AN → l'émetteur apprend la reprise, le motif et la Frist
    await invalidiere();
    return { key: k, phase: p, vorher, rec: geschrieben };
  },

  // ============================================================
  //  PORTE ② — LE CHEMIN DE RETOUR (contrôle ⑪).
  //
  //  Retirer la phase, c'est rouvrir un dossier archivé ou annuler un
  //  retour de correction : le motif est obligatoire, la cloche posée par
  //  la porte sœur est RETIRÉE avec le même identifiant (§11.1), et le
  //  journal garde l'avant et l'après.
  // ============================================================
  async phaseZuruecknehmen({ key, akteur, rolle, grund } = {}) {
    const k = clean(key);
    if (!k) throw new Error(PHASE_OHNE_SCHLUESSEL);
    if (!clean(grund)) throw new Error(PHASE_OHNE_GRUND);
    const zu = await monatGeschlossen(k);
    if (zu) throw new Error(monatSperrSatz(zu));

    // ⑥ Même règle que la porte sœur : la relecture vit dans la file de
    //    `seriellesRepository`, jamais dans une seconde file sur la même clé.
    const frisch = (await sGet(LN_DOSSIER_KEY, {})) || {};
    const alt = frisch[k] || null;
    // ⑦ Rien à reprendre : la porte le DIT, elle n'invente pas un effet.
    if (!alt || !clean(alt.phase)) throw new Error(PHASE_NICHT_GESETZT);
    const vorher = clean(alt.phase);
    const neu = { ...alt };
    delete neu.phase; delete neu.phaseVon; delete neu.phaseTs; delete neu.phaseGrund;
    delete neu.korrekturFrist;
    await sSet(LN_DOSSIER_KEY, { ...frisch, [k]: neu });

    await logEreignis({ domaene: "ln", aktion: "ln_phase_zurueck",
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher, nachher: "—", grund: clean(grund),
      ref: { key: k }, details: null });
    try { await notificationsRepository.zurueckziehen(glockenId(k)); if (lnInKorrekturGlockeAn() && vorher === "in_korrektur") await notificationsRepository.zurueckziehen(glockenIdInKorrektur(k)); }   // L3 v2 : AN → la reprise retire aussi la cloche de l'émetteur
    catch (e) { console.warn("[ln-dossier] Glocke zurueck", e); }
    await invalidiere();
    return { key: k, vorher, phase: null };
  },
};

// Écritures SÉRIALISÉES et garde de droit EN CLAIR : le domaine « ln » est
// celui du Leistungsnachweis, réglable dans les Stammdaten (SCHREIB_BEREICHE)
// — la matrice tranche, aucune liste de profils n'est recopiée ici.
export const lnDossierRepository = seriellesRepository(LN_DOSSIER_KEY, _roh, {
  nurLesen: ["list", "monatSperre"],
  wache: torWache("ln"),
});
