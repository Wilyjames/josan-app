// ============================================================
//  LE BALAYAGE DES RANGÉES FLEX — 01.10.2026 (Wortlaut 308).
//
//  POURQUOI CET INSTRUMENT EXISTE. Wilfrid, capture de son téléphone à
//  l'appui : « Ca par exemple c est une honte », puis « il y a tellement d
//  endroit dans l app avec le meme defaut... c est deprimant ». Le défaut de
//  la capture était UNE ligne de la feuille de style, corrigée le même jour.
//  Mais sa phrase pose la vraie question : combien d'autres ? Un coup d'œil ne
//  les trouvera pas, et quatre bancs « responsive » étaient verts pendant que
//  son écran était illisible — ils mesuraient la coquille et les media
//  queries, aucun ne regardait l'intérieur d'une rangée. UN VERT QUI NE
//  REGARDE PAS L'ENDROIT DU DÉFAUT N'EST PAS UN VERT.
//
//  ============================================================
//  CE QU'IL MESURE, et uniquement cela.
//
//  ① LA COLONNE SANS PLANCHER. Dans une rangée flex, une colonne qui POUSSE
//    (`flex:1`, donc base 0) et dont la cascade ne pose AUCUN plancher de
//    largeur se laisse comprimer jusqu'à la largeur d'une lettre dès que ses
//    voisins sont larges. C'est le défaut de la capture, mot pour mot.
//  ② LA LARGEUR FIXE DANS UNE RANGÉE. Une classe qui pose `width:<n>px` à
//    l'intérieur d'une rangée flex ne rétrécit pas : sur un téléphone, elle
//    pousse ses voisins hors de l'écran ou force un défilement horizontal.
//
//  ============================================================
//  CE QU'IL NE FAIT PAS, et le dire est la moitié de sa valeur.
//
//  Il ne corrige rien. Il lit la SOURCE (feuille de style + JSX), pas un
//  rendu : il ne connaît ni la largeur d'un glyphe, ni le texte qu'une
//  variable portera. Il peut donc CRIER À TORT — une rangée dont tous les
//  enfants sont courts n'a pas besoin de plancher — mais il ne peut pas TAIRE
//  un cas : toute colonne sans plancher voisine d'un bouton y figure. Un
//  faux rouge se ferme en nommant le cas ; un faux vert, lui, ne se voit pas,
//  et c'est pour cela que ce sens-là est choisi.
//
//  Et il ne dit jamais « vert » pour ce qu'il n'a pas regardé : une rangée
//  construite par une variable (`className={x}`) est comptée comme NON LUE,
//  pas comme saine.
//
//  USAGE :
//    node scripts/v10/gardes/flex-zeilen-sweep.mjs            — le compte
//    node scripts/v10/gardes/flex-zeilen-sweep.mjs --liste    — chaque cas
//    node scripts/v10/gardes/flex-zeilen-sweep.mjs --json     — le registre
// ============================================================
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import { resolveur } from "../../../src/__tests__/_kaskade.js";

/** LE SEUIL D UNE LARGEUR FIXE, CALCULÉ ET NON DEVINÉ. Deux colonnes côte à
 *  côte doivent tenir sur le plus petit téléphone de la maison, 320 px, une
 *  fois retirés l écart de la rangée (11 px) et les marges du cadre (32 px) :
 *  il reste 277 px, donc 138 px par colonne. Au-delà, deux colonnes poussent
 *  la rangée hors de l écran. D où 140. Une icône de 40 px ou un champ de
 *  120 px n est donc pas un défaut, et ne vient pas noyer la liste. */
const BREITE_SCHWELLE = 140;

const ici = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ici, "..", "..", "..");
const SRC = join(RACINE, "src");

// ------------------------------------------------------------
//  CE QUE LA FEUILLE DE STYLE DÉCLARE
// ------------------------------------------------------------

/** La feuille, telle que l'app la sert. Elle est un gabarit : on l'évalue
 *  plutôt que de la lire au texte, sinon les jetons resteraient littéraux. */
async function feuille() {
  const mod = await import(new URL("../../../src/styles.js", import.meta.url).href);
  return mod.css;
}

/** Les trois vocabulaires : les rangées, les colonnes qui poussent, les
 *  largeurs fixes. Un sélecteur composé ne compte que par sa DERNIÈRE classe,
 *  celle qui porte l'élément. */
function vokabular(css) {
  const wurzel = postcss.parse(css);
  const reihen = new Set(), wachs = new Set(), fest = new Map(), boden = new Map();
  wurzel.walkRules((r) => {
    const d = {};
    r.walkDecls((x) => { d[x.prop] = String(x.value).trim(); });
    for (const sel of r.selectors) {
      const stueck = sel.trim().split(/\s+|>/).filter(Boolean);
      const letzte = stueck[stueck.length - 1] || "";
      const kl = [...letzte.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
      if (!kl.length) continue;
      const k = kl[kl.length - 1];
      // UNE RANGÉE, PAS UN BOUTON. `display:flex` à lui seul désigne 918
      // classes dans cette maison, boutons compris : un filtre aussi large
      // trouve une rangée au-dessus de n'importe quelle ligne et noie le
      // vrai cas. La rangée qui nous occupe est celle qui ENVELOPPE
      // (`flex-wrap:wrap`) — c'est l'idiome de `.drow`, celui de la capture.
      if ((d.display === "flex" || d.display === "inline-flex")
        && /wrap/.test(d["flex-wrap"] || d["flex-flow"] || "")) reihen.add(k);
      if (d.flex === "1" || d["flex-grow"] === "1" || /^1\s/.test(d.flex || "")) wachs.add(k);
      // UNE LARGEUR FIXE N'EST UN DÉFAUT QUE SI ELLE PÈSE. Une icône de
      // 40 px ne pousse personne hors d'un téléphone de 320 ; une colonne de
      // 150 px, oui. Le seuil est écrit, pas deviné : en dessous de 120 px,
      // trois de ces colonnes tiennent encore dans la largeur d'un téléphone.
      if (d.width && /^\d+px$/.test(d.width) && Number.parseInt(d.width, 10) >= BREITE_SCHWELLE) fest.set(k, d.width);
      // LE PLANCHER : tout `min-width` qui n'est ni 0 ni auto. On garde le
      // sélecteur ENTIER, parce qu'un plancher posé dans un contexte
      // (`.stk .drow .grow`) ne vaut pas dans un autre — leçon du 01.10, où
      // une règle plus forte reposait le défaut dans le territoire.
      if (d["min-width"] && !/^(0|auto)$/.test(d["min-width"])) {
        if (!boden.has(k)) boden.set(k, []);
        boden.get(k).push(sel.trim());
      }
    }
  });
  return { reihen, wachs, fest, boden };
}

// ------------------------------------------------------------
//  CE QUE LES ÉCRANS EN FONT
// ------------------------------------------------------------

const jsxDateien = (wo, aus = []) => {
  for (const n of readdirSync(wo)) {
    const p = join(wo, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") jsxDateien(p, aus); continue; }
    if (/\.jsx$/.test(n)) aus.push(p);
  }
  return aus;
};

const klassenVon = (zeile) => {
  const m = /className="([^"]*)"/.exec(zeile);
  return m ? m[1].split(/\s+/).filter(Boolean) : null;
};

/** La rangée qui contient cette ligne : la classe de rangée la plus proche
 *  AU-DESSUS, dans une fenêtre bornée. `null` quand on n'en trouve pas. */
function reiheUeber(zeilen, i, reihen, fenster = 14) {
  for (let k = i - 1; k >= 0 && k >= i - fenster; k--) {
    const kl = klassenVon(zeilen[k]);
    if (!kl) continue;
    const treffer = kl.find((c) => reihen.has(c));
    if (treffer) return { klasse: treffer, zeile: k + 1 };
  }
  return null;
}

/** Y a-t-il un bouton dans la rangée, autour de cette ligne ? C'est lui qui
 *  rend l'écrasement visible : un voisin large et incompressible. */
function buttonsUm(zeilen, i, fenster = 14) {
  let n = 0;
  for (let k = Math.max(0, i - fenster); k < Math.min(zeilen.length, i + fenster); k++) {
    n += (zeilen[k].match(/<button\b/g) || []).length;
  }
  return n;
}

/** La ligne porte-t-elle du TEXTE ? Une colonne qui ne contient que des
 *  composants ne s'écrase pas de la même façon ; le défaut mesuré est celui
 *  d'une PHRASE. */
const traegtText = (zeile) => /tt\(\s*["'`]/.test(zeile) || /">[^<>{}]{12,}</.test(zeile);

/**
 *  LE PLANCHER SE RÉSOUT DANS LA CASCADE, ET L ABSENCE N EST PAS UN DÉFAUT.
 *
 *  Calibrage du 01.10, et c est le plus important des quatre : une colonne
 *  sans `min-width` déclaré n a PAS de défaut, parce que la valeur par défaut
 *  de CSS est `auto`, c est-à-dire la largeur du contenu minimal — un bouton
 *  ne descend donc jamais sous son libellé. Le défaut de la capture venait
 *  d un `min-width:0` ÉCRIT, qui retire ce plancher naturel.
 *
 *  En comptant l absence comme un manque, cet instrument accusait des boutons
 *  (`.btn-ghost`) qui ne s écrasent pas : 27 cas sur un seul fichier, tous
 *  faux. On résout donc la valeur GAGNANTE pour la pile [rangée, colonne], et
 *  on ne retient que le zéro explicite.
 */
const BODEN_CACHE = new Map();
function bodenNull(R, reihe, klassen, breite = 375) {
  const spalte = Array.isArray(klassen) ? klassen.join(".") : klassen;
  // Une résolution parcourt toute la feuille : sans mémoire, le balayage
  // refaisait le même calcul des centaines de fois (189 s mesurées).
  const schluessel = `${reihe}|${spalte}|${breite}`;
  if (BODEN_CACHE.has(schluessel)) return BODEN_CACHE.get(schluessel);
  // TOUTES LES CLASSES DE L ÉLÉMENT, ensemble : un élément n a qu UN
  // `min-width`, résolu sur sa pile entière. En résolvant classe par classe,
  // cet instrument accusait un élément `class="sec-t no-print"` par sa classe
  // utilitaire alors que l autre lui donnait son plancher — cinquième
  // calibrage, même famille d erreur que le deuxième.
  const pile = [{ tag: "div", classes: [reihe], attrs: {} },
    { tag: "span", classes: Array.isArray(klassen) ? klassen : [klassen], attrs: {} }];
  const m = R.rechnen(pile, { breite });
  const min = m.get("min-width");
  const r = !!min && String(min.wert).trim() === "0";
  BODEN_CACHE.set(schluessel, r);
  return r;
}

function balayage({ reihen, wachs, fest }, R) {
  const faelle = [];
  for (const p of jsxDateien(SRC)) {
    const rel = relative(RACINE, p).replace(/\\/g, "/");
    const zeilen = readFileSync(p, "utf8").split("\n");
    for (let i = 0; i < zeilen.length; i++) {
      const z = zeilen[i];
      const kl = klassenVon(z);
      if (!kl) {
        // UNE CLASSE CALCULÉE N'EST PAS UNE CLASSE SAINE : on la compte comme
        // non lue, jamais comme verte.
        if (/className=\{/.test(z) && /<(div|span|p)\b/.test(z)) {
          faelle.push({ art: "nicht_gelesen", datei: rel, zeile: i + 1, text: z.trim().slice(0, 90) });
        }
        continue;
      }
      const reihe = reiheUeber(zeilen, i, reihen);
      if (!reihe) continue;

      // ① la colonne qui pousse, sans plancher, à côté d'un bouton
      // UN ÉLÉMENT PORTE PLUSIEURS CLASSES, et il suffit que L UNE d elles
      // pose le plancher. Mesuré le 01.10 en calibrant : la ligne de la
      // capture porte `className="fns grow"`, les deux poussent, et seule
      // `grow` a reçu le plancher — en ne regardant que la première, cet
      // instrument accusait la ligne qui venait d être réparée. Un outil qui
      // accuse une correction est pire qu un outil muet.
      const wachsende = kl.filter((c) => wachs.has(c));
      // LE ZÉRO EXPLICITE, pas l absence : c est lui qui retire le plancher
      // naturel de CSS et laisse la colonne descendre sous son contenu. Et il
      // se résout sur TOUTES les classes de l élément, pas sur la première.
      const waechst = wachsende.length && bodenNull(R, reihe.klasse, kl) ? wachsende[0] : null;
      if (waechst && traegtText(z)) {
        const knoepfe = buttonsUm(zeilen, i);
        if (knoepfe > 0) {
          faelle.push({ art: "ohne_boden", datei: rel, zeile: i + 1, reihe: reihe.klasse,
            spalte: waechst, knoepfe, text: z.trim().slice(0, 90) });
        }
      }

      // ② la largeur fixe dans une rangée
      const starr = kl.find((c) => fest.has(c));
      if (starr) {
        faelle.push({ art: "feste_breite", datei: rel, zeile: i + 1, reihe: reihe.klasse,
          spalte: starr, breite: fest.get(starr), text: z.trim().slice(0, 90) });
      }
      // LA MÊME MESURE POUR UNE LARGEUR ÉCRITE À LA MAIN. Sans le seuil, cet
      // instrument comptait 308 cas dont la plupart étaient des champs de
      // 60 ou 90 px qui ne poussent personne : un bruit qui aurait fait
      // fermer la liste sans la lire.
      const inline = /style=\{\{[^}]*width:\s*["']?(\d+)/.exec(z);
      if (inline && Number.parseInt(inline[1], 10) >= BREITE_SCHWELLE) {
        faelle.push({ art: "feste_breite", datei: rel, zeile: i + 1, reihe: reihe.klasse,
          spalte: "(style)", breite: inline[1] + "px", text: z.trim().slice(0, 90) });
      }
    }
  }
  return faelle;
}

export async function flexZeilen() {
  const css = await feuille();
  const v = vokabular(css);
  const faelle = balayage(v, resolveur(css));
  const je = (art) => faelle.filter((f) => f.art === art);
  const proDatei = {};
  for (const f of faelle) {
    if (f.art === "nicht_gelesen") continue;
    proDatei[f.datei] = (proDatei[f.datei] || 0) + 1;
  }
  return {
    erzeugtAm: new Date().toISOString(),
    quelle: "scripts/v10/gardes/flex-zeilen-sweep.mjs",
    vokabular: { reihen: v.reihen.size, wachsend: v.wachs.size, festeBreiten: v.fest.size },
    summe: { ohneBoden: je("ohne_boden").length, festeBreite: je("feste_breite").length,
      nichtGelesen: je("nicht_gelesen").length, dateien: Object.keys(proDatei).length },
    proDatei,
    faelle: faelle.filter((f) => f.art !== "nicht_gelesen"),
  };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const r = await flexZeilen();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(r, null, 1));
  } else if (process.argv.includes("--liste")) {
    for (const f of r.faelle) {
      console.log(`${f.art.padEnd(13)} ${f.datei}:${f.zeile}  rangée .${f.reihe}  ${f.spalte ? "." + f.spalte : ""}`
        + (f.knoepfe ? `  (${f.knoepfe} bouton(s))` : "") + (f.breite ? `  ${f.breite}` : ""));
    }
    console.log(JSON.stringify(r.summe));
  } else {
    console.log(JSON.stringify({ vokabular: r.vokabular, summe: r.summe }, null, 1));
    const pires = Object.entries(r.proDatei).sort((a, b) => b[1] - a[1]).slice(0, 10);
    for (const [d, n] of pires) console.log(String(n).padStart(4) + "  " + d);
  }
}
