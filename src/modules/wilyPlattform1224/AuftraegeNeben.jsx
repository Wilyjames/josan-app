// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — « AUFTRÄGE », LA COLONNE DE DROITE (lot 4 ; référence fein-auftraege) : les ordres permanents
//  (« Neu », en pause, finis), les rappels, et mes questions à un autre service. Un clic sur une ligne montre ses gestes, ceux que l'app a déjà
//  (DauerKonto.jsx, RelaisVoll.jsx) ; une partie vide n'existe pas, une partie pas lue le dit.
// ============================================================
import { useState } from "react";
import ZeitFeld from "../../components/ZeitFeld.jsx";
import { DAUER_STAND } from "../../lib/assistent/dauerauftraege.js";
import { WOCHENTAGE } from "../../lib/assistent/heute.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx";
import Zeichen from "./teile/Zeichen.jsx";
import { dauerZeilen, fragenZeilen, wachenZeilen } from "./daten/auftraege.js";
import { useFragen } from "./daten/auftraegeBuch.js";
import { zeitVon } from "./daten/quellen.js";

function Reihe({ z, auf, onAuf, children }) {
  return (
    <li data-anker="wily.neben.zeile" data-id={z.id}>
      <button type="button" className="wpl-f-neben-zeile" aria-expanded={auf} onClick={onAuf}><b>{z.titel}</b><span>{z.unter}</span></button>
      {auf ? <div className="wpl-f-neben-taten">{children}</div> : null}
    </li>
  );
}

/** Un ordre permanent neuf : la phrase, le jour, l'heure (les champs de l'onglet « Heute »). */
function Neu({ tt, dauer, onFertig }) {
  const [satz, setSatz] = useState(""), [tag, setTag] = useState("4"), [uhrzeit, setUhrzeit] = useState("15:00"), [nein, setNein] = useState("");
  const anlegen = async (e) => {
    e.preventDefault(); setNein("");
    const refus = await dauer.anlegen({ satz, rhythmus: tag === "t" ? { taeglich: true, uhrzeit } : { wochentag: Number(tag), uhrzeit } });
    if (refus) setNein(refus.text || ""); else onFertig();
  };
  return (
    <form className="wpl-f-neu" data-anker="wily.dauer.neu" onSubmit={anlegen}>
      <p>{tt("Wily bereitet zur Zeit vor und wartet jedes Mal auf dein Ja.")}</p>
      <input className="inp" value={satz} placeholder={tt("Was soll Wily vorbereiten?")} aria-label={tt("Was soll Wily vorbereiten?")} onChange={(e) => setSatz(e.target.value)} />
      <div>
        <JosanWahl value={tag} aria-label={tt("Tag")} onChange={(e) => setTag(e.target.value)}>
          {WOCHENTAGE.map((w, i) => <option key={w} value={String(i)}>{tt(w)}</option>)}
          <option value="t">{tt("Täglich")}</option>
        </JosanWahl>
        <ZeitFeld className="inp" value={uhrzeit} aria-label={tt("Uhrzeit")} onChange={(e) => setUhrzeit(e.target.value)} />
      </div>
      {nein ? <p role="alert">{tt(nein)}</p> : null}
      <button type="submit" className="wpl-knopf wpl-knopf-voll" data-geste="wily-dauer-anlegen" disabled={dauer.laeuft || !satz.trim()}>{tt("Anlegen")}</button>
    </form>
  );
}

export default function AuftraegeNeben({ ctx, dauer }) {
  const { tt, setReiter } = ctx, jetzt = zeitVon(ctx).getTime(), fragen = useFragen(), [neu, setNeu] = useState(false), [auf, setAuf] = useState(""), [alt, setAlt] = useState(false);
  const { lage, geraet, laeuft } = dauer, gelesen = dauer.an ? !!lage : Array.isArray(geraet), laufend = dauerZeilen(lage ? lage.auftraege : geraet), wachen = wachenZeilen(lage && lage.wachen, jetzt);
  const alle = fragenZeilen(fragen && fragen.meine, jetzt), offen = alle.filter((z) => z.offen), fertig = alle.filter((z) => !z.offen);
  const reihe = (art, z, taten) => <Reihe key={z.id} z={z} auf={auf === art + z.id} onAuf={() => setAuf(auf === art + z.id ? "" : art + z.id)}>{taten}</Reihe>, tat = (wort, geste, onClick) => <button type="button" className="wpl-knopf" data-geste={geste} disabled={laeuft} onClick={onClick}>{tt(wort)}</button>;
  return (
    <aside className="wpl-f2-neben" data-anker="wily.auftraege.neben">
      <section data-anker="wily.dauer">
        <div className="wpl-f-kopf"><h3 className="wpl-f-titel">{tt("Daueraufträge")}</h3>{gelesen ? <button type="button" className="wpl-textlink" data-geste="wily-dauer-neu" aria-expanded={dauer.an ? neu : undefined} onClick={() => (dauer.an ? setNeu(!neu) : setReiter("heute"))}><Zeichen name="plus" />{tt("Neu")}</button> : null}</div>
        {neu && dauer.an ? <Neu tt={tt} dauer={dauer} onFertig={() => setNeu(false)} /> : null}
        {dauer.meldung && dauer.meldung.text && !neu ? <p className="wpl-f-leise" role="alert">{tt(dauer.meldung.text)}</p> : null}
        {!gelesen ? <p className="wpl-f-leise" data-anker="wily.dauer.stumm">{dauer.laedt ? tt("Wird gelesen …") : `${tt("Nicht gelesen")}: ${tt("Daueraufträge")}`}</p>
          : laufend.length ? <ul className="wpl-f-neben-liste">{laufend.map((z) => reihe("d", z, dauer.an ? <>
            {tat(z.an ? "Pausieren" : "Fortsetzen", "wily-dauer-pause", () => dauer.stand(z.roh, z.an ? DAUER_STAND.PAUSIERT : DAUER_STAND.AKTIV))}
            {tat("Beenden", "wily-dauer-beenden", () => dauer.stand(z.roh, DAUER_STAND.BEENDET))}
          </> : tat("Im Reiter „Heute“ ändern", "wily-dauer-heute", () => setReiter("heute"))))}</ul>
            : <p className="wpl-f-leise">{tt("Noch kein Dauerauftrag.")}</p>}
      </section>
      {wachen.length ? (
        <section data-anker="wily.erinnerungen">
          <div className="wpl-f-kopf"><h3 className="wpl-f-titel">{tt("Erinnerungen")}</h3></div>
          <ul className="wpl-f-neben-liste">{wachen.map((z) => reihe("w", z, tat("Nicht mehr nötig", "wily-wache-weg", () => dauer.wacheWeg(z.roh))))}</ul>
        </section>
      ) : null}
      {fragen && (fragen.stumm || alle.length) ? (
        <section data-anker="wily.bei-anderen">
          <div className="wpl-f-kopf"><h3 className="wpl-f-titel">{tt("Bei anderen")}</h3></div>
          {fragen.meldung ? <p className="wpl-f-leise" role="alert">{tt(fragen.meldung)}</p> : null}
          {fragen.stumm ? <p className="wpl-f-leise">{`${tt("Nicht gelesen")}: ${tt("Deine Fragen")}`}</p> : null}
          {offen.length ? <ul className="wpl-f-neben-liste">{offen.map((z) => (fragen.zurueckziehen ? reihe("f", z, tat("Frage zurückziehen", "wily-frage-zurueck", () => fragen.zurueckziehen(z.roh))) : <li key={z.id}><div className="wpl-f-neben-zeile"><b>{z.titel}</b><span>{z.unter}</span></div></li>))}</ul> : null}
          {fertig.length ? <button type="button" className="wpl-textlink" data-geste="wily-antworten" aria-expanded={alt} onClick={() => setAlt(!alt)}>{tt(alt ? "Antworten ausblenden" : "Antworten zeigen")}<Zeichen name="chevron" /></button> : null}
          {alt ? <ul className="wpl-f-neben-liste">{fertig.map((z) => <li key={z.id}><div className="wpl-f-neben-zeile"><b>{z.titel}</b>{z.antwort ? <p>{z.antwort}</p> : null}<span>{z.unter}</span></div></li>)}</ul> : null}
        </section>
      ) : null}
    </aside>
  );
}
