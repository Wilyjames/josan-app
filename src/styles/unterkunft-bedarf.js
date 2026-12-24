// ============================================================
//  r363.6 · K1-UNTERKUNFT-NAVI — DIE ARBEITSSICHT « BEDARF » DER UNTERKUNFT.
//
//  Ruhig, klare Hierarchie : Block « Neue Anfragen » oben (eine Karte, Zahl
//  groß), darunter je Baustelle : Adresse, Personen, Häuser in der Nähe.
//  Nur Jetons der Maison (var(--…), --sp-*, --fs-*, --r-*, --st-*, --tap). Am
//  Telefon (≤ 560 px) eine Spalte, Ziele ≥ 44 px, nichts läuft quer.
//
//  Eigene Datei nach dem Muster von styles/qualitaet.js : styles.js hängt
//  UK_BEDARF_CSS an das Ende seines css an (zeilenneutral).
// ============================================================
import { C } from "./tokens.js";   // r363.6 · FEHLER 123 (Digue wortlaut-444) : sonst Jetons var(--…) ; C nur noch für .ukb-kw (Grund hell auch im Dunkelmodus, Kontrast Nr. 7)

export const UK_BEDARF_CSS = `
/* Block « Neue Anfragen von Mitarbeitern (N) » oben im Modul */
.ukb-anfragen{background:var(--flaeche);border:1px solid var(--linie);border-left:4px solid var(--akzent);border-radius:var(--r-l,14px);padding:var(--sp-4) var(--sp-5);margin:0 0 var(--sp-4);display:flex;flex-direction:column;gap:var(--sp-3)}
.ukb-anfragen-kopf{display:flex;flex-direction:column;gap:2px}
.ukb-anfragen-titel{font-weight:700;font-size:var(--fs-md,16px);color:var(--tinte);letter-spacing:.01em}
.ukb-zahl{color:var(--akzent-tx);font-variant-numeric:tabular-nums}
.ukb-unter{color:var(--tx-muted);font-size:var(--fs-sm,13px);font-weight:400}
.ukb-leer{color:var(--st-ok);font-size:var(--fs-sm,13px);padding:var(--sp-2) 0}
.ukb-anfragen-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:var(--sp-3);align-items:start}
.ukb-anfragen-fuss{display:flex;justify-content:flex-start}
.ukb-anfrage-gruppe{border:1px solid var(--linie-weich);border-radius:var(--r-m,10px);padding:var(--sp-2) var(--sp-3);background:var(--grund)}
.ukb-anfrage-bau{font-weight:600;color:var(--tinte);font-size:var(--fs-sm,13px);padding-bottom:var(--sp-1);border-bottom:1px solid var(--linie-weich);margin-bottom:var(--sp-1)}
.ukb-anfrage{display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:var(--sp-2);row-gap:0;align-items:center;padding:6px 0;min-height:var(--tap,44px)}
.ukb-anfrage+.ukb-anfrage{border-top:1px dashed var(--linie-weich)}
.ukb-anfrage .ukb-name{overflow-wrap:break-word} /* 23.12 CSS-BUERO : un long nom se lit en entier, il était coupé à la moitié */
.ukb-anfrage .ukb-unter{grid-column:2/4;font-size:var(--fs-xs,12px)}
.ukb-anfrage .wchip{white-space:nowrap}
.ukb-kw{font-variant-numeric:tabular-nums;font-size:var(--fs-xs,12px);font-weight:700;color:var(--tx-gold);background:${C.primPale};border-radius:var(--r-s,6px);padding:2px 6px;grid-row:1/3}
.ukb-name{font-weight:600;color:var(--tinte)}
/* Die Sicht « Bedarf » */
.ukb-summe{display:flex;flex-wrap:wrap;gap:var(--sp-2) var(--sp-4);align-items:baseline;background:var(--flaeche);border:1px solid var(--linie);border-radius:var(--r-m,10px);padding:var(--sp-3) var(--sp-4);font-variant-numeric:tabular-nums;color:var(--tx-body)}
.ukb-summe b{color:var(--tinte);font-size:var(--fs-md,16px)}
.ukb-s-offen{color:var(--st-gefahr);font-weight:600}
.ukb-s-pruefen{color:var(--st-warn);font-weight:600}
.ukb-s-versorgt{color:var(--st-ok);font-weight:600}
.ukb-s-null{color:var(--tx-muted)}
.ukb-legende{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center}
.ukb-gruppe{display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-2) 0 var(--sp-1)}
.ukb-bau{display:flex;flex-wrap:wrap;gap:var(--sp-1) var(--sp-3);align-items:center;padding:var(--sp-2) var(--sp-3);background:var(--grund);border-radius:var(--r-m,10px)}
.ukb-bau-adr{font-weight:600;color:var(--tinte)}
.ukb-fehlt{color:var(--st-warn);font-weight:600}
.ukb-aktionen{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center;margin-left:auto}
.ukb-link{display:inline-flex;align-items:center;gap:4px;min-height:32px;padding:4px 10px;border:1px solid var(--linie);border-radius:var(--r-voll,999px);color:var(--tinte);text-decoration:none;font-size:var(--fs-sm,13px);background:var(--flaeche);white-space:nowrap}
.ukb-link:hover{border-color:color-mix(in srgb,var(--akzent) 60%,var(--flaeche));background:var(--akzent-weich)}
.ukb-link:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.ukb-tabelle td .wchip{white-space:nowrap}
.ukb-wahl{display:inline-flex;align-items:center;justify-content:center;min-width:32px;min-height:32px;border-radius:var(--r-s,6px);cursor:pointer}
.ukb-wahl:hover{background:var(--akzent-weich)}
.ukb-wahl:focus-within{outline:2px solid var(--akzent);outline-offset:1px}
.ukb-wahl-box{width:20px;height:20px;margin:0;accent-color:var(--akzent);cursor:pointer}
.ukb-naehe{border:1px solid var(--linie);border-radius:var(--r-m,10px);padding:var(--sp-3);display:flex;flex-direction:column;gap:var(--sp-2);background:var(--flaeche)}
.ukb-naehe-kopf{display:flex;flex-wrap:wrap;gap:var(--sp-1) var(--sp-3);align-items:center}
.ukb-naehe-titel{font-weight:700;color:var(--tinte)}
.ukb-haus{border-top:1px solid var(--linie-weich);padding-top:var(--sp-2);display:flex;flex-direction:column;gap:4px}
.ukb-haus-zeile{display:flex;flex-wrap:wrap;gap:var(--sp-2);align-items:center}
.ukb-haus .ukb-aktionen{margin-left:0}
.ukb-buch>summary{cursor:pointer;list-style:none}
.ukb-buch>summary::-webkit-details-marker{display:none}
.ukb-schalter{display:flex;gap:var(--sp-2);align-items:center;min-height:var(--tap,44px);cursor:pointer}
.ukb-schalter input{width:20px;height:20px;accent-color:var(--akzent)}
[data-theme=dark] .ukb-anfragen,[data-theme=dark] .ukb-summe,[data-theme=dark] .ukb-naehe,[data-theme=dark] .ukb-link{background:var(--flaeche-tief);border-color:var(--linie)}
[data-theme=dark] .ukb-anfrage-gruppe,[data-theme=dark] .ukb-bau{background:var(--grund);border-color:var(--linie)}
[data-theme=dark] .ukb-anfragen-titel,[data-theme=dark] .ukb-name,[data-theme=dark] .ukb-summe b,[data-theme=dark] .ukb-naehe-titel,[data-theme=dark] .ukb-bau-adr,[data-theme=dark] .ukb-anfrage-bau,[data-theme=dark] .ukb-link{color:var(--tinte)}
[data-theme=dark] .ukb-unter{color:var(--tx-muted)}
@media (max-width:560px){
  .ukb-anfragen{padding:var(--sp-3);border-radius:var(--r-m,10px)}
  .ukb-anfragen-liste{grid-template-columns:1fr}
  .ukb-anfragen-fuss .btn-ghost{min-height:var(--tap,44px);width:100%;justify-content:center}
  .ukb-anfragen-kopf .ukb-unter{font-size:var(--fs-xs,12px)}
  .ukb-aktionen{margin-left:0}
  .ukb-link{min-height:var(--tap,44px)}
  .ukb-summe{gap:var(--sp-1) var(--sp-3);padding:var(--sp-3)}
  .ukb-bau{flex-direction:column;align-items:flex-start}
  .ukb-haus .btn-prim{min-height:var(--tap,44px);flex:1 1 100%}
  .ukb-wahl{min-width:var(--tap,44px);min-height:var(--tap,44px)}
  .ukb-wahl-box{width:24px;height:24px}
  .ukb-anfrage .ukb-name{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}
}
/* A6 · 23.12.2026 : die Buchhaltung klebte am Rand ihrer Karte (Telefon und Büro) */
.ukb-buchhaltung{padding:var(--sp-4)}
.ukb-buchhaltung>h3{margin-top:0}
.ukb-buchhaltung .table-scroll{margin-top:var(--sp-2)}
@media(max-width:620px){
  .shell .ukb-anfrage .ukb-kw{padding:2px 0}   /* « KW 53 » ragte aus seinem Feld */
  .uk-bereich .tbl.tbl-karten tbody td[data-label]>.datum-feld.cell{flex:1 1 auto;width:auto}   /* das Datum steht ganz da, mit dem Jahr */
  .uk-bereich .tbl.tbl-karten tbody td[data-label]:has(>.datum-feld)::before{flex:0 0 3rem;align-self:center}
  .uk-bereich .tbl.tbl-karten tbody td[data-label]:last-child{justify-content:space-between}
}
`;
