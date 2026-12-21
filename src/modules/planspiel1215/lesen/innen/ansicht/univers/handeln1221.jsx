// ============================================================
//  C2-INTERIEURS-COMPLETS · 21.12.2026 — le bloc « In der App erledigen » sous la fiche d'un objet (clé
//  fix:planspiel_innen_handeln_1221, AUS : jamais monté, la fiche d'hier à l'octet). Le calcul est dans
//  src/lib/fixPlanspielInnenHandeln1221.js (pur) ; ici seulement le dessin. Un geste = un lien vers le VRAI écran de l'app
//  (sa porte, ses droits, sa confirmation) ; un Ablauf = « Ablauf öffnen » (son intérieur). Aucune liste déroulante, aucune taille en pixels sauf 1px.
// ============================================================
import React from "react";
import { handelnAn, handelnFuer, baustelleAblaufId, NG } from "../../../../../../lib/fixPlanspielInnenHandeln1221.js";
import { umlautText } from "../InnenAnsicht.jsx";

export const HANDELN_CSS = `
.pu-handeln{margin:.75rem 0 0;padding:.75rem 0 0;border-top:1px solid var(--ps-rand2,#2A4A61)}
.pu-handeln h4{margin:0 0 .5rem;font-size:var(--fs-md,.875rem);font-weight:650;color:var(--tinte,#F2F7FA)}
.pu-handeln ul{list-style:none;margin:0 0 .5rem;padding:0;display:flex;flex-wrap:wrap;gap:.5rem}
.pu-handeln .pu-schritt{font-size:var(--fs-sm,.8125rem);color:var(--tx-body,#B9CEDC)}
.pu-handeln .pu-mehr{margin:0 0 .5rem}
.pu-handeln .pu-mehr>summary{min-height:2.75rem;display:flex;align-items:center;cursor:pointer;color:var(--akzent-tx,#9FEAFF);font-size:var(--fs-md,.875rem)}
.pu-handeln .pu-mehr>ul{margin-top:.5rem}
.pu-handeln .pu-leer{margin:0;font-size:var(--fs-sm,.8125rem);color:var(--tx-muted,#8FA6B8)}
`;

const zahl = (n) => n.toLocaleString("de-DE");
/** Gestes montrés d'abord ; le reste derrière « Alle n Schritte zeigen ». */
export const GESTEN_ERST = 6;
const knopf = (g) => <li key={`${g.titel}|${g.link}`}><a className="pi-knopf" href={g.link}>{umlautText(g.titel)}<span aria-hidden="true"> →</span></a></li>;

/** Le bloc d'action d'un objet ; null si la clé est AUS ou l'intérieur non servi. */
export function Handeln({ innen: innen0, objektId: objektId0, objekt = null, onZiel, ablaufZiel }) {
  // C2-INNEN2 1221 (fix:planspiel_innen_bild_quellen_1221) : un objet peut porter la source de SES gestes (handelnQuelle : une maison
  // d'un domaine dans le profil), l'id que les Abläufe connaissent (handelnId) et son adresse dans l'app (link) ; sans ces champs
  // (clé AUS), l'appel d'hier.
  const O = objekt && typeof objekt === "object" ? objekt : {};
  const innen = O.handelnQuelle && typeof O.handelnQuelle === "object" ? O.handelnQuelle : innen0;
  const objektId = typeof O.handelnId === "string" && O.handelnId ? O.handelnId : objektId0;
  const domaene = innen && typeof innen.domaene === "string" ? innen.domaene : "";
  if (!handelnAn(domaene)) return null;
  const H0 = handelnFuer(innen, domaene === "baustelle" && !O.handelnId ? baustelleAblaufId(innen, objektId) : objektId);
  const selbst = typeof O.link === "string" && O.link.startsWith("/") ? { titel: typeof O.linkTitel === "string" && O.linkTitel ? O.linkTitel : "In der App öffnen", link: O.link } : null;
  const H = selbst ? { ...H0, gesten: [selbst, ...(Array.isArray(H0.gesten) ? H0.gesten.filter((g) => g.link !== selbst.link) : [])] } : H0;
  const zielVon = (aid) => {
    try { const z = typeof ablaufZiel === "function" && typeof onZiel === "function" ? ablaufZiel(aid) : null; return typeof z === "string" && z.startsWith("ablauf:") ? z : null; } catch { return null; }
  };
  const ablaeufe = Array.isArray(H.ablaeufe) ? H.ablaeufe : [];
  return (
    <section className="pu-handeln" aria-label="In der App erledigen">
      <style>{HANDELN_CSS}</style>
      <h4>In der App erledigen</h4>
      {H.gesten === NG ? <p className="pu-leer">Schritte: nicht gelesen.</p>
        : H.gesten.length === 0 ? <p className="pu-leer">Für diesen Eintrag ist gerade kein Schritt offen.</p>
          : <>
            <ul>{H.gesten.slice(0, GESTEN_ERST).map(knopf)}</ul>
            {H.gesten.length > GESTEN_ERST && (
              <details className="pu-mehr"><summary>{`Alle ${zahl(H.gesten.length)} Schritte zeigen`}</summary><ul>{H.gesten.slice(GESTEN_ERST).map(knopf)}</ul></details>
            )}
          </>}
      {H.ablaeufe === NG ? <p className="pu-leer">Abläufe: nicht gelesen.</p> : ablaeufe.length > 0 && (
        <>
          <h4>Läuft in</h4>
          <ul>{ablaeufe.map((a) => {
            const ziel = zielVon(a.ablaufId);
            const name = umlautText(a.name || "Ablauf");
            return (
              <li key={a.ablaufId}>
                {ziel ? <button type="button" className="pi-link" onClick={() => onZiel(ziel)} data-art="ablauf">{name}<span aria-hidden="true"> ↗</span></button> : <span className="pi-link" aria-disabled="true">{name}</span>}
                {a.schritte.map((s) => <span key={`${s.nr}`} className="pu-schritt">{` ${umlautText(s.titel)} · ${zahl(s.offen)} offen`}</span>)}
              </li>
            );
          })}</ul>
        </>
      )}
    </section>
  );
}
