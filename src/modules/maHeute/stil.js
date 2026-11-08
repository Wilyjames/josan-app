// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA (claude/ma-cablage) — LA FEUILLE DU CÂBLAGE MA.
//
//  Les écrans câblés d'après la maquette (ma-mitarbeiter-app.html, v15–v22) :
//  héros Tank, liste à faire de Heute, semaine Mo–So, « Neu in Team »,
//  lignes compactes, Fahrgemeinschaft de la Schicht, en-tête.
//  Portée : `.maapp` seulement. Aucune couleur en dur : les jetons de la
//  maison (--akzent, --st-*, --flaeche, --linie, --tinte, --tx-muted), donc
//  le thème clair et le thème sombre suivent.
//  Responsive : grilles en `minmax(0,1fr)`, textes qui passent à la ligne,
//  rien de plus large que l'écran de 320 px ; au-delà de 720 px, les
//  compteurs et la semaine respirent.
//  Posée une fois dans <head> par `stilEinsetzen` (appelée par chaque
//  composant) : ni styles.js ni qualitaet.js ne sont touchés.
// ============================================================

export const MA_CABLAGE_CSS = `
.maapp .mc-held{background:var(--flaeche-hoch,var(--flaeche));border:1px solid var(--linie);border-radius:16px;padding:14px;margin:0 0 12px;min-width:0}
.maapp .mc-held .mc-k{font-size:var(--mx-fs-12);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted);display:flex;align-items:center;gap:6px}
.maapp .mc-held h2{margin:4px 0 2px;font-size:var(--mx-fs-20);line-height:1.2;color:var(--tinte)}
.maapp .mc-held .mc-site{font-weight:600;color:var(--tinte);overflow-wrap:anywhere}
.maapp .mc-held .mc-meta{display:flex;flex-direction:column;gap:4px;margin:8px 0;color:var(--tx-body);font-size:var(--mx-fs-14);min-width:0}
.maapp .mc-held .mc-meta>*{overflow-wrap:anywhere}
.maapp .mc-held .mc-hp{color:var(--tx-body);margin:6px 0 10px;font-size:var(--mx-fs-14)}
/* « n mit Frist heute » : le texte du héros, comme heute-frei.png (pas de gras d'un <b> nu). */
.maapp .mc-held .mc-frist{font-weight:inherit;color:inherit}
.maapp .mc-bar{height:6px;border-radius:3px;background:var(--linie);overflow:hidden;margin:6px 0 10px}
.maapp .mc-bar>i{display:block;height:100%;background:var(--akzent)}
.maapp .mc-acts{display:flex;flex-wrap:wrap;gap:8px;min-width:0}
.maapp .mc-acts>*{flex:1 1 auto;min-width:0}
.maapp .mc-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;font-weight:600;cursor:pointer;text-decoration:none;white-space:normal;text-align:center}
.maapp .mc-btn.gold{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tx,var(--tinte))}
.maapp .mc-btn.here{background:var(--st-ok-fl);border-color:var(--st-ok);color:var(--st-ok)}
.maapp .mc-btn:disabled{opacity:.55;cursor:not-allowed}
.maapp .mc-stat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
.maapp .mc-stat>button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;min-height:56px;padding:8px 10px;border-radius:12px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer}
.maapp .mc-stat>button b{font-size:var(--mx-fs-18);overflow-wrap:anywhere}
.maapp .mc-stat>button small{color:var(--tx-muted);font-size:var(--mx-fs-12);line-height:1.2}
.maapp .mc-stat>button.warn{border-color:var(--st-warn);background:var(--st-warn-fl)}
.maapp .mc-stat b.neg{color:var(--st-gefahr)}
.maapp .mc-karte{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;padding:12px 14px;margin:0 0 12px;min-width:0}
.maapp .mc-karte.warn{border-color:var(--st-warn)}
.maapp .mc-sec{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.maapp .mc-sec h3{margin:0;font-size:var(--mx-fs-16);color:var(--tinte);flex:1 1 auto;min-width:0}
.maapp .mc-sec small{color:var(--tx-muted)}
.maapp .mc-sec .mc-r{background:none;border:0;color:var(--akzent-tx,var(--tinte));font:inherit;font-weight:600;cursor:pointer;min-height:36px;text-decoration:underline}
.maapp .mc-lead{color:var(--tx-body);font-size:var(--mx-fs-14);margin:0 0 8px}
.maapp .mc-zeile{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 0;border:0;border-top:1px solid var(--linie-weich,var(--linie));background:none;color:var(--tinte);font:inherit;text-align:left;cursor:pointer;min-width:0}
.maapp .mc-zeile:first-of-type{border-top:0}
.maapp .mc-zeile .mc-tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}
.maapp .mc-zeile .mc-tx b{overflow-wrap:anywhere}
.maapp .mc-zeile .mc-tx small{color:var(--tx-muted);overflow-wrap:anywhere}
.maapp .mc-zeile .mc-ic{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--flaeche-tief,var(--linie));font-size:var(--mx-fs-17)}
.maapp .mc-zeile .mc-ic.u{background:var(--st-gefahr-fl)}
.maapp .mc-zeile .mc-ic.o{background:var(--st-warn-fl)}
.maapp .mc-zeile .mc-ic.i{background:var(--st-info-fl)}
.maapp .mc-due{flex:none;font-size:var(--mx-fs-12);color:var(--tx-muted);text-align:right;max-width:38%}
.maapp .mc-due.u{color:var(--st-gefahr);font-weight:600}
.maapp .mc-chip{display:inline-block;font-size:var(--mx-fs-12);padding:1px 8px;border-radius:999px;background:var(--st-warn-fl);color:var(--tinte);width:max-content;max-width:100%}
.maapp .mc-chip.r{background:var(--st-gefahr-fl)}
.maapp .mc-cnt{flex:none;font-size:var(--mx-fs-12);font-weight:700;padding:2px 8px;border-radius:999px;background:var(--flaeche-tief,var(--linie));color:var(--tinte)}
.maapp .mc-cnt.u{background:var(--st-gefahr);color:var(--flaeche)}
.maapp .mc-grp{font-size:var(--mx-fs-12);font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--tx-muted);margin:10px 0 2px}
.maapp .mc-grp.u{color:var(--st-gefahr)}
.maapp .mc-ring{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--akzent) calc(var(--p,0)*1%),var(--linie) 0)}
.maapp .mc-ring b{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--flaeche);font-size:var(--mx-fs-11);color:var(--tinte)}
.maapp .mc-ok{display:flex;gap:10px;align-items:center;padding:8px 0;color:var(--st-ok)}
.maapp .mc-mini{flex:none;min-height:36px;padding:4px 12px;border-radius:10px;border:1px solid var(--akzent);background:var(--akzent);color:var(--akzent-tx,var(--tinte));font:inherit;font-weight:600;cursor:pointer}
.maapp .mc-woche{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.maapp .mc-tag{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0;min-height:60px;padding:6px 2px;border-radius:10px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--mx-fs-11);cursor:pointer}
.maapp .mc-tag b{font-size:var(--mx-fs-15)}
.maapp .mc-tag i{font-style:normal;font-size:var(--mx-fs-3xs);color:var(--tx-muted);max-width:100%;overflow:hidden;text-overflow:clip;white-space:nowrap}
.maapp .mc-tag.heute{border-color:var(--akzent);background:var(--akzent-weich,var(--flaeche))}
.maapp .mc-tag.frei{opacity:.7}
.maapp .mc-msg{display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--linie-weich,var(--linie));min-width:0}
.maapp .mc-msg:first-of-type{border-top:0}
.maapp .mc-msg .mc-av{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--shell,var(--tinte));color:var(--flaeche);font-size:var(--mx-fs-12);font-weight:700}
.maapp .mc-msg .mc-tx{flex:1 1 auto;min-width:0}
.maapp .mc-msg .mc-tx p{margin:2px 0 0;color:var(--tx-body);overflow-wrap:anywhere}
.maapp .mc-msg .mc-tx span{color:var(--tx-muted);font-size:var(--mx-fs-12);margin-left:6px}
.maapp .mc-fg{border-top:1px dashed var(--linie);margin-top:8px;padding-top:8px}
.maapp .mc-fg .mc-acts>*{flex:1 1 140px}
.maapp .mc-kw{font-size:var(--mx-fs-12);color:var(--tx-muted)}
.maapp .mc-ns{font-size:var(--mx-fs-12);color:var(--tx-muted);display:inline-flex;align-items:center;gap:4px}
.maapp .mc-frise{list-style:none;margin:8px 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;font-size:var(--mx-fs-11);color:var(--tx-muted)}
.maapp .mc-frise.nein{grid-template-columns:repeat(2,minmax(0,1fr))}
.maapp .mc-frise li{display:flex;flex-direction:column;gap:4px;min-width:0;overflow-wrap:anywhere;line-height:1.2}
.maapp .mc-frise li i{display:block;height:4px;border-radius:2px;background:var(--linie)}
.maapp .mc-frise li.on{color:var(--tinte);font-weight:600}
.maapp .mc-frise li.on i{background:var(--akzent)}
.maapp .mc-frise.nein li.on i{background:var(--st-gefahr)}
.maapp .mc-sheet-grund{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;background:color-mix(in srgb,var(--tinte) 45%,transparent)}
.maapp .mc-sheet{width:100%;max-width:640px;max-height:85vh;overflow:auto;background:var(--flaeche);border-radius:18px 18px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
.maapp .mc-pl{list-style:none;margin:0;padding:0}
.maapp .mc-pl li{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:10px 0;border-top:1px solid var(--linie-weich,var(--linie));overflow-wrap:anywhere}
.maapp .mc-pl li:first-child{border-top:0}
.maapp .mc-pl li small{color:var(--tx-muted)}
.maapp .mc-pl li .mc-btn,.maapp .mc-pl li .mc-mini{margin-left:auto}
.maapp .mc-dl{margin:0}
.maapp .mc-dl>div{display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr);gap:8px;padding:8px 0;border-top:1px solid var(--linie-weich,var(--linie))}
.maapp .mc-dl>div:first-child{border-top:0}
.maapp .mc-dl dt{color:var(--tx-muted)}
.maapp .mc-dl dd{margin:0;overflow-wrap:anywhere;color:var(--tinte)}
@media (min-width:721px){
.maapp .mc-sheet-grund{align-items:center}
.maapp .mc-sheet{border-radius:18px}
}
@media (min-width:721px){
.maapp .mc-stat>button{min-height:64px;padding:10px 14px}
.maapp .mc-tag{min-height:68px;font-size:var(--mx-fs-12)}
.maapp .mc-tag i{font-size:var(--mx-fs-11)}
}
@media (max-width:360px){
.maapp .mc-held{padding:12px}
.maapp .mc-stat{gap:6px}
.maapp .mc-stat>button{padding:6px 8px}
.maapp .mc-stat>button b{font-size:var(--mx-fs-16)}
.maapp .mc-due{max-width:32%}
}
`;

export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById("ma-cablage-stil")) return false;
  const st = doc.createElement("style");
  st.id = "ma-cablage-stil";
  st.textContent = MA_CABLAGE_CSS;
  doc.head.appendChild(st);
  return true;
}
