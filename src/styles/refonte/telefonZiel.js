// 08.11.2026 · B.css-mobile (LAUF 4) — LA CIBLE DU POUCE SUR TÉLÉPHONE, rendue à la couche refonte.
//
// MESURE (dev local, ?demo=dispo, Administrator, 360×640, Chromium tactile) : la bande des modules
// (.zentrale-glied), les boutons-liens (.linkbtn), les boutons des Bereiche et de la tête de module,
// les btn-ghost / btn-dark d'Unterkunft et de Material font 40 px de haut, parfois 28 à 36 px —
// sous le plancher de 44 px que la maison écrit dans --tap (styles.js) et que sa règle globale
// « ≤ 820 px : button, .linkbtn, .btn… { min-height:44px } » pose déjà. La refonte, posée en
// dernier et plus spécifique, l'écrasait : soit par des tailles de bureau sans @media, soit par des
// blocs téléphone écrits à 40 px (« TÉLÉPHONE AU DOIGT … font 40 px »).
//
// LA CURE, une seule et à la source : on relit les feuilles de la refonte, on retient chaque règle
// qui touche un GESTE sur téléphone avec une hauteur en px sous 44, et on la reprend, même sélecteur
// donc même spécificité, dans un bloc téléphone posé APRÈS tout le reste, à var(--tap). Rien n'est
// écrit à la main : une règle de 40 px ajoutée demain est reprise d'elle-même. Le bureau ne bouge pas.
// Hors champ, par consigne : la messagerie (kommunikation.js) et l'app MA (maapp.js), que A corrige.
const GESTE = /^(?:[a-z]*)?(?:[.#[:\w-][^\s>+~]*)?(?:button|\.linkbtn|\.btn(?:-[\w-]+)?|\.zentrale-glied|\.mod-bereich|\.filebtn|summary)(?![\w-])/;
const TELEFON_MEDIA = "@media (max-width:820px),(pointer:coarse) and (max-height:500px)";

function regeln(css) {
  const out = []; const stapel = []; let puffer = ""; let i = 0;
  const s = css.replace(/\/\*[\s\S]*?\*\//g, "");
  while (i < s.length) {
    const c = s[i];
    if (c === "{") {
      const kopf = puffer.trim(); puffer = "";
      if (kopf.startsWith("@")) { stapel.push(kopf); i++; continue; }
      const ende = s.indexOf("}", i);
      out.push([stapel.join(" "), kopf, s.slice(i + 1, ende)]);
      i = ende + 1; continue;
    }
    if (c === "}") { stapel.pop(); puffer = ""; i++; continue; }
    puffer += c; i++;
  }
  return out;
}
// Le bloc s'applique-t-il sur un téléphone (portrait 320–430, paysage jusqu'à 932) ?
function telefon(media) {
  if (!media) return true;
  if (/print/.test(media) || /hover:\s*hover/.test(media)) return false;
  const min = media.match(/min-width:\s*(\d+)px/);
  if (min && +min[1] > 430) return false;
  return true;
}
// Le sujet d'un sélecteur (sa dernière composante) est-il un geste ? Les pseudo-éléments n'en sont pas.
function geste(teil) {
  if (/::?(before|after|placeholder|marker)/.test(teil)) return false;
  const sujet = teil.trim().split(/\s*[\s>+~]\s*/).pop() || "";
  return GESTE.test(sujet);
}
const KLEIN = (decl, prop) => {
  const m = decl.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*(\\d+(?:\\.\\d+)?)px`));
  return m && +m[1] < 44 ? +m[1] : null;
};

/** Les règles « geste sous 44 px sur téléphone » d'une feuille : [{ sel, hoehe, breite }]. */
export function zuKlein(css) {
  const rot = [];
  for (const [media, sel, decl] of regeln(css)) {
    if (!telefon(media)) continue;
    const teile = sel.split(",").filter(geste);
    if (!teile.length) continue;
    const h = KLEIN(decl, "height"), mh = KLEIN(decl, "min-height");
    if (h === null && mh === null) continue;
    const w = KLEIN(decl, "width");
    rot.push({ sel: teile.join(","), hoehe: h !== null, breite: w !== null && h !== null && w === h });
  }
  return rot;
}

/** Le bloc téléphone qui rend 44 px (var(--tap)) à chaque geste trouvé. */
export function telefonZiel(css) {
  const rot = zuKlein(css);
  if (!rot.length) return "";
  const z = rot.map(({ sel, hoehe, breite }) =>
    `${sel}{min-height:var(--tap)${hoehe ? ";height:var(--tap)" : ""}${breite ? ";width:var(--tap);min-width:var(--tap)" : ""}}`);
  return `${TELEFON_MEDIA}{${z.join("")}}`;
}

// LE TÉLÉPHONE COUCHÉ (568×320, 844×390…) : sa largeur dépasse 620/640/820 px, donc les règles de BUREAU
// (min-width:621/641/821 px) s'y appliquent et posent 28–38 px aux gestes. La hauteur, elle, dit le
// téléphone : sous 500 px de haut avec un doigt, la cible du pouce redevient le plancher. Un min-height
// l'emporte sur un height fixe, donc il suffit. Pour passer au-dessus des sélecteurs de bureau de la maison
// sans les réécrire un par un, la règle porte un « :not(#tel-quer) » (poids d'un identifiant, aucun élément
// n'a cet id) au lieu d'un !important (A 08.11 : le plafond p2 des !important reste à 99 ; aucun sélecteur
// de bureau n'utilise d'identifiant ni de !important sur min-height/min-width). Bureau (souris) et tablette debout
// ne bougent pas. Les champs (input, select) aussi : on y pose le doigt. Le lien DANS une phrase d avertissement
// (.warn-gross>.linkbtn, display:inline) garde sa ligne : c est l exception du lien dans le texte.
// Hors champ : la messagerie (rf-komm*) et Dispo-Team (dt-*), que A corrige.
const QUER_GESTE = "button,[role=button],.btn,.btn-ghost,.btn-prim,.btn-dark,.linkbtn:not(.warn-gross>.linkbtn),.iconbtn,.chip,.filebtn,summary,select,input:not([type=checkbox],[type=radio],[type=range],[type=hidden],[type=color])";
const HORS = ":not(:where([class*=rf-komm],[class*=dt-tab],.dispoteam) *)";
// 13.11.2026 · M3 (W9 pour le 37, cause du rouge ziele-44-browser du 36) — LES CIBLES DE L'INTERRUPTEUR smart.ziele_44.
// La Lage (« Tagesplan öffnen », .sx-link, 32 px) et les gestes du Josan Assistant ont leur feuille à eux, posée par
// l'interrupteur (src/modules/smart/zieleStil.js) : « AUS = les écrans sont ceux d'aujourd'hui ». Les cures tactiles de
// ce fichier les agrandissaient SANS l'interrupteur. Elles les laissent donc à lui ; tout le reste est inchangé.
// :where() a un poids nul : la spécificité des règles ne bouge pas. Banc : __tests__/w9-ziele44-aus.test.js.
export const ZIELE_44_EIGEN = [".sx.start-seite .sx-link", ".ja-reiter>button", ".ja.ja-gross .ja-chip", ".ja.ja-gross .ja-btn", ".ja.ja-gross .jar-btn"];
const ZIELE_44_AUSSER = `:not(:where(${ZIELE_44_EIGEN.join(",")}))`;
const ZIELE_44_SUJET = /(?:\.sx-link|\.ja-chip|\.ja-btn|\.jar-btn|\.ja-reiter\s*>\s*button)$/;
export const TELEFON_QUER_CSS = `@media (pointer:coarse) and (max-height:500px){`
  + `.shell:not(#tel-quer) .main :is(${QUER_GESTE})${HORS},.shell:not(#tel-quer) .side-nav :is(button),.shell:not(#tel-quer) .main>.mainbar :is(.mbt,.nbell,.tut-anstoss)`
  + `{min-height:var(--tap)}`
  + `.shell:not(#tel-quer) .main>.mainbar :is(.mbt,.nbell){min-width:var(--tap)}}`;

// 12.11.2026 · M2.reste-non-fait (403 tactile, rnf-403-tactile.json @ae9bd587f0) — LA MÊME CURE SUR TOUT ÉCRAN TACTILE.
// MESURE (hasTouch+isMobile, pointer:coarse, 375 et 1024 px, 9 profils) : ~110 gestes de module sous 44 px, surtout
// à 1024 (tablette, iPad) : là, le bloc téléphone ci-dessus ne vaut plus (max-width:820px) et les peaux posent leurs
// hauteurs de BUREAU (blocs min-width:821px, 28–40 px) par-dessus le plancher coarse de la maison (bueroEcrans.js),
// de sélecteur plus faible. On reprend donc chaque geste sous 44 px, QUEL QUE SOIT son bloc (sauf impression,
// hover:hover et pointer:fine, qui ne parlent pas au doigt), même sélecteur, sous @media (pointer:coarse), à
// var(--tap). Le sujet d'un geste est plus large qu'au téléphone : boutons, [role=button], summary, et toute classe
// btn-* ou *-btn / *-chip / *-knopf (ef-btn, pa2-chip…) ; une pastille décorative (chip-dot, *-ic) n'en est pas.
// Souris : rien ne change. Le bloc téléphone d'avant reste tel quel, en tête.
const GESTE_TABLET_TAG = /^(?:button|summary|a)(?=$|[.#[:])/;
const GESTE_TABLET_KLASSE = /^(?:btn(?:-[\w-]+)?|[\w-]+-(?:btn|chip|knopf)|chip|linkbtn|iconbtn|filebtn|zentrale-glied|mod-bereich)$/;
function gesteTablet(teil) {
  if (/::?(before|after|placeholder|marker)/.test(teil)) return false;
  const sujet = teil.trim().split(/\s*[\s>+~]\s*/).pop() || "";
  if (GESTE_TABLET_TAG.test(sujet) || /\[role=["']?button/.test(sujet)) return true;
  return (sujet.match(/\.[\w-]+/g) || []).some((k) => GESTE_TABLET_KLASSE.test(k.slice(1)));
}
// Les virgules d'un :is( … ) / :where( … ) / :not( … ) ne séparent pas deux sélecteurs : on coupe au premier niveau.
function teileOben(sel) {
  const out = []; let tiefe = 0; let start = 0;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === "(" || c === "[") tiefe++;
    else if (c === ")" || c === "]") tiefe--;
    else if (c === "," && tiefe === 0) { out.push(sel.slice(start, i)); start = i + 1; }
  }
  out.push(sel.slice(start));
  return out;
}
function tablet(media) {
  if (!media) return true;
  return !/print|hover:\s*hover|pointer:\s*fine/.test(media);
}

/** Les règles « geste sous 44 px » qui valent sur un écran tactile, bureau compris : [{ sel, hoehe, breite }]. */
export function zuKleinTablet(css) {
  const rot = []; const gesehen = new Set();
  for (const [media, sel, decl] of regeln(css)) {
    if (!tablet(media)) continue;
    const teile = teileOben(sel).filter(gesteTablet).filter((x) => !ZIELE_44_SUJET.test(x.trim()));
    if (!teile.length) continue;
    const h = KLEIN(decl, "height"), mh = KLEIN(decl, "min-height");
    if (h === null && mh === null) continue;
    const w = KLEIN(decl, "width");
    const s = teile.join(",");
    const schluessel = s + (h !== null ? "|h" : "") + (w !== null && h !== null && w === h ? "|w" : "");
    if (gesehen.has(schluessel)) continue;
    gesehen.add(schluessel);
    rot.push({ sel: s, hoehe: h !== null, breite: w !== null && h !== null && w === h });
  }
  return rot;
}

/** Le bloc (pointer:coarse) qui rend 44 px (var(--tap)) à chaque geste trouvé. */
export function tabletZiel(css) {
  const rot = zuKleinTablet(css);
  if (!rot.length) return "";
  const z = rot.map(({ sel, breite }) =>
    `${sel}{min-height:var(--tap)${breite ? ";min-width:var(--tap)" : ""}}`);
  return `@media (pointer:coarse){${z.join("")}}`;
}

// 12.11.2026 · M2.reste-non-fait (403 tactile, famille 2) — LA CURE GÉNÉRIQUE DU COUCHÉ, SUR TOUT ÉCRAN TACTILE.
// tabletZiel ne voit que les règles dont le sujet DIT « bouton » ; les gestes stylés ailleurs (styles.js, wochenplan.js :
// button.wm-luecken-zahl 32, Früh/Spät 32, datencenter.blick 38, assistent.beispiel 34, ‹ › 32×32, « Tag » 26×44…) restaient
// sous 44 px au doigt (rnf-403-tactile.json @ae9bd587f0). Même forme que TELEFON_QUER_CSS (gestes de .main, poids d'un
// identifiant, aucun !important), sans la condition de hauteur : sur tout écran tactile, hauteur ET largeur au jeton.
// Les liens à classe de bouton (a.btn-wa, a.ca-btn) en sont. Souris : rien. Coque (.side) : lot suivant.
export const TABLET_GESTE_CSS = `@media (pointer:coarse){`
  + `.shell:not(#tel-tablet) .main :is(a[class*=btn],${QUER_GESTE})${HORS}${ZIELE_44_AUSSER}{min-height:var(--tap);min-width:var(--tap)}}`;

// 12.11.2026 · M2.reste-non-fait (403 tactile, la COQUE, après le RENDU W9 de smart-f3) — le menu latéral et son pied
// (menue-eintrag-* 40, ordnung 36, profils 40, Hell/Dunkel et A−/A+ 32×32, « Standard ▾ » 34, « Abmelden » 34 au doigt,
// rnf-403-tactile.json @ae9bd587f0) : même cure générique que .main, sur .side. Souris : rien.
export const TABLET_COQUE_CSS = `@media (pointer:coarse){`
  + `.shell:not(#tel-tablet) .side :is(a[class*=btn],${QUER_GESTE}){min-height:var(--tap);min-width:var(--tap)}}`;
