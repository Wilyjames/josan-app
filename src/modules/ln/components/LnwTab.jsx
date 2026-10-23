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
import { useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
// `dateLabel` est LE formateur de date de la maison, et il vit dans dates.js :
// l'importer depuis format.js passait sous vitest (export absent lu comme
// undefined) et cassait le build (rolldown : MISSING_EXPORT), mesuré 29.09.
import { dateLabel, isoDay, revDate, dayDate } from "../../../lib/dates.js";
import { postfachBaustellen } from "../../dateien/logic.js";
import { aktenRepository } from "../../projekte/repository.js";
import { postfachDerGruppe, gruppenKaesten, checklisteAbgleich } from "../../../lib/checkliste.js";
import { gruppeAusBaustelleKey } from "../../phasec/gruppe.js";
import { dokumentAblage, DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
// 30.09.2026 · P5 (clauses 237 et 248 ; Nachtrag de P2, point 2) — le moteur
// de sortie de la maison, celui-là même que la branche DOKUMENT emploie : le
// gabarit par le modèle, la pièce rangée, la cloche à chaque concerné.
import { gabaritFuerDokument } from "../../../lib/dokument/gabarite.js";
import { dokumentEmpfaenger } from "../../../lib/dokument/teilen.js";
import { darfSchreiben as darfBereich } from "../../../lib/roles.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { schreibFehlerText } from "../../../lib/storage.js";
import LnwVorbereitung from "./LnwVorbereitung.jsx";
// 07.10.2026 · Wortlaut 410 ① : la date de chaque Schicht, lue telle quelle.
import { schichtInhalt, schichtHatInhalt } from "../../../lib/planStand.js";
// 01.10.2026 — la commande du Nachweis se lit dans le plan du Kasten.
import { materialAusPlan, nachweisMaterial, KOPF_FELDER } from "../../../lib/nachweis.js";
// 01.10.2026 · S6 — l'Erfahrungsgedächtnis dans la préparation (concept
// concret v1, §4). La carte lit ses sources elle-même ; l'hôte ne lui donne
// que la situation (client, Kasten, début) et les contacts du chantier.
import ErfahrungAbschnitt from "../../erfahrung/components/ErfahrungAbschnitt.jsx";
import { kontakteFuer } from "../../../lib/erfahrung/lesen.js";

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
  ist = null, befund = null, // 22.10, volet 1 : la carte des Befunds — le décompte du Lohn-Manager atteint la feuille LNW
  // Le registre des dossiers, pour le numéro d'AKTE que le formulaire
  // imprime. `null` tant que personne ne l'a lu : sans lui la préparation
  // n'invente pas de numéro, elle dit « zu ergänzen ».
  aktenRegister = null, projekte = null,
  // 30.09.2026 · P5 (Wortlaut 251) — LE DROIT D'ENVOYER N'EST PAS CELUI
  // D'ÉCRIRE. `darfSchreiben` dit « dateien » : poser la préparation, la
  // versionner. L'envoi dans l'app a son domaine à lui, ouvert aux quatorze
  // profils, et il se lit dans la matrice — d'où le rôle et les droits
  // d'écriture de la maison, qui descendent maintenant jusqu'ici.
  akteur = "", darfSchreiben = false, drole = "", schreibRechte = null, toast,
}) {
  // Le nom de la prop `darfSchreiben` occupe déjà le mot : la fonction de la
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
    [weeks, gewaehlt]);

  const bund = useMemo(
    () => (gruppe ? postfachDerGruppe(weeks, gruppe) : null),
    [weeks, gruppe]);

  // LA CONVERSION, UNE FOIS. Une Schicht dont la date ne se lit pas garde un
  // `datum` VIDE : `lnwVorbereiten` la laissera alors hors de toute période,
  // et l'écran dira ce qui manque — au lieu d'inventer un jour.
  const einsaetze = useMemo(() => ((bund && bund.einsaetze) || []).map((e) => ({
    ...e,
    datum: e && e.datum instanceof Date ? isoDay(e.datum) : clean(e && e.datum),
  })), [bund]);

  const dokQ = useQuery({ queryKey: DOKUMENTE_QK, queryFn: () => dokumentAblage.liste() });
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
  const ausDemPlan = useMemo(() => {
    if (!gruppe) return { material: null, sakraProTag: null, gemeldetProTag: null, bemerkungProTag: null, kopfKasten: null, planStaende: null };
    // 01.10.2026 · Wilfrid : le matériel se planifie UNE fois, au Kasten. Les
    // jours de la grappe donnent la commande (`materialAusPlan`), puis chaque
    // Kasten ajoute ce qui avait été saisi au Schicht-Detail avant ce jour et
    // que le plan ne porte pas (`nachweisMaterial`), avec son statut posé.
    const planTage = [];
    const proKasten = [];
    const sakraProTag = {};
    const gemeldetProTag = {};
    const bemerkungProTag = {};
    // Wortlaut 410 ① : la date du dernier changement de CHAQUE case de la
    // grappe, même vide (vider une Schicht est un changement du plan). Elle
    // est lue, jamais calculée ici : `lnwStand.js` tranche.
    const planStaende = [];
    for (const { kasten, week: w } of gruppenKaesten(weeks, gruppe)) {
      const b = w && Array.isArray(w.blocks) ? w.blocks[Number(kasten.bi)] : null;
      if (!b) continue;
      proKasten.push(b.nachweis || null);
      const tage = Array.isArray(b.days) ? b.days : [];
      for (let d = 0; d < tage.length; d += 1) {
        const iso = isoDay(dayDate(w.monday, d));
        if (iso) planTage.push({ datum: iso, mat: (Array.isArray(b.mat) ? b.mat : []).filter((m) => Number(m && m.tag != null ? m.tag : 0) === d) });
        if (iso && tage[d]) {
          planStaende.push({
            sid: tage[d].sid || null, datum: iso, stand: tage[d].stand || null,
            inhalt: schichtHatInhalt(schichtInhalt(b, d)),
          });
        }
      }
      for (let d = 0; d < tage.length; d += 1) {
        const lnw = tage[d] && tage[d].z && tage[d].z.lnw ? tage[d].z.lnw : null;
        if (!lnw) continue;
        const iso = isoDay(dayDate(w.monday, d));
        if (!iso) continue;
        if (clean(lnw.sakra)) sakraProTag[iso] = clean(lnw.sakra);
        if (lnw.gemeldet && typeof lnw.gemeldet === "object") gemeldetProTag[iso] = lnw.gemeldet;
        if (clean(lnw.bemerkung)) bemerkungProTag[iso] = clean(lnw.bemerkung);
      }
    }
    const plan = materialAusPlan(planTage);
    const material = [];
    for (const [kIdx, nw] of (proKasten.length ? proKasten : [null]).entries()) {
      for (const z of nachweisMaterial(nw, plan)) {
        // Une ligne du plan vaut pour toute la grappe : elle ne s'écrit qu'une
        // fois, même si plusieurs Kästen la portent ; son statut posé, lui,
        // vient du Kasten qui l'a posé.
        // ------------------------------------------------------------
        //  16.10.2026 · BUGS-947 S157-1 — LA FUSION DÉBORDAIT SUR LES LIGNES
        //  « alt ». La clé de dédoublonnage couvrait les deux sources : deux
        //  Kästen portant chacun une ligne saisie à la main avec le même
        //  artikel, les mêmes bornes et la même quantité se repliaient en UNE
        //  seule ligne — une commande de deux chantiers lue comme une. Or le
        //  commentaire ci-dessus ne promet la fusion que des lignes DU PLAN :
        //  celles-là sont la même ligne, vue depuis plusieurs Kästen. Une
        //  ligne « alt » appartient à SON Kasten, et son index entre dans la clé.
        // ------------------------------------------------------------
        const k = (z.quelle === "plan" ? "plan|" : `alt|${kIdx}|`) + JSON.stringify([z.artikel, z.von, z.bis, z.menge]);
        const i = material.findIndex((x) => x.__k === k);
        if (i < 0) material.push({ ...z, __k: k });
        else if (z.statusProTag) material[i] = { ...material[i], statusProTag: { ...(material[i].statusProTag || {}), ...z.statusProTag } };
      }
    }
    for (const z of material) delete z.__k;
    // Les numéros du donneur d'ordre saisis au Kasten (`block.nachweis.kopf`) :
    // jusqu'ici l'écran ne les lisait PAS, et un numéro tapé n'arrivait jamais
    // sur le Nachweis. Le premier Kasten qui porte un champ le donne.
    const kopfKasten = {};
    for (const nw of proKasten) {
      const k = nw && nw.kopf ? nw.kopf : null;
      if (!k) continue;
      for (const f of KOPF_FELDER) if (f !== "anr" && !kopfKasten[f] && clean(k[f])) kopfKasten[f] = clean(k[f]);
    }
    return { material, sakraProTag, gemeldetProTag, bemerkungProTag, kopfKasten, planStaende };
  }, [weeks, gruppe]);

  // La table des Personalnummern, par NOM, depuis les Stammdaten — la seule
  // source de la maison. `null` quand les Stammdaten ne sont pas lues : une
  // table vide dirait « aucun n'a de numéro », et c'est un fait non mesuré.
  const personalnummern = useMemo(() => {
    const liste = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null;
    if (!liste) return null;
    const t = {};
    for (const m of liste) if (m && clean(m.name) && clean(m.personalnr)) t[clean(m.name)] = clean(m.personalnr);
    return t;
  }, [sd]);

  const akte = useMemo(
    () => (gruppe && aktenRegister ? (checklisteAbgleich(aktenRegister, gruppe, projekte).akte || null) : null),
    [gruppe, aktenRegister, projekte]);

  // 07.10.2026 · Wortlaut 408 — LE LN-MANAGEMENT OUVRE L'AKTE LUI-MÊME. La
  // seule porte vers « Akte anlegen » était la Checkliste du module Projekte,
  // que ce profil n'a pas. Le geste passe par la MÊME porte du registre
  // (`aktenRepository.konsolidieren`, celle de PhaseCSchirme), sous le droit
  // `akte` que Wilfrid a ouvert aux quatorze profils : un numéro tiré au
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
    [weeks, gruppe]);
  const anlegenLaeuft = useRef(false);
  const entwurfAnlegen = async (entwurf) => {
    if (anlegenLaeuft.current || !entwurf) return null;
    anlegenLaeuft.current = true;
    try {
      const r = await dokumentAblage.nachfuehren({
        ...entwurf,
        akte: entwurf.akte || (akte && akte.nummer) || null,
        baustellen: kaestenDerGruppe, von: akteur,
        grund: "Leistungsnachweis aus dem aktuellen Plan erzeugt",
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
    const dok = (dokQ.data || []).find((d) => d && d.id === id) || null;
    const gab = dok ? gabaritFuerDokument(dok) : null;
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    const leute = dokumentEmpfaenger((Array.isArray(ziele) ? ziele : []).map((n) => ({ name: n })), sd);
    const r = await dokumentAblage.versenden(id, gab, { empfaenger: leute, von: von || akteur });
    frisch();
    return r;
  };

  const kopf = useMemo(() => (!gewaehlt ? {} : {
    // 01.10.2026 — les numéros saisis au Kasten d'abord ; ce que le plan porte
    // (A-Nummer, titre, adresse) les complète et gagne là où il parle.
    ...(ausDemPlan.kopfKasten || {}),
    ...(ausDemPlan.kopfKasten && ausDemPlan.kopfKasten.ort ? {} : { ort: clean(gewaehlt.addr) }),
    auftraggeber: clean(gewaehlt.kunde),
    baustelle: clean(gewaehlt.title),
    anr: (gewaehlt.anrs || [])[0] || "",
    pnr: (gewaehlt.pnrs || [])[0] || "",
    sap: (gewaehlt.saps || [])[0] || "",
    shareId: (gewaehlt.shareIds || [])[0] || "",
  }), [gewaehlt, ausDemPlan]);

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
              {clean(b.title)}{b.kunde ? ` · ${clean(b.kunde)}` : ""}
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
        <div className="empty" data-anker="lnw.leer">
          {baustellen.length
            ? tt("Wählen Sie die Baustelle, für die der Leistungsnachweis vorbereitet werden soll.")
            : tt("In dieser Woche gibt es keine Baustelle, für die etwas vorzubereiten wäre.")}
          <span className="empty-grund">
            {baustellen.length
              ? tt("Die Vorbereitung deckt danach die ganze Akte ab, nicht nur diese Woche.")
              : tt("Der Plan dieser Woche enthält keinen Kasten mit einer Baustelle.")}
          </span>
        </div>
      )}

      {gewaehlt && !gruppe && (
        <div className="empty" data-anker="lnw.leer">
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
        </div>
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

      {gewaehlt && gruppe && (
        <LnwVorbereitung
          stammdaten={sd}
          kundeName={clean(gewaehlt.kunde)}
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
          baustelleKey={gewaehlt.key}
          /* `dokumente` vaut `[]` seulement quand la lecture a EU LIEU : une
             liste non lue reste `null`, et l'écran ne dira pas « aucun ». */
          dokumente={dokQ.data === undefined ? null : (dokQ.data || [])}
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
      )}
    </section>
  );
}
