// ============================================================
//  GlobalSearch — recherche transversale dans toute l'app (Wortlaut 19.07 :
//  « un système de recherche globale »). Cherche Mitarbeiter, Baustellen,
//  A-Nummern, Rechnungen et Anträge depuis les données déjà en mémoire, et
//  navigue vers la vue concernée (deep-link Kasten pour les Baustellen).
// ============================================================
import { useMemo, useState, useEffect, useRef } from "react";
import { tt } from "../i18n.js";
import { C } from "../styles.js";
import { useMaterial } from "../modules/material/hooks.js";
import { sucheAlles, MIN_ZEICHEN } from "../lib/globalSuche.js";

const norm = (s) => String(s || "").toLowerCase();

// n°281 : `fin` descend jusqu'ici — les factures saisies A LA MAIN vivent là,
// et seul le registre importé (`rechnreg`) était relu par la loupe.
export default function GlobalSearch({ data, antraege = [], rechnreg = null, fin = null, allow = [], onNavigate, onClose }) {
  const material = useMaterial();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState({ q: "", i: 0 }); // navigation clavier ↑/↓ + Enter (dérivée par requête)
  const inputRef = useRef();
  useEffect(() => { inputRef.current && inputRef.current.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const query = norm(q).trim();
  const sd = useMemo(() => (data && data.stammdaten) || {}, [data]);
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);

  // Le moteur vit dans lib/globalSuche.js — testable, et testé jusqu'à ses
  // verrous (`allow`) : une recherche traverse tous les domaines à la fois,
  // c'est la porte la plus large de l'app.
  // n°300 : le texte BRUT descend au moteur — il interroge l'autorité de
  // lecture du matériel, qui distingue la casse sur l'id complet. `query`
  // (minuscules) reste la botte de foin des sous-chaînes.
  const results = useMemo(
    () => sucheAlles(q, { sd, weeks, material, antraege, rechnreg, fin, allow, uebersetze: tt }),
    [q, sd, weeks, antraege, rechnreg, fin, allow, material],
  );

  // Sélection clavier DÉRIVÉE : nouvelle requête → index 0 (aucun effet).
  const aktiv = sel.q === query ? Math.min(sel.i, Math.max(0, results.length - 1)) : 0;
  const setAktiv = (fn) => setSel({ q: query, i: typeof fn === "function" ? fn(aktiv) : fn });
  const waehle = (r) => { if (!r || !r.view) return; onNavigate && onNavigate(r.view, r.ziel); onClose && onClose(); };
  const tastatur = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setAktiv((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAktiv((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); waehle(results[aktiv]); }
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div className="modal" style={{ maxWidth: 640, width: "94vw", maxHeight: "82vh", overflow: "auto" }}>
        <div className="modal-h"><span className="antrag-ic" style={{ background: C.prim }}>🔎</span>
          <b>{tt("Suche in der ganzen App")}</b>
          <button className="m-x" onClick={onClose}>{tt("×")}</button></div>
        {/* 04.09.2026, règle (3) : le placeholder disparaît à la frappe — il ne peut pas être la seule étiquette. */}
        <input ref={inputRef} className="inp" aria-label={tt("Suche in der ganzen App")} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={tastatur}
          role="combobox" aria-expanded={results.length > 0} aria-activedescendant={results.length ? "gs-opt-" + aktiv : undefined}
          placeholder={tt("Mitarbeiter, Baustelle, Material/QR, Kunde, A-Nr., Rechnung, Antrag …")} />
        {query.length >= MIN_ZEICHEN && !results.length &&
          <div className="hint" style={{ marginTop: 10 }}>{tt("Nichts gefunden.")}</div>}
        {query.length < MIN_ZEICHEN &&
          <div className="hint" style={{ marginTop: 10 }}>{tt("Mindestens 2 Zeichen eingeben — ↑/↓ wählen, Enter öffnen.")}</div>}
        <div role="listbox" style={{ margin: "8px 22px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
          {results.map((r, i) => (
            <button key={i} id={"gs-opt-" + i} role="option" aria-selected={i === aktiv}
              className="team-pill" disabled={!r.view}
              /* S38 (11.09.2026) — une ligne de résultat éteinte laissait
                 croire à une panne. Elle n'en est pas une : ce résultat n'a
                 pas d'écran à lui, il ne sert qu'à situer. */
              title={r.view ? "" : tt("Dieser Treffer hat keine eigene Ansicht")}
              style={{ textAlign: "left", alignItems: "center", cursor: r.view ? "pointer" : "default", opacity: r.view ? 1 : 0.6,
                }}
              onMouseEnter={() => setAktiv(i)}
              onClick={() => waehle(r)}>
              <span style={{ fontSize: "var(--fs-2xl)", marginRight: 8 }}>{r.ic}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                {/* 04.09.2026, règle (4) : on tronque — donc on donne le texte entier
                    au survol et au lecteur d'écran. Le modèle est DateiVorschau.jsx:51. */}
                <b title={r.titel} style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.titel}</b>
                <em className="fns" title={r.art + (r.sub ? " · " + r.sub : "")} style={{ fontStyle: "normal", color: C.slate, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.art}{r.sub ? " · " + r.sub : ""}</em>
              </span>
              {r.view && <span style={{ color: C.slate }}>→</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
