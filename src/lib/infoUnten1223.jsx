// ============================================================
//  css:info_unten_1223 (CSS-BUERO, 23.12.2026) — Chef, 19:40, mot pour mot : « Tout ça ne doit pas encombrer la page. Les trucs
//  informatifs doivent être en bas. » (prets/CHEF-1940-LAGE-PLATZ.md). Ici le grand écran, dès 1024.
//  24.12. (Z2, ordre du Chef : remettre les écrans à leur place) : Wirtschafts-Alarme, Baustellen-Pilotage et Wirtschafts-Regeln sont du travail,
//  pas de l'information ; ils sont de nouveau en tête de la Rentabilität. Les réglages DATEV sont de nouveau
//  au-dessus du tableau ; seules les notes restent après lui. Kosten & Erlöse et Wirtschaft : « Weiter unten » mène à la carte du Zwilling.
//  Le travail d'abord, l'information après lui : Wochenplan (le tableau suit la barre, « Plan senden » et le filtre), Rentabilität
//  (le tableau des Baustellen, ses notes après lui), Wirtschaft, Kosten & Erlöse, Baustellen-Postfach (la carte du Zwilling passe après l'écran).
//  La carte du Zwilling (aussi « jetzt erinnern » de WhatsApp) dès 768 : elle arrivait en retard et poussait l'écran ; elle passe après.
//  Lohn & Gehalt, Verwaltung & System, dès 1024 : Lohn-Monat et Stammdaten d'abord, le réglage ou le
//  bilan après ; dans Lohn (automatisch) le Prüfassistent garde sa place et défile dans 24rem, le mois commence dessous. Stundenlöhne garde son ordre (ses textes disent « oben »,
//  « unten ») : seulement le lien. Speicher ne change pas : sa carte avertit
//  avant « Dateien freigeben », qui efface pour de bon. Aucun calcul touché.
//  Méthode de css:neu_unten_1221 : CSS `order` seulement, DOM, lecture, clavier et impression inchangés ; rien n'est retiré ni caché.
//  Une ligne « Weiter unten » au-dessus du tableau mène à ce qui est descendu : un clic, rien ne se perd.
//  Reste en haut : le Planungsassistent (c'est du travail ; ordre du Chef), en une ligne fermée, « Öffnen » le montre à sa place et
//  chaque geste qui y mène l'ouvre seul (son tiroir, celui du téléphone) ; ce qui avertit (lecture tombée, « Nur Lesen »), un mode en cours (bord pointillé), une saisie ouverte (.gb-fokus).
//  Posée par le fil d'Ariane avec css:neu_unten_1221. AUS (clé absente ou ≠ « an ») : null, l'arbre d'hier.
//  Fiche : docs/schalter/css-info-unten-1223.md
// ============================================================
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../i18n.js";
import { schalterAn } from "./schalterKarte.js";

export const INFO_UNTEN = "css:info_unten_1223";
export const infoUntenAn = () => { try { return schalterAn(INFO_UNTEN) === true; } catch { return false; } };

const P = '.content .dispo-plan[data-anker="plan"]', Z = '[data-anker^="zwilling."]', S = ".kf-lt.stk", N = `:is(${S}+${S},${S}+.iu-ort+${S})`;
const KARTE = '[data-anker="statistik.wirtschaft"],.co-finanzen,.rf-dispo-postfach,.rf-komm-wa';   // la carte du Zwilling arrive en retard, en tête : elle poussait l'écran
const BANNER = '.geld-banner:not(.gb-fokus,[style*="dashed"],[data-anker="plan.senden-zeile"])';

const NOTIZ = '.hint:not([role="alert"],.err,:has(button))';   // une note, pas un avertissement : « … nicht in der Datei » reste sous les boutons DATEV

export const infoUntenCss = () => `@media screen and (min-width:1024px){
${P}:has(>.skel-lade):not(:has(>.pa2))>.plan-toolbar{margin-bottom:7.375rem}
${P}>.pa2:not(:has(>.pa2-auf))>.pa2-kopf{margin:0;justify-content:flex-start}
${P}>.pa2:not(:has(>.pa2-auf))>.pa2-kopf>.pa2-titel{margin-right:auto}
${P}>.pa2>.pa2-kopf>.pa2-griff{display:inline-flex;align-items:center;gap:var(--sp-2);flex:none;width:auto}
${P}>.pa2>.pa2-koerper:not(.pa2-auf),${P}>.pa2:has(>.pa2-auf)>.pa2-kopf>.pa2-griff,${P}>.pa2 .pa2-tiroir-kopf>b{display:none}
${P}>.pa2>.pa2-auf>.pa2-tiroir-kopf{display:flex;justify-content:flex-end}
${P}>:is(${BANNER},.dist-korr,.card.ja,.v2e,.skel-lade){order:2}
${P}>:is([data-anker="zwilling.woche"],[data-anker="zwilling.impakt"],[data-anker="autopilot.planung"]){order:3}
.content:has(>${N}){display:flex;flex-direction:column}
.content:has(>${N})>${Z}{order:2}
.content:has(>${N})>[data-anker="josan-band-ende"]{order:3}
.content>${N}>.sec>.sec-b:has(>.st-period){display:flex;flex-direction:column}
.content>${N}>.sec>.sec-b:has(>.st-period)>:is(${NOTIZ},.st-pausch,.st-fuelchips){order:1;flex:none}}
@media screen and (min-width:1024px){
.content .fg-bereich{display:flex;flex-direction:column}
.content .fg-bereich>.v2e{order:1}
.content:has(>[data-anker="lohnmonat"]){display:flex;flex-direction:column}
.content:has(>[data-anker="lohnmonat"])>:is([data-anker="lohn.lohnkosten-ablage"],.skel-lade){order:1;margin-block:var(--sp-4)}
.content:has(>.stamm-schirm){display:flex;flex-direction:column}
.content:has(>.stamm-schirm)>[data-anker="stammdaten.arbzg_regelung"]{order:1;margin-top:var(--sp-4)}
.rf-lohn-monat>.lohn-pruef>.sec-b{max-height:24rem;overflow-y:auto;scrollbar-gutter:stable}}
@media screen and (min-width:1024px) and (max-width:1100px){.shell .rf-lohn-monat>.lohn-pruef .kf-zahlen .kf-zahl>b{font-size:var(--fs-2xl)}}
@media screen and (min-width:768px){.content :is(${KARTE}){display:flex;flex-direction:column}
.content :is(${KARTE})>${Z}{order:1;margin-top:var(--sp-4)}}
.iu-ort{display:none}
@media screen and (min-width:1024px){.iu-ort{display:block;min-height:3.25rem}}
.iu-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--sp-4);margin:0 0 var(--sp-2);font-size:var(--t-klein);color:var(--tx-muted)}
.iu-zeile>button{min-height:2.75rem;padding:0;border:0;background:none;font:inherit;font-weight:600;color:var(--tinte);cursor:pointer}
.iu-zeile>button:hover{text-decoration:underline}`;

/** Les écrans dont le travail est loin sous l'information : [devant quoi la ligne se pose, ce qui est descendu]. */
export const ORTE = [
  [".content>.dispo-plan>.fsearch", [
    ["Planungsqualität", ".dispo-plan>.geld-banner.reihe:has(+#geo-lauf)"],
    ["Kosten", ".dispo-plan>.geld-banner:not(.reihe)"], ["Frage an Josan", ".dispo-plan>.card.ja"]]],
  [`.content>${S}+${S},.content>${S}+.iu-ort+${S}`, [
    ["Hinweise", `.content>${S}+.iu-ort+${S}>.sec>.sec-b>.st-period~${NOTIZ}`]]],
  ['.co-finanzen .sec', [["Zwilling · Wirtschaftlichkeit", `.co-finanzen>${Z}`]]],
  ['[data-anker="statistik.wirtschaft"] .sec', [["Zwilling · Defizite", `[data-anker="statistik.wirtschaft"]>${Z}`]]],
  ['.content>div>[data-anker="lohn-zustaendig-loehne"]+.sec,.content>div>[data-anker="lohn-zustaendig-loehne"]+.iu-ort+.sec', [
    ["Stundenlöhne je Mitarbeiter", '.content>div>[data-anker="lohn-zustaendig-loehne"]~.sec:has(+.hint)']]],
];
const finde = (wo) => { for (const [vor, ziele] of ORTE) { const e = wo.querySelector(vor); if (e) return { e, ziele: ziele.filter(([, z]) => wo.querySelector(z)) }; } return null; };
const hin = (sel) => { const e = document.querySelector(sel); if (!e) return; e.scrollIntoView({ block: "center" }); const f = e.querySelector(".ja-inp") || e;   // la question à Josan : son champ (la carte se réveille au focus et le garde)
  if (f === e && !e.hasAttribute("tabindex")) e.tabIndex = -1; f.focus({ preventScroll: true }); };

function Zeile() {
  const anker = useRef(null), [ort, setOrt] = useState(null), [ziele, setZiele] = useState([]);
  useLayoutEffect(() => {
    const wurzel = anker.current && (anker.current.closest(".main") || document.body), host = document.createElement("div");
    host.className = "iu-ort no-print"; host.setAttribute("data-anker", "info-unten.ort"); setOrt(host);
    const setzen = () => {
      const f = finde(wurzel);
      if (!f) { if (host.parentNode) host.remove(); return; }
      if (f.e.previousSibling !== host) f.e.parentNode.insertBefore(host, f.e);
      setZiele((alt) => (alt.map((z) => z[0]).join() === f.ziele.map((z) => z[0]).join() ? alt : f.ziele));
    };
    setzen();
    const mo = typeof MutationObserver === "function" ? new MutationObserver(setzen) : null;   // avant l'image, pas après : la ligne ne pousse rien
    if (mo) mo.observe(wurzel, { childList: true, subtree: true });
    return () => { if (mo) mo.disconnect(); host.remove(); };
  }, []);
  return <><span ref={anker} hidden />{ort && ziele.length ? createPortal(
    <div className="iu-zeile" data-anker="info-unten.zeile"><span>{tt("Weiter unten")}:</span>
      {ziele.map(([wort, sel]) => <button key={wort} type="button" onClick={() => hin(sel)}>{tt(wort)}</button>)}</div>, ort) : null}</>;
}

/** AUS → null (aucun nœud). */
export function infoUnten({ an = infoUntenAn } = {}) {
  return an() ? <><style data-info-unten="">{infoUntenCss()}</style><Zeile /></> : null;
}
