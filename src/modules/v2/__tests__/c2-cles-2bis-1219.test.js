// C2-SIGNALPLAN-CLES (compte 2, lot interne I65, 19.12.2026) · règle §2bis du compte 2, sur TOUTES les clés qu'il a introduites.
//  Rapport : docs/plan-1217/audit/SIGNALPLAN-CLES.md (le tableau clé par clé, et comment la liste a été tirée de git).
//  Les cinq points, pour chaque clé c2 :
//   ① défaut AUS prouvé : le lecteur ne s'allume que sur « an » strict (absente, "aus", "AN", true → AUS), jamais par négation ;
//   ② fiche docs/schalter/<clé>.md : **Profil** en allemand, **Rückweg**, « Empfehlung: an », valeurs par défaut avec source
//      — par `ficheMaengel` de scripts/c2-fichen/pruefen.mjs (DÉJÀ LÀ, lot F32 : réutilisé, pas recopié) ;
//   ③ « Lohn/Projekte : manuell, auf Wunsch des Chefs » dans CHAQUE fiche (F32 ne l'exige que si la fiche parle de paie/projets) ;
//   ④ fiche indexée (fichenIndex.json, généré, retour = true) ;
//   ⑤ signaux : chaque type émis ou prévu par une clé c2 est dans signalPlan.js SOUS sa clé et jamais vers Lohn, ou bien il porte
//      sa ligne BESOIN COMPTE 1 (PRETS.md, bus reprise/plan-1217) et le rapport la cite. signalPlan.js est au compte 1 : lu seulement.
//  Exception nommée : concept:v2_ziel_rahmen_1219 n'a pas de lecteur propre (ziel/rahmen.js n'est appelé que par inverse/reelWelt.js
//  et reelSchalter.js, derrière concept:v2_inverse_reel_1219) → ① prouvé par « personne ne la lit ».
//  Paie : jamais ouverte (aucun fichier lohn*, aucune fiche lohn-*).
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync, existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";
import { SIGNALE } from "../../signale1216/signalPlan.js";
import { ficheMaengel, GEWOLLT_AUS } from "../../../../scripts/c2-fichen/pruefen.mjs";
import { V2_SIGNAL_EINTRAEGE } from "../propagation/signalEintraege.js";
import { SIGNAL_ANHALTEN } from "../pilot/plan.js";

const W = resolve(__dirname, "../../../..");
const lies = (p) => readFileSync(resolve(W, p), "utf8");
const MOD = "src/modules";

// clé c2 → son lecteur (sous src/modules/v2 ; "" = aucun lecteur propre, exception nommée)
const LECTEUR = {
  "concept:v2_abwaegung_rang_1219": "ansicht/rang/schalter.js",
  "concept:v2_antwort_1219": "personal/antwortTor.js",
  "concept:v2_arbeit_1219": "arbeit/schalter.js",
  "concept:v2_audit11_1219": "szenario/arbeit11Tor.js",
  "concept:v2_audit_04_05_1219": "ansicht/arbeitsstand.js",
  "concept:v2_audit_10_4_1219": "audit104/schalter.js",
  "concept:v2_audit_12_1219": "propagation/audit12.js",
  "concept:v2_audit_14_15_1219": "dossier/variantenVerlauf.js",
  "concept:v2_audit_18_20_1219": "audit1820/schalter.js",
  "concept:v2_audit_reste_1219": "auditreste/schalter.js",
  "concept:v2_bestaetigung_verantwortlich_1219": "ansicht/verantwortlich/verantwortlich.js",
  "concept:v2_bildschirme_1219": "bildschirme/schalter.js",
  "concept:v2_chiffres_1219": "modell/chiffresSchalter.js",
  "concept:v2_ecran_choix_1219": "ansicht/choix/schalter.js",
  "concept:v2_ecran_nutzen_1219": "ansicht/nutzen/schalter.js",
  "concept:v2_ecran_tafel_1219": "ansicht/tafel/schalter.js",
  "concept:v2_ecran_zeit_1219": "ansicht/zeit/V2ZeitBand.jsx",
  "concept:v2_equipe_1219": "personal/equipeSchalter.js",
  "concept:v2_events_factures_1219": "propagation/geldAuftrag.js",
  "concept:v2_faisable_1219": "szenario/anfrageTor.js",
  "concept:v2_fristen_fragil_1219": "ansicht/fristen/fristenHost.jsx",
  "concept:v2_inverse_1219": "ansicht/inverse/schalter.js",
  "concept:v2_inverse_reel_1219": "ansicht/inverse/reelSchalter.js",
  "concept:v2_liste_karte_1219": "ansicht/karte/schalter.js",
  "concept:v2_ma_optionen_1219": "ansicht/maoptionen/schalter.js",
  "concept:v2_maxalter_1219": "anschluss/maxAlter.js",
  "concept:v2_messen_1219": "messen/schalter.js",
  "concept:v2_modell_ebenen_1219": "modell/schalterEbenen.js",
  "concept:v2_niveau4_1219": "ausfuehrung/nachweis.js",
  "concept:v2_perf_1219": "personal/perfSchalter.js",
  "concept:v2_pilot_1219": "pilot/schalter.js",
  "concept:v2_pilot_profil_1219": "pilot/profilSchalter.js",
  "concept:v2_population_1219": "pilot/population.js",
  "concept:v2_ressourcen_1219": "ansicht/ressourcen/nachweisHost.jsx",
  "concept:v2_signal_eintraege_1219": "propagation/signalEintraege.js",
  "concept:v2_signal_zyklus_1219": "propagation/zyklus.js",
  "concept:v2_stammqualitaet_1219": "stammqualitaet/schalter.js",
  "concept:v2_vergleich_1219": "vergleich/schalter.js",
  "concept:v2_versprechen_1219": "versprechen/schalter.js",
  "concept:v2_verstehen_1219": "modell/schalter1219.js",
  "concept:v2_wahrheit06_1219": "modell/wahrheit06Schalter.js",
  "concept:v2_zeit_audit13_1219": "zeit/audit13.js",
  "concept:v2_zeit_genau_1219": "zeit/genau.js",
  "concept:v2_ziel_rahmen_1219": "",
  "concept:v2_zwei_tabs_c2_1219": "kanal/zweiTabs.js",
  "concept:v2_zwilling_graphe_1219": "ansicht/zwilling/schalter.js",
  "concept:v2_zwilling_reel_1219": "ansicht/zwilling/schalter.js",
  "zwilling:chat_ereignis_1219": "kanal/chatEreignis.js",
  "concept:v2_ziel_haus_1219": "ansicht/haus/hausSchalter.js",   // I145c : posée avec c2-int-ziel-haus-1219-tete
  "concept:v2_banc_croise_1219": "",   // I145b : fiche arrivée dans la tête 0f3c864504 (27a623fbb8)
  "concept:v2_audit_10_4_suite_1219": "audit104/suite.js",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "concept:v2_audit54_1219": "modell/audit54Tor.js",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "concept:v2_auftrag_ein_fakt_1219": "propagation/geldAuftrag.js",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "concept:v2_ecran_zeit_schnitt_1219": "ansicht/zeit/V2ZeitBand.jsx",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "concept:v2_neuberechnen_1219": "",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "concept:v2_pilot_p3_1219": "pilot/p3Messung.js",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "concept:v2_ressource_rueckkehr_1219": "ressourcen/rueckkehr.js",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "concept:v2_zugang_c1_1219": "ansicht/zugangc1/schalter.js",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "fix:ereignis_frist_vorwaerts_1219": "sql:supabase/migrations/20261218595600_zwilling_ereignis_frist_vorwaerts.sql",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "fix:v2_nutzen_bilanz_1219": "ansicht/nutzen/schalter.js",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "fix:v2_zyklus_traeger_1219": "propagation/zyklus.js",   // I145b : clé c2 de la tête (règle C2_FICHE)
  "perf:huelle_ohne_pont_1219": "",   // K-OUBLIS-D n°138 (I104b C2-LANGSAM-GETEILT) : fiche c2 arrivée avec sa branche ; interrupteur de BUILD, lecteur hors v2
  "fix:datum_anzeige_1219": "ansicht/datumAnzeige.js",   // I146c : V2Tafel « Stand », PilotBranche « Gemessen an » en TT.MM.JJJJ
  "fix:sicht_reel_leser_1219": "ansicht/zwilling/reel.js",   // I160b : clé c2 neuve (cfd55347d0, renvoi C1 P-61), fiche fix-sicht-reel-leser-1219.md
  "ma:sicht_nur_ich_1219": "../maHeute/nurIch1219.js",   // I154d : clé c2 de la tête (I156, COMPTE2, fiche ma-sicht-nur-ich-1219.md) ; lecteur HORS v2
  "fix:v2_sans_kopie_1219": "ansicht/ohnekopie/schalter.js",   // I159 (C2-SANS-KOPIE) : clé c2, fiche c2
  "fix:pilot_kopie_wort_1219": "ansicht/pilot/kopieWort.js",   // I148i : clé c2 neuve, fiche fix-pilot-kopie-wort-1219.md
  "concept:v2_rechnungen_echt_1219": "ansicht/rechnungen/rechnungenEcht.js",   // I161 (R25) : lecteur réel des factures
  "fix:assistent_ma_abwesend_1219": "../../lib/assistent/wissen/gruppe-betrieb.js",   // I150e/01 (besoin compte 2, d95023367a) : clé c2, fiche c2 ; lecteur HORS v2 (assistant)
  "concept:v2_fristen_echt_1219": "ansicht/fristen/fristenEcht.js",   // I150i (C2-FRISTEN-STADT) : Fristen réelles (zwilling_fakten.frist), fiche c2
  "fix:v2_ueberwachung_datum_1219": "ansicht/ueberwachung/schalter.js",   // I163d : dates TT.MM.JJJJ de la surveillance ; lecteur strict schalterAn(…) === true
  "fix:v2_daumen_ziel_1219": "ansicht/daumen/schalter.js",   // I154p : cibles ≥ 2.75rem au téléphone (V2Stil, patch C1 besoins/I154p) ; lecteur strict === true
  "fix:v2_fahrer_echt_1219": "anschluss/fahrerEchtSchalter1219.js",   // I160e R09 (RACCORD) : le conducteur quitte le groupe ; lecteur strict schalterAn(…) === true
  "concept:v2_prognose_echt_1219": "ansicht/prognose134/prognoseEcht.js",   // I166b (§13.4) : lecteur réel n3_prognose_ist, clé c2, fiche c2
  "fix:v2_constats_repli_1219": "repli/schalter.js",   // I164 (C2-CONSTATS-REPLI) : clé c2, fiche fix-v2-constats-repli-1219.md
  "concept:v2_tausch_echt_1219": "ansicht/tausch/tauschEcht.js",   // I161d (R57) : lecteur réel des échanges acceptés (via I161e e810b64385)
  "concept:v2_rechnungen_bezahlt_echt_1219": "ansicht/rechnungen/rechnungenEcht.js",   // I158g (R25) : 2e source, bezahltAm des factures
  "concept:v2_exposition_echt_1219": "ansicht/exposition/expositionEcht.js",   // I158g (R44) : exposition unique sur la semaine réelle
  "concept:v2_fahrzeug_weg_echt_1219": "gedaechtnis/lesen/repli22/fahrzeugWegEcht.js",   // I166 (C2-REPLI-22) : R15, clé c2, fiche c2
  "concept:v2_einheit_doppelt_echt_1219": "gedaechtnis/lesen/repli22/einheitDoppeltEcht.js",   // I166 : R16
  "concept:v2_teil_dossier_echt_1219": "gedaechtnis/lesen/repli22/teilDossierEcht.js",   // I166 : R17
  "concept:v2_server_uhr_echt_1219": "gedaechtnis/lesen/repli22/serverUhrEcht.js",   // I166 : R35
  "fix:v2_inverse_sicht_1219": "ansicht/inverse/reelSchalter.js",   // I150k (C2-VSK) : « Ziel suchen » seulement avec le droit plan, clé c2, fiche c2
  "fix:v2_tafel_quellen_frische_1219": "ansicht/tafel/schalter.js",   // I148l (constat VSK 2) : puces « Quellen » à l'âge de leur source ; lecteur strict schalterAn(…) === true, fiche c2
  "fix:v2_mz_rechte_ungelesen_1219": "ansicht/mzRechte/rechteUngelesen.js",   // I161f + I161g réunis (sans l'historique d'I161f) : MZ et « Heute zuerst » droits non lus, en-tête MZ (patchs C1 besoins/I161g)
  "fix:v2_aufenthalt_grenze_1219": "ressourcen/aufenthalt1219/schalter.js",   // I166e H2/R07 : limite du séjour hors semaine lue ; lecteur strict schalterAn(…) === true ; chemin réel par patch C1 besoins/I166e/aufenthalt/01
  "fix:v2_bestaetigt_ungelesen_1219": "ansicht/quote/quoteEcht.js",   // I161b : la Lage ne dit plus 100 % bestätigt sans porte de confirmation lue
  "fix:v2_vergleich_nicht_gelesen_1219": "vergleichng/schalter.js",   // I164c : clé c2 neuve, fiche fix-v2-vergleich-nicht-gelesen-1219.md
  "fix:v2_zwilling_echt_zugang_1219": "ansicht/zwilling/echtZugang.jsx",   // I167b (C2-ZWILLING-ECHT-ZUGANG) : Büro/Strategie réels avec echte_daten AN, fiche c2
  "concept:v2_wochen_ordnung_1219": "personal/lesen/wocheLesen.js",   // I154g : semaines lues par leur lundi (besoin I161)
  "concept:v2_fg_echt_1219": "ansicht/fahrgemeinschaft/fgEcht.js",   // I167c (R58) : lecteur réel state:fahrgemeinschaft_vorschlaege, clé c2, fiche c2
  "concept:v2_lektion_revision_1219": "gedaechtnis/lektionSchalter.js",   // I155c A13-CLE : clé neuve (libellé lektion_revision)
};
const CLES = Object.keys(LECTEUR);
// I145b · RÈGLE ÉCRITE (aucune exemption au cas par cas) : une fiche docs/schalter/*-1219.md est une fiche c2 si le commit qui l'a
// AJOUTÉE (git log --diff-filter=A) est d'auteur COMPTE2, ou si son titre dit « compte 2 » ET la fiche porte la mention c2 ③
// « Lohn/Projekte : manuell, auf Wunsch des Chefs ». Toute autre fiche *-1219 est au compte 1 et sort de l'inventaire c2.
const MENTION = /Lohn\/Projekte\s*:?\s*manuell,?\s*auf Wunsch des Chefs/;
// UN seul `git log` pour toutes les fiches (un appel par fiche dépassait le délai du banc) : pour chaque fiche, le PREMIER
// commit qui l'a ajoutée (le plus ancien, comme `git log --diff-filter=A -- <fiche> | tail -1`).
// I154d (bancs froids) : à froid (conteneur redémarré, pack de 5,4 Gio pas encore en mémoire), parcourir les ~34 000 commits de
// l'histoire pour docs/schalter entier dépassait le délai (40 s). Une fiche *-1219.md ne peut être ajoutée qu'à partir de
// la mi-décembre (la plus ancienne : 18.12.2026 21:35) : le parcours est borné à --since=2026-12-15 et aux seules fiches
// *-1219.md (~2 700 commits ; même résultat, 88 fiches, mesuré le 19.12). Garde-fou : le test « chaque fiche *-1219.md a son
// commit d'ajout » rougit si la borne en manquait une.
const DEPUIS = "2026-12-15";
let AJOUT = null;
function ajoutVon(n) {
  if (!AJOUT) {
    AJOUT = new Map(); let kopf = null;
    const out = execFileSync("git", ["log", `--since=${DEPUIS}`, "--diff-filter=A", "--name-only", "--format=@@%an%x09%s", "--", ":(glob)docs/schalter/*-1219.md"], { cwd: W, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
    for (const z of out.split("\n")) { if (z.startsWith("@@")) kopf = z.slice(2); else if (z.startsWith("docs/schalter/") && kopf !== null) AJOUT.set(z.slice("docs/schalter/".length), kopf); }
  }
  return AJOUT.get(n) || "";
}
const C2_CACHE = new Map();
function c2Fiche(n) {
  if (/^lohn/i.test(n)) return false;   // paie : une fiche lohn-* n'est jamais ouverte (et n'est jamais une clé c2)
  if (C2_CACHE.has(n)) return C2_CACHE.get(n);
  const [autor, titel = ""] = ajoutVon(n).split("\t");
  const ja = autor === "COMPTE2" || (/compte 2/i.test(titel) && MENTION.test(readFileSync(resolve(W, "docs/schalter", n), "utf8")));
  C2_CACHE.set(n, ja); return ja;
}
// Clés c2 dont le LOT n'est pas encore dans la tête : hors liste, ni fiche ni lecteur exigés ; le banc rougit dès que la fiche
// ou un lecteur « an » arrive (alors : les remettre dans LECTEUR).
const ATTEND = {
  "concept:v2_zugang_1219": "attend zugang (ansicht/zugang.js) ; la tête porte ZUGANG-C1 sous concept:v2_zugang_c1_1219",
};
const OHNE_LECTEUR = { "concept:v2_ziel_rahmen_1219": "ziel/rahmen.js lu seulement par inverse/reelWelt.js et reelSchalter.js, sous concept:v2_inverse_reel_1219",
  "concept:v2_banc_croise_1219": "aucun fichier de l'app n'importe ziel/weltBruecke.js ni szenario/kreuzRichter.js ; regeln.fahrerRegel n'est posé nulle part (fiche, ch. AUS)",
  "perf:huelle_ohne_pont_1219": "interrupteur de BUILD : lu seulement par scripts/lib/chunk-plan.mjs (VITE_PERF_HUELLE_OHNE_PONT_1219 === \"an\"), aucun fichier de src/modules/v2 ne le lit",
  "concept:v2_neuberechnen_1219": "zeit/neuBewertung168.js : lecteur posé par neuberechnenEinrichten, posé par anschluss/echt.js à son chargement (raccord C1 n° 19, c3/raccords-c1-1219) ; neuberechnenAn = anLeser() === true, sinon false" };

// Les signaux des clés c2 : type → clé qui le garde dans signalPlan.js, clé c2 qui le porte, et ses lignes BESOIN (PRETS.md, bus
// reprise/plan-1217 @ lu le 19.12 ; patchs de reprise/c2-besoins-1219 @ 6416bc0060, docs/plan-1217/compte2/besoins/BESOINS.md).
const SIGNALE_C2 = {
  lektion_revision: { garde: "concept:v2_signal_eintraege_1219", porteur: "concept:v2_gedaechtnis_1216", besoin: ["PRETS l.9 C2-LERNEN", "PRETS l.31 C2-SIGNALE", "PRETS l.119 C2-BESOINS patch 01"] },
  v2_falsch_bereit: { garde: "concept:v2_signal_eintraege_1219", porteur: "concept:v2_messen_1219", besoin: ["PRETS l.11 C2-NUTZEN", "PRETS l.31 C2-SIGNALE", "PRETS l.119 C2-BESOINS patch 01"] },
  v2_nachweis_neu_pruefen: { garde: "concept:v2_signal_eintraege_1219", porteur: "concept:v2_ressourcen_1219", besoin: ["PRETS l.18/22 C2-RESSOURCES", "PRETS l.31 C2-SIGNALE", "PRETS l.119 C2-BESOINS patch 01"] },
  team_posten_ohne_loesung: { garde: "concept:v2_signal_eintraege_1219", porteur: "concept:v2_equipe_1219", besoin: ["PRETS l.24 C2-EQUIPE", "PRETS l.31 C2-SIGNALE", "PRETS l.119 C2-BESOINS patch 01"] },
  v2_pilot_anhalten: { garde: "concept:v2_pilot_1219", porteur: "concept:v2_pilot_1219", besoin: ["PRETS l.25 C2-PILOT", "PRETS l.119 C2-BESOINS patch 03"] },
  v2_vergleich_abweichung: { garde: "concept:v2_vergleich_1219", porteur: "concept:v2_vergleich_1219", besoin: ["PRETS l.42 C2-VERGLEICH", "PRETS l.119 C2-BESOINS patch 04"] },
  rechnung_offen: { garde: "concept:v2_events_factures_1219", porteur: "concept:v2_events_factures_1219", besoin: ["PRETS l.50 C2-EVENTS-FACTURES", "PRETS l.119 C2-BESOINS patch 05"] },
  auftrag_geaendert: { garde: "concept:v2_events_factures_1219", porteur: "concept:v2_events_factures_1219", besoin: ["PRETS l.50 C2-EVENTS-FACTURES", "PRETS l.119 C2-BESOINS patch 06"] },
  chat_problem: { garde: "zwilling:chat_ereignis_1219", porteur: "zwilling:chat_ereignis_1219", besoin: ["PRETS l.65 C2-CHAT-EREIGNIS", "PRETS l.119 C2-BESOINS patch 07"] },
  stammdaten_unvollstaendig: { garde: "concept:v2_stammqualitaet_1219", porteur: "concept:v2_stammqualitaet_1219", besoin: ["PRETS l.60 C2-STAMMDATEN-QUALITAET", "PRETS l.119 C2-BESOINS patch 08"] },
  quelle_veraltet: { garde: "concept:v2_maxalter_1219", porteur: "concept:v2_maxalter_1219", besoin: ["PRETS l.56 C2-MAXALTER", "PRETS l.119 C2-BESOINS patch 09"] },
};

const fiche = (k) => `docs/schalter/${k.replace(":", "-").replace(/_/g, "-")}.md`;
const RAPPORT = "docs/plan-1217/audit/SIGNALPLAN-CLES.md";
const alle = (d) => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? (n === "node_modules" || n === "__tests__" ? [] : alle(f)) : /\.(m?jsx?)$/.test(n) ? [f] : []; });
const QUELLEN = alle(resolve(W, MOD, "v2"));

describe("§2bis · inventaire fermé des clés c2", () => {
  it("chaque fiche *-1219.md de docs/schalter a son commit d'ajout (la borne --since n'en manque aucune)", () => {
    const ohne = readdirSync(resolve(W, "docs/schalter")).filter((n) => /-1219\.md$/.test(n) && !ajoutVon(n));
    expect(ohne).toEqual([]);
  });
  it("63 clés ; chaque fiche c2 de docs/schalter (*-1219.md, règle C2_FICHE) est une clé de la liste, et réciproquement", () => {
    expect(CLES.length).toBe(92);   // K-OUBLIS-D n°138 : + perf:huelle_ohne_pont_1219 ; I155c : + concept:v2_lektion_revision_1219 ;   // I160b : + fix:sicht_reel_leser_1219 (cfd55347d0) ; I161 : + fix:v2_sans_kopie_1219, concept:v2_rechnungen_echt_1219 ; I150e/01 : + fix:assistent_ma_abwesend_1219 ; I150i : + concept:v2_fristen_echt_1219 ; I163d (RACCORD) : + fix:v2_ueberwachung_datum_1219 ; I160e R09 (RACCORD) : + fix:v2_fahrer_echt_1219
    const fichen = readdirSync(resolve(W, "docs/schalter")).filter((n) => /-1219\.md$/.test(n) && c2Fiche(n)).sort();
    expect(CLES.map((k) => fiche(k).slice("docs/schalter/".length)).sort()).toEqual(fichen);
  });
  it("aucune clé *_1219 lue dans src/modules/v2 hors de la liste", () => {
    const vu = new Set();
    for (const f of QUELLEN) for (const m of readFileSync(f, "utf8").matchAll(/["'`]((?:concept|zwilling|fix):[a-z0-9_]+_1219)["'`]/g)) vu.add(m[1]);
    // une clé lue est c2 si sa fiche est c2 (règle) ou si elle n'a pas de fiche du tout ; les clés ATTEND n'y sont pas permises
    const c2 = (k) => !existsSync(resolve(W, fiche(k))) || c2Fiche(fiche(k).slice("docs/schalter/".length));
    expect([...vu].filter((k) => c2(k) && !CLES.includes(k) && !ATTEND[k])).toEqual([]);
  });
  it("clés en attente de leur lot : ni fiche, ni lecteur « an » dans src/modules/v2", () => {
    for (const [k, warum] of Object.entries(ATTEND)) {
      expect(warum).toMatch(/^attend /);
      expect(existsSync(resolve(W, fiche(k))), k).toBe(false);
      for (const f of QUELLEN) expect(readFileSync(f, "utf8"), `${k} : ${f}`).not.toMatch(new RegExp(`schalterAn\\(\\s*["']${k}|\\[\\s*["']${k}["']\\s*\\]\\s*===\\s*"an"`));
    }
  });
});

describe("§2bis ① · défaut AUS prouvé dans le lecteur", () => {
  for (const k of CLES) {
    it(k, () => {
      if (!LECTEUR[k]) {
        expect(OHNE_LECTEUR[k]).toBeTruthy();
        const lecteurs = QUELLEN.filter((f) => readFileSync(f, "utf8").includes(`"${k}"`) && !/pilot\/plan\.js$/.test(f));
        // seule la déclaration de la constante, aucune lecture « an »
        for (const f of lecteurs) expect(readFileSync(f, "utf8")).not.toMatch(new RegExp(`\\[\\s*["']${k}["']\\s*\\]|schalterAn\\(\\s*["']${k}`));
        return;
      }
      if (LECTEUR[k].startsWith("sql:")) {   // lecteur serveur (migration) : read_from ->> 'clé' comparé à 'an'
        const sql = lies(LECTEUR[k].slice(4));
        expect(sql).toMatch(new RegExp(`->>\\s*'${k}'[^;]*=\\s*'an'`));
        expect(sql).not.toMatch(/<>\s*'aus'|!=\s*'aus'/);
        return;
      }
      const src = lies(`${MOD}/v2/${LECTEUR[k]}`);
      expect(src).toContain(`"${k}"`);
      // lecture stricte : === "an", schalterAn(…), ou la carte injectée dont le défaut est schalterAn, comparée à === true
      expect(src).toMatch(/===\s*"an"|schalterAn\(|=\s*schalterAn\)[^\n]*===\s*true/);
      expect(src).not.toMatch(/!==?\s*"aus"|\?\?\s*"an"|\|\|\s*"an"/);
    });
  }
});

describe("§2bis ② ③ ④ · fiche complète, mention Lohn/Projekte, index", () => {
  const index = JSON.parse(lies(`${MOD}/zwillingRegler/leitstand/fichenIndex.json`)).keys;
  for (const k of CLES) {
    it(k, () => {
      expect(existsSync(resolve(W, fiche(k)))).toBe(true);
      const t = lies(fiche(k));
      const name = fiche(k).split("/").pop();
      expect(ficheMaengel(t, name)).toEqual([]);
      // clé OFF voulue (décision du Chef, liste fermée GEWOLLT_AUS) : « aus (Entscheidung Chef) » ; toute autre : « an »
      expect(t).toMatch(GEWOLLT_AUS.includes(name) ? /Empfehlung: aus \(Entscheidung Chef\)/ : /Empfehlung: an/);
      expect(t).toMatch(/Lohn\/Projekte\s*:?\s*manuell,?\s*auf Wunsch des Chefs/);
      expect(index[k]).toBe(true);
    });
  }
});

describe("§2bis ⑤ · signaux des clés c2 face à signalPlan.js (compte 1, lu seulement)", () => {
  const PLAN = new Map(SIGNALE.map((s) => [s.typ, s]));
  const rapport = existsSync(resolve(W, RAPPORT)) ? lies(RAPPORT) : "";

  it("la liste des signaux c2 est fermée : entrées de signalEintraege.js et SIGNAL_ANHALTEN y sont toutes", () => {
    for (const e of V2_SIGNAL_EINTRAEGE) expect(SIGNALE_C2[e.typ]?.garde).toBe("concept:v2_signal_eintraege_1219");
    expect(SIGNALE_C2[SIGNAL_ANHALTEN.typ]).toBeTruthy();
    // tout fichier v2 qui définit un objet signal (kanal sofort/digest/still) ne définit que des types connus
    // anschluss/signale.js est au compte 1 (déjà sur pose-l @ 6a43136fc0) : `typ` y est un id d'ÉVÉNEMENT, pas un signal.
    for (const f of QUELLEN.filter((x) => !x.endsWith("/v2/anschluss/signale.js"))) {
      const t = readFileSync(f, "utf8");
      if (!/kanal:\s*"(sofort|digest|still)"|"(sofort|digest|still)",/.test(t)) continue;
      for (const m of t.matchAll(/(?:typ:\s*|E\()"([a-z0-9_]+)"/g)) expect([m[1], SIGNALE_C2[m[1]] ? "connu" : "inconnu"]).toEqual([m[1], "connu"]);
    }
  });

  for (const [typ, s] of Object.entries(SIGNALE_C2)) {
    it(`${typ} (${s.porteur})`, () => {
      expect(CLES.includes(s.garde) || s.garde.endsWith("_1216")).toBe(true);
      const p = PLAN.get(typ);
      if (p) {
        expect(p.schalter).toBe(s.garde);
        expect(p.an).not.toContain("lohn");
      } else {
        // relais absent : sa ligne BESOIN COMPTE 1 existe et le rapport la cite
        expect(s.besoin.length).toBeGreaterThan(0);
        const zeile = rapport.split("\n").find((l) => l.includes(`\`${typ}\``) && l.includes("BESOIN COMPTE 1"));
        expect(zeile, `rapport : ligne BESOIN COMPTE 1 pour ${typ}`).toBeTruthy();
        for (const b of s.besoin) expect(zeile).toContain(b.split(" ")[1]);
      }
    });
  }
});
