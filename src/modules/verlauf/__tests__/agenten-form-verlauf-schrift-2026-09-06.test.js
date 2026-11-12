// ============================================================
//  FORME — « VERLAUF — WER HAT WAS GETAN : retravaille le texte, la police »
//  (le propriétaire, 06.09.2026, 03 h 40).
//
//  CE QUE CE BANC JUGE, et que le banc voisin `agenten-format-verlauf-view`
//  ne jugeait pas : celui-là fige le CONTRAT des sondes (quelles cellules
//  existent, dans quel ordre). Celui-ci fige la LECTURE — la structure d'une
//  ligne, la famille, les tailles, les graisses, l'alternance et la carte du
//  téléphone. Les deux se lisent ensemble ; aucun des deux ne se désarme.
//
//  LE DÉFAUT MESURÉ, DANS LA FEUILLE :
//   ① TROIS TAILLES SE DISPUTAIENT UNE MÊME LIGNE — l'acte en --fs-md,
//      l'heure et le domaine en --fs-xs, la personne en --fs-xxs. Rien ne
//      disait laquelle était LA ligne, et une colonne de cent cinquante
//      entrées se descend d'une seule taille.
//   ② L'HEURE CRIAIT (800), L'ACTE CHUCHOTAIT (700). L'horodatage situe ;
//      le verbe est le seul mot fort de la ligne.
//   ③ DEUX INTERLETTRAGES restaient dans ce territoire (.vlf-akt : .1px ;
//      .vlf-korrigiert : .2px), alors que le propriétaire les a fait retirer le
//      05.09 (« les textes sont moches »).
//   ④ LE « QUI » POUVAIT N'ÊTRE QU'UNE ADRESSE. Le banc n°128 en garde la
//      preuve écrite : `personText({name:"wilfried_r@yahoo.fr"})` rend
//      l'adresse. L'écran qui prouve « qui a fait quoi » nommait donc une
//      boîte aux lettres.
//   ⑤ LA CIBLE ARRIVAIT EN DERNIER — après le motif, les conséquences et
//      les renvois de correction : on ne pouvait pas lire d'un coup d'œil
//      sur QUOI l'homme avait agi.
//
//  Lecture de SOURCE et de CSS, jamais de rendu : `VerlaufView` ne montre
//  ses lignes qu'après deux effets asynchrones, et `renderToStaticMarkup`
//  n'exécute aucun effet (même raison que `n129-n130` et le banc de format).
//  La règle du « qui », elle, s'APPELLE : elle vit dans `../wer.js`, hors de
//  l'écran, exactement pour que ce banc ne se contente pas de « code lu ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { css, C, FS_SKALA } from "../../../styles.js";
import { werName, werMail, istNurMail } from "../wer.js";
import { aktionLabel } from "../aktionen.js";

const VUE = readFileSync(new URL("../components/VerlaufView.jsx", import.meta.url), "utf8");
// Le corps rendu seul : l'en-tête du fichier cite d'anciennes lignes de
// journal, elles ne sont pas du JSX.
const RENDU = VUE.slice(VUE.indexOf("return (", VUE.indexOf("if (laedt)")));
// Une entrée du journal, de son ouverture au bouton « Mehr anzeigen ».
// (la borne ne peut pas être `{gefiltert.length > limit` : le compteur
//  `.vlf-zahl` porte la même condition, bien AVANT la première entrée.)
const LIGNE = RENDU.slice(RENDU.indexOf('className="vlf-e"'), RENDU.indexOf('className="vlf-mehr'));
// La source sans son récit : ce fichier CITE dans ses commentaires le repli
// bricolé d'avant K-1676 et d'anciennes lignes de journal.
const CODE = VUE.replace(/^[ \t]*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

// ---- LECTURE DE LA FEUILLE : chaque règle, son sélecteur, son corps ----
// Les commentaires partent D'ABORD : la feuille en contient qui CITENT des
// règles entières (« .sec-b{padding:17px 20px} »), et un récit ne se juge
// pas — sans quoi le balayage y trouverait des règles fantômes.
const BLATT = css.replace(/\/\*[\s\S]*?\*\//g, "");
// Le motif rend les règles INTERNES d'un @media aussi bien que celles du
// premier niveau : un corps ne peut pas contenir d'accolade.
const REGELN = [...BLATT.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map((m) => ({ wahl: m[1].replace(/\s+/g, " ").trim(), korpus: m[2], stelle: m.index }));
const VLF = REGELN.filter((r) => /\.vlf-/.test(r.wahl));
const waehler = (r) => r.wahl.split(",").map((s) => s.trim());
const dekl = (korpus, name) =>
  [...korpus.matchAll(new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`, "g"))].map((m) => m[1].trim());
/** La règle du territoire pose-t-elle cette valeur-là sur ce sélecteur ? */
const hatDekl = (w, name, wert) =>
  VLF.some((r) => waehler(r).includes(w) && dekl(r.korpus, name).includes(wert));
/** La DERNIÈRE valeur que la feuille pose pour `name` sur ce sélecteur. */
const letzteDekl = (w, name) => {
  let wert = null;
  for (const r of REGELN) if (waehler(r).includes(w)) for (const v of dekl(r.korpus, name)) wert = v;
  return wert;
};
/** La position de la DERNIÈRE règle qui pose `name` — celle qui gagne. */
const letzteStelle = (test, name) => {
  let s = -1;
  for (const r of REGELN) if (test(r) && dekl(r.korpus, name).length) s = Math.max(s, r.stelle);
  return s;
};
/**
 * Le corps du @media QUI CONTIENT cette règle-là, accolades comptées.
 * Ni « jusqu'au prochain } » (qui ferait croire qu'une règle posée APRÈS le
 * bloc est dedans), ni le DERNIER bloc du même en-tête : la feuille en
 * compte plusieurs par largeur, un par territoire, et d'autres s'en ajoutent.
 */
const medienBlock = (kopf, regel) => {
  for (const m of BLATT.matchAll(new RegExp(kopf.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"))) {
    let tiefe = 0;
    for (let k = m.index + kopf.length - 1; k < BLATT.length; k++) {
      if (BLATT[k] === "{") tiefe++;
      else if (BLATT[k] === "}" && --tiefe === 0) {
        const block = BLATT.slice(m.index, k + 1);
        if (block.includes(regel)) return block;
        break;
      }
    }
  }
  return "";
};

describe("① la ligne se lit dans UNE structure fixe, et toujours la même", () => {
  it("tête : heure · domaine · acte — dans cet ordre", () => {
    const tete = LIGNE.slice(LIGNE.indexOf('className="vlf-e-h"'), LIGNE.indexOf('className="vlf-e-m'));
    const i = (s) => tete.indexOf(s);
    expect(i("vlf-zeit")).toBeGreaterThan(-1);
    expect(i("vlf-dom"), "le domaine suit l'heure").toBeGreaterThan(i("vlf-zeit"));
    expect(i("vlf-akt"), "l'acte suit le domaine").toBeGreaterThan(i("vlf-dom"));
  });

  it("suite : qui · cible · avant → après — dans cet ordre", () => {
    const meta = LIGNE.slice(LIGNE.indexOf('className="vlf-e-m'), LIGNE.indexOf("{personText(e.grund) &&"));
    const i = (s) => meta.indexOf(s);
    expect(i("personText(e.akteur)"), "QUI ouvre la seconde ligne").toBeGreaterThan(-1);
    expect(i("vlf-ref"), "la CIBLE vient juste après QUI").toBeGreaterThan(i("personText(e.akteur)"));
    expect(i("vlf-wandel"), "AVANT → APRÈS ferme la ligne").toBeGreaterThan(i("vlf-ref"));
  });

  it("⑤ la cible ne se lit plus en fin de carte : elle n'est écrite qu'UNE fois", () => {
    expect((LIGNE.match(/className="fns vlf-ref"/g) || []).length,
      "un seul afficheur de bezugText par entrée").toBe(1);
    // …et elle est DANS la seconde ligne, pas après le motif ni les renvois.
    expect(LIGNE.indexOf("vlf-ref")).toBeLessThan(LIGNE.indexOf("{personText(e.grund) &&"));
  });
});

describe("② l'ACTE est un libellé, jamais un code brut", () => {
  it("l'écran rend `aktionLabel`, et ce libellé passe par tt()", () => {
    expect(RENDU).toContain("{aktionLabel(e.aktion)}");
    expect(VUE).toContain("const aktionLabel = (a) => aktionText(a, tt);");
    // le repli bricolé d'avant K-1676 n'est jamais revenu dans l'écran
    // (lu sur le CODE : l'en-tête du fichier le cite pour le raconter)
    expect(CODE, "aucun `replace(/_/g)` ne fabrique un libellé ici")
      .not.toMatch(/replace\(\s*\/_\/g/);
  });

  it("la table nomme vraiment les actes — deux codes réels, pris au hasard", () => {
    expect(aktionLabel("lohn_freigegeben", (s) => s)).toBe("Lohn freigegeben");
    expect(aktionLabel("antrag_archiviert", (s) => s)).toBe("Antrag archiviert");
    // un code que la table ne connaît pas reste lisible : il ne disparaît pas
    expect(aktionLabel("code_jamais_vu", (s) => s)).not.toBe("");
  });

  it("aucun code d'état ni JSON ne s'affiche en clair dans la ligne", () => {
    expect(LIGNE).not.toMatch(/JSON\.stringify/);
    // 15.10.2026 (LAUF 4, ANC1) — L'INVARIANT NE CHANGE PAS D'UN MOT : l'acte
    //  s'AFFICHE en libellé (`aktionLabel(e.aktion)`, VerlaufView.jsx:547) et
    //  jamais en code brut. Ce qui change est la LECTURE, parce qu'elle était
    //  plus large que son propre titre (« ne s'AFFICHE en clair ») : le regex nu
    //  attrapait aussi un ATTRIBUT, que personne n'affiche.
    //  POURQUOI UN ATTRIBUT EXISTE MAINTENANT : la rangée porte
    //  `data-anker="verlauf-zeile" data-wert={e.aktion}` (l.531) parce que les
    //  527 lecteurs `gesten[].lesen[]` du Drehbuch du LAUF 4 comparent leur
    //  `wert` au CODE d'action (« anschlag_geaendert », …), et que `wertPasst`
    //  ne lit que [text, data-wert, anzeige] (scripts/v10/lauf4/ecran/seite.mjs,
    //  `wertPasst` et l.264). Le libellé traduit ne peut pas servir : sans
    //  `data-wert`, ces 527 lectures sont aveugles.
    //  LE LOOKBEHIND NE DÉSARME RIEN : `{e.aktion}` reste interdit partout, SAUF
    //  en valeur d'attribut (un `=` juste avant). TÉMOIN QUE LA DIGUE MORD
    //  ENCORE, mesuré le 15.10 : rendre `{e.aktion}` comme TEXTE dans la rangée
    //  fait rougir cette assertion exacte, et le texte a été retiré ensuite.
    expect(LIGNE).not.toMatch(/(?<!=)\{e\.aktion\}/);
  });
});

describe("③ QUI : le nom de la personne, jamais une adresse seule", () => {
  it("le cas du n°128, celui que le journal porte pour toujours", () => {
    // personText({name:"wilfried_r@yahoo.fr"}) rend l'adresse : c'est écrit
    // dans le banc n°128. Voilà ce que l'écran en fait désormais.
    expect(werName("wilfried_r@yahoo.fr")).toBe("Wilfried R");
    expect(werMail("wilfried_r@yahoo.fr")).toBe("wilfried_r@yahoo.fr");
  });

  it("le point, le tiret et le plus séparent aussi un nom", () => {
    expect(werName("kevin.braun@josan.de")).toBe("Kevin Braun");
    expect(werName("nadine-roth@josan.de")).toBe("Nadine Roth");
    expect(werName("n.roth+verlauf@josan.de")).toBe("N Roth Verlauf");
  });

  it("un vrai nom passe INTACT, et il n'invente aucune adresse", () => {
    for (const n of ["Nadine Roth", "Administrator", "Geschäftsführung", "master"]) {
      expect(werName(n)).toBe(n);
      expect(werMail(n), "on ne fabrique pas une adresse").toBe("");
    }
    expect(istNurMail("Kevin Braun <k@josan.de>"), "une adresse noyée n'est pas une adresse seule")
      .toBe(false);
  });

  it("comme personText, ces deux-là ne tombent JAMAIS", () => {
    for (const v of [null, undefined, 0, "", "  ", "@", "a@b", {}, [], NaN]) {
      expect(typeof werName(v)).toBe("string");
      expect(typeof werMail(v)).toBe("string");
    }
  });

  it("l'écran s'en sert : le nom devant, l'adresse dessous et en petit", () => {
    expect(RENDU).toContain('<span className="vlf-wer-n">{werName(personText(e.akteur))}</span>');
    expect(RENDU).toContain('<span className="vlf-wer-m mono">{werMail(personText(e.akteur))}</span>');
    expect(VUE).toContain('import { werName, werMail } from "../wer.js";');
    // et les deux classes existent — une classe inventée ne fait rien
    expect(css).toContain(".vlf-wer-n{");
    expect(css).toContain(".vlf-wer-m{");
  });
});

describe("④ une seule famille de police — et le mono là où des signes s'alignent", () => {
  it("la ligne est dans la famille de la maison", () => {
    expect(css).toMatch(/\.vlf-liste \.vlf-e\{font-family:var\(--jf\)/);
  });

  it("l'heure, les valeurs d'un changement et l'adresse sont à chasse fixe", () => {
    for (const w of [".vlf-liste .vlf-zeit", ".vlf-liste .vlf-wandel", ".vlf-wer-m"])
      expect(hatDekl(w, "font-family", "var(--jf-mono)"), `${w} en mono`).toBe(true);
  });

  it("aucune règle du territoire ne nomme une AUTRE famille", () => {
    const fremd = [];
    for (const r of VLF)
      for (const f of dekl(r.korpus, "font-family"))
        if (!["var(--jf)", "var(--jf-mono)", "inherit"].includes(f)) fremd.push(`${r.wahl}: ${f}`);
    expect(fremd).toEqual([]);
  });
});

describe("⑤ les tailles sont sur l'échelle, et l'interlettrage a disparu", () => {
  it("aucune taille en dur : toutes les tailles du territoire sont des paliers", () => {
    const hors = [];
    for (const r of VLF)
      for (const g of dekl(r.korpus, "font-size"))
        if (!/^var\((--fs-[\w-]+)\)$/.test(g) || !(g.slice(4, -1) in FS_SKALA))
          hors.push(`${r.wahl}: font-size:${g}`);
    expect(hors).toEqual([]);
  });

  it("la ligne est en --fs-sm, le petit en --fs-xs, les puces en --fs-xxs", () => {
    expect(css).toMatch(/\.vlf-liste \.vlf-e\{[^}]*font-size:var\(--fs-sm\)/);
    expect(css).toMatch(/\.vlf-liste \.vlf-akt\{[^}]*font-size:var\(--fs-sm\)/);
    expect(css).toMatch(/\.vlf-liste \.vlf-e-m\{[^}]*font-size:var\(--fs-xs\)/);
    expect(css).toMatch(/\.vlf-liste \.vlf-dom\{[^}]*font-size:var\(--fs-xxs\)/);
  });

  it("③ plus AUCUN interlettrage dans le territoire — les deux qui restaient sont partis", () => {
    const reste = [];
    for (const r of VLF)
      for (const l of dekl(r.korpus, "letter-spacing"))
        if (!/^(0|normal)$/.test(l)) reste.push(`${r.wahl}: letter-spacing:${l}`);
    expect(reste, "un interlettrage se RETIRE, il ne se compense pas").toEqual([]);
    expect(css, "le .1px de l'acte n'est plus dans la feuille")
      .not.toContain(`.vlf-akt{font-size:var(--fs-md);color:${C.ink};letter-spacing`);
    expect(css, "ni le .2px du renvoi de correction").not.toContain(`color:${C.amber};letter-spacing`);
  });
});

describe("⑥ la graisse : 600 à l'acte, normale partout ailleurs", () => {
  it("l'acte pèse 600 — et c'est la DERNIÈRE graisse qui lui soit posée", () => {
    expect(letzteDekl(".vlf-liste .vlf-akt", "font-weight")).toBe("600");
    const akt = letzteStelle((r) => waehler(r).some((s) => /\.vlf-akt$/.test(s)), "font-weight");
    const b = letzteStelle((r) => waehler(r).includes(".b"), "font-weight");
    expect(akt, "la règle de l'acte ferme la cascade — .b (800) ne la reprend pas")
      .toBeGreaterThan(b);
  });

  it("② l'heure ne crie plus : elle a le poids du reste de la ligne", () => {
    expect(letzteDekl(".vlf-liste .vlf-zeit", "font-weight")).toBe("400");
    const alle = letzteStelle((r) => waehler(r).some((s) => /\.vlf-zeit$/.test(s)), "font-weight");
    const meine = letzteStelle((r) => waehler(r).includes(".vlf-liste .vlf-zeit"), "font-weight");
    expect(alle, "aucune règle plus bas ne rend son 800 à l'horodatage").toBe(meine);
  });
});

describe("⑦ les chiffres s'alignent et l'interligne ne bouge pas", () => {
  it("chiffres tabulaires sur la ligne, sur l'heure et sur les valeurs", () => {
    for (const w of [".vlf-liste .vlf-e", ".vlf-liste .vlf-zeit", ".vlf-liste .vlf-wandel"])
      expect(hatDekl(w, "font-variant-numeric", "tabular-nums"), w).toBe(true);
    // l'écran garde la classe `mono` de la maison sur l'horodatage
    expect(RENDU).toContain('className="vlf-zeit w150 mono"');
  });

  it("un seul interligne dans la carte : 1,4", () => {
    const hors = [];
    for (const r of VLF)
      for (const h of dekl(r.korpus, "line-height"))
        if (!/^(1\.4|normal|inherit)$/.test(h) && /\.vlf-liste/.test(r.wahl))
          hors.push(`${r.wahl}: line-height:${h}`);
    expect(hors).toEqual([]);
    expect(css).toMatch(/\.vlf-liste \.vlf-e\{[^}]*line-height:1\.4/);
  });
});

describe("⑧ une ligne sur deux se pose, et chacune garde son filet", () => {
  it("l'alternance est un ivoire de la palette — jamais une couleur inventée", () => {
    expect(css).toContain(`.vlf-liste .vlf-e:nth-child(even){background:${C.paper}}`);
    expect(css, "et son pendant sombre")
      .toMatch(/\[data-theme=dark\] \.vlf-liste \.vlf-e:nth-child\(even\)\{background:#/);
  });

  it("le filet de 1 px n'a pas été retiré au passage", () => {
    expect(css).toMatch(new RegExp(`\\.vlf-e\\{background:#fff;border:1px solid ${C.line}`));
  });
});

describe("⑨ sous 640 px, chaque ligne devient une carte (data-l)", () => {
  it("la feuille pose la grammaire data-l de la maison — et SOUS 640 px", () => {
    // Le bloc se lit accolades comptées : « jusqu'au prochain } » ferait
    // croire qu'une règle est dans un @media alors qu'elle est après lui.
    const block = medienBlock("@media(max-width:640px){",
      ".vlf-liste .vlf-e [data-l]:before{content:attr(data-l)");
    expect(block, "l'étiquette se lit dans l'attribut, et SOUS 640 px").not.toBe("");
    expect(block, "et chaque fait prend sa ligne")
      .toContain(".vlf-liste .vlf-e-h,.vlf-liste .vlf-e-m{display:grid");
    expect(css, "l'étiquette n'apparaît PAS sur le grand écran")
      .not.toMatch(/^\.vlf-liste \.vlf-e \[data-l\]:before/m);
  });

  it("l'écran porte l'étiquette des deux faits qui perdent leur colonne", () => {
    expect(RENDU).toContain('data-l={tt("Uhrzeit")}');
    expect(RENDU).toContain('data-l={tt("Aktion")}');
    expect(RENDU).toContain('data-l={tt("Änderung")}');
    // toute étiquette passe par tt() — six langues, aucune exception
    for (const m of RENDU.matchAll(/data-l=\{([^}]*)\}/g))
      expect(m[1].trim(), `étiquette non traduite : ${m[1]}`).toMatch(/^tt\("/);
  });

  it("l'heure reste EN TÊTE jusqu'au téléphone — elle ne repart plus en fin de ligne", () => {
    expect(css).toMatch(/@media\(max-width:760px\)\{[\s\S]*?\.vlf-liste \.vlf-zeit\{[^}]*order:0/);
  });
});

describe("⑩ ce que ce travail n'avait pas le droit de déplacer", () => {
  it("le titre de la section est intact — une sonde le lit mot pour mot", () => {
    expect(RENDU).toContain('<span className="sec-t">{tt("VERLAUF — WER HAT WAS GETAN")}</span>');
  });

  it("les cellules que lisent les sondes existent toutes", () => {
    for (const c of ["vlf-zeit", "vlf-dom", "vlf-akt", "vlf-e-m", "vlf-wandel", "vlf-ref", "vlf-such"])
      expect(RENDU, `cellule ${c}`).toContain(c);
  });

  it("aucune couleur, aucune taille, aucune largeur n'est écrite dans l'écran", () => {
    expect(VUE).not.toMatch(/style=\{\{/);
    expect(VUE).not.toMatch(/fontSize|fontWeight|letterSpacing/);
    expect(VUE).not.toMatch(/#[0-9a-fA-F]{3,8}\b(?![0-9a-fA-F])/);
  });

  it("chaque teinte neuve du territoire a son pendant sombre", () => {
    for (const w of [".vlf-liste .vlf-zeit", ".vlf-liste .vlf-akt"])
      expect(css, `${w} en thème sombre`).toContain(`[data-theme=dark] ${w}{color:#`);
    expect(css).toContain("[data-theme=dark] .vlf-liste .vlf-e [data-l]:before{color:#");
    // …et une classe neuve qui ne pose AUCUNE couleur n'a rien à redire au
    // thème sombre : elle hérite des deux thèmes à la fois. L'adresse recule
    // donc par la TAILLE et la chasse, jamais par une opacité — à 9 px, .78
    // sur le beige de la puce tombe à 3,3:1, sous la règle 13 de la maison.
    for (const r of REGELN.filter((x) => /\.vlf-wer-/.test(x.wahl)))
      expect(dekl(r.korpus, "opacity"), `${r.wahl} : un ton n'est pas une opacité`).toEqual([]);
    expect(css).toContain(".vlf-wer-n{font-weight:600}");
  });
});
