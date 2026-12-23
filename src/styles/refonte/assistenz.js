// REFONTE 2026-11 — Ressort Assistenz (planches 01-04).
// Aspect seulement : sélecteurs bornés au domaine (sauf basis), aucun texte, aucune ancre retirée.
//
// Racines (classes EXISTANTES, rien d'ajouté au JSX ; chaque sélecteur commence par l'une d'elles) :
//   .shell .sx.start-seite      Lage (Lage.jsx)                        planches 01 (clair) et 04 (sombre)
//   .shell .ja.ja-gross         Josan-Assistent (AssistentFrage, gross) planche 02
//   .shell .kat-wrap            le Katalog posé sous le Josan-Assistent planche 02 (même langue)
//   .shell .ef                  Entscheidungen (Entscheidungsfeld)     planche 03
// La MA-App (.sx-ma, hors .shell) et le champ du Wochenplan (.ja sans .ja-gross) ne sont pas touchés.
//
// COULEURS : les valeurs EXACTES des planches, posées UNE fois comme jetons locaux bornés aux
// racines (modèle side.js). Le clair vient de Main/Assistent/Entscheidungen.dc.html, le sombre de
// LageDunkel.dc.html (planche 04, LA référence du sombre de la Lage) ; la seule teinte que la
// planche sombre ne donne pas (pastille « info ») reprend les jetons sombres de la maison.
// Tailles de texte : les px EXACTS des planches (décision de Proprietaire, « px exacts partout ») ; un
// jeton --fs-* ne reste que sur un élément propre à l'app, sans pendant dans la planche ; rayons,
// marges et hauteurs : les px de la planche. Pas de !important, rien de fixe ni de collant neuf.

const LAGE = ".shell .sx.start-seite";
const ASSI = ".shell .ja.ja-gross";
const KAT = ".shell .kat-wrap";
const EF = ".shell .ef";
const RACINES = [LAGE, ASSI, KAT, EF];

const HELL = [
  "--rfa-karte:#FFFFFF", "--rfa-linie:#E6E1D6", "--rfa-weich:#EEEAE1", "--rfa-papier:#FAF8F3",
  "--rfa-tinte:#1C2027", "--rfa-leise:#5F6672", "--rfa-blass:#8A919C", "--rfa-knopf:#D9D3C6", "--rfa-feld:color-mix(in srgb,var(--rfa-leise) 75%,var(--rfa-knopf))",
  "--rfa-gold:#C9A44C", "--rfa-gold-hoch:#D9B55C", "--rfa-auf-gold:#1B2537", "--rfa-link:#8A6A1F",
  "--rfa-nacht:#1B2537", "--rfa-nacht-tx:#FFFFFF", "--rfa-sq:#F8EFD8", "--rfa-sq-tx:#8A6A1F",
  "--rfa-creme:#FFFBF0", "--rfa-creme-linie:#E9D9AE",
  "--rfa-ok-fl:#E6F1EA", "--rfa-ok:#2A6B45", "--rfa-warn-fl:#F8EFD8", "--rfa-warn:#7A5A12",
  "--rfa-bad-fl:#F5E5E3", "--rfa-bad:#8E2A2A", "--rfa-info-fl:#E7EEF6", "--rfa-info:#2E5C8A",
  "--rfa-neu-fl:#EEEAE1", "--rfa-neu:#4B5563", "--rfa-ok-knopf-tx:#FFFFFF",
  "--rfa-schatten:0 1px 2px rgba(28,32,39,.04),0 14px 36px -24px rgba(28,32,39,.22)",
  "--rfa-schatten-hoch:0 14px 36px -24px rgba(28,32,39,.3)", "--rfa-seg-schatten:0 1px 2px rgba(28,32,39,.08)",
].join(";");
const DUNKEL = [
  "--rfa-karte:#1B222D", "--rfa-linie:#2A3240", "--rfa-weich:#2A3240", "--rfa-papier:#212833",
  "--rfa-tinte:#EDE6D3", "--rfa-leise:#9AA6B6", "--rfa-blass:#9AA6B6", "--rfa-knopf:#3B4455", "--rfa-feld:color-mix(in srgb,var(--rfa-leise) 65%,var(--rfa-knopf))",
  "--rfa-gold:#C9A44C", "--rfa-gold-hoch:#D9B55C", "--rfa-auf-gold:#1B2537", "--rfa-link:#E3C77A",
  "--rfa-nacht:#2F3C57", "--rfa-nacht-tx:#EDE6D3", "--rfa-sq:#2A3240", "--rfa-sq-tx:#E3C77A",
  "--rfa-creme:#212833", "--rfa-creme-linie:#3A2F14",
  "--rfa-ok-fl:#1F3A2B", "--rfa-ok:#8FD1A6", "--rfa-warn-fl:#3A2F14", "--rfa-warn:#E3C77A",
  "--rfa-bad-fl:#3F2222", "--rfa-bad:#E8A09A", "--rfa-info-fl:var(--st-info-fl)", "--rfa-info:var(--st-info)",
  "--rfa-neu-fl:#2A3240", "--rfa-neu:#C9D1DC", "--rfa-ok-knopf-tx:#12171F",
  "--rfa-schatten:0 1px 2px rgba(0,0,0,.3),0 14px 36px -24px rgba(0,0,0,.6)",
  "--rfa-schatten-hoch:0 14px 36px -24px rgba(0,0,0,.6)", "--rfa-seg-schatten:0 1px 2px rgba(0,0,0,.3)",
].join(";");

/** Les mêmes sous-sélecteurs sous une racine : « R a, R b ». */
const unter = (r, sous) => sous.split(",").map((s) => `${r} ${s.trim()}`).join(",");

// Le langage des planches (.chip, .ghost, .prim, .sq) pour les briques réutilisées.
const CHIP = "display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600;letter-spacing:0;text-transform:none;white-space:nowrap";
const GHOST = "display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--rfa-knopf);background:var(--rfa-karte);color:var(--rfa-tinte);font-size:13px;font-weight:600;box-shadow:none";
const PRIM = "border-color:var(--rfa-gold);background:var(--rfa-gold);color:var(--rfa-auf-gold);font-weight:650";
const KARTE = "background:var(--rfa-karte);border:1px solid var(--rfa-linie);border-radius:20px;box-shadow:var(--rfa-schatten)";

export const REFONTE_ASSISTENZ_CSS = `
/* ---- REFONTE · ASSISTENZ : les jetons des planches 01-04, bornés aux racines ---- */
${RACINES.join(",")}{${HELL}}
${RACINES.map((r) => `[data-theme=dark] ${r}`).join(",")}{${DUNKEL}}

/* ==== 01 · LAGE (clair) — 04 · LAGE (sombre) ==== */
${LAGE}{gap:20px;color:var(--rfa-tinte)}
${LAGE} .sx-kopf{gap:8px 16px;padding:0;color:var(--rfa-tinte)}
${LAGE} .sx-kopf-text{display:flex;flex-direction:column;gap:8px}
${LAGE} .sx-wo{gap:10px;font-size:13.5px;font-weight:400;color:var(--rfa-leise)}
${LAGE} .sx-wo .sx-ic{color:var(--rfa-gold)}
${LAGE} .sx-kw{${CHIP};padding:0 10px;background:var(--rfa-warn-fl);color:var(--rfa-warn)}
${LAGE} .sx-gruss{margin:0;font-size:34px;font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--rfa-tinte)}
${LAGE} .sx-satz{margin:0;font-size:16px;color:var(--rfa-leise)}
${LAGE} .sx-satz b{font-weight:700;color:var(--rfa-tinte)}
${LAGE} .sx-stand{flex:1 1 100%;order:2;gap:6px;margin-top:-8px;font-size:12.5px;font-weight:400;color:var(--rfa-ok)}
${LAGE} .sx-live{background:var(--rfa-ok)}
${LAGE} .sx-live::after{border-color:var(--rfa-ok)}

${LAGE} .sx-raster{gap:20px}
/* la carte (.card) : 20 px, filet chaud, ombre douce ; l'en-tête (.sech) porte son filet */
${unter(LAGE, ".sx-karte,.sx-ziele,.sx-mehr")}{${KARTE};padding:0}
${unter(LAGE, ".sx-heute,.sx-held")}{box-shadow:var(--rfa-schatten)}
${LAGE} .sx-karte-kopf{gap:10px;min-height:0;margin:0;padding:16px 20px;border-bottom:1px solid var(--rfa-weich)}
/* 12.11.2026 · cran 160 : à 1280 px .content n'a que 832 px (menu à 448) ; la carte « Jetzt erledigen » de la colonne
   étroite ne tenait plus son titre ET sa pastille « Alles erledigt » (162 px) : /lage coupée de 24 px (unterkunft).
   La tête se replie : le titre, puis la pastille dessous ; quand ils tiennent, rien ne bouge. */
${LAGE} .sx-karte-kopf{flex-wrap:wrap;row-gap:8px}
${LAGE} .sx-karte-kopf>.sx-pille{white-space:nowrap}
${unter(LAGE, ".sx-h,.sx-ziele>.lage-h")}{gap:10px;font-size:17px;font-weight:650;line-height:1.3;letter-spacing:0;text-transform:none;color:var(--rfa-tinte)}
${LAGE} .sx-ziele>.lage-h{display:flex;align-items:center;min-height:0;margin:0;padding:16px 20px;border-bottom:1px solid var(--rfa-weich)}
/* l'icône du titre dans son carré de 40 px (.sq) */
${unter(LAGE, ".sx-h .sx-ic,.sx-ziele>.lage-h .sx-ic")}{box-sizing:border-box;width:40px;height:40px;padding:11px;border-radius:12px;background:var(--rfa-sq);color:var(--rfa-sq-tx)}
${LAGE} .sx-erledigen .sx-h .sx-ic{background:var(--rfa-ok-fl);color:var(--rfa-ok)}
${LAGE} .sx-link{min-height:32px;margin:0;padding:0;border-radius:0;font-size:13.5px;font-weight:600;color:var(--rfa-link);text-decoration:underline;text-underline-offset:3px}
${LAGE} button.sx-link:hover{background:none;color:var(--rfa-tinte)}
${LAGE} .sx-zaehler{${CHIP};min-width:0;background:var(--rfa-neu-fl);color:var(--rfa-neu)}
${LAGE} .sx-leer{padding:16px 20px;font-size:13px;color:var(--rfa-leise)}
${LAGE} .sx-leer-gut .sx-ic{color:var(--rfa-ok)}

/* Heute im Einsatz : les chiffres du jour, puis une ligne par Baustelle (.drow) */
${LAGE} .sx-stats{margin:0;padding:16px 20px;border-bottom:1px solid var(--rfa-weich)}
${LAGE} .sx-stat+.sx-stat{border-left-color:var(--rfa-weich)}
${LAGE} .sx-stat-n{font-size:30px;font-weight:700;letter-spacing:-.025em;color:var(--rfa-tinte)}
${LAGE} .sx-stat-w{color:var(--rfa-leise);font-weight:400}
/* Les quatre chiffres du jour selon la largeur de LA CARTE (pas de l'écran) : sous 520 px de carte (Lage à 1024,
   carte à deux colonnes), deux chiffres par ligne — « 06:00 » ne déborde plus de sa case (mesuré 82 px dans 63). */
${LAGE} .sx-heute{container-type:inline-size}
@container (max-width:520px){
${LAGE} .sx-stats{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:16px}
${LAGE} .sx-stat:nth-child(3){padding-left:0;border-left:0}
}
${LAGE} .sx-zeilen{margin:0;border-top:0}
${LAGE} .sx-zeile-li{border-bottom:0}
${LAGE} .sx-zeile-li+.sx-zeile-li{border-top:1px solid var(--rfa-weich)}
${LAGE} .sx-zeile{width:100%;min-height:0;margin:0;padding:14px 20px;gap:4px 14px;border-radius:0}
${LAGE} button.sx-zeile:hover{background:var(--rfa-papier)}
${LAGE} .sx-zeit{font-size:15px;font-weight:700;color:var(--rfa-tinte)}
${LAGE} .sx-zeit-bis{font-weight:400;color:var(--rfa-leise)}
${LAGE} .sx-ort b{font-size:16px;font-weight:650;color:var(--rfa-tinte);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word} /* le nom entier de la Baustelle, à la ligne au téléphone (il était coupé par « … ») */
${LAGE} .sx-ort-k{font-size:12.5px;color:var(--rfa-leise)}
${LAGE} .sx-wer{font-size:13px;font-weight:400;color:var(--rfa-leise)}
${LAGE} .sx-wer .sx-ic{color:var(--rfa-leise)}
${LAGE} .sx-pille{${CHIP}}
${LAGE} .sx-pille-gelb{background:var(--rfa-bad-fl);color:var(--rfa-bad)}
${LAGE} .sx-pille-gelb>i{width:6px;height:6px;background:currentColor}
${LAGE} .sx-pille-ok{background:var(--rfa-ok-fl);color:var(--rfa-ok)}
${LAGE} .sx-pille-ok .sx-ic{color:var(--rfa-ok)}
${LAGE} .sx-mehr-zeile{margin:0;padding:10px 20px;border-top:1px solid var(--rfa-weich);font-size:var(--fs-sm);color:var(--rfa-leise)}
/* HOTFIX 13.11.2026 (propriétaire) : le bilan du soir de « Heute zuerst » (lage.abend) était nu dans la carte à padding 0 :
   titre et phrases collés au bord gauche. Même dessin que les autres lignes de la carte : filet, 20 px, chiffre à droite. */
${LAGE} [data-anker="lage.abend"]{border-top:1px solid var(--rfa-weich)}
${LAGE} [data-anker="lage.abend"]>.sx-h{display:flex;align-items:center;margin:0;padding:14px 20px 4px;font-size:14px;font-weight:650;line-height:1.3;color:var(--rfa-tinte)}
${LAGE} [data-anker="lage.abend"] .sx-zeile-li{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0;padding:10px 20px;font-size:13.5px;line-height:1.4;color:var(--rfa-leise)}
${LAGE} [data-anker="lage.abend"] .sx-zeile-li>b{font-size:15px;font-weight:700;color:var(--rfa-tinte);font-variant-numeric:tabular-nums}
@media (min-width:760px){
${LAGE} .sx-zeile{grid-template-columns:110px minmax(0,1fr) auto auto}
}
@media (max-width:759px){
${LAGE} .sx-zeile{padding:12px 16px;grid-template-areas:"zeit ort ort" "zeit wer pille"} /* CSS-TELEFON 23.12 : le nom de la Baustelle prend toute la largeur (« Beispielhause|n Bf »), la pastille passe à côté de l'effectif */
${LAGE} [data-anker="lage.abend"]>.sx-h{padding:12px 16px 4px}
${LAGE} [data-anker="lage.abend"] .sx-zeile-li{padding:10px 16px}
${LAGE} .sx-tun-zeile{padding:12px 16px;gap:12px}
${LAGE} .sx-karte-kopf,${LAGE} .sx-ziele>.lage-h{padding:14px 16px}
${LAGE} .sx-stats{padding:14px 16px}
${LAGE} .sx-link{min-height:44px}
}

/* Jetzt erledigen / Deine Aufgaben : la ligne de la planche (.drow, carré de 36 px, chiffre, chevron) */
${LAGE} .sx-tun-li+.sx-tun-li{border-top:1px solid var(--rfa-weich)}
${LAGE} .sx-tun-zeile{grid-template-columns:36px minmax(0,1fr) auto 18px;gap:14px;width:100%;min-height:0;margin:0;padding:14px 20px;border-radius:0}
${LAGE} div.sx-tun-zeile{grid-template-columns:36px minmax(0,1fr) auto}
${LAGE} button.sx-tun-zeile:hover{background:var(--rfa-papier)}
${LAGE} .sx-tun-ic{width:36px;height:36px;border-radius:12px;background:var(--rfa-sq);color:var(--rfa-sq-tx)}
${LAGE} .sx-tun-ic .sx-ic{width:18px;height:18px}
${LAGE} .sx-ton-rot{background:var(--rfa-bad-fl);color:var(--rfa-bad)}
${LAGE} .sx-ton-gelb{background:var(--rfa-warn-fl);color:var(--rfa-warn)}
${LAGE} .sx-ton-ok{background:var(--rfa-ok-fl);color:var(--rfa-ok)}
${LAGE} .sx-ton-info{background:var(--rfa-info-fl);color:var(--rfa-info)}
${LAGE} .sx-erledigen .sx-tun-ic{background:var(--rfa-sq);color:var(--rfa-sq-tx)}
${LAGE} .sx-erledigen .sx-tun-fertig .sx-tun-ic{background:var(--rfa-ok-fl);color:var(--rfa-ok)}
${LAGE} .sx-tun-text{gap:1px}
${LAGE} .sx-tun-verb{font-size:16px;font-weight:650;color:var(--rfa-tinte)}
${LAGE} .sx-tun-sub{font-size:12.5px;color:var(--rfa-leise)}
${LAGE} .sx-tun-sub b{font-weight:400;color:var(--rfa-leise)}
${LAGE} .sx-tun-sub>span+span::before{color:var(--rfa-leise)}
${LAGE} .sx-tun-n{font-size:20px;font-weight:700;letter-spacing:-.025em;color:var(--rfa-tinte)}
${LAGE} .sx-chevron{color:var(--rfa-blass)}
${LAGE} button.sx-tun-zeile:hover .sx-chevron{color:var(--rfa-link)}
${LAGE} .sx-meter-bahn{background:var(--rfa-weich)}
${LAGE} .sx-meter-fuell{background:var(--rfa-ok)}
${LAGE} .sx-meter-w{color:var(--rfa-leise)}
${LAGE} .sx-meter-w b{color:var(--rfa-tinte)}

/* Deine Aufgaben : le Kompass replié, sous un filet ; Deine Ziele ; Mehr */
${LAGE} .sx-alle{margin:0;padding:4px 20px 8px;border-top:1px solid var(--rfa-weich)}
${LAGE} .sx-alle-knopf{min-height:44px;font-size:var(--fs-md);font-weight:600;color:var(--rfa-tinte)}
${LAGE} .sx-ziele .lage-ziele-liste>li{min-height:0;padding:14px 20px;border-top-color:var(--rfa-weich);font-size:var(--fs-lg);color:var(--rfa-tinte)}
${LAGE} .sx-ziele .lage-ziele-liste .fns{font-size:var(--fs-sm);color:var(--rfa-leise)}
${LAGE} .sx-ziele>.btn-ghost{${GHOST};margin:0 20px 16px;font-size:13.5px}
${LAGE} .sx-mehr-knopf{min-height:56px;padding:0 20px;border-radius:0}
${LAGE} .sx-mehr-knopf:hover{background:var(--rfa-papier)}
${LAGE} .sx-mehr-t{font-size:var(--fs-lg);font-weight:650;color:var(--rfa-tinte)}
${LAGE} .sx-mehr-wer{font-size:var(--fs-md);color:var(--rfa-leise)}
${LAGE} .sx-mehr-inhalt{padding:0 20px 20px}

/* HOTFIX 13.11.2026 (Prod, Telefon, Inhaber) — les cartes SMART allumées ce matin (Ketten CH7, Fristen-Ketten CH8,
   Radar CH6, Staffelstab CH4) : la carte porte padding:0 (ci-dessus) et chaque enfant son propre polster ; leurs
   enfants (bouton nu, ligne sans .sx-tun-zeile, .kf-item, .lage-h, .jd-*) n'en avaient pas → collés au bord, bouton
   gris natif. Même polster que les autres cartes (20 px, 16 px au téléphone), aspect seulement, aucun texte. */
${LAGE} .lage-ketten>button.sx-alle-knopf{${GHOST};min-height:44px;margin:4px 20px 16px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}
${LAGE} .lage-ketten>button.sx-alle-knopf:hover{background:var(--rfa-papier)}
${LAGE} .lage-ketten>button.sx-alle-knopf:focus-visible{outline:2px solid var(--rfa-gold);outline-offset:2px}
${LAGE} .lage-fristketten .sx-tun-li{display:flex;flex-direction:column;gap:10px;padding:14px 20px}
${LAGE} .lage-fristketten .kf-item{box-shadow:none;border-color:var(--rfa-weich);background:var(--rfa-papier);color:var(--rfa-tinte)}
${LAGE} .lage-fristketten .kf-item-g{font-size:13px;color:var(--rfa-leise)}
${unter(LAGE, ".lage-radar>.lage-h,.lage-relais>.lage-h")}{display:flex;align-items:center;margin:0;padding:16px 20px;border-bottom:1px solid var(--rfa-weich);font-size:17px;font-weight:650;line-height:1.3;letter-spacing:0;text-transform:none;color:var(--rfa-tinte)}
${unter(LAGE, ".lage-radar>p,.lage-relais>p")}{margin:0;padding:16px 20px;font-size:13px;color:var(--rfa-leise)}
${unter(LAGE, ".lage-radar>.jd-liste>li,.lage-relais>.jd-liste>li")}{padding:12px 20px;font-size:14px;color:var(--rfa-tinte)}
${unter(LAGE, ".lage-radar>.jd-liste>li+li,.lage-relais>.jd-liste>li+li")}{border-top:1px solid var(--rfa-weich)}
@media (max-width:759px){
${LAGE} .lage-ketten>button.sx-alle-knopf{margin:4px 16px 14px}
${unter(LAGE, ".lage-fristketten .sx-tun-li,.lage-radar>.lage-h,.lage-relais>.lage-h,.lage-radar>p,.lage-relais>p,.lage-radar>.jd-liste>li,.lage-relais>.jd-liste>li")}{padding-left:16px;padding-right:16px}
}

/* HOTFIX 13.11.2026 (Prod, Telefon, Inhaber) — « Josan warnt vor » : la carte vit HORS de .sx.start-seite (sœur de la
   Lage, data-anker lage.tor), donc sans aucun polster de la Lage. Une carte, un groupe par nature, lignes courtes. */
.shell .josan-vorwarnung{${KARTE};margin:0 0 16px;padding:0;overflow:hidden}
.shell .josan-vorwarnung .jv-kopf{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0;padding:16px 20px;border-bottom:1px solid var(--rfa-weich)}
.shell .josan-vorwarnung .jv-kopf .sx-h{margin:0;font-size:17px;font-weight:650;line-height:1.3;letter-spacing:0;text-transform:none;color:var(--rfa-tinte)}
.shell .josan-vorwarnung .sx-zaehler{${CHIP};min-width:0;background:var(--rfa-bad-fl);color:var(--rfa-bad)}
.shell .josan-vorwarnung .jv-gruppe{padding:14px 20px}
.shell .josan-vorwarnung .jv-gruppe+.jv-gruppe{border-top:1px solid var(--rfa-weich)}
.shell .josan-vorwarnung .jv-gruppe-kopf{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.shell .josan-vorwarnung .jv-text{font-size:15px;font-weight:650;line-height:1.35;color:var(--rfa-tinte)}
.shell .josan-vorwarnung .jv-liste{list-style:none;margin:8px 0 0;padding:0}
.shell .josan-vorwarnung .jv-zeile{display:flex;justify-content:space-between;gap:8px;padding:6px 0;font-size:13.5px;line-height:1.4;color:var(--rfa-leise);overflow-wrap:break-word}
.shell .josan-vorwarnung .jv-zeile+.jv-zeile{border-top:1px solid var(--rfa-weich)}
.shell .josan-vorwarnung .jv-n{color:var(--rfa-tinte)}
.shell .josan-vorwarnung .jv-namen{min-width:0;overflow-wrap:break-word}
.shell .josan-vorwarnung .jv-mehr>summary{min-height:44px;display:flex;align-items:center;font-size:13.5px;font-weight:600;color:var(--rfa-tinte);cursor:pointer}
.shell .josan-vorwarnung .jv-mehr>summary:focus-visible{outline:2px solid var(--rfa-gold);outline-offset:2px}
.shell .josan-vorwarnung .jv-aktionen{display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px;margin-top:10px}
.shell .josan-vorwarnung .jv-oeffnen{${GHOST};min-height:44px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}
.shell .josan-vorwarnung .jv-oeffnen:hover{background:var(--rfa-papier)}
.shell .josan-vorwarnung .jv-oeffnen:focus-visible{outline:2px solid var(--rfa-gold);outline-offset:2px}
@media (max-width:759px){
.shell .josan-vorwarnung .jv-kopf,.shell .josan-vorwarnung .jv-gruppe{padding-left:16px;padding-right:16px}
}

/* ==== 02 · JOSAN-ASSISTENT : le fil sur papier, la question en bulle de nuit, la réponse en carte ==== */
${ASSI}{${KARTE};max-width:none;gap:14px;padding:0 24px;background:var(--rfa-papier)}
${ASSI} .ja-buehne{gap:10px;margin:0 -24px;padding:16px 20px;background:var(--rfa-karte)}
${ASSI} .ja-marke-gross{width:40px;height:40px;border:0;border-radius:12px;background:var(--rfa-nacht);color:var(--rfa-gold);font-size:var(--fs-md)}
${ASSI} .ja-titel{font-size:17px;font-weight:650;letter-spacing:0;line-height:1.3;color:var(--rfa-tinte)}
${ASSI} .ja-beruf{margin:0;font-size:12.5px;letter-spacing:0;text-transform:none;color:var(--rfa-leise)}
${ASSI} .ja-reiter{margin:-14px -24px 0;padding:0 20px;border-bottom:1px solid var(--rfa-weich);background:var(--rfa-karte)}
${ASSI} .ja-reit{font-size:var(--fs-md);font-weight:600;color:var(--rfa-leise)}
${ASSI} .ja-reit-an{font-weight:650;color:var(--rfa-tinte);border-bottom-color:var(--rfa-gold)}
${ASSI} .ja-faden{gap:14px;padding-top:6px}
${ASSI} .ja-briefing{align-self:center;font-size:11.5px;font-weight:400;letter-spacing:.08em;color:var(--rfa-leise)}
${ASSI} .ja-frage{max-width:72%;padding:12px 16px;border-radius:18px 18px 4px 18px;background:var(--rfa-nacht);color:var(--rfa-nacht-tx);font-size:14.5px;line-height:1.45}
${ASSI} .ja-frage .ja-ic{color:var(--rfa-nacht-tx)}
${ASSI} .ja-antwort{align-self:stretch;max-width:none;gap:10px;padding:14px 18px;border:1px solid var(--rfa-linie);border-radius:4px 18px 18px 18px;background:var(--rfa-karte);box-shadow:none;font-size:14.5px;line-height:1.5;color:var(--rfa-tinte)}
${ASSI} .ja-kopf{font-size:14.5px;font-weight:700;line-height:1.5;color:var(--rfa-tinte)}
${ASSI} .ja-karte{border:1px solid var(--rfa-weich);border-radius:12px;background:var(--rfa-papier)}
${ASSI} .ja-quelle{color:var(--rfa-leise)}
${ASSI} a.ja-quelle,${ASSI} button.ja-quelle{${CHIP};height:26px;border:1px solid var(--rfa-linie);background:var(--rfa-papier);color:var(--rfa-link)}
${ASSI} .ja-chip{${GHOST};min-height:34px;border-radius:999px;font-size:13px}
${ASSI} .ja-chip:hover{background:var(--rfa-papier)}
/* « Verstanden » : le mot et sa valeur dans le flux du texte (« GEMEINT: wer », pas « GEMEINT : wer » — l'écart de la puce s'insérait avant les deux-points) */
${ASSI} .ja-vst-chip{gap:0}
${ASSI} .ja-btn{${GHOST};min-height:34px}
${ASSI} .ja-btn:hover:not(:disabled){background:var(--rfa-papier)}
${ASSI} .ja-btn-stark{${PRIM}}
${ASSI} .ja-btn-stark:hover:not(:disabled){background:var(--rfa-gold-hoch)}
${ASSI} .ja-eingabe{gap:10px;margin:0 -24px;padding:14px calc(56px + var(--sp-4)) 14px 20px;border-top:1px solid var(--rfa-weich);background:var(--rfa-karte)} /* M8 21.11 : la réserve du bouton flottant Josan (GF-15, styles.js l. 19229) était annulée ici — « Fragen » passait dessous ; sous 620 px la règle du bas reprend la main */
${ASSI} .ja-inp{min-height:44px;padding:0 16px;border:1px solid var(--rfa-feld);border-radius:12px;background:var(--rfa-papier);color:var(--rfa-tinte);font-size:14px}
${ASSI} .ja-inp:hover:not(:disabled):not(:focus){border-color:var(--rfa-leise)}
${ASSI} .ja-eingabe .ja-btn{min-height:44px;font-size:14px}
${ASSI} .ja-fuss{margin:0 -24px;padding:0 20px 14px;background:var(--rfa-karte);font-size:13px;color:var(--rfa-leise)}
${ASSI} .jah-h{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--rfa-leise)}
${ASSI} .jah-zeile{border-color:var(--rfa-weich)}
${ASSI} .jaa-zeile{border-color:var(--rfa-weich);border-radius:12px;background:var(--rfa-karte)}
@media (max-width:620px){
  ${LAGE} .sx-gruss{font-size:26px} /* planche 82 (TelLage, 390 px) : le salut à 26 px */
${ASSI}{padding:0 14px}
${unter(ASSI, ".ja-buehne,.ja-eingabe,.ja-fuss")}{margin-inline:-14px;padding-inline:14px}
${ASSI} .ja-reiter{margin:-14px -14px 0;padding:0 14px}
${unter(ASSI, ".ja-frage,.ja-antwort")}{max-width:100%}
${unter(ASSI, ".ja-btn,.ja-chip,.ja-reit")}{min-height:44px}
}

/* tablette et doigt : les gestes d'une réponse et « Ja, ausführen / Nein » ont 44 px, pas 34 (23.12.) */
@media (max-width:1024px),(pointer:coarse){
${unter(ASSI, ".ja-btn,.ja-chip")}{min-height:44px}
}

/* Le Katalog sous le Josan-Assistent : les « Vorschläge » de la planche, une carte de lignes */
${KAT}{gap:16px}
${KAT} .kat-titel{font-size:var(--fs-3xl);font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--rfa-tinte)}
${KAT} .kat-sub{font-size:var(--fs-md);color:var(--rfa-leise)}
${KAT} .kat-suche{min-height:44px;padding:0 16px;border:1px solid var(--rfa-feld);border-radius:12px;background:var(--rfa-karte);color:var(--rfa-tinte)}
${KAT} .kat-suche:hover:not(:disabled):not(:focus){border-color:var(--rfa-leise)}
${KAT} .kat-gruppe{${KARTE};gap:0}
${KAT} .kat-gruppe-titel{margin:0;padding:14px 18px;border-bottom:1px solid var(--rfa-weich);font-size:17px;font-weight:650;color:var(--rfa-tinte)}
${KAT} .kat-liste{gap:0}
${KAT} .kat-zeile{align-items:center;gap:12px;padding:12px 18px;border:0;border-radius:0;background:var(--rfa-karte)}
${KAT} .kat-zeile+.kat-zeile{border-top:1px solid var(--rfa-weich)}
${KAT} .kat-zeile:hover{background:var(--rfa-papier)}
${KAT} .kat-marke{${CHIP};height:20px;padding:0 8px;font-size:var(--fs-xxs);letter-spacing:.06em;text-transform:uppercase}
${KAT} .kat-marke-frage{background:var(--rfa-info-fl);color:var(--rfa-info)}
${KAT} .kat-marke-auftrag{background:var(--rfa-warn-fl);color:var(--rfa-warn)}
${KAT} .kat-satz{font-size:13.5px;color:var(--rfa-tinte)}
${KAT} .kat-klick{color:var(--rfa-tinte);text-decoration:none}
${KAT} .kat-klick:hover{color:var(--rfa-link);text-decoration:underline}
${KAT} .kat-hinweis{color:var(--rfa-leise)}

/* ==== 03 · ENTSCHEIDUNGEN : le titre de la planche, la file en cartes, liseré d'or ==== */
${EF}{gap:16px;max-width:none;color:var(--rfa-tinte)}
${EF} .ef-kopf{gap:12px;padding:0 0 4px;background:var(--grund);align-items:center}
${EF} .ef-h3{font-size:24px;font-weight:700;letter-spacing:-.02em;line-height:1.1;color:var(--rfa-tinte)}
${EF} .ef-sub{margin-top:3px;font-size:13.5px;color:var(--rfa-leise)}
/* le filtre : le segment de la planche (.seg) */
${EF} .ef-filter{gap:0;padding:3px;border:1px solid var(--rfa-linie);border-radius:10px;background:var(--rfa-papier)}
${EF} .ef-f{min-height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--rfa-leise);font-size:13px;font-weight:600;box-shadow:none}
${EF} .ef-f:hover{color:var(--rfa-tinte)}
${EF} .ef-f-an{background:var(--rfa-karte);color:var(--rfa-tinte);box-shadow:var(--rfa-seg-schatten)}
${EF} .ef-f-z{color:var(--rfa-leise)}
${EF} .ef-liste{gap:16px}
/* la carte d'une décision : le filet d'or de la planche, l'en-tête crème */
${EF} .ef-e{display:flex;flex-direction:column;flex-shrink:0;gap:14px;padding:0 18px 16px;border:1px solid var(--rfa-gold);border-radius:20px;background:var(--rfa-karte);box-shadow:var(--rfa-schatten)}
${EF} .ef-e-stumm{border-color:var(--rfa-linie);background:var(--rfa-karte)}
${EF} .ef-e-kopf{align-items:center;gap:10px;margin:0 -18px;padding:14px 18px;border-bottom:1px solid var(--rfa-weich);border-radius:19px 19px 0 0;background:var(--rfa-creme)}
${EF} .ef-e-stumm .ef-e-kopf{background:var(--rfa-papier)}
${EF} .ef-e-t{font-size:16px;font-weight:650;color:var(--rfa-tinte)}
${EF} .ef-chip{${CHIP}}
${EF} .ef-rot{background:var(--rfa-bad-fl);color:var(--rfa-bad)}
${EF} .ef-orange{background:var(--rfa-warn-fl);color:var(--rfa-warn)}
${EF} .ef-grau{background:var(--rfa-neu-fl);color:var(--rfa-neu)}
${EF} .ef-zahl{${CHIP};background:var(--rfa-neu-fl);color:var(--rfa-neu)}
${EF} .ef-obj{border-radius:999px;border-color:var(--rfa-linie);background:var(--rfa-papier);color:var(--rfa-tinte)}
${EF} .ef-grund{font-size:13px;line-height:1.5;color:var(--rfa-tinte)}
/* les cases « Lage / Warum offen / Empfehlung » : papier, filet doux, sourcil en capitales */
${EF} .ef-betroffen{padding:12px;border:1px solid var(--rfa-weich);border-radius:12px;background:var(--rfa-papier)}
${EF} .ef-betroffen-t{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--rfa-leise)}
${EF} .ef-gitter{gap:12px}
${EF} .ef-paar{gap:4px;padding:12px;border:1px solid var(--rfa-weich);border-radius:12px;background:var(--rfa-papier)}
${EF} .ef-paar>dt{font-size:11.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--rfa-leise)}
${EF} .ef-paar>dd{margin:0;font-size:13px;line-height:1.5}
${EF} .ef-w{color:var(--rfa-tinte)}
${EF} .ef-schicht{color:var(--rfa-link)}
${EF} .ef-akt{gap:8px}
${EF} .ef-btn{${GHOST}}
${EF} .ef-btn:hover:not(:disabled){background:var(--rfa-papier)}
${EF} .ef-btn-stark{border-color:var(--rfa-ok);background:var(--rfa-ok);color:var(--rfa-ok-knopf-tx);font-size:13.5px;font-weight:650}
${EF} .ef-btn-stark:hover:not(:disabled){border-color:var(--rfa-ok);background:var(--rfa-ok);color:var(--rfa-ok-knopf-tx)}
${EF} .ef-box{border-radius:12px;border-color:var(--rfa-linie);background:var(--rfa-papier)}
${EF} .ef-box-f{border:1px solid var(--rfa-feld);border-radius:10px;background:var(--rfa-karte);color:var(--rfa-tinte)}
${EF} .ef-box-f:hover:not(:disabled):not(:focus){border-color:var(--rfa-leise)}
${EF} .ef-fuss{border-top-color:var(--rfa-weich);font-size:12.5px;color:var(--rfa-leise)}
${EF} .ef-fuss-r{color:var(--rfa-link)}
${EF} .ef-leer{border-radius:12px;border:1px dashed var(--rfa-knopf);color:var(--rfa-leise)}
@media (max-width:620px){
${EF} .ef-e{padding:0 14px 14px;border-radius:16px}
${EF} .ef-e-kopf{margin:0 -14px;padding:12px 14px;border-radius:15px 15px 0 0}
${EF} .ef-f{min-height:44px}
${EF} .ef-btn{min-height:44px}
}
/* == ANKER-css-seite-lage == À 1024 px la barre latérale laisse 692 px : les deux cartes « Heute im
   Einsatz » et « Jetzt erledigen » côte à côte (392 et 280 px) coupaient les mots en plein milieu
   (« Zweibrüc-ken », « Leistungsnach-weise »). Jusqu à 1279 px elles se suivent, chacune pleine largeur ;
   à partir de 1280 px, la grille 7/5 de la maison revient. */
@media (min-width:1024px) and (max-width:1279px){
${LAGE} .sx-raster:not(.sx-raster-eins){grid-template-columns:minmax(0,1fr)}
}
/* HOTFIX 13.11.2026 (propriétaire, contrôle visuel nav37 @ac4659d5b8) — trois défauts de la Lage :
   ① le bouton J (.jd-knopf, fixe, 56 px à 16 px du bas et de la droite) couvrait la colonne de droite (chevron de
     « Leistungsnachweise einholen ») et la fin de la page : la Lage garde à droite et en bas la place du bouton,
     dès qu'il flotte sur la page (au téléphone, ≤ 430 px, il loge dans la barre du bas : rien à réserver) ;
   ② ≥ 1280 px : « Heute im Einsatz » s'étirait à la hauteur de « Jetzt erledigen » (~110 px vides) : chaque carte
     de la grille garde sa propre hauteur ;
   ③ ≤ 759 px : la règle du téléphone des lignes (16 px) était posée AVANT la règle de base (20 px) et perdait ;
     les lignes de « Heute zuerst » sortaient à 20 px, son en-tête et son bilan du soir à 16 px. Reposée après. */
@media (min-width:431px){
${LAGE}{padding-right:calc(56px + var(--sp-2));padding-bottom:calc(56px + var(--sp-4) + var(--sp-2))}
}
${LAGE} .sx-raster>*{align-self:start}
@media (max-width:759px){
${LAGE} .sx-tun-zeile{padding:12px 16px;gap:12px}
}
/* ---- fin ANKER-css-seite-lage ---- */
/* A7 (défaut ancien, train 39 ; passe écran nav37 visuel-38) — le bloc « Entwurf » de la carte de commande
   (AuftragKarte) rend une liste libellé · valeur (<dl>) qu'aucune règle ne visait : retrait du navigateur
   (40 px sur dd), libellé et valeur sur deux lignes. Une ligne par paire, libellé à gauche, valeur à droite,
   sans retrait ; la valeur peut aller à la ligne. Rien d'autre de la carte ne change. */
.jab dl{margin:0;display:flex;flex-direction:column;gap:4px}
.jab dl>div{display:grid;grid-template-columns:minmax(5.5em,max-content) minmax(0,1fr);column-gap:12px}
.jab dt{margin:0;font-size:var(--fs-sm);color:var(--tx-muted)}
.jab dd{margin:0;min-width:0;overflow-wrap:break-word;color:var(--tx-body)}
/* CSS-BUERO · 23.12.2026 (ordre du Chef) — LE ROND « J » NE COUVRE JAMAIS UN BOUTON (src/lib/smart/josanPlatz.js). Quand il y a quelque
   chose à toucher à sa place, il devient petit et se range dans la marge de droite ; le nombre reste un point, le titre dit tout. */
@media (min-width:768px){
 .jd-knopf{transition:transform .18s ease}
 .jd-knopf.jd-knopf.jd-knopf-klein{width:2rem;height:2rem;min-width:0;min-height:0;padding:0;box-shadow:var(--sh-1)}
 .jd-knopf-klein>:not(.jd-zahl){transform:scale(.8)}
 .jd-knopf-klein .jd-zahl.jd-zahl{top:-.125rem;right:-.125rem;min-width:0;width:.625rem;height:.625rem;padding:0;font-size:0}
}
@media (prefers-reduced-motion:reduce){.jd-knopf{transition:none}}
`;
