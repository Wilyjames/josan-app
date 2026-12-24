// ============================================================
//  18.12.2026 · stammdaten:ma_anlage_1218 (AUS) — das Feld « Name » der
//  Mitarbeiter-Zeile (siehe maAnlage.js). Ein Entwurf, solange das Feld die
//  Hand hat ; geschrieben wird beim Verlassen, mit Enter UND beim Abbau des
//  Feldes (Ansicht verlassen, Zeile abgebaut, Seite geschlossen) — ein
//  getippter Name geht nicht mehr still verloren. Leer / « Neuer Mitarbeiter »
//  wird nicht geschrieben, sondern gesagt ; ohne Schreibrecht sagt das Feld es.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js"; import { stammWieVorherAn } from "./stammWieVorher1224.js";
import { NAME_NICHT_GESPEICHERT, NAME_OHNE_RECHT, nameNormal, nameUrteil } from "./maAnlage.js";

// La feuille du champ (voie C22 : styles.js est épinglé à l'octet) — posée UNE fois dans <head> au premier montage,
// donc seulement clé AN (le champ n'existe pas AUS : DOM d'hier). Le champ Name garde la largeur de la colonne
// comme l'ancien `td > .inp` (mobile : pleine largeur ; bureau : 28ch).
const MA_NAME_FELD_CSS = "@media(max-width:620px){.tbl.tbl-karten.stamm-mitarbeiter tbody td[data-lbl]>.ma-name-feld>.inp{width:100%;max-width:100%;min-width:0;min-height:var(--tap);font-size:var(--fs-md)}}"
  + "@media(min-width:621px){.stamm-mitarbeiter td:nth-child(1)>.ma-name-feld>.inp{min-width:28ch}}";
// stammdaten:wie_vorher_1224 : langeTexte1223.js donnait 24rem à TOUS les noms, « Eintritt » et « E-Mail » sortaient du cadre à 1440.
// 28ch comme le 22.12. ; seul un nom plus long élargit la colonne (field-sizing ; un moteur qui l'ignore garde 28ch).
export const NAME_WIE_VORHER_CSS = "@media(min-width:621px){.shell .content .stamm-schirm .stamm-mitarbeiter .ma-name-feld>.inp{width:auto;field-sizing:content;min-width:max(28ch,100%);max-width:min(24rem,60vw)}}";
function stilEinsetzen() {
  if (typeof document === "undefined" || document.getElementById("ma-name-feld-stil")) return;
  const st = document.createElement("style"); st.id = "ma-name-feld-stil"; st.textContent = MA_NAME_FELD_CSS + (stammWieVorherAn() ? NAME_WIE_VORHER_CSS : ""); document.head.appendChild(st);
}

export default function MaNameFeld({ wert = "", darf = true, speichern, melden, className = "inp cell" }) {
  useEffect(stilEinsetzen, []);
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
