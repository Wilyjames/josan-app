// ============================================================
//  INSTRUMENT · K-1827 — L'ŒIL JUGEAIT L6 CONTRE UNE COULEUR QUE PERSONNE
//  NE VOIT. Reparation du 03.09.2026 (soir, correcteur R01+R23+R24+instrument).
//
//  LE FAIT (mesure du couloir B a l'ecran, sonde
//  scripts/v10/tmp/_couloir-b-l6-video.mjs, rapport
//  docs/AUTOPILOT/V10/OEIL-L6-VIDEO-2026-09-03.json) : sur l'ecran public,
//  11 textes sur 11 ont une <video> peinte SOUS eux et pour AUCUN elle
//  n'est un ancetre — .jg-video est un FRERE, z-index 0, avec 3 a 6 voiles
//  semi-transparents entre elle et le texte. `fondDe` ne remontait que les
//  ANCETRES : la video n'etait sur aucun de ces chemins, la remontee la
//  traversait sans la voir et s'arretait sur div.jg-root = rgb(10,21,35).
//  Resultat : 9 textes sur 11 juges contre un fond jamais peint, et
//  TOUJOURS dans le sens de la surestimation ; et `L6_sans_fond` rendait 0
//  sur les trois cellules alors que l'en-tete de oeil.mjs promet depuis
//  toujours « sur image ou video la mesure est impossible sans
//  compositing : ces textes sont COMPTES (sansFond), jamais tus ».
//
//  CE BANC NE LIT PAS LE CODE : il EXECUTE `fondDe` telle qu'elle vit
//  aujourd'hui dans scripts/v10/oeil/oeil.mjs — la fonction est extraite du
//  script REELLEMENT envoye au navigateur (le litteral gabarit MESURE_LOIS
//  est evalue, jamais recopie a la main) et rejouee sur une pile qui
//  reproduit celle de l'ecran de connexion. On y remonte la loi d'AVANT
//  (remontee des seuls ancetres) a cote, pour montrer les deux verdicts
//  sur la MEME pile.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { istMessbar } from "../../scripts/v10/oeil/kontrast.mjs";

const OEIL = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "scripts", "v10", "oeil", "oeil.mjs"), "utf8");

// Le script tel que Chrome le recoit : le gabarit est EVALUE, pas relu.
function scriptEnvoyeAuNavigateur() {
  const tete = "const MESURE_LOIS = (estMobile) => ";
  const i = OEIL.indexOf(tete);
  expect(i, "le gabarit MESURE_LOIS vit toujours dans oeil.mjs").toBeGreaterThan(-1);
  const debut = i + tete.length;
  const fin = OEIL.indexOf("})()`;", debut);
  expect(fin, "le gabarit se ferme").toBeGreaterThan(debut);
  const gabarit = OEIL.slice(debut, fin + "})()`".length);
  return new Function("estMobile", `return ${gabarit};`)(false);
}

// Une declaration `const NOM = ...` prise a l'octet, par comptage d'accolades.
function extraire(source, nom) {
  const tete = `const ${nom} = `;
  const i = source.indexOf(tete);
  expect(i, `${nom} vit dans le script`).toBeGreaterThan(-1);
  let j = source.indexOf("{", i), n = 0;
  for (; j < source.length; j++) {
    if (source[j] === "{") n += 1;
    else if (source[j] === "}") { n -= 1; if (n === 0) break; }
  }
  return `${source.slice(i, j + 1)};`;
}

const SCRIPT = scriptEnvoyeAuNavigateur();

// ---------- une page de mensonge : la pile de l'ecran de connexion ----------
function noeud(tagName, style = {}, attrs = {}) {
  return {
    tagName: tagName.toUpperCase(),
    _style: { backgroundColor: "rgba(0, 0, 0, 0)", backgroundImage: "none", ...style },
    _attrs: attrs,
    parentElement: null,
    getAttribute(n) { return this._attrs[n] ?? null; },
    getBoundingClientRect() { return this._rect || { left: 100, top: 300, width: 200, height: 16, bottom: 316 }; },
  };
}

function ecranDeConnexion() {
  const html = noeud("html");
  const body = noeud("body");
  const jgRoot = noeud("div", { backgroundColor: "rgb(10, 21, 35)" });       // OPAQUE, mais pas peint sous le texte
  const video = noeud("video", {}, { poster: "/rail-bg.jpg" });               // FRERE, z-index 0
  const voile1 = noeud("div", { backgroundColor: "rgba(8, 16, 28, 0.68)" });
  const voile2 = noeud("div", { backgroundColor: "rgba(8, 16, 28, 0.5)" });
  const voile3 = noeud("div", { backgroundColor: "rgba(8, 16, 28, 0.86)" });
  const jgWrap = noeud("div");                                                // z-index 2, aucun fond propre
  const texte = noeud("div", { color: "rgb(126, 139, 156)", fontSize: "12px", fontWeight: "400" });
  body.parentElement = html; jgRoot.parentElement = body;
  video.parentElement = jgRoot; voile1.parentElement = jgRoot;
  voile2.parentElement = jgRoot; voile3.parentElement = jgRoot; jgWrap.parentElement = jgRoot;
  texte.parentElement = jgWrap;
  // L'ordre de PEINTURE, tel que le navigateur le rend (elementsFromPoint
  // va du dessus vers le dessous) : la video est au-dessus du fond de
  // .jg-root, et sous les trois voiles.
  const pile = [texte, jgWrap, voile3, voile2, voile1, video, jgRoot, body, html];
  return { html, body, jgRoot, video, jgWrap, texte, pile };
}

// Le bac a sable : document / getComputedStyle / window, rien d'autre.
function jouer(page, code, cible) {
  const document = {
    documentElement: page.html,
    elementsFromPoint: () => page.pile,
  };
  const getComputedStyle = (e) => e._style;
  const window = { innerWidth: 390, innerHeight: 844 };
  const corps = `${extraire(SCRIPT, "analyse")}\n${extraire(SCRIPT, "pilePeinte")}\n${extraire(SCRIPT, "fondDeLaPile")}\n${extraire(SCRIPT, "fondDe")}\n${code}`;
  return new Function("document", "getComputedStyle", "window", "cible", corps)(document, getComputedStyle, window, cible);
}

// La loi d'AVANT, remontee dans ce banc pour l'opposer sur la MEME pile :
// les seuls ancetres, exactement comme le faisait fondDe jusqu'a ce soir.
function loiDavant(e) {
  let a = e;
  while (a && a.tagName !== "HTML") {
    const c = a._style.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/);
    if (c && (c[4] === undefined ? 1 : parseFloat(c[4])) >= 0.99) return `rgb(${c[1]}, ${c[2]}, ${c[3]})`;
    a = a.parentElement;
  }
  return null;
}

describe("INSTRUMENT · K-1827 — le fond juge est celui qui est PEINT, pas celui qu'on remonte", () => {
  it("① reproduit le defaut : sur cette pile, la loi d'AVANT rend rgb(10,21,35) — un fond que personne ne voit", () => {
    const page = ecranDeConnexion();
    // La video n'est ancetre d'AUCUN texte : c'est toute la cause.
    let a = page.texte, vue = false;
    while (a) { if (a.tagName === "VIDEO") vue = true; a = a.parentElement; }
    expect(vue).toBe(false);
    expect(loiDavant(page.texte)).toBe("rgb(10, 21, 35)");
  });

  it("② REPARE — la loi d'AUJOURD'HUI voit la video et refuse de juger", () => {
    const page = ecranDeConnexion();
    const t = jouer(page, "return fondDe(cible);", page.texte);
    expect(t.fond).toBe(null);
    expect(t.cause).toBe("image_ou_video");
    expect(t.sur).toBe("video");
    expect(t.bild).toBe('url("/rail-bg.jpg")');
  });

  it("③ ce texte est donc COMPTE (sansFond) et non juge — la promesse de l'en-tete est enfin tenue", () => {
    const page = ecranDeConnexion();
    const t = jouer(page, "return fondDe(cible);", page.texte);
    // NODE le confirme avec la meme regle que L6 applique deja (kontrast.mjs) :
    // un url(...) n'est pas mesurable, donc le texte reste dans sansFond.
    expect(istMessbar(t.bild)).toBe(false);
  });

  it("④ contre-epreuve : la loi ne devient pas aveugle — un fond opaque reellement peint fait toujours foi", () => {
    const page = ecranDeConnexion();
    // meme ecran, sans video peinte sous le texte
    page.pile = page.pile.filter((n) => n.tagName !== "VIDEO");
    const t = jouer(page, "return fondDe(cible);", page.texte);
    expect(t.fond).toEqual({ r: 10, g: 21, b: 35, a: 1 });
    expect(t.cause).toBeUndefined();
  });

  it("⑤ repli : une boite vide (texte hors fenetre) retombe sur la remontee des ancetres, aucun cas perdu", () => {
    const page = ecranDeConnexion();
    page.texte._rect = { left: 0, top: 0, width: 0, height: 0, bottom: 0 };
    const t = jouer(page, "return fondDe(cible);", page.texte);
    expect(t.fond).toEqual({ r: 10, g: 21, b: 35, a: 1 });
  });

  it("⑥ garde : oeil.mjs lit la pile reellement peinte et n'est jamais revenu a la seule remontee", () => {
    expect(SCRIPT).toMatch(/elementsFromPoint/);
    expect(SCRIPT).toMatch(/pilePeinte/);
    expect(SCRIPT).toMatch(/fondDeLaPile/);
    // La cause reste nommee dans le rapport (acquis de la reparation de 20:30).
    expect(OEIL).toMatch(/L6_sans_fond_liste/);
  });
});
