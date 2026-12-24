// RECHTE-1223 · « Planspiel: Wer darf was? » — nur der Administrator. Eine Zeile je Profil, drei Schalter ; jede Änderung gilt sofort
// (die Rechte-Tabelle klingelt bei der Person, rechteLive.js), steht im Verlauf und lässt sich zurücknehmen. Vertrag RECHTE-PLANSPIEL-1223.md §2.
import { useCallback, useEffect, useRef, useState } from "react";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { rechteAbonnieren, rechteLaden } from "../../../lib/rechte.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import { FREIGABE_TITEL } from "./schalter.js";
import { SCHALTER, TIEF, FEST, umlegen, unterschied, zurueckMoeglich, wann, dieApp, freigabeLesen, freigabeSetzen } from "./porten.js";
import { STIL } from "./stil.js";

const profilName = (p) => DROLE_LABEL[p] || "Unbekanntes Profil";
const kontenSatz = (n) => (!Number.isFinite(n) ? "Konten nicht gelesen" : n === 0 ? "Zurzeit kein Konto" : n === 1 ? "1 Konto" : `${n} Konten`);

export default function PlanspielFreigabe({ supabase = null, tt = (s) => s, start = null }) {
  const [stand, setStand] = useState(start);
  const [fehler, setFehler] = useState("");
  const [laeuft, setLaeuft] = useState("");
  const [meldung, setMeldung] = useState(null);   // { text, zurueck? }
  const lebt = useRef(true);
  const lesen = useCallback(async () => {
    try { const s = await freigabeLesen(supabase); if (lebt.current) { setStand(s); setFehler(""); } } catch (e) { if (lebt.current) setFehler(fehlerKlartext(e)); }
  }, [supabase]);
  useEffect(() => { lebt.current = true; if (!start) Promise.resolve().then(lesen); const ab = rechteAbonnieren(() => { lesen(); }); return () => { lebt.current = false; if (typeof ab === "function") ab(); }; }, [lesen, start]);

  const setzen = async (profil, werte, erwartet, zurueck = false) => {
    if (laeuft) return;
    setLaeuft(profil); setMeldung(null);
    try {
      const r = await freigabeSetzen(supabase, profil, werte, erwartet);
      await lesen();
      dieApp(supabase).then(rechteLaden).catch(() => {});   // auch dieses Fenster kennt den neuen Stand ; gespeichert ist es schon
      setMeldung({ text: `${zurueck ? "Zurückgenommen. " : ""}${profilName(profil)}: ${unterschied(r.vorher, r.nachher) || "Das gilt schon."}`, zurueck: zurueck || !r.geaendert ? null : r });
    } catch (e) { setMeldung({ text: fehlerKlartext(e), fehler: true }); await lesen(); }
    if (lebt.current) setLaeuft("");
  };

  return (
    <section className="pfg" data-anker="planspiel.freigabe" aria-label={tt(FREIGABE_TITEL)}>
      <style>{STIL}</style>
      <h2>{tt(FREIGABE_TITEL)}</h2>
      <p className="pfg-unter">{tt("Lege für jedes Profil fest, was es im Digitalen Zwilling darf. Der Server hält sich sofort daran, offene Geräte zeigen es kurz danach.")}</p>
      {fehler && <div className="pfg-meldung" role="alert"><span>{tt(fehler)}</span><button type="button" className="pfg-neben" onClick={lesen}>{tt("Erneut laden")}</button></div>}
      {!stand && !fehler && <p className="pfg-unter" role="status">{tt("Die Freigaben werden gelesen …")}</p>}
      {stand && <>
        <div className="pfg-tafel">
          <div className="pfg-kopf" aria-hidden="true"><span>{tt("Profil")}</span>{SCHALTER.map((s) => <span key={s.id} title={tt(s.satz)}>{tt(s.name)}</span>)}<span title={tt(TIEF.satz)}>{tt(TIEF.name)}</span></div>
          {stand.profile.map((p) => (
            <div key={p.profil} className="pfg-zeile" role="group" aria-label={tt(profilName(p.profil))} aria-busy={laeuft === p.profil} data-profil={p.profil}>
              <div className="pfg-wer"><b>{tt(profilName(p.profil))}</b><span>{tt(kontenSatz(p.konten))}</span></div>
              {p.profil === "master" ? <span className="pfg-immer">{tt("Darf immer alles.")}</span>
                : <>{SCHALTER.map((s) => (
                  <button key={s.id} type="button" role="switch" className="pfg-schalter" aria-checked={p.werte[s.id]} aria-label={`${tt(profilName(p.profil))}: ${tt(s.name)}`} title={tt(s.satz)}
                    data-schalter={s.id} disabled={!!laeuft} onClick={() => setzen(p.profil, umlegen(p.werte, s.id, !p.werte[s.id]), p.werte)}>
                    <i aria-hidden="true" /><span className="pfg-name">{tt(s.name)}</span></button>))}<span className="pfg-tief" title={tt(TIEF.satz)}><span className="pfg-name">{tt(TIEF.name)}</span><span>{tt(TIEF.wer)}</span></span></>}
            </div>))}
          <p className="pfg-fest" data-anker="planspiel.freigabe.fest">{tt(FEST)}</p>
        </div>
        <div className="pfg-unten" aria-live="polite">{meldung && <div className="pfg-meldung" role={meldung.fehler ? "alert" : undefined} data-anker="planspiel.freigabe.meldung"><span>{tt(meldung.text)}</span>
          {meldung.zurueck && <button type="button" className="pfg-neben" onClick={() => setzen(meldung.zurueck.profil, meldung.zurueck.vorher, meldung.zurueck.nachher, true)}>{tt("Rückgängig")}</button>}</div>}</div>
        <div className="pfg-verlauf" data-anker="planspiel.freigabe.verlauf"><h3>{tt("Letzte Änderungen")}</h3>
          {stand.verlauf.length === 0 ? <p className="pfg-unter">{tt("Noch keine Änderung.")}</p>
            : <ul>{stand.verlauf.map((e) => (
              <li key={e.id}><div>{tt(profilName(e.profil))}: {tt(unterschied(e.vorher, e.nachher))}<small>{e.wer} · {wann(e.am)}</small></div>
                {zurueckMoeglich(e, stand.verlauf, stand.profile) && <button type="button" className="pfg-neben" disabled={!!laeuft} onClick={() => setzen(e.profil, e.vorher, e.nachher, true)}>{tt("Rückgängig")}</button>}</li>))}</ul>}
        </div>
      </>}
    </section>);
}
