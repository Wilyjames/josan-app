// ============================================================
//  LE LECTEUR DE BERICHT — un seul, monté dans les DEUX écrans
//  (mission D3, update 6 ; clause 219 du Wortlaut).
//
//  CE QUI ÉTAIT MESURÉ, ET QUI TOMBE AUJOURD'HUI. Le « lecteur » d'un
//  rapport était `frage({ titel, text, details, okLabel })` — la BOÎTE DE
//  CONFIRMATION de la maison, celle qui demande « voulez-vous vraiment
//  effacer ». Elle n'a ni pièce jointe, ni historique, ni largeur de
//  lecture, ni chemin de retour : on lisait une Lage de semaine dans le
//  paragraphe d'une alerte. Et elle était écrite DEUX fois, une par écran,
//  avec deux `lesenText` et deux `kopf` déjà divergents d'un commentaire —
//  la divergence que `klickbar` et `BerichtChips` existent pour empêcher.
//  Une boîte de confirmation transformée en lecteur permanent n'est pas un
//  lecteur : c'est une question à qui on a retiré sa question.
//
//  CE QUE CE PANNEAU MONTRE, ET QUI NE TENAIT PAS DANS UNE BOÎTE :
//   · le TEXTE ENTIER, en paragraphes, jamais tronqué (`berichtAbsaetze`) ;
//   · d'OÙ il parle — auteur, date, Abteilung, Baustelle, Schicht (`sid`),
//     les deux champs que D3 ajoute au rapport ;
//   · ses PIÈCES, avec aperçu sécurisé et téléchargement par `DateiLink` —
//     le binaire n'est jamais rendu ici, il est chargé à la demande ;
//   · le COMPLÉMENT DATÉ après dépôt : une pièce qui arrive le mardi entre
//     dans le rapport, signée et horodatée, sans toucher aux autres ;
//   · DEUX HISTOIRES, côte à côte : qui a LU, et qui a TRAVAILLÉ. Lire n'est
//     pas traiter, et c'est la phrase que cet écran doit rendre évidente ;
//   · la TÂCHE LIÉE (F6) — créée depuis le rapport, ou rattachée à une tâche
//     existante, et dans les deux cas SANS recopier le texte.
//
//  IL NE JUGE RIEN, ET IL N'INVENTE RIEN. Les droits, les formats, les deux
//  histoires et la charge utile de la tâche viennent de `logic.js` : l'écran
//  les APPELLE, il ne les recopie pas — sinon il divergerait de la porte, ce
//  que l'audit du 17.09 a déjà coûté une fois à « Alle Aufgaben ». Une pièce
//  refusée dit POURQUOI (règle du 09.08) avec la phrase exacte que la porte
//  rendrait. `aufgaben === null` veut dire « la lecture a été refusée » :
//  l'écran l'écrit, il ne montre pas « aucune tâche » (n°450, `null` n'est
//  pas `[]`). Une histoire que le magasin n'a jamais tenue se dit « nicht
//  gemessen », jamais une liste vide.
//
//  LE BROUILLON NE SE PERD PAS. Les pièces choisies restent choisies tant
//  qu'elles ne sont pas envoyées ou explicitement retirées — un refus, une
//  erreur de réseau ou un repli de section ne les emporte pas.
//
//  LE RENDU (clause 228, section 4C). Les jetons de P0 et rien d'autre.
//  Sur ordinateur : un panneau LARGE et REDIMENSIONNABLE (poignée à la
//  souris ET aux flèches, largeur gardée sur l'appareil), une colonne de
//  texte bornée à la mesure de lecture. Sous 430 px : une colonne, en-tête
//  collant, commandes au pouce en bas, cibles de 44 px, zones sûres, aucun
//  défilement horizontal — la largeur utile, sans zoom. Les styles vivent
//  dans le bloc `== ANKER-D3-BERICHTLESER ==` de `src/styles.js`.
//
//  LES ANCRES. Chaque zone et chaque geste porte son `data-anker`, pour que
//  le registre des pages (F7) puisse les citer sans deviner une position.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import DatumFeld from "../../../components/DatumFeld.jsx";   // GF-19 · K23.9 : le champ de date de la maison, le même que les deux écrans d'assignation
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
// BUGS-947 S139-5 — l'heure de Berlin, nommee. Voir `zeitText` plus bas.
import { berlinZeit } from "../../../lib/dates.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import DateiLink from "../../kraftstoff/components/DateiLink.jsx";
import BerichtChips from "./BerichtChips.jsx";
import {
  BERICHT_STATUS, berichtStatus, berichtStatusRoh, berichtStatusMeta,
  berichtPeriode, berichtGelesenText, berichtAnlagen, anlageGroesse,
  anlageEntfernenRefus, istArchiviert,
  // 29.09.2026 (D3) — tout ce que ce panneau montre se décide dans la
  // logique : l'écran ne fait que le porter.
  berichtOrt, berichtAbsaetze, berichtKennzahlen,
  istBerichtGelesen, istBerichtBearbeitet,
  berichtLeseHistorie, berichtBearbeitungsHistorie,
  BERICHT_ANLAGE_MAX, anlageFehler, darfAnlageNachreichen,
  berichtAufgabeVorlage, berichtAufgabeVerweis,
  // La largeur du panneau vit sur l'appareil, et sa mémoire est une fonction
  // PURE : un banc doit pouvoir la jouer sans rendre un seul pixel.
  LESER_BREITE_MIN, LESER_BREITE_MAX, leserBreiteKlemmen,
  leserBreiteLesen, leserBreiteSchreiben, kennzahlWert,
} from "../logic.js"; import { kennzahlWort } from "../kennzahlWorte.js";

const rolleName = (r) => tt(DROLE_LABEL[r] || r || "");
// ------------------------------------------------------------
//  BUGS-947 S139-5 — L'HISTOIRE D'UN BERICHT SE LISAIT EN UTC.
//
//  Les horodatages de la maison naissent de `new Date().toISOString()` : ils
//  portent le « Z » et sont donc en UTC. Cette fonction les TRANCHAIT —
//  `s.slice(11, 16)` — et affichait l'heure UTC telle quelle, avec le jour
//  UTC. Mesure du rapport : `zeitText('2026-09-29T23:30:00.000Z')` rendait
//  « 29.09.2026, 23:30 » quand l'heure de Berlin est « 30.09.2026, 01:30 » :
//  une heure de decalage en hiver, deux en ete, et UN JOUR d'ecart pour tout
//  ce qui s'est passe entre 22:00 et minuit UTC. Chaque ligne de Verlauf et
//  chaque piece nachgereichte etait fausse.
//
//  La maison a deja la porte : `berlinZeit` (lib/dates.js), qui NOMME
//  Europe/Berlin et rend exactement le format promis ci-dessous — Intl,
//  jamais un decalage ecrit a la main, parce que l'heure d'ete se deplace.
//  Un JOUR NU (« 2026-09-29 », dix caracteres) garde sa lecture par tranche :
//  il ne porte pas d'heure, il n'y a pas de fuseau a appliquer, et le relire
//  comme un instant le ferait glisser d'un jour dans l'autre sens.
// ------------------------------------------------------------
/** Un horodatage lisible A BERLIN — « 29.09.2026, 14:05 ». Rien quand il
 *  manque : on n'invente pas une date, et un tiret muet ne dit pas qu'elle
 *  manque. */
function zeitText(ts) {
  const s = String(ts || "");
  const iso = s.slice(0, 10);
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return "";
  if (s.length < 16) return `${d}.${m}.${y}`;
  const berlin = berlinZeit(s);
  // `berlinZeit` rend « — » sur un instant illisible : on ne montre pas ce
  // tiret ici, on retombe sur le jour ecrit, qui est vrai.
  return berlin && berlin !== "—" ? berlin : `${d}.${m}.${y}`;
}
/** Qui a fait le geste — son NOM, sinon son PROFIL, sinon rien (n°159 : le
 *  rôle ne prend jamais la place du nom, et l'inconnu ne prend le nom de
 *  personne). */
const werText = (e) => clean(e.wer) || (e.rolle ? rolleName(e.rolle) : "");

/** Une liste d'histoire — datée, signée, et qui DIT ce qu'elle ignore. */
function Historie({ titel, daten, anker, leerText, zeile }) {
  return (
    <section className="blr-hist" data-anker={anker}>
      <h4 className="blr-etikett">{titel}</h4>
      {!daten.vollstaendig && (
        <p className="blr-luecke" data-anker={anker + "-luecke"}>
          ⚠ {tt("Frühere Einträge wurden nicht aufgezeichnet.")} — {tt("nicht gemessen")}
        </p>
      )}
      {daten.eintraege.length === 0
        ? <p className="blr-leer fns">{leerText}</p>
        : (
          <ol className="blr-hist-l">
            {daten.eintraege.map((e, i) => (
              <li key={e.ts + ":" + i}>
                <span className="blr-hist-z">{zeitText(e.ts)}</span>
                <span className="blr-hist-w">{werText(e) || tt("nicht angegeben")}</span>
                {zeile ? zeile(e) : null}
              </li>
            ))}
          </ol>
        )}
    </section>
  );
}

export default function BerichtLeser({
  bericht = null,
  akteur = "",
  drole = "",
  schreibRechte = null,
  // `null` = la lecture des tâches a été refusée ; `[]` = il n'y en a aucune.
  aufgaben = null,
  onSchliessen = null,
  onStatus = null,
  onAnlageNachreichen = null,
  onAnlageEntfernen = null,
  onAufgabeNeu = null,
  onAufgabeVerweis = null,
  onFehler = null,
}) {
  const [breite, setBreite] = useState(leserBreiteLesen);
  // LE BROUILLON. Les pièces choisies survivent à un refus, à une erreur de
  // réseau et à un repli de section : elles ne partent qu'envoyées, ou
  // retirées à la main.
  const [entwurf, setEntwurf] = useState([]);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState("");
  const [zielAufgabe, setZielAufgabe] = useState(""); const [aufgabeFrist, setAufgabeFrist] = useState("");   // GF-19 · K23.9 : la Frist de la tâche née de ce rapport — SAISIE, jamais déduite : la tâche va à l'Abteilung qui a remonté le rapport, donc à un autre service
  const zieh = useRef(null);
  // Le champ de fichier caché, que le bouton de la maison ouvre (Wortlaut 270 ②).
  const dateiRef = useRef(null); const aufgabeLauf = useRef(false);   // 11.11.2026 (mod-koordination 04) : garde d'occupation de « Als Aufgabe übernehmen »

  const b = bericht;
  const absaetze = useMemo(() => berichtAbsaetze(b), [b]);
  const kennzahlen = useMemo(() => berichtKennzahlen(b), [b]);
  const anlagen = useMemo(() => berichtAnlagen(b).filter((a) => !a.archiviert), [b]);
  const lese = useMemo(() => berichtLeseHistorie(b), [b]);
  const bearb = useMemo(() => berichtBearbeitungsHistorie(b), [b]);
  const ort = useMemo(() => berichtOrt(b), [b]);

  // ------------------------------------------------------------
  //  LA POIGNÉE DE LARGEUR — à la souris ET au clavier. Une poignée qui
  //  n'existe que pour la souris n'existe pas pour qui navigue au clavier.
  // ------------------------------------------------------------
  const zeigerAb = useCallback((e) => {
    zieh.current = { x: e.clientX, start: breite };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sans capture, le glissé reste correct */ }
  }, [breite]);
  const zeigerZu = useCallback(() => {
    if (zieh.current) leserBreiteSchreiben(breite);
    zieh.current = null;
  }, [breite]);
  const zeigerBewegt = useCallback((e) => {
    if (!zieh.current) return;
    setBreite(leserBreiteKlemmen(zieh.current.start + (e.clientX - zieh.current.x)));
  }, []);
  const tasteBreite = useCallback((e) => {
    const schritt = e.key === "ArrowLeft" ? -40 : e.key === "ArrowRight" ? 40 : 0;
    if (!schritt) return;
    e.preventDefault();
    setBreite((w) => { const n = leserBreiteKlemmen(w + schritt); leserBreiteSchreiben(n); return n; });
  }, []);
  useEffect(() => () => { zieh.current = null; }, []);

  if (!b || !b.id) {
    return (
      <section className="blr card" data-anker="bericht-leser" aria-label={tt("Bericht lesen")}>
        <div className="empty" data-anker="bericht-leser-leer">
          <span className="empty-ic" aria-hidden="true">📄</span>
          {tt("Kein Bericht gewählt.")}
        </div>
      </section>
    );
  }

  const periode = berichtPeriode(b);
  const status = berichtStatus(b);
  const roh = berichtStatusRoh(b);
  const archiviert = istArchiviert(b);
  const gelesen = istBerichtGelesen(b);
  const bearbeitet = istBerichtBearbeitet(b);
  const darfNachreichen = darfAnlageNachreichen(b, akteur, drole, schreibRechte);
  // 12.10.2026 (M6, bl-r2) : le motif voyage avec le droit. Le bouton ne
  // disparaît plus quand il est refusé — il reste et il DIT pourquoi, comme
  // ses deux voisins (« Als Aufgabe übernehmen », « Verknüpfen »).
  const entfernenRefus = anlageEntfernenRefus(b, akteur, drole);
  const darfEntfernen = !entfernenRefus;
  const vorlage = berichtAufgabeVorlage(b, aufgaben, { frist: aufgabeFrist });   // GF-19 · K23.9

  /** Le motif EXACT du refus de complément — jamais un bouton muet. */
  const nachreichGrund = () => {
    if (!onAnlageNachreichen) return tt("Diese Rolle darf hier keinen Anhang nachreichen.");
    if (archiviert) return tt("Archivierte Berichte nehmen keinen Anhang mehr an.");
    if (!darfNachreichen) return tt("Diese Rolle darf hier keinen Anhang nachreichen.");
    return "";
  };
  const nachreichGesperrt = !!nachreichGrund();

  const melde = (txt) => { setFehler(txt); if (onFehler && txt) onFehler(txt); };

  // ------------------------------------------------------------
  //  LE CHOIX D'UNE PIÈCE. Le TYPE et le NOM se jugent AVANT de lire le
  //  fichier (`anlageFehler` sans taille : une taille qu'on n'a pas encore
  //  ne se juge pas) ; la TAILLE se juge sur ce qui sera VRAIMENT rangé,
  //  après compression. Chaque refus porte sa phrase, sur SA ligne.
  // ------------------------------------------------------------
  const waehlen = (liste) => {
    const dateien = Array.from(liste || []);
    if (!dateien.length) return;
    setFehler("");
    setEntwurf((alt) => [
      ...alt,
      ...dateien
        .filter((d) => !alt.some((x) => x.datei.name === d.name && x.datei.size === d.size))
        .map((d) => ({ schluessel: `${d.name}:${d.size}:${d.lastModified || 0}`,
          datei: d, grund: anlageFehler({ name: d.name, type: d.type }) })),
    ]);
  };
  const verwerfen = (schluessel) =>
    setEntwurf((alt) => alt.filter((x) => x.schluessel !== schluessel));

  const senden = async () => {
    const grund = nachreichGrund();
    if (grund) { melde(grund); return; }
    const gut = entwurf.filter((x) => !x.grund);
    if (!gut.length) { melde(tt("Datei wählen")); return; }
    setLaedt(true);
    const geblieben = entwurf.filter((x) => x.grund);
    // ------------------------------------------------------------
    //  BUGS-947 S139-7 — UN ENVOI INTERROMPU ATTACHAIT DEUX FOIS.
    //
    //  « LE BROUILLON RESTE » (ci-dessous) est la bonne regle : un reseau qui
    //  tombe ne doit pas faire recommencer le choix des fichiers. Mais le
    //  catch gardait le brouillon ENTIER, y compris les pieces DEJA
    //  enregistrees et DEJA attachees au Bericht avant la panne. La boucle
    //  attache une piece par tour : sur trois fichiers, si le troisieme
    //  echoue, les deux premiers sont au Bericht ET toujours au brouillon.
    //  Un second clic sur « Senden » les attachait une SECONDE fois — le
    //  Bericht portait deux fois la meme photo, sous deux `dateiId`
    //  differents, donc sans aucun moyen de les reconnaitre comme doublons.
    //
    //  On retient donc ce qui est PASSE, et le catch le retire du brouillon :
    //  ce qui reste a l'ecran est exactement ce qui reste a faire.
    // ------------------------------------------------------------
    const fertig = [];
    try {
      for (const x of gut) {
        const bereit = await prepFile(x.datei, 1600);
        // La taille RANGÉE, pas celle du disque : `prepFile` compresse les
        // images. Juger avant compression refuserait une photo qui passe.
        const groesse = Math.round((bereit.data || "").length * 0.75);
        const nein = anlageFehler({ name: bereit.name, type: bereit.type, size: groesse });
        if (nein) { geblieben.push({ ...x, grund: nein }); continue; }
        const dateiId = `br-${b.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        await saveFile(dateiId, bereit);
        await onAnlageNachreichen(b, { dateiId, dateiName: bereit.name, typ: bereit.type, groesse });
        fertig.push(x.schluessel);
      }
      // Les pièces REFUSÉES restent, chacune avec SA phrase sur SA ligne :
      // un bandeau unique dirait « une erreur » sans dire laquelle.
      setEntwurf(geblieben);
      melde("");
    } catch (e) {
      // LE BROUILLON RESTE — moins ce qui est DEJA parti (BUGS-947 S139-7).
      // Une porte qui refuse ou un réseau qui tombe ne doivent pas faire
      // recommencer le choix des fichiers ; ils ne doivent pas non plus
      // faire attacher deux fois ceux qui sont passés.
      setEntwurf((alt) => alt.filter((x) => !fertig.includes(x.schluessel)));
      melde(tt(e && e.message ? e.message : "Datei ist leer"));
    } finally { setLaedt(false); }
  };

  const setzeStatus = async (s) => {
    if (!onStatus) return;
    try { await onStatus(b, s); melde(""); }
    catch (e) { melde(tt(e && e.message ? e.message : "Keine Berechtigung")); }
  };

  /** Le motif EXACT du refus d'une commande — un bouton grisé sans `title`
   *  est un refus qui ne dit pas pourquoi (règle du 09.08). */
  const statusGrund = () => {
    if (!onStatus) return tt("Keine Berechtigung");
    if (archiviert) return tt("Ein archivierter Bericht wird nicht mehr bearbeitet.");
    return "";
  };

  const aufgabeNeu = async () => {
    if (!onAufgabeNeu || !vorlage || aufgabeLauf.current) return;
    // R3.3 — le lecteur qui pose la tâche en est le demandeur : sans lui,
    // la Rückmeldung « erledigt » ne remonterait à personne.
    const auftrag = clean(drole) && !vorlage.zugewiesenVon
      ? { ...vorlage, zugewiesenVon: clean(drole) } : vorlage;
    try { aufgabeLauf.current = true; await onAufgabeNeu(auftrag); setAufgabeFrist(""); melde(""); }   /* GF-19 · K23.9 : la date posée repart à vide */
    catch (e) { melde(tt(e && e.message ? e.message : "Keine Berechtigung")); } finally { aufgabeLauf.current = false; }
  };
  const aufgabeHaengen = async () => {
    if (!onAufgabeVerweis || !zielAufgabe) return;
    // La TÂCHE entière, pour que `berichtAufgabeVerweis` refuse une tâche sans titre ni porteur ;
    // le renvoi ne nomme que l'id et le lien (L2-1, rev-koordination 1111 : la porte conserve le reste).
    const ziel = (aufgaben || []).find((t) => t && t.id === zielAufgabe);
    const verweis = berichtAufgabeVerweis(b, ziel);
    if (!verweis) return;
    try { await onAufgabeVerweis(verweis); setZielAufgabe(""); melde(""); }
    catch (e) { melde(tt(e && e.message ? e.message : "Keine Berechtigung")); }
  };

  const verknuepft = aufgaben === null
    ? null
    : aufgaben.filter((t) => t && t.refTabelle === "berichte" && t.refId === b.id);
  const anhaengbar = aufgaben === null
    ? []
    : aufgaben.filter((t) => t && t.id && !(t.refTabelle === "berichte" && t.refId === b.id));

  return (
    <section
      className="blr card hoch"
      data-anker="bericht-leser"
      aria-label={tt("Bericht lesen")}
      style={{ "--blr-breite": breite + "px" }}
      onPointerMove={zeigerBewegt}
      onPointerUp={zeigerZu}
    >
      <header className="schirm-kopf blr-kopf" data-anker="bericht-leser-kopf">
        <div className="blr-kopf-t">
          <h3 className="blr-titel">{clean(b.titel) || tt("Bericht")}</h3>
          <div className="blr-kopf-c">
            <BerichtChips b={b} />
            {/* UN STATUT SE LIT DANS SA PASTILLE (charte 4B.6), et LU N'EST
                PAS TRAITÉ : deux pastilles, deux faits. */}
            <span className={"wchip " + (gelesen ? "slate" : "blue")} data-anker="bericht-leser-gelesen">
              {gelesen ? tt("Gelesen") : tt("Noch nicht gelesen.")}
            </span>
            <span className={"wchip " + (bearbeitet ? "green" : "amber")} data-anker="bericht-leser-bearbeitet">
              {bearbeitet ? tt(berichtStatusMeta(roh).label) : tt("Noch nicht bearbeitet.")}
            </span>
          </div>
        </div>
        <div className="blr-kopf-akt">
          {onSchliessen && (
            <button type="button" className="btn-ghost sm blr-zu"
              data-anker="bericht-leser-schliessen" onClick={onSchliessen}>
              ← {tt("Zurück zur Liste")}
            </button>
          )}
        </div>
      </header>

      <dl className="blr-fakten" data-anker="bericht-leser-fakten">
        <div><dt>{tt("Autor")}</dt>
          <dd>{clean(b.autor) || rolleName(b.abteilung) || tt("nicht angegeben")}</dd></div>
        <div><dt>{tt("Abteilung")}</dt><dd>{rolleName(b.abteilung) || tt("nicht angegeben")}</dd></div>
        <div><dt>{tt("Zeitraum")}</dt><dd>{periode.zeitraum}</dd></div>
        {/* LES DEUX CHAMPS NEUFS. Absents, ils le DISENT : un rapport qui ne
            nomme pas son chantier n'est pas un rapport sans chantier. */}
        <div><dt>{tt("Baustelle")}</dt>
          <dd data-anker="bericht-leser-baustelle">
            {(ort && ort.baustelle) || tt("nicht angegeben")}</dd></div>
        <div><dt>{tt("Schicht")}</dt>
          <dd data-anker="bericht-leser-schicht">
            {(ort && ort.sid) || tt("nicht angegeben")}</dd></div>
      </dl>

      {/* LE TEXTE ENTIER, en paragraphes, jamais tronqué. */}
      <div className="blr-text schirm-lese" data-anker="bericht-leser-text">
        {absaetze.length
          ? absaetze.map((p, i) => <p key={i} className="blr-p">{p}</p>)
          : <p className="blr-p fns">{tt("Dieser Bericht hat keinen Text — nur Kennzahlen.")}</p>}
      </div>

      {kennzahlen.length > 0 && (
        <section className="blr-kz" data-anker="bericht-leser-kennzahlen">
          <h4 className="blr-etikett">{tt("Kennzahlen")}</h4>
          <dl className="blr-kz-l">
            {kennzahlen.map((k) => (
              <div key={k.schluessel}>
                <dt>{tt(kennzahlWort(k.schluessel, bericht.abteilung))}</dt>
                <dd className="num">{kennzahlWert(k.schluessel, k.wert)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* ------------------------------------------------------------
          LES PIÈCES. Chargées À LA DEMANDE par `DateiLink` (aperçu sécurisé
          pour une image ou un PDF, téléchargement sinon) : ouvrir un rapport
          ne tire jamais les binaires de toutes ses pièces.
          ------------------------------------------------------------ */}
      <section className="blr-anl" data-anker="bericht-leser-anlagen">
        <h4 className="blr-etikett">{tt("Anhänge")}</h4>
        {!anlagen.length
          ? <p className="blr-leer fns">{tt("Kein Anhang.")}</p>
          : (
            <ul className="blr-anl-l">
              {anlagen.map((a) => (
                <li key={a.id} data-anker="bericht-leser-anlage" data-anlage-id={a.dateiId}>
                  <DateiLink dateiId={a.dateiId} name={a.dateiName} />
                  {anlageGroesse(a.groesse) ? <span className="blr-anl-g">{anlageGroesse(a.groesse)}</span> : null}
                  {a.nachgereicht && (
                    <span className="wchip slate" data-anker="bericht-leser-anlage-nachgereicht">
                      {tt("nachgereicht")}{a.ts ? " · " + zeitText(a.ts) : ""}
                    </span>
                  )}
                  {/* LE RETRAIT REFUSÉ RESTE ET DIT POURQUOI (M6, bl-r2).
                      Sans `onAnlageEntfernen`, ce lecteur n'est pas câblé au
                      geste : il n'y a pas de bouton à griser, il n'y a pas de
                      geste — c'est la seule absence qui se justifie. */}
                  {onAnlageEntfernen && (
                    <button type="button" className="btn-ghost sm"
                      data-anker="bericht-leser-anlage-entfernen" data-anlage-id={a.dateiId}
                      disabled={!darfEntfernen} title={entfernenRefus ? tt(entfernenRefus) : ""}
                      onClick={() => onAnlageEntfernen(b, a)}>
                      {tt("Anhang entfernen")}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

        {/* LE COMPLÉMENT DATÉ APRÈS DÉPÔT. Le bouton ne disparaît pas quand
            il est refusé : il DIT pourquoi (règle du 09.08). */}
        {/* 30.09.2026 · Wortlaut 270 ② — LE CHAMP DE FICHIER EST CELUI DE LA
            MAISON. Le champ natif (« Dateien auswählen · Keine ausgewählt »,
            dans la langue du NAVIGATEUR et non dans celle de l'app) était le
            seul de ce lecteur sans l'habillage de la maison (revue premium du
            30.09). Le geste devient un bouton, comme la pièce de retour de
            DokumentAnsicht : il se vise au clavier, il porte le refus et son
            motif, et les fichiers choisis se lisent juste dessous, dans le
            brouillon, chacun avec son nom. Le champ reste, caché : c'est lui
            qui reçoit les fichiers, et il se ferme avec le bouton. */}
        <div className="field blr-neu" data-anker="bericht-leser-anlage-neu">
          <label className="lbl" htmlFor="blr-datei">{tt("Anhang nachreichen")}</label>
          <button type="button" className="btn-ghost blr-datei-knopf"
            data-anker="bericht-leser-anlage-waehlen"
            disabled={nachreichGesperrt || laedt}
            title={nachreichGesperrt ? nachreichGrund() : (laedt ? tt("Anhang wird hochgeladen …") : "")}
            onClick={() => dateiRef.current && dateiRef.current.click()}>
            📎 {tt("Dateien wählen")}
          </button>
          <input ref={dateiRef} id="blr-datei" type="file" multiple className="blr-datei-in"
            disabled={nachreichGesperrt || laedt}
            title={nachreichGesperrt ? nachreichGrund() : ""}
            onChange={(e) => { waehlen(e.target.files); e.target.value = ""; }} />
          {/* Le PLAFOND se dit AVANT le refus : le nombre voyage à côté de la
              clé, sinon les cinq langues n'auraient rien de stable à traduire. */}
          <p className="blr-hinweis fns">
            {tt("Höchstgröße je Datei")} : {anlageGroesse(BERICHT_ANLAGE_MAX)}
          </p>
          {entwurf.length > 0 && (
            <ul className="blr-entwurf" data-anker="bericht-leser-anlage-entwurf">
              {entwurf.map((x) => (
                <li key={x.schluessel} className={x.grund ? "blr-nein" : ""}>
                  <span className="blr-entwurf-n">📎 {x.datei.name}</span>
                  {x.grund ? <span className="blr-grund">{tt(x.grund)}</span> : null}
                  <button type="button" className="btn-ghost sm"
                    data-anker="bericht-leser-anlage-verwerfen"
                    onClick={() => verwerfen(x.schluessel)}>{tt("Verwerfen")}</button>
                </li>
              ))}
            </ul>
          )}
          <div className="blr-neu-akt">
            <button type="button" className="btn-prim sm"
              data-anker="bericht-leser-anlage-senden"
              disabled={nachreichGesperrt || laedt || !entwurf.some((x) => !x.grund)}
              title={nachreichGesperrt ? nachreichGrund()
                : (!entwurf.some((x) => !x.grund) ? tt("Datei wählen") : "")}
              onClick={senden}>
              {laedt ? tt("Anhang wird hochgeladen …") : tt("Senden")}
            </button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------
          LA TÂCHE LIÉE (F6). Le texte NE SE RECOPIE PAS : la tâche renvoie
          au rapport, et c'est le rapport qui fait foi.
          ------------------------------------------------------------ */}
      <section className="blr-aufg" data-anker="bericht-leser-aufgabe">
        <h4 className="blr-etikett">{tt("Verknüpfte Aufgaben")}</h4>
        <p className="blr-hinweis fns">{tt("Der Text bleibt beim Bericht — die Aufgabe verweist darauf.")}</p>
        {verknuepft === null
          ? <p className="blr-leer fns" data-anker="bericht-leser-aufgabe-unbekannt">
              {tt("Die Aufgaben konnten nicht gelesen werden.")}</p>
          : verknuepft.length === 0
            ? <p className="blr-leer fns">{tt("Noch keine verknüpfte Aufgabe.")}</p>
            : (
              <ul className="blr-aufg-l">
                {verknuepft.map((t) => (
                  <li key={t.id} data-anker="bericht-leser-aufgabe-zeile">{clean(t.titel) || tt("Aufgabe")}</li>
                ))}
              </ul>
            )}
        <div className="blr-aufg-akt">
          <button type="button" className="btn-ghost sm"
            data-anker="bericht-leser-aufgabe-neu"
            disabled={!onAufgabeNeu || !vorlage}
            title={!onAufgabeNeu || !vorlage ? tt("Keine Berechtigung") : ""}
            onClick={aufgabeNeu}>{tt("Als Aufgabe übernehmen")}</button>
          {/* GF-19 · K23.9 : le Termin est ICI, à côté du geste qu'il conditionne, et le bouton reste cliquable — c'est la porte qui refuse, avec son mot, plutôt qu'un bouton gris sans raison. Interrupteur AUS koordination:frist_pflicht_auftrag : sous AUS le champ reste facultatif. */}<label className="lbl blr-aufg-wahl" data-anker="bericht-leser-aufgabe-frist">{tt("Termin der Aufgabe (Pflicht)")}<DatumFeld className="inp w-datum" value={aufgabeFrist} disabled={!onAufgabeNeu || !vorlage} title={!onAufgabeNeu || !vorlage ? tt("Keine Berechtigung") : ""} onChange={(e) => setAufgabeFrist(e.target.value)} /></label><label className="lbl blr-aufg-wahl">
            {tt("An bestehende Aufgabe hängen")}
            <JosanWahl className="inp" data-anker="bericht-leser-aufgabe-wahl"
              value={zielAufgabe} disabled={!onAufgabeVerweis || !anhaengbar.length}
              title={!onAufgabeVerweis ? tt("Keine Berechtigung")
                : (!anhaengbar.length ? tt("Keine Aufgabe, an die dieser Bericht gehängt werden könnte.") : "")}
              onChange={(e) => setZielAufgabe(e.target.value)}>
              <option value="">{tt("Aufgabe")}</option>
              {anhaengbar.map((t) => (
                <option key={t.id} value={t.id}>{clean(t.titel) || t.id}</option>
              ))}
            </JosanWahl>
          </label>
          <button type="button" className="btn-ghost sm"
            data-anker="bericht-leser-aufgabe-verweis"
            disabled={!onAufgabeVerweis || !zielAufgabe}
            title={!onAufgabeVerweis ? tt("Keine Berechtigung") : (!zielAufgabe ? tt("Aufgabe") : "")}
            onClick={aufgabeHaengen}>{tt("Verknüpfen")}</button>
        </div>
      </section>

      {/* LES DEUX HISTOIRES — lire n'est pas traiter. */}
      <Historie
        titel={tt("Leseverlauf")} anker="bericht-leser-lesehistorie" daten={lese}
        leerText={tt("Noch hat niemand diesen Bericht geöffnet.")} />
      <Historie
        titel={tt("Bearbeitungsverlauf")} anker="bericht-leser-bearbeitung" daten={bearb}
        leerText={tt("Noch nicht bearbeitet.")}
        zeile={(e) => (
          <span className="blr-hist-s">
            {tt(berichtStatusMeta(e.von || "neu").label)} → {tt(berichtStatusMeta(e.nach || "neu").label)}
          </span>
        )} />
      {berichtGelesenText(b, tt, rolleName)
        ? <p className="blr-akkusativ fns" data-anker="bericht-leser-accuse">
            👁 {berichtGelesenText(b, tt, rolleName)}</p>
        : null}

      {fehler ? <div className="blr-fehler" role="alert" data-anker="bericht-leser-fehler">{fehler}</div> : null}

      {/* LES COMMANDES DE TRAITEMENT. L'état courant n'est pas proposé (Q20) ;
          « neu » non plus : on ne remet pas du courrier dans sa pile. */}
      <div className="aktionen-unten blr-befehle" data-anker="bericht-leser-befehle">
        {BERICHT_STATUS.filter((s) => s !== "neu" && s !== roh).map((s) => (
          <button key={s} type="button" className="btn-ghost sm"
            data-anker={"bericht-leser-status-" + s}
            disabled={!!statusGrund()}
            title={statusGrund()}
            onClick={() => setzeStatus(s)}>
            {berichtStatusMeta(s).ic} {tt(berichtStatusMeta(s).label)}
          </button>
        ))}
        <span className="grow" />
        <span className="wchip slate" data-anker="bericht-leser-status">{tt(berichtStatusMeta(status).label)}</span>
      </div>

      {/* LA POIGNÉE DE LARGEUR — à la souris et aux flèches. */}
      <div
        className="blr-griff no-print"
        data-anker="bericht-leser-breite"
        role="separator"
        aria-orientation="vertical"
        aria-label={tt("Breite anpassen")}
        aria-valuenow={breite}
        aria-valuemin={LESER_BREITE_MIN}
        aria-valuemax={LESER_BREITE_MAX}
        tabIndex={0}
        onPointerDown={zeigerAb}
        onKeyDown={tasteBreite}
      />
    </section>
  );
}
