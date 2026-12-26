// ============================================================
//  P2 · 01.10.2026 — LE PANNEAU DU PLANUNGSASSISTENT.
//  (Wortlaut 332 et Wortlaut 333 ; docs/KONZEPT-PLANUNGSASSISTENT-V2.md,
//   sections 3 à 6 : un seul panneau, trois onglets.)
//
//  CE QU'IL FAIT. Il montre ce que la semaine DEMANDE (« Zu tun »), et il
//  PROPOSE un plan (« Vorschlag ») : pour chaque poste ouvert, une personne,
//  ses raisons en phrases, les suivantes à portée de doigt, ou le motif pour
//  lequel le poste reste vide.
//
//  CE QU'IL NE FAIT PAS. Il n'écrit rien. Le brouillon vient de
//  `lib/planung/wochenVorschlag.js`, qui travaille sur une copie ; une ligne
//  ne se pose qu'au clic, par la porte que l'hôte lui passe (`onUebernehmen`,
//  qui est `setP`), avec ses gardes et sa trace. Une ligne posée pendant la
//  session se retire d'un geste (`onZuruecknehmen`).
//
//  Le brouillon n'est PAS recalculé à chaque rendu : il se calcule au clic
//  (« Woche vorschlagen »), et il est jeté dès que la semaine affichée change,
//  parce qu'une proposition faite pour un autre plan ne vaut plus rien.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { Fragment, useEffect, useMemo, useRef, useState } from "react"; import { medizinVorab, medizinVerdeckt, medizinStand, nachweiseOffenText } from "../../verwaltung/medizinUrteil.js";   // DROITS-FUITES B2 tour 2
import "../wochenplanMitte1224.css"; import { useWerDaZeichen } from "../../../lib/verfuegbarkeit/zeichen1226.js"; import { tt } from "../../../i18n.js";
import { wochenVorschlag, vorschlagLauf, zuTun, vorschlagGruende, uebergangenText, offenText, ZU_TUN } from "../../../lib/planung/wochenVorschlag.js";
// 02.10.2026 · Wortlaut 340 — les lots E, F et G du concept (sections 6, 7, 8).
import { ersatzVorschlag, ersatzLauf, fehlendeAdressen, stundenText } from "../../../lib/planung/wochenLots.js";
import PlanungsVergleich from "./PlanungsVergleich.jsx"; import { inRuhe } from "../../../lib/planung/inRuhe.js"; import { planenSmartAn } from "../../planenSmart/schalter.js"; import { richterHolen } from "../../planenSmart/planung/laden.js"; import { BettZiel } from "../../planenSmart/planung/bettZiel.js"; import { alsFrage, nurFragenAn, FRAGE_BEISPIELE, NUR_FRAGEN, NUR_FRAGEN_TEXT } from "../../planenSmart/planung/nurFragen.js"; import { useFreiUrteile } from "../../planenSmart/planung/useFreiUrteile.js"; import { HinweiseImPlan } from "../../planenSmart/planung/HinweiseImPlan.jsx"; import { LehrenDerWoche } from "../../planenSmart/planung/LehrenDerWoche.jsx"; import SatzAntwort, { SatzBeispiele } from "../../planenSmart/planung/SatzAntwort.jsx"; import { satzLesen as satzVerstehen, ART as SATZ_ART } from "../../planenSmart/planung/saetze.js"; import { MachbarKopf, ZuBestaetigen } from "../../planenSmart/planung/Machbar.jsx";   // S6-PLANEN (josan:zwilling_eins_1223, AUS : rien ne change)
// 07.10.2026 · Wortlaut 379 : la liste « Zu tun » se range au lieu d'énumérer.
import { zweiOrtePunkte } from "../../../lib/planung/zweiOrte1224.js"; import { FolgenZweiOrte } from "../../zwillingFolgen/FolgenTor.jsx"; import ZwillingHier from "../../../components/loesen/ZwillingHier.jsx"; import { zuTunSachen, zuTunTage } from "../zuTunZwilling1225.js";
import { zuTunGruppieren, funktionenText, ZU_TUN_FILTER } from "../../../lib/planung/zuTunGruppen.js";
// Lot H (section 9) : « Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI ».
import { planSatz, kastenAusSatz } from "../../../lib/planung/planSatz.js"; import { useLehrenVorschlag, lehreAmOrt } from "../../erfahrung/lehrenVorschlag1224.js"; import { satzMitLehre } from "../../../lib/erfahrung/lehreWirkt1224.js"; import { baustelleIm } from "../../planenSmart/planung/saetze.js";
// 08.10.2026 · Wortlaut 455, lot F : Tag et Schicht vorschlagen (§4.1), « Woche
// vorschlagen für <Baustelle> » (V5 §7.4.5), la Schicht annulée (§6.2),
// l'onglet Einstellungen complet (§3.3, V5 §7.4.3 et §7.4.4).
import { freiGeworden } from "../../../lib/planung/wochenLots.js";
import { distanzLage, reparaturenNachVerantwortung, relaisFrage } from "../../../lib/planung/einstellungen.js";
import { zeilenBilden } from "../../../lib/schichtSpuren.js";
import { STRATEGIE_REIHENFOLGE, STRATEGIE_LABEL, STRATEGIE_SATZ } from "../logic.js";
import { relaisVorschlagen, relaisAlsAuftrag } from "../../../lib/assistent/staffelstab.js";
import { auftragAusfuehren } from "../../../lib/assistent/auftragLauf.js";
import { satzAbholenMitJa, satzHoeren, planErgebnisMelden } from "../../../lib/planung/satzPost.js"; import { planungsPanelFixAn, alleBisZumErstenNein } from "../planungsPanel1218.js";   // fix:planungspanel_1218 (AUS : rien ne change)
import { dayDate, isoDay, heuteIso } from "../../../lib/dates.js"; import { zuTunVorbeiAn } from "../zuTunVorbei1223.js";
import { zwillingBlaseLesen } from "../zwillingBlase.js";
import { assistentObenAn, AssistentOben } from "../assistentOben1220.jsx"; import { tauschVerlaufDazu } from "../../v2/ansicht/tausch/TauschVerlauf.jsx";   // concept §4.1 l.250 (concept:v2_tausch_verlauf_1220, AUS : null)
import { relaisStellen, josanRelaisAn, josanRelaisStellen } from "../../smart/relaisRepository.js";   // SMART CH4 (12.11)
// M1.ba-02 · F-BA02-01 : la Sollbesetzung manquante entre dans « Zu tun » (même règle que le rouge du plan).
import { sollLueckenDerWoche, abgelehnteDerWoche } from "../sollZuTun.js"; import { r36An } from "../../zwillingRegler/r36/schalter.js"; import { useZwillingStand } from "../../zwillingRegler/etape5/zwillingStand.js"; import { vorschlaegeNachWirkung, lueckeInStunden, ortImRangAn } from "../../zwillingRegler/r36/klassement.js"; import { useLehrenFuerRang } from "../../zwillingRegler/r36/LehrenNebenan.jsx"; import VorschlagWirkung, { LueckeStunden } from "../../zwillingRegler/r36/VorschlagWirkung.jsx"; import AbdeckungSoll from "../../zwillingRegler/q3/AbdeckungSoll.jsx"; import AlleVorschlaege from "../../zwillingRegler/q3/AlleVorschlaege.jsx"; import { useEntwurfMelden } from "../../zwillingRegler/q3/entwurfStand.js";   // Z1 raccordement 3 (13.12) : clé zwilling:raccord_36_1213 (AUS : rien)   /* N4 13.12 · 203 suite : Erfahrung dans le brouillon (zwilling:ort_im_rang_1213, AUS : aucune lecture) */

/** Ce que la phrase n'a pas dit, en mots. Des clés que `tt()` traduit. */
const SATZ_FEHLT = {
  baustelle: "die Baustelle", tag: "der Tag", tag_ausserhalb: "ein Tag dieser Woche", tag_widerspruch: "ein Datum, das zum Wochentag passt",
  uhrzeit: "die Uhrzeit (von … bis …)", posten: "mindestens eine Funktion",
};

const tagText = (iso, sprache) => {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  try { return d.toLocaleDateString(sprache, { weekday: "short", day: "2-digit", month: "2-digit" }); } catch { return iso; }
};
const schluessel = (z) => `${z.bi}|${z.pi}|${z.d}`; const FREI_LEER = [];
/** Le jour `d` de la semaine, en ISO (pour `tagText`). */
const isoAus = (week, d) => { try { return isoDay(dayDate(week.monday, d)); } catch { return ""; } };

export default function PlanungsPanel({
  week = null, ctxFuer = null, gewichte = null, stammdaten = null, tuerKontext = null,
  sprache = "de", nurLesen = false, profil = "",   // 24.12 : das Profil sagt, ob ein Leser das Satzfeld zum Fragen bekommt (planenSmart/planung/nurFragen.js) ; kein Satz schreibt dann
  // F-BA02-02 (M1.ba-02) : le statut de confirmation de chaque Schicht
  // (`useBestaetigung(week).statusVon` chez l'hôte). Absent : rien ne change.
  statusVon = null,
  onUebernehmen = null, onZuruecknehmen = null,
  // Lot G : l'hôte ouvre sa saisie groupée des adresses. Sans ce fil, la file
  // se LIT et ne propose pas de geste : un bouton sans porte serait un geste mort.
  onAdressenErfassen = null,
  // Lot H : l'hôte pose le Kasten du brouillon par SA porte (`mut`, avec ses
  // gardes de mois clos et de lecture seule). Sans ce fil, la phrase se lit
  // et le brouillon se montre, mais rien ne propose de le poser.
  onKastenAnlegen = null, onDuplizieren = null, onWocheKopieren = null,   // S6 : la feuille « Tag duplizieren » et la copie +7, par les portes de l'hôte
  // Wortlaut 379 : une ligne de postes ouverts ouvre SON Kasten. Sans ce fil,
  // la ligne se lit et ne propose pas de bouton.
  onKastenOeffnen = null,
  // Wortlaut 455, lot F : ce que l'onglet Einstellungen lit et les portes
  // qu'il peut ouvrir. `null` : l'onglet dit ce qu'il ne lit pas.
  einstellungen = null,
  //  16.10.2026, ordre de Proprietaire — LE ZWILLING : la grille appelle la porte
  //  que ce panneau enregistre ici ({ bi, d|null, baustelle }). Meme brouillon,
  //  perimetre d une Baustelle ou d un jour d un Kasten ; rien ne s ecrit
  //  sans le oui. Un ref et pas un etat : l ordre est un GESTE, il se
  //  consomme dans le gestionnaire du clic, jamais dans un effet.
  onZwillingBereit = null,
  // Wortlaut 474 : au téléphone en portrait (l'hôte le dit), le panneau est
  // une ligne de la rangée des dépliants qui ouvre son tiroir ; « Woche
  // vorschlagen » vit alors dans le tiroir. L'hôte lui passe aussi `falteK`,
  // sa place dans la rangée (lib/planung/dispoReihenfolge.js) : seul
  // <DispoFalten> la lit, sur l'élément ; le panneau n'en fait rien.
  telefon = false,
}) {
  //  06.11.2026 · ORDRE DE PROPRIETAIRE (hotfix) — « le Zwilling ne s'arrête QUE
  //  quand on désactive la fonction ». Le panneau qui se remonte (retour d'un
  //  autre écran, rechargement) RETROUVE le brouillon d'un Zwilling encore
  //  actif sur cette semaine (zwillingBlase.js), au lieu de repartir vide.
  const fragen = nurFragenAn(profil, nurLesen), [smart] = useState(planenSmartAn);   // S6-PLANEN : lue une fois au montage
  const matrix = (einstellungen && einstellungen.matrix) || null, laufNr = useRef(0), autoFuellen = useRef(false);   // 24.12 : « Füll die offenen Posten » dit dans Josan, Ja déjà donné
  const zwillingStart = () => {
    const bl = zwillingBlaseLesen();
    if (!bl || !week || bl.tag !== week.tag || typeof ctxFuer !== "function" || !Array.isArray(bl.kaesten) || !bl.kaesten.length) return null;
    const bi = bl.kaesten[0];
    const baustelle = ((((week.blocks || [])[bi]) || {}).titles || []).find(Boolean) || "";
    const umfang = bl.d != null
      ? { art: "schicht", tage: [bl.d], kaesten: [bi], d: bl.d, baustelle }
      : { art: "baustelle", kaesten: bl.kaesten, baustelle };
    if (smart) return { tag: week.tag, umfang, r: null, rechnet: true };   // S6 : un brouillon retrouvé passe d'abord par le juge (effet plus bas)
    return { tag: week.tag, umfang,
      r: wochenVorschlag({ week, ctxFuer, gewichte, tage: umfang.tage || null, kaesten: umfang.kaesten || null }) };
  };
  const [entwurf, setEntwurf] = useState(zwillingStart);       // { tag, r } : le brouillon et la semaine qui l'a vu naître
  const [reiter, setReiter] = useState(() => (entwurf ? "vorschlag" : "zutun"));
  const [stand, setStand] = useState({});             // par ligne : { name } posé, ou { abgelehnt:true }
  // Lot E : le remplaçant proposé pour une affectation, par ligne. Calculé au
  // clic ; jeté avec la semaine, comme le brouillon.
  const [ersatz, setErsatz] = useState({ tag: null, zeilen: {} });
  // Lot H : la phrase tapée, et ce que la maison en a lu.
  // §9 : une phrase déposée par le Josan-Assistent est retirée UNE fois, ici.
  const [post0] = useState(() => satzAbholenMitJa()), post = post0.text, [postJa, setPostJa] = useState(post0.ja);   // 24.12 : la marque « Ja déjà donné dans Josan »
  const [postWeg, setPostWeg] = useState(false); const [postNeu, setPostNeu] = useState(null);   // fix:planungspanel_1218 ③ : la phrase lue panneau déjà monté (AUS : toujours null)
  const [satz, setSatz] = useState(post);
  // Lot I (Wortlaut 343) : au téléphone, le contenu du panneau vit dans un
  // TIROIR qui monte du bas. L'entrée (le titre, les comptes, « Woche
  // vorschlagen ») reste en haut, avant le plan (Wortlaut 338). Au bureau, cet
  // état ne joue pas : la feuille montre toujours le contenu.
  const [tiroir, setTiroir] = useState(() => !!post);
  // Wortlaut 379 : le filtre de la liste et les jours que l'usager a repliés
  // ou dépliés lui-même (par index de jour ; absent = le choix par défaut).
  const [zuTunFilter, setZuTunFilter] = useState(ZU_TUN_FILTER.ALLE);
  const [zuTunZu, setZuTunZu] = useState({});
  const [gelesen, setGelesen] = useState(null);
  const wochenTag = week ? week.tag : null;

  // « Zu tun » se lit sur la semaine affichée : il suit chaque écriture.
  const medTakt = medizinStand(); const liste = useMemo(   // B2 tour 2 : la réponse du serveur (planbar_medizinisch) refait la liste
    () => { void medTakt; const l = zuTun({ week, stammdaten, tuerKontext, t: tt });
      // F-BA02-02 : la Schicht refusée attend son remplaçant ; une ligne déjà
      // nommée par la porte (même bi|pi|d) n'est pas comptée deux fois.
      // wochenplan:zwei_orte_1224 : zur selben Zeit auf zwei Baustellen ist ein Konflikt (AUS : leer)
      const ab = l.gemessen ? [...zweiOrtePunkte({ week, art: ZU_TUN.TUER, t: tt }), ...abgelehnteDerWoche(week, statusVon, tt)] : [];
      if (!ab.length) return l;
      const schon = new Set(l.punkte.map((x) => `${x.bi}|${x.pi}|${x.d}`));
      const punkte = [...l.punkte, ...ab.filter((x) => !schon.has(`${x.bi}|${x.pi}|${x.d}`))]
        .sort((a, b) => (a.d - b.d) || (a.bi - b.bi) || (a.pi - b.pi));
      return { ...l, punkte, zahl: { ...(l.zahl || {}), tuer: punkte.filter((x) => x.art === ZU_TUN.TUER).length } }; },
    [week, stammdaten, tuerKontext, medTakt, statusVon],
  );
  // F-BA02-01 : sans elle, « 3 × 100 SI » avec un seul SI disait « nichts offen ».
  const sollLuecken = useMemo(() => sollLueckenDerWoche(week), [week]);

  // Un brouillon né pour une autre semaine ne se montre pas.
  const r = entwurf && entwurf.tag === wochenTag ? entwurf.r : null;

  // Le même brouillon, sur la semaine, un jour, une Schicht ou une ligne.
  // `umfang` : { art:"woche"|"tag"|"schicht"|"baustelle", tage?, kaesten?, d?, baustelle? }.
  const vorschlagen = async (umfang = { art: "woche" }, nochmal = false) => {   // B2 tour 2 ⑦ : sans les pièces médicales, on attend le oui / non du serveur (« wird geprüft »), puis on juge
    if (!nochmal) setStand({});
    const u = umfang && umfang.art ? umfang : { art: "woche" }; const nr = ++laufNr.current;
    const bauen = !smart ? () => wochenVorschlag({ week, ctxFuer, gewichte, tage: u.tage || null, kaesten: u.kaesten || null })
      : async () => inRuhe(vorschlagLauf({ week, ctxFuer, gewichte, tage: u.tage || null, kaesten: u.kaesten || null, richter: await richterHolen({ matrix }) }), { abgebrochen: () => nr !== laufNr.current });
    if (smart) { setEntwurf({ tag: wochenTag, umfang: u, r: null, rechnet: true }); setReiter("vorschlag"); setTiroir(true); }
    if (medizinVerdeckt()) { setEntwurf({ tag: wochenTag, umfang: u, r: null, prueft: true }); setReiter("vorschlag"); setTiroir(true); } let fertig; try { fertig = await medizinVorab(bauen); } catch (e) { console.warn("[planung] vorschlag", e); setEntwurf({ tag: wochenTag, umfang: u, r: null, prueft: false, fehler: true }); return; } setEntwurf({ tag: wochenTag, umfang: u,   // revue 11.11 : un calcul qui lève ne laisse plus « wird geprüft » à l'écran
      r: fertig });
    setReiter("vorschlag");
    setTiroir(true);
  };
  const umfang = entwurf && entwurf.tag === wochenTag ? entwurf.umfang : null;
  useEffect(() => { if (smart && entwurf && entwurf.rechnet && !laufNr.current) vorschlagen(entwurf.umfang); }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- S6 : le brouillon retrouvé, une fois
  const da1226 = useWerDaZeichen(), da1226Alt = useRef(da1226); useEffect(() => { if (da1226Alt.current === da1226) return; da1226Alt.current = da1226; if (entwurf && entwurf.tag === wochenTag && (entwurf.r || entwurf.rechnet)) vorschlagen(entwurf.umfang, true); }, [da1226]);   // eslint-disable-line react-hooks/exhaustive-deps -- « Wer ist da? » : ein neues Wort, der offene Vorschlag rechnet neu ; was schon übernommen ist, bleibt rücknehmbar
  const umfangText = (u) => {
    if (!u || u.art === "woche") return tt("die ganze Woche");
    const tag = u.d != null && week ? tagText(isoAus(week, u.d), sprache) : "";
    if (u.art === "tag") return tag || (u.tage || []).map((d) => tagText(isoAus(week, d), sprache)).join(", ");
    if (u.art === "schicht") return `${u.baustelle || tt("ohne Titel")} · ${tag}`;
    return `${u.baustelle || tt("ohne Titel")} · ${tt("die ganze Woche")}`;
  };
  // Les Kästen de la LIGNE d'un Kasten (ses Spuren comprises).
  const linieVon = (bi) => {
    const L = week ? zeilenBilden(week).find((x) => x.kaesten.some((k) => k.bi === bi)) : null;
    return L ? L.kaesten.map((k) => k.bi) : [bi];
  };
  //  16.10.2026 · ORDRE DE PROPRIETAIRE — LE ZWILLING DU KASTEN. Le bouton vit sur
  //  la ligne et sur la carte du jour (WochenboardGrid) ; la grille appelle la
  //  porte enregistrée ici, et c'est le MÊME brouillon que « Woche
  //  vorschlagen », sur le périmètre demandé : les autres chantiers ne sont
  //  pas touchés, rien ne s'écrit sans le oui, ligne par ligne. L'effet ne
  //  fait qu'EXPOSER la porte (un système extérieur) — le setState vit dans
  //  le gestionnaire du clic, côté grille.
  const [fixPP] = useState(() => planungsPanelFixAn()); const zwAktuell = useRef(null); zwAktuell.current = { vorschlagen, linieVon, melde: onZwillingBereit };   // fix:planungspanel_1218 ② : lue une fois au montage
  useEffect(() => {
    if (fixPP || typeof onZwillingBereit !== "function") return undefined;
    onZwillingBereit((o) => {
      if (!o) return;
      if (o.d != null) vorschlagen({ art: "schicht", tage: [o.d], kaesten: [o.bi], d: o.d, baustelle: o.baustelle || "" });
      else vorschlagen({ art: "baustelle", kaesten: linieVon(o.bi), baustelle: o.baustelle || "" });
    });
    return () => { onZwillingBereit(null); };
  });
  useEffect(() => {   // fix:planungspanel_1218 ② AN : la porte s'enregistre UNE fois ; elle lit le dernier état par la référence
    const melde = zwAktuell.current && zwAktuell.current.melde;
    if (!fixPP || typeof melde !== "function") return undefined;
    melde((o) => {
      if (!o) return;
      const { vorschlagen: vs, linieVon: lv } = zwAktuell.current;
      if (o.d != null) vs({ art: "schicht", tage: [o.d], kaesten: [o.bi], d: o.d, baustelle: o.baustelle || "" });
      else vs({ art: "baustelle", kaesten: lv(o.bi), baustelle: o.baustelle || "" });
    });
    return () => { melde(null); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {   // fix:planungspanel_1218 ③ AN : le panneau DÉJÀ monté lit la phrase que l'Assistent dépose (un seul retrait)
    if (!fixPP && !smart) return undefined;
    return satzHoeren(() => {
      const { text: t, ja } = satzAbholenMitJa();
      if (!t) return;
      setPostJa(ja); setPostNeu(t); setSatz(t); setGelesen(null); setPostWeg(false); setTiroir(true);
    });
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  // Les jours qui ont un poste ouvert : « Tag vorschlagen » ne s'offre que là.
  const offeneTage = new Set(liste.gemessen ? liste.punkte.filter((p) => p.art === ZU_TUN.OFFEN).map((p) => p.d) : []);

  // §6.2 : la Schicht annulée libère ses hommes ; l'assistant dit où ils manquent.
  const kannVorschlagen = !nurLesen && !!week && typeof ctxFuer === "function";
  const frei = useMemo(() => freiGeworden({ week, ctxFuer, gewichte, jeNachRegler: smart }), [week, ctxFuer, gewichte, smart]);
  const freiPersonen = useFreiUrteile({ week: smart ? week : null, personen: frei.gemessen ? frei.personen : FREI_LEER, matrix });   // S6 : AUS, la liste telle quelle
  // ============================================================
  //  16.10.2026 · BUGS-947 S125-5 — UN ✓ QUI MENT.
  //
  //  L'hôte refuse pour de vraies raisons : le mois est clos (`monatSperrt`),
  //  ou la porte de la cellule (`zellenEntscheidung`) dit non. Ces trois
  //  gestes-ci ignoraient le résultat et marquaient la ligne « reprise »
  //  quand même : le panneau annonçait un plan qui n'avait pas été écrit, et
  //  la ligne d'Ersatz disparaîssait de l'écran avec son conflit.
  //
  //  La convention existe déjà dans ce fichier — `kastenAnlegen` lit
  //  `if (r0 === false) return;`. Les trois la suivent désormais, et elles
  //  ATTENDENT le verdict : une porte d'hôte peut être asynchrone, et un
  //  `Promise` n'est jamais `=== false`.
  //
  //  `undefined` reste un OUI : l'hôte qui ne rend encore rien (App.jsx
  //  `setP`, hors périmètre de ce lot — à router) se comporte exactement
  //  comme hier. Le jour où il rendra `false` sur refus, l'écran le lira.
  // ============================================================
  const uebernehmen = async (z, name) => {
    if (nurLesen || !onUebernehmen || !name) return false;
    if (await onUebernehmen(z, name) === false) return false;
    setStand((s) => ({ ...s, [schluessel(z)]: { name } }));
    return true;
  };
  const zuruecknehmen = async (z) => {
    if (nurLesen || !onZuruecknehmen) return false;
    if (await onZuruecknehmen(z) === false) return false;
    setStand((s) => { const n = { ...s }; delete n[schluessel(z)]; return n; });
    return true;
  };
  const ablehnen = (z) => setStand((s) => ({ ...s, [schluessel(z)]: { abgelehnt: true } }));

  const offeneZeilen = r && r.gemessen ? r.zeilen.filter((z) => z.vorschlag && !stand[schluessel(z)]) : [];   const r36 = r36An(); const zStand = useZwillingStand(); const lehrenV = useLehrenVorschlag(), r36L0 = useLehrenFuerRang(r36 && ortImRangAn()), r36L = lehrenV || r36L0; const r36W = useMemo(() => (r36 && r && r.gemessen && week && typeof ctxFuer === "function" ? vorschlaegeNachWirkung(r.zeilen, { ctxFuer: (z) => ctxFuer(dayDate(week.monday, z.d)), welt: (zStand && zStand.welt) || null, lehren: r36L, wochen: [week] }) : null), [r36, r, week, ctxFuer, zStand, r36L]); useEntwurfMelden({ week, r, ctxFuer, welt: (zStand && zStand.welt) || null, r36W });   // Z1 raccordement 3 : les propositions rangées par effet, les postes vides en heures
  // S125-5 : une par une, et chacune attend son verdict — sinon le compte des
  // lignes reprises serait celui des clics, pas celui des ecritures.
  const [alleStopp, setAlleStopp] = useState(null);   // fix:planungspanel_1218 ① : { r, uebernommen, gesamt, abgelehnt }
  const alleUebernehmen = async () => { for (const z of offeneZeilen) await uebernehmen(z, z.vorschlag); };
  useEffect(() => {   // 24.12 : le Ja donné dans Josan vaut « Alle übernehmen » : ligne par ligne, par la porte de l'écran, jusqu'au premier Nein
    if (!autoFuellen.current || !r || !r.gemessen) return; autoFuellen.current = false;
    if (!offeneZeilen.length) { jaMelden({ offen: true, text: r.zeilen.length ? "Der Plan hat für die offenen Posten niemanden gefunden, der passt." : "Für diese Woche ist nichts offen." }); return; }
    (async () => { const e = await alleBisZumErstenNein(offeneZeilen, (z) => uebernehmen(z, z.vorschlag)); setAlleStopp(e.abgelehnt ? { ...e, r } : null);
      jaMelden(e.abgelehnt ? { offen: true, text: `${e.uebernommen} von ${e.gesamt} Posten sind eingetragen. Beim nächsten hat der Plan Nein gesagt: Er steht dort.` } : { getan: true, text: `${e.uebernommen} ${e.uebernommen === 1 ? "Posten ist" : "Posten sind"} im Plan eingetragen.` }); })();
  }, [r]);   // eslint-disable-line react-hooks/exhaustive-deps -- une fois, quand le brouillon est mesuré
  const alleBisNein = async () => { setAlleStopp(null); const e = await alleBisZumErstenNein(offeneZeilen, (z) => uebernehmen(z, z.vorschlag)); setAlleStopp(e.abgelehnt ? { ...e, r } : null); };   // fix:planungspanel_1218 ① AN

  //  M1.ba-02 · 12.11 (33a) — UNE SEULE SOURCE DE COMPTE. Depuis L-REFUS-7 (F-BA02-01b),
  //  `offenePosten` porte lui-même un poste virtuel PAR PLACE de Sollbesetzung manquante
  //  (`soll_ohne_zeile`). Un manque déjà porté là ne se compte plus une seconde fois ici ; la
  //  liste « Laut Sollbesetzung » reste affichée, pour information. Sans ces postes (base
  //  sans L-REFUS-7), le manque compte comme avant.
  const sollUngedeckt = sollLuecken.filter((l) => !liste.punkte.some((p) => p && p.bi === l.bi && p.d === l.d
    && (p.virtuell || p.grund === "soll_ohne_zeile" || p.offenGrund === "soll_ohne_zeile")));
  const vorbeiAn = zuTunVorbeiAn(); const heuteTag = vorbeiAn ? heuteIso() : "";   // planung:zutun_vorbei_1223 (AUS : la liste d'hier)
  const istVorbei = (p) => !!(heuteTag && p && p.datum && p.datum < heuteTag);
  const punkteVorbei = liste.gemessen && vorbeiAn ? liste.punkte.filter(istVorbei) : [];
  const punkteJetzt = liste.gemessen ? (punkteVorbei.length ? liste.punkte.filter((p) => !istVorbei(p)) : liste.punkte) : [];
  const zahlZuTun = liste.gemessen ? punkteJetzt.length + sollUngedeckt.filter((l) => !istVorbei(l)).length : null;

  // ---- lot E : « Ersatz vorschlagen », là où le conflit se voit ----
  const ersatzZeilen = ersatz.tag === wochenTag ? ersatz.zeilen : {};
  const ersatzSuchen = async (p) => {   // B2 tour 2 ⑦ : la porte juge après le oui / non du serveur
    let e; try { e = await medizinVorab(smart ? async () => inRuhe(ersatzLauf({ week, ctxFuer, gewichte, punkt: p, richter: await richterHolen({ matrix }) })) : () => ersatzVorschlag({ week, ctxFuer, gewichte, punkt: p })); } catch (err) { console.warn("[planung] ersatz", err); e = { gemessen: false }; }   // revue 11.11 : l'échec se dit (« ließ sich nicht berechnen »)
    setErsatz((alt) => ({ tag: wochenTag, zeilen: { ...(alt.tag === wochenTag ? alt.zeilen : null), [schluessel(p)]: e } }));
  };
  const ersetzen = async (p, name) => {
    if (nurLesen || !onUebernehmen || !name) return false;
    // S125-5 : la ligne d'Ersatz ne quitte l'ecran que si le plan a pris le
    // remplacant. Sinon le conflit disparaissait en laissant le poste vide.
    if (await onUebernehmen(p, name) === false) return false;
    setErsatz((alt) => { const z = { ...(alt.tag === wochenTag ? alt.zeilen : null) }; delete z[schluessel(p)]; return { tag: wochenTag, zeilen: z }; });
    return true;
  };

  // ---- lot H : un Kasten depuis une phrase ----
  // 24.12 « un seul Ja » : ce que le geste lancé pour Josan est devenu se dit ici aussi, calmement, sous le champ ; et part à la carte de Josan.
  const [jaErg, setJaErg] = useState(null); const jaMelden = (e) => { setJaErg(e || null); planErgebnisMelden(e); };
  const mitLehre = (r, tage) => (lehrenV && r && r.erkannt && r.fehlend.length ? satzMitLehre(r, lehreAmOrt(lehrenV, week, (baustelleIm((r.werte && r.werte.baustelle) || "", week) || {}).titel || r.werte.baustelle, { tage })) : r); const [befehl, setBefehl] = useState(null), satzNr = useRef(0);   // S6 : { tag, nr, b, satz } ; AUS : toujours null
  const satzLesen = (t = satz, auto = false) => {
    const b0 = smart && week ? satzVerstehen(t, { week, stammdaten }) : null, b = nurLesen && fragen ? alsFrage(b0 || (planSatz(t, { week }).erkannt ? { art: SATZ_ART.PLANEN } : null)) : b0; if (auto && b && b.art === NUR_FRAGEN) jaMelden({ offen: true, text: NUR_FRAGEN_TEXT });
    if (b && b.art === SATZ_ART.FUELLEN) { setBefehl(null); setGelesen(null); if (auto) autoFuellen.current = true; return vorschlagen(b.kaesten ? { art: "baustelle", kaesten: b.kaesten, tage: b.tage, baustelle: b.baustelle } : b.tage ? { art: "tag", tage: b.tage, d: b.tage.length === 1 ? b.tage[0] : null } : { art: "woche" }); }
    if (b && b.art === SATZ_ART.BEWERTBAR) { setBefehl(null); setGelesen(null); if (auto) jaMelden({ offen: true, text: "Der Plan zeigt dort, was der Woche fehlt. Eingetragen ist nichts." }); if (ein && typeof ein.reparaturen === "function") setRep({ tag: wochenTag, gruppen: reparaturenNachVerantwortung(ein.reparaturen()) }); setReiter("einstellungen"); setTimeout(() => document.querySelector('[data-anker="planung.verantwortung"]')?.scrollIntoView({ block: "center" }), 80); return setTiroir(true); }   // A1 SMART : la même liste que « Prüfen »
    if (b) { satzNr.current += 1; setGelesen(null); return setBefehl({ tag: wochenTag, nr: satzNr.current, b: b.art === SATZ_ART.PLANEN && b.satz ? { ...b, satz: mitLehre(b.satz, b.tage) } : b, satz: t, auto }); }
    if (auto) jaMelden({ offen: true, text: "Der Plan hat den Satz nicht als Auftrag gelesen. Er steht dort im Feld." });
    setBefehl(null); { const r = planSatz(t, { week }); return setGelesen({ tag: wochenTag, r: mitLehre(r, r.erkannt && r.werte.d != null ? [r.werte.d] : null) }); }
  };
  const satzNeu = (t, auto = false) => { setSatz(t); setPostWeg(true); satzLesen(t, auto === true); };
  // La phrase déposée par Josan passe par la MÊME lecture que celle qu'on tape (AUS : planSatz seul, ligne satzR), une fois, quand la semaine est là.
  const postSatz = postNeu != null ? postNeu : post, postBereit = smart && !!postSatz && !postWeg && !!week && typeof ctxFuer === "function", postLesen = useRef(null);
  useEffect(() => { postLesen.current = satzNeu; });
  useEffect(() => { if (postBereit) postLesen.current(postSatz, postJa); }, [postBereit, postSatz]);   // eslint-disable-line react-hooks/exhaustive-deps -- la marque voyage avec la phrase
  const befehlDa = befehl && befehl.tag === wochenTag ? befehl : null;
  const rechnenSmart = (machen, weg) => medizinVorab(async () => inRuhe(machen(await richterHolen({ matrix })), { abgebrochen: weg }));
  const satzR = gelesen ? (gelesen.tag === wochenTag ? gelesen.r : null)
    : (!smart && (postNeu != null ? postNeu : post) && !postWeg && week ? planSatz(postNeu != null ? postNeu : post, { week }) : null);
  // La phrase venue de l'assistant se lit dès que le plan est là, et le
  // panneau s'ouvre sur elle : le brouillon se montre, rien ne s'écrit.

  const satzKasten = satzR ? kastenAusSatz(satzR) : null;
  const kastenAnlegen = () => {
    if (nurLesen || !onKastenAnlegen || !satzKasten) return;
    const r0 = onKastenAnlegen(satzKasten, satzR.werte);
    if (r0 === false) return;          // la porte de l'hôte a refusé, et l'a dit
    setSatz(""); setGelesen(null); setPostWeg(true); setEntwurf(null); setReiter("zutun");
  };

  // ---- Wortlaut 455, lot F : l'onglet Einstellungen ----
  const ein = einstellungen && typeof einstellungen === "object" ? einstellungen : null;
  const einMatrix = ein ? ein.matrix : null;
  const einDa = !!ein;
  const dist = useMemo(() => (einDa ? distanzLage({ matrix: einMatrix, week, stammdaten }) : { gemessen: false, grund: "matrix_ungelesen" }),
    [einDa, einMatrix, week, stammdaten]);
  const [repRoh, setRep] = useState(null);           // { tag, gruppen } : calculé au clic, jeté avec la semaine
  const rep = repRoh && repRoh.tag === wochenTag ? repRoh : null;
  const [relaisStand, setRelaisStand] = useState({}); // par responsable : { ok, text }
  const [laeuftRelais, setLaeuftRelais] = useState(false);
  // « Schick das der Lohn » : la question part au profil qui porte l'écran du
  // responsable, par le relais de la maison (staffelstab), exécutée par le
  // livre des ordres (la porte `sende`, la trace, le refus dit tel quel).
  const relaisSchicken = async (g) => {
    if (!ein || !ein.relais || laeuftRelais) return;
    const { frage, fakten } = relaisFrage(g, wochenTag);
    const v = relaisVorschlagen(null, { profil: ein.relais.profil, konto: ein.relais.kontoId, refus: { code: "kein_recht" }, ansicht: g.ansicht, frage, fakten });   // 477-7.3 : la réponse au compte qui demande (L-REFUS-8)
    if (!v || !v.meldung) { setRelaisStand((s0) => ({ ...s0, [g.wer]: { ok: false, text: tt(v ? v.text : "Niemand kann das übernehmen.") } })); return; }
    setLaeuftRelais(true);
    try {
      const lauf = await auftragAusfuehren(relaisAlsAuftrag(v), { akteur: ein.relais.akteur, tueren: josanRelaisAn() ? { ...ein.relais.tueren, sende: () => josanRelaisStellen(v.meldung, { ansicht: g.ansicht }) } : ein.relais.tueren, speicher: null, frage });
      if (lauf.ok) relaisStellen(v.meldung);   // SMART CH4 (12.11) : la question rangée pour la Lage du profil cible (AUS : aucun appel)
      const gef = (lauf.bericht || []).find((b) => b.refus) || null;
      setRelaisStand((s0) => ({ ...s0, [g.wer]: lauf.ok
        ? { ok: true, text: `${tt("Gesendet an")}: ${(v.anLabel || []).map((x) => tt(x)).join(", ")}` }
        : { ok: false, text: tt((lauf.refus && lauf.refus.text) || (gef && gef.refus && gef.refus.text) || "Die Tür hat den Schritt abgelehnt.") } }));
    } catch (e) { setRelaisStand((s0) => ({ ...s0, [g.wer]: { ok: false, text: klartextBreit(tt((e && e.message) || "Die Tür hat den Schritt abgelehnt.")) } })); } finally { setLaeuftRelais(false); }   // revue 11.11 : un relais qui lève le dit
  };

  // ---- lot G : les adresses qui manquent, comme une file ----
  const adressen = useMemo(() => fehlendeAdressen({ week, stammdaten }), [week, stammdaten]);
  const zahlAdressen = adressen.gemessen ? adressen.zahl.baustellen + (adressen.zahl.personen || 0) : null;

  // Le geste principal : un seul exemplaire par rendu (son ancre reste unique),
  // dans l'en-tête au bureau, en tête du tiroir au téléphone (Wortlaut 474).
  const vorschlagKnopf = (
    <button type="button" className="pa2-btn pa2-btn-stark" data-anker="planung.woche-vorschlagen"
      disabled={!week || typeof ctxFuer !== "function"}
      title={!week || typeof ctxFuer !== "function" ? tt("Der Plan ist noch nicht gelesen.") : tt("Für jeden offenen Posten eine Person vorschlagen — nichts wird ohne dein Ja eingetragen.")}
      onClick={() => vorschlagen({ art: "woche" })}>{tt("Woche vorschlagen")}</button>
  );

  const oben = assistentObenAn(); const tausch = <>{tauschVerlaufDazu()}</>;   // fix:wochenplan_assistent_oben_1220 (AUS : le rendu d'hier) ; concept:v2_tausch_verlauf_1220 (AUS : null, rien rendu)
  const panel = (
    <section className={"pa2" + (telefon ? " pa2-zeile" : "")} data-anker="planung.panel" aria-label={tt("Planungsassistent")}>
      {telefon ? (
        /* Wortlaut 474 : au téléphone, une ligne de la rangée (titre en petite
           capitale, compte à droite, chevron) ; elle ouvre le tiroir. */
        <header className="pa2-kopf">
          <button type="button" className="pa2-btn pa2-griff dispo-falte-kopf" data-anker="planung.tiroir-oeffnen" data-tut-tipp=""
            aria-expanded={tiroir} onClick={() => setTiroir(true)}>
            <span className="dispo-falte-titel">{tt("Planungsassistent")}</span>
            {zahlZuTun ? <span className="pa2-zahl dispo-falte-zahl">{zahlZuTun}</span> : null}
            <span className="dispo-falte-pfeil" aria-hidden="true">›</span>
          </button>
        </header>
      ) : (
      <header className="pa2-kopf">
        <h3 className="pa2-titel">{tt("Planungsassistent")}</h3>
        {!nurLesen ? vorschlagKnopf : null}
        {/* La poignée du tiroir : visible au téléphone seulement (la feuille). */}
        <button type="button" className="pa2-btn pa2-griff" data-anker="planung.tiroir-oeffnen"
          aria-expanded={tiroir} onClick={() => setTiroir(true)}>
          {tt("Öffnen")}{zahlZuTun ? <span className="pa2-zahl">{zahlZuTun}</span> : null}
        </button>
      </header>
      )}

      {tiroir ? <div className="pa2-schleier" data-anker="planung.tiroir-schleier" onClick={() => setTiroir(false)} /> : null}
      <div className={"pa2-koerper" + (tiroir ? " pa2-auf" : "")} data-anker="planung.tiroir"
        role={tiroir ? "dialog" : undefined} aria-label={tiroir ? tt("Planungsassistent") : undefined}>
        <div className="pa2-tiroir-kopf">
          <b>{tt("Planungsassistent")}</b>
          <button type="button" className="pa2-btn" data-anker="planung.tiroir-schliessen"
            onClick={() => setTiroir(false)}>{tt("Schließen")}</button>
        </div>
        {telefon && !nurLesen ? <div className="pa2-akt pa2-tiroir-geste">{vorschlagKnopf}</div> : null}

      {/* Lot H — la phrase. Elle ne pose rien : elle se LIT, le brouillon se
          montre, et « Kasten anlegen » passe par la porte de l'hôte. */}
      {!nurLesen || (fragen && smart) ? (
        <div className="pa2-satz" data-anker="planung.satz">
          <input className="pa2-satz-feld" data-anker="planung.satz-feld" type="text" value={satz}
            aria-label={tt(nurLesen ? "In einem Satz fragen" : "In einem Satz planen")}
            placeholder={tt(nurLesen ? "Wer wohnt am nächsten an Hanau?" : "Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI")}
            onChange={(e) => { setSatz(e.target.value); setGelesen(null); setBefehl(null); setPostWeg(true); setJaErg(null); }}
            onKeyDown={(e) => { if (e.key === "Enter" && satz.trim()) satzLesen(); }} />
          <button type="button" className="pa2-btn" data-anker="planung.satz-lesen" disabled={!satz.trim() || !week}
            title={!week ? tt("Der Plan ist noch nicht gelesen.") : !satz.trim() ? tt("Zuerst einen Satz schreiben.") : ""}
            onClick={() => satzLesen()}>{tt(nurLesen ? "Fragen" : "Entwurf zeigen")}</button>
          {satzR && !satzR.erkannt
            ? <p className="pa2-leer pa2-satz-antwort" data-anker="planung.satz-antwort">{smart ? tt("Das habe ich nicht verstanden. Unten stehen Beispiele.") : tt("Das ist kein Planungssatz. Er beginnt mit „Plane“, dann Baustelle, Tag, Uhrzeit und Funktionen.")}</p> : null}
          {jaErg && jaErg.text ? <p className={jaErg.getan ? "pa2-hinweis" : "pa2-leer"} data-anker="planung.satz-ergebnis" role="status">{jaErg.getan ? "✓ " : ""}{tt(jaErg.text)}</p> : null}
          {befehlDa ? <SatzAntwort key={befehlDa.nr} befehl={befehlDa.b} satz={befehlDa.satz} week={week} ctxFuer={ctxFuer} gewichte={gewichte} stammdaten={stammdaten} matrix={matrix} vorschlag={r} strategie={ein ? ein.strategie : null} istDaten={ein ? ein.istDaten : null}
            tagText={(d) => tagText(isoAus(week, d), sprache)} rechnen={rechnenSmart} onWahl={satzNeu} auto={!!befehlDa.auto} onErgebnis={jaMelden} nurFragen={nurLesen} onUebernehmen={nurLesen ? null : onUebernehmen} onKasten={onKastenAnlegen} onDuplizieren={onDuplizieren} onWocheKopieren={onWocheKopieren}
            onStrategie={ein && !nurLesen ? ein.onStrategie : null} onAdressen={onAdressenErfassen} onFertig={() => { setBefehl(null); setSatz(""); }} /> : null}
          {smart ? <SatzBeispiele onWahl={satzNeu} {...(nurLesen ? { liste: FRAGE_BEISPIELE } : {})} /> : null}
          {satzR && satzR.erkannt && !nurLesen ? (
            <div className="pa2-ersatz pa2-satz-antwort" data-anker="planung.satz-antwort">
              <p className="pa2-wer">
                {satzR.werte.baustelle || "…"} · {satzR.werte.datum ? tagText(satzR.werte.datum, sprache) : "…"} · {satzR.werte.von ? `${satzR.werte.von}-${satzR.werte.bis}` : "…"}
              </p>
              {satzR.werte.posten.length
                ? <p className="pa2-gruende">{satzR.werte.posten.map((x) => `${x.anzahl} × ${x.funktion}`).join(" · ")}</p> : null}
              {satzR.lehre ? satzR.lehre.map((x) => <p key={x} className="pa2-gruende" data-anker="planung.satz-lehre-wirkt">{tt(x)}</p>) : null}{satzR.fehlend.length
                ? <p className="pa2-leer" data-anker="planung.satz-fehlt">{tt("Es fehlt noch")}: {satzR.fehlend.map((f) => tt(SATZ_FEHLT[f] || f)).join(", ")}.</p>
                : (
                  <div className="pa2-akt">
                    <button type="button" className="pa2-btn pa2-btn-stark" data-anker="planung.kasten-anlegen"
                      disabled={!onKastenAnlegen}
                      title={tt("Legt die Baustelle mit ihren offenen Posten in dieser Woche an. Namen trägt erst der Vorschlag ein, nach deinem Ja.")}
                      onClick={kastenAnlegen}>{tt("Baustelle anlegen")}</button>
                    <button type="button" className="pa2-btn" data-anker="planung.satz-verwerfen"
                      onClick={() => { setGelesen(null); setSatz(""); setPostWeg(true); }}>{tt("Verwerfen")}</button>
                  </div>
                )}
            </div>
          ) : null}
        </div>
      ) : null}

      {liste.ungeprueft ? <p className="pa2-stumm" role="status" data-anker="planung.nachweise-offen">{tt(nachweiseOffenText())}</p> : null}
      <nav className="pa2-reiter" data-anker="planung.reiter">
        {[["zutun", "Zu tun", zahlZuTun], ["vorschlag", "Vorschlag", r && r.gemessen ? r.zahl.vorgeschlagen : null],
          ["vergleich", "Vergleich", null], ["einstellungen", "Einstellungen", zahlAdressen || null]]
          .map(([id, label, zahl]) => (
            <button key={id} type="button" className={"pa2-reit" + (reiter === id ? " pa2-reit-an" : "")}
              data-anker={"planung.reiter-" + id} aria-pressed={reiter === id} onClick={() => setReiter(id)}>
              {tt(label)}{zahl != null ? <span className="pa2-zahl">{zahl}</span> : null}
            </button>
          ))}
      </nav>

      {reiter === "zutun" ? (
        <div className="pa2-liste" data-anker="planung.zutun">{week ? <FolgenZweiOrte week={week} /> : null}{smart ? <HinweiseImPlan week={week} punkte={liste.gemessen ? liste.punkte : FREI_LEER} onKastenOeffnen={onKastenOeffnen} /> : null}
          {!liste.gemessen ? <p className="pa2-stumm">{tt("Der Plan ist noch nicht gelesen.")}</p>
            : !liste.punkte.length && !Object.values(zuTunZu).includes(false) ? (sollLuecken.length ? null : <p className="pa2-stumm">{tt("Für diese Woche ist nichts offen.")}</p>)
              : (() => {
                const g = zuTunGruppieren(punkteJetzt, { offenArt: ZU_TUN.OFFEN, filter: zuTunFilter });
                const alt = punkteVorbei.length ? zuTunGruppieren(punkteVorbei, { offenArt: ZU_TUN.OFFEN, filter: ZU_TUN_FILTER.ALLE }) : null;
                // Wortlaut 490 (08.10.2026) : « par defaut tous les menus du
                // Planungsassistent doivent etre verborgen, avec la fleche » et
                // « au niveau de Ersatz-Vorschlag, ca doit etre verborgen ».
                // TOUS les jours sont replies par defaut, le premier compris, et
                // le bouton « Ersatz vorschlagen » qui vit dans leurs lignes avec
                // eux. L'en-tete du jour porte ses comptes (conflits, postes
                // ouverts) : rien n'est cache sans etre compte. Un jour que la
                // personne a ouvert reste ouvert tant que la semaine ne change pas.
                const istZu = (t) => (zuTunZu[t.d] !== undefined ? zuTunZu[t.d] : true);
                const einzelZeile = (p, key) => (
<div key={key} className="pa2-zeile" data-anker={"planung.zutun-" + p.art}>
                  <span className="pa2-tag">{tagText(p.datum, sprache)}</span>
                  <span className="pa2-was">
                    <b>{p.baustelle || tt("ohne Titel")}</b>
                    {p.art === ZU_TUN.OFFEN
                      ? (p.ohneFunktion ? <span> · {tt("Niemand eingeteilt")} · {tt("Funktion fehlt")}</span> : <span> · {p.funktion} · {tt("Posten offen")}</span>)
                      : <span> · {p.name}{p.funktion ? ` (${p.funktion})` : ""} · {p.grund}</span>}
                  </span>
                  {p.art === ZU_TUN.OFFEN && kannVorschlagen && !p.ohneFunktion ? (
                    <button type="button" className="pa2-btn" data-anker="planung.schicht-vorschlagen"
                      onClick={() => vorschlagen({ art: "schicht", tage: [p.d], kaesten: [p.bi], d: p.d, baustelle: p.baustelle })}>{tt("Diese Schicht vorschlagen")}</button>
                  ) : null}
                  {/* Lot E — le conflit se répare là où il se voit. La ligne
                      offre un remplaçant, sa raison et ce que cela coûte à ses
                      heures ; rien n'est écrit avant « Ersetzen ». */}
                  {p.art === ZU_TUN.TUER && !nurLesen && p.funktion ? (() => {
                    const e = ersatzZeilen[schluessel(p)] || null;
                    if (!e) return (
                      <button type="button" className="pa2-btn pa2-ersatz-btn" data-anker="planung.ersatz-vorschlagen"
                        disabled={typeof ctxFuer !== "function"}
                        title={typeof ctxFuer !== "function" ? tt("Der Plan ist noch nicht gelesen.") : ""}
                        onClick={() => ersatzSuchen(p)}>{tt("Ersatz vorschlagen")}</button>);
                    if (!e.gemessen) return <p className="pa2-leer pa2-ersatz" data-anker="planung.ersatz">{tt("Der Ersatz ließ sich nicht berechnen.")}</p>;
                    if (!e.zeile.vorschlag) return <p className="pa2-leer pa2-ersatz" data-anker="planung.ersatz">{offenText(e.zeile, tt)}</p>;
                    return (
                      <div className="pa2-ersatz" data-anker="planung.ersatz">
                        <p className="pa2-wer">→ {e.zeile.vorschlag}</p>
                        <p className="pa2-gruende">{vorschlagGruende(e.zeile.fakten, tt).map((g) => g.text).join(" · ")}</p>
                        <p className="pa2-gruende" data-anker="planung.ersatz-kosten">
                          {e.kosten.minuten == null ? tt("Schichtdauer nicht lesbar.")
                            : `${tt("Diese Woche")}: ${stundenText(e.kosten.wocheVorher)} → ${stundenText(e.kosten.wocheNachher)}.`}
                          {smart ? null : <>{" "}{tt("Kilometer und Unterkunft: nicht berechnet.")}</>}
                        </p>{smart ? <ZuBestaetigen fakten={e.zeile.fakten} /> : null}
                        <div className="pa2-akt">
                          <button type="button" className="pa2-btn pa2-btn-stark" data-anker="planung.ersetzen"
                            disabled={!onUebernehmen}
                            title={!onUebernehmen ? tt("In dieser Ansicht wird nichts eingetragen.") : ""}
                            onClick={() => ersetzen(p, e.zeile.vorschlag)}>{tt("Ersetzen")}</button>
                          {e.zeile.alternativen.map((a) => (
                            <button key={a.name} type="button" className="pa2-chip"
                              title={vorschlagGruende(a.fakten, tt).map((g) => g.text).join(" · ")}
                              onClick={() => ersetzen(p, a.name)}>{a.name}</button>
                          ))}
                        </div>
                      </div>);
                  })() : null}
                </div>
                );
                const tagGruppe = (t) => {
                    const zu = istZu(t);
                    return (
                      <section key={t.d} className="pa2-tag-gruppe" data-anker="planung.zutun-tag">
                        <button type="button" className="pa2-tag-kopf" aria-expanded={!zu}
                          onClick={() => setZuTunZu((alt) => ({ ...alt, [t.d]: !zu }))}>
                          <span className="pa2-tag">{tagText(t.datum, sprache)}</span>
                          <span className="pa2-tag-zahl">
                            {t.konflikte ? <span className="pa2-tag-konflikt">{t.konflikte} {t.konflikte === 1 ? tt("Konflikt") : tt("Konflikte")}</span> : null}
                            {t.offen ? <span>{t.offen} {tt("Posten offen")}</span> : null}
                          </span>
                          <span className="pa2-tag-pfeil" aria-hidden="true">{zu ? "▸" : "▾"}</span>
                        </button>
                        {!zu ? t.zeilen.map((z, j) => (z.art === "einzeln"
                          ? einzelZeile(z.punkt, "e" + j)
                          : (
                            <div key={"o" + z.bi} className="pa2-zeile pa2-gruppe" data-anker={"planung.zutun-" + ZU_TUN.OFFEN}>
                              <span className="pa2-was">
                                <b>{z.baustelle || tt("ohne Titel")}</b>
                                {z.ohneFunktion && z.ohneFunktion === z.anzahl ? <span data-anker="planung.funktion-fehlt"> · {tt("Niemand eingeteilt")} · {tt("Funktion fehlt")}</span> : <span> · {z.anzahl} {tt("Posten offen")}</span>}
                                <span className="pa2-funktionen">{funktionenText(z.funktionen)}</span>
                              </span>
                              {kannVorschlagen && !(z.ohneFunktion && z.ohneFunktion === z.anzahl) ? (   /* sans fonction, le brouillon ne peut proposer personne */
                                <span className="pa2-akt">
                                  <button type="button" className="pa2-btn" data-anker="planung.schicht-vorschlagen"
                                    onClick={() => vorschlagen({ art: "schicht", tage: [t.d], kaesten: [z.bi], d: t.d, baustelle: z.baustelle })}>{tt("Diese Schicht vorschlagen")}</button>
                                  <button type="button" className="pa2-btn" data-anker="planung.baustelle-vorschlagen"
                                    onClick={() => vorschlagen({ art: "baustelle", kaesten: linieVon(z.bi), baustelle: z.baustelle })}>
                                    {tt("Woche vorschlagen für")} {z.baustelle || tt("ohne Titel")}</button>
                                </span>
                              ) : null}
                              {onKastenOeffnen ? (
                                <button type="button" className="pa2-btn" data-anker="planung.kasten-oeffnen"
                                  onClick={() => onKastenOeffnen(z.bi)}>{z.ohneFunktion ? tt("Funktion eintragen") : tt("Öffnen")}</button>
                              ) : null}
                            </div>
                          ))) : null}
                      </section>);
                };
                return (<>
                  <div className="pa2-filter" role="group" aria-label={tt("Filter")} data-anker="planung.zutun-filter">
                    {[[ZU_TUN_FILTER.ALLE, "Alle", g.anzahl], [ZU_TUN_FILTER.KONFLIKTE, "Konflikte", g.konflikte],
                      [ZU_TUN_FILTER.OFFEN, "Offene Posten", g.offen]].map(([id, label, zahl]) => (
                      <button key={id} type="button" className={"pa2-chip" + (zuTunFilter === id ? " pa2-chip-an" : "")}
                        aria-pressed={zuTunFilter === id} disabled={!zahl && id !== ZU_TUN_FILTER.ALLE}
                        title={!zahl && id !== ZU_TUN_FILTER.ALLE ? tt("Unter diesem Filter steht nichts offen.") : undefined}
                        onClick={() => setZuTunFilter(id)}>{tt(label)} <span className="pa2-zahl">{zahl}</span></button>
                    ))}
                  </div>
                  {!punkteJetzt.length ? <p className="pa2-stumm">{tt("Ab heute ist in dieser Woche nichts offen.")}</p> : null}
                  {zuTunTage(g.tage, zuTunZu).map(({ d, t }) => <Fragment key={wochenTag + "|" + d}>{t ? tagGruppe(t) : null}{!nurLesen && zuTunZu[d] === false ? <ZwillingHier ursache="person" dinge={zuTunSachen(week, punkteJetzt, d)} satz="Bis das gelöst ist, fehlt an diesem Tag jemand." titel="Schicht nicht besetzt" ort={(punkteJetzt.find((p) => p.d === d) || {}).baustelle || ""} /> : null}</Fragment>)}
                  {alt ? (
                    <details open className="pa2-vorbei" data-anker="planung.zutun-vorbei">
                      <summary>{tt("Schon vorbei")} <span className="pa2-zahl">{alt.anzahl}</span></summary>
                      {alt.tage.map(tagGruppe)}
                    </details>
                  ) : null}
                </>);
              })()}
          {/* F-BA02-01 (M1.ba-02) — Wortlaut 374/375 : la fonction requise qui
              manque se dit ici comme dans le plan. Le Vorschlag ne pose que dans
              une ligne existante : la phrase dit le geste qui le rend possible. */}
          {liste.gemessen && sollLuecken.length ? (
            <section className="pa2-frei" data-anker="planung.zutun-soll">
              <b>{tt("Laut Sollbesetzung fehlen noch Personen")}</b>
              {sollLuecken.map((l) => (
                <div key={l.bi + "|" + l.d + "|" + l.funktion} className="pa2-zeile">
                  <span className="pa2-tag">{tagText(l.datum, sprache)}</span>
                  <span className="pa2-was"><b>{l.baustelle || tt("ohne Titel")}</b> · {l.funktion} · {l.fehlt} {l.fehlt === 1 ? tt("fehlt") : tt("fehlen")}</span>
                </div>
              ))}
              <span className="pa2-leer">{tt("Lege im Plan eine Zeile mit dieser Funktion an – dann schlägt der Assistent jemanden vor.")}</span>
            </section>
          ) : null}
          {liste.gemessen && !liste.tuerGemessen
            ? <p className="pa2-hinweis">{tt("Die Planungsregeln wurden hier nicht gelesen; gezeigt werden nur die offenen Posten.")}</p> : null}
          {/* §6.2 — la Schicht annulée libère ses hommes : ils sont nommés, et
              chacun porte les postes ouverts du même jour que la porte lui
              ouvre. Rien n'est écrit avant le clic, par la porte de l'écran. */}
          {freiPersonen.length ? (
            <section className="pa2-frei" data-anker="planung.frei-geworden">
              <b>{tt("Frei geworden durch eine stornierte Schicht")}</b>
              {freiPersonen.map((f) => (
                <div key={f.name + "|" + f.von.d} className="pa2-zeile">
                  <span className="pa2-was"><b>{f.name}</b> · {f.von.baustelle || tt("ohne Titel")} · {tagText(isoAus(week, f.von.d), sprache)}</span>
                  {f.vorschlaege.length ? (
                    <span className="pa2-akt">
                      {f.vorschlaege.map((v) => (
                        <button key={schluessel(v)} type="button" className="pa2-chip" data-anker="planung.frei-einplanen"
                          disabled={nurLesen || !onUebernehmen}
                          title={nurLesen || !onUebernehmen ? tt("In dieser Ansicht wird nichts eingetragen.") : tt("Durch dieselbe Planungsregel wie von Hand eintragen")}
                          onClick={() => uebernehmen({ ...v, art: ZU_TUN.OFFEN }, f.name)}>→ {v.baustelle || tt("ohne Titel")} · {v.funktion}</button>
                      ))}
                    </span>
                  ) : f.laeuft ? <span className="pa2-leer">{tt("Wily prüft Fahrt, Bett und Fahrzeug …")}</span> : f.nicht && f.nicht.length ? <span className="pa2-leer">{f.nicht.map((x) => `${x.posten.baustelle || tt("ohne Titel")}: ${x.urteil.gruende[0].text}`).join(" · ")}</span> : <span className="pa2-leer">{f.offeneAmTag === 0 ? tt("An diesem Tag ist kein Posten offen.") : tt("An diesem Tag lässt die Planungsregel keinen offenen Posten für diese Person zu.")}</span>}{f.ungeprueft && f.vorschlaege.length ? <span className="pa2-leer">{tt("Fahrt, Bett und Fahrzeug nicht geprüft")}</span> : null}
                </div>
              ))}
            </section>
          ) : null}
        </div>
      ) : null}

      {smart && reiter === "zutun" ? <LehrenDerWoche week={week} /> : null}
      {reiter === "vorschlag" ? (
        <div className="pa2-liste" data-anker="planung.vorschlag">
          {/* §4.1 — « Tag vorschlagen » : le même brouillon, sur un seul jour.
              Un jour sans poste ouvert ne s'offre pas, et le dit. */}
          {kannVorschlagen ? (
            <div className="pa2-tage" role="group" aria-label={tt("Tag vorschlagen")} data-anker="planung.tag-vorschlagen">
              <span className="pa2-alt-t">{tt("Tag vorschlagen")}:</span>
              {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                <button key={d} type="button" className={"pa2-chip" + (umfang && umfang.art === "tag" && umfang.d === d ? " pa2-chip-an" : "")}
                  disabled={!offeneTage.has(d)} aria-pressed={!!(umfang && umfang.art === "tag" && umfang.d === d)}
                  title={offeneTage.has(d) ? "" : tt("An diesem Tag ist kein Posten offen.")}
                  onClick={() => vorschlagen({ art: "tag", tage: [d], d })}>{tagText(isoAus(week, d), sprache)}</button>
              ))}
            </div>
          ) : null}
          {r && umfang ? <p className="pa2-hinweis" data-anker="planung.vorschlag-umfang">{tt("Vorschlag für")}: {umfangText(umfang)}</p> : null}
          {!r ? <p className="pa2-stumm">{entwurf && entwurf.rechnet && entwurf.tag === wochenTag ? tt("Wily prüft Zeiten, Fahrzeug, Fahrt und Bett …") : entwurf && entwurf.prueft && entwurf.tag === wochenTag ? tt("Pflichtnachweise werden geprüft …") : entwurf && entwurf.fehler && entwurf.tag === wochenTag ? tt("Der Vorschlag ließ sich nicht berechnen.") : tt("Noch kein Vorschlag. „Woche vorschlagen“ füllt die offenen Posten als Entwurf.")}</p>
            : !r.gemessen ? <p className="pa2-stumm">{tt("Der Plan ist noch nicht gelesen.")}</p>
              : !r.zeilen.length ? <p className="pa2-stumm">{tt("Für diese Woche ist nichts offen.")}</p>
                : (<>
                  <p className="pa2-kopfsatz" data-anker="planung.vorschlag-kopf">
                    {r.zahl.vorgeschlagen} / {r.zahl.offen} {tt("offene Posten haben einen Vorschlag.")}
                    {r.zahl.leer ? ` ${r.zahl.leer} ${tt("bleiben offen.")}` : ""}
                  </p>
                  {smart ? <MachbarKopf r={r} /> : null}{r36W ? <LueckeStunden luecke={lueckeInStunden(r.zeilen.filter((z) => !z.vorschlag))} /> : null}<AbdeckungSoll week={week} zeilen={r.zeilen} /><AlleVorschlaege zeilen={r.zeilen.filter((z) => !z.vorschlag || !stand[schluessel(z)])} />{(r36W ? r36W.map((w) => w.zeile) : r.zeilen).map((z, zi) => {
                    const s = stand[schluessel(z)] || null;
                    return (
                      <article key={schluessel(z)} className={"pa2-karte" + (s && s.name ? " pa2-karte-fest" : "")} data-anker="planung.vorschlag-zeile">
                        <div className="pa2-karte-kopf">
                          <span className="pa2-tag">{tagText(z.datum, sprache)}</span>
                          <b className="pa2-ort">{z.baustelle || tt("ohne Titel")}</b>
                          <span className="pa2-pille">{z.funktion}</span>
                          {z.uhrzeit ? <span className="pa2-zeit">{z.uhrzeit}</span> : null}
                        </div>
                        {r36W ? <VorschlagWirkung w={r36W[zi]} /> : null}{z.vorschlag ? (
                          <>
                            <p className="pa2-wer" data-anker="planung.vorschlag-name">
                              {s && s.name ? `✓ ${s.name}` : `→ ${z.vorschlag}`}
                            </p>
                            <p className="pa2-gruende" data-anker="planung.vorschlag-gruende">
                              {vorschlagGruende(z.fakten, tt).map((g) => g.text).join(" · ")}
                            </p>{smart ? <ZuBestaetigen fakten={z.fakten} /> : null}
                            {!nurLesen && !(s && s.name) && !(s && s.abgelehnt) ? (
                              <div className="pa2-akt">
                                <button type="button" className="pa2-btn pa2-btn-stark" data-anker="planung.uebernehmen"
                                  onClick={() => uebernehmen(z, z.vorschlag)}>{tt("Übernehmen")}</button>
                                <button type="button" className="pa2-btn" data-anker="planung.ablehnen"
                                  onClick={() => ablehnen(z)}>{tt("Nicht so")}</button>
                              </div>
                            ) : null}
                            {!nurLesen && s && s.name ? (
                              <div className="pa2-akt">
                                <button type="button" className="pa2-btn" data-anker="planung.zuruecknehmen"
                                  onClick={() => zuruecknehmen(z)}>{tt("Zurücknehmen")}</button>
                              </div>
                            ) : null}
                            {!nurLesen && !(s && s.name) && z.alternativen.length ? (
                              <div className="pa2-alt" data-anker="planung.alternativen">
                                <span className="pa2-alt-t">{tt("Oder")}:</span>
                                {z.alternativen.map((a) => (
                                  <button key={a.name} type="button" className="pa2-chip"
                                    title={vorschlagGruende(a.fakten, tt).map((g) => g.text).join(" · ")}
                                    onClick={() => uebernehmen(z, a.name)}>{a.name}</button>
                                ))}
                              </div>
                            ) : null}
                          </>
                        ) : (
                          <p className="pa2-leer" data-anker="planung.vorschlag-leer">{offenText(z, tt)}</p>
                        )}
                        {z.uebergangen.length ? (
                          <details className="pa2-warum">
                            <summary>{tt("Wer nicht vorgeschlagen wurde")} ({z.uebergangen.length})</summary>
                            <ul>
                              {z.uebergangen.map((u) => <li key={u.name}>{u.name}: {uebergangenText(u, tt)}</li>)}
                            </ul>
                          </details>
                        ) : null}
                      </article>
                    );
                  })}
                  {!nurLesen && offeneZeilen.length > 1 ? (
                    <button type="button" className="pa2-btn pa2-btn-stark pa2-alle" data-anker="planung.alle-uebernehmen"
                      onClick={fixPP ? alleBisNein : alleUebernehmen}>{tt("Alle übernehmen")} ({offeneZeilen.length})</button>
                  ) : null}
                  {fixPP && alleStopp && alleStopp.r === r ? (
                    <p className="pa2-leer" role="status" data-anker="planung.alle-gestoppt">
                      {tt("Angehalten")}: {alleStopp.uebernommen} / {alleStopp.gesamt} {tt("übernommen")}. {tt("Nicht eingetragen")}: {tagText(alleStopp.abgelehnt.datum, sprache)} · {alleStopp.abgelehnt.baustelle || tt("ohne Titel")} · {alleStopp.abgelehnt.funktion} → {alleStopp.abgelehnt.vorschlag}. {tt("Die folgenden Vorschläge wurden nicht übernommen.")}
                    </p>
                  ) : null}
                  <p className="pa2-hinweis">{tt("Ein Vorschlag ist ein Entwurf: eingetragen wird erst mit „Übernehmen“, durch dieselbe Planungsregel wie von Hand.")}</p>
                </>)}
        </div>
      ) : null}

      {reiter === "vergleich" ? (
        <PlanungsVergleich week={week} ctxFuer={ctxFuer} gewichte={gewichte} vorschlag={r} smart={smart} matrix={matrix} stammdaten={stammdaten}
          tagText={(iso) => tagText(iso, sprache)} />
      ) : null}

      {reiter === "einstellungen" ? (
        <div className="pa2-liste" data-anker="planung.einstellungen">
          {/* Lot G — les données qui manquent deviennent une tâche. Tant
              qu'une adresse manque, la distance de cette paire n'est pas
              calculée, et l'assistant classe sans elle, en le disant. */}
          <section className="pa2-block" data-anker="planung.adressen">
            <div className="pa2-block-kopf">
              <h4 className="pa2-block-t">{tt("Fehlende Adressen")}</h4>
              {!nurLesen && onAdressenErfassen && zahlAdressen ? (
                <button type="button" className="pa2-btn" data-anker="planung.adressen-erfassen"
                  onClick={onAdressenErfassen}>{tt("Adressen erfassen")}</button>
              ) : null}
            </div>
            {!adressen.gemessen ? <p className="pa2-stumm">{tt("Der Plan ist noch nicht gelesen.")}</p> : (<>
              {adressen.baustellen.length ? (
                <ul className="pa2-diff" data-anker="planung.adressen-baustellen">
                  {adressen.baustellen.map((b) => <li key={b.bi}><b>{b.titel || tt("ohne Titel")}</b> · {tt("ohne Adresse")}</li>)}
                </ul>
              ) : <p className="pa2-stumm">{tt("Jede Baustelle dieser Woche hat eine Adresse.")}</p>}
              {!adressen.personenGelesen
                ? <p className="pa2-hinweis">{tt("Die Startadressen der Mitarbeiter wurden hier nicht gelesen.")}</p>
                : adressen.personen.length ? (
                  <details className="pa2-warum" data-anker="planung.adressen-personen">
                    <summary>{adressen.zahl.personen} / {adressen.zahl.personenGesamt} {tt("Mitarbeiter ohne Startadresse")}</summary>
                    <ul>{adressen.personen.map((m) => <li key={m.id || m.name}>{m.name}</li>)}</ul>
                  </details>
                ) : <p className="pa2-stumm">{tt("Jeder Mitarbeiter hat eine Startadresse.")}</p>}
              {zahlAdressen ? <p className="pa2-hinweis">{tt("Solange eine Adresse fehlt, ist die Entfernung für dieses Paar nicht berechnet; die Reihenfolge wird dann ohne sie gebildet.")}</p> : null}
            </>)}
          </section>
          {/* §3.3 — l'ordre des propositions : les six choix en phrases de
              métier, celui qui vaut marqué ; le changer passe par la porte de
              l'hôte (le barème, tracé). Il change l'ordre, jamais les Sperren. */}
          <section className="pa2-block" data-anker="planung.reihenfolge">
            <div className="pa2-block-kopf"><h4 className="pa2-block-t">{tt("Reihenfolge der Vorschläge")}</h4></div>
            {!ein ? <p className="pa2-stumm">{tt("Hier nicht gelesen.")}</p> : (<>
              <div className="pa2-tage" role="group" aria-label={tt("Reihenfolge der Vorschläge")}>
                {STRATEGIE_REIHENFOLGE.map((k) => (
                  <button key={k} type="button" className={"pa2-chip" + (ein.strategie === k ? " pa2-chip-an" : "")}
                    aria-pressed={ein.strategie === k} disabled={nurLesen || typeof ein.onStrategie !== "function" || ein.strategie === k}
                    title={tt(STRATEGIE_SATZ[k] || "")}
                    onClick={() => ein.onStrategie(k)}>{tt(STRATEGIE_LABEL[k])}</button>
                ))}
              </div>
              <p className="pa2-hinweis">{tt(STRATEGIE_SATZ[ein.strategie] || "")} {tt("Ändert nur die Reihenfolge der Vorschläge — nie die Sperren")}</p>
            </>)}
          </section>
          {/* V5 §7.4.4 — la matrice des distances a sa maison : paires
              calculées, manquantes par cause, source de chaque distance. Une
              paire sans valeur est « nicht berechnet », jamais zéro. */}
          <section className="pa2-block" data-anker="planung.matrix">
            <div className="pa2-block-kopf"><h4 className="pa2-block-t">{tt("Entfernungs-Matrix")}</h4></div>
            {!dist.gemessen ? <p className="pa2-stumm">{dist.grund === "matrix_ungelesen" ? tt("Die Entfernungs-Matrix wurde hier nicht gelesen.") : tt("Der Plan ist noch nicht gelesen.")}</p> : (<>
              <p className="pa2-kopfsatz" data-anker="planung.matrix-paare">
                {dist.paare.berechnet} / {dist.paare.gesamt} {tt("Strecken berechnet")}
                {dist.paare.fehlen ? ` · ${dist.paare.fehlen} ${tt("nicht berechnet")}` : ""}
                {dist.paare.aufgegeben ? ` · ${dist.paare.aufgegeben} ${tt("nicht auffindbar")}` : ""}
              </p>
              {dist.ursachen.baustellenOhneAdresse || dist.ursachen.mitarbeiterOhneStart ? (
                <ul className="pa2-diff" data-anker="planung.matrix-ursachen">
                  {dist.ursachen.baustellenOhneAdresse ? <li>{dist.ursachen.baustellenOhneAdresse} {tt("Baustellen ohne Adresse")}</li> : null}
                  {dist.ursachen.mitarbeiterOhneStart ? <li>{dist.ursachen.mitarbeiterOhneStart} / {dist.ursachen.mitarbeiterGesamt} {tt("Mitarbeiter ohne Startadresse")}</li> : null}
                </ul>
              ) : null}
              {dist.quellen.length ? (
                <p className="pa2-gruende" data-anker="planung.matrix-quellen">{tt("Quelle")}: {dist.quellen.map((q) => `${q.anzahl}× ${tt(q.quelle)}`).join(" · ")}</p>
              ) : null}
              {dist.paare.gesamt > dist.paare.berechnet ? <p className="pa2-hinweis">{tt("Solange eine Adresse fehlt, ist die Entfernung für dieses Paar nicht berechnet; die Reihenfolge wird dann ohne sie gebildet.")}</p> : null}
            </>)}
          </section>
          {/* V5 §7.4.3 — ce que « Optimierbar » compte, rangé par celui qui
              peut le faire baisser, avec l'écran où il agit et le relais
              (« Schick das … ») quand ce n'est pas à toi de le faire. */}
          <section className="pa2-block" data-anker="planung.verantwortung">
            <div className="pa2-block-kopf">
              <h4 className="pa2-block-t">{tt("Was fehlt, damit die Woche bewertbar ist")}</h4>
              {!rep ? <button type="button" className="pa2-btn" data-anker="planung.verantwortung-lesen"
                disabled={!ein || typeof ein.reparaturen !== "function"}
                title={!ein || typeof ein.reparaturen !== "function" ? tt("Nicht verfügbar") : ""}
                onClick={() => setRep({ tag: wochenTag, gruppen: reparaturenNachVerantwortung(ein.reparaturen()) })}>{tt("Prüfen")}</button> : null}
            </div>
            {!ein || typeof ein.reparaturen !== "function" ? <p className="pa2-stumm">{tt("Hier nicht gelesen.")}</p>
              : !rep ? <p className="pa2-stumm">{tt("Noch nicht geprüft.")}</p>
                : !rep.gruppen.length ? <p className="pa2-stumm">{tt("nichts zu reparieren")}</p>
                  : rep.gruppen.map((g) => (
                    <div key={g.wer} className="pa2-zeile" data-anker="planung.verantwortung-zeile">
                      <span className="pa2-was"><b>{tt(g.wer)}</b> · {g.posten.map((x) => `${x.anzahl}× ${tt(x.name)}${x.grund ? " (" + tt(x.grund) + ")" : ""}`).join(", ")}</span>
                      <span className="pa2-akt">
                        {g.ansicht && g.geste && typeof ein.onZiel === "function" ? (
                          <button type="button" className="pa2-btn" data-anker="planung.verantwortung-oeffnen"
                            onClick={() => ein.onZiel(g.ansicht)}>{tt(g.geste)}</button>
                        ) : null}
                        {g.relais && ein.relais ? (
                          <button type="button" className="pa2-btn" data-anker="planung.verantwortung-schicken"
                            disabled={laeuftRelais}
                            onClick={() => relaisSchicken(g)}>{tt("Schick das an")}: {tt(g.wer)}</button>
                        ) : null}
                      </span>
                      {relaisStand[g.wer] ? <span className={relaisStand[g.wer].ok ? "pa2-hinweis" : "pa2-leer"} data-anker="planung.verantwortung-antwort">{relaisStand[g.wer].text}</span> : null}
                    </div>
                  ))}
          </section>
          <p className="pa2-stumm">{tt("Die Feinjustierung, die Fahrten, Plan / Ist und der Zwilling stehen unter dem Plan.")}</p>
        </div>
      ) : null}
      </div>
      {oben ? null : tausch}{/* concept:v2_tausch_verlauf_1220 (AUS : null, rien rendu) */}
    </section>
  );
  // fix:wochenplan_assistent_oben_1220 AN : au téléphone la ligne monte sous la barre des jours ; la carte Tausch reste
  // en bas, hors de la ligne (dans la ligne, en rangée flex, elle était écrasée en colonne, un mot par ligne).
  const inhalt = smart && ein && typeof ein.onZiel === "function" ? <BettZiel.Provider value={() => ein.onZiel("unterkunft")}>{panel}</BettZiel.Provider> : panel;   // S6 : « Bett noch buchen » mène à l'Unterkunft
  return oben ? <><AssistentOben telefon={telefon}>{inhalt}</AssistentOben>{tausch}</> : inhalt;
}
