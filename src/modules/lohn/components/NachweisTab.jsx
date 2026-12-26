// ============================================================
//  NACHWEIS-TAB — le Vorlage-Nachweis rempli à l'écran (Bloc 2.4).
//  Le Lohn-Manager choisit le Mitarbeiter et le mois ; l'app remplit le
//  template avec SES valeurs (moteur : ../nachweis.js) et l'imprime.
//  Le solde AZK du mois précédent se saisit UNE fois (la chaîne s'établit
//  à partir du premier mois tenu ici) et reste mémorisé.
// ============================================================
import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { konfigImMonat } from "../bueroDatiert.js"; import { bueroNachweisEuro } from "../bueroNachweisEuro.js"; import { bueroEinsaetzeFuer } from "../../../lib/lohnSchalter1117b1e.js"; import { useMemo, useState } from "react"; import { useContext } from "react"; import { MonatGeteiltKontext } from "./monatGeteilt.js";   /* P28 */ import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { bueroNachweisStundenProTag, bueroKetteStundenProTag } from "../buero.js"; import { abschlussRepository as nwAbschluss } from "../../abschluss/repository.js"; import { schalterAn as ntSchalterAn } from "../../../data/backendFlag.js"; export const AZK_VORMONAT_MONAT_ZU_SCHALTER = "lohn:azk_vormonat_monat_zu";   /* L23 (M1.ba-03) : interrupteur AUS — « AZK Vormonat (h) » refuse un mois clos, comme azk.js#korrigieren */
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // audit2 restes R1 : « 2,5 » ne devient plus « 25 »
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euroTausend as euro } from "../../../lib/format.js";   // 04.11.2026 · AUD-D16-G5-004 : l'euro des écrans Lohn porte son point de milliers
import { monthKey, monthLabel, isoDay } from "../../../lib/dates.js"; import { nachweisQuellenStand, NACHWEIS_QUELLEN_TEXT, journalArtText, journalDatum, azkKorrekturSperre, nachweisUnlesbarNamen } from "./nachweis/schirmRegeln.js";   // 11.11.2026 · revue lohn2 (N-1..N-3) — EN FIN DE LIGNE : ce fichier est cité par numéro de ligne, rien ne se décale
import { sGet, sSet } from "../../../lib/storage.js";
import { nachweisFicheVon, nachweisFicheWert, nachweisFicheSicht } from "../nachweisFiche.js";   // M3.w10c · lohn:gruppe_maid_1122 : AUS = maByName, mêmes sd/einsaetze
import { FUNKTIONS_KATALOG, ZEIT_KATEGORIEN, AUSFALL_MOTIVE, kombiLohnHinweis } from "../../../lib/funktionen.js";
import { queryClient } from "../../../data/queryClient.js";
import { logEreignis, verlaufAkteur, akteurPerson } from "../../../lib/verlauf.js";
// n°71 : les jours Büro VALIDÉS remontent dans le Nachweis.
import { nachweisQuellenLesen } from "../nachweisQuellen.js"; import { monatsendeSchichten, NACHTSCHICHT_MONATSENDE_TEXT } from "../monatsgrenze.js";   // 15-K4
import { nachweisMonat, kategorienAusDaten, azkVormonatAuto, azkJournalFuer, azkMerkKey, azkMerkSchreiben, ohneEigenenSollFuer, istBueroKategorie, nachweisAufteilung, zuschlagSatzLabel } from "../nachweis.js"; import IstzeitFehltHinweis from "./IstzeitFehltHinweis.jsx"; // ABW-NULL-OHNE-IST-01 — pose EN FIN DE LIGNE : ce fichier est cite par numero de ligne dans docs/AUTOPILOT/VT2609 (159 citations sur la seule l.309), rien ne doit se decaler
// 22.10, ordre de Proprietaire (23 h) : la porte du réglage manuel de l'AZK.
import { azkKorrekturRepository, azkKorrekturenFuer } from "../azk.js"; import { azkEinstellungenFuer } from "../azkEinstellungenRegel.js"; import { azkGuthabenBezahlbarSchirm, azkKetteSchirm } from "../azkAuszahlungMonat.js"; import { azkVormonatGrundFragen, azkVormonatVerlaufGrund, AZK_VORMONAT_GRUND_FEHLT } from "../azkVormonatGrund.js";   // 30.10.2026 · K1-AZK : les réglages de l'AZK (Soll, Startsaldo, Grenzen)
// BEFUND LNS-005 : l'étiquette de la ligne VMA vit à UN endroit — le PDF et cet
// écran la demandent, ils ne la recopient pas (gabarit pur, pas nachweisPdf.js).
import { vmaLabel, mindestLabel } from "../nachweisVorlage.js"; import { festsatzImplizit } from "../nachweisFestsatz.js"; import NachweisSammelPdf from "./NachweisSammelPdf.jsx"; import AussendienstKnopf from "./nachweis/AussendienstKnopf.jsx";   // 15-M4 (W2-e)

const NACHWEIS_KEY = "state:nachweis"; // { `${maId}|${monat}`: { azkVormonat, autor?, datum?, grund? } }
const fh = (h) => (h ? (Math.round(h * 100) / 100).toLocaleString("de-DE") : "—");
// Saldo-Anzeige (Bloc 12) : 0 s'écrit « 0 », pas « — » — une information, pas une absence.
const fs = (h) => (Math.round((+h || 0) * 100) / 100).toLocaleString("de-DE");

/** `ist` — n°275 : le constat de Durchführung (`state:ist`). Ce document
 *  imprime une PLAGE HORAIRE à côté d'un EURO ; les deux doivent venir de la
 *  même durée. La porte de paie lisait déjà le réel, ce Nachweis lisait le
 *  plan : 4 h · 88,00 € contre 7,5 h · 165,00 € pour la même Schicht. */
export default function NachweisTab({ einsaetze, sd, ist = {}, toast, suche, befund = null, sonderfaelle = undefined, lohnRegeln = null }) {
  const [name, setName] = useState("");
  const { gemeinsamerMonat = null, onMonat = null } = useContext(MonatGeteiltKontext) || {}; const [monat, setMonatLokal] = useState(gemeinsamerMonat || monthKey(new Date())); const setMonat = (m) => { setMonatLokal(m); if (onMonat && m) onMonat(m); };   // P28 (16-M1, lohn:monat_geteilt) : le mois vient de LohnBereich (contexte) et y retourne ; AUS = {} → le mois d'avant
  // Wortlaut n°143 (09.08) : « un mitarbeiter qui travaille au bureau peut
  // aussi aller au baustelle .. mais dans ce cas il a DEUX nachweis
  // INDÉPENDANTS l'un de l'autre ». Le Büro n'est pas une catégorie d'absence :
  // c'est l'Abrechnung du personnel de bureau, et son Nachweis se remplit
  // comme celui du chantier — seule l'origine des heures change.
  const [bereich, setBereich] = useState("baustelle");
  const ma = nachweisFicheVon(sd, name); const nwSicht = useMemo(() => nachweisFicheSicht(sd, einsaetze, ma), [sd, einsaetze, ma]);   // lohn:gruppe_maid_1122 (M3.w10c) : AN et nom partagé, la fiche choisie (« #id ») et SES Einsätze ; AUS = maByName, mêmes objets

  const q = useQuery({
    queryKey: ["nachweis", "quellen"],
    // R3.4 Lohn-Perf : les six lectures partent ENSEMBLE (en file : 6 allers-retours, 1,9 s à RTT 250).
    // 04.11.2026 · AUD-D16-G5-016 : les cinq clés nues en UNE lecture groupée (../nachweisQuellen.js) — 7 allers-retours → 3.
    // Mesuré au staging : l'onglet 3,4 s, 15 requêtes au clic ; sept de ces
    // lectures partaient d'ici, en parallèle, au-delà des 6 connexions par
    // hôte. `nachweisQuellenLesen` rend LA MÊME forme qu'avant (mêmes défauts :
    // [] et {}), et le dépôt Büro garde sa porte. Les autres requêtes du clic
    // (AZK, Konfig) sont des clés de cache partagées avec Lohn-Monat.
    queryFn: nachweisQuellenLesen,
  });
  const quellen = useMemo(() => q.data || { antraege: [], verwaltung: {}, merk: {}, buero: [], bkonfig: {}, azkKorrekturen: [] }, [q.data]);

  // n°143 — DEUX documents, jamais un mélange. Le moteur ne change pas : on
  // lui donne deux jeux de SOURCES disjoints.
  //  · Nachweis Baustelle = les Einsätze + les absences (Urlaub/Krank/UP/
  //    Feiertag), SANS les jours Büro ;
  //  · Nachweis Büro      = les jours Büro validés SEULS, sans aucun Einsatz.
  // Les absences restent au Nachweis Baustelle : un jour d'Urlaub est UN fait,
  // le porter dans les deux documents le compterait deux fois. Pour quelqu'un
  // qui ne fait QUE du bureau, il n'y a pas de Nachweis Baustelle du tout —
  // ses absences reviennent alors au document Büro (voir `nurBuero`).
  const kategorienAlle = useMemo(() => {
    if (!ma) return [];
    return kategorienAusDaten({
      monat, ma, antraege: quellen.antraege || [],
      schulungen: (quellen.verwaltung && quellen.verwaltung.schulungen) || [],
      buero: quellen.buero || [],
      // n°272 (Wortlaut 152) : la liste 🎌 n'écrit plus de journée côté
      // CHANTIER. Un férié travaillé est payé par ses heures + le FZ (① — déjà
      // le n°111) ; un férié chômé au chantier ne vaut RIEN (②) ; seul le côté
      // BÜRO en reçoit une, marquée `buero:true` (③, règle propre du n°143).
      feiertage: (sd.zuschlaege && sd.zuschlaege.feiertage) || [], einsaetze, sd, ist, befund, stundenProTag: bueroNachweisStundenProTag(ma, konfigImMonat(quellen.bkonfig, monat)[ma.id]),   // L-M10 : l'absence Büro au Soll/Tag, comme la paie Büro
    });
  }, [ma, monat, quellen, sd, einsaetze, ist, befund]);

  // « Appartient au document Büro » — le jour Büro lui-même, et la journée de
  // férié que le n°272 lui réserve. Ce prédicat est la répartition du n°143.
  // n°277 : il ne vit plus ici en privé — la coupe entière (`nachweisAufteilung`)
  // est au moteur, et la SÉRIE du Mitarbeiter-Verlauf y lit la même réponse.
  const aufteilung = useMemo(
    () => nachweisAufteilung({ monat, name: ma ? ma.name : null,
      kategorien: kategorienAlle, einsaetze: nwSicht.einsaetze }),
    [monat, ma, kategorienAlle, nwSicht]);
  const bueroTage = aufteilung.bueroKategorien.filter(istBueroKategorie);
  const nurBuero = aufteilung.nurBuero;
  const hatBeides = aufteilung.hatBeides;
  // Ce qui s'affiche : le Büro s'impose quand il n'y a que lui.
  const aktiv = nurBuero ? "buero" : bereich;

  // « azk bureau pour bureau .. azk baustelle pour baustelle » (09.08) — le
  // Soll du document Büro vient de SES Konditionen, jamais du contrat de
  // chantier : 32 h de bureau jugées contre 168 h affichaient un compte-temps
  // massivement négatif sur un document officiel.
  const bueroSollMonat = useMemo(() => {
    const k = ma && konfigImMonat(quellen.bkonfig, monat)[ma.id];
    const v = k && +k.stundenMonat;
    return Number.isFinite(v) && v > 0 ? v : null;
  }, [ma, quellen, monat]);
  const sollAktiv = aktiv === "buero" ? bueroSollMonat : null;

  // Deux chaînes AZK, deux mémoires — sinon le Vormonat du chantier servirait au bureau.
  const merkKey = ma ? azkMerkKey(ma.id, monat, aktiv) : null;
  // Wortlaut 47.5 : la chaîne est AUTOMATIQUE — le NEU du mois précédent nourrit
  // le Vormonat de celui-ci ; une saisie mémorisée a priorité et arrête la remontée.
  const handWert = merkKey != null && quellen.merk[merkKey] != null
    ? +quellen.merk[merkKey].azkVormonat || 0 : null;
  const autoWert = useMemo(() => {
    if (!ma || handWert != null) return null;
    const kategorienVon = (m) => {
      const alle = kategorienAusDaten({ monat: m, ma,
        antraege: quellen.antraege || [],
        schulungen: (quellen.verwaltung && quellen.verwaltung.schulungen) || [],
        buero: quellen.buero || [],
        feiertage: (sd.zuschlaege && sd.zuschlaege.feiertage) || [], einsaetze, sd, ist, befund, stundenProTag: bueroKetteStundenProTag(ma, quellen.bkonfig, m) });
      // Chaque chaîne remonte le temps avec SES seules sources.
      if (aktiv !== "buero") return alle.filter((k) => !istBueroKategorie(k));
      return nurBuero ? alle : alle.filter(istBueroKategorie);
    };
    return azkVormonatAuto({ monat, name: ma.name, sd: nwSicht.sd, einsaetze: nwSicht.einsaetze, ist, befund,
      kategorienVon, merk: quellen.merk || {}, maId: ma.id, bereich: aktiv,
      sollStunden: sollAktiv, azkEinstellungen: azkEinstellungenFuer(quellen.azkEinstellungen || [], { maId: ma.id, bereich: aktiv }), 
      azkKorrekturen: azkKorrekturenFuer(quellen.azkKorrekturen || [], { maId: ma.id, bereich: aktiv }) });
  }, [ma, monat, sd, einsaetze, nwSicht, ist, befund, quellen, handWert, aktiv, nurBuero, sollAktiv]);
  const azkKetteLn = useMemo(() => (!ma || aktiv === "buero") ? { vormonatAufbau: 0, bezahlbar: 0 } : azkKetteSchirm({ monat, ma, sd, einsaetze, ist, befund, merk: quellen.merk || {}, antraege: quellen.antraege || [], schulungen: (quellen.verwaltung && quellen.verwaltung.schulungen) || [], buero: quellen.buero || [], azkEinstellungen: azkEinstellungenFuer(quellen.azkEinstellungen || [], { maId: ma.id, bereich: "baustelle" }), azkKorrekturen: azkKorrekturenFuer(quellen.azkKorrekturen || [], { maId: ma.id, bereich: "baustelle" }) }), [ma, monat, sd, einsaetze, ist, befund, quellen, aktiv]); const azkVormonatAufbau = azkKetteLn.vormonatAufbau, azkBezahlbar = azkKetteLn.bezahlbar;   /* LN-ABGLEICH 04.11.2026 : der Aufbau des Vormonats (in diesem Monat ausgezahlt) und der bezahlbare Saldo — nur Baustelle */ const azkVormonat = handWert != null ? handWert : (autoWert || 0); const azkGuthaben = useMemo(() => azkGuthabenBezahlbarSchirm({ monat, ma, sd, einsaetze, ist, befund, merk: quellen.merk || {}, bereich: aktiv, nurBuero, sollStunden: sollAktiv, azkEinstellungen: ma ? azkEinstellungenFuer(quellen.azkEinstellungen || [], { maId: ma.id, bereich: aktiv }) : [], azkKorrekturen: ma ? azkKorrekturenFuer(quellen.azkKorrekturen || [], { maId: ma.id, bereich: aktiv }) : [], antraege: quellen.antraege || [], schulungen: (quellen.verwaltung && quellen.verwaltung.schulungen) || [], buero: quellen.buero || [] }), [ma, monat, sd, einsaetze, ist, befund, quellen, aktiv, nurBuero, sollAktiv]);   // 31.10.2026 · B-13 (K1E-17) : das bezahlbare AZK-Guthaben (nur wenn der Lohn-Manager den Abbau bezahlen lässt ; sonst null, keine Rechnung)

  // n°228 : la décision (« poser » ou « champ vidé = la chaîne reprend la
  // main ») vit dans `azkMerkSchreiben` — l'écran ne fait que l'appliquer.
  // Bloc 12 : une correction manuelle est un MOUVEMENT du journal (Verlauf).
  const setVormonat = async (v) => {   // B-13 Folge (r363.6) : ist der Vormonat Geldquelle, fragt die Tür zuerst den Pflichtgrund (azkVormonatGrund.js) — ohne Grund wird nichts geschrieben
    if ((() => { try { return ntSchalterAn(AZK_VORMONAT_MONAT_ZU_SCHALTER) === true; } catch { return false; } })() && await nwAbschluss.istGeschlossen(monat)) { toast && toast(tt("Dieser Monat ist abgeschlossen — der AZK-Vormonat lässt sich nur nach dem Wiedereröffnen ändern."), "err"); return; } if (!merkKey) return; const g = await azkVormonatGrundFragen({ sd, monat, eingabe: v, handWert, name: ma && ma.name }); if (!g.ok) { if (!g.unveraendert) toast && toast(tt(AZK_VORMONAT_GRUND_FEHLT), "err"); return; } const grundHand = g.grund;
    const alt = await sGet(NACHWEIS_KEY, {});
    // 03.09.2026, agents (R02 ③) — LA RELECTURE TOMBÉE RÉÉCRIVAIT TOUT LE MAGASIN.
    // `state:nachweis` porte les corrections AZK de TOUS les Mitarbeiter, et ces
    // trois lignes sont une lecture-modification-écriture du magasin ENTIER.
    // Or la porte de lecture ne rejette JAMAIS (storage.js:146-171 — c'est ce que
    // les deux SAIN de ce banc épinglent) : hors ligne et sans miroir, elle rend
    // son REPLI `{}`. Le `sSet` d'en dessous réécrivait alors `state:nachweis`
    // avec la seule correction du moment, et les corrections des autres
    // disparaissaient sans un mot — la file d'attente (P8) les emportant jusqu'au
    // serveur au retour du réseau.
    // GARDE : ce que la dernière lecture RÉUSSIE portait (`quellen.merk`, servi
    // par la requête de l'écran) ne doit pas s'être évaporé de la relecture. Un
    // effacement légitime venu d'un autre navigateur passe ici aussi — d'où la
    // relecture des sources : le geste refait juste après part sur du frais.
    // CE QU'ELLE NE COUVRE PAS, et il faut le savoir en la lisant : si la TOUTE
    // PREMIÈRE lecture de la page est déjà tombée, `quellen.merk` vaut `{}` lui
    // aussi et la garde n'a plus de témoin — ce cas-là attend que la porte de
    // lecture sache dire « je n'ai pas lu », ce qu'elle ne dit pas aujourd'hui.
    const gelesen = new Set(Object.keys(alt));
    const verloren = Object.keys(quellen.merk || {}).filter((k) => !gelesen.has(k));
    if (verloren.length) {
      toast && toast(tt("Speichern fehlgeschlagen"), "err");
      queryClient.invalidateQueries({ queryKey: ["nachweis"] });
      return;
    }
    const wer = akteurPerson(verlaufAkteur()) || "Lohnbüro";
    const r = azkMerkSchreiben({ merk: alt, key: merkKey, eingabe: v,
      autoWert, akteur: wer, datum: isoDay(new Date()), ...(String(grundHand || "").trim() ? { grund: String(grundHand).trim() } : {}) });
    await sSet(NACHWEIS_KEY, r.merk);
    logEreignis({ domaene: "lohn", aktion: "azk_korrektur", ...(grundHand ? { akteur: wer } : {}),
      vorher: r.ereignis.vorher, nachher: r.ereignis.nachher,
      ref: { maId: ma.id, monat },
      grund: azkVormonatVerlaufGrund({ name: ma.name, monat, zurueck: r.zurueck, grund: grundHand }),
      details: grundHand ? { monat, grund: String(grundHand).trim(), geldquelle: true } : null,
      // Wortlaut des Grundes : `azkVormonatVerlaufGrund` (wie bisher, + Pflichtgrund dahinter)
    }).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ["nachweis"] });
  };
  // n°228 : pendant la frappe, un champ momentanément vide ne doit RIEN
  // effacer (taper « − » passe par ""). Le retrait de la correction se
  // décide au BLUR, le geste complet — même règle que la spur du n°226.
  // 03.09.2026 : la POSE aussi, désormais (voir `vormonatUebernehmen`).
  const [vormTipp, setVormTipp] = useState(null);
  // 03.09.2026, agents (R02 ①②) — LE JOURNAL AZK PORTAIT DES FRAPPES.
  // `onChange` appelait `setVormonat` à CHAQUE touche. Or `setVormonat` n'est
  // pas un état local : il relit tout `state:nachweis`, le réécrit, et pose un
  // `azk_korrektur` au Verlauf. Saisir « -12,5 » émettait donc trois écritures
  // et trois lignes de journal (« -1 », « -12 », « -12,5 ») — deux soldes que
  // personne n'a voulus, sur le compte-temps qui nourrit la paie. Le fichier
  // connaissait déjà le bon niveau (le commentaire ci-dessus : « le geste
  // complet ») mais ne l'appliquait qu'au RETRAIT ; la POSE suit maintenant la
  // même règle, et le blur décide des DEUX sens. Un geste = un mouvement.
  const vormonatUebernehmen = async () => {
    const v = vormTipp;
    if (v == null) return;                       // le champ n'a pas été touché
    // `v === ""` reste le retrait du n°228 : `azkMerkSchreiben` rend la main à
    // la chaîne automatique (nachweis.js) — l'écran ne tranche pas à sa place.
    try { try { await setVormonat(v); } finally { setVormTipp(null); } } catch (e) { toast && toast(tt("Speichern fehlgeschlagen") + (e && e.message ? ": " + e.message : ""), "err"); }   // L24 : un refus ou une panne se dit
  };

  const nBaustelle = useMemo(() => {
    if (!ma || nurBuero) return null;
    // I1 · update 16 : le Stundenzettel imprime le DECOMPTE du Lohn-Manager quand
    // il en existe un (clause 222 : « le decompte commande la paie, le Nachweis… »).
    return nachweisMonat({ monat, name: ma.name, sd: nwSicht.sd, einsaetze: nwSicht.einsaetze, ist, befund,
      kategorien: aufteilung.baustelleKategorien, azkVormonat, azkVormonatAufbau, azkBezahlbar, azkGuthabenBezahlbar: aktiv !== "buero" ? azkGuthaben : null, azkEinstellungen: azkEinstellungenFuer(quellen.azkEinstellungen || [], { maId: ma.id, bereich: "baustelle" }), 
      azkKorrekturen: azkKorrekturenFuer(quellen.azkKorrekturen || [], { maId: ma.id, bereich: "baustelle" }) });
  }, [ma, monat, nwSicht, ist, befund, aufteilung, azkVormonat, azkVormonatAufbau, azkBezahlbar, aktiv, azkGuthaben, nurBuero, quellen, sonderfaelle]);   // R3.3 : nachweisMonat lit le drapeau des Sonderfaelle — la carte chargée relance le calcul

  const nBuero = useMemo(() => {
    if (!ma || !bueroTage.length) return null;
    // Le document Büro ignore les Einsätze — c'est ce qui le rend indépendant —
    // et se juge contre son propre Soll.
    return bueroNachweisEuro(nachweisMonat({ monat, name: ma.name, sd: nwSicht.sd, einsaetze: [],
      kategorien: aufteilung.bueroKategorien, azkVormonat, azkGuthabenBezahlbar: aktiv === "buero" ? azkGuthaben : null,
      // n°63 : sans Konditionen Büro, ce document ne se juge contre RIEN — et
      // surtout pas contre le contrat de chantier.
      // n°276 : la question se pose UNE fois, dans `ohneEigenenSollFuer` — le
      // panneau, la chaîne et le journal y lisent tous la même réponse.
      sollStunden: bueroSollMonat,
      ohneEigenenSoll: ohneEigenenSollFuer("buero", bueroSollMonat), azkEinstellungen: azkEinstellungenFuer(quellen.azkEinstellungen || [], { maId: ma.id, bereich: "buero" }), 
      azkKorrekturen: azkKorrekturenFuer(quellen.azkKorrekturen || [], { maId: ma.id, bereich: "buero" }) }), { ma, sd, monat, eintraege: quellen.buero, bkonfig: quellen.bkonfig, antraege: quellen.antraege, schulungen: (quellen.verwaltung && quellen.verwaltung.schulungen) || [], einsaetze: bueroEinsaetzeFuer(einsaetze), ist, befund, abschluesse: quellen.bueroAbschluesse });   // P7-LOHN : l'euro de la paie Büro (AUS : le document d'hier)
  }, [ma, monat, nwSicht, aufteilung, bueroTage, azkVormonat, bueroSollMonat, quellen, aktiv, azkGuthaben, sd, einsaetze, ist, befund]);

  const quellenStand = nachweisQuellenStand(q); const n = quellenStand !== "gelesen" ? null : aktiv === "buero" ? nBuero : nBaustelle;   // 11.11.2026 · N-1 : aucun document (ni PDF, ni impression) avant la première lecture RÉUSSIE des sources — schirmRegeln.js
  // n°63 : le compte n'a AUCUNE référence — ni contrat, ni Soll propre au
  // document. Ce qui suit ne se mesure pas ; l'écran ne doit pas le chiffrer.
  const ohneBezug = !!(n && n.azk && (n.azk.ohneVertrag || n.azk.ohneBueroSoll));

  // Bloc 12 : le journal AZK — chaque mouvement (Datum, Aufbau/Abbau/Korrektur,
  // Stunden, Grund, Schicht, Autor, Saldo davor → danach), jusqu'au mois choisi.
  const journal = useMemo(() => {
    if (!ma) return [];
    const kategorienVon = (m) => {
      const alle = kategorienAusDaten({ monat: m, ma,
        antraege: quellen.antraege || [],
        schulungen: (quellen.verwaltung && quellen.verwaltung.schulungen) || [],
        buero: quellen.buero || [],
        feiertage: (sd.zuschlaege && sd.zuschlaege.feiertage) || [], einsaetze, sd, ist, befund, stundenProTag: bueroKetteStundenProTag(ma, quellen.bkonfig, m) });
      if (aktiv !== "buero") return alle.filter((k) => !istBueroKategorie(k));
      return nurBuero ? alle : alle.filter(istBueroKategorie);
    };
    return azkJournalFuer({ name: ma.name, sd: nwSicht.sd, einsaetze: nwSicht.einsaetze, ist, befund, kategorienVon,
      merk: quellen.merk || {}, maId: ma.id, bisMonat: monat,
      bereich: aktiv, sollStunden: sollAktiv, azkEinstellungen: azkEinstellungenFuer(quellen.azkEinstellungen || [], { maId: ma.id, bereich: aktiv }), 
      azkKorrekturen: azkKorrekturenFuer(quellen.azkKorrekturen || [], { maId: ma.id, bereich: aktiv }) });
  }, [ma, monat, sd, einsaetze, nwSicht, ist, befund, quellen, aktiv, nurBuero, sollAktiv]);

  const monate = useMemo(() => {
    const s = new Set([monat]);
    for (const e of einsaetze) if (e.date) s.add(monthKey(e.date));
    return [...s].sort().reverse();
  }, [einsaetze, monat]);

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📄")}</span>
          <span className="sec-t">{tt("STUNDENZETTEL – ZUSAMMENSTELLUNG")}</span>
          <span className="grow" />
          {n && <button data-anker="lohn-nachweis-pdf" className="btn-ghost sm no-print" title={tt("Bloc 15b: das PDF auf DER Vorlage — der neue Template ersetzt den alten vollständig")}
            onClick={async () => {
              try { const { nachweisPdfErzeugen } = await import("../nachweisPdf.js");
                // n°143 : le PDF porte la marque du document qu'il est —
                // sinon les deux Nachweise d'un même mois se confondent.
                const marke = { bereich: hatBeides || nurBuero ? aktiv : null };
                const datei = await nachweisPdfErzeugen(n, marke);
                toast && toast(tt("PDF erzeugt ✓"));
                // 05.09.2026 · S07 — LE FAIT PART APRÈS LE FAIT (n°119).
                // Le PDF est remis : la maison l'écrit au Verlauf et l'homme
                // apprend que sa feuille est prête. Best-effort — une trace
                // ou une cloche en panne ne défait pas un document déjà remis.
                if (ma && ma.id) {
                  const { lohnRepository } = await import("../repository.js");
                  lohnRepository.nachweisErzeugt({ monat, mitarbeiterId: ma.id,
                    name: ma.name, bereich: marke.bereich, datei })
                    .catch((err) => console.warn("[nachweis] Spur/Glocke", err));
                }
              }
              catch (e) { toast && toast(tt(e.message || "PDF fehlgeschlagen"), "err"); }
            }}>⬇ {tt("PDF (Vorlage)")}</button>}
          {n && aktiv === "buero" && <button className="btn-ghost sm no-print" data-testid="nachweis-buero-excel" title={tt("Abrechnung Büro (Code 999, 08:00–16:30, Pause 0:30) auf der Excel-Vorlage „Stundenzettel - Zusammenstellung“ — ohne Zuschläge, VMA nur an Außendienst-Tagen")} onClick={async () => { try { const { bueroNachweisExcelHerunterladen } = await import("../bueroNachweisExcel.js"); await bueroNachweisExcelHerunterladen([n], `Nachweis Büro ${monat} - ${(ma && ma.name) || ""}`); toast && toast(tt("Excel erzeugt ✓")); } catch (e) { toast && toast(tt(e.message || "Excel fehlgeschlagen"), "err"); } }}>⬇ {tt("Nachweis Büro (Excel)")}</button>}{n && aktiv === "buero" && <button className="btn-ghost sm no-print" data-testid="nachweis-buero-pdf" title={tt("Abrechnung Büro als PDF, auf der Seite der Excel-Vorlage „Stundenzettel - Zusammenstellung“ (A4, eine Seite je Monat)")} onClick={async () => { try { const { bueroNachweisPdfHerunterladen } = await import("../bueroNachweisPdf.js"); await bueroNachweisPdfHerunterladen([n], `Nachweis Büro ${monat} - ${(ma && ma.name) || ""}`); toast && toast(tt("PDF erzeugt ✓")); } catch (e) { toast && toast(tt(e.message || "PDF fehlgeschlagen"), "err"); } }}>⬇ {tt("Nachweis Büro (PDF)")}</button>}{n && <button className="btn-ghost sm no-print" onClick={() => window.print()}>🖨 {tt("Drucken")}</button>}{quellenStand === "gelesen" && <NachweisSammelPdf monat={monat} sd={sd} einsaetze={einsaetze} ist={ist} befund={befund} quellen={quellen} toast={toast} regeln={lohnRegeln} sonderfaelle={sonderfaelle} />}{/* 15-M4 (W2-e) : alle freigegebenen Nachweise des Monats in einem PDF */}
          {/* Wortlaut 229 (29.09.2026) : le gabarit VIERGE se télécharge ici,
              avec une case et une ligne pour chaque fonction active — les
              treize officielles et celles que la maison a ajoutées. */}
          <button className="btn-ghost sm no-print" title={tt("Die leere Vorlage — dieselbe Seite, ohne Werte, mit allen aktiven Funktionen")}
            onClick={async () => {
              try { const { nachweisLeereVorlagePdf } = await import("../nachweisPdf.js");
                await nachweisLeereVorlagePdf({});
                toast && toast(tt("PDF erzeugt ✓"));
              } catch (e) { toast && toast(tt(e.message || "PDF fehlgeschlagen"), "err"); }
            }}>⬇ {tt("Leere Vorlage (PDF)")}</button>
        </div>
        <div className="sec-b">
          <div className="hint no-print">{tt("Das offizielle Vorlage-Nachweis, von der App gefüllt — je Mitarbeiter, je Monat, mit SEINEN Werten. Storniert, gelöscht oder nicht bestätigt: erscheint hier nie.")}</div>{ma && monatsendeSchichten(einsaetze, monat, ma.name).length > 0 && <div className="hint no-print" data-anker="lohn.nachweis-monatsende">⏱ {tt(NACHTSCHICHT_MONATSENDE_TEXT)}</div>}{/* 15-K4 */}
          <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap", gap: 6 }}>
            <JosanWahl className="inp w-text" value={name} onChange={(e) => setName(e.target.value)}>
              <option value="">{tt("— Mitarbeiter wählen —")}</option>
              {/* Bloc 11 : la recherche globale filtre aussi le Nachweis/AZK. */}
              {(sd.mitarbeiter || [])
                .filter((m) => !suche || String(m.name || "").toLowerCase().includes(String(suche).toLowerCase()))
                .map((m) => <option key={m.id} value={nachweisFicheWert(sd, m)}>{m.name}</option>)}
            </JosanWahl>
            <JosanWahl className="inp" value={monat} onChange={(e) => setMonat(e.target.value)}>
              {monate.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </JosanWahl>
            <label className="fns" title={tt("Kette automatisch: das NEU des Vormonats fließt hierher; eine Hand-Eingabe hat Vorrang; Feld leeren = zurück zur automatischen Kette")}>
              {tt("AZK Vormonat (h)")}{" "}
              {/* 04.09 — RÈGLE (3) / R8 : largeur nommée en `ch` au lieu d'un
                  90 px isolé ; l'alignement à droite vient de R1. */}
              <ZahlFeld className="inp w-menge" punktIstDezimal data-anker="lohn-nachweis-azk"
                value={vormTipp != null ? vormTipp : azkVormonat}
                onChange={(e) => setVormTipp(e.target.value)}
                onBlur={vormonatUebernehmen}
                disabled={!ma || quellenStand !== "gelesen"} />
              {handWert == null && ma && <span className="wchip blue" style={{ marginLeft: 4 }}>{tt("automatisch")}</span>}</label>
            {/* n°143 : deux Nachweise indépendants. Le choix n'apparaît que
                pour qui fait RÉELLEMENT les deux — sinon il n'y a rien à
                choisir, et un onglet vide ferait douter d'un document manquant. */}
            {hatBeides && (
              <span data-anker="lohn-nachweis-buero-baustelle" className="anw-btns">
                {[["baustelle", "🛠", "Nachweis Baustelle"], ["buero", "🏢", "Nachweis Büro"]].map(([b, ic, lbl]) => (
                  <button key={b} className={"anw" + (aktiv === b ? " on" : "")}
                    onClick={() => setBereich(b)}>{ic} {tt(lbl)}</button>))}
              </span>)}
            {nurBuero && <span className="wchip blue">🏢 {tt("Nachweis Büro")}</span>}{ma && <span className="fns" data-testid="nachweis-abrechnung-art">{aktiv === "buero" ? tt("Abrechnung Büro: Code 999 · 08:00–16:30, Pause 0:30 · ohne Zuschläge · VMA nur an Außendienst-Tagen") : tt("Abrechnung Baustelle: Zuschläge · VMA · AZK")}</span>}
          </div>

          {hatBeides && <div className="hint no-print" style={{ marginTop: 6 }}>
            {tt("Zwei getrennte Nachweise: Baustelle und Büro werden nie zusammengerechnet. Abwesenheiten (Urlaub · Krank · UP · Feiertag) stehen im Nachweis Baustelle — ein Urlaubstag ist EIN Tag, er darf nicht in beiden Dokumenten zählen.")}
          </div>}

          {!ma && <div className="hint lohn-leer" style={{ marginTop: 10 }}>{tt("Bitte einen Mitarbeiter wählen.")}</div>}{quellenStand !== "gelesen" && <div className={"hint" + (quellenStand === "fehler" ? " rot" : " lohn-leer")} role={quellenStand === "fehler" ? "alert" : "status"} data-testid={"nachweis-quellen-" + quellenStand} style={{ marginTop: 10 }}>{tt(NACHWEIS_QUELLEN_TEXT[quellenStand])}{nachweisUnlesbarNamen(q.data) ? <> {tt("Nicht lesbar")}: <b>{nachweisUnlesbarNamen(q.data).split(", ").map((x) => tt(x)).join(", ")}</b></> : null}</div>}{/* N-1 · L-1 : la source tombée se NOMME */}

          {n && <>
            {/* ---------- En-tête du template ---------- */}
            <div className="ln-panel" style={{ marginTop: 10 }}>
              <div className="ln-panel-t">{n.kopf.firma} · {tt(n.kopf.titel)}</div>
              <div className="fns" style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 4 }}>
                <span><b>{tt("Mitarbeiter")}:</b> {n.kopf.mitarbeiter}</span>
                <span><b>{tt("Monat")}:</b> {monthLabel(monat)}</span>
                {/* Bloc 14 : Monat ET Jahr — deux champs du modèle, comme imprimé. */}
                <span><b>{tt("Jahr")}:</b> {n.kopf.jahr}</span>
                <span><b>{tt("Stand – Arbeitsvertrag")}:</b> {n.kopf.standArbeitsvertrag}</span>
                <span><b>{tt("Grundlohn")}:</b> {fh(n.kopf.grundlohnStunden)} {tt("Std.")}</span>
                <span><b>{tt("Zus. Lohnk.")}:</b> {fh(n.kopf.zusLohnkStunden)} {tt("Std.")}</span>
                <span><b>{tt("Ges. Lohn Stunden")}:</b> {fh(n.kopf.gesLohnStunden)} {tt("Std.")}</span>
              </div>
            </div>

            {/* ---------- Le damier des compteurs (Bloc 14 : la structure du
                 modèle — chaque Funktionscode et chaque Kategorie, ses heures
                 du mois) ---------- */}
            {/* 05.09.2026 — PREMIUM §9.2 : le damier a vingt colonnes. Au poste
                il défile dans son cadre ; sous 620 px il devient UNE carte dont
                chaque compteur porte son nom (`data-lbl`), au lieu d'une ligne
                de chiffres qu'il fallait faire glisser pour lire. */}
            <div className="table-scroll ts-karten" style={{ marginTop: 10 }}>
              <table className="tbl tbl-karten lohn-tbl"><thead><tr>
                {FUNKTIONS_KATALOG.map((f) => <th key={f.code} className="r" title={f.name}>{f.code}<small> {f.kuerzel}</small></th>)}
                {/* 03.09.2026 (R02 · A9) : les heures d'une Schicht sans fonction
                    (Q25, la carte dit « (offen) ») n'avaient AUCUNE case ici —
                    8,08 h payées, damier à zéro. Leur colonne n'apparaît que
                    lorsqu'elles existent : le gabarit officiel reste intact. */}
                {n.zaehler.ohneFunktion > 0 && <th className="r">{tt("(offen)")}</th>}
                {[...ZEIT_KATEGORIEN, ...AUSFALL_MOTIVE].filter((z) => z.id !== "azk_auf" && z.id !== "azk_ab" && (!z.motiv || n.zaehler.kategorien[z.id] > 0))
                  .map((z) => <th key={z.id} className="r" title={z.name}>{z.kuerzel}</th>)}
              </tr></thead><tbody><tr>
                {FUNKTIONS_KATALOG.map((f) => <td key={f.code} className="r tnum" data-lbl={`${f.code} ${f.kuerzel}`}>{fh(n.zaehler.funktionen[f.code])}</td>)}
                {/* La forme exacte de cette cellule est ÉPINGLÉE par le banc
                    `agenten-r02-damier-ohne-funktion` (③, l.135) : la colonne
                    « (offen) » n'existe que si des heures sans fonction
                    existent. On ne lui ajoute donc ni `tnum` ni `data-lbl` —
                    la règle du banc porte le FOND, pas la forme. */}
                {n.zaehler.ohneFunktion > 0 && <td className="r">{fh(n.zaehler.ohneFunktion)}</td>}
                {[...ZEIT_KATEGORIEN, ...AUSFALL_MOTIVE].filter((z) => z.id !== "azk_auf" && z.id !== "azk_ab" && (!z.motiv || n.zaehler.kategorien[z.id] > 0))
                  .map((z) => <td key={z.id} className="r tnum" data-lbl={z.kuerzel}>{fh(n.zaehler.kategorien[z.id])}</td>)}
              </tr></tbody></table>
            </div>

            {/* ---------- Tableau journalier ---------- */}
            <div className="table-scroll ts-karten" style={{ marginTop: 10, maxHeight: "none" }}>{/* A6 24.12 : der ganze Monat steht da ; im Rollkasten schien er am 19. zu enden */}
              <table className={"tbl" + karten(n.zeilen.length) + " lohn-tbl"}><thead><tr>
                <th>{tt("Tag")}</th><th>{tt("Datum")}</th><th>{tt("als")}</th>
                <th>{tt("von")}</th><th>{tt("bis")}</th><th className="r">{tt("Pause")}</th>
                <th className="r">{tt("Std.")}</th><th className="r">{tt("ÜZ")}</th><th className="r">{tt("NZ")}</th>
                <th className="r">{tt("SZ")}</th><th className="r">{tt("FZ")}</th><th>{tt("Baustelle")}</th><th className="r">{tt("VMA")}</th>
              </tr></thead><tbody>
                {n.zeilen.map((z, i) => (
                  <tr key={i}>
                    <td data-lbl={tt("Tag")}>{z.tagKurz}</td><td className="tnum" data-lbl={tt("Datum")}>{z.datum.slice(8)}.{z.datum.slice(5, 7)}.</td>
                    {/* n°111 : ce jour portait DEUX catégories et se payait
                        deux fois. Une seule compte — et on nomme celle qui a
                        cédé : trancher en silence remplacerait un défaut par
                        un autre. */}
                    <td className="b" data-lbl={tt("als")}>{z.als}{z.ausfall && <span className="wchip red" style={{ marginLeft: 4 }}>{tt("Ausfall")}</span>}
                      {z.verdraengt && <span className="wchip" style={{ marginLeft: 4 }}
                        title={tt("Ein Tag zählt nur einmal — diese Kategorie hat Vorrang.")}>
                        {tt("statt")} {z.verdraengt}</span>}</td>
                    <td className="tnum" data-lbl={tt("von")}>{z.von || "—"}</td><td className="tnum" data-lbl={tt("bis")}>{z.bis || "—"}</td>
                    <td className="r tnum" data-lbl={tt("Pause")}>{fh(z.pause)}</td>
                    <td className="r tnum b" data-lbl={tt("Std.")}>{fh(z.std)}</td>
                    <td className="r tnum" data-lbl={tt("ÜZ")}>{fh(z.uez)}</td><td className="r tnum" data-lbl={tt("NZ")}>{fh(z.nz)}</td>
                    <td className="r tnum" data-lbl={tt("SZ")}>{fh(z.sz)}</td><td className="r tnum" data-lbl={tt("FZ")}>{fh(z.fz)}</td>
                    <td data-lbl={tt("Baustelle")}>{z.baustelle}</td><td className="r tnum" data-lbl={tt("VMA")}>{z.vma ? euro(z.vma) : "—"}<AussendienstKnopf sd={sd} ma={ma} z={z} toast={toast} /></td>
                  </tr>))}
                {!n.zeilen.length && <tr><td colSpan={13} className="fns">{tt("Kein Eintrag in diesem Monat.")}</td></tr>}
              </tbody></table>
            </div>

            {/* ---------- Panneau Lohnkosten + AZK ---------- */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
              <div className="ln-panel" style={{ flex: "1 1 340px" }}>
                <div className="ln-panel-t">{tt("Lohnkosten")}</div>
                <div className="table-scroll ts-karten">
                <table className="tbl tbl-karten lohn-tbl"><thead><tr>
                  <th>{tt("Funktion")}</th><th className="r">{tt("Total (h)")}</th>
                  <th className="r">{tt("Menge (€)")}</th><th className="r">{tt("Summe")}</th>
                </tr></thead><tbody>
                  {((n.lohnkosten.grundlohn.versionen || []).length > 1 ? n.lohnkosten.grundlohn.versionen : []).map((v, i) => (<tr key={"gv" + i}><td className="b" data-lbl={tt("Funktion")}>{tt("Grundlohn")}</td><td className="r tnum" data-lbl={tt("Total (h)")}>{fh(v.stunden)}</td><td className="r tnum" data-lbl={tt("Menge (€)")}>{euro(v.satz)}</td><td className="r tnum b" data-lbl={tt("Summe")}>{euro(v.summe)}</td></tr>))}{!((n.lohnkosten.grundlohn.versionen || []).length > 1) && (<tr><td className="b" data-lbl={tt("Funktion")}>{tt(n.lohnkosten.bueroFix ? "Fixgehalt" : "Grundlohn")}</td><td className="r tnum" data-lbl={tt("Total (h)")}>{fh(n.lohnkosten.grundlohn.stunden)}</td>
                    <td className="r tnum" data-lbl={tt("Menge (€)")}>{n.lohnkosten.bueroFix ? "—" : euro(n.lohnkosten.grundlohn.satz)}</td><td className="r tnum b" data-lbl={tt("Summe")}>{euro(n.lohnkosten.grundlohn.summe)}</td></tr>)}   {/* lohn-mineurs m11/m11b (07.11) : deux taux → une ligne par taux, comme le PDF */}
                  {FUNKTIONS_KATALOG.filter((f) => n.lohnkosten.funktionen[f.code]).flatMap((f) => {
                    const x = n.lohnkosten.funktionen[f.code]; const xi = festsatzImplizit(n.lohnkosten.funktionen, f.code);   // T44 (clé lohn_nachweis_festsatz_zeile, EIN seulement) : la part au taux implicite de la même fonction a SA ligne, comme au PDF
                    return [(<tr key={f.code}><td data-lbl={tt("Funktion")}>{f.code} – {f.kuerzel}</td>
                      <td className="r tnum" data-lbl={tt("Total (h)")}>{fh(x.stunden)}</td><td className="r tnum" data-lbl={tt("Menge (€)")}>{x.fest ? euro(x.fest.satz) : x.zusatz ? euro(x.zusatz) : "—"}</td>
                      <td className="r tnum" data-lbl={tt("Summe")}>{x.summe ? euro(x.summe) : "—"}</td></tr>), ...(xi ? [(<tr key={f.code + "-implizit"}><td data-lbl={tt("Funktion")}>{f.code} – {f.kuerzel} (implizit)</td><td className="r tnum" data-lbl={tt("Total (h)")}>{fh(xi.stunden)}</td><td className="r tnum" data-lbl={tt("Menge (€)")}>{xi.zusatz ? euro(xi.zusatz) : "—"}</td><td className="r tnum" data-lbl={tt("Summe")}>{xi.summe ? euro(xi.summe) : "—"}</td></tr>)] : [])];
                  })}
                  {[...ZEIT_KATEGORIEN, ...AUSFALL_MOTIVE].filter((z) => n.lohnkosten.kategorien[z.id]).map((z) => {
                    const x = n.lohnkosten.kategorien[z.id];
                    return (<tr key={z.id}><td data-lbl={tt("Funktion")}>{z.kuerzel}</td>
                      <td className="r tnum" data-lbl={tt("Total (h)")}>{fh(x.stunden)}</td><td className="r tnum" data-lbl={tt("Menge (€)")}>{x.bezahlt ? euro(x.satz) : "—"}</td>
                      <td className="r tnum" data-lbl={tt("Summe")} title={x.bezahlt && x.summe ? euro(x.summe) : undefined}>{x.bezahlt && x.summe ? (n.lohnkosten.eigeneZeilen ? euro(x.summe) : tt("im Grundlohn")) : "—"}</td></tr>);   /* ÉCRAN G1 : l'euro est déjà dans la ligne Grundlohn · P1 P22 (lohn:nachweis_eigene_zeilen_1114, AN) : la ligne porte SON euro */
                  })}
                  {["uez", "nz", "sz", "fz", ...(n.lohnkosten.zuschlaege.sonst ? ["sonst"] : [])].map((k) => {   /* L-M3 : « SONST » = les règles sans colonne du gabarit, comptées au total */
                    const x = n.lohnkosten.zuschlaege[k];
                    return (<tr key={k}><td data-lbl={tt("Funktion")}>{k.toUpperCase()} – {zuschlagSatzLabel(x).replace(/%$/, " %")}</td>
                      <td className="r tnum" data-lbl={tt("Total (h)")}>{fh(x.stunden)}</td><td className="r tnum" data-lbl={tt("Menge (€)")}>—</td>
                      <td className="r tnum" data-lbl={tt("Summe")}>{x.summe ? euro(x.summe) : "—"}</td></tr>);
                  })}
                  <tr><td className="b" data-lbl={tt("Funktion")}>{tt("Lohnkosten-Std. + Zulagen")}</td><td /><td />
                    <td className="r tnum b" data-lbl={tt("Summe")}>{euro(n.lohnkosten.stdUndZulagen)}</td></tr>{n.lohnkosten.mindest ? <tr><td data-lbl={tt("Funktion")}>{mindestLabel(n.lohnkosten)}</td><td className="r tnum" data-lbl={tt("Total (h)")}>{n.lohnkosten.mindestMin ? fh(n.lohnkosten.mindestMin / 60) : "—"}</td><td className="r tnum" data-lbl={tt("Menge (€)")}>—</td><td className="r tnum" data-lbl={tt("Summe")}>{euro(n.lohnkosten.mindest)}</td></tr> : null}
                  {/* BEFUND LNS-005 : la MÊME étiquette qu'au PDF (`vmaLabel`),
                      donc la même vérité sur les deux surfaces — en régime
                      « hinweis » la ligne s'annonce comme information et le
                      total ne la compte pas. */}
                  <tr><td data-lbl={tt("Funktion")}>{vmaLabel(n.lohnkosten)}</td>
                    <td className="r tnum" data-lbl={tt("Total (h)")}>{n.lohnkosten.vmaTage || "—"}</td>
                    <td className="r tnum" data-lbl={tt("Menge (€)")}>{n.lohnkosten.vmaSatz ? euro(n.lohnkosten.vmaSatz) : "—"}</td>
                    <td className="r tnum" data-lbl={tt("Summe")}>{euro(n.lohnkosten.vma)}</td></tr>
                  {n.lohnkosten.azkAuszahlung && n.lohnkosten.azkAuszahlung.art === "folgemonat" && n.lohnkosten.azkAuszahlung.aufbauStunden > 0 && <tr data-testid="nachweis-azk-aufbau-einbehalten"><td data-lbl={tt("Funktion")}>{tt("AZK Aufbau (einbehalten, auf dem AZK-Konto)")}</td><td className="r tnum" data-lbl={tt("Total (h)")}>{fh(n.lohnkosten.azkAuszahlung.aufbauStunden)}</td><td className="r tnum" data-lbl={tt("Menge (€)")}>{euro(n.lohnkosten.azkAuszahlung.grundlohn)}</td><td className="r tnum" data-lbl={tt("Summe")}>−{euro(n.lohnkosten.azkAuszahlung.aufbauEuro)}</td></tr>}{n.lohnkosten.azkAuszahlung && n.lohnkosten.azkAuszahlung.art === "folgemonat" && n.lohnkosten.azkAuszahlung.nichtEinbehaltenStunden > 0 && <tr data-testid="nachweis-azk-nicht-einbehalten"><td data-lbl={tt("Funktion")} title={tt(n.lohnkosten.azkAuszahlung.nichtEinbehaltenGrund || "")}>{tt("AZK Aufbau nicht einbehalten (Brutto nie unter 0) — mit dem Lohn des Monats bezahlt, nicht im Folgemonat")}</td><td className="r tnum" data-lbl={tt("Total (h)")}>{fh(n.lohnkosten.azkAuszahlung.nichtEinbehaltenStunden)}</td><td /><td className="r tnum" data-lbl={tt("Summe")}>—</td></tr>}{n.lohnkosten.azkAuszahlung && n.lohnkosten.azkAuszahlung.art === "folgemonat" && n.lohnkosten.azkAuszahlung.vormonatStunden > 0 && <tr data-testid="nachweis-azk-aufbau-vormonat"><td data-lbl={tt("Funktion")}>{tt("AZK Aufbau Vormonat (ausgezahlt)")}</td><td className="r tnum" data-lbl={tt("Total (h)")}>{fh(n.lohnkosten.azkAuszahlung.vormonatStunden)}</td><td className="r tnum" data-lbl={tt("Menge (€)")}>{euro(n.lohnkosten.azkAuszahlung.grundlohn)}</td><td className="r tnum" data-lbl={tt("Summe")}>{euro(n.lohnkosten.azkAuszahlung.vormonatEuro)}</td></tr>}{n.lohnkosten.azkAuszahlung && n.lohnkosten.azkAuszahlung.abbauStunden > 0 && <tr data-testid="nachweis-azk-bezahlt-abbau"><td data-lbl={tt("Funktion")}>{tt("AZK Abbau (bezahlt)")}</td><td className="r tnum" data-lbl={tt("Total (h)")}>{fh(n.lohnkosten.azkAuszahlung.abbauStunden)}</td><td className="r tnum" data-lbl={tt("Menge (€)")}>{euro(n.lohnkosten.azkAuszahlung.grundlohn)}</td><td className="r tnum" data-lbl={tt("Summe")}>{euro(n.lohnkosten.azkAuszahlung.abbauEuro)}</td></tr>}{/* 31.10.2026 · B-13 (K1E-17) : ab dem Stichtag die BEZAHLTE AZK-Bewegung, Stunden × Grundlohn — sie zählt in Lohnkosten-Gesamt */}<tr><td className="b" data-lbl={tt("Funktion")}>{tt("Lohnkosten-Gesamt")}</td><td /><td />
                    <td className="r tnum b" data-lbl={tt("Summe")}>{euro(n.lohnkosten.gesamt)}</td></tr>
                </tbody></table>
                </div>
                {/* ============================================================
                    n°138 : UN ZÉRO QUI NE DIT PAS POURQUOI IL EST ZÉRO.
                    Mesuré au TEST 33 sur T14-MA-B : 40 h d'Urlaub, et le
                    Stundenzettel annonçait « Grundlohn 40 h × 0,00 € » puis
                    « Lohnkosten-Gesamt 0,00 € ». Le calcul est juste — ce
                    Mitarbeiter n'a aucun Grundlohn réglé — mais sur un document
                    qui part au Mitarbeiter et au Steuerberater, un zéro sans
                    motif ne se distingue pas d'un calcul qui vaut zéro.
                    Le panneau AZK, à DROITE DE CELUI-CI, dit déjà exactement
                    cela quand il lui manque un contrat. Le Lohn se taisait.
                    ============================================================ */}
                {n.lohnkosten.grundlohn.stunden > 0 && !n.lohnkosten.gesamt &&
                  <div className="hint">{tt("Kein Stundensatz hinterlegt — die Stunden stehen, der Lohn rechnet erst, wenn der Grundlohn (Stundenlöhne) gesetzt ist.")}</div>}<IstzeitFehltHinweis n={n} />{/* ABW-NULL-OHNE-IST-01 — la provenance, a cote du n°138 ; EN FIN DE LIGNE, pour la meme raison */}
                {/* ============================================================
                    UPDATE 1 · 29.09.2026 (clause 219) — LA RÈGLE DE LA
                    COMBINAISON, SUR LE NACHWEIS.

                    « La règle de paie de la fonction primaire reste jusqu'à
                    décision explicite ; elle s'affiche sur le bulletin et le
                    Nachweis. » Ce document part au Mitarbeiter et au
                    Steuerberater : celui qui lit « 302 SAS/BE » dans le plan
                    doit trouver ici pourquoi la seconde fonction n'apparaît
                    dans aucune ligne d'argent.

                    Elle ne s'affiche que si la maison a réglé une combinaison
                    ACTIVE (`kombiLohnHinweis` rend "" sinon) — un document ne
                    porte pas une règle qui ne s'applique à personne.
                    ============================================================ */}
                {kombiLohnHinweis(sd) && <div className="hint">{tt(kombiLohnHinweis(sd))}</div>}
              </div>
              <div className="ln-panel" style={{ flex: "0 1 260px" }}>
                <div className="ln-panel-t">{tt("AZK")}</div>
                <div className="table-scroll">
                <table className="tbl"><tbody>
                  {/* Bloc 12 : Soll, Ist et Überschreitung stehen ausdrücklich da.
                      n°63 : sans référence (aucun contrat, ou pas de Soll Büro),
                      un « Soll 0 » et une « Überschreitung 7,5 » se lisent comme
                      des mesures — ce sont des vides. On les montre comme tels ;
                      seules les heures FAITES restent un fait. */}
                  <tr><td>{n.azk.sollQuelle === "azk-einstellung" ? tt("Sollstunden (AZK-Einstellung)") : n.azk.sollQuelle === "standard-referenz" ? tt("Sollstunden (Standard-Referenz)") : tt("Sollstunden (Vertrag)")}</td><td className="r tnum">{ohneBezug ? "—" : fs(n.azk.soll)}</td></tr>
                  <tr><td>{tt("Iststunden")}</td><td className="r tnum">{fs(n.azk.ist)}</td></tr>
                  <tr><td>{tt("Überschreitung")}</td><td className="r tnum">{ohneBezug ? "—" : fs(Math.max(0, n.azk.ist - n.azk.soll))}</td></tr>
                  {/* n°228 : un solde 0 est une information (règle de `fs`),
                      pas une absence — un Vormonat 0 posé à la main
                      s'affichait « — », identique à « rien ». Aufbau/Abbau
                      gardent le « — » du template : là, 0 = pas de mouvement. */}
                  <tr><td>{tt("AZK Vormonat")}</td><td className="r tnum">{fs(n.azk.vormonat)}</td></tr>
                  <tr><td>{tt("AZK Aufbau (−)")}</td><td className="r tnum">{fh(n.azk.aufbau)}{n.azk.aufbauEuro ? <><br /><span className="fns">{euro(n.azk.aufbauEuro)}</span></> : null}</td></tr>{/* 30.10.2026 · K1-LOHN-AZK-CSS (Inhaber, Foto 2) : Aufbau/Abbau tragen den Betrag mit dem Grundlohn (nachweis.js) */}
                  <tr><td>{tt("AZK Abbau (+)")}</td><td className="r tnum">{fh(n.azk.abbau)}{n.azk.abbauEuro ? <><br /><span className="fns">{euro(n.azk.abbauEuro)}</span></> : null}</td></tr>{n.azk.ausgezahlt > 0 && <tr><td>{tt("AZK Aufbau nicht ins Konto (−)")}</td><td className="r tnum">{fh(n.azk.ausgezahlt)}</td></tr>}{n.azk.auszahlung && n.azk.auszahlung.abbauUnbezahlt > 0 && <tr data-testid="nachweis-azk-abbau-grund"><td colSpan={2} className="fns">{fh(n.azk.auszahlung.abbauUnbezahlt)} {tt("h Abbau nicht bezahlt")}: {tt(n.azk.auszahlung.grund)}</td></tr>}{/* B-13 : „Aufbau ausgezahlt“ nimmt die Mehrstunden aus dem Konto, ohne zweites Geld ; nicht bezahlter Abbau nennt seinen Grund */}
                </tbody>{/* Foto 2 : la cellule « b » en tête de ligne devenait une colonne collante BLANCHE (styles.js, .table-scroll td.b:first-child) plus étroite que la carte, la valeur dehors. La ligne de solde est un pied de tableau (kos-sum) : toute la largeur. */}
                <tfoot><tr className="kos-sum"><td><b>{tt("AZK NEU")}</b></td><td className={"r tnum b" + (n.azk.unterdeckung ? " red" : "")}>{fs(n.azk.neu)}</td></tr></tfoot></table>
                </div>{n.azk.grundlohn > 0 && (n.azk.aufbau > 0 || n.azk.abbau > 0) && <div className="fns">{tt("Aufbau/Abbau bewertet mit dem Grundlohn")} {euro(n.azk.grundlohn)}/h {tt("(ohne Zuschläge)")}</div>}
                {n.azk.nichtGefuehrt &&
                  <div className="hint">{tt("Nicht geführter Monat (nur automatische Feiertage) — das Konto bewegt sich nicht, der Saldo läuft durch.")}</div>}
                {n.azk.ohneVertrag &&
                  <div className="hint">{tt("Kein Vertrag hinterlegt — das AZK rechnet erst, wenn die Vertragsart (Konditionen/Stundenlöhne) gesetzt ist.")}</div>}{n.azk.standardReferenz && <div className="hint orange">{tt("Vertragsart fehlt — gerechnet mit der Standard-Referenz")} {fs(n.azk.standardReferenz.sollMonat)} h ({fs(n.azk.standardReferenz.wochenstunden)} h/{tt("Woche")}); {tt("bitte Vertrag setzen.")}</div>}
                {n.azk.ohneBueroSoll &&
                  <div className="hint">{tt("Kein Büro-Soll hinterlegt — dieses Konto rechnet erst mit eigenen Büro-Konditionen. Der Baustellen-Vertrag gilt hier NICHT.")}</div>}
                {n.azk.unterdeckung &&
                  <div className="hint rot">{tt("Unterdeckung: das Konto ist im Minus.")}</div>}{n.azk.ueberObergrenze && <div className="hint rot" data-testid="azk-ueber-obergrenze">{tt("Über der Obergrenze")} ({fs(n.azk.obergrenze)})</div>}{n.azk.unterUntergrenze && <div className="hint rot" data-testid="azk-unter-untergrenze">{tt("Unter der Untergrenze")} ({fs(n.azk.untergrenze)})</div>}
              </div>
            </div>

            {/* ---------- Journal AZK (Bloc 12) : chaque mouvement, avec date,
                 Aufbau/Abbau, heures, motif, Schicht éventuelle, auteur,
                 solde avant et solde après. ---------- */}
            <div className="ln-panel" style={{ marginTop: 12 }}>
              <div className="ln-panel-t">{tt("AZK-Journal — jede Bewegung")}</div>
              {journal.length === 0
                ? <div className="hint lohn-leer">{tt("Noch keine AZK-Bewegung: kein Monat lag über oder unter dem Vertragsvolumen.")}</div>
                : <div className="table-scroll ts-karten"><table className={"tbl" + karten(journal.length) + " lohn-tbl"}><thead><tr>
                    <th>{tt("Datum")}</th><th>{tt("Bewegung")}</th><th className="r">{tt("Std.")}</th>
                    <th>{tt("Grund")}</th><th>{tt("Schicht")}</th><th>{tt("Autor")}</th>
                    <th className="r">{tt("Saldo davor")}</th><th className="r">{tt("Saldo danach")}</th>
                  </tr></thead><tbody>
                    {journal.map((b, i) => (
                      <tr key={i}>
                        <td className="tnum" data-lbl={tt("Datum")}>{journalDatum(b.datum)}</td>
                        <td className="b" data-lbl={tt("Bewegung")}>{tt(journalArtText(b.art))}</td>
                        <td className="r tnum b" data-lbl={tt("Std.")}>{b.richtung}{fs(b.stunden)}</td>
                        <td className="fns" data-lbl={tt("Grund")}>{b.grund}</td>
                        <td data-lbl={tt("Schicht")}>{b.schicht || "—"}</td><td data-lbl={tt("Autor")}>{b.autor}</td>
                        <td className="r tnum" data-lbl={tt("Saldo davor")}>{fs(b.davor)}</td><td className="r tnum b" data-lbl={tt("Saldo danach")}>{fs(b.danach)}</td>
                      </tr>))}
                  </tbody></table></div>}
            </div>

            {/* ---------- 22.10.2026, ordre de Proprietaire (23 h, ses mots) : « le
                 lohnmanager peut pouvoir einstellen le Azk manuellement ».
                 Une LIGNE DE CORRECTION motivée, visible, au Verlauf — jamais
                 d'effacement : la reprise MARQUE la ligne, le solde cesse de
                 la compter, l'historique reste lisible (porte : lohn/azk.js). */}
            <AzkKorrekturPanel saldo={n.azk ? n.azk.neu : null} ma={ma} monat={monat} bereich={aktiv} toast={toast}
              korrekturen={azkKorrekturenFuer(quellen.azkKorrekturen || [], { maId: ma.id, bereich: aktiv })} />

            {/* 03.09.2026 (R02 · A13) — UNE ALERTE DOIT DIRE QUOI RÉPARER. Un
                 seul message couvrait DEUX causes sans rapport (« Zeilen/Zähler
                 oder AZK-Kette »), sans un chiffre ni une date, sur un document
                 qu'on est en train d'imprimer. Chaque cause parle désormais pour
                 elle, avec les deux sommes comparées — et les jours dont les
                 heures ne trouvent aucun compteur, quand il y en a. */}
            {!n.kontrollen.zeilenGleichZaehler &&
              <div className="hint rot">
                {tt("Selbstkontrolle: Zeilensumme und Zähler weichen ab — bitte melden.")}{" "}
                {fh(n.kontrollen.summeZeilen)} / {fh(n.kontrollen.summeZaehler)} {tt("Std.")}
                {n.kontrollen.ohneZaehler.length > 0 &&
                  <> · {tt("Betroffen")}: {n.kontrollen.ohneZaehler.join(", ")}</>}
              </div>}
            {!n.kontrollen.azkKette &&
              <div className="hint rot">
                {tt("Selbstkontrolle: AZK-Kette unterbrochen — bitte melden.")}{" "}
                {fs(n.azk.vormonat)} + {fs(n.azk.aufbau)} − {fs(n.azk.abbau)} ≠ {fs(n.azk.neu)} {tt("Std.")}
              </div>}
          </>}
          {/* 11.11.2026 · N-1 : la lecture tombée se dit plus haut (`nachweis-quellen-fehler`) — cette ligne portait un test mort. */}
        </div>
      </section>
    </div>
  );
}

/** 22.10 (23 h) — le panneau du réglage manuel de l'AZK. POSER une ligne
 *  motivée (grund PFLICHT, la porte refuse sans lui), REPRENDRE une ligne
 *  posée (motivé aussi, par la boîte `frage()` — n°124, jamais un prompt).
 *  Les refus de la porte (grund, mois clos, droit) remontent au toast en
 *  toutes lettres ; le solde au-dessus relit le MÊME pli (nachweisMonat). */
function AzkKorrekturPanel({ saldo = null, ma, monat, bereich, korrekturen, toast }) {
  const [stunden, setStunden] = useState(""); const [gueltig, setGueltig] = useState(true);   // P068-F2 : ZahlFeld dit si la frappe est lisible
  const [grund, setGrund] = useState(""); const sperre = azkKorrekturSperre({ stunden, gueltig, grund });
  const desMonats = (korrekturen || []).filter((k) => k && k.monat === monat);
  const neuLaden = () => queryClient.invalidateQueries({ queryKey: ["nachweis"] });
  const buchen = async () => { if (sperre) return;
    try {
      await azkKorrekturRepository.korrigieren({ maId: ma.id, name: ma.name, monat,
        bereich, stunden: parseFloat(String(stunden).replace(",", ".")), grund });
      setStunden(""); setGrund("");
      toast && toast(tt("AZK-Korrektur gebucht ✓"));
      neuLaden();
    } catch (e) { toast && toast(tt(e.message || "Fehler"), "err"); }
  };
  const zurueck = async (k) => {
    try {
      const { frage } = await import("../../../lib/frage.js");
      const a = await frage({ titel: tt("AZK-Korrektur zurücknehmen"),
        text: `${k.monat} · ${fs(k.stunden)} h — ${k.grund}`, details: <FolgenLohnTor geste="azk" daten={{ saldo, stunden: k.stunden, zurueck: true }} />,
        eingabe: { label: tt("Grund"), pflicht: true },
        okLabel: tt("Zurücknehmen") });
      if (!a || !a.ok) return;
      await azkKorrekturRepository.zuruecknehmen({ id: k.id, grund: a.text });
      toast && toast(tt("AZK-Korrektur zurückgenommen ✓"));
      neuLaden();
    } catch (e) { toast && toast(tt(e.message || "Fehler"), "err"); }
  };
  return (
    <div className="ln-panel no-print" style={{ marginTop: 12 }}>
      <div className="ln-panel-t">{tt("AZK-Korrektur (Hand)")}</div>
      <div className="hint">{tt("Eine Korrektur ist eine EIGENE Zeile des Kontos: mit Grund, Autor und Datum, im Verlauf und im AZK-Journal. Zurücknehmen markiert die Zeile — die Geschichte bleibt lesbar.")}</div>
      <div className="kf-lt-akt" style={{ marginTop: 8, flexWrap: "wrap", gap: 6 }}>
        <label className="fns">{tt("Stunden (±)")}{" "}
          <ZahlFeld className="inp w-menge" punktIstDezimal value={stunden} onGueltig={setGueltig}
            onChange={(e) => setStunden(e.target.value)} /></label>
        <label className="fns" style={{ flex: "1 1 220px" }}>{tt("Grund")}{" "}
          <input className="inp" style={{ width: "100%" }} value={grund}
            placeholder={tt("Pflicht — ohne Grund keine Korrektur")}
            onChange={(e) => setGrund(e.target.value)} /></label>
        <button className="btn sm" data-anker="lohn-nachweis-azk-korrektur"
          disabled={!!sperre} onClick={buchen}
          title={sperre ? tt(sperre) : ""}>
          {tt("Korrektur buchen")}</button>
      </div>{gueltig && <FolgenLohnTor geste="azk" daten={{ saldo, stunden }} onBesser={(s) => setStunden(s.neu.stunden)} />}
      {desMonats.length > 0 && <div className="table-scroll" style={{ marginTop: 8 }}>
        <table className="tbl"><thead><tr>
          <th>{tt("Datum")}</th><th className="r">{tt("Std.")}</th><th>{tt("Grund")}</th>
          <th>{tt("Autor")}</th><th>{tt("Status")}</th><th className="no-print" />
        </tr></thead><tbody>
          {desMonats.map((k) => (
            <tr key={k.id} style={k.zurueckgenommen ? { opacity: 0.6 } : undefined}>
              <td className="tnum">{journalDatum(String(k.ts || "").slice(0, 10))}</td>
              <td className="r tnum b">{(k.stunden > 0 ? "+" : "")}{fs(k.stunden)}</td>
              <td className="fns">{k.grund}</td>
              <td>{k.akteur}</td>
              <td>{k.zurueckgenommen
                ? <span className="wchip" title={`${k.zurueckgenommen.akteur} — ${k.zurueckgenommen.grund}`}>{tt("zurückgenommen")}</span>
                : <span className="wchip blue">{tt("zählt im Saldo")}</span>}</td>
              <td className="no-print">{!k.zurueckgenommen &&
                <button className="btn-ghost sm" title={tt("AZK-Korrektur zurücknehmen")}
                  onClick={() => zurueck(k)}>⎌</button>}</td>
            </tr>))}
        </tbody></table>
      </div>}
    </div>
  );
}
