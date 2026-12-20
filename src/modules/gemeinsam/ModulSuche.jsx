// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE — <ModulSuche>, LA RECHERCHE D'UN
//  MODULE, EN TÊTE DE SES ÉCRANS. La règle vit dans `modulSuche.js` (pure) ;
//  ici, seulement l'écran et le clavier.
//
//  EMPLOI :
//    <ModulSuche modulId="fuhrpark" quellen={quellen}
//      label="Fuhrpark durchsuchen"
//      platzhalter="Kennzeichen, Modell, Mitarbeiter, Nummer …" kurz="Fuhrpark suchen" />
//
//  ACCESSIBLE : le champ est un `combobox` (aria-expanded, aria-controls,
//  aria-activedescendant) ; les résultats un `listbox` de `group` titrés,
//  chaque ligne une `option`. Un statut poli dit le nombre de résultats.
//  CLAVIER : « / » (hors d'un champ) et Strg+K / ⌘K mettent le focus ici —
//  dans le module, la recherche du module passe avant la recherche globale ;
//  ↑ ↓ choisissent, Entrée ouvre, Échap vide (et, vide, rend le focus).
//  RENDU : la barre de la maison (`.fsearch-bar`), une seule ligne au
//  téléphone ; le reste dans `modulSucheStil.js`, en jetons seulement.
// ============================================================
import { useEffect, useId, useInsertionEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js"; import { gemI } from "./emojiGemeinsam.jsx";   // M12 lot 5 : ui:emoji_gemeinsam_1205 (AUS : la loupe d'hier)
import { usePasstPlatzhalter } from "../../lib/feldPassung.js";
import { modulSuchen, trefferFlach, suchAktiv, istSuchTaste } from "./modulSuche.js";
import { stilEinsetzen } from "./modulSucheStil.js";

export default function ModulSuche({ modulId = "modul", quellen = [], label, platzhalter, kurz, tastatur = true }) {
  const lang = platzhalter || tt("Suchen …");
  const [feldPass, ph, phTitel] = usePasstPlatzhalter(lang, kurz || tt("Suchen …"));
  useInsertionEffect(() => { stilEinsetzen(); }, []);
  const feld = useRef(null);
  const [text, setText] = useState("");
  const [offen, setOffen] = useState(false);
  const [aktiv, setAktiv] = useState(0); const [oeffnenFehler, setOeffnenFehler] = useState("");   // FAUTE-A2-partiels-16 (13.11) : un clic qui casse le dit
  const basis = `msuche-${modulId}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const listId = `${basis}-liste`;

  const gruppen = useMemo(() => modulSuchen(quellen, text), [quellen, text]);
  const flach = useMemo(() => trefferFlach(gruppen), [gruppen]);
  // Le rang de chaque catégorie dans la liste à plat (pour ↑ ↓ et aria-activedescendant).
  const ab = useMemo(() => gruppen.reduce((acc, g, i) => [...acc, i ? acc[i - 1] + gruppen[i - 1].treffer.length : 0], []), [gruppen]);
  const gesamt = gruppen.reduce((s, g) => s + g.gesamt, 0);
  const sucht = suchAktiv(text);
  const sichtbar = offen && sucht;
  const aktivIdx = flach.length ? Math.min(aktiv, flach.length - 1) : -1;

  const setFeld = (el) => { feld.current = el; feldPass(el); };

  // « / » et Strg+K : en CAPTURE, avant la recherche globale de la coque.
  useEffect(() => {
    if (!tastatur || typeof window === "undefined") return undefined;
    const an = (e) => {
      if (!istSuchTaste(e) || !feld.current || !feld.current.isConnected) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      feld.current.focus();
      if (feld.current.select) feld.current.select();
      setOffen(true);
    };
    window.addEventListener("keydown", an, true);
    return () => window.removeEventListener("keydown", an, true);
  }, [tastatur]);

  // L'option active reste à l'écran quand on la déplace au clavier.
  useEffect(() => {
    if (!sichtbar || aktivIdx < 0 || typeof document === "undefined") return;
    const el = document.getElementById(`${basis}-o-${aktivIdx}`);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
  }, [sichtbar, aktivIdx, basis]);

  const oeffnen = (t) => {
    if (!t) return;
    setOffen(false);
    if (feld.current && feld.current.blur) feld.current.blur();
    try { setOeffnenFehler(""); t.quelle.oeffnen(t.objekt); } catch (err) { console.warn("[ModulSuche] öffnen", err); setOeffnenFehler(`${tt("Konnte nicht geöffnet werden")}: ${t.titel || ""}`); }   // FAUTE-A2-partiels-16
  };
  const leeren = () => { setText(""); setAktiv(0); setOffen(false); setOeffnenFehler(""); };

  const taste = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!flach.length) return;
      e.preventDefault();
      setOffen(true);
      const n = flach.length;
      setAktiv((i) => (Math.min(i, n - 1) + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
    } else if (e.key === "Enter") {
      if (!sucht || !flach.length) return;
      e.preventDefault();
      oeffnen(flach[Math.max(0, aktivIdx)]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (text) leeren(); else if (feld.current) feld.current.blur();
    }
  };

  return (
    <div className="fsearch msuche no-print" data-modulsuche={modulId}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOffen(false); }}>
      <div className="fsearch-bar" role="search">
        <span className="fsearch-ic" aria-hidden="true">{gemI("🔍")}</span>
        <input ref={setFeld} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" spellCheck={false}
          role="combobox" aria-label={label || lang} aria-autocomplete="list"
          aria-expanded={sichtbar} aria-controls={sichtbar && flach.length ? listId : undefined}
          aria-activedescendant={sichtbar && aktivIdx >= 0 ? `${basis}-o-${aktivIdx}` : undefined}
          placeholder={ph} title={phTitel} value={text}
          onFocus={() => setOffen(true)}
          onChange={(e) => { setText(e.target.value); setAktiv(0); setOffen(true); }}
          onKeyDown={taste} />
        {text
          ? <button type="button" className="fsearch-x" aria-label={tt("Suche leeren")} title={tt("Leeren")}
              onClick={() => { leeren(); if (feld.current) feld.current.focus(); }}>×</button>
          : <kbd className="msuche-kbd" aria-hidden="true">/</kbd>}
      </div>
      <span className="msuche-sr" role="status" aria-live="polite">
        {sucht ? (gesamt ? `${gesamt} ${tt("Treffer")}` : tt("Keine Treffer")) : ""}{sucht && gruppen.stumm && gruppen.stumm.length ? ` · ${tt("nicht durchsucht")}: ${gruppen.stumm.map((s) => s.titel).join(", ")}` : ""}{oeffnenFehler ? ` · ${oeffnenFehler}` : ""}
      </span>{oeffnenFehler && <div className="msuche-leer" role="alert" data-anker="msuche-oeffnen-fehler">⚠ {oeffnenFehler}</div>}
      {sichtbar && (
        <div className="msuche-pop">
          {flach.length === 0
            ? <div className="msuche-leer">{tt("Keine Treffer für")} „{text.trim()}“{gruppen.stumm && gruppen.stumm.length ? <> · ⚠ {tt("nicht durchsucht")}: {gruppen.stumm.map((s) => s.titel).join(", ")}</> : null}</div>
            : (
              <div id={listId} role="listbox" aria-label={label || lang}>
                {gruppen.map((g, gi) => {
                  const kopfId = `${basis}-g-${g.id}`;
                  return (
                    <div key={g.id} role="group" aria-labelledby={kopfId} className="msuche-gruppe" data-kategorie={g.id}>
                      <div id={kopfId} className="msuche-gk" role="presentation">
                        <span>{tt(g.titel)}</span><span className="msuche-n">{g.gesamt}</span>
                      </div>
                      {g.treffer.map((t, ti) => {
                        const i = ab[gi] + ti;
                        return (
                          <div key={t.schluessel || i} id={`${basis}-o-${i}`} role="option" aria-selected={i === aktivIdx}
                            className="msuche-o" data-schluessel={t.schluessel}
                            onMouseDown={(e) => e.preventDefault()}
                            onMouseEnter={() => setAktiv(i)}
                            onClick={() => oeffnen(t)}>
                            {t.art && <span className="msuche-art">{t.art}</span>}
                            <span className="msuche-t">{t.titel}</span>
                            {t.bezug && <span className="msuche-b">{t.bezug}</span>}
                          </div>
                        );
                      })}
                      {g.gesamt > g.treffer.length && (
                        <div className="msuche-mehr" role="presentation">+ {g.gesamt - g.treffer.length} {tt("weitere — genauer suchen")}</div>)}
                    </div>
                  );
                })}
              </div>)}
        </div>)}
    </div>
  );
}
