// ============================================================
//  HOTFIX 15.12 — `hotfix:wochenplan_karten_1215` (lib/hotfixWochenplanKarten1215.js ; fiche
//  docs/schalter/hotfix-wochenplan-karten-1215.md). UNE carte calme au-dessus du Wochenplan : les lignes du Zwilling
//  (Abdeckung, Uhrzeit fehlt, Ablauf, Gewohnheit) y deviennent des lignes compactes séparées d'un filet.
//  Chaque ligne : le point et la phrase sur la MÊME ligne (phrase en poids normal), le sur-titre en petit (au téléphone,
//  comme aujourd'hui, il se tait : il reste dans l'aria-label et le détail), le contexte en gris dessous (aussi au téléphone), UN bouton d'action à droite, « Details » en lien texte.
//  Seuls les gestes passent à la ligne (flex-wrap) ; au téléphone, une ligne avec un bouton d'action range ses gestes sous la
//  phrase (à droite), une ligne qui n'a que « Details » le garde à droite de la phrase. Le détail d'aujourd'hui, replié, reste dessous, entier.
//  Habit seul : les lignes sont celles d'EinsatzRuhig1215.jsx (mêmes nœuds, mêmes ancres) ; ce CSS est préfixé
//  `.zwk`, il ne touche rien hors de la carte. Jetons de l'app (clair et sombre), rem seulement (filets 1px).
//  Les Ausfälle (panneaux entiers de « Ersatz nach Wirkung ») restent sous la carte, comme aujourd'hui.
// ============================================================
export const WOCHENPLAN_KARTEN_CSS = `
.zwk{box-sizing:border-box;min-width:0;margin:0 0 .6rem;padding:.15rem .85rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--flaeche);color:var(--tinte)}
.zwk:not(:has(> :not(style))){display:none}
.zwk>:not(style)+:not(style){border-top:1px solid var(--linie-weich)}
.zwk .zer,.zwk .zer[data-ton]{margin:0;padding:.5rem 0;border:0;border-radius:0;background:transparent}
.zwk .zer-z{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:start;gap:.15rem .6rem;flex-wrap:nowrap}
.zwk .zer-punkt{margin-top:.45rem}
.zwk .zer-t{display:block;flex:none;min-width:0}
.zwk .zer-ueber{display:inline;margin-right:.5rem;font-size:var(--fs-xs);font-weight:600;letter-spacing:.04em;color:var(--tx-muted)}
.zwk .zer-satz,.zwk .zer[data-ton=ok] .zer-satz{display:inline;font-size:var(--fs-sm);font-weight:400;line-height:1.45;color:var(--tinte)}
.zwk .zer-kontext{display:block;margin-top:.1rem;font-size:var(--fs-xs);line-height:1.4;color:var(--tx-muted)}
.zwk .zer-gesten{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:.25rem .75rem;width:auto;margin:0}
.zwk .zer-gesten>.zer-k{flex:none;min-height:2rem;padding:0 .75rem;font-size:var(--fs-xs)}
.zwk .zer-k[data-leise]{min-height:2rem;padding:0 .1rem;border:0;border-radius:.25rem;background:transparent;color:var(--akzent-tx);font-weight:600;text-decoration:underline;text-underline-offset:.15rem}
.zwk .zer-k[data-leise]:hover{background:transparent;text-decoration-thickness:.12rem}
.zwk .zer-detail{margin:.4rem 0 .1rem}
@media(max-width:40rem){.zwk{padding:.1rem .7rem}.zwk .zer{padding:.45rem 0}.zwk .zer-z:has(.zer-gesten>.zer-k:not([data-leise])){grid-template-columns:auto minmax(0,1fr)}.zwk .zer-z:has(.zer-gesten>.zer-k:not([data-leise])) .zer-gesten{grid-column:2;margin-top:.15rem}.zwk .zer-ueber{display:none}.zwk .zer-kontext{display:block}}
@media(pointer:coarse){.zwk .zer-gesten>.zer-k{min-height:2.4rem}}
@media print{.zwk{display:none}}
`;

/** La carte : ses enfants sont les lignes d'aujourd'hui (PlanZwilling), dans le même ordre. */
export default function KartenGruppe({ children }) {
  return (
    <section className="zwk no-print" data-anker="zwilling.plan-karten" data-karten1215="" aria-label="Zwilling · Wochenplan">
      <style>{WOCHENPLAN_KARTEN_CSS}</style>
      {children}
    </section>
  );
}
