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
.maapp .mc-held{background:var(--flaeche-hoch,var(--flaeche));border:1px solid var(--linie);border-radius:var(--sp-4);padding:calc(var(--sp-3) + var(--sp-1) / 2);margin:0 0 var(--sp-3);min-width:0}
.maapp .mc-held .mc-k{font-size:var(--mx-fs-12);letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted);display:flex;align-items:center;gap:calc(var(--sp-1) * 1.5)}
.maapp .mc-held h2{margin:var(--sp-1) 0 calc(var(--sp-1) / 2);font-size:var(--mx-fs-20);line-height:1.2;color:var(--tinte)}
.maapp .mc-held .mc-site{font-weight:600;color:var(--tinte);overflow-wrap:anywhere}
.maapp .mc-held .mc-meta{display:flex;flex-direction:column;gap:var(--sp-1);margin:var(--sp-2) 0;color:var(--tx-body);font-size:var(--mx-fs-14);min-width:0}
.maapp .mc-held .mc-meta>*{overflow-wrap:anywhere}
.maapp .mc-held .mc-hp{color:var(--tx-body);margin:calc(var(--sp-1) * 1.5) 0 calc(var(--sp-2) + var(--sp-1) / 2);font-size:var(--mx-fs-14)}
/* « n mit Frist heute » : le texte du héros, comme heute-frei.png (pas de gras d'un <b> nu). */
.maapp .mc-held .mc-frist{font-weight:inherit;color:inherit}
.maapp .mc-bar{height:calc(var(--sp-1) * 1.5);border-radius:3px;background:var(--linie);overflow:hidden;margin:calc(var(--sp-1) * 1.5) 0 calc(var(--sp-2) + var(--sp-1) / 2)}
.maapp .mc-bar>i{display:block;height:100%;background:var(--akzent)}
.maapp .mc-acts{display:flex;flex-wrap:wrap;gap:var(--sp-2);min-width:0}
.maapp .mc-acts>*{flex:1 1 auto;min-width:0}
.maapp .mc-btn{display:inline-flex;align-items:center;justify-content:center;gap:calc(var(--sp-1) * 1.5);min-height:var(--mx-ziel);padding:var(--sp-2) calc(var(--sp-3) + var(--sp-1) / 2);border-radius:var(--sp-3);border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;font-weight:600;cursor:pointer;text-decoration:none;white-space:normal;text-align:center}
.maapp .mc-btn.gold{background:var(--akzent);border-color:var(--akzent);color:var(--akzent-tx,var(--tinte))}
.maapp .mc-btn.here{background:var(--st-ok-fl);border-color:var(--st-ok);color:var(--st-ok)}
.maapp .mc-btn:disabled{opacity:.55;cursor:not-allowed}
.maapp .mc-stat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2);margin-top:calc(var(--sp-2) + var(--sp-1) / 2)}
.maapp .mc-stat>button{display:flex;flex-direction:column;align-items:flex-start;gap:calc(var(--sp-1) / 2);min-width:0;min-height:calc(var(--sp-7) + var(--sp-2));padding:var(--sp-2) calc(var(--sp-2) + var(--sp-1) / 2);border-radius:var(--sp-3);border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer}
.maapp .mc-stat>button b{font-size:var(--mx-fs-18);overflow-wrap:anywhere}
.maapp .mc-stat>button small{color:var(--tx-muted);font-size:var(--mx-fs-12);line-height:1.2}
.maapp .mc-stat>button.warn{border-color:var(--st-warn);background:var(--st-warn-fl)}
.maapp .mc-stat b.neg{color:var(--st-gefahr)}
.maapp .mc-karte{background:var(--flaeche);border:1px solid var(--linie);border-radius:var(--sp-4);padding:var(--sp-3) calc(var(--sp-3) + var(--sp-1) / 2);margin:0 0 var(--sp-3);min-width:0}
.maapp .mc-karte.warn{border-color:var(--st-warn)}
.maapp .mc-sec{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;margin-bottom:calc(var(--sp-1) * 1.5)}
.maapp .mc-sec h3{margin:0;font-size:var(--mx-fs-16);color:var(--tinte);flex:1 1 auto;min-width:0}
.maapp .mc-sec small{color:var(--tx-muted)}
.maapp .mc-sec .mc-r{background:none;border:0;color:var(--akzent-tx,var(--tinte));font:inherit;font-weight:600;cursor:pointer;min-height:calc(var(--sp-6) + var(--sp-1));text-decoration:underline}
.maapp .mc-lead{color:var(--tx-body);font-size:var(--mx-fs-14);margin:0 0 var(--sp-2)}
.maapp .mc-zeile{display:flex;align-items:center;gap:calc(var(--sp-2) + var(--sp-1) / 2);width:100%;min-height:calc(var(--sp-7) + var(--sp-1));padding:var(--sp-2) 0;border:0;border-top:1px solid var(--linie-weich,var(--linie));background:none;color:var(--tinte);font:inherit;text-align:left;cursor:pointer;min-width:0}
.maapp .mc-zeile:first-of-type{border-top:0}
.maapp .mc-zeile .mc-tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:calc(var(--sp-1) / 2)}
.maapp .mc-zeile .mc-tx b{overflow-wrap:anywhere}
.maapp .mc-zeile .mc-tx small{color:var(--tx-muted);overflow-wrap:anywhere}
.maapp .mc-zeile .mc-ic{flex:none;width:calc(var(--sp-6) + var(--sp-1) / 2);height:calc(var(--sp-6) + var(--sp-1) / 2);border-radius:var(--r-s);display:grid;place-items:center;background:var(--flaeche-tief,var(--linie));font-size:var(--mx-fs-17)}
.maapp .mc-zeile .mc-ic.u{background:var(--st-gefahr-fl)}
.maapp .mc-zeile .mc-ic.o{background:var(--st-warn-fl)}
.maapp .mc-zeile .mc-ic.i{background:var(--st-info-fl)}
.maapp .mc-due{flex:none;font-size:var(--mx-fs-12);color:var(--tx-muted);text-align:right;max-width:38%}
.maapp .mc-due.u{color:var(--st-gefahr);font-weight:600}
.maapp .mc-chip{display:inline-block;font-size:var(--mx-fs-12);padding:1px var(--sp-2);border-radius:var(--r-voll);background:var(--st-warn-fl);color:var(--tinte);width:max-content;max-width:100%}
.maapp .mc-chip.r{background:var(--st-gefahr-fl)}
.maapp .mc-cnt{flex:none;font-size:var(--mx-fs-12);font-weight:700;padding:calc(var(--sp-1) / 2) var(--sp-2);border-radius:var(--r-voll);background:var(--flaeche-tief,var(--linie));color:var(--tinte)}
.maapp .mc-cnt.u{background:var(--st-gefahr);color:var(--flaeche)}
.maapp .mc-grp{font-size:var(--mx-fs-12);font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--tx-muted);margin:calc(var(--sp-2) + var(--sp-1) / 2) 0 calc(var(--sp-1) / 2)}
.maapp .mc-grp.u{color:var(--st-gefahr)}
.maapp .mc-ring{flex:none;width:var(--mx-ziel);height:var(--mx-ziel);border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--akzent) calc(var(--p,0)*1%),var(--linie) 0)}
.maapp .mc-ring b{width:calc(var(--sp-6) + var(--sp-1) / 2);height:calc(var(--sp-6) + var(--sp-1) / 2);border-radius:50%;display:grid;place-items:center;background:var(--flaeche);font-size:var(--mx-fs-11);color:var(--tinte)}
.maapp .mc-ok{display:flex;gap:calc(var(--sp-2) + var(--sp-1) / 2);align-items:center;padding:var(--sp-2) 0;color:var(--st-ok)}
.maapp .mc-mini{flex:none;min-height:calc(var(--sp-6) + var(--sp-1));padding:var(--sp-1) var(--sp-3);border-radius:var(--r-s);border:1px solid var(--akzent);background:var(--akzent);color:var(--akzent-tx,var(--tinte));font:inherit;font-weight:600;cursor:pointer}
.maapp .mc-woche{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--sp-1)}
.maapp .mc-tag{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0;min-height:calc(var(--sp-7) + var(--sp-3));padding:calc(var(--sp-1) * 1.5) calc(var(--sp-1) / 2);border-radius:var(--r-s);border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--mx-fs-11);cursor:pointer}
.maapp .mc-tag b{font-size:var(--mx-fs-15)}
.maapp .mc-tag i{font-style:normal;font-size:var(--mx-fs-3xs);color:var(--tx-muted);max-width:100%;overflow:hidden;text-overflow:clip;white-space:nowrap}
.maapp .mc-tag.heute{border-color:var(--akzent);background:var(--akzent-weich,var(--flaeche))}
.maapp .mc-tag.frei{opacity:.7}
.maapp .mc-msg{display:flex;gap:calc(var(--sp-2) + var(--sp-1) / 2);padding:var(--sp-2) 0;border-top:1px solid var(--linie-weich,var(--linie));min-width:0}
.maapp .mc-msg:first-of-type{border-top:0}
.maapp .mc-msg .mc-av{flex:none;width:var(--sp-6);height:var(--sp-6);border-radius:50%;display:grid;place-items:center;background:var(--shell,var(--tinte));color:var(--flaeche);font-size:var(--mx-fs-12);font-weight:700}
.maapp .mc-msg .mc-tx{flex:1 1 auto;min-width:0}
.maapp .mc-msg .mc-tx p{margin:calc(var(--sp-1) / 2) 0 0;color:var(--tx-body);overflow-wrap:anywhere}
.maapp .mc-msg .mc-tx span{color:var(--tx-muted);font-size:var(--mx-fs-12);margin-left:calc(var(--sp-1) * 1.5)}
.maapp .mc-fg{border-top:1px dashed var(--linie);margin-top:var(--sp-2);padding-top:var(--sp-2)}
.maapp .mc-fg .mc-acts>*{flex:1 1 140px}
.maapp .mc-kw{font-size:var(--mx-fs-12);color:var(--tx-muted)}
.maapp .mc-ns{font-size:var(--mx-fs-12);color:var(--tx-muted);display:inline-flex;align-items:center;gap:var(--sp-1)}
.maapp .mc-frise{list-style:none;margin:var(--sp-2) 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-1);font-size:var(--mx-fs-11);color:var(--tx-muted)}
.maapp .mc-frise.nein{grid-template-columns:repeat(2,minmax(0,1fr))}
.maapp .mc-frise{container-type:inline-size}
/* FIX-HEUTE ④ (n°23) : « abgeschlossen » se cassait en « abgeschlosse / n » (colonne de 78 px à 390, le mot gras en
   demande 80,7). Le mot reste entier : la taille suit la colonne, au plus --mx-fs-11 (7,4 em = le mot le plus long, gras). */
.maapp .mc-frise li{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;overflow-wrap:normal;line-height:1.2;font-size:min(var(--mx-fs-11), calc((100cqi - 3 * var(--sp-1)) / 4 / 7.4))}
.maapp .mc-frise.nein li{font-size:inherit}
.maapp .mc-frise li i{display:block;height:var(--sp-1);border-radius:calc(var(--sp-1) / 2);background:var(--linie)}
.maapp .mc-frise li.on{color:var(--tinte);font-weight:600}
.maapp .mc-frise li.on i{background:var(--akzent)}
.maapp .mc-frise.nein li.on i{background:var(--st-gefahr)}
.maapp .mc-sheet-grund{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;background:color-mix(in srgb,var(--tinte) 45%,transparent)}
.maapp .mc-sheet{width:100%;max-width:640px;max-height:85vh;max-height:85dvh;overflow:auto;background:var(--flaeche);border-radius:calc(var(--sp-4) + var(--sp-1) / 2) calc(var(--sp-4) + var(--sp-1) / 2) 0 0;padding:calc(var(--sp-3) + var(--sp-1) / 2) var(--sp-4) calc(var(--sp-4) + env(safe-area-inset-bottom,0px));box-sizing:border-box}
.maapp .mc-pl{list-style:none;margin:0;padding:0}
.maapp .mc-pl li{display:flex;flex-wrap:wrap;align-items:center;gap:calc(var(--sp-1) * 1.5);padding:calc(var(--sp-2) + var(--sp-1) / 2) 0;border-top:1px solid var(--linie-weich,var(--linie));overflow-wrap:anywhere}
.maapp .mc-pl li:first-child{border-top:0}
.maapp .mc-pl li small{color:var(--tx-muted)}
.maapp .mc-pl li .mc-btn,.maapp .mc-pl li .mc-mini{margin-left:auto}
.maapp .mc-dl{margin:0}
.maapp .mc-dl>div{display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr);gap:var(--sp-2);padding:var(--sp-2) 0;border-top:1px solid var(--linie-weich,var(--linie))}
.maapp .mc-dl>div:first-child{border-top:0}
.maapp .mc-dl dt{color:var(--tx-muted)}
.maapp .mc-dl dd{margin:0;overflow-wrap:anywhere;color:var(--tinte)}
@media (min-width:721px){
.maapp .mc-sheet-grund{align-items:center}
.maapp .mc-sheet{border-radius:calc(var(--sp-4) + var(--sp-1) / 2)}
}
@media (min-width:721px){
.maapp .mc-stat>button{min-height:calc(var(--sp-7) + var(--sp-4));padding:calc(var(--sp-2) + var(--sp-1) / 2) calc(var(--sp-3) + var(--sp-1) / 2)}
.maapp .mc-tag{min-height:calc(var(--sp-7) + var(--sp-4) + var(--sp-1));font-size:var(--mx-fs-12)}
.maapp .mc-tag i{font-size:var(--mx-fs-11)}
}
@media (max-width:360px){
.maapp .mc-held{padding:var(--sp-3)}
.maapp .mc-stat{gap:calc(var(--sp-1) * 1.5)}
.maapp .mc-stat>button{padding:calc(var(--sp-1) * 1.5) var(--sp-2)}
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
