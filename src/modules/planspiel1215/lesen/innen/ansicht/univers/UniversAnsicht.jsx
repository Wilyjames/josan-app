// ============================================================
//  P-INNEN-UNIVERS · 20.12.2026 — L'ENVELOPPE : onglets « Bild » | « Liste » autour de la vue d'un intérieur.
//  Montée par host/innenAnsichten.js#ansichtFuer, clé concept:planspiel_innen_univers_1220 AN et domaine dans UNIVERS_DOMAENEN
//  (AUS : jamais montée, la vue d'hier à l'octet).
//   · Bild (ouvert d'abord) : la même barre que la Liste (Zurück, fil « Stadt › … », aktionen, KW), le dessin (UniversBild) et la
//     fiche de l'objet choisi : la carte de la Liste elle-même (univers/karte.jsx, copie conforme d'ObjektKarte, prouvée à l'octet : mêmes valeurs, mêmes liens → onZiel ouvre l'intérieur
//     suivant, un niveau de plus dans le même fil) ;
//   · Liste : la vue d'hier, montée telle quelle avec TOUS ses props (rien n'est perdu).
//  Refus (verweigert) ou intérieur sans liste d'objets lisible : la vue d'hier seule, sans onglet.
//  Aucune lecture, aucune écriture ; l'état (onglet, objet choisi) vit dans l'enveloppe et repart à « Bild » à chaque relecture.
//  P-INNEN-NUR-BILD (ordre n°95) : clé fix:planspiel_innen_nur_bild_1220 AN (avec univers AN) → PLUS d'onglets ni de Liste : le dessin
//  toujours ; clic sur un quartier ou « +n weitere » → le panneau dessiné de ce quartier, paginé (nurBild.jsx) ; clic sur une maison →
//  sa fiche (la même carte, à l'octet) ; pas de modèle lisible → la vue d'hier seule (jamais d'écran vide). AUS : rendu d'hier à l'octet.
// ============================================================
import React, { useEffect, useRef, useState } from "react";
import { innenCss } from "../stil.js";
import { kwText } from "../InnenAnsicht.jsx";
import { Karte } from "./karte.jsx";   import { Handeln } from "./handeln1221.jsx";
import { universModell } from "./universModell.js";
import UniversBild, { TON_FARBE, TON_ICON, TON_WORT } from "./UniversBild.jsx";
import { knopfGrund } from "../../../../../../lib/fixKnopfGrund1220.js";   /* fix:knopf_grund_1220 (AUS : à l'octet) */   import { nurBildAn } from "./universSchalter.js";   import { kastenLinks1220 } from "../../../../../../lib/fixPlanspielInnenLiensKasten1220.js";
import { QuartierPanel, quartierVoll, nurBildSchritt } from "./nurBild.jsx";
import { RealOben, RealUnten, REAL_CSS } from "./real1220.jsx";   // K-INNEN-REAL (fix:innen_real_1220 ; AUS : modell.real absent, rien n'est monté)

export const UNIVERS_CSS = `
.pu-huelle{display:block}
.pu-reiter{display:flex;gap:.5rem;margin:0 0 .75rem;padding:.25rem;border:1px solid var(--ps-rand,#1D3549);border-radius:999rem;background:var(--pl-glas,rgba(7,16,24,.72));width:max-content;max-width:100%}
.pu-reiter button{min-height:2.75rem;min-width:2.75rem;padding:0 1.125rem;border:1px solid transparent;border-radius:999rem;background:transparent;color:var(--tx-body,#B9CEDC);font:inherit;font-size:var(--fs-lg,.9375rem);font-weight:600;cursor:pointer}
.pu-reiter button[aria-selected=true]{background:var(--ps-kn,#13283A);border-color:var(--ps-rand2,#2A4A61);color:var(--tinte,#F2F7FA)}
.pu-reiter button:focus-visible{outline:.125rem solid var(--ps-cyan,#9FEAFF);outline-offset:.125rem}
.pu-legende{display:flex;flex-wrap:wrap;gap:.25rem .875rem;margin:0 0 .75rem;padding:0;list-style:none;font-size:var(--fs-sm,.8125rem);color:var(--tx-body,#B9CEDC)}
.pu-legende li{display:inline-flex;align-items:center;gap:.375rem}
.pu-legende i{font-style:normal;font-weight:700}
.pu-fiche{margin:0 0 .75rem;padding:.75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:1rem;background:var(--ps-kn,#13283A)}
.pu-fiche-kopf{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin:0 0 .5rem}
.pu-fiche-kopf h2{margin:0;font-size:var(--fs-lg,.9375rem);color:var(--tx-muted,#8FA6B8);font-weight:600}
.pu-fiche h3{margin:0 0 .375rem;font-size:var(--fs-xl,1.125rem)}
.pu-fiche p{margin:0 0 .5rem;color:var(--tx-body,#B9CEDC)}
.pu-fiche-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}
`;

const istZahl = (v) => typeof v === "number" && Number.isFinite(v);

function Reiter({ reiter, setReiter }) {
  const r = (id, text) => (
    <button type="button" role="tab" aria-selected={reiter === id ? "true" : "false"} onClick={() => setReiter(id)}>{text}</button>
  );
  return <div className="pu-reiter" role="tablist" aria-label="Ansicht">{r("bild", "Bild")}{r("liste", "Liste")}</div>;
}

/** La barre de la Liste (InnenAnsicht), reprise pour le Bild : Zurück, le fil, aktionen, la KW. */
export function Leiste({ pfad, titel, onZiel, onZurueck, aktionen, kw }) {
  const pfadVoll = Array.isArray(pfad) && pfad.length ? pfad : [{ titel: "Stadt" }, { titel }];
  const vorher = pfadVoll.length > 1 ? pfadVoll[pfadVoll.length - 2] : null;
  const zurueck = typeof onZurueck === "function" ? () => onZurueck()
    : vorher && vorher.ziel && typeof onZiel === "function" ? () => onZiel(vorher.ziel) : null;
  return (
    <nav className="pi-leiste" aria-label="Pfad">
      <button type="button" className="pi-knopf" disabled={!zurueck} title={knopfGrund(!zurueck, "Schon auf der obersten Ebene")} aria-disabled={zurueck ? undefined : "true"} onClick={zurueck || undefined}><span aria-hidden="true">←</span> Zurück</button>
      <ol className="pi-pfad">
        {pfadVoll.map((p, i) => {
          const letzt = i === pfadVoll.length - 1;
          return (
            <li key={`${i}${p.titel}`} style={{ display: "contents" }}>
              {i > 0 && <span className="pi-sep" aria-hidden="true">›</span>}
              <button type="button" className="pi-krumel" aria-current={letzt ? "page" : undefined}
                onClick={!letzt && p.ziel && typeof onZiel === "function" ? () => onZiel(p.ziel) : undefined}>{p.titel}</button>
            </li>
          );
        })}
      </ol>
      {aktionen && <span className="pi-aktionen">{aktionen}</span>}
      <span className="pi-kw" title="Kalenderwoche der Lesung">{kwText(kw)}</span>
    </nav>
  );
}

function Fiche({ wahl, innen, onZiel, ablaufZiel, zurListe, zu, ohneListe = false }) {
  if (!wahl || !wahl.item) return null;
  const { art, item } = wahl;
  let inhalt;
  if (art === "objekt") {
    const links = kastenLinks1220(innen, (Array.isArray(innen.links) ? innen.links : []).filter((l) => l && l.von === item.o.id));   // P-INNEN-LIENS-KASTEN (AUS : le même tableau)
    inhalt = <><Karte innen={innen} o={item.o} onZiel={onZiel} links={links} treffer={false} /><Handeln innen={innen} objektId={item.o.id} objekt={item.o} onZiel={onZiel} ablaufZiel={ablaufZiel} /></>;   // C2-INNEN 1221 (fix:planspiel_innen_handeln_1221, AUS : null, la fiche d'hier à l'octet)
  } else if (art === "ablauf") {
    let ziel = null;
    try { const z = typeof ablaufZiel === "function" && typeof onZiel === "function" ? ablaufZiel(item.id) : null; ziel = typeof z === "string" && z.startsWith("ablauf:") ? z : null; } catch { ziel = null; }
    inhalt = (
      <>
        <h3>{item.titel}</h3>
        <p>{istZahl(item.laufend) ? `${item.laufend.toLocaleString("de-DE")} laufend` : "nicht gelesen"}</p>
        <div className="pu-fiche-knoepfe">
          {ziel && <button type="button" className="pi-link" onClick={() => onZiel(ziel)} data-art="ablauf">Ablauf öffnen<span aria-hidden="true"> ↗</span></button>}
          {!ohneListe && <button type="button" className="pi-knopf" onClick={zurListe}>In der Liste zeigen</button>}
        </div>
      </>
    );
  } else {
    inhalt = (
      <>
        <h3>{item.titel}</h3>
        <p>{`${istZahl(item.anzahl) ? item.anzahl.toLocaleString("de-DE") : "nicht gelesen"} gemeldet`}</p>
        {!ohneListe && <div className="pu-fiche-knoepfe"><button type="button" className="pi-knopf" onClick={zurListe}>In der Liste zeigen</button></div>}
      </>
    );
  }
  return (
    <div className="pu-fiche" role="region" aria-label="Ausgewählt">
      <div className="pu-fiche-kopf"><h2>Ausgewählt</h2><button type="button" className="pi-knopf" onClick={zu}>Schließen</button></div>
      {inhalt}
    </div>
  );
}

const Legende = ({ toene = ["ok", "warn", "gefahr", "neutral"] }) => (
  <ul className="pu-legende" aria-label="Zustände">
    {toene.map((t) => <li key={t}><i aria-hidden="true" style={{ color: TON_FARBE[t] }}>{TON_ICON[t]}</i>{TON_WORT[t]}</li>)}
  </ul>
);

/** Le Bild seul (sans onglets), pur : utilisé par l'enveloppe et par les bancs. `wahl` : l'objet choisi (fiche ouverte). */
/** `quartier` (clé nur Bild seulement) : { schluessel, seite } → le panneau de ce quartier à la place du dessin entier ; `nurBild` : sans
 *  « In der Liste zeigen », quartiers cliquables. Sans ces deux props : le Bild d'hier à l'octet. */
export function UniversSeite({ modell, innen, pfad, onZiel, onZurueck, thema, nacht = true, aktionen = null, ablaufZiel = null, wahl = null, onWahl, zurListe, ficheZu, nurBild = false, quartier = null, onSeite, quartierZu }) {
  const I = innen;
  const stand = I.stand && typeof I.stand === "object" ? I.stand : {};
  return (
    <section className="pi-innen" data-thema={thema === "dunkel" || thema === "hell" ? thema : undefined} data-nacht={nacht ? "" : undefined} aria-label={`Innen: ${modell.titel}`} data-univers="">
      <style>{innenCss()}</style>
      <div className="pi-rahmen">
        <Leiste pfad={pfad} titel={modell.titel} onZiel={onZiel} onZurueck={onZurueck} aktionen={aktionen} kw={stand.kw} />
        <Fiche wahl={wahl} innen={I} onZiel={onZiel} ablaufZiel={ablaufZiel} zurListe={zurListe} zu={ficheZu} ohneListe={nurBild} />
        {modell.real && <><style>{REAL_CSS}</style><RealOben real={modell.real} /></>}
        {nurBild && quartier && quartierVoll(modell, quartier.schluessel)
          ? <QuartierPanel modell={modell} schluessel={quartier.schluessel} seite={quartier.seite} onWahl={onWahl} onSeite={onSeite} onZu={quartierZu} />
          : nurBild ? <UniversBild modell={modell} onWahl={onWahl} nurBild /> : <UniversBild modell={modell} onWahl={onWahl} />}
        {modell.objekteZahl > 0 && (modell.real ? modell.real.toene.length > 0 && <Legende toene={modell.real.toene} /> : <Legende />)}
        {modell.real && <RealUnten real={modell.real} />}
      </div>
    </section>
  );
}

/** L'enveloppe d'une vue (`Liste`) pour un domaine ; `start` : l'onglet ouvert d'abord (« bild » ; « liste » pour les bancs). */
export function universHuelle(Liste, domaene, { start = "bild" } = {}) {
  function UniversAnsicht(p) {
    const [reiter, setReiter] = useState(start === "liste" ? "liste" : "bild");
    const [wahl, setWahl] = useState(null);
    const [quartier, setQuartier] = useState(null);   // nur Bild : { schluessel, seite } du panneau ouvert
    const huelle = useRef(null);
    // nur Bild : la fiche choisie est amenée à l'écran (sur téléphone, le dessin est long) ; AUS : la ref reste vide, rien ne bouge
    useEffect(() => { try { const f = wahl && huelle.current ? huelle.current.querySelector(".pu-fiche") : null; if (f && typeof f.scrollIntoView === "function") f.scrollIntoView({ block: "nearest" }); } catch { /* rien */ } }, [wahl]);
    if (nurBildAn()) {
      // P-INNEN-NUR-BILD (clé fix:planspiel_innen_nur_bild_1220 AN) : plus d'onglets ; le détail passe par le dessin
      const voll = universModell(p.innen, { domaene, alle: true });
      if (!voll) return <Liste {...p} />;
      const onWahlNB = (w) => { const r = nurBildSchritt(w); setWahl(r.wahl); if (r.quartier) setQuartier(r.quartier); };
      return (
        <div className="pu-huelle" data-nur-bild="" ref={huelle}>
          <style>{UNIVERS_CSS}</style>
          <UniversSeite modell={voll} innen={p.innen} pfad={p.pfad} onZiel={p.onZiel} onZurueck={p.onZurueck} thema={p.thema} nacht={p.nacht}
            aktionen={p.aktionen} ablaufZiel={p.ablaufZiel} wahl={wahl} onWahl={onWahlNB} ficheZu={() => setWahl(null)} nurBild
            quartier={quartier} onSeite={(s) => { setWahl(null); setQuartier((q) => (q ? { ...q, seite: s } : q)); }} quartierZu={() => { setWahl(null); setQuartier(null); }} />
        </div>
      );
    }
    const modell = universModell(p.innen, { domaene });
    if (!modell) return <Liste {...p} />;
    const onWahl = (w) => { if (w && w.art === "liste") { setWahl(null); setReiter("liste"); return; } setWahl(w || null); };
    return (
      <div className="pu-huelle" data-reiter={reiter}>
        <style>{UNIVERS_CSS}</style>
        <Reiter reiter={reiter} setReiter={setReiter} />
        {reiter === "liste" ? <Liste {...p} /> : (
          <UniversSeite modell={modell} innen={p.innen} pfad={p.pfad} onZiel={p.onZiel} onZurueck={p.onZurueck} thema={p.thema} nacht={p.nacht}
            aktionen={p.aktionen} ablaufZiel={p.ablaufZiel} wahl={wahl} onWahl={onWahl} zurListe={() => { setWahl(null); setReiter("liste"); }} ficheZu={() => setWahl(null)} />
        )}
      </div>
    );
  }
  UniversAnsicht.liste = Liste;
  return UniversAnsicht;
}
