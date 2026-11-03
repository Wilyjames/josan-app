// ============================================================
//  03.11.2026 · DISPO-TEAM — Präsenz, Direktnachrichten, Empfehlungen.
//  Inhaber : « extrêmement premium, raffiné, agréable ; le dark mode doit
//  être parfait ». Gleiche Sprache wie modulPremium.js (.zentrale, .mod-kopf) :
//  UNIQUEMENT des jetons (var(--…), color-mix) — aucun hex, aucun rgba, aucun
//  dégradé, aucun !important, l'échelle --fs-* ; aucune position fixe ou
//  collante, aucun z-index, aucun transform : la navigation bleue reste
//  au-dessus de tout. Le fenêtre réutilise le motif de la maison (.modal-bg /
//  .modal, Tastenblatt) ; ici seulement son habit.
// ============================================================
export const DISPO_TEAM_CSS = `
.dt-av{position:relative;display:inline-grid;place-items:center;flex:0 0 auto;width:36px;height:36px;border-radius:50%;box-sizing:border-box;font-weight:700;letter-spacing:.02em;color:var(--tinte);background:color-mix(in srgb,var(--akzent) 20%,var(--flaeche));border:1px solid color-mix(in srgb,var(--tinte) 10%,transparent);box-shadow:0 1px 0 color-mix(in srgb,var(--flaeche) 70%,transparent) inset}
.dt-av[data-ton="1"]{background:color-mix(in srgb,var(--st-ok) 20%,var(--flaeche))}
.dt-av[data-ton="2"]{background:color-mix(in srgb,var(--st-info) 20%,var(--flaeche))}
.dt-av[data-ton="3"]{background:color-mix(in srgb,var(--lila) 20%,var(--flaeche))}
.dt-av[data-ton="4"]{background:color-mix(in srgb,var(--tx-gold) 22%,var(--flaeche))}
.dt-av-i{font-size:var(--fs-xs);line-height:1}
.dt-av-s{width:26px;height:26px}.dt-av-s .dt-av-i{font-size:var(--fs-3xs)}
.dt-av-l{width:46px;height:46px}.dt-av-l .dt-av-i{font-size:var(--fs-md)}
.dt-punkt{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:var(--st-ok);border:2px solid var(--flaeche);box-sizing:border-box;animation:dtPuls 2.4s ease-out infinite}
.dt-av-s .dt-punkt{width:9px;height:9px}
@keyframes dtPuls{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--st-ok) 55%,transparent)}70%{box-shadow:0 0 0 6px color-mix(in srgb,var(--st-ok) 0%,transparent)}100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--st-ok) 0%,transparent)}}
@media (prefers-reduced-motion:reduce){.dt-punkt,.dt-live{animation:none}}
.dt-live{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--st-ok);margin-right:7px;vertical-align:middle;animation:dtPuls 2.4s ease-out infinite}
.dt-ueber{display:inline-flex;align-items:center;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--tx-gold)}
.dt-zahl{min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:999px;display:inline-grid;place-items:center;font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums;color:var(--akzent-tinte);background:var(--akzent)}
/* — Kopfleiste — */
.dt-kopf{position:relative;display:inline-flex;align-items:center;gap:4px;height:38px;padding:0 10px 0 6px;border-radius:999px;border:1px solid color-mix(in srgb,var(--tinte) 12%,transparent);background:var(--flaeche);color:var(--tinte);font:inherit;cursor:pointer;flex:0 0 auto;transition:border-color .15s,box-shadow .15s}
.dt-kopf:hover{border-color:color-mix(in srgb,var(--akzent) 45%,transparent);box-shadow:0 8px 20px -14px color-mix(in srgb,var(--tinte) 45%,transparent)}
.dt-kopf:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.dt-stapel{display:inline-flex;align-items:center;padding-left:6px}
.dt-stapel>.dt-av{margin-left:-6px;border:2px solid var(--flaeche)}
.dt-kopf-ic{display:inline-grid;place-items:center;width:26px;height:26px;font-size:var(--fs-lg);color:var(--akzent-tx)}
.dt-kopf-mehr{font-size:var(--fs-3xs);font-weight:700;color:var(--tx-muted);padding-left:2px}
.dt-kopf-zahl{min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:999px;display:inline-grid;place-items:center;font-size:var(--fs-3xs);font-weight:700;color:var(--flaeche);background:var(--st-gefahr);margin-left:2px}
/* — Leiste der Kommunikation-Zentrale — */
.dt-leiste{display:flex;flex-direction:column;gap:12px;margin:-4px 0 18px;padding:14px 18px 16px;border-radius:18px;border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);background:var(--flaeche);box-shadow:0 14px 34px -30px color-mix(in srgb,var(--tinte) 50%,transparent)}
.dt-leiste-kopf{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.dt-leiste-t{font-size:var(--fs-md);font-weight:650;letter-spacing:-.01em;color:var(--tinte)}
.dt-leiste-alle{margin-left:auto;font:inherit;font-size:var(--fs-sm);font-weight:600;color:var(--akzent-tx);background:transparent;border:1px solid color-mix(in srgb,var(--akzent) 35%,transparent);border-radius:999px;padding:7px 14px;cursor:pointer;transition:background .15s}
.dt-leiste-alle:hover{background:color-mix(in srgb,var(--akzent) 10%,transparent)}
.dt-leiste-reihe{display:flex;gap:10px;overflow-x:auto;padding-bottom:2px;scrollbar-width:thin}
.dt-karte{display:flex;align-items:center;gap:10px;flex:0 0 auto;min-width:0;max-width:260px;font:inherit;color:inherit;text-align:left;cursor:pointer;padding:8px 12px 8px 8px;border-radius:14px;border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);background:color-mix(in srgb,var(--st-ok) 5%,var(--flaeche));transition:border-color .15s,box-shadow .15s}
.dt-karte:hover{border-color:color-mix(in srgb,var(--akzent) 40%,transparent);box-shadow:0 10px 22px -18px color-mix(in srgb,var(--tinte) 40%,transparent)}
.dt-karte:focus-visible,.dt-zeile:focus-visible,.dt-leiste-alle:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.dt-karte.dt-aus{background:var(--flaeche);opacity:.62}
.dt-karte.dt-aus:hover{opacity:.9}
.dt-leiste-leer{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-muted)}
.dt-karte-text{display:flex;flex-direction:column;min-width:0}
.dt-aus .dt-av{background:var(--flaeche-tief);color:var(--tx-muted)}
/* — Fenster — */
.modal-bg .modal.dt-panel{max-width:980px;width:100%;height:min(720px,92vh);display:flex;flex-direction:column;overflow:hidden;background:var(--flaeche);color:var(--tinte);border:1px solid color-mix(in srgb,var(--tinte) 10%,transparent)}
.modal-bg .modal.dt-panel>.modal-h.dt-panel-h{display:flex;align-items:center;gap:12px;padding:16px 18px 14px 22px;background:color-mix(in srgb,var(--akzent) 7%,var(--flaeche));color:var(--tinte);border-bottom:1px solid var(--linie);overflow:visible}
.dt-panel-h .m-x{color:var(--tx-muted)}
.dt-panel-ic{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:12px;font-size:var(--fs-xl);color:var(--akzent-tx);background:color-mix(in srgb,var(--akzent) 14%,var(--flaeche));border:1px solid color-mix(in srgb,var(--akzent) 25%,transparent)}
.dt-panel-titel{display:flex;flex-direction:column;gap:2px;min-width:0}
.dt-panel-titel b{font-size:var(--fs-xl);font-weight:700;letter-spacing:-.018em;color:var(--tinte)}
.dt-panel-zahl{margin-left:auto;display:inline-flex;align-items:center;font-size:var(--fs-xs);font-weight:600;color:var(--st-ok);background:var(--st-ok-fl);border-radius:999px;padding:5px 11px}
.dt-panel-b{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:300px minmax(0,1fr)}
.dt-seite{min-height:0;overflow-y:auto;border-right:1px solid var(--linie);background:var(--flaeche-tief);padding:12px 10px}
.dt-liste{display:flex;flex-direction:column;gap:3px}
.dt-gruppe-t{display:flex;align-items:center;font-size:var(--fs-3xs);font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--tx-muted);padding:8px 10px 6px}
.dt-gruppe-aus{margin-top:10px}
.dt-leer{margin:2px 10px 8px;font-size:var(--fs-xs);color:var(--tx-muted);line-height:1.45}
.dt-zeile{display:flex;align-items:center;gap:11px;width:100%;font:inherit;color:inherit;text-align:left;cursor:pointer;padding:9px 10px;border-radius:12px;border:1px solid transparent;background:transparent;transition:background .15s,border-color .15s}
.dt-zeile:hover{background:var(--flaeche)}
.dt-zeile.an{background:var(--flaeche);border-color:color-mix(in srgb,var(--akzent) 40%,transparent);box-shadow:0 8px 20px -16px color-mix(in srgb,var(--tinte) 40%,transparent)}
.dt-zeile.dt-aus{opacity:.6}
.dt-zeile.dt-aus:hover,.dt-zeile.dt-aus.an{opacity:1}
.dt-zeile-text{display:flex;flex-direction:column;min-width:0;flex:1 1 auto}
.dt-zeile-name{font-size:var(--fs-sm);font-weight:650;color:var(--tinte);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dt-zeile-profil{font-size:var(--fs-xxs);color:var(--tx-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dt-zeile-rechts{display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex:0 0 auto}
.dt-zeile-zeit{font-size:var(--fs-3xs);color:var(--tx-muted);white-space:nowrap}
.dt-wahl-leer,.dt-faden-leer{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:var(--tx-muted);padding:30px}
.dt-wahl-leer span,.dt-faden-leer span{font-size:var(--fs-4xl);color:color-mix(in srgb,var(--akzent) 60%,var(--tx-muted))}
.dt-wahl-leer p,.dt-faden-leer p{margin:0;max-width:340px;font-size:var(--fs-sm);line-height:1.55}
/* — Gespräch — */
.dt-gespraech{display:flex;flex-direction:column;min-height:0;min-width:0}
.dt-g-kopf{display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:1px solid var(--linie)}
.dt-zurueck{display:none;font:inherit;font-size:var(--fs-2xl);line-height:1;color:var(--akzent-tx);background:transparent;border:none;cursor:pointer;min-width:36px;min-height:40px}
.dt-g-wer{display:flex;flex-direction:column;gap:2px;min-width:0}
.dt-g-name{font-size:var(--fs-lg);font-weight:700;letter-spacing:-.012em;color:var(--tinte)}
.dt-g-status{font-size:var(--fs-xs);color:var(--tx-muted)}
.dt-an-text{color:var(--st-ok);font-weight:600}
.dt-faden{flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:12px;padding:18px 20px;background:color-mix(in srgb,var(--flaeche-tief) 55%,var(--flaeche))}
.dt-msg{display:flex;flex-direction:column;align-items:flex-start;max-width:78%}
.dt-msg.dt-mein{align-self:flex-end;align-items:flex-end}
.dt-blase{display:flex;flex-direction:column;gap:8px;padding:10px 14px;border-radius:16px 16px 16px 5px;background:var(--flaeche);border:1px solid color-mix(in srgb,var(--tinte) 8%,transparent);box-shadow:0 6px 16px -14px color-mix(in srgb,var(--tinte) 50%,transparent);color:var(--tinte)}
.dt-mein .dt-blase{border-radius:16px 16px 5px 16px;background:color-mix(in srgb,var(--akzent) 14%,var(--flaeche));border-color:color-mix(in srgb,var(--akzent) 30%,transparent)}
.dt-text{white-space:pre-wrap;word-break:break-word;font-size:var(--fs-md);line-height:1.5;color:var(--tinte)}
.dt-meta{display:flex;gap:8px;align-items:center;margin-top:4px;padding:0 4px;font-size:var(--fs-3xs);color:var(--tx-muted)}
.dt-quittung{font-weight:600}
.dt-quittung.ok{color:var(--akzent-tx)}
.dt-blase.dt-empf{border-left:3px solid var(--tx-gold);background:color-mix(in srgb,var(--tx-gold) 7%,var(--flaeche))}
.dt-mein .dt-blase.dt-empf{background:color-mix(in srgb,var(--tx-gold) 10%,var(--flaeche));border-color:color-mix(in srgb,var(--tx-gold) 35%,transparent);border-left-color:var(--tx-gold)}
.dt-empf-kopf{display:flex;flex-direction:column;gap:3px}
.dt-empf-marke{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--tx-gold)}
.dt-empf-t{font-size:var(--fs-md);font-weight:700;letter-spacing:-.01em;color:var(--tinte)}
.dt-bezug{align-self:flex-start;font:inherit;font-size:var(--fs-xs);font-weight:600;color:var(--akzent-tx);background:color-mix(in srgb,var(--akzent) 9%,transparent);border:1px solid color-mix(in srgb,var(--akzent) 25%,transparent);border-radius:999px;padding:4px 11px;cursor:pointer}
.dt-bezug:hover{background:color-mix(in srgb,var(--akzent) 16%,transparent)}
.dt-aufgabe{align-self:flex-start;font:inherit;font-size:var(--fs-xs);font-weight:650;color:var(--akzent-tinte);background:var(--akzent);border:1px solid var(--akzent);border-radius:999px;padding:6px 13px;cursor:pointer;transition:opacity .15s}
.dt-aufgabe:hover:not(:disabled){opacity:.9}
.dt-aufgabe:disabled{opacity:.5;cursor:default}
.dt-aufgabe-ok{font-size:var(--fs-xs);font-weight:600;color:var(--st-ok)}
.dt-anhang .chat-anhang{border-radius:12px;overflow:hidden}
.dt-anhang img{max-width:240px;max-height:200px;display:block;border-radius:10px}
/* — Verfassen — */
.dt-composer{display:flex;flex-direction:column;gap:8px;padding:12px 16px 14px;border-top:1px solid var(--linie);background:var(--flaeche)}
.dt-arten{display:inline-flex;align-self:flex-start;gap:2px;padding:3px;border-radius:999px;background:var(--flaeche-tief);border:1px solid var(--linie)}
.dt-art{font:inherit;font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted);background:transparent;border:none;border-radius:999px;padding:6px 14px;cursor:pointer;transition:background .15s,color .15s}
.dt-art.an{background:color-mix(in srgb,var(--akzent) 18%,var(--flaeche));color:var(--tinte);box-shadow:0 2px 8px -4px color-mix(in srgb,var(--tinte) 40%,transparent)}
.dt-titel{margin:0}
.dt-bezug-wahl{display:flex;align-items:center;gap:7px;font-size:var(--fs-xs);color:var(--tx-body)}
.dt-bezug-wahl b{color:var(--tinte);font-weight:650}
.dt-datei-chip{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font-size:var(--fs-xs);color:var(--tinte);background:var(--flaeche-tief);border:1px solid var(--linie);border-radius:999px;padding:4px 6px 4px 11px;max-width:100%}
.dt-datei-weg{font:inherit;font-size:var(--fs-md);line-height:1;color:var(--tx-muted);background:transparent;border:none;cursor:pointer;min-width:24px;min-height:24px;border-radius:50%}
.dt-datei-weg:hover{color:var(--st-gefahr)}
.dt-datei-feld{display:none}
.dt-eingabe{display:flex;align-items:flex-end;gap:8px;padding:6px;border-radius:16px;border:1px solid color-mix(in srgb,var(--tinte) 14%,transparent);background:var(--flaeche-tief);transition:border-color .15s,box-shadow .15s}
.dt-eingabe:focus-within{border-color:color-mix(in srgb,var(--akzent) 55%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--akzent) 15%,transparent)}
.dt-klammer{flex:0 0 auto;width:38px;height:38px;border-radius:12px;border:none;background:transparent;font-size:var(--fs-lg);cursor:pointer;color:var(--tx-muted)}
.dt-klammer:hover{background:var(--flaeche)}
.dt-ta{flex:1 1 auto;min-width:0;resize:none;border:none;outline:none;background:transparent;color:var(--tinte);font:inherit;font-size:var(--fs-md);line-height:1.45;padding:8px 4px;max-height:140px}
.dt-ta::placeholder{color:var(--tx-muted)}
.dt-senden{flex:0 0 auto;font:inherit;font-size:var(--fs-sm);font-weight:650;color:var(--akzent-tinte);background:var(--akzent);border:1px solid var(--akzent);border-radius:12px;padding:0 18px;height:38px;cursor:pointer;transition:opacity .15s}
.dt-senden:hover:not(:disabled){opacity:.9}
.dt-senden:disabled{opacity:.55;cursor:default}
.dt-senden:focus-visible,.dt-klammer:focus-visible,.dt-art:focus-visible,.dt-aufgabe:focus-visible,.dt-bezug:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
@media (max-width:760px){
  .modal-bg .modal.dt-panel{height:94vh;border-radius:20px}
  .dt-panel-b{grid-template-columns:minmax(0,1fr)}
  .dt-seite{border-right:none}
  .dt-mit-faden .dt-seite{display:none}
  .dt-panel:not(.dt-mit-faden) .dt-wahl-leer{display:none}
  .dt-zurueck{display:inline-block}
  .dt-msg{max-width:90%}
  .dt-panel-zahl{display:none}
}
@media (max-width:420px){
  .dt-kopf{height:36px;padding:0 6px 0 4px;gap:2px}
  .dt-stapel>.dt-av:not(:first-child),.dt-kopf-mehr{display:none}
}
[data-theme=dark] .dt-kopf{background:var(--flaeche-hoch);border-color:var(--linie)}
[data-theme=dark] .dt-stapel>.dt-av,[data-theme=dark] .dt-punkt{border-color:var(--flaeche-hoch)}
[data-theme=dark] .dt-leiste,[data-theme=dark] .dt-karte.dt-aus{background:var(--flaeche);border-color:var(--linie)}
[data-theme=dark] .dt-karte{background:color-mix(in srgb,var(--st-ok) 8%,var(--flaeche));border-color:var(--linie)}
[data-theme=dark] .modal-bg .modal.dt-panel{background:var(--flaeche);border-color:var(--linie);box-shadow:0 30px 80px -20px color-mix(in srgb,var(--grund) 80%,transparent)}
[data-theme=dark] .modal-bg .modal.dt-panel>.modal-h.dt-panel-h{background:var(--flaeche-hoch);color:var(--tinte)}
[data-theme=dark] .dt-faden{background:var(--flaeche-tief)}
[data-theme=dark] .dt-blase{background:var(--flaeche-hoch);border-color:var(--linie)}
[data-theme=dark] .dt-mein .dt-blase{background:color-mix(in srgb,var(--akzent) 22%,var(--flaeche-hoch));border-color:color-mix(in srgb,var(--akzent) 40%,transparent)}
[data-theme=dark] .dt-blase.dt-empf{background:color-mix(in srgb,var(--tx-gold) 12%,var(--flaeche-hoch))}
[data-theme=dark] .dt-eingabe,[data-theme=dark] .dt-arten{background:var(--flaeche-tief);border-color:var(--linie)}
[data-theme=dark] .dt-art.an{background:color-mix(in srgb,var(--akzent) 26%,var(--flaeche-hoch))}
[data-theme=dark] .dt-seite{background:var(--flaeche-tief)}
[data-theme=dark] .dt-zeile:hover,[data-theme=dark] .dt-zeile.an{background:var(--flaeche-hoch)}
`;
