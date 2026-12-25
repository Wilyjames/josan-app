// ============================================================
//  LeitstandBelege — transactions & Tankbelege du gestionnaire :
//  file par statut (freigegeben → Beleg fehlt · beleg erhalten →
//  Prüfung · abgeschlossen), badge « Beleg fehlt seit X Tagen »
//  + relance (notification, SANS blocage), Prüfung montant MA vs
//  OCR côte à côte (écart surligné — le gestionnaire tranche),
//  saldi des MA + Freischaltung Aufrechnung, chat par transaction.
// ============================================================
import KopfWocheZeile from "./KopfWocheZeile.jsx"; import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer } from "../../zwillingFolgen/folge.js";   // A4 25.12 : die Folge vor jeder Geste
import { Fragment, useEffect, useState } from "react"; import { kfWort } from "../kfWort.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js"; import Hinweis from "../../../components/Hinweis.jsx"; /* MOBIL-B (30.11.2026) · P2-5 : le `title` au tap et au focus */ import { schalterAn } from "../../../data/backendFlag.js";   // BA-05 : kraftstoff:konto_verwaist_1119 (AUS)
import { euro, tsLabel } from "../../../lib/format.js"; import { zeitraumText } from "../fehlendeBelege1223.js";
import { datumDe, nachPhasen, belegFehltSeitTagen, ocrAbweichung, ocrLuecken, saldenListe,
  echterVerbrauch, verbrauchAbweichung, doppelbelegSignale } from "../logic.js";
import { doppelSignal } from "../doppelbeleg.js"; import { erinnerungRufHalter } from "../erinnerungRuf.js";
import DateiLink from "./DateiLink.jsx";
// LOT 523 : la Schicht de la demande, lue sur son instantane.
import { belegSchichtAngabe } from "../belegSchicht.js";
import { darfSchreiben } from "../../../lib/roles.js";
// 04.09.2026 (ronde 7) — la forme commune des portes de retour du module.
import RevisionKnopf from "./RevisionKnopf.jsx";
// Le fil vit maintenant dans son propre fichier : le MITARBEITER le voit aussi
// (Wortlaut 25.07, 25). Un seul composant, donc un seul fil, dans les deux sens.
import TransaktionsChat from "./TransaktionsChat.jsx";
import { StellvertretendZeile, StellvertretendKontrolle } from "./BelegStellvertretend.jsx"; import { belegStellvertretendAn } from "../belegStellvertretend.js"; import { istAdmin } from "../../../lib/roles.js";   // M3 27.11 : kraftstoff:beleg_stellvertretend (AUS)
import ZahlFeld from "../../../components/ZahlFeld.jsx"; /* AUD-D10-301 (04.11.2026) */ 
import { BelegAblehnenKnopf, AblehnungHinweis, AblehnungVerlauf } from "./BelegAblehnen.jsx"; import { BelegTeilannahmeKnopf } from "./BelegTeilannahme.jsx";   // M3 28.11 : kraftstoff:beleg_ablehnen (AUS : aucun bouton ; la trace n'existe qu'après un refus)
import LexofficeStatus from "./LexofficeStatus.jsx"; import { lexofficeStatusAn, lexofficeName } from "../lexofficeStatus.js";   // M9 (01.12) lexoffice-tankbeleg : kraftstoff:lexoffice_status_1201 (AUS : rien de monté)
import { ZuschnittKnopf } from "./BelegZuschnitt.jsx"; import { belegZuschnittAn, pruefStandLesen, pruefStandMerken } from "../belegZuschnitt.js";   // M3 08.12 HOTFIX kraftstoff:beleg_zuschneiden_1208 (AUS : rien de monté)
import LexofficeAbgleich from "./LexofficeAbgleich.jsx"; import { lexofficeSchonDaAn, darfFreigeben } from "../lexofficeStatus.js";   // M3 08.12 kraftstoff:lexoffice_schon_da_1208 (AUS : rien de monté)
import LexofficeVerweis from "./LexofficeVerweis.jsx";   // M3 12.12 kraftstoff:lexoffice_tab_1212 : sous AN, le renvoi vers l'onglet Lexoffice (AUS : jamais monté)
import LexofficeSchluessel from "./LexofficeSchluessel.jsx"; import { lexofficeSchluesselAn } from "../lexofficeSchluessel.js";   // M9 (02.12) lexoffice-schluessel-app : lexoffice:schluessel_app_1202, GF / Admin (hier : rien de monté)
const BEWEGUNG_LABEL = {
  tankbeleg_differenz: "Tankbeleg-Differenz",
  aufrechnung: "Aufrechnung",
  lohnabzug: "Lohnabzug",
  // 04.09.2026 — la contre-écriture d'une retenue reprise. Sans son nom, la
  // ligne s'affichait en clé brute (`lohnabzug_storno`) sur le compte du
  // Mitarbeiter, dans les six langues à la fois.
  lohnabzug_storno: "Storno",
  // 17.09.2026 — le même oubli, sur l'autre écriture de dette du module :
  // `vorschussFehlend` et sa contre-écriture n'avaient pas de nom ici, et
  // la ligne du compte s'affichait en clé brute dans les six langues.
  storno_vorschuss: "Fehlendes Geld",
  storno_vorschuss_storno: "Storno fehlendes Geld",
  korrektur: "Korrektur",
  auszahlung: "Auszahlung",
};

// 17.09.2026 — L'HISTORIQUE DES RÉOUVERTURES NE VIVAIT QUE SOUS « ✓ geprüft ».
// Or rouvrir le contrôle fait justement quitter cette phase : entre la
// réouverture et la seconde décision, l'écran ne disait plus ni qui avait
// rouvert, ni pourquoi, ni quel montant avait été retenu — précisément ce
// dont a besoin celui qui doit trancher une deuxième fois.
function RevisionsVerlauf({ beleg }) {
  return (beleg.revisionen || []).map((r) => (
    <div key={r.id} className="hint">
      ↩ {tt("Prüfung wieder geöffnet")}
      {r.betragGeprueft != null ? ` · ${euro(r.betragGeprueft)}` : ""}
      {" — "}{r.grund}{r.akteur ? " · " + r.akteur : ""}
      {" "}<span className="fns">{tsLabel(r.ts)}</span>
    </div>));
}

// RELECTURE C (23.10) : EXTRAIT en feuille nommée, testable sans monter
// tout l'écran de Prüfung — avant, seule la collecte pure
// (doppelbelegSignale) était testée ; la puce, son ancre et le motif
// (title=, qui sortait en français brut hors tt()) pouvaient disparaître
// ou rester mal traduits sans qu'aucun banc ne le voie.
export function DoppelbelegChip({ doppelSig }) {
  if (!doppelSig) return null;
  return (
    <div className={"kf-chip " + (doppelSig.sicher ? "rot" : "amber")}
      data-anker="kraftstoff.doppelbeleg-signal" title={doppelSig.grund}>
      ⚠ {doppelSig.titel} — {doppelSig.text}
    </div>
  );
}

// ---------- Prüfung : saisie MA vs OCR côte à côte ----------
function BelegPruefung({ a, belegPruefen, belegAblehnen = null, belegTeilAnnehmen = null, toast, drole, schreibRechte, anfragen }) {
  // BUGS-947 S147-1 : les boutons de Prüfung ne regardaient que `busy`. Un
  // homme a qui la surcharge des Stammdaten venait de retirer le droit
  // « Kraftstoff » pouvait encore corriger des montants et porter des dettes
  // au compte d un salarie. Le droit se juge ici avec la surcharge, comme
  // `darfRevidieren` deux cents lignes plus bas, et il VOYAGE jusqu a la porte
  // (le magasin le juge aussi depuis S147-1).
  const darf = darfSchreiben("kraftstoff", drole, schreibRechte || null);
  const recht = { rolle: drole, schreibRechte: schreibRechte || null };
  const b = a.beleg;
  const abw = ocrAbweichung(b);
  // n°242 : ce que l'OCR n'a pas su trancher — lu ici, devant la décision.
  const luecken = ocrLuecken(b);
  // Ordre de Proprietaire, 23.10 (§0 bis point 7, A2) : « si un tankbeleg est
  // doppel ca doit signaler » — le plus sûr d'abord, celui que le
  // gestionnaire doit voir avant de trancher.
  const doppel = doppelbelegSignale(b, anfragen)[0] || null;
  const doppelSig = doppel ? doppelSignal(doppel, { tt }) : null;
  // M3 08.12 (2e passage) kraftstoff:beleg_zuschneiden_1208 — AN : ce que la Prüfung a déjà acquis (pièces vues, correction en
  // cours) est repris au remontage de la carte et gardé ; AUS : l'état neuf d'hier (`merken` faux, l'effet ne fait rien)
  const merken = belegZuschnittAn() && !!(b && b.id);
  const [korrektur, setKorrektur] = useState(() => (merken ? pruefStandLesen(b.id).korrektur : ""));
  const [korrOffen, setKorrOffen] = useState(() => (merken ? pruefStandLesen(b.id).korrOffen : false));
  const [busy, setBusy] = useState(false); const [geoeffnet, setGeoeffnet] = useState(() => new Set(merken ? pruefStandLesen(b.id).gesehen : [])); const belegDateien = a.beleg ? (a.beleg.dateien && a.beleg.dateien.length ? a.beleg.dateien : [a.beleg.dateiId].filter(Boolean)) : []; const dateiGeprueft = belegDateien.every((id) => geoeffnet.has(id));   // P063-F4 : comme l'Anfrage — on décide pièce ouverte (sans pièce : la puce « Kein Beleg-Foto » suffit)

  const pruefId = b && b.id;
  useEffect(() => { if (merken) pruefStandMerken(pruefId, { gesehen: [...geoeffnet], korrektur, korrOffen }); }, [merken, pruefId, geoeffnet, korrektur, korrOffen]);
  const pruefe = async (args, meldung) => {
    setBusy(true);
    try {
      const r = await belegPruefen({ belegId: b.id, ...args, ...recht });
      toast && toast(kfWort(`✓ ${meldung} — ${tt("geprüfter Betrag")} ${euro(r.betragFinal)}`
        + (r.korrektur ? ` · ${tt("Konto")} ${r.korrektur > 0 ? "+" : ""}${euro(r.korrektur)}` : "")));
    } catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
    setBusy(false);
  };

  return (
    /* 13.10.2026 · K16 (levier des ancres, paquet 3) — QUEL JUSTIFICATIF EST CETTE
       CARTE. Mesuré : « Eingabe behalten » porte la même ancre sur chaque carte de
       justificatif en phase « beleg_erhalten », et la simulation de la fenêtre en
       montre jusqu'à huit en même temps. L'identité est celle de la porte (belegId). */
    <div className="kf-pruef" data-anker="kraftstoff.beleg-pruefung" data-beleg={b && b.id}>
      <div className="kf-pruef-h">🔍 <b>{tt("Prüfung")}</b> — {tt("du entscheidest, welcher Betrag gilt")}</div>
      <div className={"kf-pruef-vs" + (abw && abw.weicht ? " weicht" : "")}>
        <div className="kf-pruef-box">
          <span className="kf-k">{tt("Eingabe Mitarbeiter")}</span>
          <b>{euro(b.belegBetrag)}</b>
        </div>
        <span className="kf-pruef-mitte">{abw && abw.weicht ? "≠" : "="}</span>
        <div className="kf-pruef-box ocr">
          <span className="kf-k">{tt("OCR gelesen")}</span>
          <b>{b.ocrBetrag != null ? euro(b.ocrBetrag) : "—"}</b>
        </div>
        {abw && abw.weicht &&
          <span className="kf-pruef-abw">⚠ {tt("Abweichung")} {euro(abw.differenz)}</span>}
      </div>
      {/* n°242 : le chiffre lu ne vaut que pour ce qui a PU être lu. Le
           Mitarbeiter en était averti ; celui qui DÉCIDE, non — juste à côté
           du bouton « OCR übernehmen » qui en fait le montant payé. On NOMME,
           on ne bloque pas : l'OCR est une aide, jamais un arbitre, et la
           saisie du Mitarbeiter fait foi. */}
      {luecken.dateien.length > 0 && (
        <span className="kf-ocr warn">
          ⚠️ {luecken.dateien.length} {tt(luecken.dateien.length === 1 ? "Datei ohne lesbaren Betrag" : "Dateien ohne lesbaren Betrag")} — {tt("Summe bitte selbst prüfen")}
          {": "}{luecken.dateien
            .map((d) => d.datei + (d.ticket ? "" : ` (${tt("nichts erkannt")})`)).join(" · ")}
        </span>)}
      {/* A2 : le constat avertit, il ne bloque jamais (`blockiert` toujours
          faux) — « ca doit signaler », pas refuser. */}
      <DoppelbelegChip doppelSig={doppelSig} />
      {/* CORRECTION 25.07 : le Mitarbeiter saisissait le TRAJET RÉEL et le
          COMPTEUR à chaque plein — et personne ne les relisait jamais. Deux
          gestes demandés pour rien. Ce sont pourtant les deux seules choses
          qui permettent de contrôler un plein : d'où il vient, et combien de
          kilomètres il a servi. */}
      {(b.trajektReal || b.kmStand != null || (b.baustellen || []).length > 0) &&
        <div className="fns" style={{ marginTop: 6, display: "flex", gap: 12, flexWrap: "wrap" }}>
          {b.trajektReal && <span title={tt("Vom Mitarbeiter angegebene tatsächliche Fahrt")}>
            🛣 {b.trajektReal}</span>}
          {b.kmStand != null && <span title={tt("Tachostand beim Tanken — Grundlage des tatsächlichen Verbrauchs")}>
            🔢 {tt("km-Stand")}: {b.kmStand}</span>}
          {(b.baustellen || []).length > 0 &&
            <span title={tt("Vom Mitarbeiter angegebene bediente Baustellen")}>
              🛠 {(b.baustellen || []).map((x) => x.baustelle).filter(Boolean).join(", ")}</span>}
        </div>}
      <div className="kf-item-z">
        <span>{tt("Gesendet")}: <b>{euro(b.betragGesendet)}</b></span>
        {/* Bloc 16 : TOUTES les pièces jointes du Belegs — pas seulement la
             première (plusieurs PDF/photos par demande). */}
        {(() => {
          const dateien = b.dateien && b.dateien.length ? b.dateien : [b.dateiId].filter(Boolean);
          // 09.08 : l'ABSENCE de justificatif doit se dire.
          // Le bouton « Beleg senden » n'exige que le montant — pas de fichier.
          // C'est défendable sur un chantier (pas de réseau, gants, téléphone
          // vide). Ce qui ne l'est pas : quand rien n'est joint, cette ligne ne
          // rendait RIEN. Le gestionnaire voyait « Eingabe 0,30 € = OCR — » et
          // validait un montant sans savoir qu'aucune preuve ne l'accompagne.
          // Le « — » de l'OCR dit qu'on n'a rien LU, pas qu'on n'a rien REÇU.
          if (!dateien.length)
            return <span className="kf-chip orange">⚠ {tt("Kein Beleg-Foto — nur die Angabe des Mitarbeiters")}</span>;
          if (belegZuschnittAn())   // M3 08.12 HOTFIX kraftstoff:beleg_zuschneiden_1208 : ✂ à côté de chaque pièce (AUS : la ligne d'hier, plus bas)
            return dateien.map((id, i) => <Fragment key={id}><DateiLink dateiId={id}
              name={`${tt("Beleg")} ${i + 1}`} onOpened={() => setGeoeffnet((g) => new Set([...g, id]))} /><ZuschnittKnopf dateiId={id} nummer={i + 1} darf={darf} toast={toast}
              onGesehen={(g) => setGeoeffnet((alt) => (alt.has(g) ? alt : new Set([...alt, g])))} /></Fragment>);
          return dateien.map((id, i) => <DateiLink key={id} dateiId={id}
            name={`${tt("Beleg")} ${i + 1}`} onOpened={() => setGeoeffnet((g) => new Set([...g, id]))} />);
        })()}
      </div>
      {/* Bloc 16 : les champs lus par l'OCR, ticket par ticket — Vorschläge
           pour la Prüfung, l'incertain est nommé. */}
      {Array.isArray(b.ocrTickets) && b.ocrTickets.length > 0 &&
        <div className="fns" style={{ marginTop: 4 }}>
          {b.ocrTickets.map((t, i) => (
            <div key={i}>🎫 {t.datei}{t.seite ? ` · S.${t.seite}` : ""} — {[
              t.betrag != null && euro(t.betrag), datumDe(t.datum), t.station, t.kraftstoff,
              t.menge != null && `${String(t.menge).replace(".", ",")} L`,
              t.ticketNr && `Nr. ${t.ticketNr}`, t.fahrzeug, t.waehrung,
            ].filter(Boolean).join(" · ") || tt("nichts erkannt")}
              {/* n°242 : plusieurs pleins sur un même justificatif — le
                   Mitarbeiter voyait les montants côte à côte, le gestionnaire
                   n'avait que celui retenu. C'est pourtant lui qui tranche. */}
              {Array.isArray(t.betraege) && t.betraege.length > 1 &&
                <span> · {tt("mehrere Beträge")}: {t.betraege.map((x) => euro(x)).join(" / ")}</span>}
              {/* 05.09.2026, vague PREMIUM — la couleur de « unsicher » etait
                   ecrite a la main dans le JSX, dans un orange etranger a la
                   palette (sous le plancher de 4,5:1). Elle porte desormais
                   son nom et l ambre de la maison, sombre compris. */}
              {t.unsicher && t.unsicher.length > 0 &&
                <span className="kf-unsicher"> · ⚠ {tt("unsicher")}: {t.unsicher.join(", ")}</span>}
            </div>))}
        </div>}
      <div className="kf-lt-akt no-print">
        {darf && !dateiGeprueft && <span className="hint" style={{ margin: 0 }}>{tt("Vor der Entscheidung den Beleg öffnen")}</span>}<button className="bst-ok" data-anker="kraftstoff.beleg-uebernehmen" disabled={busy || !darf || !dateiGeprueft} title={!darf ? tt("Keine Berechtigung") : ""} onClick={() => pruefe({}, tt("Eingabe übernommen"))}>
          ✓ {tt("Eingabe behalten")} ({euro(b.belegBetrag)})
        </button>
        {b.ocrBetrag != null &&
          <button className="btn-ghost sm" data-anker="kraftstoff-tankbeleg-pruefen" data-wert="ocr" data-id={b.id} disabled={busy || !darf || !dateiGeprueft} title={!darf ? tt("Keine Berechtigung") : ""}
            onClick={() => pruefe({ ocrUebernommen: true }, tt("OCR übernommen"))}>
            🔍 {tt("OCR übernehmen")} ({euro(b.ocrBetrag)})
          </button>}
        <button className={"btn-ghost sm" + (korrOffen ? " on" : "")} data-anker="kraftstoff-tankbeleg-pruefen" data-wert="korrigieren" data-id={b.id} disabled={busy || !darf || !dateiGeprueft} title={!darf ? tt("Keine Berechtigung") : ""}
          onClick={() => setKorrOffen((o) => !o)}>✎ {tt("Korrigieren")}</button>
        {korrOffen && <>
          <ZahlFeld className="inp kf-betrag" min="0" geld
            value={korrektur} placeholder={tt("Betrag €")} onChange={(e) => setKorrektur(e.target.value)} />
          <button className="bst-ok" disabled={busy || !darf || !String(korrektur).trim()} title={!darf ? tt("Keine Berechtigung") : ""}
            onClick={() => {
              const v = parseFloat(String(korrektur).replace(",", "."));
              if (!(v >= 0)) { toast && toast(tt("Betrag angeben"), "warn"); return; }
              pruefe({ betragFinal: v }, tt("Manuell korrigiert"));
            }}>✓ {euro(parseFloat(String(korrektur).replace(",", ".")) || 0)}</button>
        </>}
        <BelegAblehnenKnopf a={a} drole={drole} schreibRechte={schreibRechte || null} gesperrt={busy || !dateiGeprueft} belegAblehnen={belegAblehnen} toast={toast} />
        <BelegTeilannahmeKnopf a={a} drole={drole} schreibRechte={schreibRechte || null} gesperrt={busy || !dateiGeprueft} belegTeilAnnehmen={belegTeilAnnehmen} toast={toast} />{/* M3 28.11 : kraftstoff:beleg_teilannahme_1128 (AUS : rien) */}
      </div>
      {darf && dateiGeprueft && !busy ? <FolgenTor geste="haus" folge={folgeFuer("kf_beleg_ja", { a, betrag: korrOffen && String(korrektur).trim() ? korrektur : b.belegBetrag })} onStatt={() => {}} /> : null}
      <div className="hint">{tt("Der OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen. Liegt der geprüfte Betrag unter dem gesendeten, wird die Differenz dem Mitarbeiter-Konto belastet (bereits Verbuchtes wird korrigiert).")}</div>
    </div>
  );
}

// ---------- Une transaction dans la file ----------
function TransaktionsKarte({ a, phase, lt, wer, toast, drole, verlust, mitarbeiter = [], onLexoffice = null }) {   // mitarbeiter : M9 lexoffice-tankbeleg (D7, le nom par défaut)
  const tage = belegFehltSeitTagen(a);
  // 04.09.2026 (ronde 7) — le droit se lit dans la matrice, jamais dans une
  // liste recopiée à l'écran : réviser une décision de carburant est un acte
  // de carburant (même lecture que `LeitstandAnfragen`).
  // 05.09.2026 · S71 — avec la SURCHARGE de la maison : sans troisième
  // argument, `darfSchreiben` retombe toujours sur la liste standard et le
  // tableau SCHREIBRECHTE des Stammdaten n'était lu nulle part ici.
  const darfRevidieren = darfSchreiben("kraftstoff", drole, (lt && lt.schreibRechte) || null);
  // La dette posée à la main sur ce Vorschuss, si elle n'est pas déjà reprise.
  const fehlBuchung = a.transaktion
    ? (lt.bewegungen || []).find((b) => b.grund === "storno_vorschuss"
      && b.refId === a.transaktion.id
      && !(lt.bewegungen || []).some((g) => g.grund === "storno_vorschuss_storno" && g.refId === b.id))
    : null;
  const [busy, setBusy] = useState(false); const [rufRef] = useState(() => ({ current: erinnerungRufHalter() })); // F22b : porteur créé une fois (initialisateur paresseux), plus de useRef lue au rendu ; lu seulement dans le geste
  const schichtAngabe = belegSchichtAngabe(a);
  // DEFAUT n248 — §4.3 BELEGVERLUST. Le motif est OBLIGATOIRE (le repository
  // le refuse sans), donc il se saisit ICI, sur la carte, comme la correction
  // manuelle du montant juste au-dessus : un `window.prompt` fait croire a un
  // bouton mort quand la fenetre ne s'ouvre pas.
  const [verlustAn, setVerlustAn] = useState(false);
  const [verlustGrund, setVerlustGrund] = useState("");
  // BUGS-947 S147-2 : cette ligne etait une liste de roles ECRITE EN DUR, donc
  // aveugle a la surcharge des Stammdaten — alors que `darfRevidieren`, cinq
  // lignes plus haut, la lit. Le meme ecran obeissait a deux regles de droit :
  // un droit retire fermait la reprise et laissait ouvert le Belegverlust.
  const darfVerlust = darfRevidieren;
  const verlustErfassen = async () => {
    setBusy(true);
    try {
      await lt.belegverlustErfassen({ transaktionId: a.transaktion.id, grund: verlustGrund,
        akteur: wer || "Kraftstoff", rolle: drole });
      setVerlustAn(false); setVerlustGrund("");
      toast && toast(kfWort("🚫 " + tt("Belegverlust erfasst — die Beleg-Verfolgung ist beendet.")));
    } catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
    setBusy(false);
  };
  const erinnere = async () => { // 05.11.2026 : une clef d'envoi par relance (rejeu = même clef)
    setBusy(true); const ruf = rufRef.current.nehmen(); // la clef survit 2 s au succès : un double clic rejoue (erinnerungRuf.js)
    try {
      const r = await lt.erinnern({ belegId: a.beleg.id, clientRequestId: ruf }); rufRef.current.erfolg();
      // 09.08 : le message compte comme le bouton, pas comme la base.
      // En interne, `erinnerungsStufe` vaut 1 dès la CRÉATION du Beleg, avant
      // tout rappel — le nombre de rappels envoyés est donc `stufe - 1`. Le
      // bouton l'affiche déjà ainsi (« 1× erinnert »). Le toast, lui, montrait
      // la valeur brute : au tout premier rappel il annonçait « Stufe 2 »
      // pendant que le bouton, à trois centimètres, disait « 1× erinnert ».
      // Deux compteurs pour la même chose, deux nombres différents.
      toast && toast(kfWort(r && r.schon ? tt("Diese Erinnerung ist schon gesendet — nichts erneut verschickt.") : `🔔 ${tt("Erinnerung gesendet")} — ${a.name || a.maId} · ${Math.max(1, r.stufe - 1)}. ${tt("Erinnerung")}`));
    } catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
    setBusy(false);
  };

  return (
    <div className={"kf-item " + (phase === "freigegeben" ? "orange" : phase === "beleg_erhalten" ? "blau" : "grau")} data-anker="kraftstoff.beleg">
      <div className="kf-item-h">
        <b className="kf-item-t">{a.name || a.maId}</b>
        {/* LOT 523 (08.10.2026) : la carte porte la Schicht de sa demande,
            chantier ET journee, comme l'onglet Anfragen ; sans Schicht, elle
            le dit avec le motif hors planning (clauses 416 et 419). Deux
            Belege du meme homme sur le meme chantier se distinguent par leur
            jour, plus seulement par leur montant. */}
        <span className="kf-item-g" style={{ margin: 0 }} data-beleg-schicht={schichtAngabe.art}>
          {schichtAngabe.art === "schicht"
            ? "🛠 " + [schichtAngabe.baustelle,
                [schichtAngabe.tagLabel ? tt(schichtAngabe.tagLabel) : "", datumDe(schichtAngabe.datum || "")].filter(Boolean).join(" "),
                schichtAngabe.uhrzeit].filter(Boolean).join(" · ")
            : schichtAngabe.art === "schicht_ohne_angaben"
              ? "🛠 " + tt("Schicht") + " · " + tt("Datum und Baustelle der Schicht sind in der Anfrage nicht gespeichert")
              : "🚫 " + tt("ohne Schicht") + " · " + tt("Grund")
                + ": " + (schichtAngabe.motivWort ? tt(schichtAngabe.motivWort) : tt("nicht angegeben"))
                + (schichtAngabe.grund && schichtAngabe.grund !== schichtAngabe.motivWort ? " („" + schichtAngabe.grund + "“)" : "")}
        </span>
        {phase === "freigegeben" && tage != null &&
          <span className="kf-chip rot">🧾 {tage === 0 ? tt("Beleg fehlt seit heute") : <>{tt("Beleg fehlt seit")} {tage} {tage === 1 ? tt("Tag") : tt("Tagen")}</>}</span>}
        <span className="kf-item-d">{a.transaktion ? tsLabel(a.transaktion.gesendetAm) : ""}</span>
      </div>
      <div className="kf-item-z">
        <span>{tt("Vorschlag")}: <b>{a.betragVorschlag != null ? euro(a.betragVorschlag) : "—"}</b></span>
        <span className="kf-frei">{tt("Freigegeben")}: <b>{a.betragFreigegeben != null ? euro(a.betragFreigegeben) : "—"}</b></span>
        {a.transaktion && <span>{tt("Gesendet")}: <b>{euro(a.transaktion.betrag)}</b></span>}
        {a.beleg && a.beleg.status !== "fehlt" && a.beleg.belegBetrag != null &&
          <span>🧾 {tt("Beleg")}: <b>{euro(a.beleg.belegBetrag)}</b></span>}
      </div>
      <StellvertretendZeile a={a} phase={phase} optionen={(lt.anfragen || []).filter((x) => x && x.transaktion)} darf={darfRevidieren} wer={wer} toast={toast} />
      {/* §4.3 : une perte RECONNUE clot la chasse — plus de badge, plus de
          Mahnungen. La carte reste visible avec son Verlauf (qui, quand,
          pourquoi) : reconnaitre une perte n'est pas l'effacer. */}
      {phase === "freigegeben" && a.belegVerlust && <div className="kf-belegok">
        🚫 {tt("Belegverlust erfasst")}
        {verlust && verlust.grund ? " · " + verlust.grund : ""}
        {verlust && verlust.akteur ? " · " + verlust.akteur : ""}
        {verlust && verlust.ts ? " · " + tsLabel(verlust.ts) : ""}
        <div className="hint" style={{ margin: 0 }}>
          {tt("Keine Erinnerung mehr — der Beleg wird nicht weiter verfolgt. Ein Verlust erzeugt KEINE automatische Schuld.")}
        </div>
        {/* 04.09.2026 — LA PORTE DE RETOUR DE LA PERTE. Reconnaître un
            Belegverlust arrête la chasse ET consomme le droit du mois
            (« einmal pro Monat und Mitarbeiter ») : posé sur la mauvaise
            transaction, il ne se défaisait pas. */}
        {verlust && !verlust.zurueckgenommenAm &&
          <div className="kf-lt-akt no-print">
            <RevisionKnopf darf={darfRevidieren} toast={toast} anker="kraftstoff-belegverlust-zuruecknehmen" datenId={verlust.id}
              label="Belegverlust zurücknehmen"
              bestaetigen="Zurücknehmen"
              titel={tt("Der Tankbeleg wird wieder erwartet — Erinnerungen laufen weiter.")}
              platzhalter="z. B. auf der falschen Fahrt erfasst …"
              erfolg={tt("Belegverlust zurückgenommen")}
              tun={(grund) => lt.belegverlustZuruecknehmen({ verlustId: verlust.id, grund })} />
          </div>}
      </div>}
      {/* 04.09.2026 — L'ARGENT MANQUANT POSÉ À LA MAIN (Bloc 17) devenait une
          dette au compte carburant, qui remonte ensuite en coupure de salaire.
          Aucune porte ne la défaisait. On ne supprime pas la ligne : le
          magasin écrit sa contre-écriture. */}
      {fehlBuchung && <div className="kf-belegok">
        ✗ {tt("Fehlendes Geld gebucht")} — <b>{euro(Math.abs(fehlBuchung.betrag))}</b>
        {fehlBuchung.notiz ? " · " + fehlBuchung.notiz : ""}
        <div className="kf-lt-akt no-print">
          <RevisionKnopf darf={darfRevidieren} toast={toast} anker="kraftstoff-buchung-zuruecknehmen" datenId={fehlBuchung.id}
            label="Buchung zurücknehmen"
            bestaetigen="Zurücknehmen"
            titel={tt("Gegenbuchung — die Zeile bleibt lesbar, das Konto wird entlastet.")}
            platzhalter="z. B. Rückzahlung ist doch eingegangen …"
            erfolg={tt("Buchung zurückgenommen")}
            tun={(grund) => lt.bewegungStornieren({ bewegungId: fehlBuchung.id, grund })} />
        </div>
      </div>}
      {phase === "freigegeben" && !a.belegVerlust && <div className="kf-lt-akt no-print">
        {darfRevidieren && <button className="btn-ghost sm" data-anker="kraftstoff.beleg-erinnern" disabled={busy} onClick={erinnere}>
          🔔 {tt("Erinnern")}{a.beleg && a.beleg.erinnerungsStufe > 1 ? ` (${a.beleg.erinnerungsStufe - 1}× ${tt("erinnert")})` : ""}
        </button>}
        {darfVerlust && !verlustAn &&
          <button className="btn-ghost sm" data-anker="kraftstoff-belegverlust" data-wert="melden" data-id={a.beleg && a.beleg.id} disabled={busy} onClick={() => setVerlustAn(true)}
            title={tt("§4.3: einmal pro Monat und Mitarbeiter, nur durch den Kraftstoff-Manager, mit Grund")}>
            🚫 {tt("Beleg verloren")}
          </button>}
        {darfVerlust && verlustAn && <>
          {/* 04.09 — RÈGLE (3), audit-felder l.211 : perdre un justificatif se
              motive dans un vrai champ, sous une étiquette qui reste. */}
          <label className="lbl grow">{tt("Grund des Verlusts")}
            <textarea className="inp ta" rows={3} value={verlustGrund}
              onChange={(e) => setVerlustGrund(e.target.value)} /></label>
          <FolgenTor geste="haus" folge={folgeFuer("kf_verloren", { a })} />
          <button className="bst-ok" data-anker="kraftstoff-belegverlust" data-wert="erfassen" data-id={a.beleg && a.beleg.id} disabled={busy || !verlustGrund.trim()} onClick={verlustErfassen}>
            ✓ {tt("Verlust erfassen")}
          </button>
          <button className="btn-ghost sm" disabled={busy}
            onClick={() => { setVerlustAn(false); setVerlustGrund(""); }}>✕ {tt("Abbrechen")}</button>
        </>}
        <span className="hint" style={{ margin: 0 }}>{tt("Erinnerung ohne Blockade — neue Anfragen bleiben möglich.")}</span>
      </div>}
      {phase === "beleg_erhalten" && a.beleg &&
        <RevisionsVerlauf beleg={a.beleg} />}
      {phase === "freigegeben" && a.beleg && <AblehnungHinweis beleg={a.beleg} />}
      {phase === "beleg_erhalten" && a.beleg && <AblehnungVerlauf beleg={a.beleg} />}
      {phase === "beleg_erhalten" && a.beleg && hatTeile(a.beleg) && <TeilbelegePruefung a={a} belegTeilPruefen={lt.belegTeilPruefen || null} belegTeilAblehnen={lt.belegTeilAblehnen || null} belegAbschliessen={lt.belegAbschliessen || null} belegAblehnen={lt.belegAblehnen || null} belegTeilAnnehmen={lt.belegTeilAnnehmen || null} toast={toast} drole={drole} schreibRechte={(lt && lt.schreibRechte) || null} />}{/* M9 (01.12) kraftstoff-mehrere-belege (hier : Prüfung je Teilbeleg ; sans Teile : la Prüfung d'aujourd'hui) */}{phase === "beleg_erhalten" && a.beleg && !hatTeile(a.beleg) &&
        <BelegPruefung a={a} belegPruefen={lt.belegPruefen} belegAblehnen={lt.belegAblehnen || null} belegTeilAnnehmen={lt.belegTeilAnnehmen || null} toast={toast}
          drole={drole} schreibRechte={(lt && lt.schreibRechte) || null} anfragen={lt.anfragen} />}
      {lexofficeStatusAn() && phase !== "abgeschlossen" && a.beleg && onLexoffice && <LexofficeVerweis huelle belegId={a.beleg.id} onOeffnen={onLexoffice} />}{lexofficeStatusAn() && phase !== "abgeschlossen" && a.beleg && !onLexoffice && <LexofficeStatus huelle belegId={a.beleg.id} beleg={a.beleg} name={lexofficeName(a, mitarbeiter)} drole={drole} schreibRechte={(lt && lt.schreibRechte) || null} toast={toast} />}{/* M9 (01.12) lexoffice-tankbeleg, revue M3 D2 : Teil geprüft avant la clôture, Prüfung rouverte, Beleg refusé — la ligne Lexoffice dès qu'un suivi existe (AUS : rien) */}
      {phase === "abgeschlossen" && a.beleg && (
        <div className="kf-belegok">
          ✓ {tt("geprüft")}{a.beleg.geprueftAm ? " · " + tsLabel(a.beleg.geprueftAm) : ""}
          {a.beleg.ocrStatus === "uebernommen" && " · " + tt("OCR übernommen")}
          {a.beleg.ocrStatus === "korrigiert" && " · " + tt("Eingabe/Korrektur des Prüfers")}
          {lexofficeStatusAn() && onLexoffice && <LexofficeVerweis belegId={a.beleg.id} onOeffnen={onLexoffice} />}{lexofficeStatusAn() && !onLexoffice && <LexofficeStatus belegId={a.beleg.id} beleg={a.beleg} name={lexofficeName(a, mitarbeiter)} drole={drole} schreibRechte={(lt && lt.schreibRechte) || null} toast={toast} />}{/* M9 (01.12) lexoffice-tankbeleg : la pastille « an Lexoffice gesendet » … (hier : rien ; AUS = rien de rendu) */}
          {/* 04.09.2026 — LA PRÜFUNG SE ROUVRE. « Der Tankbeleg ist bereits
              geprüft » fermait tout : le montant contrôlé fixe ce qui compte,
              et une erreur de lecture restait acquise — `freigabeKorrigieren`
              refusait à son tour. Rouvrir ne déplace pas un euro ; c'est la
              nouvelle Prüfung qui rebooke la différence. */}
          <RevisionsVerlauf beleg={a.beleg} />{hatTeile(a.beleg) && <TeilbelegeMa anfrage={a} nurLesen />}{/* M9 (01.12) kraftstoff-mehrere-belege (hier : les tickets restent lisibles après la clôture) */}
          <div className="kf-lt-akt no-print">
            <RevisionKnopf darf={darfRevidieren} toast={toast} anker="kraftstoff-pruefung-wieder-oeffnen" datenId={a.beleg.id}
              label="Prüfung wieder öffnen"
              titel={tt("Der geprüfte Betrag wird erneut entschieden — der Mitarbeiter wird benachrichtigt.")}
              platzhalter="z. B. Betrag falsch gelesen — 84,10 € statt 8,41 € …"
              erfolg={tt("Prüfung wieder geöffnet")}
              tun={(grund) => lt.pruefungWiederOeffnen({ belegId: a.beleg.id, grund })} />
          </div>
        </div>
      )}
      {a.transaktion &&
        <TransaktionsChat transaktionId={a.transaktion.id} chats={lt.chats}
          chatSenden={lt.chatSenden} chatZuruecknehmen={lt.chatZuruecknehmen} wer={wer} name={wer} nurLesen={!darfRevidieren} toast={toast} />}
    </div>
  );
}

const PHASEN_UI = [
  ["eingereicht", "⏳", "NOCH NICHT FREIGEGEBEN"],
  ["freigegeben", "🧾", "FREIGEGEBEN — BELEG NOCH NICHT DA"],   // AUD-D11-404 (04.11.2026) : la section contient aussi les Schichten à venir et les Freigaben à 0 € ; « fehlt » se dit au badge rouge (`belegFehlt`), comme au bandeau
  ["beleg_erhalten", "🔍", "BELEG ERHALTEN — PRÜFUNG"],
  ["abgeschlossen", "✓", "ABGESCHLOSSEN"],
];

export default function LeitstandBelege({ wochenFilter = null, lt, wer, toast, fahrzeuge = [], preisEurL = null, drole, mitarbeiter = [], onLexoffice = null }) {   // onLexoffice : M3 12.12 kraftstoff:lexoffice_tab_1212 (AUS : jamais passé)
  const gezeigt = wochenFilter ? wochenFilter.nur(lt.anfragen) : lt.anfragen, phasen = nachPhasen(gezeigt);
  const salden = saldenListe((() => { try { return schalterAn("kraftstoff:konto_verwaist_1119") === true; } catch { return false; } })() ? { ...lt, mitarbeiter } : lt);   // BA-05 (clé kraftstoff:konto_verwaist_1119, AUS = sans Stammdaten, comme avant) · INVARIANTS l.173 : le nom vient des Stammdaten, l'orphelin est dit
  const [verlaufVon, setVerlaufVon] = useState(null);
  // BUGS-947 S147-3 : les deux commandes d argent de la section des SOLDES
  // (proposer une retenue sur salaire, ouvrir l Aufrechnung) n avaient ni
  // controle de droit ni verrou d occupation. Le droit se lit avec la
  // surcharge, comme partout ailleurs sur cet ecran ; et un seul geste court
  // a la fois par compte — le magasin lit puis ecrit le KV sans verrou, donc
  // deux clics au meme instant passaient tous les deux.
  const darfRevidieren = darfSchreiben("kraftstoff", drole, (lt && lt.schreibRechte) || null);
  // ------------------------------------------------------------
  //  BUGS-947 S147-3, SECOND TOUR (16.10.2026) — MEME LECON QUE CELLE DU LOT
  //  L02, APPLIQUEE A MON PROPRE VERROU : un oubli d etat qui detruit ce qu un
  //  autre ecrivain vient de poser.
  //
  //  `lohnBusy` est UN etat, compare par `maId` (`lohnBusy === s.maId`). Deux
  //  lignes de solde different sont deux boutons : toucher la seconde ecrasait
  //  le `maId` de la premiere — donc le controle de la premiere SE REARMAIT
  //  alors que sa demande courait encore — et la premiere qui finissait posait
  //  `null`, liberant les deux. Un verrou qui se perd au second clic n est pas
  //  un verrou.
  //
  //  Un ENSEMBLE, donc : chaque ligne tient sa propre serrure, et chaque
  //  main ne rend QUE la sienne. Et la liberation passe dans un `finally` :
  //  un `toast` qui jetterait laissait le controle grise pour toujours.
  // ------------------------------------------------------------
  const [lohnBusy, setLohnBusy] = useState(() => new Set());
  const lohnLaeuft = (maId) => lohnBusy.has(maId);
  const lohnNimm = (maId) => setLohnBusy((b) => new Set(b).add(maId));
  const lohnGib = (maId) => setLohnBusy((b) => {
    if (!b.has(maId)) return b;
    const n = new Set(b); n.delete(maId); return n;
  });
  // n248 : le Verlauf de la perte se lit par transaction — c'est la que la
  // carte le montre.
  const verlustVon = new Map((lt.belegverluste || []).map((v) => [v.transaktionId, v]));

  return (<>
    {belegStellvertretendAn() && istAdmin(drole) && <StellvertretendKontrolle namen={Object.fromEntries((mitarbeiter || []).map((m) => [m.id, m.name]))} karten={lt.anfragen || []} />}
    <KopfWocheZeile filter={wochenFilter} n={(gezeigt || []).length} von={(lt.anfragen || []).length} />
    {PHASEN_UI.map(([phase, ic, titel]) => {
      const liste = phasen[phase] || [];
      if (phase === "eingereicht")
        return (
          <div key={phase} className="hint">
            {ic} {liste.length} {tt(liste.length === 1 ? "Anfrage wartet auf Freigabe — Reiter „Anfragen“." : "Anfragen warten auf Freigabe — Reiter „Anfragen“.")}
          </div>
        );
      return (
        <section key={phase} className="sec" data-anker="kraftstoff.belege-phase">
          <div className="sec-h"><span className="sec-n">{ic}</span>
            <span className="sec-t">{tt(titel)} ({liste.length})</span></div>
          {/* `sec-b` : la respiration commune a toutes les sections. M9 (02.12) css-hotfix P2c : une phase qui porte un Beleg à
               Teile prend `.kf-liste.ganz` (styles.js:3533) — pas de lucarne de 60 vh dans la page, « Beleg abschließen » reste
               dans le défilement de la page ; sans Teile (clé AUS) : la classe d'aujourd'hui, à l'octet. */}
          <div className="sec-b">
            {liste.length
              ? <div className={"kf-liste" + (liste.some((a) => a.beleg && hatTeile(a.beleg)) ? " ganz" : "")}>{liste.map((a) => (
                  <TransaktionsKarte key={a.id} a={a} phase={phase} lt={lt} wer={wer} toast={toast}
                    drole={drole} verlust={a.transaktion ? verlustVon.get(a.transaktion.id) : null} mitarbeiter={mitarbeiter} onLexoffice={onLexoffice} />
                ))}</div>
              : <div className="hint">{tt(leerSatz("Nichts in dieser Stufe.", QUELLE.kraftstoff))}</div>}
          </div>
        </section>
      );
    })}

    {/* ---------- 04.09.2026 — LE PAPIERKORB DES TANKBELEGE ----------
         `tankbelegDirektLoeschen` détruisait la ligne d'un simple clic dans le
         Baustellen-Postfach. Un Tankbeleg porte un MONTANT et la photo qui le
         prouve : la règle de la maison veut une corbeille, pas un `filter`.
         La pièce est ici, lisible, et elle revient — avec un motif, comme
         partout ailleurs. */}
    {(lt.tankbelegPapierkorb || []).length > 0 && (
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🗑")}</span>
          <span className="sec-t">{tt("PAPIERKORB — TANKBELEGE")} ({(lt.tankbelegPapierkorb || []).length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Entfernte Tankbelege werden nicht vernichtet — Betrag, Notiz und Datei bleiben lesbar und lassen sich wiederherstellen.")}</div>
          <div className="kf-liste" style={{ marginTop: 8 }}>
            {(lt.tankbelegPapierkorb || []).map((b) => (
              <div key={b.id} className="kf-item grau kf-papierkorb">
                <div className="kf-item-h">
                  <b className="kf-item-t">🧾 {b.belegBetrag != null ? euro(b.belegBetrag) : tt("Betrag offen")}</b>
                  <span className="kf-item-g" style={{ margin: 0 }}>{b.note || tt("Tankbeleg aus dem Postfach")}</span>
                  <span className="kf-item-d">{b.deletedAt ? tsLabel(b.deletedAt) : ""}</span>
                </div>
                <div className="kf-item-z">
                  {b.dateiId && <DateiLink dateiId={b.dateiId} name={tt("Beleg")} />}
                  {b.geloeschtVon && <span className="fns">{tt("entfernt von")} {b.geloeschtVon}</span>}
                  {b.loeschGrund && <span className="fns">— {b.loeschGrund}</span>}
                </div>
                <div className="kf-lt-akt no-print">
                  {/* S71 (05.09) — la surcharge SCHREIBRECHTE, ici aussi. */}
                  <RevisionKnopf darf={darfSchreiben("kraftstoff", drole, (lt && lt.schreibRechte) || null)} toast={toast} anker="kraftstoff-tankbeleg-papierkorb" datenId={b.id}
                    label="Tankbeleg wiederherstellen"
                    bestaetigen="Wiederherstellen"
                    titel={tt("Die Belegzeile kommt zurück in die Prüfung — Betrag und Datei unverändert.")}
                    platzhalter="z. B. war kein Doppel — der Beleg gehört zur Baustelle 100 SI …"
                    erfolg={tt("Tankbeleg wiederhergestellt")}
                    tun={(grund) => lt.tankbelegWiederherstellen({ belegId: b.id, grund })} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )}

    {/* ---------- Consommation RÉELLE (le km-Stand enfin lu, 25.07) ---------- */}
    {(() => {
      const zeilen = echterVerbrauch(lt, { preisEurL: preisEurL || null, fahrzeuge: fahrzeuge || [] });
      // AUDIT G04 : un véhicule dont TOUS les intervalles ont été écartés
      // disparaissait de l'écran — le compteur saisi à l'envers devenait un
      // silence. Il reste affiché, avec le nombre d'intervalles écartés.
      const gemessen = zeilen.filter((z) => z.messungen > 0 || z.verworfen > 0);
      if (!gemessen.length) return null;
      return (
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("⛽")}</span>
            <span className="sec-t">{tt("Tatsächlicher Verbrauch — von Tank zu Tank")} ({gemessen.length})</span></div>
          <div className="sec-b">
            <div className="hint">
              {tt("Von einem Tankbeleg zum nächsten. Kilometer: der km-Stand, den der Mitarbeiter beim Tanken einträgt. Liter: geschätzt, Belegbetrag geteilt durch den eingestellten Literpreis.")} {preisEurL > 0 ? `${tt("Literpreis heute")}: ${euro(preisEurL)}.` : tt("Kein Literpreis eingestellt, darum keine Liter.")} {tt("Sprünge über 2 500 km zählen nicht (dann fehlt ein Beleg).")}
            </div>
            {gemessen.map((z) => {
              const ab = verbrauchAbweichung(z);
              return (
                <div key={z.fahrzeugId} className="kf-saldozeile">
                  <b className="kf-saldozeile-n">{z.kennzeichen}{z.name ? " · " + z.name : ""}</b>
                  {z.istVerbrauch != null &&
                    <b className={"kf-bew-b " + (ab && ab.auffaellig ? "neg" : "pos")}>
                      ≈ {String(z.istVerbrauch).replace(".", ",")} {tt("L/100 km")}</b>}
                  {z.sollVerbrauch != null &&
                    <span className="fns">{tt("laut Fahrzeug")}: {String(z.sollVerbrauch).replace(".", ",")}</span>}
                  {ab && ab.auffaellig &&
                    <Hinweis className="kf-chip rot" title={tt("Bitte prüfen: Leck, Einspritzung, oder Fahrten, die nicht der Firma gehören.")}>
                      ⚠ {ab.prozent > 0 ? "+" : ""}{String(ab.prozent).replace(".", ",")} %</Hinweis>}
                  {z.verworfen > 0 &&
                    <Hinweis className="kf-chip rot" title={tt("km-Stand kleiner als beim vorigen Tanken, oder Sprung über 2 500 km. Der Abschnitt wird NICHT gerechnet — bitte den km-Stand auf dem Beleg prüfen.")}>
                      ⚠ {z.verworfen} {tt(z.verworfen === 1 ? "Abschnitt verworfen — km-Stand prüfen" : "Abschnitte verworfen — km-Stand prüfen")}</Hinweis>}
                  <span className="fns">{z.km} {tt("km")} · {euro(z.eur)}
                    {z.eurJe100 != null ? ` · ${euro(z.eurJe100)}/100 km` : ""}</span>
                  <span className="kf-bew-d">{z.messungen} {tt(z.messungen === 1 ? "Messung" : "Messungen")}{zeitraumText(z.strecken)}</span>
                </div>
              );
            })}
          </div>
        </section>
      );
    })()}

    {/* ---------- Saldi & Freischaltung Aufrechnung (§15) ---------- */}
    <section className="sec" data-anker="kraftstoff.salden">
      <div className="sec-h"><span className="sec-n">€</span>
        <span className="sec-t">{tt("MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG")} ({salden.length})</span></div>
      <div className="sec-b">
      {salden.length ? salden.map((s) => (
        <div key={s.maId} className="kf-saldozeile" data-anker="kraftstoff.saldo">
          <b className="kf-saldozeile-n">{s.name}</b>{s.verwaist && <span className="kf-chip orange" data-anker="kraftstoff.saldo.verwaist" title={tt("Diese Kennung steht nicht in den Stammdaten — Name und Benachrichtigungen fehlen.")}>⚠ {tt("nicht in den Stammdaten")}</span>}
          <b className={"kf-bew-b " + (s.verborgen ? "" : s.saldo < 0 ? "neg" : "pos")}>{s.verborgen ? tt("verborgen") : euro(s.saldo)}</b>
          <button className="linkbtn" onClick={() => setVerlaufVon(verlaufVon === s.maId ? null : s.maId)}>
            {tt("Verlauf")} ({s.bewegungen.length}) {verlaufVon === s.maId ? "▴" : "▾"}
          </button>
          <label className={"kf-frei-tgl no-print" + (s.aufrechnung ? " on" : "")}>
            <input type="checkbox" data-anker="kraftstoff-aufrechnung" data-id={s.maId} checked={s.aufrechnung}
              disabled={!darfRevidieren || lohnLaeuft(s.maId)}
              onChange={async (e) => {
                const an = e.target.checked;
                if (lohnLaeuft(s.maId)) return;
                lohnNimm(s.maId);
                try {
                  await lt.aufrechnungFreischalten({ maId: s.maId, an, rolle: drole, schreibRechte: (lt && lt.schreibRechte) || null });
                  toast && toast(kfWort(an
                    ? `✓ ${tt("Aufrechnung freigeschaltet")} — ${s.name}`
                    : `${tt("Aufrechnung gestoppt")} — ${s.name}`));
                } catch (err) { toast && toast(err.message, "err"); }
                finally { lohnGib(s.maId); }
              }} />
            {tt("Aufrechnung")}
          </label>
          {/* Wortlaut 25.07 (24) : la dette a une SECONDE sortie — la paie. Le
              gestionnaire propose, il ne coupe pas : la fiche de paie n'est pas
              son domaine. Seul le Lohn-Manager remet le compte à zéro. */}
          {s.saldo < 0 && (() => {
            const offen = (lt.lohnabzuege || []).find((l) => l.maId === s.maId && l.status === "vorgeschlagen");
            return offen
              ? <span className="kf-chip amber" title={tt("Wartet auf die Lohnbuchhaltung")}>
                  ⏳ {tt("Lohnabzug vorgeschlagen")}: {euro(offen.betrag)}</span>
              // BUGS-947 S147-3 : ces deux commandes n avaient ni controle de
              // droit ni verrou d occupation. Le magasin refuse bien une
              // SECONDE proposition « vorgeschlagen », mais il lit puis ecrit
              // le KV sans verrou : deux clics au meme instant passaient tous
              // les deux. Le droit se juge comme ailleurs sur cet ecran, et le
              // bouton se tait pendant que la demande court.
              : <button className="btn-ghost sm" data-anker="kraftstoff-lohnabzug-vorschlagen" data-id={s.maId} disabled={!darfRevidieren || lohnLaeuft(s.maId)}
                  title={!darfRevidieren ? tt("Keine Berechtigung") : ""}
                  onClick={async () => {
                    if (lohnLaeuft(s.maId)) return;
                    lohnNimm(s.maId);
                    try {
                      const r = await lt.lohnabzugVorschlagen({ maId: s.maId, maName: s.name, bearbeiter: wer, rolle: drole, schreibRechte: (lt && lt.schreibRechte) || null });
                      toast && toast(kfWort(`✓ ${tt("An die Lohnbuchhaltung gemeldet")} — ${euro(r.betrag)}`));
                    } catch (err) { toast && toast(err.message, "err"); }
                    finally { lohnGib(s.maId); }
                  }}>💶 {tt("Vom Lohn abziehen")}</button>;
          })()}
          {verlaufVon === s.maId && <div className="kf-saldozeile-verlauf">
            {s.bewegungen.map((b) => (
              <div key={b.id} className="kf-bew">
                <span className="kf-bew-g">{tt(BEWEGUNG_LABEL[b.grund] || b.grund)}</span>
                <span className="kf-bew-n">{b.notiz || ""}</span>
                <span className="kf-bew-d">{tsLabel(b.createdAt)}</span>
                <b className={"kf-bew-b" + (b.betrag == null ? "" : b.betrag < 0 ? " neg" : " pos")}>{b.betrag > 0 ? "+" : ""}{b.betrag == null ? tt("verborgen") : euro(b.betrag)}</b>
              </div>
            ))}
            {!s.bewegungen.length && <div className="hint">{tt(leerSatz("Keine Bewegungen.", QUELLE.kraftstoff))}</div>}
          </div>}
        </div>
      )) : <div className="hint">{tt(leerSatz("Noch keine Konten oder Bewegungen.", QUELLE.kraftstoff))}</div>}
      <div className="hint">{tt("Negativer Saldo = offene Tankbeleg-Differenzen. Zwei Wege zurück auf 0: die freigeschaltete Aufrechnung zieht den Saldo automatisch von der NÄCHSTEN Freigabe ab — oder der Betrag wird der Lohnbuchhaltung als Abzug gemeldet. Erst deren Bestätigung setzt das Konto auf 0.")}</div>
      </div>
    </section>
    {!onLexoffice && lexofficeSchluesselAn() && istAdmin(drole) && <LexofficeSchluessel toast={toast} />}
    {!onLexoffice && lexofficeStatusAn() && lexofficeSchonDaAn() && darfFreigeben(drole, (lt && lt.schreibRechte) || null) && <LexofficeAbgleich toast={toast} />}{/* M3 08.12 kraftstoff:lexoffice_schon_da_1208 : « Mit Lexoffice abgleichen » (AUS : rien de monté) */}{/* M9 (02.12) lexoffice-schluessel-app : la clé API saisie dans l'app (hier : rien ; AUS = rien de rendu) */}
  </>);
}
import { TeilbelegePruefung, TeilbelegeMa } from "./Teilbelege.jsx"; import { hatTeile } from "../mehrereBelege.js";   // M9 (01.12) kraftstoff-mehrere-belege (hier : clé kraftstoff:mehrere_belege_1201, AUS)
