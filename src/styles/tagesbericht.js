// ============================================================
//  24.11.2026 · TAGESBERICHT — LA FEUILLE DU MODULE (Stufe A, lot A9, SUIVI 1065n).
//  Contrat : docs/tagesbericht/VERTRAG-STUFE-A.md §4 — les composants n'emploient QUE
//  ces classes tb-*. Même discipline que styles/modulPremium.js : UNIQUEMENT des jetons
//  (var(--…), color-mix) ; aucun hex, aucun rgba, aucun dégradé, aucun !important ;
//  aucune position fixe ou collante (une seule exception, nommée : la barre basse de la saisie éclair F1,
//  .tb-schnell-leiste, §19), aucun z-index, aucun transform, aucun filtre ;
//  aucun bloc d'impression (charte4b lit le retour d'impression de la maison).
//  Les ombres passent par --sh-1 / --sh-2 : elles changent avec le thème.
//
//  L'ENTÊTE (ordre du propriétaire, n°1058) : le module annonce ses onglets à la bande du
//  Ressort ; tb-kopf n'est qu'une LIGNE de titre discrète, jamais une scène.
//
//  LES COULEURS. Les 12 couleurs de registre (REGISTERFARBEN) et les 10 statuts
//  (STATUS_KEYS) sont des VARIABLES LOCALES posées par leur classe :
//    .tb-farbe-<key>  → --tb-farbe (trait, monogramme), --tb-farbe-fl (aplat pâle)
//    .tb-status-<key> → --tb-st (encre), --tb-st-fl (aplat), --tb-st-rand (liseré)
//  Chacune est un color-mix des jetons de statut de la maison (--st-info, --st-ok,
//  --st-warn, --st-gefahr, --st-neutral, --akzent-tx, --tinte). Ces jetons s'inversent
//  en sombre : le mélange suit le thème sans une ligne de plus. Contraste ≥ 4,5:1 de
//  l'encre sur la surface et sur son aplat, clair ET sombre : mesuré au banc
//  (src/modules/tagesbericht/__tests__/styles.test.js), sur la feuille construite.
//
//  LE BALISAGE ATTENDU (pour A4–A8) :
//   · tb-monat : le cadre (div) d'une <table role=grid> (thead tr.tb-monat-kopf ; td > button.tb-monat-tag ;
//     td.tb-kw-seite > button.tb-knopf) et de sa légende ; tb-jahr-monat : la liste des douze mois
//     (li > button.tb-jahr-zelle) ; tb-kw : p + div[role=toolbar] > button.tb-kw-tag (lot A9b, 24.11).
//     Une <table class="tb-monat"> marche aussi.
//   · tb-matrix / tb-teamkal : le CADRE qui défile ; tb-matrix-zeile / tb-teamkal-zeile
//     = une rangée (<tr> ou bloc) ; la 1re cellule porte le nom.
//   · tb-spiegel-balken : des <span> enfants portant tb-status-<key>, largeur en ligne en %.
//   · tb-feld-text : le select de statut, les champs d'heure et les textareas (A4).
//   · tb-matrix-zelle peut être un <button> (A6) : il est remis à zéro, le focus reste visible.
//   · ajoutées après le contrat (demandes A4/A6) : tb-filter-liste, tb-hinweis--zukunft.
//   · tb-kw-fortschritt : un <progress> ou un bloc dont l'enfant porte la largeur.
//   · tb-reiter : la rangée d'onglets (boutons enfants) ; l'actif porte tb-reiter-aktiv.
//   · B (dialogue, clé tagesbericht:dialog) : tb-dialog*, tb-funktion--weitergabe (§22, posée avant les §18, 21, 19 et la §17 qui reste la dernière) ;
//   · D3 (Vertretung, clé tagesbericht:vertretung) : tb-vertr* (§20, après 15, avant 16 bis, 22, 18, 21, 19, 27 et la 17).
//   · E1–E3 (Ziele, clé tagesbericht:ziele) : tb-ziel*, tb-ziele* (§16 bis, après 20, avant 22).
//   · Table des sections du module (intégration TB.2) : §19 F1, §20 D3, §21 G3, §22 B, §23 E4, §24 F3/F4, §25 G2,
//     §26 G1, §27 C1-c (Wochenvorrat) ; §16 bis E1–E3 ; la §17 reste la dernière.
//   · A11 (champ d'écriture) : tb-schreib*, tb-werkzeugleiste, tb-marker-<gelb|gruen|blau|rosa> (§16) ;
//     la feuille « Groß schreiben » est un <dialog> ouvert par showModal() : la couche haute du
//     navigateur la pose au-dessus de tout, sans position fixe ni z-index ici. button.tb-hinweis : 44 px.
//   · A+2 (Datenschutz, §18) : tb-datenschutz* (section > header + div de paragraphes + div d'actions),
//     tb-meine-daten (même cadre), tb-meine-daten-jahr (section d'une année), tb-meine-daten-tag (article d'un
//     jour), tb-korrektur (li, --geschwaerzt), button.tb-schwaerzen (44 px), tb-geschwaerzt (le champ vidé).
//   · D4 (Übergabe, §28) : section.tb-uebergabe > header.tb-uebergabe-kopf > h3 ; div.tb-uebergabe-gruppe > h4.tb-uebergabe-gruppe-titel
//     + article.tb-uebergabe-notiz > h5.tb-uebergabe-titel + p.tb-uebergabe-meta / p.tb-uebergabe-text (pre-wrap) /
//     div.tb-uebergabe-form (label.tb-feld-label + textarea.tb-feld-text + span.tb-uebergabe-zaehler) + div.tb-uebergabe-aktion ;
//     p.tb-uebergabe-hinweis (le rappel fixe « Bitte keinen Grund … »).
//   · F1 (saisie éclair, §19) : div.tb-status-puecke[role=radiogroup] > button.tb-status-puck[role=radio]
//     (--an = choisi, --zuletzt = entouré « wie zuletzt ») ; button.tb-knopf.tb-zeit-wieimmer ; section.tb-geplant-block >
//     header.tb-geplant-kopf + ul > li.tb-geplant-punkt (p.tb-geplant-text + div.tb-geplant-aktion) ; article.tb-thema--zu
//     > header > h4 > button.tb-thema-umschalter (+ span.tb-thema-vorschau) ; div.tb-schnell-leiste (sticky, bottom 0, au-dessus de .mobbar au téléphone —
//     statique au téléphone tant qu'un champ du jour a le focus) > span.tb-schnell-stand + div.tb-schnell-aktion ;
//     div.tb-konflikt-zwei > 2 div.tb-konflikt-spalte + div.tb-werkzeug ; div.tb-entwuerfe (span + button.tb-knopf).
//   · G3 (Lernen, §21, posée entre 18 et 19) : section.tb-lernen > header.tb-lernen-kopf (h3 + p.tb-lernen-meta) ; section.tb-lernen-gruppe
//     (h4.tb-lernen-gruppe-titel + ul.tb-lernen-liste > li.tb-lernen-vorschlag : p.tb-lernen-text, p.tb-lernen-meta,
//     div.tb-lernen-form (label.tb-feld), div.tb-lernen-aktion > button.tb-knopf[.tb-knopf-prim] = 44 px).
//   · C1-c (Wochenvorrat, §27) : section.tb-vorrat > div.tb-vorrat-kopf (h3 + span.tb-vorrat-unter) + div.tb-vorrat-funktion
//     (--vertretung ; h4) > div.tb-vorrat-thema > p.tb-vorrat-thema-titel + ul.tb-vorrat-liste > li.tb-vorrat-fall
//     (--rot|--orange|--info) > span.tb-vorrat-text / -meta / -aufgabe + div.tb-vorrat-aktion (button.tb-knopf 44 px,
//     JosanWahl.tb-feld-text, pleine ligne, 44 px par sa règle de §7) ; p.tb-vorrat-meldung, p.tb-vorrat-quelle.
//   · G1 (Aufträge, §26, posée entre 15 et 18 : avant 19 et 17) : section.tb-auftrag > header.tb-auftrag-kopf + ul.tb-auftrag-liste > li.tb-auftrag-karte
//     (--vertretung) > p.tb-auftrag-titel + p.tb-auftrag-meta (span.tb-auftrag-zustand--<ueberfaellig|ohne-quittung|
//     uebernommen>) + div.tb-auftrag-aktion (boutons 44 px) ; div.tb-auftrag-form (div.tb-auftrag-frist) ;
//     ul.tb-auftrag-uebersicht (la tuile par fonction).
//   · F2 (Vorschlag, §30 — §27 de la r3, renuméroté à l'intégration TB.2 : 27 est C1-c, 29 est A+2b, posée entre 18 et 21) : section.tb-vorschlag > header.tb-vorschlag-kopf (h3, span.tb-vorschlag-marke, button) +
//     div.tb-vorschlag-quelle (h4 + ul.tb-vorschlag-liste > li.tb-vorschlag-zeile : span.tb-vorschlag-text,
//     span.tb-vorschlag-ziel, span.tb-vorschlag-aktion > button.tb-knopf 44 px) ; span.tb-herkunft = « aus Vorschlag »
//     près du label d'un champ. Le « proposé » se voit par le trait TIRETÉ (pas de dégradé : banc ②).
//   · F3/F4 (Josan, dictée, §24, posée entre 18 et 21) : tb-josan* (section > header + p + div.tb-werkzeug + groupes ul > li.tb-josan-zeile),
//     tb-diktat* (div sous un champ : boutons 44 px, accord, texte provisoire en tx-muted italique).
//   · A+2b (Angaben Art. 13, §29 — table commune : 19 F1 … 28 D4 ; posée entre 21 et 19) : section.tb-angaben > header.tb-angaben-kopf (h3 + p.tb-angaben-meta) ;
//     p.tb-angaben-stand(--voll|--offen) ; form.tb-angaben-form (label.tb-feld > input.tb-feld-text) ; div.tb-angaben-aktion >
//     button.tb-knopf[.tb-knopf-prim] = 44 px ; div.tb-angaben-vorschau.tb-datenschutz-text ; div.tb-angaben-meldung ; p.tb-angaben-ok.
// ============================================================
import { REGISTERFARBEN, STATUS, STATUS_KEYS } from "../modules/tagesbericht/konstanten.js";
import { schriftVariablenCss } from "../modules/tagesbericht/schrift.js";   // lot « Schrift » (§31)

/** Un mélange : [espace, A, part de A en %, B]. A et B sont des jetons (sans « -- ») ou
 *  un autre mélange. oklch garde la saturation (teintes franches), oklab les gris. */
const mix = ([raum, a, p, b]) => (a === b || p === 100 ? farbe(a) : `color-mix(in ${raum},${farbe(a)} ${p}%,${farbe(b)})`);
const farbe = (x) => (typeof x === "string" ? `var(--${x})` : mix(x));

/** Les 12 couleurs de registre, en teintes de la maison. */
export const TB_REGISTER_MISCHUNG = Object.freeze({
  tuerkisblau: ["oklch", "st-info", 50, "st-ok"],
  bernstein: ["oklch", "st-warn", 80, "akzent-tx"],
  kupfer: ["oklch", "st-gefahr", 50, "st-warn"],
  rubin: ["oklch", "st-gefahr", 90, "st-info"],
  magenta: ["oklab", ["oklch", "st-gefahr", 48, "st-info"], 75, "tinte"],
  amethyst: ["oklch", "st-info", 74, "st-gefahr"],
  saphir: ["oklch", "st-info", 85, "tinte"],
  smaragd: ["oklch", "st-ok", 85, "st-info"],
  olivgruen: ["oklch", "st-warn", 50, "st-ok"],
  himbeere: ["oklch", "st-gefahr", 68, "st-info"],
  bronze: ["oklab", "akzent-tx", 70, "st-neutral"],
  schiefer: ["oklab", "st-neutral", 75, "st-info"],
});

/** Les 10 statuts d'un jour : chacun sa teinte, aucune n'en double une autre. */
export const TB_STATUS_MISCHUNG = Object.freeze({
  buero: ["oklch", "st-info", 100, "st-info"],
  einsatz: ["oklch", "st-warn", 60, "st-gefahr"],
  aussendienst: ["oklch", "st-info", 50, "st-ok"],
  bereitschaft: ["oklab", ["oklch", "st-gefahr", 48, "st-info"], 80, "tinte"],
  schulung: ["oklch", "st-info", 74, "st-gefahr"],
  homeoffice: ["oklab", "st-neutral", 55, "st-ok"],
  urlaub: ["oklch", "st-ok", 100, "st-ok"],
  krank: ["oklch", "st-gefahr", 100, "st-gefahr"],
  frei: ["oklab", "st-neutral", 70, "tinte"],
  feiertag: ["oklch", "akzent-tx", 100, "akzent-tx"],
});
/** La part de l'encre dans l'aplat : plus forte en sombre, pour que l'aplat se voie. */
export const TB_FL_HELL = 14;
export const TB_FL_DUNKEL = 22;

const FARB_SEL = REGISTERFARBEN.map((f) => `.tb-farbe-${f.key}`);
/** Un statut colore sa pastille ET la case du calendrier : les quatre statuts du
 *  calendrier ont aussi leur modificateur tb-monat-tag--<statut>. */
const KAL_STATUS = ["feiertag", "urlaub", "krank", "frei"];
const statusSel = (k) => [`.tb-status-${k}`, ...(KAL_STATUS.includes(k) ? [`.tb-monat-tag--${k}`] : [])].join(",");
const STATUS_SEL = STATUS_KEYS.map(statusSel).join(",");

/** « .base.mod1,.base.mod2,… » : une liste à plat plutôt qu'un :is(), que le banc de cascade sait lire. */
const mitStatus = (basis) => [...KAL_STATUS.map((k) => `${basis}.tb-monat-tag--${k}`), ...STATUS_KEYS.map((k) => `${basis}.tb-status-${k}`)].join(",");

const FARB_CSS = REGISTERFARBEN.map((f) => `.tb-farbe-${f.key}{--tb-farbe:${mix(TB_REGISTER_MISCHUNG[f.key])}}`).join("\n");
const STATUS_CSS = STATUS_KEYS.map((k) => `${statusSel(k)}{--tb-st:${mix(TB_STATUS_MISCHUNG[k])}}`).join("\n");

/** Le Textmarker (A11) : quatre teintes de feutre, chacune un aplat de jeton sur la surface.
 *  [espace, jeton, part claire %, part sombre %] ; l'encre reste --tinte (≥ 4,5:1, mesuré au banc). */
export const TB_MARKER_MISCHUNG = Object.freeze({
  gelb: ["oklab", "akzent", 50, 46],
  gruen: ["oklab", "st-ok", 34, 32],
  blau: ["oklab", "st-info", 24, 40],
  rosa: ["oklab", "st-gefahr", 24, 44],
});
const markerMix = (k, p) => `color-mix(in ${TB_MARKER_MISCHUNG[k][0]},var(--${TB_MARKER_MISCHUNG[k][1]}) ${p}%,var(--flaeche))`;
const MARKER_KEYS = Object.keys(TB_MARKER_MISCHUNG);
const MARKER_CSS = [
  ...MARKER_KEYS.map((k) => `.tb-marker-${k}{--tb-mk:${markerMix(k, TB_MARKER_MISCHUNG[k][2])}}`),
  ...MARKER_KEYS.map((k) => `[data-theme=dark] .tb-marker-${k}{--tb-mk:${markerMix(k, TB_MARKER_MISCHUNG[k][3])}}`),
].join("\n");
const MARKER_SEL = MARKER_KEYS.map((k) => `.tb-marker-${k}`).join(",");

export const TAGESBERICHT_CSS = `
/* — 1 · Les couleurs locales : registre et statut — */
${FARB_CSS}
${FARB_SEL.join(",")}{--tb-farbe-fl:color-mix(in oklab,var(--tb-farbe) ${TB_FL_HELL}%,var(--flaeche));border-inline-start-color:var(--tb-farbe)}
[data-theme=dark] :is(${FARB_SEL.join(",")}){--tb-farbe-fl:color-mix(in oklab,var(--tb-farbe) ${TB_FL_DUNKEL}%,var(--flaeche))}
${STATUS_CSS}
${STATUS_SEL}{--tb-st-fl:color-mix(in oklab,var(--tb-st) ${TB_FL_HELL}%,var(--flaeche));--tb-st-rand:color-mix(in oklab,var(--tb-st) 35%,var(--flaeche));background:var(--tb-st-fl);color:var(--tb-st);border-color:var(--tb-st-rand)}
[data-theme=dark] :is(${STATUS_SEL}){--tb-st-fl:color-mix(in oklab,var(--tb-st) ${TB_FL_DUNKEL}%,var(--flaeche));--tb-st-rand:color-mix(in oklab,var(--tb-st) 45%,var(--flaeche))}
/* une classe de statut seule sur un élément de texte = une pastille */
:where(span,b,strong,small,em,mark,abbr,i):is(${STATUS_KEYS.map((k) => `.tb-status-${k}`).join(",")}){display:inline-flex;align-items:center;gap:var(--sp-1);padding:2px 10px;border:1px solid var(--tb-st-rand);border-radius:999px;font-size:var(--fs-xs);font-weight:650;line-height:1.5;white-space:normal;overflow-wrap:break-word}

/* — 2 · Le cadre du module — */
.tb-modul{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0;max-width:100%;box-sizing:border-box;color:var(--tinte);font-size:var(--fs-md);line-height:1.5;overflow-wrap:break-word;hyphens:auto}
.tb-modul :is(h1,h2,h3,h4,p){margin:0}
.tb-modul button{font:inherit}

/* L'entête : une ligne de titre, au gabarit des modules sous la bande du Ressort */
.tb-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--sp-1) var(--sp-4);min-width:0;padding:0 0 var(--sp-2);border-bottom:1px solid var(--linie)}
.tb-kopf-titel{margin:0;font-size:var(--fs-xl);font-weight:650;line-height:1.3;letter-spacing:-.012em;color:var(--tinte);overflow-wrap:break-word;text-wrap:balance}
.tb-kopf-unter{margin:0;font-size:var(--fs-sm);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.tb-leitsatz{margin:0;padding:var(--sp-1) 0 var(--sp-1) var(--sp-3);border-left:2px solid var(--akzent);font-size:var(--fs-sm);font-style:italic;line-height:1.5;color:var(--tx-body);text-wrap:pretty}

/* Les onglets : soulignés d'or, ils passent à la ligne plutôt que de couper un libellé */
.tb-reiter:not(button){display:flex;flex-wrap:wrap;gap:0 var(--sp-1);min-width:0;border-bottom:1px solid var(--linie)}
.tb-reiter>button,button.tb-reiter{display:inline-flex;align-items:center;min-height:var(--tap);padding:var(--sp-2) var(--sp-3);margin-bottom:-1px;border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;color:var(--tx-muted);font-size:var(--fs-sm);font-weight:600;line-height:1.3;cursor:pointer;transition:color var(--tr-fix),border-color var(--tr-fix)}
.tb-reiter>button:hover,button.tb-reiter:hover{color:var(--tinte)}
.tb-reiter>button.tb-reiter-aktiv,.tb-reiter-aktiv,.tb-reiter>button[aria-selected=true]{color:var(--tinte);border-bottom-color:var(--akzent)}
/* banc 390 : button.tb-reiter (0,1,1) battait .tb-reiter-aktiv (0,1,0) — les onglets du Team et de « Mein Tagesbericht »
   sont des button.tb-reiter sous .tb-werkzeug (pas sous .tb-reiter) ; l'actif se marque ici, sous tagesbericht:design (k97p M3 tefy : AUS = le rendu d'hier) */
.tb-modul[data-design] button.tb-reiter.tb-reiter-aktiv,.tb-modul[data-design] button.tb-reiter[aria-selected=true]{color:var(--tinte);border-bottom-color:var(--akzent)}

/* La barre d'outils et les boutons */
.tb-werkzeug{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.tb-knopf,.tb-knopf-prim{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-2);min-height:var(--tap);min-width:var(--tap);padding:var(--sp-2) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie-stark);border-radius:999px;background:var(--flaeche);color:var(--tinte);font-size:var(--fs-sm);font-weight:600;line-height:1.25;text-align:center;white-space:normal;cursor:pointer;transition:background-color var(--tr-fix),border-color var(--tr-fix),box-shadow var(--tr-fix)}
.tb-knopf:hover{border-color:color-mix(in oklab,var(--akzent) 55%,var(--linie-stark));background:color-mix(in oklab,var(--akzent) 6%,var(--flaeche))}
.tb-knopf-prim{border-color:var(--akzent);background:var(--akzent);color:var(--akzent-tinte);font-weight:650;box-shadow:var(--sh-1)}
.tb-knopf-prim:hover{background:color-mix(in oklab,var(--akzent) 88%,var(--akzent-tinte));border-color:color-mix(in oklab,var(--akzent) 88%,var(--akzent-tinte))}
:is(.tb-knopf,.tb-knopf-prim):disabled{cursor:not-allowed;opacity:.6}
.tb-modul :is(button,a,select,input,textarea,[tabindex]):focus-visible{outline:2px solid var(--fokus);outline-offset:2px}

/* — 3 · La navigation de période — */
.tb-navi{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.tb-navi>:not(.tb-navi-pfeil):not(.tb-navi-heute){flex:1 1 10rem;min-width:0;font-size:var(--fs-lg);font-weight:650;text-align:center;font-variant-numeric:tabular-nums}
.tb-navi-pfeil{display:inline-grid;place-items:center;width:var(--tap);height:var(--tap);flex:0 0 auto;padding:0;border:1px solid var(--linie-stark);border-radius:50%;background:var(--flaeche);color:var(--tinte);font-size:var(--fs-lg);line-height:1;cursor:pointer;transition:border-color var(--tr-fix),background-color var(--tr-fix)}
.tb-navi-pfeil:hover{border-color:var(--akzent);background:color-mix(in oklab,var(--akzent) 6%,var(--flaeche))}
.tb-navi-heute{display:inline-flex;align-items:center;min-height:var(--tap);padding:0 var(--sp-4);border:1px solid color-mix(in oklab,var(--akzent) 55%,var(--linie));border-radius:999px;background:color-mix(in oklab,var(--akzent) 8%,var(--flaeche));color:var(--akzent-tx);font-size:var(--fs-sm);font-weight:650;cursor:pointer}

/* — 4 · L'année : douze mois en cartes — */
/* balisage (JahrAnsicht.jsx) : div.tb-jahr > ul.tb-jahr-monat (les douze) > li > button.tb-jahr-zelle.tb-heat-n
   (strong = le mois, span = les heures, span = la quote) ; puis ul.tb-legende */
.tb-jahr{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.tb-jahr-monat{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,9.5rem),1fr));gap:var(--sp-2);min-width:0;margin:0;padding:0;list-style:none}
.tb-jahr-monat>li{display:flex;min-width:0;margin:0;padding:0}
.tb-jahr-zelle{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:2px;width:100%;min-width:0;min-height:4.5rem;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-xs);font-variant-numeric:tabular-nums;line-height:1.3;text-align:left;cursor:pointer;transition:border-color var(--tr-fix),box-shadow var(--tr-fix)}
.tb-jahr-zelle:hover{border-color:color-mix(in oklab,var(--akzent) 55%,var(--linie));box-shadow:var(--sh-1)}
.tb-jahr-zelle>strong{font-size:var(--fs-sm);font-weight:700;overflow-wrap:break-word;max-width:100%}
.tb-jahr-zelle>span{white-space:nowrap}
.tb-jahr-zelle>span:last-child{font-size:var(--fs-md);font-weight:700}
.tb-jahr-zelle[aria-current]{border-color:var(--akzent);box-shadow:inset 0 0 0 1px var(--akzent)}

/* — 5 · Le mois : la grille des jours, la colonne KW — */
/* balisage (MonatKalender.jsx) : div.tb-monat > table[role=grid] (thead tr.tb-monat-kopf : 7 jours + KW ;
   tbody : 7 td > button.tb-monat-tag, puis td.tb-kw-seite > button.tb-knopf) ; puis ul.tb-legende sous la table */
.tb-monat{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%}
.tb-monat>table,table.tb-monat{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:4px;margin:0}
.tb-monat>table :is(th,td){padding:0;border:0;background:transparent;vertical-align:top}
.tb-monat-kopf{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;text-align:center;color:var(--tx-muted)}
.tb-monat-kopf>th{padding:var(--sp-1) 0;font-weight:700;text-align:center}
.tb-monat-kopf>th:last-child{width:6.5rem}
/* toutes les cases d'une semaine à la même hauteur : la cellule a une hauteur (1px, étirée par la rangée), le bouton la remplit */
.tb-monat>table td{height:1px}
.tb-monat td>.tb-monat-tag,.tb-kw-seite>.tb-knopf{width:100%;height:100%}
.tb-kw-seite{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.02em;color:var(--akzent-tx);font-variant-numeric:tabular-nums}
.tb-kw-seite:not(td){display:grid;place-items:center;min-height:var(--tap)}
td.tb-kw-seite{vertical-align:middle}
.tb-kw-seite>.tb-knopf{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:100%;min-width:var(--tap);min-height:max(var(--tap),3.5rem);padding:var(--sp-1) 2px;border-radius:10px;font-size:var(--fs-3xs);line-height:1.2;white-space:normal;text-align:center}
.tb-kw-seite>.tb-knopf>:first-child{color:var(--akzent-tx);font-weight:700;white-space:nowrap}
.tb-kw-seite :is(.tb-kw-fortschritt,.tb-kw-stunden){font-size:var(--fs-3xs);font-weight:600;color:var(--tx-body);white-space:normal}
.tb-monat-tag{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:2px;min-width:0;min-height:max(var(--tap),3.5rem);padding:4px 5px;box-sizing:border-box;border:1px solid var(--linie);border-radius:10px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:600;overflow-wrap:break-word;font-variant-numeric:tabular-nums;text-align:left;line-height:1.2;cursor:pointer;transition:border-color var(--tr-fix),box-shadow var(--tr-fix)}
.tb-monat-tag:hover{border-color:color-mix(in oklab,var(--akzent) 55%,var(--linie))}
.tb-monat-tag--erfasst{border-color:color-mix(in oklab,var(--st-ok) 40%,var(--flaeche));background:color-mix(in oklab,var(--st-ok) 8%,var(--flaeche))}
.tb-monat-tag--offen{border-style:dashed;border-color:color-mix(in oklab,var(--st-warn) 60%,var(--flaeche))}
.tb-monat-tag--we{background:var(--flaeche-tief);color:var(--tx-muted)}
.tb-monat-tag--leer{border-color:transparent;background:transparent;color:var(--tx-muted);cursor:default;box-shadow:none}
.tb-monat-tag--heute{border-color:var(--akzent);box-shadow:inset 0 0 0 1px var(--akzent)}
${mitStatus(".tb-monat-tag")}{background:var(--tb-st-fl);border-color:var(--tb-st-rand);color:var(--tb-st)}
.tb-monat-tag.tb-monat-tag--heute{border-color:var(--akzent)}
.tb-monat-tag>small{font-size:var(--fs-3xs);font-weight:600;line-height:1.15}

/* — 6 · La bande KW : sept jours, la progression, les heures — */
/* balisage (KwLeiste.jsx) : section.tb-kw > p (tb-kw-fortschritt « x / n Tage » · tb-kw-stunden) + div[role=toolbar] > 7 button.tb-kw-tag */
.tb-kw{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-kw>p{margin:0;font-size:var(--fs-sm);color:var(--tx-body)}
.tb-kw>[role=toolbar]{display:grid;grid-template-columns:repeat(7,minmax(var(--tap),1fr));gap:4px;min-width:0;max-width:100%;overflow-x:auto}
.tb-kw-tag{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:var(--tap);min-height:max(var(--tap),3.75rem);padding:var(--sp-1) 2px;box-sizing:border-box;border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-xs);font-weight:600;font-variant-numeric:tabular-nums;text-align:center;line-height:1.2;overflow-wrap:break-word;hyphens:auto;cursor:pointer;transition:border-color var(--tr-fix)}
.tb-kw-tag:hover{border-color:color-mix(in oklab,var(--akzent) 55%,var(--linie))}
.tb-kw-tag:is(.tb-reiter-aktiv,[aria-current],[aria-pressed=true],[aria-selected=true]){border-color:var(--akzent);box-shadow:inset 0 0 0 1px var(--akzent)}
.tb-kw-tag.tb-monat-tag--erfasst{border-color:color-mix(in oklab,var(--st-ok) 40%,var(--flaeche));background:color-mix(in oklab,var(--st-ok) 8%,var(--flaeche))}
.tb-kw-tag.tb-monat-tag--offen{border-style:dashed;border-color:color-mix(in oklab,var(--st-warn) 60%,var(--flaeche))}
.tb-kw-tag.tb-monat-tag--we{background:var(--flaeche-tief);color:var(--tx-muted)}
${mitStatus(".tb-kw-tag")}{background:var(--tb-st-fl);border-color:var(--tb-st-rand);color:var(--tb-st)}
.tb-kw-tag.tb-monat-tag--heute{border-color:var(--akzent);box-shadow:inset 0 0 0 1px var(--akzent)}
.tb-kw-tag .tb-kw-stunden{font-size:inherit;white-space:normal}
progress.tb-kw-fortschritt{appearance:none;-webkit-appearance:none;display:block;width:100%;height:6px;border:0;border-radius:999px;background:var(--linie-weich);color:var(--akzent);overflow:hidden}
progress.tb-kw-fortschritt::-webkit-progress-bar{background:var(--linie-weich);border-radius:999px}
progress.tb-kw-fortschritt::-webkit-progress-value{background:var(--akzent);border-radius:999px}
progress.tb-kw-fortschritt::-moz-progress-bar{background:var(--akzent);border-radius:999px}
.tb-kw-fortschritt:not(progress){font-weight:650;color:var(--tinte);font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-kw-stunden{font-size:var(--fs-sm);font-weight:650;color:var(--tinte);font-variant-numeric:tabular-nums;white-space:nowrap}

/* — 7 · Le jour : l'éditeur, les blocs de fonction, les cartes de tâche — */
.tb-tag{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
.tb-tag-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0;padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1)}
.tb-tag-kopf>:first-child{flex:1 1 12rem;min-width:0;font-size:var(--fs-lg);font-weight:650;color:var(--tinte)}
.tb-tag-status{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.tb-tag-zeit{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0;font-variant-numeric:tabular-nums}
.tb-modul :is(.tb-tag-status,.tb-tag-zeit,.tb-stamm-form,.tb-werkzeug) :is(select,input:not([type=checkbox]):not([type=radio])){min-height:var(--tap);max-width:100%;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie-stark);border-radius:10px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);font-variant-numeric:tabular-nums}
.tb-tag-status>button{min-height:var(--tap);padding:var(--sp-2) var(--sp-3);border:1px solid var(--linie-stark);border-radius:999px;background:var(--flaeche);color:var(--tx-body);font-size:var(--fs-sm);font-weight:600;cursor:pointer}
.tb-tag-status>button:is(${STATUS_KEYS.map((k) => `.tb-status-${k}`).join(",")}){border-color:var(--tb-st-rand);background:var(--tb-st-fl);color:var(--tb-st)}
.tb-tag-status>button:is([aria-pressed=true],[aria-checked=true],.tb-reiter-aktiv){box-shadow:inset 0 0 0 1px currentColor;font-weight:700}
.tb-tag-stunden{display:inline-flex;align-items:center;min-height:2rem;padding:0 var(--sp-3);border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-sm);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-funktion{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;padding:var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--tb-farbe,var(--akzent));border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1)}
.tb-funktion-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-1) var(--sp-3);min-width:0;font-size:var(--fs-md);font-weight:700;letter-spacing:-.005em;color:var(--tinte)}
.tb-funktion-kopf>:not(:first-child){font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted)}
.tb-funktion--vertretung{border-style:dashed;border-inline-start-style:solid;background:color-mix(in oklab,var(--st-info) 4%,var(--flaeche))}
.tb-thema{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche-hoch)}
[data-theme=dark] .tb-thema{border-color:var(--linie)}
.tb-thema-kopf{display:flex;align-items:flex-start;gap:var(--sp-2);min-width:0;font-size:var(--fs-md);font-weight:650;line-height:1.4;color:var(--tinte);white-space:normal;overflow-wrap:break-word;text-wrap:pretty}
.tb-thema-kopf>:not(.tb-thema-nr){flex:1 1 auto;min-width:0}
.tb-thema-nr{display:inline-grid;place-items:center;flex:0 0 auto;min-width:1.6rem;height:1.6rem;padding:0 4px;box-sizing:border-box;border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums}
.tb-feld{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.tb-feld-label{font-size:var(--fs-xs);font-weight:650;letter-spacing:.01em;color:var(--tx-body);overflow-wrap:break-word}
.tb-feld-text{display:block;width:100%;min-height:var(--tap);max-width:100%;min-width:0;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie-stark);border-radius:10px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);line-height:1.5;font-variant-numeric:tabular-nums;transition:border-color var(--tr-fix),box-shadow var(--tr-fix)}
textarea.tb-feld-text{min-height:5.5rem;resize:vertical;font-variant-numeric:normal}
select.tb-feld-text{cursor:pointer}
:is(.tb-tag-zeit,.tb-tag-status,.tb-werkzeug,.tb-tag-kopf)>.tb-feld-text,:is(.tb-tag-zeit,.tb-tag-status)>label>.tb-feld-text{display:inline-block;width:auto;flex:1 1 7.5rem}
[data-theme=dark] .tb-feld-text{color-scheme:dark}
.tb-feld-text:focus{border-color:var(--fokus)}
.tb-feld-text:focus-visible{outline:2px solid var(--fokus);outline-offset:1px}
.tb-feld-text:is([readonly],:disabled){background:var(--flaeche-tief);color:var(--tx-body);resize:none;cursor:default}
:is(.tb-tag-zeit,.tb-tag-status)>label{display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2);min-width:0}
.tb-feld-text::placeholder{color:var(--tx-muted)}
/* TB-3 (verdicts C-c7ed00c n° 1, G1-9decd87 n° 2) : JosanWahl.tb-feld-text — la classe tombe sur l'ENVELOPPE div.jw, pas
   sur le bouton ; son cadre de champ entourait la pilule .jw-knopf, qui a déjà le sien (double cadre). L'enveloppe garde
   sa place (bloc, pleine ligne) et perd son cadre : un seul cadre, celui du bouton. Aucun jeton neuf, rien à redire en sombre. */
.jw.tb-feld-text{padding:0;border:0;border-radius:0;background:transparent}
.tb-hinweis{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted);text-wrap:pretty}
/* un hinweis qui s'ouvre d'un geste (A5, « Wer liest meinen Bericht? ») : un lien calme de 44 px */
button.tb-hinweis{display:inline-flex;align-items:center;align-self:flex-start;min-height:var(--tap);padding:0;border:0;background:transparent;color:var(--tx-muted);font:inherit;font-size:var(--fs-xs);text-align:left;text-decoration:underline;text-underline-offset:.2em;cursor:pointer}
button.tb-hinweis:hover{color:var(--tinte)}
button.tb-hinweis:focus-visible{outline:2px solid var(--fokus);outline-offset:2px;border-radius:4px}
/* le jour futur, en lecture : un bandeau calme, couleur d'information */
.tb-hinweis--zukunft{padding:var(--sp-2) var(--sp-3);border:1px solid color-mix(in oklab,var(--st-info) 30%,var(--flaeche));border-inline-start:3px solid var(--st-info);border-radius:10px;background:var(--st-info-fl);color:var(--st-info);font-size:var(--fs-sm);font-weight:600}
.tb-fehler{margin:0;padding:var(--sp-2) var(--sp-3);border:1px solid color-mix(in oklab,var(--st-gefahr) 30%,var(--flaeche));border-inline-start:3px solid var(--st-gefahr);border-radius:10px;background:var(--st-gefahr-fl);color:var(--st-gefahr);font-size:var(--fs-sm);font-weight:600;line-height:1.45}
.tb-gespeichert{display:inline-flex;align-items:center;gap:var(--sp-1);padding:2px 10px;border-radius:999px;background:var(--st-ok-fl);color:var(--st-ok);font-size:var(--fs-xs);font-weight:650;animation:tb-auf var(--tr-ein) both}
.tb-nachgetragen{display:inline-flex;align-items:center;padding:1px 8px;border:1px solid color-mix(in oklab,var(--st-warn) 35%,var(--flaeche));border-radius:999px;background:var(--st-warn-fl);color:var(--st-warn);font-size:var(--fs-3xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
@keyframes tb-auf{from{opacity:0}to{opacity:1}}

/* — 8 · Les tuiles — */
.tb-kachel-reihe{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9.5rem),1fr));gap:var(--sp-3);min-width:0}
.tb-kachel{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1)}
.tb-kachel-wert{font-size:var(--fs-3xl);font-weight:700;line-height:1.1;letter-spacing:-.02em;color:var(--tinte);font-variant-numeric:tabular-nums;overflow-wrap:break-word}
.tb-kachel-label{font-size:var(--fs-xs);font-weight:600;line-height:1.35;color:var(--tx-muted);overflow-wrap:break-word}

/* — 9 · Les personnes : cartes au trait de registre, monogramme plein — */
.tb-personen{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr));gap:var(--sp-3);min-width:0}
.tb-person-karte{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--sp-1) var(--sp-3);min-width:0;min-height:var(--tap);padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--tb-farbe,var(--akzent));border-radius:var(--r-m);background:var(--flaeche);color:inherit;font:inherit;text-align:left;box-shadow:var(--sh-1);cursor:pointer;transition:border-color var(--tr-fix),box-shadow var(--tr-fix)}
.tb-person-karte:hover{box-shadow:var(--sh-2)}
.tb-person-karte>:not(.tb-monogramm):not(.tb-person-name):not(.tb-person-quote){grid-column:1/-1}
.tb-monogramm{display:inline-grid;place-items:center;flex:0 0 auto;width:2.5rem;height:2.5rem;border-radius:50%;background:var(--tb-farbe,var(--st-neutral));color:var(--flaeche);font-size:var(--fs-sm);font-weight:700;letter-spacing:.02em;line-height:1;text-transform:uppercase}
.tb-person-name{min-width:0;font-size:var(--fs-md);font-weight:650;line-height:1.3;color:var(--tinte);overflow-wrap:break-word}
.tb-person-quote{font-size:var(--fs-lg);font-weight:700;color:var(--tinte);font-variant-numeric:tabular-nums;white-space:nowrap}

/* — 10 · Les matrices : le cadre défile, jamais la page ; carte de chaleur à l'or — */
.tb-matrix{display:block;max-width:100%;min-width:0;overflow-x:auto;overflow-y:hidden;box-sizing:border-box;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);-webkit-overflow-scrolling:touch}
table.tb-matrix{border-collapse:separate;border-spacing:0}
/* TB-3 (point 5 du lot Design) : MonatsMatrix (div.tb-matrix[data-matrix], « Erfasste Tage / Arbeitsstunden je Monat »)
   — au PC, avec peu de mois, le tableau n'occupait qu'un sixième de sa carte. Il prend la largeur de son cadre ; les
   colonnes de mois et de sommes se répartissent, la colonne Person garde son plancher (9rem, 7.5rem au téléphone).
   Plus de mois que de place (téléphone) : le tableau reste plus large que 100 % et défile DANS le cadre (overflow-x). */
.tb-matrix[data-matrix]>table{width:100%}
.tb-matrix-zeile:not(tr){display:grid;grid-auto-flow:column;grid-template-columns:minmax(9rem,12rem);grid-auto-columns:minmax(3.25rem,1fr);width:max-content;min-width:100%}
.tb-matrix-zeile{border-bottom:1px solid var(--linie-weich)}
.tb-matrix-kopf{font-size:var(--fs-3xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tx-muted)}
.tb-matrix-kopf:not(tr):not(thead){display:grid;grid-auto-flow:column;grid-template-columns:minmax(9rem,12rem);grid-auto-columns:minmax(3.25rem,1fr);width:max-content;min-width:100%;border-bottom:1px solid var(--linie)}
.tb-matrix-kopf>*,:is(thead,tr).tb-matrix-kopf :is(th,td){padding:var(--sp-2);text-align:center;white-space:nowrap}
/* posée sur un <button> : le bouton est remis à zéro ; la chaleur, plus bas, garde son fond (button.tb-heat-n, même poids, plus tard).
   Posée sur une cellule (rangée TEAM GESAMT, N3 de TB.2) : « [data-theme=dark] td{color} » de la maison (0,1,1) battait
   .tb-heat-n (0,1,0) — texte clair sur l'or, 1,26:1. La chaleur d'une cellule de matrice se pose donc en .tb-matrix td.tb-heat-n. */
button.tb-matrix-zelle{margin:0;border:0;border-radius:0;background:transparent;color:inherit;font:inherit;cursor:pointer;width:100%;appearance:none;-webkit-appearance:none}
.tb-matrix-zelle:focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
.tb-matrix-zelle{min-width:3.25rem;min-height:var(--tap);padding:var(--sp-1) var(--sp-2);box-sizing:border-box;text-align:center;font-size:var(--fs-sm);font-weight:600;font-variant-numeric:tabular-nums;color:var(--tinte)}
.tb-matrix-zelle:not(td):not(th){display:grid;place-items:center}
:is(td,th).tb-matrix-zelle{vertical-align:middle;height:var(--tap)}
.tb-matrix-zeile>:first-child{min-width:9rem;padding:var(--sp-2) var(--sp-3);text-align:left;font-weight:650;white-space:normal;overflow-wrap:break-word}
.tb-matrix-zeile:not(tr)>:first-child{display:flex;align-items:center;justify-content:flex-start}
.tb-matrix-summe{font-weight:700;color:var(--tinte);background:var(--flaeche-tief);font-variant-numeric:tabular-nums}
button.tb-heat-0,.tb-matrix td.tb-heat-0,.tb-matrix th.tb-heat-0,.tb-heat-0{background:var(--flaeche-tief);color:var(--tx-muted)}
button.tb-heat-1,.tb-matrix td.tb-heat-1,.tb-matrix th.tb-heat-1,.tb-heat-1{background:color-mix(in oklab,var(--akzent) 20%,var(--flaeche));color:var(--tinte)}
button.tb-heat-2,.tb-matrix td.tb-heat-2,.tb-matrix th.tb-heat-2,.tb-heat-2{background:color-mix(in oklab,var(--akzent) 42%,var(--flaeche));color:var(--tinte)}
button.tb-heat-3,.tb-matrix td.tb-heat-3,.tb-matrix th.tb-heat-3,.tb-heat-3{background:color-mix(in oklab,var(--akzent) 70%,var(--flaeche));color:var(--akzent-tinte)}
button.tb-heat-4,.tb-matrix td.tb-heat-4,.tb-matrix th.tb-heat-4,.tb-heat-4{background:var(--akzent);color:var(--akzent-tinte)}
[data-theme=dark] .tb-heat-2,[data-theme=dark] .tb-matrix td.tb-heat-2,[data-theme=dark] .tb-matrix th.tb-heat-2{background:color-mix(in oklab,var(--akzent) 34%,var(--flaeche))}
[data-theme=dark] .tb-heat-3,[data-theme=dark] .tb-matrix td.tb-heat-3,[data-theme=dark] .tb-matrix th.tb-heat-3{background:color-mix(in oklab,var(--akzent) 78%,var(--flaeche))}

/* — 11 · Le miroir des statuts : barre empilée et légende — */
.tb-spiegel{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;overflow-x:auto;box-sizing:border-box}
.tb-spiegel-balken{display:flex;flex:0 0 auto;width:100%;min-width:12rem;height:14px;overflow:hidden;border-radius:999px;background:var(--linie-weich)}
.tb-spiegel-balken>*{display:block;flex:0 0 auto;min-width:0;height:100%;padding:0;box-sizing:border-box;border:0;border-radius:0;background:var(--tb-st,var(--tb-farbe,var(--st-neutral)))}
.tb-spiegel-balken>*+*{border-inline-start:2px solid var(--flaeche)}
.tb-legende{display:flex;flex-wrap:wrap;gap:var(--sp-2) var(--sp-4);margin:0;padding:0;list-style:none;font-size:var(--fs-xs);color:var(--tx-body)}
.tb-legende>*{display:inline-flex;align-items:center;gap:var(--sp-2);min-width:0}
.tb-legende-punkt{display:inline-block;flex:0 0 auto;width:10px;height:10px;padding:0;border:0;border-radius:50%;background:var(--tb-st,var(--tb-farbe,var(--st-neutral)))}
/* A7 : la légende reprend les modificateurs du calendrier */
.tb-legende-punkt.tb-monat-tag--erfasst{background:var(--st-ok)}
.tb-legende-punkt.tb-monat-tag--offen{background:transparent;border:1.5px dashed var(--st-warn)}
.tb-legende-punkt.tb-monat-tag--we{background:var(--flaeche-tief);border:1px solid var(--linie-stark)}
.tb-legende-punkt.tb-monat-tag--heute{background:transparent;box-shadow:inset 0 0 0 2px var(--akzent)}
.tb-legende-punkt.tb-monat-tag--leer{background:transparent;border:1px solid var(--linie)}
.tb-legende-punkt.tb-heat-0{background:var(--flaeche-tief);border:1px solid var(--linie-stark)}
.tb-legende-punkt.tb-heat-1{background:color-mix(in oklab,var(--akzent) 20%,var(--flaeche))}
.tb-legende-punkt.tb-heat-2{background:color-mix(in oklab,var(--akzent) 42%,var(--flaeche))}
.tb-legende-punkt.tb-heat-3{background:color-mix(in oklab,var(--akzent) 70%,var(--flaeche))}
.tb-legende-punkt.tb-heat-4{background:var(--akzent)}
/* un point qui porte un glyphe (● ○ ▶, MonatKalender) : le glyphe seul, à la couleur de l'état */
.tb-legende-punkt:not(:empty){width:auto;min-width:1em;height:auto;border:0;border-radius:0;background:transparent;box-shadow:none;font-size:var(--fs-sm);line-height:1;text-align:center;color:var(--tx-body)}
.tb-legende-punkt.tb-monat-tag--erfasst:not(:empty){color:var(--st-ok)}
.tb-legende-punkt.tb-monat-tag--offen:not(:empty){color:var(--st-warn)}
.tb-legende-punkt.tb-monat-tag--heute:not(:empty){color:var(--akzent-tx)}

/* — 12 · Le calendrier d'équipe : une rangée par personne, le cadre défile — */
.tb-teamkal{display:block;max-width:100%;min-width:0;overflow-x:auto;overflow-y:hidden;box-sizing:border-box;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);-webkit-overflow-scrolling:touch}
table.tb-teamkal{border-collapse:separate;border-spacing:2px}
.tb-teamkal-zeile:not(tr){display:grid;grid-auto-flow:column;grid-template-columns:minmax(9rem,12rem);grid-auto-columns:var(--tap);gap:2px;width:max-content;min-width:100%;padding:1px 0;border-bottom:1px solid var(--linie-weich)}
.tb-teamkal-name:not(td):not(th){display:flex}
.tb-teamkal-name{align-items:center;gap:var(--sp-2);min-width:9rem;min-height:var(--tap);padding:var(--sp-1) var(--sp-3);box-sizing:border-box;font-size:var(--fs-sm);font-weight:650;line-height:1.3;color:var(--tinte);white-space:normal;overflow-wrap:break-word}
.tb-teamkal-zelle{min-width:var(--tap);min-height:var(--tap);padding:0;box-sizing:border-box;border:1px solid var(--linie-weich);border-radius:8px;background:var(--flaeche);color:var(--tx-muted);font:inherit;font-size:var(--fs-3xs);font-weight:700;font-variant-numeric:tabular-nums}
.tb-teamkal-zelle:not(td):not(th){display:grid;place-items:center}
:is(td,th).tb-teamkal-zelle{vertical-align:middle;text-align:center;height:var(--tap)}
.tb-teamkal-zelle.tb-monat-tag--erfasst{border-color:color-mix(in oklab,var(--st-ok) 40%,var(--flaeche));background:color-mix(in oklab,var(--st-ok) 8%,var(--flaeche));color:var(--st-ok)}
.tb-teamkal-zelle.tb-monat-tag--offen{border-color:color-mix(in oklab,var(--st-warn) 60%,var(--flaeche));color:var(--st-warn)}
.tb-teamkal-zelle.tb-monat-tag--we{background:var(--flaeche-tief);color:var(--tx-muted)}
${mitStatus(".tb-teamkal-zelle")}{border-color:var(--tb-st-rand);background:var(--tb-st-fl);color:var(--tb-st)}
.tb-teamkal-zelle:is(button,[role=button]){cursor:pointer}
.tb-teamkal-zelle:is(button,[role=button]):hover{border-color:color-mix(in oklab,var(--akzent) 55%,var(--linie))}
/* A7 : la rangée et les cases d'en-tête portent tb-monat-kopf ; les cases de jour, les modificateurs du mois */
.tb-teamkal-zeile.tb-monat-kopf{padding:0;text-align:center}
.tb-teamkal-zelle.tb-monat-kopf{min-height:2rem;border-color:transparent;background:transparent;color:var(--tx-muted);font-weight:700;line-height:1.2;white-space:normal}
.tb-teamkal-zelle.tb-monat-tag--erfasst::after{content:"";width:7px;height:7px;border-radius:50%;background:var(--st-ok)}
.tb-teamkal-zelle.tb-monat-tag--offen{border-style:dashed}
.tb-teamkal-zelle.tb-monat-tag--heute{border-color:var(--akzent);box-shadow:inset 0 0 0 1px var(--akzent)}
.tb-teamkal-zelle .tb-nachgetragen{padding:0;border:0;background:transparent;color:var(--st-warn);font-size:var(--fs-lg);letter-spacing:0;line-height:1}

/* — 13 · Le référentiel (Stamm) — */
.tb-stamm{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--sp-4);min-width:0}
@media(min-width:1024px){.tb-stamm:has(>.tb-stamm-form){grid-template-columns:minmax(0,3fr) minmax(18rem,2fr);align-items:start}}
/* la liste filtrée sous les tuiles (A6) */
.tb-filter-liste{display:flex;flex-direction:column;min-width:0;max-width:100%;margin:0;padding:0;list-style:none;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1);overflow:hidden}
.tb-filter-liste>*{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-3);min-width:0;min-height:var(--tap);padding:var(--sp-2) var(--sp-4);box-sizing:border-box;border-bottom:1px solid var(--linie-weich);font-size:var(--fs-sm);color:var(--tinte);overflow-wrap:break-word}
.tb-filter-liste>:last-child{border-bottom:0}
.tb-filter-liste>:is(button,a){width:100%;border-top:0;border-right:0;border-left:0;background:transparent;color:inherit;font:inherit;text-align:left;text-decoration:none;cursor:pointer}
.tb-filter-liste>:is(button,a):hover{background:color-mix(in oklab,var(--akzent) 5%,var(--flaeche))}
.tb-stamm-liste{display:flex;flex-direction:column;min-width:0;margin:0;padding:0;list-style:none;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1);overflow:hidden}
.tb-stamm-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0;min-height:var(--tap);padding:var(--sp-2) var(--sp-4);box-sizing:border-box;border-bottom:1px solid var(--linie-weich);border-inline-start:3px solid var(--tb-farbe,transparent);font-size:var(--fs-sm);color:var(--tinte);overflow-wrap:break-word}
.tb-stamm-zeile:last-child{border-bottom:0}
.tb-stamm-zeile>:first-child{flex:1 1 12rem;min-width:0;font-weight:600}
/* banc 390 : le monogramme en tête de ligne (Stamm · Personen) reste rond — :first-child ne l'étire plus en ovale ; sous tagesbericht:design (k97p M3 tefy) */
.tb-modul[data-design] .tb-stamm-zeile>.tb-monogramm{flex:0 0 auto;font-weight:700}
.tb-stamm-zeile:is(button,[role=button]){width:100%;border-top:0;border-right:0;background:transparent;font:inherit;text-align:left;cursor:pointer}
.tb-stamm-zeile:is(button,[role=button]):hover{background:color-mix(in oklab,var(--akzent) 5%,var(--flaeche))}
.tb-stamm-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr));gap:var(--sp-3);min-width:0;padding:var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1)}
.tb-stamm-form label{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;font-size:var(--fs-xs);font-weight:650;color:var(--tx-body)}
.tb-stamm-form :is(input,select,textarea){width:100%}
.tb-stamm-form :is(input[type=checkbox],input[type=radio]){width:auto;accent-color:var(--akzent)}
.tb-stamm-form>:is(.tb-werkzeug,.tb-fehler,.tb-hinweis,button){grid-column:1/-1}

/* — 16 · Le champ d'écriture (A11) : grande zone, barre de forme, lecture formatée, feuille « Groß schreiben » — */
.tb-schreib{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-werkzeugleiste{display:flex;flex-wrap:nowrap;align-items:center;gap:2px;min-width:0;max-width:100%;padding:2px;box-sizing:border-box;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;border:1px solid var(--linie);border-radius:12px;background:var(--flaeche-tief)}
/* (0,2,0) : .tb-modul button{font:inherit} et .content textarea{min-height} ne l'emportent pas */
.tb-werkzeugleiste .tb-schreib-knopf{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;min-width:var(--tap);min-height:var(--tap);padding:0 var(--sp-2);box-sizing:border-box;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:600;line-height:1.2;white-space:nowrap;cursor:pointer;transition:background-color var(--tr-fix),border-color var(--tr-fix)}
.tb-schreib-knopf:hover{background:var(--flaeche)}
.tb-schreib-knopf:is([aria-pressed=true],[aria-expanded=true]){border-color:color-mix(in oklab,var(--akzent) 60%,var(--linie));background:var(--akzent-weich);color:var(--akzent-tx)}
.tb-schreib-knopf:focus-visible{outline:2px solid var(--fokus);outline-offset:-2px}
.tb-schreib-knopf:disabled{cursor:not-allowed;opacity:.6}
.tb-schreib-knopf--trenner{margin-inline-start:var(--sp-2)}
.tb-schreib-knopf>mark{padding:1px 5px;border-radius:4px}
.tb-werkzeugleiste .tb-schreib-farbe{padding:0 var(--sp-1)}
.tb-schreib .tb-schreib-text{display:block;width:100%;max-width:100%;min-width:0;min-height:calc(8 * 1.6em + 2 * var(--sp-3) + 2px);field-sizing:content;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie-stark);border-radius:12px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:max(1rem,var(--fs-md));line-height:1.6;overflow-wrap:break-word;resize:vertical;transition:border-color var(--tr-fix),box-shadow var(--tr-fix)}
[data-theme=dark] .tb-schreib-text{color-scheme:dark}
.tb-schreib-text:focus{border-color:var(--fokus)}
.tb-schreib-text:focus-visible{outline:2px solid var(--fokus);outline-offset:1px}
.tb-schreib-text:disabled{background:var(--flaeche-tief);color:var(--tx-body);resize:none;cursor:default}
.tb-schreib-text::placeholder{color:var(--tx-muted)}
.tb-schreib-zaehler{align-self:flex-end;font-variant-numeric:tabular-nums}
.tb-schreib-zaehler--nah{color:var(--st-warn);font-weight:650}
.tb-schreib-anzeige{min-width:0;color:var(--tinte);font-size:max(1rem,var(--fs-md));line-height:1.6;overflow-wrap:break-word}
.tb-schreib-anzeige>*{margin:0}
.tb-schreib-anzeige>*+*{margin-top:var(--sp-3)}
.tb-schreib-anzeige :is(p,li){white-space:pre-wrap}
.tb-schreib-anzeige strong{font-weight:700}
.tb-schreib-anzeige u{text-decoration-thickness:.08em;text-underline-offset:.16em}
.tb-schreib-anzeige--leer{color:var(--tx-muted)}
.tb-hinweis .tb-schreib-anzeige{display:inline-block;font-size:inherit;vertical-align:top}
.tb-schreib-liste{padding-inline-start:1.6em}
ul.tb-schreib-liste{list-style-type:"– "}
ol.tb-schreib-liste{list-style-type:decimal}
.tb-schreib-liste>li+li,.tb-schreib-check>li+li{margin-top:2px}
.tb-schreib-check{padding:0;list-style:none}
.tb-schreib-check>li{padding-inline-start:1.6em;text-indent:-1.6em}
.tb-schreib-check>li[data-erledigt=ja]{color:var(--tx-body)}
.tb-schreib-haken{display:inline-block;width:1.25em;text-indent:0;color:var(--akzent-tx)}
.tb-schreib-vorschau{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px dashed var(--linie-stark);border-radius:12px;background:var(--flaeche)}
${MARKER_CSS}
${MARKER_SEL}{padding:0 .12em;border-radius:.2em;background:var(--tb-mk);color:var(--tinte);box-decoration-break:clone;-webkit-box-decoration-break:clone}
/* la feuille « Groß schreiben » : un <dialog> en modale (couche haute du navigateur) qui couvre l'écran */
.tb-schreib-blatt{width:100%;max-width:100%;height:100%;max-height:100%;margin:0;padding:0;box-sizing:border-box;border:0;background:var(--flaeche);color:var(--tinte);overscroll-behavior:contain}
.tb-schreib-blatt[open]{display:flex;flex-direction:column;gap:var(--sp-3);padding:max(var(--sp-4),env(safe-area-inset-top)) max(var(--sp-4),env(safe-area-inset-right),calc((100% - 72rem) / 2)) max(var(--sp-4),env(safe-area-inset-bottom)) max(var(--sp-4),env(safe-area-inset-left),calc((100% - 72rem) / 2))}
[data-theme=dark] .tb-schreib-blatt{color-scheme:dark}
.tb-schreib-blatt-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-schreib-blatt-kopf>h2{flex:1 1 12rem;min-width:0;margin:0;font-size:var(--fs-lg);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-schreib-blatt-koerper{display:grid;grid-template-columns:minmax(0,1fr);grid-auto-rows:minmax(12rem,auto);gap:var(--sp-4);flex:1 1 auto;min-height:0;overflow-y:auto}
.tb-schreib-blatt-koerper>.tb-schreib-text{height:100%;min-height:12rem;field-sizing:fixed;resize:none}
.tb-schreib-blatt-koerper:not(.tb-schreib-blatt-koerper--zwei){grid-template-rows:minmax(12rem,1fr)}
@media(min-width:900px){.tb-schreib-blatt-koerper--zwei{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(12rem,1fr)}.tb-schreib-blatt-koerper--zwei>.tb-schreib-vorschau{overflow-y:auto}}

/* — Design TB.2 lot 2 (clé tagesbericht:design) · le jour au PC : TRAVAIL à gauche, CONTEXTE à droite (360 px) — */
.tb-zwei{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0;max-width:100%}
.tb-zwei-oben,.tb-zwei-unten{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
.tb-zwei-arbeit{min-width:0}
@media(min-width:1024px){.tb-zwei[data-tag="ja"]{display:grid;grid-template-columns:minmax(0,1fr) 360px;grid-template-areas:"arbeit oben" "arbeit unten";grid-template-rows:auto 1fr;column-gap:calc(2 * var(--sp-4));row-gap:var(--sp-4);align-items:start}.tb-zwei[data-tag="ja"]>.tb-zwei-arbeit{grid-area:arbeit}.tb-zwei[data-tag="ja"]>.tb-zwei-oben{grid-area:oben}.tb-zwei[data-tag="ja"]>.tb-zwei-unten{grid-area:unten}}
.tb-leitsatz-fuss{padding:var(--sp-4) 0 0;border-left:0;text-align:center;font-size:var(--fs-sm);color:var(--tx-muted)}

/* — Design TB.2 lot 3 (clé tagesbericht:design, Team) · MonatsMatrix : la colonne Person à gauche et bornée, les chiffres
   alignés à droite en chiffres tabulaires sous des en-têtes alignés comme eux — */
.tb-modul[data-design] .tb-matrix[data-matrix]>table :is(th,td),.tb-modul[data-design] .tb-matrix[data-matrix] button.tb-matrix-zelle{text-align:right;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-matrix[data-matrix]>table :is(th,td):first-child{text-align:left;width:14rem}
/* R2 (k97p M3, lots 5/6) : button.tb-matrix-zelle est une grille place-items:center (:340), où text-align ne bouge pas
   l'élément de grille — le chiffre se range à droite par justify-items, sous la clé seulement (AUS : centré comme hier) */
.tb-modul[data-design] .tb-matrix[data-matrix] button.tb-matrix-zelle{justify-items:end}

/* — Design TB.2 lot 4 (clé tagesbericht:design, Team › Stamm) : au PC, les onglets du Stamm sur toute la ligne et le
   formulaire dessous, pleine largeur — plus de colonne gauche vide à côté d'un formulaire tassé à droite — */
.tb-modul[data-design] .tb-stamm:has(>.tb-stamm-form){grid-template-columns:minmax(0,1fr)}

/* — Design TB.2 lot 7 (clé tagesbericht:design) · n° 17 : la Vertretung est BLEUE (--st-info) — trait, bord et aplat
   d'information, et la mention « Vertretung » en bleu sur blanc (≥ 4,5:1 en clair et en sombre), plus seulement 4 % —
   la couleur n'est jamais seule : le mot « Vertretung » reste. AUS : le bloc d'hier (CSS:272). */
.tb-modul[data-design] .tb-funktion--vertretung{border-color:color-mix(in oklab,var(--st-info) 45%,var(--tbd-card));background:var(--st-info-fl)}
/* — lot 7 · n° 18 : la palette Atelier (STYLE.md). M8 design3 (nettoyage) : les boutons, les cartes de fonction et les
   tâches viennent désormais de la couche commune --tbd-* (§A et §B du bloc « M8 design3 ») ; leurs anciennes règles d'ici
   (rayon 13, bord 1,5 px, faux dégradé d'or) y étaient toutes écrasées et sont retirées. — */

/* — lot 7 · n° 6 (Stamm › Zuordnungen : le Rang, la case « geteilt ») ; le n° 7 (« Übergabe-Notizen ») vit en §28 — */
.tb-modul[data-design] .tb-stamm-rang{flex:0 1 11rem;min-width:8rem}
.tb-modul[data-design] .tb-stamm-form label.tb-stamm-geteilt{flex-direction:row;align-items:center;align-self:end;min-height:var(--tap);font-size:var(--tbd-t-xs);color:var(--tinte)}
/* la liste du Stamm prend toute la ligne de sa grille (hier : une colonne de 13rem, le reste vide au bureau) */
.tb-modul[data-design] .tb-stamm-form>.tb-stamm-liste{grid-column:1/-1}
/* — lot 7 · n° 1 : au bureau (≥ 1024 px), les champs du jour gardent une largeur de lecture de 72 caractères environ (le
   texte s'écrit en 16 px, le cadre .tb-feld est en 13 px : 72ch × 16/13 = 72 signes du TEXTE ; 72ch nus couperaient la
   barre de forme), et
   les raccourcis clavier existants se disent sous le jour (au téléphone : rien) — */
.tb-modul[data-design] .tb-tasten{display:none}
@media(min-width:1024px){
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-arbeit .tb-feld{max-width:min(100%,calc(72ch * 16 / 13))}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"] .tb-tasten{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s1) var(--tbd-s4);margin:var(--tbd-s4) 0 0;font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tx-muted)}
  .tb-modul[data-design] .tb-tasten-titel{font-weight:700;letter-spacing:.08em;text-transform:uppercase}
  .tb-modul[data-design] .tb-tasten kbd{display:inline-block;min-width:1.5em;padding:0 4px;border:1px solid var(--linie-stark);border-radius:var(--tbd-r-s);background:var(--tbd-card);color:var(--tinte);font:inherit;font-weight:650;text-align:center}
}
.tb-modul[data-design] .tb-funktion--vertretung>.tb-funktion-kopf>.tb-hinweis{display:inline-flex;align-items:center;padding:2px var(--tbd-s2);border:1px solid color-mix(in oklab,var(--st-info) 45%,var(--tbd-card));border-radius:999px;background:var(--tbd-card);color:var(--st-info);font-weight:700}

/* — Design TB.2 lot 8 (clé tagesbericht:design) · la semaine en miniature (décision n° 1). Une case .tb-zwei-woche toujours
   là (vide hors vue Tag : rien) ; au bureau (≥ 1024 px) elle prend la colonne de contexte entre « oben » (Hinweis,
   Vertretung, Übergabe, Aufträge) et « unten » (Ziele) ; en une colonne elle suit le jour (ordre du DOM). Sept lignes
   ol > li > button de 44 px : jour, état (marque + mot), heures en chiffres tabulaires ; le jour affiché (aria-current)
   porte un liseré d'or plein et le gras — jamais la couleur seule. — */
.tb-modul[data-design] .tb-zwei-woche{min-width:0}
.tb-modul[data-design] .tb-zwei-woche:empty{display:none}
@media(min-width:1024px){
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]{grid-template-areas:"arbeit oben" "arbeit woche" "arbeit unten";grid-template-rows:auto auto 1fr}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-woche{grid-area:woche}
}
.tb-modul[data-design] .tb-miniwoche{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;max-width:100%;padding:var(--tbd-s4);box-sizing:border-box;border:1px solid var(--linie);border-radius:var(--tbd-r-l);background:var(--tbd-card);color:var(--tinte);box-shadow:var(--sh-1);overflow-wrap:break-word}
.tb-modul[data-design] .tb-miniwoche-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2);min-width:0}
.tb-modul[data-design] .tb-miniwoche-kw{min-height:var(--tap);font-size:var(--tbd-t-xs)}
.tb-modul[data-design] .tb-miniwoche-titel{margin:0;font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.08em;line-height:1.3;text-transform:uppercase;color:var(--tx-muted)}
.tb-modul[data-design] .tb-miniwoche-liste{display:flex;flex-direction:column;gap:var(--tbd-s1);min-width:0;margin:0;padding:0;list-style:none}
.tb-modul[data-design] .tb-miniwoche-liste>li{min-width:0;margin:0;padding:0}
.tb-modul[data-design] button.tb-miniwoche-tag{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(4.5em,auto);align-items:center;gap:var(--tbd-s2);width:100%;min-height:var(--tap);padding:var(--tbd-s1) var(--tbd-s3);box-sizing:border-box;border:1px solid transparent;border-radius:var(--tbd-r);background:transparent;color:var(--tinte);font:inherit;font-size:var(--tbd-t-xs);font-weight:500;font-variant-numeric:tabular-nums;line-height:1.3;text-align:left;cursor:pointer;transition:border-color var(--tr-fix),background-color var(--tr-fix)}
.tb-modul[data-design] button.tb-miniwoche-tag:hover{border-color:transparent;background:var(--tbd-line-weich)}
.tb-modul[data-design] button.tb-miniwoche-tag[data-zustand=erfasst]{border-color:transparent;background:transparent}
.tb-modul[data-design] button.tb-miniwoche-tag[data-zustand=offen]{border:1px dashed color-mix(in oklab,var(--tbd-warn) 45%,var(--tbd-card))}
.tb-modul[data-design] button.tb-miniwoche-tag[aria-current]{border:2px solid var(--tbd-or);background:var(--tbd-card);font-weight:700}
.tb-modul[data-design] .tb-miniwoche-datum{min-width:0}
.tb-modul[data-design] .tb-miniwoche-heute{font-weight:650;color:var(--akzent-tx)}
.tb-modul[data-design] .tb-miniwoche-zustand{white-space:nowrap;font-weight:650;color:var(--tx-muted)}
.tb-modul[data-design] [data-zustand=erfasst]>.tb-miniwoche-zustand{color:var(--st-ok)}
.tb-modul[data-design] [data-zustand=offen]>.tb-miniwoche-zustand{color:var(--st-warn)}
.tb-modul[data-design] .tb-miniwoche-stunden{justify-self:end;white-space:nowrap;color:var(--tbd-body)}
.tb-modul[data-design] .tb-miniwoche-summe{margin:0;font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tx-muted)}

/* — 31 · La Schrift du lecteur (lot « Schrift », 26.11.2026, clé tagesbericht:design seulement) — police et taille
   choisies par la personne (schrift.js : data-schrift / data-schriftgroesse du conteneur .tb-modul[data-design] → --tb-schrift,
   --tb-schriftgroesse) ; le libellé replié (.tb-thema-vorschau) et la ligne Geplant suivent en §19 ;
   UNE échelle pour la saisie ET la lecture : corps 16 px par défaut, interligne 1,5, pas réguliers entre paragraphes et
   points ; listes – / • / 1. / ☐ (tapées ou de la barre) alignées : la marque finit à 1,5em, le texte part à 1,75em.
   Le texte repris d'Excel garde ses octets : espaces multiples et retraits tapés se replient au rendu (pre-line). */
${schriftVariablenCss()}
.tb-modul[data-design] :is(.tb-schreib-text,.tb-schreib-anzeige){font-family:var(--tb-schrift);font-size:var(--tb-schriftgroesse);line-height:1.5;letter-spacing:normal}
.tb-modul[data-design] .tb-schreib .tb-schreib-text{min-height:6rem}
/* la garde iOS de la maison (styles.js, :not(#ios-zoom), --fs-xl = 17 px) figeait le champ à 17 px quelle que soit la taille :
   ici, la taille choisie, jamais sous 16 px (pas de zoom iOS) — Klein reste 16 px au champ du téléphone */
@media(max-width:1024px),(pointer:coarse){.tb-modul[data-design] .tb-schreib .tb-schreib-text:not(#ios-zoom){font-size:max(1rem,var(--tb-schriftgroesse))}}
.tb-modul[data-design] .tb-hinweis .tb-schreib-anzeige{font-size:inherit}
.tb-modul[data-design] .tb-schreib-anzeige>*+*{margin-top:.75em}
.tb-modul[data-design] .tb-schreib-anzeige>[data-fortsetzung]{margin-top:.25em}
.tb-modul[data-design] .tb-schreib-anzeige :is(p,li){white-space:pre-line}
.tb-modul[data-design] .tb-schreib-anzeige :is(.tb-schreib-liste,.tb-schreib-check){padding-inline-start:1.5em}
.tb-modul[data-design] .tb-schreib-anzeige .tb-schreib-liste>li{padding-inline-start:.25em}
.tb-modul[data-design] .tb-schreib-anzeige ul.tb-schreib-liste{list-style-type:"–"}
.tb-modul[data-design] .tb-schreib-anzeige ol.tb-schreib-liste{list-style-type:decimal}
.tb-modul[data-design] .tb-schreib-anzeige ul.tb-schreib-liste[data-getippt=punkt]{list-style-type:"•"}
.tb-modul[data-design] .tb-schreib-anzeige .tb-schreib-liste>li::marker{font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-schreib-anzeige .tb-schreib-check{padding-inline-start:0}
.tb-modul[data-design] .tb-schreib-anzeige .tb-schreib-check>li{padding-inline-start:1.75em;text-indent:-1.75em}
.tb-modul[data-design] .tb-schreib-anzeige .tb-schreib-haken{width:1.5em;margin-inline-end:.25em;text-align:end;text-indent:0}
.tb-modul[data-design] .tb-schreib-anzeige :is(.tb-schreib-liste,.tb-schreib-check)>li+li{margin-top:.25em}
.tb-modul[data-design] .tb-schreib-anzeige mark{padding:.04em .2em;border-radius:.25em}
.tb-modul[data-design] .tb-thema-kopf{font-family:var(--tb-schrift);font-size:var(--tb-schriftgroesse);font-weight:650;line-height:1.35;letter-spacing:-.01em;align-items:center;gap:var(--tbd-s3)}
.tb-modul[data-design] .tb-thema-kopf>.tb-thema-nr{min-width:28px;height:28px;border-radius:var(--tbd-r-s);background:var(--tbd-line-weich);color:var(--tbd-body);font-family:inherit;font-size:max(var(--tbd-t-xs),calc(var(--tb-schriftgroesse) * .75));font-weight:650}
.tb-modul[data-design] .tb-thema .tb-feld-label{font-family:var(--tb-schrift);font-size:max(var(--tbd-t-xs),calc(var(--tb-schriftgroesse) * .8125));line-height:1.4}
.tb-modul[data-design] .tb-thema .tb-feld-label{font-weight:650;letter-spacing:.01em;color:var(--tbd-body)}
.tb-modul[data-design] .tb-schriftwahl{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--tbd-s1) var(--tbd-s2);min-width:0;max-width:100%;font-size:var(--tbd-t-xs);line-height:1.3;color:var(--tbd-body)}
.tb-modul[data-design] .tb-schriftwahl-label{font-weight:650}
.tb-modul[data-design] .tb-schriftwahl>.jw{flex:0 1 auto;width:auto;min-width:0;max-width:100%}
.tb-modul[data-design] .tb-schriftwahl .jw-knopf{min-width:0;min-height:var(--tap);font-size:var(--tbd-t-xs)}
/* — M9 schrift2 (demande de la GF, clé tagesbericht:design) · « Schrift » et « Größe » dans CHAQUE Kasten : une rangée
   qui porte la barre d'outils (inchangée, role=toolbar) et, à DROITE, la paire compacte (hors de la barre : ses flèches
   ne volent pas le clavier des choix). Au téléphone la rangée passe à la ligne proprement : la paire descend sous la
   barre, alignée à droite, et la barre elle-même passe à la ligne au lieu de défiler (Vorschau, Groß schreiben restent
   visibles) : rien de coupé ; cibles ≥ 44 px (--tap). Au bureau, le champ garde sa mesure de lecture (≈ 576 px) : la
   barre (≈ 540 px) et la paire (≈ 210 px) n'y tiennent pas côte à côte, la paire se range sous la barre, à droite.
   La phrase « Gilt für alle … » est lue, pas vue. — */
/* design3 (fusion) : la barre fantôme, sans bandeau ni cadre — le cadre est celui du champ (§B du bloc M8 design3) ;
   elle passe à la ligne à toute largeur (à 1024 px, « Groß schreiben » était coupé par le défilement) */
.tb-modul[data-design] .tb-werkzeugleiste{flex-wrap:wrap;gap:2px;padding:0;border:0;border-radius:0;background:transparent;overflow-x:visible}
.tb-modul[data-design] .tb-werkzeug-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s1) var(--tbd-s2);min-width:0;max-width:100%}
.tb-modul[data-design] .tb-werkzeug-zeile>.tb-werkzeugleiste{flex:1 1 auto}
.tb-modul[data-design] .tb-werkzeug-zeile>.tb-schriftwahl--kompakt{flex:0 1 auto;margin-inline-start:auto;flex-wrap:nowrap;gap:var(--tbd-s1)}
.tb-modul[data-design] .tb-schriftwahl--kompakt .tb-schriftwahl-label{font-weight:600;color:var(--tx-muted)}
.tb-modul[data-design] .tb-schriftwahl--kompakt .jw-knopf{min-height:var(--tap);padding-inline:var(--tbd-s2);border-color:transparent;background:transparent;color:var(--tbd-body);font-size:var(--tbd-t-xs)}
.tb-modul[data-design] .tb-schriftwahl-alle{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
/* — M9 schrift2 · Signale (capture GF, clés design ET signale) : l'avertissement d'une ligne passe SOUS le libellé et
   la proposition, sur sa propre ligne, jamais par-dessus (hier : la boîte .tb-fehler en ligne débordait) ; le code du
   signal se coupe s'il est trop long. La proposition sans fonction au Stamm : une note grise, pas une erreur. — */
.tb-modul[data-design] .tb-stamm-zeile[data-signal]>:first-child{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--tbd-s1) var(--tbd-s2);overflow-wrap:break-word}
.tb-modul[data-design] .tb-stamm-zeile[data-signal] code{overflow-wrap:break-word}
.tb-modul[data-design] .tb-stamm-zeile[data-signal] :is(.tb-signal-warnung,.tb-signal-notiz){flex:1 0 100%;box-sizing:border-box;max-width:100%;width:fit-content;font-weight:400;overflow-wrap:break-word}
.tb-modul[data-design] .tb-stamm-zeile[data-signal] .tb-signal-warnung{padding:var(--tbd-s1) var(--tbd-s2)}
.tb-modul[data-design] .tb-stamm-zeile[data-signal] .tb-signal-notiz{color:var(--tx-muted)}
@media(max-width:640px){
  .tb-modul[data-design] .tb-werkzeugleiste{flex-wrap:wrap;overflow-x:visible}
  .tb-modul[data-design] .tb-werkzeug-zeile>.tb-werkzeugleiste{flex-basis:100%}
  .tb-modul[data-design] .tb-werkzeug-zeile>.tb-schriftwahl--kompakt{flex-wrap:wrap;justify-content:flex-end}
}

/* — 14 · Le téléphone d'abord (390 / 360 px) — */
@media(max-width:640px){
  .tb-modul{gap:var(--sp-3)}
  .tb-kopf-titel{font-size:var(--fs-lg)}
  .tb-navi{display:grid;grid-template-columns:var(--tap) minmax(0,1fr) var(--tap) auto;gap:var(--sp-1)}
  .tb-navi>:not(.tb-navi-pfeil):not(.tb-navi-heute){font-size:var(--fs-md)}
  .tb-navi-heute{padding:0 var(--sp-3)}
  /* banc 390 : la barre du Team a 7 enfants (Jahr · Monat · KW · ‹ · période · › · Heute) — la grille à 4 colonnes de
     PeriodenNavi la cassait. Elle reste en flex : les trois périodes sur une ligne, puis ‹ période › Heute. */
  .tb-navi.tb-navi-team{display:flex;flex-wrap:wrap;gap:var(--sp-1)}
  .tb-navi.tb-navi-team>button[data-periode]{flex:1 1 calc((100% - 2 * var(--sp-1)) / 3 - 1px)}
  .tb-navi.tb-navi-team>[aria-live]{flex:1 1 0}
  .tb-monat>table,table.tb-monat{border-spacing:2px}
  .tb-monat-kopf{letter-spacing:.02em}
  .tb-monat-kopf>th:last-child{width:var(--tap)}
  .tb-monat-tag{padding:3px 2px;border-radius:8px;font-size:var(--fs-xs);align-items:center;text-align:center}
  .tb-kw-seite>.tb-knopf{padding:3px 1px;letter-spacing:0}
  .tb-kw>[role=toolbar]{gap:2px}
  .tb-kw-tag{padding:var(--sp-1) 1px;border-radius:10px;font-size:var(--fs-3xs)}
  .tb-jahr-zelle{min-height:4rem}
  .tb-tag-kopf,.tb-funktion{padding:var(--sp-3)}
  .tb-thema{padding:var(--sp-3)}
  .tb-kachel-reihe{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2)}
  .tb-kachel{padding:var(--sp-3)}
  .tb-kachel-wert{font-size:var(--fs-2xl)}
  .tb-matrix-zeile:not(tr),.tb-matrix-kopf:not(tr):not(thead),.tb-teamkal-zeile:not(tr){grid-template-columns:minmax(7.5rem,9rem)}
  .tb-matrix-zeile>:first-child,.tb-teamkal-name{min-width:7.5rem}
  .tb-stamm-form{padding:var(--sp-3)}
  .tb-werkzeug>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
  .tb-schreib .tb-schreib-text{padding:var(--sp-3)}
  .tb-schreib-vorschau{padding:var(--sp-3)}
}

/* — 15 · Le mouvement s'arrête quand on le demande — */
@media(prefers-reduced-motion:reduce){
  .tb-modul,.tb-modul *,.tb-modul *::after{transition:none;animation:none}
  .tb-schreib-blatt,.tb-schreib-blatt *{transition:none;animation:none}
  .tb-gespeichert{animation:none}
}

/* — 20 · La Vertretung (D3, clé tagesbericht:vertretung) : « Meine Vertretung » et le Vertretungsplan de la GF.
   « Funktion zu vertreten » en couleur d'information (--st-info), jamais une couleur de statut d'absence ;
   « ungedeckt » en alerte (--st-gefahr) ; la charge haute en ambre (--st-warn). Numéro neuf (18 et 19 sont pris par
   A+2 et F1), posée après 15 et AVANT 18, 19 et 17, qui reste la dernière (bancs ⑦, ⑧, ⑨, ⑩). — */
.tb-vertr,.tb-vertr-plan{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;padding:var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);box-shadow:var(--sh-1)}
.tb-modul[data-design] :is(.tb-vertr,.tb-vertr-plan){border-radius:var(--tbd-r-l)}   /* lot 7 · n° 18 : la carte à 20 */
.tb-vertr-titel{margin:0;font-size:var(--fs-md);font-weight:700;line-height:1.35;color:var(--tinte)}
.tb-vertr-untertitel{margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.tb-vertr-teil{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-vertr-block{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid color-mix(in oklab,var(--st-info) 30%,var(--flaeche));border-inline-start:4px solid var(--st-info);border-radius:var(--r-m);background:var(--st-info-fl);color:var(--tinte)}
.tb-vertr-block-titel{margin:0;font-size:var(--fs-md);font-weight:700;line-height:1.35;color:var(--st-info);overflow-wrap:break-word}
.tb-vertr-text{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tinte);overflow-wrap:break-word}
.tb-vertr-themen{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;margin:0;padding:0 0 0 var(--sp-4);font-size:var(--fs-sm);line-height:1.45;color:var(--tinte)}
.tb-vertr-uebergabe{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border-inline-start:3px solid var(--akzent);border-radius:0 10px 10px 0;background:var(--flaeche);color:var(--tinte)}
.tb-vertr-von{margin:0;font-size:var(--fs-xs);font-weight:650;color:var(--akzent-tx)}
.tb-vertr-notiz{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tinte);white-space:pre-wrap;overflow-wrap:break-word}
.tb-vertr-nichtdran{min-width:0;border:1px dashed var(--linie-stark);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte)}
.tb-vertr-nichtdran>.tb-hinweis{padding:0 var(--sp-4) var(--sp-3)}
.tb-vertr-summary{display:flex;align-items:center;min-height:var(--tap);padding:var(--sp-2) var(--sp-4);box-sizing:border-box;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tx-body);cursor:pointer;overflow-wrap:break-word}
.tb-vertr-summary:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.tb-vertr-liste{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;margin:0;padding:0;list-style:none;font-size:var(--fs-sm);line-height:1.45;color:var(--tinte)}
.tb-vertr-fenster{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie);border-radius:10px;background:var(--flaeche-hoch)}
.tb-vertr-meldung{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-vertr-luecke{margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.45;color:var(--st-gefahr);overflow-wrap:break-word}
.tb-vertr-form{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche-hoch)}
.tb-vertr-check{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);font-size:var(--fs-sm);color:var(--tinte);cursor:pointer}
.tb-vertr-check>input{width:1.25rem;height:1.25rem;margin:0;accent-color:var(--akzent)}
.tb-vertr-alarm{border-color:color-mix(in oklab,var(--st-gefahr) 45%,var(--flaeche))}
.tb-vertr-alarm>.tb-kachel-wert{color:var(--st-gefahr)}
.tb-vertr-hinweise{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;margin:0;padding:0;list-style:none}
.tb-vertr-hinweis{padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:3px solid var(--st-warn);border-radius:10px;background:var(--st-warn-fl);color:var(--tinte);font-size:var(--fs-sm);line-height:1.45;overflow-wrap:break-word}
.tb-vertr-hinweis--alarm{border-inline-start-color:var(--st-gefahr);background:var(--st-gefahr-fl);color:var(--st-gefahr);font-weight:650}
.tb-matrix td.tb-vertr-zelle--gehalten{background:var(--flaeche);color:var(--tinte);font-weight:500}
.tb-matrix td.tb-vertr-zelle--vertreten{background:var(--st-info-fl);color:var(--st-info)}
.tb-matrix td.tb-vertr-zelle--ungedeckt{background:var(--st-gefahr-fl);color:var(--st-gefahr);font-weight:700}
.tb-matrix td.tb-vertr-last{background:var(--flaeche);color:var(--tinte)}
.tb-matrix td.tb-vertr-last--hoch{background:var(--st-warn-fl);color:var(--st-warn);font-weight:700}
.tb-vertr-plan :is(th,td){white-space:nowrap}
@media(max-width:640px){
  .tb-vertr,.tb-vertr-plan{padding:var(--sp-3)}
  .tb-vertr-block,.tb-vertr-form{padding:var(--sp-3)}
}

/* — M8 design3 (clé tagesbericht:design), DANS la §20 (le banc de styles.test veut tb-vertr* ici seulement) : n° 9,
   « Meine Vertretung » dans la colonne de contexte est une carte BLEUE (--st-info), titre bleu. — */
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr{border-color:var(--tbd-line-weich);background:var(--tbd-card)}   /* charte validée : fond carte, le bleu reste au titre */
/* charte : aucune carte dans une carte — les sous-blocs de la Vertretung deviennent des cellules à filet fin */
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr :is(.tb-vertr-nichtdran,.tb-vertr-fenster){padding-top:var(--tbd-s2);border:0;border-top:1px solid var(--tbd-line-weich);border-radius:0;background:transparent}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr .tb-vertr-nichtdran>:is(summary,.tb-hinweis){padding-inline:0}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr>.tb-vertr-titel{color:var(--tbd-info)}
/* train7 · « Meine Vertretung » en carte compacte : titre à pastille d'icône teintée (info), « Ich bin abwesend » en bouton
   secondaire compact SUR la ligne du titre (il passe dessous si la colonne est trop étroite), 20 / 24 de padding */
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr{flex-direction:row;flex-wrap:wrap;align-items:center;gap:var(--tbd-s3);padding:calc(var(--tbd-s4) + var(--tbd-s1)) var(--tbd-s5)}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr>*{flex:1 1 100%;min-width:0}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr>.tb-vertr-titel{display:flex;align-items:center;gap:var(--tbd-s2);flex:1 1 0%;width:auto;min-width:max-content;font-size:var(--tbd-t-md);font-weight:600}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr>.tb-vertr-titel::before{content:"⇄";display:inline-grid;place-items:center;flex:0 0 auto;width:var(--tbd-s5);height:var(--tbd-s5);border-radius:var(--tbd-r-s);background:var(--tbd-info-fl);color:var(--tbd-info);font-size:var(--tbd-t-sm);font-weight:600}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr>.tb-vertr-titel+.tb-werkzeug{flex:0 0 auto;margin:0;padding:0;border:0}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr>.tb-vertr-titel+.tb-werkzeug>.tb-knopf{min-height:calc(var(--tap) - var(--tbd-s2));padding:0 var(--tbd-s3);font-size:var(--tbd-t-sm)}
@media(max-width:1024px){.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>section.tb-vertr>.tb-vertr-titel+.tb-werkzeug>.tb-knopf{min-height:var(--tap)}}
/* — 16 bis · E · Ziele (étape E1–E3, 25.11.2026, clé tagesbericht:ziele) : « Bezug zu Ziel » et « Hindernis » sous une tâche,
   « Meine Ziele », l'onglet « Ziele » (Zielkarten, Hindernis-Tafel) ; aucune couleur par personne, aucun classement — */
.tb-ziel-bezug{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:var(--sp-2) var(--sp-3);min-width:0;padding-top:var(--sp-2);border-top:1px dashed var(--linie)}
.tb-ziel-bezug>.tb-fehler,.tb-ziel-bezug>.tb-gespeichert{grid-column:1/-1;justify-self:start}
.tb-ziel-check{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);font-size:var(--fs-sm);font-weight:600;color:var(--tinte);cursor:pointer}
.tb-ziel-check>input{width:1.25rem;height:1.25rem;margin:0;accent-color:var(--akzent)}
.tb-ziele{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.tb-ziele>.tb-knopf{align-self:flex-start}
.tb-ziele-inhalt,.tb-ziel-karten{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
@media(min-width:1024px){.tb-ziel-karten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}}
.tb-ziel-zweck{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-body)}
.tb-ziel-karte{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh-1)}
.tb-ziel-karte--zu{border-inline-start-color:var(--linie-stark)}
.tb-modul[data-design] .tb-zwei .tb-ziel-karte{border:1px solid var(--tbd-line-weich)}   /* design3 2e passe n° 1 : sans barre colorée à gauche dans Mein */
.tb-ziel-kopf{display:flex;flex-direction:column;gap:2px;min-width:0}
.tb-ziel-kopf>h4{margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;overflow-wrap:break-word}
.tb-ziel-zeile{display:grid;grid-template-columns:minmax(3rem,auto) minmax(0,1fr);align-items:center;gap:var(--sp-1) var(--sp-3);min-width:0}
.tb-ziel-zeile>.tb-ziel-wert{grid-column:2}
.tb-ziel-balken{height:10px;min-width:0;border:1px solid var(--linie);border-radius:999px;background:var(--flaeche-tief);overflow:hidden}
.tb-ziel-balken-fuellung{display:block;height:100%;border-radius:999px;background:var(--akzent)}
.tb-ziel-wert{font-size:var(--fs-sm);font-weight:600;color:var(--tinte);font-variant-numeric:tabular-nums;overflow-wrap:break-word}
.tb-ziel-jauge,.tb-ziel-ergebnis{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tinte);overflow-wrap:break-word}
.tb-ziel-jauge[data-klein]{color:var(--tx-body)}
.tb-ziel-gesten{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-ziel-schritte{display:flex;flex-direction:column;gap:0;margin:0;padding:0;list-style:none}
.tb-ziel-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:var(--sp-2) var(--sp-3);min-width:0;padding:var(--sp-3);box-sizing:border-box;border:1px solid var(--linie);border-radius:12px;background:var(--flaeche)}
.tb-ziel-form>:is(summary,.tb-hinweis,.tb-fehler,.tb-gespeichert,.tb-ziel-schritte,button){grid-column:1/-1}
.tb-ziel-form>:is(.tb-gespeichert,button){justify-self:start}
details.tb-ziel-form>summary{list-style:none;justify-self:start}
details.tb-ziel-form>summary::-webkit-details-marker{display:none}
/* banc 390 : un seul cadre — fermé, seul le bouton (summary.tb-knopf) en porte un ; le cadre du formulaire paraît à l'ouverture */
details.tb-ziel-form:not([open]){padding:0;border:1px solid transparent;background:transparent}
.tb-ziel-form .tb-feld{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.tb-ziel-eingabe{width:100%;min-height:var(--tap);max-width:100%;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie-stark);border-radius:10px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);font-variant-numeric:tabular-nums}
textarea.tb-ziel-eingabe{resize:vertical;line-height:1.5}
.tb-ziel-tafel-bereich{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-ziel-tafel{min-width:0;max-width:100%;overflow-x:auto;box-sizing:border-box}
.tb-ziel-tafel>table{border-collapse:collapse;min-width:100%;font-size:var(--fs-sm)}
.tb-ziel-tafel :is(th,td){padding:var(--sp-1) var(--sp-2);border-bottom:1px solid var(--linie);text-align:start;vertical-align:top;color:var(--tinte)}
.tb-ziel-tafel thead th{font-size:var(--fs-xs);font-weight:650;color:var(--tx-body)}
.tb-ziel-zelle{white-space:nowrap}
/* banc 390 : la 1re colonne de la Hindernis-Tafel a un plancher (comme la colonne Person de MonatsMatrix) — au téléphone
   les noms de fonction ne se coupent plus en syllabes ; le tableau défile dans son cadre */
.tb-ziel-tafel tr>:first-child{min-width:7.5rem}
.tb-ziel-zelle>.tb-knopf{padding:var(--sp-1) var(--sp-3);font-variant-numeric:tabular-nums}
.tb-ziel-wiederkehrend{display:inline-flex;align-items:center;margin-inline-start:var(--sp-1);padding:2px 8px;border:1px solid color-mix(in oklab,var(--st-warn) 35%,var(--flaeche));border-radius:999px;background:color-mix(in oklab,var(--st-warn) 10%,var(--flaeche));color:var(--tinte);font-size:var(--fs-xs);font-weight:600}
.tb-ziel-auszuege{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3);box-sizing:border-box;border:1px dashed var(--linie-stark);border-radius:12px;background:var(--flaeche)}
.tb-ziel-auszug-liste{display:flex;flex-direction:column;gap:var(--sp-1);margin:0;padding:0;list-style:none;font-size:var(--fs-sm);line-height:1.45;color:var(--tinte);overflow-wrap:break-word}
@media(max-width:640px){
  .tb-ziel-karte{padding:var(--sp-3)}
  .tb-ziel-zeile{grid-template-columns:minmax(0,1fr)}
  .tb-ziel-zeile>.tb-ziel-wert{grid-column:1}
}

/* — 22 · Le dialogue (étape B, clé tagesbericht:dialog) : fils sous le jour et sous chaque tâche, « Braucht GF », Weitergabe, « Offene Punkte » — */
.tb-funktion--weitergabe{border-style:dashed;border-inline-start-style:solid;background:color-mix(in oklab,var(--st-ok) 4%,var(--flaeche))}
.tb-dialog{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-2) 0 0;box-sizing:border-box;border-top:1px dashed var(--linie)}
.tb-dialog--tag{padding:var(--sp-3) var(--sp-4);border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche)}
.tb-dialog-titel{margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-dialog-kopf,.tb-dialog-aktionen{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.tb-dialog-kopf>:is(.tb-knopf,.tb-knopf-prim),.tb-dialog-aktionen>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
.tb-dialog-faden,.tb-dialog-form,.tb-dialog-wg{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-dialog-liste{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;margin:0;padding:0;list-style:none}
.tb-dialog-nachricht,.tb-dialog-punkt{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--linie-stark);border-radius:12px;background:var(--flaeche-hoch);color:var(--tinte)}
.tb-dialog-nachricht--leitung{border-inline-start-color:var(--akzent-tx)}
.tb-dialog-nachricht--eigen{background:var(--flaeche)}
.tb-dialog-nachricht--zurueck{border-style:dashed;border-inline-start-style:solid}
.tb-dialog-nachricht--zurueck .tb-dialog-text{color:var(--tx-muted);font-style:italic}
.tb-dialog-punkt--dringend{border-inline-start-color:var(--st-gefahr)}
.tb-dialog-meta{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted);overflow-wrap:break-word}
.tb-dialog-meta>strong{color:var(--tinte);font-weight:650}
.tb-dialog-text{margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tinte);overflow-wrap:break-word;white-space:pre-wrap}
.tb-dialog-check{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:var(--tap);font-size:var(--fs-sm);color:var(--tinte);cursor:pointer}
.tb-dialog-check>input{width:1.25rem;height:1.25rem;margin:0;accent-color:var(--akzent-tx)}
.tb-dialog-marke{display:inline-flex;align-items:center;padding:2px 10px;border:1px solid var(--linie-stark);border-radius:999px;background:var(--flaeche);color:var(--tinte);font-size:var(--fs-xs);font-weight:600;line-height:1.5;overflow-wrap:break-word}
.tb-dialog-marke--offen{border-color:color-mix(in oklab,var(--st-warn) 45%,var(--flaeche));background:color-mix(in oklab,var(--st-warn) 10%,var(--flaeche))}
.tb-dialog-marke--dringend{border-color:color-mix(in oklab,var(--st-gefahr) 45%,var(--flaeche));background:color-mix(in oklab,var(--st-gefahr) 10%,var(--flaeche))}
.tb-dialog-punkte{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
@media(max-width:640px){
  .tb-dialog--tag{padding:var(--sp-3)}
  .tb-dialog-aktionen>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}

/* — 26 · Aufträge (G1, clé tagesbericht:auftrag) : le bloc « Aufträge » du jour, l'onglet de la leitung, la tuile par fonction (posée entre 15 et 18, donc AVANT 21, 19 et 17 ; 17 reste la dernière) — */
.tb-auftrag{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;padding:var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);overflow-wrap:break-word}
.tb-auftrag+.tb-auftrag,.tb-auftrag+*{margin-top:var(--sp-3)}
.tb-auftrag-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--sp-1) var(--sp-3);min-width:0}
.tb-auftrag-kopf>h3{flex:1 1 12rem;min-width:0;margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-auftrag-kopf>span{font-size:var(--fs-xs);color:var(--tx-muted)}
.tb-auftrag-liste,.tb-auftrag-uebersicht{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;margin:0;padding:0;list-style:none}
.tb-auftrag-karte{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie-weich);border-inline-start:4px solid var(--linie-stark);border-radius:12px;background:var(--flaeche-hoch);color:var(--tinte)}
[data-theme=dark] .tb-auftrag-karte{border-color:var(--linie);border-inline-start-color:var(--linie-stark)}
.tb-auftrag-karte--vertretung{border-inline-start-color:var(--st-info)}
[data-theme=dark] .tb-auftrag-karte--vertretung{border-inline-start-color:var(--st-info)}
.tb-auftrag-titel{margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.4;color:var(--tinte);overflow-wrap:break-word}
.tb-auftrag-meta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-3);min-width:0;margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:break-word}
.tb-auftrag-zustand{display:inline-flex;align-items:center;padding:2px 10px;border:1px solid var(--linie-stark);border-radius:999px;background:var(--flaeche);color:var(--tinte);font-size:var(--fs-xs);font-weight:650;line-height:1.5;white-space:nowrap}
.tb-auftrag-zustand--ueberfaellig{border-color:color-mix(in oklab,var(--st-gefahr) 45%,var(--flaeche));background:color-mix(in oklab,var(--st-gefahr) 12%,var(--flaeche))}
.tb-auftrag-zustand--ohne-quittung{border-color:color-mix(in oklab,var(--st-warn) 45%,var(--flaeche));background:color-mix(in oklab,var(--st-warn) 12%,var(--flaeche))}
.tb-auftrag-zustand--uebernommen{border-color:color-mix(in oklab,var(--st-ok) 45%,var(--flaeche));background:color-mix(in oklab,var(--st-ok) 12%,var(--flaeche))}
.tb-auftrag-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-auftrag-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
.tb-auftrag-form{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:72ch}
.tb-auftrag-frist{display:flex;flex-wrap:wrap;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-auftrag-frist>.tb-feld{flex:1 1 10rem;min-width:0}
.tb-auftrag-uebersicht>li{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-1) var(--sp-3);min-width:0;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche-hoch);color:var(--tinte);font-size:var(--fs-sm);line-height:1.45;font-variant-numeric:tabular-nums;overflow-wrap:break-word}
.tb-auftrag-uebersicht>li>strong{flex:1 1 10rem;min-width:0;font-weight:650}
.tb-auftrag-uebersicht>li>span{color:var(--tx-body)}
@media(max-width:640px){
  .tb-auftrag{padding:var(--sp-3)}
  .tb-auftrag-karte{padding:var(--sp-3)}
  .tb-auftrag-aktion>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}

/* — 18 · Datenschutz (A+2, fiche TB.2 FICHE 2) : la carte Art. 13, « Meine Daten », « Schwärzen » (posée AVANT 17, que A12 garde la dernière) — */
.tb-datenschutz,.tb-meine-daten{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;padding:var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);overflow-wrap:break-word}
.tb-meine-daten{border-inline-start-color:var(--linie-stark)}
.tb-datenschutz-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--sp-1) var(--sp-3);min-width:0}
.tb-datenschutz-kopf>h3{flex:1 1 12rem;min-width:0;margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-datenschutz-kopf>span{font-size:var(--fs-xs);color:var(--tx-muted)}
.tb-datenschutz-text{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;max-width:72ch}
.tb-datenschutz-text>p{margin:0;font-size:var(--fs-sm);line-height:1.55;color:var(--tinte);overflow-wrap:break-word;text-wrap:pretty}
.tb-datenschutz-text strong{font-weight:650}
.tb-datenschutz-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-datenschutz-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
.tb-datenschutz-grund{flex:1 1 100%;margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.tb-meine-daten :is(h4,h5,h6){margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tx-body)}
.tb-meine-daten :is(ul){margin:0;padding-inline-start:1.2em;min-width:0}
.tb-meine-daten li{overflow-wrap:break-word}
.tb-meine-daten-jahr{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding-top:var(--sp-2);border-top:1px solid var(--linie)}
.tb-meine-daten-tag{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3);box-sizing:border-box;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche-hoch);color:var(--tinte)}
[data-theme=dark] .tb-meine-daten-tag{border-color:var(--linie)}
.tb-korrektur{font-size:var(--fs-xs);line-height:1.45;color:var(--tx-body);overflow-wrap:break-word}
.tb-korrektur--geschwaerzt{font-weight:650;color:var(--tinte)}
.tb-schwaerzen{display:inline-flex;align-items:center;justify-content:center;align-self:flex-start;min-height:var(--tap);min-width:var(--tap);padding:var(--sp-2) var(--sp-4);box-sizing:border-box;border:1px solid color-mix(in oklab,var(--st-gefahr) 45%,var(--flaeche));border-radius:999px;background:var(--flaeche);color:var(--st-gefahr);font:inherit;font-size:var(--fs-sm);font-weight:650;line-height:1.3;cursor:pointer}
.tb-schwaerzen:hover{background:var(--st-gefahr-fl)}
.tb-schwaerzen:disabled{cursor:not-allowed;opacity:.6}
.tb-geschwaerzt{display:block;font-style:italic;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body)}
@media(max-width:640px){
  .tb-datenschutz,.tb-meine-daten{padding:var(--sp-3)}
  .tb-datenschutz-aktion>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
  .tb-meine-daten-jahr>.tb-werkzeug>.tb-knopf{flex:1 1 auto}
}

/* — 25 · Abläufe (G2, clé tagesbericht:ablauf) : les modèles de chaîne, les dossiers en cours, « Meine Ablauf-Schritte » (posée APRÈS 18, AVANT 21, 19 et 17 — hors des tranches 21→19 de G3 et 19→17 de F1 ; 17 reste la dernière ; 20, 22, 23, 24 réservées) — */
.tb-ablauf{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;padding:var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--linie-stark);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);overflow-wrap:break-word}
.tb-ablauf-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-ablauf-kopf>h3{flex:1 1 12rem;min-width:0;margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-ablauf-schritte{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;margin:0;padding:0;list-style:none}
.tb-ablauf-schritt{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;margin:0;padding:var(--sp-3);box-sizing:border-box;border:1px solid var(--linie-weich);border-inline-start:4px solid var(--linie-stark);border-radius:12px;background:var(--flaeche-hoch);color:var(--tinte);overflow-wrap:break-word}
[data-theme=dark] .tb-ablauf-schritt{border-color:var(--linie);border-inline-start-color:var(--linie-stark)}
.tb-ablauf-schritt--erledigt{border-inline-start-color:var(--st-ok)}
.tb-ablauf-schritt--offen{border-inline-start-color:var(--akzent)}
.tb-ablauf-schritt--wartet{border-inline-start-color:var(--st-warn)}
.tb-ablauf-schritt--spaeter{border-inline-start-color:var(--linie)}
.tb-ablauf-schritt--storniert{border-inline-start-color:var(--linie)}
[data-theme=dark] .tb-ablauf-schritt--erledigt{border-inline-start-color:var(--st-ok)}
[data-theme=dark] .tb-ablauf-schritt--offen{border-inline-start-color:var(--akzent)}
[data-theme=dark] .tb-ablauf-schritt--wartet{border-inline-start-color:var(--st-warn)}
.tb-modul[data-design] .tb-zwei .tb-ablauf-schritt{border:1px solid var(--tbd-line-weich)}   /* design3 2e passe n° 1 : sans barre colorée à gauche dans Mein */
.tb-ablauf-name{min-width:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-body);overflow-wrap:break-word}
.tb-ablauf-titel{min-width:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-ablauf-stand{font-size:var(--fs-xs);font-weight:650;line-height:1.45;color:var(--tx-body)}
.tb-ablauf-aktion{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-ablauf-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
.tb-ablauf-aktion>.tb-feld{flex:1 1 12rem;min-width:0}
.tb-ablauf-aktion .tb-feld-text{min-height:var(--tap);max-width:100%;box-sizing:border-box}
.tb-ablauf-schritt>.tb-knopf{align-self:flex-start;min-height:var(--tap);min-width:var(--tap)}
fieldset.tb-ablauf-schritt>legend{padding:0 var(--sp-1)}
@media(max-width:640px){
  .tb-ablauf{padding:var(--sp-3)}
  .tb-ablauf-aktion>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}

/* — 30 · Vorschlag (F2, §27 de la r3 renuméroté 30 à l'intégration TB.2 — 27 est C1-c, 29 est A+2b ; concept v7 §4 F2+) : le panneau « Aus dem Cockpit » et la pastille « aus Vorschlag » (posée après 18, AVANT 21, 19 et 17 ; 17 reste la dernière) — */
.tb-vorschlag{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;padding:var(--sp-4);box-sizing:border-box;border:1px dashed var(--linie-stark);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);overflow-wrap:break-word}
.tb-vorschlag-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-1) var(--sp-3);min-width:0}
.tb-vorschlag-kopf>h3{flex:1 1 10rem;min-width:0;margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-vorschlag-kopf>.tb-knopf,.tb-vorschlag-aktion>.tb-knopf,.tb-vorschlag .tb-hinweis>.tb-knopf{min-height:var(--tap);min-width:var(--tap)}
.tb-vorschlag-marke{display:inline-flex;align-items:center;padding:2px 10px;border:1px dashed var(--linie-stark);border-radius:999px;background:var(--flaeche-hoch);color:var(--tx-body);font-size:var(--fs-xs);font-weight:600;line-height:1.5}
.tb-vorschlag-quelle{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding-top:var(--sp-2);border-top:1px solid var(--linie)}
.tb-vorschlag-quelle>h4{margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tx-body)}
.tb-vorschlag-liste{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;margin:0;padding:0;list-style:none}
.tb-vorschlag-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px dashed var(--linie-stark);border-radius:12px;background:var(--flaeche-hoch);color:var(--tinte)}
.tb-vorschlag-text{flex:1 1 14rem;min-width:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tinte);overflow-wrap:break-word}
.tb-vorschlag-ziel{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-1) var(--sp-2);min-width:0}
.tb-vorschlag-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.tb-vorschlag-aktion>.tb-hinweis{flex:1 0 100%}
.tb-herkunft{display:inline-flex;align-items:center;margin-inline-start:var(--sp-2);padding:0 8px;border:1px solid var(--linie-stark);border-radius:999px;background:var(--flaeche);color:var(--tx-body);font-size:var(--fs-xs);font-weight:600;line-height:1.5;vertical-align:middle}
@media(max-width:639.98px){
  .tb-vorschlag{padding:var(--sp-3)}
  .tb-vorschlag-aktion>.tb-knopf{flex:1 1 auto}
}

/* — 24 · Josan et la dictée (F3/F4, clés tagesbericht:josan et tagesbericht:diktat ; posée après 18, AVANT 21, 19 et 17, qui reste la dernière ; 20, 22 et 23 sont réservées à D3, B et E4 de TB.2) — */
.tb-josan{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;padding:var(--sp-4);box-sizing:border-box;border:1px dashed var(--linie-stark);border-inline-start:4px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);overflow-wrap:break-word}
.tb-josan-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--sp-1) var(--sp-3);min-width:0}
.tb-josan-kopf>h3{flex:1 1 12rem;min-width:0;margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-josan-meta{font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted);overflow-wrap:break-word}
.tb-josan-text{margin:0;max-width:72ch;font-size:var(--fs-sm);line-height:1.55;color:var(--tinte);overflow-wrap:break-word}
.tb-josan-gruppe{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-josan-gruppe>h4{margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tx-body)}
.tb-josan-liste{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;margin:0;padding:0;list-style:none}
.tb-josan-zeile{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2) var(--sp-3);min-width:0;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px dashed var(--linie-stark);border-radius:12px;background:var(--flaeche-hoch);color:var(--tinte)}
.tb-josan-zeile-text{flex:1 1 12rem;min-width:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tinte);overflow-wrap:break-word}
.tb-josan-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.tb-josan-aktion>.tb-knopf,.tb-josan .tb-werkzeug>.tb-knopf{min-height:var(--tap);min-width:var(--tap)}
.tb-josan-aktion>.tb-hinweis{flex:1 0 100%}
.tb-diktat{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;max-width:100%}
.tb-diktat-frage{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3);box-sizing:border-box;border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);color:var(--tinte)}
.tb-diktat-text{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tinte);overflow-wrap:break-word}
.tb-diktat-knopf,.tb-diktat .tb-werkzeug>.tb-knopf{min-height:var(--tap);min-width:var(--tap)}
.tb-diktat-vorlaeufig{margin:0;font-size:var(--fs-sm);font-style:italic;line-height:1.5;color:var(--tx-muted);overflow-wrap:break-word}
/* TB-3 (décision TB.2 n° 5) : « Diktieren » — au PC le mot seul (l'icône masquée) ; au téléphone un bouton-icône compact de
   44 × 44 (jusqu'à 9 micros par jour : plus de pleine largeur), le nom reste l'aria-label, le title le dit au survol. */
.tb-diktat-ic{display:none}
@media(max-width:639.98px){
  .tb-diktat .tb-werkzeug>.tb-diktat-knopf--mikro{flex:0 0 auto;width:var(--tap);height:var(--tap);padding:0;justify-content:center}
  .tb-diktat-knopf--mikro>.tb-diktat-ic{display:inline-flex}
  .tb-diktat-knopf--mikro>.tb-diktat-wort{display:none}
}
@media(max-width:639.98px){
  .tb-josan{padding:var(--sp-3)}
  .tb-josan-aktion,.tb-josan-aktion>.tb-knopf{flex:1 1 auto}
}

/* — F4b (clé tagesbericht:diktat_online, décision de la GF du 27.11.2026), DANS la §24 : pendant l'écoute, le micro reste un
   micro, ROUGE (halo fixe en box-shadow) et son pictogramme pulse (tb-auf, aller-retour : ni transform, ni filtre, ni keyframes neuves) ; une erreur se lit sur la ligne d'état. Mouvement
   réduit : aucune pulsation. Sans la clé, ni la classe ni l'attribut n'existent : rien ne change. — */
.tb-modul[data-design] .tb-diktat .tb-werkzeug>.tb-diktat-knopf--hoert{border-color:var(--st-gefahr);background:var(--st-gefahr);color:var(--flaeche);box-shadow:0 0 0 var(--sp-1) color-mix(in oklab,var(--st-gefahr) 30%,transparent)}
.tb-modul[data-design] .tb-diktat .tb-werkzeug>.tb-diktat-knopf--hoert>span:first-child{display:inline-flex;animation:tb-auf .8s ease-in-out infinite alternate}
.tb-modul[data-design] .tb-diktat-text[data-art="fehler"]{color:var(--st-gefahr);font-weight:600}
@media(prefers-reduced-motion:reduce){.tb-modul[data-design] .tb-diktat .tb-werkzeug>.tb-diktat-knopf--hoert>span:first-child{animation:none}}

/* — M8 design3 (clé tagesbericht:design), DANS la §24 (le banc de styles.test veut tb-josan* ici seulement) : n° 11,
   « Josan · Dein Tag » dans la colonne de contexte est une carte de NUIT (maquette Main), texte clair ≥ 4,5:1, boutons
   au trait clair ; l'or seulement sur l'action principale. — */
.tb-modul[data-design] .tb-zwei-josan>.tb-josan{gap:var(--tbd-s4);padding:var(--tbd-s5);border:0;border-radius:var(--tbd-r-l);background:var(--tbd-nacht);color:var(--tbd-nacht-text);box-shadow:var(--tbd-schatten-hoch)}
.tb-modul[data-design] .tb-zwei-josan>.tb-josan :is(h3,p,li,span,strong,small,.tb-josan-meta,.tb-josan-text,.tb-josan-zeile-text){color:inherit}
.tb-modul[data-design] .tb-zwei-josan>.tb-josan .tb-josan-meta{color:color-mix(in oklab,var(--tbd-nacht-text) 75%,var(--tbd-nacht))}
.tb-modul[data-design] .tb-zwei-josan>.tb-josan .tb-knopf:not(.tb-knopf-prim){border-color:color-mix(in oklab,var(--tbd-nacht-text) 35%,var(--tbd-nacht));background:transparent;color:var(--tbd-nacht-text)}
.tb-modul[data-design] .tb-zwei-josan>.tb-josan .tb-knopf:not(.tb-knopf-prim):hover{background:color-mix(in oklab,var(--tbd-nacht-text) 10%,var(--tbd-nacht))}
/* train7 (DANS la §30, que le banc de styles réserve à tb-vorschlag*) · « Aus dem Cockpit » : carte compacte (filet plein, plus de pointillés), titre à pastille d'icône teintée, le bouton
   secondaire compact sur la ligne du titre, « Vorschlag – nicht gespeichert » en ligne fine muted dessous (plus de pastille) */
.tb-modul[data-design] section.tb-vorschlag{gap:var(--tbd-s3);padding:calc(var(--tbd-s4) + var(--tbd-s1)) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-vorschlag-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s1) var(--tbd-s3)}
.tb-modul[data-design] .tb-vorschlag-kopf>h3{display:flex;align-items:center;gap:var(--tbd-s2);flex:1 1 0%;width:auto;min-width:max-content;font-size:var(--tbd-t-md);font-weight:600;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-vorschlag-kopf>h3::before{content:"▦";display:inline-grid;place-items:center;flex:0 0 auto;width:var(--tbd-s5);height:var(--tbd-s5);border-radius:var(--tbd-r-s);background:color-mix(in oklab,var(--tbd-nacht) 12%,var(--tbd-card));color:var(--tbd-nacht);font-size:var(--tbd-t-sm)}
.tb-modul[data-design] .tb-vorschlag-kopf>.tb-knopf{flex:0 0 auto;min-height:calc(var(--tap) - var(--tbd-s2));padding:0 var(--tbd-s3);font-size:var(--tbd-t-sm)}
.tb-modul[data-design] .tb-vorschlag-kopf>.tb-vorschlag-marke{order:3;flex:1 1 100%;padding:0;border:0;border-radius:0;background:transparent;color:var(--tbd-muted);font-size:var(--tbd-t-xs);font-weight:500}
@media(max-width:1024px){.tb-modul[data-design] .tb-vorschlag-kopf>.tb-knopf{min-height:var(--tap)}}
/* — 21 · Lernen (G3, clé tagesbericht:lernen) : les propositions de tâches fixes, par fonction, pour la GF (posée AVANT 19 et 17 ; 17 reste la dernière) — */
.tb-lernen{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%}
.tb-lernen-kopf{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.tb-lernen-kopf>h3{margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-lernen-meta{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-body);overflow-wrap:break-word}
.tb-lernen-gruppe{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-lernen-gruppe-titel{margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tx-body);overflow-wrap:break-word}
.tb-lernen-liste{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;margin:0;padding:0;list-style:none}
.tb-lernen-vorschlag{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte)}
.tb-modul[data-design] .tb-zwei .tb-lernen-vorschlag{border:1px solid var(--tbd-line-weich)}   /* design3 2e passe n° 1 : sans barre colorée à gauche dans Mein */
.tb-lernen-text{margin:0;font-size:var(--fs-md);font-weight:600;line-height:1.45;color:var(--tinte);overflow-wrap:break-word}
.tb-lernen-form{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-lernen-form .tb-feld-text{width:100%;max-width:100%;min-width:0;box-sizing:border-box}
.tb-lernen-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-lernen-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
@media(max-width:640px){
  .tb-lernen-vorschlag{padding:var(--sp-3)}
  .tb-lernen-aktion>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}

/* — 23 · Le Zielgespräch (E4, clé tagesbericht:zielgespraech) : « Mein Zielgespräch » de la personne, les Zielgespräche
   de la GF dans l'onglet « Ziele » (posée après 21, AVANT 19 — F1 garde 19…17 pour elle — et 17, qui reste la dernière). Aucune couleur par personne, aucune échelle : le statut est un texte, jamais une note. — */
.tb-zg{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.tb-zg>.tb-knopf{align-self:flex-start;min-height:var(--tap)}
.tb-zg-inhalt,.tb-zg-liste{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;margin:0;padding:0;list-style:none}
.tb-zg-karte{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh-1)}
.tb-zg-karte--zu{border-inline-start-color:var(--linie-stark)}
.tb-modul[data-design] .tb-zwei .tb-zg-karte{border:1px solid var(--tbd-line-weich)}   /* design3 2e passe n° 1 : sans barre colorée à gauche dans Mein */
.tb-zg-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--sp-1) var(--sp-3);min-width:0}
.tb-zg-kopf>h4{margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;overflow-wrap:break-word}
.tb-zg-status{display:inline-flex;align-items:center;padding:2px 10px;border:1px solid var(--linie);border-radius:999px;background:var(--flaeche-tief);color:var(--tinte);font-size:var(--fs-xs);font-weight:600}
.tb-zg-text{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tinte);white-space:pre-wrap;overflow-wrap:break-word}
.tb-zg-teil{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.tb-zg-teil>h5{margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.tb-zg-punkte{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;margin:0;padding:0 0 0 var(--sp-4);font-size:var(--fs-sm);line-height:1.45;color:var(--tinte);overflow-wrap:break-word}
.tb-zg-aktionen{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-zg-aktionen>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
.tb-zg-person{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2) var(--sp-3);min-width:0;padding:var(--sp-2) 0;border-bottom:1px solid var(--linie)}
.tb-zg-person>.tb-knopf{min-height:var(--tap)}
.tb-zg-meta{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-body)}
@media(max-width:640px){
  .tb-zg-karte{padding:var(--sp-3)}
  .tb-zg-aktionen>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}

/* — 28 · Übergabe (D4, clé tagesbericht:uebergabe) : la note de passation — « Für dich », « Meine Übergaben », « Übergaben (Leitung) » (table TB.2 : §19 F1, §20 D3, §21 G3, §22 B, §23 E4, §24 F3/F4, §25 G2, §26 G1, §27 F2, §28 D4 ; posée après 21, AVANT 19 et 17 ; 17 reste la dernière) — */
.tb-uebergabe{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;margin-top:var(--sp-4);padding:var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);overflow-wrap:break-word}
/* lot 7 · n° 7 (clé tagesbericht:design) : Team › Vertretung, « Übergabe-Notizen » — la même carte, sous le plan */
.tb-modul[data-design] .tb-leitung-notizen{margin-top:var(--tbd-s4)}
.tb-modul[data-design] .tb-uebergabe{border-radius:var(--tbd-r-l)}   /* lot 7 · n° 18 : la carte à 20 */
.tb-modul[data-design] .tb-zwei .tb-uebergabe-notiz{padding:var(--tbd-s3) 0 0;border:0;border-top:1px solid var(--tbd-line-weich);border-radius:0;background:transparent}   /* charte : cellules à filet, pas de carte dans la carte */
.tb-uebergabe-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--sp-1) var(--sp-3);min-width:0}
.tb-uebergabe-kopf>h3{margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-uebergabe-gruppe{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-uebergabe-gruppe-titel{margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tx-body);overflow-wrap:break-word}
.tb-uebergabe-notiz{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3);box-sizing:border-box;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche-hoch);color:var(--tinte)}
[data-theme=dark] .tb-uebergabe-notiz{border-color:var(--linie)}
.tb-uebergabe-titel{margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-uebergabe-meta{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-body);overflow-wrap:break-word}
.tb-uebergabe-hinweis{margin:0;font-size:var(--fs-sm);font-weight:600;line-height:1.45;color:var(--tinte);overflow-wrap:break-word}
.tb-uebergabe-text{margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tinte);white-space:pre-wrap;overflow-wrap:break-word}
.tb-uebergabe-form{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-uebergabe-form .tb-feld-text{width:100%;max-width:100%;min-width:0;box-sizing:border-box}
.tb-uebergabe-zaehler{align-self:flex-end;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-body)}
.tb-uebergabe-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-uebergabe-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
@media(max-width:640px){
  .tb-uebergabe{padding:var(--sp-3)}
  .tb-uebergabe-aktion>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}

/* — 29 · Les Angaben du Datenschutzhinweis (A+2b, Art. 13) : l'éditeur de la GF au Stamm — l'état, six champs, l'aperçu, « Neu laden » (posée AVANT 19 et 17 ; 17 reste la dernière) — */
.tb-angaben{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;padding:var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--akzent);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);overflow-wrap:break-word}
.tb-modul[data-design] .tb-zwei .tb-angaben{border:1px solid var(--tbd-line-weich)}   /* design3 2e passe n° 1 : sans barre colorée à gauche dans Mein */
.tb-angaben-kopf{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}
.tb-angaben-kopf>h3{margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-angaben-meta{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-body);overflow-wrap:break-word}
.tb-angaben-stand{align-self:flex-start;max-width:100%;margin:0;padding:var(--sp-1) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie);border-radius:999px;font-size:var(--fs-sm);font-weight:650;line-height:1.4;overflow-wrap:break-word}
.tb-angaben-stand--voll{border-color:color-mix(in oklab,var(--st-ok) 40%,var(--flaeche));background:var(--st-ok-fl);color:var(--st-ok)}
.tb-angaben-stand--offen{border-color:color-mix(in oklab,var(--st-warn) 40%,var(--flaeche));background:color-mix(in oklab,var(--st-warn) 10%,var(--flaeche));color:var(--tinte)}
.tb-angaben-form{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
.tb-angaben-form .tb-feld-text{width:100%;max-width:100%;min-width:0;box-sizing:border-box}
.tb-angaben-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-angaben-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
.tb-angaben-vorschau{min-width:0;padding:var(--sp-3);box-sizing:border-box;border:1px dashed var(--linie-stark);border-radius:12px;background:var(--flaeche-hoch)}
.tb-angaben-meldung{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-angaben-ok{align-self:flex-start;max-width:100%;margin:0;font-size:var(--fs-sm);font-weight:600;line-height:1.45;color:var(--st-ok);overflow-wrap:break-word}
@media(max-width:640px){
  .tb-angaben{padding:var(--sp-3)}
  .tb-angaben-aktion>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}

/* — 19 · La saisie éclair (F1, fiche TB.2 FICHE 3, clé tagesbericht:schnell) : puces de statut, « Wie immer », le Geplant du dernier rapport, tâches repliées, la barre collante, le 40001 en deux colonnes, les entwürfe (posée AVANT 17, que A12 garde la dernière) — */
.tb-status-puecke{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.tb-status-puck{display:inline-flex;align-items:center;justify-content:center;min-height:var(--tap);min-width:var(--tap);padding:var(--sp-2) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie-stark);border-radius:999px;background:var(--flaeche);color:var(--tx-body);font:inherit;font-size:var(--fs-sm);font-weight:600;line-height:1.25;text-align:center;white-space:normal;overflow-wrap:break-word;cursor:pointer;transition:background-color var(--tr-fix),border-color var(--tr-fix),box-shadow var(--tr-fix)}
.tb-status-puck:hover{border-color:color-mix(in oklab,var(--akzent) 55%,var(--linie-stark));background:color-mix(in oklab,var(--akzent) 6%,var(--flaeche))}
.tb-status-puck--zuletzt{border:2px dashed var(--akzent-tx);color:var(--tinte)}
.tb-status-puck--an,.tb-status-puck--an:hover{border:1px solid var(--akzent-tx);background:var(--akzent-tx);color:var(--flaeche);font-weight:700;box-shadow:var(--sh-1)}
.tb-zeit-wieimmer{border-style:dashed;font-variant-numeric:tabular-nums}
.tb-geplant-block{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px dashed var(--linie-stark);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);overflow-wrap:break-word}
.tb-geplant-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-geplant-kopf>h3{flex:1 1 12rem;min-width:0;margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-geplant-kopf>.tb-knopf{min-height:var(--tap);min-width:var(--tap)}
.tb-geplant-block>ul{display:flex;flex-direction:column;gap:0;min-width:0;margin:0;padding:0;list-style:none}
.tb-geplant-punkt{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-2) 0;border-top:1px solid var(--linie)}
.tb-geplant-text{margin:0;min-width:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tinte);white-space:pre-wrap;overflow-wrap:break-word}
.tb-geplant-text>strong{font-weight:650}
/* lot « Schrift » (§31, clé tagesbericht:design) : la ligne « Geplant » dans la police du lecteur, retraits tapés repliés */
.tb-modul[data-design] .tb-geplant-text{font-family:var(--tb-schrift);white-space:pre-line}
.tb-modul[data-design] .tb-thema .tb-thema-vorschau{font-family:var(--tb-schrift);font-size:max(var(--tbd-t-xs),calc(var(--tb-schriftgroesse) * .8125));line-height:1.4}
.tb-geplant-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.tb-geplant-aktion>.tb-knopf{min-height:var(--tap);min-width:var(--tap)}
.tb-thema--zu{gap:0;padding-block:var(--sp-1)}
.tb-thema-umschalter{display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--sp-1);width:100%;min-width:var(--tap);min-height:var(--tap);margin:0;padding:var(--sp-1) 0;box-sizing:border-box;border:0;border-radius:8px;background:transparent;color:var(--tinte);font:inherit;font-weight:650;line-height:1.4;text-align:left;overflow-wrap:break-word;cursor:pointer}
.tb-thema-umschalter:hover{color:var(--akzent-tx)}
.tb-thema-vorschau{min-width:0;font-size:var(--fs-sm);font-weight:400;color:var(--tx-body);overflow-wrap:break-word}
.tb-schnell-leiste{position:sticky;bottom:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2) var(--sp-3);min-width:0;max-width:100%;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);box-shadow:var(--sh-2)}
.tb-schnell-leiste>.tb-fehler{flex:1 1 100%;min-width:0}
.tb-schnell-stand{min-width:0;white-space:normal;overflow-wrap:break-word;font-variant-numeric:tabular-nums}
.tb-schnell-aktion{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--sp-2);min-width:0;margin-inline-start:auto}
.tb-schnell-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
.tb-konflikt-zwei{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2) var(--sp-3);min-width:0;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid color-mix(in oklab,var(--st-warn) 35%,var(--flaeche));border-inline-start:3px solid var(--st-warn);border-radius:10px;background:var(--flaeche);color:var(--tinte)}
.tb-konflikt-zwei>.tb-werkzeug{grid-column:1/-1}
.tb-konflikt-spalte{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tinte);overflow-wrap:break-word}
.tb-entwuerfe{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0;max-width:100%;padding:var(--sp-2) var(--sp-3);box-sizing:border-box;border:1px solid color-mix(in oklab,var(--st-warn) 35%,var(--flaeche));border-inline-start:3px solid var(--st-warn);border-radius:10px;background:var(--flaeche);color:var(--tinte);font-size:var(--fs-sm);font-weight:600;overflow-wrap:break-word}
.tb-entwuerfe>.tb-knopf{min-height:var(--tap);min-width:var(--tap)}
@media(max-width:639.98px){
  .tb-konflikt-zwei{grid-template-columns:minmax(0,1fr)}
  .tb-schnell-aktion{flex:1 1 100%}
  .tb-schnell-aktion>:is(.tb-knopf,.tb-knopf-prim),.tb-geplant-aktion>.tb-knopf{flex:1 1 auto}
  /* le clavier du téléphone : tant qu'un CHAMP du jour a le focus, la barre reprend sa place (statique) ;
     le focus d'un bouton (puce, « Wie immer », Erledigt…) la laisse collante (FIX9, M3-4 n°1) */
  .tb-tag:has(:is(textarea,input):focus)>.tb-schnell-leiste{position:static}
  /* R1 k1jh : repli sans :has() (Safari < 15.4, Firefox < 121) — tout focus du jour hors de la barre la rend statique,
     le clavier ne la pose jamais sur le champ ; une règle à part (un sélecteur inconnu invaliderait toute une liste) */
  @supports not selector(:has(a)){
    .tb-tag:focus-within>.tb-schnell-leiste:not(:focus-within){position:static}
  }
}
/* FIX9 · B1 : au téléphone, la barre mobile de la coque (.mobbar, fixe) couvre le bas de l'écran : la barre colle
   au-dessus d'elle (précédent de la maison [data-anker="bk-aktionen"] : --mobbar-raum + un pas + la zone sûre) */
@media(max-width:620.98px){
  .tb-schnell-leiste{bottom:calc(var(--mobbar-raum,0px) + var(--sp-1) + var(--sicher-unten,0px))}
}
/* FIX9 · au bureau, le rond Josan (.jd-knopf, 56 px, fixe à --sp-4 du coin bas droit) ne couvre plus « Tag fertig » */
@media(min-width:620.99px){
  .tb-schnell-leiste{padding-inline-end:calc(56px + var(--sp-4) + var(--sp-2))}
}

/* — M8 design3 (clé tagesbericht:design), DANS la §19 et non dans le bloc « M8 design3 » de la fin : le banc ⑨ de
   styles.test veut les classes de F1 (puces, barre basse) déclarées ici seulement. Composants de base « choix » et
   « barre basse collante » de la couche --tbd-*. — */
/* Choix (puces de statut, sélecteur de la maison) : pastilles de 44 px, l'actif en or pâle bordé d'or, texte d'encre. */
.tb-modul[data-design] .tb-status-puecke>button{min-height:var(--tap);padding:0 var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font-size:var(--tbd-t-sm);font-weight:550;transition:background-color var(--tbd-tr),border-color var(--tbd-tr)}
.tb-modul[data-design] .tb-status-puecke>button:hover{border-color:color-mix(in oklab,var(--tbd-or) 45%,var(--tbd-line))}
.tb-modul[data-design] .tb-entwuerfe,.tb-modul[data-design] .tb-konflikt-zwei{border-inline-start-width:1px;border-inline-start-color:color-mix(in oklab,var(--st-warn) 35%,var(--flaeche))}
/* 2e passe : dans l'en-tête du jour, les quatre puces tiennent sur une ligne (« Mehr … » à côté, ou dessous s'il manque
   la place) ; au téléphone, une grille 2 × 2 juste, « Mehr … » sur toute la largeur. */
.tb-modul[data-design] .tb-tag-kopf[data-d3] .tb-status-puecke{flex-wrap:nowrap}
@media(max-width:639.98px){.tb-modul[data-design] .tb-tag-kopf[data-d3] .tb-status-puecke{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));flex-basis:100%}}
/* 2e passe (audit n° 8) : la tâche repliée au bureau, comme la planche Main — le titre, l'aperçu en gris (jamais coupé), « Aufklappen » en bouton fantôme or à droite ; une ligne de 56 px, un filet doux au-dessus. */
.tb-modul[data-design] .tb-thema--zu .tb-thema-umschalter{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px var(--tbd-s4);min-height:var(--tbd-zeile);padding:var(--tbd-s2) 0;text-align:start;font-size:var(--tbd-t-md);font-weight:650;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-thema--zu .tb-thema-umschalter>.tb-thema-vorschau{grid-column:1;font-weight:400;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-thema--zu .tb-thema-umschalter>.tb-thema-auf{grid-column:2;grid-row:1/span 2;display:inline-flex;align-items:center;min-height:var(--tap);padding:0 var(--tbd-s3);border-radius:var(--tbd-r);color:var(--tbd-or-tief);font-family:var(--jf);font-size:var(--tbd-t-sm);font-weight:650}
.tb-modul[data-design] .tb-thema--zu .tb-thema-umschalter:hover>.tb-thema-auf{background:var(--tbd-or-blass)}
.tb-modul[data-design] .tb-status-puecke>button[aria-checked=true]{border-color:var(--tbd-or);background:var(--tbd-or-blass);color:var(--tbd-ink);font-weight:650}
/* Barre basse collante (la seule permise) : carte claire, ombre portée vers le haut, pas de cadre lourd. */
.tb-modul[data-design] .tb-schnell-leiste{padding:var(--tbd-s2) var(--tbd-s2) var(--tbd-s2) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:color-mix(in srgb,var(--tbd-card) 96%,transparent);box-shadow:0 -1px 0 var(--tbd-line-weich),0 8px 28px color-mix(in srgb,var(--tinte) 12%,transparent)}
/* — 27 · Wochenvorrat (C1-c, clé tagesbericht:vorrat) : la réserve de la KW sous la KwLeiste ; ni cloche ni pastille (posée AVANT 17, qui reste la dernière) — */
.tb-vorrat{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;max-width:100%;padding:var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--st-info);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);overflow-wrap:break-word}
.tb-vorrat-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--sp-1) var(--sp-3);min-width:0}
.tb-vorrat-kopf>h3{flex:1 1 12rem;min-width:0;margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-vorrat-unter{font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.tb-vorrat-funktion{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding-top:var(--sp-2);border-top:1px solid var(--linie)}
.tb-vorrat-funktion>h4{margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-vorrat-funktion--vertretung>h4{color:var(--tx-body)}
.tb-vorrat-thema{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3);box-sizing:border-box;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche-hoch);color:var(--tinte)}
[data-theme=dark] .tb-vorrat-thema{border-color:var(--linie)}
.tb-vorrat-thema-titel{margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tinte);overflow-wrap:break-word}
.tb-vorrat-liste{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0;margin:0;padding:0;list-style:none}
.tb-vorrat-fall{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0;padding-inline-start:var(--sp-3);border-inline-start:3px solid var(--linie-stark)}
.tb-vorrat-fall--rot{border-inline-start-color:var(--st-gefahr)}
.tb-vorrat-fall--orange{border-inline-start-color:var(--st-warn)}
.tb-vorrat-fall--info{border-inline-start-color:var(--st-info)}
.tb-vorrat-text{font-size:var(--fs-sm);line-height:1.45;color:var(--tinte);overflow-wrap:break-word}
.tb-vorrat-meta{font-size:var(--fs-xs);line-height:1.45;color:var(--tx-body);overflow-wrap:break-word}
.tb-vorrat-aufgabe{font-size:var(--fs-xs);font-weight:650;line-height:1.45;color:var(--tx-body)}
.tb-vorrat-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2);min-width:0}
.tb-vorrat-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
.tb-vorrat-meldung{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:break-word}
.tb-vorrat-quelle{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
@media(max-width:639.98px){
  .tb-vorrat{padding:var(--sp-3)}
  .tb-vorrat-thema{padding:var(--sp-2) var(--sp-3)}
  .tb-vorrat-aktion>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}

/* — 17 · Le stand de saisie (lot 5, A12) : qui n'est pas à jour, ses jours ouverts en pastilles, le rappel par le Team — */
.tb-stand .tb-stand-gruppe+.tb-stand-gruppe{margin-top:var(--sp-2)}
.tb-stand-filter{flex-wrap:wrap}
.tb-stand-gruppe{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}
.tb-stand-gruppe-titel{margin:0;font-size:var(--fs-sm);font-weight:650;line-height:1.35;color:var(--tx-body)}
.tb-stand-liste{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;margin:0;padding:0;list-style:none}
.tb-stand-person{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3) var(--sp-4);box-sizing:border-box;border:1px solid var(--linie);border-inline-start:4px solid var(--linie-stark);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte)}
.tb-stand-person--offen{border-inline-start-color:var(--st-warn)}
.tb-stand-person--ok{border-inline-start-color:var(--st-ok)}
.tb-stand-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--sp-1) var(--sp-3);min-width:0}
.tb-stand-name{min-width:0;font-size:var(--fs-md);font-weight:650;line-height:1.35;overflow-wrap:break-word}
.tb-stand-zahl{font-size:var(--fs-sm);font-weight:650;color:var(--tx-body);font-variant-numeric:tabular-nums}
.tb-stand-person--offen .tb-stand-zahl{color:var(--st-warn)}
.tb-stand-person--ok .tb-stand-zahl{color:var(--st-ok)}
.tb-stand-tage{display:flex;flex-wrap:wrap;gap:var(--sp-1);min-width:0;margin:0;padding:0;list-style:none}
.tb-stand-chip{display:inline-flex;align-items:center;padding:2px 10px;border:1px solid color-mix(in oklab,var(--st-warn) 35%,var(--flaeche));border-radius:999px;background:color-mix(in oklab,var(--st-warn) 10%,var(--flaeche));color:var(--tinte);font-size:var(--fs-xs);font-weight:600;line-height:1.5;font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-stand-meta{display:flex;flex-wrap:wrap;gap:0 var(--sp-1);margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.tb-stand-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3);min-width:0}
.tb-stand-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);min-width:var(--tap)}
.tb-stand-grund{font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.tb-stand-vorschau{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0;padding:var(--sp-3);box-sizing:border-box;border:1px dashed var(--linie-stark);border-radius:12px;background:var(--flaeche-hoch)}
.tb-stand-an{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.tb-stand-text{margin:0;font-size:var(--fs-md);line-height:1.5;color:var(--tinte);overflow-wrap:break-word}
.tb-stand-meldung{align-self:flex-start}
@media(max-width:640px){
  .tb-stand-person{padding:var(--sp-3)}
  .tb-stand-aktion>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}

/* ====== M8 design3c (m3/tb-design3c, 26.11.2026) · les écrans Team « Cockpit » (+ Offene Punkte), « Kalender », « Lesen »
   (Person wählen, Jahr, Monat, KW, Tag) et « Ziele » — retours de la gérante (captures prod 3.png et 4.png, « ultra premium »,
   « plus d'air »). TOUT sous .tb-modul[data-design] (clé tagesbericht:design ; AUS : aucune règle ne prend). Les classes
   neuves portent tb-cp- (Cockpit), tb-lz- (Lesen), tb-zt- (Ziele), tb-tk- (Kalender). Aucune position collante (banc ②
   de styles.test, non relâché) : au téléphone, le nom vit dans chaque ligne d'une LISTE, pas dans une colonne figée. ====== */
/* design3c · les jetons --tbd-* et les utilitaires (.tb-d3-*, .tb-knopf--leise) viennent de la couche de design3
   (fusionnée @23755ec9a8) : aucun doublon ici. */
/* design3c · LES PANNEAUX de ce lot : 40 px entre les blocs, et 96 px sous le dernier — le bouton flottant « J » de la
   maison (coin bas droit) ne recouvre plus rien (capture 4.png, défaut 8). */
.tb-modul[data-design]>[role=tabpanel]:is([data-panel=cockpit],[data-panel=kalender],[data-panel=lesen],[data-panel=ziele]){--tb3c-schatten:0 1px 2px color-mix(in oklab,var(--schleier) 10%,transparent),0 8px 24px color-mix(in oklab,var(--schleier) 7%,transparent);display:flex;flex-direction:column;gap:var(--tbd-sektion);width:100%;max-width:var(--tbd-breite);min-width:0;margin-inline:auto;box-sizing:border-box;padding-bottom:0}
@media(min-width:641px){.tb-modul[data-design]>[role=tabpanel]:is([data-panel=cockpit],[data-panel=kalender],[data-panel=lesen],[data-panel=ziele]){--tbd-pad:24px}}

/* —— design3c · LA BARRE DE PÉRIODE (Cockpit, Kalender, Lesen) : un contrôle segmenté plat à gauche (piste --tbd-line-weich,
   40 px, rayon 10, 4 px de marge ; le segment actif en carte, encre, 600 — sans dégradé, sans relief, sans or), et à droite
   un seul groupe « ‹ Nov 2026 › » + « Heute » discret. Une ligne, sur les verticales de la grille (1200 px au plus, centrée).
   La piste est le ::before du nav (les segments, en position relative, se peignent au-dessus) : aucune balise neuve dans
   le cadre de design3. —— */
.tb-modul[data-design] nav.tb-navi.tb-navi-team{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:0;width:100%;max-width:var(--tbd-breite);min-height:40px;margin-inline:auto;box-sizing:border-box;padding:0}
.tb-modul[data-design] nav.tb-navi.tb-navi-team::before{content:"";position:absolute;top:0;left:0;width:calc(3 * 104px + 8px);height:40px;border-radius:10px;background:var(--tbd-line-weich)}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode]{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:0 0 104px;width:104px;height:32px;min-height:32px;min-width:0;margin:4px 0;padding:0 var(--tbd-s3);box-sizing:border-box;border:0;border-radius:7px;background:transparent;box-shadow:none;color:var(--tbd-muted);font-size:var(--tbd-t-sm);font-weight:500;letter-spacing:0;transition:color var(--tbd-tr),background-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode]:first-child{margin-inline-start:4px}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode]:nth-child(3){margin-inline-end:4px}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode]:hover{border:0;background:transparent;color:var(--tbd-ink)}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode][aria-pressed=true]{border:0;background:var(--tbd-card);color:var(--tbd-ink);font-weight:600;box-shadow:0 1px 2px color-mix(in oklab,var(--tbd-ink) 14%,transparent),0 0 0 1px color-mix(in oklab,var(--tbd-ink) 5%,transparent)}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode]:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:1px}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>.tb-navi-pfeil{position:relative;display:inline-grid;place-items:center;flex:0 0 36px;width:36px;height:36px;min-width:0;min-height:0;padding:0;box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:var(--tbd-r-s);background:var(--tbd-card);box-shadow:none;color:var(--tbd-ink);font-size:var(--tbd-t-lg);line-height:1}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>.tb-navi-pfeil[data-schritt="-1"]{margin-inline-start:auto}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>.tb-navi-pfeil:hover{border-color:var(--tbd-neutral);background:var(--tbd-card)}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>strong{flex:0 0 auto;min-width:9rem;padding:0 var(--tbd-s3);font-size:var(--fs-lg);font-weight:600;line-height:1.3;letter-spacing:-.005em;text-align:center;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>.tb-navi-heute{display:inline-flex;align-items:center;min-height:36px;height:36px;margin-inline-start:var(--tbd-s2);padding:0 var(--tbd-s3);border:0;border-radius:var(--tbd-r-s);background:transparent;box-shadow:none;color:var(--tbd-muted);font-size:var(--tbd-t-sm);font-weight:500}
.tb-modul[data-design] nav.tb-navi.tb-navi-team>.tb-navi-heute:hover{background:var(--tbd-line-weich);color:var(--tbd-ink)}
/* au téléphone (banc 390 de la maison) : trois segments qui se partagent la piste, puis « ‹ période › Heute » sur la 2e ligne */
@media(max-width:640px){
  .tb-modul[data-design] nav.tb-navi.tb-navi-team{column-gap:var(--sp-1);row-gap:var(--tbd-s3)}
  .tb-modul[data-design] nav.tb-navi.tb-navi-team::before{left:-4px;width:calc(100% + 8px)}
  .tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode]{flex:1 1 calc((100% - 2 * var(--sp-1)) / 3 - 1px);width:auto;min-width:0}
  .tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode]:is(:first-child,:nth-child(3)){margin-inline:0}
  .tb-modul[data-design] nav.tb-navi.tb-navi-team>.tb-navi-pfeil{flex:0 0 auto;width:var(--tap);height:var(--tap)}
  .tb-modul[data-design] nav.tb-navi.tb-navi-team>.tb-navi-pfeil[data-schritt="-1"]{margin-inline-start:0}
  .tb-modul[data-design] nav.tb-navi.tb-navi-team>strong{flex:1 1 0;min-width:0}
}

/* —— design3c · COCKPIT —— */
.tb-modul[data-design] .tb-cp{display:flex;flex-direction:column;gap:var(--tbd-sektion);min-width:0;container-type:inline-size;container-name:tbcp}
.tb-modul[data-design] .tb-cp-sektion{display:flex;flex-direction:column;gap:var(--tbd-grille-gap);min-width:0}
.tb-modul[data-design] .tb-cp-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s1) var(--tbd-s4);min-width:0;margin:0;padding:0}
.tb-modul[data-design] .tb-cp-titel{margin:0;font-size:var(--fs-2xl);font-weight:600;line-height:1.2;letter-spacing:-.015em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-cp-meta{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-cp-leer{margin:0;font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
/* les chiffres clés : quatre, grands, alignés à gauche ; surtitre en petites capitales, unité plus petite en muted */
.tb-modul[data-design] .tb-cp .tb-kachel-reihe.tb-cp-haupt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--tbd-grille-gap);min-width:0}
.tb-modul[data-design] .tb-cp button.tb-kachel.tb-cp-kachel{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:var(--tbd-s3);min-width:0;min-height:0;margin:0;padding:var(--tbd-pad);box-sizing:border-box;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten);color:var(--tbd-ink);font:inherit;text-align:left;cursor:pointer;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr),background-color var(--tbd-tr)}
.tb-modul[data-design] .tb-cp button.tb-kachel.tb-cp-kachel:hover{border-color:var(--tbd-line);box-shadow:var(--tbd-schatten-hoch)}
.tb-modul[data-design] .tb-cp button.tb-kachel.tb-cp-kachel[aria-pressed=true]{border-color:var(--tbd-or);box-shadow:inset 0 0 0 1px var(--tbd-or),var(--tb3c-schatten)}
.tb-modul[data-design] .tb-cp .tb-cp-ueber{display:block;margin:0;font-size:var(--tbd-t-xs);font-weight:600;letter-spacing:.06em;line-height:1.3;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp .tb-cp-wert{display:inline-flex;align-items:baseline;gap:6px;min-width:0;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-cp .tb-cp-kachel .tb-cp-zahl{font-size:42px;font-weight:600;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-cp .tb-cp-einheit{font-size:var(--tbd-t-md);font-weight:500;letter-spacing:0;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp .tb-cp-unter{display:block;font-size:var(--tbd-t-sm);font-weight:450;line-height:1.45;color:var(--tbd-muted);font-variant-numeric:tabular-nums}
/* la fine barre de quote : NEUTRE (décision n° 10), bleu nuit sur filet doux */
.tb-modul[data-design] .tb-cp .tb-cp-balken{display:block;width:100%;height:4px;margin:var(--tbd-s1) 0;overflow:hidden;border-radius:999px;background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-cp .tb-cp-balken>span{display:block;height:100%;border-radius:inherit;background:var(--tbd-ink)}
/* la bande secondaire : une carte, six chiffres compacts séparés par un filet ; 6, 3 ou 2 colonnes : jamais d'orphelin */
.tb-modul[data-design] .tb-cp .tb-kachel-reihe.tb-cp-neben{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));column-gap:var(--tbd-grille-gap);row-gap:0;min-width:0;padding:0;box-sizing:border-box;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-cp button.tb-cp-mini{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:var(--tbd-s1);min-width:0;min-height:var(--tap);margin:0;padding:var(--tbd-s5) var(--tbd-s2) var(--tbd-s5) var(--tbd-pad);box-sizing:border-box;border:0;border-radius:var(--tbd-r-l);background:transparent;box-shadow:none;color:var(--tbd-ink);font:inherit;text-align:left;cursor:pointer;transition:background-color var(--tbd-tr)}
/* le filet entre deux chiffres tombe AU MILIEU de la gouttière de 24 px : chaque chiffre commence sur une colonne de la grille (+ 32 px, comme les grandes cartes) */
.tb-modul[data-design] .tb-cp button.tb-cp-mini+button.tb-cp-mini::before{content:"";position:absolute;top:var(--tbd-s5);bottom:var(--tbd-s5);left:calc(var(--tbd-grille-gap) / -2);width:1px;background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-cp button.tb-cp-mini:hover{background:color-mix(in oklab,var(--tbd-bg) 60%,var(--tbd-card))}
.tb-modul[data-design] .tb-cp button.tb-cp-mini[aria-pressed=true]{background:var(--tbd-or-blass);box-shadow:inset 0 0 0 1px var(--tbd-or)}
.tb-modul[data-design] .tb-cp .tb-cp-mini .tb-cp-zahl{font-size:var(--tbd-t-xl);font-weight:650;line-height:1.2;letter-spacing:-.02em}
.tb-modul[data-design] .tb-cp .tb-cp-mini .tb-cp-unter{font-size:var(--tbd-t-xs)}
/* sous ~1060 px de contenu (1280 avec le menu) : la bande passe à 3 × 4 colonnes et le Schnellzugriff à 2 × 6 colonnes —
   toujours sur la même grille de 12, jamais un libellé coupé */
@container tbcp (max-width:1060px){
  .tb-modul[data-design] .tb-cp .tb-kachel-reihe.tb-cp-neben{grid-template-columns:repeat(3,minmax(0,1fr))}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini:nth-child(3n+1)::before{display:none}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini:nth-child(n+4)::after{content:"";position:absolute;top:0;left:calc(var(--tbd-grille-gap) / -2);right:calc(var(--tbd-grille-gap) / -2);height:1px;background:var(--tbd-line-weich)}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini:nth-child(3n+1)::after{left:0}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini:nth-child(3n)::after{right:0}
}
@container tbcp (max-width:860px){
  .tb-modul[data-design] .tb-cp .tb-kachel-reihe.tb-cp-haupt{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container tbcp (max-width:520px){
  .tb-modul[data-design] .tb-cp .tb-kachel-reihe.tb-cp-haupt{gap:var(--tbd-s3)}
  .tb-modul[data-design] .tb-cp button.tb-kachel.tb-cp-kachel{padding:var(--tbd-s4)}
  .tb-modul[data-design] .tb-cp .tb-cp-kachel .tb-cp-zahl{font-size:var(--fs-5xl)}
  .tb-modul[data-design] .tb-cp .tb-kachel-reihe.tb-cp-neben{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--tbd-s3)}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini{padding:var(--tbd-s3) var(--tbd-s2) var(--tbd-s3) var(--tbd-s4)}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini+button.tb-cp-mini::before{display:block;left:calc(var(--tbd-s3) / -2)}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini:nth-child(2n+1)::before{display:none}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini:nth-child(n+3)::after{content:"";position:absolute;top:0;left:calc(var(--tbd-s3) / -2);right:calc(var(--tbd-s3) / -2);height:1px;background:var(--tbd-line-weich)}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini:nth-child(2n+1)::after{left:0;right:calc(var(--tbd-s3) / -2)}
  .tb-modul[data-design] .tb-cp button.tb-cp-mini:nth-child(2n)::after{right:0;left:calc(var(--tbd-s3) / -2)}
}
/* la liste filtrée sous les chiffres (un clic sur un chiffre) : une carte calme, le nom en lien discret */
.tb-modul[data-design] .tb-cp .tb-matrix[data-filter]{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-cp .tb-matrix[data-filter]>.tb-werkzeug{justify-content:space-between}
.tb-modul[data-design] .tb-cp .tb-matrix[data-filter]>table{width:100%;border-collapse:collapse}
.tb-modul[data-design] .tb-cp .tb-matrix[data-filter]>table :is(th,td){height:52px;padding:0 var(--tbd-s4);border-bottom:1px solid var(--tbd-line-weich);text-align:left;vertical-align:middle;font-size:var(--tbd-t-sm);font-weight:450;letter-spacing:0;text-transform:none;white-space:normal;color:var(--tbd-body);background:transparent;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-cp .tb-matrix[data-filter]>table thead :is(th,td){height:40px;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp .tb-matrix[data-filter]>table tbody tr:last-child>*{border-bottom:0}
.tb-modul[data-design] .tb-cp .tb-matrix[data-filter]>table th[scope=row]>.tb-knopf{min-height:var(--tap);padding:0 var(--tbd-s2);margin-inline-start:calc(-1 * var(--tbd-s2));border-color:transparent;background:transparent;color:var(--tbd-ink);font-weight:600}
.tb-modul[data-design] .tb-cp .tb-matrix[data-filter]>table th[scope=row]>.tb-knopf:hover{background:var(--tbd-or-blass)}
/* Schnellzugriff : grille régulière, 3 cartes au plus, sans trait de couleur ; avatar en teinte douce de la personne */
.tb-modul[data-design] .tb-cp .tb-personen.tb-cp-personen{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--tbd-grille-gap);align-items:stretch;min-width:0}
@container tbcp (max-width:860px){.tb-modul[data-design] .tb-cp .tb-personen.tb-cp-personen{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container tbcp (max-width:520px){.tb-modul[data-design] .tb-cp .tb-personen.tb-cp-personen{grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3)}}
.tb-modul[data-design] .tb-cp button.tb-person-karte.tb-cp-person{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-rows:auto auto 1fr;grid-template-areas:"mono text text" "balken balken quote" "zuletzt zuletzt zuletzt";align-items:center;gap:var(--tbd-s4) var(--tbd-s3);min-width:0;min-height:var(--tap);margin:0;padding:var(--tbd-pad);box-sizing:border-box;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten);color:var(--tbd-ink);font:inherit;text-align:left;cursor:pointer;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] .tb-cp button.tb-person-karte.tb-cp-person:hover{border-color:var(--tbd-line);box-shadow:var(--tbd-schatten-hoch)}
.tb-modul[data-design] .tb-cp .tb-monogramm.tb-cp-mono{grid-area:mono;width:40px;height:40px;background:var(--tb-farbe-fl);color:var(--tb-farbe);font-size:var(--tbd-t-sm);font-weight:650;letter-spacing:.02em}
.tb-modul[data-design] .tb-cp .tb-cp-person-text{grid-area:text;display:flex;flex-direction:column;gap:2px;min-width:0}
.tb-modul[data-design] .tb-cp .tb-cp-person .tb-person-name{display:block;min-width:0;font-size:var(--tbd-t-md);font-weight:600;line-height:1.35;letter-spacing:-.005em;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-cp .tb-cp-funktionen{display:block;min-width:0;font-size:var(--tbd-t-sm);line-height:1.4;color:var(--tbd-muted);overflow-wrap:break-word}
.tb-modul[data-design] .tb-cp .tb-cp-person-quote{grid-area:quote;justify-self:end}
.tb-modul[data-design] .tb-cp .tb-cp-person .tb-person-quote{font-size:var(--tbd-t-lg);font-weight:650;letter-spacing:-.01em;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-cp .tb-cp-person>.tb-cp-balken{grid-area:balken;margin:0}
.tb-modul[data-design] .tb-cp .tb-cp-zuletzt{grid-area:zuletzt;min-width:0;font-size:var(--tbd-t-sm);line-height:1.4;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp .tb-cp-datum{color:var(--tbd-body);font-variant-numeric:tabular-nums}
/* LE TABLEAU des mois (capture 4.png) : un seul tableau, filets très légers, lignes de 54 px, mois compacts, le mois
   courant sous un en-tête discret et une teinte à peine visible ; gras sur la seule Quote ; aucune chaleur or. Les
   sélecteurs portent la portée .tb-cp.tb-cp-tabelle : ils passent devant les règles de matrice d'hier (§10, lot 3). */
.tb-modul[data-design] .tb-cp .tb-cp-matrix{display:block;min-width:0}
/* UNE carte par tableau (titre et sous-titre DANS la carte, sur la verticale de la première colonne) : padding 32, le tableau
   court d'un bord à l'autre, sa première et sa dernière colonne retrouvent les 32 px du titre */
.tb-modul[data-design] .tb-cp .tb-cp-sektion.tb-cp-tafel{gap:var(--tbd-grille-gap);padding:var(--tbd-pad) 0 var(--tbd-s2);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten);overflow:hidden}
.tb-modul[data-design] .tb-cp .tb-cp-tafel>.tb-cp-kopf{padding-inline:var(--tbd-pad)}
.tb-modul[data-design] .tb-cp .tb-cp-tafel>.tb-legende{margin:0;padding:var(--tbd-s2) var(--tbd-pad) var(--tbd-s5)}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]{padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:var(--tbd-line) transparent}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table :is(th,td){width:auto;height:var(--tbd-zeile);padding:0 var(--tbd-zelle-x);box-sizing:border-box;border:0;border-bottom:1px solid var(--tbd-line-weich);background:transparent;color:var(--tbd-body);font-size:var(--tbd-t-md);font-weight:450;letter-spacing:0;line-height:1.3;text-align:right;text-transform:none;vertical-align:middle;white-space:nowrap;transition:background-color var(--tbd-tr)}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>thead :is(th,td){height:44px;padding-bottom:var(--tbd-s3);border-bottom:1px solid var(--tbd-line);vertical-align:bottom;font-size:var(--tbd-t-xs);font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted);white-space:normal;hyphens:auto;overflow-wrap:normal}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>thead>tr.tb-cp-gruppen>*{height:32px;padding-bottom:var(--tbd-s2);border-bottom:0;vertical-align:bottom}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>thead>tr.tb-cp-gruppen>td.tb-cp-gruppe-leer{padding:0;background:transparent}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>thead>tr.tb-cp-gruppen>th[rowspan]{height:auto;padding-bottom:var(--tbd-s3);border-bottom:1px solid var(--tbd-line);vertical-align:bottom;text-align:left}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>thead>tr.tb-cp-gruppen>th.tb-cp-gruppe{padding-bottom:var(--tbd-s2);border-bottom:1px solid var(--tbd-line-weich);background:transparent;color:var(--tbd-ink);text-align:center;letter-spacing:.06em}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table th.tb-cp-monat,.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table td.tb-cp-monat{padding-inline:var(--tbd-zelle-x);text-align:right}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table :is(th,td).tb-cp-summen{background:transparent}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table :is(th,td).tb-cp-summen[data-gruppe=start]{box-shadow:inset 1px 0 0 var(--tbd-line-weich)}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table th[scope=row]{width:28%;padding-inline-start:var(--tbd-pad);text-align:left;color:var(--tbd-ink);font-size:var(--tbd-t-md);font-weight:600;white-space:normal}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>thead th[rowspan]{width:28%;padding-inline-start:var(--tbd-pad)}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table :is(th,td):last-child{padding-inline-end:var(--tbd-pad)}
/* l'année (12 mois + 4 totaux) : la table prend la largeur de ses chiffres (cellules sans retour) et défile DANS sa carte s'il le faut */
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table:has(>thead>tr:last-child>th:nth-child(9)){table-layout:auto}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table:has(>thead>tr:last-child>th:nth-child(9)) :is(th[scope=row],thead th[rowspan]){width:15rem}
.tb-modul[data-design] .tb-cp .tb-cp-tabelle .tb-cp-name{display:block;white-space:normal;overflow-wrap:break-word}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>tbody>tr:hover>*{background:color-mix(in oklab,var(--tbd-bg) 55%,var(--tbd-card))}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>tbody>tr.tb-matrix-summe{background:transparent}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>tbody>tr.tb-cp-summe>*{border-top:1px solid var(--linie-stark,var(--tbd-line));border-bottom:0;background:color-mix(in oklab,var(--tbd-line-weich) 40%,var(--tbd-card));color:var(--tbd-ink);font-weight:600}
.tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>tbody>tr.tb-cp-summe>th{font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp .tb-cp-tabelle button.tb-matrix-zelle.tb-cp-zelle,.tb-modul[data-design] .tb-cp .tb-cp-tabelle span.tb-cp-zelle{display:inline-flex;align-items:center;justify-content:flex-end;gap:1px;width:auto;min-width:3.5rem;height:var(--tap);min-height:var(--tap);margin:0 calc(-1 * var(--tbd-s2)) 0 0;padding:0 var(--tbd-s2);box-sizing:border-box;vertical-align:middle;border:0;border-radius:var(--tbd-r-s);background:transparent;color:inherit;font:inherit;font-size:var(--tbd-t-md);font-weight:450;line-height:1;text-align:right;cursor:pointer;transition:background-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] .tb-cp .tb-cp-tabelle span.tb-cp-zelle{cursor:default;color:inherit;font-weight:inherit}
/* la mini-barre se pose SOUS le chiffre sans le pousser : tous les chiffres d'une ligne sur la même ligne de base */
.tb-modul[data-design] .tb-cp .tb-cp-tabelle .tb-cp-zelle{position:relative}
.tb-modul[data-design] .tb-cp .tb-cp-tabelle button.tb-matrix-zelle.tb-cp-zelle:hover{background:var(--tbd-card);box-shadow:inset 0 0 0 1px var(--tbd-line)}
.tb-modul[data-design] .tb-cp .tb-cp-tabelle button.tb-matrix-zelle.tb-cp-zelle:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:0}
.tb-modul[data-design] .tb-cp .tb-cp-tabelle .tb-cp-zelle>.tb-cp-zahl{grid-area:zahl}
.tb-modul[data-design] .tb-cp .tb-cp-tabelle .tb-cp-zelle>.tb-cp-von{color:var(--tbd-muted);white-space:pre}
.tb-modul[data-design] .tb-cp .tb-cp-mini-balken{grid-area:balken;display:block;width:100%;min-width:2.25rem;height:3px;overflow:hidden;border-radius:999px;background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-cp .tb-cp-mini-balken>span{display:block;height:100%;border-radius:inherit;background:color-mix(in oklab,var(--tbd-nacht) 45%,var(--tbd-card))}
.tb-modul[data-design] .tb-cp .tb-cp-quote-zahl{font-weight:600;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-cp .tb-cp-offen[data-warn]{color:var(--tbd-warn);font-weight:600}
/* au téléphone : la liste (le nom dans chaque ligne), pas le tableau rétréci */
.tb-modul[data-design] .tb-cp .tb-cp-liste{display:none}
@media(max-width:640px){
  .tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]{display:none}
  .tb-modul[data-design] .tb-cp .tb-cp-liste{display:flex;flex-direction:column;margin:0;padding:var(--tbd-s1) 0;list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
}
.tb-modul[data-design] .tb-cp .tb-cp-listenzeile{min-width:0;margin:0;padding:0;border-bottom:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-cp .tb-cp-listenzeile:last-child{border-bottom:0}
.tb-modul[data-design] .tb-cp .tb-cp-listenzeile.tb-cp-summe{display:flex;flex-direction:column;gap:var(--tbd-s1);padding:var(--tbd-s4) var(--tbd-pad);border-top:1px solid var(--tbd-line)}
.tb-modul[data-design] .tb-cp button.tb-cp-listenknopf{display:flex;flex-direction:column;align-items:stretch;gap:var(--tbd-s2);width:100%;min-height:var(--tap);margin:0;padding:var(--tbd-s4) var(--tbd-pad);box-sizing:border-box;border:0;border-radius:0;background:transparent;color:var(--tbd-ink);font:inherit;text-align:left;cursor:pointer}
.tb-modul[data-design] .tb-cp button.tb-cp-listenknopf:active{background:var(--tbd-or-blass)}
.tb-modul[data-design] .tb-cp .tb-cp-listenkopf{display:flex;align-items:baseline;justify-content:space-between;gap:var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-cp .tb-cp-listenkopf>.tb-cp-name{min-width:0;font-size:var(--tbd-t-md);font-weight:600;overflow-wrap:break-word}
.tb-modul[data-design] .tb-cp .tb-cp-summe .tb-cp-listenkopf>.tb-cp-name{font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp .tb-cp-listenkopf>.tb-cp-zahl{font-weight:650;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-cp :is(.tb-cp-listenwerte,.tb-cp-listenmonate){display:block;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-cp .tb-cp-listenmonate{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
/* le Status-Spiegel : la même grammaire de tableau, défilement DANS la carte, plus aucun fondu ni débord */
.tb-modul[data-design] .tb-cp .tb-spiegel{display:block;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:var(--tbd-line) transparent}
.tb-modul[data-design] .tb-cp .tb-spiegel>table{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-cp .tb-spiegel>table :is(th,td){width:auto;height:var(--tbd-zeile);padding:0 6px;box-sizing:border-box;border:0;border-bottom:1px solid var(--tbd-line-weich);background:transparent;color:var(--tbd-body);font-size:var(--tbd-t-md);font-weight:450;letter-spacing:0;text-align:center;text-transform:none;vertical-align:middle;white-space:nowrap}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>thead :is(th,td){height:auto;padding-block:var(--tbd-s2) var(--tbd-s3);border-bottom:1px solid var(--tbd-line);vertical-align:bottom;padding-inline:4px;font-size:var(--tbd-t-xs);font-weight:600;letter-spacing:0;line-height:1.3;color:var(--tbd-muted);white-space:normal;hyphens:manual;overflow-wrap:normal}
.tb-modul[data-design] .tb-cp .tb-spiegel>table :is(tbody>tr,thead>tr:first-child)>:first-child{width:18%;padding-inline-start:var(--tbd-pad);text-align:left;color:var(--tbd-ink);font-weight:600;white-space:normal}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>thead :is(th,td):first-child{color:var(--tbd-muted);font-weight:650}
.tb-modul[data-design] .tb-cp .tb-spiegel>table :is(tbody>tr,thead>tr:first-child)>:last-child{padding-inline-end:var(--tbd-pad)}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>thead>tr:first-child>:last-child{width:10%}
/* au téléphone : chaque colonne prend la largeur de ses chiffres et de son en-tête, le tableau défile DANS sa carte */
@media(max-width:640px){.tb-modul[data-design] .tb-cp .tb-spiegel>table{table-layout:auto}.tb-modul[data-design] .tb-cp .tb-spiegel>table :is(th,td){padding-inline:var(--tbd-s2)}.tb-modul[data-design] .tb-cp .tb-spiegel>table :is(tbody>tr,thead>tr:first-child)>:first-child{padding-inline-start:var(--tbd-pad)}}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>thead>tr.tb-cp-sp-gruppen>th.tb-cp-sp-gruppe{padding-block:var(--tbd-s2);border-bottom:1px solid var(--tbd-line-weich);color:var(--tbd-ink);text-align:center;letter-spacing:.06em;text-transform:uppercase}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>thead>tr.tb-cp-sp-gruppen>th[rowspan]{vertical-align:bottom}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>thead>tr.tb-cp-sp-gruppen>th.tb-cp-sp-gruppe+th.tb-cp-sp-gruppe,.tb-modul[data-design] .tb-cp .tb-spiegel>table :is(th,td):is([data-status=urlaub],[data-wert=themen]){box-shadow:inset 1px 0 0 var(--tbd-line-weich)}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>thead>tr:last-child>th:is(:nth-child(7),:nth-child(11)){box-shadow:inset 1px 0 0 var(--tbd-line-weich)}
/* les zéros en muted : les vraies valeurs ressortent */
.tb-modul[data-design] .tb-cp .tb-spiegel>table td[data-null]{color:color-mix(in oklab,var(--tbd-muted) 70%,var(--tbd-card))}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr:hover>*{background:color-mix(in oklab,var(--tbd-bg) 55%,var(--tbd-card))}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr.tb-matrix-summe{background:transparent}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr.tb-matrix-summe>*{border-top:1px solid var(--linie-stark,var(--tbd-line));border-bottom:0;background:color-mix(in oklab,var(--tbd-line-weich) 40%,var(--tbd-card));color:var(--tbd-ink);font-weight:600}
.tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr.tb-matrix-summe>th{font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp .tb-spiegel .tb-spiegel-balken{width:100%;height:6px;min-width:0}
.tb-modul[data-design] .tb-cp .tb-legende{gap:var(--tbd-s2) var(--tbd-s5);font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp .tb-legende-punkt{width:8px;height:8px}
/* Offene Punkte (clé dialog) : vide = une ligne discrète ; sinon une vraie carte, liste à filets fins, actions à droite */
.tb-modul[data-design] .tb-cp-punkte{display:flex;flex-direction:column;gap:var(--tbd-grille-gap);min-width:0}
.tb-modul[data-design] .tb-cp-punkte:not([data-leer]){padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-cp-ruhig{display:inline-flex;flex-wrap:wrap;align-items:center;align-self:flex-start;gap:var(--tbd-s2) var(--tbd-s3);margin:0;padding:var(--tbd-s2) var(--tbd-s4) var(--tbd-s2) var(--tbd-s2);border:1px solid var(--tbd-line-weich);border-radius:999px;background:var(--tbd-card);color:var(--tbd-muted);font-size:var(--tbd-t-sm);line-height:1.4}
.tb-modul[data-design] .tb-cp-ruhig>strong{color:var(--tbd-ink);font-weight:600}
.tb-modul[data-design] .tb-cp-ruhig-zeichen{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--tbd-ok-fl);color:var(--tbd-ok);font-size:var(--tbd-t-xs);font-weight:700}
.tb-modul[data-design] .tb-cp-punkte-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2) var(--tbd-s4);min-width:0}
.tb-modul[data-design] .tb-cp-punkte-titel{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-cp-punkte .tb-cp-titel{margin-inline-end:var(--tbd-s1)}
.tb-modul[data-design] .tb-cp-punkte-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.tb-modul[data-design] .tb-cp-punkte-liste>li.tb-cp-punkt{display:flex;flex-direction:row;flex-wrap:nowrap;text-align:left;align-items:center;justify-content:space-between;gap:var(--tbd-s5);min-width:0;margin:0;padding:var(--tbd-s5) 0;border:0;border-top:1px solid var(--tbd-line-weich);border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-cp-punkt-text{display:flex;flex:1 1 auto;flex-direction:column;align-items:flex-start;gap:var(--tbd-s1);min-width:0}
.tb-modul[data-design] .tb-cp-punkt .tb-dialog-meta{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp-punkt .tb-dialog-meta>strong{color:var(--tbd-ink);font-weight:600}
.tb-modul[data-design] .tb-cp-punkt .tb-dialog-text{margin:0;font-size:var(--tbd-t-md);line-height:1.6;color:var(--tbd-body);overflow-wrap:break-word}
.tb-modul[data-design] .tb-cp-punkt .tb-dialog-aktionen{display:flex;flex:0 0 11.5rem;flex-wrap:nowrap;align-items:center;justify-content:flex-start;gap:var(--tbd-s2);margin:0}
@media(max-width:640px){.tb-modul[data-design] .tb-cp-punkte-liste>li.tb-cp-punkt{flex-wrap:wrap;gap:var(--tbd-s3)}}
/* design3c · les actions d'un point : « Öffnen » en secondaire (contour neutre, encre), « Erledigt » en fantôme — plus d'or en rafale */
.tb-modul[data-design] .tb-cp-punkt .tb-knopf.tb-cp-oeffnen{border-color:var(--tbd-line);background:var(--tbd-card);color:var(--tbd-ink);font-weight:600;box-shadow:none}
.tb-modul[data-design] .tb-cp-punkt .tb-knopf.tb-cp-oeffnen:hover{border-color:var(--tbd-or);background:var(--tbd-or-blass)}
.tb-modul[data-design] .tb-cp-punkt .tb-knopf.tb-knopf--leise{color:var(--tbd-muted);font-weight:500}
.tb-modul[data-design] .tb-cp-punkt .tb-knopf.tb-knopf--leise:hover{color:var(--tbd-ink);background:var(--tbd-line-weich)}
/* la vignette « écran incurvé » de la maison (.app-bg::after, styles.js) se lit sur ces tableaux blancs comme un fondu
   au bord droit et en bas (captures 3.png et 4.png, défauts 4 et 7) : retirée tant qu'un écran Team de la clé est ouvert. */
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .app-bg::after{box-shadow:none}
/* « Josan denkt mit » sous un écran Team de la clé : la même carte que les autres (filet line-weich, rayon 16, ombre douce),
   un seul filet or de 2 px en haut : celui de la maison (::before), aucun second */
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .jd-band-ende{margin-top:64px}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .jd-band-ende>.jd-band{padding:20px 28px;border:1px solid var(--linie-weich);border-radius:16px;background:var(--flaeche);box-shadow:0 1px 2px color-mix(in oklab,var(--schleier) 10%,transparent),0 8px 24px color-mix(in oklab,var(--schleier) 7%,transparent)}
/* sur les mêmes verticales que le contenu (le module garde 14 px de marge intérieure au bureau) ; la citation à 64 px du dernier bloc */
@media(min-width:641px){:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .jd-band-ende{margin-inline:14px}}
.tb-modul[data-design][data-anker="tagesbericht.team"] .tb-leitsatz-fuss{padding-top:calc(var(--tbd-sektion) - var(--tbd-s5))}
/* les tuiles montées sous le Cockpit (Ungedeckt, Fristen, Wochenvorrat) : cartes calmes, plus de trait or à gauche */
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion{gap:var(--tbd-s5);padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-inline-start:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel{align-items:flex-start;padding:var(--tbd-s4) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:color-mix(in oklab,var(--tbd-bg) 45%,var(--tbd-card));box-shadow:none;text-align:left}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel-wert{font-size:var(--tbd-t-xxl);font-weight:650}
/* leurs tuiles chiffrées : la même grille que les Kennzahlen (quatre colonnes au pas de 24 px), alignées à gauche */
/* les tuiles sur les verticales des Kennzahlen : la rangée court d'un bord de la carte à l'autre (même largeur que la rangée des
   Kennzahlen), 4 colonnes au pas de 24, chaque cellule à 28 px comme une Kennzahl, le filet au milieu de la gouttière */
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel-reihe{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:var(--tbd-grille-gap);row-gap:0;margin-inline:calc(-1 * var(--tbd-pad))}
/* aucune carte dans une carte : les tuiles deviennent des cellules séparées par un filet fin */
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel-reihe>.tb-kachel{position:relative;padding:var(--tbd-s1) var(--tbd-s2) var(--tbd-s1) var(--tbd-pad);border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel-reihe>.tb-kachel+.tb-kachel::before{content:"";position:absolute;top:0;bottom:0;left:calc(var(--tbd-grille-gap) / -2);width:1px;background:var(--tbd-line-weich)}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel-reihe>.tb-kachel:hover{background:transparent}
@media(max-width:640px){.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel-reihe{grid-template-columns:minmax(0,1fr);margin-inline:0}.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel-reihe>.tb-kachel{padding:var(--tbd-s3) 0;border-top:1px solid var(--tbd-line-weich)}.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel-reihe>.tb-kachel:first-child{border-top:0}.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion .tb-kachel-reihe>.tb-kachel+.tb-kachel::before{display:none}}
/* « Fristen der Woche » vide : une ligne — le titre et la semaine, le texte muted, les flèches à droite ; plus de carte haute */
@media(min-width:641px){.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion[data-anker="tagesbericht.fristen.woche"]:has(>p.tb-hinweis:last-child){display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"kopf text nav";align-items:center;column-gap:var(--tbd-s5)}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion[data-anker="tagesbericht.fristen.woche"]:has(>p.tb-hinweis:last-child)>.tb-funktion-kopf{grid-area:kopf;margin:0}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion[data-anker="tagesbericht.fristen.woche"]:has(>p.tb-hinweis:last-child)>p.tb-hinweis{grid-area:text;margin:0;color:var(--tbd-muted)}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion[data-anker="tagesbericht.fristen.woche"]:has(>p.tb-hinweis:last-child)>.tb-werkzeug{grid-area:nav;margin:0;flex-wrap:nowrap}}
/* —— design3c · LESEN (Person wählen, Tagesbericht lesen, Jahr · Monat · KW · Tag) : deux panneaux. À gauche la liste,
   aérée, la personne active nette (aria-current : fond or pâle, trait d'encre) ; à droite le rapport, en typographie de
   lecture (interligne 1,65, 70 signes au plus ; la taille reste celle que le lecteur choisit dans « Schrift / Größe »),
   les tâches séparées par l'espace et un filet, pas par des boîtes ; la Rückmeldung en fil discret sous sa tâche. —— */
.tb-modul[data-design] .tb-lz{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:start;gap:var(--tbd-grille-gap);min-width:0}
/* la grille de l'écran : la liste sur une colonne de quatre (la largeur d'une carte de chiffre du Cockpit), le rapport sur trois */
.tb-modul[data-design] .tb-lz>.tb-lz-bericht{grid-column:span 3}
.tb-modul[data-design] .tb-lz-liste{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;padding:var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-lz-frage{margin:0;padding:var(--tbd-s1) var(--tbd-s2) 0;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.07em;line-height:1.4;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-personen{display:flex;flex-direction:column;gap:2px;min-width:0;margin:0;padding:0;list-style:none}
.tb-modul[data-design] .tb-lz-personen>li{min-width:0;margin:0;padding:0}
.tb-modul[data-design] .tb-lz button.tb-person-karte.tb-lz-person{display:flex;align-items:center;gap:var(--tbd-s3);width:100%;min-width:0;min-height:52px;margin:0;padding:var(--tbd-s2) var(--tbd-s3);box-sizing:border-box;border:0;border-radius:var(--tbd-r);background:transparent;box-shadow:none;color:var(--tbd-ink);font:inherit;text-align:left;cursor:pointer;transition:background-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] .tb-lz button.tb-lz-person:hover{background:color-mix(in oklab,var(--tbd-bg) 70%,var(--tbd-card))}
.tb-modul[data-design] .tb-lz button.tb-lz-person[aria-current]{background:var(--tbd-or-blass);box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--tbd-or) 55%,var(--tbd-card))}
.tb-modul[data-design] .tb-lz .tb-monogramm.tb-lz-mono{flex:0 0 auto;width:36px;height:36px;background:var(--tb-farbe-fl);color:var(--tb-farbe);font-size:var(--tbd-t-xs);font-weight:650}
.tb-modul[data-design] .tb-lz-person-text{display:flex;flex-direction:column;gap:1px;min-width:0}
.tb-modul[data-design] .tb-lz-person .tb-person-name{font-size:var(--tbd-t-md);font-weight:600;line-height:1.3;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-lz-person[aria-current] .tb-person-name{font-weight:700}
.tb-modul[data-design] .tb-lz-person-unter{font-size:var(--tbd-t-xs);line-height:1.4;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-bericht{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
.tb-modul[data-design] .tb-lz-zurueck{display:none}
.tb-modul[data-design] .tb-lz-leer{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--tbd-s2);min-height:22rem;padding:var(--tbd-s7) var(--tbd-pad);box-sizing:border-box;border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-l);background:color-mix(in oklab,var(--tbd-card) 55%,transparent);text-align:center}
.tb-modul[data-design] .tb-lz-leer-zeichen{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:var(--tbd-or-blass);color:var(--tbd-or-tief);font-size:var(--tbd-t-lg);font-weight:600}
.tb-modul[data-design] .tb-lz-leer-titel{margin:var(--tbd-s2) 0 0;font-size:var(--tbd-t-lg);font-weight:650;letter-spacing:-.01em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-lz-leer-text{max-width:36ch;margin:0;font-size:var(--tbd-t-sm);line-height:1.6;color:var(--tbd-muted)}
@media(max-width:900px){
  .tb-modul[data-design] .tb-lz{grid-template-columns:minmax(0,1fr)}
  .tb-modul[data-design] .tb-lz>.tb-lz-bericht{grid-column:auto}
  .tb-modul[data-design] .tb-lz[data-gewaehlt] .tb-lz-liste{display:none}
  .tb-modul[data-design] .tb-lz:not([data-gewaehlt]) .tb-lz-bericht{display:none}
  .tb-modul[data-design] .tb-lz-zurueck{display:flex;justify-content:flex-start}
}
@media(max-width:640px){
  .tb-modul[data-design] .tb-lz-bericht .tb-thema>:is(.tb-feld,section.tb-dialog){padding-inline-start:0}
  .tb-modul[data-design] .tb-lz-bericht header.tb-tag-kopf{gap:var(--tbd-s2) var(--tbd-s3)}
}
/* le rapport lu (MeinTagesbericht nurLesen, dans .tb-lz-bericht seulement) : en-tête net, une carte de lecture */
.tb-modul[data-design] .tb-lz-bericht>.tb-modul{gap:var(--tbd-s5)}
.tb-modul[data-design] .tb-lz-bericht>.tb-modul>.tb-kopf{align-items:baseline;margin:0;padding:0;border:0}
.tb-modul[data-design] .tb-lz-bericht>.tb-modul>.tb-kopf>.tb-kopf-titel{font-size:var(--tbd-t-xl);font-weight:650;letter-spacing:-.018em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-lz-bericht>.tb-modul>.tb-kopf>.tb-kopf-unter{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-bericht section.tb-tag{display:flex;flex-direction:column;gap:var(--tbd-s5);min-width:0;padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-lz-bericht header.tb-tag-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s4);margin:0;padding:0 0 var(--tbd-s5);border:0;border-bottom:1px solid var(--tbd-line-weich);border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-lz-bericht header.tb-tag-kopf>.tb-kopf-titel{flex:1 1 100%;margin:0;font-size:var(--tbd-t-lg);font-weight:650;letter-spacing:-.012em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-lz-bericht header.tb-tag-kopf>.tb-kopf-unter{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-bericht header.tb-tag-kopf .tb-tag-zeit{display:inline-flex;align-items:baseline;gap:var(--tbd-s1)}
.tb-modul[data-design] .tb-lz-bericht header.tb-tag-kopf .tb-tag-zeit>.tb-feld-text{min-height:0;padding:0;border:0;background:transparent;box-shadow:none;font-weight:600;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-lz-bericht section.tb-tag>section.tb-funktion{display:flex;flex-direction:column;gap:0;min-width:0;margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-lz-bericht section.tb-tag>section.tb-funktion+section.tb-funktion{padding-top:var(--tbd-s5);border-top:1px solid var(--tbd-line)}
.tb-modul[data-design] .tb-lz-bericht .tb-funktion>.tb-funktion-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);margin:0 0 var(--tbd-s1);padding:0;border:0;background:transparent}
.tb-modul[data-design] .tb-lz-bericht .tb-funktion>.tb-funktion-kopf>h3{display:inline-flex;align-items:center;gap:var(--tbd-s2);margin:0;font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-bericht .tb-funktion>.tb-funktion-kopf>h3::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--tb-farbe,var(--tbd-line))}
.tb-modul[data-design] .tb-lz-bericht article.tb-thema{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;margin:0;padding:var(--tbd-s5) 0;border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-lz-bericht article.tb-thema+article.tb-thema{border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-lz-bericht .tb-thema-kopf{display:flex;align-items:baseline;gap:var(--tbd-s3);margin:0;padding:0;border:0;background:transparent}
.tb-modul[data-design] .tb-lz-bericht .tb-thema-kopf>.tb-thema-nr{flex:0 0 auto;min-width:1.6em;color:var(--tbd-muted);font-weight:600;font-variant-numeric:tabular-nums;background:transparent}
.tb-modul[data-design] .tb-lz-bericht .tb-thema-kopf>h4{margin:0;font-weight:650;letter-spacing:-.008em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-lz-bericht .tb-thema>.tb-feld{display:flex;flex-direction:column;gap:var(--tbd-label);min-width:0;margin:0;padding:0 0 0 calc(1.6em + var(--tbd-s3));border:0;background:transparent}
.tb-modul[data-design] .tb-lz-bericht .tb-thema>.tb-feld>.tb-feld-label{font-size:var(--tbd-t-sm);font-weight:600;letter-spacing:0;line-height:1.4;text-transform:none;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-bericht .tb-schreib-anzeige{max-width:72ch;font-size:var(--fs-lg);line-height:1.7;color:var(--tbd-body)}
.tb-modul[data-design] .tb-lz-bericht .tb-schreib-anzeige--leer{color:var(--tbd-muted)}
/* la Rückmeldung (clé dialog) : un fil sous la tâche, un trait fin à gauche, sans boîte ; le bouton devient discret */
.tb-modul[data-design] .tb-lz-bericht .tb-thema>section.tb-dialog{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:var(--tbd-s1) 0 0;padding:0 0 0 calc(1.6em + var(--tbd-s3));border:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-lz-bericht .tb-dialog-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.tb-modul[data-design] .tb-lz-bericht .tb-dialog-kopf>.tb-knopf{min-height:var(--tap);padding:0 var(--tbd-s3);margin-inline-start:calc(-1 * var(--tbd-s3));border-color:transparent;background:transparent;color:var(--tbd-or-tief);font-weight:600}
.tb-modul[data-design] .tb-lz-bericht .tb-dialog-kopf>.tb-knopf:hover{background:var(--tbd-or-blass)}
.tb-modul[data-design] .tb-lz-bericht .tb-dialog-faden{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:var(--tbd-s1) 0 var(--tbd-s1) var(--tbd-s4);border:0;border-inline-start:2px solid var(--tbd-line);background:transparent}
.tb-modul[data-design] .tb-lz-bericht .tb-dialog-liste{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
.tb-modul[data-design] .tb-lz-bericht li.tb-dialog-nachricht{display:flex;flex-direction:column;gap:var(--tbd-s1);margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-lz-bericht .tb-dialog-meta{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-bericht .tb-dialog-aktionen{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin:0}
/* design3c (retour coordinatrice, rapport ouvert) : « Erledigt ohne Antwort » s'aligne sur le fil et passe en fantôme — la
   Rückmeldung reste l'action, la clôture sans réponse un geste discret */
.tb-modul[data-design] .tb-lz-bericht section.tb-dialog>.tb-dialog-aktionen{padding-inline-start:calc(var(--tbd-s4) + 2px)}
.tb-modul[data-design] .tb-lz-bericht section.tb-dialog>.tb-dialog-aktionen>.tb-knopf{margin-inline-start:calc(-1 * var(--tbd-s3));border-color:transparent;background:transparent;box-shadow:none;color:var(--tbd-muted);font-weight:500}
.tb-modul[data-design] .tb-lz-bericht section.tb-dialog>.tb-dialog-aktionen>.tb-knopf:hover{color:var(--tbd-ink);background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-lz-bericht section.tb-dialog--tag{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:0;padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-lz-bericht section.tb-dialog--tag>.tb-dialog-titel{margin:0;font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--tbd-muted)}
/* Jahr, Monat, KW lus : aucune couleur de performance sur la personne lue (n° 10) — cartes blanches, état par le point */
.tb-modul[data-design] .tb-lz-bericht .tb-jahr-monat{grid-template-columns:repeat(auto-fill,minmax(min(100%,10rem),1fr));gap:var(--tbd-s3)}
.tb-modul[data-design] .tb-lz-bericht button.tb-jahr-zelle{gap:4px;min-height:5.5rem;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-card);color:var(--tbd-ink);box-shadow:none;font-variant-numeric:tabular-nums;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] .tb-lz-bericht button.tb-jahr-zelle:hover{border-color:var(--tbd-line);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-lz-bericht button.tb-jahr-zelle[aria-current]{border-color:var(--tbd-ink);box-shadow:inset 0 0 0 1px var(--tbd-ink)}
.tb-modul[data-design] .tb-lz-bericht button.tb-jahr-zelle>strong{font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-lz-bericht button.tb-jahr-zelle>span{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-bericht button.tb-jahr-zelle>span:last-child{font-size:var(--tbd-t-lg);font-weight:650;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-lz-bericht .tb-jahr>.tb-legende{display:none}
/* le mois lu (charte du Cockpit, calendriers) : UNE carte blanche, les jours en cellules séparées par des filets fins (aucune
   carte dans une carte), le week-end à peine teinté, « Heute » marqué par un filet or de 2 px en haut, sans aplat */
.tb-modul[data-design] .tb-lz-bericht .tb-monat{padding:var(--tbd-s2) var(--tbd-s2) var(--tbd-s3);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-lz-bericht .tb-monat>table{width:100%;table-layout:fixed;border-collapse:collapse;border-spacing:0}
.tb-modul[data-design] .tb-lz-bericht .tb-monat>table :is(th,td){height:auto;padding:0;border:0;background:transparent}
.tb-modul[data-design] .tb-lz-bericht .tb-monat>table>tbody>tr+tr>td{border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-lz-bericht .tb-monat>table>tbody>tr>td+td{border-inline-start:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-lz-bericht .tb-monat>table>thead th{height:40px;font-size:var(--tbd-t-xs);font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted);text-align:center}
.tb-modul[data-design] .tb-lz-bericht button.tb-monat-tag:not(.tb-monat-tag--leer){width:100%;min-height:72px;margin:0;border:0;border-radius:0;background:transparent;color:var(--tbd-ink);box-shadow:none}
.tb-modul[data-design] .tb-lz-bericht button.tb-monat-tag.tb-monat-tag--we{background:color-mix(in oklab,var(--tbd-bg) 45%,var(--tbd-card));color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-bericht button.tb-monat-tag.tb-monat-tag--offen{border:0}
.tb-modul[data-design] .tb-lz-bericht button.tb-monat-tag.tb-monat-tag--heute{border:0;box-shadow:inset 0 2px 0 var(--tbd-or-tief)}
.tb-modul[data-design] .tb-lz-bericht button.tb-monat-tag:not(.tb-monat-tag--leer):hover{background:color-mix(in oklab,var(--tbd-line-weich) 55%,var(--tbd-card));box-shadow:none}
.tb-modul[data-design] .tb-lz-bericht button.tb-monat-tag.tb-monat-tag--heute:hover{box-shadow:inset 0 2px 0 var(--tbd-or-tief)}
.tb-modul[data-design] .tb-lz-bericht nav.tb-navi>.tb-navi-pfeil{width:36px;height:36px;min-width:0;min-height:0;border:1px solid var(--tbd-line);border-radius:var(--tbd-r-s);background:var(--tbd-card);font-size:var(--tbd-t-sm)}
.tb-modul[data-design] .tb-lz-bericht nav.tb-navi>.tb-navi-pfeil>span{font-size:var(--tbd-t-xs)}
.tb-modul[data-design] .tb-lz-bericht .tb-monat>table>tbody>tr>td:last-child>:is(button,span,div){width:100%;min-height:72px;margin:0;border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-lz-bericht .tb-kw-seite>.tb-knopf{border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:color-mix(in oklab,var(--tbd-bg) 50%,var(--tbd-card))}
.tb-modul[data-design] .tb-lz-bericht .tb-legende{gap:var(--tbd-s2) var(--tbd-s5);font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
/* —— design3c · ZIELE (Team) : grandes cartes calmes, jauges fines, beaucoup d'air. Le stand en grand chiffre, la jauge
   de l'objectif en bleu nuit (jamais une couleur de performance), le temps en jauge discrète ; la Hindernis-Tafel en
   carte à côté d'une carte d'appel « Neues Ziel » ; les Entwicklungsziele en carte, une ligne par objectif. —— */
.tb-modul[data-design] .tb-ziele.tb-zt{display:flex;flex-direction:column;gap:var(--tbd-sektion);min-width:0;container-type:inline-size;container-name:tbzt}
.tb-modul[data-design] .tb-zt-sektion{display:flex;flex-direction:column;gap:var(--tbd-grille-gap);min-width:0}
.tb-modul[data-design] .tb-zt-skopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s1) var(--tbd-s4);min-width:0}
.tb-modul[data-design] .tb-zt-stitel{margin:0;font-size:var(--fs-2xl);font-weight:600;line-height:1.2;letter-spacing:-.015em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-zt-meta{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt .tb-ziel-zweck{max-width:72ch;font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt-leer{margin:0;padding:var(--tbd-s5);border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-l);font-size:var(--tbd-t-sm);color:var(--tbd-muted);text-align:center}
.tb-modul[data-design] .tb-zt .tb-ziel-karten.tb-zt-karten{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:var(--tbd-grille-gap)}
@container tbzt (max-width:900px){.tb-modul[data-design] .tb-zt .tb-ziel-karten.tb-zt-karten{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container tbzt (max-width:600px){.tb-modul[data-design] .tb-zt .tb-ziel-karten.tb-zt-karten{grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4)}}
.tb-modul[data-design] .tb-zt article.tb-ziel-karte.tb-zt-karte{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-inline-start:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-zt-kopf{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s1) var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-zt :is(.tb-zt-ueber){margin:0;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.08em;line-height:1.4;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt-zeitraum{font-size:var(--tbd-t-xs);color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-zt-titel{margin:0;font-size:var(--tbd-t-lg);font-weight:650;line-height:1.3;letter-spacing:-.012em;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-zt-text{margin:0;font-size:var(--tbd-t-sm);line-height:1.6;color:var(--tbd-body)}
.tb-modul[data-design] .tb-zt-stand{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--tbd-s1) var(--tbd-s3);margin-top:var(--tbd-s2);min-width:0}
.tb-modul[data-design] .tb-zt-gross{font-size:38px;font-weight:650;line-height:1.05;letter-spacing:-.025em;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-zt-gross--leer{font-size:var(--tbd-t-md);font-weight:550;letter-spacing:0;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt-einheit{margin-inline-start:2px;font-size:var(--tbd-t-md);font-weight:550;letter-spacing:0;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt-mess{min-width:0;font-size:var(--tbd-t-sm);color:var(--tbd-body);font-variant-numeric:tabular-nums;overflow-wrap:break-word}
.tb-modul[data-design] .tb-zt-karte .tb-ziel-balken{height:6px;border:0;border-radius:999px;background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-zt-karte .tb-ziel-balken-fuellung{background:color-mix(in oklab,var(--tbd-nacht) 85%,var(--tbd-card))}
.tb-modul[data-design] .tb-zt-zeit{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-zt-zeit .tb-ziel-balken{height:3px}
.tb-modul[data-design] .tb-zt-zeit .tb-ziel-balken-fuellung{background:color-mix(in oklab,var(--tbd-neutral) 55%,var(--tbd-card))}
.tb-modul[data-design] :is(.tb-zt-zeit-label,.tb-zt-zeit-wert){font-size:var(--tbd-t-xs);color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-zt-fuss{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--tbd-s1) var(--tbd-s4);margin-top:auto;padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt-fuss>.tb-ziel-jauge{font-size:inherit;color:var(--tbd-body)}
.tb-modul[data-design] .tb-zt-hinweis{margin:0;font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt-karte>.tb-d3-pastille{align-self:flex-start;white-space:normal}
.tb-modul[data-design] details.tb-zt-aktionen{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.tb-modul[data-design] details.tb-zt-aktionen>summary{align-self:flex-start;list-style:none;margin-inline-start:calc(-1 * var(--tbd-s3));cursor:pointer}
.tb-modul[data-design] details.tb-zt-aktionen>summary::-webkit-details-marker{display:none}
.tb-modul[data-design] details.tb-zt-aktionen[open]>summary{margin-bottom:var(--tbd-s2)}
.tb-modul[data-design] .tb-zt .tb-ziel-gesten .tb-ziel-form:not(details){padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:color-mix(in oklab,var(--tbd-bg) 45%,var(--tbd-card))}
/* la rangée : la Hindernis-Tafel (2/3) et la carte d'appel « Neues Ziel » (1/3) ; une colonne en dessous de 900 px */
.tb-modul[data-design] .tb-zt-reihe{display:flex;flex-direction:column;gap:var(--tbd-grille-gap);min-width:0}
/* la Hindernis-Tafel puis l'appel « Neues Ziel » : chacun sur toute la largeur de la grille (bords = ceux des cartes au-dessus) */
.tb-modul[data-design] .tb-zt .tb-ziel-tafel-bereich{gap:var(--tbd-s3);padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel-bereich>.tb-kopf-titel{font-size:var(--tbd-t-lg);font-weight:650;letter-spacing:-.012em}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel-bereich>.tb-hinweis{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel>table{border-collapse:separate;border-spacing:0;width:100%;table-layout:fixed}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel :is(th,td){height:var(--tbd-zeile);padding:0 var(--tbd-s3);border-bottom:1px solid var(--tbd-line-weich);vertical-align:middle;text-align:right;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel :is(th,td):first-child{width:14%;padding-inline-start:0;text-align:left;font-weight:600}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel :is(th,td):last-child{padding-inline-end:0}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel thead th{height:auto;padding-block:var(--tbd-s2) var(--tbd-s3);border-bottom-color:var(--tbd-line);font-size:var(--tbd-t-xs);font-weight:600;letter-spacing:0;overflow-wrap:normal;word-break:normal;line-height:1.35;text-transform:none;hyphens:manual;vertical-align:bottom;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel td.tb-hinweis{text-align:left;font-size:var(--tbd-t-sm);font-style:italic;color:var(--tbd-muted);white-space:normal}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel tbody tr:hover>*{background:color-mix(in oklab,var(--tbd-or-blass) 45%,var(--tbd-card))}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel tr.tb-matrix-summe{background:transparent}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel tr.tb-matrix-summe>*{border-top:1px solid var(--tbd-line);border-bottom:0;background:transparent;color:var(--tbd-ink);font-weight:550}
.tb-modul[data-design] .tb-zt .tb-ziel-zelle>.tb-knopf{min-width:var(--tap);padding:0 var(--tbd-s3);border-color:transparent;background:transparent;font-weight:600}
.tb-modul[data-design] .tb-zt .tb-ziel-zelle>.tb-knopf:hover{border-color:var(--tbd-line);background:var(--tbd-card)}
.tb-modul[data-design] .tb-zt-neu{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"ueber form" "titel form" "text form";align-items:center;gap:var(--tbd-s2) var(--tbd-pad);min-width:0;padding:var(--tbd-pad);border-radius:var(--tbd-r-l);background:var(--tbd-nacht);box-shadow:var(--tb3c-schatten);color:var(--tbd-card)}
/* l'appel « Neues Ziel » : une bannière sur toute la largeur de la grille (texte à gauche, bouton à droite) ; ouverte, une colonne */
.tb-modul[data-design] .tb-zt-neu>.tb-zt-ueber{grid-area:ueber}
.tb-modul[data-design] .tb-zt-neu>.tb-zt-neu-titel{grid-area:titel}
.tb-modul[data-design] .tb-zt-neu>.tb-zt-neu-text{grid-area:text;max-width:60ch}
.tb-modul[data-design] .tb-zt-neu>details.tb-ziel-form{grid-area:form;min-width:0}
.tb-modul[data-design] .tb-zt-neu:has(>details[open]){grid-template-columns:minmax(0,1fr);grid-template-areas:"ueber" "titel" "text" "form"}
@container tbzt (max-width:600px){.tb-modul[data-design] .tb-zt-neu{grid-template-columns:minmax(0,1fr);grid-template-areas:"ueber" "titel" "text" "form"}}
.tb-modul[data-design] .tb-zt-neu>.tb-zt-ueber{color:color-mix(in oklab,var(--tbd-or) 80%,var(--tbd-card))}
.tb-modul[data-design] .tb-zt-neu-titel{margin:0;font-size:var(--tbd-t-xl);font-weight:650;line-height:1.25;letter-spacing:-.015em;color:var(--tbd-card)}
.tb-modul[data-design] .tb-zt-neu-text{margin:0;font-size:var(--tbd-t-sm);line-height:1.6;color:color-mix(in oklab,var(--tbd-card) 78%,var(--tbd-nacht))}
.tb-modul[data-design] .tb-zt-neu>details.tb-ziel-form:not([open])>summary{border-color:var(--tbd-or);background:var(--tbd-or);color:var(--akzent-tinte);font-weight:650}
/* ouvert, la carte d'appel devient une carte claire : les champs restent lisibles (encre sur blanc) */
.tb-modul[data-design] .tb-zt-neu:has(>details[open]){border:1px solid var(--tbd-line-weich);background:var(--tbd-card);color:var(--tbd-ink)}
.tb-modul[data-design] .tb-zt-neu:has(>details[open]) :is(.tb-zt-neu-titel){color:var(--tbd-ink)}
.tb-modul[data-design] .tb-zt-neu:has(>details[open]) :is(.tb-zt-neu-text,.tb-zt-ueber){color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt details.tb-ziel-form[open]{padding:0;border:0;background:transparent;gap:var(--tbd-s3)}
.tb-modul[data-design] .tb-zt-entwicklung{padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-zt-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.tb-modul[data-design] .tb-zt-zeile{display:grid;grid-template-columns:minmax(8rem,12rem) minmax(0,1fr) auto auto;align-items:center;gap:var(--tbd-s2) var(--tbd-s4);min-height:52px;margin:0;padding:var(--tbd-s2) 0;border-bottom:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-zt-zeile:last-child{border-bottom:0}
.tb-modul[data-design] .tb-zt-zeile-name{font-weight:600;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-zt-zeile-titel{min-width:0;color:var(--tbd-body);overflow-wrap:break-word}
.tb-modul[data-design] .tb-zt-zeile-datum{font-size:var(--tbd-t-sm);color:var(--tbd-muted);font-variant-numeric:tabular-nums}
@container tbzt (max-width:600px){
  .tb-modul[data-design] .tb-zt-zeile{grid-template-columns:minmax(0,1fr) auto;gap:var(--tbd-s1) var(--tbd-s3);padding:var(--tbd-s3) 0}
  .tb-modul[data-design] .tb-zt-zeile-titel{grid-column:1/-1}
}
/* —— design3c · KALENDER (Team) : la grille personnes × jours, aérée — cases de 42 px, filets très légers, aujourd'hui
   en colonne à peine teintée (et un anneau sur sa date), week-ends en muted, états en pastilles douces (erfasst : point
   vert ; offen : anneau pointillé warn ; Urlaub, Krank, Frei, Feiertag… : pastille dans leur teinte douce), survol de
   ligne et de colonne subtil, légende discrète. Les noms dans une colonne À CÔTÉ du cadre qui défile (aucune position
   collante : banc ②). Téléphone : une carte par personne, son mois en sept colonnes. —— */
.tb-modul[data-design] section.tb-teamkal.tb-tk{display:flex;flex-direction:column;gap:var(--tbd-grille-gap);max-width:100%;min-width:0;overflow:visible;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-tk-leer{margin:0;padding:var(--tbd-s5);border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-l);font-size:var(--tbd-t-sm);color:var(--tbd-muted);text-align:center}
.tb-modul[data-design] .tb-tk-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.tb-modul[data-design] .tb-tk-karte{display:grid;grid-template-columns:minmax(8.5rem,11rem) minmax(0,1fr);min-width:0;padding:var(--tbd-s3) var(--tbd-s3) var(--tbd-s3) var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-tk-namen{display:flex;flex-direction:column;min-width:0;padding-inline-end:var(--tbd-s3);border-inline-end:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-tk-namenkopf{display:flex;align-items:flex-end;height:52px;padding-bottom:var(--tbd-s2);box-sizing:border-box;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--tbd-muted);border-bottom:1px solid var(--tbd-line)}
.tb-modul[data-design] .tb-tk-name{display:flex;align-items:center;gap:var(--tbd-s3);height:52px;min-width:0;box-sizing:border-box;border-bottom:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-tk-name:last-child{border-bottom:0}
.tb-modul[data-design] .tb-tk-name>.tb-person-name{min-width:0;font-size:var(--tbd-t-sm);font-weight:600;line-height:1.25;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-tk .tb-monogramm.tb-tk-mono{flex:0 0 auto;width:30px;height:30px;background:var(--tb-farbe-fl);color:var(--tb-farbe);font-size:var(--fs-xs);font-weight:650}
.tb-modul[data-design] .tb-tk-scroll{min-width:0;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;padding:0 0 0 var(--tbd-s2);scrollbar-width:thin;scrollbar-color:var(--tbd-line) transparent}
.tb-modul[data-design] .tb-tk .tb-teamkal-zeile.tb-tk-zeile,.tb-modul[data-design] .tb-tk .tb-teamkal-zeile.tb-tk-kopf{position:relative;display:grid;grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:minmax(20px,1fr);gap:0;width:100%;min-width:0;padding:0;border:0;border-bottom:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-tk .tb-teamkal-zeile.tb-tk-kopf{border-bottom-color:var(--tbd-line)}
.tb-modul[data-design] .tb-tk .tb-teamkal-zeile.tb-tk-zeile:last-child{border-bottom:0}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-tag{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;min-width:0;width:auto;height:52px;min-height:0;padding:0 0 var(--tbd-s2);box-sizing:border-box;border:0;border-radius:0;background:transparent;color:var(--tbd-body);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-tk-wt{font-size:var(--fs-xs);font-weight:600;letter-spacing:.04em;line-height:1;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-tk-nr{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;font-size:var(--tbd-t-sm);font-weight:600;line-height:1;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-tk .tb-tk-tag.tb-monat-tag--we .tb-tk-nr{color:var(--tbd-muted);font-weight:500}
.tb-modul[data-design] .tb-tk .tb-tk-tag.tb-monat-tag--heute .tb-tk-nr{background:transparent;color:var(--tbd-ink);font-weight:700}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-zelle{position:relative;display:grid;place-items:center;width:auto;min-width:0;height:52px;min-height:0;margin:0;padding:0;box-sizing:border-box;border:0;border-radius:0;background:transparent;box-shadow:none;color:var(--tbd-muted);cursor:pointer;transition:background-color var(--tbd-tr)}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-zelle::after{content:"";display:block;width:8px;height:8px;box-sizing:border-box;border-radius:50%;background:transparent}
/* design3c (retour coordinatrice) : des points lisibles d'un coup d'œil — 10 px pleins (vert de la maison, 6,4:1 sur la carte,
   AA largement), « offen » en anneau plein 2 px (ambre, 5,6:1), la case « erfasst » sur un fond vert très doux ; week-ends muted */
.tb-modul[data-design] .tb-tk .tb-tk-zelle.tb-monat-tag--erfasst{background:color-mix(in oklab,var(--tbd-ok-fl) 55%,var(--tbd-card))}
.tb-modul[data-design] .tb-tk .tb-tk-zelle.tb-monat-tag--erfasst::after{background:var(--tbd-ok)}
.tb-modul[data-design] .tb-tk .tb-tk-zelle.tb-monat-tag--offen::after{border:2px solid var(--tbd-warn);background:var(--tbd-card)}
.tb-modul[data-design] .tb-tk .tb-tk-zelle.tb-monat-tag--we{background:color-mix(in oklab,var(--tbd-bg) 55%,var(--tbd-card))}
.tb-modul[data-design] .tb-tk .tb-tk-zelle:is(${KAL_STATUS.map((k) => ".tb-status-" + k).join(",")},.tb-monat-tag--feiertag)::after{width:18px;height:12px;box-sizing:border-box;border:1px solid var(--tb-st-rand,var(--tbd-line));border-radius:999px;background:var(--tb-st-fl,var(--tbd-line-weich))}
.tb-modul[data-design] .tb-tk .tb-tk-zelle.tb-monat-tag--heute{background:transparent}
.tb-modul[data-design] .tb-tk .tb-tk-tag.tb-monat-tag--heute{background:transparent;box-shadow:inset 0 2px 0 var(--tbd-or-tief)}
.tb-modul[data-design] .tb-tk .tb-tk-zelle:hover{background:color-mix(in oklab,var(--tbd-or-blass) 80%,var(--tbd-card))}
.tb-modul[data-design] .tb-tk .tb-tk-zelle:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:-3px}
.tb-modul[data-design] .tb-tk .tb-tk-zelle>.tb-nachgetragen{position:absolute;top:6px;right:8px;padding:0;border:0;background:transparent;color:var(--tbd-warn);font-size:var(--tbd-t-lg);line-height:1}
/* survol : la rangée, et la colonne (les 32 premières : mois et KW) — à peine teintées */
.tb-modul[data-design] .tb-tk .tb-tk-zeile:hover>.tb-tk-zelle:not(:hover){background-color:color-mix(in oklab,var(--tbd-line-weich) 55%,var(--tbd-card))}
${Array.from({ length: 32 }, (_, i) => `.tb-modul[data-design] .tb-tk-scroll:has(.tb-tk-zeile>.tb-tk-zelle:nth-child(${i + 2}):hover) :is(.tb-tk-zeile,.tb-tk-kopf)>:nth-child(${i + 2}):not(:hover)`).join(",")}{background-color:color-mix(in oklab,var(--tbd-line-weich) 55%,var(--tbd-card))}
.tb-modul[data-design] .tb-tk .tb-tk-legende{gap:var(--tbd-s2) var(--tbd-s5);margin:0;padding:0;font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-tk .tb-tk-legende .tb-legende-punkt{width:8px;height:8px;box-sizing:border-box}
.tb-modul[data-design] .tb-tk .tb-tk-legende .tb-legende-punkt.tb-monat-tag--offen{border:2px solid var(--tbd-warn);border-radius:50%;background:var(--tbd-card)}
.tb-modul[data-design] .tb-tk .tb-tk-legende .tb-legende-punkt.tb-monat-tag--feiertag{width:16px;height:10px;box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-tk .tb-tk-legende .tb-legende-punkt.tb-monat-tag--heute{width:14px;height:8px;border:0;border-radius:0;background:transparent;box-shadow:inset 0 2px 0 var(--tbd-or-tief)}
.tb-modul[data-design] .tb-tk .tb-tk-legende .tb-legende-punkt.tb-monat-tag--erfasst{background:var(--tbd-ok)}
.tb-modul[data-design] .tb-tk .tb-tk-legende .tb-legende-punkt:is(${KAL_STATUS.map((k) => ".tb-status-" + k).join(",")}){width:16px;height:10px;box-sizing:border-box;border:1px solid var(--tb-st-rand);border-radius:999px;background:var(--tb-st-fl)}
/* téléphone : une carte par personne (nom, chiffres, mois en 7 colonnes) ; la grille du bureau se tait */
.tb-modul[data-design] .tb-tk-liste{display:none}
@media(max-width:640px){
  .tb-modul[data-design] .tb-tk-karte{display:none}
  .tb-modul[data-design] .tb-tk-liste{display:flex;flex-direction:column;gap:var(--tbd-s4);margin:0;padding:0;list-style:none}
}
.tb-modul[data-design] .tb-tk-person{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;margin:0;padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tb3c-schatten)}
.tb-modul[data-design] .tb-tk-person-kopf{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-areas:"mono name" "mono zahlen";align-items:center;gap:0 var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-tk-person-kopf>.tb-tk-mono{grid-area:mono;width:36px;height:36px}
.tb-modul[data-design] .tb-tk-person-kopf>.tb-person-name{grid-area:name;min-width:0;font-size:var(--tbd-t-md);font-weight:600;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-tk-zahlen{grid-area:zahlen;font-size:var(--tbd-t-sm);color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-tk-offen{color:var(--tbd-warn);font-weight:600}
.tb-modul[data-design] .tb-tk-mini{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;min-width:0}
.tb-modul[data-design] .tb-tk-mini-leer{min-height:var(--tap)}
.tb-modul[data-design] .tb-tk-mini-wt{padding-bottom:2px;font-size:var(--fs-xs);font-weight:600;letter-spacing:.04em;text-align:center;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:auto;min-width:0;height:var(--tap);min-height:var(--tap);margin:0;padding:0;box-sizing:border-box;border:0;border-radius:var(--tbd-r-s);background:transparent;color:var(--tbd-ink);font-size:var(--tbd-t-sm);font-weight:550;font-variant-numeric:tabular-nums;cursor:pointer}
.tb-modul[data-design] .tb-tk .tb-tk-minitag::after{content:"";display:block;width:8px;height:8px;box-sizing:border-box;border-radius:50%;background:transparent}
.tb-modul[data-design] .tb-tk .tb-tk-minitag.tb-monat-tag--erfasst::after{background:var(--tbd-ok)}
.tb-modul[data-design] .tb-tk .tb-tk-minitag.tb-monat-tag--erfasst{background:color-mix(in oklab,var(--tbd-ok-fl) 55%,var(--tbd-card))}
.tb-modul[data-design] .tb-tk .tb-tk-minitag.tb-monat-tag--offen::after{border:2px solid var(--tbd-warn)}
.tb-modul[data-design] .tb-tk .tb-tk-minitag.tb-monat-tag--we{color:var(--tbd-muted);background:transparent}
.tb-modul[data-design] .tb-tk .tb-tk-minitag:is(${KAL_STATUS.map((k) => ".tb-status-" + k).join(",")},.tb-monat-tag--feiertag){background:var(--tb-st-fl,var(--tbd-line-weich));color:var(--tb-st,var(--tbd-ink))}
.tb-modul[data-design] .tb-tk .tb-tk-minitag.tb-monat-tag--heute{box-shadow:inset 0 0 0 1.5px var(--tbd-nacht)}
/* ====== fin M8 design3c ====== */

/* ====== M3 responsive · partie A (m3/tb-responsive, 27.11.2026) : les règles à requête de conteneur ou hors du module
   (bande, menu latéral), posées avant la couche design3b ; la partie B est en fin de feuille. ====== */
/* R2 · la bande « Josan denkt mit » (bas de page, Team ET Mein) sur les bords du contenu, à toutes les largeurs : au bureau
   (1920, 2560) elle ne s'étire plus sur la page entière (1540 / 2164 px) mais tient les 1172 px du hub et des cartes. */
:root:has(.tb-modul[data-design][data-anker],.tb-modul[data-design][data-band]) .jd-band-ende{margin-inline:max(14px,calc((100% - 1172px) / 2))}
@media(max-width:640px){:root:has(.tb-modul[data-design][data-anker],.tb-modul[data-design][data-band]) .jd-band-ende{margin-inline:6px}}
/* R3 · Status-Spiegel en CARTES sous ~860 px de contenu (tablette, téléphone) : 13 colonnes ne tiennent pas sans couper
   « Außen-dienst » lettre à lettre ni défiler. Une carte par personne (le nom en tête, puis chaque chiffre sous son libellé,
   libellés écrits par la feuille depuis STATUS : aucun attribut neuf, empreintes AN et AUS inchangées), la barre de Verteilung sur toute la largeur ; TEAM GESAMT en dernier. */
@container tbcp (max-width:860px){
  .tb-modul[data-design] .tb-cp .tb-spiegel{overflow:visible;padding-inline:var(--tbd-pad)}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table{display:block;width:100%;table-layout:auto}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>thead{display:none}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody{display:flex;flex-direction:column;gap:var(--tbd-s3)}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr[data-person]{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,7.5rem),1fr));gap:var(--tbd-s3) var(--tbd-s4);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-card)}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr[data-person]:hover>*{background:transparent}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr[data-person]>th:first-child{grid-column:1/-1;width:auto;height:auto;padding:0 0 var(--tbd-s2);border:0;border-bottom:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-md);text-align:left}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr[data-person]>td{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:auto;height:auto;min-width:0;padding:0;border:0;box-shadow:none;font-size:var(--tbd-t-md);text-align:left}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr[data-person]>td::before{font-size:var(--tbd-t-xs);font-weight:600;line-height:1.3;letter-spacing:0;color:var(--tbd-muted);hyphens:manual}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr[data-person]>td:last-child{grid-column:1/-1;padding:0}
  ${[...STATUS.map((x) => [`[data-status=${x.key}]`, x.label]), ["[data-wert=themen]", "Aufgaben"], ["[data-wert=geplant]", "geplant"], ["[data-wert=ziel]", "Zielbezüge"], [":last-child", "Verteilung"]].map(([sel, t]) => `.tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr[data-person]>td${sel}::before{content:"${t}"}`).join("\n")}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr.tb-matrix-summe[data-person]{background:color-mix(in oklab,var(--tbd-line-weich) 40%,var(--tbd-card))}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr.tb-matrix-summe[data-person]>*{border-top:0;background:transparent}
  .tb-modul[data-design] .tb-cp .tb-spiegel>table>tbody>tr.tb-matrix-summe[data-person]>th:first-child{border-bottom:1px solid var(--tbd-line-weich)}
}
/* R4 · les tableaux du Cockpit (Erfasste Tage, Arbeitsstunden) en tablette et à 1280 avec le menu : les en-têtes ne se coupent plus (« ER-FASST »,
   « EIN-SATZ-TAGE ») — largeurs au contenu, en-têtes d'une pièce ; s'il le faut, le tableau défile dans SA carte. */
@container tbcp (max-width:1060px){
  .tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table{table-layout:auto;min-width:100%;width:max-content}
  .tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table>thead :is(th,td){white-space:nowrap;hyphens:manual;letter-spacing:.03em}
  .tb-modul[data-design] .tb-cp .tb-matrix.tb-cp-tabelle[data-matrix]>table :is(th,td){padding-inline:var(--tbd-s3)}
}
/* R8 · Mein Tag avec le menu latéral entre 1024 et 1159 : une colonne (le jour, puis le contexte) — à 1024 la colonne de
   travail tombait à 300 px à côté du contexte (« Ho-me-of-fice »). Sans menu (zoom, banc design3 ⑥) : deux colonnes dès 900 ;
   avec le menu, elles reviennent à 1160, quand le travail retrouve ses 480 px. */
@media(min-width:1024px) and (max-width:1159.98px){
  :root:has(aside.side) .tb-modul[data-design] .tb-zwei[data-tag="ja"]{display:flex;flex-direction:column;align-items:stretch;gap:var(--tbd-grille-gap)}
}
/* R8b · Mein › Woche avec le menu entre 1024 et 1439 : la colonne de droite passe sous la semaine (capture de la propriétaire :
   coupée à 1157) ; les deux colonnes reviennent à 1440. */
@media(min-width:1024px) and (max-width:1439.98px){
  :root:has(aside.side) .tb-modul[data-design] .tb-zwei[data-kw="ja"]{display:flex;flex-direction:column;align-items:stretch;gap:var(--tbd-grille-gap)}
}
/* ====== fin M3 responsive · partie A ====== */

/* ====== M9 (m9/tb-design-rest) · Design TB.2 n° 12, 13, 15, 16, 17 — tout sous .tb-modul[data-design] (clé AUS : rien) ====== */
/* — M9 · Design TB.2 n° 15 (clé tagesbericht:design) · la carte du soir de Josan dans la colonne de contexte. Une case
   .tb-zwei-josan toujours là (vide : rien) ; au bureau (≥ 1024 px) elle prend la colonne de contexte sous la semaine et
   au-dessus des Ziele (décision n° 1) — la rangée n'existe que si la case est remplie (:has), sans trou ; en une colonne
   elle suit le jour (ordre du DOM). — */
.tb-modul[data-design] .tb-zwei-josan{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
.tb-modul[data-design] .tb-zwei-josan:empty{display:none}
@media(min-width:1024px){
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]:has(>.tb-zwei-josan:not(:empty)){grid-template-areas:"arbeit oben" "arbeit woche" "arbeit josan" "arbeit unten";grid-template-rows:auto auto auto 1fr}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-josan{grid-area:josan}
}
/* — M9 · Design TB.2 n° 16 · « Seit deinem letzten Bericht » : UN bloc (le Geplant du dernier jour, puis « Aus dem
   Cockpit » sous sa clé) dans la case .tb-zwei-seit — au bureau en TÊTE de la colonne de contexte (rangée posée par :has
   seulement si remplie), en une colonne juste avant le jour (ordre du DOM) ; vide : display none. — */
.tb-modul[data-design] .tb-zwei-seit{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
.tb-modul[data-design] .tb-zwei-seit:empty{display:none}
@media(min-width:1024px){
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]:has(>.tb-zwei-seit:not(:empty)){grid-template-areas:"arbeit seit" "arbeit oben" "arbeit woche" "arbeit unten";grid-template-rows:auto auto auto 1fr}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]:has(>.tb-zwei-seit:not(:empty)):has(>.tb-zwei-josan:not(:empty)){grid-template-areas:"arbeit seit" "arbeit oben" "arbeit woche" "arbeit josan" "arbeit unten";grid-template-rows:auto auto auto auto 1fr}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-seit{grid-area:seit}
}
/* — M9 · Design TB.2 n° 12 · « Nur lesen » (l'Administration, par onglet, quand le serveur dit qu'elle n'écrit rien là) :
   une petite pastille à côté du titre de l'onglet, et une ligne en tête du panneau — encre sur blanc (≥ 4,5:1 en clair
   et en sombre), le mot dit tout, jamais la couleur seule. — */
.tb-modul[data-design] .tb-nur-lesen{display:inline-flex;align-items:center;padding:1px var(--tbd-s2);border:1px solid var(--linie-stark);border-radius:999px;background:var(--tbd-card);color:var(--tinte);font-size:var(--tbd-t-xs);font-weight:650;line-height:1.4;white-space:nowrap;vertical-align:middle}
.tb-modul[data-design] .tb-nur-lesen-zeile{margin:0 0 var(--tbd-s3)}
/* — M9 · Design TB.2 n° 17 · une tâche reçue (Weitergabe, clé dialog) : la bordure entière en pointillé (hier : le trait de
   tête restait plein) et la mention « Angeboten von {Funktion} · angenommen » en pastille, encre sur blanc. — */
.tb-modul[data-design] .tb-funktion--weitergabe{border-style:dashed;border-inline-start-style:dashed}
.tb-modul[data-design] .tb-funktion--weitergabe>.tb-funktion-kopf>.tb-weitergabe-marke{display:inline-flex;align-items:center;padding:2px var(--tbd-s2);border:1px dashed var(--linie-stark);border-radius:999px;background:var(--tbd-card);color:var(--tinte);font-weight:650;overflow-wrap:break-word}

/* ====== M8 design3 (m3/tb-design3, « le design TB.2 en prod ») — TOUT sous la clé tagesbericht:design : chaque sélecteur
   passe par .tb-modul[data-design] (posé par le module sous la clé seulement) ; clé AUS, aucune règle ne prend. ====== */
/* — design3 · §A · LA COUCHE COMMUNE (--tbd-*), noms fixés avec m3/tb-design3b. Chaque variable passe par un jeton de la
   maison bâti sur C (src/styles/tokens.js) : --grund = C.paper, --flaeche = C.card, --linie = C.line, --linie-weich =
   C.lineSoft, --tinte = C.ink, --tx-body = C.body, --tx-muted = C.muted, --akzent = C.prim, --akzent-weich = C.primPale,
   --akzent-tx (le texte or AA de STYLE.md, plus sombre que C.primDeep), --st-* = C.green/amber/red/blue et leurs -Soft.
   Pas d’interpolation de C ici : la feuille construite ne porte AUCUN hex (styles.test ②, banc non relâché), et les jetons de
   la maison s'inversent déjà en sombre (dunkel.js) : les mêmes variables suivent le thème sans une ligne de plus, sauf
   --tbd-nacht (aucun jeton global de C.shell : un mélange encre/bleu en clair, une surface de nuit en sombre).
   ATTENTION (banc styles.test ②, « couleur nommée ») : le mot « gold » dans la VALEUR d'une propriété de couleur est lu
   comme la couleur nommée gold — var(--tbd-gold) y échoue. Les règles écrivent donc les alias --tbd-or, --tbd-or-tief,
   --tbd-or-blass (mêmes valeurs) ; --tbd-gold* restent définies (les noms fixés) pour les propriétés non colorées. — */
:root .tb-modul[data-design]{--tbd-bg:var(--grund);--tbd-card:var(--flaeche);--tbd-line:var(--linie);--tbd-line-weich:var(--linie-weich);--tbd-ink:var(--tinte);--tbd-body:var(--tx-body);--tbd-muted:var(--tx-muted);--tbd-neutral:var(--st-neutral);--tbd-gold:var(--akzent);--tbd-gold-tief:var(--akzent-tx);--tbd-gold-blass:var(--akzent-weich);--tbd-or:var(--akzent);--tbd-or-tief:var(--akzent-tx);--tbd-or-blass:var(--akzent-weich);--tbd-nacht:color-mix(in oklab,var(--tinte) 90%,var(--st-info));--tbd-nacht-text:var(--tbd-card);--tbd-ok:var(--st-ok);--tbd-ok-fl:var(--st-ok-fl);--tbd-warn:var(--st-warn);--tbd-warn-fl:var(--st-warn-fl);--tbd-gefahr:var(--st-gefahr);--tbd-gefahr-fl:var(--st-gefahr-fl);--tbd-info:var(--st-info);--tbd-info-fl:var(--st-info-fl);--tbd-s1:4px;--tbd-s2:8px;--tbd-s3:12px;--tbd-s4:16px;--tbd-s5:24px;--tbd-s6:32px;--tbd-s7:48px;--tbd-r-s:8px;--tbd-r:12px;--tbd-r-l:16px;--tbd-r-xl:20px;--tbd-schatten:0 1px 2px color-mix(in srgb,var(--tinte) 5%,transparent),0 4px 16px color-mix(in srgb,var(--tinte) 5%,transparent);--tbd-schatten-hoch:var(--sh-2);--tbd-t-xs:12px;--tbd-t-sm:13px;--tbd-t-md:15px;--tbd-t-lg:18px;--tbd-t-xl:22px;--tbd-t-xxl:26px;--tbd-font:var(--jf);--tbd-pad:var(--tbd-s5);--tbd-pad-telefon:16px;--tbd-sektion:40px;--tbd-grille-gap:20px;--tbd-zelle-x:20px;--tbd-karten:calc(var(--tbd-s4) + var(--tbd-s1));--tbd-innen:var(--tbd-s4);--tbd-label:6px;--tbd-zeile:56px;--tbd-seite:40px;--tbd-breite:1200px;--tbd-ring:var(--tbd-or-tief);--tbd-tr:140ms cubic-bezier(.2,.7,.3,1);box-sizing:border-box;width:100%;max-width:var(--tbd-breite);margin-inline:auto;padding-inline:max(0px,calc(var(--tbd-seite) - 26px));gap:var(--tbd-karten);font-family:var(--jf);font-size:var(--tbd-t-md);line-height:1.6}
[data-theme=dark] .tb-modul[data-design]{--tbd-nacht:color-mix(in oklab,var(--grund) 80%,var(--st-info));--tbd-nacht-text:var(--tinte);--tbd-schatten:var(--sh-1)}
@media(max-width:640px){:root .tb-modul[data-design]{--tbd-pad:var(--tbd-pad-telefon);--tbd-seite:20px;--tbd-sektion:24px;--tbd-grille-gap:12px;--tbd-zelle-x:12px;padding-inline:max(0px,calc(var(--tbd-seite) - 14px))}}
@media(prefers-reduced-motion:reduce){:root .tb-modul[data-design]{--tbd-tr:0ms}}
/* Couche commune, montée (retour de la gérante sur le Cockpit : « tout est trop serré, rien n'est aligné ») :
   64 px entre les sections (--tbd-sektion), une grille de 12 colonnes au pas de 24 px (.tb-d3-raster, 1200 px au plus,
   centrée), des lignes de 56 px (--tbd-zeile) et des cellules à 20 px de marge (--tbd-zelle-x). Toutes les vues en
   héritent ; au téléphone 40 / 16 / 12 px. */
.tb-modul[data-design] .tb-d3-raster{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:var(--tbd-grille-gap);box-sizing:border-box;width:100%;max-width:var(--tbd-breite);margin-inline:auto;min-width:0}
.tb-modul[data-design] .tb-d3-raster>*{grid-column:1/-1;min-width:0}
/* Base des tableaux (hors grilles de calendrier, role=grid) : colonnes fixes, toute la largeur, la même marge dans
   l'en-tête et les cellules, les nombres à droite et tabulaires, des filets très légers, aucun aplat. Spécificité basse
   (:where) : c'est un socle, chaque vue l'affine ; la MonatsMatrix (.tb-matrix>table), grille de chiffres à
   colonnes serrées, en est exclue : son banc R2 mesure ses en-têtes et ses chiffres au pixel). */
.tb-modul[data-design] :where(table:not([role=grid]):not(.tb-matrix>table)){table-layout:fixed;width:100%;border-collapse:collapse;border-spacing:0;background:transparent;font-variant-numeric:tabular-nums}
.tb-modul[data-design] :where(table:not([role=grid]):not(.tb-matrix>table)) :where(th,td){height:var(--tbd-zeile);padding:0 var(--tbd-zelle-x);border:0;border-bottom:1px solid var(--tbd-line-weich);background:transparent;vertical-align:middle}
.tb-modul[data-design] :where(table:not([role=grid]):not(.tb-matrix>table)) :where(th){font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] :where(table:not([role=grid]):not(.tb-matrix>table)) :where(tr:last-child>td){border-bottom:0}
.tb-modul[data-design] :where(table:not([role=grid]):not(.tb-matrix>table)) :where(th,td):is([data-zahl],.tb-zahl,.tb-num){text-align:end;font-variant-numeric:tabular-nums}
/* — §A · composants de base. Carte : blanche, filet doux, ombre très douce, rayon 16, padding constant (24 / 16). — */
.tb-modul[data-design] :is(.tb-d3-karte,.tb-kachel,.tb-miniwoche){padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
/* En-tête de section : titre 18 px 650, tracking négatif, de l'air au-dessus, pas de filet ; la méta à droite en muted. */
.tb-modul[data-design] .tb-kopf:not([data-repli]){align-items:baseline;gap:var(--tbd-s1) var(--tbd-s4);margin:calc(var(--tbd-s6) - var(--tbd-karten)) 0 calc(var(--tbd-s4) - var(--tbd-karten));padding:0;border-bottom:0}
.tb-modul[data-design] .tb-kopf:not([data-repli])>.tb-kopf-titel{font-size:var(--tbd-t-lg);font-weight:650;line-height:1.2;letter-spacing:-.015em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-kopf:not([data-repli])>.tb-kopf-unter{font-size:var(--tbd-t-sm);color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-d3-ueber{margin:0;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;line-height:1.3;text-transform:uppercase;color:var(--tbd-muted)}
/* Boutons : secondaire (blanc, filet), primaire (or plein, encre — l'or est rare), discret (texte or, sans cadre). Rayon 12. */
.tb-modul[data-design] :is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap);padding:0 var(--tbd-s4);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm);font-weight:600;letter-spacing:-.005em;transition:background-color var(--tbd-tr),border-color var(--tbd-tr),color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] .tb-knopf{border:1px solid var(--linie-stark);background:var(--tbd-card);color:var(--tbd-ink);box-shadow:none}
.tb-modul[data-design] .tb-knopf:hover{border-color:color-mix(in oklab,var(--tbd-or) 45%,var(--tbd-line));background:color-mix(in oklab,var(--tbd-or) 5%,var(--tbd-card))}
.tb-modul[data-design] .tb-knopf:active{background:color-mix(in oklab,var(--tbd-or) 10%,var(--tbd-card))}
.tb-modul[data-design] .tb-knopf-prim{border:1px solid var(--tbd-or);background:var(--tbd-or);color:var(--akzent-tinte);font-weight:650;box-shadow:0 1px 2px color-mix(in srgb,var(--tbd-or-tief) 25%,transparent)}
.tb-modul[data-design] .tb-knopf-prim:hover{border-color:color-mix(in oklab,var(--tbd-or) 88%,var(--tbd-or-tief));background:color-mix(in oklab,var(--tbd-or) 88%,var(--tbd-or-tief))}
[data-theme=dark] .tb-modul[data-design] .tb-knopf-prim{background:var(--tbd-or)}
.tb-modul[data-design] :is(.tb-knopf--leise,.tb-navi-heute){border-color:transparent;background:transparent;color:var(--tbd-or-tief);box-shadow:none}
.tb-modul[data-design] :is(.tb-knopf--leise,.tb-navi-heute):hover{border-color:transparent;background:var(--tbd-or-blass)}
/* Focus : un anneau or de 2 px, 2 px d'écart, partout dans le module. */
.tb-modul[data-design] :is(button,a,input,select,textarea,summary,[tabindex]):focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
/* Champ : filet, rayon 12, placeholder muted, anneau au focus. */
.tb-modul[data-design] :is(.tb-feld-text,.tb-schreib .tb-schreib-text){border:1px solid var(--tbd-line);border-radius:10px;background:var(--tbd-card);transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] :is(.tb-feld-text,.tb-schreib .tb-schreib-text):hover{border-color:color-mix(in oklab,var(--tbd-neutral) 40%,var(--tbd-line))}
.tb-modul[data-design] :is(.tb-feld-text,.tb-schreib .tb-schreib-text):focus{border-color:var(--tbd-or-tief);box-shadow:0 0 0 3px color-mix(in srgb,var(--tbd-or) 22%,transparent)}
.tb-modul[data-design] :is(.tb-feld-text,.tb-schreib-text)::placeholder{color:var(--tbd-muted);opacity:1}
.tb-modul[data-design] :is(input,textarea,.tb-feld-text,.tb-kachel-wert,.tb-tag-stunden,.tb-navi>strong,time){font-variant-numeric:tabular-nums}
.tb-modul[data-design] .jw-knopf{border-radius:var(--tbd-r)}
/* Pastille : rayon 999, 12 px, 650 ; variantes de statut en teinte douce (-fl) et encre AA. */
.tb-modul[data-design] .tb-d3-pastille{display:inline-flex;align-items:center;gap:var(--tbd-s1);padding:2px var(--tbd-s2);border-radius:999px;background:var(--tbd-line-weich);color:var(--tbd-body);font-size:var(--tbd-t-xs);font-weight:650;line-height:1.5;white-space:nowrap;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-d3-pastille[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.tb-modul[data-design] .tb-d3-pastille[data-ton=warn]{background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.tb-modul[data-design] .tb-d3-pastille[data-ton=gefahr]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.tb-modul[data-design] .tb-d3-pastille[data-ton=info]{background:var(--tbd-info-fl);color:var(--tbd-info)}
/* Onglets de l'écran (repli sans bande) : soulignés d'or 2 px, 13 px, l'actif en encre. Les couleurs gardent les jetons
   de la maison (--tinte, --akzent, --tx-muted) : banc-390-design les lit à la lettre ; le bouton secondaire garde
   --linie-stark (même banc : summary.tb-knopf des Ziele). */
.tb-modul[data-design] .tb-werkzeug[role=tablist]{gap:0 var(--tbd-s1);border-bottom:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] button.tb-reiter{min-height:var(--tap);padding:0 var(--tbd-s3);border-bottom:2px solid transparent;color:var(--tx-muted);font-size:var(--tbd-t-sm);font-weight:600;transition:color var(--tbd-tr),border-color var(--tbd-tr)}
.tb-modul[data-design] button.tb-reiter:hover{color:var(--tinte)}
.tb-modul[data-design] :is(button.tb-reiter.tb-reiter-aktiv,button.tb-reiter[aria-selected=true]){border-bottom-color:var(--akzent);color:var(--tinte)}
/* État vide : une ligne discrète, centrée sur sa carte, jamais un cadre de plus. */
.tb-modul[data-design] .tb-d3-leer{margin:0;padding:var(--tbd-s2) 0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-muted)}
/* — design3 · §B · MEIN · LA SAISIE DU JOUR (planche Main). Tout est calme : une carte par bloc, de l'air, des filets
   doux, l'or réservé à l'action et à l'actif. — */
.tb-modul[data-design] .tb-tag{gap:var(--tbd-sektion)}
/* n° 3 · l'en-tête du jour : la grande date entre ‹ ›, « Gespeichert » à droite (la barre de période se tait alors :
   data-tagkopf posé par MeinTagesbericht selon la vue, 2e passe n° 8, sans :has) ; puis Status sur toute la largeur, sur une
   ligne (2e passe : plus de puces repliées en trois lignes), puis Arbeitszeit sous un filet doux */
.tb-modul[data-design][data-tagkopf]>nav.tb-navi{display:none}
.tb-modul[data-design] .tb-tag-kopf[data-d3]{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:var(--tbd-s5) var(--tbd-s6);padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-tag-kopf[data-d3]>*{min-width:0}
.tb-modul[data-design] .tb-d3-datum{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-d3-datum-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.tb-modul[data-design] .tb-d3-datum .tb-kopf-titel{margin:0;font-size:var(--tbd-t-xxl);font-weight:700;line-height:1.2;letter-spacing:-.02em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-d3-datum .tb-kopf-unter{font-size:var(--tbd-t-sm);color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-d3-datum>.tb-navi-pfeil{width:var(--tap);height:var(--tap);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-card);color:var(--tbd-ink);font-size:var(--tbd-t-lg);line-height:1;transition:border-color var(--tbd-tr),background-color var(--tbd-tr)}
.tb-modul[data-design] .tb-d3-datum>.tb-navi-pfeil:hover{border-color:var(--tbd-neutral);background:var(--tbd-card)}
.tb-modul[data-design] .tb-d3-gespeichert{margin-inline-start:auto;padding:var(--tbd-s1) var(--tbd-s3);font-size:var(--tbd-t-sm)}
.tb-modul[data-design] .tb-d3-gespeichert:not([data-ton]){background:transparent;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-tag-kopf[data-d3]>.tb-tag-status{flex-direction:row;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2)}
.tb-modul[data-design] .tb-tag-kopf[data-d3]>.tb-tag-status>:not([role=radiogroup],.jw){flex-basis:100%}
.tb-modul[data-design] .tb-tag-kopf[data-d3]>.tb-tag-status>.tb-feld-label{margin-bottom:var(--tbd-s1)}
.tb-modul[data-design] .tb-tag-kopf[data-d3]>.tb-tag-status>.jw{flex:0 1 auto;min-width:7rem}
.tb-modul[data-design] .tb-tag-kopf[data-d3]>.tb-d3-zeit{padding-top:var(--tbd-s5);border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-tag-kopf[data-d3]>.tb-tag-status>.tb-feld-label,.tb-modul[data-design] .tb-d3-zeit>.tb-d3-ueber{font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;line-height:1.3;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-d3-zeit{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-d3-zeit-felder{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-d3-zeit-felder>.tb-tag-zeit{flex:1 1 7.5rem;flex-direction:column;align-items:stretch;gap:var(--tbd-label);min-width:0}
.tb-modul[data-design] .tb-d3-zeit-felder>.tb-tag-zeit>.tb-feld-label{font-size:var(--tbd-t-sm);font-weight:500;color:var(--tbd-body)}
.tb-modul[data-design] .tb-d3-zeit-felder .tb-feld-text{flex:none;width:100%;height:var(--tap);min-height:var(--tap);padding:0 var(--tbd-s4);font-size:var(--tbd-t-lg);font-weight:500}
/* la case Std. : neutre (2e passe), la somme à l'encre ; vide, un « — » en muted */
.tb-modul[data-design] .tb-d3-zeit-felder>.tb-tag-stunden{flex:0 0 auto;justify-content:center;min-width:5.5rem;min-height:var(--tap);padding:0 var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:color-mix(in oklab,var(--tbd-line-weich) 45%,var(--tbd-card));color:var(--tbd-ink);font-size:var(--tbd-t-lg);font-weight:650;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-d3-zeit-felder>.tb-tag-stunden[data-leer]{color:var(--tbd-muted);font-weight:500}
.tb-modul[data-design] .tb-d3-zeit>:is(.tb-hinweis,button){align-self:flex-start}
.tb-modul[data-design] .tb-d3-lohn{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
@media(max-width:640px){
  .tb-modul[data-design] .tb-d3-datum .tb-kopf-titel{font-size:var(--tbd-t-xl)}
  .tb-modul[data-design] .tb-d3-datum-text{flex:1 1 0}
  .tb-modul[data-design] .tb-d3-gespeichert{flex-basis:100%;margin-inline-start:0;width:fit-content}
  .tb-modul[data-design] .tb-tag-kopf[data-d3]>.tb-tag-status>.jw{flex-basis:100%}
  .tb-modul[data-design] .tb-tag-kopf[data-d3]>.tb-tag-status>.jw>.jw-knopf{width:100%}
  .tb-modul[data-design] .tb-d3-zeit-felder{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;align-items:end}
  .tb-modul[data-design] .tb-d3-zeit-felder>.tb-tag-stunden{min-width:4.5rem}
  .tb-modul[data-design] .tb-d3-zeit-felder>:not(.tb-tag-zeit,.tb-tag-stunden){grid-column:1/-1}
}
/* Les blocs de fonction : une carte blanche au filet doux, SANS barre colorée à gauche (2e passe), titre 18 px ; les tâches ne sont plus des
   boîtes dans la boîte : séparées par l'espace et un filet doux. */
.tb-modul[data-design] .tb-funktion{gap:var(--tbd-s5);padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-funktion-kopf{gap:var(--tbd-s1) var(--tbd-s3);font-size:var(--fs-2xl);font-weight:600;line-height:1.2;letter-spacing:-.015em}
.tb-modul[data-design] .tb-funktion-kopf>h3{margin:0;font:inherit;letter-spacing:inherit}
.tb-modul[data-design] .tb-funktion-kopf>:not(:first-child){font-size:var(--tbd-t-sm);font-weight:500;letter-spacing:0;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-thema{gap:var(--tbd-s5);padding:0;border:0;border-radius:0;background:transparent}
.tb-modul[data-design] .tb-thema+.tb-thema{padding-top:var(--tbd-s5);border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-feld{gap:var(--tbd-label)}
.tb-modul[data-design] .tb-feld>.tb-feld-label{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-feld>.tb-hinweis{margin-top:-2px;font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
/* Le champ d'écriture : UN cadre qui porte la barre d'outils (fantôme, sans bandeau) et la zone de texte ; l'anneau
   doux au focus sur tout le cadre. La paire Schrift/Größe (M9) garde sa place et son comportement, plus discrète. */
.tb-modul[data-design] .tb-feld>.tb-schreib{gap:0;margin-top:var(--tbd-s1);border:1px solid var(--tbd-line);border-radius:10px;background:var(--tbd-card);transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] .tb-feld>.tb-schreib:focus-within{border-color:var(--tbd-or-tief);box-shadow:0 0 0 3px color-mix(in srgb,var(--tbd-or) 22%,transparent)}
/* 2e passe : une SEULE ligne fine de boutons fantômes (44 px de cible, sans bandeau) ; la paire Schrift/Größe à droite
   de la même ligne si elle tient, sinon dessous, à droite, en petit. */
.tb-modul[data-design] .tb-feld>.tb-schreib>.tb-werkzeug-zeile{gap:0 var(--tbd-s2);padding:0 var(--tbd-s1);border-bottom:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-feld>.tb-schreib .tb-werkzeugleiste{gap:0}
.tb-modul[data-design] .tb-werkzeugleiste .tb-schreib-knopf:is([data-knopf=marker],[data-knopf=vorschau],[data-knopf=gross]){padding:0 6px;font-size:var(--tbd-t-xs)}
.tb-modul[data-design] .tb-feld>.tb-schreib>.tb-werkzeug-zeile>.tb-werkzeugleiste{flex:0 1 auto}
@media(max-width:1279.98px){.tb-modul[data-design] .tb-funktion{padding:var(--tbd-s5)}}
.tb-modul[data-design] .tb-werkzeugleiste .tb-schreib-knopf[data-knopf=marker]>mark{padding:0;background:transparent;color:inherit}
.tb-modul[data-design] .tb-werkzeugleiste .tb-schreib-knopf[data-knopf=marker][aria-expanded=true]>mark{padding:0 2px;background:var(--tb-mk);color:var(--tbd-ink)}
.tb-modul[data-design] .tb-feld>.tb-schreib .tb-schriftwahl--kompakt .tb-schriftwahl-label{font-size:var(--tbd-t-xs);font-weight:550}
.tb-modul[data-design] .tb-feld>.tb-schreib .tb-schriftwahl--kompakt .jw-knopf{padding-inline:var(--tbd-s1) var(--tbd-s2)}
.tb-modul[data-design] .tb-werkzeugleiste .tb-schreib-knopf{padding:0 var(--tbd-s2);border:0;border-radius:var(--tbd-r-s);color:var(--tbd-body);font-size:var(--tbd-t-sm);font-weight:550;transition:background-color var(--tbd-tr),color var(--tbd-tr)}
.tb-modul[data-design] .tb-werkzeugleiste .tb-schreib-knopf:hover{background:var(--tbd-line-weich);color:var(--tbd-ink)}
.tb-modul[data-design] .tb-werkzeugleiste .tb-schreib-knopf:is([aria-pressed=true],[aria-expanded=true]){background:var(--tbd-or-blass);color:var(--tbd-or-tief)}
.tb-modul[data-design] .tb-werkzeugleiste .tb-schreib-knopf--trenner{position:relative;margin-inline-start:var(--tbd-s2)}
.tb-modul[data-design] .tb-werkzeugleiste .tb-schreib-knopf--trenner::before{content:"";position:absolute;inset-inline-start:calc(-1 * var(--tbd-s1) - 1px);top:12px;bottom:12px;width:1px;background:var(--tbd-line)}
.tb-modul[data-design] .tb-feld>.tb-schreib>.tb-schreib-text{border:0;border-radius:0 0 10px 10px;background:transparent;padding:var(--tbd-s4) var(--tbd-s5);box-shadow:none}
.tb-modul[data-design] .tb-feld>.tb-schreib>.tb-schreib-text:focus{box-shadow:none}
.tb-modul[data-design] .tb-feld>.tb-schreib>.tb-schreib-text:focus-visible{outline:0}
.tb-modul[data-design] .tb-feld>.tb-schreib>:is(.tb-schreib-zaehler,.tb-hinweis){padding:0 var(--tbd-s4) var(--tbd-s2);font-size:var(--tbd-t-xs);color:color-mix(in oklab,var(--tbd-muted) 75%,var(--tbd-card))}
.tb-modul[data-design] .tb-feld>.tb-schreib>.tb-schreib-zaehler--nah{color:var(--tbd-warn)}
.tb-modul[data-design] .tb-schriftwahl--kompakt{color:var(--tbd-muted)}
.tb-modul[data-design] .tb-schriftwahl--kompakt .jw-knopf:hover{background:var(--tbd-line-weich)}
/* La colonne de contexte : des cartes pleines (plus de pointillés), 24 px dedans, 24 px entre elles. */
.tb-modul[data-design] .tb-zwei{row-gap:var(--tbd-karten)}
.tb-modul[data-design] .tb-zwei>:is(.tb-zwei-oben,.tb-zwei-seit,.tb-zwei-unten){display:flex;flex-direction:column;gap:var(--tbd-karten);min-width:0}
.tb-modul[data-design] .tb-zwei>:is(.tb-zwei-oben,.tb-zwei-seit)>section,.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>[data-zwei=uebergabe]>section{margin:0;padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>[data-zwei=uebergabe]>section{border-inline-start-width:1px}
.tb-modul[data-design] .tb-zwei>.tb-zwei-woche>.tb-miniwoche{padding:var(--tbd-s5);gap:var(--tbd-s4)}
.tb-modul[data-design] .tb-zwei>.tb-zwei-unten>section>.tb-knopf{width:100%;justify-content:flex-start}
.tb-modul[data-design] .tb-tasten{margin-top:var(--tbd-s4)}
.tb-modul[data-design] .tb-leitsatz-fuss{padding-top:var(--tbd-sektion);font-size:var(--tbd-t-sm);font-style:italic;color:var(--tbd-muted)}
/* n° 10 (partiel) · « Meine Ziele » dans la colonne : une carte au titre en surtitre ; dépliée, les objectifs et leurs
   jauges (ZielKarte) s'y rangent. L'ouvrir d'office montrait tous les objectifs ET leurs formulaires : trop lourd. */
.tb-modul[data-design] .tb-zwei>.tb-zwei-unten>section.tb-ziele{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s2) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-zwei>.tb-zwei-unten>section.tb-ziele>.tb-knopf{min-height:var(--tap);padding:0;border:0;background:transparent;box-shadow:none;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
/* 2e passe : le titre replié se lit comme une ligne qu'on ouvre — toute la largeur, un chevron à droite (dessiné) */
/* charte : fermée, une ligne compacte (pas une carte haute vide) ; ouverte, le contenu garde son air en bas */
.tb-modul[data-design] .tb-zwei>.tb-zwei-unten>section.tb-ziele>:last-child:not(.tb-knopf){margin-bottom:var(--tbd-s4)}
.tb-modul[data-design] .tb-zwei>.tb-zwei-unten>section.tb-ziele>.tb-knopf[aria-expanded]{justify-content:space-between;width:100%;gap:var(--tbd-s3)}
.tb-modul[data-design] .tb-zwei>.tb-zwei-unten>section.tb-ziele>.tb-knopf[aria-expanded]::after{content:"";flex:none;width:7px;height:7px;margin-inline-end:var(--tbd-s1);border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform var(--tbd-tr)}
.tb-modul[data-design] .tb-zwei>.tb-zwei-unten>section.tb-ziele>.tb-knopf[aria-expanded=true]::after{transform:rotate(45deg)}
/* — design3 · §C · MEIN · LES CALENDRIERS (planche Woche ; Monat, Jahr). Des cases blanches et généreuses, des chiffres
   tabulaires, l'état en petite pastille de couleur (jamais un aplat), aujourd'hui en anneau d'or fin, le week-end en muted. — */
/* La barre de période (KW, Monat, Jahr) : ‹ › en carrés doux de 44 px, le libellé en titre de page, « Heute » discret. */
/* charte validée : « ‹ Mois › Heute » sur une ligne, compact — flèches carrées de 40, la période en 20 px 600 entre elles */
.tb-modul[data-design]>nav.tb-navi:not(.tb-navi-team){justify-content:flex-start;gap:var(--tbd-s2);padding:0}
.tb-modul[data-design]>nav.tb-navi:not(.tb-navi-team)>strong{flex:0 1 auto;min-width:9rem;padding:0 var(--tbd-s2);text-align:center;font-size:var(--fs-2xl);font-weight:600;line-height:1.3;letter-spacing:-.01em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-navi-pfeil{width:var(--tap);height:var(--tap);border:1px solid var(--tbd-line);border-radius:10px;background:var(--tbd-card);color:var(--tbd-ink);transition:border-color var(--tbd-tr),background-color var(--tbd-tr)}
.tb-modul[data-design] .tb-navi-pfeil:hover{border-color:var(--tbd-neutral);background:var(--tbd-card)}
.tb-modul[data-design] .tb-navi-pfeil>span{font-size:var(--tbd-t-xl);line-height:1}
@media(min-width:641px){.tb-modul[data-design] .tb-navi-pfeil{width:40px;height:40px}}   /* charte : ≥ 40 au bureau, 44 au téléphone */
.tb-modul[data-design]>nav.tb-navi:not(.tb-navi-team)>.tb-navi-pfeil>span{font-size:0}
.tb-modul[data-design]>nav.tb-navi:not(.tb-navi-team)>.tb-navi-pfeil>span::after{font-size:var(--tbd-t-xl);font-weight:500}
.tb-modul[data-design]>nav.tb-navi:not(.tb-navi-team)>.tb-navi-pfeil:first-child>span::after{content:"‹"}
.tb-modul[data-design]>nav.tb-navi:not(.tb-navi-team)>.tb-navi-pfeil:not(:first-child)>span::after{content:"›"}
.tb-modul[data-design] .tb-navi-heute{min-height:var(--tap);padding:0 var(--tbd-s4);border-radius:var(--tbd-r);font-size:var(--tbd-t-sm);font-weight:600}
.tb-modul[data-design] .tb-navi-heute[aria-current]{color:var(--tbd-muted)}
/* hors vue Tag, la case de contexte vide ne laisse plus de trou */
.tb-modul[data-design] .tb-zwei:not([data-tag])>.tb-zwei-oben:not(:has(>:not([hidden]):not(:empty))){display:none}
.tb-modul[data-design] .tb-zwei:not([data-tag])>.tb-zwei-seit:empty{display:none}
.tb-modul[data-design] .tb-zwei-arbeit{display:flex;flex-direction:column;gap:var(--tbd-sektion)}
/* KW (planche Woche, n° 4) : sept cartes de jour ; jour en surtitre, date en grand, l'état en pastille douce, les heures en bas. */
.tb-modul[data-design] .tb-kw{gap:var(--tbd-s4)}
.tb-modul[data-design] .tb-kw>p[role=status]{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--tbd-s2);margin:0;font-size:var(--tbd-t-md);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-kw>p[role=status]>.tb-kw-fortschritt{font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-kw>p[role=status]>.tb-kw-stunden{padding:2px var(--tbd-s3);border-radius:999px;background:var(--tbd-or-blass);color:var(--tbd-or-tief);font-weight:650;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-kw>[role=toolbar]{display:grid;grid-template-columns:repeat(5,minmax(0,1fr)) repeat(2,minmax(0,.7fr));gap:var(--tbd-s3)}
.tb-modul[data-design] button.tb-kw-tag{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"tag mark" "datum datum" "status status" "std std";grid-template-rows:auto auto 1fr auto;align-items:start;justify-items:start;gap:var(--tbd-s1) var(--tbd-s2);min-height:9.5rem;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);color:var(--tbd-ink);box-shadow:var(--tbd-schatten);text-align:left;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] button.tb-kw-tag:hover{border-color:color-mix(in oklab,var(--tbd-or) 45%,var(--tbd-line));box-shadow:var(--tbd-schatten-hoch)}
.tb-modul[data-design] button.tb-kw-tag>strong{grid-area:tag;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] button.tb-kw-tag>span:nth-of-type(1){grid-area:datum;font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.tb-modul[data-design] button.tb-kw-tag>span:nth-of-type(2){grid-area:mark;font-size:var(--tbd-t-xs);color:var(--tb-st,var(--tbd-muted))}
.tb-modul[data-design] button.tb-kw-tag>span:nth-of-type(3):not(.tb-kw-stunden){grid-area:status;padding:2px var(--tbd-s2);border-radius:999px;background:var(--tb-st-fl,var(--tbd-line-weich));color:var(--tb-st,var(--tbd-body));font-size:var(--tbd-t-xs);font-weight:650}
.tb-modul[data-design] button.tb-kw-tag>.tb-kw-stunden{grid-area:std;align-self:end;font-size:var(--tbd-t-md);font-weight:650;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--offen{border:1px dashed color-mix(in oklab,var(--tbd-warn) 45%,var(--tbd-card));box-shadow:none}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--leer{border:1px dashed var(--tbd-line);background:transparent;box-shadow:none}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--we{border-color:transparent;background:color-mix(in oklab,var(--tbd-line-weich) 30%,transparent);box-shadow:none}   /* 2e passe : le week-end en simple muted, sans aplat */
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--we>:is(strong,span){color:var(--tbd-muted)}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--we>span:nth-of-type(1){font-size:var(--tbd-t-lg)}
.tb-modul[data-design] button.tb-kw-tag>span:nth-of-type(3):not(.tb-kw-stunden){hyphens:manual}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--we>span:nth-of-type(1){color:var(--tbd-muted)}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--heute,.tb-modul[data-design] button.tb-kw-tag[aria-current]{border:1px solid var(--tbd-line-weich);box-shadow:inset 0 2px 0 var(--tbd-or),var(--tbd-schatten)}   /* charte : Heute = un filet or de 2 px en haut, sans aplat */
@media(max-width:900px){.tb-modul[data-design] .tb-kw>[role=toolbar]{grid-template-columns:repeat(auto-fill,minmax(min(100%,8.5rem),1fr))}}
/* Wochenvorrat sous la KW : une carte, des groupes séparés par l'espace et un filet, pas de boîtes dans la boîte. */
.tb-modul[data-design] .tb-vorrat{gap:var(--tbd-s5);padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-inline-start-width:1px;border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-vorrat-kopf>h3{font-size:var(--fs-2xl);font-weight:600;line-height:1.2;letter-spacing:-.015em}
.tb-modul[data-design] .tb-vorrat-unter{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-vorrat-funktion{gap:var(--tbd-s4);padding-top:var(--tbd-s5);border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-vorrat-funktion>h4{font-size:var(--tbd-t-md);font-weight:650;letter-spacing:-.01em}
.tb-modul[data-design] .tb-vorrat-thema{gap:var(--tbd-s3);padding:0;border:0;background:transparent}
.tb-modul[data-design] .tb-vorrat-thema-titel{font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-vorrat-liste{gap:var(--tbd-s4)}
/* 2e passe : chaque proposition est UNE ligne compacte — le texte et la Frist à gauche, à droite le choix du jour et
   deux boutons fantômes ; la gravité en petit point devant le texte (plus de barre) ; un filet entre deux lignes. */
.tb-modul[data-design] .tb-vorrat-liste{gap:0}
.tb-modul[data-design] .tb-vorrat-fall{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 var(--tbd-s4);min-height:var(--tbd-zeile);padding:var(--tbd-s3) 0;padding-inline-start:0;border-inline-start:0;font-size:var(--tbd-t-md);line-height:1.5}
.tb-modul[data-design] .tb-vorrat-fall+.tb-vorrat-fall{border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-vorrat-fall>*{grid-column:1}
.tb-modul[data-design] .tb-vorrat-fall>.tb-vorrat-aktion{grid-column:2;grid-row:1/span 4;flex-wrap:nowrap;justify-content:flex-end;gap:var(--tbd-s1)}
.tb-modul[data-design] .tb-vorrat-fall>.tb-vorrat-meldung{grid-column:1/-1}
.tb-modul[data-design] .tb-vorrat-fall>.tb-vorrat-text{font-size:var(--tbd-t-md);font-weight:550;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-vorrat-fall>.tb-vorrat-text::before{content:"";display:inline-block;width:8px;height:8px;margin-inline-end:var(--tbd-s2);border-radius:50%;background:var(--tbd-info);vertical-align:1px}
.tb-modul[data-design] .tb-vorrat-fall--rot>.tb-vorrat-text::before{background:var(--tbd-gefahr)}
.tb-modul[data-design] .tb-vorrat-fall--orange>.tb-vorrat-text::before{background:var(--tbd-warn)}
.tb-modul[data-design] .tb-vorrat-fall>:is(.tb-vorrat-meta,.tb-vorrat-aufgabe){padding-inline-start:var(--tbd-s4);font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-vorrat-aktion>.jw{flex:none;width:auto}
.tb-modul[data-design] .tb-vorrat-aktion>.jw>.jw-knopf{min-height:var(--tap);padding-inline:var(--tbd-s3) var(--tbd-s2);border-color:var(--tbd-line-weich);background:transparent;font-size:var(--tbd-t-sm)}
.tb-modul[data-design] .tb-vorrat-aktion>.tb-knopf{padding-inline:var(--tbd-s3);border-color:transparent;background:transparent;box-shadow:none;color:var(--tbd-or-tief);font-size:var(--tbd-t-sm);font-weight:600}
.tb-modul[data-design] .tb-vorrat-aktion>.tb-knopf:hover{background:var(--tbd-or-blass)}
/* 2e passe (audit n° 4) : la colonne de droite de la KW (KwSeite.jsx) — des cartes de contexte calmes, le surtitre en
   petites capitales, le jour ouvert en grand, un seul bouton or ; les trois phrases du Vorrat numérotées. */
.tb-modul[data-design] .tb-kw-rechts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));align-items:stretch;gap:var(--tbd-karten);min-width:0}
.tb-modul[data-design] .tb-kw-karte{display:flex;flex-direction:column;align-items:flex-start;gap:var(--tbd-s2);min-width:0;margin:0;padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-kw-karte-titel{margin:0 0 var(--tbd-s1);font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;line-height:1.3;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-kw-offen-tag{margin:0;font-size:var(--tbd-t-lg);font-weight:650;line-height:1.3;letter-spacing:-.01em;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-kw-karte-text{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body);overflow-wrap:break-word}
.tb-modul[data-design] .tb-kw-karte>.tb-knopf{margin-top:var(--tbd-s2);max-width:100%;white-space:normal;text-align:start}
.tb-modul[data-design] .tb-kw-schritte{display:flex;flex-direction:column;gap:var(--tbd-s3);margin:0;padding-inline-start:var(--tbd-s5);font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body);overflow-wrap:break-word}
.tb-modul[data-design] .tb-kw-schritte>li::marker{font-weight:650;color:var(--tbd-or-tief);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-kw-schritte strong{font-weight:650;color:var(--tbd-ink)}
@media(max-width:1279.98px){
  .tb-modul[data-design] .tb-vorrat-fall{grid-template-columns:minmax(0,1fr)}
  .tb-modul[data-design] .tb-vorrat-fall>.tb-vorrat-aktion{grid-column:1;grid-row:auto;flex-wrap:wrap;justify-content:flex-start;margin-top:var(--tbd-s2)}
  .tb-modul[data-design] .tb-vorrat-fall>.tb-vorrat-aktion>.tb-knopf{flex:0 0 auto}
}
/* Monat : des cases blanches arrondies, le numéro net, l'état en point coloré, les heures en petit ; la colonne KW discrète. */
/* charte : le mois est UNE grille blanche, les jours des cellules séparées par des filets fins (aucune carte dans une carte) */
.tb-modul[data-design] .tb-monat{padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-monat table{border-collapse:collapse;border-spacing:0}
.tb-modul[data-design] .tb-monat tbody td:not(.tb-kw-seite){padding:0;border:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-monat-kopf :is(th,td){padding-bottom:var(--tbd-s2);font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;color:var(--tbd-muted)}
.tb-modul[data-design] button.tb-monat-tag{min-height:4.25rem;padding:var(--tbd-s2) var(--tbd-s3);border:0;border-radius:0;background:transparent;color:var(--tbd-ink);font-variant-numeric:tabular-nums;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] button.tb-monat-tag:hover{background:color-mix(in oklab,var(--tbd-line-weich) 45%,transparent)}
.tb-modul[data-design] button.tb-monat-tag>span:first-child{font-size:var(--tbd-t-md);font-weight:650}
.tb-modul[data-design] button.tb-monat-tag>span:nth-child(2){font-size:var(--tbd-t-xs);color:var(--tb-st,var(--tbd-ok))}
.tb-modul[data-design] button.tb-monat-tag>small{font-size:var(--tbd-t-xs);font-weight:500;color:var(--tbd-muted)}
.tb-modul[data-design] button.tb-monat-tag.tb-monat-tag--offen{border:0}
.tb-modul[data-design] button.tb-monat-tag.tb-monat-tag--offen>span:nth-child(2){color:var(--tbd-warn)}
.tb-modul[data-design] button.tb-monat-tag.tb-monat-tag--we{border-color:transparent;background:color-mix(in oklab,var(--tbd-line-weich) 30%,transparent);color:var(--tbd-muted)}
.tb-modul[data-design] button.tb-monat-tag.tb-monat-tag--leer{border:0;background:transparent;color:color-mix(in oklab,var(--tbd-muted) 70%,var(--tbd-bg))}
.tb-modul[data-design] button.tb-monat-tag.tb-monat-tag--heute{box-shadow:inset 0 2px 0 var(--tbd-or)}
.tb-modul[data-design] .tb-kw-seite>.tb-knopf{border-color:transparent;border-radius:var(--tbd-r);background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-kw-seite>.tb-knopf:hover{background:var(--tbd-or-blass)}
.tb-modul[data-design] .tb-kw-seite>.tb-knopf>:first-child{font-size:var(--tbd-t-xs);color:var(--tbd-or-tief)}
.tb-modul[data-design] .tb-kw-seite :is(.tb-kw-fortschritt,.tb-kw-stunden){font-size:var(--fs-xs);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-legende{gap:var(--tbd-s2) var(--tbd-s5);font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
/* Jahr : douze cartes de mois aérées ; le mois en surtitre, les heures en grand, la quote en dessous ; plus de « chaleur »
   (charte validée : l'or n'est que l'action principale et le filet de Heute) — la quote se lit en chiffres. */
.tb-modul[data-design] .tb-jahr-monat{grid-template-columns:repeat(auto-fill,minmax(min(100%,11rem),1fr));gap:var(--tbd-s4)}
.tb-modul[data-design] button.tb-jahr-zelle{gap:var(--tbd-s1);min-height:7rem;padding:var(--tbd-s4) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);color:var(--tbd-ink);box-shadow:var(--tbd-schatten);font-variant-numeric:tabular-nums;transition:border-color var(--tbd-tr),box-shadow var(--tbd-tr)}
.tb-modul[data-design] button.tb-jahr-zelle:hover{border-color:color-mix(in oklab,var(--tbd-or) 45%,var(--tbd-line));box-shadow:var(--tbd-schatten-hoch)}
.tb-modul[data-design] button.tb-jahr-zelle>strong{font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] button.tb-jahr-zelle>span:nth-of-type(1){font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em}
.tb-modul[data-design] button.tb-jahr-zelle>span:last-child{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-body)}
.tb-modul[data-design] button.tb-jahr-zelle.tb-heat-0{background:color-mix(in oklab,var(--tbd-line-weich) 50%,var(--tbd-bg));color:var(--tbd-muted);box-shadow:none}
.tb-modul[data-design] .tb-jahr>.tb-legende{display:none}   /* charte : plus de chaleur or, donc plus de légende de chaleur (la quote est écrite dans chaque carte) */
.tb-modul[data-design] button.tb-jahr-zelle[aria-current]{box-shadow:inset 0 2px 0 var(--tbd-or),var(--tbd-schatten)}
@media(max-width:640px){
  /* 2e passe : au téléphone la barre reste la grille de la maison (‹ titre › Heute, banc-390) ; le titre reprend SA case
     du milieu (order:-1 le jetait dans la case de 44 px de ‹, où il se cassait chiffre par chiffre) */
  .tb-modul[data-design]>nav.tb-navi:not(.tb-navi-team)>strong{order:0;font-size:var(--tbd-t-lg);text-align:center;overflow-wrap:normal}
  .tb-modul[data-design] button.tb-kw-tag{min-height:7rem;padding:var(--tbd-s3)}
  .tb-modul[data-design] .tb-jahr-monat{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-s3)}
  .tb-modul[data-design] button.tb-jahr-zelle{min-height:5.5rem;padding:var(--tbd-s3) var(--tbd-s4)}
  .tb-modul[data-design] button.tb-monat-tag{min-height:var(--tap);padding:var(--tbd-s1)}
  .tb-modul[data-design] .tb-monat{padding:var(--tbd-s2)}
}
/* — design3 · §D · DIALOG (clé dialog, maintenant AN en prod) sous la tâche, comme la planche Main : une rangée d'actions
   discrètes (Rückmeldungen, Braucht GF, Anbieten / Weitergeben) en boutons fantômes au texte or, le fil sur fond ivoire
   sans cadre ni liseré (« Rückmeldung » en surtitre), les messages séparés par l'air. — */
.tb-modul[data-design] .tb-thema .tb-dialog{flex-direction:row;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s3);padding:var(--tbd-s4) 0 0;border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-thema .tb-dialog>:is(.tb-dialog-faden,.tb-dialog-form){flex:1 1 100%;order:1}
.tb-modul[data-design] .tb-dialog :is(.tb-dialog-kopf,.tb-dialog-aktionen)>.tb-knopf{min-height:var(--tap);padding:0 var(--tbd-s3);border-color:transparent;background:transparent;color:var(--tbd-or-tief);font-weight:650}
.tb-modul[data-design] .tb-dialog :is(.tb-dialog-kopf,.tb-dialog-aktionen)>.tb-knopf:hover{background:var(--tbd-or-blass)}
.tb-modul[data-design] .tb-dialog-faden{gap:var(--tbd-s3);padding:var(--tbd-s4) var(--tbd-s5);border-radius:var(--tbd-r);background:color-mix(in oklab,var(--tbd-bg) 70%,var(--tbd-card))}
.tb-modul[data-design] .tb-dialog-liste{gap:var(--tbd-s3)}
.tb-modul[data-design] :is(.tb-dialog-nachricht,.tb-dialog-punkt){gap:var(--tbd-s1);padding:0;border:0;background:transparent}
.tb-modul[data-design] .tb-dialog-nachricht+.tb-dialog-nachricht{padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-dialog-meta{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-dialog-text{font-size:var(--tbd-t-md);line-height:1.6}
.tb-modul[data-design] .tb-dialog-marke{padding:2px var(--tbd-s2);border:0;font-weight:650}
.tb-modul[data-design] .tb-dialog-marke--offen{background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.tb-modul[data-design] .tb-dialog-marke--dringend{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.tb-modul[data-design] .tb-dialog--tag{padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
/* — design3 · n° 1 · LA BANDE DE NUIT DU MODULE. La bande commune de la maison (ZentraleBand, Ressort-Leiste de 56 px,
   refonte/szene.js) devient, POUR LE MODULE TAGESBERICHT SEUL (data-anker zentrale.tagesbericht, et seulement quand
   l'écran ouvert porte .tb-modul[data-design]), la bande de nuit des maquettes : carte au rayon 20, surtitre or en
   petites capitales, titre 26 px, phrase, onglets de 44 px avec leur icône, l'actif en or. Les jetons --rf-* sont ceux
   de la bande de la maison (szene.js), l'or local --tb3-or = l'accent de la maison éclairci : la même nuit en clair et en sombre. Aucune autre bande n'est touchée.
   « Mein » (planche Main) : les pastilles à droite du titre. « Team » (export PNG de la gérante, variante « bande ») :
   la pastille du sigle, puis une carte par onglet (libellé + sous-titre) sur une grille. — */
/* la couche montée : la bande s'aligne sur les verticales du contenu (1200 px = --tbd-breite, 14 px = --tbd-seite − 26 px
   de .content) — une marge, jamais une largeur fixe */
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]{flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 24px;min-height:0;margin:0 calc(max(0px,(100% - 1200px) / 2) + 14px) 24px;padding:22px 28px;border:0;--tb3-or:color-mix(in srgb,var(--akzent) 80%,var(--rf-zahl-an));border-radius:20px;background:var(--rf-nacht);box-shadow:var(--sh-2);overflow:visible}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]::before,:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]::after{content:none;display:none}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]>.zentrale-kopf{flex:1 1 320px;height:auto;min-width:0;margin:0;padding:0;border:0;gap:16px}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-text{display:flex;flex-direction:column;gap:4px;min-width:0}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-ueber{display:block;margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.12em;line-height:1.3;text-transform:uppercase;color:var(--tb3-or)}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-ueber::before{content:none;display:none}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-titel{margin:0;font-size:var(--fs-4xl);font-weight:650;letter-spacing:-.01em;line-height:1.15;color:var(--rf-creme);white-space:normal;overflow-wrap:break-word}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-satz{display:block;margin:0;font-size:var(--fs-md);line-height:1.45;color:var(--rf-nacht-text);overflow-wrap:break-word}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glieder{display:flex;flex:0 1 auto;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;min-width:0;margin:0 0 0 auto;padding:0;overflow:visible}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied{display:inline-flex;flex:none;align-items:center;gap:8px;min-height:44px;height:auto;padding:0 18px;border:1px solid color-mix(in srgb,var(--rf-creme) 22%,var(--rf-nacht));border-radius:999px;background:transparent;color:var(--rf-creme);font-size:var(--fs-md);font-weight:600;white-space:nowrap}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied-ic{display:inline-flex;flex:none;width:auto;height:auto;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;color:inherit}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied-ic svg{width:16px;height:16px}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied-t{font-size:var(--fs-md);font-weight:inherit;color:inherit}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied:hover{border-color:var(--rf-creme);background:var(--rf-nacht-hoch);color:var(--rf-weiss)}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied:focus-visible{outline:2px solid var(--rf-creme);outline-offset:2px}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied.an{border-color:var(--tb3-or);background:var(--tb3-or);color:var(--rf-nacht);font-weight:700}
:root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied.an .zentrale-glied-t{color:var(--rf-nacht)}
/* Team (PNG « Team-Cockpit », variante bande) : la tête en ligne (pastille du sigle, surtitre, titre, phrase), puis la
   grille des onglets : une carte par onglet, libellé + sous-titre, icône or ; l'actif en or plein. */
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]{display:grid;grid-template-columns:minmax(0,1fr);align-items:stretch;gap:16px;padding:20px 28px}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]>.zentrale-kopf{flex:none;align-items:center}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-ic{display:grid;place-items:center;flex:0 0 40px;width:40px;height:40px;box-sizing:border-box;border-radius:12px;background:var(--rf-nacht-hoch);color:var(--tb3-or)}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-ic svg{width:22px;height:22px}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-titel{font-size:var(--fs-5xl);font-weight:700}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glieder{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:0}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:10px 6px;border-radius:12px;border-color:var(--rf-nacht-linie);background:color-mix(in srgb,var(--rf-nacht-hoch) 70%,var(--rf-nacht));white-space:normal;text-align:left}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied-ic{padding-top:0;color:var(--tb3-or)}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied.an .zentrale-glied-ic{color:var(--rf-nacht)}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied-text{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;max-width:100%}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied-t{font-size:var(--fs-md);font-weight:650;line-height:1.25;white-space:normal;text-align:center}
/* charte validée (27.11) : le hub compact — une ligne de tuiles basses, le titre seul ; la description reste lue (texte
   hors écran) et en infobulle (title du bouton) */
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied-u{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied.an .zentrale-glied-u{color:var(--rf-nacht)}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied.an{border-color:var(--tb3-or);background:var(--tb3-or);color:var(--rf-nacht)}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied{overflow:visible;height:auto;max-height:none}
:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glieder{grid-auto-rows:auto;align-content:start;align-items:stretch;height:auto}
@media(min-width:1180px){
  :root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glieder{grid-template-columns:repeat(10,minmax(min-content,1fr))}/* 23.12 · CSS-BUERO : « Entscheidungen » sortait de sa tuile à 1440 ; chaque tuile garde au moins son mot */
}
@media(max-width:640px){
  :root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]{flex-direction:column;align-items:stretch;gap:12px;padding:18px 16px;border-radius:16px;margin-inline:6px}
  :root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]>.zentrale-kopf{flex:none}
  :root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-titel{font-size:var(--fs-3xl)}
  :root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glieder{display:flex;flex-wrap:nowrap;justify-content:flex-start;margin:0;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none}
  :root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-ic{display:none}
  :root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied{padding:0 14px}
  :root:has(.tb-modul[data-design]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied-ic{display:none}
  :root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glieder{display:flex;flex-wrap:nowrap;overflow-x:auto}
  :root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]{padding:18px 16px}
  :root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-titel{font-size:var(--fs-3xl)}
  :root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied{flex:0 0 auto;align-items:center;padding:0 14px;border-radius:999px;white-space:nowrap}
  :root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"] .zentrale-glied-u{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
}
/* — design3 · cadre Team, charte validée (27.11) : la barre de période est un CONTRÔLE SEGMENTÉ PLAT — une piste
   line-weich (le débord de 4 px de chaque segment la dessine, rayon 11), le segment actif blanc avec une ombre douce,
   ≈ 320 px ; puis « ‹ Mois › Heute » à droite sur la même ligne. Au téléphone (≤ 640) : la grille de la maison (banc-390). — */
@media(min-width:641px){
  .tb-modul[data-design] .tb-navi.tb-navi-team{align-items:center;gap:0}
  .tb-modul[data-design] .tb-navi.tb-navi-team>button[data-periode]{flex:0 0 auto;min-width:6rem;height:32px;min-height:32px;margin:4px;padding:0 var(--tbd-s4);border:0;border-radius:7px;background:var(--tbd-line-weich);box-shadow:0 0 0 4px var(--tbd-line-weich);color:var(--tbd-muted);font-size:var(--tbd-t-sm);font-weight:600}
  .tb-modul[data-design] .tb-navi.tb-navi-team>button[data-periode]:hover{background:var(--tbd-line-weich);color:var(--tbd-ink)}
  .tb-modul[data-design] .tb-navi.tb-navi-team>button[data-periode].tb-knopf-prim{background:var(--tbd-card);color:var(--tbd-ink);box-shadow:0 0 0 4px var(--tbd-line-weich),0 1px 3px color-mix(in oklab,var(--tbd-ink) 18%,transparent)}
  .tb-modul[data-design] .tb-navi.tb-navi-team>.tb-navi-pfeil[data-schritt="-1"]{margin-inline-start:auto}
  .tb-modul[data-design] .tb-navi.tb-navi-team>.tb-navi-heute{margin-inline-start:var(--tbd-s2)}
  .tb-modul[data-design] .tb-navi.tb-navi-team>strong{flex:0 0 auto;min-width:9rem;text-align:center;font-size:var(--tbd-t-md);font-weight:600;color:var(--tbd-ink)}
  .tb-modul[data-design] .tb-navi.tb-navi-team>.tb-navi-heute{min-height:40px;border:0;background:transparent;box-shadow:none;color:var(--tbd-muted);font-size:var(--tbd-t-sm);font-weight:600}
}@media(max-width:640px){
  /* au téléphone, la grille de la maison (banc-390) garde ses cases ; la piste et le segment actif suivent la charte (pas d'or) */
  .tb-modul[data-design] .tb-navi.tb-navi-team>button[data-periode]{border:0;border-radius:10px;background:var(--tbd-line-weich);box-shadow:none;color:var(--tbd-muted);font-weight:600}
  .tb-modul[data-design] .tb-navi.tb-navi-team>button[data-periode].tb-knopf-prim{background:var(--tbd-card);color:var(--tbd-ink);box-shadow:inset 0 0 0 1px var(--tbd-line),0 1px 3px color-mix(in oklab,var(--tbd-ink) 14%,transparent)}
}
/* — design3 · n° 2 / n° 13 · la colonne de contexte : l'Übergabe n'y vit que dans la vue Tag (hors Tag : hidden) ;
   « Wer liest meinen Bericht? » EN BAS (case [data-zwei=fuss]), un lien-carte discret. — */
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>[data-zwei=uebergabe][hidden]{display:none}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben>[data-zwei=uebergabe]{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
/* charte : UNE action principale en or par écran (Tag : « Tag fertig ») ; dans la colonne de contexte, les « Speichern »
   passent en secondaire (contour) */
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben .tb-knopf-prim{border:1px solid var(--linie-stark);background:var(--tbd-card);color:var(--tbd-ink);box-shadow:none}
.tb-modul[data-design] .tb-zwei>.tb-zwei-oben .tb-knopf-prim:hover:not(:disabled){border-color:var(--tbd-neutral);background:var(--tbd-card)}
.tb-modul[data-design] .tb-zwei>[data-zwei=fuss]{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.tb-modul[data-design] .tb-zwei>[data-zwei=fuss]:empty{display:none}
.tb-modul[data-design] .tb-zwei>[data-zwei=fuss]>button.tb-hinweis{align-self:stretch;gap:var(--tbd-s2);padding:0 var(--tbd-s4);border:1px solid var(--linie);border-radius:var(--tbd-r);background:var(--tbd-card);color:var(--tbd-body);font-size:var(--tbd-t-xs);text-decoration:none}
.tb-modul[data-design] .tb-zwei>[data-zwei=fuss]>button.tb-hinweis:hover{border-color:var(--linie-stark);color:var(--tinte)}
.tb-modul[data-design] .tb-zwei>[data-zwei=fuss]>p.tb-hinweis{padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-card)}
/* — design3 · ZOOM (125–150 %) : deux colonnes dès 900 px CSS (hier 1024). 1366 ou 1440 px à 125 % (1093 / 1152 px
   CSS) et même 1366 à 150 % (910 px) gardent le travail à gauche et le contexte à droite ; sous 1280 px la colonne de
   contexte passe de 360 à 300 px, pour laisser au travail sa largeur. La grille reprend les cases de M9 (seit, oben,
   woche, josan, unten) et y ajoute « fuss » (n° 13) ; même spécificité que les règles M9, posée après : elle les remplace. — */
@media(min-width:900px){
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]{display:grid;grid-template-columns:minmax(0,1fr) 300px;column-gap:calc(2 * var(--tbd-s4));row-gap:var(--tbd-karten);align-items:start;grid-template-areas:"arbeit oben" "arbeit woche" "arbeit unten" "arbeit fuss" "arbeit .";grid-template-rows:auto auto auto auto 1fr}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]:has(>.tb-zwei-josan:not(:empty)){grid-template-areas:"arbeit oben" "arbeit woche" "arbeit josan" "arbeit unten" "arbeit fuss" "arbeit .";grid-template-rows:auto auto auto auto auto 1fr}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]:has(>.tb-zwei-seit:not(:empty)){grid-template-areas:"arbeit seit" "arbeit oben" "arbeit woche" "arbeit unten" "arbeit fuss" "arbeit .";grid-template-rows:auto auto auto auto auto 1fr}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]:has(>.tb-zwei-seit:not(:empty)):has(>.tb-zwei-josan:not(:empty)){grid-template-areas:"arbeit seit" "arbeit oben" "arbeit woche" "arbeit josan" "arbeit unten" "arbeit fuss" "arbeit .";grid-template-rows:auto auto auto auto auto auto 1fr}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-arbeit{grid-area:arbeit}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-seit{grid-area:seit}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-oben{grid-area:oben}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-woche{grid-area:woche}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-josan{grid-area:josan}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-unten{grid-area:unten}
  .tb-modul[data-design] .tb-zwei[data-tag="ja"]>[data-zwei=fuss]{grid-area:fuss}
}
@media(min-width:1280px){
  /* la couche montée : travail sur 8 colonnes du raster, contexte sur 4, au pas de 24 px — les mêmes verticales que
     .tb-d3-raster (et que les vues Team qui s'y alignent) */
  .tb-modul[data-design] .tb-zwei:is([data-tag="ja"],[data-kw="ja"]){grid-template-columns:minmax(0,calc((100% - 11 * var(--tbd-grille-gap)) * 8 / 12 + 7 * var(--tbd-grille-gap))) minmax(0,1fr);column-gap:var(--tbd-grille-gap)}
  /* 2e passe (audit n° 4) : la KW prend la même charpente — la semaine et le Wochenvorrat à gauche ; à droite « Noch
     offen », « So wirkt der Vorrat » (case woche) puis Meine Ziele (case unten) ; data-kw posé par le JSX selon la vue. Dès 1280 px seulement : plus étroit, les sept tuiles n'ont plus
     la place de leur date et de leur statut — la colonne passe alors sous la semaine. */
  .tb-modul[data-design] .tb-zwei[data-kw="ja"]{display:grid;row-gap:var(--tbd-karten);align-items:start;grid-template-areas:"arbeit woche" "arbeit unten" "arbeit fuss" "arbeit oben" "arbeit .";grid-template-rows:auto auto auto auto 1fr}
  .tb-modul[data-design] .tb-zwei[data-kw="ja"]>.tb-zwei-arbeit{grid-area:arbeit}
  .tb-modul[data-design] .tb-zwei[data-kw="ja"]>.tb-zwei-oben{grid-area:oben}
  .tb-modul[data-design] .tb-zwei[data-kw="ja"]>.tb-zwei-woche{grid-area:woche}
  .tb-modul[data-design] .tb-zwei[data-kw="ja"]>.tb-zwei-unten{grid-area:unten}
  .tb-modul[data-design] .tb-zwei[data-kw="ja"]>[data-zwei=fuss]{grid-area:fuss}
  .tb-modul[data-design] .tb-zwei[data-kw="ja"]>:is(.tb-zwei-seit,.tb-zwei-josan){display:none}
  .tb-modul[data-design] .tb-zwei[data-kw="ja"]>.tb-zwei-woche>.tb-kw-rechts{grid-template-columns:minmax(0,1fr)}
  .tb-modul[data-design] .tb-zwei[data-kw="ja"] .tb-kw>[role=toolbar]{grid-template-columns:repeat(5,minmax(0,1fr)) repeat(2,minmax(0,.8fr));gap:var(--tbd-s2)}
  .tb-modul[data-design] .tb-zwei[data-kw="ja"] button.tb-kw-tag{padding:var(--tbd-s3)}
}
/* ====== fin M8 design3 ====== */

/* ====== M8 design3b (m3/tb-design3b, 26.11.2026) · les planches TB.2 « Team · Stamm », « Tagesbericht · Stand »,
   « Vorschläge für feste Aufgaben », « Tagesberichte Team – Vertretung / Aufträge / Abläufe / Zielgespräche ». Palette
   Atelier, « ultra premium, aéré » (demande de la GF) : TOUT sous .tb-modul[clé design] (clé tagesbericht:design ;
   AUS : rien ne change), AUCUNE valeur en dur hors de la couche de variables --tbd-* ci-dessous. ====== */
/* 0 · La couche commune --tbd-* est celle de design3 (§A, « :root .tb-modul[clé design] », montée : 64 / 24 / 56 / 20) ;
   le repli de design3b est retiré à la fusion. Seule variable locale : --tb3b-feld, la base de largeur d'un champ dans une
   rangée (12rem), écrite « .tb-modul[clé design]:where(*) » (la §31 pose déjà le sélecteur nu : banc ⑧ de parcours-complet). */
.tb-modul[data-design]:where(*){--tb3b-feld:12rem;--tb3b-titel:calc(var(--fs-2xl) + 1px)}
/* 1 · Le socle commun de MES écrans (racines : Stamm, Lernen, Vertretung, Aufträge, Abläufe, Zielgespräche, et le Stand,
   qui porte lui-même l'attribut de la clé design) : texte 15/1.6, libellés 13 px à 8 px du champ, champs et boutons de 44 px au rayon
   12, focus en anneau d'or profond de 2 px avec écart, transitions de 140 ms coupées sous reduced-motion. */
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand){font-size:var(--tbd-t-md);line-height:1.6;color:var(--tbd-body)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) :is(h2,h3,h4){letter-spacing:-.01em;line-height:1.2;color:var(--tbd-ink)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .tb-feld{gap:var(--tbd-label)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .tb-feld-label{font-size:var(--tbd-t-sm);font-weight:600;letter-spacing:0;line-height:1.4;color:var(--tbd-muted)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) :is(.tb-hinweis,.tb-kopf-unter){font-size:var(--tbd-t-sm);line-height:1.6;color:var(--tbd-muted)}
/* les champs : 44 px (charte du Cockpit), 16 px de marge intérieure, texte 15 ; la date de la maison (DatumFeld) garde sa mise en page (son input transparent sous
   le calque : toucher l'un fait chevaucher l'autre) ; son enveloppe .datum-feld prend seulement le filet et le rayon */
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) :is(input:not([type=checkbox]):not([type=radio]):not(.datum-feld>input),textarea,.jw-knopf){min-height:var(--tap);padding-inline:var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-card);color:var(--tbd-ink);font-size:var(--tbd-t-md);font-weight:400;font-variant-numeric:tabular-nums;transition:border-color var(--tbd-tr)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) :is(input:not([type=checkbox]):not([type=radio]):not(.datum-feld>input),textarea,.jw-knopf):not(:disabled):hover{border-color:var(--tbd-neutral)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .datum-feld{display:inline-flex;align-items:center;box-sizing:border-box;height:var(--tap);min-height:var(--tap);padding-block:0;border-color:var(--tbd-line);border-radius:var(--tbd-r)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .datum-feld>.datum-anzeige{top:0;bottom:0;display:flex;align-items:center}
/* la liste « JosanWahl » : le cadre est celui du bouton, pas de l'enveloppe (plus de boîte dans la boîte) */
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .jw.tb-feld-text{min-height:0;padding:0;border:0;background:transparent}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .jw-knopf{display:flex;align-items:center;justify-content:space-between;gap:var(--tbd-s2);width:100%;text-align:left}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) :is(.tb-knopf,.tb-knopf-prim){display:inline-flex;align-items:center;justify-content:center;gap:var(--tbd-s2);min-height:var(--tap);padding:0 var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:transparent;box-shadow:none;color:var(--tbd-ink);font-size:var(--tbd-t-sm);font-weight:600;letter-spacing:0;transition:background-color var(--tbd-tr),border-color var(--tbd-tr),color var(--tbd-tr)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .tb-knopf:not(:disabled):hover{border-color:var(--tbd-neutral);background:var(--tbd-card)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .tb-knopf-prim{border-color:var(--tbd-or);background:var(--tbd-or);color:var(--tbd-ink);font-weight:700}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .tb-knopf-prim:not(:disabled):hover{border-color:var(--tbd-or-tief);background:var(--tbd-or)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) :is(button,a,input,textarea,[tabindex]):focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
@media(prefers-reduced-motion:reduce){
  :is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) *{transition:none}
}
/* 2 · Stamm (StammEditor = section.tb-modul.tb-stamm ; AblaufVerwaltung porte aussi .tb-stamm sans .tb-modul : hors de
   ces règles). 2e passe (coordinatrice, 26.11 soir) : UNE colonne — en-tête et onglets sur toute la largeur, puis « Was
   sich ändert », puis la carte de l'onglet, sur toute la largeur (1200 au plus). La règle du lot 4 (une colonne sous
   l'attribut de la clé design) suffit : la grille 3fr · 2fr de la planche est abandonnée (une liste étroite flottait à droite d'un vide). */
.tb-modul[data-design] .tb-modul.tb-stamm{gap:var(--tbd-s5);max-width:var(--tbd-breite);padding-block:0}
.tb-modul[data-design] .tb-stamm-kopf{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0;margin:0;padding:0}
.tb-modul[data-design] .tb-stamm-titel{margin:0;font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.015em;line-height:1.2;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-stamm-satz{max-width:72ch;margin:0;font-size:var(--tbd-t-sm);line-height:1.6;color:var(--tbd-muted);overflow-wrap:break-word}
/* les onglets : le mot seul, souligné d'or quand il est actif ; un filet très léger dessous, sur toute la largeur */
.tb-modul[data-design] .tb-modul.tb-stamm>.tb-reiter{gap:0 var(--tbd-s2);border-bottom-color:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-modul.tb-stamm>.tb-reiter>button.tb-knopf{min-height:var(--tap);padding:0 var(--tbd-s3);border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;color:var(--tbd-muted);font-weight:600}
.tb-modul[data-design] .tb-modul.tb-stamm>.tb-reiter>button.tb-knopf:not(:disabled):hover{border-color:transparent;border-bottom-color:var(--tbd-line);background:transparent;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-modul.tb-stamm>.tb-reiter>button.tb-knopf[aria-selected=true]{border-bottom-color:var(--tbd-or);color:var(--tbd-ink)}
/* la carte de l'onglet et « Was sich ändert » : blanches, rayon 16, ombre douce, SANS bordure, 32 px de marge (20 au
   téléphone) ; la liste dedans n'est pas une boîte : des lignes de 56 px séparées par un filet très léger */
.tb-modul[data-design] .tb-modul.tb-stamm>.tb-stamm-form{gap:var(--tbd-s5);padding:var(--tbd-pad);border:0;border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-modul.tb-stamm>.tb-stamm-form>.tb-kopf-titel{margin:0;font-size:var(--tbd-t-lg);font-weight:700;line-height:1.2;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-modul.tb-stamm>.tb-stamm-form>.tb-kopf-unter{margin:0}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-liste{border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile{gap:var(--tbd-s3) var(--tbd-s5);align-items:flex-end;min-height:var(--tbd-zeile);margin-inline:calc(var(--tbd-s4) * -1);padding:var(--tbd-s3) var(--tbd-s4);border:0;border-bottom:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:transparent;font-size:var(--tbd-t-md);transition:background-color var(--tbd-tr)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile:last-child{border-bottom:0}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile:hover{background:color-mix(in oklab,var(--tbd-or) 4%,var(--tbd-card))}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile>:is(.tb-feld,label){flex:1 1 var(--tb3b-feld)}
/* les actions de ligne : fantômes discrets (sans cadre, en or profond), alignés à droite, le cadre au survol et au focus ;
   toujours lisibles (AA, pas d'opacité) */
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile .tb-knopf{flex:0 0 auto;border-color:transparent;background:transparent;color:var(--tbd-or-tief)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile .tb-knopf:not(:disabled):is(:hover,:focus-visible){border-color:var(--tbd-line);background:var(--tbd-card);color:var(--tbd-ink)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile .tb-knopf:disabled{color:var(--tbd-muted)}
/* les flèches ↑ ↓ : des ronds de 44 px */
.tb-modul[data-design] .tb-modul.tb-stamm .tb-knopf:is([data-aktion^="fhoch."],[data-aktion^="frunter."],[data-aktion^="thoch."],[data-aktion^="trunter."]){width:var(--tap);min-width:var(--tap);padding:0;border-radius:999px}
/* Funktionen : UNE ligne par fonction — le nom en grand dans un champ discret (cadre au survol et au focus seulement),
   puis ↑ ↓ « Umbenennen » « Archivieren » à droite. Le libellé « Name » répété est masqué à l'œil (il reste lu) sur
   les fonctions actives ; sur une fonction archivée, « Name (archiviert) » reste visible : c'est son état. */
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion]{flex-wrap:nowrap;align-items:center}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion]>.tb-feld{flex:1 1 auto}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion]:has([data-aktion^="fhoch."])>.tb-feld>.tb-feld-label{position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion] input.tb-feld-text:not([type=checkbox]):not([type=radio]):not([type=date]){min-height:var(--tap);margin-inline-start:calc(var(--tbd-s3) * -1);padding-inline:var(--tbd-s3);border-color:transparent;background:transparent;font-size:var(--tbd-t-lg);font-weight:600;letter-spacing:-.01em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion] input.tb-feld-text:not([type=checkbox]):not([type=radio]):not([type=date]):is(:hover,:focus){border-color:var(--tbd-line);background:var(--tbd-card)}
/* Aufgaben : le rang en petite pastille d'or pâle devant le titre ; titre large, date et actions à droite, à la ligne
   s'il le faut (mieux vaut passer à la ligne que tasser) */
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-thema]>.tb-thema-nr{flex:0 0 auto;align-self:center;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-thema]>.tb-feld:nth-child(2){flex:2 1 calc(var(--tb3b-feld) * 1.5)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-thema]>.tb-feld:nth-child(3){flex:0 1 calc(var(--tb3b-feld) * 5 / 6)}
/* Zuordnungen : le nom sur sa ligne, en gras ; la Vertretung en ligne teintée de bleu très pâle (n° 17 : --st-info ;
   le mot « Vertretung » est dans la ligne). 2e passe : plus de trait coloré à gauche. */
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-zuordnung]>.tb-person-name{flex:1 0 100%;font-weight:700;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-zuordnung]>label.tb-feld{flex:0 1 calc(var(--tb3b-feld) * 5 / 6)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-zuordnung]>label.tb-feld:first-of-type{margin-inline-start:auto}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-zuordnung].tb-funktion--vertretung{border:0;border-bottom:1px solid var(--tbd-line-weich);background:color-mix(in oklab,var(--tbd-info) 5%,var(--tbd-card))}
/* Personen : le monogramme et le nom à gauche, les trois choix et « Übernehmen » à droite, sur une ligne au bureau */
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-person]{align-items:center}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-person]>.tb-person-name{flex:1 1 calc(var(--tb3b-feld) * 2 / 3);font-weight:700;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-person]>.tb-feld{flex:0 1 calc(var(--tb3b-feld) * 5 / 6)}
/* « Neue … » : un champ et un bouton sur une ligne, en bas ; formulaires (Funktion übergeben, Einstellungen) : libellés
   au-dessus, groupes aérés, l'action alignée */
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-form>.tb-werkzeug{flex-wrap:wrap;gap:var(--tbd-s4);align-items:flex-end;padding-top:var(--tbd-s5);border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-form>.tb-werkzeug>.tb-feld{flex:1 1 var(--tb3b-feld);max-width:calc(var(--tb3b-feld) * 2.5)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-form>.tb-stamm-liste+.tb-werkzeug{margin-top:0}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-form>label.tb-feld:has(>input[type=checkbox]){grid-column:1/-1;flex-direction:row;align-items:center;gap:var(--tbd-s3);min-height:var(--tap);font-size:var(--tbd-t-md);color:var(--tbd-ink);cursor:pointer}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-form>label.tb-feld:has(>input[type=checkbox])>.tb-feld-label{font-size:var(--tbd-t-md);color:var(--tbd-ink)}
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-form>label.tb-feld>input[type=checkbox]{width:calc(var(--tbd-s4) + 2px);height:calc(var(--tbd-s4) + 2px);margin:0;accent-color:var(--tbd-or-tief)}
@media(max-width:640px){
  .tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile{flex-wrap:wrap;margin-inline:calc(var(--tbd-s3) * -1);padding-inline:var(--tbd-s3)}
  .tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion]{flex-wrap:wrap;column-gap:var(--tbd-s1)}
  .tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion] .tb-knopf{padding-inline:var(--tbd-s3)}
  .tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion]>.tb-feld{flex:1 0 100%}
  .tb-modul[data-design] .tb-modul.tb-stamm .tb-werkzeug>:is(.tb-knopf,.tb-knopf-prim){flex:1 1 auto}
}
/* 2b · Signale (M9, sous l'onglet Stamm ; JSX de M9 inchangé, visé par son data-anker). La section en carte blanche
   sans trait coloré ; la ligne : le libellé humain d'abord (la proposition), le code technique en petit muted après ;
   Funktion et Aufgabe en deux choix alignés ; « aktiv » en interrupteur ; l'action à droite, en SECONDAIRE — l'or reste à
   « Alle Vorschläge übernehmen ». « Aufgabe nicht im Stamm / archiviert » : petite note muted à pastille ; le rouge reste
   à la vraie erreur (règle posée dont la fonction a disparu : data-warnung=funktion_fehlt). */
.tb-modul[data-design] [data-anker="tagesbericht.signale"]{gap:var(--tbd-s4);max-width:var(--tbd-breite);padding:var(--tbd-pad);border:0;border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"]>.tb-stamm-liste{border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s3) var(--tbd-s4);min-height:var(--tbd-zeile);padding:var(--tbd-s4) 0;border:0;border-bottom:1px solid var(--tbd-line-weich);background:transparent}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]:last-child{border-bottom:0}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>:first-child{flex:1 1 calc(var(--tb3b-feld) * 1.5);gap:var(--tbd-s1) var(--tbd-s2);font-weight:400}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>:first-child>.tb-hinweis:not(.tb-signal-notiz){order:1;flex:1 0 100%;hyphens:manual;font-size:var(--tbd-t-md);font-weight:600;line-height:1.4;color:var(--tbd-ink)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal] code{order:2;font-size:var(--tbd-t-xs);font-weight:400;color:var(--tbd-muted)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>:first-child>.tb-gespeichert{order:3;font-size:var(--tbd-t-xs)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal] :is(.tb-signal-warnung,.tb-signal-notiz){order:4;display:inline-flex;align-items:center;gap:var(--tbd-s2);padding:0;border:0;border-radius:0;background:transparent;color:var(--tbd-muted);font-size:var(--tbd-t-xs);font-weight:500}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal] :is(.tb-signal-warnung,.tb-signal-notiz)::before{content:"";flex:0 0 auto;width:var(--tbd-s2);height:var(--tbd-s2);border-radius:999px;background:var(--tbd-line)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal] .tb-signal-warnung:not([data-warnung=funktion_fehlt])::before{background:var(--tbd-warn)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal] .tb-signal-warnung[data-warnung=funktion_fehlt]{padding:var(--tbd-s1) var(--tbd-s3);border-radius:999px;background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr);font-weight:600}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal] .tb-signal-warnung[data-warnung=funktion_fehlt]::before{background:var(--tbd-gefahr)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>.jw{flex:0 1 calc(var(--tb3b-feld) * 1.2);min-width:0}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal] .jw-knopf{display:flex;align-items:center;justify-content:space-between;gap:var(--tbd-s2);width:100%;min-height:var(--tap);padding-inline:var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-card);color:var(--tbd-ink);font-size:var(--tbd-t-sm);text-align:left}
/* « aktiv » en interrupteur : la case native redessinée (appearance:none), 40 × 24, le rond à gauche (aus) ou à droite
   (an, vert) ; le libellé « aktiv » reste à côté — la couleur n'est jamais seule */
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>label{display:inline-flex;align-items:center;gap:var(--tbd-s2);min-height:var(--tap);font-size:var(--tbd-t-sm);color:var(--tbd-body);cursor:pointer}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>label>input[type=checkbox]{appearance:none;position:relative;flex:0 0 auto;width:calc(var(--tbd-s5) + var(--tbd-s4));height:var(--tbd-s5);margin:0;border-radius:999px;background:var(--tbd-neutral);cursor:pointer;transition:background-color var(--tbd-tr)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>label>input[type=checkbox]::before{content:"";position:absolute;top:3px;left:3px;width:calc(var(--tbd-s4) + 2px);height:calc(var(--tbd-s4) + 2px);border-radius:999px;background:var(--tbd-card);transition:left var(--tbd-tr)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>label>input[type=checkbox]:checked{background:var(--tbd-ok)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>label>input[type=checkbox]:checked::before{left:calc(var(--tbd-s4) + 3px)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>label>input[type=checkbox]:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
/* l'action de ligne : secondaire (fond blanc, filet), jamais l'or plein */
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>button.tb-knopf{flex:0 0 auto;min-height:var(--tap);margin-inline-start:auto;padding:0 var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-card);box-shadow:none;color:var(--tbd-ink);font-size:var(--tbd-t-sm);font-weight:600}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>button.tb-knopf:not(:disabled):hover{border-color:var(--tbd-neutral);background:var(--tbd-card)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] .tb-stamm-zeile[data-signal]>button.tb-knopf:disabled{color:var(--tbd-muted)}
.tb-modul[data-design] [data-anker="tagesbericht.signale"] :is(button,input):focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
/* 3 · Stand (vue autonome et onglet : la racine porte l'attribut de la clé design). 2e passe : UNE carte par groupe (« Nicht auf dem
   Laufenden », « Auf dem Laufenden »), le titre en petites capitales dedans, les personnes en lignes séparées par un filet
   fin — plus de carte par personne, plus de trait coloré à gauche. Le statut en pastille (warn « n Tage offen », ok « Auf
   dem Laufenden », mot + teinte douce) ; les jours en petites pastilles neutres ; « Erinnern » secondaire, à droite. */
.tb-modul[data-design].tb-stand{gap:var(--tbd-s5);max-width:var(--tbd-breite)}
.tb-modul[data-design].tb-stand .tb-stand-filter{display:inline-flex;align-self:flex-start;gap:var(--tbd-s1);padding:var(--tbd-s1);border-radius:var(--tbd-r);background:var(--tbd-line-weich)}
.tb-modul[data-design].tb-stand .tb-stand-filter>:is(.tb-knopf,.tb-knopf-prim){min-height:calc(var(--tap) - var(--tbd-s2));padding-inline:var(--tbd-s5);border:0;border-radius:var(--tbd-r-s);background:transparent;box-shadow:none;color:var(--tbd-muted);font-weight:600}
.tb-modul[data-design].tb-stand .tb-stand-filter>.tb-knopf-prim{background:var(--tbd-card);box-shadow:var(--tbd-schatten);color:var(--tbd-ink)}
.tb-modul[data-design].tb-stand .tb-stand-filter>:is(.tb-knopf,.tb-knopf-prim):not(:disabled):hover{border:0;background:var(--tbd-card);color:var(--tbd-ink)}
.tb-modul[data-design].tb-stand .tb-stand-gruppe{gap:var(--tbd-s2);margin-top:0;padding:var(--tbd-s5) var(--tbd-pad) var(--tbd-s2);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design].tb-stand .tb-stand-gruppe-titel{font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design].tb-stand .tb-stand-liste{gap:0}
.tb-modul[data-design].tb-stand .tb-stand-person{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s2) var(--tbd-s5);padding:var(--tbd-s4) 0;border:0;border-bottom:1px solid var(--tbd-line-weich);border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design].tb-stand .tb-stand-person:last-child{border-bottom:0}
.tb-modul[data-design].tb-stand .tb-stand-person>*{grid-column:1;min-width:0;margin:0}
.tb-modul[data-design].tb-stand .tb-stand-person>.tb-stand-aktion{grid-column:2;grid-row:1 / span 3;justify-content:flex-end}
.tb-modul[data-design].tb-stand .tb-stand-person>:is(.tb-stand-vorschau,.tb-stand-meldung){grid-column:1 / -1}
.tb-modul[data-design].tb-stand .tb-stand-kopf{justify-content:flex-start;align-items:center;gap:var(--tbd-s2) var(--tbd-s3)}
.tb-modul[data-design].tb-stand .tb-stand-name{font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink)}
.tb-modul[data-design].tb-stand .tb-stand-zahl{display:inline-flex;align-items:center;padding:0 var(--tbd-s3);border-radius:999px;background:var(--tbd-line-weich);color:var(--tbd-body);font-size:var(--tbd-t-xs);font-weight:650;line-height:2;font-variant-numeric:tabular-nums}
.tb-modul[data-design].tb-stand .tb-stand-person--offen .tb-stand-zahl{background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.tb-modul[data-design].tb-stand .tb-stand-person--ok .tb-stand-zahl{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.tb-modul[data-design].tb-stand .tb-stand-meta{font-size:var(--tbd-t-sm);color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.tb-modul[data-design].tb-stand .tb-stand-tage{gap:var(--tbd-s1) var(--tbd-s2)}
.tb-modul[data-design].tb-stand .tb-stand-chip{padding:0 var(--tbd-s2);border:0;border-radius:999px;background:var(--tbd-line-weich);color:var(--tbd-ink);font-size:var(--tbd-t-xs);font-weight:600;line-height:1.8;font-variant-numeric:tabular-nums}
.tb-modul[data-design].tb-stand .tb-stand-vorschau{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s4) 0 0;border:0;border-top:1px solid var(--tbd-line-weich);border-radius:0;background:transparent}
@media(max-width:640px){
  .tb-modul[data-design].tb-stand .tb-stand-person{grid-template-columns:minmax(0,1fr)}
  .tb-modul[data-design].tb-stand .tb-stand-person>.tb-stand-aktion{grid-column:1;grid-row:auto;justify-content:flex-start}
}
/* 4 · Lernen (« Vorschläge für feste Aufgaben ») : la proposition en carte blanche (rayon 16, ombre, sans cadre ni
   trait coloré), le texte en titre ; 2e passe : « Als Aufgabe übernehmen » en secondaire blanc, « Ablehnen » fantôme */
.tb-modul[data-design] .tb-lernen{gap:var(--tbd-s5)}
.tb-modul[data-design] .tb-lernen-kopf>h3{font-size:var(--tbd-t-lg);font-weight:700}
.tb-modul[data-design] .tb-lernen-gruppe{gap:var(--tbd-s3);margin-top:var(--tbd-s5)}
.tb-modul[data-design] .tb-lernen-gruppe-titel{font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lernen{max-width:var(--tbd-breite)}
.tb-modul[data-design] .tb-lernen-liste{display:flex;flex-direction:row;flex-wrap:wrap;justify-content:flex-start;align-items:flex-start;gap:var(--tbd-grille-gap)}
.tb-modul[data-design] .tb-lernen-liste>*{flex:0 0 calc((100% - 2 * var(--tbd-grille-gap)) / 3);min-width:0;box-sizing:border-box}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .tb-lernen-vorschlag .tb-knopf-prim{border-color:var(--tbd-line);background:var(--tbd-card);color:var(--tbd-ink)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .tb-lernen-vorschlag .tb-knopf:not(.tb-knopf-prim){border-color:transparent;background:transparent;color:var(--tbd-muted)}
:is(.tb-modul[data-design] :is(.tb-modul.tb-stamm,.tb-lernen,[data-anker="tagesbericht.vertretungsplan"],[data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"],.tb-zg),.tb-modul[data-design].tb-stand) .tb-lernen-vorschlag .tb-knopf-prim:not(:disabled):hover{border-color:var(--tbd-or);background:var(--tbd-card)}
.tb-modul[data-design] .tb-lernen-vorschlag{gap:var(--tbd-s4);padding:var(--tbd-s5) var(--tbd-pad);border:0;border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-lernen-text{font-size:var(--tbd-t-md);font-weight:700;line-height:1.5;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-lernen-meta{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
/* 5 · Vertretung (visée par son data-anker : ses classes restent dans §20, garde ⑪) : les tableaux sur toute la largeur,
   en-têtes en petites capitales, lignes de 52 px, filets très légers ; la 1re colonne en gras à gauche. L'écran est déjà
   une carte (lot 7, n° 18) : tableaux, liste et formulaire « Heute vertreten » y sont À PLAT (pas de boîte dans la boîte),
   séparés par l'espace et un filet. */
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]{gap:var(--tbd-s5);padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix{margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix>table{table-layout:fixed;width:100%;min-width:0;border-collapse:collapse}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix>table>thead th:first-child{width:18%}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix :is(th,td){height:var(--tbd-zeile);padding:var(--tbd-s2) var(--tbd-s1);border:0;border-bottom:1px solid var(--tbd-line-weich);text-align:center;white-space:normal;overflow-wrap:break-word;font-variant-numeric:tabular-nums}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix :is(th,td):first-child{padding-inline:var(--tbd-zelle-x) var(--tbd-s2)}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix tbody tr:last-child>:is(th,td){border-bottom:0}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix thead th{height:auto;padding-block:var(--tbd-s3);font-size:var(--tbd-t-xs);font-weight:600;letter-spacing:.02em;line-height:1.3;text-transform:uppercase;color:var(--tbd-muted);border-bottom:1px solid var(--tbd-line)}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix :is(thead th,tbody th):first-child{text-align:left}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix tbody th{font-weight:700;color:var(--tbd-ink)}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] ul>li{padding:var(--tbd-s3) 0;border:0;border-bottom:1px solid var(--tbd-line-weich);border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] form{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:var(--tbd-s4) var(--tbd-grille-gap);margin-top:var(--tbd-s5);padding:var(--tbd-s5) 0 0;border:0;border-top:1px solid var(--tbd-line);border-radius:0;background:transparent;box-shadow:none}
/* 6 · Aufträge et Abläufe (visés par leur data-anker : gardes ⑬ et ⑭) : la carte blanche, rayon 16, 32 px de marge, sans
   cadre ; les cartes de la liste dedans perdent leur ombre (pas de boîte dans la boîte) */
.tb-modul[data-design] :is([data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"]>section){gap:var(--tbd-s5);padding:var(--tbd-pad);border:0;border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] :is([data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"]>section) li{border:0;border-bottom:1px solid var(--tbd-line-weich);border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] :is([data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"]>section) li:last-child{border-bottom:0}
.tb-modul[data-design] :is([data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"]>section) h4{font-size:var(--tbd-t-md);font-weight:600}
/* 7 · Zielgespräche : le titre à 18 px, la carte du Gespräch blanche à 16, sans cadre ni trait coloré (2e passe) */
.tb-modul[data-design] .tb-zg{gap:var(--tbd-s5);margin-top:var(--tbd-sektion)}
.tb-modul[data-design] .tb-zg>h3{margin:0;font-size:var(--tbd-t-lg);font-weight:700}
.tb-modul[data-design] .tb-zg-liste{gap:var(--tbd-karten)}
.tb-modul[data-design] .tb-zg-karte{gap:var(--tbd-s3);padding:var(--tbd-s5) var(--tbd-pad);border:0;border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-zg-person{padding-block:var(--tbd-s3);border-bottom-color:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-zg-status{padding:0 var(--tbd-s3);border:0;background:var(--tbd-line-weich);line-height:2}
@media(max-width:640px){
  .tb-modul[data-design] :is(.tb-lernen-vorschlag,.tb-zg-karte){padding:var(--tbd-s4) var(--tbd-pad)}
}
/* 8 · 3e passe (27.11) — la charte du Cockpit validé, sur mes écrans. Titres de section en 20/600 (--tb3b-titel : le
   palier --fs-2xl + 1 px, aucune taille brute) ; 64 px entre les sections d'un onglet (le panneau porte l'écart) ; tableaux
   fixes à colonnes de jours égales, sans défilement à 1440 et 1280 ; formulaires sur la grille de 12 au pas de 24. */
.tb-modul[data-design] [role=tabpanel]:is([data-panel=stamm],[data-panel=vertretung]){display:flex;flex-direction:column;gap:var(--tbd-sektion);min-width:0}
.tb-modul[data-design] :is(.tb-stamm-titel,[data-anker="tagesbericht.signale"]>.tb-funktion-kopf>h3,[data-anker="tagesbericht.vertretungsplan"]>h3,.tb-lernen-kopf>h3,[data-anker="tagesbericht.team.auftraege"]>header>h3,[data-anker="tagesbericht.ablauf"]>section h3,.tb-zg>h3){margin:0;font-size:var(--tb3b-titel);font-weight:600;line-height:1.2;letter-spacing:-.015em;text-transform:none;color:var(--tbd-ink)}
/* Stand : la vue est elle-même un .tb-modul à clé, posée DANS le module du Team : elle ne reprend pas la marge de page
   du cadre (sinon ses cartes rentrent de 14 px par rapport aux autres onglets) */
.tb-modul[data-design] .tb-modul[data-design].tb-stand{padding-inline:0}
/* Funktionen : le nom en 18 px garde un champ de 44 (pas 47) */
.tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-zeile[data-funktion] input.tb-feld-text:not([type=checkbox]):not([type=radio]):not([type=date]){height:var(--tap);padding-block:0;line-height:1.2}
/* Lernen : l'action et « Ablehnen » sur une ligne dans une carte d'un tiers */
.tb-modul[data-design] .tb-lernen-liste>.tb-lernen-vorschlag{padding:var(--tbd-s5)}
.tb-modul[data-design] .tb-lernen-vorschlag .tb-knopf:not(.tb-knopf-prim){padding-inline:var(--tbd-s3)}
/* Vertretung : les trois chiffres sont des cellules de la carte (séparées par un filet), plus des cartes dans la carte */
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;border-block:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel{min-width:0;padding:var(--tbd-s5);border:0;border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel:not(:last-child){border-right:1px solid var(--tbd-line-weich)}
/* zéros en muted (data-null, posé sous la clé) ; la couleur reste au vrai écart (Last haute) */
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix td[data-null]{color:var(--tbd-muted);font-weight:400}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] form>*{grid-column:1/-1;min-width:0}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] form>label.tb-feld{grid-column:span 4}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] form>label.tb-feld>.jw{display:block;width:100%}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix thead th{letter-spacing:0}
/* Aufträge : le formulaire sur 8 colonnes de 12, Frist Tag et Uhrzeit côte à côte ; la liste sous un filet */
.tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:var(--tbd-s5) var(--tbd-grille-gap)}
.tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type>*{grid-column:1/span 8;min-width:0;max-width:none}
.tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type>div:has(>label+label){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tbd-grille-gap)}
/* Abläufe : 24 px entre les deux cartes (Vorlagen, Laufende), comme partout */
.tb-modul[data-design] div.tb-stamm[data-anker="tagesbericht.ablauf"]{gap:var(--tbd-karten)}
.tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>header~header{margin-top:var(--tbd-s5);padding-top:var(--tbd-s6);border-top:1px solid var(--tbd-line-weich)}
@media(max-width:1023.98px){
  .tb-modul[data-design] .tb-lernen-liste>*{flex-basis:calc((100% - var(--tbd-grille-gap)) / 2)}
  .tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type>*{grid-column:1/-1}
}
@media(max-width:640px){
  .tb-modul[data-design] .tb-lernen-liste>*{flex-basis:100%}
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] form>label.tb-feld{grid-column:1/-1}
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix{overflow-x:auto}
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix>table{table-layout:auto;width:max-content;min-width:100%}
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix :is(th,td){padding-inline:var(--tbd-s2);white-space:nowrap}
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe{grid-template-columns:minmax(0,1fr)}
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel:not(:last-child){border-right:0;border-bottom:1px solid var(--tbd-line-weich)}
  .tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type>div:has(>label+label){grid-template-columns:minmax(0,1fr)}
}
/* — M8 heute (HOTFIX 27.11, clé tagesbericht:design ; demande de la propriétaire : « le Tagesbericht du jour doit être
   rapidement disponible ») — bloc NEUF, aucune règle existante touchée. La carte « Heute » en tête du Cockpit (filet d'or
   de 2 px : la charte), « Weiter » dans Lesen, « Wie immer » avec le statut. Jetons seulement, tailles sur --fs-*. — */
.tb-modul[data-design] .tb-heute{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0;padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-top:2px solid var(--tbd-or);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten);box-sizing:border-box}
.tb-modul[data-design] .tb-heute-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--tbd-s1) var(--tbd-s3);min-width:0;margin:0}
.tb-modul[data-design] .tb-heute-titel{margin:0;font-size:var(--fs-2xl);font-weight:600;line-height:1.2;letter-spacing:-.015em;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-heute-datum{font-size:var(--fs-md);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-heute-zahl{margin-inline-start:auto;padding:var(--tbd-s1) var(--tbd-s3);border-radius:999px;background:var(--tbd-ok-fl);color:var(--tbd-ink);font-size:var(--fs-sm);font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-modul[data-design] .tb-heute-zahl>strong{color:var(--tbd-ok);font-weight:700}
.tb-modul[data-design] .tb-heute-spalten{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:var(--tbd-s4) var(--tbd-grille-gap);min-width:0}
.tb-modul[data-design] .tb-heute-gruppe{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.tb-modul[data-design] .tb-heute-ueber{margin:0;font-size:var(--fs-sm);font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-heute-gruppe[data-gruppe=abgegeben]>.tb-heute-ueber{color:var(--tbd-ok)}
.tb-modul[data-design] .tb-heute-gruppe[data-gruppe=offen]>.tb-heute-ueber{color:var(--tbd-warn)}
.tb-modul[data-design] .tb-heute-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,calc(var(--tbd-s6) * 7)),1fr));gap:var(--tbd-s2);min-width:0;margin:0;padding:0;list-style:none}
.tb-modul[data-design] .tb-heute-liste>li{min-width:0}
.tb-modul[data-design] .tb-heute-person{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:var(--tbd-s3);width:100%;min-width:0;min-height:var(--tap);margin:0;padding:var(--tbd-s2) var(--tbd-s3);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-card);color:var(--tbd-ink);font:inherit;text-align:left;box-sizing:border-box}
.tb-modul[data-design] button.tb-heute-person{cursor:pointer;transition:border-color var(--tbd-tr,.15s),background-color var(--tbd-tr,.15s)}
.tb-modul[data-design] button.tb-heute-person:hover{border-color:var(--tbd-ok);background:var(--tbd-ok-fl)}
.tb-modul[data-design] button.tb-heute-person:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.tb-modul[data-design] .tb-heute-person--offen{grid-template-columns:auto minmax(0,1fr);background:transparent;border-style:dashed}
.tb-modul[data-design] .tb-heute-mono{display:inline-grid;place-items:center;width:var(--tbd-s6);height:var(--tbd-s6);border-radius:50%;background:var(--tb-farbe-fl,var(--tbd-line-weich));color:var(--tb-farbe,var(--tbd-ink));font-size:var(--fs-sm);font-weight:600;flex:none}
.tb-modul[data-design] .tb-heute-text{display:flex;flex-direction:column;min-width:0}
.tb-modul[data-design] .tb-heute-name{font-size:var(--fs-md);font-weight:600;line-height:1.3;overflow-wrap:break-word}
.tb-modul[data-design] .tb-heute-unter{font-size:var(--fs-sm);line-height:1.3;color:var(--tbd-muted);overflow-wrap:break-word;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-heute-marke{padding:2px var(--tbd-s2);border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-ink);font-size:var(--fs-xs);white-space:nowrap}
.tb-modul[data-design] .tb-heute-pfeil{color:var(--tbd-muted);font-size:var(--fs-lg);line-height:1}
.tb-modul[data-design] .tb-heute-leer{margin:0;font-size:var(--fs-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz-zurueck:has(.tb-heute-weiter,.tb-heute-ende){display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2)}
.tb-modul[data-design] .tb-heute-weiter{max-width:100%;overflow-wrap:break-word}
.tb-modul[data-design] .tb-heute-ende{font-size:var(--fs-sm);color:var(--tbd-ok)}
.tb-modul[data-design] [data-anker="tagesbericht.wieimmer"][data-heute]{border-color:var(--tbd-ok);background:var(--tbd-ok-fl);color:var(--tbd-ink);font-weight:600}
@media(max-width:767.98px){
  .tb-modul[data-design] .tb-heute-spalten{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:640px){
  .tb-modul[data-design] .tb-heute{padding:var(--tbd-s4);gap:var(--tbd-s3)}
  .tb-modul[data-design] .tb-heute-zahl{margin-inline-start:0}
  .tb-modul[data-design] .tb-heute-liste{grid-template-columns:minmax(0,1fr)}
}
/* ====== M3 responsive · partie B (m3/tb-responsive, 27.11.2026) · TOUS les écrans du design aux largeurs 360 · 390 · 768 ·
   1024 · 1280 · 1440 · 1920 · 2560 (audit Playwright, docs/tagesbericht/RENDU-RESPONSIVE.md). Tout sous .tb-modul[data-design]
   (clé AUS : aucune règle ne prend) ; jetons seulement, aucune taille brute, aucun hex, aucune position collante. Les tranches
   de largeur s'écrivent en @media imbriquées. ====== */
.tb-modul[data-design].tb-modul{--tb3r-namenspalte:8.5rem;--tb3r-quartal:7rem;--tb3r-zeitfeld:9rem;--tb3r-kwtag:6.5rem}
/* R1 · tablettes et téléphones (≤ 1024) : cibles tactiles de 44 px — la barre de période (segments, flèches, Heute), les
   flèches de Lesen et du Vertretungsplan, le filtre du Stand. La piste segmentée suit (44 + 2 × 4). */
@media(max-width:1024px){
  .tb-modul[data-design] nav.tb-navi.tb-navi-team::before{height:calc(var(--tap) + var(--tbd-s2))}
  .tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode]{height:var(--tap);min-height:var(--tap)}
  .tb-modul[data-design] nav.tb-navi.tb-navi-team>.tb-navi-pfeil{width:var(--tap);height:var(--tap);min-width:var(--tap)}
  .tb-modul[data-design] nav.tb-navi.tb-navi-team>.tb-navi-heute{height:var(--tap);min-height:var(--tap)}
  .tb-modul[data-design] .tb-navi-pfeil{min-width:var(--tap);min-height:var(--tap)}
  .tb-modul[data-design].tb-stand .tb-stand-filter>:is(.tb-knopf,.tb-knopf-prim){min-height:var(--tap)}
}
/* R5 · Fristen der Woche entre 641 et 1279 : le titre et la navigation sur une ligne, la phrase dessous (à 1024 elle tombait
   dans une colonne de 40 px, « in die-ser »). */
@media(min-width:641px){@media(max-width:1279.98px){
  .tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion[data-anker="tagesbericht.fristen.woche"]:has(>p.tb-hinweis:last-child){grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"kopf nav" "text text";row-gap:var(--tbd-s3)}
}}
/* R6 · Kalender (Jahr, Monat, KW) en tablette (≤ 1024) : la liste de cartes du téléphone (le mois en 7 colonnes de cases de
   44 px) au lieu de la grille personnes × jours, dont les cases tombaient à 20 px (cible tactile manquée). */
@media(max-width:1024px){
  .tb-modul[data-design] .tb-tk-karte{display:none}
  .tb-modul[data-design] .tb-tk-liste{display:flex;flex-direction:column;gap:var(--tbd-s4);margin:0;padding:0;list-style:none}
}
/* R7 · Lesen entre 901 et 1279 (1024 avec le menu : 664 px de contenu) : la liste sur 4 colonnes de 12, le rapport sur 8 — la
   liste n'est plus réduite à 120 px (« Baue-r », « Funk-tionen »). */
@media(min-width:901px){@media(max-width:1279.98px){
  .tb-modul[data-design] .tb-lz{grid-template-columns:repeat(3,minmax(0,1fr))}
  .tb-modul[data-design] .tb-lz>.tb-lz-bericht{grid-column:span 2}
}}
/* R9 · Lernen entre 1024 et 1279 : deux cartes par rangée (trois de 200 px coupaient « Sammel-rechnung »). */
@media(min-width:1024px){@media(max-width:1279.98px){
  .tb-modul[data-design] .tb-lernen-liste>*{flex-basis:calc((100% - var(--tbd-grille-gap)) / 2)}
}}
/* R10 · Vertretungsplan et Ziele (tableaux) en tablette : aucun mot coupé dans une cellule (« Da-vid », « Abrech-nung »),
   la 1re colonne garde la place d'un nom de fonction ; au téléphone le tableau des Ziele défile dans SA carte (comme le
   Vertretungsplan, règle du lot 7). Kalender au téléphone : la carte à 12 px de bord, les cases du mois à 44 px. Flèches de
   Lesen à 44 px en tablette. */
@media(max-width:1024px){
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix :is(th,td){hyphens:manual;overflow-wrap:normal}
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix>table :is(th,td):first-child{width:var(--tb3r-namenspalte)}
  .tb-modul[data-design] .tb-zt .tb-ziel-tafel thead th{padding-inline:var(--tbd-s2);overflow-wrap:normal}
  .tb-modul[data-design] .tb-lz-bericht nav.tb-navi>.tb-navi-pfeil{width:var(--tap);height:var(--tap)}
}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel :is(th,td){hyphens:manual}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"] .tb-matrix :is(th,td){hyphens:manual}
@media(max-width:1024px){.tb-modul[data-design] .tb-zt .tb-ziel-tafel th{overflow-wrap:normal;letter-spacing:0}}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel :is(th,td):first-child{width:max(14%,var(--tb3r-namenspalte))}
@media(max-width:640px){
  .tb-modul[data-design] .tb-tk-person{padding-inline:var(--tbd-s3)}
  .tb-modul[data-design] .tb-tk-mini{gap:2px}
  .tb-modul[data-design] .tb-zt .tb-ziel-tafel>table{table-layout:auto;width:max-content;min-width:100%}
  .tb-modul[data-design] .tb-zt .tb-ziel-tafel :is(th,td):not(.tb-hinweis){white-space:nowrap}
}
/* ====== fin M3 responsive · partie B ====== */
/* ====== M3 · RÉVISION 2 de la charte (27.11.2026, retour de la propriétaire sur la prod : « trop d'espace, trop fade, il faut
   des couleurs ») — tout le module sous .tb-modul[data-design] (clé AUS : rien). Rythme resserré : 40 entre les sections,
   16 entre un titre et sa carte, 20 entre les cartes, cartes à 24 de padding ; téléphone 24 / 12 / 12. Couleurs par les jetons
   de la maison seulement (--tbd-ok, warn, gefahr, info, nacht et leurs -fl) ; l'or reste l'action principale et l'actif. ====== */
.tb-modul[data-design].tb-modul{--tb3r-titel-abstand:var(--tbd-s4);--tb3r-navi-h:40px;--tb3r-nurlesen-x:344px;--tb3r-kpi:var(--tbd-info);--tb3r-kpi-fl:var(--tbd-info-fl)}
@media(max-width:1024px){.tb-modul[data-design].tb-modul{--tb3r-navi-h:52px}}
@media(max-width:640px){.tb-modul[data-design].tb-modul{--tb3r-titel-abstand:var(--tbd-s3)}}
/* C1 · le titre de section à 16 de sa carte (12 au téléphone) */
.tb-modul[data-design] .tb-cp-sektion{gap:var(--tb3r-titel-abstand)}
/* C2 · « Nur lesen » se pose sur la ligne de la barre de période (à droite des trois segments), plus jamais seul sous elle */
@media(min-width:641px){
  .tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-nur-lesen-zeile{display:flex;align-items:center;height:var(--tb3r-navi-h);margin:calc(-1 * (var(--sp-4) + var(--tb3r-navi-h))) 0 0 var(--tb3r-nurlesen-x);pointer-events:none}
  .tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-nur-lesen-zeile>.tb-nur-lesen{pointer-events:auto}
}
@media(max-width:640px){.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-nur-lesen-zeile{margin:0}}
/* C3 · un état vide « Offene Punkte » tient en une ligne fine sur toute la largeur (et non une pastille isolée) */
.tb-modul[data-design] .tb-cp-punkte[data-leer] .tb-cp-ruhig{display:flex;align-self:stretch;width:100%;box-sizing:border-box;padding:var(--tbd-s2) var(--tbd-s4);border-radius:var(--tbd-r)}
.tb-modul[data-design] .tb-cp-punkte[data-leer]{padding:0;border:0;background:transparent;box-shadow:none}
/* C4 · KPI compacts : 20 / 24 de padding, chiffre en 36, hauteur au contenu ; une pastille d'icône teintée et un liseré de la
   même teinte (Quote ok · Offene Tage warn · Stunden info · Ø nacht) */
.tb-modul[data-design] .tb-cp button.tb-kachel.tb-cp-kachel{position:relative;gap:var(--tbd-s2);padding:calc(var(--tbd-s4) + var(--tbd-s1)) var(--tbd-s5);overflow:hidden}
.tb-modul[data-design] .tb-cp button.tb-kachel.tb-cp-kachel::before{content:"";position:absolute;top:0;left:0;right:0;height:3px;background:var(--tb3r-kpi)}
.tb-modul[data-design] .tb-cp [data-kachel=quote]{--tb3r-kpi:var(--tbd-ok);--tb3r-kpi-fl:var(--tbd-ok-fl);--tb3r-kpi-zeichen:"✓"}
.tb-modul[data-design] .tb-cp [data-kachel=offen]{--tb3r-kpi:var(--tbd-warn);--tb3r-kpi-fl:var(--tbd-warn-fl);--tb3r-kpi-zeichen:"!"}
.tb-modul[data-design] .tb-cp [data-kachel=stunden]{--tb3r-kpi:var(--tbd-info);--tb3r-kpi-fl:var(--tbd-info-fl);--tb3r-kpi-zeichen:"◷"}
.tb-modul[data-design] .tb-cp [data-kachel=schnitt]{--tb3r-kpi:var(--tbd-nacht);--tb3r-kpi-fl:color-mix(in oklab,var(--tbd-nacht) 12%,var(--tbd-card));--tb3r-kpi-zeichen:"Ø"}
.tb-modul[data-design] .tb-cp .tb-cp-kachel .tb-cp-ueber{display:flex;align-items:center;gap:var(--tbd-s2);letter-spacing:.03em;hyphens:manual}
.tb-modul[data-design] .tb-cp .tb-cp-kachel .tb-cp-ueber::before{content:var(--tb3r-kpi-zeichen,"•");display:inline-grid;place-items:center;flex:0 0 auto;width:var(--tbd-s5);height:var(--tbd-s5);border-radius:999px;background:var(--tb3r-kpi-fl);color:var(--tb3r-kpi);font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:0}
.tb-modul[data-design] .tb-cp .tb-cp-kachel .tb-cp-zahl{font-size:calc(var(--tbd-t-lg) * 2)}
.tb-modul[data-design] .tb-cp button.tb-cp-mini .tb-cp-zahl{color:var(--tbd-ink)}
@media(max-width:640px){.tb-modul[data-design] .tb-cp .tb-cp-kachel .tb-cp-ueber{flex-direction:column;align-items:flex-start;letter-spacing:.02em}.tb-modul[data-design] .tb-cp .tb-cp-kachel .tb-cp-zahl{font-size:var(--fs-5xl)}.tb-modul[data-design] .tb-cp button.tb-kachel.tb-cp-kachel{padding:var(--tbd-s4)}}
/* C5 · jauges colorées selon le niveau : ≥ 90 vert, 70 à 89 ambre, < 70 rouge doux (la largeur posée en ligne est lue telle
   quelle : aucune donnée neuve, aucun attribut neuf) */
.tb-modul[data-design] .tb-cp .tb-cp-balken>span{background:color-mix(in oklab,var(--tbd-gefahr) 70%,var(--tbd-card))}
.tb-modul[data-design] .tb-cp .tb-cp-balken>span:is([style^="width: 7"],[style^="width: 8"]):not([style^="width: 7%"],[style^="width: 8%"],[style^="width: 7."],[style^="width: 8."]){background:var(--tbd-warn)}
.tb-modul[data-design] .tb-cp .tb-cp-balken>span:is([style^="width: 9"],[style^="width: 100"]):not([style^="width: 9%"],[style^="width: 9."]){background:var(--tbd-ok)}
/* C6 · Schnellzugriff : chaque carte en sous-grille des rangées de la rangée de cartes — le nom, la jauge et « Zuletzt
   erfasst » tombent sur les MÊMES lignes d'une carte à l'autre, même quand un nom passe sur deux lignes ; padding 20 / 24,
   avatar teinté de la personne (teinte stable dérivée de l'id, jamais de la performance) */
.tb-modul[data-design] .tb-cp .tb-personen.tb-cp-personen{grid-auto-rows:auto;row-gap:0}
.tb-modul[data-design] .tb-cp button.tb-person-karte.tb-cp-person{grid-row:span 3;grid-template-rows:subgrid;row-gap:var(--tbd-s3);margin-bottom:var(--tbd-grille-gap);padding:calc(var(--tbd-s4) + var(--tbd-s1)) var(--tbd-s5)}
.tb-modul[data-design] .tb-cp .tb-monogramm.tb-cp-mono{background:color-mix(in oklab,var(--tb-farbe,var(--tbd-info)) 18%,var(--tbd-card));color:var(--tb-farbe,var(--tbd-info))}
/* C7 · titres de section : une pastille d'icône teintée à gauche */
.tb-modul[data-design] .tb-cp-titel{display:flex;align-items:center;gap:var(--tbd-s3)}
.tb-modul[data-design] .tb-cp-titel::before{content:var(--tb3r-sek-zeichen,"•");display:inline-grid;place-items:center;flex:0 0 auto;width:var(--tbd-s6);height:var(--tbd-s6);border-radius:var(--tbd-r-s);background:var(--tb3r-sek-fl,var(--tbd-info-fl));color:var(--tb3r-sek,var(--tbd-info));font-size:var(--tbd-t-sm);font-weight:700;letter-spacing:0}
.tb-modul[data-design] .tb-cp [data-block=kacheln]{--tb3r-sek:var(--tbd-info);--tb3r-sek-fl:var(--tbd-info-fl);--tb3r-sek-zeichen:"▦"}
.tb-modul[data-design] .tb-cp [data-block=personen]{--tb3r-sek:var(--tbd-ok);--tb3r-sek-fl:var(--tbd-ok-fl);--tb3r-sek-zeichen:"◉"}
.tb-modul[data-design] .tb-cp [data-block=matrix-tage]{--tb3r-sek:var(--tbd-ok);--tb3r-sek-fl:var(--tbd-ok-fl);--tb3r-sek-zeichen:"✓"}
.tb-modul[data-design] .tb-cp [data-block=matrix-stunden]{--tb3r-sek:var(--tbd-info);--tb3r-sek-fl:var(--tbd-info-fl);--tb3r-sek-zeichen:"◷"}
.tb-modul[data-design] .tb-cp [data-block=spiegel]{--tb3r-sek:var(--tbd-warn);--tb3r-sek-fl:var(--tbd-warn-fl);--tb3r-sek-zeichen:"◫"}
.tb-modul[data-design] .tb-cp-punkte{--tb3r-sek:var(--tbd-warn);--tb3r-sek-fl:var(--tbd-warn-fl);--tb3r-sek-zeichen:"!"}
/* ====== fin M3 · révision 2 ====== */
/* ====== M3 · RÉVISION 2, tout le module (« fais cela dans tout le module ») — Lernen, titres teintés de chaque écran, cartes
   orphelines à GAUCHE (jamais centrées), pastilles de statut douces. ====== */
/* D1 · Lernen (capture de la propriétaire, ~1536 px) : la grille de 12 en 3 colonnes à partir de 1280, 2 dès 641, 1 au
   téléphone ; une carte seule part de la gauche ; chaque carte à la hauteur de son contenu (align-items:start) ; 12 px entre
   le titre d'un groupe et ses cartes, 32 px entre les groupes ; cartes à 20 / 24, proposition en 15 / 600, « Wiederholt
   sich… » en 13 muted ; actions sur une ligne, « Als Aufgabe übernehmen » en bouton secondaire compact, « Ablehnen » en texte. */
.tb-modul[data-design] .tb-lernen{gap:var(--tbd-s6)}
.tb-modul[data-design] .tb-lernen-gruppe{gap:var(--tbd-s3);margin-top:0}
.tb-modul[data-design] .tb-lernen-liste{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;justify-items:stretch;justify-content:start;gap:var(--tbd-karten)}
.tb-modul[data-design] .tb-lernen-liste>*{flex:none;width:auto}
@media(max-width:1279.98px){.tb-modul[data-design] .tb-lernen-liste{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.tb-modul[data-design] .tb-lernen-liste{grid-template-columns:minmax(0,1fr)}}
.tb-modul[data-design] .tb-lernen-liste>.tb-lernen-vorschlag{gap:var(--tbd-s3);padding:calc(var(--tbd-s4) + var(--tbd-s1)) var(--tbd-s5)}
.tb-modul[data-design] .tb-lernen-text{font-size:var(--tbd-t-md);font-weight:600;line-height:1.45}
.tb-modul[data-design] .tb-lernen-vorschlag>.tb-lernen-meta{font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lernen-vorschlag>.tb-lernen-aktion{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s3)}
@media(min-width:1025px){.tb-modul[data-design] .tb-lernen-vorschlag>.tb-lernen-aktion>:is(.tb-knopf,.tb-knopf-prim){min-height:calc(var(--tap) - var(--tbd-s1))}}
.tb-modul[data-design] .tb-lernen-gruppe-titel{display:flex;align-items:center;gap:var(--tbd-s3)}
.tb-modul[data-design] .tb-lernen-gruppe-titel::before{content:"";flex:0 0 auto;width:var(--tbd-s3);height:var(--tbd-s3);border-radius:999px;background:var(--tb3r-fn,var(--tbd-info));box-shadow:0 0 0 3px var(--tb3r-fn-fl,var(--tbd-info-fl))}
.tb-modul[data-design] .tb-lernen-gruppe:nth-of-type(5n+1){--tb3r-fn:var(--tbd-info);--tb3r-fn-fl:var(--tbd-info-fl)}
.tb-modul[data-design] .tb-lernen-gruppe:nth-of-type(5n+2){--tb3r-fn:var(--tbd-ok);--tb3r-fn-fl:var(--tbd-ok-fl)}
.tb-modul[data-design] .tb-lernen-gruppe:nth-of-type(5n+3){--tb3r-fn:var(--tbd-warn);--tb3r-fn-fl:var(--tbd-warn-fl)}
.tb-modul[data-design] .tb-lernen-gruppe:nth-of-type(5n+4){--tb3r-fn:var(--tbd-nacht);--tb3r-fn-fl:color-mix(in oklab,var(--tbd-nacht) 12%,var(--tbd-card))}
.tb-modul[data-design] .tb-lernen-gruppe:nth-of-type(5n){--tb3r-fn:var(--tbd-gefahr);--tb3r-fn-fl:var(--tbd-gefahr-fl)}
/* D2 · le titre de chaque écran du Team et de Mein porte sa pastille d'icône teintée (comme le Cockpit) */
.tb-modul[data-design] :is(.tb-stamm-titel,[data-anker="tagesbericht.signale"]>.tb-funktion-kopf>h3,[data-anker="tagesbericht.vertretungsplan"]>h3,.tb-lernen-kopf>h3,[data-anker="tagesbericht.team.auftraege"]>header>h3,[data-anker="tagesbericht.ablauf"]>section h3,.tb-zg>h3,.tb-funktion>.tb-funktion-kopf>h3,.tb-zt .tb-zt-stitel,.tb-zt .tb-ziel-tafel-bereich>.tb-kopf-titel){display:flex;align-items:center;gap:var(--tbd-s3)}
.tb-modul[data-design] :is(.tb-stamm-titel,[data-anker="tagesbericht.signale"]>.tb-funktion-kopf>h3,[data-anker="tagesbericht.vertretungsplan"]>h3,.tb-lernen-kopf>h3,[data-anker="tagesbericht.team.auftraege"]>header>h3,[data-anker="tagesbericht.ablauf"]>section h3,.tb-zg>h3,.tb-funktion>.tb-funktion-kopf>h3,.tb-zt .tb-zt-stitel,.tb-zt .tb-ziel-tafel-bereich>.tb-kopf-titel)::before{content:var(--tb3r-sek-zeichen,"▤");display:inline-grid;place-items:center;flex:0 0 auto;width:var(--tbd-s6);height:var(--tbd-s6);border-radius:var(--tbd-r-s);background:var(--tb3r-sek-fl,var(--tbd-info-fl));color:var(--tb3r-sek,var(--tbd-info));font-size:var(--tbd-t-sm);font-weight:700;letter-spacing:0;text-transform:none}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]{--tb3r-sek:var(--tbd-info);--tb3r-sek-fl:var(--tbd-info-fl);--tb3r-sek-zeichen:"⇄"}
.tb-modul[data-design] :is([data-anker="tagesbericht.team.auftraege"],[data-anker="tagesbericht.ablauf"]){--tb3r-sek:var(--tbd-nacht);--tb3r-sek-fl:color-mix(in oklab,var(--tbd-nacht) 12%,var(--tbd-card));--tb3r-sek-zeichen:"≡"}
.tb-modul[data-design] .tb-lernen{--tb3r-sek:var(--tbd-ok);--tb3r-sek-fl:var(--tbd-ok-fl);--tb3r-sek-zeichen:"✦"}
.tb-modul[data-design] :is(.tb-modul.tb-stamm,[data-anker="tagesbericht.signale"]){--tb3r-sek:var(--tbd-warn);--tb3r-sek-fl:var(--tbd-warn-fl);--tb3r-sek-zeichen:"⚙"}
.tb-modul[data-design] .tb-zt{--tb3r-sek:var(--tbd-ok);--tb3r-sek-fl:var(--tbd-ok-fl);--tb3r-sek-zeichen:"⚑"}
.tb-modul[data-design] .tb-zt .tb-ziel-tafel-bereich{--tb3r-sek:var(--tbd-warn);--tb3r-sek-fl:var(--tbd-warn-fl);--tb3r-sek-zeichen:"!"}
.tb-modul[data-design] .tb-zg{--tb3r-sek:var(--tbd-ok);--tb3r-sek-fl:var(--tbd-ok-fl);--tb3r-sek-zeichen:"◎"}
/* ====== fin M3 · révision 2, tout le module ====== */
/* ====== M3 · révision 2 · aucun orphelin en tête d'onglet (captures de la propriétaire, ~1500 px : « c'est quoi ces vides ? »). ====== */
/* E1 · Lesen : UNE barre d'outils compacte sur la grille du contenu — « Nur lesen » à gauche, Schrift et Größe à droite —
   puis 16 px jusqu'à la liste et au rapport (avant : la pastille seule, ~70 px de vide, les deux menus seuls, ~50 px de vide). */
.tb-modul[data-design]>[role=tabpanel][data-panel=lesen]{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:var(--tbd-s4);row-gap:var(--tbd-s4)}
.tb-modul[data-design]>[role=tabpanel][data-panel=lesen]>*{grid-column:1/-1;min-width:0}
.tb-modul[data-design]>[role=tabpanel][data-panel=lesen]>.tb-nur-lesen-zeile{grid-column:1;grid-row:1;justify-self:start;margin:0}
.tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl{grid-column:2;grid-row:1;justify-self:end;margin:0}
@media(max-width:640px){.tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl{grid-column:1/-1;grid-row:auto;justify-self:stretch}}
/* E2 · les onglets Jahr · Monat · KW · Tag du rapport lu : le même contrôle segmenté plat que la barre de période */
.tb-modul[data-design] .tb-lz-bericht .tb-werkzeug[role=tablist]{display:inline-flex;align-self:flex-start;flex-wrap:nowrap;gap:0;max-width:100%;margin:0;padding:var(--tbd-s1);box-sizing:border-box;border:0;border-radius:var(--tbd-r);background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-lz-bericht .tb-werkzeug[role=tablist]>button.tb-reiter{display:inline-flex;align-items:center;justify-content:center;flex:1 1 0;min-width:calc(var(--tap) * 2);min-height:calc(var(--tap) - var(--tbd-s2));margin:0;padding:0 var(--tbd-s3);border:0;border-radius:var(--tbd-r-s);background:transparent;box-shadow:none;color:var(--tbd-muted);font-size:var(--tbd-t-sm);font-weight:500}
.tb-modul[data-design] .tb-lz-bericht .tb-werkzeug[role=tablist]>button.tb-reiter:hover{color:var(--tbd-ink)}
.tb-modul[data-design] .tb-lz-bericht .tb-werkzeug[role=tablist]>button.tb-reiter[aria-selected=true]{border:0;background:var(--tbd-card);color:var(--tbd-ink);font-weight:600;box-shadow:0 1px 2px color-mix(in oklab,var(--tbd-ink) 14%,transparent),0 0 0 1px color-mix(in oklab,var(--tbd-ink) 5%,transparent)}
@media(max-width:1024px){.tb-modul[data-design] .tb-lz-bericht .tb-werkzeug[role=tablist]>button.tb-reiter{min-height:var(--tap)}}
/* E3 · Cockpit : après « Nur lesen » (posé sur la ligne de la barre, C2), 24 px au plus jusqu'aux Offene Punkte */
@media(min-width:641px){.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-nur-lesen-zeile+*{margin-top:calc(var(--tbd-s4) - var(--tbd-sektion))}}
@media(max-width:640px){.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-nur-lesen-zeile+*{margin-top:calc(var(--tbd-s3) - var(--tbd-sektion))}}
/* ====== fin M3 · aucun orphelin en tête d'onglet ====== */
/* ====== M3 · lot 2 de M8 (captures de la propriétaire, ~1500 px) : Ziele sans Hindernisse, Mein Tag et Mein Woche en couleur.
   CSS seul sous la clé design (le JSX de TagEditor n'est pas touché). ====== */
/* F1 · Team › Ziele : « plus de Hindernisse » — la Hindernis-Tafel ne s'affiche plus ; Funktionsziele vide en ligne fine
   muted ; la phrase d'intro en 13 muted ; ‹ Q4 2026 › Heute en contrôle plat groupé à gauche (et non deux boutons aux bords) */
.tb-modul[data-design] .tb-zt .tb-ziel-tafel-bereich{display:none}
.tb-modul[data-design] .tb-zt-leer{padding:var(--tbd-s2) 0;border:0;border-top:1px solid var(--tbd-line-weich);border-radius:0;background:transparent;text-align:left}
.tb-modul[data-design] .tb-zt .tb-ziel-zweck{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zt>nav.tb-navi{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:var(--tbd-s2);width:auto;margin:0;padding:0;border:0;background:transparent;box-shadow:none}
.tb-modul[data-design] .tb-zt>nav.tb-navi>.tb-navi-pfeil{display:inline-grid;place-items:center;flex:0 0 auto;width:calc(var(--tap) - var(--tbd-s1));height:calc(var(--tap) - var(--tbd-s1));min-width:0;min-height:0;margin:0;padding:0;border:1px solid var(--tbd-line);border-radius:var(--tbd-r-s);background:var(--tbd-card);box-shadow:none;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-zt>nav.tb-navi>strong{min-width:var(--tb3r-quartal);padding:0 var(--tbd-s2);font-size:var(--fs-lg);font-weight:600;text-align:center;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-zt>nav.tb-navi>.tb-navi-heute{min-height:calc(var(--tap) - var(--tbd-s1));margin:0;padding:0 var(--tbd-s3);border:0;border-radius:var(--tbd-r-s);background:transparent;box-shadow:none;color:var(--tbd-muted);font-weight:500}
@media(max-width:1024px){.tb-modul[data-design] .tb-zt>nav.tb-navi>:is(.tb-navi-pfeil,.tb-navi-heute){width:auto;min-width:var(--tap);height:var(--tap);min-height:var(--tap)}}
/* F2 · Mein › Tag : le statut en contrôle segmenté teinté (chaque statut sa pastille douce, l'actif plein et teinté) */
@media(min-width:640px){.tb-modul[data-design] [role=radiogroup]:has(>button[role=radio][data-status]){display:inline-flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s1);max-width:100%;padding:0 var(--tbd-s1);box-sizing:border-box;border-radius:var(--tbd-r);background:var(--tbd-line-weich)}}
.tb-modul[data-design] [role=radiogroup]>button[role=radio][data-status]{--tb3r-st:var(--tbd-info);--tb3r-st-fl:var(--tbd-info-fl);display:inline-flex;align-items:center;gap:var(--tbd-s2);min-height:var(--tap);margin:0;padding:0 var(--tbd-s3);border:0;border-radius:var(--tbd-r-s);background:transparent;box-shadow:none;color:var(--tbd-body);font-weight:500}
.tb-modul[data-design] [role=radiogroup]>button[role=radio][data-status]::before{content:"";flex:0 0 auto;width:var(--tbd-s2);height:var(--tbd-s2);border-radius:999px;background:var(--tb3r-st)}
.tb-modul[data-design] [role=radiogroup]>button[role=radio][data-status]:hover{background:var(--tbd-card);color:var(--tbd-ink)}
.tb-modul[data-design] [role=radiogroup]>button[role=radio][data-status][aria-checked=true]{background:var(--tb3r-st-fl);color:var(--tb3r-st);font-weight:650;box-shadow:inset 0 0 0 1px var(--tb3r-st)}
.tb-modul[data-design] [role=radiogroup]>button[role=radio][data-status]:is([data-status=homeoffice],[data-status=schulung]){--tb3r-st:var(--tbd-ok);--tb3r-st-fl:var(--tbd-ok-fl)}
.tb-modul[data-design] [role=radiogroup]>button[role=radio][data-status]:is([data-status=aussendienst],[data-status=bereitschaft],[data-status=einsatz]){--tb3r-st:var(--tbd-warn);--tb3r-st-fl:var(--tbd-warn-fl)}
.tb-modul[data-design] [role=radiogroup]>button[role=radio][data-status]:is([data-status=urlaub],[data-status=frei],[data-status=feiertag]){--tb3r-st:var(--tbd-nacht);--tb3r-st-fl:color-mix(in oklab,var(--tbd-nacht) 12%,var(--tbd-card))}
.tb-modul[data-design] [role=radiogroup]>button[role=radio][data-status][data-status=krank]{--tb3r-st:var(--tbd-gefahr);--tb3r-st-fl:var(--tbd-gefahr-fl)}
/* F3 · Arbeitszeit : Von, Bis, la durée (chip info) et « Wie immer » sur UNE ligne compacte */
.tb-modul[data-design] .tb-d3-zeit{flex-direction:row;flex-wrap:wrap;align-items:flex-end;gap:var(--tbd-s3)}
.tb-modul[data-design] .tb-d3-zeit>:is(.tb-d3-ueber,.tb-hinweis,p){flex:1 0 100%}
.tb-modul[data-design] .tb-d3-zeit>.tb-d3-zeit-felder{flex:0 1 auto;flex-wrap:nowrap}
.tb-modul[data-design] .tb-d3-zeit-felder>.tb-tag-zeit{flex:0 1 var(--tb3r-zeitfeld)}
.tb-modul[data-design] .tb-d3-zeit-felder>.tb-tag-stunden{min-height:calc(var(--tap) - var(--tbd-s1));border:0;border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info);font-weight:650}
/* F4 · la date : flèches de 36 près du titre ; « Noch nichts gespeichert » en pastille warn ; la barre basse neutre (jamais
   verte avant un premier enregistrement) */
.tb-modul[data-design] .tb-d3-datum{gap:var(--tbd-s2)}
.tb-modul[data-design] .tb-d3-datum>.tb-navi-pfeil{width:calc(var(--tap) - var(--tbd-s2));height:calc(var(--tap) - var(--tbd-s2));min-width:0;min-height:0}
@media(max-width:1024px){.tb-modul[data-design] .tb-d3-datum>.tb-navi-pfeil{width:var(--tap);height:var(--tap)}}
.tb-modul[data-design] .tb-d3-gespeichert:not([data-ton]){background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.tb-modul[data-design] [data-anker="tagesbericht.schnell.leiste"]>[role=status][data-stand]{background:var(--tbd-line-weich);color:var(--tbd-ink)}
.tb-modul[data-design] [data-anker="tagesbericht.schnell.leiste"]>[role=status][data-stand=fehler]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
/* F5 · colonne de contexte : « Diese Woche » en lignes de 40,
   erfasst ok-fl et offen warn-fl en pastilles, sans pointillés */
.tb-modul[data-design] button.tb-miniwoche-tag{min-height:calc(var(--tap) - var(--tbd-s1))}
.tb-modul[data-design] button.tb-miniwoche-tag[data-zustand=offen]{border:0}
.tb-modul[data-design] :is([data-zustand=erfasst],[data-zustand=offen])>.tb-miniwoche-zustand{justify-self:start;padding:0 var(--tbd-s2);border-radius:999px}
.tb-modul[data-design] [data-zustand=erfasst]>.tb-miniwoche-zustand{background:var(--tbd-ok-fl)}
.tb-modul[data-design] [data-zustand=offen]>.tb-miniwoche-zustand{background:var(--tbd-warn-fl)}
@media(max-width:1024px){.tb-modul[data-design] button.tb-miniwoche-tag{min-height:var(--tap)}}
/* F6 · Mein › Woche : cartes jour de ~104 px (190 avant), statut en couleur (erfasst liseré et pastille ok, offen warn doux,
   heute or, week-end muted), heures en chip teinté, « 3 / 5 Tage · Std. » en KPI teinté, Wochenvorrat vide en ligne fine */
.tb-modul[data-design] button.tb-kw-tag{min-height:var(--tb3r-kwtag);grid-template-rows:auto auto auto auto;row-gap:var(--tbd-s1)}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--erfasst{box-shadow:inset 0 3px 0 var(--tbd-ok),var(--tbd-schatten)}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--offen{border:1px solid color-mix(in oklab,var(--tbd-warn) 30%,var(--tbd-card));background:color-mix(in oklab,var(--tbd-warn-fl) 60%,var(--tbd-card))}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--heute{border-color:var(--tbd-or);box-shadow:inset 0 0 0 1px var(--tbd-or)}
.tb-modul[data-design] button.tb-kw-tag>.tb-kw-stunden{padding:0 var(--tbd-s2);border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info);font-size:var(--tbd-t-sm)}
.tb-modul[data-design] .tb-kw>p[role=status]>.tb-kw-fortschritt{color:var(--tbd-ok)}
.tb-modul[data-design] .tb-kw>p[role=status]>.tb-kw-stunden{background:var(--tbd-info-fl);color:var(--tbd-info)}
.tb-modul[data-design] section.tb-vorrat[data-zustand=leer]{gap:var(--tbd-s1);padding:var(--tbd-s3) 0;border:0;border-top:1px solid var(--tbd-line-weich);border-radius:0;background:transparent;box-shadow:none}
.tb-modul[data-design] section.tb-vorrat[data-zustand=leer] .tb-vorrat-meldung{margin:0;font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-kw-rechts>*{min-width:0}
/* ====== fin M3 · lot 2 de M8 ====== */
/* ====== M3 · train7 (clé design seule) ====== */
/* G1 · barre basse « Tag fertig » : rien d'enregistré = pastille warn douce (texte foncé) ; enregistré = ok. CSS seul (aucun
   attribut neuf : les empreintes de la clé design allumée restent) — l'état se lit sur la pastille de l'en-tête du jour du
   même .tb-tag (data-ton="ok" posé par TagEditor quand le jour est enregistré) */
.tb-modul[data-design] .tb-tag:has(.tb-d3-gespeichert:not([data-ton])) [data-anker="tagesbericht.schnell.leiste"]>[role=status][data-stand=gespeichert]{background:var(--tbd-warn-fl);color:var(--tbd-ink)}
.tb-modul[data-design] .tb-tag:has(.tb-d3-gespeichert[data-ton=ok]) [data-anker="tagesbericht.schnell.leiste"]>[role=status][data-stand=gespeichert]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
/* G3 · Mein › Monat : la passe couleur de Woche — erfasst ok doux, offen warn-fl doux, heute or (filet), week-end muted,
   heures en chip info ; la colonne KW en KPI teinté (x / n Tage en ok, heures en chip info) */
.tb-modul[data-design] .tb-zwei button.tb-monat-tag.tb-monat-tag--erfasst{background:color-mix(in oklab,var(--tbd-ok-fl) 55%,var(--tbd-card));box-shadow:inset 0 3px 0 var(--tbd-ok)}
.tb-modul[data-design] .tb-zwei button.tb-monat-tag.tb-monat-tag--erfasst>span[aria-hidden]{color:var(--tbd-ok)}
.tb-modul[data-design] .tb-zwei button.tb-monat-tag.tb-monat-tag--offen{background:color-mix(in oklab,var(--tbd-warn-fl) 60%,var(--tbd-card))}
.tb-modul[data-design] .tb-zwei button.tb-monat-tag.tb-monat-tag--offen>span[aria-hidden]{color:var(--tbd-warn)}
.tb-modul[data-design] .tb-zwei button.tb-monat-tag.tb-monat-tag--we{background:color-mix(in oklab,var(--tbd-bg) 45%,var(--tbd-card));color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zwei button.tb-monat-tag.tb-monat-tag--heute{box-shadow:inset 0 3px 0 var(--tbd-or),inset 0 0 0 1px var(--tbd-or)}
.tb-modul[data-design] .tb-zwei button.tb-monat-tag>small{justify-self:start;align-self:start;padding:0 var(--tbd-s2);border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info);font-weight:600;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-zwei .tb-monat .tb-knopf>.tb-kw-fortschritt{color:var(--tbd-ok);font-weight:600}
.tb-modul[data-design] .tb-zwei .tb-monat .tb-knopf>.tb-kw-stunden{padding:0 var(--tbd-s2);border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info)}
.tb-modul[data-design] .tb-zwei .tb-legende-punkt.tb-monat-tag--erfasst{color:var(--tbd-ok)}
.tb-modul[data-design] .tb-zwei .tb-legende-punkt.tb-monat-tag--offen{color:var(--tbd-warn)}
.tb-modul[data-design] .tb-zwei .tb-legende-punkt.tb-monat-tag--heute{color:var(--tbd-or-tief)}
/* G4 · Mein › Jahr : chaque mois teinté selon sa quote (100 % ok · 80–99 ok doux · 50–79 warn doux · < 50 rouge doux · sans
   Soll muted), un liseré de la même teinte, les heures en chip info, la quote en KPI teinté ; le mois courant en or */
.tb-modul[data-design] .tb-zwei button.tb-jahr-zelle{--tb7-j:var(--tbd-neutral);--tb7-j-fl:var(--tbd-line-weich);gap:var(--tbd-s1);border:1px solid var(--tbd-line-weich);background:color-mix(in oklab,var(--tb7-j-fl) 55%,var(--tbd-card));color:var(--tbd-ink);box-shadow:inset 0 3px 0 var(--tb7-j)}
.tb-modul[data-design] .tb-zwei button.tb-jahr-zelle.tb-heat-4{--tb7-j:var(--tbd-ok);--tb7-j-fl:var(--tbd-ok-fl)}
.tb-modul[data-design] .tb-zwei button.tb-jahr-zelle.tb-heat-3{--tb7-j:var(--tbd-ok);--tb7-j-fl:color-mix(in oklab,var(--tbd-ok-fl) 60%,var(--tbd-card))}
.tb-modul[data-design] .tb-zwei button.tb-jahr-zelle.tb-heat-2{--tb7-j:var(--tbd-warn);--tb7-j-fl:var(--tbd-warn-fl)}
.tb-modul[data-design] .tb-zwei button.tb-jahr-zelle.tb-heat-1{--tb7-j:var(--tbd-gefahr);--tb7-j-fl:color-mix(in oklab,var(--tbd-gefahr-fl) 45%,var(--tbd-card))}
.tb-modul[data-design] .tb-zwei button.tb-jahr-zelle>span:nth-of-type(1){padding:0 var(--tbd-s2);border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info);font-size:var(--tbd-t-xs);font-weight:600}
.tb-modul[data-design] .tb-zwei button.tb-jahr-zelle>span:last-child{color:var(--tb7-j);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-zwei button.tb-jahr-zelle.tb-heat-0>span:last-child{color:var(--tbd-muted)}
.tb-modul[data-design] .tb-zwei button.tb-jahr-zelle[aria-current]{border-color:var(--tbd-or);box-shadow:inset 0 3px 0 var(--tbd-or),inset 0 0 0 1px var(--tbd-or)}
.tb-modul[data-design] .tb-zwei .tb-jahr .tb-legende-punkt.tb-heat-0{background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-zwei .tb-jahr .tb-legende-punkt.tb-heat-1{background:var(--tbd-gefahr-fl);box-shadow:inset 0 0 0 1px var(--tbd-gefahr)}
.tb-modul[data-design] .tb-zwei .tb-jahr .tb-legende-punkt.tb-heat-2{background:var(--tbd-warn-fl);box-shadow:inset 0 0 0 1px var(--tbd-warn)}
.tb-modul[data-design] .tb-zwei .tb-jahr .tb-legende-punkt.tb-heat-3{background:color-mix(in oklab,var(--tbd-ok-fl) 60%,var(--tbd-card));box-shadow:inset 0 0 0 1px var(--tbd-ok)}
.tb-modul[data-design] .tb-zwei .tb-jahr .tb-legende-punkt.tb-heat-4{background:var(--tbd-ok-fl);box-shadow:inset 0 0 0 1px var(--tbd-ok)}
/* G4b · les douze mois sur une grille pleine, sans orphelins : 6 × 2 au bureau, 4 × 3 en tablette, 2 × 6 au téléphone */
.tb-modul[data-design] .tb-zwei .tb-jahr-monat{grid-template-columns:repeat(4,minmax(0,1fr))}
@media(min-width:1025px){.tb-modul[data-design] .tb-zwei .tb-jahr-monat{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media(max-width:640px){.tb-modul[data-design] .tb-zwei .tb-jahr-monat{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* G7 · Team › Ziele : le libellé du trimestre ne s'étire plus (flex 1 1 160px d'une règle antérieure) — ‹ Q4 2026 › Heute
   tiennent ensemble à gauche, sur une ligne, flèches collées au libellé */
.tb-modul[data-design] .tb-zt>nav.tb-navi{flex-wrap:nowrap;gap:var(--tbd-s1)}
.tb-modul[data-design] .tb-zt>nav.tb-navi>strong{flex:0 0 auto;min-width:0}
.tb-modul[data-design] .tb-zt>nav.tb-navi>.tb-navi-heute{margin-inline-start:var(--tbd-s2)}
/* G5 · Kalender au téléphone étroit (≤ 400) : les cases du mois par personne passent à ≥ 44 px de large (padding latéral de
   la carte réduit, gouttières de 1 px ; l'en-tête garde son retrait) */
@media(max-width:400px){
  .tb-modul[data-design] .tb-tk-person{padding-inline:var(--tbd-s1)}
  .tb-modul[data-design] .tb-tk-person>:not(.tb-tk-mini){padding-inline:var(--tbd-s2)}
  .tb-modul[data-design] .tb-tk-mini{gap:1px}
}
/* G6 · colonne de contexte : « Mein Zielgespräch » à 20 de « Meine Ziele » comme les autres cartes (il gardait les 40 d'une
   section : un vide anormal) */
.tb-modul[data-design] .tb-zwei>.tb-zwei-unten>.tb-zg{margin-top:0}
/* G8 · plus aucune carte en pointillés : filet plein doux ; l'attente de Lesen (« Wessen Bericht lesen? ») à la hauteur de son
   contenu, en haut de la liste, et non plus une carte de 22rem */
.tb-modul[data-design] .tb-lz-leer{align-self:stretch;flex:0 0 auto;width:100%;min-height:0;padding:var(--tbd-s6) var(--tbd-pad);border:1px solid var(--tbd-line-weich);background:var(--tbd-card)}
.tb-modul[data-design] .tb-tk-leer{padding:var(--tbd-s2) 0;border:0;border-top:1px solid var(--tbd-line-weich);border-radius:0;text-align:left}
.tb-modul[data-design] .tb-funktion--weitergabe{border-style:solid;border-inline-start-style:solid}
.tb-modul[data-design] .tb-funktion--weitergabe>.tb-funktion-kopf>.tb-weitergabe-marke{border-style:solid;border-color:var(--tbd-line-weich)}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--leer{border-style:solid;border-color:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-heute-person--offen{border-style:solid}
/* ====== fin M3 · train7 ====== */
/* ====== M3 · train8 (clé design seule) : la revue complète des écrans, 390 · 1024 · 1440 · 1920 ====== */
/* H1 · Mein › Tag en une colonne (téléphone, tablette, et 1024–1159 avec le menu) : le jour d'abord (date, statut, saisie),
   puis « Seit deinem letzten Bericht », puis le contexte (Vertretung, Übergabe), puis la carte du soir, la semaine, les Ziele
   et le pied. En deux colonnes, ces trois cases portent leur grid-area : l'ordre n'y change rien (aucune requête : chaque
   mise en une colonne, zoom compris, en profite). L'ordre de lecture et de tabulation reste celui du DOM. */
.tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-arbeit{order:-3}
.tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-seit{order:-2}
.tb-modul[data-design] .tb-zwei[data-tag="ja"]>.tb-zwei-oben{order:-1}
/* H2 · Lesen › Tag : « Rückmeldungen », « Erledigt ohne Antwort », « Zurücknehmen » au bord gauche du texte lu, et non
   centrés au milieu de la carte (align-items:center d'une règle de Mein ; au téléphone, boutons étirés à toute la largeur) */
.tb-modul[data-design] .tb-lz-bericht .tb-thema>section.tb-dialog{align-items:stretch}
.tb-modul[data-design] .tb-lz-bericht section.tb-dialog :is(.tb-dialog-kopf,.tb-dialog-aktionen){justify-content:flex-start}
.tb-modul[data-design] .tb-lz-bericht section.tb-dialog :is(.tb-dialog-kopf,.tb-dialog-aktionen)>.tb-knopf{flex:0 0 auto}
/* H3 · Lesen › Monat et Jahr : la passe couleur de Mein (train7 G3 et G4), sur le rapport lu */
.tb-modul[data-design] .tb-lz button.tb-monat-tag.tb-monat-tag--erfasst{background:color-mix(in oklab,var(--tbd-ok-fl) 55%,var(--tbd-card));box-shadow:inset 0 3px 0 var(--tbd-ok)}
.tb-modul[data-design] .tb-lz button.tb-monat-tag.tb-monat-tag--erfasst>span[aria-hidden]{color:var(--tbd-ok)}
.tb-modul[data-design] .tb-lz button.tb-monat-tag.tb-monat-tag--offen{background:color-mix(in oklab,var(--tbd-warn-fl) 60%,var(--tbd-card))}
.tb-modul[data-design] .tb-lz button.tb-monat-tag.tb-monat-tag--offen>span[aria-hidden]{color:var(--tbd-warn)}
.tb-modul[data-design] .tb-lz button.tb-monat-tag.tb-monat-tag--we{background:color-mix(in oklab,var(--tbd-bg) 45%,var(--tbd-card));color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz button.tb-monat-tag.tb-monat-tag--heute{box-shadow:inset 0 3px 0 var(--tbd-or),inset 0 0 0 1px var(--tbd-or)}
.tb-modul[data-design] .tb-lz button.tb-monat-tag>small{justify-self:start;align-self:start;padding:0 var(--tbd-s2);border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info);font-weight:600;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-lz .tb-monat .tb-knopf>.tb-kw-fortschritt{color:var(--tbd-ok);font-weight:600}
.tb-modul[data-design] .tb-lz .tb-monat .tb-knopf>.tb-kw-stunden{padding:0 var(--tbd-s2);border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info)}
.tb-modul[data-design] .tb-lz .tb-legende-punkt.tb-monat-tag--erfasst{color:var(--tbd-ok)}
.tb-modul[data-design] .tb-lz .tb-legende-punkt.tb-monat-tag--offen{color:var(--tbd-warn)}
.tb-modul[data-design] .tb-lz .tb-legende-punkt.tb-monat-tag--heute{color:var(--tbd-or-tief)}
.tb-modul[data-design] .tb-lz button.tb-jahr-zelle{--tb7-j:var(--tbd-neutral);--tb7-j-fl:var(--tbd-line-weich);gap:var(--tbd-s1);border:1px solid var(--tbd-line-weich);background:color-mix(in oklab,var(--tb7-j-fl) 55%,var(--tbd-card));color:var(--tbd-ink);box-shadow:inset 0 3px 0 var(--tb7-j)}
.tb-modul[data-design] .tb-lz button.tb-jahr-zelle.tb-heat-4{--tb7-j:var(--tbd-ok);--tb7-j-fl:var(--tbd-ok-fl)}
.tb-modul[data-design] .tb-lz button.tb-jahr-zelle.tb-heat-3{--tb7-j:var(--tbd-ok);--tb7-j-fl:color-mix(in oklab,var(--tbd-ok-fl) 60%,var(--tbd-card))}
.tb-modul[data-design] .tb-lz button.tb-jahr-zelle.tb-heat-2{--tb7-j:var(--tbd-warn);--tb7-j-fl:var(--tbd-warn-fl)}
.tb-modul[data-design] .tb-lz button.tb-jahr-zelle.tb-heat-1{--tb7-j:var(--tbd-gefahr);--tb7-j-fl:color-mix(in oklab,var(--tbd-gefahr-fl) 45%,var(--tbd-card))}
.tb-modul[data-design] .tb-lz button.tb-jahr-zelle>span:nth-of-type(1){padding:0 var(--tbd-s2);border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info);font-size:var(--tbd-t-xs);font-weight:600}
.tb-modul[data-design] .tb-lz button.tb-jahr-zelle>span:last-child{color:var(--tb7-j);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-lz button.tb-jahr-zelle.tb-heat-0>span:last-child{color:var(--tbd-muted)}
.tb-modul[data-design] .tb-lz button.tb-jahr-zelle[aria-current]{border-color:var(--tbd-or);box-shadow:inset 0 3px 0 var(--tbd-or),inset 0 0 0 1px var(--tbd-or)}
.tb-modul[data-design] .tb-lz .tb-jahr .tb-legende-punkt.tb-heat-0{background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-lz .tb-jahr .tb-legende-punkt.tb-heat-1{background:var(--tbd-gefahr-fl);box-shadow:inset 0 0 0 1px var(--tbd-gefahr)}
.tb-modul[data-design] .tb-lz .tb-jahr .tb-legende-punkt.tb-heat-2{background:var(--tbd-warn-fl);box-shadow:inset 0 0 0 1px var(--tbd-warn)}
.tb-modul[data-design] .tb-lz .tb-jahr .tb-legende-punkt.tb-heat-3{background:color-mix(in oklab,var(--tbd-ok-fl) 60%,var(--tbd-card));box-shadow:inset 0 0 0 1px var(--tbd-ok)}
.tb-modul[data-design] .tb-lz .tb-jahr .tb-legende-punkt.tb-heat-4{background:var(--tbd-ok-fl);box-shadow:inset 0 0 0 1px var(--tbd-ok)}
/* H4 · Team › Ziele : « Zielgespräche » à 40 des Ziele (la marge de section s'ajoutait au gap du panneau : 80), et en carte
   comme les autres sections de l'onglet */
.tb-modul[data-design] [role=tabpanel]>[data-anker="tagesbericht.zielgespraeche-team"]{margin-top:0;padding:var(--tbd-pad);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
/* H5 · Cockpit › Heute : quand une colonne est vide (« Noch niemand. »), elle tient en une ligne au-dessus et l'autre prend
   toute la largeur (les personnes en 4 colonnes au bureau) : plus de demi-carte vide */
.tb-modul[data-design] .tb-heute-spalten:has(>.tb-heute-gruppe>.tb-heute-leer){grid-template-columns:minmax(0,1fr)}
.tb-modul[data-design] .tb-heute-spalten>.tb-heute-gruppe:has(>.tb-heute-leer){flex-direction:row;flex-wrap:wrap;align-items:baseline;gap:var(--tbd-s1) var(--tbd-s3)}
.tb-modul[data-design] .tb-heute-spalten>.tb-heute-gruppe>.tb-heute-leer{margin:0;color:var(--tbd-muted)}
/* H6 · Cockpit › Offene Punkte : lignes resserrées (16 au lieu de 24 de part et d'autre) ; au téléphone, « Ausblenden » reste
   sur la ligne du titre (les pastilles passent à la ligne dans la colonne du titre) */
.tb-modul[data-design] .tb-cp-punkte-liste>li.tb-cp-punkt{padding-block:var(--tbd-s4)}
.tb-modul[data-design] .tb-cp-punkte-kopf{flex-wrap:nowrap}
@media(max-width:640px){.tb-modul[data-design] .tb-cp-punkte-kopf{align-items:flex-start}}
.tb-modul[data-design] .tb-cp-punkte-kopf>.tb-cp-punkte-titel{flex:1 1 0;min-width:0;flex-wrap:wrap}
.tb-modul[data-design] .tb-cp-punkte-kopf>.tb-knopf{flex:0 0 auto}
/* H7 · Cockpit › Ungedeckte Funktionen et Wochenvorrat : les chiffres remplissent la rangée (plus de moitié vide), le bouton
   monte sur la ligne du titre (plus de bouton isolé sous la carte), les chiffres en couleur : ungedeckt 0 en ok, > 0 en
   gefahr (classe d’alarme posée par le composant, lue par [class$=-alarm] : la §20 garde ses classes) ; le vorrat en info, non mesuré en muted */
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion:is([data-anker="tagesbericht.ungedeckt.kachel"],[data-anker="tagesbericht.signale.kachel"]) .tb-kachel-reihe{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
@media(min-width:641px){
  .tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion:is([data-anker="tagesbericht.ungedeckt.kachel"],[data-anker="tagesbericht.signale.kachel"]){display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--tbd-s4)}
  .tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion:is([data-anker="tagesbericht.ungedeckt.kachel"],[data-anker="tagesbericht.signale.kachel"])>*{grid-column:1/-1}
  .tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion:is([data-anker="tagesbericht.ungedeckt.kachel"],[data-anker="tagesbericht.signale.kachel"])>.tb-funktion-kopf{grid-column:1;grid-row:1;align-self:center}
  .tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion:is([data-anker="tagesbericht.ungedeckt.kachel"],[data-anker="tagesbericht.signale.kachel"])>.tb-werkzeug{grid-column:2;grid-row:1;align-self:center;margin:0}
}
@media(max-width:640px){.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion:is([data-anker="tagesbericht.ungedeckt.kachel"],[data-anker="tagesbericht.signale.kachel"]) .tb-kachel-reihe>.tb-kachel+.tb-kachel::before{display:none}}
.tb-modul[data-design] [data-anker="tagesbericht.ungedeckt.kachel"] .tb-kachel:not([class$="-alarm"])>.tb-kachel-wert{color:var(--tbd-ok)}
.tb-modul[data-design] [data-anker="tagesbericht.ungedeckt.kachel"] .tb-kachel[class$="-alarm"]>.tb-kachel-wert{color:var(--tbd-gefahr)}
.tb-modul[data-design] [data-anker="tagesbericht.signale.kachel"] .tb-kachel[data-gemessen=ja]>.tb-kachel-wert{color:var(--tbd-info)}
.tb-modul[data-design] [data-anker="tagesbericht.signale.kachel"] .tb-kachel[data-gemessen=nein]>.tb-kachel-wert{color:var(--tbd-muted)}
/* H8 · Vertretung : les trois chiffres teintés (ungedeckt ok ou gefahr, Vertretung info, ohne Ende nacht) avec un liseré
   supérieur de la même teinte ; au téléphone, trois colonnes compactes au lieu de trois rangées hautes */
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel{--tb8-k:var(--tbd-ok);box-shadow:inset 0 2px 0 var(--tb8-k)}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel[class$="-alarm"]{--tb8-k:var(--tbd-gefahr)}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel:nth-child(2){--tb8-k:var(--tbd-info)}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel:nth-child(3){--tb8-k:var(--tbd-nacht)}
.tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel>.tb-kachel-wert{color:var(--tb8-k)}
@media(max-width:640px){
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe{grid-template-columns:repeat(3,minmax(0,1fr))}
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel{padding:var(--tbd-s3) var(--tbd-s2)}
  .tb-modul[data-design] [data-anker="tagesbericht.vertretungsplan"]>.tb-kachel-reihe>.tb-kachel:not(:last-child){border-bottom:0;border-right:1px solid var(--tbd-line-weich)}
}
/* H9 · Stamm › Zuordnungen (≥ 1280) : chaque ligne sur une grille fixe — le nom au-dessus de sa ligne de texte à gauche,
   « endet ab » et « Beenden ab Datum », puis « Rang » et « Rang setzen » dans des colonnes de même largeur d'une ligne à
   l'autre : les champs tombent sur les mêmes verticales, qu'une ligne ait un Rang ou non (avant : en drapeau, décalés) */
@media(min-width:1280px){
  .tb-modul[data-design] li.tb-stamm-zeile[data-zuordnung]{display:grid;grid-template-columns:minmax(0,1fr) calc(var(--tbd-s6) * 5) calc(var(--tbd-s6) * 5) calc(var(--tbd-s4) * 7) calc(var(--tbd-s4) * 7);grid-template-rows:auto auto;column-gap:var(--tbd-s4);row-gap:var(--tbd-s1);align-items:center;padding-block:var(--tbd-s3)}
  .tb-modul[data-design] li.tb-stamm-zeile[data-zuordnung]>.tb-person-name{grid-column:1;grid-row:1;align-self:end}
  .tb-modul[data-design] li.tb-stamm-zeile[data-zuordnung]>label.tb-feld:not(.tb-stamm-rang){grid-column:2;grid-row:1/3}
  .tb-modul[data-design] li.tb-stamm-zeile[data-zuordnung]>button[data-aktion^=zbeenden]{grid-column:3;grid-row:1/3;align-self:end;justify-self:start}
  .tb-modul[data-design] li.tb-stamm-zeile[data-zuordnung]>label.tb-stamm-rang{grid-column:4;grid-row:1/3}
  .tb-modul[data-design] li.tb-stamm-zeile[data-zuordnung]>button[data-aktion^=zrang]{grid-column:5;grid-row:1/3;align-self:end;justify-self:start}
  .tb-modul[data-design] li.tb-stamm-zeile[data-zuordnung]>label.tb-feld{width:100%;min-width:0}
  /* la ligne de texte (un nœud texte, sans élément) se place seule : la 1re rangée est tenue à droite par une case vide, le
     texte tombe donc sous le nom, en colonne 1 */
  .tb-modul[data-design] li.tb-stamm-zeile[data-zuordnung]::after{content:"";grid-column:2/-1;grid-row:1}
}
/* H10 · Team › Stand : le titre en titre de section (20 / 600, pastille d'icône teintée ok), la phrase en muted à côté ;
   au téléphone, les trois périodes en contrôle de trois colonnes égales (« Letzte 30 Tage » ne tombe plus seul dessous) */
.tb-modul[data-design] [data-anker="tagesbericht.stand.titel"]{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s1) var(--tbd-s3);margin:0}
.tb-modul[data-design] [data-anker="tagesbericht.stand.titel"]>strong{display:inline-flex;align-items:center;gap:var(--tbd-s3);font-size:var(--fs-xl);font-weight:600;letter-spacing:-.01em;color:var(--tbd-ink)}
.tb-modul[data-design] [data-anker="tagesbericht.stand.titel"]>strong::before{content:"✓";display:inline-grid;place-items:center;flex:0 0 auto;width:var(--tbd-s6);height:var(--tbd-s6);border-radius:var(--tbd-r-s);background:var(--tbd-ok-fl);color:var(--tbd-ok);font-size:var(--tbd-t-sm);font-weight:700}
.tb-modul[data-design] [data-anker="tagesbericht.stand.titel"]>.tb-leitsatz{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
@media(max-width:640px){
  .tb-modul[data-design] .tb-stand-filter[role=group]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
  .tb-modul[data-design] .tb-stand-filter[role=group]>.tb-knopf{min-width:0;padding-inline:var(--tbd-s2);white-space:normal;text-align:center;justify-content:center}
}
/* H11 · la semaine (Mein › KW) entre 901 et 1279 (≈ 660 px de contenu avec le menu) : sept colonnes égales qui tiennent sans
   défilement (la grille débordait de 9 px, le samedi et le dimanche coupés), date en 18, pastille d'état resserrée */
@media(min-width:901px){@media(max-width:1279.98px){
  .tb-modul[data-design] .tb-kw>[role=toolbar]{grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--tbd-s2);overflow-x:visible}
  .tb-modul[data-design] button.tb-kw-tag{min-width:0;padding:var(--tbd-s3) var(--tbd-s1)}
  .tb-modul[data-design] button.tb-kw-tag>span:nth-of-type(1){font-size:var(--tbd-t-lg)}
  .tb-modul[data-design] button.tb-kw-tag>span:nth-of-type(3):not(.tb-kw-stunden){max-width:100%;box-sizing:border-box;padding-inline:var(--tbd-s1)}
  .tb-modul[data-design] button.tb-kw-tag>.tb-kw-stunden{max-width:100%;box-sizing:border-box;white-space:nowrap}
}}
/* H12 · la semaine dans une colonne étroite (téléphone et tablette ≤ 900 ; Lesen › KW à côté de la liste des personnes
   jusqu'à 1279) : sept lignes fines (jour · date · état · heures · marque) au lieu de cartes de 60 px où la date et l'état
   sont coupés, ou d'une grille 2 × 4 avec un dimanche orphelin. Posée APRÈS H11 : à spécificité égale ou plus forte, elle
   l'emporte dans Lesen. */
@media(max-width:900px){
  .tb-modul[data-design] .tb-kw>[role=toolbar]{grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2);overflow-x:visible}
  .tb-modul[data-design] .tb-kw button.tb-kw-tag{grid-template-columns:calc(var(--tbd-s5) + var(--tbd-s4)) auto minmax(0,1fr) auto var(--tbd-s4);grid-template-areas:"tag datum status std mark";grid-template-rows:auto;align-items:center;min-height:var(--tap);min-width:0;padding:var(--tbd-s2) var(--tbd-s4);column-gap:var(--tbd-s3)}
  .tb-modul[data-design] .tb-kw button.tb-kw-tag>span:nth-of-type(1){font-size:var(--tbd-t-md)}
  .tb-modul[data-design] .tb-kw button.tb-kw-tag>span:nth-of-type(3):not(.tb-kw-stunden){justify-self:start;max-width:100%;box-sizing:border-box}
  .tb-modul[data-design] .tb-kw button.tb-kw-tag>.tb-kw-stunden{align-self:center;white-space:nowrap}
  .tb-modul[data-design] .tb-kw button.tb-kw-tag>span:nth-of-type(2){justify-self:end}
}
@media(min-width:901px){@media(max-width:1279.98px){
  .tb-modul[data-design] .tb-lz .tb-kw>[role=toolbar]{grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2);overflow-x:visible}
  .tb-modul[data-design] .tb-lz .tb-kw button.tb-kw-tag{grid-template-columns:calc(var(--tbd-s5) + var(--tbd-s4)) auto minmax(0,1fr) auto var(--tbd-s4);grid-template-areas:"tag datum status std mark";grid-template-rows:auto;align-items:center;min-height:var(--tap);min-width:0;padding:var(--tbd-s2) var(--tbd-s4);column-gap:var(--tbd-s3)}
  .tb-modul[data-design] .tb-lz .tb-kw button.tb-kw-tag>span:nth-of-type(1){font-size:var(--tbd-t-md)}
  .tb-modul[data-design] .tb-lz .tb-kw button.tb-kw-tag>span:nth-of-type(3):not(.tb-kw-stunden){justify-self:start}
  .tb-modul[data-design] .tb-lz .tb-kw button.tb-kw-tag>span:nth-of-type(2){justify-self:end}
}}
/* H13 · Team › Aufträge (≥ 1280) : le formulaire occupe la carte (il tenait dans 425 px, la moitié droite vide) — Funktion
   et Titel sur une ligne (4 + 8), la Beschreibung pleine largeur, Frist (Tag, Uhrzeit) à gauche et « Auftrag senden » à
   droite sur la même ligne (visé par son data-anker : ses classes restent à leur section) */
@media(min-width:1280px){
  .tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type{max-width:none;align-items:end}
  .tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type>label.tb-feld:nth-child(1){grid-column:1/span 4}
  .tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type>label.tb-feld:nth-child(2){grid-column:5/span 8}
  .tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type>label.tb-feld:nth-child(3){grid-column:1/-1}
  .tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type>div:nth-of-type(1){grid-column:1/span 6}
  .tb-modul[data-design] [data-anker="tagesbericht.team.auftraege"]>div:first-of-type>div:nth-of-type(2){grid-column:7/span 6;justify-content:flex-end}
}
/* H14 · Stamm › Einstellungen (≥ 1280) : « Übernehmen » sur la ligne de « von » et « bis » (il tombait seul sous un filet,
   une rangée de 70 px pour un bouton) */
@media(min-width:1280px){
  .tb-modul[data-design] .tb-modul.tb-stamm .tb-stamm-form>.tb-werkzeug:has(>[data-aktion=einstellung]){grid-column:3/-1;grid-row:2;align-self:end;padding-top:0;border-top:0}
}
/* ====== fin M3 · train8 ====== */
/* ====== M3 · train9 (clé design seule, CSS seul) : les derniers détails ====== */
/* I1 · Lernen : aucune carte seule sur sa ligne dans un groupe. Sur deux colonnes (641–1279), la dernière carte d'un groupe
   impair prend toute la ligne ; sur trois (≥ 1280), c'est la dernière carte d'un groupe de 3n+1. */
@media(min-width:641px){
  .tb-modul[data-design] .tb-lernen-liste>:last-child:nth-child(odd){grid-column:1/-1}
}
@media(min-width:1280px){
  .tb-modul[data-design] .tb-lernen-liste>:last-child:nth-child(odd){grid-column:auto}
  .tb-modul[data-design] .tb-lernen-liste>:last-child:nth-child(3n+1){grid-column:1/-1}
}
/* I2 · Mein › Tag au téléphone, « Rückmeldungen zum Tag » : « Annehmen » et « Ablehnen » en boutons compacts côte à côte
   (44 de haut), et non plus étirés sur la ligne (règle de Mein §D) */
@media(max-width:640px){
  .tb-modul[data-design] .tb-dialog--tag .tb-dialog-wg .tb-dialog-aktionen>:is(.tb-knopf,.tb-knopf-prim){flex:0 0 auto;min-height:var(--tap)}
}
/* I3 · Lesen sans « Nur lesen » : la barre Schrift / Größe ne fait plus une rangée seule. Dès 641, elle partage la rangée de
   grille du rapport et se pose à droite sur sa première ligne : la ligne du nom au bureau (≥ 901), la ligne de
   « Andere Person » de 641 à 900, ou celle de « Weiter » quand le Bericht du jour la montre. Cette ligne lui réserve sa
   place ; la barre a une largeur fixe (une valeur longue passe à la ligne dans son bouton, sans ellipse) ; peinte après le
   rapport (order et position relative, sans plan forcé), elle reste au-dessus et cliquable. Au téléphone la rangée reste
   (la place manque), mais 8 px seulement la séparent du rapport. */
@media(min-width:641px){
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child:has(+.tb-lz[data-gewaehlt]){grid-row:1;order:1;align-self:start;position:relative;flex-wrap:nowrap;width:calc(var(--tap) * 7);max-width:100%;box-sizing:border-box}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child:has(+.tb-lz[data-gewaehlt]) .jw-wert{min-width:0;white-space:normal;overflow-wrap:break-word;text-align:start}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt]{grid-row:1}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt] .tb-lz-zurueck{align-items:center;min-height:var(--tap);padding-inline-end:calc(var(--tap) * 7 + var(--tbd-s4))}
}
/* 901–1279 : le rapport est étroit (≈ 440) — un espaceur réserve la place de la barre sur la SEULE ligne du nom, la méta
   passe dessous sur toute la largeur */
@media(min-width:901px){
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt]:not(:has(.tb-heute-weiter,.tb-heute-ende))>.tb-lz-bericht>.tb-modul>.tb-kopf{align-items:center;row-gap:var(--tbd-s1)}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt]:not(:has(.tb-heute-weiter,.tb-heute-ende))>.tb-lz-bericht>.tb-modul>.tb-kopf>.tb-kopf-titel{order:0;flex:1 1 0;min-width:0}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt]:not(:has(.tb-heute-weiter,.tb-heute-ende))>.tb-lz-bericht>.tb-modul>.tb-kopf::after{content:"";order:1;flex:0 0 calc(var(--tap) * 7);height:var(--tap)}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt]:not(:has(.tb-heute-weiter,.tb-heute-ende))>.tb-lz-bericht>.tb-modul>.tb-kopf>.tb-kopf-unter{order:2;flex:1 0 100%}
}
/* ≥ 1280 : la place suffit — le nom et sa méta sur une ligne, la barre à droite (l'en-tête lui réserve sa largeur) */
@media(min-width:1280px){
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt]:not(:has(.tb-heute-weiter,.tb-heute-ende))>.tb-lz-bericht>.tb-modul>.tb-kopf{min-height:var(--tap);padding-inline-end:calc(var(--tap) * 7 + var(--tbd-s4))}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt]:not(:has(.tb-heute-weiter,.tb-heute-ende))>.tb-lz-bericht>.tb-modul>.tb-kopf>.tb-kopf-titel{flex:0 1 auto}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt]:not(:has(.tb-heute-weiter,.tb-heute-ende))>.tb-lz-bericht>.tb-modul>.tb-kopf::after{content:none}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl:first-child+.tb-lz[data-gewaehlt]:not(:has(.tb-heute-weiter,.tb-heute-ende))>.tb-lz-bericht>.tb-modul>.tb-kopf>.tb-kopf-unter{flex:0 0 auto;max-width:100%}
}
@media(max-width:640px){
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]:has(>.tb-schriftwahl:first-child){row-gap:var(--tbd-s2)}
}
/* ====== fin M3 · train9 ====== */
/* ====== M3 · train10 (clé design seule ; JSX sous la clé) : Jahr resserré, « Aa » au téléphone, Verteilung en texte ====== */
/* T1 · Kalender › Jahr sous 1025 px : douze mini-cartes de mois (2 colonnes au téléphone, 4 de 641 à 1024) au lieu des
   365 jours de chaque personne ; un tap ouvre le mois. La légende des jours se tait (elle ne parle pas aux mois). */
.tb-modul[data-design] .tb-tk-jahr{display:none}
@media(max-width:1024px){
  .tb-modul[data-design] .tb-tk-jahr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
  .tb-modul[data-design] .tb-tk-jahr~.tb-tk-legende{display:none}
}
@media(max-width:640px){
  .tb-modul[data-design] .tb-tk-jahr{grid-template-columns:repeat(2,minmax(0,1fr))}
}
.tb-modul[data-design] .tb-tk-jahr>li{display:flex;min-width:0;margin:0;padding:0}
.tb-modul[data-design] .tb-tk-jahr .tb-tk-monat{display:flex;flex-direction:column;align-items:stretch;gap:var(--tbd-s2);width:100%;min-width:0;min-height:var(--tap);margin:0;padding:var(--tbd-s3) var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-card);box-shadow:var(--tbd-schatten);color:var(--tbd-ink);font-family:var(--jf);font-size:var(--fs-sm);text-align:left;cursor:pointer}
.tb-modul[data-design] .tb-tk-jahr .tb-tk-monat:hover{border-color:var(--tbd-line)}
.tb-modul[data-design] .tb-tk-jahr .tb-tk-monat:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:1px}
.tb-modul[data-design] .tb-tk-jahr .tb-tk-monat[data-heute]{box-shadow:inset 0 2px 0 var(--tbd-or-tief),var(--tbd-schatten)}
.tb-modul[data-design] .tb-tk-monat-kopf{display:flex;align-items:baseline;justify-content:space-between;gap:var(--tbd-s2);min-width:0}
.tb-modul[data-design] .tb-tk-monat-name{min-width:0;font-size:var(--fs-sm);font-weight:600;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-tk-monat-quote{font-size:var(--fs-md);font-weight:600;font-variant-numeric:tabular-nums;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-tk-monat[data-stufe=ok] .tb-tk-monat-quote{color:var(--tbd-ok)}
.tb-modul[data-design] .tb-tk-monat[data-stufe=warn] .tb-tk-monat-quote{color:var(--tbd-warn)}
.tb-modul[data-design] .tb-tk-monat[data-stufe=gefahr] .tb-tk-monat-quote{color:var(--tbd-gefahr)}
.tb-modul[data-design] .tb-tk-monat-jauge{display:block;height:var(--tbd-s1);overflow:hidden;border-radius:999px;background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-tk-monat-jauge>span{display:block;width:0;height:100%;border-radius:999px;background:var(--tbd-line)}
${Array.from({ length: 20 }, (_, i) => ".tb-modul[data-design] .tb-tk-monat-jauge>span[data-fuell=\"" + (i + 1) * 5 + "\"]{width:" + (i + 1) * 5 + "%}").join("\n")}
.tb-modul[data-design] .tb-tk-monat[data-stufe=ok] .tb-tk-monat-jauge>span{background:var(--tbd-ok)}
.tb-modul[data-design] .tb-tk-monat[data-stufe=warn] .tb-tk-monat-jauge>span{background:var(--tbd-warn)}
.tb-modul[data-design] .tb-tk-monat[data-stufe=gefahr] .tb-tk-monat-jauge>span{background:color-mix(in oklab,var(--tbd-gefahr) 70%,var(--tbd-card))}
.tb-modul[data-design] .tb-tk-monat-zahlen{font-size:var(--fs-xs);font-variant-numeric:tabular-nums;color:var(--tbd-muted)}
/* T2 · Lesen au téléphone : la barre Schrift / Größe du panneau se tait ; « Aa » se pose sur la ligne de « ‹ Andere
   Person » (à droite) et ouvre la même paire juste dessous, sur la largeur du rapport. */
@media(max-width:640px){
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]>.tb-schriftwahl{display:none}
  .tb-modul[data-design] [role=tabpanel][data-panel=lesen]:has(>.tb-schriftwahl:first-child){row-gap:var(--tbd-s3)}
  .tb-modul[data-design] .tb-lz-zurueck:has(>.tb-lz-aa){flex-wrap:wrap;align-items:center}
  .tb-modul[data-design] .tb-lz-zurueck:has(>.tb-lz-aa)>.tb-knopf:not(.tb-lz-aa){flex:0 1 auto;width:auto;justify-content:flex-start}
  .tb-modul[data-design] .tb-lz-zurueck>.tb-lz-aa{flex:0 0 auto;min-width:var(--tap);min-height:var(--tap);margin-inline-start:auto;font-family:var(--jf);font-size:var(--fs-md);font-weight:600}
  .tb-modul[data-design] .tb-lz-zurueck>.tb-lz-aa[aria-expanded=true]{border-color:var(--tbd-line);background:var(--tbd-line-weich)}
  .tb-modul[data-design] .tb-lz-zurueck>.tb-lz-aa-feld{flex:1 0 100%;min-width:0}
  .tb-modul[data-design] .tb-lz-aa-feld>.tb-schriftwahl{justify-content:flex-start}
}
/* T3 · Status-Spiegel, colonne « Verteilung » : la part dominante en texte (« 78 % Büro »), sans mini-barre ; le reste de
   la répartition pour le lecteur d'écran seulement ; aucun statut : un tiret muted. */
.tb-modul[data-design] .tb-cp-sp-anteil{display:inline-block;max-width:100%;font-size:var(--fs-sm);font-variant-numeric:tabular-nums;line-height:1.3;color:var(--tbd-body);overflow-wrap:break-word}
.tb-modul[data-design] .tb-cp-sp-anteil[data-leer]{color:var(--tbd-muted)}
.tb-modul[data-design] .tb-cp-sp-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
/* ====== fin M3 · train10 ====== */
/* ====== M3 · train11 (demande de la propriétaire, 27.11.2026) ======
   A1 · Mein › Tag, un jour Urlaub, Krank, Schulung ou Feiertag : les zones de saisie se replient ; une ligne claire à la
   couleur du statut (tb-status-* pose --tb-st, --tb-st-fl, --tb-st-rand) et un lien discret qui les rouvre.
   A2 · « Diese Woche » : la pastille du vrai statut à côté de la date ; « frei » reste muted. */
.tb-modul[data-design] .tb-tag>.tb-ruhe{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s1) var(--tbd-s3);margin:0;padding:var(--tbd-s3) var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tb-st-rand);border-radius:var(--tbd-r);background:var(--tb-st-fl);color:var(--tbd-ink);font-family:var(--jf)}
.tb-modul[data-design] .tb-ruhe-text{flex:1 1 auto;min-width:0;margin:0;font-size:var(--fs-md);font-weight:650;line-height:1.4;color:var(--tb-st);overflow-wrap:break-word}
.tb-modul[data-design] .tb-ruhe-hinweis{flex:1 0 100%;order:3;margin:0;font-size:var(--fs-xs);line-height:1.4;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-tag>.tb-ruhe>button.tb-ruhe-auf{flex:0 0 auto;min-height:var(--tap);margin:0;padding:0 var(--tbd-s2);border:0;border-radius:var(--tbd-r-s);background:transparent;box-shadow:none;color:var(--tbd-body);font-family:var(--jf);font-size:var(--fs-sm);font-weight:500;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.tb-modul[data-design] .tb-tag>.tb-ruhe>button.tb-ruhe-auf:hover{color:var(--tbd-ink);background:transparent}
.tb-modul[data-design] .tb-tag>.tb-ruhe[data-offen]{padding-block:var(--tbd-s2)}
.tb-modul[data-design] .tb-tag>.tb-ruhe[data-offen]>.tb-ruhe-text{font-size:var(--fs-sm);font-weight:600}
.tb-modul[data-design] .tb-miniwoche-datum{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s1) var(--tbd-s2);min-width:0}
.tb-modul[data-design] .tb-miniwoche-tagname{white-space:nowrap}
.tb-modul[data-design] .tb-miniwoche-datum>.tb-miniwoche-status{padding:0 var(--tbd-s2);font-size:var(--fs-xs);font-weight:650;line-height:1.5;white-space:nowrap}
.tb-modul[data-design] button.tb-miniwoche-tag[data-zustand=frei]>.tb-miniwoche-zustand{color:var(--tbd-muted)}
/* ====== fin M3 · train11 ====== */
/* ====== M3 · hotfix Wochenvorrat (27.11, capture de la propriétaire : 15 fonctions sur une seule rangée, libellés coupés
   lettre à lettre). Le Wochenvorrat ne force plus une rangée unique : une grille à cases de largeur lisible (≥ 9rem, 2 colonnes au téléphone), qui passe
   à la ligne ; les filets verticaux de séparation laissent place à un filet fin sous chaque case. Ungedeckte Funktionen (2 cases)
   garde sa rangée. Clé design seule. ====== */
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion[data-anker="tagesbericht.signale.kachel"] .tb-kachel-reihe{grid-auto-flow:row;grid-auto-columns:auto;grid-template-columns:repeat(auto-fill,minmax(min(100%,calc(var(--tbd-s6) * 4.5)),1fr));column-gap:var(--tbd-s4);row-gap:0}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion[data-anker="tagesbericht.signale.kachel"] .tb-kachel-reihe>.tb-kachel{min-width:0;padding-block:var(--tbd-s3);border-bottom:1px solid var(--tbd-line-weich)}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion[data-anker="tagesbericht.signale.kachel"] .tb-kachel-reihe>.tb-kachel+.tb-kachel::before{display:none}
.tb-modul[data-design]>[role=tabpanel][data-panel=cockpit]>.tb-funktion[data-anker="tagesbericht.signale.kachel"] .tb-kachel-label{hyphens:manual;overflow-wrap:normal;word-break:normal}
/* ====== fin M3 · hotfix Wochenvorrat ====== */
/* ====== M3 · légende (hotfix de la propriétaire, 27.11.2026 : « les légendes ne sont pas facilement différenciables »).
   Un marqueur UNIQUE par état, forme + couleur + signe, lisible même en noir et blanc (TagMarke.jsx, legende.js) :
   ✓ rond plein vert (erfasst) · ! anneau ambre vide (offen) · carrés arrondis pleins U turquoise (Urlaub), K rouge (Krank),
   S violet (Schulung), F ardoise (Frei), FT brun-or (Feiertag). Le signe est à la couleur de la carte (--tbd-card) sur
   l'aplat saturé : ≥ 4,5:1 en clair comme en sombre (mesuré, banc legende-marken). Le week-end : colonne teintée (voile gris
   translucide : la feuille n'admet aucun dégradé, donc pas de hachures), sans marqueur ; Heute : le filet or d'avant. Les cases saisies perdent leur fond vert pâle (et les cases offen leur fond
   ambre) : le marqueur suffit. La légende reprend les MÊMES marqueurs en 22 px. Clé design seule. ====== */
.tb-modul[data-design]:where(.tb-modul){--tbm-ok:var(--tbd-ok);--tbm-warn:var(--tbd-warn);--tbm-urlaub:color-mix(in oklch,var(--tbd-info) 50%,var(--tbd-ok));--tbm-krank:var(--tbd-gefahr);--tbm-schulung:color-mix(in oklch,var(--tbd-info) 62%,var(--tbd-gefahr));--tbm-frei:color-mix(in oklab,var(--st-neutral) 70%,var(--tinte));--tbm-feiertag:var(--tbd-or-tief);--tbm-we:color-mix(in oklab,var(--tbd-neutral) 15%,transparent);--tbm-g:20px;--tbm-gross:22px;--tbm-mini:16px;--tbm-r:5px;--tbm-r-mini:4px;--tbm-strich:1.5px}
[data-theme=dark] .tb-modul[data-design]:where(.tb-modul){--tbm-frei:var(--st-neutral)}
.tb-modul[data-design] span.tb-marke{--tbm-c:var(--tbd-neutral);display:inline-grid;place-items:center;flex:0 0 auto;width:var(--tbm-g);height:var(--tbm-g);min-width:var(--tbm-g);margin:0;padding:0;box-sizing:border-box;border:2px solid var(--tbm-c);border-radius:var(--tbm-r);background:var(--tbm-c);color:var(--tbd-card);font-family:var(--jf);font-size:var(--fs-xs);font-style:normal;font-weight:800;line-height:1;letter-spacing:0;text-align:center;text-transform:none;white-space:nowrap;font-variant-numeric:normal;box-shadow:none}
.tb-modul[data-design] span.tb-marke--erfasst{--tbm-c:var(--tbm-ok);border-radius:50%}
.tb-modul[data-design] span.tb-marke--offen{--tbm-c:var(--tbm-warn);border-radius:50%;background:var(--tbd-card);color:var(--tbm-warn)}
.tb-modul[data-design] span.tb-marke--urlaub{--tbm-c:var(--tbm-urlaub)}
.tb-modul[data-design] span.tb-marke--krank{--tbm-c:var(--tbm-krank)}
.tb-modul[data-design] span.tb-marke--schulung{--tbm-c:var(--tbm-schulung)}
.tb-modul[data-design] span.tb-marke--frei{--tbm-c:var(--tbm-frei)}
.tb-modul[data-design] span.tb-marke--feiertag{--tbm-c:var(--tbm-feiertag);font-size:var(--fs-xxs);letter-spacing:-.04em}
.tb-modul[data-design] span.tb-marke--gross{width:var(--tbm-gross);height:var(--tbm-gross);min-width:var(--tbm-gross);font-size:var(--fs-sm)}
.tb-modul[data-design] span.tb-marke--gross.tb-marke--feiertag{font-size:var(--fs-xxs)}
/* la même teinte pour la pastille du statut Urlaub (hier : le vert de « erfasst ») */
.tb-modul[data-design] :is(.tb-status-urlaub,.tb-monat-tag--urlaub){--tb-st:var(--tbm-urlaub)}
/* la légende : mêmes marqueurs, en grand, le libellé à côté */
.tb-modul[data-design] .tb-legende.tb-marken-legende{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s5);margin:0;padding:0;list-style:none;font-family:var(--jf);font-size:var(--fs-sm);color:var(--tbd-body)}
.tb-modul[data-design] .tb-legende.tb-marken-legende>li{display:inline-flex;align-items:center;gap:var(--tbd-s2);min-width:0;font-weight:600;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-marken-legende .tb-marke-flaeche{display:inline-block;flex:0 0 auto;width:var(--tbm-gross);height:var(--tbm-gross);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:var(--tbm-r);background:var(--tbd-card)}
.tb-modul[data-design] .tb-marken-legende .tb-marke-flaeche--we{background-color:var(--tbm-we)}
.tb-modul[data-design] .tb-marken-legende .tb-marke-flaeche--heute{border:0;border-radius:0;background:transparent;box-shadow:inset 0 3px 0 var(--tbd-or)}
.tb-modul[data-design] .tb-tk .tb-tk-legende.tb-marken-legende{padding:var(--tbd-s4) 0 0}
/* Kalender Team : la case ne porte plus que le marqueur (ni point ::after, ni fond vert pâle, ni aplat de statut) */
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-zelle::after,.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag::after{content:none}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-zelle.tb-monat-tag--erfasst{background:transparent}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag{flex-direction:row;gap:2px;background:transparent;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag>span.tb-marke{width:var(--tbm-mini);height:var(--tbm-mini);min-width:var(--tbm-mini);border-width:var(--tbm-strich);border-radius:var(--tbm-r-mini);font-size:var(--fs-3xs)}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag>span.tb-marke:is(.tb-marke--erfasst,.tb-marke--offen){border-radius:50%}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag>span.tb-marke--feiertag{font-size:var(--fs-3xs);letter-spacing:-.06em}
@media(max-width:400px){.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag{flex-direction:column;gap:1px}}
/* le week-end : la colonne teintée d'un voile gris translucide (en-tête et cases), sans marqueur ; aucun dégradé (styles.test) */
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-monat-tag--we,.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag.tb-monat-tag--we,.tb-modul[data-design] button.tb-monat-tag.tb-monat-tag--we,.tb-modul[data-design] :is(.tb-zwei,.tb-lz,.tb-lz-bericht) button.tb-monat-tag.tb-monat-tag--we,.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--we,.tb-modul[data-design] button.tb-miniwoche-tag[data-wochenende]{background-color:var(--tbm-we)}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag.tb-monat-tag--we{color:var(--tbd-muted)}
.tb-modul[data-design] .tb-tk .tb-teamkal-zelle.tb-tk-minitag.tb-monat-tag--heute{box-shadow:inset 0 3px 0 var(--tbd-or)}
/* Mein / Lesen › Monat : le marqueur sous le numéro du jour, sans fond vert ni ambre */
.tb-modul[data-design] :is(.tb-zwei,.tb-lz,.tb-lz-bericht) button.tb-monat-tag:is(.tb-monat-tag--erfasst,.tb-monat-tag--offen),.tb-modul[data-design] button.tb-monat-tag:is(.tb-monat-tag--erfasst,.tb-monat-tag--offen){background:transparent;box-shadow:none}
.tb-modul[data-design] :is(.tb-zwei,.tb-lz,.tb-lz-bericht) button.tb-monat-tag.tb-monat-tag--heute,.tb-modul[data-design] button.tb-monat-tag.tb-monat-tag--heute{box-shadow:inset 0 3px 0 var(--tbd-or)}
.tb-modul[data-design] button.tb-monat-tag>span[data-marken]{display:flex;align-items:center;justify-content:center;min-height:var(--tbm-g);line-height:1}
/* Mein / Lesen › KW : le marqueur en haut à droite de la carte, sans filet vert ni fond ambre */
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--erfasst:not(.tb-monat-tag--heute){box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] button.tb-kw-tag.tb-monat-tag--offen:not(.tb-monat-tag--heute){border:1px solid var(--tbd-line-weich);background:var(--tbd-card)}
.tb-modul[data-design] button.tb-kw-tag>span[data-marken]{display:flex;align-items:center;justify-content:flex-end;line-height:1}
/* « Diese Woche » : le marqueur devant le mot de l'état, sans pastille de fond */
.tb-modul[data-design] :is([data-zustand=erfasst],[data-zustand=offen])>.tb-miniwoche-zustand{padding:0;background:transparent}
.tb-modul[data-design] .tb-miniwoche-zustand[data-marken]{display:inline-flex;align-items:center;gap:var(--tbd-s2)}
/* ====== fin M3 · légende ====== */
/* ====== M3 · Anhänge (27.11, demande de la propriétaire : « dans le Tagesbericht on doit pouvoir uploader une pièce jointe » ;
   clé tagesbericht:anhang). section.tb-anhaenge > header.tb-anhaenge-kopf (h3.tb-anhaenge-titel + span.tb-anhaenge-zahl +
   button.tb-anhaenge-knopf) + p.tb-anhaenge-hinweis + p.tb-anhaenge-leer + ul.tb-anhaenge-liste > li.tb-anhang[data-art]
   (span.tb-anhang-icon + span.tb-anhang-text (name, meta | fehler, progress) + span.tb-anhang-aktion). Une carte compacte
   en bas du jour ; les pièces sont des cellules à filet fin (aucune carte dans la carte) ; la teinte de l'icône dit le
   type (PDF rouge doux, image ambre, Word bleu, Excel vert) ; « Datei anhängen » en contour (l'or reste à « Speichern »). ====== */
.tb-modul[data-design] .tb-anhaenge{display:grid;gap:var(--tbd-s2);margin:var(--tbd-s4) 0 0;padding:var(--tbd-s4) var(--tbd-s5);box-sizing:border-box;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten);font-family:var(--jf);min-width:0}
.tb-modul[data-design] .tb-anhaenge-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-anhaenge-titel{display:inline-flex;align-items:center;gap:var(--tbd-s2);margin:0;font-size:var(--fs-md);font-weight:600;line-height:1.3;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-anhaenge-titel::before{content:"▤";display:inline-grid;place-items:center;flex:0 0 auto;width:var(--tbd-s5);height:var(--tbd-s5);border-radius:var(--tbd-r-s);background:var(--tbd-info-fl);color:var(--tbd-info);font-size:var(--fs-xs);font-weight:600}
.tb-modul[data-design] .tb-anhaenge-zahl{padding:0 var(--tbd-s2);border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info);font-size:var(--fs-xs);font-weight:650;line-height:1.6;font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-anhaenge-kopf>button.tb-anhaenge-knopf{display:inline-flex;align-items:center;gap:var(--tbd-s2);min-height:var(--tap);margin-inline-start:auto;padding:0 var(--tbd-s4);border:1px solid var(--linie-stark);border-radius:var(--tbd-r);background:var(--tbd-card);color:var(--tbd-ink);font-family:var(--jf);font-size:var(--fs-sm);font-weight:600;cursor:pointer;transition:border-color var(--tbd-tr),background var(--tbd-tr)}
.tb-modul[data-design] .tb-anhaenge-kopf>button.tb-anhaenge-knopf:hover:not(:disabled){border-color:var(--tbd-or);background:var(--tbd-or-blass)}
.tb-modul[data-design] .tb-anhaenge-kopf>button.tb-anhaenge-knopf:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.tb-modul[data-design] .tb-anhaenge-kopf>button.tb-anhaenge-knopf:disabled{color:var(--tbd-muted);cursor:not-allowed}
.tb-modul[data-design] .tb-anhaenge-plus{display:inline-grid;place-items:center;width:var(--tbd-s4);height:var(--tbd-s4);border-radius:50%;background:var(--tbd-or-blass);color:var(--tbd-or-tief);font-size:var(--fs-sm);font-weight:700;line-height:1}
.tb-modul[data-design] .tb-anhaenge-hinweis,.tb-modul[data-design] .tb-anhaenge-leer{margin:0;font-size:var(--fs-xs);line-height:1.5;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-anhaenge-leer{padding:var(--tbd-s2) 0 0;border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-anhaenge-liste{display:grid;margin:0;padding:0;list-style:none;border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-anhang{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);min-height:var(--tbd-zeile);padding:var(--tbd-s2) 0;border-bottom:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-anhang:last-child{border-bottom:0}
.tb-modul[data-design] .tb-anhang-icon{display:inline-grid;place-items:center;width:calc(var(--tbd-s6) + var(--tbd-s2));height:calc(var(--tbd-s6) + var(--tbd-s2));border-radius:var(--tbd-r);background:color-mix(in oklab,var(--tbd-neutral) 12%,var(--tbd-card));color:var(--tbd-body);font-size:var(--fs-3xs);font-weight:700;letter-spacing:.04em}
.tb-modul[data-design] .tb-anhang-icon[data-art=pdf]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.tb-modul[data-design] .tb-anhang-icon[data-art=bild]{background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.tb-modul[data-design] .tb-anhang-icon[data-art=word]{background:var(--tbd-info-fl);color:var(--tbd-info)}
.tb-modul[data-design] .tb-anhang-icon[data-art=excel]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.tb-modul[data-design] .tb-anhang-text{display:grid;gap:2px;min-width:0}
.tb-modul[data-design] .tb-anhang-name{font-size:var(--fs-sm);font-weight:600;line-height:1.4;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-anhang-meta{font-size:var(--fs-xs);line-height:1.4;color:var(--tbd-muted);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-anhang-fehler{font-size:var(--fs-xs);font-weight:600;line-height:1.4;color:var(--tbd-gefahr)}
.tb-modul[data-design] .tb-anhang--fehler>.tb-anhang-icon{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.tb-modul[data-design] .tb-anhang-fortschritt{display:block;width:100%;height:var(--tbd-s1);margin:var(--tbd-s1) 0 0;border:0;border-radius:999px;accent-color:var(--tbd-info);background:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-anhang-aktion{display:inline-flex;flex-wrap:wrap;justify-content:flex-end;gap:var(--tbd-s2)}
.tb-modul[data-design] .tb-anhang-aktion>button.tb-knopf{min-height:var(--tap);padding:0 var(--tbd-s3);border-radius:var(--tbd-r-s);font-family:var(--jf);font-size:var(--fs-xs);font-weight:600}
.tb-modul[data-design] .tb-anhaenge-kopf>input.tb-anhaenge-eingabe{display:none}
.tb-modul[data-design] .tb-anhang--laeuft>.tb-anhang-text>.tb-anhang-name{color:var(--tbd-body)}
.tb-modul[data-design] .tb-anhang-aktion>button.tb-anhang-oeffnen{border-color:var(--linie-stark)}
.tb-modul[data-design] .tb-anhang-aktion>button.tb-anhang-schliessen{border-color:var(--tbd-line-weich)}
.tb-modul[data-design] .tb-anhang-aktion>button.tb-anhang-entfernen{border-color:transparent;background:transparent;color:var(--tbd-muted);text-decoration:underline;text-underline-offset:2px}
.tb-modul[data-design] .tb-anhang-aktion>button.tb-anhang-entfernen:hover{color:var(--tbd-gefahr)}
.tb-modul[data-design] .tb-anhang-aktion>button.tb-knopf:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
@media(max-width:640px){
  .tb-modul[data-design] .tb-anhaenge{padding:var(--tbd-s3) var(--tbd-s4)}
  .tb-modul[data-design] .tb-anhaenge-kopf>button.tb-anhaenge-knopf{flex:1 0 100%;justify-content:center;margin-inline-start:0}
  .tb-modul[data-design] .tb-anhang{grid-template-columns:auto minmax(0,1fr)}
  .tb-modul[data-design] .tb-anhang-aktion{grid-column:2;justify-content:flex-start}
}
/* ====== fin M3 · Anhänge ====== */
/* ====== M3 · hotfix « Diese Woche » (27.11, capture de la propriétaire : « très mauvais » ; décision du même jour) ======
   Une grille de colonnes FIXE, partagée par les sept lignes (subgrid) : jour + date (+ « heute ») · UNE colonne d'état
   (le marqueur de la légende + le libellé : U Urlaub, K Krank, S Schulung, F Frei, FT Feiertag, ✓ Büro / Homeoffice …,
   ✓ erfasst, ! offen ; « – frei » et « · kommt noch » gardent leur signe discret, à la largeur du marqueur) · heures, à
   droite, la colonne gardée même vide. Lignes de même hauteur, un filet fin entre elles, sans cadre ni aplat.
   « heute » : le filet d'accent de la légende (à gauche) et une teinte ; le jour affiché (aria-current : le jour ouvert
   dans l'éditeur) ne prend qu'une teinte neutre et sa date en gras — il ne concurrence plus « heute ». */
.tb-modul[data-design] .tb-miniwoche{container:tbmw/inline-size}
.tb-modul[data-design] .tb-miniwoche-liste{display:grid;grid-template-columns:minmax(0,1fr) max-content max-content;column-gap:var(--tbd-s4);row-gap:0}
.tb-modul[data-design] .tb-miniwoche-liste>li{display:grid;grid-column:1/-1;grid-template-columns:subgrid;border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-miniwoche-liste>li:last-child{border-bottom:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] button.tb-miniwoche-tag{grid-column:1/-1;grid-template-columns:subgrid;column-gap:inherit;align-items:center;padding:0 var(--tbd-s2) 0 var(--tbd-s3);border:0;border-radius:0;background:transparent;box-shadow:none;font-weight:500}
.tb-modul[data-design] button.tb-miniwoche-tag:is([data-zustand],[data-wochenende]){border:0;background:transparent}
.tb-modul[data-design] .tb-miniwoche-datum{display:contents}
.tb-modul[data-design] .tb-miniwoche-tag>.tb-miniwoche-datum>.tb-miniwoche-tagname{grid-column:1;grid-row:1;min-width:0;white-space:nowrap;font-weight:500;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-miniwoche-tagname>strong{display:inline-block;min-width:calc(var(--tbd-s4) + var(--tbd-s1));font-weight:inherit}
.tb-modul[data-design] .tb-miniwoche-tagname>.tb-miniwoche-heute{font-weight:650;color:var(--akzent-tx)}
.tb-modul[data-design] .tb-miniwoche-tag>.tb-miniwoche-zustand{grid-column:2;grid-row:1;justify-self:start;display:inline-flex;align-items:center;gap:var(--tbd-s2);padding:0;background:transparent;white-space:nowrap}
.tb-modul[data-design] .tb-miniwoche-zustand:not([data-marken])>span[aria-hidden]{display:inline-grid;place-items:center;width:var(--tbm-g);min-width:var(--tbm-g)}
.tb-modul[data-design] .tb-miniwoche-tag>.tb-miniwoche-stunden{grid-column:3;grid-row:1;justify-self:end;text-align:end}
.tb-modul[data-design] .tb-miniwoche-zustand[data-art]{color:color-mix(in oklab,var(--tbmw-c) 80%,var(--tbd-ink))}
.tb-modul[data-design] .tb-miniwoche-zustand[data-art=erfasst]{--tbmw-c:var(--st-ok);color:var(--st-ok)}
.tb-modul[data-design] .tb-miniwoche-zustand[data-art=offen]{--tbmw-c:var(--st-warn);color:var(--st-warn)}
.tb-modul[data-design] .tb-miniwoche-zustand[data-art=urlaub]{--tbmw-c:var(--tbm-urlaub)}
.tb-modul[data-design] .tb-miniwoche-zustand[data-art=krank]{--tbmw-c:var(--tbm-krank)}
.tb-modul[data-design] .tb-miniwoche-zustand[data-art=schulung]{--tbmw-c:var(--tbm-schulung)}
.tb-modul[data-design] .tb-miniwoche-zustand[data-art=frei]{--tbmw-c:var(--tbm-frei)}
.tb-modul[data-design] .tb-miniwoche-zustand[data-art=feiertag]{--tbmw-c:var(--tbm-feiertag)}
.tb-modul[data-design] button.tb-miniwoche-tag[data-wochenende]>.tb-miniwoche-datum>.tb-miniwoche-tagname{color:var(--tbd-muted)}
.tb-modul[data-design] button.tb-miniwoche-tag:hover{background:color-mix(in oklab,var(--tinte) 4%,var(--tbd-card))}
.tb-modul[data-design] button.tb-miniwoche-tag[aria-current]{border:0;background:color-mix(in oklab,var(--tinte) 7%,var(--tbd-card));font-weight:500}
.tb-modul[data-design] button.tb-miniwoche-tag[aria-current]>.tb-miniwoche-datum>.tb-miniwoche-tagname{font-weight:700;color:var(--tbd-ink)}
.tb-modul[data-design] button.tb-miniwoche-tag:has(.tb-miniwoche-heute){background:color-mix(in oklab,var(--tbd-or) 12%,var(--tbd-card));box-shadow:inset var(--tbd-s1) 0 0 var(--tbd-or)}
/* la carte étroite (colonne de contexte au bureau, 1025–1920 px) : les trois colonnes tiennent sans couper ni passer à la
   ligne — d'abord le mot « heute » se tait à l'œil (le filet et la teinte le disent ; il reste lu), puis, plus étroit
   encore, le libellé de l'état (le marqueur de la légende reste ; le libellé reste lu). */
@container tbmw (width < 300px){
.tb-modul[data-design] .tb-miniwoche-liste{column-gap:var(--tbd-s2)}
.tb-modul[data-design] button.tb-miniwoche-tag{padding:0 var(--tbd-s1) 0 var(--tbd-s3)}
.tb-modul[data-design] .tb-miniwoche-tagname>.tb-miniwoche-heute{font-size:0}
}
@container tbmw (width < 240px){
.tb-modul[data-design] .tb-miniwoche-tag>.tb-miniwoche-zustand{gap:0;font-size:0}
.tb-modul[data-design] .tb-miniwoche-tag>.tb-miniwoche-zustand>span{font-size:var(--fs-xs)}
}
/* ====== fin M3 · hotfix « Diese Woche » ====== */
/* ====== M3 · hotfix 27.11 « Aufgaben bearbeiten » (clé tagesbericht:design) ====== */
.tb-modul[data-design] .tb-lz-zurueck:has(.tb-lz-aufgaben){display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2)}
.tb-modul[data-design] .tb-lz-aufgaben{max-width:100%;overflow-wrap:break-word}
.tb-modul[data-design] .tb-stamm-fokus{grid-column:1/-1;display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-info-fl)}
.tb-modul[data-design] .tb-stamm-fokus-titel{margin:0;font-size:var(--tbd-t-md);line-height:1.4;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-stamm-fokus-unter{max-width:72ch;margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-muted);overflow-wrap:break-word}
.tb-modul[data-design] .tb-stamm-fokus>.tb-werkzeug{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin:0;padding:0;border:0}
/* ====== fin M3 · hotfix « Aufgaben bearbeiten » ====== */
/* ====== M3 · hotfix Monat au téléphone (27.11, capture de la propriétaire : Lesen › Monat à 412 px, grande police
   Android ; clé design seule). Mein › Monat et Lesen › Monat sont le MÊME composant (MonatKalender) : une seule passe.
   ① les onglets Jahr / Monat / KW / Tag ne se coupent jamais (ni césure « Mo-nat », ni retour) : la largeur du mot d'abord ;
   ② le week-end : la COLONNE Sa / So teintée dans toutes les semaines, jour saisi compris (il garde son marqueur), et non
      plus la seule case « we » sans saisie (un jour saisi prenait l'état « erfasst » et perdait la teinte) ;
   ③ grille étroite (carte < 520 px : téléphone 360–430, grande police comprise) : chaque case = le numéro, puis le
      marqueur et les heures sur UNE ligne (« 8,5 » ; l'unité se tait à l'œil, « 8,5 Std. » reste dans l'étiquette lue et le
      title), cases de même hauteur, rien ne déborde ; la colonne KW en trois lignes courtes « KW 44 » · « 5/5 » · « 42,5 h ».
      Si un chiffre long ne tient pas à côté du marqueur (« 10,75 » à 360), il passe sous le marqueur, dans la case. ====== */
.tb-modul[data-design] .tb-werkzeug[role=tablist]>button.tb-reiter,.tb-modul[data-design] nav.tb-navi.tb-navi-team>button[data-periode]{white-space:nowrap;hyphens:manual;-webkit-hyphens:manual;overflow-wrap:normal;word-break:keep-all}
.tb-modul[data-design] .tb-lz-bericht .tb-werkzeug[role=tablist]>button.tb-reiter{flex:1 0 auto;min-width:var(--tap)}
@media(max-width:640px){.tb-modul[data-design] .tb-lz-bericht .tb-werkzeug[role=tablist]>button.tb-reiter{padding:0 var(--tbd-s2)}}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td:is(:nth-child(6),:nth-child(7)){background-color:var(--tbm-we)}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td:is(:nth-child(6),:nth-child(7))>button.tb-monat-tag:not(:hover){background-color:transparent}
.tb-modul[data-design] .tb-monat{container:tbmo/inline-size}
@media(max-width:640px){.tb-modul[data-design] div.tb-monat:has(>table){padding-inline:var(--tbd-s1)}}
@container tbmo (width < 520px){
.tb-modul[data-design] .tb-monat>table>thead th{height:auto;padding:var(--tbd-s1) 0;letter-spacing:0}
.tb-modul[data-design] .tb-monat .tb-monat-kopf>th:last-child{width:calc(var(--fs-3xs) * 3.6)}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td>button.tb-monat-tag[data-datum]{display:flex;flex-direction:row;flex-wrap:wrap;align-content:flex-start;align-items:center;justify-content:center;gap:var(--tbd-s1) calc(var(--tbd-s1) / 4);width:100%;min-width:0;height:100%;min-height:calc(var(--tbd-s5) + var(--tbm-g) + var(--tbd-s3));margin:0;padding:var(--tbd-s1) 0;box-sizing:border-box;text-align:center;line-height:1.2}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td>button.tb-monat-tag[data-datum]>span:first-child{flex:0 0 100%;width:100%;max-width:none;font-size:var(--tbd-t-sm);line-height:1.2;text-align:center}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td>button.tb-monat-tag[data-datum]>span[data-marken]{flex:0 0 auto;min-height:var(--tbm-g)}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td>button.tb-monat-tag[data-datum]>span[data-marken]>span.tb-marke{width:var(--tbm-g);height:var(--tbm-g);min-width:var(--tbm-g);font-size:var(--fs-3xs)}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td>button.tb-monat-tag[data-datum]>small{flex:0 0 auto;align-self:center;min-width:0;margin:0;padding:0;border-radius:0;background:transparent;color:var(--tbd-info);font-size:calc(var(--fs-3xs) * .92);font-weight:650;line-height:1;white-space:nowrap;font-variant-numeric:proportional-nums}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td>button.tb-monat-tag[data-datum]>small>[data-einheit]{display:none}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td.tb-kw-seite>button.tb-knopf{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;width:100%;min-width:0;height:100%;min-height:0;margin:0;padding:var(--tbd-s1) 0;box-sizing:border-box;border:0;border-radius:0;background:transparent;box-shadow:none;font-size:var(--fs-3xs);line-height:1.25;white-space:nowrap}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td.tb-kw-seite>button.tb-knopf>:first-child{font-size:var(--fs-3xs);font-weight:700;letter-spacing:0;color:var(--tbd-or-tief)}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td.tb-kw-seite>button.tb-knopf>:is(.tb-kw-fortschritt,.tb-kw-stunden){margin:0;padding:0;border-radius:0;background:transparent;font-size:var(--fs-3xs);font-weight:600;white-space:nowrap}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td.tb-kw-seite>button.tb-knopf>.tb-kw-fortschritt{color:var(--tbd-ok)}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td.tb-kw-seite>button.tb-knopf>.tb-kw-stunden{color:var(--tbd-info)}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td.tb-kw-seite>button.tb-knopf>:is(.tb-kw-fortschritt,.tb-kw-stunden)>:is([data-einheit],[data-luft]){display:none}
.tb-modul[data-design] .tb-monat>table>tbody>tr>td.tb-kw-seite>button.tb-knopf>.tb-kw-stunden:has(>[data-einheit])::after{content:"\\00a0h"}
}
/* ====== fin M3 · hotfix Monat au téléphone ====== */
/* ====== Mein digitaler Zwilling (05.12, clé zwilling:mein_zwilling_1205 ; la vue n'existe pas sous AUS ; l'écran porte toujours la couche design, comme MeinTagesbericht ; jetons --tbd-*, aucune longueur en dur) ====== */
.tb-modul[data-design].tb-mz{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
.tb-modul[data-design] .tb-mz-kopf{display:flex;flex-direction:column;gap:var(--tbd-s1);min-width:0}
.tb-modul[data-design] .tb-mz-kopf>h2{margin:0;font-size:var(--tbd-t-lg);font-weight:650;line-height:1.3;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-mz-funktionen{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin:var(--tbd-s1) 0 0;padding:0;list-style:none}
.tb-modul[data-design] .tb-mz-funktion{display:inline-flex;align-items:center;gap:var(--tbd-s1);padding:2px var(--tbd-s2);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font-size:var(--tbd-t-xs)}
.tb-modul[data-design] .tb-mz-funktion--vertretung{border-color:color-mix(in oklab,var(--tbd-warn) 40%,var(--tbd-line));background:var(--tbd-warn-fl)}
.tb-modul[data-design] .tb-mz-raster{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(var(--tb3b-feld) * 1.8)),1fr));gap:var(--tbd-s4);align-items:start;min-width:0}
.tb-modul[data-design] .tb-mz-zahl{display:inline-flex;align-items:center;justify-content:center;min-width:calc(var(--tbd-t-xs) * 1.8);padding:0 var(--tbd-s1);border-radius:999px;background:var(--tbd-line-weich);color:var(--tbd-muted);font-size:var(--tbd-t-xs);font-variant-numeric:tabular-nums}
.tb-modul[data-design] .tb-mz-meta{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-mz-zeile{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s1) var(--tbd-s3);min-width:0}
.tb-modul[data-design] .tb-mz-leer{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.tb-modul[data-design].tb-mz :is(.tb-knopf,.tb-knopf-prim){font-weight:650}
/* ====== Mein Zwilling premium (hotfix 05.12, clé client ui:mein_zwilling_premium_1205 ; rendu sous la clé seulement, classes .tb-mzp-* neuves : AUS ne les porte jamais ; jetons --tbd-*, aucune longueur en dur, aucun trait coloré à gauche) ====== */
.tb-modul[data-design].tb-mzp{gap:var(--tbd-s5)}
.tb-modul[data-design] .tb-mzp-kopf{display:flex;flex-direction:column;gap:var(--tbd-s1);min-width:0}
.tb-modul[data-design] .tb-mzp-kopf>h2{margin:0;font-size:var(--tbd-t-xl);font-weight:650;line-height:1.25;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-mzp-satz{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-mzp-kopfzeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2) var(--tbd-s3);margin-top:var(--tbd-s2);min-width:0}
.tb-modul[data-design] .tb-mzp-kopfzeile>.tb-mz-funktionen{margin:0}
.tb-modul[data-design] .tb-mzp-datum{font-size:var(--tbd-t-sm);line-height:1.4;color:var(--tbd-body)}
.tb-modul[data-design] .tb-mzp-raster{display:flex;flex-wrap:wrap;gap:var(--tbd-s4);align-items:flex-start;min-width:0}
.tb-modul[data-design] .tb-mzp-raster>.tb-mzp-karte{flex:1 1 calc(var(--tb3b-feld) * 1.8);max-width:100%}
.tb-modul[data-design] :is(.tb-mzp-karte,.tb-mzp-ruhe){box-sizing:border-box;min-width:0;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);box-shadow:var(--tbd-schatten)}
.tb-modul[data-design] .tb-mzp-karte{display:flex;flex-direction:column;gap:var(--tbd-s3);padding:var(--tbd-s4) var(--tbd-s5)}
.tb-modul[data-design] .tb-mzp-karte-kopf{display:flex;align-items:center;justify-content:space-between;gap:var(--tbd-s2);min-width:0}
.tb-modul[data-design] .tb-mzp-karte-kopf>h3{margin:0;font-size:var(--tbd-t-md);font-weight:650;line-height:1.35;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-mzp-karte--aktion .tb-mz-zahl{background:var(--tbd-or-blass);color:var(--tbd-or-tief)}
.tb-modul[data-design] :is(.tb-mzp-liste,.tb-mzp-zeilen){display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0}
.tb-modul[data-design] .tb-mzp-eintrag{display:flex;flex-direction:column;gap:var(--tbd-s1);min-width:0;padding:var(--tbd-s3) 0;border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] :is(.tb-mzp-eintrag,.tb-mzp-zeile):first-child{border-top:0;padding-top:0}
.tb-modul[data-design] :is(.tb-mzp-eintrag,.tb-mzp-zeile):last-child{padding-bottom:0}
.tb-modul[data-design] .tb-mzp-titel{font-size:var(--tbd-t-md);font-weight:650;line-height:1.4;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-mzp-eintrag--erledigt .tb-mzp-titel{color:var(--tbd-muted)}
.tb-modul[data-design] .tb-mzp-aktion{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin-top:var(--tbd-s2);min-width:0}
.tb-modul[data-design] .tb-mzp-zeile{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--tbd-s1) var(--tbd-s3);min-width:0;padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-mzp-name{font-size:var(--tbd-t-sm);line-height:1.4;color:var(--tbd-ink);overflow-wrap:break-word}
.tb-modul[data-design] .tb-mzp-vertretung{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(var(--tb3b-feld) * 1.8)),1fr));gap:var(--tbd-s4) var(--tbd-s6);align-items:start;min-width:0}
.tb-modul[data-design] .tb-mzp-gruppe{display:flex;flex-direction:column;gap:var(--tbd-s1);min-width:0}
.tb-modul[data-design] .tb-mzp-gruppe>h4{margin:0;font-size:var(--tbd-t-xs);font-weight:650;line-height:1.4;color:var(--tbd-muted)}
.tb-modul[data-design] .tb-mzp-ruhe{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:var(--tbd-s4);padding:var(--tbd-s5)}
.tb-modul[data-design] .tb-mzp-ikon{display:inline-flex;align-items:center;justify-content:center;width:calc(var(--tbd-s6) + var(--tbd-s3));height:calc(var(--tbd-s6) + var(--tbd-s3));border-radius:999px;background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.tb-modul[data-design] .tb-mzp-ruhe-text{display:flex;flex-direction:column;gap:var(--tbd-s1);min-width:0}
.tb-modul[data-design] .tb-mzp-ruhe-text>h3{margin:0;font-size:var(--tbd-t-lg);font-weight:650;line-height:1.3;color:var(--tbd-ink)}
.tb-modul[data-design] .tb-mzp-ruhe-text>p{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body)}
.tb-modul[data-design] .tb-mzp-ruhe-text>p.tb-mz-meta{margin-top:var(--tbd-s1);font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.tb-modul[data-design] .tb-mzp-ruhe-vertretung{grid-column:1/-1;min-width:0;padding-top:var(--tbd-s4);border-top:1px solid var(--tbd-line-weich)}
.tb-modul[data-design] .tb-mzp-ruhig{margin:0;font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tbd-muted)}
`;
