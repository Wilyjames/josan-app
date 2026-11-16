// ============================================================
//  04.11.2026 · MITTEILUNGEN — Chat mit Mitarbeitern (MsgsView, App.jsx)
//  und das leere Schwarze Brett darüber (SchwarzesBrett.jsx).
//  Inhaber 04.11 (Profil LN, auch die anderen Büro-Profile) : « ce n'est
//  pas beau du tout cette fenêtre, ça doit être optimisé et hyper méga
//  mieux designé ».
//
//  Was diese Feuille löst :
//   1. Die Suche « Mitarbeiter suchen » lag klebend IN der rollenden Liste und
//      schnitt die erste Zeile an → sie sitzt jetzt ÜBER dem Rollbereich
//      (.mc-suche), außerhalb des Flusses ; nur .mc-leute rollt.
//   2. Liste und Faden sind zwei gleich hohe Paneele mit EINEM Rollbereich
//      je Paneel (Liste : .mc-leute, Faden : .bubbles) — begrenzt (Jeton
//      --mc-hoehe), nichts wird abgeschnitten.
//   3. Leeres Schwarzes Brett : eine Zeile (.an-kompakt), Knopf nur für wer
//      veröffentlichen darf.
//   4. Faden ohne Wahl : zentrierter Hinweis (.mc-leer), kein Eingabefeld ;
//      der Senden-Knopf steht neben dem Feld, nicht mehr unter dem J ; unter dem Chat
//      bleibt der Platz des J frei.
//   5. Sanfte Avatar-Töne aus dem Namen (.mc-ton-0 … 5, chatListe.js).
//   6. Themen-Zeile und Filter-Chips dezenter.
//
//  NUR Jetons (var(--…), color-mix), kein hex, kein rgba, kein Verlauf, kein
//  !important, Schrift nur var(--fs-*). Klebend/z-index NUR hier, nicht in
//  der bewachten styles/mitteilungen.js.
// ============================================================
export const MITTEILUNGEN_CHAT_CSS = `
.msgs-layout:has(>.mc-liste){--mc-hoehe:min(72vh,640px);grid-template-columns:minmax(250px,310px) minmax(0,1fr);gap:var(--sp-4);align-items:stretch;margin-bottom:calc(var(--sp-5) + 56px)}
/* — Liste : Kopf (Suche) fest, Körper rollt — */
.mc-liste{display:flex;flex-direction:column}
.msgs-layout:has(>.mc-liste)>.msgs-list.mc-liste{height:var(--mc-hoehe);max-height:var(--mc-hoehe);overflow:hidden;padding:0;background:var(--flaeche-hoch);border-color:var(--linie)}
.mc-suche{flex:0 0 auto;padding:var(--sp-3);border-bottom:1px solid var(--linie-weich);background:var(--flaeche-hoch)}
.mc-liste .mc-suche>.inp.msearch{margin:0;width:100%;max-width:100%;box-sizing:border-box;border-radius:var(--r-m);background:var(--flaeche-tief);border-color:var(--linie-weich);color:var(--tinte);font-size:var(--fs-md)}
.mc-liste .mc-suche>.inp.msearch:focus{border-color:var(--akzent);background:var(--flaeche-hoch)}
.mc-leute{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:auto;padding:var(--sp-1) 0}
.mc-liste .mc-leute .msgs-item{background:transparent;border-bottom:none;padding:var(--sp-2) var(--sp-3);gap:var(--sp-3);min-height:52px;border-radius:0}
.mc-liste .mc-leute .msgs-item:not(.on):hover{background:color-mix(in srgb,var(--tinte) 4%,transparent)}
.mc-liste .mc-leute .msgs-item.on{background:color-mix(in srgb,var(--akzent) 10%,transparent);box-shadow:inset 3px 0 0 var(--fokus)}
.mc-liste .mc-leute .msgs-item:disabled{cursor:default;opacity:.6}
.mc-liste .mi-body b{color:var(--tinte);font-weight:600}
.mc-liste .msgs-item.on .mi-body b{font-weight:700}
.mc-liste .mi-body em{color:var(--tx-muted)}
.mc-liste .mi-meta time{color:var(--tx-muted);font-weight:600}
.mc-liste .mi-meta{gap:var(--sp-1)}
.mc-liste .mi-meta .badge{display:inline-grid;place-items:center;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:var(--r-voll);font-style:normal;font-size:var(--fs-3xs);font-weight:700;background:var(--st-gefahr);color:var(--st-voll-tx)}
.mc-keine{padding:var(--sp-4);text-align:center;color:var(--tx-muted);font-size:var(--fs-sm)}
/* — Avatar-Töne (chatListe.js · avatarTon) — */
.mc-av{display:inline-flex;flex:0 0 auto;--mc-ton:var(--akzent)}
.mc-av .av{border-radius:50%;background:color-mix(in srgb,var(--mc-ton) 18%,var(--flaeche-hoch));color:color-mix(in srgb,var(--mc-ton) 65%,var(--tinte));font-weight:700;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mc-ton) 28%,transparent)}
.mc-av .av-img{border-radius:50%;object-fit:cover}
.mc-ton-0{--mc-ton:var(--akzent)}
.mc-ton-1{--mc-ton:var(--st-info)}
.mc-ton-2{--mc-ton:var(--st-ok)}
.mc-ton-3{--mc-ton:var(--lila)}
.mc-ton-4{--mc-ton:var(--st-warn)}
.mc-ton-5{--mc-ton:var(--st-neutral)}
/* — Faden — */
.msgs-layout:has(>.mc-liste)>.msg-thread{height:var(--mc-hoehe);min-height:0;padding:0;overflow:hidden;background:var(--flaeche-hoch);border-color:var(--linie)}
.msgs-layout:has(>.mc-liste) .msg-thread .thread-head{flex:0 0 auto;border-radius:0;background:var(--flaeche);border-bottom:1px solid var(--linie-weich);padding:var(--sp-3) var(--sp-4)}
.msgs-layout:has(>.mc-liste) .msg-thread .th-name{color:var(--tinte)}
.msgs-layout:has(>.mc-liste) .msg-thread .bubbles{flex:1 1 auto;min-height:0;max-height:none;overflow-y:auto;padding:var(--sp-3) var(--sp-4)}
.msgs-layout:has(>.mc-liste) .msg-thread .chat-input.big{flex:0 0 auto;margin:0;padding:var(--sp-3) var(--sp-4) 0;border-top:1px solid var(--linie-weich);background:var(--flaeche-hoch)}
.msgs-layout:has(>.mc-liste) .msg-thread .chat-ta{min-height:64px;max-height:160px}
.msgs-layout:has(>.mc-liste) .msg-thread .chat-note{flex:0 0 auto;margin:var(--sp-1) 0 0;padding:0 var(--sp-4);font-size:var(--fs-xxs)}
.msgs-layout:has(>.mc-liste) .msg-thread .chat-note:last-child{padding-bottom:var(--sp-3)}
/* Der Senden-Knopf steht NEBEN dem Feld, oben rechts — nicht mehr in der
   untersten Zeile, wo das schwebende J (.jd-knopf, unten rechts) ihn deckte.
   Unter dem Chat bleibt der Platz des J frei (margin-bottom oben), und das
   Feld rollt beim Fokus über das J hinaus (scroll-margin-bottom). */
.msgs-layout:has(>.mc-liste) .msg-thread .chat-input.big{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:var(--sp-2) var(--sp-3)}
.msgs-layout:has(>.mc-liste) .msg-thread .chat-input.big .chat-send-row{flex-direction:column-reverse;align-items:stretch;gap:var(--sp-2)}
.msgs-layout>.mc-liste~.msg-thread .chat-input.big .chat-send-row .grow,.msgs-layout>.mc-liste~* .msg-thread .chat-input.big .chat-send-row .grow{display:none}
.msgs-layout:has(>.mc-liste) .msg-thread .chat-input.big .chat-send-row .sendbtn{margin-left:0;min-height:var(--tap)}
.msgs-layout:has(>.mc-liste) .msg-thread .chat-ta{scroll-margin-bottom:calc(var(--sp-5) + 72px)}
/* — Faden ohne gewählte Person — */
.mc-leer{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--sp-2);text-align:center;padding:var(--sp-6) var(--sp-5);color:var(--tx-muted)}
.mc-leer-ic{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;margin-bottom:var(--sp-1);background:color-mix(in srgb,var(--akzent) 14%,var(--flaeche-hoch));color:var(--akzent-tx)}
.mc-leer-t{font-size:var(--fs-lg);font-weight:700;color:var(--tinte)}
.mc-leer-s{font-size:var(--fs-sm);line-height:1.5;max-width:38ch}
/* — Themen-Zeile und Filter dezent — */
.mc-themen{font-size:var(--fs-xs);color:var(--tx-muted);margin:0 0 var(--sp-2);padding:0 var(--sp-1)}
.msg-toolbar.mc-filter{gap:var(--sp-1);margin-bottom:var(--sp-3)}
.msg-toolbar.mc-filter .tchip{padding:3px 10px;border-width:1px;background:transparent;font-size:var(--fs-xxs);font-weight:600;color:var(--tx-muted);border-color:var(--linie-weich)}
.msg-toolbar.mc-filter .tchip:hover{color:var(--tinte);border-color:var(--linie-stark)}
.msg-toolbar.mc-filter .tchip.on{color:var(--akzent-tx);border-color:var(--fokus);background:color-mix(in srgb,var(--akzent) 10%,transparent);box-shadow:none}
.msg-toolbar.mc-filter .tchip i{width:6px;height:6px}
/* — Leeres Schwarzes Brett : eine Zeile — */
.sec.anschlaege.an-kompakt{padding:0;margin-bottom:var(--sp-3);overflow:hidden}
.an-kompakt-z{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap;min-height:var(--tap);padding:var(--sp-2) var(--sp-4);font-size:var(--fs-sm);color:var(--tx-muted);list-style:none;box-sizing:border-box}
.an-kompakt-z::-webkit-details-marker{display:none}
summary.an-kompakt-z{cursor:pointer}
.an-kompakt-ic{font-size:var(--fs-md);line-height:1}
.an-kompakt-t{color:var(--tinte);font-weight:700;font-size:var(--fs-sm)}
.an-kompakt-s{color:var(--tx-muted)}
.an-kompakt-knopf{margin-left:auto;padding:var(--sp-1) var(--sp-3);border:1px solid var(--linie);border-radius:var(--r-voll);font-size:var(--fs-xs);font-weight:700;color:var(--akzent-tx);background:var(--flaeche-hoch)}
summary.an-kompakt-z:hover .an-kompakt-knopf{border-color:var(--akzent)}
.an-kompakt-d[open] .an-kompakt-knopf{color:var(--tx-muted)}
.an-kompakt-form{padding:0 var(--sp-4) var(--sp-4);border-top:1px solid var(--linie-weich)}
.an-kompakt-form .an-form{margin-top:var(--sp-3)}
@media(max-width:820px){
 .msgs-layout:has(>.mc-liste){--mc-hoehe:min(78vh,680px);gap:var(--sp-3);margin-bottom:calc(var(--mobbar-raum,0px) + var(--sp-4))}
 .msgs-layout:has(>.mc-liste){grid-template-columns:minmax(0,1fr)}
 .msgs-layout.m-list:has(>.mc-liste){margin-bottom:var(--sp-4)}
 .msgs-layout:has(>.mc-liste)>.msgs-list.mc-liste{height:auto}
 .msgs-layout:has(>.mc-liste) .msg-thread .thread-head{padding:var(--sp-2) var(--sp-3)}
 .msgs-layout:has(>.mc-liste) .msg-thread .bubbles{padding:var(--sp-2) var(--sp-3)}
 .msgs-layout:has(>.mc-liste) .msg-thread .chat-input.big{padding:var(--sp-2) var(--sp-3) 0}
 .msgs-layout:has(>.mc-liste) .msg-thread .chat-note{padding:0 var(--sp-3)}
 .msgs-layout:has(>.mc-liste) .msg-thread .chat-note:last-child{padding-bottom:calc(var(--sp-3) + env(safe-area-inset-bottom))}
 .an-kompakt-z{padding:var(--sp-2) var(--sp-3)}
}
`;
