// JOSAN HANDELN 1 (S2-HANDELN, 23.12.2026) — les Daueraufträge du COMPTE dans l'onglet « Heute » : la même liste sur tous les appareils,
// une seule lecture (josan_dauer_lage), ce qui attend un oui d'abord. Monté seulement sous josan:zwilling_eins_1223 et smart.dauerauftrag_server.
// « Vorbereiten » pose la phrase dans le fil : l'aperçu s'y lit, et c'est « Ja, ausführen » qui prend la préparation, une fois pour tous les appareils.
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt, activeLocale } from "../../../i18n.js";
import { DAUER_STAND } from "../../../lib/assistent/dauerauftraege.js";
import { rhythmusWorte, WOCHENTAGE } from "../../../lib/assistent/heute.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import ZeitFeld from "../../../components/ZeitFeld.jsx";
import { geraeteSpeicher } from "../../smart/speicher.js";
import { dauerKonto, dauerUmziehen, wannWorte, WACHE_FAKT, DAUER_EREIGNIS } from "../handelnKonto.js";

const QK = ["josan", "dauer-konto"];
const datum = (iso) => { const d = new Date(String(iso || "")); return isNaN(d) ? "" : d.toLocaleString(activeLocale(), { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); };
const AUSGANG = { ausgefuehrt: "ausgeführt", gescheitert: "nicht ausgeführt" };

export function DauerKontoAnsicht({ lage, fehler = false, meldung = null, busy = false, onVorbereiten = null, onNein = null, onStand = null, onNeu = null, onWacheWeg = null }) {
  const [satz, setSatz] = useState(""); const [tag, setTag] = useState("4"); const [uhrzeit, setUhrzeit] = useState("15:00");
  const v = lage ? lage.vorbereitungen : [];
  const warten = v.filter((x) => x.stand === "wartet_auf_ja");
  const wachen = (lage && lage.wachen) || [];
  const letzte = v.filter((x) => x.stand === "ja").slice(0, 3);
  const laufend = lage ? lage.auftraege.filter((a) => a.stand !== DAUER_STAND.BEENDET) : [];
  const anlegen = async () => {
    const refus = await onNeu({ satz, rhythmus: tag === "t" ? { taeglich: true, uhrzeit } : { wochentag: Number(tag), uhrzeit } });
    if (!refus) setSatz("");
  };
  return (
    <section className="jah-teil" data-anker="assistent.dauer.konto">
      <h4 className="jah-h">{tt("Daueraufträge")}</h4>
      <p className="jah-sub">{tt("Wily bereitet zur Zeit vor und wartet jedes Mal auf dein Ja.")}</p>
      {meldung ? <p className="ja-hinweis" role="alert">{tt(meldung.text)}</p> : null}
      {!lage ? <p className="ja-stumm" data-anker="assistent.dauer.konto-stumm">{tt(fehler ? "nicht gelesen" : "Wird gelesen …")}</p> : null}
      {warten.length ? (
        <ul className="jah-liste" data-anker="assistent.dauer.konto-wartet">
          {warten.map((x) => (
            <li key={x.dauerauftragId} className="jah-zeile jah-faellig">
              <span className="jah-satz">{x.satz}</span>
              <span className="jah-rh">{tt("fällig seit")} {datum(x.faelligAm)}</span>
              {x.verpasst > 0 ? <span className="jah-rh">{tt("verpasst")} <span className="ja-zahl">{x.verpasst}</span></span> : null}
              <span className="jah-gesten">
                <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.dauer.konto-vorbereiten" disabled={busy} onClick={() => onVorbereiten(x)}>{tt("Ansehen und entscheiden")}</button>
                <button type="button" className="ja-btn" data-anker="assistent.dauer.konto-nein" disabled={busy} onClick={() => onNein(x)}>{tt("Diesmal nicht")}</button>
              </span>
            </li>))}
        </ul>) : lage && laufend.length ? <p className="ja-stumm" data-anker="assistent.dauer.konto-leer">{tt("Nichts wartet auf dein Ja.")}</p> : null}
      {laufend.length ? (
        <ul className="jah-liste jah-dauer" data-anker="assistent.dauer.konto-liste">
          {laufend.map((a) => {
            const w = rhythmusWorte(a.rhythmus); const an = a.stand === DAUER_STAND.AKTIV;
            return (
              <li key={a.id} className={"jah-zeile jah-" + a.stand}>
                <span className="jah-satz">{a.satz}</span>
                <span className="jah-rh">{w ? `${tt(w.tag)} · ${w.uhrzeit}` : tt("nicht gelesen")}</span>
                <span className="jah-rh">{tt(an ? "aktiv" : "pausiert")}</span>
                <span className="jah-gesten">
                  <button type="button" className="ja-btn" data-anker="assistent.dauer.konto-pause" disabled={busy} onClick={() => onStand(a, an ? DAUER_STAND.PAUSIERT : DAUER_STAND.AKTIV)}>{tt(an ? "Pausieren" : "Fortsetzen")}</button>
                  <button type="button" className="ja-btn" data-anker="assistent.dauer.konto-beenden" disabled={busy} onClick={() => onStand(a, DAUER_STAND.BEENDET)}>{tt("Beenden")}</button>
                </span>
              </li>);
          })}
        </ul>) : lage ? <p className="ja-stumm" data-anker="assistent.dauer.konto-keiner">{tt("Noch kein Dauerauftrag.")}</p> : null}
      {wachen.length ? (
        <>
          <h4 className="jah-h">{tt("Darauf achtet Wily für dich")}</h4>
          <ul className="jah-liste" data-anker="assistent.wachen">
            {wachen.map((w) => (
              <li key={w.id} className="jah-zeile" data-art={w.art}>
                <span className="jah-satz">{w.satz}</span>
                <span className="jah-rh">{w.art === "zeit" ? wannWorte(w.faelligAm) : WACHE_FAKT[w.art] ? tt(WACHE_FAKT[w.art].wort) : `${tt("Leistungsnachweis")} · ${w.baustelle || tt("jede Baustelle")}${w.kw ? ` · KW ${w.kw}` : ""}`}</span>
                <span className="jah-gesten"><button type="button" className="ja-btn" data-anker="assistent.wache-weg" disabled={busy} onClick={() => onWacheWeg(w)}>{tt("Nicht mehr nötig")}</button></span>
              </li>))}
          </ul>
        </>) : null}
      {letzte.length ? (
        <ul className="jah-liste" data-anker="assistent.dauer.konto-letzte">
          {letzte.map((x) => (
            <li key={x.dauerauftragId + x.faelligAm} className="jah-zeile">
              <span className="jah-satz">{x.satz}</span>
              <span className="jah-rh">{datum(x.beantwortetAm)} · {tt(AUSGANG[x.ausgang] || "Ergebnis nicht gemeldet, bitte prüfen")}</span>
              {x.ausgangText ? <span className="jah-rh">{tt(x.ausgangText)}</span> : null}
            </li>))}
        </ul>) : null}
      {lage ? (
        <details className="jah-auf"><summary>{tt("Neuer Dauerauftrag")}</summary><div className="jah-neu" data-anker="assistent.dauer.konto-neu">
          <input className="inp" value={satz} placeholder={tt("Was soll Wily vorbereiten?")} aria-label={tt("Was soll Wily vorbereiten?")} onChange={(e) => setSatz(e.target.value)} />
          <JosanWahl className="jah-tag" value={tag} aria-label={tt("Tag")} onChange={(e) => setTag(e.target.value)}>
            {WOCHENTAGE.map((w, i) => <option key={w} value={String(i)}>{tt(w)}</option>)}
            <option value="t">{tt("Täglich")}</option>
          </JosanWahl>
          <ZeitFeld className="inp" value={uhrzeit} aria-label={tt("Uhrzeit")} onChange={(e) => setUhrzeit(e.target.value)} />
          <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.dauer.konto-anlegen" disabled={busy || !satz.trim()} onClick={anlegen}>{tt("Anlegen")}</button>
        </div></details>) : null}
    </section>
  );
}

export default function DauerKonto({ person = null, onVorbereiten = null, busy = false, repo = null }) {
  const [k] = useState(() => repo || dauerKonto());
  const qc = useQueryClient();
  const [laeuft, setLaeuft] = useState(false); const [meldung, setMeldung] = useState(null);
  const q = useQuery({ queryKey: QK, queryFn: () => k.lage(), staleTime: 0 });
  const umzug = useRef(false);
  useEffect(() => {
    const neu = () => qc.invalidateQueries({ queryKey: QK });
    window.addEventListener(DAUER_EREIGNIS, neu);
    return () => window.removeEventListener(DAUER_EREIGNIS, neu);
  }, [qc]);
  useEffect(() => {
    if (repo || umzug.current || !q.data || !person) return;
    umzug.current = true;
    const sp = geraeteSpeicher();
    if (sp) dauerUmziehen(sp, q.data.auftraege, person).then((r) => { if (r.umgezogen) qc.invalidateQueries({ queryKey: QK }); }, () => {});
  }, [repo, q.data, person, qc]);
  const geste = (f) => async (...a) => {
    if (laeuft) return { code: "laeuft", text: "" };
    setLaeuft(true); setMeldung(null);
    try { const refus = await f(...a); setMeldung(refus || null); return refus; } finally { setLaeuft(false); qc.invalidateQueries({ queryKey: QK }); }
  };
  return <DauerKontoAnsicht lage={q.data || null} fehler={q.isError} meldung={meldung} busy={busy || laeuft}
    onVorbereiten={onVorbereiten} onNein={geste((v) => k.nehmen(v, false))} onStand={geste((a, s) => k.stand(a, s))} onNeu={geste((n) => k.anlegen(n))} onWacheWeg={geste((w) => k.wacheWeg(w.id))} />;
}
