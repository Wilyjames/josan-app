// ============================================================
//  Z1 · Q6 (13.12.2026) — la feuille de l'onglet « Einstellen » (classes `zqe-*`), au-dessus des pièces `zpl-*`.
//  Jetons de la maison seulement ; requêtes de conteneur `zpl`.
// ============================================================
export const EINSTELLEN_CSS = `
.zqe-liste{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4);margin:0;padding:0;list-style:none;min-width:0}
@container zpl (min-width:900px){.zqe-liste{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zpl (min-width:1500px){.zqe-liste{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container zpl (min-width:1800px){.zqe-liste{grid-template-columns:repeat(4,minmax(0,1fr))}}
.zqe-karte{gap:var(--tbd-s3);padding:var(--tbd-s4)}
.zqe-elemente{display:flex;flex-direction:column;gap:0;min-width:0}
.zqe-el{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"kopf tun" "wert tun" "wahl wahl";gap:2px var(--tbd-s3);align-items:center;padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich);min-width:0}
.zqe-el:first-child{border-top:0;padding-top:0}
.zqe-el-kopf{grid-area:kopf;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px var(--tbd-s2);min-width:0}
.zqe-el-kopf>b{font-size:var(--tbd-t-sm);font-weight:750;color:var(--tbd-ink)}
.zqe-el-kopf>small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zqe-el-wert{grid-area:wert;font-size:var(--tbd-t-sm);color:var(--tbd-body);overflow-wrap:break-word;min-width:0}
.zqe-el-wert small{font-size:var(--tbd-t-xs);color:var(--tbd-gefahr)}
.zqe-el-tun{grid-area:tun;display:flex;align-items:center;gap:var(--tbd-s2)}
.zqe-el-wahl{grid-area:wahl;padding-top:var(--tbd-s2);min-width:0}
.zqe-el-wahl .zpl-filter{width:auto}
.zqe-feld{display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.zqe-feld input{width:3.5rem;border:0;background:transparent;color:var(--tbd-ink);font:inherit;outline:none;text-align:right}
/* Q6 15.11 : durchspielen d'une Stellschraube (onglet Glieder) */
.zqh{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s4);padding-top:var(--tbd-s2);border-top:1px dashed var(--tbd-line);min-width:0}
.zqh-tun{display:flex;align-items:center;gap:var(--tbd-s2)}
.zqh-ergebnis{display:flex;flex-direction:column;min-width:0}
.zqh-ergebnis b{font-size:var(--tbd-t-md);font-weight:800;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.zqh small{font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow-wrap:break-word}
.zqh-fehler{color:var(--tbd-gefahr) !important}
@container zpl (max-width:420px){.zqe-el{grid-template-columns:minmax(0,1fr);grid-template-areas:"kopf" "wert" "tun" "wahl"}.zqe-el-tun{padding-top:4px}}
/* 15.14 : le titulaire nommé */
.zqe-traeger{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px var(--tbd-s2);margin:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted);min-width:0;overflow-wrap:anywhere}
.zqe-traeger b{font-weight:700;color:var(--tbd-ink)}
.zqe-traeger span{padding:2px 8px;border-radius:999px;background:var(--tbd-line-weich);color:var(--tbd-ink)}
.zqe-traeger span[data-abwesend]{color:var(--tbd-warn)}
.zqe-traeger span[data-leer]{background:none;padding:0;color:var(--tbd-gefahr)}
`;
