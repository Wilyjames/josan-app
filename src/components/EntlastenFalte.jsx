// ============================================================
//  HOTFIX 15.12 — `hotfix:entlasten_1215` : LE dépliant de l'app (un seul composant, réutilisé partout).
//  Fiche : docs/schalter/hotfix-entlasten-1215.md. Logique pure : src/lib/hotfixEntlasten1215.js.
//
//  AUS : <EntlastenFalte> rend ses enfants tels quels (aucun nœud de plus), <EntlastenGruppe> aussi,
//        <EntlastenGruss> ne rend rien — l'app d'aujourd'hui à l'octet.
//  AN  : un bloc replié est UNE ligne : son titre, ses propres mots (ses chiffres, leur base, leur semaine, leur
//        unité), et « Mehr anzeigen ». Un <button aria-expanded aria-controls> : souris, clavier (Entrée, Espace),
//        lecteur d'écran. Ouvert : le bloc entier, et « Weniger » en haut et en bas. Le choix est gardé sur
//        l'appareil (oui / non par bloc). Le contenu reste monté (hidden) : ses lectures et ses ancres sont celles
//        d'aujourd'hui, et un geste qui va à une ancre du bloc l'ouvre d'abord (faltenOeffnenFuer).
//        Un bloc qui n'est déjà qu'une ligne courte n'est pas plié ; un bloc vide ne laisse pas de ligne.
//  Jetons de l'app (clair et sombre), aucun px hors filets 1px, aucun <details>.
// ============================================================
import { useEffect, useId, useInsertionEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { tt } from "../i18n.js";
import { entlastenAn, falteGemerkt, falteMerken, falteAnmelden, kurzAusZeilen, istEinzeiler, zeilenAusKnoten, gruss } from "../lib/hotfixEntlasten1215.js"; import { grussAn } from "../lib/hotfixGutenTag1215.js";

export const ENTLASTEN_CSS_ID = "entlasten-1215-css";
export const ENTLASTEN_CSS = `
.ef{min-width:0;margin:0 0 var(--sp-3,.75rem)}
.ef[data-leer]{display:none}
.ef>.ef-kopf.ef-kopf{flex-wrap:nowrap;justify-content:flex-start;box-sizing:border-box;display:flex;align-items:center;gap:var(--sp-3,.75rem);width:100%;min-height:var(--tap,2.75rem);margin:0;padding:.55rem var(--sp-4,1rem);border:1px solid var(--linie);border-radius:var(--r-m,.875rem);background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;box-shadow:0 1px 1px color-mix(in oklab,var(--tinte) 6%,transparent)}
.ef>.ef-kopf:hover{border-color:color-mix(in oklab,var(--akzent) 55%,var(--linie))}
.ef>.ef-kopf:focus-visible{outline:.15rem solid var(--fokus);outline-offset:.15rem}
.ef .ef-titel{flex:none;max-width:40%;font-size:var(--fs-xs);font-weight:750;letter-spacing:.06em;text-transform:uppercase;color:var(--akzent-tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ef .ef-kurz{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-sm);font-weight:550;color:var(--tx-body);font-variant-numeric:tabular-nums}
.ef .ef-tun{flex:none;margin-left:auto;display:inline-flex;align-items:center;gap:.35rem;font-size:var(--fs-sm);font-weight:700;color:var(--akzent-tx);white-space:nowrap}
.ef-pfeil{display:inline-block;width:.5rem;height:.5rem;border-right:.14rem solid currentColor;border-bottom:.14rem solid currentColor;transform:translateY(-.12rem) rotate(45deg)}
.ef-kopf[aria-expanded=true] .ef-pfeil,.ef-unten .ef-pfeil{transform:translateY(.12rem) rotate(-135deg)}
.ef[data-offen]>.ef-kopf{border-color:color-mix(in oklab,var(--akzent) 45%,var(--linie));background:var(--akzent-weich)}
.ef-koerper{min-width:0;margin-top:var(--sp-2,.5rem)}
.ef[data-klein]>.ef-koerper{margin-top:0}
.ef-unten{display:flex;justify-content:flex-end;margin-top:var(--sp-2,.5rem)}
.ef .ef-unten>button{display:inline-flex;align-items:center;gap:.35rem;min-height:var(--tap,2.75rem);padding:0 var(--sp-4,1rem);border:1px solid var(--linie);border-radius:999rem;background:var(--flaeche);color:var(--akzent-tx);font:inherit;font-size:var(--fs-sm);font-weight:700;cursor:pointer}
.ef-unten>button:focus-visible{outline:.15rem solid var(--fokus);outline-offset:.15rem}
.ef-gruppe{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,27rem),1fr));gap:var(--sp-2,.5rem) var(--sp-3,.75rem);align-items:start;min-width:0;margin:0 0 var(--sp-3,.75rem)}
.ef-gruppe>.ef{margin:0}
.ef-gruppe>.ef[data-offen],.ef-gruppe>.ef[data-klein],.ef-gruppe>:not(.ef){grid-column:1/-1}
.ef-gruss{position:relative;box-sizing:border-box;display:flex;flex-direction:column;gap:.35rem;width:100%;min-width:0;margin:0 0 var(--sp-4,1rem);padding:clamp(1.1rem,.7rem + 1.6vw,2rem) clamp(1.1rem,.6rem + 2.2vw,2.25rem);overflow:hidden;border:1px solid color-mix(in oklab,var(--akzent) 38%,var(--linie));border-radius:var(--r-l,1.25rem);background:radial-gradient(120% 160% at 100% 0%,color-mix(in oklab,var(--akzent) 24%,transparent) 0%,transparent 58%),linear-gradient(160deg,color-mix(in oklab,var(--akzent-weich) 85%,var(--flaeche)) 0%,var(--flaeche) 100%);box-shadow:0 1px 1px color-mix(in oklab,var(--tinte) 6%,transparent)}
.ef-gruss::before{content:"";position:absolute;inset:0 auto 0 0;width:.3rem;background:var(--gold,var(--akzent))}
.ef-gruss-t{margin:0;font-family:var(--jf);font-size:clamp(2.15rem,1.4rem + 2.4vw,2.9rem);font-weight:800;line-height:1.08;letter-spacing:-.025em;color:var(--tinte);overflow-wrap:anywhere}
.ef-gruss-name{color:var(--akzent-tx)}
.ef-gruss-tag{font-size:clamp(1rem,.9rem + .35vw,1.2rem);font-weight:650;color:var(--tx-body,var(--tinte));font-variant-numeric:tabular-nums}
.ef-gruss-satz{margin:0;font-size:var(--fs-md,1rem);font-weight:500;color:var(--tx-muted)}
.ef-ma-gruss{display:flex;flex-direction:column;gap:.1rem}.ef-ma-sep{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.ef-ma-gruss-t{font-size:var(--fs-md,1rem);font-weight:750;color:var(--tinte)}.ef-ma-gruss-tag{font-weight:600}.maapp .mx-hi>small:has(+b){min-width:0;max-width:100%}.maapp .mx-hi>small:has(+b) b.ef-ma-gruss-t.ef-ma-gruss-t{font-size:var(--fs-sm,.8125rem);line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:40rem){
 .ef>.ef-kopf.ef-kopf{flex-wrap:wrap;row-gap:.2rem}
 .ef .ef-titel{max-width:calc(100% - 9rem)}
 .ef .ef-kurz{order:3;flex-basis:100%;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
 .ef-gruss{gap:.25rem}
}
@media print{.ef-kopf,.ef-unten{display:none}.ef-koerper[hidden]{display:block}}
`;

function useEntlastenCss() {
  useInsertionEffect(() => {
    if (typeof document === "undefined" || document.getElementById(ENTLASTEN_CSS_ID)) return;
    const s = document.createElement("style");
    s.id = ENTLASTEN_CSS_ID;
    s.textContent = ENTLASTEN_CSS;
    document.head.appendChild(s);
  }, []);
}

const istLeer = (c) => c == null || c === false || c === true || c === "";

function FalteAn({ id, titel, kurz, standardOffen, ohneKurz, children }) {
  useEntlastenCss();
  const kid = "ef-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [offen, setOffen] = useState(() => { const g = falteGemerkt(id); return g === null ? !!standardOffen : g; });
  const [lese, setLese] = useState({ kurz: "", klein: false, leer: false });
  const koerper = useRef(null);
  const kopf = useRef(null);

  // Les mots du bloc → la ligne résumé ; relus à chaque changement du bloc (lecture qui arrive, minute qui passe).
  useLayoutEffect(() => {
    const el = koerper.current;
    if (!el) return undefined;
    let rahmen = 0;
    const lesen = () => {
      rahmen = 0;
      const z = zeilenAusKnoten(el);
      const neu = { kurz: ohneKurz ? "" : kurzAusZeilen(z, { titel }), klein: istEinzeiler(z), leer: z.length === 0 };
      setLese((alt) => (alt.kurz === neu.kurz && alt.klein === neu.klein && alt.leer === neu.leer ? alt : neu));
    };
    lesen();
    if (typeof MutationObserver === "undefined") return undefined;
    const mo = new MutationObserver(() => { if (!rahmen) rahmen = (typeof requestAnimationFrame === "function" ? requestAnimationFrame : (f) => setTimeout(f, 16))(lesen); });
    mo.observe(el, { childList: true, subtree: true, characterData: true });
    return () => { mo.disconnect(); if (rahmen && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rahmen); };
  }, [titel, ohneKurz]);

  // Un geste qui va à une ancre de ce bloc l'ouvre d'abord.
  useEffect(() => falteAnmelden({
    enthaelt: (a) => { const el = koerper.current; if (!el) return false; try { return !!el.querySelector(`[data-anker="${CSS.escape(a)}"]`) || !!el.querySelector(`#${CSS.escape(a)}`); } catch { return false; } },
    oeffnen: () => { try { flushSync(() => setOffen(true)); } catch { setOffen(true); } },
  }), []);

  const setzen = (v) => { setOffen(v); falteMerken(id, v); };
  const zu = () => { setzen(false); try { if (kopf.current) { kopf.current.focus({ preventScroll: true }); kopf.current.scrollIntoView({ block: "nearest" }); } } catch { /* rien */ } };
  const sichtbar = offen || lese.klein;
  const kurzText = kurz != null && kurz !== "" ? String(kurz) : lese.kurz;
  return (
    <section className="ef" data-anker="entlasten.falte" data-falte={id} {...(sichtbar ? { "data-offen": "" } : {})} {...(lese.klein ? { "data-klein": "" } : {})} {...(lese.leer ? { "data-leer": "" } : {})}>
      {lese.klein ? null : (
        <button ref={kopf} type="button" className="ef-kopf" data-anker="entlasten.falte.knopf" aria-expanded={offen} aria-controls={kid} onClick={() => setzen(!offen)}>
          <span className="ef-titel">{titel}</span>
          {!offen && kurzText ? <span className="ef-kurz" data-anker="entlasten.falte.kurz">{kurzText}</span> : null}
          <span className="ef-tun">{tt(offen ? "Weniger" : "Mehr anzeigen")}<i className="ef-pfeil" aria-hidden="true" /></span>
        </button>
      )}
      <div id={kid} ref={koerper} className="ef-koerper" hidden={!sichtbar}>{children}</div>
      {offen && !lese.klein ? <div className="ef-unten"><button type="button" aria-expanded="true" aria-controls={kid} data-anker="entlasten.falte.zu" onClick={zu}>{tt("Weniger")}<i className="ef-pfeil" aria-hidden="true" /></button></div> : null}
    </section>
  );
}

/**
 * Le dépliant. `id` : stable (le choix de l'utilisateur s'y attache) ; `titel` : déjà en allemand ;
 * `kurz` : la ligne résumé quand l'hôte la connaît (sinon : les mots du bloc) ; `ohneKurz` : jamais de résumé tiré du bloc ;
 * `standardOffen` : ouvert tant que l'utilisateur n'a rien choisi ; `an` : bancs et scènes (sinon la clé).
 */
export default function EntlastenFalte({ id, titel, kurz = null, standardOffen = false, ohneKurz = false, an = undefined, children = null }) {
  const ein = an === undefined ? entlastenAn() : !!an;
  if (!ein) return <>{children}</>;
  if (istLeer(children)) return null;
  return <FalteAn id={id} titel={titel} kurz={kurz} standardOffen={standardOffen} ohneKurz={ohneKurz}>{children}</FalteAn>;
}

function GruppeAn({ children }) {
  useEntlastenCss();
  return <div className="ef-gruppe" data-anker="entlasten.gruppe">{children}</div>;
}
/** Des blocs repliés qui se suivent : côte à côte quand la largeur le permet (une colonne au téléphone). AUS : rien. */
export function EntlastenGruppe({ an = undefined, children = null }) {
  const ein = an === undefined ? entlastenAn() : !!an;
  if (!ein) return <>{children}</>;
  return <GruppeAn>{children}</GruppeAn>;
}

function GrussAn({ name, jetzt }) {
  useEntlastenCss();
  const g = gruss({ jetzt: jetzt || new Date(), name });
  return (
    <div className="ef-gruss" data-anker="entlasten.gruss">
      <h2 className="ef-gruss-t" data-anker="entlasten.gruss.text">{tt(g.wort)}{g.vorname ? <>, <span className="ef-gruss-name">{g.vorname}</span></> : null}</h2>
      {g.datum ? <span className="ef-gruss-tag" data-anker="entlasten.gruss.datum">{g.datum}</span> : null}
      <p className="ef-gruss-satz" data-anker="entlasten.gruss.satz">{tt("Schön, dass du da bist.")}</p>
    </div>
  );
}
/** Le salut d'une ligne : « Guten Tag, <Vorname> » et le jour (Berlin). AUS : rien. */
export function EntlastenGruss({ name = "", jetzt = null, an = undefined }) {
  const ein = an === undefined ? grussAn() : !!an;   // hotfix:guten_tag_1215 OU hotfix:entlasten_1215 : un seul salut
  if (!ein) return null;
  return <GrussAn name={name} jetzt={jetzt} />;
}

/** Mitarbeiter : la même chose en petit, sur la petite ligne au-dessus du titre de l'onglet. AUS : rien. */
export function EntlastenMaGruss({ name = "", jetzt = null, datum = "", an = undefined }) {
  const ein = an === undefined ? grussAn() : !!an;
  if (!ein) return null;
  return <MaGrussAn name={name} jetzt={jetzt} datum={datum} />;
}
function MaGrussAn({ name, jetzt, datum }) {
  useEntlastenCss();
  const g = gruss({ jetzt: jetzt || new Date(), name });
  return <span className="ef-ma-gruss" data-anker="entlasten.ma-gruss"><b className="ef-ma-gruss-t">{tt(g.wort)}{g.vorname ? <>, <span className="ef-gruss-name">{g.vorname}</span></> : null}</b>{datum ? <span className="ef-ma-gruss-tag"><span className="ef-ma-sep"> · </span>{datum}</span> : null}</span>;
}
