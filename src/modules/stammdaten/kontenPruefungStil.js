// ============================================================
//  Z1 HOTFIX 5 (13.12.2026) — la feuille de <KontenPruefung> (Stammdaten › Mitarbeiter).
//  Posée en <style> par le composant, SEULEMENT clé AN (clé AUS : rien dans le document).
//  Jetons de la maison seulement (--tinte, --flaeche, --grund, --linie, --akzent*, --st-*),
//  échelle --fs-*, aucune couleur noire écrite ; le sombre suit les jetons.
//  Préfixe `khf-` (absent de la feuille de l'app).
// ============================================================
export const KONTEN_PRUEFUNG_CSS = `
.khf{margin:0 0 16px;padding:20px 24px;border:1px solid var(--linie);border-radius:16px;background:var(--flaeche);color:var(--tinte);box-sizing:border-box;max-width:100%;min-width:0}
.khf *{box-sizing:border-box}
.khf-kopf{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 24px;margin:0 0 16px}
.khf-titel{margin:0;font-size:var(--fs-xl);font-weight:700;letter-spacing:-.01em;line-height:1.25;color:var(--tinte)}
.khf-unter{margin:4px 0 0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted);max-width:72ch}
.khf-zahlen{display:flex;flex-wrap:wrap;gap:8px}
.khf-zahl{display:inline-flex;align-items:center;gap:8px;min-height:32px;padding:0 12px;border-radius:999px;font-size:var(--fs-sm);font-weight:600;line-height:1.2;border:1px solid var(--linie);background:var(--grund);color:var(--tinte);white-space:nowrap}
.khf-zahl b{font-variant-numeric:tabular-nums;font-weight:750}
.khf-zahl[data-stufe="warn"]{border-color:color-mix(in srgb,var(--st-warn) 45%,transparent);background:color-mix(in srgb,var(--st-warn) 10%,var(--flaeche))}
.khf-zahl[data-stufe="ok"]{border-color:color-mix(in srgb,var(--st-ok) 40%,transparent);background:color-mix(in srgb,var(--st-ok) 9%,var(--flaeche))}
.khf-gitter{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:16px;align-items:start}
.khf-karte{min-width:0;border:1px solid var(--linie);border-radius:12px;background:var(--grund);padding:16px}
.khf-karte-t{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-size:var(--fs-md);font-weight:700;line-height:1.35;color:var(--tinte)}
.khf-karte-u{margin:0 0 12px;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
.khf-liste{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.khf-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 16px;padding:12px 14px;border:1px solid var(--linie);border-radius:10px;background:var(--flaeche);min-width:0}
.khf-wer{min-width:0}
.khf-name{display:block;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:anywhere}
.khf-mail{display:block;margin-top:2px;font-size:var(--fs-sm);line-height:1.4;color:var(--tx-muted);overflow-wrap:anywhere}
.khf-marke{display:inline-flex;align-items:center;margin-top:6px;padding:2px 10px;border-radius:999px;font-size:var(--fs-xs);font-weight:650;line-height:1.5;color:var(--st-warn);background:color-mix(in srgb,var(--st-warn) 12%,transparent);border:1px solid color-mix(in srgb,var(--st-warn) 35%,transparent)}
.khf-marke-zeile{margin:0 0 0 6px;vertical-align:middle}
.khf-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 16px;border-radius:999px;font:inherit;font-size:var(--fs-sm);font-weight:650;line-height:1.2;white-space:nowrap;cursor:pointer;border:1px solid color-mix(in srgb,var(--akzent) 55%,transparent);background:var(--akzent);color:var(--akzent-tinte);transition:filter .15s,background-color .15s}
.khf-knopf:hover:not(:disabled){filter:brightness(1.05)}
.khf-knopf:focus-visible,.khf-wahl:focus-visible,.khf-such:focus-visible,.khf-band-auf:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.khf-knopf:disabled{opacity:.55;cursor:default}
.khf-knopf[data-art="leise"]{background:transparent;color:var(--akzent-tx)}
.khf-knopf[data-art="gefahr"]{background:transparent;color:var(--st-gefahr);border-color:color-mix(in srgb,var(--st-gefahr) 45%,transparent)}
.khf-wahlbox{grid-column:1/-1;margin-top:4px;padding:12px;border-radius:10px;border:1px dashed color-mix(in srgb,var(--akzent) 45%,transparent);background:color-mix(in srgb,var(--akzent) 5%,var(--flaeche));min-width:0}
.khf-such{width:100%;min-height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md)}
.khf-such::placeholder{color:var(--tx-muted)}
.khf-treffer{margin:8px 0 6px;font-size:var(--fs-xs);color:var(--tx-muted)}
.khf-wahlliste{list-style:none;margin:0;padding:0;display:grid;gap:6px;max-height:288px;overflow:auto;overscroll-behavior:contain}
.khf-wahl{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;min-height:44px;padding:8px 12px;border-radius:8px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer}
.khf-wahl:hover:not(:disabled){border-color:var(--akzent)}
.khf-wahl:disabled{opacity:.55;cursor:default}
.khf-wahl-n{font-size:var(--fs-md);font-weight:650;line-height:1.3;overflow-wrap:anywhere}
.khf-wahl-m{font-size:var(--fs-xs);color:var(--tx-muted);overflow-wrap:anywhere}
.khf-leer{margin:0;padding:12px;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
.khf-gruppe{border:1px solid var(--linie);border-radius:10px;background:var(--flaeche);padding:12px 14px}
.khf-gruppe-t{margin:0 0 8px;font-size:var(--fs-md);font-weight:700;line-height:1.35;color:var(--tinte);overflow-wrap:anywhere}
.khf-gruppe .khf-zeile{background:var(--grund)}
.khf-band{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 16px;margin:16px 0 0;padding:14px 16px;border-radius:12px;border:1px solid color-mix(in srgb,var(--st-info) 35%,transparent);background:color-mix(in srgb,var(--st-info) 8%,var(--flaeche))}
.khf-band-t{margin:0;font-size:var(--fs-md);font-weight:700;line-height:1.35;color:var(--tinte)}
.khf-band-u{margin:2px 0 0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
.khf-band-auf{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:650;cursor:pointer;white-space:nowrap}
.khf-band-liste{grid-column:1/-1;list-style:none;margin:8px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:8px}
.khf-ruhe{display:flex;align-items:center;gap:10px;margin:0;padding:14px 16px;border-radius:12px;background:color-mix(in srgb,var(--st-ok) 8%,var(--flaeche));border:1px solid color-mix(in srgb,var(--st-ok) 30%,transparent);font-size:var(--fs-sm);line-height:1.5;color:var(--tinte)}
@media (max-width:560px){
 .khf{padding:16px;border-radius:12px}
 .khf-zeile,.khf-band{grid-template-columns:minmax(0,1fr)}
 .khf-zeile .khf-knopf,.khf-band-auf{width:100%}
}
`;
