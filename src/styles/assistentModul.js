// ============================================================
//  M13 · 05.12.2026 · AUDIT ASSISTENT (V8, décision M3 08:20Z) — le Josan-Assistent sans CAPITALES.
//  Mesuré sous la carte de prod exacte (afd5b1e51c, md5 ef46ff04285f) : « DAS WICHTIGSTE FÜR HEUTE »,
//  « JOSAN », « GEMEINT », « ZEIT », « EINGEPLANT », « FREI », « ABWESENDE », « ZU BEACHTEN », « FRAGE » /
//  « AUFTRAG » / « NOCH NICHT LESBAR » étaient des mots écrits normalement, mis en capitales par la feuille
//  (styles.js l.16600/16613/16653/19168/19225, refonte/assistenz.js l.284). Mêmes mots, même taille, même
//  couleur : seule la casse et l'espacement des lettres reviennent au texte. Les codes de qualification
//  (« 100 SI », .ja-pille) sont des sigles : ils restent tels quels.
//  Posé juste AVANT BREITE_FEIN → REFONTE → MOBIL_FEIN (fin gardée par ui-bilanz) ; il l emporte par la spécificité (.shell + classe doublée), pas par l ordre.
// ============================================================
export const ASSISTENT_MODUL_CSS = `
.shell .ja-briefing.ja-briefing,.shell .ja-wer.ja-wer,.shell .ja-vst-wort.ja-vst-wort,.shell .ja-block-t.ja-block-t,
.shell .ja-hinweise-t.ja-hinweise-t,.shell .kat-wrap .kat-marke.kat-marke,.shell .kat-wrap .kat-hinweis.kat-hinweis,.shell .ja.ja-gross .ja-briefing.ja-briefing{text-transform:none;letter-spacing:.01em}
.shell .ja-ic .linien-icon{display:block}
.shell .kat-gruppe>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:var(--sp-2);min-height:44px}
.shell .kat-gruppe>summary::-webkit-details-marker{display:none}
.shell .kat-gruppe>summary .kat-gruppe-titel{flex:1 1 auto;min-width:0}
.shell .kat-wrap .kat-gruppe>summary{padding-right:18px}
.shell .kat-wrap .kat-gruppe>summary .kat-gruppe-titel{border-bottom:0}
.shell .kat-wrap .kat-gruppe[open]>summary{border-bottom:1px solid var(--rfa-weich,var(--rand))}
.shell .kat-gruppe>summary .kat-gruppe-n{flex:0 0 auto;font-size:var(--fs-sm);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.shell .kat-gruppe>summary .linien-icon{flex:0 0 auto;color:var(--tx-muted);transition:transform .15s}
.shell .kat-gruppe[open]>summary .linien-icon{transform:rotate(90deg)}
@media (prefers-reduced-motion:reduce){.shell .kat-gruppe>summary .linien-icon{transition:none}}
`;
