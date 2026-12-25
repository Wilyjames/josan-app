// ============================================================
//  KontrolleVorbereiten — 29.09.2026 · UPDATE 4, écran n°5 de la section 5 du
//  concept : « Kontrolle vorbereiten, avec choix de portée ».
//  (Clause 219 du Wortlaut ; la règle de version est la clause 223 n°30.)
//
//  DEPUIS LE CHANTIER ET DEPUIS SA SCHICHT. Le même composant sert les deux :
//  l'hôte passe `week` + `bi` (le chantier, tous ses jours proposés) et,
//  quand on vient d'une cellule, `startTag` (la Schicht, déjà choisie). Un
//  second écran pour le second chemin aurait divergé au premier correctif.
//
//  ============================================================
//  CE QUE CET ÉCRAN NE FAIT PAS, ET C'EST LE CŒUR DE L'UPDATE 4.
//
//  · Il ne crée RIEN tout seul. « Aucun contrôle effectué n'est créé
//    automatiquement parce qu'une Schicht est terminée » : il n'y a aucun
//    effet, aucun minuteur, aucune lecture d'état de Schicht ici. Un contrôle
//    naît d'un doigt sur un bouton, jamais d'une fin de service.
//  · Il ne coche aucune case de constat, ne juge aucune conformité PSA, ne
//    pose aucun défaut, aucune mesure corrective, aucune date de vérification
//    réelle et aucune signature. Les sections 3 à 8 n'ont qu'un `Bemerkung:`
//    chacune, et il reste vide.
//  · Il ne tranche pas le conflit de version. Il le MONTRE — nom de fichier
//    V3.1 contre en-tête et pied « Version: 2.0, Stand: 01.06.2026 » sur les
//    deux pages — et il dit ce que cela interdit : pas de sortie officielle
//    sans confirmation du QM. Le brouillon, lui, se prépare.
//  · Il n'écrase aucun contrôle précédent : « nouveau contrôle = nouvel
//    acte ». Quand une feuille existe déjà pour la même portée, il le DIT et
//    laisse quand même préparer — c'est une information, pas une barrière.
//
//  ============================================================
//  LA LISTE DES MANQUES EXISTE AVANT LE BROUILLON.
//
//  `kontrolleVorbereiten` est pure : l'écran la joue à chaque changement de
//  portée et montre ce qui manquera AVANT le clic. On ne découvre pas un trou
//  après avoir tiré deux pages — même raison que la liste « Noch zu ergänzen »
//  placée avant l'aperçu dans `DokumentAnsicht`.
//
//  ============================================================
//  LE DOCUMENT EST UN OBJET DOKUMENT (F4), ET C'EST PAR LUI QU'IL ENTRE AU
//  POSTFACH. Rien n'est rangé ici : l'hôte reçoit `entwurf` et le donne à
//  `dokumentAblage.entwurfAnlegen`, qui pose la clé `<wtag>|<bi>` du Kasten —
//  la même que le Baustellen-Postfach, LN-Management et Kraftstoff emploient
//  déjà. Aucun stockage parallèle, aucune seconde identité.
//
//  CHARTE 4B : classes déclarées dans `src/styles.js` (préfixe `.kvb-`),
//  aucune couleur en dur, aucun `!important`, une colonne sous 430 px, cibles
//  de 44 px, mode sombre complet. Chaque texte d'écran passe par `tt()`.
// ============================================================
import { KONTROLLE_SCHLUESSEL, ehrlichToast } from "../ehrlichToast1224.js"; import { useEffect, useMemo, useRef, useState } from "react"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import { nachfuehrenAufKommandoAn } from "../../../lib/dokument/nachfuehrenAufKommando.js";
// 08.10.2026 · Wortlaut 452 : la préparation suit le plan, en temps réel.
import {
  nachfuehrEntscheid, planStaendeDesKastens, vorbereitungInhalt,
  NACHFUEHRUNG, NACHFUEHRUNG_GRUND, NACHFUEHRUNG_GRUND_OHNE_DATUM,
} from "../../../lib/dokument/nachfuehrung.js";
import { tt } from "../../../i18n.js";
import BogenBitte from "./BogenBitte.jsx";
import { bogenAndereLegen } from "../../../lib/dokument/kontrolleVorbereitenTuer.js";
import { clean } from "../../../lib/format.js";
// Les sept jours en abrégé viennent de `lib/dates.js` : on ne recopie pas la
// liste — deux listes auraient divergé au premier correctif.
import { berlinDatum, DAYS_S } from "../../../lib/dates.js";
import DokumentAnsicht from "../../dateien/components/DokumentAnsicht.jsx"; import { gabaritFuerDokument } from "../../../lib/dokument/gabarite.js"; import KontrolleErfassung from "./KontrolleErfassung.jsx"; import { erfassungUebernehmen } from "../../../lib/kontrolleErfassung.js";
import { frage } from "../../../lib/frage.js"; import { AKTEN_LESEFEHLER, AKTEN_LAEDT } from "../aktenAbfrage.js";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { anzeigeTag } from "../../../lib/dates.js";   // n°211
import {
  kontrolleVorbereiten, kontrollierbareTage, schonVorbereitet, versionsKonflikt,
  KONTROLLE_UMFANG, UMFANG_SCHICHT, UMFANG_BESUCH, UMFANG_WORT,
  KONTROLLE_VORLAGE_ID, KONTROLLE_INTERNE_VERSION,
} from "../../../lib/kontrolle.js";

export default function KontrolleVorbereiten({
  week = null, bi = null, startTag = null, gleichApp = false, sd = null, akte = null,
  dokumente = null, aktuellesDokument = null, kette = null,
  qualifikationen = null, freigabe = null,
  akteur = "", darfSchreiben = false, darfVorbereiten = darfSchreiben,   // QCM C9 (30.10.2026) : VORBEREITEN hat ein eigenes Recht (`sonder.kontrolle_vorbereiten` ODER « Dateien & Postfach », vom Host geurteilt) ; die übrigen Gesten am Dokument bleiben bei `darfSchreiben`
  onVorbereiten, onHerunterladen, onExport, onDrucken,
  // 30.09.2026 · Wortlaut 258 — « ca doi etre pouvoir visible avant de
  // tellecharger » « en pdf ». Elle descend sans être lue ici : c'est
  // `DokumentAnsicht` qui porte le bouton « PDF ansehen », et l'hôte
  // (PhaseCSchirme) fabrique EXACTEMENT la pièce qui se télécharge.
  onAnsehen,
  // 30.09.2026 · P5 (Wortlaut 251) — L'ENVOI DANS L'APP PASSE PAR CET ÉCRAN.
  // Ces trois-là descendent sans être lus ici : c'est `DokumentAnsicht` qui
  // porte le geste, et son droit vient du domaine « dokument-senden », pas
  // de `darfSchreiben` — un profil qui ne range pas peut envoyer.
  onAppSenden, onTeilen, empfaenger = null, darfSenden = false,
  // 30.09.2026 · Wortlaut 260 — LA SIGNATURE DESCEND DE MÊME. L'hôte juge le
  // droit de la zone et tient la porte ; cet écran ne fait que les passer à
  // `DokumentAnsicht`, qui porte le pad.
  onUnterschreiben, unterschriftPruefen,
  // 30.09.2026 · Wortlaut 270 ④ — LA QM-FREIGABE SE DONNE ICI. L'hôte lit la
  // libération à son magasin (`freigabe`, et `freigabeGelesen` tant que la
  // lecture n'a pas eu lieu), juge le droit (`darfFreigeben`, domaine
  // « qm_freigabe ») et tient les deux portes ; `freigabeRollen` dit qui peut
  // la donner, tel que la matrice le règle aujourd'hui.
  freigabeGelesen: qmGelesen = true, freigabeGefallen = false, akteGelesen = true, akteGefallen = false, darfFreigeben = false, freigabeRollen = null,
  onFreigeben, onFreigabeZurueckziehen,
  onRueckgabe, onZustand, onNeueVersion, onVersion, onSchliessen, toast: rohToast, onErfassungSpeichern, onFoto, darfErfassen = darfSchreiben, // R34 : la saisie « In der App ausfüllen » (dateien || qm_freigabe)
}) {
  const toast = useMemo(() => ehrlichToast(rohToast, KONTROLLE_SCHLUESSEL), [rohToast]);   // P1 24.12 : « vorbereitet » seulement quand le serveur l'a
  const freigabeGelesen = qmGelesen && akteGelesen;   // P1 23.12 : sans le registre des Akten, le bogen partait (et se suivait) sans son Aktennummer
  const [umfang, setUmfang] = useState(UMFANG_SCHICHT);
  const [gewaehlt, setGewaehlt] = useState(
    Number.isInteger(Number(startTag)) && startTag != null ? [Number(startTag)] : []);
  const [laeuft, setLaeuft] = useState(false);
  const [freigabeLaeuft, setFreigabeLaeuft] = useState(false);
  const [refusText, setRefusText] = useState("");

  const tage = useMemo(() => kontrollierbareTage(week, bi), [week, bi]);
  const konflikt = useMemo(() => versionsKonflikt(freigabe), [freigabe]);

  // La préparation est PURE : on peut la jouer à chaque rendu et montrer ce
  // qui manquera, sans rien écrire et sans rien créer.
  const vorbereitung = useMemo(() => kontrolleVorbereiten({
    week, bi, tage: gewaehlt, umfang, sd, akte,
    vorbereitetVon: akteur, qualifikationen, freigabe,
  }), [week, bi, gewaehlt, umfang, sd, akte, akteur, qualifikationen, freigabe]);

  const entwurf = vorbereitung.entwurf || null;
  const gabarit = vorbereitung.gabarit || null;
  const manko = entwurf && Array.isArray(entwurf.zuErgaenzen) ? entwurf.zuErgaenzen : [];
  const pflicht = manko.filter((m) => m.pflicht);

  const schonDa = useMemo(() => schonVorbereitet(dokumente, {
    baustelle: entwurf ? entwurf.baustelle : "", tage: gewaehlt,
  }), [dokumente, entwurf, gewaehlt]);

  // ------------------------------------------------------------
  //  08.10.2026 · Wortlaut 452 : le dernier état est le réel. Quand la
  //  Kontrolle VIVANTE du chantier (`aktuellesDokument`) couvre exactement la
  //  portée affichée et que le plan a changé depuis (le dernier état daté est
  //  tranché par la fonction commune `dokumentLetzterStand`, lot 410, sur les
  //  dates des Schichten du Kasten), la préparation se relie
  //  d'elle-même par la porte de l'hôte (`onVorbereiten`, donc
  //  `dokumentAblage.nachfuehren`, avec sa trace au Verlauf). « Vorbereitet
  //  von » n'entre pas dans la comparaison : il dit qui regarde, pas ce que le
  //  plan porte. Une version signée reste telle quelle ; la porte relie la
  //  suivante. Un même contenu ne déclenche qu'une fois.
  // ------------------------------------------------------------
  const nachgefuehrt = useRef("");
  /** Libérer la marque du suivi — et SEULEMENT si c'est encore la nôtre. Un
   *  appel plus récent a pu la remplacer pendant que le nôtre volait ;
   *  l'effacer alors relancerait SON geste, pas le nôtre.
   *  Le nom dit « marke » parce que `freigeben` est DÉJÀ PRIS dans ce
   *  fichier (la porte de la Vorlage, plus bas) : un nom repris est un piège
   *  muet, et celui-là aurait été une erreur de compilation. */
  const markeFreigeben = (zeichen) => {
    if (nachgefuehrt.current === zeichen) nachgefuehrt.current = "";
  };
  const automatik = useAutomatikDarf(); useEffect(() => {
    if (nachfuehrenAufKommandoAn()) return; if (!darfVorbereiten || !onVorbereiten || !freigabeGelesen || !entwurf || vorbereitung.refus) return; if (!automatik) return;   // 17.11 · dokument:nachfuehren_auf_kommando : AN, plus de suivi seul — le bouton de la personne
    if (!aktuellesDokument || !schonDa.some((d) => d && d.id === aktuellesDokument.id)) return;
    const u = nachfuehrEntscheid({
      letzte: aktuellesDokument, entwurf: erfassungUebernehmen(entwurf, aktuellesDokument) /* R34 : la saisie suit, sans version de plus */, planStaende: planStaendeDesKastens(week, bi), ohneFelder: ["vorbereitet_von"],
    });
    if (u.art !== NACHFUEHRUNG.NACHZIEHEN) return;
    const zeichen = aktuellesDokument.id + "|" + vorbereitungInhalt(u.inhalt, { ohneFelder: ["vorbereitet_von"] });
    if (nachgefuehrt.current === zeichen) return;
    nachgefuehrt.current = zeichen;
    Promise.resolve(onVorbereiten({ ...erfassungUebernehmen(entwurf, aktuellesDokument), ...u.inhalt }, {
      gabarit, umfang: vorbereitung.umfang, nachfuehrung: true, von: u.von || null,
      grund: u.ohneDatum ? NACHFUEHRUNG_GRUND_OHNE_DATUM : NACHFUEHRUNG_GRUND,
    }))
      // BUGS-947 · S184-6 — UNE MISE À JOUR RATÉE NE SE RETENTAIT JAMAIS.
      // `nachgefuehrt.current` est posé AVANT l'appel (pour qu'un rendu de
      // plus ne relance pas le même geste) et n'était remis à zéro ni sur
      // `refus` ni dans le `.catch`. Un échec — réseau, porte qui refuse —
      // gelait donc la mise à jour automatique de CE contenu pour toute la
      // vie de l'écran : l'homme devait s'en apercevoir et appuyer sur le
      // bouton. On libère la marque quand rien n'a été écrit : le prochain
      // rendu réessaiera, et le bouton reste là de toute façon.
      //
      // ------------------------------------------------------------
      //  16.10.2026 — ET ON NE LIBÈRE QUE SA PROPRE MARQUE.
      //
      //  Relu après la leçon de L02 : « la symétrie apparente est un
      //  mauvais guide — vérifie que rien n'a ÉCRIT cet état juste avant ton
      //  oubli ». Appliquée ici, elle trouve un vrai défaut dans ma propre
      //  correction : `nachgefuehrt.current = zeichen` est écrit DOUZE
      //  LIGNES AU-DESSUS, juste avant cet appel, et mon oubli était
      //  INCONDITIONNEL.
      //
      //  La course : l'effet part sur la signature Z1 et pose Z1 ; les fils
      //  de l'hôte (`entwurf`, `aktuellesDokument`, `schonDa`) changent, donc
      //  l'effet repart sur Z2, pose Z2 et lance un SECOND appel ; puis le
      //  premier appel échoue — et mon `current = ""` effaçait Z2, la marque
      //  de l'appel ENCORE EN VOL. Le rendu suivant relançait alors Z2 une
      //  deuxième fois : exactement le geste double que cette marque existe
      //  pour empêcher (la phrase est dix-huit lignes plus haut).
      //
      //  Un oubli d'état se conditionne à ce que l'état soit encore le SIEN.
      // ------------------------------------------------------------
      .then((r) => {
        if (r && r.refus) { markeFreigeben(zeichen); setRefusText(r.refus.text || ""); }
      })
      .catch(() => { markeFreigeben(zeichen); /* le bouton reste là, et dira le motif */ });
    // Seuls le plan et la version rangée déclenchent ; les fils de l'hôte
    // changent d'identité à chaque rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entwurf, aktuellesDokument, schonDa, darfVorbereiten, freigabeGelesen, automatik]);

  // Choisir « une Schicht » ramène à UN jour : le formulaire n'a qu'un
  // `Datum:`, et laisser trois jours cochés sous ce mot serait un mensonge de
  // portée. Le dernier jour touché reste, c'est celui qu'on vient de viser.
  // BUGS-947 · S184-7 — « LE DERNIER JOUR TOUCHÉ » ÉTAIT LE PLUS TARD DANS
  // LA SEMAINE. En mode multi-jours, `gewaehlt` est tenu TRIÉ : son dernier
  // élément est donc le jour le plus tardif, pas celui qu'on vient de
  // cocher. Un homme qui cochait lundi, mercredi, puis vendredi, et qui
  // repassait à « une Schicht » visait mercredi — mais gardait vendredi.
  // Le jour vraiment touché en dernier se garde là où le tri ne l'atteint
  // pas : dans une ref, posée par le geste lui-même.
  const letzterTag = useRef(null);
  const umfangWaehlen = (art) => {
    setUmfang(art);
    setRefusText("");
    if (art === UMFANG_SCHICHT && gewaehlt.length > 1) {
      const letzte = gewaehlt.includes(letzterTag.current)
        ? letzterTag.current : gewaehlt[gewaehlt.length - 1];
      setGewaehlt([letzte]);
    }
  };

  const tagUmschalten = (d) => {
    setRefusText("");
    setGewaehlt((alt) => {
      if (umfang === UMFANG_SCHICHT) return alt.length === 1 && alt[0] === d ? [] : [d];
      return alt.includes(d) ? alt.filter((x) => x !== d) : [...alt, d].sort((a, b) => a - b);
    });
    // S184-7 : décocher ne « touche » plus ce jour-là — il n'est plus là.
    letzterTag.current = gewaehlt.includes(d) ? null : d;
  };

  const erfassung = aktuellesDokument ? <KontrolleErfassung gleichApp={gleichApp} dokument={aktuellesDokument} darfSchreiben={darfErfassen} onSpeichern={onErfassungSpeichern ? (e) => onErfassungSpeichern(aktuellesDokument, e) : undefined} onFoto={onFoto} toast={toast} /> : null;
  const heutigerBogen = !!aktuellesDokument && schonDa.some((d) => d && d.id === aktuellesDokument.id), titel = gleichApp ? week?.blocks?.[bi]?.titles : null, ortName = clean(titel?.[Number(startTag)]) || clean(titel?.find(Boolean));
  const vorbereiten = async () => {
    // Le refus est JUGÉ avant le geste : un bouton qui ouvre une question dont
    // la réponse est « non » fait perdre un geste (mesure du 24.09).
    if (vorbereitung.refus) { setRefusText(vorbereitung.refus.text || ""); return; }
    // Tant que la QM-Freigabe n'est pas lue, la feuille porterait un manque
    // peut-être faux (Wortlaut 270 ④) : on attend la lecture.
    if (!onVorbereiten || !freigabeGelesen) return;
    setLaeuft(true);
    try {
      const r = await onVorbereiten(entwurf, { gabarit, umfang: vorbereitung.umfang });
      if (r && r.refus) { setRefusText(r.refus.text || ""); return; }
      setRefusText("");
      if (toast && r && (!r.art || r.art === "angelegt")) toast(tt("Kontrollbogen vorbereitet — er liegt im Baustellen-Postfach."));   // W1-f · 14-M5 : « unveraendert »/« neue_version » ont déjà leur phrase ; revue 11.11 (PJ1) : `null` = suivi en cours, rien d'écrit — pas de « vorbereitet »
    } catch (e) {
      if (toast) toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err");
    } finally { setLaeuft(false); }
  };

  const herunterladen = async () => {
    if (!onHerunterladen || !aktuellesDokument) return;
    setLaeuft(true);
    try {
      const r = await onHerunterladen(aktuellesDokument.id);
      if (r && r.refus) setRefusText(r.refus.text || "");
    } catch (e) {
      if (toast) toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err");
    } finally { setLaeuft(false); }
  };

  // ------------------------------------------------------------
  //  30.09.2026 · Wortlaut 270 ④ — LIBÉRER, ET RETIRER LA LIBÉRATION.
  //  Libérer se confirme (c'est un acte du QM, il se lit sur chaque feuille
  //  préparée ensuite) ; retirer demande son motif, toujours.
  // ------------------------------------------------------------
  const freigabeTat = async (tat, fertig) => {
    setFreigabeLaeuft(true);
    try {
      const r = await tat();
      if (r && r.refus) { setRefusText(r.refus.text || ""); return; }
      setRefusText("");
      if (toast) toast(fertig);
    } catch (e) {
      // BUGS-947 · S184-8 — LE SEUL try SANS catch DE CET ÉCRAN. `vorbereiten`
      // et `herunterladen` disent leur panne au toast ; ici, un jet de `tat()`
      // partait en rejet non géré : le voyant s'éteignait (le `finally`) et
      // l'homme n'apprenait RIEN — la libération semblait simplement ne pas
      // avoir eu lieu.
      if (toast) toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err");
    } finally { setFreigabeLaeuft(false); }
  };
  const freigeben = async () => {
    if (!onFreigeben || freigabeLaeuft) return;
    const ja = await frage({
      // Libérer n'efface rien : ni la corbeille ni le bouton rouge de la boîte.
      gefahr: false,
      titel: tt("Vorlage freigeben?"),
      text: `${KONTROLLE_VORLAGE_ID} · ${tt("Version")} ${konflikt.interneVersion}`,
      details: tt("Die Freigabe gilt für diese Version der Vorlage. Kontrollbögen, die danach vorbereitet werden, können offiziell versendet und in der App unterschrieben werden. Die Freigabe lässt sich mit einem Grund zurückziehen."),
      okLabel: tt("Vorlage freigeben"),
    });
    if (!ja) return;
    await freigabeTat(() => onFreigeben(), tt("Vorlage freigegeben."));
  };
  const zurueckziehen = async () => {
    if (!onFreigabeZurueckziehen || freigabeLaeuft) return;
    const a = await frage({
      gefahr: true,
      titel: tt("QM-Freigabe zurückziehen?"),
      text: `${KONTROLLE_VORLAGE_ID} · ${tt("Version")} ${(konflikt.freigabe && konflikt.freigabe.version) || ""}`,
      details: tt("Kontrollbögen dieser Vorlage gehen danach nicht mehr offiziell hinaus, bis die Vorlage wieder freigegeben ist."),
      okLabel: tt("Freigabe zurückziehen"),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
    });
    if (!a || !a.ok) return;
    await freigabeTat(() => onFreigabeZurueckziehen(a.text), tt("QM-Freigabe zurückgezogen"));
  };
  // Le bogen déjà préparé l'a été SANS la libération : il porte encore son
  // manque obligatoire. On le dit, avec le geste qui le résout.
  const vorFreigabe = !!(konflikt.freigegeben && aktuellesDokument
    && Array.isArray(aktuellesDokument.zuErgaenzen)
    && aktuellesDokument.zuErgaenzen.some((m) => m && m.feld === "qm_freigabe"));
  const umfangHilfe = umfang === UMFANG_BESUCH
    ? tt("Ein Besuch deckt mehrere Schichten ab. Der Zeitraum wird auf den Bogen gedruckt; das Feld Datum trägt der Kontrolleur ein.")
    : tt("Eine Schicht ist genau ein Tag. Das Datum des Bogens ist dann bekannt.");
  const freigabeWer = konflikt.freigabe
    ? (clean(konflikt.freigabe.von) || tt(DROLE_LABEL[clean(konflikt.freigabe.rolle)] || "")) : "";

  return (
    <div className="kvb" data-testid="kontrolle-vorbereiten" data-anker="kontrolle.schirm">
      <div className="kvb-kopf" data-anker="kontrolle.kopf">
        <div className="kvb-titel">
          <b>{tt("Baustellenkontrolle vorbereiten")}</b>
          {/* UN STATUT SE LIT DANS SA PASTILLE, jamais dans la couleur d'un
              bouton (charte 4B point 6). Ambre tant que le QM n'a pas confirmé. */}
          <span className={"wchip " + (konflikt.freigegeben ? "green" : "amber")} data-testid="kvb-version">
            {tt("Vorlage")} {qmGelesen && !freigabeGefallen ? konflikt.anzeige : KONTROLLE_INTERNE_VERSION}
          </span>
        </div>
        <div className="kvb-meta">
          <span>{KONTROLLE_VORLAGE_ID}</span>
          {akte && <span>{clean(akte && typeof akte === "object" ? akte.nummer : akte)}</span>}{/* AUD-D15-010 (04.11.2026) */}
          {week && week.tag && <span>{tt("KW")} {clean(week.tag)}</span>}
        </div>
        {onSchliessen &&
          <button className="kvb-x" onClick={() => onSchliessen()} data-anker="kontrolle.schliessen"
            aria-label={tt("Schließen")} title={tt("Schließen")}>{tt("×")}</button>}
      </div>

      {refusText &&
        <div className="kvb-refus" role="alert" data-testid="kvb-refus" data-anker="kontrolle.refus">{tt(refusText)}</div>}

      {/* ---- 24.12.2026 — « Kontrolle jetzt machen » (Quality Manager, sur la Baustelle) : la saisie d'abord. Le reste de l'écran suit, inchangé.
              Le Bogen n'est repris que s'il est celui de CETTE Schicht ; un ancien Bogen du chantier ne se remplit pas par erreur. ---- */}
      {gleichApp &&
        <section className="kvb-block" data-testid="kvb-jetzt" data-anker="kontrolle.jetzt">
          <h4>{[ortName, ...tage.filter((t) => gewaehlt.includes(t.tag)).map((t) => `${tt(DAYS_S[t.tag])} ${anzeigeTag(t.datum)}`)].filter(Boolean).join(" · ")}</h4>
          {heutigerBogen ? erfassung : bogenAndereLegen() ? <>
            <p className="kvb-leer" data-testid="kvb-andere">{tt("Für diese Schicht fehlt noch der Bogen. Ihn legt die Einsatzleitung an, danach füllst du ihn hier aus.")}</p>
            <BogenBitte kennung={[clean(week && week.tag), bi, startTag].join("|")} wo={[ortName, ...tage.filter((t) => gewaehlt.includes(t.tag)).map((t) => anzeigeTag(t.datum))].filter(Boolean).join(", ")} /></> : <>
            <p className="kvb-leer">{tt("Der Bogen für diese Schicht wird angelegt. Danach bewertest du hier, hältst Mängel fest und machst Fotos.")}</p>
            {darfVorbereiten &&
              <button className="btn-prim" type="button" disabled={laeuft || !!vorbereitung.refus || !freigabeGelesen}
                title={vorbereitung.refus ? tt(vorbereitung.refus.text) : laeuft ? tt("Wird gerade vorbereitet …") : !qmGelesen ? tt("Die QM-Freigabe wird gelesen …") : akteGefallen ? tt(AKTEN_LESEFEHLER) : !akteGelesen ? tt(AKTEN_LAEDT) : ""}
                data-testid="kvb-beginnen" onClick={vorbereiten}>{tt("Kontrolle beginnen")}</button>}
          </>}
        </section>}

      {/* ---- le conflit de version, MESURÉ et montré ---- */}
      <section className="kvb-block" data-testid="kvb-konflikt" data-anker="kontrolle.konflikt">
        <h4>{tt("Vorlagenstand")}</h4>
        <div className="kvb-gitter">
          <div className="kvb-zeile">
            <span className="kvb-label">{tt("Dateiname der Quelle")}</span>
            <span className="kvb-wert">{konflikt.dateinameVersion}</span>
          </div>
          <div className="kvb-zeile">
            <span className="kvb-label">{tt("Kopf und Fuß, beide Seiten")}</span>
            <span className="kvb-wert">{tt("Version")} {konflikt.kopfVersion} · {tt("Stand")} {konflikt.kopfStand}</span>
          </div>
          <div className="kvb-zeile">
            <span className="kvb-label">{tt("Intern gültig")}</span>
            <span className="kvb-wert">{konflikt.interneVersion}</span>
          </div>
          <div className="kvb-zeile">
            <span className="kvb-label">{tt("QM-Freigabe")}</span>
            <span className={"kvb-wert" + (konflikt.freigegeben ? "" : " offen")} data-testid="kvb-freigabe-stand">
              {/* Wortlaut 270 ④ : le jour ET la main. Pas encore lue n'est pas
                  « offen » (n°450). */}
              {!qmGelesen ? tt("Wird gelesen …") : freigabeGefallen ? tt("konnte nicht gelesen werden")
                : konflikt.freigegeben
                  ? [konflikt.freigabe && konflikt.freigabe.am
                    ? berlinDatum(konflikt.freigabe.am) : tt("freigegeben"), freigabeWer].filter(Boolean).join(" · ")
                  : tt("offen")}
            </span>
          </div>
        </div>
        <p className="kvb-hinweis">
          {freigabeGefallen ? tt("Ob die Vorlage freigegeben ist, konnte nicht gelesen werden. Bis dahin geht nichts offiziell hinaus.")
            : konflikt.freigegeben
            ? tt("Die Vorlage ist freigegeben. Der Entwurf kann offiziell hinausgehen.")
            : tt("Der Entwurf wird vorbereitet, gedruckt und heruntergeladen — offiziell versendet wird er erst nach Freigabe durch das QM. Die Version wird dabei nicht verändert.")}
        </p>
        {/* ---- Wortlaut 270 ④ : la libération, par ceux que la matrice
                nomme ; les autres lisent qui peut la donner ---- */}
        {qmGelesen && !freigabeGefallen && darfFreigeben && (onFreigeben || onFreigabeZurueckziehen) &&
          <div className="kvb-freigabe" data-anker="kontrolle.freigabe">
            {/* 01.10.2026, correction de Proprietaire relayee par la fenetre integratrice :
                « l'or revient a la liberation, le fond pale au choix d'etendue ».
                J'avais ecrit l'inverse le 30.09 (« liberer est un acte rare du QM :
                un bouton secondaire »), et c'etait un jugement, pas une mesure.
                L'or va donc au geste qui fait sortir le document. Le RETRAIT, lui,
                reste secondaire : defaire n'est pas liberer. */}
            {!konflikt.freigegeben && onFreigeben &&
              <button className="btn-prim" type="button" disabled={freigabeLaeuft}
                title={freigabeLaeuft ? tt("Wird gespeichert …") : ""}
                data-anker="kontrolle.freigeben" data-testid="kvb-freigeben" onClick={freigeben}>
                ✓ {tt("Vorlage freigeben")} · {tt("Version")} {konflikt.interneVersion}
              </button>}
            {konflikt.freigegeben && onFreigabeZurueckziehen &&
              <button className="btn-ghost" type="button" disabled={freigabeLaeuft}
                title={freigabeLaeuft ? tt("Wird gespeichert …") : ""}
                data-anker="kontrolle.freigabe-zurueckziehen" data-testid="kvb-freigabe-zurueckziehen"
                onClick={zurueckziehen}>
                {tt("Freigabe zurückziehen")}
              </button>}
          </div>}
        {/* Lot H3 (kontrolle-vorbereiten-r9, arbitrage de la coordination) : « qui peut libérer »
            ne dépend pas de l'état ; un profil sans droit le lit aussi sur un modèle déjà libéré. */}
        {qmGelesen && !darfFreigeben && Array.isArray(freigabeRollen) && freigabeRollen.length > 0 &&
          <p className="kvb-leer" data-testid="kvb-freigabe-wer">
            {tt("Freigeben können")}: {freigabeRollen.map((r) => tt(DROLE_LABEL[r] || r)).join(", ")}
          </p>}
        {vorFreigabe &&
          <p className="kvb-warn" data-testid="kvb-vor-freigabe">
            {tt("Der vorhandene Bogen wurde vor der Freigabe vorbereitet. Neu vorbereiten, damit er offiziell hinausgehen kann.")}
          </p>}
      </section>

      {/* ---- la portée : une Schicht, ou une visite couvrant plusieurs ---- */}
      <section className="kvb-block" data-testid="kvb-umfang" data-anker="kontrolle.umfang">
        <h4>{tt("Umfang der Kontrolle")}</h4>
        <div className="kvb-wahl">
          {KONTROLLE_UMFANG.map((art) => (
            <button key={art} type="button"
              className={"chip-pick" + (umfang === art ? " on" : "")}
              aria-pressed={umfang === art}
              data-anker="kontrolle.umfang-waehlen"
              data-testid={"kvb-umfang-" + art}
              onClick={() => umfangWaehlen(art)}>
              {tt(art === UMFANG_SCHICHT ? UMFANG_WORT.schicht : UMFANG_WORT.besuch)}
            </button>
          ))}
        </div>
        {/* 01.10.2026 · Wortlaut 311 : l'explication de la portée passe
            derrière une ⓘ (survol, focus, appui) ; le texte reste dans le
            paragraphe, lu par le lecteur d'écran et par les sondes. */}
        <p className="kvb-leer kvb-info" tabIndex={0} role="note" data-info={umfangHilfe}>
          {umfangHilfe}
        </p>

        {!tage.length &&
          <p className="kvb-leer" data-testid="kvb-keine-tage">
            {tt("Für diese Baustelle ist in dieser Woche keine Schicht geplant — es gibt nichts zu kontrollieren.")}
          </p>}
        {!!tage.length &&
          <div className="kvb-tage" data-testid="kvb-tage" data-anker="kontrolle.tage">
            {tage.map((t) => (
              <button key={"t-" + t.tag} type="button"
                className={"kvb-tag" + (gewaehlt.includes(t.tag) ? " aktiv" : "")}
                aria-pressed={gewaehlt.includes(t.tag)}
                data-anker="kontrolle.tag-waehlen"
                data-testid={"kvb-tag-" + t.tag}
                onClick={() => tagUmschalten(t.tag)}>
                <b>{tt(DAYS_S[t.tag])}</b>
                <span>{anzeigeTag(t.datum)}</span>
                {t.uhrzeit && <small>{t.uhrzeit}</small>}
              </button>
            ))}
          </div>}
      </section>

      {/* ---- ce qui manquera, AVANT le clic ---- */}
      <section className="kvb-block" data-testid="kvb-manko" data-anker="kontrolle.manko">
        <h4>{tt("Noch zu ergänzen")}{manko.length ? " · " + manko.length : ""}</h4>
        {vorbereitung.refus &&
          <p className="kvb-warn" data-testid="kvb-noch-nichts">{tt(vorbereitung.refus.text)}</p>}
        {!vorbereitung.refus && !manko.length &&
          <p className="kvb-leer">{tt("Nichts offen — alle vorbereitbaren Angaben sind belegt.")}</p>}
        {!!manko.length &&
          <ul className="kvb-liste">
            {manko.map((m) => (
              <li key={"m-" + m.feld} className={m.pflicht ? "kvb-pflicht" : ""}>
                <span className="kvb-e-label">{tt(m.label)}</span>
                {m.pflicht && <span className="wchip red">{tt("Pflicht")}</span>}
                {m.grund && <span className="kvb-e-grund">{tt(m.grund)}</span>}
              </li>
            ))}
          </ul>}
        {!!pflicht.length &&
          <p className="kvb-warn">{tt("Solange Pflichtangaben fehlen, geht das Dokument nicht hinaus.")}</p>}
        <p className="kvb-leer kvb-info" tabIndex={0} role="note"
          data-info={tt("Feststellungen, PSA-Konformität, Mängel, Maßnahmen, Prüfdaten und Unterschriften bleiben leer — sie gehören dem Kontrolleur.")}>
          {tt("Feststellungen, PSA-Konformität, Mängel, Maßnahmen, Prüfdaten und Unterschriften bleiben leer — sie gehören dem Kontrolleur.")}
        </p>
      </section>

      {/* ---- un contrôle déjà préparé sur la même portée : dit, pas bloqué ---- */}
      {!!schonDa.length &&
        <section className="kvb-block" data-testid="kvb-schon-da" data-anker="kontrolle.schon-da">
          <h4>{tt("Für diesen Umfang gibt es schon einen Bogen")}</h4>
          <ul className="kvb-liste">
            {schonDa.map((d) => (
              <li key={"s-" + d.id}>
                <span className="kvb-e-label">{tt("Version")} {d.version}</span>
                <span className="wchip slate">{tt(d.zustand)}</span>
                {d.erstelltAm && <span className="kvb-e-grund">{berlinDatum(d.erstelltAm)}</span>}
              </li>
            ))}
          </ul>
          <p className="kvb-leer kvb-info" tabIndex={0} role="note"
            data-info={tt("Eine neue Kontrolle ist ein neuer Vorgang — der bestehende Bogen bleibt unverändert.")}>
            {tt("Eine neue Kontrolle ist ein neuer Vorgang — der bestehende Bogen bleibt unverändert.")}
          </p>
        </section>}

      {/* ---- les gestes. Un geste impossible n'est pas grisé : il n'est pas là ---- */}
      <div className="kvb-akt" data-anker="kontrolle.aktionen">
        {akteGefallen && <p className="kvb-warn" role="alert" data-testid="kvb-akte-gefallen">{tt(AKTEN_LESEFEHLER)}</p>}
        {darfVorbereiten &&
          <button className="btn-prim" type="button" disabled={laeuft || !!vorbereitung.refus || !freigabeGelesen}
            /* 29.09.2026 · C5 — CE BOUTON REFUSAIT SANS DIRE POURQUOI. Le
               motif était bien À L'ÉCRAN (`kvb-noch-nichts`, l.239), mais pas
               SUR LE BOUTON : qui survole le geste grisé n'obtient rien, et
               qui l'a grisé reste à deviner. La règle du 09.08 veut le motif
               AU POINT DE REFUS ; le banc `audit-knopf-ohne-grund` l'a mesuré
               à la fusion des quatre livraisons de la phase C. Deux causes,
               deux phrases — « ça travaille » n'est pas « il manque ceci ». */
            title={vorbereitung.refus
              ? tt(vorbereitung.refus.text)
              : laeuft ? tt("Wird gerade vorbereitet …")
                : !qmGelesen ? tt("Die QM-Freigabe wird gelesen …") : akteGefallen ? tt(AKTEN_LESEFEHLER) : !akteGelesen ? tt(AKTEN_LAEDT) : ""}
            data-anker="kontrolle.vorbereiten" data-testid="kvb-vorbereiten" onClick={vorbereiten}>
            📋 {tt("Kontrollbogen vorbereiten")}
          </button>}
        {aktuellesDokument && onHerunterladen &&
          <button className="btn-ghost" type="button" disabled={laeuft}
            /* MÊME RÈGLE QUE SON VOISIN : ce geste se grise pendant qu'un
               travail court, et il ne le disait pas. Un refus muet est le
               défaut du 09.08, qu'il vienne d'un droit ou d'une attente. */
            title={laeuft ? tt("Wird gerade vorbereitet …") : ""}
            data-anker="kontrolle.herunterladen" data-testid="kvb-herunterladen" onClick={herunterladen}>
            📥 {tt("Herunterladen")}
          </button>}
      </div>
      {!darfVorbereiten &&
        <p data-anker="kvb-ohne-recht" className="kvb-leer" data-testid="kvb-ohne-recht">
          {tt("Zum Vorbereiten eines Kontrollbogens fehlt das Recht „Baustellenkontrolle vorbereiten“ (oder „Dateien & Postfach“).")}
        </p>}

      {/* ---- le document lui-même : aperçu, PDF, impression, versions,
              retour signé. Un seul moteur, celui de F4 — l'écran et la feuille
              lisent la même règle. ---- */}
      {gleichApp ? null : erfassung}{aktuellesDokument &&
        <section className="kvb-block kvb-dok" data-testid="kvb-dokument" data-anker="kontrolle.dokument">
          <DokumentAnsicht
            dokument={aktuellesDokument}
            kette={Array.isArray(kette) ? kette : []}
            gabarit={gabarit || gabaritFuerDokument(aktuellesDokument) /* R34 : sans jour choisi, le bogen rangé garde son gabarit */}
            darfSchreiben={darfSchreiben}
            akteur={akteur}
            onVersion={onVersion}
            onExport={onExport}
            onAnsehen={onAnsehen}
            onDrucken={onDrucken}
            onAppSenden={onAppSenden}
            onTeilen={onTeilen}
            empfaenger={empfaenger}
            darfSenden={darfSenden}
            onUnterschreiben={onUnterschreiben}
            unterschriftPruefen={unterschriftPruefen}
            onRueckgabe={onRueckgabe}
            onZustand={onZustand}
            onNeueVersion={onNeueVersion}
            toast={toast}
          />
        </section>}
    </div>
  );
}
