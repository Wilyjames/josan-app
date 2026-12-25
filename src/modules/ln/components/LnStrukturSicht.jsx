// ============================================================
//  LN · LES QUATRE SOUS-ONGLETS NEUFS DE LA NOUVELLE STRUCTURE (M9, 03.12, lot LN-STRUKTUR C ; clé ln:struktur_1203, AUS).
//  Monté par LnManagementView SEULEMENT sous AN, et seulement pour l'onglet ouvert (une zone fermée n'est pas rendue).
//
//  RIEN N'EST REFAIT ICI : les gestes sont ceux d'hier, rendus par les MÊMES cartes (EintragCard, BoxCard — `karte`,
//  `boxKarte`, fermetures de la vue avec ses droits), les mêmes panneaux (MaAnfragen, Zurückgemeldete, LnPruefPanel,
//  LnPostfach, LnPlanLuecken, LnMenagePanel), passés par la vue. Ce fichier ne fait que les RANGER :
//   · pruefen : la file « Zu prüfen » (zuPruefenFile) — Baustelle → jour, une ligne par jour qui ouvre la carte entière ;
//     puis les envois des MA (dédoublonnés), les retours signés, l'Eingang du Postfach (replié ; lu seulement à
//     l'ouverture ; sans les fichiers déjà dans la file), les Klärungen restées ouvertes ;
//   · fehlend : chaque Baustellenbox sans LN (BoxCard, encart Vorschlag rangé — C-2), ses jours manquants en puces qui
//     ouvrent leur carte ; repliées dessous, les boxes qui ont leur LN mais pas leur RE ; en pied,
//     repliés : les boxes déjà faites, les trous du plan, le ménage ;
//   · re : les jours qui ont leur LN mais pas leur RE ;
//   · entscheidungen : les jours décidés (angenommen / abgelehnt), repliés.
//  PAIE : aucun taux, aucun montant, aucune Zeiterfassung ne passe ici.
// ============================================================
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { LUECKE_TEXT } from "../../../lib/planUngelesen.js";
import { LnSec } from "./LnSec.jsx";
import { mgmtBilanz } from "../management.js";
import { nachBaustelle, ausDateien, erledigtWerWann, gleicheMenge, entscheidungFehlt, istEntschieden, entscheidungsRec } from "../lnStruktur.js";
import { lnRecAkzeptiert } from "../logic.js"; import { lnOffenSatz } from "../lnZahlen1223.js";
import { ErledigtHuelle } from "./LnErledigt.jsx"; import LnLage from "./LnLage.jsx"; import { lnLageAn } from "../lnLage1223.js";
import { DAYS_S, dateLabel } from "../../../lib/dates.js"; import LnIkon from "./LnIkon.jsx"; import ZwillingHier from "../../../components/loesen/ZwillingHier.jsx"; import { lnSachen } from "../zwillingLn1225.js"; import ImZwilling from "../../../components/loesen/ImZwilling.jsx"; import { folgenVorGesteAn } from "../../zwillingFolgen/schalter.js";   // M13 (04.12) format LN

/** Le jour d'une entrée, comme la carte le dit (« Mo 09.11.26 »). */
const tagWort = (e) => `${e && e.d != null && DAYS_S[e.d] ? tt(DAYS_S[e.d]) : ""} ${e && e.dd instanceof Date ? dateLabel(e.dd) : ""}`.trim();
/** Revue M3 (03.12) ③ : jamais la clé brute d'un jour à l'écran — sans libellé, « Tag unbekannt ». */
export const tagText = (e) => tagWort(e) || tt("Tag unbekannt");

const LEER = Object.freeze({ karten: [], anfragen: [], dossiers: [], dossiersAndereWochen: [], anzahl: 0, andereWochen: 0, postfachAndereWochen: 0 });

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
function TagZeile({ e, karte, start = false, zusatz = null, baustelle = false }) {
  const [auf, setAuf] = useState(!!start);
  const was = [tagText(e), baustelle ? e.title : "", !baustelle || e.kunde !== e.title ? e.kunde : "", e.anr].filter(Boolean).join(" · ");
  return (
    <details className="ln-struktur-zeile" data-anker="ln.struktur.zeile" data-key={e.key} open={auf} onToggle={(ev) => setAuf(!!(ev.currentTarget && ev.currentTarget.open))}>
      <summary>
        <b>{was}</b>
        {e.fname ? <span className="fns ln-struktur-datei"><LnIkon name="anhang" />{e.fname}</span> : null}
        {zusatz ? <span className="fns ln-struktur-erledigt-was"> · {zusatz}</span> : null}
        <span className="ln-struktur-mehr-ic" aria-hidden="true"> …</span>
      </summary>
      {auf ? karte(e) : null}{auf && e.lnStatus === "eingereicht" && folgenVorGesteAn() && lnSachen([e]).length ? <p className="no-print"><ImZwilling loesen={{ ursache: "ln", dinge: lnSachen([e]).map((d) => ({ ...d, grund: "eingereicht, noch nicht geprüft" })) }} titel="Leistungsnachweis prüfen" ort={e.title || ""} klasse="linkbtn" /></p> : null}
    </details>);
}

/** Les jours d'une box sans LN, en puces ; une puce ouvre la carte du jour. Ce qui n'a pas encore eu lieu a sa propre ligne (S5 23.12). */
const STAENDE = [["fehlt", "Tage ohne LN"], ["pruefen", "Noch zu prüfen"], ["kommt", "Kommen noch"]];
function FehlTage({ tage, karte }) {
  return <>{STAENDE.map(([st, titel]) => <FehlZeile key={st} stand={st} titel={titel} karte={karte} tage={tage.filter((t) => (t.lnStand || "fehlt") === st)} />)}</>;
}
function FehlZeile({ tage, karte, titel, stand }) {
  const [offen, setOffen] = useState("");
  if (!tage.length) return null;
  const e = tage.find((t) => t.key === offen);
  return (
    <div className="ln-struktur-tage" data-anker="ln.struktur.fehltage" data-stand={stand}>
      <span className="fns">{tt(titel)}:</span>
      {tage.map((t) => (
        <button key={t.key} type="button" className={"wchip" + (t.key === offen ? " on" : "")} aria-pressed={t.key === offen}
          data-key={t.key} onClick={() => setOffen(t.key === offen ? "" : t.key)}>{tagText(t)}</button>))}
      {e ? karte(e) : null}
      {stand === "fehlt" ? <ZwillingHier ursache="ln" dinge={lnSachen(tage)} satz="Ohne Leistungsnachweis kann für diese Tage keine Rechnung raus." titel="Leistungsnachweis fehlt" ort={tage[0].title || ""} /> : null}
    </div>);
}

export default function LnStrukturSicht({
  seg, wocheTag = "", file, liste = [], arbeit = [], boxArbeit = [], boxen = [], boxBilanz = {}, karte, boxKarte, fokusKey = "",
  anfragen = null, zurueck = null, zurueckDossiers = null, postfachGelesen = true, postfachFehler = "", onSeg = null,
  klaerungen = null /* { n, knoten } */, postfach = null, projekte = null,
  planUnvolln = null, menage = null, onAnmahnen = null, anmahnenGesperrt = false,
}) {
  const lnGefallen = !!useLeseFehler("state:ln");   // 23.12. : « Nichts zu prüfen » nur, wenn die LN gelesen sind
  const f = file || LEER;
  // les fichiers déjà dans la file (cartes, envois de MA, retours signés) : l'Eingang du Postfach ne les remontre pas
  // revue M3 (03.12) ④ : l'objet `file` est recalculé à chaque rendu de la vue ; l'ensemble, lui, ne change que si son CONTENU
  // change — le même objet est rendu tant que les fichiers sont les mêmes (l'Eingang du Postfach ne se re-rend pas pour rien)
  const ausRef = useRef(null);
  const ausNeu = useMemo(() => ausDateien(f, zurueckDossiers), [f.karten, f.anfragen, f.dossiersAndereWochen, zurueckDossiers]);   // revue C-3 ④
  if (!gleicheMenge(ausRef.current, ausNeu)) ausRef.current = ausNeu;
  const aus = ausRef.current;
  const L = Array.isArray(liste) ? liste : [];

  if (seg === "pruefen") {
    const gruppen = nachBaustelle(f.karten);
    // un lien (cloche, recherche) vers un jour qui n'est pas dans la file : la carte, en tête, ouverte
    const ziel = fokusKey && !f.karten.some((e) => e.key === fokusKey) ? L.find((e) => e.key === fokusKey) : null;
    // C-2 (a) : la file compte TOUTES ses sources — cartes, envois de MA, retours signés, Eingang du Postfach (dédoublonnés) ;
    // tant que le Postfach n'est pas lu (ou refuse), jamais « Nichts zu prüfen ✓ »
    const zr = Array.isArray(zurueckDossiers) ? zurueckDossiers : [];
    const zurueckInFile = f.dossiers.filter((d) => zr.includes(d));
    const eingangInFile = f.dossiers.filter((d) => !zr.includes(d));
    const vollstaendig = postfachGelesen && !postfachFehler;
    // la règle « erledigt » (03.12) : ce qui a été décidé cette semaine sort de la file et descend dans « ✓ Erledigt »
    // revue M3 (03.12) ② : « angenommen » = le MÊME juge que LnZentrale (lnRecAkzeptiert) ; « abgelehnt » : la décision est prise
    const entschieden = L.filter(istEntschieden);
    return (<>
      {lnLageAn() ? <LnLage liste={L} file={f} gelesen={vollstaendig} onSeg={onSeg} /> : null}
      <LnSec n="📥" t={`Zu prüfen · ${wocheTag}`} anker="ln.struktur.pruefen"
        sub="Eingegangene Leistungsnachweise dieser Woche, je Baustelle und Tag, jeder einmal. Eine Zeile öffnet den Nachweis mit allen Werkzeugen: ansehen, annehmen, ablehnen, zuordnen.">
        {ziel ? <div data-anker="ln.struktur.ziel">{karte(ziel)}</div> : null}
        {gruppen.map((g) => (
          <div key={g.key} className="ln-struktur-gruppe" data-bi={g.eintraege[0] && g.eintraege[0].bi} data-anker="ln.struktur.baustelle">
            <h4 className="ln-struktur-gruppe-t">{g.titel} <span className="fns">({g.eintraege.length})</span></h4>
            {g.eintraege.map((e) => <TagZeile key={e.key} e={e} karte={karte} start={e.key === fokusKey} zusatz={entscheidungFehlt(e) ? tt("Entscheidung fehlt") : null} />)}
          </div>))}
        {f.anzahl === 0 && (vollstaendig && !lnGefallen
          ? <div className="okrow" data-anker="ln.struktur.nichts">✓ <span>{tt("Nichts zu prüfen in dieser Woche.")}</span></div>
          : <div className="fns" role="status" data-anker="ln.struktur.postfach-unbekannt">{lnGefallen ? tt(LUECKE_TEXT) : postfachFehler ? `${tt("Postfach nicht lesbar")}: ${postfachFehler}` : tt("Postfach wird gelesen …")}</div>)}
        {f.andereWochen > 0 &&
          <div className="fns" data-anker="ln.struktur.andere-wochen">+{f.andereWochen} {tt(f.andereWochen === 1 ? "Einreichung von Mitarbeitern in einer anderen Woche" : "Einreichungen von Mitarbeitern in anderen Wochen")}
            {typeof onSeg === "function" && <> <button type="button" className="linkbtn" onClick={() => onSeg("ar")}>→ {tt("Ausgabe · Rückgabe")}</button></>}</div>}
        {f.postfachAndereWochen > 0 &&
          <div className="fns" data-anker="ln.struktur.postfach-andere-wochen">+{f.postfachAndereWochen} {tt(f.postfachAndereWochen === 1 ? "Postfach-Eingang aus einer anderen Woche" : "Postfach-Eingänge aus anderen Wochen")}
            {typeof onSeg === "function" && <> <button type="button" className="linkbtn" onClick={() => onSeg("postfach")}>→ {tt("Postfach")}</button></>}</div>}
      </LnSec>
      {f.anfragen.length > 0 && typeof anfragen === "function" ? anfragen(f.anfragen) : null}
      {(postfachFehler || zurueckInFile.length > 0) && typeof zurueck === "function" ? zurueck(zurueckInFile) : null}
      {typeof postfach === "function" &&
        <Aufklapp titel="Postfach · Eingang (noch nicht in der Liste oben)" anker="ln.struktur.postfach-eingang" n={vollstaendig ? eingangInFile.length : 0}>{() => postfach(aus)}</Aufklapp>}
      {klaerungen && <Aufklapp titel="Offene Klärungen — Schicht bereits vollständig" anker="ln.struktur.klaerungen" n={klaerungen.n || 0}>{() => klaerungen.knoten}</Aufklapp>}
      {entschieden.length > 0 &&
        <ErledigtHuelle n={entschieden.length} anker="ln.struktur.erledigt-pruefen">
          {entschieden.map((e) => <TagZeile key={e.key} e={e} karte={karte} start={e.key === fokusKey}
            zusatz={`${tt(e.lnStatus === "akzeptiert" ? "angenommen" : "abgelehnt")}${erledigtWerWann(entscheidungsRec(e)) ? ` · ${erledigtWerWann(entscheidungsRec(e))}` : ""}${e.lnStatus === "abgelehnt" ? ` · → ${tt("neuer LN unter Fehlend")}` : ""}`} />)}
        </ErledigtHuelle>}
    </>);
  }

  // 24.12.2026 (ordre du Chef) : l'endroit réservé aux LN préparés des projets Büro, à un clic ; avant, sous Archiv › Postfach › Projekte (qui reste)
  if (seg === "projekte") {
    return (
      <LnSec n="📥" t="Vorbereitete Leistungsnachweise der Projekte" anker="ln.struktur.projekte"
        sub="Je Büro-Projekt: zuerst die vorbereiteten Leistungsnachweise, dann die unterschriebenen zum Prüfen, darunter, zugeklappt, alle anderen nach Kalenderwoche.">
        {typeof projekte === "function" ? projekte() : null}
      </LnSec>);
  }

  if (seg === "fehlend") {
    const fehlTage = (bi) => L.filter((e) => e.bi === bi && e.needsLn);
    const mitBox = new Set(boxArbeit.map((b) => b.bi));
    const rest = L.filter((e) => e.needsLn && !mitBox.has(e.bi)), nurKommt = (t) => t.length > 0 && t.every((e) => e.lnStand === "kommt");
    // C-2 : « Fehlend » = les boxes SANS LN (le chiffre de la tête : boxBilanz.ohneLn) ; la règle « erledigt » (03.12) : une box
    // dont le LN est zugeordnet sort de la liste et descend dans « ✓ Erledigt » (son RE manquant, s'il manque, est à faire dans
    // Abrechnung) — repliée, non paresseuse : « Zuordnung aufheben » reste dans la page, avec son droit
    // S5 23.12 : une box dont aucune Schicht n'est finie ne manque pas encore ; elle attend repliée sous « Kommen noch », avec ses gestes
    const alleOhne = boxArbeit.filter((b) => b.needsLn), spaeter = alleOhne.filter((b) => nurKommt(fehlTage(b.bi))), ohneLn = alleOhne.filter((b) => !spaeter.includes(b));
    const jetztRest = nurKommt(rest) ? [] : rest, spaeterRest = nurKommt(rest) ? rest : [], stand = lnOffenSatz(mgmtBilanz(L));
    const erledigt = boxen.filter((b) => (b.nachweisPflichtig ?? b.zaehlt) && !b.needsLn);
    return (<>
      <LnSec n="🔎" t={`Fehlend · ${wocheTag}`} anker="ln.struktur.fehlend"
        actions={<>{typeof onAnmahnen === "function" &&
          <button type="button" className="btn-dark no-print" data-anker="ln.kopf-anmahnen" disabled={!!anmahnenGesperrt} title={anmahnenGesperrt ? tt("Keine Berechtigung") : undefined} onClick={onAnmahnen}><LnIkon name="uhr" />{tt("Fehlende anmahnen")}</button>}
          <span className="conf-pill">{boxBilanz.komplett || 0}/{boxBilanz.gesamt || 0} {tt("Boxen komplett")}</span></>}
        sub="Je Baustelle der Leistungszeitraum ohne Leistungsnachweis. Anfordern, erinnern oder einen erhaltenen Nachweis zuordnen. Die Tage ohne LN öffnen ihre Karte.">
        {stand ? <p className="fns" role="status" data-anker="ln.struktur.stand">{stand}</p> : null}
        {ohneLn.length
          ? ohneLn.map((box) => (
            <div key={box.key} className="ln-struktur-box" data-bi={box.bi} data-key={box.key}>
              {boxKarte(box)}
              <FehlTage tage={fehlTage(box.bi)} karte={karte} />
            </div>))
          : <div className="okrow">✓ <span>{tt(spaeter.length || spaeterRest.length ? "Für jede beendete Schicht dieser Woche ist ein Leistungsnachweis da." : "Alle Baustellenboxen dieser Woche haben ihren Leistungsnachweis.")}</span></div>}
        {jetztRest.length > 0 && <FehlTage tage={jetztRest} karte={karte} />}
      </LnSec>
      {spaeter.length + spaeterRest.length > 0 && <Aufklapp titel="Kommen noch: die Schicht ist nicht beendet" anker="ln.struktur.kommt" start n={spaeter.reduce((s, b) => s + fehlTage(b.bi).length, spaeterRest.length)}>{() => <>
        {spaeter.map((box) => <div key={box.key} className="ln-struktur-box" data-bi={box.bi} data-key={box.key}>{boxKarte(box)}<FehlTage tage={fehlTage(box.bi)} karte={karte} /></div>)}
        {spaeterRest.length > 0 && <FehlTage tage={spaeterRest} karte={karte} />}</>}</Aufklapp>}
      {planUnvolln}
      {menage && <Aufklapp titel="Aufräumen" anker="ln.struktur.menage">{() => menage}</Aufklapp>}
      {erledigt.length > 0 &&
        <ErledigtHuelle n={erledigt.length} anker="ln.struktur.erledigt-fehlend">
          {erledigt.map((box) => <div key={box.key} className="ln-struktur-box" data-bi={box.bi} data-key={box.key}>{boxKarte(box)}</div>)}
        </ErledigtHuelle>}
    </>);
  }

  if (seg === "re") {
    const reTage = (Array.isArray(arbeit) ? arbeit : []).filter((e) => e.needsRe && !e.needsLn);
    // la règle « erledigt » : un jour dont le RE est gesetzt sort de la liste et descend dans « ✓ Erledigt »
    const reErledigt = L.filter((e) => (e.nachweisPflichtig ?? e.zaehlt) && !e.needsRe);
    return (<>
      <LnSec n="💶" t={`RE setzen · ${wocheTag}`} anker="ln.struktur.re"
        sub="Tage mit Leistungsnachweis, aber ohne Rechnungsfreigabe.">
        {reTage.length
          ? reTage.map((e) => <TagZeile key={e.key} baustelle e={e} karte={karte} start={e.key === fokusKey} />)
          : <div className="okrow">✓ <span>{tt("Alle Tage mit LN haben ihre RE.")}</span></div>}
      </LnSec>
      {reErledigt.length > 0 &&
        <ErledigtHuelle n={reErledigt.length} anker="ln.struktur.erledigt-re">
          {reErledigt.map((e) => <TagZeile key={e.key} baustelle e={e} karte={karte} start={e.key === fokusKey} zusatz={tt("RE gesetzt")} />)}
        </ErledigtHuelle>}
    </>);
  }

  if (seg === "entscheidungen") {
    // revue M3 (03.12) ② : « angenommen » = le MÊME juge que LnZentrale (lnRecAkzeptiert) ; « abgelehnt » : la décision est prise
    const entschieden = L.filter(istEntschieden);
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
