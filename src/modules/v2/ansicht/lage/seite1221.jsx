// ============================================================
//  V2 · LAGE · css:v2_lage_seite_1221 (K-LAGE-CSS, compte 3, 21.12.2026, hotfix « la page Lage est horrible ») — toute la
//  page Lage V2 (V2LageVoll.jsx) corrigée en CSS, et allégée au premier coup d'œil SANS rien retirer du concept :
//   · carte Einsätze : tête alignée sur une ligne (titre et total à gauche, gestes à droite) ; lignes légères (pastille à la
//     taille du texte, écarts réguliers) avec l'essentiel seul : statut, Baustelle, jour et heure, Team — la classe, la
//     raison et la Kette de l'Einsatz restent dans le volet « Ausgewählte Entscheidung », à un clic (choisir la ligne) ;
//   · volet : les sources lues et le tampon « Stand … » repliés en « Quellen: N gelesen » (un clic les ouvre) ; ce qui n'est
//     PAS lu reste toujours visible ; titres de section détachés ; lignes de la Kette de même hauteur ;
//   · barres de défilement (bureau, ≥ 64rem de conteneur) : la liste et le volet ont une hauteur maximale (dvh) et
//     défilent, barre fine aux jetons --linie / --flaeche ; le volet reste visible pendant qu'on fait défiler la liste ;
//     au téléphone, un seul défilement (celui de la page) ;
//   · gestes du haut en grille régulière au téléphone ; « Rückkehr und Kapazität » en tuiles comme les Kennzahlen.
//  La tête de page (.v2e-top, « Bestätigung nicht gemessen ») est la clé fix:v2_lage_kopf_raster_1221 (COORD3), pas celle-ci.
//  Jetons de l'app seulement (var(--fs-*), rem, dvh ; aucune unité px hors 1px) ; aucune liste déroulante.
//  AUS (clé absente ou ≠ « an ») : seiteStilDazu() → null, quellenVolet() → l'élément d'avant tel quel : l'écran à l'octet.
// ============================================================
import { tt } from "../../../../i18n.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_SEITE = "css:v2_lage_seite_1221";
export const seiteAn = () => { try { return schalterAn(V2_LAGE_SEITE) === true; } catch { return false; } };

const W = '[data-anker="v2.lage.voll"]';
const ROLL = "scrollbar-width:thin;scrollbar-color:var(--linie) var(--flaeche);overscroll-behavior:contain";
export const SEITE_CSS = `
${W} .v2e-top>.v2e-reihe{align-items:stretch}
@container v2e (min-width:40rem){${W} .v2e-top{grid-template-columns:minmax(0,2fr) minmax(0,3fr);align-items:start}${W} .v2e-top>.v2e-reihe{justify-content:flex-end;min-width:0}${W} .v2e-top>.v2e-reihe>*{min-width:0;max-width:100%}}
@container v2e (max-width:30rem){${W} .v2e-top>.v2e-reihe{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}${W} .v2e-top>.v2e-reihe>.v2e-knopf{width:100%;padding:.375rem .75rem;white-space:normal;text-align:center;line-height:1.25}}
${W} [data-v2l-einsaetze]>.v2l-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:.5rem .75rem}
${W} [data-v2l-einsaetze]>.v2l-kopf>h3{order:0;margin:0}
${W} [data-v2l-einsaetze]>.v2l-kopf>[data-v2l-gesamt]{order:1;white-space:nowrap;margin-right:auto}
${W} [data-v2l-einsaetze]>.v2l-kopf>[data-v2-lage-quellen-pruefen]{order:2;white-space:nowrap}
${W} [data-v2l-einsaetze]>.v2l-kopf>:not(h3):not([data-v2l-gesamt]):not([data-v2-lage-quellen-pruefen]){order:3}
${W} .v2l-gruppe{gap:.375rem}
${W} .v2l-gruppe+.v2l-gruppe{margin-top:.5rem}
${W} .v2l-zeile{grid-template-columns:auto minmax(0,1fr) auto;gap:.25rem .625rem;min-height:2.75rem;padding:.5rem .75rem;line-height:1.3}
${W} .v2l-zeile .v2lk-zeile{display:none}
${W} .v2l-zeile>.v2e-vd{align-self:center;min-height:0;padding:.0625rem .5rem .0625rem .375rem;gap:.25rem;font-size:var(--fs-xs);line-height:1.4}
${W} .v2l-zeile>.v2e-vd svg{width:.75rem;height:.75rem}
${W} .v2l-zeile b{font-size:var(--fs-sm);overflow-wrap:break-word}
${W} .v2l-zeile small{margin-top:.0625rem}
@container v2e (max-width:30rem){${W} .v2l-zeile{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"titel chip" "meta meta";align-items:start}${W} .v2l-zeile>span:nth-child(2){display:contents}${W} .v2l-zeile b{grid-area:titel}${W} .v2l-zeile small{grid-area:meta;margin-top:0}${W} .v2l-zeile>.v2e-vd{grid-area:chip;justify-self:end;align-self:start}${W} .v2l-zeile>.v2e-id{display:none}}
${W} .v2l-volet>.v2e-reihe{gap:.375rem .5rem}
${W} [data-v2lk-volet]{gap:.375rem;margin-top:.25rem}
${W} [data-v2lk-volet]>.v2e-ueber:not(:first-child){margin-top:.875rem}
${W} [data-v2lk-volet]>.v2e-ueber{margin-bottom:.125rem}
${W} .v2l-volet>[data-v2lk-volet]::before{content:"";display:block;border-top:1px solid var(--linie-weich);margin-bottom:.5rem}
${W} .v2lk-kette{gap:.25rem}
${W} .v2lk-kette li{box-sizing:border-box;align-content:center;align-items:baseline;row-gap:.125rem;min-height:calc(var(--fs-sm) * 1.3 + var(--fs-xs) * 1.3 + .125rem + .5rem + .25rem);padding:.25rem .625rem;line-height:1.3}
${W} .v2lk-kette li small{line-height:1.3}
${W} .v2l-volet ul.v2lk-optionen{padding-left:0}
${W} .v2lk-optionen li{gap:.25rem}
${W} .v2l-meta>details{border-top:0;padding-top:0}
${W} .v2ls-quellen>summary{cursor:pointer;min-height:2.75rem;display:flex;align-items:center;gap:.375rem;font-size:var(--fs-sm);font-weight:650;color:var(--tinte)}
${W} .v2ls-quellen>summary>span{color:var(--tx-muted);font-weight:500}
${W} .v2ls-quellen[open]>summary{margin-bottom:.375rem}
${W} .v2ls-quellen>[data-v2-stempel]{display:block;margin-top:.375rem}
${W} [data-v2l-quellen-offen]{margin-top:-.25rem}
${W} [data-v2l-rueckkehr]{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr))}
${W} [data-v2l-rueckkehr]>div{display:flex;flex-direction:column;gap:.125rem;padding:.75rem .875rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
${W} [data-v2l-rueckkehr] p{margin:0}
${W} [data-v2l-rueckkehr] ul{margin:0;padding-left:1.125rem;font-size:var(--fs-sm)}
@container v2e (min-width:64rem){
${W} .v2l-raster{align-items:start}
${W} [data-v2l-einsaetze]{max-height:calc(100dvh - 2rem);overflow-y:auto;${ROLL};padding-top:0}
${W} [data-v2l-einsaetze]>.v2l-kopf{position:sticky;top:0;z-index:1;background:var(--flaeche);padding:.75rem 0 .5rem;margin-bottom:-.25rem;border-bottom:1px solid var(--linie-weich)}
${W} .v2l-volet{position:sticky;top:1rem;max-height:calc(100dvh - 2rem);overflow-y:auto;${ROLL}}
}
`;

/** Le CSS de la clé, posé APRÈS les autres feuilles de la Lage. AUS → null (aucun nœud). */
export function seiteStilDazu({ an = seiteAn } = {}) {
  if (!an()) return null;
  return <style data-v2l-seite-stil="">{SEITE_CSS}</style>;
}

const chip = (x) => <span key={x.k} className="v2e-chip" data-gelesen={x.s === "gelesen" ? "ja" : "nein"}>{tt(x.k)}: {tt(x.s)}</span>;

/** Les sources du volet. AUS → `alt` (l'élément d'avant, tel quel). AN → « Quellen: N gelesen » repliable (sources et
 *  tampon dedans) ; les sources NON lues restent visibles hors du repli. */
export function quellenVolet(quellen, stempel, alt, { an = seiteAn } = {}) {
  if (!an()) return alt;
  const l = Array.isArray(quellen) ? quellen : [];
  const gelesen = l.filter((x) => x.s === "gelesen"), offen = l.filter((x) => x.s !== "gelesen");
  return (
    <>
      <details className="v2ls-quellen" data-v2l-quellen-zusammen="">
        <summary>{tt("Quellen")}: {gelesen.length} {tt("gelesen")}{offen.length ? <span>{` · ${offen.length} ${tt("nicht gelesen")}`}</span> : null}</summary>
        <div className="v2e-quellen">{l.map(chip)}</div>{stempel}
      </details>
      {offen.length ? <div className="v2e-quellen" data-v2l-quellen-offen="">{offen.map(chip)}</div> : null}
    </>
  );
}
