// ============================================================
//  TAGESBERICHT · « MEIN TAGESBERICHT » (lot A5, Stufe A).
//  L'écran d'une personne : en-tête (titre, fonctions, Leitsatz), onglets
//  Jahr · Monat · KW · Tag, navigation de période, et la vue choisie.
//  Les données : `useBericht(profil, von, bis)` (A3) sur la période
//  AFFICHÉE — l'année pour Jahr ; la grille du mois (du lundi de la
//  première semaine au dimanche de la dernière, colonne KW comprise) pour
//  Monat et Tag ; la semaine pour KW. L'onglet Tag monte `TagEditor` (A4).
//  La lecture commence UN JOUR AVANT la période (relecture TB.2) : TagEditor
//  reprend le « Geplant » de la veille, et la veille d'un lundi (KW) ou du
//  1er jour de la grille tombait hors de la lecture. Ce jour de plus ne va
//  qu'à TagEditor : Jahr, Monat et KW reçoivent le rapport filtré sur la
//  période affichée (mêmes cases, mêmes Kennzahlen qu'avant).
//  `nurLesen` : la Geschäftsführung lit le rapport d'un autre (PersonLeser,
//  A7) ; ce fichier n'écrit jamais, il transmet le drapeau à TagEditor.
//  On arrive sur l'onglet Tag d'aujourd'hui ; l'onglet choisi est gardé
//  dans le navigateur (localStorage, sous try/catch : absent = Tag).
//  L'EN-TÊTE suit le gabarit des autres modules (ordre du propriétaire,
//  relayé par M3 ; modèle UnterkunftBereich + gemeinsam/enteteModell.js) :
//  pas de gros en-tête propre. L'écran annonce ses onglets Jahr · Monat ·
//  KW · Tag à la bande du Ressort (`useModulBandMelden("tagesbericht", …)`) ;
//  quand la bande les porte (`enteteVueAn("tagesbericht")`), l'écran ne rend
//  ni titre ni onglets, seulement le Leitsatz en petite ligne. Bande absente
//  (repli) : une ligne de titre discrète et les onglets de l'écran.
//  En lecture (`nurLesen`, dans TagesberichteTeam) rien n'est annoncé : la
//  bande appartient à l'écran d'équipe qui monte celui-ci.
//  A+2 (fiche TB.2 FICHE 2) — sous la clé `tagesbericht:datenschutz` (tagesberichtDatenschutzAn) et hors
//  lecture : DatenschutzHinweis à la place de « Wer liest meinen Bericht? » (la carte Art. 13 tant qu'elle n'est
//  pas confirmée, puis « Datenschutzhinweis » · « Meine Daten »). Clé AUS : les lignes d'hier, mêmes octets.
//  A+2b r2 : par DatenschutzTor — tant que les six Angaben Art. 13 ne sont pas complètes, la case d'hier reste (`frage`),
//  au bit près comme clé AUS.
//  `onSchwaerzen` (PersonLeser, leitung, sous la clé) va au TagEditor, en lecture seulement.
//  D4 (Übergabe) — sous la clé `tagesbericht:uebergabe` (tagesberichtUebergabeAn : module, vertretung, uebergabe), hors
//  lecture et pour soi : UebergabeNotiz après le panneau. Clé AUS : rien n'est monté, mêmes octets.
//  F1 (fiche TB.2 FICHE 3) — sous la clé `tagesbericht:schnell` (tagesberichtSchnellAn) et hors lecture :
//   · onglet Tag : la lecture commence 14 jours avant la grille (von − 14 au lieu de von − 1 : même RPC, même droit,
//     ≤ 400 jours) — le dernier rapport (le vendredi d'un lundi) et le Soll des 14 derniers jours sont là ; TagEditor
//     reçoit `onTagOeffnen` (« Nächster offener Tag ») et la période lue ;
//   · en tête : « Nicht gesendete Entwürfe auf diesem Gerät: {TT.MM.} öffnen » (entwuerfeListe du profil du rapport,
//     jamais un autre profil ; le jour ouvert n'y est pas) — ouvrir = le jour ; l'envoi suit la reprise d'hier.
//  Clé AUS : les lignes d'hier, mêmes octets (lecture von − 1 comprise).
//  C1 (clé `tagesbericht:vorrat`, tagesberichtVorratAn, concept v7 §4 « C ») — hors lecture, l'onglet KW monte en plus le
//  bloc WochenVorrat (la réserve de la KW en cours) sous la KwLeiste ; « In Geplant übernehmen » ouvre le jour choisi
//  et passe la ligne au TagEditor (`geplantZusatz`), qui l'ajoute au champ Geplant comme une frappe. Props de la coque
//  (docs/tagesbericht/C-APP-PATCH.md) : `vorratWelt` (le menueWelt), `drole` (le profil principal), `planMontag` (le
//  lundi de la semaine ouverte du Wochenplan). Clé AUS : aucun de ces props n'est lu ; les arbres d'hier, mêmes octets.
//  G1 (Auftrag) — sous la clé `tagesbericht:auftrag` (tagesberichtAuftragAn), onglet Tag, hors lecture : le bloc
//  « Aufträge » (AuftraegeBlock) au-dessus du TagEditor. Clé AUS : rien n'est monté, l'écran d'hier.
// ============================================================
import { useEffect, useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTagPlus, heuteIso } from "../../../lib/dates.js";
import { ANSICHTEN, LEITSATZ } from "../konstanten.js";
import { useBericht } from "../hooks.js";
import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";
import { kwVon, monatsGitter } from "../logic.js";
import TagEditor from "./TagEditor.jsx";
import PeriodenNavi from "./PeriodenNavi.jsx";
import JahrAnsicht from "./JahrAnsicht.jsx";
import MonatKalender from "./MonatKalender.jsx";
import KwLeiste from "./KwLeiste.jsx";
import { DatenschutzTor } from "./DatenschutzHinweis.jsx";
import { tagesberichtAblaufAn, vorschlagFuerKonto, tagesberichtAuftragAn, tagesberichtDatenschutzAn, tagesberichtSchnellAn, tagesberichtUebergabeAn, tagesberichtVertretungAn, tagesberichtVorratAn } from "../schalter.js";
import { tagesberichtRueckgabeAn } from "../schalter.js";
const rueckgabeAnSicher = () => { try { return tagesberichtRueckgabeAn() === true; } catch { return false; } };
import WochenVorrat from "./WochenVorrat.jsx";
import AuftraegeBlock from "./AuftraegeBlock.jsx";
import MeineAblaufSchritte from "./MeineAblaufSchritte.jsx";
// HOTFIX (30.11, M3) : « Vorschläge des Netzes » n'est plus monté dans Mein Tagesbericht (le Büro ne décide pas, il ne voyait que des ids techniques) ; la liste reste dans Abläufe (Leitung, AblaufVerwaltung)
import UebergabeNotiz from "./UebergabeNotiz.jsx";
import { entwuerfeListe } from "../entwurfAblage.js";
import { tagMonat } from "../schnell.js";
// D3 · la Vertretung, SEULEMENT sous la clé tagesbericht:vertretung (AUS : rien de monté, l'écran d'hier)
import MeineVertretung from "./MeineVertretung.jsx";
const vertretungAn = () => { try { return tagesberichtVertretungAn() === true; } catch { return false; } };
import DialogTagRahmen from "./DialogTagRahmen.jsx";   // B · Dialog, seulement sous la clé tagesbericht:dialog
import { tagesberichtDialogAn } from "../schalter.js";
// E2 (25.11.2026) : le panneau « Meine Ziele », SEULEMENT sous la clé tagesbericht:ziele (AUS : l'écran d'hier).
import { tagesberichtZieleAn } from "../schalter.js"; import TagLage from "./TagLage.jsx"; import { tagLageAn } from "../tagLage.js";   // A2 23.12 (clé tagesbericht:lage_zuerst_1223, AUS : jamais monté)
import MeineZiele from "./MeineZiele.jsx";
import KwSeite from "./KwSeite.jsx";   // M8 design3, 2e passe (n° 4) : la colonne de droite de la KW
// E4 (25.11.2026) : « Mein Zielgespräch », SEULEMENT sous la clé tagesbericht:zielgespraech (avec le module et les Ziele).
import { tagesberichtZielgespraechAn } from "../schalter.js";
// DESIGN TB.2 lot 2 (décisions n° 1, 2, 3) : sous tagesbericht:design SEULEMENT, le jour au PC en deux colonnes.
import { tagesberichtDesignAn } from "../schalter.js";
import MeinZielgespraech from "./MeinZielgespraech.jsx";
// DESIGN TB.2 lot 8 (décision n° 1) : la semaine en miniature, sous tagesbericht:design et dans la vue Tag seulement.
import MiniWoche from "./MiniWoche.jsx";
// Lot « Schrift » (26.11.2026) : police et taille du lecteur, sous tagesbericht:design seulement (variables CSS du conteneur).
import { useSchrift } from "./SchriftWahl.jsx";   // M9 schrift2 : la paire vit dans chaque Kasten (ThemaKarte)
// DESIGN TB.2 n° 15 / 16 : les cases de la colonne de contexte que TagEditor remplit par un portail (clé design, vue Tag).
import { KontextFachContext } from "../kontextFach.js";
import { breitAttr, breitStil } from "../bueroBreite.jsx"; import { q2An } from "../../zwillingRegler/q2/schalter.js"; import ZieleDesTages from "../../zwillingRegler/q2/ZieleDesTages.jsx";   // Z1 Q2 6.A3 : les objectifs du jour viennent de la boucle (zwilling:q2_konzept_1213 ; AUS : rien)   // M3 hotfix 08.12 : toute la largeur sous zwilling:mein_fokus_1208 (AUS : {} / null)

const SPEICHER_KEY = "tagesbericht:ansicht";
const REITER_TEXT = { jahr: "Jahr", monat: "Monat", kw: "KW", tag: "Tag" };
const BAND_VIEW = "tagesbericht";
// Design lot 7 (n° 2) : la phrase de la bande sans fonction (clé tagesbericht:design) — les quatre vues, jamais le Leitsatz.
const MEIN_SATZ = "Dein Tag, deine Woche, dein Monat, dein Jahr.";
// Design lot 7 (n° 1) : les raccourcis clavier qui EXISTENT (TagEditor : Strg/Cmd+S ; SchreibFeld : Strg+B/I/U, Esc ferme
//  « Groß schreiben »), dits au bureau seulement (≥ 1024 px, la feuille les tait au téléphone). Jamais en lecture.
function TastenHinweis() {
  return (
    <p className="tb-tasten" data-anker="tagesbericht.tasten">
      <span className="tb-tasten-titel">{tt("Tastenkürzel")}</span>
      <span><kbd>{tt("Strg")}</kbd>+<kbd>S</kbd> {tt("speichern")}</span>
      <span><kbd>{tt("Strg")}</kbd>+<kbd>B</kbd> / <kbd>I</kbd> / <kbd>U</kbd> {tt("fett, kursiv, unterstrichen")}</span>
      <span><kbd>Esc</kbd> {tt("schließt „Groß schreiben“")}</span>
    </p>
  );
}
/** Art. 13 DSGVO : qui lit le rapport (ordre du propriétaire, relayé par le coordinateur). */
const DATENSCHUTZ_FRAGE = "Wer liest meinen Bericht?";
const DATENSCHUTZ_TEXT = "Deinen Tagesbericht lesen nur du und die Geschäftsführung (sowie die Administration). "
  + "Vertretungen sehen nur, dass du abwesend bist — nie den Grund. Geänderte Texte werden nicht aufbewahrt. "
  + "Die Stunden gehen in keine Lohnabrechnung.";
/** Les onglets, au format des Bereiche de la bande (gemeinsam/modulBereiche.js) : un Bereich = un onglet. */
const BEREICHE = Object.freeze([
  { id: "jahr", icon: "chart", titel: "Jahr", unter: "Zwölf Monate, Quote und Stunden.", segs: ["jahr"] },
  { id: "monat", icon: "plan", titel: "Monat", unter: "Der Kalender des Monats mit den Kalenderwochen.", segs: ["monat"] },
  { id: "kw", icon: "liste", titel: "KW", unter: "Die sieben Tage der Woche.", segs: ["kw"] },
  { id: "tag", icon: "stift", titel: "Tag", unter: "Der Bericht des Tages.", segs: ["tag"] },
]);
const zwei = (n) => String(n).padStart(2, "0");
const teile = (iso) => String(iso).split("-").map(Number);
const letzterTag = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate();

/** B · Dialog : la clé tagesbericht:dialog (avec le module) ; illisible = AUS (l'onglet Tag d'hier). */
function dialogAn() {
  try { return tagesberichtDialogAn() === true; } catch { return false; }
}

/** La bande du Ressort porte-t-elle les onglets de cette vue ? Illisible = non (repli). */
function bandTraegt() {
  try { return enteteVueAn(BAND_VIEW) === true; } catch { return false; }
}

/** M8 heute : sa saisie sous la clé design, sans vue imposée par l'appelant → le jour d'aujourd'hui (illisible : non). */
function heuteDirekt(nurLesen, profil, vorgabe) {
  if (nurLesen || profil || ANSICHTEN.includes(vorgabe)) return false;
  try { return tagesberichtDesignAn() === true; } catch { return false; }
}
function ansichtLesen(key, vorgabe) {
  if (ANSICHTEN.includes(vorgabe)) return vorgabe;
  try {
    const v = globalThis.localStorage?.getItem(key);
    return ANSICHTEN.includes(v) ? v : "tag";
  } catch { return "tag"; }
}
function ansichtSchreiben(key, v) {
  try { globalThis.localStorage?.setItem(key, v); } catch { /* navigateur sans stockage */ }
}

/** Un mois plus loin (ou plus tôt), le jour borné à la fin du mois (31.01 + 1 → 28.02). */
function monatPlus(iso, n) {
  const [j, m, t] = teile(iso);
  const idx = j * 12 + (m - 1) + n;
  const nj = Math.floor(idx / 12), nm = (idx % 12) + 1;
  return `${nj}-${zwei(nm)}-${zwei(Math.min(t, letzterTag(nj, nm)))}`;
}

/** Le lundi de la semaine (kwVon rend { kw, jahr, von, bis, tage } ; une chaîne est acceptée). */
function montagVon(datum) {
  const w = kwVon(datum);
  return typeof w === "string" ? w : w?.von || datum;
}

const istTag = (x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x || ""));
const zieleAn = () => { try { return tagesberichtZieleAn() === true; } catch { return false; } };
const zielgespraechAn = () => { try { return tagesberichtZielgespraechAn() === true; } catch { return false; } };

/** Le pas de ◀ ▶ selon l'onglet. */
function verschieben(ansicht, datum, schritt) {
  if (ansicht === "jahr") return monatPlus(datum, 12 * schritt);
  if (ansicht === "monat") return monatPlus(datum, schritt);
  if (ansicht === "kw") return berlinTagPlus(datum, 7 * schritt);
  return berlinTagPlus(datum, schritt);
}

/** La période à charger pour l'onglet et la date affichés. */
function zeitraum(ansicht, datum) {
  const [j, m] = teile(datum);
  if (ansicht === "jahr") return { von: `${j}-01-01`, bis: `${j}-12-31` };
  if (ansicht === "kw") { const von = montagVon(datum); return { von, bis: berlinTagPlus(von, 6) }; }
  const gitter = monatsGitter(j, m) || [];
  const erste = gitter[0]?.[0]?.datum, letzte = gitter.at(-1)?.[6]?.datum;
  return { von: erste || `${j}-${zwei(m)}-01`, bis: letzte || `${j}-${zwei(m)}-${zwei(letzterTag(j, m))}` };
}

/** Le rapport réduit aux jours de [von, bis] : ce que les vues affichent et comptent. */
function nurZeitraum(bericht, von, bis) {
  if (!bericht || !Array.isArray(bericht.tage)) return bericht;
  const tage = bericht.tage.filter((t) => t && t.datum >= von && t.datum <= bis);
  return tage.length === bericht.tage.length ? bericht : { ...bericht, tage };
}

/** La réponse de useBericht, quelle que soit sa forme (objet de requête ou objet maison). */
function berichtZustand(q) {
  const r = q || {};
  return {
    bericht: r.data ?? r.bericht ?? null,
    laedt: !!(r.isLoading ?? r.laedt),
    fehler: r.error ?? r.fehler ?? null,
    neuLaden: typeof r.refetch === "function" ? r.refetch : typeof r.neuLaden === "function" ? r.neuLaden : null,
  };
}

/** Le texte d'une erreur de lecture (repository : { fehler, code } ; sinon Error). */
function fehlerText(f) {
  if (!f) return "";
  if (f.code === "42501") return tt("Kein Zugriff auf diesen Tagesbericht.");
  const msg = typeof f === "string" ? f : f.fehler || f.message;
  return msg ? String(msg) : tt("Der Tagesbericht konnte nicht geladen werden.");
}

/** Les fonctions de la personne à une date : titulaire d'abord, puis remplacements. */
function funktionenText(bericht, datum) {
  if (!bericht) return "";
  const namen = new Map((bericht.funktionen || []).map((f) => [f.id, f]));
  const gilt = (z) => (!z.gueltig_ab || z.gueltig_ab <= datum) && (!z.gueltig_bis || z.gueltig_bis >= datum);
  const nachPos = (a, b) => (namen.get(a.funktion_id)?.position ?? 0) - (namen.get(b.funktion_id)?.position ?? 0);
  const aktiv = (bericht.zuordnungen || []).filter(gilt).sort(nachPos);
  const haupt = [...new Set(aktiv.filter((z) => z.art === "haupt").map((z) => namen.get(z.funktion_id)?.name).filter(Boolean))];
  const vertr = [...new Set(aktiv.filter((z) => z.art === "vertretung").map((z) => namen.get(z.funktion_id)?.name).filter(Boolean))]
    .filter((n) => !haupt.includes(n));
  return [...haupt, ...vertr.map((n) => `${n} (${tt("Vertretung")})`)].join(" · ");
}

/**
 * @param {{ profil:string|null, nurLesen?:boolean, nameAnzeige?:string, bandMelden?:boolean,
 *           datum?:string, ansicht?:"jahr"|"monat"|"kw"|"tag", heute?:string, account?:object|null }} props
 *   profil null = soi ; nameAnzeige : le texte du titre (sinon « Mein Tagesbericht ») ;
 *   bandMelden : false = rien n'est annoncé à la bande (défaut : oui, sauf en nurLesen) ;
 *   datum / ansicht : le jour et la vue d'ouverture (PersonLeser, A7 : l'appelant change la `key`
 *   pour rouvrir) ; sans eux : aujourd'hui, et l'onglet gardé (Tag par défaut) ;
 *   heute : le jour de Berlin (par défaut aujourd'hui ; sert aux bancs).
 */
export default function MeinTagesbericht({ profil = null, nurLesen = false, nameAnzeige, bandMelden, datum: startDatum,
  ansicht: startAnsicht, heute: heuteProp, onSchwaerzen, vorratWelt = null, drole = "", planMontag = null, account = null }) {
  const heute = heuteProp || heuteIso();
  const speicherKey = nurLesen ? SPEICHER_KEY + ":lesen" : SPEICHER_KEY;
  // M8 heute (HOTFIX 27.11, demande de la propriétaire) : sous tagesbericht:design, SA saisie (ni lecture, ni profil
  //  d'un autre) s'ouvre TOUJOURS sur le jour d'aujourd'hui, vue Tag — la vue gardée (Monat, KW, Jahr) ne coûte plus un
  //  clic à l'entrée ; elle reste gardée pour le reste. Clé AUS : la vue gardée, comme hier.
  const [ansicht, setAnsichtRoh] = useState(() => (heuteDirekt(nurLesen, profil, startAnsicht) ? "tag" : ansichtLesen(speicherKey, startAnsicht)));
  const [datum, setDatum] = useState(() => (istTag(startDatum) ? startDatum : heute));
  const [infoOffen, setInfoOffen] = useState(false); const [lageSchritte, setLageSchritte] = useState(null);
  // Design n° 15 / 16 : les nœuds des cases de contexte, posés par React (ref) dans la charpente design ; AUS : jamais lus
  const [josanFach, setJosanFach] = useState(null);
  const [seitFach, setSeitFach] = useState(null);
  // train11 (clé design, vue Tag) : le jour ouvert tel qu'il est saisi (TagEditor → onLokal), pour « Diese Woche »
  const [lokal, setLokal] = useState(null);
  const melden = bandMelden === undefined ? !nurLesen : !!bandMelden;
  const basisId = useId();
  // lot Schrift : le crochet est toujours appelé (règle des hooks), mais le navigateur n'est lu que sous la clé, pour sa
  //  propre saisie (R1 du k97p : clé AUS, aucune lecture de tagesbericht:schrift*)
  let schriftAn = false;
  try { schriftAn = !nurLesen && !profil && tagesberichtDesignAn() === true; } catch { schriftAn = false; }
  const schrift = useSchrift(schriftAn);
  const datenschutzAn = tagesberichtDatenschutzAn();   // A+2 : sans la clé, l'écran d'hier
  const schnell = !nurLesen && tagesberichtSchnellAn();   // F1 : sans la clé, l'écran d'hier
  const vorratAn = !nurLesen && tagesberichtVorratAn();   // C1 : sans la clé (ou en lecture), l'écran d'hier
  const [geplantZusatz, setGeplantZusatz] = useState(null);   // C1 : le geste « In Geplant übernehmen » en attente
  const ablaufAn = !nurLesen && tagesberichtAblaufAn();   // G2 : sans la clé (ou en lecture), l'écran d'hier
  // HOTFIX (30.11, M3) : plus de netzAn ici — voir l'import retiré plus haut (l.69)
  // M3 h403 : le Vorschlag (HerkunftQuelle, le panneau) au Büro seul — un profil DONNÉ qui n'y a pas droit (la Leitung,
  //  ce qui n'est pas un profil du bureau ; le serveur les refuse : 42501) ne monte rien ; le Büro : aucune prop de plus
  //  (l'éditeur d'hier, à l'octet). Sans profil donné (l'app le donne toujours ; les bancs d'empreintes non) : l'éditeur d'hier.
  const vorschlagProp = drole && !vorschlagFuerKonto(drole, account) ? { vorschlagErlaubt: false } : {};   // M9 : et aucun profil du compte n'est la Leitung (l'UNION du serveur)
  const uebergabeNotiz = !nurLesen && !profil && tagesberichtUebergabeAn();   // D4 : sans la clé, l'écran d'hier
  // Konzept-Rest B : la Rückgabe-Notiz (clé tagesbericht:rueckgabe) vit dans la même case que l'Übergabe ; les deux clés
  //  AUS : `uebergabe` est celui d'hier, mêmes octets
  const rueckgabeAn = !nurLesen && !profil && rueckgabeAnSicher();
  const uebergabe = uebergabeNotiz || rueckgabeAn;

  // Seul un choix de la personne est gardé : la vue imposée par l'appelant (`ansicht`) ne l'écrase pas.
  const setAnsicht = (a) => { setAnsichtRoh(a); ansichtSchreiben(speicherKey, a); };

  const { von, bis } = zeitraum(ansicht, datum);
  // Un jour de plus avant `von` : la veille dont TagEditor reprend le « Geplant ». F1 (onglet Tag, sous la clé) :
  // 14 jours avant la grille — le dernier rapport et le Soll des 14 derniers jours.
  const leseVon = berlinTagPlus(von, schnell && ansicht === "tag" ? -14 : -1);
  const { bericht, laedt, fehler, neuLaden } = berichtZustand(useBericht(profil, leseVon, bis));
  const anzeige = nurZeitraum(bericht, von, bis); const lageDa = !nurLesen && !profil && ansicht === "tag" && tagLageAn(), lageRuf = lageDa ? { onGelesen: setLageSchritte } : {};
  const [j, m] = teile(datum);

  const tagOeffnen = (d) => { setDatum(d); setAnsicht("tag"); };
  const lageKopf = lageDa && bericht && !fehler && !laedt ? <TagLage bericht={bericht} heute={heute} gelesen={{ von: leseVon, bis }} schritte={ablaufAn ? lageSchritte : null} onTag={tagOeffnen} /> : null;
  const titel = nameAnzeige ? String(nameAnzeige) : tt("Mein Tagesbericht");
  const unter = [funktionenText(bericht, heute), nurLesen ? tt("Nur lesen") : ""].filter(Boolean).join(" · ");
  const panelId = `${basisId}-panel`;

  // La bande du Ressort : annoncée à chaque rendu (onglet actif à jour), jamais en lecture.
  const wahl = (x) => { if (ANSICHTEN.includes(x)) setAnsicht(x); };
  useModulBandMelden(BAND_VIEW, !melden ? null : {
    bereiche: BEREICHE, aktiv: ansicht, onWahl: wahl,
    // Design lot 7 (n° 2) : sous la clé, sans fonction, la bande dit la phrase du Ressort ; le Leitsatz reste en bas
    zentrale: { id: BAND_VIEW, linie: "doc", titel: "Mein Tagesbericht", satz: unter || (tagesberichtDesignAn() === true ? tt(MEIN_SATZ) : tt(LEITSATZ)) },
  });
  const bandDa = melden && bandTraegt();

  function reiterTaste(e) {
    const i = ANSICHTEN.indexOf(ansicht);
    const ziel = e.key === "ArrowRight" ? ANSICHTEN[(i + 1) % ANSICHTEN.length]
      : e.key === "ArrowLeft" ? ANSICHTEN[(i + ANSICHTEN.length - 1) % ANSICHTEN.length]
        : e.key === "Home" ? ANSICHTEN[0] : e.key === "End" ? ANSICHTEN.at(-1) : null;
    if (!ziel) return;
    e.preventDefault();
    setAnsicht(ziel);
    const knopf = e.currentTarget?.querySelector?.(`[data-ansicht="${ziel}"]`);
    if (knopf && typeof knopf.focus === "function") knopf.focus();
  }

  // DESIGN TB.2 lot 3 : sous tagesbericht:design, vue Tag, sa propre saisie — Meine Vertretung et les Aufträge du jour
  //  passent dans la colonne de contexte (décision n° 1 : la Vertretung et l'Übergabe, les Aufträge). AUS : rien ne change.
  let designFrueh = false;
  try { designFrueh = !nurLesen && !profil && ansicht === "tag" && tagesberichtDesignAn() === true; } catch { designFrueh = false; }
  // train11 : sous la clé seulement, le TagEditor dit le jour saisi à la carte de la semaine (AUS : aucune prop neuve)
  const lokalProp = designFrueh ? { onLokal: setLokal } : {};
  const kontext = { vertretung: null, auftraege: null }; let q2Ziele = false; try { q2Ziele = ansicht === "tag" && !nurLesen && !profil && q2An() === true; } catch { q2Ziele = false; }
  let inhalt;
  if (fehler) inhalt = <p className="tb-fehler" role="alert">{fehlerText(fehler)}</p>;
  else if (laedt || !bericht) inhalt = <p className="tb-hinweis" role="status">{tt("Tagesbericht wird geladen …")}</p>;
  else if (ansicht === "jahr")
    inhalt = <JahrAnsicht bericht={anzeige} jahr={j} heute={heute}
      onMonatOeffnen={(monat) => { setDatum(heute.slice(0, 7) === `${j}-${zwei(monat)}` ? heute : `${j}-${zwei(monat)}-01`); setAnsicht("monat"); }} />;
  else if (ansicht === "monat")
    inhalt = <MonatKalender key={`${j}-${m}`} bericht={anzeige} jahr={j} monat={m} heute={heute} fokusDatum={datum}
      onTagOeffnen={tagOeffnen} onKwOeffnen={(montag) => { setDatum(montag); setAnsicht("kw"); }} />;
  else if (ansicht === "kw") {
    inhalt = <KwLeiste key={montagVon(datum)} bericht={anzeige} datum={datum} heute={heute} fokusDatum={datum} onTagOeffnen={tagOeffnen} />;
    if (vorratAn) inhalt = <>{inhalt}<WochenVorrat bericht={bericht} heute={heute} datum={datum} welt={vorratWelt} drole={drole}
      planMontag={planMontag} onInGeplant={(x) => { setGeplantZusatz({ ...x, n: Date.now() }); tagOeffnen(x.datum); }} /></>;
  } else {
    // C1 : la ligne « In Geplant übernehmen » en attente, pour le jour ouvert seulement (clé tagesbericht:vorrat)
    const vorratZusatz = (vorratAn || q2Ziele) && geplantZusatz && geplantZusatz.datum === datum
      ? { geplantZusatz, onZusatzUebernommen: () => setGeplantZusatz(null) } : {};
    if (dialogAn())
      // B · Dialog (clé tagesbericht:dialog) : le même éditeur, avec le fil, « Braucht GF » et « Weitergeben »
      inhalt = <DialogTagRahmen profil={profil} bericht={bericht} datum={datum} nurLesen={!!nurLesen} onNeuLaden={neuLaden || undefined}
        onGespeichert={nurLesen ? undefined : () => { if (neuLaden) neuLaden(); }} heute={heute}
        {...(nurLesen && typeof onSchwaerzen === "function" ? { onSchwaerzen } : {})}
        {...(schnell ? { onTagOeffnen: tagOeffnen, lesebereich: { von: leseVon, bis } } : {})} {...vorratZusatz} {...lokalProp} {...vorschlagProp} />;
    else
      inhalt = <TagEditor bericht={bericht} datum={datum} nurLesen={!!nurLesen} onNeuLaden={neuLaden || undefined}
        onGespeichert={nurLesen ? undefined : () => { if (neuLaden) neuLaden(); }}
        {...(nurLesen && typeof onSchwaerzen === "function" ? { onSchwaerzen } : {})}
        {...(schnell ? { onTagOeffnen: tagOeffnen, lesebereich: { von: leseVon, bis } } : {})} {...vorratZusatz} {...lokalProp} {...vorschlagProp} />;
    // D3 : le bloc « Meine Vertretung » au-dessus du jour — jamais en lecture (la GF lit le rapport d'un autre)
    if (!nurLesen && vertretungAn()) {
      const mv = <MeineVertretung datum={datum} heute={heute} themen={bericht.themen || []} bericht={bericht} />;
      if (designFrueh) kontext.vertretung = mv;   // Design TB.2 lot 3 : dans la colonne de contexte (décision n° 1)
      else inhalt = <>{mv}{inhalt}</>;
    }
  }
  // G1 : les Aufträge du jour, sous la clé seulement (AUS : `inhalt` d'hier, le même élément)
  if (ansicht === "tag" && !nurLesen && bericht && !fehler && tagesberichtAuftragAn())
    if (designFrueh) kontext.auftraege = <AuftraegeBlock key={datum} datum={datum} heute={heute} />;   // Design TB.2 lot 3
    else inhalt = <><AuftraegeBlock key={datum} datum={datum} heute={heute} />{inhalt}</>;
  if (q2Ziele && bericht && !fehler && !laedt) { const zb = <ZieleDesTages key={`ziele-${datum}`} drole={drole} welt={vorratWelt} bericht={bericht} datum={datum} heute={heute} onInGeplant={(x) => setGeplantZusatz({ ...x, n: Date.now() })} />; if (designFrueh) kontext.ziele = zb; else inhalt = <>{zb}{inhalt}</>; }   // Z1 Q2 6.A3

  // F1 · règle 8 : les brouillons non envoyés d'AUTRES jours, de ce profil, sur cet appareil. FIX9 (nit TB.2) : le rendu
  // ne fait que LIRE ; les brouillons périmés de ce profil s'effacent dans un effet.
  const entwurfProfil = schnell && bericht && bericht.profil_id ? bericht.profil_id : null;
  useEffect(() => { if (entwurfProfil) entwuerfeListe(entwurfProfil); }, [entwurfProfil]);
  const entwuerfe = entwurfProfil
    ? entwuerfeListe(entwurfProfil, Date.now(), { raeumen: false }).filter((e) => !(ansicht === "tag" && e.datum === datum)) : [];
  const entwuerfeBand = entwuerfe.length ? (
    <div className="tb-entwuerfe" data-anker="tagesbericht.entwuerfe">
      <span>{tt("Nicht gesendete Entwürfe auf diesem Gerät:")}</span>
      {entwuerfe.map((e) => (
        <button key={e.datum} type="button" className="tb-knopf" onClick={() => tagOeffnen(e.datum)}>
          {tt("{TT.MM.} öffnen").replace("{TT.MM.}", tagMonat(e.datum))}
        </button>
      ))}
    </div>
  ) : null;
  // la case d'hier « Wer liest meinen Bericht? » : clé AUS, ou (A+2b r2) clé AN tant que les Angaben ne sont pas complètes
  const frage = nurLesen ? null : (
    <>
      <button type="button" className="tb-hinweis" data-anker="tagesbericht.datenschutz"
        aria-expanded={infoOffen} aria-controls={`${basisId}-datenschutz`} onClick={() => setInfoOffen((o) => !o)}>
        {tt(DATENSCHUTZ_FRAGE)}
      </button>
      {infoOffen ? <p className="tb-hinweis" id={`${basisId}-datenschutz`}>{tt(DATENSCHUTZ_TEXT)}</p> : null}
    </>
  );
  // la case du Hinweis (FIX8 + A+2b) : rien en lecture d'autrui ; sous la clé, DatenschutzTor (la carte Art. 13 si les
  // Angaben sont complètes, sinon la question d'hier) ; clé AUS : la question d'hier, le même fragment
  const hinweisTeil = nurLesen ? null : datenschutzAn ? <DatenschutzTor alt={frage} /> : frage;
  // la case entière (FIX8) : le bandeau des brouillons (F1) puis le Hinweis ; G2 y ajoute « Meine Ablauf-Schritte »
  const hinweisFach = entwuerfe.length ? <>{entwuerfeBand}{hinweisTeil}</> : hinweisTeil;

  // les blocs facultatifs après le panneau (E, E4, D4), chacun sous sa clé ; rendus dans la case des Ziele d'hier
  const nachPanel = [
    !nurLesen && zieleAn() ? <MeineZiele heute={heute} profilId={(bericht && bericht.profil_id) || null} bericht={bericht} /> : null,
    !nurLesen && zielgespraechAn() ? <MeinZielgespraech heute={heute} profilId={(bericht && bericht.profil_id) || null} /> : null,
    uebergabe ? <UebergabeNotiz notizAn={uebergabeNotiz} /> : null,
  ].filter(Boolean);
  // DESIGN TB.2 lot 2 — clé tagesbericht:design, vue « Tag », sa propre saisie seulement (jamais en lecture d'un autre).
  //  Le TRAVAIL à gauche (le panneau), le CONTEXTE à droite (360 px, ≥ 1024 px) : en haut la case du Hinweis et des
  //  Ablauf-Schritte, puis l'Übergabe-Notiz ; en bas Meine Ziele et Mein Zielgespräch. Sous 1024 px, une colonne dans
  //  l'ordre de la décision n° 3 (Hinweis, Übergabe, le jour, Ziele, Zielgespräch). Le Leitsatz passe EN BAS (n° 2).
  //  Clé AUS : le return ci-dessous, inchangé (mêmes octets, mêmes useId).
  // DESIGN TB.2 lot 4 (décision n° 2) : en lecture (Lesen, la GF) et hors vue Tag, le Leitsatz passe aussi EN BAS.
  //  Clé AUS : faux, le return d'hier aux mêmes octets.
  // R1 du k97p M3 (2cos) : sa propre saisie, clé AN — UNE seule charpente pour Tag, KW, Monat et Jahr (seul data-tag
  //  change) : changer de vue ne démonte plus la tablist (le focus des flèches reste) ni l'Übergabe (la saisie reste).
  //  Hors Tag, .tb-zwei reste en une colonne (Hinweis et Übergabe, la vue, Ziele). Lecture d'un autre : designLesen.
  let designEigen = false;
  try { designEigen = !nurLesen && !profil && tagesberichtDesignAn() === true; } catch { designEigen = false; }
  let designLesen = false;
  try { designLesen = !designEigen && tagesberichtDesignAn() === true; } catch { designLesen = false; }
  if (designEigen) {
    const oben = uebergabe ? nachPanel.slice(-1) : [];
    const unten = uebergabe ? nachPanel.slice(0, -1) : nachPanel;
    // NIT1 (L4) / NIT-C (L5/L6) : posés un par un ({oben[0]}, {unten[0]}{unten[1]}), jamais en tableau sans key
    const navi = <PeriodenNavi ansicht={ansicht} datum={datum} istHeute={datum === heute}
      onZurueck={() => setDatum((d) => verschieben(ansicht, d, -1))}
      onVor={() => setDatum((d) => verschieben(ansicht, d, 1))}
      onHeute={() => setDatum(heute)} />;   // A2 23.12 : nommée, la même place
    return (
      <div className="tb-modul" data-design="ja" data-band={bandDa ? "ja" : undefined} data-tagkopf={designFrueh && !fehler ? "ja" : undefined} {...schrift.attribute} {...breitAttr()}>
        {/* 2e passe (n° 8) : vue Tag, sa saisie, clé design — la date et ses flèches ‹ › vivent dans l'en-tête du jour
          (TagEditor) : data-tagkopf, posé ICI selon la vue, fait taire la barre de période d'au-dessus (hier : :has dans la
          feuille). La barre reste MONTÉE (même charpente d'enfants pour Tag, KW, Monat, Jahr : R1) ; en cas d'erreur de
          lecture l'en-tête du jour manque, data-tagkopf aussi, et la barre revient : jamais bloqué sur un jour. */}
        {bandDa ? null : (
          <div className="tb-kopf" data-repli="ja">
            <h2 className="tb-kopf-titel">{titel}</h2>
            {unter ? <span className="tb-kopf-unter">{unter}</span> : null}
          </div>
        )}
        {bandDa ? null : <div className="tb-werkzeug" role="tablist" aria-label={tt("Ansicht wählen")} onKeyDown={reiterTaste}>
          {ANSICHTEN.map((a) => (
            <button key={a} type="button" role="tab" data-ansicht={a} id={`${basisId}-${a}`}
              className={a === ansicht ? "tb-reiter tb-reiter-aktiv" : "tb-reiter"}
              aria-selected={a === ansicht} aria-controls={panelId} tabIndex={a === ansicht ? 0 : -1}
              onClick={() => setAnsicht(a)}>
              {tt(REITER_TEXT[a])}
            </button>
          ))}
        </div>}
        {lageDa ? <>{lageKopf}{navi}</> : navi}
        <div className="tb-zwei" data-tag={designFrueh ? "ja" : undefined} data-kw={ansicht === "kw" ? "ja" : undefined}>
          <div className="tb-zwei-oben" role="complementary" aria-label={tt("Kontext des Tages")}>
            {/* DESIGN3 (M3, audit n° 13) : en tête, seulement les brouillons (F1) et les Ablauf-Schritte ; « Wer liest meinen
                Bericht? » descend EN BAS de la colonne (case [data-zwei=fuss], hors contrat §4 : un attribut, pas une classe) */}
            {ablaufAn ? <>{entwuerfeBand}<MeineAblaufSchritte heute={heute} {...lageRuf} /></> : entwuerfeBand}
            {kontext.vertretung}
            {/* DESIGN3 (audit n° 2) : l'Übergabe/Rückgabe vit dans la vue Tag seulement. Hors Tag elle reste MONTÉE mais
                cachée (hidden) : une note en cours de saisie survit au passage par KW, Monat ou Jahr (R1 du k97p). */}
            {oben[0] ? <div data-zwei="uebergabe" data-anker="tagesbericht.uebergabe-fach" hidden={ansicht !== "tag" ? true : undefined}>{oben[0]}</div> : null}
            {kontext.auftraege}{kontext.ziele}
          </div>
          {/* Design n° 16 : « Seit deinem letzten Bericht » (+ « Aus dem Cockpit »), UN bloc rempli par TagEditor (portail) —
              au bureau en tête de la colonne de contexte, au téléphone juste avant le jour ; vide : display none (R1) */}
          <div className="tb-zwei-seit" ref={setSeitFach} />
          <div className="tb-zwei-arbeit" role={bandDa ? "region" : "tabpanel"} id={panelId}
            aria-labelledby={bandDa ? undefined : `${basisId}-${ansicht}`}
            aria-label={bandDa ? `${titel} · ${tt(REITER_TEXT[ansicht])}` : undefined}>
            {/* Lot « Schrift » → M9 schrift2 (demande de la GF) : « Schrift » et « Größe » ne sont plus au-dessus du jour,
                mais dans la barre d'outils de CHAQUE Kasten (ThemaKarte → SchriftWahl kompakt) ; le réglage reste unique */}
            {/* DESIGN3 n° 3 : l'en-tête du jour de la maquette Main porte la grande date et ses flèches ‹ › (TagEditor les rend
                sous ce contexte ; la barre de période d'au-dessus se tait alors, par la feuille) */}
            <KontextFachContext.Provider value={designFrueh ? { josan: josanFach, seit: seitFach, navi: {
              zurueck: () => setDatum((d) => verschieben("tag", d, -1)), vor: () => setDatum((d) => verschieben("tag", d, 1)),
              heute: datum === heute ? null : () => setDatum(heute) } } : null}>{inhalt}</KontextFachContext.Provider>
            {designFrueh && !fehler && !laedt && bericht ? <TastenHinweis /> : null}
          </div>
          {/* Design n° 15 : la carte du soir de Josan (TagEditor, portail) — une case TOUJOURS là (R1), vide hors vue Tag
              et avant 16 h (display none) ; au bureau dans la colonne de contexte sous la semaine, au téléphone sous le jour */}
          <div className="tb-zwei-josan" ref={setJosanFach} />
          {/* Design lot 8 : la semaine en miniature — une case TOUJOURS là (Tag, KW, Monat, Jahr : la même charpente, R1),
              remplie dans la vue Tag seulement, avec le rapport DÉJÀ lu (la grille du mois couvre la KW : aucune lecture
              de plus). Au bureau la feuille la pose dans la colonne de contexte sous les Aufträge (décision n° 1) ; en
              une colonne, après le jour (la décision n° 3 ne la place pas). Vide : display none. */}
          <div className="tb-zwei-woche">
            {designFrueh && !fehler && !laedt && bericht
              ? <MiniWoche bericht={bericht} datum={datum} heute={heute} onTagOeffnen={tagOeffnen} onKwOeffnen={() => setAnsicht("kw")}
                lokal={lokal && lokal.datum === datum ? lokal : null} />
              // M8 design3, 2e passe (audit n° 4) : vue KW, la colonne de droite de la planche « Woche » — « Noch offen » et
              // « So wirkt der Vorrat », avec le rapport DÉJÀ lu (aucune lecture de plus) ; « Meine Ziele » vient dessous
              : ansicht === "kw" && !fehler && !laedt && bericht
                ? <KwSeite bericht={bericht} datum={datum} heute={heute} vorrat={!!vorratAn} onTagOeffnen={tagOeffnen} />
                : null}
          </div>
          {unten.length ? <div className="tb-zwei-unten" role="complementary" aria-label={tt("Ziele und Zielgespräch")}>{unten[0]}{unten[1]}</div> : null}
          {/* DESIGN3 (audit n° 13) : « Wer liest meinen Bericht? » (ou, clé datenschutz, DatenschutzTor) EN BAS de la colonne
              de contexte, comme la maquette Main ; en une colonne, après les Ziele. 2e passe (gérante, 27.11) : clé
              datenschutz AUS, PLUS de lien « Datenschutz & meine Daten » — « Meine Daten » y menait au refus 42501, et le
              seul texte Datenschutz que le client a sans appel serveur est celui que « Wer liest … » ouvre déjà, en
              lecture (le Art. 13 complet attend les Angaben de la GF, une lecture serveur). Un lien ne mène jamais à une erreur. */}
          <div data-zwei="fuss" data-anker="tagesbericht.kontext-fuss">{hinweisTeil}</div>
        </div>
        <p className="tb-leitsatz tb-leitsatz-fuss">{tt(LEITSATZ)}</p>
        {breitStil()}
      </div>
    );
  }
  const fachUnten = ablaufAn ? <>{hinweisFach}<MeineAblaufSchritte heute={heute} {...lageRuf} /></> : hinweisFach;   // A2 23.12 : la même case, nommée
  return (
    <div className="tb-modul" data-nur-lesen={nurLesen ? "ja" : undefined} data-band={bandDa ? "ja" : undefined}>
      {bandDa ? null : (
        <div className="tb-kopf" data-repli="ja">
          <h2 className="tb-kopf-titel">{titel}</h2>
          {unter ? <span className="tb-kopf-unter">{unter}</span> : null}
        </div>
      )}
      {designLesen ? null : <p className="tb-leitsatz">{tt(LEITSATZ)}</p>}
      {/* FIX8 : UNE seule case pour le Hinweis (A+2) et le bandeau des brouillons (F1), celle de « Wer liest meinen
          Bericht? » avant A+2 — clé tagesbericht:datenschutz AUS et sans brouillon : le même fragment à la même place,
          aucun enfant de plus dans div.tb-modul, donc les mêmes useId (TagEditor compris) et les mêmes octets */}
      {/* G2 : « Meine Ablauf-Schritte » partage la MÊME case (clé AUS : la case d'hier, mêmes useId, mêmes octets) */}
      {lageDa ? <>{lageKopf}{fachUnten}</> : fachUnten}
      {bandDa ? null : <div className="tb-werkzeug" role="tablist" aria-label={tt("Ansicht wählen")} onKeyDown={reiterTaste}>
        {ANSICHTEN.map((a) => (
          <button key={a} type="button" role="tab" data-ansicht={a} id={`${basisId}-${a}`}
            className={a === ansicht ? "tb-reiter tb-reiter-aktiv" : "tb-reiter"}
            aria-selected={a === ansicht} aria-controls={panelId} tabIndex={a === ansicht ? 0 : -1}
            onClick={() => setAnsicht(a)}>
            {tt(REITER_TEXT[a])}
          </button>
        ))}
      </div>}
      <PeriodenNavi ansicht={ansicht} datum={datum} istHeute={datum === heute}
        onZurueck={() => setDatum((d) => verschieben(ansicht, d, -1))}
        onVor={() => setDatum((d) => verschieben(ansicht, d, 1))}
        onHeute={() => setDatum(heute)} />
      <div role={bandDa ? "region" : "tabpanel"} id={panelId}
        aria-labelledby={bandDa ? undefined : `${basisId}-${ansicht}`}
        aria-label={bandDa ? `${titel} · ${tt(REITER_TEXT[ansicht])}` : undefined}>
        {inhalt}
      </div>
      {/* E (Ziele), E4 (Zielgespräch) et D4 (Übergabe), APRÈS le panneau, dans UNE seule case — celle des Ziele d'hier
          (intégration TB.2 int2) : une case d'enfant de plus décale l'useId de tout le panneau (MeineVertretung sous la clé
          vertretung) ; clés E4/D4 AUS = l'arbre d'hier aux mêmes octets, Ziele seuls = le même élément à la même place. */}
      {/* Design lot 4 : le Leitsatz du bas vit DANS cette case (aucune case d'enfant de plus : les mêmes useId sous AUS) ;
          NIT1 (L4) : les blocs un par un, comme le chemin AUS — un tableau sans key fâchait React sous la clé */}
      {designLesen ? <>{nachPanel[0]}{nachPanel[1]}{nachPanel[2]}<p className="tb-leitsatz tb-leitsatz-fuss">{tt(LEITSATZ)}</p></>
        : nachPanel.length === 0 ? null : nachPanel.length === 1 ? nachPanel[0] : <>{nachPanel[0]}{nachPanel[1]}{nachPanel[2]}</>}
    </div>
  );
}
