// ============================================================
//  18.12.2026 · stammdaten:ma_anlage_1218 (AUS) — das Feld « Name » der
//  Mitarbeiter-Zeile (siehe maAnlage.js). Ein Entwurf, solange das Feld die
//  Hand hat ; geschrieben wird beim Verlassen, mit Enter UND beim Abbau des
//  Feldes (Ansicht verlassen, Zeile abgebaut, Seite geschlossen) — ein
//  getippter Name geht nicht mehr still verloren. Leer / « Neuer Mitarbeiter »
//  wird nicht geschrieben, sondern gesagt ; ohne Schreibrecht sagt das Feld es.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { NAME_NICHT_GESPEICHERT, NAME_OHNE_RECHT, nameNormal, nameUrteil } from "./maAnlage.js";

export default function MaNameFeld({ wert = "", darf = true, speichern, melden, className = "inp cell" }) {
  const gespeichert = String(wert ?? "");
  const [entwurf, setEntwurf] = useState(null);
  const [hinweis, setHinweis] = useState("");
  const ref = useRef({ entwurf: null, gespeichert, speichern, melden });
  ref.current = { entwurf, gespeichert, speichern, melden };

  const schreiben = (roh, still = false) => {
    const r = ref.current;
    if (roh == null) return;
    const neu = nameNormal(roh);
    if (neu === nameNormal(r.gespeichert)) { setEntwurfSicher(null); return; }
    const grund = nameUrteil(neu);
    if (grund) { if (!still) { setHinweis(grund); if (r.melden) r.melden(grund); } return; }
    setHinweis("");
    let p; try { p = Promise.resolve(r.speichern && r.speichern(neu)); } catch (e) { p = Promise.reject(e); }
    p.then((ok) => { if (ok === false && !still) { setHinweis(NAME_NICHT_GESPEICHERT); if (r.melden) r.melden(NAME_NICHT_GESPEICHERT); } else setEntwurfSicher(null); },
      () => { if (!still) setHinweis(NAME_NICHT_GESPEICHERT); });
  };
  const lebt = useRef(true);
  const setEntwurfSicher = (v) => { if (lebt.current) setEntwurf(v); };

  // Abbau ohne blur, Seite geschlossen : der Entwurf geht trotzdem hinaus.
  useEffect(() => {
    lebt.current = true;
    const weg = () => { const e = ref.current.entwurf; if (e != null) schreiben(e, true); };
    if (typeof window !== "undefined") window.addEventListener("pagehide", weg);
    return () => {
      lebt.current = false;
      if (typeof window !== "undefined") window.removeEventListener("pagehide", weg);
      weg();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!darf) {
    return (
      <span className="ma-name-feld" data-anker="stamm.ma-name" data-zustand="ohne-recht">
        <input className={className} value={gespeichert} title={tt(NAME_OHNE_RECHT)} readOnly aria-readonly="true"
          onFocus={() => setHinweis(NAME_OHNE_RECHT)} onBlur={() => setHinweis("")} />
        {hinweis ? <span className="fns" role="note">{tt(hinweis)}</span> : null}
      </span>
    );
  }
  return (
    <span className="ma-name-feld" data-anker="stamm.ma-name" data-zustand={hinweis ? "abgelehnt" : entwurf != null ? "entwurf" : "gespeichert"}>
      <input className={className} value={entwurf != null ? entwurf : gespeichert} title={gespeichert} aria-invalid={hinweis ? "true" : undefined}
        onChange={(e) => { setEntwurf(e.target.value); if (hinweis) setHinweis(""); }}
        onBlur={(e) => schreiben(entwurf != null ? e.target.value : null)}
        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
      {hinweis ? <span className="fns" role="alert">{tt(hinweis)}</span> : null}
    </span>
  );
}
