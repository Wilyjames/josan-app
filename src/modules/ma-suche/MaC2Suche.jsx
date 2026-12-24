// La recherche du Mitarbeiter sur la palette (feuille du bas, sans onglet).
// Pas d'image palette pour cette feuille : elle est faite des composants mx-
// (mx-scrim, mx-sheet, mx-sh-h, mx-fld, mx-card / mx-row, mx-hint2) — A dpuk.
// Logique : celle de MaSearch, à l'identique (maSuchTreffer, mêmes props,
// mêmes gestes : ↑/↓ + Enter, Escape ferme, onNavigate(tab, ziel) puis onClose).
// Aucune lecture d'identité ; le matériel vient du même hook que MaSearch.
import { useEffect, useMemo, useRef, useState } from "react"; import { useRueckTaste } from "../maB3/rueckTaste.js";
import { tt } from "../../i18n.js";
import { useMaterial } from "../material/hooks.js";
import { maSuchTreffer } from "../../components/MaSearch.jsx"; import { aktivIndex, schritt, zeigen } from "./auswahl.js";
import { bereichTreffer, karteZeigen } from "./bereiche.js"; import { sucheQuellen, sucheNeuLesen } from "../../lib/sucheLuecken.js"; import { maSucheStand } from "../../lib/sucheStand.js"; import { usePlanUngelesen } from "../../lib/planUngelesenHook.js";   // MA-3 (23.12)
import "../ma-einreichen/ma-c2-host.css";

const X = "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z";
const LUPE = "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14Z";
// une icône par destination (plan, material, antr)
const SUCHE_IKONE = Object.freeze({
  plan: "M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 16H5V9h14v11Z",
  material: "M20 7 12 3 4 7v10l8 4 8-4V7Zm-8 11.8-6-3V9.2l6 3v6.6Zm1-8.3L7.2 7.6 12 5.2l4.8 2.4L13 9.5Z",
  antr: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm2 16H8v-2h8v2Zm0-4H8v-2h8v2Zm-3-5V3.5L18.5 9H13Z",
});

export function C2SucheBlatt({ q, onQ, results, aktiv, onAktiv, onWahl, onClose, onTaste, inputRef, laedt = false, stand = [], onErneut = null }) {
  const query = String(q || "").trim();
  return (
    <div className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label={tt("Suchen")}>
        <div className="mx-sh-h mx-c2-info">
          <span className="mx-tic"><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={LUPE} /></svg></span>
          <span><b>{tt("Suchen")}</b><small>{tt("Baustelle, Material, Antrag …")}</small></span>
          <button className="mx-x" onClick={onClose} aria-label="Schließen">
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={X} /></svg>
          </button>
        </div>
        <div className="mx-sh-b">
          <label className="mx-fld">{tt("Suchen")}
            <input ref={inputRef} value={q} onChange={(e) => onQ(e.target.value)} onKeyDown={onTaste}
              role="combobox" aria-autocomplete="list" aria-controls={results.length ? "mas-liste" : undefined} aria-expanded={results.length > 0} aria-activedescendant={results.length ? "mas-opt-" + aktiv : undefined}
              placeholder={tt("Baustelle, Material, Antrag …")} />
          </label>
          {query.length >= 2 && !results.length && <p className="mx-hint2">{laedt ? tt("Wird geladen …") : stand.length ? tt("Im geladenen Teil nichts gefunden.") : tt("Nichts gefunden.")}</p>}
          {query.length >= 2 && stand.map((s) => <p key={s} className="mx-hint2" role="status" data-anker="ma-suche-stand">{s}{onErneut && <>{" "}<button type="button" className="btn-ghost sm" onClick={onErneut}>{tt("Erneut laden")}</button></>}</p>)}
          {query.length < 2 && <p className="mx-hint2">{tt("Mindestens 2 Zeichen eingeben.")}</p>}
          {results.length > 0 && (
            <div className="mx-card mx-rows" id="mas-liste" role="listbox" aria-label={tt("Suchen")} data-anker="ma-suche-treffer">
              {results.map((r, i) => (
                <button key={i} id={"mas-opt-" + i} role="option" aria-selected={i === aktiv} className="mx-row"
                  onMouseEnter={() => onAktiv(i)} onClick={() => onWahl(r)}>
                  <span className="mx-ri"><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={SUCHE_IKONE[r.tab] || LUPE} /></svg></span>
                  <span className="mx-tx"><b title={r.titel}>{r.titel}</b><small title={r.art + (r.sub ? " · " + r.sub : "")}>{r.art}{r.sub ? " · " + r.sub : ""}</small></span>
                  <svg className="mx-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MaC2Suche({ data, name, antraege = [], onNavigate: weiter, onClose, meId = null }) {
  const onNavigate = (tab, ziel) => { if (weiter) weiter(tab, ziel); if (ziel && ziel.karte) karteZeigen(ziel.karte); };   // MA-3 : un résultat du Profil mène à SA carte
  const material = useMaterial(); usePlanUngelesen();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState({ q: "", i: 0 });
  const inputRef = useRef(); const zu = useRueckTaste(true, onClose);   // PR-ma-f-03 : le Retour ferme Suchen (✕, fond, Échap consomment la même entrée)
  useEffect(() => { inputRef.current && inputRef.current.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && !e.defaultPrevented) onClose && onClose(); };   // rev-suche 3 : Échap déjà pris par une question au-dessus (même règle que MaSearch, rev-components 4)
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const query = String(q || "").toLowerCase().trim();
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);
  const results = useMemo(
    () => [...bereichTreffer(q).map((x) => ({ art: tt("In der App"), titel: tt(x.titel), sub: tt(x.sub), tab: x.tab, ziel: x.ziel })), ...maSuchTreffer({ q, weeks, name, antraege, meId, material: { inventar: material.inventar, bewegungen: material.bewegungen } })],
    [q, weeks, name, antraege, meId, material.inventar, material.bewegungen]);
  const aktiv = sel.q === query ? aktivIndex(sel.i, results.length) : 0;
  useEffect(() => { if (results.length && typeof document !== "undefined") zeigen(document, aktiv); }, [aktiv, results.length]);   const setAktiv = (fn) => setSel({ q: query, i: typeof fn === "function" ? fn(aktiv) : fn });
  const waehle = (r) => { if (!r) return; onNavigate && onNavigate(r.tab, r.ziel); onClose && onClose(); };
  const tastatur = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((i) => schritt(i, 1, results.length)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((i) => schritt(i, -1, results.length)); }
    else if (e.key === "Enter") { e.preventDefault(); waehle(results[aktiv]); }
  };
  return (
    <div className="ma-c2-hote ma-c2-fix" data-anker="ma-suche">
      <C2SucheBlatt q={q} onQ={setQ} results={results} aktiv={aktiv} onAktiv={setAktiv} onWahl={waehle}
        onClose={zu} onTaste={tastatur} inputRef={inputRef} laedt={material.laedt}
        stand={maSucheStand(sucheQuellen({ weeks, antraege, material }))} onErneut={() => sucheNeuLesen(material.refresh)} />
    </div>
  );
}
