// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — HÉROS TANK + « TANKBELEG FEHLT (n) ».
//  Maquette v22 (onglet Tank) : le héros dit la règle, ouvre « Neue Anfrage »
//  et porte trois compteurs ; la carte groupée liste les Belege manquants
//  avec leur relance. « Senden » mène à la pièce dans « Meine Anfragen »,
//  où le dépôt (photo + montant) existe déjà : aucune écriture nouvelle ici.
// ============================================================
import { useEffect } from "react";
import { tt } from "../../../i18n.js";
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { euro } from "../../../lib/format.js";
import { tankUebersicht, anfrageTitel, anfrageBetrag, zurAnfrageScrollen } from "../tankHeld.js";
import { stilEinsetzen } from "../../maHeute/stil.js";

export default function KraftstoffHeld({ anfragen = [], saldo = 0, laedt = false, nurLesen = false, jetzt, onNeu, onListe, onKonto }) {
  useEffect(() => { stilEinsetzen(); }, []);
  const u = tankUebersicht({ anfragen, saldo, jetzt: jetzt || new Date() });
  const n = u.fehlt.length;
  return (
    <>
      <section className="mc-held" data-anker="kraftstoff.held">
        <div className="mc-k">⛽ {tt("Kraftstoff")}</div>
        <h2>{tt("Erst anfragen, dann tanken.")}</h2>
        <p className="mc-hp">{tt("Die Disposition prüft die Anfrage und sendet dir das Geld. Danach schickst du den Beleg.")}</p>
        <div className="mc-acts">
          <button type="button" className="mc-btn gold" data-anker="kraftstoff.held.neu" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
            onClick={() => { if (!nurLesen && onNeu) onNeu(); }}>＋ {tt("Neue Anfrage")}</button>
        </div>
        <div className="mc-stat">
          <button type="button" data-anker="kraftstoff.held.pruefung" onClick={() => onListe && onListe()}>
            <b>{laedt ? "…" : u.inPruefung}</b><small>{tt("in Prüfung")}</small></button>
          <button type="button" className={n ? "warn" : ""} data-anker="kraftstoff.held.belege"
            onClick={() => { if (n) zurAnfrageScrollen(u.fehlt[0].anfrage.id); else if (onListe) onListe(); }}>
            <b>{laedt ? "…" : n}</b><small>{n === 1 ? tt("Beleg offen") : tt("Belege offen")}</small></button>
          <button type="button" data-anker="kraftstoff.held.konto" onClick={() => onKonto && onKonto()}>
            <b className={u.saldo < 0 ? "neg" : ""}>{laedt ? "…" : euro(u.saldo)}</b><small>{tt("Mein Konto")}</small></button>
        </div>
      </section>
      {n > 0 && <section className="mc-karte warn" data-anker="kraftstoff.beleg-fehlt">
        <div className="mc-sec"><h3>🧾 {tt("Tankbeleg fehlt")} ({n})</h3></div>
        <p className="mc-lead">{tt("Geld wurde ausgezahlt, der Beleg fehlt noch. Beleg fotografieren und zur Anfrage senden.")}</p>
        {u.fehlt.map(({ anfrage: a, stufe }) => {
          const b = anfrageBetrag(a);
          return (
            <div key={a.id} className="mc-zeile" data-anker="kraftstoff.beleg-fehlt.zeile" data-id={a.id} data-stufe={stufe.tage}>
              <span className={"mc-ic " + (stufe.dringend ? "u" : "o")}>🧾</span>
              <span className="mc-tx"><b>{tt(anfrageTitel(a))}</b>
                <small>{b != null ? euro(b) : "—"}{a.schichtInfo && a.schichtInfo.datum ? " · " + a.schichtInfo.datum : ""}</small>
                <span className={"mc-chip" + (stufe.dringend ? " r" : "")}>{tt(stufe.titel)}</span></span>
              <button type="button" className="mc-mini" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
                onClick={() => { if (!nurLesen) { if (onListe) onListe(); setTimeout(() => zurAnfrageScrollen(a.id), 0); } }}>{tt("Senden")}</button>
            </div>);
        })}
      </section>}
    </>
  );
}
