// REFONTE 2026-11 — Ressorts Unterkunft et Fahrgemeinschaften (planches 38-39).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// Les racines (classes AJOUTÉES dans le JSX, sur place) :
//   .rf-log.rf-log-uk     38 Unterkunft — le `.uk-bereich` (UnterkunftBereich.jsx)
//   .rf-log.rf-log-fg     39 Fahrgemeinschaften — le `.fg-bereich` (FahrgemeinschaftBereich.jsx)
// Chaque racine porte AUSSI le bandeau du module (ModulKopf `.mod-kopf`, ModulBereiche `.mod-bereiche`),
// qui appartient à la coque : toutes les règles passent donc par `R>:not(.mod-kopf):not(.mod-bereiche) …`
// (le contenu sous un enfant qui n'est pas le bandeau) ou `R>…` (un enfant direct nommé) — jamais `R …`.
//
// Couleurs : jetons de la maison ; les valeurs du canvas qui n'en ont pas sont des jetons LOCAUX bornés
// aux racines et repris sous [data-theme=dark]. Tailles de texte : px exacts des planches (le titre de carte .sec-t : taille, graisse et chasse de la coque (basis.js), aucune surcharge ici ; le chiffre .sec-n, propre à l'app, garde son jeton) ; rayons et marges : px du canvas.

const RACINES = [".rf-log.rf-log-uk", ".rf-log.rf-log-fg"];
/** Contenu sous la racine, hors bandeau de la coque : « R>:not(bandeau) sel » et « R>sel ». */
const l = (sous, racines = RACINES) => racines.flatMap((r) => sous.split(",").map((s) => s.trim()).flatMap((s) => [
  `${r}>:not(.mod-kopf):not(.mod-bereiche) ${s}`, `${r}>${s}`])).join(",");
/** Seulement un enfant direct de la racine. */
const d = (sous, racines = RACINES) => racines.flatMap((r) => sous.split(",").map((s) => `${r}>${s.trim()}`)).join(",");
const UK = [".rf-log.rf-log-uk"];
const FG = [".rf-log.rf-log-fg"];

const SCHATTEN = "0 1px 2px color-mix(in srgb,var(--tinte) 4%,transparent),0 14px 36px -24px color-mix(in srgb,var(--tinte) 22%,transparent)";

export const REFONTE_LOGISTIK_CSS = `
/* == jetons locaux du canvas (planches 38-39), bornés aux deux racines == */
.rf-log{--rf-l-nacht:#1B2537;--rf-l-nacht-tx:#FFFFFF;--rf-l-papier:#FAF8F3;--rf-l-hell:#FFFBF0;--rf-l-goldrand:#E9D9AE;--rf-l-rand:#D9D3C6;--rf-l-feld:color-mix(in srgb,var(--rf-l-neu-tx) 65%,var(--rf-l-rand));--rf-l-neu-tx:#4B5563;--rf-l-seg-schatten:0 1px 2px rgba(28,32,39,.08)}
[data-theme=dark] .rf-log{--rf-l-nacht:#2F3C57;--rf-l-nacht-tx:#FFFFFF;--rf-l-papier:#171D27;--rf-l-hell:#26221A;--rf-l-goldrand:#5A4A26;--rf-l-rand:#3A4656;--rf-l-feld:color-mix(in srgb,var(--rf-l-neu-tx) 55%,var(--rf-l-rand));--rf-l-neu-tx:#A4AFBE;--rf-l-seg-schatten:0 1px 2px rgba(0,0,0,.4)}

/* == le jeu commun : cartes, en-têtes, tableaux, pastilles, boutons, champs == */
${l(".sec")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:20px;box-shadow:${SCHATTEN}}
${l(".sec>.sec-h")}{background:var(--flaeche);padding:14px 18px;gap:10px;min-height:0;align-items:center;border-bottom:1px solid var(--linie-weich)}
${l(".sec>.sec-h:after")}{display:none}
${l(".sec>.sec-h>.sec-n")}{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:32px;height:32px;padding:0;border-radius:10px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-md)}
${l(".sec>.sec-h>.sec-n>.sec-ic")}{width:32px;height:32px;border-radius:10px;background:transparent}
${l(".sec>.sec-h>.sec-t")}{padding:0;color:var(--tinte);line-height:1.3;text-shadow:none}
${l(".sec>.sec-sub")}{padding:12px 18px 0;color:var(--tx-muted);font-size:12.5px}
${l(".sec>.sec-b")}{padding:16px 18px}
${l(".kpi")}{display:flex;flex-direction:column;gap:8px;min-width:0;padding:18px 20px;background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;box-shadow:none}
${l(".kpi .kl")}{order:-1;margin:0;font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
@media screen and (min-width:621px){
 ${l(".tbl thead th")}{background:var(--rf-l-papier);color:var(--tx-muted);font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;padding:10px 12px;box-shadow:none;border-bottom:1px solid var(--linie)}
 ${l(".tbl td")}{padding:11px 12px;border-bottom:1px solid var(--linie-weich);vertical-align:middle}
 ${l(".tbl tbody tr:hover td")}{background:var(--rf-l-papier)}
}
${l(".wchip,.kf-chip")}{display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;white-space:nowrap;box-shadow:none;border:0}
${l(".wchip.green,.kf-chip.gruen")}{background:var(--st-ok-fl);color:var(--st-ok)}
${l(".wchip.amber,.kf-chip.orange")}{background:var(--st-warn-fl);color:var(--st-warn)}
${l(".wchip.red,.kf-chip.rot")}{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
${l(".wchip.blue,.kf-chip.blau")}{background:var(--st-info-fl);color:var(--st-info)}
${l(".wchip.slate,.kf-chip.slate,.kf-chip.grau")}{background:var(--st-neutral-fl);color:var(--rf-l-neu-tx)}
${l(".btn-ghost")}{min-height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--rf-l-rand);background:var(--flaeche);color:var(--tinte);font-size:13px;font-weight:600;box-shadow:none}
${l(".btn-ghost:hover:not(:disabled)")}{background:var(--rf-l-papier);border-color:var(--rf-l-rand)}
${l(".btn-ghost.sm")}{min-height:32px;font-size:12px}
${l(".btn-prim")}{min-height:40px;padding:0 18px;border-radius:12px;border:0;background:var(--akzent);color:var(--rf-l-nacht);font-size:13px;font-weight:650;box-shadow:none}
${l(".btn-dark")}{min-height:40px;padding:0 18px;border-radius:12px;border:0;background:var(--rf-l-nacht);color:var(--rf-l-nacht-tx);font-size:13px;font-weight:650;box-shadow:none}
${l(".inp,select,textarea")}{border-color:var(--rf-l-feld);border-radius:10px}
${l(".inp:hover:not(:disabled):not(:focus),select:hover:not(:disabled):not(:focus),textarea:hover:not(:disabled):not(:focus)")}{border-color:var(--rf-l-neu-tx)}
${l("div.hint:not(.orange)")}{background:var(--rf-l-papier);border:1px dashed var(--rf-l-rand);border-radius:12px;color:var(--tx-muted);font-size:12.5px;line-height:1.45;padding:10px 14px}
${l(".empty")}{background:transparent;border:1px dashed var(--rf-l-rand);border-radius:14px;color:var(--tx-muted)}
${l(".chip-pick")}{min-height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--rf-l-rand);background:var(--flaeche);color:var(--tinte);font-size:13px;font-weight:600;box-shadow:none}
${l(".chip-pick.on")}{background:var(--rf-l-hell);border-color:var(--rf-l-goldrand);color:var(--akzent-tx)}
/* l'onglet « seg » du canvas (Entscheidung/Bedarf, Vorschläge/Nicht optimiert) */
${d(".seg2")}{gap:2px;padding:3px;border:1px solid var(--linie);border-radius:10px;background:var(--rf-l-papier);box-shadow:none}
${d(".seg2>button")}{min-height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--tx-muted);font-size:13px;font-weight:600;box-shadow:none}
${d(".seg2>button.on")}{background:var(--flaeche);color:var(--tinte);box-shadow:var(--rf-l-seg-schatten)}
/* la carte intérieure (Szenarien, fiches) : blanche au filet tiède, sans liseré d'or */
${l(".uk-karte")}{background:var(--flaeche);border:1px solid var(--linie);border-radius:14px;box-shadow:none;padding:16px 18px}
${l(".uk-karte:hover")}{border:1px solid var(--linie);box-shadow:none}
${l(".uk-name")}{font-weight:650;color:var(--tinte)}

/* == 38 Unterkunft : « Neue Anfragen », Entscheidung, Bedarf == */
${d(".ukb-anfragen", UK)}{margin:0;padding:0;gap:0;border:1px solid var(--linie);border-radius:20px;background:var(--flaeche);box-shadow:${SCHATTEN}}
${d(".ukb-anfragen>.ukb-anfragen-kopf", UK)}{padding:14px 18px;border-bottom:1px solid var(--linie-weich)}
${d(".ukb-anfragen .ukb-anfragen-titel", UK)}{font-size:16px;font-weight:650;letter-spacing:0;color:var(--tinte)}
${d(".ukb-anfragen>.ukb-anfragen-liste", UK)}{padding:16px 18px;gap:12px}
${d(".ukb-anfragen>.ukb-anfragen-fuss", UK)}{padding:0 18px 16px}
${d(".ukb-anfragen .ukb-anfrage-gruppe", UK)}{padding:14px 16px;border-radius:14px;border:1px solid var(--linie);background:var(--flaeche)}
${d(".ukb-anfragen .ukb-anfrage-bau", UK)}{font-size:16px;font-weight:650;border-bottom-color:var(--linie-weich)}
${d(".ukb-anfragen .ukb-anfrage+.ukb-anfrage", UK)}{border-top:1px solid var(--linie-weich)}
${d(".ukb-anfragen .ukb-anfrage .ukb-kw", UK)}{background:var(--st-neutral-fl);color:var(--rf-l-neu-tx);font-weight:600}
${d(".ukb-anfragen .ukb-anfrage .wchip", UK)}{min-height:22px;padding:0 8px;font-size:12px;letter-spacing:0}
${l(".uke", UK)}{gap:16px}
${l(".uke-titel", UK)}{font-size:16px;font-weight:700;letter-spacing:-.01em;color:var(--tinte)}
${l(".uke-filter", UK)}{gap:8px}
${l(".uke-fall.card", UK)}{background:var(--flaeche);border:1px solid var(--linie);border-radius:16px;box-shadow:none;padding:16px 18px}
${l(".uke-fall-wer", UK)}{font-weight:650;color:var(--tinte)}
${l(".uke-fall-wo", UK)}{color:var(--tx-muted)}
${l(".uke-fall-mehr>summary,.uke-neu>summary", UK)}{border-radius:10px}
${l(".uke-fakten>div", UK)}{border-radius:14px;border-color:var(--linie);background:var(--rf-l-papier)}
${l(".uke-fakten dt", UK)}{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted)}
${l(".uke-suche,.uke-fest,.uke-bekannt", UK)}{border-radius:14px;border-color:var(--linie)}
${l(".uke-akt", UK)}{gap:8px}

/* == 39 Fahrgemeinschaften : Vorschläge, Szenarien == */
${d(".kf-lt-akt", FG)}{gap:10px;align-items:flex-end}
${l(".fg-empty", FG)}{padding:28px 18px}
${l(".fg-kpi", FG)}{border-radius:16px}

/* == Téléphone : 390 px sans débord, cibles de 44 px == */
@media screen and (max-width:620px){
 ${l(".table-scroll.tbl-karten>.tbl")}{display:block;max-height:62vh;overflow-y:auto;overscroll-behavior:auto}
 ${l(".sec")}{border-radius:16px}
 ${l(".sec>.sec-h")}{padding:12px 14px;flex-wrap:wrap}
 ${l(".sec>.sec-sub")}{padding:10px 14px 0}
 ${l(".sec>.sec-b")}{padding:14px}
 ${l(".btn-ghost,.btn-ghost.sm,.btn-prim,.btn-dark,.chip-pick")}{min-height:44px}
 ${d(".seg2>button")}{min-height:44px}
 ${l(".uk-karte")}{padding:12px 14px}
 ${d(".ukb-anfragen", UK)}{border-radius:16px}
 ${d(".ukb-anfragen>.ukb-anfragen-liste", UK)}{padding:12px 14px}
 ${d(".ukb-anfragen>.ukb-anfragen-kopf", UK)}{padding:12px 14px}
 ${d(".ukb-anfragen>.ukb-anfragen-fuss", UK)}{padding:0 14px 14px}
 ${l(".uke-fall.card", UK)}{padding:12px 14px}
}
@media print{${l(".sec")}{box-shadow:none}}
/* == ANKER-css-seite-fahrgemeinschaft == Le mot « Tag » tombait sous la ligne de son champ de date (le
   label en bloc, le champ en ligne : le mot se calait sur le bas du champ et le chevauchait). Le mot et son
   champ se tiennent maintenant sur une même ligne, centrés l un sur l autre. */
.shell .rf-log.rf-log-fg .kf-lt-akt>label.lbl:has(>.datum-feld){display:inline-flex;align-items:center;gap:var(--sp-2);margin:0;max-width:100%}
.shell .rf-log.rf-log-fg .kf-lt-akt>label.lbl>.datum-feld{flex:0 1 auto;min-width:0;max-width:calc(100% - 40px)}
/* ---- fin ANKER-css-seite-fahrgemeinschaft ---- */
/* 23.12 · CSS-BUERO lot 4. Fahrgemeinschaft : la carte du Zwilling décollée de la carte du dessus. */
@media(min-width:641px){.shell .content>.rf-log.rf-log-fg{margin-bottom:var(--sp-4)}}
/* 23.12 · CSS-BUERO lot 5. La carte du Zwilling décollée de la carte du dessus. */
@media(min-width:641px){.shell .content>.rf-log.rf-log-uk{margin-bottom:var(--sp-4)}}
/* 23.12 · CSS-BUERO (scène pleine). « Bedarf dieser und nächster Woche » : titres collés au bord de la carte, lien « Umkreis 30 km » en bleu du navigateur
   et sur deux lignes ; la légende et les groupes par chantier se touchaient. */
.shell .rf-log-uk [data-anker="unterkunft.wochenbedarf"]{padding:var(--sp-4)}
.shell .rf-log-uk [data-anker="unterkunft.wochenbedarf"]>h3{margin:0 0 var(--sp-3)}
.shell .rf-log-uk [data-anker="unterkunft.wochenbedarf.umkreis"]{color:var(--akzent-tx);font-weight:600;white-space:nowrap;text-underline-offset:3px}
.shell .rf-log-uk .ukb-legende{margin:var(--sp-2) 0 var(--sp-3)}
.shell .rf-log-uk .sec:has(.ukb-gruppe)+.sec{margin-top:var(--sp-3)}
/* 24.12 · C4 : Buchhaltung et Wochenbedarf collaient leur texte au bord de la carte ; au téléphone, leurs tableaux glissent au lieu d'être rognés. */
.shell .content [data-anker="unterkunft.buchhaltung"].kf-card,.shell .content [data-anker="unterkunft.wochenbedarf"].kf-card{padding:var(--sp-4)}
.shell .content [data-anker="unterkunft.buchhaltung"].kf-card>.row{margin:var(--sp-2) 0 var(--sp-3)}
@media screen and (max-width:40rem){.shell .content [data-anker="unterkunft.buchhaltung"].kf-card>.tbl,.shell .content [data-anker="unterkunft.wochenbedarf"].kf-card .tbl{display:block;max-width:100%;overflow-x:auto}}
/* CSS-TELEFON 24.12.2026 — les listes d'Unterkunft et des Fahrten défilent dans leur boîte (jusqu'à 120 000 px au téléphone avec soixante logements) ; une carte y fait deux écrans, donc dès la deuxième au téléphone */
@media screen and (max-width:620px){.shell .content :is(.uk-bereich,.fg-bereich) :is(.sec-b:has(>.uk-karte:nth-of-type(6)),.sec-b:has(>div:nth-child(12))){max-height:62vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}}
@media screen and (max-width:40rem){.shell .content :is(.uk-bereich,.fg-bereich) :is(.sec-b:has(>.uk-karte~.uk-karte~.uk-karte),.lange-liste.lange-liste:has(>:nth-child(2))){max-height:62vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent}
 /* la semaine d'un logement : sept jours sur une rangée, plus sept lignes */
 .uk-wochen-haus .tbl.tbl-karten>tbody>tr{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
 .uk-wochen-haus .tbl.tbl-karten>tbody>tr>td{grid-column:1/-1}
 .uk-wochen-haus .tbl.tbl-karten>tbody>tr>td.r{grid-column:auto;display:flex;flex-direction:column;align-items:center;gap:.125rem;padding:.375rem 0;text-align:center}
 /* une date se lit en entier dans son champ */
 .shell .uk-karte .tbl-karten td>.datum-feld.inp.cell{flex:0 1 11rem;width:11rem;min-width:min(11rem,70%);max-width:none}
 .shell .uk-bereich .uk-karte .tbl.tbl-karten td[data-label]:last-child{justify-content:space-between}
 .shell .ukb-anfrage .ukb-kw{padding-inline:0}}
`;
