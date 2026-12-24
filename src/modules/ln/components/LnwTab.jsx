// ============================================================
//  L'ONGLET « LNW-VORBEREITUNG » DU MODULE LN — update 5, écran n°6.
//
//  CE QUE LE CONCEPT DEMANDE : « LNW-Vorbereitung, par Kunde et période,
//  blocage des codes sans correspondance, envoi au Sakra » (section 5,
//  écran 6). L'écran lui-même existe depuis l'update 5 ; il lui manquait un
//  endroit d'où être ouvert, et de quoi être nourri.
//
//  PAR CHANTIER, PUIS PAR PÉRIODE. On choisit un chantier ; la préparation
//  couvre alors TOUTE sa grappe — toutes les semaines du dossier — et c'est
//  `lnwVorbereiten` qui la découpe en périodes selon la périodicité réglée
//  chez le Kunde. Un chantier d'un mois donne 4 ou 5 LN, ce que la recette
//  du concept exige ; le lui donner semaine par semaine aurait imposé la
//  semaine ISO à un client qui a réglé autre chose.
//
//  LA DATE CHANGE DE FORME, ET ON LE DIT. `postfachDerGruppe` rend un
//  `datum` qui est un OBJET Date (il vient de `dayDate`), tandis que
//  `lnw.js` compare des dates ISO en chaînes (`d >= p.von && d <= p.bis`).
//  Un objet Date passé tel quel aurait rendu ces comparaisons fausses en
//  silence, et la découpe en périodes aurait rendu zéro ligne sans aucun
//  message. `isoDay` fait la conversion, une fois, ici — et une date
//  illisible reste VIDE plutôt que de devenir le 1er janvier 1970.
//
//  CE QUE CET ONGLET N'ÉCRIT PAS. Rien. Il choisit un chantier et nourrit
//  l'écran ; c'est `LnwVorbereitung` qui pose le brouillon et qui refuse,
//  avec son motif, quand le Kunde n'est pas réglé ou qu'un code de rôle n'a
//  pas de correspondance.
// ============================================================
import { useBueroProjekte } from "../useBueroProjekte.js"; import { lnwVarianteFuerDokument, bueroProjektFuerDokument } from "../projektBuero.js"; import { lnNummerFuerGeburt, lnNummerJahr, lnNummerNachGeburt } from "../lnNummerBruecke.js"; import { LNW_VARIANTE_INFRAGO_BUERO } from "../../../lib/lnwInfragoBuero.js"; /* OF-1 (03.12, AUS) */ import { useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { zurUnterschriftSenden } from "../lnOrdre.js";
import { clean } from "../../../lib/format.js";
// `dateLabel` est LE formateur de date de la maison, et il vit dans dates.js :
// l'importer depuis format.js passait sous vitest (export absent lu comme
// undefined) et cassait le build (rolldown : MISSING_EXPORT), mesuré 29.09.
import { dateLabel, isoDay, revDate } from "../../../lib/dates.js";
import { postfachBaustellen } from "../../dateien/logic.js";
import { aktenRepository } from "../../projekte/repository.js";
import { gruppenKaesten, checklisteAbgleich } from "../../../lib/checkliste.js";
import { gruppeAusBaustelleKey } from "../../phasec/gruppe.js";
import { dokumentAblage, DOKUMENTE_QK } from "../../../lib/dokument/ablage.js"; import { quittungSpeichern } from "../../../lib/dokument/quittung.js"; import { dokumenteListeAbfrage, useVolleDokumente, vollesDokument } from "../../../lib/dokument/listenLeser.js";
// 30.09.2026 · P5 (clauses 237 et 248 ; Nachtrag de P2, point 2) — le moteur
// de sortie de la maison, celui-là même que la branche DOKUMENT emploie : le
// gabarit par le modèle, la pièce rangée, la cloche à chaque concerné.
import { gabaritFuerDokument } from "../../../lib/dokument/gabarite.js";
import { dokumentEmpfaenger } from "../../../lib/dokument/teilen.js";
import { darfSchreiben as darfBereich } from "../../../lib/roles.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { schreibFehlerText } from "../../../lib/storage.js";
import LnwVorbereitung from "./LnwVorbereitung.jsx";
import LnZeitraumEinstellung from "./LnZeitraumEinstellung.jsx"; import { lnZeitraumBaustelleAn } from "../../../lib/lnZeitraumSchalter.js"; /* P3 P74 (T41) : offert seulement sous ln:zeitraum_baustelle */ // HOTFIX LN-ZEITRAUM 11.11 : le réglage de la Baustelle, au préalable
// 07.10.2026 · Wortlaut 410 ① : la date de chaque Schicht, lue telle quelle.
// W2 · 26.10.2026 : elle se lit désormais dans lib/lnwPlanEingaben.js (`lnwPlanEingaben`).
// 01.10.2026 — la commande du Nachweis se lit dans le plan du Kasten.
import { lnwPlanGrundlage, lnwPlanEingaben, lnwPersonalnummern } from "../../../lib/lnwPlanEingaben.js"; // W2 : la routine commune (le matériel, KOPF_FELDER, etc. y vivent)
// 01.10.2026 · S6 — l'Erfahrungsgedächtnis dans la préparation (concept
// concret v1, §4). La carte lit ses sources elle-même ; l'hôte ne lui donne
// que la situation (client, Kasten, début) et les contacts du chantier.
import ErfahrungAbschnitt from "../../erfahrung/components/ErfahrungAbschnitt.jsx"; import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx";   // PLAN SMART 12.11 · CH5 : « Verbunden » sur le LN (AUS smart.verbunden_alle)
import { kontakteFuer } from "../../../lib/erfahrung/lesen.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { LN_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »

/** Le Kasten BRUT d'une entrée de la liste : l'entrée ne porte ni les
 *  personnes ni les titres réels (son titre de repli « Baustelle N » est
 *  fabriqué par `blockTitel`). */
function rohKasten(weeks, e) {
  const w = e && weeks && weeks[e.wi];
  return (w && w.blocks && w.blocks[e.bi]) || null;
}
/** Un Kasten qui porte au moins une personne nommée, un jour quelconque. */
function kastenHatPersonal(k) {
  return ((k && k.pers) || []).some((p) => ((p && p.perDay) || []).some((c) => clean(c && c.gemeldet) || clean(c && c.abgerechnet)));
}
/** Une case vide du plan : ni nom, ni A-Nummer, ni personne. */
function kastenLeer(k) {
  if (!k) return false;
  const titel = (k.titles || []).some((t) => clean(t));
  const anr = (k.days || []).some((D) => clean(D && D.anr) || clean(D && D.pnr));
  return !titel && !anr && !kastenHatPersonal(k);
}

export default function LnwTab({
  data, week = null,
  //  LES HEURES RÉELLES ARRIVENT EN PROP, ET C'EST TOUT LE SUJET.
  //
  //  Premier jet : `data.ist`. CE CHAMP N'EXISTE PAS — `ist` est un état à
  //  part, que `App.jsx` fait descendre en prop (`props.ist`). Et le silence
  //  aurait été total : `lnwZeilen` lit `ist[e.id]` pour poser l'heure
  //  VALIDÉE ; sans lui, il retombe sur le prévu et marque chaque ligne
  //  `geplant`. Le justificatif serait parti à la signature avec les heures
  //  du PLAN sous une mention que personne n'aurait relue — un faux qui ne
  //  ressemble pas à une panne. Le concept le dit mot pour mot : « `von`,
  //  `bis`, `Pause` depuis le réel validé (`istEinsatz`), sinon le prévu
  //  MARQUÉ `geplant` » — les deux cas sont légitimes, les confondre ne
  //  l'est pas.
  ist = null, befund = null, anwesen = undefined, antraege = undefined, // AUD-D08-406 (04.11.2026) : les absences, pour qu'une personne absente n'entre pas au Nachweis · 22.10, volet 1 : la carte des Befunds — le décompte du Lohn-Manager atteint la feuille LNW
  // Le registre des dossiers, pour le numéro d'AKTE que le formulaire
  // imprime. `null` tant que personne ne l'a lu : sans lui la préparation
  // n'invente pas de numéro, elle dit « zu ergänzen ».
  aktenRegister = null, projekte = null,
  // 30.09.2026 · P5 (Wortlaut 251) — LE DROIT D'ENVOYER N'EST PAS CELUI
  // D'ÉCRIRE. `darfSchreiben` dit « dateien » : poser la préparation, la
  // versionner. L'envoi dans l'app a son domaine à lui, ouvert aux quatorze
  // profils, et il se lit dans la matrice — d'où le rôle et les droits
  // d'écriture de la maison, qui descendent maintenant jusqu'ici.
  akteur = "", darfSchreiben = false, drole = "", schreibRechte = null, toast, onZuStammdaten = undefined, mutiereStammdaten = null, /* HOTFIX LN-ZEITRAUM 11.11 : la porte des Stammdaten de l'hôte */ // AUDIT 12-2 : le chemin retour vers les Kundenstammdaten
}) {
  const bueroProjekte = useBueroProjekte(); /* OF-1 (ln:projekt_buero_1203) : AUS = null, rien lu */ // Le nom de la prop `darfSchreiben` occupe déjà le mot : la fonction de la
  // matrice entre sous le sien, `darfBereich`, pour qu'aucune des deux ne
  // masque l'autre en silence.
  const kannSenden = darfBereich("dokument-senden", drole, schreibRechte);
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);
  const sd = (data && data.stammdaten) || null;
  const qc = useQueryClient();

  // Les chantiers de la SEMAINE affichée, comme partout ailleurs dans cet
  // écran — c'est là qu'on arrive, et c'est là qu'on cherche.
  // 01.10.2026 · lu sur le staging par la fenêtre 4 : le sélecteur portait
  // « VT2609-B04 Saarbrücken · Saarbahn GmbH · 28.09.26 » TROIS fois. La
  // liste rend un Kasten par ligne, et un chantier à trois Kästen dans la
  // semaine y entrait trois fois, sous le même libellé. Or la préparation
  // couvre le CHANTIER entier (clause 237) : les trois choix menaient au même
  // endroit, et rien ne disait lequel prendre. Un chantier, une ligne : le
  // premier Kasten de chaque libellé porte le choix. Deux Kästen qui diffèrent
  // par le nom, le Kunde ou le début restent deux lignes.
  const baustellen = useMemo(() => {
    const gesehen = new Set();
    return postfachBaustellen(weeks)
      .filter((b) => !week || b.weekTag === week.tag)
      // 07.10.2026 · Wortlaut 408 — un Kasten sans nom, sans A-Nummer et sans
      // personne n'est pas une Baustelle : c'est une case vide du plan (mesuré
      // sur la production : 44 sur 62 entrées de la KW 41). Le LN-Management
      // les voyait toutes, et chacune lui répondait « keine Akte ».
      .filter((b) => !kastenLeer(rohKasten(weeks, b)))
      .filter((b) => {
        const zeichen = [clean(b.title), clean(b.kunde), b.von || ""].join("|");
        if (!clean(b.title)) return true;          // sans nom : on ne fusionne rien
        if (gesehen.has(zeichen)) return false;
        gesehen.add(zeichen);
        return true;
      });
  }, [weeks, week]);

  const [sel, setSel] = useState("");
  const gewaehlt = useMemo(
    () => baustellen.find((b) => b.key === sel) || null,
    [baustellen, sel]);

  const gruppe = useMemo(
    () => (gewaehlt ? gruppeAusBaustelleKey(weeks, gewaehlt.key) : null),
    [weeks, gewaehlt]); const verbundenWelt = useMemo(() => ({ jetzt: new Date().toISOString(), weeks, ...(sd ? { stammdaten: sd } : {}) }), [weeks, sd]);   // PLAN SMART 12.11 · CH5 : le plan que l'onglet a lu ; la file des LN n'est pas lue ici (« nicht gelesen »)

  const grundlage = useMemo(() => (gruppe ? lnwPlanGrundlage({ weeks, stammdaten: sd, anwesen, antraege, bueroProjekte }, gruppe) : null), [weeks, sd, gruppe, anwesen, antraege, bueroProjekte]); /* W2 · 26.10.2026 : LA routine du LN du plan, la même que le planFolger */ const bund = useMemo(
    () => (grundlage ? grundlage.bund : null),
    [grundlage]);

  // LA CONVERSION, UNE FOIS. Une Schicht dont la date ne se lit pas garde un
  // `datum` VIDE : `lnwVorbereiten` la laissera alors hors de toute période,
  // et l'écran dira ce qui manque — au lieu d'inventer un jour.
  const einsaetze = useMemo(() => (grundlage ? grundlage.einsaetze : []), [grundlage]);
  // W2 · 26.10.2026 — la conversion vit dans `einsaetzeIso` (lib/lnwPlanEingaben.js),
  // la même que celle du planFolger : la date en ISO (vide si illisible, jamais
  // le 1er janvier 1970) et le `sid` de la cellule, qui nomme la ligne.

  const dokQ = useQuery(dokumenteListeAbfrage());   // K3-SCHALTER-D2 : têtes sous tables ; les pièces de la grappe se rechargent complètes (dokumenteVoll)
  const frisch = () => qc.invalidateQueries({ queryKey: DOKUMENTE_QK });

  // ------------------------------------------------------------
  //  30.09.2026 · P5 (clause 237 ; rapport L1, « ce que la phase suivante
  //  devra faire ») — CE QUE LE MOTEUR ATTENDAIT ET QUE PERSONNE NE PASSAIT.
  //
  //  `lnwVorbereiten` sait lire le matériel commandé au Kasten, la Sakra du
  //  jour, les quantités déclarées et la remarque du jour. L'appelant ne les
  //  passait pas : le moteur rendait alors des colonnes VIDES — justes, mais
  //  vides — sur un document qui se facture. Elles viennent du modèle de S1,
  //  à ses trois étages exacts : `block.nachweis.material` au Kasten,
  //  `day.z.lnw.{sakra,gemeldet,bemerkung}` au jour.
  //
  //  RIEN NE S'INVENTE. Un Kasten sans `nachweis` n'ajoute aucune ligne ; un
  //  jour sans `z.lnw` n'écrit aucune clé. `null` quand la grappe elle-même
  //  n'est pas lue — `{}` dirait « lu, et rien dedans ».
  // ------------------------------------------------------------
  const ausDemPlan = useMemo(() => (grundlage ? grundlage.eingaben : lnwPlanEingaben(weeks, null)), [weeks, grundlage]);
  // 26.10.2026 · W2 — CE BLOC A DÉMÉNAGÉ, MOT POUR MOT, dans
  // `lnwPlanEingaben` (src/lib/lnwPlanEingaben.js) : le matériel du Kasten
  // (`materialAusPlan` + `nachweisMaterial`, la clé de dédoublonnage de
  // BUGS-947 S157-1 comprise), la Sakra, les quantités déclarées et la
  // remarque du jour (`day.z.lnw`), les numéros du Kasten (`nachweis.kopf`) et
  // la date de chaque case du plan (Wortlaut 410 ①).
  //
  // POURQUOI. Le planFolger (lib/dokument/planFolger.js) dérivait le MÊME LN
  // sans rien de tout cela, et rangeait sa fassung par la même porte
  // `nachfuehren` : à chaque passage, l'une remplaçait l'autre (mesuré sur
  // Staging le 26.10.2026 : la version automatique n'avait ni les mètres de la
  // FA ni leurs Pflichtangaben). Une seule routine, deux appelants.
  //
  // Ces lignes tiennent la place du bloc : `LnwTab.jsx` est cité par numéro
  // de ligne dans docs, et il ne bouge pas d'une ligne.
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //
  //

  // La table des Personalnummern, par NOM, depuis les Stammdaten — la seule
  // source de la maison. `null` quand les Stammdaten ne sont pas lues : une
  // table vide dirait « aucun n'a de numéro », et c'est un fait non mesuré.
  const personalnummern = useMemo(() => lnwPersonalnummern(sd), [sd]);
  // W2 · 26.10.2026 — la table vit dans `lnwPersonalnummern`
  // (lib/lnwPlanEingaben.js), la même pour le planFolger : par NOM, depuis
  // les Stammdaten, `null` quand elles ne sont pas lues.
  //
  //
  //

  const akte = useMemo(
    () => (gruppe && aktenRegister ? (checklisteAbgleich(aktenRegister, gruppe, projekte).akte || null) : null),
    [gruppe, aktenRegister, projekte]);

  // 07.10.2026 · Wortlaut 408 — LE LN-MANAGEMENT OUVRE L'AKTE LUI-MÊME. La
  // seule porte vers « Akte anlegen » était la Checkliste du module Projekte,
  // que ce profil n'a pas. Le geste passe par la MÊME porte du registre
  // (`aktenRepository.konsolidieren`, celle de PhaseCSchirme), sous le droit
  // `akte` que Proprietaire a ouvert aux quatorze profils : un numéro tiré au
  // compteur de la maison, jamais un second chemin.
  const ohnePersonal = useMemo(() => {
    const k = gewaehlt ? rohKasten(weeks, gewaehlt) : null;
    return !!k && !kastenHatPersonal(k);
  }, [weeks, gewaehlt]);
  const kannAkteAnlegen = darfBereich("akte", drole, schreibRechte);
  const [akteLaeuft, setAkteLaeuft] = useState(false);
  const akteAnlegen = async () => {
    if (akteLaeuft || !gruppe) return;
    setAkteLaeuft(true);
    const sag = (text, art) => { if (toast) toast(text, art); };
    try {
      const r = await aktenRepository.konsolidieren({ gruppe, kunde: clean(gewaehlt && gewaehlt.kunde) },
        { drole, schreibRechte, akteur });
      if (r && r.refus) sag(tt(r.refus.text || r.refus.grund || "Die Akte konnte nicht angelegt werden."), "warn");
      else if (r && r.mehrdeutig && r.mehrdeutig.length) {
        sag(`${tt("Diese Baustelle berührt mehrere Akten. Es wird nichts zusammengeführt: ein Mensch entscheidet.")} ${r.mehrdeutig.join(" · ")}`, "warn");
      } else if (!r || !r.eintrag) {
        sag(tt("Diese Baustelle hat weder Namen noch A-Nr. noch Projekt-Nr. — eine Akte braucht mindestens eines davon."), "warn");
      } else {
        sag(r.neu ? `${tt("Akte angelegt")}: ${r.eintrag.nummer}` : `${tt("Diese Baustelle hat bereits eine Akte")}: ${r.eintrag.nummer}`);
      }
      await qc.invalidateQueries({ queryKey: ["akten"] });
    } catch (e) {
      sag(schreibFehlerText ? schreibFehlerText(e) : String(e && e.message || e), "warn");
    } finally {
      setAkteLaeuft(false);
    }
  };

  // ------------------------------------------------------------
  //  30.09.2026 · P5 (clause 237 ; Nachtrag de P2, point 2) — LES TROIS FILS
  //  QUE L'ÉCRAN ATTENDAIT.
  //
  //  `LnwVorbereitung` était monté sans `onEntwurfAnlegen`, `onSenden` ni
  //  `onOeffnen` : « Vorbereitung anlegen » et « An den Sakra senden » ne
  //  faisaient rien, en silence, et l'écran annonçait pourtant un envoi.
  //
  //  UN PAR BAUSTELLE (clause 237). Le dépôt passe par `nachfuehren`, la
  //  porte idempotente, avec les Kästen de la grappe : une seconde pression
  //  ne fait pas un second Nachweis, elle relie une version quand le plan a
  //  changé, et ne fait rien du tout quand rien n'a changé.
  //
  //  L'ENVOI ENVOIE VRAIMENT (clause 248). La pièce est RANGÉE
  //  (`exportieren`, domaine « dateien »), chaque concerné reçoit sa cloche
  //  avec le PDF, puis le document passe à « gesendet ». Trois portes,
  //  chacune avec son droit et son refus dit — pas un état changé pour
  //  faire croire à un envoi.
  // ------------------------------------------------------------
  const kaestenDerGruppe = useMemo(
    () => (gruppe ? gruppenKaesten(weeks, gruppe).map((x) => x.kasten.key).filter(Boolean) : []),
    [weeks, gruppe]); /* K3-SCHALTER-D2 (#20 6500331232) : sous tables la liste porte des TÊTES ; la Vorbereitung lit le contenu (tabellen, Fassung) et la quittance range la fiche ENTIÈRE — les pièces de la grappe se rechargent complètes par dokument_lesen (listenLeser.js). Sous kv : la liste telle quelle ; `dokListe` garde une référence stable (le rechargement ne boucle pas). */ const derGruppe = useMemo(() => { const keys = new Set([gewaehlt && gewaehlt.key, grundlage && grundlage.baustelleKey, ...((grundlage && grundlage.baustellen) || []), ...kaestenDerGruppe].filter(Boolean)); return (d) => keys.has(d.baustelle) || (Array.isArray(d.baustellen) && d.baustellen.some((k) => keys.has(k))); }, [gewaehlt, grundlage, kaestenDerGruppe]); const dokListe = useMemo(() => (dokQ.data === undefined ? null : (dokQ.data || [])), [dokQ.data]); const dokumenteVoll = useVolleDokumente(dokListe, derGruppe);
  const anlegenLaeuft = useRef(false); const quittierenGeste = async (dok, auftrag, { zurueck = false } = {}) => { try { const r = await quittungSpeichern(dokumentAblage, dok, { ...auftrag, von: akteur }, { zurueck }); frisch(); return r; } catch (e) { return { refus: { text: schreibFehlerText(e) } }; } }; // W2 · 26.10.2026 : la quittance du LN-Manager, sous le droit « dateien » de la porte `speichern`
  const entwurfAnlegen = async (entwurf, gab = null) => {
    if (anlegenLaeuft.current || !entwurf) return null;
    anlegenLaeuft.current = true;
    try {
      const r = await dokumentAblage.nachfuehren({
        ...entwurf,
        akte: entwurf.akte || (akte && akte.nummer) || null,
        baustellen: kaestenDerGruppe, von: akteur,
        grund: "Leistungsnachweis aus dem aktuellen Plan erzeugt", ...(gab && gab.variante === LNW_VARIANTE_INFRAGO_BUERO ? { lnNummerHolen: (dok) => lnNummerFuerGeburt({ projekt: bueroProjektFuerDokument(dok && dok.lnProjekt ? dok : entwurf, bueroProjekte), jahr: lnNummerJahr(entwurf) }), lnNummerZuordnen: lnNummerNachGeburt } : {}),   /* OF-1 : le numéro, à la naissance seule (AUS : rien) */
      });
      frisch();
      return r;
    } catch (e) {
      return { refus: { text: schreibFehlerText(e) } };
    } finally { anlegenLaeuft.current = false; }
  };
  // 30.09.2026 · P5 (Wortlaut 251) — UNE SEULE PORTE POUR L'ENVOI.
  //
  // Cet écran faisait l'acte à la main, en trois écritures : ranger, sonner,
  // puis poser « gesendet ». Rien ne les tenait ensemble — une cloche qui ne
  // partait pas laissait derrière elle une fiche qui disait pourtant
  // « envoyé », et le Verlauf portait un envoi que personne n'avait reçu.
  // `dokumentAblage.versenden` est LA porte : elle juge son droit sous le
  // domaine « dokument-senden », tire le PDF, sonne D'ABORD, pose la fiche
  // ENSUITE, et trace les deux. Le motif de l'écran (« An den Sakra … ») ne
  // se perd pas : il part dans le Verlauf de la porte, qui nomme les
  // destinataires.
  const sendenGeste = async (id, { ziele = [], von = "" } = {}) => {
    const dok = await vollesDokument(id, dokQ.data);   // K3-SCHALTER-D2 (PRÜFER-20 ROT 1) : le gabarit lit le contenu — sous tables la fiche complète (dokument_lesen), jamais la tête
    const gab = dok ? gabaritFuerDokument(dok, { variante: lnwVarianteFuerDokument(dok, bueroProjekte) }) : null;   // OF-1 : AUS = la variante nulle, le gabarit d'aujourd'hui
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    const leute = dokumentEmpfaenger((Array.isArray(ziele) ? ziele : []).map((n) => ({ name: n })), sd);
    // W5 (b) : sous `ln:ordre_unterschrift`, libérer puis envoyer en un geste ; AUS : versenden seul, comme hier
    const r = await zurUnterschriftSenden({ ablage: dokumentAblage, id, gabarit: gab, empfaenger: leute, von: von || akteur });
    frisch();
    return r;
  };

  const kopf = useMemo(() => (!gewaehlt || !grundlage ? {} : grundlage.kopf), [gewaehlt, grundlage]);
  // W2 · 26.10.2026 — l'en-tête se compose dans `lnwPlanKopf`
  // (lib/lnwPlanEingaben.js), le même que celui du planFolger : les numéros
  // saisis au Kasten d'abord, puis ce que le plan porte, lu sur le PREMIER
  // Kasten de la grappe (celui qui nomme la pièce). L'Auftraggeber suit la
  // fiche des Stammdaten quand elle est retrouvée (BUGS-947/S055-5) ; une
  // grappe à plusieurs A-Nummern n'en imprime aucune au hasard.
  // Avant, l'écran lisait le Kasten CHOISI et le planFolger la grappe : deux
  // en-têtes, deux fassungen.
  //
  //
  //

  // 01.10.2026 · S6 — LA SITUATION QUE LA CARTE « ERFAHRUNG » REÇOIT. Le
  // client du Kasten choisi, la clé du Kasten (le dossier préparé n'est pas
  // dans son propre passé) et le premier jour (seuls les dossiers commencés
  // avant comptent). Un client absent du plan reste `null` : la statistique
  // dira « Kunde unbekannt », elle ne comparera pas sur rien.
  const erfahrungKontext = useMemo(() => (!gewaehlt ? null : {
    kunde: clean(gewaehlt.kunde) || null,
    baustelle: clean(gewaehlt.title) || null,
    kasten: gewaehlt.key,
    vor: gewaehlt.von instanceof Date && !isNaN(gewaehlt.von) ? isoDay(gewaehlt.von) : null,
  }), [gewaehlt]);
  const erfahrungKontakte = useMemo(
    () => kontakteFuer({ weeks, kaesten: kaestenDerGruppe, ansprech: (bund && bund.ansprech) || [] }),
    [weeks, kaestenDerGruppe, bund]);

  return (
    <section className="lnw-tab" aria-label={tt("LNW-Vorbereitung")} data-anker="lnw.schirm">
      <div className="lnw-wahl" data-anker="lnw.wahl">
        <label className="lbl" htmlFor="lnw-baustelle">{tt("Baustelle")}</label>
        <JosanWahl id="lnw-baustelle" className="inp" value={sel} data-anker="lnw.baustelle-waehlen"
          title={baustellen.length ? "" : tt("In dieser Woche gibt es keine Baustelle, für die etwas vorzubereiten wäre.")}
          onChange={(e) => setSel(e.target.value)}>
          <option value="">{tt("— Baustelle wählen —")}</option>
          {baustellen.map((b) => (
            <option key={b.key} value={b.key}>
              {clean(b.title)}{b.kunde && clean(b.kunde) !== clean(b.title) ? ` · ${clean(b.kunde)}` : ""}
              {b.von ? ` · ${dateLabel(revDate(b.von))}` : ""}
            </option>
          ))}
        </JosanWahl>
      </div>

      {/* L'ÉTAT VIDE DIT POURQUOI IL EST VIDE (charte 4B, point 4).
          29.09.2026 · P2 — et il le dit en DEUX pièces, comme la maison le
          veut désormais : la phrase dit ce qui manque, `.empty-grund` dit
          d'où vient le manque. Sans la seconde, « aucune Baustelle » se lit
          comme un défaut de l'écran au lieu d'un fait de la semaine. */}
      {/* 07.10.2026 · Wortlaut 408 — « il devrait avoir un guide ». Quatre
          pas, chacun coché quand il est fait, pour que le LN-Management voie
          où il en est sans chercher. */}
      <ol className="lnw-leitfaden" data-anker="lnw.leitfaden" aria-label={tt("So entsteht ein Leistungsnachweis")}>
        <li className={gewaehlt ? "fertig" : ""}>{tt("Baustelle wählen")}</li>
        <li className={akte ? "fertig" : ""}>{tt("Akte anlegen, falls es noch keine gibt")}</li>
        <li>{tt("Vorbereitung anlegen und prüfen")}</li>
        <li>{tt("Zur Unterschrift senden")}</li>
      </ol>

      {!gewaehlt && (
        <LeerOderFehlerSchalter quelle={LN_KEY}><div className="empty" data-anker="lnw.leer">
          {baustellen.length
            ? tt("Wählen Sie die Baustelle, für die der Leistungsnachweis vorbereitet werden soll.")
            : tt("In dieser Woche gibt es keine Baustelle, für die etwas vorzubereiten wäre.")}
          <span className="empty-grund">
            {baustellen.length
              ? tt("Die Vorbereitung deckt danach die ganze Akte ab, nicht nur diese Woche.")
              : tt("Der Plan dieser Woche enthält keinen Kasten mit einer Baustelle.")}
          </span>
        </div></LeerOderFehlerSchalter>
      )}

      {gewaehlt && !gruppe && (
        <LeerOderFehlerSchalter quelle={LN_KEY}><div className="empty" data-anker="lnw.leer">
          {/* 07.10.2026 · Wortlaut 408 — LE MOT JUSTE. Le registre qui donne
              son groupe à une Baustelle se bâtit sur les personnes PLANIFIÉES :
              une Baustelle où personne n'est encore nommé n'en a pas. L'écran
              disait « keine Akte » et renvoyait à la Checkliste, un écran que le
              LN-Management n'a pas ; il dit maintenant ce qui manque vraiment. */}
          {ohnePersonal
            ? tt("Auf dieser Baustelle ist noch niemand eingeplant — ein Leistungsnachweis braucht mindestens eine eingeplante Person.")
            : tt("Diese Baustelle hat weder Namen noch A-Nummer noch Projekt-Nr. — ohne eines davon gibt es keine Akte.")}
          <span className="empty-grund">
            {ohnePersonal
              ? tt("Sobald im Wochenplan eine Person auf dieser Baustelle steht, öffnet sich die Vorbereitung hier.")
              : tt("Im Wochenplan den Namen oder die A-Nummer der Baustelle eintragen.")}
          </span>
        </div></LeerOderFehlerSchalter>
      )}

      {gewaehlt && gruppe && aktenRegister && !akte && (
        <div className="lnw-akte-fehlt" data-anker="lnw.akte-fehlt">
          <span>{tt("Für diese Baustelle gibt es noch keine Akte.")}</span>
          {kannAkteAnlegen
            ? <button type="button" className="btn-prim" data-anker="lnw.akte-anlegen"
              disabled={akteLaeuft} onClick={akteAnlegen}
              title={akteLaeuft ? tt("Die Akte wird angelegt.") : tt("Akte anlegen: Nummer und Zeitraum für den Leistungsnachweis")}>
              {tt("Akte anlegen")}</button>
            : <span className="empty-grund">{tt("Dieses Profil darf keine Akte anlegen.")}</span>}
        </div>
      )}

      {gewaehlt && gruppe && lnZeitraumBaustelleAn() && (
        <LnZeitraumEinstellung stammdaten={sd} baustelle={clean(gruppe.baustelle) || (kopf && kopf.baustelle) || ""}
          tage={einsaetze.map((e) => e && e.datum)} darfSchreiben={darfSchreiben} mutiereStammdaten={mutiereStammdaten}
          akteur={akteur} toast={toast} />
      )}

      {gewaehlt && gruppe && (
        <LnwVorbereitung
          lnZeitraum={grundlage ? grundlage.lnZeitraum : null} bueroProjekte={bueroProjekte}
          stammdaten={sd}
          kundeName={(grundlage && grundlage.kundeName) || clean(gewaehlt.kunde)}
          einsaetze={einsaetze}
          ist={ist} befund={befund}
          kopf={kopf}
          akte={akte}
          personalnummern={personalnummern}
          material={ausDemPlan.material}
          sakraProTag={ausDemPlan.sakraProTag}
          gemeldetProTag={ausDemPlan.gemeldetProTag}
          bemerkungProTag={ausDemPlan.bemerkungProTag}
          planStaende={ausDemPlan.planStaende}
          onEntwurfAnlegen={darfSchreiben ? entwurfAnlegen : undefined}
          /* L'envoi suit SON droit, pas celui d'écrire (Wortlaut 251). */
          onSenden={kannSenden ? sendenGeste : undefined}
          /* L'écran passe le DOCUMENT entier, pas son id : la porte reçoit
             son `id`, sinon le descripteur porterait « [object Object] » et
             le panneau dirait « Dieses Dokument gibt es nicht mehr » — le
             défaut que la Checkliste a déjà payé une fois. */
          onOeffnen={(d) => phaseCOeffnen({
            schirm: PHASEC_SCHIRME.DOKUMENT,
            dokumentId: d && typeof d === "object" ? d.id : d,
          })}
          baustelleKey={(grundlage && grundlage.baustelleKey) || gewaehlt.key} baustellen={grundlage ? grundlage.baustellen : null} ergaenzen={grundlage ? grundlage.offen : null} onQuittieren={darfSchreiben ? quittierenGeste : undefined} onZuStammdaten={onZuStammdaten}
          /* `dokumente` vaut `[]` seulement quand la lecture a EU LIEU : une
             liste non lue reste `null`, et l'écran ne dira pas « aucun ». */
          dokumente={dokumenteVoll}
          darfSchreiben={darfSchreiben}
          akteur={akteur}
          toast={toast}
        />
      )}

      {/* 01.10.2026 · S6 — « Lors de la préparation du prochain LN pour ce
          client, Josan affiche » la statistique et la leçon (§4). Sous la
          préparation, jamais à sa place : elle n'en retire rien. */}
      {gewaehlt && gruppe && (
        <div data-anker="erfahrung.wirt">
          <ErfahrungAbschnitt bereich="ln" kontext={erfahrungKontext} weeks={weeks}
            stammdaten={sd} kontakte={erfahrungKontakte} toast={toast} />
        </div>
      )}{gewaehlt && <VerbundenKnopf objekt={{ art: "ln", baustelle: gewaehlt.title, weekTag: gewaehlt.weekTag }} welt={verbundenWelt} profil={drole} />}
    </section>
  );
}
