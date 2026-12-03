// ============================================================
//  LN · LES QUATRE SOUS-ONGLETS NEUFS DE LA NOUVELLE STRUCTURE (M9, 03.12, lot LN-STRUKTUR C ; clé ln:struktur_1203, AUS).
//  Monté par LnManagementView SEULEMENT sous AN, et seulement pour l'onglet ouvert (une zone fermée n'est pas rendue).
//
//  RIEN N'EST REFAIT ICI : les gestes sont ceux d'hier, rendus par les MÊMES cartes (EintragCard, BoxCard — `karte`,
//  `boxKarte`, fermetures de la vue avec ses droits), les mêmes panneaux (MaAnfragen, Zurückgemeldete, LnPruefPanel,
//  LnPostfach, LnPlanLuecken, LnMenagePanel), passés par la vue. Ce fichier ne fait que les RANGER :
//   · pruefen : la file « Zu prüfen » (zuPruefenFile) — Baustelle → jour, une ligne par jour qui ouvre la carte entière ;
//     puis les envois des MA (dédoublonnés), les retours signés, l'Eingang du Postfach (replié ; lu seulement à
//     l'ouverture ; sans les fichiers déjà dans la file), les Klärungen restées ouvertes, « Womit anfangen » (replié) ;
//   · fehlend : chaque Baustellenbox sans LN (BoxCard), ses jours manquants en puces qui ouvrent leur carte ; en pied,
//     repliés : les boxes déjà faites, les autres semaines, les trous du plan, le ménage ;
//   · re : les jours qui ont leur LN mais pas leur RE ;
//   · entscheidungen : les jours décidés (angenommen / abgelehnt), repliés.
//  PAIE : aucun taux, aucun montant, aucune Zeiterfassung ne passe ici.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { LnSec } from "./LnSec.jsx";
import { nachBaustelle, ausDateien } from "../lnStruktur.js";
import { DAYS_S, dateLabel } from "../../../lib/dates.js";

/** Le jour d'une entrée, comme la carte le dit (« Mo 09.11.26 »). */
const tagWort = (e) => `${e && e.d != null && DAYS_S[e.d] ? tt(DAYS_S[e.d]) : ""} ${e && e.dd instanceof Date ? dateLabel(e.dd) : ""}`.trim();

const LEER = Object.freeze({ karten: [], anfragen: [], dossiers: [], anzahl: 0 });

/** Un bloc replié ; son contenu n'est rendu (donc lu) qu'une fois ouvert. */
export function Aufklapp({ titel, anker, n = 0, start = false, children }) {
  const [auf, setAuf] = useState(!!start);
  return (
    <details className="ln-done ln-struktur-mehr" data-anker={anker} open={auf} onToggle={(ev) => setAuf(!!(ev.currentTarget && ev.currentTarget.open))}>
      <summary className="fns">{tt(titel)}{n > 0 ? ` (${n})` : ""}</summary>
      {auf ? (typeof children === "function" ? children() : children) : null}
    </details>);
}

/** Une ligne de la file : le jour, sa Baustelle, son fichier ; ouverte, la carte entière (tous les gestes d'hier). */
function TagZeile({ e, karte, start = false }) {
  const [auf, setAuf] = useState(!!start);
  const was = [tagWort(e), e.kunde, e.anr].filter(Boolean).join(" · ");
  return (
    <details className="ln-struktur-zeile" data-anker="ln.struktur.zeile" data-key={e.key} open={auf} onToggle={(ev) => setAuf(!!(ev.currentTarget && ev.currentTarget.open))}>
      <summary>
        <b>{was || e.key}</b>
        {e.fname ? <span className="fns"> · 📎 {e.fname}</span> : null}
        <span className="ln-struktur-mehr-ic" aria-hidden="true"> …</span>
      </summary>
      {auf ? karte(e) : null}
    </details>);
}

/** Les jours d'une box sans LN, en puces ; une puce ouvre la carte du jour. */
function FehlTage({ tage, karte }) {
  const [offen, setOffen] = useState("");
  if (!tage.length) return null;
  const e = tage.find((t) => t.key === offen);
  return (
    <div className="ln-struktur-tage" data-anker="ln.struktur.fehltage">
      <span className="fns">{tt("Tage ohne LN")}:</span>
      {tage.map((t) => (
        <button key={t.key} type="button" className={"wchip" + (t.key === offen ? " on" : "")} aria-pressed={t.key === offen}
          data-key={t.key} onClick={() => setOffen(t.key === offen ? "" : t.key)}>{tagWort(t) || t.key}</button>))}
      {e ? karte(e) : null}
    </div>);
}

export default function LnStrukturSicht({
  seg, wocheTag = "", file, liste = [], arbeit = [], boxArbeit = [], boxen = [], boxBilanz = {}, karte, boxKarte, fokusKey = "",
  anfragen = null, zurueck = null, zurueckDossiers = null, klaerungen = null /* { n, knoten } */, pruefHilfe = null, postfach = null,
  andereWochen = null, planLuecken = null, menage = null,
}) {
  const f = file || LEER;
  // les fichiers déjà dans la file (cartes, envois de MA, retours signés) : l'Eingang du Postfach ne les remontre pas
  const aus = useMemo(() => ausDateien(f, zurueckDossiers), [f, zurueckDossiers]);
  const L = Array.isArray(liste) ? liste : [];

  if (seg === "pruefen") {
    const gruppen = nachBaustelle(f.karten);
    // un lien (cloche, recherche) vers un jour qui n'est pas dans la file : la carte, en tête, ouverte
    const ziel = fokusKey && !f.karten.some((e) => e.key === fokusKey) ? L.find((e) => e.key === fokusKey) : null;
    return (<>
      <LnSec n="📥" t={`Zu prüfen · ${wocheTag}`} anker="ln.struktur.pruefen"
        sub="Eingegangene Leistungsnachweise dieser Woche, je Baustelle und Tag, jeder einmal. Eine Zeile öffnet den Nachweis mit allen Werkzeugen: ansehen, annehmen, ablehnen, zuordnen.">
        {ziel ? <div data-anker="ln.struktur.ziel">{karte(ziel)}</div> : null}
        {gruppen.length
          ? gruppen.map((g) => (
            <div key={g.key} className="ln-struktur-gruppe" data-anker="ln.struktur.baustelle">
              <h4 className="ln-struktur-gruppe-t">{g.titel} <span className="fns">({g.eintraege.length})</span></h4>
              {g.eintraege.map((e) => <TagZeile key={e.key} e={e} karte={karte} start={e.key === fokusKey} />)}
            </div>))
          : <div className="okrow">✓ <span>{tt("Nichts zu prüfen in dieser Woche.")}</span></div>}
      </LnSec>
      {f.anfragen.length > 0 && typeof anfragen === "function" ? anfragen(f.anfragen) : null}
      {zurueck}
      {typeof postfach === "function" &&
        <Aufklapp titel="Postfach · Eingang (noch nicht in der Liste oben)" anker="ln.struktur.postfach-eingang">{() => postfach(aus)}</Aufklapp>}
      {klaerungen && <Aufklapp titel="Offene Klärungen — Schicht bereits vollständig" anker="ln.struktur.klaerungen" n={klaerungen.n || 0}>{() => klaerungen.knoten}</Aufklapp>}
      {pruefHilfe && <Aufklapp titel="Womit anfangen? Hinweise zur Prüfung" anker="ln.struktur.pruefhilfe">{() => pruefHilfe}</Aufklapp>}
    </>);
  }

  if (seg === "fehlend") {
    const fehlTage = (bi) => L.filter((e) => e.bi === bi && e.needsLn);
    const mitBox = new Set(boxArbeit.map((b) => b.bi));
    const rest = L.filter((e) => e.needsLn && !mitBox.has(e.bi));
    const fertig = boxen.filter((b) => b.zaehlt && !b.needsLn);
    return (<>
      <LnSec n="🔎" t={`Fehlend · ${wocheTag}`} anker="ln.struktur.fehlend"
        actions={<span className="conf-pill">{boxBilanz.komplett || 0}/{boxBilanz.gesamt || 0} {tt("Boxen komplett")}</span>}
        sub="Je Baustelle der Leistungszeitraum ohne Leistungsnachweis. Anfordern, erinnern oder einen erhaltenen Nachweis zuordnen. Die Tage ohne LN öffnen ihre Karte.">
        {boxArbeit.length
          ? boxArbeit.map((box) => (
            <div key={box.key} className="ln-struktur-box" data-key={box.key}>
              {boxKarte(box)}
              <FehlTage tage={fehlTage(box.bi)} karte={karte} />
            </div>))
          : <div className="okrow">✓ <span>{tt("Alle Baustellenboxen dieser Woche haben ihren LN-Zeitraum zugeordnet.")}</span></div>}
        {rest.length > 0 && <FehlTage tage={rest} karte={karte} />}
      </LnSec>
      {fertig.length > 0 && <Aufklapp titel="Bereits zugeordnete Boxen" anker="ln.struktur.fertig" n={fertig.length}>{() => fertig.map((box) => boxKarte(box))}</Aufklapp>}
      {andereWochen}
      {planLuecken}
      {menage && <Aufklapp titel="Aufräumen" anker="ln.struktur.menage">{() => menage}</Aufklapp>}
    </>);
  }

  if (seg === "re") {
    const reTage = (Array.isArray(arbeit) ? arbeit : []).filter((e) => e.needsRe && !e.needsLn);
    return (
      <LnSec n="RE" t={`RE setzen · ${wocheTag}`} anker="ln.struktur.re"
        sub="Tage mit Leistungsnachweis, aber ohne Rechnungsfreigabe.">
        {reTage.length
          ? reTage.map((e) => <TagZeile key={e.key} e={e} karte={karte} start={e.key === fokusKey} />)
          : <div className="okrow">✓ <span>{tt("Alle Tage mit LN haben ihre RE.")}</span></div>}
      </LnSec>);
  }

  if (seg === "entscheidungen") {
    const entschieden = L.filter((e) => e.lnStatus === "akzeptiert" || e.lnStatus === "abgelehnt");
    return (
      <LnSec n="✓" t={`Entscheidungen · ${wocheTag}`} anker="ln.struktur.entscheidungen"
        sub="Angenommene und abgelehnte Leistungsnachweise dieser Woche. Eine Zeile öffnet die Karte (zurücknehmen, Datei ansehen).">
        {entschieden.length
          ? entschieden.map((e) => <TagZeile key={e.key} e={e} karte={karte} start={e.key === fokusKey} />)
          : <div className="okrow"><span>{tt("Noch keine Entscheidung in dieser Woche.")}</span></div>}
      </LnSec>);
  }
  return null;
}

/** Le contact d'une carte, replié (sous AN : le téléphone et le mail ne prennent plus deux lignes par carte). */
export function KontaktZu({ tel, mail, href = {} }) {
  if (!tel && !mail) return null;
  return (
    <details className="ln-contact ln-contact-zu" data-anker="ln.struktur.kontakt">
      <summary className="linkbtn">{tt("Kontakt")}</summary>
      {tel && <a className="linkbtn" href={href.tel ? href.tel(tel) : `tel:${tel}`}>📞 {tel}</a>}
      {mail && <a className="linkbtn" href={href.mail ? href.mail(mail) : `mailto:${mail}`}>✉ {mail}</a>}
    </details>);
}
