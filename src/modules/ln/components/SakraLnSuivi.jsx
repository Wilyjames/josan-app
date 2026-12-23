// ============================================================
//  17.11.2026 · HF21 — LE SUIVI DES LEISTUNGSNACHWEISE DU MITARBEITER, v2 (l'écran).
//  18.11.2026 · ordre du propriétaire (02:45Z) : « ce n'est vraiment pas premium … ça doit être designé comme la
//  suite logique de Team » et « l'ancien Sakra-Kanal ici doit être complètement effacé » — la page parle maintenant
//  la langue des écrans MA premium (mx-hero nuit et or, tuiles mx-hst comme Tank et Heute, cartes mx-card, titres
//  mx-sec-h) ; le Sakra-Kanal n'est plus monté ici (il vit dans Team › Chats). Aucune donnée effacée.
//  Pur affichage : toutes les données, tous les gestes et tous les droits viennent de SakraLnBereich (son hook,
//  hochladen, zuruecknehmen, oeffnen, le Zeitraum). Aucune écriture neuve. Monté sous ui:ma_ln_suivi_v2.
// ============================================================
import { useState } from "react"; import { tt } from "../../../i18n.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { LN_STATUS_META, sakraZeitraum, sakraZielKey } from "../logic.js"; import WartetAufNetz from "../../../components/WartetAufNetz.jsx";
import { lnListeSatz, gruendeZeile } from "../../ma/infoSatz.js"; import { isoDay } from "../../../lib/dates.js"; import { lnFotoPdfAn } from "../../../lib/lnPapier.js"; import { suiviTeile, suiviWann, suiviZeitraum, SUIVI_STIL } from "../sakraLnSuivi.js";

/** MA-2 (23.12.2026) : 92 nachweise akzeptiert = une page de 58 845 de haut ; les plus récents d'abord, le reste au toucher. */
const ERLEDIGT_ZUERST = 10;
const lnSatz = (e) => lnListeSatz({ status: e.status, datum: e.dd ? isoDay(new Date(e.dd)) : "", uhrzeit: e.uhrzeit, motiv: e.motiv, foto: lnFotoPdfAn() });
const worte = (e) => [e.funktion, e.kunde].filter(Boolean).join(" · ");
/** La pastille d'état : les couleurs des écrans MA (mx-mst). */
const TON = { angefordert: "o", abgelehnt: "r", eingereicht: "b", akzeptiert: "g", abgeleitet: "b", unterschrieben: "g" };
const Icon = ({ d }) => <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">{[].concat(d).map((p) => <path key={p} d={p} />)}</svg>;
const I = {
  doc: ["M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z", "M14 3v5h5", "M9 13h6M9 17h4"],
  up: ["M12 16V4", "m7 9 5-5 5 5", "M5 20h14"],
  chev: "m9 18 6-6-6-6",
  ok: ["M20 6 9 17l-5-5"],
  uhr: ["M12 7v5l3 2", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"],
  stop: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "m5.6 5.6 12.8 12.8"],
  info: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 11v5M12 8h.01"],
};
const springe = (id) => {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  if (el.tagName === "DETAILS") el.open = true;
  if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
};

export default function SakraLnSuivi({ laedt = false, eintraege = [], nichtMoeglich = [], busy = "", nurLesen = false, zr = {}, setZr, zeitraumVon,
  hochladen, zuruecknehmen, oeffnen, onZurueck, regel = "", hinweis = "", leer = null, datei = null, vorschau = null }) {
  const T = suiviTeile(eintraege, nichtMoeglich); const [alleErledigt, setAlleErledigt] = useState(false);
  const sperre = nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined;
  const n = T.zahlen.zuTun;
  const titel = laedt ? tt("Wird geladen …")
    : n > 0 ? (n === 1 ? tt("1 Nachweis offen") : `${n} ${tt("Nachweise offen")}`)
      : eintraege.length ? tt("Alles erledigt") : tt("Nichts fällig");
  const zeitraum = (e) => (
    <div className="no-print ln-suivi-zrb" data-anker="ln-suivi.zeitraum">
      <span className="ln-suivi-leise">{tt("Zeitraum des Nachweises")}</span>
      <div className="ln-suivi-zr">
        <DatumFeld className="inp mini ln-suivi-dat" readOnly={nurLesen} disabled={nurLesen} title={sperre} aria-label={tt("von")}
          value={(zr[e.key] && zr[e.key].von) || (zeitraumVon(e) || {}).von || ""}
          onChange={(ev) => setZr((s) => ({ ...s, [e.key]: sakraZeitraum(e, { ...(s[e.key] || {}), von: ev.target.value }) || {} }))} />
        <span aria-hidden="true">→</span>
        <DatumFeld className="inp mini ln-suivi-dat" readOnly={nurLesen} disabled={nurLesen} title={sperre} aria-label={tt("bis")}
          value={(zr[e.key] && zr[e.key].bis) || (zeitraumVon(e) || {}).bis || ""}
          onChange={(ev) => setZr((s) => ({ ...s, [e.key]: sakraZeitraum(e, { ...(s[e.key] || {}), bis: ev.target.value }) || {} }))} />
      </div>
    </div>);
  const dateien = (e) => (e.dateien || []).length > 0 && (
    <div className="ln-suivi-dateien">{(e.dateien || []).map((d, i) => (
      <button key={d.fileId || i} type="button" className="ln-suivi-datei" onClick={() => oeffnen(d)}>
        <Icon d={I.doc} /><span className="ln-suivi-kurz">{d.fname || `${tt("Nachweis")} ${i + 1}`}</span></button>))}</div>);
  const karte = (e) => {
    const meta = LN_STATUS_META[e.status] || LN_STATUS_META.angefordert, laeuft = busy === e.key, ton = TON[e.status] || "o";
    return (
      <article key={e.key} className={"ln-suivi-karte ton-" + ton} data-anker="ln-suivi.karte" data-status={e.status}>
        <div className="ln-suivi-kopf">
          <span className={"ln-suivi-ri ton-" + ton}><Icon d={e.status === "eingereicht" ? I.uhr : I.doc} /></span>
          <span className="ln-suivi-tx"><b className="ln-suivi-kurz">{e.baustelle || tt("Schicht")}</b>
            <small>{[suiviWann(e.dd, e.uhrzeit), worte(e)].filter(Boolean).join(" · ")}</small></span>
          <WartetAufNetz schluessel="state:ln" id={sakraZielKey(e)} klasse="mx-mst o"><span className={"mx-mst " + ton}>{tt(meta.label)}</span></WartetAufNetz>
        </div>
        {e.status === "abgelehnt" && <div className="ln-suivi-abl"><b>{tt("Abgelehnt")}{e.motiv ? `: ${e.motiv}` : ""}</b>{e.note && <span>„{e.note}“</span>}</div>}
        {lnSatz(e) && <div className="ln-suivi-leise" data-anker="ln-suivi.satz">{tt(lnSatz(e))}</div>}{dateien(e)}
        {["angefordert", "abgelehnt", "eingereicht"].includes(e.status) && zeitraum(e)}
        {e.gedecktVon && e.rec && e.rec.zeitraum && <div className="ln-suivi-leise">✓ {tt("Durch den Nachweis dieser Baustelle abgedeckt")} ({suiviZeitraum(e.rec.zeitraum)})</div>}
        {(e.status === "angefordert" || e.status === "abgelehnt") &&
          <button type="button" className="mx-btn gold full no-print" data-anker="ln-suivi.hochladen" disabled={laeuft || nurLesen} title={sperre} onClick={() => hochladen(e)}>
            <Icon d={I.up} />{laeuft ? tt("Wird hochgeladen …") : e.status === "abgelehnt" ? tt("Korrigieren & neu hochladen") : tt("Leistungsnachweis hochladen")}</button>}
        {e.status === "eingereicht" && <div className="no-print ln-suivi-akt"><span className="ln-suivi-leise">{tt("Wird vom LN-Management geprüft")}</span>
          <button type="button" className="mx-mini" disabled={nurLesen} title={sperre} onClick={() => hochladen(e)}>{tt("neu hochladen")}</button>
          <button type="button" className="mx-mini red" disabled={nurLesen} title={sperre} onClick={() => zuruecknehmen(e)}>{tt("entfernen")}</button></div>}
      </article>); };
  const kachel = (zahl, wort, anker, warn) => (
    <button type="button" className={warn && zahl > 0 ? "warn" : ""} data-anker={"ln-suivi.zahl." + anker} onClick={() => springe(anker)}>
      <b>{laedt ? "…" : zahl}</b><small>{tt(wort)}</small><Icon d={I.chev} /></button>);
  const kopf = (h, zahl, ic) => <div className="mx-sec-h"><h3><Icon d={ic} />{tt(h)}</h3><small>{zahl}</small></div>;
  return (
    <div className="ln-suivi" data-anker="ln-suivi-v2">
      <style>{SUIVI_STIL}</style>
      {onZurueck && <button type="button" className="mx-lnk no-print ln-suivi-zurueck" onClick={onZurueck}>‹ {tt("Zurück zu den Anträgen")}</button>}
      <section className="mx-hero" data-anker="ln-suivi.hero">
        <div className="mx-k">{tt("Leistungsnachweise")}</div>
        <h2>{titel}</h2>
        <p className="mx-hp">{tt("Lade den Nachweis jeder Sakra-Schicht hoch — das LN-Management prüft ihn und hakt ihn ab.")}</p>
        <div data-anker="ln-suivi.zahlen" className="mx-hst c4">
          {kachel(T.zahlen.zuTun, "Zu erledigen", "ln-suivi-zutun", true)}{kachel(T.zahlen.inPruefung, "In Prüfung", "ln-suivi-pruefung")}
          {kachel(T.zahlen.erledigt, "Akzeptiert", "ln-suivi-erledigt")}{kachel(T.zahlen.nichtMoeglich, "Nicht möglich", "ln-suivi-nicht")}</div>
      </section>
      {!laedt && !eintraege.length && <section className="mx-card ln-suivi-leer" data-anker="ln-suivi.leer">
        <span className="ln-suivi-ri ton-g gross"><Icon d={I.ok} /></span><b>{tt("Kein Nachweis fällig")}</b>{leer}</section>}
      {!laedt && eintraege.length > 0 && <section id="ln-suivi-zutun" className="mx-card" data-anker="ln-suivi.zutun">
        {kopf("Zu erledigen", n, I.up)}
        {T.zuTun.length ? <div className="ln-suivi-liste">{T.zuTun.map(karte)}</div>
          : <p className="mx-lead ln-suivi-ok">✓ {tt("Nichts zu erledigen — kein Leistungsnachweis wartet auf dich.")}</p>}</section>}
      {T.inPruefung.length > 0 && <section id="ln-suivi-pruefung" className="mx-card" data-anker="ln-suivi.pruefung">
        {kopf("In Prüfung", T.zahlen.inPruefung, I.uhr)}<div className="ln-suivi-liste">{T.inPruefung.map(karte)}</div></section>}
      {T.erledigt.length > 0 && <section id="ln-suivi-erledigt" className="mx-card" data-anker="ln-suivi.erledigt">
        {kopf("Akzeptiert", T.zahlen.erledigt, I.ok)}
        <div className="ln-suivi-zeilen">{(alleErledigt ? T.erledigt : T.erledigt.slice(0, ERLEDIGT_ZUERST)).map((e) => { const meta = LN_STATUS_META[e.status] || LN_STATUS_META.akzeptiert; return (
          <div key={e.key} className="ln-suivi-zeile" data-anker="ln-suivi.zeile" data-status={e.status}>
            <span className="ln-suivi-ri ton-g"><Icon d={I.ok} /></span>
            <span className="ln-suivi-tx"><b className="ln-suivi-kurz">{e.baustelle || tt("Schicht")}</b>
              <small>{suiviWann(e.dd, e.uhrzeit)}{e.status !== "akzeptiert" ? ` · ${tt(meta.label)}` : ""}</small></span>
            {(e.dateien || []).map((d, i) => <button key={d.fileId || i} type="button" className="mx-mini" onClick={() => oeffnen(d)}><Icon d={I.doc} />{d.fname || `${tt("Nachweis")} ${i + 1}`}</button>)}</div>); })}</div>
        {!alleErledigt && T.erledigt.length > ERLEDIGT_ZUERST && <button type="button" className="mx-btn line full no-print" data-anker="ln-suivi.erledigt-alle" onClick={() => setAlleErledigt(true)}>{tt("Alle zeigen")} ({T.erledigt.length})</button>}</section>}
      {!laedt && T.nichtMoeglich.length > 0 && <p className="ln-suivi-leise" data-anker="ln-suivi.gruende">{tt("Nicht möglich")}: {tt(gruendeZeile(T.nichtMoeglich))}</p>}
      {!laedt && T.nichtMoeglich.length > 0 && <details id="ln-suivi-nicht" className="mx-card ln-suivi-mehr" data-anker="ln-sakra.nicht-moeglich">
        <summary className="mx-sec-h"><h3><Icon d={I.stop} />{tt("Nicht möglich")}</h3><small>{T.nichtMoeglich.length} {tt(T.nichtMoeglich.length === 1 ? "Schicht" : "Schichten")}</small><Icon d={I.chev} /></summary>
        <div className="ln-suivi-zeilen">{T.nichtMoeglich.map((x) => (
          <div key={x.key} className="ln-suivi-zeile" data-anker={"ln-sakra.nicht-moeglich." + x.grund}>
            <span className="ln-suivi-ri ton-p"><Icon d={I.stop} /></span>
            <span className="ln-suivi-tx"><b>{suiviWann(x.datum, x.uhrzeit)}</b><small>{[x.baustelle || tt("Schicht"), tt(x.text)].join(" · ")}</small></span></div>))}</div></details>}
      {(regel || hinweis) && <details data-anker="ln-suivi.regel" className="mx-card ln-suivi-mehr">
        <summary className="mx-sec-h"><h3><Icon d={I.info} />{tt("Regeln")}</h3><Icon d={I.chev} /></summary>
        {regel && <p className="mx-lead" data-anker="ln-sakra.einheit">{tt(regel)}</p>}{hinweis && <p className="mx-lead">{hinweis}</p>}</details>}
      {datei}
      {vorschau}
    </div>
  );
}
