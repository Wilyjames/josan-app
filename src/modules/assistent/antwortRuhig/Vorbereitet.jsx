// ============================================================
//  25.12.2026 · WILY FÄNGT AN : « Drei Sachen sind fertig vorbereitet. » (ordre du Chef, 06:58 ; ULTRA-PREMIUM-1225.md ②). Zeichnung : vorbereitet.css.
//  Jede Sache steht einmal da : was es ist, wo, und an ihrem Ende der Knopf, der sie löst. Voll ist nur der Knopf der obersten offenen Sache.
//  Ein Tipp auf die Sache zeigt, was der Knopf bewirkt, und die anderen Wege. « Ja », « die zweite », « später » bleiben sagbar (dossierGespraech1225.js).
//  Gezeichnet wird nur : gerechnet, geprüft und geschrieben wird in components/loesen/Loesungen.jsx.
// ============================================================
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import Loesungen from "../../../components/loesen/Loesungen.jsx";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import "./vorbereitet.css";

/** « Führerschein ungültig · Joris Fernbach » : der Ort steht darunter, nicht im Titel. */
const ohneOrt = (t, ort) => (ort && t.endsWith(` · ${ort}`) ? t.slice(0, -ort.length - 3) : t);
/** Kein Ort : die eine Person, um die es geht. */
const werVon = (dinge) => { const n = [...new Set(dinge.flatMap((d) => d.namen || []).filter(Boolean))]; return n.length <= 2 ? n.join(", ") : ""; };
const NUMMER = /^Die (?:erste|zweite|dritte)$/u;

function Sache({ x, druecken }) {
  const [auf, setAuf] = useState(false), id = useId(), { titel } = x.dossier, { ursache, dinge, geht } = x.loesen, ort = x.dossier.ort || werVon(dinge), p = { ursache, dinge, geht, druecken };
  return (
    <li className="wvb-sache" data-anker="assistent.vorbereitet.sache" data-auf={auf ? "" : undefined}>
      <button type="button" className="wvb-text" aria-expanded={auf} aria-controls={id} onClick={() => setAuf(!auf)}>
        <strong>{ohneOrt(titel, ort)}<LinienIcon name="chevron" size={16} strich={1.8} /></strong>{ort ? <small>{ort}</small> : null}
      </button>
      <div className="wvb-tun" id={id}>{auf ? <Loesungen {...p} einzeln /> : <Loesungen {...p} klein ganz kleid="wvb-knopf" />}</div>
    </li>
  );
}

/**
 * @param {object}   p.f            die Antwort von `wilyBeginnt` ({ fertig: { liste, nr }, saetze, vorschlaege })
 * @param {*}        [p.druecken]   « Ja » zu Wily : gilt der Sache, die er gerade meint
 * @param {function} p.onVorschlag  (vorschlag)
 * @param {object}   [p.lesen]      { tun, an } : vorlesen
 */
export default function Vorbereitet({ f, druecken, onVorschlag, lesen = null }) {
  const { liste, nr } = f.fertig, leise = (f.vorschlaege || []).filter((v) => !NUMMER.test(v.text)), wort = tt(lesen && lesen.an ? "Vorlesen stoppen" : "Antwort vorlesen");
  return (
    <article className="wvb" data-jo="" data-anker="assistent.antwort" data-art="vorbereitet">
      <h3 className="wvb-titel" data-anker="assistent.satz">{f.saetze[0].text}</h3>
      <ol className="wvb-liste" data-anker="assistent.loesen">{liste.map((x, i) => <Sache key={x.dossier.id} x={x} druecken={i === nr ? druecken : undefined} />)}</ol>
      <div className="wvb-fuss">
        {leise.map((v) => <button key={v.text} type="button" className="wvb-leise" data-anker="assistent.vorschlag" onClick={() => onVorschlag(v)}>{v.text}</button>)}
        {lesen ? <button type="button" className="wvb-leise wvb-ton" data-anker="assistent.vorlesen" title={wort} aria-label={wort} aria-pressed={!!lesen.an} onClick={lesen.tun}><LinienIcon name={lesen.an ? "stopp" : "lautsprecher"} size={18} strich={1.7} /></button> : null}
      </div>
    </article>
  );
}
