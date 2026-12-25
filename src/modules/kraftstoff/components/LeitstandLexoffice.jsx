// ============================================================
//  M3 (12.12.2026) — l'onglet « Lexoffice » du Kraftstoff-Leitstand (clé kraftstoff:lexoffice_tab_1212, AUS : jamais
//  monté). Tout l'envoi vers Lexware Office au même endroit : les nombres par état, puis les compartiments — Bereit zum
//  Senden, Im Versand, Fehlgeschlagen (motif, reprise), Bereits in Lexoffice (décider), Gesendet (date, numéro, id du
//  voucher), Nicht gesendet — et, en pied, les outils d'hier (Abgleich, API-Schlüssel), déplacés tels quels.
//  Les gestes sont ceux du composant LexofficeStatus d'hier (`knoepfe` : ses boutons seulement, `nurTeil` : une unité) —
//  aucun appel neuf ; la lecture est la file partagée de lexofficeStatus.js. Feuille : kf-lexoffice-1212.css, bornée
//  sous [data-kf-lx="1212"]. Fiche : docs/schalter/kraftstoff-lexoffice-tab-1212.md
// ============================================================
import KopfWocheZeile from "./KopfWocheZeile.jsx"; import { useEffect, useMemo, useRef, useState } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";
import { tt } from "../../../i18n.js";
import { istAdmin } from "../../../lib/roles.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import LexofficeStatus from "./LexofficeStatus.jsx";
import LexofficeAbgleich from "./LexofficeAbgleich.jsx";
import LexofficeSchluessel from "./LexofficeSchluessel.jsx";
import { lexofficeKarte, lexofficeVeraltet, lexofficeSchonDaAn, darfFreigeben } from "../lexofficeStatus.js";
import { useLexofficeKarte } from "../lexofficeTabKarte.js";
import { lexofficeSchluesselAn } from "../lexofficeSchluessel.js";
import { LX_FAECHER, lexofficeTabDaten, lxDetails, lxHinweise } from "../lexofficeTab1212.js";
import "../kf-lexoffice-1212.css";
import GeldAutopilotKarte from "./GeldAutopilotKarte.jsx";   // AUTO-GELD 14.12 : autopilot:geld_1214 + zwilling:autopilot_1214 (AUS : rien de monté)

const GESENDET_ZUERST = 8;   // au-delà, « Alle anzeigen »

const UHR = (() => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hour12: false }); } catch { return null; } })();

function Zeile({ e, fokus, drole, schreibRechte, toast, nachher }) {
  const ton = LX_FAECHER.find((f) => f.id === e.fach).ton;
  const details = lxDetails(e.z, e.fach);
  const hinweise = lxHinweise(e.z).filter((h) => !details.some((d) => d.v === h));
  const sub = [e.datum && tt("Beleg vom") + " " + e.datum, e.anhaenge ? `${e.anhaenge} ${tt(e.anhaenge === 1 ? "Anhang" : "Anhänge")}` : null,
    e.bezeichnung && e.bezeichnung !== e.name ? "„" + e.bezeichnung + "“" : null].filter(Boolean).join(" · ");
  return (
    <li className="kflx-zeile" data-fach={e.fach} data-ton={ton} data-beleg={String(e.belegId)} data-fokus={fokus ? "ja" : undefined} tabIndex={-1}
      data-anker="kraftstoff.lexoffice-tab-zeile">
      <div className="kflx-z-kopf">
        <div className="kflx-z-wer">
          <span className="kflx-z-name">{e.name}{e.teilNr ? <span className="kflx-z-teil">{tt("Teil")} {e.teilNr}</span> : null}</span>
          {sub && <span className="kflx-z-sub">{sub}</span>}
        </div>
        <span className="kflx-badge" data-ton={ton} data-anker="kraftstoff.lexoffice-tab-status">{tt(e.kurz)}</span>
        <span className="kflx-z-betrag" data-anker="kraftstoff.lexoffice-tab-betrag">{e.betragText}</span>
      </div>
      {details.length > 0 && <dl className="kflx-z-info">
        {details.map((d) => <div key={d.k} className="kflx-z-feld" data-art={d.art || undefined}>
          <dt>{tt(d.k)}</dt><dd title={d.art === "mono" ? d.v : d.code ? tt("Für den Support") + ": " + d.code : undefined} data-anker={"kraftstoff.lexoffice-tab-" + d.k.toLowerCase().replace(/[^a-z]+/g, "-")}>{d.art === "mono" ? d.v : tt(d.v)}</dd>
        </div>)}
      </dl>}
      {hinweise.length > 0 && <ul className="kflx-z-hinweise" role="note">{hinweise.map((h) => <li key={h}><LinienIcon name="alert" size={14} /> {tt(h)}</li>)}</ul>}
      <div className="kflx-z-akt no-print">
        <LexofficeStatus knoepfe nurTeil={e.teilId} belegId={e.belegId} beleg={e.beleg} name={e.name} drole={drole} schreibRechte={schreibRechte} toast={toast} nachher={nachher} />
      </div>
    </li>
  );
}

function Fach({ f, eintraege, fokus, offen = true, kinder }) {
  const [alle, setAlle] = useState(false);
  const zeigen = f.id === "gesendet" && !alle && !fokus ? eintraege.slice(0, GESENDET_ZUERST) : eintraege;
  const kopf = (<>
    <span className="kflx-punkt" data-ton={f.ton} aria-hidden="true" />
    <h3 className="kflx-fach-t">{tt(f.titel)}</h3>
    <span className="kflx-fach-n">{eintraege.length}</span>
    <span className="kflx-fach-u">{tt(f.unter)}</span>
  </>);
  const liste = (<>
    <ol className="kflx-liste">{zeigen.map(kinder)}</ol>
    {zeigen.length < eintraege.length && <button type="button" className="kflx-mehr" onClick={() => setAlle(true)}>
      {tt("Alle anzeigen")} ({eintraege.length})</button>}
  </>);
  if (!offen) return (<details className="kflx-fach" data-fach={f.id} data-anker={"kraftstoff.lexoffice-tab-fach-" + f.id} open={!!fokus || undefined}>
    <summary className="kflx-fach-kopf">{kopf}</summary>{liste}</details>);
  return (<section className="kflx-fach" data-fach={f.id} data-anker={"kraftstoff.lexoffice-tab-fach-" + f.id}>
    <header className="kflx-fach-kopf">{kopf}</header>{liste}</section>);
}

const LEER_FILTER = {
  bereit: "Nichts wartet auf die Freigabe.", versand: "Gerade ist nichts unterwegs.", fehler: "Keine Fehler — alles ist angekommen.",
  bereits: "Kein Beleg wartet auf eine Entscheidung.", gesendet: "Noch nichts an Lexoffice gesendet.", abgelegt: "Nichts abgelegt.",
};

export default function LeitstandLexoffice({ lt, drole = null, schreibRechte = null, toast = null, mitarbeiter = [], fokus = null, startKarte = null, wochenFilter = null }) {   // startKarte : bancs (rendu serveur)
  const { karte: geladen, stand, setKarte } = useLexofficeKarte(!startKarte);
  const karte = startKarte || geladen;
  const [filter, setFilter] = useState("alle");
  const [busy, setBusy] = useState(false);
  const wurzel = useRef(null);
  const anfragen = lt && lt.anfragen;
  const daten = useMemo(() => lexofficeTabDaten(karte, anfragen || [], { mitarbeiter }), [karte, anfragen, mitarbeiter]);
  const fokusId = fokus != null ? String(fokus) : null;
  useEffect(() => {
    if (!fokusId || daten.laedt || !wurzel.current) return;
    setFilter("alle");
    const el = [...wurzel.current.querySelectorAll(".kflx-zeile")].find((x) => x.getAttribute("data-beleg") === fokusId);
    if (el) { try { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); } catch { /* vieux navigateur */ } }
  }, [fokusId, daten.laedt]);
  const nachher = () => { setKarte(lexofficeKarte()); lexofficeVeraltet().catch(() => {}); };
  const neuLaden = () => {
    setBusy(true);
    lexofficeVeraltet().then((k) => { if (k) setKarte(k); }).catch(() => {}).finally(() => setBusy(false));
  };
  const darf = darfFreigeben(drole, schreibRechte);
  const zeile = (e) => <Zeile key={e.key} e={e} fokus={fokusId != null && String(e.belegId) === fokusId} drole={drole} schreibRechte={schreibRechte} toast={toast} nachher={nachher} />;
  // 25.12.2026 (Chef) : die Woche im Kopf ordnet die Zeilen nach dem Belegdatum ; die Kacheln zählen weiter alles, ein angesprungener Beleg bleibt in Sicht.
  const nurWoche = (liste) => (wochenFilter && !fokusId ? wochenFilter.nur(liste, (e) => e.z.beleg_datum) : liste);
  const sichtbar = LX_FAECHER.filter((f) => (filter === "alle" ? daten.zahlen[f.id] > 0 : f.id === filter));
  return (
    <section className="kflx" data-kf-lx="1212" data-anker="kraftstoff.lexoffice-tab" ref={wurzel} aria-busy={daten.laedt || busy ? "true" : undefined}>
      <header className="kflx-kopf">
        <div className="kflx-kopf-text">
          <span className="kflx-ueber">Lexware Office</span>
          <h2 className="kflx-titel">{tt("Lexoffice")}</h2>
          <p className="kflx-satz">{tt("Alles zum Versand der Tankbelege an einem Ort: freigeben, verfolgen, Fehler beheben.")}</p>
        </div>
        <div className="kflx-kopf-akt no-print">
          {stand && UHR && <span className="kflx-stand" data-anker="kraftstoff.lexoffice-tab-stand">{tt("Stand")} {UHR.format(new Date(stand))}</span>}
          <button type="button" className="kflx-knopf" data-anker="kraftstoff.lexoffice-tab-neu" disabled={busy || daten.laedt} onClick={neuLaden}>
            <LinienIcon name="sync" size={15} /> {tt("Aktualisieren")}</button>
        </div>
      </header>
      <GeldAutopilotKarte />

      <div className="kflx-zahlen" role="group" aria-label={tt("Nach Status filtern")} data-anker="kraftstoff.lexoffice-tab-zahlen">
        <button type="button" className="kflx-kachel" data-ton="alle" aria-pressed={filter === "alle"} onClick={() => setFilter("alle")}>
          <span className="kflx-kachel-n">{daten.laedt ? "–" : daten.gesamt}</span><span className="kflx-kachel-t">{tt("Alle")}</span></button>
        {LX_FAECHER.map((f) => <button key={f.id} type="button" className="kflx-kachel" data-ton={f.ton} data-fach={f.id} data-leer={daten.laedt || !daten.zahlen[f.id] ? "ja" : undefined}
          aria-pressed={filter === f.id} onClick={() => setFilter(filter === f.id ? "alle" : f.id)} data-anker={"kraftstoff.lexoffice-tab-zahl-" + f.id}>
          <span className="kflx-kachel-n">{daten.laedt ? "–" : daten.zahlen[f.id]}</span>
          <span className="kflx-kachel-t"><span className="kflx-punkt" data-ton={f.ton} aria-hidden="true" />{tt(f.kurz)}</span></button>)}
      </div>

      {daten.laedt && <div className="kflx-laedt" role="status" data-anker="kraftstoff.lexoffice-tab-laedt">
        <span className="kflx-sr">{tt("Wird geladen …")}</span>
        {[0, 1, 2].map((i) => <div key={i} className="kflx-skelett" aria-hidden="true"><i /><i /><i /></div>)}
      </div>}

      {!daten.laedt && daten.gesamt === 0 && <div className="kflx-leer" role="status" data-anker="kraftstoff.lexoffice-tab-leer">
        <span className="kflx-leer-ic" aria-hidden="true"><LinienIcon name="send" size={22} /></span>
        <b>{tt(leerSatz("Noch nichts für Lexoffice", QUELLE.kraftstoff))}</b>
        <span>{tt("Sobald ein Tankbeleg geprüft ist, erscheint er hier zur Freigabe.")}</span>
      </div>}

      {!daten.laedt && daten.gesamt > 0 && !fokusId && <KopfWocheZeile filter={wochenFilter} n={LX_FAECHER.reduce((s, f) => s + nurWoche(daten.faecher[f.id]).length, 0)} von={daten.gesamt} />}
      {!daten.laedt && daten.gesamt > 0 && sichtbar.filter((f) => !daten.zahlen[f.id] || nurWoche(daten.faecher[f.id]).length > 0).map((f) => (daten.zahlen[f.id] > 0
        ? <Fach key={f.id} f={f} eintraege={nurWoche(daten.faecher[f.id])} kinder={zeile} offen={f.id !== "abgelegt" || filter === "abgelegt"}
          fokus={fokusId != null && daten.faecher[f.id].some((e) => String(e.belegId) === fokusId)} />
        : <div key={f.id} className="kflx-leer kflx-leer-klein" role="status" data-anker="kraftstoff.lexoffice-tab-leer-fach">
          <span className="kflx-leer-ic" aria-hidden="true"><LinienIcon name="check" size={18} /></span><span>{tt(LEER_FILTER[f.id])}</span></div>))}

      {((lexofficeSchonDaAn() && darf) || (lexofficeSchluesselAn() && istAdmin(drole))) && <div className="kflx-werkzeuge" data-anker="kraftstoff.lexoffice-tab-werkzeuge">
        <h3 className="kflx-werkzeuge-t">{tt("Werkzeuge")}</h3>
        {lexofficeSchonDaAn() && darf && <LexofficeAbgleich toast={toast} />}
        {lexofficeSchluesselAn() && istAdmin(drole) && <LexofficeSchluessel toast={toast} />}
      </div>}
    </section>
  );
}
