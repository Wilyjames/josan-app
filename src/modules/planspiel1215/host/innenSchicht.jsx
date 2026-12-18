// ============================================================
//  PLANSPIEL V2 1218 · INTÉRIEURS — LA COUCHE (le moteur), montée par l'hôte dans le conteneur que la ville pose (.pl-innen).
//  Ordre de la Chefin (18.12, 19:50 Berlin) : « Quand on zoome ou clique sur un élément, l'univers de cet élément doit
//  s'ouvrir, pas seulement un texte explicatif … Chaque élément du Planspiel est un Planspiel en lui-même. » Décisions COORD
//  (20:17Z, 20:19Z) : l'hôte MONTE les vues de PLANSPIEL-2 (InnenAnsicht) et de PLANSPIEL-3 (Baustelle, Mitarbeiter,
//  Wochenplan) ; il ne les dessine pas. Cette couche ne dessine que le cadre :
//   · le fil « Stadt › … » : chaque niveau se rouvre d'un clic, « Stadt » rend la ville ; « ‹ » remonte d'un niveau ; Échap aussi ;
//   · l'état de la lecture, dit tel quel : « Wird gelesen … », le refus du profil (le texte du lecteur), « nicht gelesen » ;
//   · un objet de la vue qui a lui-même un univers s'ouvre par-dessus (une pile, `oeffnen`) ;
//   · « Einstellen » (premier niveau d'un élément de la ville) : la fiche d'hier sur son onglet Einstellen — la porte des gestes
//     existants reste la même (Steuern : même porte, mêmes droits, même confirmation).
//  Aucune donnée n'est calculée ici, aucune minuterie, rien n'est écrit. Une relecture de l'app (sonnettes E2) relit le niveau
//  affiché (`stand`). Clé planspiel:innen_ansicht_1218 (AUS : jamais montée). Pas de <select>, pas de px sauf 1px.
// ============================================================
import React, { useCallback, useEffect, useRef, useState } from "react";

export const SCHICHT_CSS = `
.ps1215 .pli{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--grund,#08121B);color:var(--tinte,#F2F7FA);font-family:var(--jf,inherit);border-radius:inherit;overflow:hidden}
.ps1215 .pli-kopf{display:flex;align-items:center;gap:.5rem;padding:.5rem .75rem;border-bottom:1px solid var(--linie,#1D3549);background:linear-gradient(180deg,var(--ps-nacht2,#0B1722),var(--ps-nacht,#08121B))}
.ps1215 .pli-kn{display:inline-flex;flex:none;align-items:center;justify-content:center;min-width:2.75rem;min-height:2.75rem;padding:0 .875rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:999rem;background:var(--ps-kn,#13283A);color:var(--tinte,#F2F7FA);font:inherit;font-size:.875rem;font-weight:600;cursor:pointer}
.ps1215 .pli-kn:hover{background:var(--ps-kn2,#1A3549);border-color:#3A6280}
.ps1215 .pli-rund{width:2.75rem;padding:0;font-size:1.25rem;line-height:1}
.ps1215 .pli-pfad{flex:1;min-width:0}
.ps1215 .pli-pfad ol{display:flex;flex-wrap:wrap;align-items:center;list-style:none;margin:0;padding:0;font-size:.875rem}
.ps1215 .pli-pfad li{display:inline-flex;align-items:center;min-width:0;max-width:100%}
.ps1215 .pli-pfad li+li::before{content:"›";color:var(--tx-muted,#8FA6B8);padding:0 .25rem}
.ps1215 .pli-pfad button{min-height:2.75rem;padding:0 .375rem;border:0;border-radius:.5rem;background:transparent;color:var(--akzent-tx,#9FEAFF);font:inherit;cursor:pointer;text-align:left}
.ps1215 .pli-pfad button:hover{text-decoration:underline}
.ps1215 .pli-pfad [aria-current]{padding:0 .375rem;color:var(--tinte,#F2F7FA);font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ps1215 .pli-rumpf{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:1rem}
.ps1215 .pli-stand{margin:0;padding:1rem;border:1px solid var(--linie,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.5}
.ps1215 .pli :focus-visible{outline:.125rem solid var(--ps-cyan,#9FEAFF);outline-offset:.125rem}
@media (max-width:47.5rem){.ps1215 .pli-kopf{gap:.25rem;padding:.375rem .5rem}.ps1215 .pli-rumpf{padding:.75rem}}
@media (prefers-reduced-motion:no-preference){.ps1215 .pli{animation:pli-auf .18s ease-out}}
@keyframes pli-auf{from{opacity:0}to{opacity:1}}
`;

export const TEXT = Object.freeze({
  laden: "Wird gelesen …",
  aus: "Dieses Innere ist ausgeschaltet.",
  fehler: "Inneres nicht gelesen: der Leser hat keine Antwort gegeben.",
  verweigert: "Das Innere dieses Elements darf dein Profil nicht sehen.",
  kein: "Kein eigenes Inneres.",
  ansicht: "Ansicht nicht geladen.",
});

const txt = (v) => (v == null ? "" : String(v).trim());
const titelVon = (e) => (e && e.modell && txt(e.modell.titel)) || null;
const refSchluessel = (ref) => (typeof ref === "string" ? ref : JSON.stringify(ref || null));

/** Une vue qui tombe ne fait pas tomber la couche : le cadre reste, et le texte le dit. */
class AnsichtGrenze extends React.Component {
  constructor(p) { super(p); this.state = { fehler: false }; }
  static getDerivedStateFromError() { return { fehler: true }; }
  componentDidCatch() { /* dit à l'écran, rien d'autre */ }
  render() { return this.state.fehler ? <p className="pli-stand" role="status">{TEXT.ansicht}</p> : this.props.children; }
}

/** Ce que dit un niveau qui n'est pas (encore) un intérieur. */
export function standText(ergebnis) {
  if (!ergebnis) return TEXT.kein;
  if (ergebnis.art === "verweigert") return txt(ergebnis.modell && ergebnis.modell.text) || TEXT.verweigert;
  if (ergebnis.art === "aus") return TEXT.aus;
  if (ergebnis.art === "kein") return txt(ergebnis.text) ? `${TEXT.kein} ${txt(ergebnis.text)}` : TEXT.kein;
  if (ergebnis.art === "fehler") return TEXT.fehler;
  return null;
}

/**
 * La couche. `lesen(ref)` → le résultat de host/innen.js#innenLesen ; `ansichtLaden(domaene)` → le composant de la vue
 * (PLANSPIEL-2 / PLANSPIEL-3) ; `zu()` rend la ville ; `einstellen()` (facultatif) ouvre la fiche d'hier sur « Einstellen ».
 */
export function InnenSchicht({ start, startTitel = null, lesen, ansichtLaden, thema = "dunkel", stand = 0, zu, einstellen = null }) {
  const [stapel, setStapel] = useState(() => [{ ref: start, titel: txt(startTitel) || null }]);
  const [anzeige, setAnzeige] = useState(null);   // { ebene, ergebnis, Ansicht }
  const zurueckRef = useRef(null);
  const oben = stapel.length - 1;
  const ref = stapel[oben].ref;
  const ebene = `${oben}|${refSchluessel(ref)}`;

  useEffect(() => {
    let lebt = true;
    (async () => {
      let ergebnis = null;
      try { ergebnis = await lesen(ref); } catch { ergebnis = { art: "fehler" }; }
      let Ansicht = null;
      if (ergebnis && ergebnis.art === "innen") { try { Ansicht = await ansichtLaden(ergebnis.domaene); } catch { Ansicht = null; } }
      if (!lebt) return;
      setAnzeige({ ebene, ergebnis, Ansicht });
      const t = titelVon(ergebnis);
      if (t) setStapel((s) => (s.length - 1 === oben && s[oben].titel !== t ? s.map((x, i) => (i === oben ? { ...x, titel: t } : x)) : s));
    })();
    return () => { lebt = false; };
  }, [ebene, stand]);   // eslint-disable-line react-hooks/exhaustive-deps

  // au premier rendu et à chaque changement de niveau : le focus sur « ‹ » (le clavier reste dans la couche)
  useEffect(() => { try { if (zurueckRef.current) zurueckRef.current.focus({ preventScroll: true }); } catch { /* sans focus */ } }, [ebene]);

  const oeffnen = useCallback((ziel, titel = null) => { if (ziel) setStapel((s) => [...s, { ref: ziel, titel: txt(titel) || null }]); }, []);
  const zurueck = () => { if (stapel.length > 1) setStapel((s) => s.slice(0, -1)); else if (zu) zu(); };
  const taste = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); zurueck(); } };

  const da = anzeige && anzeige.ebene === ebene ? anzeige : null;
  const e = da ? da.ergebnis : null;
  const titel = stapel[oben].titel || titelVon(e) || "Inneres";
  let rumpf;
  if (!da) rumpf = <p className="pli-stand" role="status">{TEXT.laden}</p>;
  else if (e && e.art === "innen") {
    const Ansicht = da.Ansicht;
    rumpf = Ansicht
      ? <AnsichtGrenze key={`${ebene}|${stand}`}><Ansicht innen={e.modell} thema={thema} oeffnen={oeffnen} anker={e.anker || null} filter={e.filter || null} hinweis={e.hinweis || null} /></AnsichtGrenze>
      : <p className="pli-stand" role="status">{TEXT.ansicht}</p>;
  } else rumpf = <p className="pli-stand" role="status">{standText(e)}</p>;

  return (
    <div className="pli" role="dialog" aria-modal="true" aria-label={`Inneres: ${titel}`} data-thema={thema} data-ebene={oben} onKeyDown={taste}>
      <style>{SCHICHT_CSS}</style>
      <header className="pli-kopf">
        <button ref={zurueckRef} type="button" className="pli-kn pli-rund" aria-label={oben ? "Eine Ebene zurück" : "Zurück zur Stadt"} onClick={zurueck}>‹</button>
        <nav className="pli-pfad" aria-label="Pfad">
          <ol>
            <li><button type="button" onClick={() => zu && zu()}>Stadt</button></li>
            {stapel.map((x, i) => (
              <li key={i}>{i === oben
                ? <span aria-current="page">{x.titel || titel}</span>
                : <button type="button" onClick={() => setStapel((s) => s.slice(0, i + 1))}>{x.titel || "Inneres"}</button>}</li>
            ))}
          </ol>
        </nav>
        {oben === 0 && einstellen ? <button type="button" className="pli-kn" onClick={einstellen}>Einstellen</button> : null}
        <button type="button" className="pli-kn pli-rund" aria-label="Zur Stadt" onClick={() => zu && zu()}>×</button>
      </header>
      <div className="pli-rumpf">{rumpf}</div>
    </div>
  );
}
