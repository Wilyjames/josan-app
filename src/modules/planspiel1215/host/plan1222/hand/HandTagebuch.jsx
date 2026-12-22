// PLAN 1222 · HAND — « Entscheidungen » : le journal lisible dans la ville, avec l'effet mesuré. Lecture seule (Verlauf de l'app).
import { useCallback, useEffect, useMemo, useState } from "react";
import { Teil, Liste, Knopf, Gesten, Zustand, Laden, Leer, Fehler } from "../design/Bauteile.jsx";
import { tagebuchAus, messungMerken, messungJetzt } from "./tagebuch.js";
import { tagebuchLesen } from "./tagebuchLesen.js";
import { handStilSetzen } from "./stil.js";

const HOERER = new Set();
/** Après un geste : le journal ouvert se relit. */
export const tagebuchNeu = () => { for (const f of [...HOERER]) f(); };
const uhr = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "nicht gelesen" : `${d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" })}, ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}`; };
const ERST = 5;

export default function HandTagebuch({ k = null, lesen = tagebuchLesen, offen = false }) {
  const stand = (k && k.stand) || null;
  const [roh, setRoh] = useState(undefined), [auf, setAuf] = useState(offen), [mehr, setMehr] = useState(false);
  useEffect(() => { handStilSetzen(); messungMerken(stand); }, [stand]);
  const laden = useCallback(async () => { try { const l = await lesen(); setRoh(Array.isArray(l) ? l : null); } catch (e) { console.warn("[hand] Tagebuch", e && e.message); setRoh(null); } }, [lesen]);
  useEffect(() => { if (!auf) return undefined; laden(); const f = () => { laden(); }; HOERER.add(f); return () => { HOERER.delete(f); }; }, [auf, laden]);
  const zeilen = useMemo(() => tagebuchAus(roh, stand ? undefined : messungJetzt()), [roh, stand]);
  if (!auf) return <div className="hd-tagebuch" data-hand-tagebuch="zu"><Gesten><Knopf aria-expanded="false" onClick={() => setAuf(true)}>Was wurde hier entschieden?</Knopf></Gesten></div>;
  return (
    <section className="hd-tagebuch" data-hand-tagebuch="auf" aria-label="Entscheidungen">
      <Teil titel="Entscheidungen im Planspiel">
        {roh === undefined ? <Laden>Das Tagebuch wird gelesen …</Laden> : roh === null ? <Fehler titel="Das Tagebuch ist nicht gelesen."><Gesten><Knopf onClick={() => { setRoh(undefined); laden(); }}>Neu lesen</Knopf></Gesten></Fehler>
          : !zeilen.length ? <Leer titel="Noch nichts übernommen.">Hier steht später, was, wann und von wem übernommen wurde, und was es gebracht hat.</Leer>
            : <Liste name="Entscheidungen">{(mehr ? zeilen : zeilen.slice(0, ERST)).map((z) => <li key={z.id} className="hd-pas">
              <div className="hd-pas-kopf"><strong>{z.titel}</strong><Zustand zustand={z.zustand} wort={z.wort} /></div>
              <p className="hd-neben">{uhr(z.ts)} · {z.wer}</p>{z.schritte && z.schritte !== z.titel ? <p>{z.schritte}</p> : null}{z.offen ? <p className="hd-grund">{z.offen}</p> : null}{z.wirkung ? <p className="hd-grund">{z.wirkung.satz}</p> : null}</li>)}</Liste>}
        <Gesten>{zeilen && zeilen.length > ERST ? <Knopf onClick={() => setMehr((x) => !x)}>{mehr ? "Weniger zeigen" : `Alle ${zeilen.length} zeigen`}</Knopf> : null}{offen ? null : <Knopf aria-expanded="true" onClick={() => setAuf(false)}>Schließen</Knopf>}</Gesten>
      </Teil>
    </section>
  );
}
