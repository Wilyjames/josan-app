// ============================================================
//  PLANSPIEL V2 1218 · INTÉRIEURS — LA COUCHE (le moteur), montée par l'hôte dans le conteneur que la ville pose (.pl-innen).
//  Ordre du Chef (18.12, 19:50 Berlin) : « Quand on zoome ou clique sur un élément, l'univers de cet élément doit s'ouvrir,
//  pas seulement un texte explicatif … Chaque élément du Planspiel est un Planspiel en lui-même. » Décisions COORD (20:17Z,
//  20:19Z, 20:34Z) : l'hôte MONTE les vues de PLANSPIEL-2 (InnenAnsicht.jsx) et de PLANSPIEL-3 (Baustelle, Mitarbeiter,
//  Wochenplan) ; il ne les dessine pas. Cette couche tient seulement :
//   · la pile des univers : le fil que la vue dessine (pfad) est « Stadt › Quartier › niveau 1 › … » ; « Stadt » rend la ville,
//     un niveau d'avant se rouvre (onZiel("ebene:<i>")), un objet qui a son propre univers s'ouvre par-dessus (onZiel(<id>)) ;
//     « Zurück » (onZurueck) et Échap remontent d'un niveau ;
//   · l'état de la lecture tant qu'aucune vue n'est montée, dit tel quel : « Wird gelesen … », « nicht gelesen », « kein Inneres » ;
//   · « Einstellen » (premier niveau d'un élément de la ville, dans la barre de la vue : `aktionen`) : la fiche d'hier sur son
//     onglet Einstellen — la porte des
//     gestes existants reste la même (Steuern : même porte, mêmes droits, même confirmation) ;
//   · ce que la table donne à l'élément : `anker` (l'hôte descend à la section #pi-<anker>), `filter` (la vue marque et met en tête) ;
//     les listes au-delà de 24 lignes : « Alle n zeigen » (`alle` / `onAlle`, retenu par niveau).
//  Aucune donnée n'est calculée ici, aucune minuterie, rien n'est écrit. Une relecture de l'app (sonnettes E2) relit le niveau
//  affiché (`stand`). Clé planspiel:innen_ansicht_1218 (AUS : jamais montée). Pas de <select>, pas de px sauf 1px.
// ============================================================
import React, { cloneElement, isValidElement, useCallback, useEffect, useRef, useState } from "react";
import { Hier } from "./einstellen/einfach1222/Hier.jsx";   // PLAN 1222 (planspiel:plan_konzept_1222 ; AUS : le bouton « Einstellen » d'hier)
import { orteInnen } from "./einstellen/einfach1222/orte.js";
import { planKonzeptAn } from "./plan1222/tor.js";

export const SCHICHT_CSS = `
.ps1215 .pli{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--ps-nacht,#08121B);color:var(--tinte,#F2F7FA);font-family:var(--jf);border-radius:inherit;overflow:hidden}
.ps1215 .pli-rumpf{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:.75rem}
.ps1215 .pli-kopf{display:flex;align-items:center;flex-wrap:wrap;gap:.25rem .5rem;margin:0 0 .75rem;padding:.375rem .5rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72))}
.ps1215 .pli-kn{display:inline-flex;flex:none;align-items:center;justify-content:center;gap:.375rem;min-width:2.75rem;min-height:2.75rem;padding:0 .875rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:999rem;background:var(--ps-kn,#13283A);color:var(--tinte,#F2F7FA);font:inherit;font-size:var(--fs-lg,0.9375rem);font-weight:600;cursor:pointer}
.ps1215 .pli-kn:hover{background:var(--ps-kn2,#1A3549);border-color:#3A6280}
.ps1215 .pli-pfad{display:flex;flex-wrap:wrap;align-items:center;list-style:none;margin:0;padding:0;font-size:var(--fs-lg,0.9375rem);min-width:0}
.ps1215 .pli-pfad li{display:inline-flex;align-items:center;min-width:0;max-width:100%}
.ps1215 .pli-pfad li+li::before{content:"›";color:var(--tx-muted,#8FA6B8);padding:0 .25rem}
.ps1215 .pli-pfad button{min-height:2.75rem;padding:0 .375rem;border:0;border-radius:.5rem;background:transparent;color:var(--akzent-tx,#9FEAFF);font:inherit;cursor:pointer;text-align:left}
.ps1215 .pli-pfad button:hover{text-decoration:underline}
.ps1215 .pli-pfad span{padding:0 .375rem;color:var(--tx-body,#B9CEDC)}
.ps1215 .pli-pfad [aria-current]{color:var(--tinte,#F2F7FA);font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ps1215 .pli-stand{margin:0;padding:1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.5}
.ps1215 .pli-regler{display:grid;gap:.75rem;justify-items:start;max-width:44rem;margin:0 0 .75rem;padding:1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-nacht,#08121B)}
.ps1215 .pli-regler>.e22{width:100%}
.ps1215 .pli-einst{font-size:var(--fs-lg,0.9375rem);letter-spacing:0}
.ps1215 .pli :focus-visible{outline:.125rem solid var(--ps-cyan,#9FEAFF);outline-offset:.125rem}
@media (max-width:47.5rem){.ps1215 .pli-rumpf{padding:.5rem}}
.ps1215 .pli-mitte{flex:1;min-height:0;display:flex}
.ps1215 .pli-mitte>.pli-rumpf{min-width:0}
.ps1215 .pli-seite{flex:0 0 24rem;max-width:42%;min-height:0;overflow:auto;overscroll-behavior:contain;padding:.75rem 1rem;border-left:1px solid var(--ps-rand,#1D3549);background:var(--ps-kn,#0D1B27)}
.ps1215 .pli-seite:empty,.ps1215 .pli-seite[hidden]{display:none}
@media (max-width:60rem){.ps1215 .pli-mitte{flex-direction:column}.ps1215 .pli-seite{flex:0 1 auto;max-width:none;max-height:60%;border-left:0;border-top:1px solid var(--ps-rand,#1D3549);padding:.25rem .75rem}}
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
export const STADT = "stadt";   // pfad[0].ziel : la ville
export const EBENE = /^ebene:(\d+)$/;   // pfad[i].ziel : un niveau d'avant de la pile

const txt = (v) => (v == null ? "" : String(v).trim());
// la Zentrale et les Quartiere gardent le titre de leur entrée (« Autopilot », « Quartiere ») : leur vue dessine le reste du fil
const titelVon = (e) => (e && (e.domaene === "zentrale" || e.domaene === "quartiere") ? null : (e && e.modell && txt(e.modell.titel)) || null);
const refSchluessel = (ref) => (typeof ref === "string" ? ref : JSON.stringify(ref || null));

/** Une vue qui tombe ne fait pas tomber la couche : `ersatz` (le cadre de la couche et le texte) prend sa place. */
class AnsichtGrenze extends React.Component {
  constructor(p) { super(p); this.state = { fehler: false }; }
  static getDerivedStateFromError() { return { fehler: true }; }
  componentDidCatch() { /* dit à l'écran, rien d'autre */ }
  // une nouvelle lecture redonne sa chance à une vue tombée, sans jeter la vue qui marche (une saisie commencée y reste) : C2-UEBERNEHMEN 22.12
  componentDidUpdate(vor) { if (this.state.fehler && vor.stand !== this.props.stand) this.setState({ fehler: false }); }
  render() { return this.state.fehler ? this.props.ersatz : this.props.children; }
}

/** Ce que dit un niveau sans vue montée. */
export function standText(ergebnis) {
  if (!ergebnis) return TEXT.kein;
  if (ergebnis.art === "verweigert") return txt(ergebnis.modell && ergebnis.modell.text) || TEXT.verweigert;
  if (ergebnis.art === "aus") return TEXT.aus;
  if (ergebnis.art === "kein") return txt(ergebnis.text) ? `${TEXT.kein} ${txt(ergebnis.text)}` : TEXT.kein;
  if (ergebnis.art === "fehler") return TEXT.fehler;
  return null;
}

/** Le fil donné à la vue : Stadt › Quartier › chaque niveau (un niveau d'avant porte « ebene:<i> »). */
export function pfadAus(stapel, { viertel = null, titel = null } = {}) {
  const oben = stapel.length - 1;
  return [
    { titel: "Stadt", ziel: STADT },
    ...(txt(viertel) ? [{ titel: txt(viertel) }] : []),
    ...stapel.map((x, i) => (i < oben ? { titel: x.titel || "Inneres", ziel: `ebene:${i}` } : { titel: x.titel || txt(titel) || "Inneres" })),
  ];
}

/**
 * La couche. `lesen(ref)` → host/innen.js#innenLesen (par le pont) ; `ansichtLaden(domaene)` → le composant de la vue ;
 * `zu()` rend la ville ; `einstellen()` (facultatif) ouvre la fiche d'hier sur « Einstellen » ; `viertel` : le nom du quartier.
 */
export function InnenSchicht({ start, startTitel = null, viertel = null, lesen, ansichtLaden, thema = "dunkel", stand = 0, zu, einstellen = null, fiche = null, standZusatz = null, kopfZeile = null, fokusHalten = false, fuss = null, fussOben = null, elementId = null, planAn = undefined, seite = null }) {
  const [stapel, setStapel] = useState(() => [{ ref: start, titel: txt(startTitel) || null }]);
  const [anzeige, setAnzeige] = useState(null);   // { ebene, ergebnis, Ansicht }
  const [alleJe, setAlleJe] = useState({});   // par niveau : les listes que l'utilisateur a dépliées en entier (« Alle n zeigen »)
  const [auswahlJe, setAuswahlJe] = useState({});   // MONTAGES 1218 : par niveau, le quartier choisi dans la Zentrale ou les Quartiere (gardé à la relecture)
  const wurzelRef = useRef(null), seiteRef = useRef(null);   // KARTE ANTWORTET 22.12 : la fiche du lieu, à droite du bâtiment (seite null : la couche d'hier)
  const [reglerAuf, setReglerAuf] = useState(null);   // PLAN 1222 : le niveau dont les réglages sont ouverts, sur place
  const oben = stapel.length - 1;
  const ref = stapel[oben].ref;
  const ebene = `${oben}|${refSchluessel(ref)}`;

  useEffect(() => {
    let lebt = true;
    (async () => {
      let ergebnis = null;
      try { ergebnis = await lesen(ref); } catch { ergebnis = { art: "fehler" }; }
      let Ansicht = null;
      if (ergebnis && (ergebnis.art === "innen" || ergebnis.art === "verweigert")) { try { Ansicht = await ansichtLaden(ergebnis.domaene); } catch { Ansicht = null; } }
      if (!lebt) return;
      setAnzeige({ ebene, ergebnis, Ansicht });
      const t = titelVon(ergebnis);
      if (t) setStapel((s) => (s.length - 1 === oben && s[oben].titel !== t ? s.map((x, i) => (i === oben ? { ...x, titel: t } : x)) : s));
    })();
    return () => { lebt = false; };
  }, [ebene, stand]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (seite && oben === 0 && seiteRef.current) { try { seite(seiteRef.current); } catch { /* sans fiche, le bâtiment reste */ } } }, [seite, oben, stand]);

  // à l'ouverture et quand un niveau arrive : le focus sur le premier bouton (« Zurück ») — le clavier reste dans la couche
  const da = anzeige && anzeige.ebene === ebene ? anzeige : null;
  const angekommen = da ? ebene : null;
  // MONTAGES 1218 : aussi quand l'auswahl d'une vue change (Zentrale, Quartiere) — sinon le bouton qui avait le focus disparaît
  // avec la vue d'avant, le focus tombe hors de la couche et Échap ne la ferme plus
  useEffect(() => {
    try { const b = wurzelRef.current && wurzelRef.current.querySelector("button"); if (b) b.focus({ preventScroll: true }); } catch { /* sans focus */ }
  }, [angekommen, auswahlJe]);   // eslint-disable-line react-hooks/exhaustive-deps
  // ABLÄUFE 1218 (fokusHalten : clé planspiel:ablauf_innen_1218 AN) : une relecture au même niveau (la semaine choisie, la minute)
  // remonte la vue : le focus qui y était tombe sur <body> et Échap ne fermerait plus la couche — il revient sur son premier bouton
  // (jamais pris à un autre élément)
  useEffect(() => {
    if (!fokusHalten) return;
    try { const w = wurzelRef.current, a = document.activeElement; if (w && (!a || a === document.body)) { const b = w.querySelector("button"); if (b) b.focus({ preventScroll: true }); } } catch { /* sans focus */ }
  }, [stand]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // l'ancre de la table (zuordnung.gen.json) : la vue déplie la section et lui donne id="pi-<anker>" ; l'hôte y descend, une fois
    const a = da && da.ergebnis && da.ergebnis.anker;
    if (a) { try { const z = wurzelRef.current && wurzelRef.current.querySelector(`#pi-${a}`); if (z && z.scrollIntoView) z.scrollIntoView({ block: "start" }); } catch { /* sans défilement */ } }
  }, [angekommen]);   // eslint-disable-line react-hooks/exhaustive-deps

  const oeffnen = useCallback((ziel) => { if (ziel) setStapel((s) => [...s, { ref: ziel, titel: null }]); }, []);
  // l'auswahl d'un niveau : choisie par l'utilisateur, sinon celle de l'entrée (la table de PLANSPIEL-2), sinon aucune
  const auswahl = Object.prototype.hasOwnProperty.call(auswahlJe, ebene) ? auswahlJe[ebene] : (da && da.ergebnis && da.ergebnis.auswahl) || null;
  const onAuswahl = (id) => setAuswahlJe((a) => ({ ...a, [ebene]: txt(id) || null }));
  const zurueck = () => { if (auswahl) { onAuswahl(null); return; } if (stapel.length > 1) setStapel((s) => s.slice(0, -1)); else if (zu) zu(); };
  const onZiel = (z) => {
    const ziel = txt(z);
    if (!ziel) return;
    if (ziel === STADT) { if (zu) zu(); return; }
    const m = EBENE.exec(ziel);
    if (m) { const i = +m[1]; if (i < stapel.length - 1) setStapel((s) => s.slice(0, i + 1)); return; }
    // « innen:<domaine> » demandé depuis l'intérieur général de ce même domaine : c'est déjà lui (pas de boucle)
    const d = /^innen:([a-z]+)$/.exec(ziel), jetzt = da && da.ergebnis;
    if (d && jetzt && jetzt.domaene === d[1] && !jetzt.ziel) return;
    oeffnen(ziel);
  };
  const taste = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); zurueck(); } };

  const e = da ? da.ergebnis : null;
  const titel = stapel[oben].titel || titelVon(e) || "Inneres";
  const obenAuf = !!(oben === 0 && da && fussOben);
  const pfad = pfadAus(stapel, { viertel, titel });

  // sans vue montée : un cadre minimal (Zurück + le même fil) et l'état dit tel quel
  // K7 1222 : au-dessus d'un pied posé en haut, « Zurück » quitte le lieu d'un seul clic (la sélection de la vue d'hier est plus bas)
  const kopfMit = (weg) => (
    <nav className="pli-kopf" aria-label="Pfad">
      <button type="button" className="pli-kn" onClick={weg}><span aria-hidden="true">←</span> Zurück</button>
      <ol className="pli-pfad">
        {pfad.map((p, i) => (
          <li key={`${i}${p.titel}`}>{i === pfad.length - 1
            ? <span aria-current="page">{p.titel}</span>
            : p.ziel ? <button type="button" onClick={() => onZiel(p.ziel)}>{p.titel}</button> : <span>{p.titel}</span>}</li>
        ))}
      </ol>
    </nav>
  );
  const eigen = (text) => (
    <>
      {obenAuf ? null : kopfMit(zurueck)}
      <p className="pli-stand" role="status">{text}</p>
    </>
  );

  // K7 1222 : un pied peut ouvrir un lieu de la ville (même chemin que l'intérieur)
  const mitZiel = (f) => (isValidElement(f) && typeof f.type !== "string" ? cloneElement(f, { onZiel }) : f);
  let rumpf;
  if (!da) rumpf = eigen(TEXT.laden);
  else if (da.Ansicht && e && (e.art === "innen" || e.art === "verweigert")) {
    const Ansicht = da.Ansicht;
    const orte = planKonzeptAn(planAn) && e.art === "innen" ? orteInnen(oben === 0 ? elementId : null, e) : [], auf = reglerAuf === ebene;
    const aktionen = orte.length ? <button type="button" className="pli-kn pli-einst" aria-expanded={auf} data-e22-hier="" onClick={() => { setReglerAuf(auf ? null : ebene); if (!auf) { const w = wurzelRef.current && wurzelRef.current.querySelector(".pli-rumpf"); if (w) w.scrollTo({ top: 0 }); } }}>{auf ? "Einstellen schließen" : "Einstellen"}</button>
      : oben === 0 && einstellen ? <button type="button" className="pli-kn pli-einst" onClick={einstellen}>Einstellen</button> : null;
    const alle = alleJe[ebene] || [];
    const onAlle = (k) => setAlleJe((a) => ({ ...a, [ebene]: [...new Set([...(a[ebene] || []), String(k)])] }));
    const regler = orte.length && auf ? (
      <div className="pli-regler">
        <Hier key={ebene} orte={orte} an={planAn} leer={<p className="pli-stand">Hier gibt es nichts einzustellen.</p>} />
        {oben === 0 && einstellen ? <button type="button" className="pli-kn pli-einst" onClick={einstellen}>Alle Einstellungen an diesem Ort</button> : null}
      </div>
    ) : null;
    rumpf = (<>{regler}
      <AnsichtGrenze key={ebene} stand={stand} ersatz={eigen(TEXT.ansicht)}>
        <Ansicht innen={e.modell} pfad={pfad} onZiel={onZiel} onZurueck={zurueck} nacht thema={thema} aktionen={aktionen} onFiche={oben === 0 && fiche ? fiche : null}
          anker={e.anker || null} filter={e.filter || null} hinweis={e.hinweis || null} alle={alle} onAlle={onAlle}
          auswahl={auswahl} onAuswahl={onAuswahl} standZusatz={typeof standZusatz === "function" ? standZusatz(e.modell) : null} standZusatzFuer={typeof standZusatz === "function" ? standZusatz : null} />
      </AnsichtGrenze></>
    );
  } else rumpf = eigen(e && (e.art === "innen" || e.art === "verweigert") ? (e.art === "verweigert" ? standText(e) : TEXT.ansicht) : standText(e));

  return (
    <div ref={wurzelRef} className="pli" role="dialog" aria-modal="true" aria-label={`Inneres: ${titel}`} data-thema={thema} data-ebene={oben} onKeyDown={taste}>
      <style>{SCHICHT_CSS}</style>
      {kopfZeile != null && kopfZeile !== false ? kopfZeile : null}{/* ZEIT 1218 : la semaine choisie, toujours visible (CV:937) ; sans bouton : le focus reste sur « Zurück » */}
      {(() => { const mitte = <div className="pli-rumpf">{obenAuf ? <>{kopfMit(() => { if (zu) zu(); })}{mitZiel(fussOben)}</> : null}{rumpf}{oben === 0 && da && fuss ? mitZiel(fuss) : null}</div>; return seite ? <div className="pli-mitte">{mitte}<aside ref={seiteRef} className="pli-seite" aria-label="Fünf Fragen" hidden={oben !== 0} /></div> : mitte; })()}{/* L2 P-V2-TAFEL-BAHNHOF 1221 : le pied du premier niveau (clé planspiel:v2_tafel_bahnhof_1221 AUS : fuss absent → rien) */}
    </div>
  );
}
