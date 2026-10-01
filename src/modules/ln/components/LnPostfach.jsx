// ============================================================
//  LnPostfach — 30.09.2026 · Wortlaut 266 : LE LEISTUNGSNACHWEIS-POSTFACH.
//
//  CE QUE WILFRID A DIT : « les lnachweissignerdigitalement ou sur papier
//  form et upload et envoyer au ln manAGERdoivent pouvoir etre ranger ds l app
//  par kalenderwoche...donc il faut creer une sorte de leistungsnachweis
//  postfach » ; « qui sera naturellement lier au baustelle postfach » ; « non
//  pas seulement par kalenderwoche..le sortierung pourra se faire pro tag ,
//  pro woche , pro monat ou pro jahr » ; « et cadoit etre completemnt lier au
//  baustellepostfach...si le zuordnung est fait ds l un des 2 module..le
//  sortierung se fait automatiquement dans lautre ».
//
//  ============================================================
//  TROIS LECTURES, UNE SEULE SOURCE ET DES FILTRES PARTAGÉS (concept §3).
//   · « Zu tun »      — ce que le manager doit faire maintenant. Ouverte par
//                       défaut, parce que c'est la question qu'il pose.
//   · « Nach Zeitraum » — les quatre tris : Tag, Woche, Monat, Jahr.
//   · « Deckung »     — LECTURE SEULE : les attentes confirmées, ce qui les
//                       couvre, ce qui reste ouvert. Le taux reste « nicht
//                       gemessen » tant que la règle client/modèle n'est pas
//                       établie (§7), et l'écran le DIT au lieu d'un chiffre.
//
//  CET ÉCRAN NE CALCULE RIEN. Tout vient de `modules/ln/postfach.js`, la
//  lecture commune que la section « Leistungsnachweise » du Baustellen-
//  Postfach lit AUSSI. C'est l'osmose de la clause 266 : il n'y a qu'un
//  rangement, donc il n'y a qu'une lecture. Un second calcul ici aurait
//  divergé du premier au premier correctif.
//
//  CET ÉCRAN N'ÉCRIT RIEN LUI-MÊME NON PLUS : chaque geste passe par SA porte
//  (`dokumentAblage.zuordnen`, `papierLnAnlegen`, `freigeben`, `akzeptieren`,
//  `korrekturAnfordern`, `lnPostfachRepository.kwSchliessen`), et le refus de
//  la porte s'affiche MOT POUR MOT.
//
//  ============================================================
//  CE QU'IL NE FAIT JAMAIS.
//   · Il ne devine AUCUNE Zuordnung. Le chantier ouvert PRÉREMPLIT la
//     proposition ; « le contexte d'ouverture ne prouve pas que le scan lui
//     appartient » (§5), alors la confirmation reste un geste humain.
//   · Il n'écrit jamais zéro pour un inconnu. Une source non lue porte
//     « nicht gemessen », une lecture réussie sans résultat dit « aucun LN »,
//     et une lecture partielle dit sa limite.
//   · Il n'additionne pas signé, reçu et accepté : ils se recoupent, et la
//     barre des comptes les montre côte à côte, jamais en somme.
//
//  UN BOUTON QUI REFUSE RESTE À SA PLACE, GRISÉ, AVEC SON MOTIF (S38).
//
//  CHARTE 4B et clause 228 : classes déclarées dans `src/styles.js` (préfixe
//  `.lnp-`), jetons de P0, aucune couleur en dur, une colonne sous 390 px,
//  cibles de 44 px, focus visible. Chaque texte passe par `tt()`.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import DatumFeld from "../../../components/DatumFeld.jsx";   // 01.10 : plus un seul champ de date nu (banc agenten-datumfeld)
import { dateLabel, revDate } from "../../../lib/dates.js";
import { prepFile, getFile, downloadDataUrl } from "../../../lib/files.js";
import { schreibFehlerText } from "../../../lib/storage.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { dokumentAblage, DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { LNW_TYPEN } from "../../../lib/lnwVordruck.js";
import { lnPostfachRepository, LN_POSTFACH_QK } from "../postfachRepository.js";
import {
  postfachLesen, fuerBaustelle, nachZeitraum, filtern,
  attentenAusPlan, deckung, kwSchliessbar, kwVonIso,
  ACHSEN, ACHSE_TAG, ACHSE_WOCHE, NICHT_GEMESSEN,
  LN_TRAEGER, KONTROLLE_OFFEN, KONTROLLE_ANGENOMMEN, KONTROLLE_KORREKTUR,
  AKTION, ERWARTUNG_STAND,
} from "../postfach.js";
import { kaestenAusWochen } from "../postfachAdapter.js";

const SICHT_ZUTUN = "zutun";
const SICHT_ZEITRAUM = "zeitraum";
const SICHT_DECKUNG = "deckung";
/** Les trois lectures, dans l'ordre où elles se présentent. La liste sert de
 *  GARDE à la lecture d'entrée : ce qui n'y est pas n'ouvre rien. */
const SICHTEN = Object.freeze([SICHT_ZUTUN, SICHT_ZEITRAUM, SICHT_DECKUNG]);

/** Le libellé d'une axe de tri. Les quatre mots de Wilfrid, dans son ordre. */
const ACHSE_LABEL = { tag: "Pro Tag", woche: "Pro Woche", monat: "Pro Monat", jahr: "Pro Jahr" };

/** Le libellé d'un groupe, tel qu'il se lit. La clé reste la clé (elle trie) ;
 *  ce qui s'affiche est lisible, et ne se traduit pas mot à mot — « 2026-KW39 »
 *  porte déjà « KW », un sigle que la maison ne traduit pas. */
function gruppenLabel(achse, schluessel) {
  if (achse === ACHSE_TAG) {
    const d = revDate(schluessel);
    return d ? dateLabel(d) : schluessel;
  }
  return schluessel;
}

/** La pastille d'une situation. Le statut vit DANS sa pastille, jamais dans
 *  la couleur d'un bouton voisin (le faux vert du pictogramme, 12.09). */
function LageChip({ teil }) {
  const rot = ["nicht_zugeordnet", "anr_abweichung", "neu_pruefen", "abgelehnt"];
  const amber = ["zeitraum_unklar", "zeitraum_aus_plan", "modell_unbekannt", "pflicht_offen",
    "zone_offen", "kontrolle_offen", "korrektur_angefordert"];
  const gruen = ["angenommen", "digital_unterschrieben", "papier_erhalten"];
  const cls = rot.includes(teil.code) ? "red"
    : amber.includes(teil.code) ? "amber"
      : gruen.includes(teil.code) ? "green" : "slate";
  return <span className={"wchip " + cls}>{tt(teil.text)}</span>;
}

export default function LnPostfach({
  // `data` porte les semaines ; sans lui, les Kästen du plan ne sont pas lus,
  // et le Postfach le DIT plutôt que de montrer des chantiers sans nom.
  data = null,
  // `null` = le flux classique n'a pas été lu. `{}` = lu, aucune entrée.
  lnState = null,
  // Les Schichten du radar, `{ sid, baustelleKey, baustelle, datum,
  // bestaetigt, storniert }`. `null` tant que personne ne les a lues.
  schichten = null,
  drole = "", akteur = "", schreibRechte = null,
  // Monté DANS le Baustellen-Postfach : la lecture est restreinte au
  // chantier, et la Zuordnung est préremplie par lui.
  baustelleKey = "", eingebettet = false,
  // LA LECTURE PAR LAQUELLE L'ÉCRAN S'OUVRE, ET SON AXE. « À traiter » ouvre
  // en premier pour le manager, « mais "Par période" reste accessible
  // directement » (concept §3) : un appelant peut donc désigner la lecture et
  // l'axe d'entrée, et c'est aussi ce qui rend ces trois lectures mesurables
  // hors d'un navigateur. UN MOT INCONNU NE VIDE PAS L'ÉCRAN : il retombe sur
  // le défaut, parce qu'une faute d'appel ne doit pas se lire comme une panne.
  sichtAnfang = "", achseAnfang = "",
  toast,
}) {
  const qc = useQueryClient();
  const darfOrdnen = darfSchreiben("dateien", drole, schreibRechte);

  const dokQ = useQuery({ queryKey: DOKUMENTE_QK, queryFn: () => dokumentAblage.liste() });
  const kwQ = useQuery({ queryKey: LN_POSTFACH_QK, queryFn: () => lnPostfachRepository.list() });
  const frisch = () => {
    try { qc.invalidateQueries({ queryKey: DOKUMENTE_QK }); } catch { /* hors React */ }
    try { qc.invalidateQueries({ queryKey: LN_POSTFACH_QK }); } catch { /* hors React */ }
  };

  const [sicht, setSicht] = useState(
    SICHTEN.includes(sichtAnfang) ? sichtAnfang : SICHT_ZUTUN);
  const [achse, setAchse] = useState(
    ACHSEN.includes(achseAnfang) ? achseAnfang : ACHSE_WOCHE);
  const [suche, setSuche] = useState("");
  const [fModell, setFModell] = useState("");
  const [fTraeger, setFTraeger] = useState("");
  const [fKontrolle, setFKontrolle] = useState("");
  // 01.10.2026 . décision 21-57 n°29 . LA FILE DES NON ATTRIBUÉS EXISTAIT SANS
  // PORTE. « Un scan qu on rattacherait d office à la Baustelle la plus
  // probable serait une attribution inventée » : le dossier porte donc déjà
  // `nicht_zugeordnet`, et `filtern` sait déjà lire `nurNichtZugeordnet`
  // (modules/ln/postfach.js). Personne ne l appelait. La règle était juste et
  // rien ne la déclenchait, pour la troisième fois de la journée.
  const [nurOffen, setNurOffen] = useState(false);
  const [von, setVon] = useState("");
  const [bis, setBis] = useState("");
  // LA SÉLECTION VIT ICI, avec les filtres : ouvrir un dossier puis revenir
  // retrouve la période et les filtres, sur téléphone comme sur ordinateur
  // (§3, « sur mobile, le détail s'ouvre en conservant la période »).
  const [gewaehlt, setGewaehlt] = useState("");
  const [fehler, setFehler] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [zuordnenFuer, setZuordnenFuer] = useState("");
  const [zuBaustelle, setZuBaustelle] = useState("");
  const [zuVon, setZuVon] = useState("");
  const [zuBis, setZuBis] = useState("");
  const [zuModell, setZuModell] = useState("");
  const [zuGrund, setZuGrund] = useState("");
  const [neuOffen, setNeuOffen] = useState(false);
  const [neuHerkunft, setNeuHerkunft] = useState("");
  const [vorschau, setVorschau] = useState(null);

  const kaesten = useMemo(
    () => kaestenAusWochen(data && Array.isArray(data.weeks) ? data.weeks : null),
    [data]);

  const lesungAlle = useMemo(() => postfachLesen({
    // `undefined` = la requête n'a pas répondu : la lecture reste non mesurée.
    dokumente: dokQ.data === undefined ? null : (dokQ.data || []),
    klassisch: lnState,
    kaesten,
  }), [dokQ.data, lnState, kaesten]);

  const lesung = useMemo(
    () => (clean(baustelleKey) ? fuerBaustelle(lesungAlle, baustelleKey) : lesungAlle),
    [lesungAlle, baustelleKey]);

  const gefiltert = useMemo(() => filtern(lesung.dossiers, {
    suche, modell: fModell, traeger: fTraeger, kontrolle: fKontrolle, von, bis,
    nurNichtZugeordnet: nurOffen,
  }), [lesung, suche, fModell, fTraeger, fKontrolle, von, bis, nurOffen]);
  // Le COMPTE se lit sur la lecture entière, pas sur la liste filtrée : une
  // file dont le nombre change quand on l ouvre ne dit plus combien il en
  // reste. Il vaut `null` tant que rien n est lu, jamais zéro par défaut.
  const offeneZahl = useMemo(() => (Array.isArray(lesung && lesung.dossiers)
    ? lesung.dossiers.filter((d) => !d.baustelleKey || !d.zeitraumBestaetigt).length
    : null), [lesung]);

  const zuTun = useMemo(
    () => gefiltert.filter((d) => d.aktion.code !== AKTION.NICHTS),
    [gefiltert]);

  const tri = useMemo(() => nachZeitraum(gefiltert, achse), [gefiltert, achse]);

  const erwartungen = useMemo(() => attentenAusPlan(schichten), [schichten]);
  const deck = useMemo(() => deckung(erwartungen, gefiltert), [erwartungen, gefiltert]);
  const schliessbar = useMemo(() => kwSchliessbar(deck), [deck]);

  const dossierVon = (id) => lesung.dossiers.find((d) => d.id === id) || null;
  const offenesDossier = gewaehlt ? dossierVon(gewaehlt) : null;

  // L'APERÇU PDF À CÔTÉ, SUR ORDINATEUR (§3). La pièce vient du magasin
  // d'octets ; sans pièce, le volet dit qu'il n'y a rien à montrer, et il ne
  // laisse pas croire à un document qui n'existe pas.
  useEffect(() => {
    let lebendig = true;
    const d = offenesDossier;
    const id = d && d.ausgabe && d.ausgabe.dateiId ? d.ausgabe.dateiId
      : (d && d.nachweise.rueckgabe && d.nachweise.rueckgabe.dateiId ? d.nachweise.rueckgabe.dateiId
        : (d && d.dateien && d.dateien.length ? d.dateien[0].fileId : ""));
    // LA LECTURE EST TOUJOURS ASYNCHRONE, MÊME QUAND IL N'Y A RIEN À LIRE.
    // Poser `null` tout de suite depuis le corps de l'effet enchaînerait un
    // rendu de plus à chaque sélection ; la réponse arrive donc par le même
    // chemin que la pièce, et l'écran ne cascade pas.
    Promise.resolve(id ? getFile(id) : null)
      .then((f) => { if (lebendig) setVorschau(f && f.data ? f : null); })
      .catch(() => { if (lebendig) setVorschau(null); });
    return () => { lebendig = false; };
  }, [offenesDossier]);

  const melde = (r, gutText) => {
    if (r && r.refus) { setFehler(tt(r.refus.text)); return false; }
    setFehler("");
    if (toast && gutText) toast(tt(gutText));
    frisch();
    return true;
  };

  const mitPorte = async (fn, gutText) => {
    if (laeuft) return false;
    setLaeuft(true);
    try { return melde(await fn(), gutText); }
    catch (e) { setFehler(schreibFehlerText(e)); return false; }
    finally { setLaeuft(false); }
  };

  const zuordnenOeffnen = (d) => {
    setZuordnenFuer(d.id);
    // LE CHANTIER OUVERT PRÉREMPLIT, IL NE PROUVE PAS.
    setZuBaustelle(d.baustelleKey || clean(baustelleKey));
    setZuVon(d.zeitraum ? d.zeitraum.von : "");
    setZuBis(d.zeitraum ? d.zeitraum.bis : "");
    setZuModell(d.modell || "");
    setZuGrund("");
    setFehler("");
  };

  const zuordnenSenden = async (d) => {
    if (!d.dokumentId) {
      // Une entrée du flux classique n'a pas encore de document : elle en
      // reçoit un (Papier-LN) avant d'être rangée. Tant que cette passerelle
      // d'écriture n'existe pas, le geste se refuse en le disant plutôt que
      // de faire semblant.
      setFehler(tt("Dieser Eintrag stammt aus dem klassischen Ablauf — er bekommt zuerst einen Papier-Leistungsnachweis."));
      return;
    }
    const ok = await mitPorte(() => dokumentAblage.zuordnen(d.dokumentId, {
      baustelle: clean(zuBaustelle) || null,
      zeitraum: clean(zuVon) && clean(zuBis) ? { von: clean(zuVon), bis: clean(zuBis) } : null,
      kunde: kundeDesKastens(clean(zuBaustelle)),
      modell: clean(zuModell) || null,
      grund: clean(zuGrund), revision: d.revision, von: akteur,
      schirm: eingebettet ? "baustellen-postfach" : "ln-postfach",
    }), "Zuordnung gespeichert");
    if (ok) setZuordnenFuer("");
  };

  const kundeDesKastens = (key) => {
    const k = (kaesten || []).find((x) => x.key === key);
    return k && clean(k.kunde) ? clean(k.kunde) : null;
  };

  const papierAnlegen = async (datei) => {
    const ok = await mitPorte(() => dokumentAblage.papierLnAnlegen({
      datei, herkunft: clean(neuHerkunft), empfangAm: new Date().toISOString(),
      // AUCUN MODÈLE DEVINÉ, AUCUNE PÉRIODE DEVINÉE : le scan entre « nicht
      // zugeordnet », et la file le réclame.
      zuordnung: clean(baustelleKey) ? { baustelle: clean(baustelleKey) } : null,
      von: akteur,
    }), "Papier-Leistungsnachweis erfasst");
    if (ok) { setNeuOffen(false); setNeuHerkunft(""); }
  };

  const kwSchliessen = async () => {
    const kw = kwDerAnsicht();
    if (!kw) { setFehler(tt("Ohne Kalenderwoche wird nichts abgeschlossen.")); return; }
    await mitPorte(() => lnPostfachRepository.kwSchliessen({
      kw, offen: deck.gemessen ? deck.offen : null,
      ausnahmen: (deck.erwartungen || []).filter((e) => e.ausnahme).map((e) => e.ausnahme),
      von: akteur, grund: tt("Dokumentarischer Wochenabschluss"),
    }), "Woche dokumentarisch abgeschlossen");
  };

  /** La semaine que la vue « Deckung » regarde : celle de la borne `von`
   *  quand elle est posée. Sans borne, aucune semaine n'est désignée, et la
   *  clôture refuse plutôt que de fermer une semaine choisie au hasard. */
  const kwDerAnsicht = () => {
    const k = kwVonIso(clean(von));
    return k ? k.schluessel : "";
  };
  const kwStand = useMemo(() => {
    const k = kwDerAnsicht();
    if (!k || kwQ.data === undefined) return null;
    return (kwQ.data || []).find((a) => a && a.kw === k && !a.wiedereroeffnetAm) || null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kwQ.data, von]);

  // ------------------------------------------------------------
  //  LA BARRE DES COMPTES. Quatre nombres CÔTE À CÔTE, jamais additionnés.
  // ------------------------------------------------------------
  const z = lesung.zaehler;
  const zahlenBlock = () => (
    <div className="lnp-zahlen" data-anker="ln-postfach.zahlen">
      <span className="lnp-zahl"><b>{z.gemessen ? z.gesamt : "—"}</b>{tt("Leistungsnachweise")}</span>
      <span className="lnp-zahl"><b>{z.gemessen ? z.unterschrieben : "—"}</b>{tt("unterschrieben")}</span>
      <span className="lnp-zahl"><b>{z.gemessen ? z.papier : "—"}</b>{tt("auf Papier erhalten")}</span>
      <span className="lnp-zahl"><b>{z.gemessen ? z.angenommen : "—"}</b>{tt("angenommen")}</span>
      <span className="lnp-zahl"><b>{z.gemessen ? z.nichtZugeordnet : "—"}</b>{tt("nicht zugeordnet")}</span>
      <span className="lnp-hinweis">
        {tt("Unterschrieben, erhalten und angenommen überschneiden sich — sie werden nicht addiert.")}
      </span>
    </div>);

  // ------------------------------------------------------------
  //  UNE LIGNE DU POSTFACH.
  // ------------------------------------------------------------
  const Zeile = (d, marke) => {
    const offen = zuordnenFuer === d.id;
    return (
      <div className={"lnp-zeile" + (gewaehlt === d.id ? " lnp-zeile-an" : "")}
        key={d.id} data-anker="ln-postfach.zeile">
        <div className="lnp-kopf">
          <button type="button" className="linkbtn lnp-titel" data-anker="ln-postfach.waehlen"
            onClick={() => setGewaehlt(gewaehlt === d.id ? "" : d.id)}>
            {clean(d.baustelle) || tt("Ohne Baustelle")}
            {d.anr ? <span className="mono"> · {d.anr}</span> : null}
          </button>
          <span className="fns">{clean(d.kunde) || tt("Kunde unbekannt")}</span>
          <span className="grow" />
          <span className="mono lnp-nr">
            {d.nummer ? d.nummer : tt("ohne Nummer")}
            {d.version ? ` · v${d.version}` : ""}
          </span>
        </div>
        <div className="lnp-meta">
          <span className="wchip slate">
            {d.zeitraum
              ? `${dateLabel(revDate(d.zeitraum.von))} – ${dateLabel(revDate(d.zeitraum.bis))}`
              : tt("Leistungszeitraum ungeklärt")}
          </span>
          <span className="wchip slate">{d.modellBekannt ? d.modell : tt("Vorlage unbekannt")}</span>
          <span className="wchip slate">{d.traeger ? tt(traegerWort(d.traeger)) : tt(NICHT_GEMESSEN)}</span>
          <span className="wchip slate">{tt(d.herkunft === "klassisch" ? "Klassischer Ablauf" : "Dokument")}</span>
          {marke && marke.marke ? <span className="wchip amber">{tt(marke.marke)}</span> : null}
          {marke && marke.bis ? <span className="wchip slate">{tt("bis")} {marke.bis}</span> : null}
        </div>
        <div className="lnp-lage" data-anker="ln-postfach.lage">
          {d.lageTeile.map((t, i) => <LageChip key={d.id + "-l" + i} teil={t} />)}
        </div>
        <div className="lnp-naechste">
          <span className="fns">{tt("Nächste Handlung")}: {d.aktion.text ? tt(d.aktion.text) : tt("nichts offen")}</span>
          <span className="fns">
            {tt("Zuständig")}: {d.verantwortlich ? d.verantwortlich : tt("nicht benannt")}
          </span>
        </div>
        <div className="lnp-akt">
          <button type="button" className="btn-ghost" data-anker="ln-postfach.oeffnen"
            disabled={!d.dokumentId}
            title={d.dokumentId ? tt("Den Leistungsnachweis öffnen")
              : tt("Dieser Eintrag stammt aus dem klassischen Ablauf — es gibt noch kein Dokument zu öffnen.")}
            onClick={() => d.dokumentId && phaseCOeffnen({
              schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: d.dokumentId })}>
            📄 {tt("Öffnen")}
          </button>
          <button type="button" className="btn-ghost" data-anker="ln-postfach.zuordnen"
            disabled={!darfOrdnen || laeuft}
            title={darfOrdnen ? tt("Baustelle und Leistungszeitraum bestätigen")
              : tt("Ordnen darf nur, wer die Dokumente dieses Postfachs schreiben darf.")}
            onClick={() => (offen ? setZuordnenFuer("") : zuordnenOeffnen(d))}>
            🗂 {tt("Zuordnen")}
          </button>
          <button type="button" className="btn-ghost" data-anker="ln-postfach.freigeben"
            disabled={!darfOrdnen || laeuft || !!d.freigabe || d.herkunft === "klassisch"}
            title={!darfOrdnen ? tt("Ordnen darf nur, wer die Dokumente dieses Postfachs schreiben darf.")
              : d.herkunft === "klassisch" ? tt("Ein Eintrag aus dem klassischen Ablauf wird hier nicht freigegeben.")
                : d.freigabe ? tt("Diese Fassung ist bereits zur Unterschrift freigegeben.")
                  : tt("Die Fassung ist geprüft und darf zur Unterschrift hinausgehen.")}
            onClick={() => d.dokumentId && mitPorte(
              () => dokumentAblage.freigeben(d.dokumentId, { von: akteur }), "Bereit zur Unterschrift")}>
            ✅ {tt("Bereit zur Unterschrift")}
          </button>
          <button type="button" className="btn-ghost" data-anker="ln-postfach.annehmen"
            disabled={!darfOrdnen || laeuft || !d.dokumentId
              || (!d.nachweise.papier && !d.nachweise.digital)
              || d.kontrolle.stand === KONTROLLE_ANGENOMMEN}
            title={!darfOrdnen ? tt("Ordnen darf nur, wer die Dokumente dieses Postfachs schreiben darf.")
              : !d.dokumentId ? tt("Dieser Eintrag stammt aus dem klassischen Ablauf — er bekommt zuerst einen Papier-Leistungsnachweis.")
                : d.kontrolle.stand === KONTROLLE_ANGENOMMEN ? tt("Diese Fassung ist bereits angenommen — eine erneute Annahme schreibt nichts.")
                  : (!d.nachweise.papier && !d.nachweise.digital) ? tt("Zu dieser Fassung liegt noch nichts vor, was geprüft werden könnte.")
                    : tt("Die geprüfte Fassung und ihre Nachweise annehmen.")}
            onClick={() => d.dokumentId && mitPorte(
              () => dokumentAblage.akzeptieren(d.dokumentId, { von: akteur }), "Leistungsnachweis angenommen")}>
            ✔ {tt("Annehmen")}
          </button>
          <button type="button" className="btn-ghost" data-anker="ln-postfach.korrektur"
            disabled={!darfOrdnen || laeuft || !d.dokumentId}
            title={!darfOrdnen ? tt("Ordnen darf nur, wer die Dokumente dieses Postfachs schreiben darf.")
              : !d.dokumentId ? tt("Dieser Eintrag stammt aus dem klassischen Ablauf — er bekommt zuerst einen Papier-Leistungsnachweis.")
                : tt("Den fehlenden Punkt benennen und die Korrektur anfordern.")}
            onClick={() => d.dokumentId && mitPorte(() => dokumentAblage.korrekturAnfordern(d.dokumentId, {
              von: akteur, grund: korrekturGrund(d) }), "Korrektur angefordert")}>
            ✎ {tt("Korrektur anfordern")}
          </button>
        </div>

        {offen && (
          <div className="lnp-form" data-anker="ln-postfach.zuordnen-form">
            <p className="lnp-hinweis">
              {tt("Der geöffnete Kontext füllt den Vorschlag aus; er beweist nicht, dass der Nachweis dazu gehört.")}
            </p>
            <div className="lnp-felder">
              <label className="lnp-feld">
                <span className="lnp-label">{tt("Baustelle")}</span>
                <select className="inp" value={zuBaustelle} data-anker="ln-postfach.zu-baustelle"
                  onChange={(e) => setZuBaustelle(e.target.value)}>
                  <option value="">{kaesten === null
                    ? tt("Plan nicht gelesen — keine Baustelle zur Auswahl")
                    : tt("— Baustelle wählen —")}</option>
                  {(kaesten || []).map((k) => (
                    <option key={k.key} value={k.key}>
                      {clean(k.titel) || k.key}{k.anr ? ` · ${k.anr}` : ""}
                    </option>))}
                </select>
              </label>
              <label className="lnp-feld">
                <span className="lnp-label">{tt("Leistungszeitraum von")}</span>
                <DatumFeld className="inp" value={zuVon} data-anker="ln-postfach.zu-von"
                  onChange={(e) => setZuVon(e.target.value)} />
              </label>
              <label className="lnp-feld">
                <span className="lnp-label">{tt("bis")}</span>
                <DatumFeld className="inp" value={zuBis} data-anker="ln-postfach.zu-bis"
                  onChange={(e) => setZuBis(e.target.value)} />
              </label>
              <label className="lnp-feld">
                <span className="lnp-label">{tt("Vorlage")}</span>
                <select className="inp" value={zuModell} data-anker="ln-postfach.zu-modell"
                  onChange={(e) => setZuModell(e.target.value)}>
                  <option value="">{tt("Vorlage unbekannt")}</option>
                  {LNW_TYPEN.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </label>
              <label className="lnp-feld lnp-breit">
                <span className="lnp-label">{tt("Grund")}</span>
                <input className="inp" type="text" value={zuGrund} data-anker="ln-postfach.zu-grund"
                  onChange={(e) => setZuGrund(e.target.value)} />
              </label>
            </div>
            <div className="lnp-akt">
              <button type="button" className="btn-dark" data-anker="ln-postfach.zu-speichern"
                disabled={laeuft || (!clean(zuBaustelle) && !(clean(zuVon) && clean(zuBis)))}
                title={(!clean(zuBaustelle) && !(clean(zuVon) && clean(zuBis)))
                  ? tt("Ohne Baustelle und ohne Leistungszeitraum wird nichts zugeordnet.")
                  : tt("Die Zuordnung bestätigen — beide Postfächer lesen danach dieselbe Ablage.")}
                onClick={() => zuordnenSenden(d)}>
                {tt("Zuordnung bestätigen")}
              </button>
              <button type="button" className="btn-ghost" data-anker="ln-postfach.zu-abbrechen"
                onClick={() => setZuordnenFuer("")}>{tt("Abbrechen")}</button>
            </div>
          </div>)}
      </div>);
  };

  const korrekturGrund = (d) => {
    const zone = d.lageTeile.find((t) => t.code === "zone_offen");
    if (zone && zone.zonen && zone.zonen.length) {
      return `${tt("Es fehlt die Unterschrift")}: ${zone.zonen.join(", ")}`;
    }
    if (d.offenePflicht.length) {
      return `${tt("Pflichtangaben fehlen")}: ${d.offenePflicht.join(", ")}`;
    }
    return tt("Der Manager hat einen Mangel festgestellt.");
  };

  // ------------------------------------------------------------
  //  LE RENDU.
  // ------------------------------------------------------------
  return (
    <section className={"lnp" + (eingebettet ? " lnp-klein" : "")}
      aria-label={tt("Leistungsnachweis-Postfach")} data-anker="ln-postfach">

      <div className="lnp-sichten seg2 wrap" role="tablist" data-anker="ln-postfach.sichten">
        <button type="button" role="tab" aria-selected={sicht === SICHT_ZUTUN}
          className={sicht === SICHT_ZUTUN ? "on" : ""} data-anker="ln-postfach.sicht-zutun"
          onClick={() => setSicht(SICHT_ZUTUN)}>{tt("Zu tun")}</button>
        <button type="button" role="tab" aria-selected={sicht === SICHT_ZEITRAUM}
          className={sicht === SICHT_ZEITRAUM ? "on" : ""} data-anker="ln-postfach.sicht-zeitraum"
          onClick={() => setSicht(SICHT_ZEITRAUM)}>{tt("Nach Zeitraum")}</button>
        <button type="button" role="tab" aria-selected={sicht === SICHT_DECKUNG}
          className={sicht === SICHT_DECKUNG ? "on" : ""} data-anker="ln-postfach.sicht-deckung"
          onClick={() => setSicht(SICHT_DECKUNG)}>{tt("Deckung")}</button>
      </div>

      {/* LES SOURCES, EN TOUTES LETTRES. Une lecture partielle dit sa limite ;
          elle ne présente pas son total comme complet (§6). */}
      {(!lesung.gemessen || kaesten === null) && (
        <p className="lnp-warn" role="status" data-anker="ln-postfach.quellen">
          {tt("Diese Lesung ist unvollständig")}:
          {lesung.quellen.dokumente !== "gelesen" ? ` ${tt("Dokumente")} — ${tt(NICHT_GEMESSEN)}.` : ""}
          {lesung.quellen.klassisch !== "gelesen" ? ` ${tt("Klassischer Ablauf")} — ${tt(NICHT_GEMESSEN)}.` : ""}
          {kaesten === null ? ` ${tt("Plan")} — ${tt(NICHT_GEMESSEN)}.` : ""}
        </p>)}

      {zahlenBlock()}

      <div className="lnp-filter" data-anker="ln-postfach.filter">
        <input className="inp" type="search" value={suche} data-anker="ln-postfach.suche"
          placeholder={tt("Baustelle, A-Nr., Kunde oder LN-Nummer")}
          aria-label={tt("Suchen")} onChange={(e) => setSuche(e.target.value)} />
        <select className="inp" value={fModell} aria-label={tt("Vorlage")}
          data-anker="ln-postfach.filter-modell" onChange={(e) => setFModell(e.target.value)}>
          <option value="">{tt("Alle Vorlagen")}</option>
          {LNW_TYPEN.map((m) => <option key={m} value={m}>{m}</option>)}
          <option value="unbekannt">{tt("Vorlage unbekannt")}</option>
        </select>
        <select className="inp" value={fTraeger} aria-label={tt("Träger")}
          data-anker="ln-postfach.filter-traeger" onChange={(e) => setFTraeger(e.target.value)}>
          <option value="">{tt("Digital und Papier")}</option>
          {LN_TRAEGER.map((t) => <option key={t} value={t}>{tt(traegerWort(t))}</option>)}
        </select>
        <select className="inp" value={fKontrolle} aria-label={tt("Prüfung durch den Manager")}
          data-anker="ln-postfach.filter-kontrolle" onChange={(e) => setFKontrolle(e.target.value)}>
          <option value="">{tt("Jede Prüfung")}</option>
          <option value={KONTROLLE_OFFEN}>{tt("Prüfung durch den Manager steht aus")}</option>
          <option value={KONTROLLE_KORREKTUR}>{tt("Korrektur angefordert")}</option>
          <option value={KONTROLLE_ANGENOMMEN}>{tt("Angenommen")}</option>
        </select>
        <label className="lnp-nur" data-anker="ln-postfach.filter-nicht-zugeordnet">
          <input type="checkbox" checked={nurOffen} onChange={(e) => setNurOffen(e.target.checked)}
            aria-label={tt("Nur nicht zugeordnete")} />
          <span>{tt("Nur nicht zugeordnete")}{offeneZahl == null ? "" : ` (${offeneZahl})`}</span>
        </label>
        <DatumFeld className="inp" value={von} aria-label={tt("Zeitraum von")}
          data-anker="ln-postfach.filter-von" onChange={(e) => setVon(e.target.value)} />
        <DatumFeld className="inp" value={bis} aria-label={tt("Zeitraum bis")}
          data-anker="ln-postfach.filter-bis" onChange={(e) => setBis(e.target.value)} />
      </div>

      {fehler && <div className="lnp-refus" role="alert" data-anker="ln-postfach.refus">{fehler}</div>}

      {/* Le dépôt d'un scan qui n'a pas encore de document. */}
      <div className="lnp-akt" data-anker="ln-postfach.neu">
        <button type="button" className="btn-ghost" data-anker="ln-postfach.papier-anlegen"
          disabled={!darfOrdnen || laeuft}
          title={darfOrdnen
            ? tt("Einen gescannten Leistungsnachweis erfassen, der noch kein Dokument hat.")
            : tt("Einen Papier-Leistungsnachweis legt nur an, wer die Dokumente dieses Postfachs schreiben darf.")}
          onClick={() => setNeuOffen(!neuOffen)}>
          ＋ {tt("Papier-Leistungsnachweis erfassen")}
        </button>
      </div>
      {neuOffen && darfOrdnen && (
        <div className="lnp-form" data-anker="ln-postfach.papier-form">
          <p className="lnp-hinweis">
            {tt("Weder Nummer noch Zeitraum noch Unterschrift werden erfunden: ohne Zuordnung bleibt der Scan „nicht zugeordnet“.")}
          </p>
          <div className="lnp-felder">
            <label className="lnp-feld lnp-breit">
              <span className="lnp-label">{tt("Herkunft")}</span>
              <input className="inp" type="text" value={neuHerkunft} data-anker="ln-postfach.papier-herkunft"
                onChange={(e) => setNeuHerkunft(e.target.value)} />
            </label>
            <label className="lnp-feld lnp-breit">
              <span className="lnp-label">{tt("Datei")}</span>
              <input className="inp" type="file" accept="application/pdf,image/*"
                data-anker="ln-postfach.papier-datei" disabled={laeuft}
                onChange={async (e) => {
                  const f = e.target.files && e.target.files[0];
                  if (!f) return;
                  try { await papierAnlegen(await prepFile(f)); }
                  catch (err) { setFehler(schreibFehlerText(err)); }
                  finally { e.target.value = ""; }
                }} />
            </label>
          </div>
        </div>)}

      {/* ---------------- ZU TUN ---------------- */}
      {sicht === SICHT_ZUTUN && (
        <div className="lnp-liste" data-anker="ln-postfach.zutun">
          {!lesung.gemessen && !gefiltert.length
            ? <div className="empty">{tt(NICHT_GEMESSEN)}
              <span className="empty-grund">{tt("Eine Quelle dieses Postfachs hat nicht geantwortet — es wird keine Null geschrieben.")}</span>
            </div>
            : zuTun.length
              ? zuTun.map((d) => Zeile(d, null))
              : <div className="empty">{tt("Nichts zu tun in diesem Bereich.")}
                <span className="empty-grund">{tt("Jeder Leistungsnachweis dieser Auswahl hat seine nächste Handlung hinter sich.")}</span>
              </div>}
        </div>)}

      {/* ---------------- NACH ZEITRAUM ---------------- */}
      {sicht === SICHT_ZEITRAUM && (
        <>
          <div className="lnp-achsen seg2 wrap" data-anker="ln-postfach.achsen">
            {ACHSEN.map((a) => (
              <button type="button" key={a} className={achse === a ? "on" : ""}
                data-anker={"ln-postfach.achse-" + a} aria-pressed={achse === a}
                onClick={() => setAchse(a)}>{tt(ACHSE_LABEL[a])}</button>))}
          </div>
          <div className="lnp-liste" data-anker="ln-postfach.zeitraum">
            {!tri.gruppen.length && !tri.ohneZeitraum.length
              ? <div className="empty">
                {lesung.gemessen ? tt("Kein Leistungsnachweis in diesem Bereich.") : tt(NICHT_GEMESSEN)}
                <span className="empty-grund">
                  {lesung.gemessen
                    ? tt("Die Lesung ist gelungen und hat nichts gefunden.")
                    : tt("Eine Quelle dieses Postfachs hat nicht geantwortet — es wird keine Null geschrieben.")}
                </span>
              </div>
              : null}
            {tri.gruppen.map((g) => (
              <div className="lnp-gruppe" key={g.schluessel} data-anker="ln-postfach.gruppe">
                <div className="lnp-g-kopf">
                  <h5>{gruppenLabel(g.achse, g.schluessel)}</h5>
                  <span className="wchip slate">{g.zaehler.gesamt} {tt("Leistungsnachweise")}</span>
                  <span className="wchip slate">{g.zaehler.unterschrieben} {tt("unterschrieben")}</span>
                  <span className="wchip slate">{g.zaehler.papier} {tt("auf Papier erhalten")}</span>
                  <span className="wchip slate">{g.zaehler.angenommen} {tt("angenommen")}</span>
                  {g.zaehler.nichtZugeordnet > 0 &&
                    <span className="wchip amber">{g.zaehler.nichtZugeordnet} {tt("nicht zugeordnet")}</span>}
                </div>
                {g.eintraege.map((e) => Zeile(e.dossier, e))}
              </div>))}
            {tri.ohneZeitraum.length > 0 && (
              <div className="lnp-gruppe" data-anker="ln-postfach.ohne-zeitraum">
                <div className="lnp-g-kopf">
                  <h5>{tt("Ohne Zeitraum und ohne Empfangsdatum")}</h5>
                  <span className="wchip red">{tri.ohneZeitraum.length}</span>
                </div>
                {tri.ohneZeitraum.map((d) => Zeile(d, null))}
              </div>)}
          </div>
        </>)}

      {/* ---------------- DECKUNG (lecture seule) ---------------- */}
      {sicht === SICHT_DECKUNG && (
        <div className="lnp-liste" data-anker="ln-postfach.deckung">
          <p className="lnp-hinweis">
            {tt("Diese Lesung vergleicht bestätigte Leistungen mit den Leistungsnachweisen, die sie decken. Eine Erwartung ist nie ein Dokument.")}
          </p>
          {!deck.gemessen
            ? <div className="empty">{tt(NICHT_GEMESSEN)}
              <span className="empty-grund">{tt("Die Schichten des Radars sind nicht gelesen — es wird keine Null geschrieben.")}</span>
            </div>
            : <>
              <div className="lnp-zahlen">
                <span className="lnp-zahl"><b>{deck.gedeckt}</b>{tt("gedeckt und angenommen")}</span>
                <span className="lnp-zahl"><b>{deck.offen}</b>{tt("noch offen")}</span>
                <span className="lnp-zahl" data-anker="ln-postfach.deckung-quote">
                  <b>{tt(NICHT_GEMESSEN)}</b>{tt("Deckungsgrad")}
                </span>
                <span className="lnp-hinweis">
                  {tt("Die Einheit des Leistungsnachweises je Kunde und Vorlage ist noch nicht festgelegt — ein Prozentsatz wäre hier eine Erfindung.")}
                </span>
              </div>
              {deck.ueberschneidungen.length > 0 && (
                <div className="lnp-refus" role="alert" data-anker="ln-postfach.ueberschneidung">
                  {tt("Zwei Leistungsnachweise beanspruchen dieselbe Leistung")}: {deck.ueberschneidungen.length}
                </div>)}
              <div className="lnp-erwartungen">
                {deck.erwartungen.map((e) => (
                  <div className="lnp-erwartung" key={e.sid} data-anker="ln-postfach.erwartung">
                    <span className="mono">{e.datum}</span>
                    <span className="fns">{clean(e.baustelle) || e.baustelleKey || tt("Ohne Baustelle")}</span>
                    <span className="wchip slate">{e.einheit}</span>
                    <span className={"wchip " + standFarbe(e.stand)}>{tt(STAND_WORT[e.stand])}</span>
                    {e.ausnahme ? <span className="wchip amber">{tt("Ausnahme")}: {e.ausnahme.grund}</span> : null}
                    <span className="fns">{e.deckende.length
                      ? `${tt("gedeckt durch")} ${e.deckende.length}`
                      : tt("kein Leistungsnachweis")}</span>
                  </div>))}
              </div>
              <div className="lnp-akt">
                <button type="button" className="btn-dark" data-anker="ln-postfach.kw-schliessen"
                  disabled={!darfOrdnen || laeuft || !schliessbar.moeglich || !kwDerAnsicht() || !!kwStand}
                  title={!darfOrdnen ? tt("Ordnen darf nur, wer die Dokumente dieses Postfachs schreiben darf.")
                    : !kwDerAnsicht() ? tt("Ohne Kalenderwoche wird nichts abgeschlossen.")
                      : kwStand ? tt("Diese Woche ist bereits abgeschlossen — der Abschluss wird nicht zweimal geschrieben.")
                        : !schliessbar.moeglich ? tt("Diese Woche lässt sich nicht abschließen: es bleiben Erwartungen offen, die keine genannte Ausnahme deckt.")
                          : tt("Die Woche dokumentarisch abschließen — das ist weder eine Freigabe zur Rechnung noch ein Monatsabschluss.")}
                  onClick={kwSchliessen}>
                  🔒 {tt("Woche dokumentarisch abschließen")}
                  {kwDerAnsicht() ? ` · ${kwDerAnsicht()}` : ""}
                </button>
              </div>
            </>}
        </div>)}

      {/* L'APERÇU À CÔTÉ, SUR ORDINATEUR. Sous 900 px, il passe sous la liste ;
          sous 390 px, tout est en une colonne. */}
      {offenesDossier && (
        <aside className="lnp-vorschau" data-anker="ln-postfach.vorschau"
          aria-label={tt("Vorschau")}>
          <div className="lnp-v-kopf">
            <b>{clean(offenesDossier.baustelle) || tt("Ohne Baustelle")}</b>
            <button type="button" className="btn-ghost" data-anker="ln-postfach.vorschau-schliessen"
              onClick={() => setGewaehlt("")}>{tt("Schließen")}</button>
          </div>
          {vorschau && vorschau.data
            ? <>
              <object className="lnp-v-pdf" data={vorschau.data} type={vorschau.type || "application/pdf"}
                aria-label={tt("Vorschau")}>
                <p className="lnp-hinweis">{tt("Die Vorschau lässt sich hier nicht anzeigen.")}</p>
              </object>
              <button type="button" className="btn-ghost" data-anker="ln-postfach.vorschau-laden"
                onClick={() => downloadDataUrl(vorschau.name || "Leistungsnachweis", vorschau.data)}>
                ⬇ {tt("Herunterladen")}
              </button>
            </>
            : <p className="lnp-hinweis">
              {tt("Zu dieser Fassung ist keine Datei hinterlegt — es gibt nichts anzuzeigen.")}
            </p>}
        </aside>)}
    </section>);
}

/** Le mot du support. Séparé du modèle (§4) : un InfraGO scanné est
 *  « modèle InfraGO, support papier ». */
function traegerWort(t) {
  return t === "digital" ? "Digital" : t === "papier" ? "Papier" : "Digital und Papier";
}

const STAND_WORT = {
  [ERWARTUNG_STAND.ZU_BESTAETIGEN]: "Zu bestätigen",
  [ERWARTUNG_STAND.LN_FEHLT]: "Leistungsnachweis fehlt",
  [ERWARTUNG_STAND.IN_VORBEREITUNG]: "In Vorbereitung",
  [ERWARTUNG_STAND.RUECKLAUF_ERWARTET]: "Rücklauf erwartet",
  [ERWARTUNG_STAND.PRUEFUNG_ERWARTET]: "Prüfung erwartet",
  [ERWARTUNG_STAND.GEDECKT]: "Gedeckt und angenommen",
  [ERWARTUNG_STAND.AUSNAHME]: "Ausnahme",
};

function standFarbe(stand) {
  if (stand === ERWARTUNG_STAND.GEDECKT) return "green";
  if (stand === ERWARTUNG_STAND.LN_FEHLT) return "red";
  if (stand === ERWARTUNG_STAND.AUSNAHME) return "slate";
  return "amber";
}
