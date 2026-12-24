// ============================================================
//  r3638 · K1-BAU-MATUX (Hotfix, Inhaber 01.11.2026) — DIE KARTE DES RADARS,
//  FEINER UND RUHIGER ; DIE ERFAHRUNG EINZEILIG ; DIE PLAN-LISTE.
//
//  Markup : modules/material/components/MaterialVorschlaege.jsx (`mv-ruhig`,
//  `mv-plan*`) und modules/erfahrung/components/ErfahrungAbschnitt.jsx
//  (`erf-kompakt`, `erf-k-*`, nur wenn die Karte `kompakt` ist — LN und
//  Unterkunft bleiben, wie sie sind).
//  Premium Bordeaux/Gold wie die Startseite : Bordeaux als feiner Rand der
//  dringenden Karte (color-mix aus --st-gefahr und --tinte), Gold als Faden
//  und Zeichen (--akzent, --akzent-tx, --akzent-weich).
//  NUR JETONS (var(--…), color-mix daraus) : kein Hex, kein rgba, kein
//  !important, kein neuer Verlauf (Plafonds wortlaut-444 und DESIGN-PREMIUM).
//  Textfarben : --tinte, --akzent-tx, --tx-muted, --tx-body — Kontrast ≥ 4,5
//  auf Fläche, Elfenbein und Goldgrund (Bank r3638-matux-p4 ⑤).
//  Tippflächen : var(--tap) = 44 px.
//  Eigene Datei nach dem Muster von styles/ma-start.js ; qualitaet.js hängt sie an.
// ============================================================

export const MATERIAL_UX_CSS = `
/* ---- r3638 · Material-UX (K1-BAU-MATUX) ---- */
.mat-verf .kf-liste .kf-item.mv-ruhig,.kf-item.mv-ruhig{gap:var(--sp-3);padding:var(--sp-4);border:var(--bd-soft);border-left:3px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1)}
.mat-verf .kf-liste .kf-item.mv-ruhig.rot,.kf-item.mv-ruhig.rot{border-left-color:color-mix(in srgb,var(--st-gefahr) 72%,var(--tinte))}
.kf-item.mv-ruhig .kf-item-h{gap:var(--sp-2);align-items:baseline}
.kf-item.mv-ruhig .kf-item-t{font-size:var(--t-kopf);font-weight:var(--fw-stark);color:var(--tinte);line-height:var(--lh-eng);overflow-wrap:break-word}
.kf-item.mv-ruhig .kf-item-h .kf-chip{background:var(--akzent-weich);color:var(--akzent-tx);border:0;font-weight:var(--fw-text)}
.kf-item.mv-ruhig.rot .kf-item-h .kf-chip{background:color-mix(in srgb,var(--st-gefahr) 10%,var(--flaeche));color:var(--tinte)}
.kf-item.mv-ruhig .mv-fakten{gap:var(--sp-2) var(--sp-4);padding:var(--sp-3) 0 0;border-top:var(--bd-soft)}
.kf-item.mv-ruhig .mv-fakt dt{color:var(--tx-muted);letter-spacing:.4px}
.kf-item.mv-ruhig .mv-detail{color:var(--tx-body);line-height:var(--lh-text)}
.mv-ruhig .mat-vorschlag-actions{gap:var(--sp-2);padding-top:var(--sp-3);border-top:var(--bd-soft)}
.mv-ruhig .mat-vorschlag-actions button{min-height:var(--tap)}

/* Der Sprung einer Kachel landet unter der Kopfzeile, nicht dahinter */
.mat-verf [data-anker="material-rueckgaben-offen"],.mat-verf [data-anker="material-je-baustelle"]{scroll-margin-top:calc(var(--tap) * 2)}
@media(max-width:700px){.mat-verf [data-anker="material-rueckgaben-offen"],.mat-verf [data-anker="material-je-baustelle"]{scroll-margin-top:calc(var(--tap) * 3)}}

/* Die Plan-Liste der Baustelle */
.mv-plan{display:flex;flex-direction:column;gap:var(--sp-2);padding:var(--sp-3);border-radius:var(--r-s);background:color-mix(in srgb,var(--akzent-weich) 45%,var(--flaeche));min-width:0}
.mv-plan-t{display:flex;align-items:center;gap:var(--sp-2);font-size:var(--t-klein);font-weight:var(--fw-stark);color:var(--akzent-tx);text-transform:uppercase;letter-spacing:.5px}
.mv-plan-liste{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px;min-width:0}
.mv-plan-z{display:grid;grid-template-columns:minmax(0,1fr) 7em 6.5em 10em;gap:var(--sp-1) var(--sp-3);align-items:baseline;padding:var(--sp-1) 0;border-bottom:1px solid color-mix(in srgb,var(--akzent) 18%,transparent);font-size:var(--t-text);color:var(--tinte);font-variant-numeric:tabular-nums}
.mv-plan-z:last-child{border-bottom:0}
.mv-plan-z.hier{font-weight:var(--fw-stark)}
.mv-plan-z.hier .mv-plan-name::before{content:"";display:inline-block;width:6px;height:6px;margin-right:var(--sp-1);border-radius:var(--r-voll);background:var(--akzent);vertical-align:middle}
.mv-plan-kopf{font-size:var(--t-mikro);color:var(--tx-muted);text-transform:uppercase;letter-spacing:.4px}
.mv-plan-name{min-width:0;overflow-wrap:break-word}
.mv-plan-menge{white-space:nowrap}
.mv-plan-z>span:not(:first-child){text-align:right}
.mv-plan-regel{color:var(--tx-muted)}
.mv-plan-aus{color:var(--akzent-tx);font-weight:var(--fw-stark)}
.mv-plan-leer{font-size:var(--t-klein);color:var(--tx-muted)}
@media(max-width:560px){
 .mv-plan-z{grid-template-columns:repeat(3,minmax(0,1fr))}
 .mv-plan-z>span:not(:first-child){text-align:left}
 .mv-plan-name{grid-column:1/-1}
 .mv-plan-kopf{display:none}
}

/* Die Erfahrung, einzeilig (nur kompakt) */
.kp.erf-kompakt{margin:0;padding:0;border:0;background:transparent;box-shadow:none}
.erf-kompakt .erf-k-zeile{display:flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);padding:0 var(--sp-3);border:1px dashed color-mix(in srgb,var(--akzent) 45%,transparent);border-radius:var(--r-s);font-size:var(--t-klein);color:var(--tx-muted);cursor:default;list-style:none}
.erf-kompakt summary.erf-k-zeile{cursor:pointer}
.erf-kompakt summary.erf-k-zeile::-webkit-details-marker{display:none}
.erf-kompakt summary.erf-k-zeile:hover{border-color:var(--akzent);background:color-mix(in srgb,var(--akzent-weich) 50%,transparent)}
.erf-kompakt summary.erf-k-zeile:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.erf-k-auf{display:block}
.erf-k-titel{font-weight:var(--fw-stark);color:var(--tinte)}
.erf-k-leise{flex:1 1 auto;min-width:0;color:var(--tx-muted);overflow-wrap:break-word}
.erf-k-plus{margin-left:auto;font-weight:var(--fw-stark);color:var(--akzent-tx);white-space:nowrap}
.erf-kompakt details[open]>summary.erf-k-zeile{border-style:solid;border-color:var(--akzent);margin-bottom:var(--sp-2)}
.erf-kompakt .erf-k-form{margin:0;padding:var(--sp-3);border:var(--bd-soft);border-radius:var(--r-s);background:var(--flaeche)}
.erf-kompakt .erf-k-form .btn-prim{min-height:var(--tap)}
/* A6 · 23.12.2026, Telefon : eine Zelle ohne Angabe nimmt keine Zeile ; die zwei Knöpfe unten im Blatt stehen auf einer Linie */
@media(max-width:620px){
.tbl-karten .tbl td:empty{display:none}
.shell .table-scroll.tbl-karten .tbl td{background:none}
.shell.shell .table-scroll.tbl-karten .tbl td.b.b:first-child{width:auto;max-width:none;background:none}
/* dichte Karte : der Name oben, darunter drei Angaben je Zeile, das Wort über der Zahl */
.shell .tbl-karten.tk-dicht .tbl tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2) var(--sp-3)}
.shell .tbl-karten.tk-dicht .tbl td{flex-direction:column;gap:0;padding:0;border:0;min-width:0}
.shell .tbl-karten.tk-dicht .tbl td:before{flex:0 0 auto;max-width:none;padding:0}
.shell .tbl-karten.tk-dicht .tbl td:is(.b:first-child,[colspan],.no-print){grid-column:1/-1}
.shell .tbl-karten.tk-dicht .tbl td.b:first-child{flex-direction:row;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2)}
.shell .tbl-karten.tk-dicht .tbl td:is(.b:first-child,.no-print):before{content:none}
.shell .tbl-karten.tk-dicht .tbl td.no-print{flex-direction:row;justify-content:flex-end;gap:var(--sp-4)}
}
/* Z4 · 24.12.2026, Telefon, « Planung & Ausgabe » : eine geplante Position war eine Karte von 590 px, die Woche 2 800 px länger als vorher.
   Jetzt drei Zeilen : Material und ×, Tag und Status, Menge (Box) und Standort. Jede Angabe bleibt zu sehen und zu ändern. */
@media(max-width:620px){
.shell .tbl-karten .tbl tr:has([data-anker="mat.position-status"]){display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:var(--sp-2);align-items:start}
.shell .tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td{grid-column:span 4;order:5;flex-direction:column;align-items:stretch;gap:0;padding:0;border:0;min-width:0}
.shell .tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td:before{flex:0 0 auto;max-width:none;padding:0}
.shell .content .table-scroll.tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td>:is(.gf,.inp),.shell .content .table-scroll.tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td>.gf>.inp{width:100%;max-width:100%;min-width:0}
.shell .tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td:nth-child(2){grid-column:span 5;order:1}
.shell .tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td:nth-child(7){grid-column:span 1;order:2;align-self:end}
.shell .tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td:nth-child(1){grid-column:span 2;order:3}
.shell .tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td:nth-child(5){order:4}
.shell .tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td:is(:nth-child(3),:nth-child(4)){grid-column:span 2}
.shell .tbl-karten .tbl tr:has([data-anker="mat.position-status"])>td:nth-child(4):not(:empty)~td:nth-child(6){grid-column:1/-1}
}
.modal-b .kf-lt-akt>.btn-prim{margin-top:0}
/* ---- fin r3638 · Material-UX ---- */
`;
