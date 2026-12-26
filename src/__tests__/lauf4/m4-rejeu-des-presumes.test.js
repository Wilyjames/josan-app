// ============================================================
//  M4 · LE REJEU DES VERDICTS PRÉSUMÉS (15.10.2026, ordre de Proprietaire).
//
//  POURQUOI CE BANC EXISTE. `FILE-DES-DEFAUTS.md` marque 55 causes PRÉSUMÉES :
//  49 sous `D-IDEM-CREATION` (la queue des portes de création sans clef) et 6
//  sous `D-AVIS-SANS-IDENTITE-AUTRES` (trois portes dont l'avis ne naît pas
//  d'un constructeur d'`ereignisse.js`). Elles étaient classées PAR LECTURE DE
//  SOURCE, jamais rejouées une à une — et ma propre file le disait à chaque
//  ligne. Un verdict présumé n'est pas un verdict : ce banc les REJOUE.
//
//  COMMENT, ET POURQUOI AINSI. Chaque cas est rejoué avec SON geste réel du
//  Drehbuch (même `eingabe`, même acteur, même heure) et dans LE MONDE DE SON
//  JOUR — le `SCHNAPPSCHUSS-BANC-<veille>.json` que la course des 28 jours a
//  posé. Rien n'est reconstruit à la main : `tagSpielen` est la même machinerie
//  qui a rendu les 6 783 lignes de preuve, et ce sont donc les MÊMES contrôles
//  DOUBLE CLICK et IDEMPOTENCE qui tranchent. Un rejeu dans un monde approché
//  n'aurait rien prouvé.
//
//  CE BANC NE CORRIGE RIEN. M4 juge et trie ; les portes appartiennent à
//  D-IDEM et aux lots de domaine. Il écrit ce qui EST, et il tombera le jour
//  où la maison ferme l'une de ces portes — c'est alors qu'il faudra le relire.
//
//  À blanc : MEM, horloge pilotée, aucun réseau, aucune base.
// ============================================================
import { berlinZurueck } from "./_berlin.js";   // M9 (01.12) : en premier — le joueur exige Europe/Berlin (spieler.mjs:92) ; sous TZ=UTC les seize rejeux tombaient sur ce refus (hier : aucun fuseau posé)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tagSpielen, schnappschussLesen, ordnen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { ecartLave } from "../../../docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/ecart.mjs";

const LAUF4 = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4");
const SORTIE = globalThis.process?.env?.M4_REJEU_SORTIE || null;

/** Les 34 gestes qui portent les 55 causes présumées (un geste porte souvent
 *  DOUBLE CLICK **et** IDEMPOTENCE : 55 causes, 34 gestes, 26 portes). */
export const CAS = JSON.parse(readFileSync(join(LAUF4, "outils/M4/cas-presumes.json"), "utf8")).cas;

/** CE QUE LE REJEU A MESURÉ, et que ce banc AFFIRME désormais : une ligne par
 *  cause (geste × famille de contrôle), avec son verdict et son écart.
 *  `BEFUNDE-M4-REJEU-DES-PRESUMES.jsonl` est le rendu de M4 ; ce banc est son
 *  gardien. Le jour où D-IDEM ferme une de ces portes, c'est ICI que ça
 *  tombera — et c'est voulu : la file devra alors être relue, pas le banc
 *  rafistolé. La première ligne du fichier porte `_entete` : ce n'est pas une
 *  cause, on la saute. */
const TOUTES = readFileSync(join(LAUF4, "BEFUNDE-M4-REJEU-DES-PRESUMES.jsonl"), "utf8")
  .trim().split("\n").map((l) => JSON.parse(l));

/** 05.11.2026 · CE QUE LE REJEU MESURE DEPUIS LA VAGUE 1 (a5ec7d036) ET LES
 *  FICHES DU 05.11 — trois écarts instruits un à un, aucun chiffre remonté
 *  sans sa cause. Le rendu `BEFUNDE-M4-REJEU-DES-PRESUMES.jsonl` n'était pas
 *  à ma main ce jour-là (seul ce banc l'était) : la remesure est donc posée
 *  ICI, cause par cause, par-dessus le rendu, avec son avant/après. Elle ne
 *  s'applique qu'à une ligne qui porte encore l'AVANT : le jour où le rendu
 *  est réécrit avec ces valeurs, chaque entrée devient sans effet et se retire.
 *
 *  1. `dokumentationRepository.archivieren` (06.12, DOUBLE CLICK) : CONFIRMÉ
 *     FAIL au 15.10 → RÉPARÉ, rejoué PASS. La porte est fermée par la maison :
 *     4121a8004 (« le second clic rend la pièce du premier, aucun dépôt ne
 *     reste orphelin » — les appels de même lignée passent l'un après l'autre,
 *     un carnet relu qui porte déjà l'empreinte rend cette pièce, neu:false ;
 *     le retrait par dateiEntfernen du dépôt que le registre ne nomme pas est
 *     parti le même jour sur décision de coordination : l'orphelin reste,
 *     fileindexZeilenPruefen le signale),
 *     puis 1891b4146 (même conduite, garde de relecture remise dans la forme
 *     que le Gate Sweep lit). C'est exactement l'écart que ce banc accusait
 *     (`file:doku-* ×2`, `state:fileindex`) : une réparation, pas une
 *     régression. Et ce n'était pas une cause, c'étaient TROIS : le premier
 *     échec MASQUAIT les deux autres du même jour (les assertions tombent dans
 *     l'ordre), seul le second tour les a montrées. `erstellen` dépose sa
 *     pièce par `this.archivieren` (dokumentation/repository.js:1274), et
 *     `senden` est sérialisé par 4121a8004 sur sa clef d'appelant
 *     (clientRequestId|an) et passe lui aussi par archivieren : leurs DOUBLE
 *     CLICK du 06.12 retombent PASS, sans écart, par la même réparation.
 *     L'en-tête suit : confirmées 3 → 0, réparées 41 → 44.
 *     REMESURÉ AU TRAIN 18 (05.11.2026, 5b3ffa4c2, instantanés du train) :
 *     sans `mitZufall` dans le juge (18e08856d : le DOUBLE CLICK rejoue sa
 *     référence sous la même graine), archivieren et erstellen retombent
 *     FAIL, écart ["file:<ids>"] — deux tirages d'ids, deux noms de dépôt —
 *     et restent CONFIRMÉES (ligne du rendu) ; `senden` semblait retomber
 *     PASS sans écart, mais rejoué plusieurs fois il retombe FAIL une fois
 *     sur deux ou trois (deux ids lui aussi). Les trois remesures ne
 *     s'appliquent donc qu'à un banc qui porte la graine (`siBanc`) : là,
 *     rejouées, elles retombent PASS. Sans graine, elles sont NON MESURABLES
 *     (voir NON_MESURABLE_SANS_GRAINE plus bas).
 *  2. Chaîne du 26.11 jusqu'à `fgProblemRepository.melden` : 420 → 432. Douze
 *     gestes `vorab-november` (producteurs d'amont) passent désormais AVANT
 *     lui, aucun retiré ; tous posés le 05.11 dans
 *     `scripts/v10/lauf4/kontrollen.mjs` : 60be54ab0 (Dokumenttypen
 *     lauf4-essai-typ-c/-d et leurs -papierkorb, 4), d6d708005 (Bestellungen
 *     PSA vt2609-psa-best-lief/-lief2/-lief3 et lief2-geliefert, 4), 451496ed1
 *     (m15-aufenthaltstitel-kopie et -archiviert, 2), 0385b7816
 *     (vt2609-kraftstoff-besonderheit-m06, 1), 40723f4c3
 *     (vt2609-av-m03-vorschuss-papierkorb, 1). Verdict et écart inchangés
 *     (PASS, vide).
 *  3. Chaîne du 28.11 jusqu'à `dossierRepository.ketteVermerken` : 533 → 537 → 539.
 *     Les quatre essais de `materialRepository.verbrauchsartSetzen` (material
 *     ohne-grund et passage, qm falscher-akteur, gf veraltet) se jouent
 *     désormais le 28.11 et passent avant lui : ba08449d4 (« verbrauchsartSetzen
 *     se joue le 28.11, après le premier Verbrauch confirmé »). Aucun geste
 *     retiré ; verdict et écart inchangés (PASS, vide) sur les deux familles.
 *     06.11.2026 · intégration vague 5 : 537 → 539. Deux essais de
 *     `datencenterRepository.dokumentSetzen` (master passage, statistiker
 *     falscher-akteur) se jouent le 28.11 avant lui : la porte, `schreibend:
 *     false` jusqu'à f0bf2fb91, est mesurée écrivante à travers sa façade par
 *     0b54725ac (« schreibend se mesure à travers les façades », lot S1), sa
 *     fiche dit qu'elle est jouée depuis 3b537b61d, l'un et l'autre fusionnés
 *     par df6d4b4cd (L1) ; la chaîne 958c0eb90 les pose au Drehbuch. Aucun
 *     geste retiré (mesuré par ordnen sur les deux arbres). */
/** 05.11.2026 (train 18) — UNE CHAÎNE ALLONGÉE SE MESURE AU DREHBUCH AVANT DE
 *  S'AFFIRMER. Les remesures 2 et 3 ne valent que si les gestes ajoutés avant
 *  la cible sont DANS le drehbuch du jour (commits de kontrollen.mjs nommés
 *  ci-dessus). Un train monté sans eux garde la chaîne du rendu : la remesure
 *  ne s'applique pas, et le banc n'affirme pas un allongement qu'il ne joue pas. */
const VORAB_26_11 = ["lauf4-essai-typ-c", "lauf4-essai-typ-c-papierkorb", "lauf4-essai-typ-d",
  "lauf4-essai-typ-d-papierkorb", "m15-aufenthaltstitel-kopie", "m15-aufenthaltstitel-kopie-archiviert",
  "vt2609-psa-best-lief", "vt2609-psa-best-lief2", "vt2609-psa-best-lief2-geliefert", "vt2609-psa-best-lief3"]
  .map((x) => `2026-11-26|verwaltung|vorab-november|${x}#kontrolle`)
  .concat(["vt2609-av-m03-vorschuss-papierkorb", "vt2609-kraftstoff-besonderheit-m06"]
    .map((x) => `2026-11-26|mitarbeiter|vorab-november|${x}#kontrolle`));
const VERBRAUCHSART_28_11 = ["material|ohne-grund", "material|passage", "qm|falscher-akteur", "gf|veraltet"]
  .map((x) => `2026-11-28|${x}|materialRepository.verbrauchsartSetzen#kontrolle`);
const DOKUMENTSETZEN_28_11 = ["master|passage", "statistiker|falscher-akteur"]
  .map((x) => `2026-11-28|${x}|datencenterRepository.dokumentSetzen#kontrolle`);
/** 07.11.2026 · dispoteam-modern (reprise 3) : 539 → 556. Les portes du Dispo-Team
 *  posées par les FAKTEN du lot (e84b53a18, fiches recalées en reprise 3) entrent
 *  le 28.11 (jour 533 → 560 gestes, Dispo 19 → 42) : 17 de leurs gestes se jouent
 *  avant ketteVermerken. Aucun geste retiré, verdict et écart inchangés (PASS, vide) ;
 *  sans ces gestes au Drehbuch (la prod dcccbfb32), la remesure ne s'applique pas. */
const DISPOTEAM_28_11 = ["dispoGruppeRepository.reagieren", "dispoNachrichtenRepository.antworten",
  "dispoNachrichtenRepository.aufgabeAbgelehnt", "dispoNachrichtenRepository.aufgabeErledigt",
  "dispoNachrichtenRepository.reagieren", "dispoNachrichtenRepository.zustellen",
  "dispoNachrichtenRepository.erinnerungAbsagen"].map((t) => `2026-11-28|einsatzleiter|passage|${t}#kontrolle`); /* 09.11.2026 · train 7 (KOMM-12 7c5f4a1c0b) : 556 → 559, les FAKTEN alleProfilRepository posent 3 gestes le 28.11 avant ketteVermerken (master passage lesen/setzen, veraltet setzen). Aucun geste retiré. */ const ALLEPROFIL_28_11 = ["master|passage|alleProfilRepository.lesen", "master|passage|alleProfilRepository.setzen", "master|veraltet|alleProfilRepository.setzen"].map((t) => `2026-11-28|${t}#kontrolle`); /* 10.11.2026 · train 28 (a/team-confort-1011 ce3c8dbbcf) : alleProfilRepository.lesen passe par la lecture allégée (bilderSchlank) et n'est plus un geste du 28.11 ; restent les deux setzen avant ketteVermerken : 556 → 558. */ const ALLEPROFIL_SETZEN_28_11 = ["master|passage|alleProfilRepository.setzen", "master|veraltet|alleProfilRepository.setzen"].map((t) => `2026-11-28|${t}#kontrolle`); /* 14.11.2026 · train 38 (regel, acte déclaré, M2.chef-serveur-2) : la porte T07 fuhrparkAbzugTuer.abzugVorschlagen (lot T07, migration 20261113432370) pose 4 gestes le 28.11 avant ketteVermerken (fuhrpark ohne-grund / passage / veraltet, kraftstoff falscher-akteur) : 558 → 562. Aucun geste retiré. */ const T07_ABZUG_28_11 = ["fuhrpark|ohne-grund", "fuhrpark|passage", "kraftstoff|falscher-akteur", "fuhrpark|veraltet"].map((t) => `2026-11-28|${t}|fuhrparkAbzugTuer.abzugVorschlagen#kontrolle`); /* 14.11.2026 · gel 39 (kontrollen, OUI M4 13:15Z par CTRL) : 562 → 565. La fiche de faits de gfLeitlinienRepository.speichern (gf38 L5, porte née le 13.11) manquait au registre, et son absence arrêtait TOUT le générateur (fehlendeFakten → 0 jour, GESTEN = 0). Écrite, elle pose 8 gestes le 28.11, dont 3 avant ketteVermerken (gf passage, qm falscher-akteur, gf veraltet) — mesuré avec `ordnen` sur les deux versions du jour. Aucun geste retiré, verdict et écart inchangés. */ const GFLEITLINIEN_28_11 = ["gf|passage", "qm|falscher-akteur", "gf|veraltet"].map((t) => `2026-11-28|${t}|gfLeitlinienRepository.speichern#kontrolle`); /* 15.11.2026 · gel 41 (M6.DIAG, OUI M4 gtu2) : 565 → 567, la fiche FAKTEN de koordinationRepository.faktenGesehen (GF-21, 38beb499f5/366e0101a0) pose 3 gestes le 28.11, dont 2 AVANT ketteVermerken (gf passage, mitarbeiter falscher-akteur ; ohne-r2 vient après). Aucun geste retiré ; verdict et écart du rejeu inchangés. */ const FAKTENGESEHEN_28_11 = ["gf|passage", "mitarbeiter|falscher-akteur"].map((t) => `2026-11-28|${t}|koordinationRepository.faktenGesehen#kontrolle`); /* 11.12.2026 · rot-l : 567 → 569, les FAKTEN de nachtragTerrainRepository.nachtragNachweisErgaenzen (porte du registre née avec M3-NT 1b269350b1) posent 2 gestes le 28.11 à 19:48, avant ketteVermerken (20:00) : lnb passage, gf veraltet. Aucun geste retiré. */ const NACHTRAGTERRAIN_28_11 = ["lnb|passage", "gf|veraltet"].map((t) => `2026-11-28|${t}|nachtragTerrainRepository.nachtragNachweisErgaenzen#kontrolle`); /* 13.12.2026 · Z1 fusion (F5b 998e962042, fiche FAKTEN notationRepository.faktVorschlagen) : 569 → 572, trois gestes de la fiche neuve se jouent le 28.11 avant ketteVermerken (einsatzleiter passage, teamleiter falscher-akteur, gf veraltet ; le 4e, einsatzleiter recht-entzogen, vient après). Aucun geste retiré, verdict et écart inchangés. */ const FAKTVORSCHLAGEN_28_11 = ["einsatzleiter|passage", "teamleiter|falscher-akteur", "gf|veraltet"].map((t) => `2026-11-28|${t}|notationRepository.faktVorschlagen#kontrolle`);
/** Le juge rejoue-t-il la référence du DOUBLE CLICK sous la même graine
 *  (18e08856d) ? Sans elle, deux dépôts tirent deux ids et l'écart
 *  `file:<ids>` reste, réparation ou non. Mesuré dans pruefer.mjs. */
const DOUBLE_CLICK_SOUS_GRAINE = readFileSync(join(RACINE, "scripts/v10/lauf4/banc/pruefer.mjs"), "utf8")
  .includes("export async function mitZufall(seed, fn)");
const gestesDuJour = (tag) => new Set(readdirSync(join(LAUF4, "drehbuch"))
  .filter((f) => f.startsWith(`${tag}.`) && f.endsWith(".json"))
  .flatMap((f) => JSON.parse(readFileSync(join(LAUF4, "drehbuch", f), "utf8")).gesten || [])
  .map((g) => g.id));
/** 25.12.2026 (A6) : les 14 fiches des portes nées le 24.12. Le 28.11, douze gestes de bestaetigungRueckweg passent avant ketteVermerken (572 → 584 ;
 *  « ohne-grund » d'entscheidungSchliessen devient « ohne-g0 », motif facultatif depuis le 24.12 12:40). Le 26.11, aucun geste neuf n'entre avant fgProblemRepository.melden,
 *  mais les heures du jour se resserrent et « antrag-gespraech|M02#v3 » se joue juste après lui (432 → 431). Mesuré par ordnen sur les deux arbres ; verdict et écart inchangés. */
const BESTAETIGUNG_RUECKWEG_28_11 = ["wocheZurueckstellen", "rueckmeldungZurueckstellen", "fallWiederOeffnen"]
  .flatMap((t) => ["einsatzleiter|passage", "einsatzleiter|ohne-grund", "teamleiter|falscher-akteur", "gf|veraltet"].map((x) => `2026-11-28|${x}|bestaetigungRueckweg.${t}#kontrolle`))
  .concat("2026-11-28|master|ohne-g0|koordinationRepository.entscheidungSchliessen#kontrolle");
/** 25.12.2026 (Z4) : la porte abwesenheitZurueckstellen, quatre gestes le 28.11 avant ketteVermerken (584 → 588) ; verdict et écart inchangés. */
const ABWESENHEIT_28_11 = ["einsatzleiter|passage", "einsatzleiter|ohne-grund", "statistiker|falscher-akteur", "gf|veraltet"].map((x) => `2026-11-28|${x}|bestaetigungRueckweg.abwesenheitZurueckstellen#kontrolle`);
/** 26.12.2026 (JUMEAU-2) : les deux portes de zusagenUmzug1226.js, trois de leurs gestes du 28.11 avant ketteVermerken (588 → 591) ; verdict et écart inchangés. */
const ZUSAGENUMZUG_28_11 = ["einsatzleiter|passage", "statistiker|falscher-akteur", "gf|veraltet"].map((x) => `2026-11-28|${x}|zusagenUmzug.zusagenFolgen#kontrolle`);
const STILLE_26_11 = ["unterkunft|passage|unterkunftRepository.stilleMelden", "verwaltung|passage|notificationsRepository.ablaufGesagt"].map((x) => `2026-11-26|${x}#kontrolle`);
const REMESURE_05_11 = [
  { id: "2026-12-06|einsatzleiter|passage|dokumentationRepository.archivieren#kontrolle", famille: "DOUBLE CLICK",
    avant: { etat: "CONFIRMÉ", rejeu: "FAIL" }, siBanc: DOUBLE_CLICK_SOUS_GRAINE,
    apres: { etat: "RÉPARÉ", rejeu: "PASS", ecart: [], ecartStable: true,
      repariert: "05.11.2026 : rejoué PASS, aucun écart — 4121a8004 (dokumentation : le second clic d archivieren rend la pièce du premier, appels de même lignée sérialisés ; le retrait par dateiEntfernen est parti sur décision de coordination, l orphelin reste et fileindexZeilenPruefen le signale) puis 1891b4146 (garde de relecture dans la forme que le Gate Sweep lit) ; confirmée FAIL au 15.10 avec file:doku-* ×2 et state:fileindex" } },
  { id: "2026-12-06|einsatzleiter|passage|dokumentationRepository.erstellen#kontrolle", famille: "DOUBLE CLICK",
    avant: { etat: "CONFIRMÉ", rejeu: "FAIL" }, siBanc: DOUBLE_CLICK_SOUS_GRAINE,
    apres: { etat: "RÉPARÉ", rejeu: "PASS", ecart: [], ecartStable: true,
      repariert: "05.11.2026 : rejoué PASS, aucun écart — erstellen dépose sa pièce par this.archivieren (src/modules/dokumentation/repository.js:1274), que 4121a8004 sérialise par lignée et dont le second clic rend la pièce du premier (sans retrait de fichier, décision de coordination), garde 1891b4146 ; confirmée FAIL au 15.10 avec file:doku-* et state:fileindex" } },
  { id: "2026-12-06|kraftstoff|passage|dokumentationRepository.senden#kontrolle", famille: "DOUBLE CLICK",
    avant: { etat: "CONFIRMÉ", rejeu: "FAIL" }, siBanc: DOUBLE_CLICK_SOUS_GRAINE,
    apres: { etat: "RÉPARÉ", rejeu: "PASS", ecart: [], ecartStable: true,
      repariert: "05.11.2026 : rejoué PASS, aucun écart — 4121a8004 fait passer l un après l autre les senden de même clef d appelant (clientRequestId|an) : le second relit la cloche du premier et rend l envoi déjà fait ; la pièce passe par archivieren, sérialisé lui aussi ; confirmée FAIL au 15.10 avec <meldungen>, file:doku-* et state:fileindex" } },
  { id: "2026-11-26|mitarbeiter|passage|fgProblemRepository.melden#kontrolle", famille: "IDEMPOTENCE",
    avant: { chaine: 420 }, apres: { chaine: 432 }, siGestes: VORAB_26_11 },
  { id: "2026-11-26|mitarbeiter|passage|fgProblemRepository.melden#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 432 }, apres: { chaine: 431 }, siGestes: STILLE_26_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK",
    avant: { chaine: 533 }, apres: { chaine: 539 }, siGestes: VERBRAUCHSART_28_11.concat(DOKUMENTSETZEN_28_11) },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK",
    avant: { chaine: 539 }, apres: { chaine: 556 }, siGestes: DISPOTEAM_28_11 }, { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 556 }, apres: { chaine: 559 }, siGestes: ALLEPROFIL_28_11 }, { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 556 }, apres: { chaine: 558 }, siGestes: ALLEPROFIL_SETZEN_28_11 }, { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 558 }, apres: { chaine: 562 }, siGestes: T07_ABZUG_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 562 }, apres: { chaine: 565 }, siGestes: GFLEITLINIEN_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 565 }, apres: { chaine: 567 }, siGestes: FAKTENGESEHEN_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 567 }, apres: { chaine: 569 }, siGestes: NACHTRAGTERRAIN_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 569 }, apres: { chaine: 572 }, siGestes: FAKTVORSCHLAGEN_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 572 }, apres: { chaine: 584 }, siGestes: BESTAETIGUNG_RUECKWEG_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 584 }, apres: { chaine: 588 }, siGestes: ABWESENHEIT_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "DOUBLE CLICK", avant: { chaine: 588 }, apres: { chaine: 591 }, siGestes: ZUSAGENUMZUG_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE",
    avant: { chaine: 533 }, apres: { chaine: 539 }, siGestes: VERBRAUCHSART_28_11.concat(DOKUMENTSETZEN_28_11) },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE",
    avant: { chaine: 539 }, apres: { chaine: 556 }, siGestes: DISPOTEAM_28_11 }, { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 556 }, apres: { chaine: 559 }, siGestes: ALLEPROFIL_28_11 }, { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 556 }, apres: { chaine: 558 }, siGestes: ALLEPROFIL_SETZEN_28_11 }, { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 558 }, apres: { chaine: 562 }, siGestes: T07_ABZUG_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 562 }, apres: { chaine: 565 }, siGestes: GFLEITLINIEN_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 565 }, apres: { chaine: 567 }, siGestes: FAKTENGESEHEN_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 567 }, apres: { chaine: 569 }, siGestes: NACHTRAGTERRAIN_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 569 }, apres: { chaine: 572 }, siGestes: FAKTVORSCHLAGEN_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 572 }, apres: { chaine: 584 }, siGestes: BESTAETIGUNG_RUECKWEG_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 584 }, apres: { chaine: 588 }, siGestes: ABWESENHEIT_28_11 },
  { id: "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle", famille: "IDEMPOTENCE", avant: { chaine: 588 }, apres: { chaine: 591 }, siGestes: ZUSAGENUMZUG_28_11 },
];
/** 05.11.2026 (relecture de 88529a6ca) — SANS GRAINE, LE DOUBLE CLICK DU 06.12
 *  N'EST PAS MESURABLE. Rejoué sur le train 18 (instantanés du train), `senden`
 *  ne retombe PAS PASS de façon stable : FAIL 1 à 3 fois sur 4-6, écart
 *  `<meldungen>` et `file:doku-*` — sans `mitZufall` dans le juge, ses deux
 *  dépôts tirent eux aussi deux ids. Le même FAIL sort avec la ligne 1583
 *  d'avant 40020c5c1 : le banc, pas le code. Affirmer PASS (RÉPARÉ) donnait un
 *  vert menteur, affirmer FAIL (CONFIRMÉ) un rouge intermittent. Sur un banc
 *  sans graine, les trois DOUBLE CLICK du 06.12 (archivieren, erstellen,
 *  senden) n'affirment donc AUCUN verdict : la clause exige seulement un
 *  verdict tranché (PASS ou FAIL), l'écart n'est pas affirmé (ci-dessous).
 *  Sur un banc qui porte la graine, la remesure
 *  RÉPARÉ ci-dessus s'applique, inchangée. */
const NON_MESURABLE_SANS_GRAINE = new Set(DOUBLE_CLICK_SOUS_GRAINE ? [] : [
  "2026-12-06|einsatzleiter|passage|dokumentationRepository.archivieren#kontrolle",
  "2026-12-06|einsatzleiter|passage|dokumentationRepository.erstellen#kontrolle",
  "2026-12-06|kraftstoff|passage|dokumentationRepository.senden#kontrolle"]);
/** Et l'écart non plus n'est pas affirmable sans graine. Une première version
 *  de cette clause exigeait un écart lavé fait des seules clefs du tirage
 *  (`file:<ids>`, `<meldungen>`, puis `file:doku-*` et `state:fileindex`) :
 *  rejouée sur le train 18, elle est tombée elle aussi, `archivieren` rendant
 *  ["file:<ids>","file:doku-*","state:dokumentationen","state:fileindex"].
 *  La référence (un appel) et le double clic ne tirent pas les mêmes ids, et
 *  TOUT magasin qui porte un id diffère alors entre les deux mondes — le
 *  registre des pièces comme le fichier. Sans graine, la liste des clefs ne
 *  sépare pas le tirage d'un second dépôt : la clause n'affirme donc que ce
 *  qui se reproduit (un contrôle présent, un verdict tranché PASS ou FAIL),
 *  rend l'écart mesuré dans la sortie, et se montre sautée au rapport
 *  (« NON MESURABLE SANS GRAINE », plus bas). */
const ENTETE = { ...TOUTES.find((x) => x._entete) };
for (const r of REMESURE_05_11) {
  const x = TOUTES.find((y) => y.id === r.id && y.famille === r.famille);
  if (!x) throw new Error(`remesure du 05.11 sans cause : ${r.famille} sur ${r.id}`);
  if (!Object.entries(r.avant).every(([cle, v]) => x[cle] === v)) continue; // rendu déjà réécrit
  if (r.siBanc === false) continue;
  if (r.siGestes) { const du = gestesDuJour(r.id.split("|")[0]); if (!r.siGestes.every((g) => du.has(g))) continue; }
  // L'en-tête compte ce que la file porte : un changement d'état le déplace.
  if (r.apres.etat && r.apres.etat !== x.etat) {
    const compte = { "CONFIRMÉ": "confirmees", "INFIRMÉ": "infirmees", "RÉPARÉ": "reparees" };
    ENTETE[compte[x.etat]] = (ENTETE[compte[x.etat]] || 0) - 1;
    ENTETE[compte[r.apres.etat]] = (ENTETE[compte[r.apres.etat]] || 0) + 1;
  }
  Object.assign(x, r.apres);
}
const ATTENDU = TOUTES.filter((x) => !x._entete);
const attenduDe = (id) => ATTENDU.filter((x) => x.id === id);

/** CE QUE CE BANC AFFIRME D'UN ÉCART, ET POURQUOI PAS PLUS.
 *
 *  Le VERDICT est stable dans toutes les courses : le second appel écrit de
 *  nouveau. La LISTE DES CLEFS, elle, ne l'est pas pour les sept cas qui
 *  touchent le magasin de fichiers — **mesuré** : `state:fileindex` apparaît
 *  sur `dokumentAblage.papierLnAnlegen` quand un autre jour a tourné d'abord
 *  dans le même processus, et pas quand ce jour tourne seul ;
 *  `state:dokumentationen` apparaît sur `dokumentationRepository.erstellen`
 *  quand il tourne seul, et pas dans la suite entière. La maison l'explique
 *  elle-même pour la première : `state:fileindex` n'a qu'UN écrivain, en
 *  best-effort dans un `try/catch`, et AUCUN effaceur (`src/lib/fileindex.js`
 *  l.8-13) — l'index ne peut que grossir.
 *
 *  Et la liste bouge DANS LES DEUX SENS : sur
 *  `dokumentationRepository.senden`, `<meldungen>` est dans l'écart du 15.10 et
 *  pas dans celui de la course suivante — l'avis porte un `id` déterministe et
 *  `sende` ne réécrit pas une réémission à l'identique
 *  (`notifications/repository.js:277-281`), donc qu'un avis DOUBLE dépend des
 *  avis déjà là. Une liste qui dépend de ce qui a tourné avant n'est pas
 *  affirmable : ce serait affirmer un artefact.
 *
 *  Pour ces sept (`ecartStable: false`), le banc affirme donc ce qui s'est
 *  reproduit à chaque course — LE VERDICT, et qu'il reste quelque chose
 *  d'écrit deux fois — et RIEN DE PLUS. Pour les 48 autres, il affirme l'écart
 *  entier. On n'affirme jamais plus que ce qui se reproduit. */
function ecartTient(mesure, att) {
  const m = ecartLave(mesure);
  if (att.ecartStable === false) return m.length ? att.ecart : null;
  return m;
}

const gesteDe = (id) => {
  const tag = id.split("|")[0];
  const quelle = id.includes("#") ? id.split("#").pop() : "v3";
  const o = JSON.parse(readFileSync(join(LAUF4, "drehbuch", `${tag}.${quelle}.json`), "utf8"));
  const g = (o.gesten || []).find((x) => x.id === id);
  if (!g) throw new Error(`geste introuvable au Drehbuch : ${id}`);
  return g;
};

const RESULTATS = [];

/** LES TROIS CAS QU'UN REJEU ISOLÉ N'ATTEINT PAS — leur donnée naît d'un geste
 *  ANTÉRIEUR DU MÊME JOUR. Le bloc isolé les joue quand même (c'est ainsi qu'on
 *  l'a su), mais il n'AFFIRME rien sur eux : c'est le bloc de la chaîne du jour
 *  qui les tranche. Affirmer ici que leur contrôle est FAIL reviendrait à
 *  affirmer un `NICHT_SPIELBAR` de mon propre banc. */
const CHAINE = ["2026-11-26|mitarbeiter|passage|fgProblemRepository.melden#kontrolle",
  "2026-11-28|master|passage|dossierRepository.ketteVermerken#kontrolle",
  "2026-12-06|master|t8-9-monat-schliessen|2026-11#v3"];

/** Le dernier instantané de banc STRICTEMENT antérieur à ce jour, ou null quand
 *  la veille calendaire existe (`tagSpielen` la trouve seul). */
function veilleDeLaCampagne(tag) {
  const d = new Date(`${tag}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - 1);
  const veille = d.toISOString().slice(0, 10);
  if (existsSync(join(LAUF4, `SCHNAPPSCHUSS-BANC-${veille}.json`))) return null;
  const jours = readdirSync(LAUF4)
    .map((f) => /^SCHNAPPSCHUSS-BANC-(\d{4}-\d{2}-\d{2})\.json$/.exec(f))
    .filter(Boolean).map((m) => m[1]).filter((j) => j < tag).sort();
  const dernier = jours[jours.length - 1];
  return dernier ? join(LAUF4, `SCHNAPPSCHUSS-BANC-${dernier}.json`) : null;
}

beforeAll(() => { vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] }); });
afterAll(() => {
  vi.useRealTimers();
  if (SORTIE) writeFileSync(SORTIE, RESULTATS.map((x) => JSON.stringify(x)).join("\n") + "\n");
  berlinZurueck();   // M9 (01.12) : le fuseau d'avant le banc
});

describe("M4 · le rendu du rejeu", () => {
  //  15.10.2026, TRAIN 98 — UNE CAUSE INFIRMÉE RESTE DANS LA FILE, ELLE
  //  N'EN SORT PAS. Les deux familles du geste
  //  `2026-11-26|einsatzleiter|passage|notificationsRepository.sende#kontrolle`
  //  retombent PASS après le lot K2. L'auteur avait écrit quoi faire ce jour-là
  //  — « la file devra alors être relue, PAS LE BANC RAFISTOLÉ ».
  //
  //  J'AI D'ABORD RETIRÉ LA LIGNE, ET C'ÉTAIT LA MAUVAISE MAIN : ce geste est
  //  dans `CAS`, donc l'ôter en faisait une CAUSE ORPHELINE et cassait la garde
  //  trois lignes plus bas. Le mot juste était déjà dans la maison — l'en-tête
  //  portait `infirmees: 0` depuis le premier jour. Une cause infirmée se
  //  CLASSE, elle ne se supprime pas : son avant/après et son motif restent
  //  lisibles à l'endroit même où elle avait été accusée.
  //
  //  ET IL Y EN AVAIT DEUX, PAS UNE. A2 n'avait compté qu'un DOUBLE CLICK :
  //  l'IDEMPOTENCE du même geste était MASQUÉE, les assertions tombant dans
  //  l'ordre et la première arrêtant le cas. Un échec en cache un autre, et
  //  seul le second tour le montre.
  //
  //  LE COMPTE NE SE FIGE PLUS ICI : il se lit dans l'en-tête, qui est la
  //  seule source. Un littéral recopié dans le banc serait un second endroit
  //  où vit le même chiffre, et les deux finiraient par diverger.
  it("les causes présumées, leurs gestes et leurs portes — et pas une cause orpheline", () => {
    expect(ATTENDU).toHaveLength(ENTETE.causes);
    expect(new Set(ATTENDU.map((x) => x.id)).size).toBe(ENTETE.gestes);
    expect(new Set(ATTENDU.map((x) => x.tor)).size).toBe(ENTETE.portes);
    // Le vocabulaire est fermé, et l'en-tête compte ce que la file porte.
    // 18.10.2026 (train 4) : « RÉPARÉ » est le troisième état — la cause était
    // CONFIRMÉE au 15.10 et la maison a fermé la porte depuis ; le rejeu
    // mesure PASS. La cause se classe, elle ne se supprime pas (son histoire
    // reste dans `origine`), et elle dit sa réparation comme une infirmée dit
    // son motif.
    expect(ATTENDU.filter((x) => !["CONFIRMÉ", "INFIRMÉ", "RÉPARÉ"].includes(x.etat))).toEqual([]);
    expect(ATTENDU.filter((x) => x.etat === "CONFIRMÉ")).toHaveLength(ENTETE.confirmees);
    expect(ATTENDU.filter((x) => x.etat === "INFIRMÉ")).toHaveLength(ENTETE.infirmees);
    expect(ATTENDU.filter((x) => x.etat === "RÉPARÉ")).toHaveLength(ENTETE.reparees || 0);
    // Une infirmée dit POURQUOI et depuis quand, sinon c'est un défaut effacé.
    for (const x of ATTENDU.filter((y) => y.etat === "INFIRMÉ")) {
      expect(x.rejeu, `${x.famille} sur ${x.id}`).toBe("PASS");
      expect(String((x.infirmee || {}).motif || "").length, `motif de ${x.id}`).toBeGreaterThan(60);
    }
    // Et une réparée pareil : rejouée PASS, sans écart, la réparation nommée.
    for (const x of ATTENDU.filter((y) => y.etat === "RÉPARÉ")) {
      expect(x.rejeu, `${x.famille} sur ${x.id}`).toBe("PASS");
      expect(x.ecart, `écart de ${x.id}`).toEqual([]);
      expect(String(x.repariert || "").length, `réparation de ${x.id}`).toBeGreaterThan(60);
    }
    // chaque cause attendue appartient à un cas rejoué, et chaque cas porte au
    // moins une cause : sans cela, le banc affirmerait moins qu'il ne prétend.
    const ids = new Set(CAS.map((c) => c.id));
    expect(ATTENDU.filter((x) => !ids.has(x.id))).toEqual([]);
    expect(CAS.filter((c) => !attenduDe(c.id).length)).toEqual([]);
  });
});

// Les cas, groupés par jour : un seul SCHNAPPSCHUSS chargé par jour.
const PAR_JOUR = CAS.reduce((m, c) => { (m[c.id.split("|")[0]] ||= []).push(c); return m; }, {});

describe("M4 · rejeu des verdicts présumés, geste réel et monde du jour", () => {
  for (const [tag, cas] of Object.entries(PAR_JOUR)) {
    it(`${tag} — ${cas.length} cas rejoués dans le monde de la veille`, async () => {
      // LES 28 JOURS NE SE SUIVENT PAS. La campagne saute (…12-26, 12-31,
      // 01-04, 01-06, 01-07), donc l'instantané de la VEILLE CALENDAIRE manque
      // pour certains jours. Le rejeu doit partir du monde que la course avait
      // VRAIMENT ce jour-là : le dernier instantané STRICTEMENT ANTÉRIEUR, qui
      // est le jour précédent de la campagne. Deviner J0 à la place aurait
      // rejoué dans un monde vide, et n'aurait rien prouvé.
      const start = veilleDeLaCampagne(tag);
      const r = await tagSpielen({ tag, aus: LAUF4, schreiben: false,
        ...(start ? { start: schnappschussLesen(start).zustand } : {}),
        gesten: cas.map((c) => gesteDe(c.id)) });
      expect(r.zeilen).toHaveLength(cas.length);
      // APPARIER PAR `id`, JAMAIS PAR INDICE. `tagSpielen` passe les gestes par
      // `ordnen()` : l'ordre de sortie n'est pas l'ordre d'entrée. Une première
      // version de ce banc lisait `r.zeilen[i]` pour `cas[i]` et rendait des
      // écarts appartenant à une AUTRE porte — un rapport faux et sûr de lui.
      const parId = new Map(r.zeilen.map((z) => [z.id, z]));
      for (const c of cas) {
        const z = parId.get(c.id);
        expect(z, `ligne de preuve absente pour ${c.id}`).toBeTruthy();
        const k = (nom) => (z.kontrollen || []).find((x) => x.kontrolle === nom) || null;
        const dit = (nom) => { const x = k(nom); return x ? { verdict: x.verdict, stand: x.stand, motif: x.motif,
          ecart: ecartLave((x.mesure || {}).abweichung), abweichung: (x.mesure || {}).abweichung || null } : null; };
        // L'AFFIRMATION. Chaque cause présumée doit retomber telle que le rejeu
        // du 15.10 l'a mesurée : même verdict de contrôle, même écart LAVÉ.
        for (const att of CHAINE.includes(c.id) ? [] : attenduDe(c.id)) {
          //  16.10.2026 · UNE FAMILLE PARTIE SE VÉRIFIE, ELLE NE S'AFFIRME PAS.
          //  Quand D-IDEM a fermé la porte, le Drehbuch a cessé de déclarer la
          //  famille sur ce geste (train 1) : le rejeu n'a plus d'instrument.
          //  Le banc mesure alors l'ABSENCE (la famille a bien quitté le
          //  Drehbuch ET le rejeu) et montre le gardien qui tient désormais la
          //  loi — jamais un contrôle fantôme.
          if (att.famille_partie) {
            expect((gesteDe(c.id).kontrollen || []).includes(att.famille),
              `${att.famille} est revenu au Drehbuch de ${c.id} — relire la file`).toBe(false);
            expect(k(att.famille), `le rejeu mesure encore ${att.famille} sur ${c.id}`).toBeNull();
            expect(existsSync(join(RACINE, att.famille_partie.gardien)),
              `le gardien a disparu : ${att.famille_partie.gardien}`).toBe(true);
            continue;
          }
          const x = k(att.famille);
          expect(x, `contrôle ${att.famille} absent sur ${c.id}`).toBeTruthy();
          if (att.famille === "DOUBLE CLICK" && NON_MESURABLE_SANS_GRAINE.has(c.id)) {
            // NON MESURABLE SANS GRAINE : ni RÉPARÉ ni CONFIRMÉ affirmé ici.
            expect(["PASS", "FAIL"], `DOUBLE CLICK sur ${c.id} (non mesurable sans graine)`).toContain(x.verdict);
            continue; // l'écart mesuré part dans RESULTATS (« DOUBLE CLICK »), non affirmé
          }
          expect(x.verdict, `${att.famille} sur ${c.id}`).toBe(att.rejeu);
          expect(ecartTient((x.mesure || {}).abweichung, att),
            `écart ${att.famille} sur ${c.id} — mesuré ${JSON.stringify(ecartLave((x.mesure || {}).abweichung))}`)
            .toEqual(att.ecart || []);
        }
        RESULTATS.push({ id: c.id, tor: c.tor, defaut: c.defaut, verdict: z.verdict,
          motif: z.motif, modus: (z.aufruf || {}).modus || null,
          ergebnis: { erwartet: (z.ergebnis || {}).erwartet, erhalten: (z.ergebnis || {}).erhalten, motif: (z.ergebnis || {}).motif },
          "DOUBLE CLICK": dit("DOUBLE CLICK"), IDEMPOTENCE: dit("IDEMPOTENCE"), NOTIFICATION: dit("NOTIFICATION") });
      }
    }, 600000);
  }
});

// Sans graine, les DOUBLE CLICK du 06.12 ne s'affirment pas : ils se montrent
// sautés, un par cause, pour que le rapport ne lise ni RÉPARÉ ni CONFIRMÉ.
describe("M4 · NON MESURABLE SANS GRAINE (mitZufall absent du juge)", () => {
  it.runIf(!NON_MESURABLE_SANS_GRAINE.size)("graine présente : les DOUBLE CLICK du 06.12 s'affirment dans le rejeu du jour", () => {
    expect(DOUBLE_CLICK_SOUS_GRAINE).toBe(true);
  });
  for (const id of NON_MESURABLE_SANS_GRAINE) {
    it.skip(`${id.split("|").slice(1).join("|")} · DOUBLE CLICK — NON MESURABLE SANS GRAINE : deux tirages d'ids, ni RÉPARÉ ni CONFIRMÉ affirmé`, () => {});
  }
});

// ------------------------------------------------------------
//  LES CAS QU'UN REJEU ISOLÉ NE PEUT PAS ATTEINDRE
// ------------------------------------------------------------
//  Trois gestes DÉCRIVENT leur donnée au lieu de la porter — « fgId = {id de la
//  Fahrgemeinschaft … du 2026-11-26} » — et cette donnée naît d'un geste
//  ANTÉRIEUR DU MÊME JOUR. Joués seuls, ils rendent NICHT_SPIELBAR (« le
//  magasin de la porte ne la rend pas ») ou tombent sur un verrou que la
//  chaîne du jour aurait ouvert. Ce n'est pas un verdict : c'est mon rejeu qui
//  ne les atteint pas. On leur rend donc la CHAÎNE DU JOUR : tous les gestes du
//  jour, dans l'ordre de `ordnen`, jusqu'au leur inclus — pas un de plus, pour
//  que ce qui suit ne vienne pas brouiller la mesure.
// ------------------------------------------------------------
const jourEntier = (tag) => readdirSync(join(LAUF4, "drehbuch"))
  .filter((f) => f.startsWith(`${tag}.`) && f.endsWith(".json"))
  .flatMap((f) => JSON.parse(readFileSync(join(LAUF4, "drehbuch", f), "utf8")).gesten || []);

describe("M4 · les trois cas rejoués avec la chaîne du jour jusqu'à eux", () => {
  for (const id of CHAINE) {
    const tag = id.split("|")[0];
    it(`${id.split("|").slice(1).join("|")} — chaîne du ${tag}`, async () => {
      const tous = ordnen(jourEntier(tag).filter((g) => g.tag === tag));
      const i = tous.findIndex((g) => g.id === id);
      expect(i, `geste absent du jour ${tag}`).toBeGreaterThanOrEqual(0);
      const start = veilleDeLaCampagne(tag);
      const r = await tagSpielen({ tag, aus: LAUF4, schreiben: false,
        ...(start ? { start: schnappschussLesen(start).zustand } : {}),
        gesten: tous.slice(0, i + 1) });
      const z = r.zeilen.find((x) => x.id === id);
      expect(z, "ligne de preuve absente").toBeTruthy();
      const k = (nom) => (z.kontrollen || []).find((x) => x.kontrolle === nom) || null;
      const dit = (nom) => { const x = k(nom); return x ? { verdict: x.verdict, stand: x.stand, motif: x.motif,
          ecart: ecartLave((x.mesure || {}).abweichung), abweichung: (x.mesure || {}).abweichung || null } : null; };
      for (const att of attenduDe(id)) {
        const x = k(att.famille);
        expect(x, `contrôle ${att.famille} absent sur ${id}`).toBeTruthy();
        expect(x.verdict, `${att.famille} sur ${id}`).toBe(att.rejeu);
        expect(ecartTient((x.mesure || {}).abweichung, att),
          `écart ${att.famille} sur ${id} — mesuré ${JSON.stringify(ecartLave((x.mesure || {}).abweichung))}`)
          .toEqual(att.ecart || []);
        expect(att.chaine, `la chaîne du jour tient ${id}`).toBe(i + 1);
      }
      RESULTATS.push({ id, tor: z.tor, defaut: "chaîne du jour", chaine: i + 1, verdict: z.verdict,
        motif: z.motif, modus: (z.aufruf || {}).modus || null,
        ergebnis: { erwartet: (z.ergebnis || {}).erwartet, erhalten: (z.ergebnis || {}).erhalten, motif: (z.ergebnis || {}).motif },
        "DOUBLE CLICK": dit("DOUBLE CLICK"), IDEMPOTENCE: dit("IDEMPOTENCE"), NOTIFICATION: dit("NOTIFICATION") });
    }, 1800000);
  }
});
