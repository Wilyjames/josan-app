// ============================================================
//  TAGESBERICHT · « TAGESBERICHTE · TEAM » (lot A7, Stufe A, 24.11.2026).
//  L'espace de la Geschäftsführung (vue "tagesberichte_team", leitung) :
//  une période commune (Jahr / Monat / KW, flèches et « Heute ») et quatre onglets :
//    · Cockpit  — <TeamCockpit von bis onPersonOeffnen onMonatOeffnen/> (A6) ;
//    · Kalender — <TeamKalender/> (ici) : une ligne par personne, un jour par colonne ;
//    · Lesen    — <PersonLeser/> (ici) → <MeinTagesbericht nurLesen/> (A5) ;
//    · Stamm    — <StammEditor/> (A8), puis <HinweisAngaben/> (A+2b : la GF remplit les Angaben du Datenschutzhinweis,
//                 Art. 13 — sous la seule clé tagesbericht:modul, AVANT l'allumage de tagesbericht:datenschutz) ;
//    · Stand    — <ErfassungsStand/> (A12, lot 5), SEULEMENT sous la clé tagesbericht:erinnerung = "an" ;
//    · Aufträge — <AuftraegeLeitung/> (G1), SEULEMENT sous la clé tagesbericht:auftrag = "an" (clé AUS : les
//      listes d'onglets d'hier, les mêmes objets) ; avant « Vorschläge » ;
//    · Vorschläge — <LernVorschlaege/> (G3, Lernen), SEULEMENT sous la clé tagesbericht:lernen = "an" (en dernier).
//  Ouvrir une personne (cockpit, calendrier) bascule sur Lesen, à la
//  bonne date. Les noms viennent de la liste des comptes existante
//  (dispoKontenLesen, lecture seule) ; à défaut, de l'adresse.
//  Cet écran n'écrit rien : seules les RPC de lecture passent par les hooks.
//  EN-TÊTE (ordre du propriétaire relayé par M3, 24.11) : PAS de gros en-tête
//  propre. Comme les autres modules (UnterkunftBereich, gemeinsam/enteteModell.js,
//  docs/schalter/ui-entete-alle-1123.md), l'écran ANNONCE ses quatre onglets à la
//  bande du Ressort (useModulBandMelden("tagesberichte_team", …)) ; la bande les
//  porte en pastilles quand enteteVueAn(vue) est vrai. Sinon (repli) : une ligne de
//  titre discrète et la rangée d'onglets de l'écran.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js";
import { MONATE, berlinTagPlus, heuteIso, isoWeek } from "../../../lib/dates.js";
import { nameAusEmail, nameSauber } from "../../../lib/roles.js";
import { dispoKontenLesen } from "../../dispoteam/kontenLeser.js";
import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";
import { LEITSATZ } from "../konstanten.js";
import { useTeam } from "../hooks.js";
import { tagesberichtAblaufAn, tagesberichtAuftragAn, tagesberichtErinnerungAn, tagesberichtLernenAn } from "../schalter.js";
import TeamCockpit from "./TeamCockpit.jsx";
import StammEditor from "./StammEditor.jsx";
import TeamKalender from "./TeamKalender.jsx";
import PersonLeser from "./PersonLeser.jsx";
import ErfassungsStand from "./ErfassungsStand.jsx";
import AuftraegeLeitung from "./AuftraegeLeitung.jsx";
import LernVorschlaege from "./LernVorschlaege.jsx";
// D3 · l'onglet « Vertretung » (Vertretungsplan), SEULEMENT sous la clé tagesbericht:vertretung
import Vertretungsplan from "./Vertretungsplan.jsx";
import { tagesberichtVertretungAn } from "../schalter.js";
import OffenePunkte from "./OffenePunkte.jsx";   // B · Dialog, seulement sous la clé tagesbericht:dialog
import { tagesberichtDialogAn } from "../schalter.js";
// E3 (25.11.2026) : l'onglet « Ziele », SEULEMENT sous la clé tagesbericht:ziele (AUS : les onglets d'hier, mêmes objets).
import { tagesberichtZieleAn } from "../schalter.js";
import ZieleTeam from "./ZieleTeam.jsx";
import { faul } from "../../../components/FaulerBildschirm.jsx"; import { useNetzReiter } from "../../zwillingRegler/q6/netzReiter.js"; import { ablaufReiterNeu } from "../../zwillingRegler/ablaeufeNeu/schalter.js";   /* HF-TEXTE Abläufe neu (14.12) : « Entscheidungen & Abläufe » (AUS : l'objet d'hier) */   // Z1 · Q6 l.166 (13.12)
import { nachPlanspielAn } from "../../zwillingNeu/ablaeufe/schalter.js"; import AblaufTafel from "./AblaufTafel.jsx"; const AblaeufeNachPlanspiel = faul(() => import("../../zwillingNeu/ablaeufe/AblaeufeHost.jsx")); /* Z4 (23.12), clé zwilling:nach_planspiel_1223 */ const AblaufVerwaltung = faul(() => import("./AblaufVerwaltung.jsx")); export const ablaufVorladen = () => AblaufVerwaltung.vorladen(); const ablaufVorlauf = () => { ablaufVorladen().catch(() => {}); };   // échec : le clic passe par faul (Grenze, rechargement)   // Z1 Q11 (13.12) : l'onglet « Abläufe » (clé tagesbericht:ablauf, jamais la première vue : Cockpit) dans SON morceau — plus de la moitié du Tagesbericht (réseau, régleur, simulations) ; chargé au premier clic sur l'onglet, aucun préchargement ; même écran une fois chargé ; `ablaufVorladen` : survol/focus de l'onglet (intention, jamais au démarrage) et bancs de rendu synchrone
// E4 (25.11.2026) : les Zielgespräche sous l'onglet « Ziele », SEULEMENT sous la clé tagesbericht:zielgespraech.
import { tagesberichtZielgespraechAn } from "../schalter.js";
import ZielgespraecheTeam from "./ZielgespraecheTeam.jsx";
import HinweisAngaben from "./HinweisAngaben.jsx";
// DESIGN TB.2 (décision n° 4) : sous tagesbericht:design SEULEMENT, l'ordre des onglets et le nom « Lernen ».
import { tagesberichtDesignAn, tagesberichtUebergabeAn } from "../schalter.js";
import { UebergabeLeitung } from "./UebergabeNotiz.jsx";
// Lot « Schrift » (26.11.2026) : police et taille du lecteur, sous tagesbericht:design seulement.
import SchriftWahl, { useSchrift } from "./SchriftWahl.jsx";
// D5 (Fristen) : « Fristen der Woche » (par fonction, jamais par personne) sous le Cockpit, SEULEMENT sous tagesbericht:fristen.
import { tagesberichtFristenAn } from "../schalter.js";
import { FristenWoche } from "./Fristen.jsx";
const fristenAn = () => { try { return tagesberichtFristenAn() === true; } catch { return false; } };
// C1-d (Signale) : « Signale » au Stamm et « Signale je Funktion » au Cockpit, SEULEMENT sous tagesbericht:signale.
// D1 (audit TB.2 n° 1) : la tuile « Ungedeckte Funktionen » au Cockpit, SEULEMENT sous tagesbericht:ungedeckt (+ vertretung, design).
//  L'une et l'autre AUS : les expressions d'hier, mot pour mot (même emplacement d'enfant, mêmes octets, mêmes useId).
import { tagesberichtSignaleAn, tagesberichtUngedecktKachelAn } from "../schalter.js";
// HOTFIX 05.12 « Digitaler Zwilling » (clé ui:ressort_zwilling_1205) : le nom du ressort, sa phrase, l'ordre et les libellés
//  de ses onglets. Keys, segments d'URL, conditions des onglets et droits ne changent pas. AUS : les listes REÇUES, les mêmes
//  objets, et les chaînes d'hier.
import { ressortZwillingAn, ZWILLING_TITEL, ZWILLING_SATZ } from "../schalter.js";
const zwillingAn = () => { try { return ressortZwillingAn() === true; } catch { return false; } };
import { SignaleKachel, SignaleReferenz } from "./Signale.jsx";
import UngedecktKachel from "./UngedecktKachel.jsx";
const signaleAn = () => { try { return tagesberichtSignaleAn() === true; } catch { return false; } };
const ungedecktAn = () => { try { return tagesberichtUngedecktKachelAn() === true; } catch { return false; } };
// DESIGN TB.2 n° 12 (M9) : « Nur lesen » par onglet pour l'Administration — la règle du serveur (darf_schliessen).
import { AdminLeseQuelle, NurLesenMarke } from "./NurLesen.jsx";
/** Les onglets où l'Administration n'écrit rien (Cockpit : fermer les points ; Lesen : la Rückmeldung). Le Stamm n'y
 *  est PAS : le serveur (tagesbericht_stamm_schreiben, tagesbericht_konto() = 'leitung') l'ouvre aussi à l'Admin. */
const NUR_LESEN_REITER = Object.freeze(["cockpit", "lesen"]);
// M9 point 6 : sous tagesbericht:design, profiles.name (RPC tagesbericht_konten_namen, leitung) avant le nom tiré de l'adresse.
import { kontenNamenLesen, namenMitProfil } from "../kontenNamen.js";
// M8 heute (HOTFIX 27.11) : la carte « Heute » en tête du Cockpit et « Weiter » dans Lesen, sous tagesbericht:design SEULEMENT.
import HeuteKarte, { heuteListe, ersterUngelesen, naechsterNach } from "./HeuteKarte.jsx";
// Z1 HOTFIX 4 (13.12) : « Digitaler Zwilling » ULTRA PREMIUM, clé zwilling:digzw_premium_1213 (AUS : l'écran d'hier, aucun nœud ni requête de plus)
import { digzwPremiumAn } from "../../zwillingRegler/premium/schalter.js";
import { ZwRuhig } from "../../zwillingRegler/premium/Lage.jsx";
import UebersichtLage, { LageAus, StammLage } from "./DigZwLage.jsx";   import { V2Modi } from "../../v2/ansicht/zwilling/V2Zwilling.jsx"; import { WocheLesen } from "../ruhigeSignale1223.jsx";   /* LOT D-2 (fenêtre P) : concept:v2_ecran_modi_1218 — AUS : rien */
import { useCockpitBefund } from "../digzwBefund.js";
import { DIGZW_CSS } from "../digzwStil.js";
import { HEUTE_UNTERWEGS /* keinFalschesGruen */, kalenderLage, berichteLage, standLage, auftraegeLage, vertretungLage, zieleLage, lernenLage, ablaufLage } from "../digzwLage.js";
import { cockpitDaten } from "./TeamCockpit.jsx";
import { breitAttr, breitStil } from "../bueroBreite.jsx"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js";   // M3 hotfix 08.12 : toute la largeur sous zwilling:mein_fokus_1208 (AUS : {} / null)
/** n° 12 : la bande dit « Nur lesen » sous le titre des onglets où l'Admin n'écrit rien (copie gelée, la même à chaque
 *  rendu) ; sinon la liste REÇUE, le même objet. */
const MIT_NUR_LESEN = new WeakMap();
function mitNurLesen(liste, an) {
  if (!an) return liste;
  if (!MIT_NUR_LESEN.has(liste)) MIT_NUR_LESEN.set(liste, Object.freeze(liste.map((x) => (NUR_LESEN_REITER.includes(x.id)
    ? Object.freeze({ ...x, unter: ["Nur lesen", x.unter].filter(Boolean).join(" · ") }) : x))));
  return MIT_NUR_LESEN.get(liste);
}

const REITER = Object.freeze([
  { key: "cockpit", label: "Cockpit" },
  { key: "kalender", label: "Kalender" },
  { key: "lesen", label: "Lesen" },
  { key: "stamm", label: "Stamm" },
]);
/** La vue du shell (contrat §5, A3/A10). */
export const TB_TEAM_VIEW = "tagesberichte_team";
/** Les onglets au format des Bereiche de la bande (un onglet = un Bereich = un seg). */
const TB_BEREICHE = Object.freeze([
  { id: "cockpit", icon: "cockpit", titel: "Cockpit", unter: "Quoten, Stunden und offene Tage des Teams.", segs: ["cockpit"] },
  { id: "kalender", icon: "plan", titel: "Kalender", unter: "Eine Zeile je Person, ein Feld je Tag.", segs: ["kalender"] },
  { id: "lesen", icon: "doc", titel: "Lesen", unter: "Den Tagesbericht einer Person lesen.", segs: ["lesen"] },
  { id: "stamm", icon: "einstellungen", titel: "Stamm", unter: "Funktionen, Themen und Zuordnungen.", segs: ["stamm"] },
]);
// Lot 5 (A12) : l'onglet « Stand » — SEULEMENT sous read_from["tagesbericht:erinnerung"] = "an".
//  Clé AUS : REITER et TB_BEREICHE d'hier, les mêmes objets, rien d'ajouté.
const REITER_MIT_STAND = Object.freeze([...REITER, { key: "stand", label: "Stand" }]);
const TB_BEREICHE_MIT_STAND = Object.freeze([...TB_BEREICHE,
  { id: "stand", icon: "doc", titel: "Stand", unter: "Wer ist mit dem Tagesbericht nicht auf dem Laufenden?", segs: ["stand"] }]);
const erinnerungAn = () => { try { return tagesberichtErinnerungAn() === true; } catch { return false; } };
// G3 (Lernen) : l'onglet « Vorschläge » — SEULEMENT sous read_from["tagesbericht:lernen"] = "an", après tous les autres.
//  Clé AUS : les listes d'hier (avec ou sans Stand), les MÊMES objets, rien d'ajouté.
const LERNEN_REITER = Object.freeze({ key: "vorschlaege", label: "Vorschläge" });
const LERNEN_BEREICH = Object.freeze({ id: "vorschlaege", icon: "doc", titel: "Vorschläge", unter: "Wiederkehrende Texte als feste Aufgaben übernehmen.", segs: ["vorschlaege"] });
const REITER_MIT_LERNEN = Object.freeze([...REITER, LERNEN_REITER]);
const REITER_MIT_STAND_LERNEN = Object.freeze([...REITER_MIT_STAND, LERNEN_REITER]);
const TB_BEREICHE_MIT_LERNEN = Object.freeze([...TB_BEREICHE, LERNEN_BEREICH]);
const TB_BEREICHE_MIT_STAND_LERNEN = Object.freeze([...TB_BEREICHE_MIT_STAND, LERNEN_BEREICH]);
const lernenAn = () => { try { return tagesberichtLernenAn() === true; } catch { return false; } };
// D3 : l'onglet « Vertretung » s'ajoute EN DERNIER sous read_from["tagesbericht:vertretung"] = "an".
//  Clé AUS : les listes d'hier, LES MÊMES objets (celles de G3 et du Stand, sans rien d'ajouté).
const VERTRETUNG_REITER = Object.freeze({ key: "vertretung", label: "Vertretung" });
const VERTRETUNG_BEREICH = Object.freeze({ id: "vertretung", icon: "plan", titel: "Vertretung", unter: "Wer welche Funktion an welchem Tag trägt.", segs: ["vertretung"] });
const vertretungAn = () => { try { return tagesberichtVertretungAn() === true; } catch { return false; } };
// B · Dialog : la tuile « Braucht GF » et « Offene Punkte » au-dessus du cockpit, SEULEMENT sous tagesbericht:dialog.
const dialogAn = () => { try { return tagesberichtDialogAn() === true; } catch { return false; } };
// E3 : l'onglet « Ziele » s'ajoute EN DERNIER, sous sa clé ; AUS = rien d'ajouté (mêmes objets qu'hier).
const ZIELE_REITER = Object.freeze({ key: "ziele", label: "Ziele" });
const ZIELE_BEREICH = Object.freeze({ id: "ziele", icon: "chart", titel: "Ziele", unter: "Funktionsziele, Entwicklungsziele.", segs: ["ziele"] });
const REITER_MIT_ZIELE = Object.freeze([...REITER, ZIELE_REITER]);
const REITER_MIT_STAND_ZIELE = Object.freeze([...REITER_MIT_STAND, ZIELE_REITER]);
const TB_BEREICHE_MIT_ZIELE = Object.freeze([...TB_BEREICHE, ZIELE_BEREICH]);
const TB_BEREICHE_MIT_STAND_ZIELE = Object.freeze([...TB_BEREICHE_MIT_STAND, ZIELE_BEREICH]);
const zieleAn = () => { try { return tagesberichtZieleAn() === true; } catch { return false; } };
// G1 : l'onglet « Aufträge » — SEULEMENT sous read_from["tagesbericht:auftrag"] = "an" (et la clé du module),
//  avant « Vorschläge » (G3 reste le dernier). Clé AUS : les listes ci-dessus, les mêmes objets, rien d'ajouté.
const AUFTRAG_REITER = Object.freeze({ key: "auftraege", label: "Aufträge" });
const AUFTRAG_BEREICH = Object.freeze({ id: "auftraege", icon: "liste", titel: "Aufträge", unter: "Aufträge an Funktionen: senden und verfolgen.", segs: ["auftraege"] });
const vorLernen = (liste, neu, lernen) => Object.freeze(liste[liste.length - 1] === lernen
  ? [...liste.slice(0, -1), neu, lernen] : [...liste, neu]);
const MIT_AUFTRAG = new Map([
  ...[REITER, REITER_MIT_STAND, REITER_MIT_LERNEN, REITER_MIT_STAND_LERNEN].map((l) => [l, vorLernen(l, AUFTRAG_REITER, LERNEN_REITER)]),
  ...[TB_BEREICHE, TB_BEREICHE_MIT_STAND, TB_BEREICHE_MIT_LERNEN, TB_BEREICHE_MIT_STAND_LERNEN].map((l) => [l, vorLernen(l, AUFTRAG_BEREICH, LERNEN_BEREICH)]),
]);
const auftragAn = () => { try { return tagesberichtAuftragAn() === true; } catch { return false; } };
const mitAuftrag = (liste, an) => (an ? MIT_AUFTRAG.get(liste) || liste : liste);
// G2 : l'onglet « Abläufe » — SEULEMENT sous read_from["tagesbericht:ablauf"] = "an" (et le module). Clé AUS : la liste
//  REÇUE, le même objet ; allumée : une copie gelée, la même à chaque rendu (la bande ne repeint pas pour rien).
const ablaufAn = () => { try { return tagesberichtAblaufAn() === true; } catch { return false; } };
const ABLAUF_REITER = Object.freeze({ key: "ablauf", label: "Abläufe" });
const ABLAUF_BEREICH = Object.freeze({ id: "ablauf", icon: "liste", titel: "Abläufe", unter: "Ketten von Funktionen: Vorlagen und laufende Abläufe.", segs: ["ablauf"] });
const MIT_ABLAUF = new WeakMap();   // intégration TB.2 : plusieurs clés d'onglet = une liste neuve à chaque rendu, rien ne s'accumule
function mitAblauf(liste, extra) {
  if (!ablaufAn()) return liste;
  if (!MIT_ABLAUF.has(liste)) MIT_ABLAUF.set(liste, Object.freeze([...liste, extra]));
  return MIT_ABLAUF.get(liste);
}
const zielgespraechAn = () => { try { return tagesberichtZielgespraechAn() === true; } catch { return false; } };
const PERIODEN = Object.freeze([
  { key: "jahr", label: "Jahr" },
  { key: "monat", label: "Monat" },
  { key: "kw", label: "KW" },
]);

const zwei = (n) => String(n).padStart(2, "0");
/** Le jour de la semaine (0 = lundi) — arithmétique UTC, seule la date compte. */
const wochentag = (iso) => (new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))).getUTCDay() + 6) % 7;
const letzterTag = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate();

/** La période d'un ancrage : { von, bis, label }. `anker` = un jour « YYYY-MM-DD ». */
function periode(art, anker) {
  const j = +anker.slice(0, 4), m = +anker.slice(5, 7);
  if (art === "jahr") return { von: `${j}-01-01`, bis: `${j}-12-31`, label: String(j) };
  if (art === "kw") {
    const von = berlinTagPlus(anker, -Math.max(0, wochentag(anker)));
    const bis = berlinTagPlus(von, 6);
    const jahrDerKw = +berlinTagPlus(von, 3).slice(0, 4);   // l'année d'une KW est celle de son jeudi
    return { von, bis, label: `${tt("KW")} ${isoWeek(new Date(`${berlinTagPlus(von, 3)}T12:00:00Z`))} · ${jahrDerKw}` };
  }
  return { von: `${j}-${zwei(m)}-01`, bis: `${j}-${zwei(m)}-${zwei(letzterTag(j, m))}`, label: `${tt(MONATE[m - 1])} ${j}` };
}

/** L'ancrage suivant (+1) ou précédent (−1). */
function verschieben(art, anker, schritt) {
  const j = +anker.slice(0, 4), m = +anker.slice(5, 7);
  if (art === "jahr") return `${j + schritt}-01-01`;
  if (art === "kw") return berlinTagPlus(anker, 7 * schritt);
  const d = new Date(Date.UTC(j, m - 1 + schritt, 1));
  return d.toISOString().slice(0, 10);
}

/** Le résultat d'un hook de lecture, quelle que soit sa forme (daten | data | l'objet même). */
function teamAus(r) {
  if (!r) return { team: null, laden: false, fehler: null };
  const team = r.daten ?? r.data ?? r.team ?? (Array.isArray(r.personen) ? r : null);
  const f = r.fehler ?? r.error ?? null;
  return { team: team || null, laden: !!(r.laden ?? r.isLoading ?? r.laedt), fehler: f ? (f.fehler || f.message || String(f)) : null };
}

/** { profil_id: nom } : les comptes (nom, sinon nom tiré de l'adresse, sinon l'adresse), puis les
 *  personnes du rapport que la liste des comptes ne connaît pas. */
function namenAus(konten, personen) {
  const out = {};
  for (const k of Array.isArray(konten) ? konten : []) {
    if (!k || !k.id) continue;
    const e = String(k.email || "").trim();
    const n = nameSauber(k.name) || nameAusEmail(e) || e;
    if (n) out[k.id] = n;
  }
  for (const p of Array.isArray(personen) ? personen : []) {
    if (!p || !p.profil_id || out[p.profil_id]) continue;
    const e = String(p.email || "").trim();
    const n = nameAusEmail(e) || e;
    if (n) out[p.profil_id] = n;
  }
  return out;
}

/** @param {{ heute?: string, start?: string }} props — `heute` et `start` (onglet) servent aux bancs. */
// Décision n° 4 : Cockpit · Kalender · Lesen · Vertretung · Aufträge · Abläufe · Ziele · Stand · Lernen · Stamm.
//  Clé AUS : la liste REÇUE, le même objet. AN : une copie gelée, la même à chaque rendu (pas de repeinte pour rien).
// Design lot 7 (n° 2) : sous la clé, la bande porte la phrase du Ressort, et le Leitsatz passe en bas de page.
export const TEAM_SATZ = "Tagesberichte, Kalender und Vertretung des Teams.";
export const DESIGN_REIHE = Object.freeze(["cockpit", "kalender", "lesen", "vertretung", "auftraege", "ablauf", "ziele", "stand", "vorschlaege", "stamm"]);
const DESIGN_LISTEN = new Map();   // clé = la signature (ids + libellés) : plusieurs clés d'onglet rendent une liste neuve à chaque rendu
const designAn = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };
const uebergabeAnSicher = () => { try { return tagesberichtUebergabeAn() === true; } catch { return false; } };
function nachDesign(liste) {
  if (!designAn()) return liste;
  const sig = liste.map((x) => (x.key ? `r:${x.key}:${x.label}` : `b:${x.id}:${x.titel}`)).join("|");   // onglets (key) et Bereiche (id) à part
  if (!DESIGN_LISTEN.has(sig)) {
    const rang = (x) => { const i = DESIGN_REIHE.indexOf(x.key || x.id); return i < 0 ? DESIGN_REIHE.length : i; };
    // n° 9 (lot 7) : le sous-titre du Stamm dit « Aufgaben », pas « Themen » (libellé seul ; l'id ne change pas)
    const neu = [...liste].sort((a, b) => rang(a) - rang(b)).map((x) => ((x.key || x.id) === "stamm" && !x.key && typeof x.unter === "string"
      ? Object.freeze({ ...x, unter: x.unter.replace(/\bThemen\b/g, "Aufgaben") })
      : (x.key || x.id) !== "vorschlaege" ? x
        : x.key ? Object.freeze({ ...x, label: "Lernen" }) : Object.freeze({ ...x, titel: "Lernen" })));
    DESIGN_LISTEN.set(sig, Object.freeze(neu));
  }
  return DESIGN_LISTEN.get(sig);
}
/** Hotfix 05.12 : une seule rangée, dans l'ordre de la propriétaire ; un onglet absent (sa clé éteinte) ne prend pas de place. */
const ZWILLING_REIHE = Object.freeze(["cockpit", "kalender", "lesen", "stand", "ablauf", "auftraege", "vertretung", "ziele", "vorschlaege", "stamm"]);
/** Les libellés neufs (onglet et titre du Bereich) ; les autres gardent leur nom. */
const ZWILLING_NAMEN = Object.freeze({ cockpit: "Übersicht", lesen: "Berichte", stand: "Offene Berichte", vorschlaege: "Lernen", stamm: "Einstellungen" });
/** Les sous-titres ajustés au nom neuf (les autres restent ceux d'hier). */
const ZWILLING_UNTER = Object.freeze({ stamm: "Funktionen, Aufgaben und Zuordnungen." });
const ZWILLING_LISTEN = new Map();
function nachZwilling(liste) {
  if (!zwillingAn()) return liste;
  const sig = liste.map((x) => (x.key ? `r:${x.key}:${x.label}` : `b:${x.id}:${x.titel}:${x.unter}`)).join("|");
  if (!ZWILLING_LISTEN.has(sig)) {
    const rang = (x) => { const i = ZWILLING_REIHE.indexOf(x.key || x.id); return i < 0 ? ZWILLING_REIHE.length : i; };
    const neu = [...liste].sort((a, b) => rang(a) - rang(b)).map((x) => {
      const k = x.key || x.id;
      const name = ZWILLING_NAMEN[k];
      if (x.key) return name ? Object.freeze({ ...x, label: name }) : x;
      const unter = ZWILLING_UNTER[k];
      return name || unter ? Object.freeze({ ...x, ...(name ? { titel: name } : {}), ...(unter ? { unter } : {}) }) : x;
    });
    ZWILLING_LISTEN.set(sig, Object.freeze(neu));
  }
  return ZWILLING_LISTEN.get(sig);
}
// R2 du k97p (C1-d) : `vorratWelt` (le menueWelt de la coque) et `drole`, lus SEULEMENT par la tuile sous tagesbericht:signale
//  (docs/tagesbericht/SIGNALE-APP-PATCH.md) ; clé AUS : jamais lus.
export default function TagesberichteTeam({ heute: heuteVorgabe, start = "cockpit", vorratWelt = null, drole = "", ablaufProps = null } = {}) {   // HF4 : ablaufProps (scène du banc, clé premium seulement)
  const heute = heuteVorgabe || heuteIso();
  const premium = digzwPremiumAn();   // HF4 (13.12) : AUS → rien ne change plus bas
  const [lagen, setLagen] = useState({});
  const [signaleOffen, setSignaleOffen] = useState(false);
  // HF4 (moniteur 2560 × 1080) : au-delà de 2200 px les Signale ont leur colonne à côté du Stamm — dépliés d'office
  const [breitBild] = useState(() => { try { return premium && typeof window !== "undefined" && window.matchMedia("(min-width: 2200px)").matches; } catch { return false; } });   // HF4 : « Signale im Stamm bearbeiten » ouvre le repli des Signale
  const melden = useMemo(() => Object.fromEntries(["stand", "auftraege", "vertretung", "ziele", "vorschlaege", "ablauf"]
    .map((k) => [k, (l) => setLagen((alt) => (alt[k] === l ? alt : { ...alt, [k]: l }))])), []);
  const mitStand = erinnerungAn();
  const mitLernen = lernenAn();
  const mitVertretung = vertretungAn();
  const mitZiele = zieleAn();
  const auftraegeAn = auftragAn();
  // Une seule clé d'onglet (ou aucune) : les listes figées de SON lot, les MÊMES objets (AUS = l'écran d'hier) ;
  // plusieurs : la base, puis Vertretung (D3), Ziele (E), Aufträge (G1, avant Vorschläge), Vorschläge (G3) en dernier.
  const plusieurs = [mitVertretung, mitZiele, auftraegeAn, mitLernen].filter(Boolean).length > 1;
  const reiterListe0 = plusieurs
    ? [...(mitStand ? REITER_MIT_STAND : REITER), ...(mitVertretung ? [VERTRETUNG_REITER] : []), ...(mitZiele ? [ZIELE_REITER] : []), ...(auftraegeAn ? [AUFTRAG_REITER] : []), ...(mitLernen ? [LERNEN_REITER] : [])]
    : mitVertretung ? [...(mitStand ? REITER_MIT_STAND : REITER), VERTRETUNG_REITER]
    : mitZiele ? (mitStand ? REITER_MIT_STAND_ZIELE : REITER_MIT_ZIELE)
    : mitAuftrag(mitLernen ? (mitStand ? REITER_MIT_STAND_LERNEN : REITER_MIT_LERNEN) : (mitStand ? REITER_MIT_STAND : REITER), auftraegeAn);
  const bereiche0 = plusieurs
    ? [...(mitStand ? TB_BEREICHE_MIT_STAND : TB_BEREICHE), ...(mitVertretung ? [VERTRETUNG_BEREICH] : []), ...(mitZiele ? [ZIELE_BEREICH] : []), ...(auftraegeAn ? [AUFTRAG_BEREICH] : []), ...(mitLernen ? [LERNEN_BEREICH] : [])]
    : mitVertretung ? [...(mitStand ? TB_BEREICHE_MIT_STAND : TB_BEREICHE), VERTRETUNG_BEREICH]
    : mitZiele ? (mitStand ? TB_BEREICHE_MIT_STAND_ZIELE : TB_BEREICHE_MIT_ZIELE)
    : mitAuftrag(mitLernen ? (mitStand ? TB_BEREICHE_MIT_STAND_LERNEN : TB_BEREICHE_MIT_LERNEN) : (mitStand ? TB_BEREICHE_MIT_STAND : TB_BEREICHE), auftraegeAn);
  const reiterListe = nachZwilling(nachDesign(mitAblauf(reiterListe0, ablaufReiterNeu(ABLAUF_REITER))));   // G2 : clé AUS, la même liste ; allumée, « Abläufe » en dernier
  const bereiche = nachZwilling(nachDesign(mitAblauf(bereiche0, ablaufReiterNeu(ABLAUF_BEREICH))));   // Design TB.2 n° 4 : AUS = la même liste
  const [gewaehlt, setReiter] = useNetzReiter(start);   // Z1 · Q6 l.166 (13.12) : l'onglet « Vertretung » après « Funktion fehlt » übernommen (clé zwilling:q6_konzept_1213 ; AUS : useState(start))
  // un onglet hors liste (clé éteinte entre-temps, `start` inconnu) retombe sur le Cockpit
  const reiter = reiterListe.some((r) => r.key === gewaehlt) ? gewaehlt : "cockpit";
  const [art, setArt] = useState("monat");
  const [anker, setAnker] = useState(heute);
  const [leser, setLeser] = useState({ profil: null, datum: null, ansicht: null });
  const [konten, setKonten] = useState(null);
  // HOTFIX 27.11 (clé tagesbericht:design SEULEMENT) : Lesen › « Aufgaben bearbeiten » ouvre le Stamm sur la personne lue
  //  (StammEditor fokus) ; tout autre choix d'onglet lève le focus. Clé AUS : jamais posé, l'écran d'hier.
  const [stammFokus, setStammFokus] = useState(null);
  const schrift = useSchrift(designAn());   // lot Schrift : toujours appelé (règle des hooks) ; clé AUS, rien n'est lu (R1 du k97p)
  const [adminLiest, setAdminLiest] = useState(false);   // n° 12 : vrai seulement si le serveur le dit (AdminLeseQuelle)
  const nurLesenDa = designAn() && dialogAn() && adminLiest;
  const nurLesenHier = (key) => nurLesenDa && NUR_LESEN_REITER.includes(key);

  useEffect(() => {
    let lebt = true;
    Promise.resolve().then(() => dispoKontenLesen()).then(
      (r) => { if (lebt) setKonten((r && r.konten) || null); },
      () => { if (lebt) setKonten(null); });
    return () => { lebt = false; };
  }, []);

  const p = useMemo(() => periode(art, anker), [art, anker]);
  const { team, laden, fehler } = teamAus(useTeam(p.von, p.bis));
  const personen = useMemo(() => ((team && Array.isArray(team.personen)) ? team.personen : []), [team]);
  // M9 point 6 : clé design seulement — une lecture de profiles.name ; AUS : aucune requête, les noms d'hier
  const mitProfilNamen = designAn();
  const [profilNamen, setProfilNamen] = useState(null);
  useEffect(() => {
    if (!mitProfilNamen) return undefined;
    let lebt = true;
    kontenNamenLesen().then((r) => { if (lebt) setProfilNamen(r); }, () => {});
    return () => { lebt = false; };
  }, [mitProfilNamen]);
  const namen = useMemo(() => (mitProfilNamen ? namenMitProfil(namenAus(konten, personen), profilNamen) : namenAus(konten, personen)),
    [konten, personen, profilNamen, mitProfilNamen]);
  // FIX10 : le Stamm lit `konten` [{ profil_id, name, aktiv }] — la même source de noms que Kalender et Lesen.
  // FIX10 r2 (verdict k97p F1) : dispo_team_konten() rend aussi les comptes désactivés (aktiv false) ; ils portent
  // `aktiv: false` et StammEditor ne les propose plus, sauf s'ils sont déjà connus du Stamm.
  // 20261127110000 (propriétaire, 27.11) : le profil Geschäftsführung (drole « chefin ») porte `schreibt: false` — le Stamm
  //  ne le propose plus ; le serveur (tagesbericht_schreibt, rôles complets) refuse de toute façon son affectation.
  const stammKonten = useMemo(() => {
    const inaktiv = new Set((Array.isArray(konten) ? konten : []).filter((k) => k && k.id && k.aktiv === false).map((k) => k.id));
    const gf = new Set((Array.isArray(konten) ? konten : []).filter((k) => k && k.id && k.drole === "chefin").map((k) => k.id));
    return Object.entries(namen).map(([profil_id, name]) => ({ profil_id, name, aktiv: !inaktiv.has(profil_id),
      ...(gf.has(profil_id) ? { schreibt: false } : {}) }));
  }, [namen, konten]);

  const lesen = (profil, datum, ansicht) => { setLeser({ profil: profil || null, datum: datum || null, ansicht: ansicht || null }); setReiter("lesen"); };
  // M8 heute (HOTFIX 27.11, clé tagesbericht:design SEULEMENT) : le jour d'aujourd'hui, par la lecture d'équipe qui existe
  //  (useTeam → tagesbericht_team) sur le seul jour ; clé AUS : la requête ne part pas (von/bis vides), rien n'est rendu.
  //  « gesehen » : les Berichte du jour ouverts dans CETTE session (état d'écran ; l'app n'a pas de trace serveur de lecture).
  const heuteAn = designAn();
  const heuteR = teamAus(useTeam(heuteAn ? heute : null, heuteAn ? heute : null));
  const heuteUnterwegs = heuteR.laden && !heuteR.team && keinFalschesGruenAn(); const heuteDaten = useMemo(() => (heuteAn ? (heuteUnterwegs ? HEUTE_UNTERWEGS : heuteListe(heuteR.team, heute, namen)) : []), [heuteAn, heuteR.team, heuteUnterwegs, heute, namen]);
  const [gesehen, setGesehen] = useState(() => new Set());
  const heuteOeffnen = (profil_id) => {
    setGesehen((alt) => (alt.has(profil_id) ? alt : new Set([...alt, profil_id])));
    lesen(profil_id, heute, "tag");
  };
  const heuteLiest = heuteAn && reiter === "lesen" && !!leser.profil && leser.datum === heute && leser.ansicht === "tag";
  const weiterId = heuteLiest ? naechsterNach(heuteDaten, leser.profil) : null;
  const weiterName = weiterId ? (heuteDaten.find((x) => x.profil_id === weiterId) || {}).name || "" : "";
  const weiter = heuteLiest && heuteDaten.some((x) => x.abgegeben)
    ? (weiterId ? { name: weiterName, onWeiter: () => heuteOeffnen(weiterId) } : { ende: true }) : null;
  const heuteKarte = heuteAn
    ? <HeuteKarte heute={heute} liste={heuteDaten} laedt={heuteR.laden} fehler={heuteR.fehler} gesehen={gesehen} onOeffnen={heuteOeffnen} />
    : null;
  // HOTFIX 27.11 : « Aufgaben bearbeiten » (Lesen, clé design) — le Stamm, onglet Aufgaben, sur les Funktionen de la personne.
  //  La vue Team n'est montée que pour la leitung (sonder.vollzugriff : GF et Administrator) ; le serveur (tagesbericht_stamm_
  //  schreiben, tagesbericht_konto() = 'leitung') juge de toute façon chaque écriture.
  const aufgabenOeffnen = (profil_id) => {
    if (!profil_id || !reiterListe.some((r) => r.key === "stamm")) return;
    setStammFokus({ profil_id, name: namen[profil_id] || "" });
    setReiter("stamm");
  };
  const onPersonOeffnen = (profil_id) => lesen(profil_id, p.von, art);
  const onMonatOeffnen = (profil_id, jahr, monat) => lesen(profil_id, `${jahr}-${zwei(monat)}-01`, "monat");
  const onTagOeffnen = (profil_id, datum) => lesen(profil_id, datum, "tag");
  const waehlen = (x) => {
    if (!reiterListe.some((r) => r.key === x)) return;
    if (stammFokus) setStammFokus(null);
    // M8 heute (clé design) : l'onglet Lesen, ouvert d'un autre onglet sans personne choisie, se pose sur AUJOURD'HUI et sur
    //  le premier Bericht du jour pas encore ouvert ; personne n'a rempli le jour : le choix d'hier
    if (heuteAn && x === "lesen" && reiter !== "lesen" && !leser.profil) {
      const z = ersterUngelesen(heuteDaten, gesehen);
      if (z) { heuteOeffnen(z); return; }
    }
    setReiter(x);
  };

  // La bande du Ressort porte les onglets ; l'écran ne rend plus son en-tête quand elle les montre.
  let bandAn;
  try { bandAn = enteteVueAn(TB_TEAM_VIEW) === true; } catch { bandAn = false; }
  useModulBandMelden(TB_TEAM_VIEW, { bereiche: mitNurLesen(bereiche, nurLesenDa), aktiv: reiter, onWahl: waehlen,
    zentrale: { id: "tagesbericht", linie: "doc", titel: zwillingAn() ? ZWILLING_TITEL : "Tagesberichte · Team", satz: zwillingAn() ? ZWILLING_SATZ : designAn() ? TEAM_SATZ : LEITSATZ } });

  // TB.2 (banc visuel) : dans Lesen, une personne ouverte apporte SA période et SON en-tête
  // (MeinTagesbericht nurLesen) — la barre de période et la ligne de titre de l'écran se taisent,
  // pour ne pas montrer deux barres et deux en-têtes. Cockpit et Kalender les gardent.
  const liestPerson = reiter === "lesen" && !!leser.profil;
  const zeigeNavi = reiter !== "stamm" && reiter !== "stand" && reiter !== "vorschlaege" && reiter !== "vertretung" && reiter !== "ziele" && reiter !== "auftraege" && reiter !== "ablauf" && !liestPerson;
  const periodeNavi = (
        <nav className={designAn() ? "tb-navi tb-navi-team" : "tb-navi"} aria-label={tt("Zeitraum")}>
          {PERIODEN.map((x) => (
            <button key={x.key} type="button" aria-pressed={art === x.key} data-periode={x.key}
              className={art === x.key ? "tb-knopf tb-knopf-prim" : "tb-knopf"} onClick={() => setArt(x.key)}>
              {tt(x.label)}
            </button>
          ))}
          <button type="button" className="tb-navi-pfeil" aria-label={tt("Zurück")} data-schritt="-1" onClick={() => setAnker(verschieben(art, anker, -1))}>‹</button>
          <strong aria-live="polite">{p.label}</strong>
          <button type="button" className="tb-navi-pfeil" aria-label={tt("Weiter")} data-schritt="1" onClick={() => setAnker(verschieben(art, anker, 1))}>›</button>
          <button type="button" className="tb-navi-heute" onClick={() => setAnker(heute)}>{tt("Heute")}</button>
        </nav>
        );


  // ---------------- HF4 (13.12) · le panneau ULTRA PREMIUM (clé zwilling:digzw_premium_1213 seulement) ----------------
  //  Chaque onglet : la Lage (titre-fait, statut forme + couleur, chiffres clés, UNE action principale), puis l'écran
  //  d'hier, inchangé, dans un repère `digzw.inhalt.<onglet>` (cible des actions). Cockpit : les tuiles sans Befund repliées.
  const gesamt = premium && team ? cockpitDaten({ team, von: p.von, bis: p.bis, heute, namen }).gesamt : null;
  const premiumGesten = {
    lesen: (id) => heuteOeffnen(id), stand: () => waehlen("stand"), vertretung: () => waehlen("vertretung"),
    kalender: () => waehlen("kalender"), heute: () => setAnker(heute),
  };
  const premiumPanel = premium ? (
    <div role="tabpanel" data-panel={reiter} data-digzw="premium">
      {reiter === "cockpit" ? <WocheLesen /> : null}{reiter === "cockpit" ? <UebersichtLage fehlerHeute={heuteR.fehler || null} heute={heute} heuteDaten={heuteDaten} gesehen={gesehen} gesamt={gesamt} periode={p.label} gesten={premiumGesten} /> : null}
      {reiter === "kalender" ? <LageAus lage={kalenderLage({ gesamt, personen: personen.length, periode: p.label, laedt: laden && keinFalschesGruenAn(), ...(keinFalschesGruenAn() && fehler ? { fehler: `Tagesberichte nicht gelesen: ${fehler}` } : {}) }, premiumGesten)} /> : null}
      {reiter === "lesen" && !liestPerson ? <LageAus lage={berichteLage({ heute: heuteDaten, gesehen, personen: personen.length, ...((laden || fehler) && !personen.length && keinFalschesGruenAn() ? { personen: null } : {}), ...(keinFalschesGruenAn() && heuteR.fehler ? { fehler: `Berichte von heute nicht gelesen: ${heuteR.fehler}` } : {}) }, premiumGesten)} /> : null}
      {reiter === "stand" ? <LageAus lage={standLage(lagen.stand)} /> : null}
      {reiter === "auftraege" ? <LageAus lage={auftraegeLage(lagen.auftraege)} /> : null}
      {reiter === "vertretung" ? <LageAus lage={vertretungLage(lagen.vertretung)} /> : null}
      {reiter === "ziele" ? <LageAus lage={zieleLage(lagen.ziele)} /> : null}
      {reiter === "vorschlaege" ? <LageAus lage={lernenLage(lagen.vorschlaege)} /> : null}
      {reiter === "stamm" ? <StammLage heute={heute} /> : null}
      {reiter === "ablauf" ? <LageAus lage={ablaufLage(lagen.ablauf)} /> : null}
      {zeigeNavi ? periodeNavi : null}
      <>
        {reiter === "cockpit" ? <>{heuteKarte}{dialogAn() ? <>{nurLesenHier("cockpit") ? <p className="tb-nur-lesen-zeile"><NurLesenMarke /></p> : null}<OffenePunkte namen={namen} onTagOeffnen={onTagOeffnen} /></> : null}
          <TeamCockpit von={p.von} bis={p.bis} namen={namen} onPersonOeffnen={onPersonOeffnen} onMonatOeffnen={onMonatOeffnen} />
          <CockpitKacheln heute={heute} onVertretung={() => waehlen("vertretung")} onStamm={() => { setSignaleOffen(true); waehlen("stamm"); }} vorratWelt={vorratWelt} drole={drole} /><V2Modi />{/* 25.12 (Chef) : ce qu'une clé ajoute vient après la page d'avant ; au-dessus, il poussait la semaine, « Heute » et les Kennzahlen 1 300 px plus bas */}</> : null}
        {reiter === "kalender" ? <TeamKalender team={team} von={p.von} bis={p.bis} heute={heute} namen={namen} laden={laden} fehler={fehler} onTagOeffnen={onTagOeffnen}
          onMonatWaehlen={(j, m) => { setArt("monat"); setAnker(`${j}-${zwei(m)}-01`); }} /> : null}
        {reiter === "lesen" ? <>{nurLesenHier("lesen") ? <p className="tb-nur-lesen-zeile"><NurLesenMarke /></p> : null}{designAn() ? <SchriftWahl /> : null}<PersonLeser profil={leser.profil} personen={personen} namen={namen} laden={laden} fehler={fehler}
          datum={leser.datum} ansicht={leser.ansicht} onWahl={(id) => setLeser({ profil: id || null, datum: null, ansicht: null })}
          {...(weiter ? { weiter } : {})} onAufgaben={aufgabenOeffnen} /></> : null}
        {reiter === "stamm" ? <>{designAn() && stammFokus
          ? <StammEditor key={`fokus:${stammFokus.profil_id}`} konten={stammKonten} nichtGelesen={!Array.isArray(konten)} fokus={stammFokus} onZurueck={() => setReiter("lesen")} />
          : <StammEditor konten={stammKonten} nichtGelesen={!Array.isArray(konten)} />}
          {signaleAn() ? <ZwRuhig n={1} label="Signale aus dem Cockpit zuordnen" start={signaleOffen || breitBild} anker="digzw.signale"><SignaleReferenz heute={heute} /></ZwRuhig> : null}<HinweisAngaben heute={heute} /></> : null}
        {reiter === "stand" ? <ErfassungsStand heute={heute} bandMelden={false} onLage={melden.stand} /> : null}
        {reiter === "auftraege" ? <AuftraegeLeitung heute={heute} onLage={melden.auftraege} /> : null}
        {reiter === "vorschlaege" ? <LernVorschlaege heute={heute} namen={namen} onLage={melden.vorschlaege} /> : null}
        {reiter === "vertretung" ? <><Vertretungsplan heute={heute} namen={namen} onLage={melden.vertretung} />{designAn() && uebergabeAnSicher() ? <UebergabeLeitung namen={namen} /> : null}</> : null}
        {reiter === "ziele" ? <><ZieleTeam heute={heute} namen={namen} onLage={melden.ziele} />{zielgespraechAn() ? <ZielgespraecheTeam heute={heute} namen={namen} /> : null}</> : null}
        {reiter === "ablauf" ? <AblaufTafel neu={nachPlanspielAn() ? <AblaeufeNachPlanspiel heute={heute} onVertretung={() => waehlen("vertretung")} /> : null}><AblaufVerwaltung heute={heute} {...(ablaufProps || {})} onLage={melden.ablauf} /></AblaufTafel> : null}
      </>
      <style data-anker="digzw.stil">{DIGZW_CSS}</style>
    </div>
  ) : null;

  return (
    <div className="tb-modul" data-anker="tagesbericht.team" data-design={designAn() ? "ja" : undefined} {...(designAn() ? schrift.attribute : {})} {...breitAttr()}>
      {!bandAn && !liestPerson && (
        <p className="tb-kopf-unter" data-anker="tagesbericht.team.titel">
          <strong>{tt(zwillingAn() ? ZWILLING_TITEL : "Tagesberichte · Team")}</strong>{designAn() ? null : <>{hfTexteAn() ? " " : " · "}<span className="tb-leitsatz">{tt(LEITSATZ)}</span></>}
        </p>
      )}

      {!bandAn && (
        <div className="tb-werkzeug" role="tablist" aria-label={tt("Bereiche")}>
          {reiterListe.map((r) => (
            <button key={r.key} type="button" role="tab" aria-selected={reiter === r.key} data-reiter={r.key}
              className={reiter === r.key ? "tb-reiter tb-reiter-aktiv" : "tb-reiter"} onClick={() => waehlen(r.key)} onPointerEnter={r.key === "ablauf" ? ablaufVorlauf : undefined} onFocus={r.key === "ablauf" ? ablaufVorlauf : undefined}>
              {tt(r.label)}{nurLesenHier(r.key) ? <> <NurLesenMarke /></> : null}
            </button>
          ))}
        </div>
      )}

      {!premium && zeigeNavi && periodeNavi}

      {premium ? premiumPanel : (
      <div role="tabpanel" data-panel={reiter}>
        {/* M8 heute : sous la clé design, la carte « Heute » vit en TÊTE de ce même emplacement d'enfant (avant les points
            ouverts et les Kennzahlen) ; clé AUS : l'expression d'hier, mot pour mot */}
        {reiter === "cockpit" && (heuteAn ? <>{heuteKarte}{dialogAn() ? (nurLesenHier("cockpit")
          ? <><p className="tb-nur-lesen-zeile"><NurLesenMarke /></p><OffenePunkte namen={namen} onTagOeffnen={onTagOeffnen} /></>
          : <OffenePunkte namen={namen} onTagOeffnen={onTagOeffnen} />) : null}</>
          : dialogAn() && (nurLesenHier("cockpit")
          ? <><p className="tb-nur-lesen-zeile"><NurLesenMarke /></p><OffenePunkte namen={namen} onTagOeffnen={onTagOeffnen} /></>
          : <OffenePunkte namen={namen} onTagOeffnen={onTagOeffnen} />))}
        {/* D5 : « Fristen der Woche » dans le MÊME emplacement d'enfant que le Cockpit (fragment sous la clé seulement) :
            clé AUS, l'arbre et les useId d'hier, à l'octet */}
        {/* C1-d et D1 : sous l'une de leurs clés seulement, un fragment dans le MÊME emplacement ; AUS : l'expression d'hier */}
        {reiter === "cockpit" && (signaleAn() || ungedecktAn()
          ? <><TeamCockpit von={p.von} bis={p.bis} namen={namen} onPersonOeffnen={onPersonOeffnen} onMonatOeffnen={onMonatOeffnen} />
            {ungedecktAn() ? <UngedecktKachel heute={heute} onVertretung={() => waehlen("vertretung")} /> : null}
            {fristenAn() ? <FristenWoche heute={heute} /> : null}
            {signaleAn() ? <SignaleKachel onStamm={() => waehlen("stamm")} welt={vorratWelt} drole={drole} heute={heute} /> : null}</>
          : fristenAn()
          ? <><TeamCockpit von={p.von} bis={p.bis} namen={namen} onPersonOeffnen={onPersonOeffnen} onMonatOeffnen={onMonatOeffnen} /><FristenWoche heute={heute} /></>
          : <TeamCockpit von={p.von} bis={p.bis} namen={namen} onPersonOeffnen={onPersonOeffnen} onMonatOeffnen={onMonatOeffnen} />)}
        {reiter === "kalender" && (
          <TeamKalender team={team} von={p.von} bis={p.bis} heute={heute} namen={namen} laden={laden} fehler={fehler} onTagOeffnen={onTagOeffnen}
            onMonatWaehlen={(j, m) => { setArt("monat"); setAnker(`${j}-${zwei(m)}-01`); }} />
        )}
        {/* Lot « Schrift » : sous tagesbericht:design, « Schrift » et « Größe » du lecteur en tête de Lesen — dans le MÊME
            emplacement d'enfant (fragment sous la clé seulement) : clé AUS, l'arbre et les useId d'hier, à l'octet.
            n° 12 (M9) : sous design + dialog et pour l'Administration seule, la ligne « Nur lesen » en tête du fragment. */}
        {reiter === "lesen" && (designAn()
          ? <>{nurLesenHier("lesen") ? <p className="tb-nur-lesen-zeile"><NurLesenMarke /></p> : null}<SchriftWahl /><PersonLeser profil={leser.profil} personen={personen} namen={namen} laden={laden} fehler={fehler}
            datum={leser.datum} ansicht={leser.ansicht} onWahl={(id) => setLeser({ profil: id || null, datum: null, ansicht: null })}
            {...(weiter ? { weiter } : {})} onAufgaben={aufgabenOeffnen} /></>
          : <PersonLeser profil={leser.profil} personen={personen} namen={namen} laden={laden} fehler={fehler}
            datum={leser.datum} ansicht={leser.ansicht} onWahl={(id) => setLeser({ profil: id || null, datum: null, ansicht: null })} />)}
        {reiter === "stamm" && (designAn() && stammFokus
          ? <StammEditor key={`fokus:${stammFokus.profil_id}`} konten={stammKonten} nichtGelesen={!Array.isArray(konten)} fokus={stammFokus} onZurueck={() => setReiter("lesen")} />
          : <StammEditor konten={stammKonten} nichtGelesen={!Array.isArray(konten)} />)}
        {reiter === "stamm" && (signaleAn() ? <><SignaleReferenz heute={heute} /><HinweisAngaben heute={heute} /></> : <HinweisAngaben heute={heute} />)}
        {reiter === "stand" && <ErfassungsStand heute={heute} bandMelden={false} />}
        {reiter === "auftraege" && <AuftraegeLeitung heute={heute} />}
        {reiter === "vorschlaege" && <LernVorschlaege heute={heute} namen={namen} />}
        {/* Design TB.2 n° 7 : « Übergabe-Notizen » (lecture, la leitung), sous tagesbericht:design et la clé de D4 —
            dans le MÊME emplacement d'enfant que le Vertretungsplan (fragment sous la clé seulement) : clé AUS, l'arbre
            et les useId des onglets suivants (Ziele) restent ceux d'hier, à l'octet (R1 du k97p design 7) */}
        {reiter === "vertretung" && (designAn() && uebergabeAnSicher()
          ? <><Vertretungsplan heute={heute} namen={namen} /><UebergabeLeitung namen={namen} /></>
          : <Vertretungsplan heute={heute} namen={namen} />)}
        {reiter === "ziele" && <ZieleTeam heute={heute} namen={namen} />}
        {reiter === "ablauf" && <AblaufTafel neu={nachPlanspielAn() ? <AblaeufeNachPlanspiel heute={heute} onVertretung={() => waehlen("vertretung")} /> : null}><AblaufVerwaltung heute={heute} /></AblaufTafel>}
        {reiter === "ziele" && zielgespraechAn() && <ZielgespraecheTeam heute={heute} namen={namen} />}
      </div>)}
      {/* Design lot 7 (n° 2) : le Leitsatz EN BAS, une fois, AUSSI sous la bande (elle porte la phrase du Ressort) ;
          une personne ouverte dans Lesen apporte le sien (MeinTagesbericht, designLesen) */}
      {/* n° 12 (M9) : la source du repère « Nur lesen » vit dans la MÊME case (clé design seulement ; elle ne rend rien) */}
      {designAn() && dialogAn() ? <><AdminLeseQuelle onStand={setAdminLiest} />{!liestPerson ? <p className="tb-leitsatz tb-leitsatz-fuss">{tt(LEITSATZ)}</p> : null}</>
        : designAn() && !liestPerson ? <p className="tb-leitsatz tb-leitsatz-fuss">{tt(LEITSATZ)}</p> : null}
      {breitStil()}
    </div>
  );
}

/** HF4 (13.12, clé premium seulement) : les tuiles du Cockpit. Une tuile sans Befund (rien d'ungedeckt, aucune Frist) se
 *  replie sous « n Prüfungen ohne Befund · anzeigen » ; une tuile non lue (clé éteinte, échec) reste visible telle quelle. */
function CockpitKacheln({ heute, onVertretung, onStamm, vorratWelt, drole }) {
  const befund = useCockpitBefund(heute);
  const ung = ungedecktAn() ? <UngedecktKachel key="u" heute={heute} onVertretung={onVertretung} /> : null;
  const fr = fristenAn() ? <FristenWoche key="f" heute={heute} /> : null;
  const sichtbar = [], ruhig = [];
  if (ung) (befund.ungedeckt === false ? ruhig : sichtbar).push(ung);
  if (fr) (befund.fristen === false ? ruhig : sichtbar).push(fr);
  return (
    <>
      {sichtbar}
      {signaleAn() ? <SignaleKachel onStamm={onStamm} welt={vorratWelt} drole={drole} heute={heute} /> : null}
      <ZwRuhig n={ruhig.length} einheit={["Prüfung", "Prüfungen"]} text="ohne Befund" anker="digzw.ruhig">{ruhig}</ZwRuhig>
    </>
  );
}
