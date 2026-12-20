// ============================================================
//  P-INNEN-NUR-BILD · 20.12.2026 (ordre n°95, demande du Chef : « L'intérieur dessiné doit REMPLACER les listes »).
//  Clé fix:planspiel_innen_nur_bild_1220 (AUS ; n'agit qu'avec concept:planspiel_innen_univers_1220 AN). Fiche :
//  docs/schalter/fix-planspiel-innen-nur-bild-1220.md.
//  LE PANNEAU D'UN QUARTIER : clic sur un quartier (son nom, son sol) ou sur « +n weitere » → toutes ses maisons, dessinées, par
//  pages de QUARTIER_SEITE ; clic sur une maison → sa fiche (la carte de la Liste, à l'octet). Rien n'est inventé : les maisons sont
//  celles du modèle (universModell, `alle`), une maison = un objet lu. Pur : ni état, ni lecture.
// ============================================================
import { knopfGrund } from "../../../../../../lib/fixKnopfGrund1220.js";   /* fix:knopf_grund_1220 (AUS : à l'octet) */   import React from "react";
import { Haus, Sol, UNIVERS_BILD_CSS } from "./UniversBild.jsx";

/** Maisons par page du panneau d'un quartier (6 × 4). */
export const QUARTIER_SEITE = 24;

export const NUR_BILD_CSS = `
.pu-quartier{margin:0 0 .75rem;padding:.75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:1rem;background:var(--ps-kn,#13283A)}
.pu-quartier-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;margin:0 0 .5rem}
.pu-quartier-kopf h2{margin:0;font-size:var(--fs-lg,.9375rem);color:var(--tinte,#F2F7FA);font-weight:650}
.pu-quartier .pu-bild svg{max-width:34rem;margin:0 auto}
.pu-quartier-zeile{margin:0 0 .75rem;text-align:center;font-size:var(--fs-md,.875rem);font-weight:650;color:var(--tinte,#F2F7FA)}
.pu-blaettern{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.5rem;margin:.5rem 0 0;font-size:var(--fs-md,.875rem);color:var(--tx-body,#B9CEDC)}
.pu-blaettern .pi-knopf{min-height:2.75rem}
`;

/** Le quartier `schluessel` du modèle (lu avec `alle`), sa liste ENTIÈRE ; null s'il n'existe pas. */
export function quartierVoll(modell, schluessel) {
  if (!modell || typeof schluessel !== "string") return null;
  if (schluessel.startsWith("objekte:")) {
    const g = modell.gruppen.find((x) => `objekte:${x.art}` === schluessel);
    return g ? { art: "objekt", schluessel, titel: g.titel, haeuser: Array.isArray(g.alle) ? g.alle : g.objekte } : null;
  }
  if (schluessel === "ablaeufe" && modell.ablaeufe.length) return { art: "ablauf", schluessel, titel: "Abläufe laufen", haeuser: modell.ablaeufeAlle || modell.ablaeufe };
  if (schluessel === "signale" && modell.signale.length) return { art: "signal", schluessel, titel: "Signale", haeuser: modell.signaleAlle || modell.signale };
  return null;
}

/** Le pas d'un clic dans le dessin : un quartier ou « +n weitere » (art « liste » d'hier compris) → { quartier } ; une maison → { wahl }. */
export function nurBildSchritt(w) {
  if (w && (w.art === "quartier" || w.art === "liste") && typeof w.schluessel === "string") return { wahl: null, quartier: { schluessel: w.schluessel, seite: Number.isInteger(w.seite) ? w.seite : 0 } };
  return { wahl: w && w.item ? w : null, quartier: undefined };
}

/** Nombre de pages et page bornée. */
export function seiten(n, seite) {
  const zahl = Math.max(1, Math.ceil(n / QUARTIER_SEITE));
  const s = Number.isInteger(seite) ? Math.min(Math.max(seite, 0), zahl - 1) : 0;
  return { zahl, seite: s };
}

/** Le panneau : en-tête (nom, nombre, « Alle Quartiere »), le quartier dessiné (page courante), les flèches de page. */
export function QuartierPanel({ modell, schluessel, seite = 0, onWahl, onSeite, onZu }) {
  const q = quartierVoll(modell, schluessel);
  if (!q) return null;
  const n = q.haeuser.length;
  const S = seiten(n, seite);
  const stueck = q.haeuser.slice(S.seite * QUARTIER_SEITE, (S.seite + 1) * QUARTIER_SEITE);
  const cx = 200, cy = 118;
  const pos = stueck.map((item, i) => {
    const c = i % 6, r = Math.floor(i / 6);
    return { item, i, x: cx + (c - 2.5 - (r - 1.5)) * 23, y: cy + (c - 2.5 + (r - 1.5)) * 11.5 };
  }).sort((a, b) => a.y - b.y || a.x - b.x);
  const zahl = (v) => v.toLocaleString("de-DE");
  const blatt = (s) => () => { if (typeof onSeite === "function") onSeite(s); };
  return (
    <div className="pu-quartier" role="region" aria-label={`Quartier: ${q.titel}`} data-quartier-panel={q.schluessel} data-seite={S.seite}>
      <style>{UNIVERS_BILD_CSS}</style>
      <style>{NUR_BILD_CSS}</style>
      <div className="pu-quartier-kopf">
        <h2>{`${q.titel} · ${zahl(n)}`}</h2>
        <button type="button" className="pi-knopf" onClick={onZu}><span aria-hidden="true">←</span> Alle Quartiere</button>
      </div>
      <div className="pu-bild" data-objekte={stueck.length}>
        <svg className="pu-quartier-bild" viewBox="62 28 276 166" role="group" aria-label={`Bild: ${q.titel}, Seite ${S.seite + 1} von ${S.zahl}`}>
          <Sol x={cx} y={cy} la={132} lb={66} />
          {pos.map((p) => <Haus key={`${q.schluessel}-${S.seite}-${p.i}`} x={p.x} y={p.y} art={q.art} item={p.item} saat={S.seite * 97 + p.i} onWahl={onWahl} />)}
        </svg>
        <p className="pu-quartier-zeile">{`${q.titel} · ${zahl(S.seite * QUARTIER_SEITE + 1)}–${zahl(S.seite * QUARTIER_SEITE + stueck.length)} von ${zahl(n)}`}</p>
      </div>
      {S.zahl > 1 && (
        <nav className="pu-blaettern" aria-label="Seiten">
          <button type="button" className="pi-knopf" disabled={S.seite === 0} title={knopfGrund(S.seite === 0, "Schon die erste Seite")} aria-disabled={S.seite === 0 ? "true" : undefined} onClick={S.seite === 0 ? undefined : blatt(S.seite - 1)}><span aria-hidden="true">‹</span> Vorherige</button>
          <span>{`Seite ${zahl(S.seite + 1)} von ${zahl(S.zahl)}`}</span>
          <button type="button" className="pi-knopf" disabled={S.seite === S.zahl - 1} title={knopfGrund(S.seite === S.zahl - 1, "Schon die letzte Seite")} aria-disabled={S.seite === S.zahl - 1 ? "true" : undefined} onClick={S.seite === S.zahl - 1 ? undefined : blatt(S.seite + 1)}>Nächste <span aria-hidden="true">›</span></button>
        </nav>
      )}
    </div>
  );
}

