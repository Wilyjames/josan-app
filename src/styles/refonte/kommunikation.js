// REFONTE 2026-11 — Ressort Kommunikation (planches 31-37).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// Les racines des écrans (classes AJOUTÉES dans le JSX, sur place ; chaque sélecteur commence par l'une d'elles) :
//   .rf-komm                       toutes les racines du ressort (le jeu commun)
//   .rf-komm-msgs                  31 Mitteilungen — les quatre racines de la vue msgs : MitteilungenZentrale (`.mz-zentrale`),
//                                  DispoChatFaeden (`.jt-tor`), DispoPosteingang (`.chatwrap`), MsgsView (App.jsx)
//   .rf-komm-wa                    32 WhatsApp — le `.wax` (App.jsx, WhatsAppExport)
//   .rf-komm-best                  33 Bestätigungen — BestaetigungsStand (la carte) et UnbestaetigtBoard (`.ub`)
//   .rf-komm-df                    34 Durchführung — DurchfuehrungBoard (le `.kf-lt`)
//   .rf-komm-antr                  35 Anträge — Antraege (App.jsx) et SonstigeAntraegeBereich
//   .rf-komm-abw                   36 Abwesenheiten — AbwesenheitenView
//   .rf-komm-show                  37 Showroom — ShowroomView (App.jsx)
//   .seg.rf-komm-volet             34/36 — le commutateur Board/Zeiterfassung, Übersicht/Zeiterfassung (App.jsx)
// Le bandeau du Ressort (Zentrale, ModulKopf, ModulBereiche) appartient à la coque : rien ici ne le vise
// (aucune règle sur .mod-kopf*, .mod-bereich*, .ln-card, .zentrale*).
//
// Couleurs : jetons de la maison (var(--…), redéfinis par la maison sous [data-theme=dark]) ; les valeurs
// du canvas qui n'en ont pas sont posées en jetons LOCAUX ci-dessous, bornés aux racines, et reprises
// sous [data-theme=dark]. Tailles de texte : px exacts des planches (le titre de carte
// .sec-t : la taille de la coque, basis.js, rien ici ; le chiffre .sec-n, propre à l'app, garde son jeton) ; rayons et marges : px du canvas.
// La feuille de la maison src/styles/mitteilungen.js et mitteilungenChat.js passent AVANT celle-ci.

const ROOT = ".rf-komm";
/** Une règle posée sous la racine commune : « .rf-komm sel » pour chaque sélecteur de la liste. */
const k = (sous) => sous.split(",").map((s) => `${ROOT} ${s.trim()}`).join(",");
/** La carte `.sec` — sous la racine, ou la section qui EST la racine (BestaetigungsStand). */
const SEC = (x = "") => `${ROOT} .sec${x},.sec${ROOT}${x}`;

const SCHATTEN = "0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 14px 36px -24px color-mix(in srgb,var(--tinte) 22%,transparent)";

export const REFONTE_KOMMUNIKATION_CSS = `
/* == jetons locaux du canvas (planches 31-37), bornés au ressort == */
${ROOT},.seg.rf-komm-volet{--rf-k-nacht:#1B2537;--rf-k-nacht-tx:#FFFFFF;--rf-k-papier:#FAF8F3;--rf-k-hell:#FFFBF0;--rf-k-goldrand:#E9D9AE;--rf-k-rand:#D9D3C6;--rf-k-feld:color-mix(in srgb,var(--rf-k-neu-tx) 65%,var(--rf-k-rand));--rf-k-leise:#8A919C;--rf-k-neu-tx:#4B5563;--rf-k-ok-rand:#CFE3D6;--rf-k-seg-schatten:0 1px 2px rgba(28,32,39,.08)}
[data-theme=dark] ${ROOT},[data-theme=dark] .seg.rf-komm-volet{--rf-k-nacht:#2F3C57;--rf-k-nacht-tx:#FFFFFF;--rf-k-papier:#171D27;--rf-k-hell:#26221A;--rf-k-goldrand:#5A4A26;--rf-k-rand:#3A4656;--rf-k-feld:color-mix(in srgb,var(--rf-k-neu-tx) 55%,var(--rf-k-rand));--rf-k-leise:#9AA4B2;--rf-k-neu-tx:#A4AFBE;--rf-k-ok-rand:#2A4A34;--rf-k-seg-schatten:0 1px 2px rgba(0,0,0,.4)}

/* == le jeu commun : cartes, en-têtes, tuiles, tableaux, pastilles, boutons, champs == */
${SEC()}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SCHATTEN}}
${SEC(">.sec-h")}{background:var(--flaeche);padding:14px 18px;gap:10px 14px;min-height:0;align-items:center;border-bottom:1px solid var(--linie-weich);letter-spacing:0}
${SEC(">.sec-h:after")}{display:none}
${SEC(">.sec-h>.sec-n")}{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:36px;height:36px;padding:0;border-radius:11px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-md)}
/* la case d icône : 36 px, rayon 11, comme Koordination et la coque (basis.js .sec-ic) — un en-tête de même hauteur d un écran à l autre */
${SEC(">.sec-h>.sec-n>.sec-ic")}{width:36px;height:36px;border-radius:11px;background:transparent}
${SEC(">.sec-h .sec-t")}{color:var(--tinte);line-height:1.3;text-shadow:none;padding:0;min-width:0}
${SEC(">.sec-h .sec-sub")}{letter-spacing:0}
${SEC(">.sec-sub")}{padding:12px 18px 0;color:var(--tx-muted);font-size:12.5px}
${SEC(">.sec-b")}{padding:16px 18px}
${k(".kpis")}{gap:14px}
${k(".kpi")}{display:flex;flex-direction:column;gap:8px;min-width:0;padding:18px 20px;background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;box-shadow:none}
${k(".kpi .kl")}{order:-1;margin:0;font-size:11.5px;font-weight:600;letter-spacing:.09em;line-height:1.3;text-transform:uppercase;color:var(--tx-muted)}
${k(".kpi .kv")}{font-size:28px;font-weight:700;letter-spacing:-.025em;line-height:1;color:var(--tinte)}
/* 31-33 : le .num de ces planches est à 30 px (28 px en 34-37) */
.rf-komm-msgs .kpi .kv,.rf-komm-wa .kpi .kv,.rf-komm-best .kpi .kv{font-size:30px}
${k(".kpi.klickbar:hover")}{border-color:var(--akzent);box-shadow:${SCHATTEN}}
@media screen and (min-width:621px){
 ${k(".tbl thead th")}{background:var(--rf-k-papier);color:var(--tx-muted);font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;padding:10px 12px;box-shadow:none;border-bottom:1px solid var(--linie)}
 ${k(".tbl td")}{padding:11px 12px;border-bottom:1px solid var(--linie-weich);vertical-align:middle}
 ${k(".tbl tbody tr:hover td")}{background:var(--rf-k-papier)}
 ${k(".table-scroll .tbl thead th:first-child")}{background:var(--rf-k-papier)}
}
${k(".kf-chip,.wchip,.bst-pill,.ub-chip,.stpill,.abw-pille")}{display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;white-space:normal;overflow-wrap:break-word;max-width:100%;line-height:1.35;box-shadow:none;border:0}
/* une pastille longue (« Schicht liegt in der Vergangenheit — … ») passe à la ligne au lieu de sortir de sa carte : elle s arrondit moins */
${k(".ub-meta .kf-chip,.pkx-name .wchip")}{padding-top:3px;padding-bottom:3px;border-radius:12px}
${k(".kf-chip.gruen,.wchip.green,.bst-pill.gruen,.stpill.g")}{background:var(--st-ok-fl);color:var(--st-ok)}
${k(".kf-chip.orange,.wchip.amber,.bst-pill.orange,.ub-chip.orange,.abw-pille.kommend")}{background:var(--st-warn-fl);color:var(--st-warn)}
${k(".kf-chip.rot,.wchip.red,.bst-pill.rot,.ub-chip.rot,.ub-chip.rot2,.abw-pille.aktiv")}{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${k(".kf-chip.blau,.ub-chip.blau")}{background:var(--st-info-fl);color:var(--st-info)}
${k(".kf-chip.slate,.kf-chip.grau,.wchip.slate")}{background:var(--st-neutral-fl);color:var(--rf-k-neu-tx)}
${k(".btn-ghost")}{min-height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--rf-k-rand);background:var(--flaeche);color:var(--tinte);font-size:13px;font-weight:600;box-shadow:none}
${k(".btn-ghost:hover:not(:disabled)")}{background:var(--rf-k-papier);border-color:var(--rf-k-rand)}
${k(".btn-ghost.sm")}{min-height:32px;font-size:12px}
${k(".btn-ghost.sm.on")}{background:var(--tinte);border-color:var(--tinte);color:var(--flaeche)}
${k(".btn-prim")}{min-height:40px;padding:0 18px;border-radius:12px;border:0;background:var(--akzent);color:var(--rf-k-nacht);font-size:13.5px;font-weight:650;box-shadow:none}
/* 31-33 (Mitteilungen, WhatsApp, Bestätigungen) : le .prim de ces planches est à 14 px (13,5 px en 34-37) */
.rf-komm-msgs .btn-prim,.rf-komm-wa .btn-prim,.rf-komm-best .btn-prim{font-size:14px}
${k(".btn-dark")}{min-height:40px;padding:0 18px;border-radius:12px;border:0;background:var(--rf-k-nacht);color:var(--rf-k-nacht-tx);font-size:14px;font-weight:650;box-shadow:none}
${k(".btn-mini")}{border-radius:8px;font-weight:600}
${k(".bst-ok")}{min-height:32px;padding:0 12px;border-radius:10px;border:0;background:var(--akzent);color:var(--rf-k-nacht);font-size:12px;font-weight:650;box-shadow:none}
${k(".bst-nein")}{min-height:32px;padding:0 12px;border-radius:10px;border:1px solid var(--rf-k-rand);background:var(--flaeche);color:var(--tinte);font-size:12px;font-weight:600;box-shadow:none}
/* les champs (canvas : filet D9D3C6, rayon 10, fond papier) — préfixés .shell pour passer devant .shell .inp:not(.jw) de la maison, thème sombre compris */
.shell ${ROOT} .inp:not(.jw),.shell ${ROOT} select,.shell ${ROOT} textarea,.shell ${ROOT} .jw-knopf{border:1px solid var(--rf-k-feld);border-radius:10px;background:var(--rf-k-papier);color:var(--tinte)}
.shell ${ROOT} .inp:not(.jw):hover:not(:disabled):not(:focus),.shell ${ROOT} select:hover:not(:disabled):not(:focus),.shell ${ROOT} textarea:hover:not(:disabled):not(:focus){border-color:var(--rf-k-neu-tx)}
@media screen and (min-width:1021px){.shell ${ROOT} .jw-knopf{min-height:38px;font-size:13.5px}}
/* le libellé d'un champ : le sourcil de la planche (.ey, comme « Mitarbeiter suchen »), au-dessus du champ, pas un texte gras collé au champ */
.shell ${ROOT} .lbl{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted);line-height:1.3}
.shell ${ROOT} label.lbl:has(>.inp,>input,>select,>textarea,>.jw){display:flex;flex-direction:column;gap:6px;margin:0;min-width:0}
${k("div.hint:not(.orange)")}{background:var(--rf-k-papier);border:1px dashed var(--rf-k-rand);border-radius:12px;color:var(--tx-muted);font-size:12.5px;line-height:1.45;padding:10px 14px}
${k(".empty")}{background:transparent;border:1px dashed var(--rf-k-rand);border-radius:14px;color:var(--tx-muted)}
${k(".kf-item")}{background:transparent;box-shadow:none;border-style:solid;border-color:var(--linie-weich);border-width:1px 0 0 3px;border-left-color:transparent;border-radius:0;padding:14px 16px}
${k(".kf-item:first-child")}{border-top-color:transparent}
${k(".kf-item.rot,.kf-item.orange")}{border-left-color:var(--akzent)}
${k(".kf-item .kf-item-t")}{font-weight:650;color:var(--tinte)}
${k(".kf-item .kf-item-g")}{color:var(--tx-muted)}
${k(".ln-panel")}{background:var(--rf-k-papier);border:1px solid var(--linie);border-radius:14px;box-shadow:none}
${k(".feed-scroll")}{scrollbar-gutter:stable}

/* les commutateurs à deux volets (Durchführung, Abwesenheiten) : le « seg » du canvas */
.seg.rf-komm-volet{display:inline-flex;max-width:100%;gap:2px;padding:3px;border:1px solid var(--linie);border-radius:10px;background:var(--rf-k-papier);box-shadow:none}
.seg.rf-komm-volet>button{flex:0 1 auto;min-height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--tx-muted);font-size:13px;font-weight:600;box-shadow:none}
.seg.rf-komm-volet>button.on{background:var(--flaeche);color:var(--tinte);box-shadow:var(--rf-k-seg-schatten)}
${k(".seg2")}{gap:2px;padding:3px;border:1px solid var(--linie);border-radius:10px;background:var(--rf-k-papier);box-shadow:none}
${k(".seg2>button")}{min-height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--tx-muted);font-size:13px;font-weight:600;box-shadow:none}
${k(".seg2>button.on")}{background:var(--flaeche);color:var(--tinte);box-shadow:var(--rf-k-seg-schatten)}

/* == 31 Mitteilungen : la file des Anfragen en une carte, des lignes de conversation == */
.rf-komm-msgs .mz-schlange{gap:0;padding:0;border-radius:20px;background:var(--flaeche);border:1px solid var(--linie);box-shadow:${SCHATTEN}}
.rf-komm-msgs .mz-leiste{padding:12px 14px;gap:10px 16px;border-bottom:1px solid var(--linie-weich)}
.rf-komm-msgs .mz-filter{gap:2px;padding:3px;border:1px solid var(--linie);border-radius:10px;background:var(--rf-k-papier)}
.rf-komm-msgs .mz-filter-chip{min-height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--tx-muted);font-size:13px;font-weight:600}
.rf-komm-msgs .mz-filter-chip:hover{color:var(--tinte);border-color:transparent}
.rf-komm-msgs .mz-filter-chip.an{background:var(--flaeche);color:var(--tinte);box-shadow:var(--rf-k-seg-schatten)}
.rf-komm-msgs .mz-filter-n,.rf-komm-msgs .mz-filter-chip.an .mz-filter-n{min-width:0;height:18px;padding:0 6px;border-radius:999px;background:var(--linie-weich);color:var(--rf-k-neu-tx);font-size:11px;font-weight:600}
.rf-komm-msgs .mz-suche-lbl{font-size:11.5px;font-weight:600;letter-spacing:.09em;color:var(--tx-muted)}
.rf-komm-msgs .mz-suche input{min-height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--linie);background:var(--rf-k-papier);color:var(--tinte);font-size:13px}
.rf-komm-msgs .mz-liste{gap:0}
.rf-komm-msgs .mz-zeile{grid-template-columns:38px minmax(0,1fr) auto;gap:12px;padding:12px 16px;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:transparent;box-shadow:none}
.rf-komm-msgs .mz-zeile:first-child{border-top-color:transparent}
.rf-komm-msgs .mz-zeile:hover{background:var(--rf-k-papier);box-shadow:none;border-color:var(--linie-weich)}
.rf-komm-msgs .mz-zeile[data-prio="3"],.rf-komm-msgs .mz-zeile[data-prio="2"]{background:transparent;box-shadow:none;border-color:var(--linie-weich)}
.rf-komm-msgs .mz-zeile[data-prio="3"]:hover,.rf-komm-msgs .mz-zeile[data-prio="2"]:hover{background:var(--rf-k-papier)}
.rf-komm-msgs .mz-avatar,.rf-komm-msgs .mz-zeile[data-prio="3"] .mz-avatar{width:38px;height:38px;border:0;background:var(--st-info-fl);color:var(--st-info);font-size:12.5px;font-weight:600;letter-spacing:0}
.rf-komm-msgs .mz-zeile-text{gap:2px}
.rf-komm-msgs .mz-name{font-weight:650;color:var(--tinte)}
.rf-komm-msgs .mz-chip,.rf-komm-msgs .mz-dringend{display:inline-flex;align-items:center;min-height:20px;padding:0 7px;border-radius:999px;font-size:11px;font-weight:600;letter-spacing:0;text-transform:none;box-shadow:none}
.rf-komm-msgs .mz-dringend{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.rf-komm-msgs .mz-titel{color:var(--tinte)}
.rf-komm-msgs .mz-detail{font-size:12.5px;color:var(--tx-muted);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}
.rf-komm-msgs .mz-meta{font-size:11.5px}
.rf-komm-msgs .mz-btn{min-height:32px;padding:0 14px;border-radius:12px;font-size:12.5px}
.rf-komm-msgs .mz-btn-prim,.rf-komm-msgs .mz-btn-prim:hover:not(:disabled){background:var(--akzent);border-color:var(--akzent);color:var(--rf-k-nacht);font-weight:650}
.rf-komm-msgs .mz-btn-leise{border-radius:10px;border-color:var(--rf-k-rand);background:var(--flaeche);color:var(--tinte)}
.rf-komm-msgs .mz-faden{border-radius:20px;border:1px solid var(--linie);background:var(--flaeche);box-shadow:${SCHATTEN}}
/* Nachrichten : fils de chantier, Posteingang, Schwarzes Brett */
.rf-komm-msgs .bc-karte{border-radius:14px;border-color:var(--linie);background:var(--flaeche);box-shadow:none}
.rf-komm-msgs .bc-karte:hover{background:var(--rf-k-papier)}
.rf-komm-msgs .bc-titel{font-weight:650;color:var(--tinte)}
.rf-komm-msgs .bc-chip{border-radius:999px}
.chatwrap.rf-komm-msgs{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SCHATTEN};padding:16px 18px}
.rf-komm-msgs .chat-abt-h b{font-weight:650;color:var(--tinte)}
.rf-komm-msgs .chat-post-zeile{border-top:1px solid var(--linie-weich)}
.rf-komm-msgs .chat-schicht-karte{border-radius:14px;border-color:var(--linie);background:var(--flaeche);box-shadow:none}
.rf-komm-msgs .chat-schicht-karte.neu{background:var(--rf-k-hell);border-color:var(--rf-k-goldrand);box-shadow:inset 3px 0 0 var(--akzent)}
.rf-komm-msgs .msg-toolbar .tchip{border-radius:999px}
.rf-komm-msgs .sec.anschlaege .an-liste>*{border-color:var(--linie-weich)}

/* == 32 WhatsApp : la liste des Mitarbeiter et la fiche en cartes == */
.rf-komm-wa .wax-bar{gap:10px;margin-bottom:0}
.rf-komm-wa .wax-bar>.btn-ghost,.rf-komm-wa .wax-bar>.btn-dark{min-height:40px}
.rf-komm-wa .wax-prog b{color:var(--tinte)}
.rf-komm-wa .wax-pd.sent{background:var(--rf-k-nacht)}
.rf-komm-wa .wax-pd.ok{background:var(--st-ok)}
.rf-komm-wa .wax-grid{grid-template-columns:clamp(340px,24vw,460px) minmax(0,1fr);gap:16px}
.rf-komm-wa .wax-list{gap:0;padding:0;background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SCHATTEN};overflow:auto}
.rf-komm-wa .wax-row{gap:12px;min-height:58px;padding:12px 16px;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:transparent;box-shadow:none}
.rf-komm-wa .wax-row:first-child{border-top-color:transparent}
.rf-komm-wa .wax-row:hover{background:var(--rf-k-papier);border-color:var(--linie-weich)}
.rf-komm-wa .wax-row.on{background:var(--rf-k-hell);box-shadow:inset 3px 0 0 var(--akzent);border-color:var(--linie-weich)}
.rf-komm-wa .wax-rn{min-width:0;font-weight:650;color:var(--tinte);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}
.rf-komm-wa .wax-rc{min-height:24px;display:inline-flex;align-items:center;padding:0 10px;border-radius:999px;background:var(--linie-weich);color:var(--rf-k-neu-tx);font-size:12px;font-weight:600}
.rf-komm-wa .wax-tag{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:0}
.rf-komm-wa .wax-tag.off{background:var(--st-warn-fl);color:var(--st-warn)}
.rf-komm-wa .wax-tag.ok{background:var(--st-ok-fl);color:var(--st-ok)}
.rf-komm-wa .wax-dot.ok{background:var(--st-ok)}
.rf-komm-wa .wax-dot.ab{background:var(--st-gefahr)}
.rf-komm-wa .wax-detail{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SCHATTEN}}
.rf-komm-wa .wax-dhead{padding:16px 18px;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--linie-weich)}
.rf-komm-wa .wax-dname{font-size:19px;font-weight:700;letter-spacing:-.01em;color:var(--tinte)}
.rf-komm-wa .wax-dmeta{font-size:13px;font-weight:500;color:var(--tx-muted)}
.rf-komm-wa .wax-tage{margin:0;padding:0;border:0;border-bottom:1px solid var(--linie-weich);border-radius:0;background:transparent}
.rf-komm-wa .wax-tage-h{margin:0;padding:14px 18px;border-bottom:1px solid var(--linie-weich);opacity:1;color:var(--tinte);font-size:12.5px;font-weight:650;letter-spacing:.08em}
.rf-komm-wa .wax-tagz{gap:14px;min-height:50px;padding:0 18px;border-top:1px solid var(--linie-weich)}
.rf-komm-wa .wax-tagz:first-of-type{border-top:0}
.rf-komm-wa .wax-tagn{min-width:100px;font-size:12px;font-weight:650;color:var(--tinte)}
.rf-komm-wa .wax-dbtns .btn-wa{min-height:36px;padding:0 14px;border-radius:12px;border:0;background:var(--akzent);color:var(--rf-k-nacht);font-size:13px;font-weight:650;box-shadow:none}
.rf-komm-wa .wax-tagst{display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border:0;border-radius:999px;font-size:12px;font-weight:600}
.rf-komm-wa .wax-tagst.st-offen{background:var(--st-warn-fl);color:var(--akzent-tx)}
.rf-komm-wa .wax-vorschau{padding:12px 18px 0}

/* == 33 Bestätigungen : lignes de personnes, pastilles du canvas == */
.rf-komm-best .ub-row{gap:12px;padding:12px 16px;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:transparent;box-shadow:none}
.rf-komm-best .feed-scroll>.ub-row:first-child{border-top-color:transparent}
.rf-komm-best .ub-row:hover{background:var(--rf-k-papier)}
.rf-komm-best .ub-name>b{font-weight:650;color:var(--tinte)}
.rf-komm-best .ub-meta{color:var(--tx-muted);font-size:12px}
.rf-komm-best .ub-stufe{border-radius:999px}
/* Entschieden : les lignes « Bestätigt / Abgelehnt » et le bouton « Nur unbestätigte zeigen » respirent ; le bouton a la forme d un bouton */
.rf-komm-best .sec-b>.ub-meta{margin:0 0 8px}
.rf-komm-best .sec-b>.ub-meta>.linkbtn{display:inline-flex;align-items:center;min-height:32px;padding:0 12px;border:1px solid var(--rf-k-rand);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-size:12px;font-weight:600;text-decoration:none}
.rf-komm-best .ub-rk{gap:12px;padding:12px 16px;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:transparent;box-shadow:none}
.sec.rf-komm-best>.sec-h>.sec-act{display:inline-flex;align-items:center;gap:2px;padding:3px;border:1px solid var(--linie);border-radius:10px;background:var(--rf-k-papier)}
.sec.rf-komm-best>.sec-h>.sec-act>button{min-height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--tx-muted);font-size:13px;font-weight:600;text-decoration:none;box-shadow:none}
.sec.rf-komm-best>.sec-h>.sec-act>button.btn-dark{background:var(--flaeche);color:var(--tinte);box-shadow:var(--rf-k-seg-schatten)}
.sec.rf-komm-best>.sec-h>.sec-act>button:hover{color:var(--tinte)}
.ub.rf-komm-best{display:flex;flex-direction:column;gap:16px}
.ub.rf-komm-best>.sec{margin:0}

/* == 34 Durchführung : tuiles, lignes « je Schicht » == */
.kf-lt.rf-komm-df{gap:16px}
.rf-komm-df .kf-item-h{gap:8px 12px}
.rf-komm-df .kf-item .kf-lt-akt{gap:8px}
.rf-komm-df .sec-act>.btn-ghost.sm{min-height:32px}
@media screen and (min-width:621px){
 .rf-komm-df .pkx-ist{max-width:100%;min-width:0}
 .rf-komm-df .pkx-ist .inp.mini{flex:0 1 66px;width:66px;min-width:46px;padding-left:6px;padding-right:6px}
 /* 23.12 · CSS-BUERO : Präsenz-Kontrolle. La tête et les lignes sont deux grilles : la dernière colonne « auto » valait 40 en haut et 194 en bas,
    chaque titre glissait à côté de sa colonne. Largeurs identiques pour les deux. */
 .rf-komm-df :is(.pk-kopf,.pkx-row.pk-zeile){grid-template-columns:minmax(132px,1.7fr) minmax(88px,.8fr) 150px minmax(72px,.55fr) minmax(136px,1.15fr) 200px}
 .rf-komm-df .pk-kopf>span:last-child{text-align:right}
}
/* de 621 à 1199 : sept valeurs ne tiennent pas sur une ligne (« 07:0 », les boutons sur « noch nicht geprüft »). La personne sur sa ligne, avec ses gestes ;
   en dessous Soll, Ist, Differenz, Status. */
@media screen and (min-width:641px) and (max-width:1199px){
 .rf-komm-df .pk-kopf{display:none}
 .rf-komm-df .pkx-row.pk-zeile{grid-template-columns:minmax(88px,.7fr) 160px minmax(72px,.6fr) minmax(136px,1fr);gap:8px 16px;border-top:1px solid var(--linie-weich)}
 .rf-komm-df .pkx-row.pk-zeile>.pkx-name{grid-column:1/3;grid-row:1}
 .rf-komm-df .pkx-row.pk-zeile>.pk-geste{grid-column:3/-1;grid-row:1;justify-content:flex-end;flex-wrap:nowrap}
 .rf-komm-df .pkx-ist .inp.mini{flex:0 0 74px;width:74px}
}

/* == 35 Anträge : la ligne de demande, ses boutons == */
.rf-komm-antr:not(.antrag-dispo-split){display:flex;flex-direction:column;gap:16px}
.kf-lt.rf-komm-antr{gap:16px}
/* la grille Dispo (SonstigeAntraegeBereich) suit la racine Anträge dans .content (bloc) : même respiration que la pile */
.rf-komm-antr + .rf-komm-antr{margin-top:16px}
.rf-komm-antr>.sec,.rf-komm-antr>.hint{margin:0}
.rf-komm-antr .antrag-row{gap:12px;padding:14px 18px;border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:transparent;box-shadow:none}
.rf-komm-antr .sec-b>.antrag-row:first-child{border-top-color:transparent}
.rf-komm-antr .antrag-ic{border-radius:50%}
.rf-komm-antr .antrag-t{font-weight:650;color:var(--tinte)}
.rf-komm-antr .antrag-d{color:var(--tx-muted);font-size:12px}
.rf-komm-antr .antrag-m{color:var(--tx-muted);font-size:12px}
.rf-komm-antr .antrag-btns{gap:8px}
/* 23.12 · CSS-BUERO : la vorschau de l'effet (.zp-impakt) partageait la ligne des boutons : écrasée à 30 de large, écrite lettre par lettre, elle étirait
   « Genehmigen » à 306 de haut. Elle prend sa propre ligne sous les boutons, qui gardent leur hauteur. */
@media (min-width:621px){
 .rf-komm-antr .antrag-btns{flex-wrap:wrap;align-items:center;justify-content:flex-end}
 .rf-komm-antr .antrag-btns>button{white-space:nowrap}
 .rf-komm-antr .antrag-btns:has(>.zp-impakt){flex:0 0 min(100%,360px)}
 .rf-komm-antr .antrag-btns>.zp-impakt{flex:1 1 100%;margin:0;min-width:0}
 .rf-komm-antr .antrag-btns:has(>.zae){flex:0 0 min(100%,22.5rem)}
 .rf-komm-antr.antrag-dispo-split>.msuche{grid-column:1/-1;margin-bottom:0}/* seule dans une demi-colonne, elle laissait un grand vide */
}
/* die zweite Karte (« Deckung: Ersatz nach Wirkung », .zae) teilte dieselbe Zeile : auch sie steht unter den Knöpfen, in jeder Breite */
.rf-komm-antr .antrag-btns>.zae,.rf-komm-antr .antrag-btns>.zp-impakt{flex:1 1 100%;min-width:0;text-align:start}
.rf-komm-antr .antrag-btns>button.ok{min-height:32px;padding:0 12px;border-radius:10px;border:0;background:var(--st-ok);color:var(--flaeche);font-size:12px;font-weight:650}
.rf-komm-antr .antrag-btns>button.no{min-height:32px;padding:0 12px;border-radius:10px;border:1px solid var(--rf-k-rand);background:var(--flaeche);color:var(--tinte);font-size:12px;font-weight:600}.rf-komm-antr .antrag-btns>button:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}
.rf-komm-antr .antrag-tl-schritt{border-radius:999px;font-size:11px;font-weight:600;letter-spacing:0;text-transform:none}

/* == 36 Abwesenheiten : la carte « wer fehlt wann », le tableau == */
.kf-lt.rf-komm-abw{gap:16px}
.rf-komm-abw .abw-heute{font-weight:600;color:var(--tinte)}
@media screen and (min-width:621px){
 .rf-komm-abw .tbl thead th:nth-child(2),.rf-komm-abw .tbl thead th:nth-child(3){text-align:right}
 .rf-komm-abw .tbl thead th.c{text-align:center}
}
.rf-komm-abw .abw-tgl{letter-spacing:0;text-transform:none;font-size:12.5px;font-weight:600;color:var(--tx-muted)}

/* == 37 Showroom : le fil d'équipe, le choix des destinataires == */
.rf-komm-show{display:flex;flex-direction:column;gap:16px}
.rf-komm-show>.sec{margin:0}
.rf-komm-show>.seg2{align-self:flex-start}
.rf-komm-show .chip-pick{min-height:30px;border-radius:8px;border-color:var(--linie);background:var(--flaeche);font-weight:600}
.rf-komm-show .chip-pick.on{background:var(--akzent-weich);border-color:var(--rf-k-goldrand);color:var(--akzent-tx)}
.rf-komm-show .chat-ta{border-radius:12px}
.rf-komm-show .msg-editbar .linkbtn{color:var(--tx-muted);font-weight:600}

/* == Téléphone : tout rentre dans 390 px, le pouce garde ses 44 px == */
@media screen and (max-width:620px){
 ${SEC(">.sec-h")}{padding:12px 14px}
 ${SEC(">.sec-sub")}{padding:10px 14px 0}
 ${SEC(">.sec-b")}{padding:14px}
 ${SEC()}{border-radius:16px}
 ${k(".kpi")}{padding:14px 16px;gap:6px}
 ${k(".kpi .kv")}{font-size:26px}
 ${k(".kf-item")}{padding:12px 10px 12px 12px}
 ${k(".btn-ghost,.btn-ghost.sm,.btn-prim,.btn-dark,.bst-ok,.bst-nein")}{min-height:44px}
 .sec.rf-komm-best>.sec-h>.sec-act{display:flex;flex-wrap:wrap;justify-content:flex-start}
 .rf-komm-df .sec-act>.btn-ghost.sm{min-height:40px}
 .rf-komm-show .chip-pick{min-height:40px}
 .sec.rf-komm-best>.sec-h>.sec-act>button,.rf-komm-wa .wax-dbtns .btn-wa{min-height:44px}
 .shell .sec.rf-komm-best>.sec-h>.sec-act>button{margin:0}
 .seg.rf-komm-volet>button,${k(".seg2>button")}{min-height:44px}
 .rf-komm-msgs .mz-schlange{border-radius:16px}
 .rf-komm-msgs .mz-filter-chip{min-height:44px}
 .rf-komm-msgs .mz-zeile{grid-template-columns:38px minmax(0,1fr);padding:12px}
 .rf-komm-msgs .mz-btn{min-height:44px}
 .rf-komm-wa .wax-grid{grid-template-columns:minmax(0,1fr)}
 .rf-komm-wa .wax-list,.rf-komm-wa .wax-detail{border-radius:16px}
 .rf-komm-wa .wax-tagz{flex-wrap:wrap;padding:8px 14px}
 .rf-komm-wa .wax-tagn{min-width:0}
 .rf-komm-antr .antrag-row{padding:12px 14px;flex-wrap:wrap}
 .rf-komm-antr .antrag-btns>button.ok,.rf-komm-antr .antrag-btns>button.no{min-height:44px}
 .rf-komm-best .ub-row,.rf-komm-best .ub-rk{padding:12px}
 .rf-komm-best .sec-b>.ub-meta>.linkbtn{min-height:44px}
}
/* grand écran : un paragraphe garde une longueur de ligne lisible */
.rf-komm .sec-sub,.rf-komm .sec-b>.hint{max-width:80ch}
@media print{${SEC()}{box-shadow:none}}
/* KOMM-11 · cibles au pouce de la messagerie (A 17:21Z, mesure de B.css-mobile : antrag-btns 32, btn-ghost.sm 32, mz-filter-chip 30,
   ca-btn.ca-sm 23 ; ici WA btn-dark/btn-ghost 40, Durchführung btn-ghost.sm 40, Abwesenheiten case 24) — exclues de la cure de B
   (telefonZiel.js : « hors champ, rf-komm »). Au téléphone (≤ 820 ou toucher), tout geste de [class*=rf-komm] fait 44 × 44 ;
   au bureau, à la souris, rien ne bouge. La case à cocher garde son carré de 24 : la BOÎTE fait 44 (bordure transparente), le carré
   est peint dans le padding. :not(#rf-komm-44) = poids d'un id (les règles .rf-komm-wa .wax-bar > .btn-ghost à 40 pèsent 0,3,0). Banc : team-taps « rf-komm » ; mutant rfkomm. */
@media (max-width:820px),(pointer:coarse){
  [class*=rf-komm] :is(button,.btn,.btn-ghost,.btn-dark,.linkbtn,.mz-filter-chip,.ca-btn,[role=button],[role=tab],a.btn):not(#rf-komm-44){min-height:var(--tap);min-width:var(--tap);box-sizing:border-box}
  [class*=rf-komm] :is(.ca-btn.ca-sm,.btn-ghost.sm,.mz-filter-chip):not(#rf-komm-44){display:inline-flex;align-items:center;justify-content:center}
  [class*=rf-komm] input[type=checkbox]{-webkit-appearance:none;appearance:none;box-sizing:border-box;width:var(--tap);height:var(--tap);margin:-10px;flex:none;border:10px solid transparent;border-radius:16px;background:var(--flaeche);background-clip:padding-box;outline:1.5px solid var(--linie-stark,#8a94a3);outline-offset:-11.5px;cursor:pointer}
  [class*=rf-komm] input[type=checkbox]:checked{background:var(--akzent) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5' fill='none' stroke='%23fff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/16px no-repeat;background-clip:padding-box;outline-color:var(--akzent)}
  [class*=rf-komm] input[type=checkbox]:focus-visible{outline:2px solid var(--fokus,var(--akzent));outline-offset:-12px}
}
/* 23.12 · CSS-BUERO lot 4. Krankmeldung ohne AU : la phrase « Name · von – bis · 3 Tage ohne AU » se lit sur une ligne ; chaque
   morceau de texte tombait sur la sienne. */
.shell [data-anker="einsatzleiter-antr-au-fehlt"] .kf-item{display:block;font-size:var(--fs-md);line-height:1.6}
/* 23.12 · CSS-BUERO lot 5. La carte du Zwilling décollée de la carte du dessus. */
@media(min-width:641px){.content>.rf-komm.rf-komm-wa{margin-bottom:var(--sp-4)}}
/* 23.12 · CSS-BUERO (ordre du Chef, scène pleine). Vorschau OUVERTE : dans 360 de large elle descendait sur deux écrans, à gauche tout restait vide,
   et la liste (60 % de l'écran, elle défile en elle-même) la coupait. Ouverte, elle prend la moitié de la ligne et la liste la montre en entier.
   Le conseil sous « Auswirkungen » était à 3,96 (opacité dans la balise) : encre pleine. */
.shell .sec-b:has(.zp-impakt[open]),.shell .feed-scroll:has(.ub-erf){max-height:none}
.rf-komm-antr .antrag-row .ln-panel>.fns{color:var(--tx-body)}
@media (min-width:1021px){.rf-komm-antr .antrag-btns:has(>:is(.zp-impakt[open],.zae)){flex-basis:min(56%,44rem)}}
/* 23.12 · « → ablehnen », « → stornieren », « → offen » : 6 entre deux gestes qui décident (écrit dans App.jsx), un doigt prenait vite le voisin ; 12 */
.rf-komm-antr .antrag-btns .linkbtn+.linkbtn{margin-inline-start:6px}
/* 23.12 · CSS-BUERO : WhatsApp, le nom se lit en entier dans la liste ; il passe à la ligne au lieu d'être coupé. */
@media(min-width:768px){.rf-komm-wa .wax-rn{line-height:1.35}
.rf-komm-wa .wax-row{flex-shrink:0}.rf-komm-wa .wax-dname>span{white-space:nowrap}}
/* 23.12 · CSS-BUERO : à 1024, « bestätigt » passait sous « Tag zurücknehmen » */
@media(min-width:768px) and (max-width:1200px){.rf-komm-wa .wax-tagz{gap:6px 8px;flex-wrap:wrap;padding-block:8px}.rf-komm-wa .wax-tagn{min-width:72px}.rf-komm-wa .wax-tagst{flex:none;padding-inline:0}}
/* 24.12 · C4 : Anträge au téléphone. Dix sections : l'écart comptait deux fois (gap et marge), une section vide prenait un cadre entier,
   et chaque liste montait à 60 % de l'écran ; la page dépassait neuf écrans dès que toutes étaient pleines. */
@media(max-width:640px){
 .shell .content .rf-komm.rf-komm-antr>.sec.sec{margin-block:0}
 .shell .content .rf-komm.rf-komm-antr>.sec>.sec-b:not(:has(.zp-impakt[open])){max-height:50vh;overscroll-behavior:auto}
 .shell .content .rf-komm.rf-komm-antr>.sec>.sec-b>.empty:only-child{border:0;padding:0;min-height:0;text-align:start}
}
`;
