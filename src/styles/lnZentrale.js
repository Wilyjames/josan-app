// ============================================================
//  02.11.2026 · LN-Zentrale (LnZentrale.jsx) und PDF-Seiten (PdfSeiten.jsx,
//  DateiVorschau) — eigene Feuille, wie die Startseite : styles.js bleibt
//  zeilengenau (Invariante 21440). Aus der Fenster-Sitzung « Leistungsnachweis
//  documents et menus » übernommen ; Farben auf die Jetons der Maison gesetzt
//  (Digue Wortlaut 444 : keine Farbe in dur).
// ============================================================
export const LN_ZENTRALE_CSS = `
/* 02.11.2026 · LN-Zentrale (LnZentrale.jsx) — mise en page seulement : les
   couleurs sont celles des classes du module (kpi, ln-card, wchip, chip-pick). */
.lnz{display:flex;flex-direction:column;gap:12px;min-width:0}
.lnz-ordnung{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.lnz-ordnung>select,.lnz-ordnung>div:not(.wm-head),.lnz-ordnung>.inp{flex:1 1 220px;min-width:0;margin:0}
.lnz-menues{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px}
.lnz-menue-kopf{all:unset;cursor:pointer;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.lnz-menue-kopf:focus-visible{outline:2px solid var(--akzent);outline-offset:2px;border-radius:6px}
.lnz-teile{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.lnz-zahl{min-width:22px;height:22px;padding:0 6px;box-sizing:border-box;border-radius:999px;display:inline-grid;place-items:center;background:var(--flaeche-tief);font-size:var(--fs-xxs);font-weight:var(--fw-zahl);font-variant-numeric:tabular-nums}
.chip-pick.on .lnz-zahl{background:color-mix(in srgb,var(--flaeche) 22%,transparent)}
.lnz-pfad{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.lnz-pfad b{font-size:var(--fs-md)}
.lnz-dateien{display:flex;flex-direction:column;gap:2px}
@media(max-width:560px){.lnz .kpis{grid-template-columns:repeat(2,1fr)}}
.lnz-werkzeuge{border-top:1px dashed var(--line);padding-top:10px;display:flex;flex-direction:column;gap:8px}
.pdf-scroll{overflow:auto;background:var(--flaeche-tief);padding:8px;box-sizing:border-box}
.pdf-seiten{display:flex;flex-direction:column;align-items:center;gap:10px}
.pdf-seiten>img{display:block;width:100%;height:auto;background:var(--flaeche);border-radius:6px;box-shadow:var(--sh)}
.datei-vorschau-seiten{align-self:flex-start;width:100%;display:flex;flex-direction:column;align-items:center;gap:14px}
.datei-vorschau-seiten>img{display:block;width:100%;max-width:980px;height:auto;background:var(--flaeche);border-radius:6px;box-shadow:var(--sh)}
/* 03.11.2026 · LN (aus der Fenster-Sitzung LN, Farben auf Jetons) — die fünf Bereiche (LnBereiche.jsx) über dem Reiterband ;
   das Band zeigt nur die Reiter des gewählten Bereichs. Farben : ln-card. */
.ln-bereiche{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px;margin:4px 0 10px}
.ln-bereich{font:inherit;color:inherit;text-align:left;cursor:pointer;gap:4px;transition:box-shadow .15s,border-color .15s,transform .15s}
.ln-bereich:hover{box-shadow:var(--sh-2);transform:translateY(-1px)}
.ln-bereich:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.ln-bereich.an{box-shadow:var(--sh-2);background:var(--akzent-weich)}
.ln-bereich-kopf{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ln-bereich-kopf .ln-bereich-zahl{margin-left:auto}
.ln-bereich-unter{margin:0}
.ln-bereich-reiter{font-size:var(--fs-xxs);color:var(--tx-muted);letter-spacing:.02em}
.plan-toolbar[data-ln-gruppe="eingang"] .ln-reiter>button[data-gruppe]:not([data-gruppe="eingang"]),
.plan-toolbar[data-ln-gruppe="zuordnung"] .ln-reiter>button[data-gruppe]:not([data-gruppe="zuordnung"]),
.plan-toolbar[data-ln-gruppe="vorbereitung"] .ln-reiter>button[data-gruppe]:not([data-gruppe="vorbereitung"]),
.plan-toolbar[data-ln-gruppe="abrechnung"] .ln-reiter>button[data-gruppe]:not([data-gruppe="abrechnung"]),
.plan-toolbar[data-ln-gruppe="archiv"] .ln-reiter>button[data-gruppe]:not([data-gruppe="archiv"]){display:none}
@media(max-width:560px){.ln-bereiche{grid-template-columns:1fr 1fr}.ln-bereich-unter{display:none}}
.dv-knopf{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dv-txt{white-space:nowrap}
@media(max-width:640px){.datei-vorschau-h{flex-wrap:wrap;row-gap:8px}.datei-vorschau-h>b{order:1;flex:1 1 calc(100% - 60px)}.datei-vorschau-h>.m-x{order:2}.datei-vorschau-h>.grow{display:none}.datei-vorschau-h>.dv-knopf{order:3;flex:1 1 auto;min-width:max-content;justify-content:center;min-height:44px}}
`;
