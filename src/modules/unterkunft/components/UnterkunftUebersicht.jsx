// ============================================================
//  VUE ① — ÜBERSICHT (Konzept 07.08 §9.1) : l'état du parc en un regard.
//  · Kapazität gesamt / untergebracht / frei (§8)
//  · Miete du mois : Soll · genutzt · LEERSTAND visible (§13)
//  · ce qui coûte pour rien (Verschwendung, doubles, arriérés)
//  · Verträge : échéance ET deadline de résiliation (§11.4)
//  · Zahlungen : Fällig / Überfällig (§5D)
//  Les rappels d'écran partent en notifications à id DÉTERMINISTE :
//  ils se remplacent, ne s'empilent jamais (règle 19).
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx"; import { useUkFehlt } from "../ungelesen.js";   // S2 24.12
import { tt } from "../../../i18n.js"; import { nachfassKnopfZeigen, nachfassWer } from "../nachfassRecht1223.js"; import { SucheAufgabenTafel } from "./UnterkunftSucheAufgaben.jsx";
// 04.09.2026 (formatage) — `prozent` existait et cet écran ne l'appelait pas :
// il écrivait « 7.14 % genutzt », un point là où toute la maison met une
// virgule. `C` remplace les six couleurs posées en dur dans le JSX (dont un
// `#B06A22` que la palette a relevé à `C.amber` le 04.09 pour le contraste).
import { euro, prozent } from "../../../lib/format.js";
import { C } from "../../../styles.js"; import { lesbar } from "../../../lib/farbeLesbar.js";
// 05.09.2026 · S53 — `isoDay` borne la fenêtre du doublon à la fin du mois
// affiché : la bannière voit ce qui est ÉCRIT, pas seulement ce qui est ce soir.
import { monthKey, heuteIso as heute, isoDay } from "../../../lib/dates.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { UNTERKUNFT_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »
import { notificationsRepository } from "../../notifications/repository.js"; import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js"; const UEBERSICHT_TOR = waechterTor();   // AUD-D12-006 (04.11.2026)
import { unterkunftRepository,
  UNTERKUNFT_ZAHLUNG_EMPFAENGER, UNTERKUNFT_VERTRAG_EMPFAENGER,
  // n°318 — la liste des destinataires de l'avis de capacité : c'est
  // `pruefeKapazitaet` qui la possède, et le balayage doit composer les MÊMES
  // ids que l'émetteur, sinon il ne retrouve pas ce qu'il cherche à retirer.
  UNTERKUNFT_KAPAZITAET_EMPFAENGER,
  // 05.09.2026 · S98 — la relance 168 h : l'id, le destinataire et la phrase
  // appartiennent au dépôt (même leçon que le n°318). Cet écran ne compose
  // aucune chaîne : il APPELLE l'autorité et balaie ce qu'elle nomme.
  nachfassGlocken, UK_NACHFASS_PRAEFIX, UK_NACHFASS_TYP } from "../repository.js";
import { verschwendung, doppelBelegungen, unterkunftImpakt,
  kapazitaetsBilanz, aufteilungJeBaustelle, zahlungStatus, zahlungDifferenz, vertragFortgesetzt,
  kuendigungsDeadline, unterkunftStatus,
  // Konzept Optimierung 08.08 §4.4 — les trois services d'optimisation.
  auslastungsScore, AUSLASTUNG_WORT, unterkunftZusammenlegung,
  kuendigungsEmpfehlung,
  // §13 — l occupation en pourcentage (inventaire 08.08 : jamais appelee).
  sollIstLeerstand, kostenProNacht, belegungSagen, kapazitaetGesamt,
  // n°256 — le total du KPI des échéances, écrit une seule fois.
  fristenImBlick,
  // 05.09.2026 · S98 — « armée pour B3/B4 seulement, B1/B2 muets ».
  nachfassLage, NACHFASS_STUNDEN,
  // 24.09.2026 · n°453 — le titre de la cloche de contrat : il dit la DATE,
  // jamais un compte à rebours. La règle vit dans le module, pas dans ce JSX.
  vertragGlockeTitel,
  // 04.11.2026 · AUD-D12-001/002/005/009 — une dette par ligne, deux baux et
  // les affectations en double nommés, les dates en allemand.
  rueckstandOhneFaelligkeit, vertragsUeberschneidungen, zuordnungDoppel, datumDe, leerstandStatistikAbweichung } from "../logic.js";

// ============================================================
//  n°316 — LA MARQUE DE CET ÉMETTEUR : le préfixe de ses ids et les types
//  qu'il écrit. L'émission et le RETRAIT lisent les mêmes constantes ; deux
//  listes séparées finissent par diverger, et c'est cette divergence-là qui
//  laisse une cloche affirmer un fait périmé (n°266, `hinfaelligeMeldungIds`).
//  Le préfixe est la signature : sans lui on retirerait les messages du même
//  type écrits par quelqu'un d'autre (envoi manuel, seed, trigger serveur).
// ============================================================
const UK_ZAHLUNG_PRAEFIX = "uk-zahlung:";
const UK_ZAHLUNG_TYPEN = ["unterkunft_zahlung_faellig", "unterkunft_zahlung_ueberfaellig"];
const UK_VERTRAG_PRAEFIX = "uk-vertrag:";
const UK_VERTRAG_TYPEN = ["unterkunft_vertrag_ablauf", "unterkunft_kuendigungsfrist"];
// n°318 — la marque de l'avis de capacité. Il n'est pas émis ici : le geste
// l'écrit (`unterkunft/repository.js#pruefeKapazitaet`). Cet écran ne prend en
// charge que sa SORTIE — voir le bloc n°318 plus bas.
const UK_KAP_PRAEFIX = "uk-kap:";
const UK_KAP_TYPEN = ["unterkunft_kapazitaet_unzureichend"];
// 05.09.2026 · S98 — la quatrième famille. Le préfixe et le type viennent du
// dépôt, jamais d'une chaîne recopiée : l'émetteur (ici), le retrait (ici) et
// la porte qui répond (`nachfassBestaetigen`) doivent nommer le MÊME id.
const UK_NACHFASS_TYPEN = [UK_NACHFASS_TYP];

// ============================================================
//  04.09.2026 · RÈGLE (2) DE PROPRIETAIRE — « toute tuile qui résume un objet
//  s'ouvre ». Audit C-10 : « Cinq alertes financières, zéro clic. »
//
//  Chaque `.drow` de cet écran NOMME une Unterkunft précise et un montant
//  — « Miete offen 1 200 € », « doppelte Miete für denselben Kopf »,
//  « Vertrag endet in 9 Tagen ». Le lecteur qui voit la perte devait
//  ensuite retrouver la maison de mémoire, dans un autre onglet.
//
//  Les props d'ouverture sont écrites UNE fois ici : `role="button"`,
//  `tabIndex`, Entrée ET Espace (avec `preventDefault`, sinon Espace fait
//  défiler la page sous les doigts). Même patron que
//  `koordination/logic.js:447` — recopié plutôt qu'importé pour ne pas
//  faire dépendre le module Unterkunft du module Koordination.
// ============================================================
// ============================================================
//  04.09.2026 · FORMATAGE — LA LIGNE D'ALERTE EN TROIS COLONNES.
//
//  Proprietaire, 17 h 20 : « les dashboards doivent être mieux formatés, ainsi que
//  les textes ». Mesuré à l'écran : chaque proposition tenait sur UNE phrase
//  de 150 à 200 caractères — « P-TEST51-TEILBELEGT: 1/4 · P-TEST49-Unterkunft:
//  0/4 — 1 Mitarbeiter passen in P-TEST49-Unterkunft (spart 1000,00 €/Monat) »
//  — qui débordait la section par la droite.
//
//  La maison a déjà sa forme pour cela (`.drow` : chip · `.w150` · `.grow` ·
//  valeur en tabular). Il manquait de quoi la remplir : les règles composent
//  un texte qui NOMME la maison en tête et ADJOINT le montant en queue. Ces
//  deux helpers ne réécrivent rien — ils retirent du détail ce qui part dans
//  sa propre colonne, à partir du morceau EXACT que la règle vient d'écrire.
//  `logic.js` reste seule autorité du texte (aucun `frage()`, aucun calcul).
// ============================================================
/** « Haus Nord: leer — 1.200,00 €/Monat » → « leer — 1.200,00 €/Monat ».
 *  Le nom a sa colonne en gras ; il ne se lit pas deux fois. */
function ohneNamen(text, name) {
  const s = String(text || ""), p = String(name || "") + ":";
  return name && s.startsWith(p) ? s.slice(p.length).trim() : s;
}
/** Ôte du détail le morceau que la règle a composé pour le montant — celui-là
 *  même, jamais une expression qui devinerait. */
function ohneStueck(text, stueck) {
  return String(text || "").replace(stueck, "").trim();
}
/** `.kv` ne se coupe pas (`white-space:nowrap`, loi de la maison) : un montant
 *  à six chiffres passerait donc sous le bord de la tuile. `.kv.long` est la
 *  variante que `styles.js` tient déjà pour ce cas — on la nomme au lieu de
 *  poser une taille en px. */
function langerWert(text) {
  return String(text || "").length > 11 ? "kv long" : "kv";
}

function klickbar(oeffnen) {
  return {
    role: "button",
    tabIndex: 0,
    onClick: oeffnen,
    onKeyDown: (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); oeffnen(); }
    },
  };
}

export default function UnterkunftUebersicht({ unterkuenfte = [], zuordnungen = [], sucheAufgaben = [],
  vertraege = [], zahlungen = [], regeln = {}, baustellen = [], geladen = false,
  // C-10 — la porte. L'écran ne sait pas naviguer : il rend la ligne
  // ouvrable et laisse le cockpit (UnterkunftBereich) décider où ça mène.
  oeffneHaus = null,
  // 05.09.2026 · S98 — la relance 168 h se RÉPOND ici. Le geste a besoin de
  // savoir QUI parle (Verlauf) et sous quel rôle (garde de la porte) ; le
  // toast dit ce qui s'est passé. Sans ces trois-là, le panneau ne serait
  // qu'une lecture de plus.
  toast = null, akteur = "Unterkunft", drole = "unterkunft", schreibRechte = null }) {   /* UK-07 (08-B7) : la surcharge des Stammdaten, AUS unterkunft:schreibrechte */
  /** La ligne d'alerte devient une porte — seulement si elle porte un id
   *  et si quelqu'un sait l'ouvrir. Sans les deux, elle reste du texte :
   *  un `role="button"` qui ne fait rien est pire que pas de bouton. */
  const drowProps = (hausId) => (oeffneHaus && hausId
    ? { className: "drow klickbar",
      title: tt("Öffnen — die Unterkunft, ihre Belegung und ihre Zahlungen"),
      ...klickbar(() => oeffneHaus(hausId)) }
    : { className: "drow" });
  const monat = monthKey(heute());   // MOD-1111 : le mois de BERLIN
  const tag = heute(); const fehlt = useUkFehlt(), belegungFehlt = fehlt("haus", "zuordnung"), mieteFehlt = fehlt("haus", "vertrag"), leerFehlt = fehlt("haus", "zuordnung", "vertrag"), geldFehlt = fehlt("haus", "vertrag", "zahlung");   // was nicht gelesen ist, steht als « – » da, nie als 0

  // §8 — la capacité GLOBALE : Kapazität − untergebracht = frei.
  // R33 : dieselbe Regel wie die Hauskarte (logic.js#kapazitaetGesamt) — die
  // Belegungen des Tages zählen mit, n°106 (Überbuchung je Haus) bleibt.
  const kap = useMemo(() => kapazitaetGesamt(unterkuenfte, zuordnungen, tag), [unterkuenfte, zuordnungen, tag]);
  // n°99 : une seule règle pour dire une occupation — voir logic.js.
  const sagen = useMemo(() => belegungSagen(kap), [kap]);

  // §13 — le mois en cours : Soll total et Leerstand VISIBLE.
  const kosten = useMemo(() => {
    let soll = 0, leerstand = 0, naechte = 0;
    for (const u of unterkuenfte) {
      const s = unterkunftStatus(u, zuordnungen, tag);
      if (s === "Beendet") continue;
      const t = aufteilungJeBaustelle({ unterkunft: u, zuordnungen, monat, vertraege });
      soll += t.betragMonat; leerstand += t.leerstand.betrag; naechte += t.naechtePlaetze || 0;
    }
    const r2 = (x) => Math.round(x * 100) / 100;
    return { soll: r2(soll), leerstand: r2(leerstand), naechte };
  }, [unterkuenfte, zuordnungen, vertraege, monat, tag]);

  // §13 — « Kosten pro Mitarbeiter und Nacht ». `kostenProNacht` existait et
  // n'était appelée par personne (inventaire 08.08) : elle n'avait aucune
  // source pour les nuits. Le dénominateur vient maintenant du MÊME calcul
  // que les montants (`naechtePlaetze`), jamais d'un second comptage.
  const proNacht = useMemo(() => kostenProNacht(kosten.soll, kosten.naechte),
    [kosten.soll, kosten.naechte]);

  // §13 DU CONCEPT, l'exemple mot pour mot : « Monatskosten 3000 · Kapazität
  // 10 · untergebracht 6 → 60 % / 40 % ». `sollIstLeerstand` calculait cela
  // depuis toujours et n'était appelée par PERSONNE (inventaire 08.08).
  //
  // ATTENTION — on n'affiche QUE les pourcentages. Le montant de Leerstand
  // reste celui de `kosten` (nuits × places, qui tient compte des périodes) :
  // deux chiffres d'argent pour la même vacance finiraient par diverger,
  // exactement ce que l'avertissement ci-dessous interdit. Ici c'est une
  // lecture D'AUJOURD'HUI, dite comme telle, à côté du mois.
  const belegungHeute = useMemo(() => sollIstLeerstand({
    soll: kosten.soll, kapazitaet: kap.kapazitaet, tatsaechlich: kap.tatsaechlich,
  }), [kosten.soll, kap.kapazitaet, kap.tatsaechlich]);

  // n°113 + le repérage : ce qui coûte pour rien.
  // AUDIT G05 : ces trois-la lisaient l'ANCIEN modele pendant que le bloc
  // ci-dessus lisait le nouveau. Le meme ecran affichait « 11/30 belegt »
  // puis « leer — 3 000 EUR/Monat fuer niemanden ». Meme source pour tous.
  // n°255 : la fenêtre d'alerte est la RÈGLE, ici aussi — `unterkunftImpakt`
  // la tenait en dur (60) pendant que le panneau d'à côté suivait le réglage.
  const impakt = useMemo(() => unterkunftImpakt(unterkuenfte, tag, zuordnungen, vertraege,
    regeln.vertragWarnTage),
  [unterkuenfte, tag, zuordnungen, vertraege, regeln.vertragWarnTage]);
  // n°100 : sans `vertraege`, ce panneau chiffrait en euros sur `kostenMonat`
  // — un champ que plus aucun écran ne renseigne. Il annonçait « 0,00 € je
  // Kopf » sur une maison à 3 000 €, dix lignes sous le KPI qui le disait.
  const fundeRoh = useMemo(() => verschwendung(unterkuenfte,
    { datum: tag, baustellenAktiv: baustellen, warnTage: regeln.vertragWarnTage,
      // n°255 : le seuil de sous-occupation aussi — il était en dur à 0,5 dans
      // `verschwendung` pendant que le verdict `stufe` lisait le réglage.
      warnAuslastung: regeln.warnAuslastung, zuordnungen, vertraege }),
  [unterkuenfte, baustellen, tag, regeln.vertragWarnTage, regeln.warnAuslastung,
    zuordnungen, vertraege]);
  // ============================================================
  //  05.09.2026 · S53 — LA BANNIÈRE NE VOYAIT QUE CE SOIR.
  //
  //  Le doublon mesuré en S53 court du 14 au 18.09 ; il a été écrit le
  //  05.09. Neuf jours durant, cette ligne serait restée muette sur un
  //  double loyer DÉJÀ ENGAGÉ — pour s'allumer le matin du 14, quand les
  //  deux maisons sont payées et qu'il est trop tard pour déplacer
  //  quelqu'un. Un avertissement qui n'arrive qu'après la dépense n'avertit
  //  personne.
  //
  //  La fenêtre s'arrête à la fin du mois affiché : c'est l'horizon que
  //  cet écran chiffre déjà partout ailleurs (mosaïque, Soll, Leerstand).
  //  Regarder plus loin ferait crier une bannière sur un mois dont aucun
  //  euro n'est encore posé ici.
  // ============================================================
  const monatsEnde = useMemo(() => {
    const [j, m] = String(monat).split("-").map(Number);
    return j && m ? isoDay(new Date(j, m, 0)) : tag;
  }, [monat, tag]);
  const doppel = useMemo(() => doppelBelegungen(unterkuenfte, tag, { bis: monatsEnde }),
    [unterkuenfte, tag, monatsEnde]);
  const rueckstaendeRoh = useMemo(() => unterkuenfte
    .map((u) => ({ u, stand: rueckstandOhneFaelligkeit(u, monat, zahlungen, vertraege) }))   // AUD-D12-009
    .filter((x) => x.stand.summeOffen > 0), [unterkuenfte, monat, zahlungen, vertraege]);
  // AUD-D12-001 : deux contrats sur le même mois — décision Q2 (04.11) : le
  // Soll compte les deux, comme le plan ; ne reste NOMMÉ qu'un plan ≠ Soll.
  const ueberschneidungenRoh = useMemo(() => vertragsUeberschneidungen(unterkuenfte, vertraege, zahlungen, monat),
    [unterkuenfte, vertraege, zahlungen, monat]);
  // AUD-D12-002 : une affectation posée deux fois ne compte qu'une fois ; la
  // copie se montre pour être terminée.
  const zuordnungKopienRoh = useMemo(() => zuordnungDoppel(zuordnungen || []), [zuordnungen]);
  // AUD-D17-009 : la maison vide ici est imputée à un chantier par la
  // Statistik (Wortlaut 45) — l'écart se DIT, le montant ne change pas.
  const statistikAbweichungRoh = useMemo(() => leerstandStatistikAbweichung(unterkuenfte, zuordnungen, vertraege, monat),
    [unterkuenfte, zuordnungen, vertraege, monat]);

  // ============================================================
  //  05.09.2026 · S98 — LA RELANCE 168 h, LÀ OÙ LE SCÉNARIO LA LIT.
  //
  //  Tableau d'impact, ligne « Unterkunft (cloche) » : « relance 168 h armée
  //  pour B3/B4 seulement · où on le lit : UnterkunftUebersicht · valeur
  //  attendue : 2 armées, B1/B2 muets ». Le mesureur a rendu la cellule NON
  //  LUE : il n'y avait rien à lire — ni panneau, ni chiffre, ni mot.
  //
  //  DEUX ÉTATS, DEUX MOTS, et c'est tout le sujet de la cellule :
  //   · ARMÉE  — le lit est occupé, l'échéance court. Elle se COMPTE, elle
  //     ne sonne pas. C'est ce que le scénario appelle « armée ».
  //   · MUET   — le lit n'a pas d'occupation ce jour-là. On le NOMME quand
  //     même : « B1/B2 muets » est une lecture, pas une absence de lecture ;
  //     un panneau qui tait les lits vides ne prouve pas qu'ils se taisent.
  //  La règle est celle du dépôt (`nachfassLage`), jamais un second calcul.
  // ============================================================
  const nachfass = useMemo(() => unterkuenfte
    .map((u) => ({ u, lage: nachfassLage(u, tag) }))
    .filter((x) => x.lage.scharf.length > 0 || x.lage.stumm.length > 0),
  [unterkuenfte, tag]);
  const nachfassZahl = useMemo(
    () => nachfass.reduce((s, x) => s + x.lage.scharf.length, 0), [nachfass]);
  const nachfassFaellig = useMemo(
    () => nachfass.reduce((s, x) => s + x.lage.scharf.filter((z) => z.faellig).length, 0),
    [nachfass]);
  // Le geste en cours : un bouton qui reste cliquable pendant son écriture
  // en écrit deux (la leçon du double tap de S98, côté Antrag).
  const [nachfassLaeuft, setNachfassLaeuft] = useState("");
  const nachfassen = async (hausId, z) => {
    if (nachfassLaeuft) return;
    setNachfassLaeuft(z.belegungId);
    try {
      await unterkunftRepository.nachfassBestaetigen(hausId, z.belegungId,
        nachfassWer(akteur, drole, schreibRechte));   // unterkunft:nachfassen_nach_recht_1223
      toast && toast("✓ " + tt("Belegung nachgefasst — weiterhin aktuell"));
    } catch (e) {
      toast && toast(e.message, "err");
    } finally { setNachfassLaeuft(""); }
  };

  // §5D — les échéances de la clé sœur : Fällig aujourd'hui, Überfällig.
  const faelligkeiten = useMemo(() => (zahlungen || [])
    .map((z) => ({ z, status: zahlungStatus(z, tag) }))
    .filter((x) => ["Fällig", "Überfällig", "Teilbezahlt", "In Klärung"].includes(x.status)),
  [zahlungen, tag]);

  // §11.4 — contrats : fin ET deadline de résiliation dans la fenêtre réglée.
  const vertragsAlarm = useMemo(() => {
    // BUGS-947 · S197-1 — UN ZÉRO RÉGLÉ EST UN RÉGLAGE, PAS UN SILENCE.
    // `+x || 60` ramenait à 60 jours tout ce qui vaut faux : le 0 que la
    // chefin pose pour ÉTEINDRE l'avertissement rallumait la fenêtre la plus
    // large qui soit. Le défaut ne se prend donc plus que sur une absence
    // (null, undefined, champ vidé) ou sur un illisible.
    const warnRoh = regeln.vertragWarnTage;
    const warnZahl = warnRoh == null || String(warnRoh).trim() === "" ? NaN : Number(warnRoh);
    const warnTage = Number.isFinite(warnZahl) && warnZahl >= 0 ? warnZahl : 60;
    const out = [];
    for (const v of vertraege || []) {
      if ((v.status || "Aktiv") === "Beendet" || v.status === "Storniert" || vertragFortgesetzt(v, vertraege)) continue;
      const haus = unterkuenfte.find((u) => u.id === v.unterkunftId);
      const rest = v.bis ? Math.round((new Date(v.bis + "T00:00:00") - new Date(tag + "T00:00:00")) / 86400000) : null;
      if (rest != null && rest >= 0 && rest <= warnTage)
        out.push({ v, haus, art: "ablauf", tage: rest });
      const kd = kuendigungsDeadline(v);
      if (kd) {
        const kr = Math.round((new Date(kd + "T00:00:00") - new Date(tag + "T00:00:00")) / 86400000);
        if (kr >= 0 && kr <= warnTage) out.push({ v, haus, art: "kuendigung", tage: kr, deadline: kd });
      }
    }
    return out.sort((a, b) => a.tage - b.tage);
  }, [vertraege, unterkuenfte, tag, regeln.vertragWarnTage]);

  // ============================================================
  //  18.08 · DÉFAUT n°256 — LE KPI NE COMPTAIT QU'UNE MOITIÉ DU FAIT.
  //
  //  « Verträge: Frist im Blick » comptait `vertragsAlarm`, qui parcourt la
  //  COLLECTION des Verträge et saute les `Beendet`. Or le terme d'une maison
  //  a DEUX sources depuis le n°253 : le Vertrag quand il répond, la fiche
  //  sinon — et `verschwendung` n'écrit sa ligne « Vertrag endet » QUE pour
  //  la fiche (logic.js l. 302), précisément pour ne pas doubler celle-ci.
  //  Les deux moitiés se complètent DANS LE PANNEAU. Le KPI, lui, n'en
  //  regardait qu'une.
  //
  //  Mesuré en production le 18.08 avant toute écriture : les trois Verträge
  //  sont `BEENDET` (bis 2026-08-18), donc `vertragsAlarm` = [] et le KPI
  //  affichait « 0 » — pendant que le panneau juste dessous écrivait
  //  « P-TEST51-FRIST-NAH: Vertrag endet in 28 Tagen (2026-09-15) » et que la
  //  fiche de la même maison, AKTIV, portait « 📄 Vertrag 2026-06-01 →
  //  2026-09-15 ». Un chiffre qui dit « rien à surveiller » au-dessus d'une
  //  échéance que l'écran nomme : c'est le zéro du n°103, une porte plus loin.
  //
  //  `impakt.auslaufend` EST déjà cette liste complète — les deux sources,
  //  par l'autorité unique — et personne ne la lisait (forme (ii), inscrite
  //  au registre par le balayage du n°255). Elle a maintenant son lecteur.
  //  On additionne les Kündigungsfristen, qui sont un AUTRE fait (le délai
  //  pour résilier, pas le terme) et vivent bien, eux, sur le contrat.
  // ============================================================
  const fristenZahl = useMemo(() => fristenImBlick(impakt, vertragsAlarm),
    [impakt, vertragsAlarm]);

  // §4.4 — l'OPTIMISATION : score par maison, regroupements possibles,
  // résiliations à ne pas rater. Tout est proposé, rien n'est décidé.
  const scoresRoh = useMemo(() => unterkuenfte
    .map((u) => ({ u, s: auslastungsScore(u, zuordnungen, tag, regeln) }))
    // n°106 : sans « ueberplant » dans ce filtre, la maison en conflit
    // disparaîtrait de l'écran au lieu d'y monter en rouge.
    .filter((x) => x.s.stufe === "unterbelegt" || x.s.stufe === "kritisch_leer"
      || x.s.stufe === "ueberbelegt" || x.s.stufe === "ueberplant"),
  [unterkuenfte, zuordnungen, tag, regeln]);

  const zusammenRoh = useMemo(() => unterkunftZusammenlegung(unterkuenfte, zuordnungen,
    { datum: tag, vertraege, monat, regeln }),
  [unterkuenfte, zuordnungen, tag, vertraege, monat, regeln]);

  const kuendigungenRoh = useMemo(() => unterkuenfte
    .map((u) => kuendigungsEmpfehlung(u, zuordnungen, vertraege.filter((v) => v.unterkunftId === u.id),
      { datum: tag, monat }))
    .filter(Boolean)
    .sort((a, b) => (b.dringend - a.dringend) || String(a.deadline || "").localeCompare(String(b.deadline || ""))),
  [unterkuenfte, zuordnungen, vertraege, tag, monat]);

  // ============================================================
  //  Les rappels d'écran → notifications à id déterministe (elles se
  //  REMPLACENT). Best-effort : la vue ne casse pas si la cloche échoue.
  //
  //  21.08 · DÉFAUT n°316 — CET ÉCRAN ENTRAIT SANS JAMAIS SORTIR.
  //
  //  Les ids étant déterministes, l'avis se REMPLACE tant que le fait dure.
  //  Mais quand le fait CESSE — loyer encaissé, contrat beendet, deadline de
  //  résiliation passée — l'échéance ou l'alarme quitte simplement la liste :
  //  plus personne ne ré-émet, et PERSONNE NE RETIRE. La cloche garde
  //  l'annonce pour toujours. Famille (iii), le déclencheur manquant, côté
  //  sortie — la même que le n°315, un autre mécanisme.
  //
  //  Mesuré en production le 21.08 (chunk index-BDiVxN6t.js, Administrator) :
  //  · les TROIS Verträge de l'écran sont BEENDET (2026-08-18) et la cloche
  //    portait encore « Vertrag endet in 28 Tagen: P-TEST51-TEILBELEGT »
  //    et « ...43 Tagen: P-TEST49-Unterkunft » — avec un `bis` que le contrat
  //    n'a plus ;
  //  · « Kündigungsfrist: 3 Tage (2026-08-16) » sonnait encore CINQ JOURS
  //    après la date limite qu'elle réclamait ;
  //  · un loyer encaissé (BEZAHLT, Differenz —) laissait ses deux « Miete
  //    Überfällig … 1,00 € offen » dans ZU ERLEDIGEN, badge immobile.
  //
  //  LA RÈGLE N'EST PAS INVENTÉE — `notifications/repository.js` l.400-404 :
  //  « la notification disparaît quand le problème est RÉSOLU […] l'émetteur
  //  du fait est celui qui la retire, avec l'id déterministe qu'il avait
  //  utilisé pour l'envoyer. »
  //
  //  ENTRER PUIS SORTIR, DANS CET ORDRE ET DANS LE MÊME TOUR (n°266). Ce que
  //  cet écran émettrait MAINTENANT est la seule liste légitime : les ids sont
  //  collectés DANS la boucle qui compose les messages, jamais recalculés à
  //  côté. Un LOT (`sendeAlle`) et non une boucle non attendue : le retrait
  //  doit pouvoir s'ordonner APRÈS l'émission, ce qu'un `sende` en
  //  fire-and-forget ne permet pas.
  // ============================================================
  // Ein Vorschlag « kündigen » oder eine « offene Miete » aus einer nicht gelesenen Liste wäre erfunden.
  const nur = (weg, liste) => (weg ? [] : liste);
  const funde = nur(leerFehlt, fundeRoh), rueckstaende = nur(geldFehlt, rueckstaendeRoh), ueberschneidungen = nur(geldFehlt, ueberschneidungenRoh), zuordnungKopien = nur(belegungFehlt, zuordnungKopienRoh), statistikAbweichung = nur(leerFehlt, statistikAbweichungRoh), scores = nur(belegungFehlt, scoresRoh), zusammen = nur(leerFehlt, zusammenRoh), kuendigungen = nur(leerFehlt, kuendigungenRoh);
  const automatik = useAutomatikDarf(); useEffect(() => { if (!automatik) return;   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne part seul
    // n°266 — NE JAMAIS BALAYER SUR UNE SOURCE VIDE : une liste pas encore
    // chargée ressemble trait pour trait à « plus rien à signaler », et le
    // balayage effacerait alors des avis parfaitement vivants. `geladen` dit
    // que les quatre requêtes ont ABOUTI — « ne charge plus » ne suffit pas,
    // une requête en erreur ne charge plus non plus et n'a aucune donnée.
    if (!geladen) return;
    const lot = [], zahlungSoll = [], vertragSoll = [];
    for (const { z, status } of faelligkeiten) {
      if (status !== "Überfällig" && status !== "Fällig") continue;
      const haus = unterkuenfte.find((u) => u.id === z.unterkunftId);
      // n°60 : ces deux avis-ci vivaient DANS L'ÉCRAN, pas dans le dépôt — les
      // listes exportées corrigées au n°56 ne les touchaient donc pas. Ils
      // ouvrent `view: "unterkunft"` et n'allaient qu'à la Verwaltung.
      for (const drole of UNTERKUNFT_ZAHLUNG_EMPFAENGER) {
        const id = `uk-zahlung:${drole}:${z.id}`;
        zahlungSoll.push(id);
        lot.push({ id, an: "dispo:" + drole,
          typ: status === "Überfällig" ? "unterkunft_zahlung_ueberfaellig" : "unterkunft_zahlung_faellig",
          prioritaet: status === "Überfällig" ? "wichtig" : "info",
          titel: `${tt("Miete")} ${tt(status)}: ${haus ? haus.name : z.monat}`,
          text: `${datumDe(z.monat || z.faelligAm)} · ${euro(zahlungDifferenz(z))} ${tt("offen")}`,
          ziel: { view: "unterkunft" } });
      }
    }
    for (const a of vertragsAlarm) {
      for (const drole of UNTERKUNFT_VERTRAG_EMPFAENGER) {
        const id = `uk-vertrag:${drole}:${a.art}:${a.v.id}`;
        vertragSoll.push(id);
        lot.push({ id, an: "dispo:" + drole,
          typ: a.art === "ablauf" ? "unterkunft_vertrag_ablauf" : "unterkunft_kuendigungsfrist",
          // La PRIORITÉ, elle, a le droit de bouger : elle bascule UNE fois
          // (info → wichtig au 14ᵉ jour) et c'est un vrai changement d'état.
          prioritaet: a.tage <= 14 ? "wichtig" : "info",
          // 24.09.2026 · n°453 — LE TITRE PORTAIT UN COMPTE À REBOURS.
          // Il disait « Vertrag endet in 28 Tagen » / « Kündigungsfrist:
          // 3 Tage », où `a.tage` est recalculé à chaque rendu contre le jour
          // courant (l.302 `rest`, l.307 `kr`), alors que l'identifiant
          // ci-dessus ne porte AUCUN palier : rien n'absorbait le mouvement.
          // Le titre changeait donc chaque jour pendant toute la fenêtre
          // d'avertissement (60 jours par défaut, l.297), `sendeAlle`
          // réécrivait `state:notifv2` avec un `created_at` neuf
          // (notifications/repository.js l.869) et posait une ligne
          // `notifications_gesendet` au Verlauf (l.889) — au premier
          // chargement du jour nouveau, sans un geste.
          // La règle du titre vit dans le module (`vertragGlockeTitel`), pas
          // dans ce JSX : c'est elle que le banc joue, et non une copie.
          titel: vertragGlockeTitel(a),
          text: `${a.haus ? a.haus.name : a.v.unterkunftId} · ${a.v.partner || ""} · ${tt("bis")} ${a.v.bis || "—"}`,
          ziel: { view: "unterkunft" } });
      }
    }
    // ============================================================
    //  21.08 · DÉFAUT n°318 — L'AVIS DE CAPACITÉ N'AVAIT PAS DE PORTE POUR
    //  UNE MAISON DÉJÀ PARTIE.
    //
    //  Le n°315 a donné sa sortie à `pruefeKapazitaet` : les quatre gestes qui
    //  règlent le débordement (`beenden`, `loeschen`, `aendern` d'une
    //  Zuordnung, `aendern` d'une maison) retirent désormais l'avis. Mais un
    //  geste ne se produit que sur un objet qui EXISTE. Les deux
    //  `uk-kap:…:FINALTEST-UK-02` nomment une maison supprimée le 13.08 :
    //  aucun geste ne peut plus les viser, et la mesure du 21.08 a établi
    //  qu'AUCUN autre chemin ne les retire non plus (pas de `zurückziehen`
    //  sur ce préfixe, `aufraeumen.js#PRUEFBARE` ne connaît que trois
    //  familles, pas de `✕` par ligne, et `kuerzen` ne rogne que ce qui a été
    //  LU — le critère que le §11.1 refuse). Famille (iii), le déclencheur
    //  manquant, côté sortie — pour les avis nés AVANT la porte du n°315.
    //
    //  LE PORTEUR : cet écran, qui repasse déjà devant TOUTES les maisons et
    //  garantit déjà sa source (`geladen`). C'est le précédent du n°268, écrit
    //  noir sur blanc : « la sentinelle, qui repasse déjà, porte leur sortie ».
    //
    //  UNE SEULE AUTORITÉ (n°266) : le soll n'invente rien, il appelle
    //  `kapazitaetsBilanz` — LA règle du module, celle-là même que
    //  `pruefeKapazitaet` lit pour décider d'émettre — avec les mêmes
    //  destinataires et le même gabarit d'id. Une maison absente n'a pas de
    //  bilan, donc pas d'id dans le soll : l'orphelin sort par la règle
    //  générale, sans clause spéciale pour lui.
    //
    //  ON NE POSE AUCUNE CLOCHE NEUVE — le n°315 l'a écrit et cela reste vrai :
    //  annoncer là où cet écran n'annonçait pas serait un changement de
    //  comportement, pas une réparation. Le soll sert UNIQUEMENT de liste de
    //  survie ; l'émission reste le métier des Zuordnungen.
    // ============================================================
    const kapSoll = [];
    for (const u of unterkuenfte) {
      if (!u || !u.id) continue;
      const b = kapazitaetsBilanz(u, zuordnungen, tag);
      if (!(b.ueberplant || b.ueberbelegt)) continue;
      for (const drole of UNTERKUNFT_KAPAZITAET_EMPFAENGER)
        kapSoll.push(`uk-kap:${drole}:${u.id}`);
    }
    // ============================================================
    //  05.09.2026 · S98 — LA QUATRIÈME FAMILLE : LA RELANCE 168 h.
    //
    //  Elle entre par la MÊME porte que les trois autres — un lot, puis un
    //  balayage — parce que c'est la seule façon dont l'avis peut MOURIR
    //  quand son fait meurt (n°315, n°316). Ce qui sonne, c'est ce que
    //  `nachfassGlocken` nomme : les occupations dont les 168 h sont
    //  écoulées. Un lit vide n'a pas d'occupation, donc pas d'id, donc pas
    //  un mot : « B1/B2 muets » sort de la règle, sans clause pour lui.
    //
    //  Et le geste qui répond (`nachfassBestaetigen`) retire l'avis par le
    //  même id : la question ne se repose qu'à la prochaine échéance.
    // ============================================================
    const nachfassLot = nachfassGlocken(unterkuenfte, tag);
    UEBERSICHT_TOR.lauf(sollSignatur(lot, nachfassLot.lot, zahlungSoll, vertragSoll, kapSoll, nachfassLot.sollIds), async () => {   // AUD-D12-006 (04.11.2026, Lot B) : un SOLL inchangé ne se réécrit plus à chaque ouverture (glocke_senden + relecture de la cloche) ; porte au niveau du module, partagée par toutes les ouvertures de l'écran (waechterTor : rejoue après 15 min, après un échec, ou quand le soll change)
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      if (nachfassLot.lot.length) await notificationsRepository.sendeAlle(nachfassLot.lot);
      // §11.1 — l'émetteur retire, avec les ids qu'il avait utilisés. Les deux
      // familles se balaient SÉPARÉMENT : un contrat qui s'achève ne dit rien
      // d'un loyer impayé, et un préfixe commun emporterait les deux.
      await notificationsRepository.raeumeAuf({ praefix: UK_ZAHLUNG_PRAEFIX,
        typen: UK_ZAHLUNG_TYPEN, sollIds: zahlungSoll });
      await notificationsRepository.raeumeAuf({ praefix: UK_VERTRAG_PRAEFIX,
        typen: UK_VERTRAG_TYPEN, sollIds: vertragSoll });
      // n°318 — la troisième famille, celle que le GESTE écrit et que personne
      // ne repassait. Même garde de source (`geladen`), même préfixe-signature.
      await notificationsRepository.raeumeAuf({ praefix: UK_KAP_PRAEFIX,
        typen: UK_KAP_TYPEN, sollIds: kapSoll });
      // S98 — la quatrième : ce qui n'échoit plus (séjour clos, relance
      // confirmée, maison partie) n'a plus d'id dans le soll et s'en va.
      await notificationsRepository.raeumeAuf({ praefix: UK_NACHFASS_PRAEFIX,
        typen: UK_NACHFASS_TYPEN, sollIds: nachfassLot.sollIds });
    }).catch((e) => console.warn("[unterkunft] uebersicht", e));
    // n°318 — `zuordnungen` entre dans les dépendances : le soll de capacité
    // les lit. Sans elles, une Zuordnung close ne réveillait le balayage que
    // par le rebond d'un autre champ.
  }, [faelligkeiten, vertragsAlarm, unterkuenfte, zuordnungen, tag, automatik, geladen]);

  return (
    <>
      {/* ============================================================
          §8 + §13 : les chiffres qui commandent, en tête d'écran.

          04.09.2026 · FORMATAGE — UN CHIFFRE-CLÉ, TROIS TAILLES, UNE SEULE
          LIGNE. Mesuré en production à 17 h 20 : « 1/14 · 13 frei7.14 %
          genutzt · 92.86 % leer (heute) ». Le grand nombre, le complément en
          gras et la lecture grise étaient TROIS `<span>` inline dans un même
          `<b>` : rien ne les séparait, et le « 13 frei » se collait au
          pourcentage suivant sans même une espace. Idem pour le loyer :
          « 2300,00 €76,67 € pro Mitarbeiter und Nacht ».

          La maison a déjà sa forme (règle : « un chiffre-clé = SA ligne ») :
          `.lbl` au-dessus en petites capitales, `.kv` seul sur sa ligne
          (bloc, tabular-nums), les compléments en jetons `.wchip`, la
          sous-ligne `.fns` EN DESSOUS. Les tailles en px et les six couleurs
          en dur du JSX partent avec — `var(--fs-*)` par les classes, `C` pour
          les filets.
         ============================================================ */}
      <div className="kpis" data-anker="unterkunft.uebersicht.kennzahlen" style={{ marginBottom: 14 }}>
        <div className="kpi"><div className="ka" style={{ background: C.blue }} />
          <div className="kpi-row"><span className="lbl">{tt("Kapazität gesamt")}</span></div>
          {/* n°97 : le numérateur lisait `tatsächlich`, les places libres
              `kapazität − max(geplant, tatsächlich)`. Sur 12 places dont 3
              réservées et 0 occupées, cela donnait « 0/12 · 9 frei » — et
              0 + 9 ne fait pas 12. Les places RÉSERVÉES sont prises : elles
              se disent, au lieu de disparaître entre deux nombres.
              n°99 : la façon de le dire vient maintenant de `belegungSagen`,
              partagée avec la carte de l'onglet Unterkünfte. Deux écrans, une
              règle — la correction ne peut plus rester en chemin. */}
          <div className="kv" data-anker="unterkunft.uebersicht.kennzahl.kapazitaet">{belegungFehlt ? "–" : sagen.belegt}/{fehlt("haus") ? "–" : sagen.kapazitaet}</div>
          {/* ============================================================
              12.08 · n°106 (suite) — TROIS NOMBRES QUI DÉPASSAIENT LA
              CAPACITÉ, SANS UN MOT.

              Mesuré après le conflit de S-047 : « 0/16 · 9 geplant ·
              9 frei ». Or 0 + 9 + 9 = 18 pour 16 places. Aucun des trois
              n'est faux — `frei` est plafonné à 0 par maison, ce qui est
              juste — mais l'invariant obtenu au S-044 (« 0 + 3 + 9 = 12 »)
              ne PEUT pas tenir dès qu'une maison est sur-réservée.

              Le lecteur qui refait l'addition trouve 2 de trop et ne sait
              pas d'où ils viennent. On les nomme. 04.09 : chacun devient un
              jeton — trois faits distincts ne se lisent pas en une phrase.
             ============================================================ */}
          <div className="kpi-chips">{belegungFehlt ? <span className="wchip slate">{tt("nicht gelesen")}</span> : <>
            {sagen.zeigeGeplant && (
              <span className="wchip blue">{sagen.geplant} {tt("geplant")}</span>
            )}{" "}
            <span className="wchip slate">{sagen.frei} {tt("frei")}</span>{" "}
            {kap.ueber > 0 && (
              <span className="wchip red">{kap.ueber} {tt("über Kapazität")}</span>
            )}</>}
          </div>
          {/* §13 : la même occupation dite en pourcentage — jamais en euros
              ici, le montant reste celui du mois (voir belegungHeute).
              04.09 : par `prozent()`, la virgule allemande de toute la
              maison — l'écran écrivait « 7.14 % » à côté de « 2300,00 € ». */}
          {belegungHeute.genutzt != null && !belegungFehlt && (
            <div className="fns kpi-sub">{prozent(belegungHeute.genutzt)} {tt("genutzt")} · {prozent(belegungHeute.leerstand)} {tt("leer (heute)")}</div>
          )}</div>
        <div className="kpi"><div className="ka" style={{ background: C.blue }} />
          <div className="kpi-row"><span className="lbl">{tt("Miete gesamt / Monat")}</span></div>
          <div className={langerWert(euro(kosten.soll))} data-anker="unterkunft.uebersicht.kennzahl.miete">{mieteFehlt ? "–" : euro(kosten.soll)}</div>
          {/* §13 — le loyer ramené à la nuit réellement occupée. Le
              dénominateur vient du MÊME calcul que le montant ci-dessus. */}
          {proNacht != null && !leerFehlt && (
            <div className="fns kpi-sub">{euro(proNacht)} {tt("pro Mitarbeiter und Nacht")}</div>
          )}</div>
        <div className="kpi"><div className="ka" style={{ background: leerFehlt ? C.blue : kosten.leerstand > 0 ? C.red : C.green }} />
          <div className="kpi-row"><span className="lbl">{tt("Leerstand (bezahlt, unbewohnt)")}</span></div>
          <div className={langerWert(euro(kosten.leerstand))} data-anker="unterkunft.uebersicht.kennzahl.leerstand"
            style={{ color: kosten.leerstand > 0 && !leerFehlt ? lesbar(C.red) : undefined }}>{leerFehlt ? "–" : euro(kosten.leerstand)}</div></div>
        <div className="kpi"><div className="ka" style={{ background: mieteFehlt ? C.blue : (fristenZahl + impakt.abgelaufen.length) ? C.amber : C.green }} />
          <div className="kpi-row"><span className="lbl">{tt("Verträge: Frist im Blick")}</span></div>
          <div className="kv" data-anker="unterkunft.uebersicht.kennzahl.fristen">{mieteFehlt ? "–" : fristenZahl}</div>
          {impakt.abgelaufen.length > 0 && !mieteFehlt && (
            <div className="kpi-chips">
              <span className="wchip red">{impakt.abgelaufen.length} {tt("abgelaufen")}</span>
            </div>
          )}</div>
      </div>

      {fehlt() && <div className="hint" data-anker="unterkunft.uebersicht.nicht-gelesen">{tt("Nicht gelesen")}: {fehlt.worte.map((w) => tt(w)).join(", ")}. {tt("Vorschläge, offene Mieten und Fristen daraus fehlen hier, bis alles geladen ist.")}</div>}
      {/* ---------- §4.4 : ce qu'on peut RÉELLEMENT optimiser ---------- */}
      {(zusammen.length > 0 || kuendigungen.length > 0 || scores.length > 0) &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("💡")}</span>
            {/* ============================================================
                12.08 · DÉFAUT n°103 — UN PANNEAU QUI S'OUVRE POUR TROIS
                SOURCES ET N'EN COMPTE QUE DEUX.

                Le panneau apparaît si `zusammen`, `kuendigungen` OU `scores`
                portent quelque chose — mais son compteur oubliait `scores`.

                Mesuré en production : « OPTIMIERUNG (0) » écrit juste
                au-dessus de DEUX lignes « KRITISCH LEER » (UK-01 et UK-02).
                Un zéro n'invite pas à ouvrir : il dit « rien à voir ici »,
                au-dessus de deux maisons qui coûtent pour rien.

                Son voisin fait pourtant la somme de ses cinq sources.
               ============================================================ */}
            <span className="sec-t" data-anker="unterkunft.uebersicht.optimierung">{tt("OPTIMIERUNG")} ({zusammen.length + kuendigungen.length + scores.length})</span>
            <span className="grow" />
            {zusammen.length > 0 && zusammen[0].ersparnisMonat > 0 &&
              <span className="wchip green">{tt("bis zu")} {euro(zusammen[0].ersparnisMonat)}/{tt("Monat")}</span>}
          </div>
          <div className="sec-b">
            <div className="hint">{tt("Vorschläge, keine Entscheidungen: zusammenlegen, kündigen oder so lassen — die Verwaltung entscheidet.")}</div>
            {kuendigungen.map((k) => (
              <div key={"k" + k.unterkunftId} data-anker="unterkunft.uebersicht.alarm" {...drowProps(k.unterkunftId)}>
                <span className="w150"><span className={"wchip " + (k.verpasst ? "red" : k.dringend ? "amber" : "blue")}>
                  {k.verpasst ? tt("Frist verpasst") : tt("kündigen?")}</span></span>
                <span className="grow"><b>{k.name}</b>{" "}
                  <span className="fns">{ohneNamen(ohneStueck(k.text,
                    ` · sonst ${euro(k.unnoetigKosten)} unnötig`), k.name)}</span></span>
                {k.unnoetigKosten > 0 &&
                  <span className="mono b">{euro(k.unnoetigKosten)} {tt("unnötig")}</span>}
              </div>))}
            {zusammen.slice(0, 5).map((z, i) => (
              <div key={"z" + i} data-anker="unterkunft.uebersicht.alarm" {...drowProps(z.vonId)}>
                <span className="w150"><span className="wchip green">{tt("zusammenlegen?")}</span></span>
                <span className="grow"><b>{z.vonName}</b>{" "}
                  <span className="fns">{ohneNamen(ohneStueck(z.text,
                    ` (spart ${euro(z.ersparnisMonat)}/Monat)`), z.vonName)}</span></span>
                {z.ersparnisMonat > 0 &&
                  <span className="mono b">{euro(z.ersparnisMonat)}/{tt("Monat")}</span>}
              </div>))}
            {/* n°103 : la liste est plafonnée à 5 — le dire, sinon le compteur
                et les lignes visibles se contrediraient à leur tour. */}
            {zusammen.length > 5 &&
              <div className="hint">… {zusammen.length - 5} {tt("weitere Vorschläge zum Zusammenlegen")}</div>}
            {scores.map(({ u, s }) => (
              <div key={"s" + u.id} data-anker="unterkunft.uebersicht.alarm" {...drowProps(u.id)}>
                {/* n°106 : « überplant » est rouge comme « überbelegt » —
                    c'est un conflit de places, pas une proposition d'économie. */}
                <span className="w150"><span className={"wchip " + (s.stufe === "ueberbelegt" || s.stufe === "ueberplant" ? "red"
                  : s.stufe === "kritisch_leer" ? "red" : "amber")}>
                  {tt(AUSLASTUNG_WORT[s.stufe])}</span></span>
                <span className="grow"><b>{u.name}</b>{" "}
                  <span className="fns">{s.text}</span></span>
              </div>))}
          </div>
        </section>}

      {/* ---------- Ce qui coûte pour rien + les échéances ---------- */}
      {(funde.length > 0 || doppel.length > 0 || rueckstaende.length > 0 || faelligkeiten.length > 0 || vertragsAlarm.length > 0 || ueberschneidungen.length > 0 || zuordnungKopien.length > 0 || statistikAbweichung.length > 0) &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("⚠")}</span>
            <span className="sec-t" data-anker="unterkunft.uebersicht.verluste">{tt("KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN")} ({funde.length + doppel.length + rueckstaende.length + faelligkeiten.length + vertragsAlarm.length + ueberschneidungen.length + zuordnungKopien.length + statistikAbweichung.length})</span></div>
          <div className="sec-b">
            {statistikAbweichung.map((x) => (
              <div key={"sa" + x.unterkunftId} data-anker="unterkunft.uebersicht.alarm" {...drowProps(x.unterkunftId)}>
                <span className="w150"><span className="wchip amber">{tt("Statistik ≠ Leerstand")}</span></span>
                <span className="grow"><b>{x.name}</b>{" "}
                  <span className="fns">{datumDe(x.monat)} · {tt("hier 100 % Leerstand")} · {x.statistikBaustelle
                    ? `${tt("die Statistik bucht die Miete auf")} ${x.statistikBaustelle}`
                    : tt("die Statistik verteilt die Miete pauschal auf alle Baustellen")}</span></span>
                <span className="mono b">{euro(x.betrag)}</span>
              </div>))}
            {ueberschneidungen.map((x) => (
              <div key={"ue" + x.unterkunftId} data-anker="unterkunft.uebersicht.alarm" {...drowProps(x.unterkunftId)}>
                <span className="w150"><span className="wchip amber">{tt("Zwei Verträge")}</span></span>
                <span className="grow"><b>{x.name}</b>{" "}
                  <span className="fns">{datumDe(x.monat)} · {x.vertraege.length} {tt("Verträge")} · {tt("Zahlungsplan")} {euro(x.zahlplan)} · {tt("bezahlt")} {euro(x.bezahlt)} · {tt("als Monatskosten gezählt")} {euro(x.gezaehlt)}</span></span>
              </div>))}
            {zuordnungKopien.map(({ original, doppel: kopie }) => {
              const haus = unterkuenfte.find((u) => u.id === kopie.unterkunftId);
              return (
                <div key={"zd" + kopie.id} data-anker="unterkunft.uebersicht.alarm" {...drowProps(kopie.unterkunftId)}>
                  <span className="w150"><span className="wchip red">{tt("Zuordnung doppelt")}</span></span>
                  <span className="grow"><b>{haus ? haus.name : "—"}</b>{" "}
                    <span className="fns">{original.baustelle} · {datumDe(original.von)} → {original.bis ? datumDe(original.bis) : tt("offen")} · {tt("zählt einmal — die Kopie bitte beenden")}</span></span>
                </div>);
            })}
            {faelligkeiten.map(({ z, status }) => {
              const haus = unterkuenfte.find((u) => u.id === z.unterkunftId);
              return (
                <div key={"z" + z.id} data-anker="unterkunft.uebersicht.alarm" {...drowProps(z.unterkunftId)}>
                  <span className="w150"><span className={"wchip " + (status === "Überfällig" ? "red" : status === "In Klärung" ? "amber" : "blue")}>{tt(status)}</span></span>
                  <span className="grow"><b>{haus ? haus.name : "—"}</b>{" "}
                    <span className="fns">{datumDe(z.monat || z.faelligAm)}</span></span>
                  <span className="mono b">{euro(zahlungDifferenz(z))} {tt("offen")}</span>
                </div>);
            })}
            {vertragsAlarm.map((a, i) => (
              <div key={"v" + i} data-anker="unterkunft.uebersicht.alarm" {...drowProps((a.haus && a.haus.id) || a.v.unterkunftId)}>
                <span className="w150"><span className={"wchip " + (a.tage <= 14 ? "red" : "amber")}>
                  {a.art === "ablauf" ? tt("Vertrag endet") : tt("Kündigungsfrist")}</span></span>
                <span className="grow"><b>{a.haus ? a.haus.name : a.v.unterkunftId}</b>{" "}
                  <span className="fns">{a.art === "ablauf"
                    ? `${tt("endet in")} ${a.tage} ${tt("Tagen")} (${datumDe(a.v.bis)})`
                    : `${tt("kündbar bis")} ${datumDe(a.deadline)}`}</span></span>
                <span className="mono b">{a.tage} {tt("Tage")}</span>
              </div>))}
            {rueckstaende.map(({ u, stand }) => (
              <div key={"r" + u.id} data-anker="unterkunft.uebersicht.alarm" {...drowProps(u.id)}>
                <span className="w150"><span className="wchip red">{tt("Miete offen")}</span></span>
                <span className="grow"><b>{u.name}</b>{" "}
                  <span className="fns">{stand.zeilen.filter((z) => z.status !== "bezahlt").map((z) => datumDe(z.monat)).join(" · ")}</span></span>
                <span className="mono b">{euro(stand.summeOffen)} {tt("offen")}</span>
              </div>))}
            {funde.map((f, i) => (
              <div key={i} data-anker="unterkunft.uebersicht.alarm" {...drowProps(f.unterkunftId)}>
                <span className="w150"><span className={"wchip " + (f.typ === "leer" || f.typ === "vertrag_abgelaufen" || f.typ === "nutzlos" ? "red" : "amber")}>
                  {f.typ === "leer" ? tt("leer") : f.typ === "unterbelegt" ? tt("unterbelegt")
                    : f.typ === "unnoetig" ? tt("unnötig") : f.typ === "nutzlos" ? tt("nutzlos")
                      : f.typ === "vertrag_endet" ? tt("Vertrag endet") : tt("Vertrag abgelaufen")}</span></span>
                <span className="grow"><b>{f.name}</b>{" "}
                  <span className="fns">{ohneNamen(f.text, f.name)}</span></span>
              </div>))}
            {/* C-10 — `doppelBelegungen` ne rend que des NOMS de maison
                (logic.js:387) : la porte se retrouve par le nom, sur la
                PREMIÈRE des deux, celle qu'on ouvrira pour trancher. */}
            {/* S53 : la fenêtre dépasse aujourd'hui — la ligne doit donc DIRE
                quelles nuits, sinon « doppelt » se lit comme « ce soir » et on
                cherche un problème qui n'a pas encore commencé. */}
            {doppel.map((d, i) => (
              <div key={"d" + i} data-anker="unterkunft.uebersicht.alarm" {...drowProps((unterkuenfte.find((u) => u.name === d.orte[0]) || {}).id)}>
                <span className="w150"><span className="wchip red">
                  {d.kuenftig ? tt("doppelt geplant") : tt("doppelt")}</span></span>
                <span className="grow"><b>{d.ma}</b>{" "}
                  <span className="fns">{d.orte.join(" · ")}
                    {d.von ? " · " + datumDe(d.von) + "–" + (d.bis ? datumDe(d.bis) : tt("offen")) : ""}
                    {" "}— {tt("zweimal Miete für denselben Kopf")}</span></span>
              </div>))}
          </div>
        </section>}
      {/* ============================================================
          05.09.2026 · S98 — « relance 168 h armée pour B3/B4 seulement ·
          où on le lit : UnterkunftUebersicht · 2 armées, B1/B2 muets ».

          LE PANNEAU DIT LES DEUX MOITIÉS DE LA CELLULE, pas une seule :
          les occupations dont l'échéance court (ARMÉE), et les lits que
          personne n'occupe (MUET, nommés un par un). Un panneau qui ne
          montrerait que les armées laisserait le lecteur conclure du
          silence — et « B1/B2 muets » ne se prouve pas par une absence.

          RÈGLE 15, ENCORE : le bouton ne clôt rien. Il répond « oui,
          encore d'actualité » et repousse la question de 168 h ; la
          décision de libérer un lit reste un autre geste, sur un autre
          écran, avec son motif.
         ============================================================ */}
      {nachfass.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("⏰")}</span>
            <span className="sec-t" data-anker="unterkunft.uebersicht.nachfassen">{tt("BELEGUNG NACHFASSEN")} ({nachfassZahl})</span>
            <span className="grow" />
            {nachfassFaellig > 0 &&
              <span className="wchip amber">{nachfassFaellig} {tt("fällig")}</span>}</div>
          <div className="sec-b">
            <div className="hint">{tt("Alle")} {NACHFASS_STUNDEN % 24 ? NACHFASS_STUNDEN : NACHFASS_STUNDEN / 24} {tt(NACHFASS_STUNDEN % 24 ? "Stunden wird eine belegte Stelle nachgefragt: „noch aktuell?“ — eine Frage, keine Kündigung. Freie Betten fragen nichts." : "Tage wird eine belegte Stelle nachgefragt: „noch aktuell?“ — eine Frage, keine Kündigung. Freie Betten fragen nichts.")}</div>
            <div className="lange-liste">{nachfass.map(({ u, lage }) => (
              <div key={"nf" + u.id}>
                {lage.scharf.map((z) => (
                  // S98 — ces lignes-ci NE SONT PAS des alertes qui ouvrent une
                  // maison : elles portent leur propre geste (« Noch aktuell »)
                  // ou ne disent qu'un état. La seconde classe les nomme, pour
                  // que la garde « aucune ligne d'alerte muette » (banc C-10)
                  // garde toute sa force sans les compter avec les huit autres.
                  <div key={"nf" + u.id + z.belegungId} className="drow nachfass">
                    <span className="w150"><span className={"wchip " + (z.faellig ? "amber" : "blue")}>
                      {z.faellig ? tt("fällig") : tt("aktuell")}</span></span>
                    <span className="grow"><b>{u.name}</b>{" "}
                      <span className="fns">{z.bett || tt("ohne Bett")} · {z.wer} · {datumDe(z.von)} → {z.bis ? datumDe(z.bis) : tt("offen")}</span></span>
                    <span className="mono b">{z.faellig
                      ? `${tt("seit")} ${datumDe(z.faelligAm)}`
                      : `${tt("in")} ${z.tageBisFaellig} ${tt(z.tageBisFaellig === 1 ? "Tag" : "Tagen")}`}</span>
                    {nachfassKnopfZeigen(drole, schreibRechte) && <button className="btn-ghost" data-anker="unterkunft.uebersicht.nachfassen.geste"
                      disabled={nachfassLaeuft === z.belegungId}
                      onClick={() => nachfassen(u.id, z)}>
                      {zeichen("⏰")} {tt("Noch aktuell")}</button>}
                  </div>))}
                {lage.stumm.length > 0 &&
                  <div className="drow nachfass">
                    <span className="w150"><span className="wchip slate">{tt("frei")}</span></span>
                    <span className="grow"><b>{u.name}</b>{" "}
                      <span className="fns">{lage.stumm.join(" · ")} — {tt("frei, keine Nachfrage")}</span></span>
                    <span className="mono b">{lage.stumm.length}</span>
                  </div>}
              </div>))}</div>
          </div>
        </section>}
      <SucheAufgabenTafel aufgaben={sucheAufgaben} haeuser={unterkuenfte} akteur={akteur} drole={drole} schreibRechte={schreibRechte} toast={toast} />{/* A15 ② — les taches viennent en PROPS : cet ecran est pur, le cockpit lit */}
      {/* 05.09.2026, langue de design §7 — L'ETAT VIDE A UNE FORME. Un parc
          sans maison rendait une page blanche avec une phrase grise au milieu.
          `.empty` (bord tirete, icone, texte centre) dit « il n'y a rien
          ici » ; les mots ne changent pas. */}
      {!unterkuenfte.length &&
        <LeerOderFehlerSchalter quelle={UNTERKUNFT_KEY}><div className="empty uk-empty" data-anker="unterkunft.uebersicht.leer">
          <span className="empty-ic" aria-hidden="true">🏠</span>
          {tt("Noch keine Unterkunft angelegt — im Reiter Unterkünfte beginnen.")}</div></LeerOderFehlerSchalter>}
    </>
  );
}
