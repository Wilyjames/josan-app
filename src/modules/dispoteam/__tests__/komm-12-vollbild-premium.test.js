// ============================================================
//  09.11.2026 · KOMM-12 — le plein écran de Team (Dispo) et la couleur voulue par le propriétaire.
//
//  Trois défauts du Vollbild, MESURÉS en local (Playwright, monde ?dev=dispo&welt=komm) avant la
//  correction, à 1280, 1440 et 1920 :
//   ① le rail des rubriques tenait dans la SEULE colonne de gauche — 551 px de boutons pour 458 de
//     place (clientWidth 458 / scrollWidth 551, aux trois largeurs) : trois rubriques, l'engrenage
//     et le profil sortaient du cadre, il fallait faire défiler une barre d'icônes. C'est l'icône
//     coupée au bord gauche de la capture de prod de le propriétaire ;
//   ② à 1920 le fil s'étalait sur 1406 px (bulles de 560) pendant que la liste restait à 460 ;
//   ③ le rond « J » de l'assistant (.jd-knopf, position fixe) se posait sur le coin droit de la
//     saisie — relevé à 1848×1008 pour une saisie de 487…1893 × 963…1065 (1920), et 1208×728 pour
//     487…1253 × 683…785 (1280).
//
//  Et la commande de couleur, mot pour mot : « en fait ça doit être multicolore / quand on ouvre la
//  messagerie on doit être inondé de couleur / mets bcp de dégradé », puis « le dégradé doit être
//  plus ou moins transparent », « le dégradé doit être léger », « plus transparent encore », et
//  « j'ai dit multicolore, pk toujours l'orange ? ».
//  Ce banc verrouille donc AUSSI : des nappes en dégradé, légères (aucun lavis de fond au-dessus de
//  20 % sur transparent), et portées par la couleur du fil (--c), pas par l'or seul.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CSS = readFileSync("src/modules/dispoteam/komm/kommRahmen.css", "utf8");
// le bloc KOMM-12 seul : les règles d'avant gardent leur propre histoire
const BLOC = CSS.slice(CSS.indexOf("09.11.2026 · KOMM-12"));

describe("KOMM-12 · Vollbild de Team (Dispo)", () => {
  it("① le rail prend toute la fenêtre en plein écran (il ne défile plus dans la colonne de gauche)", () => {
    expect(BLOC).toMatch(/html\[data-komm-voll\][^{]*#rail\{[^}]*grid-column:1 \/ -1/);
    expect(BLOC).toMatch(/html\[data-komm-voll\][^{]*#rail\{[^}]*overflow-x:visible/);
    // les trois colonnes descendent d'une rangée, sinon le fil passerait sous le rail
    for (const sel of ["#left", "#chat", "#right"]) {
      expect(BLOC).toContain(`html[data-komm-voll] #komm-maquette.teamapp ${sel}{grid-column:`);
      expect(BLOC).toMatch(new RegExp(`html\\[data-komm-voll\\][^{]*\\${sel}\\{[^}]*grid-row:2`));
    }
  });

  it("② au-delà de 1600 px, la liste respire et le fil garde une colonne de lecture", () => {
    const mq = BLOC.slice(BLOC.indexOf("@media (min-width:1600px)"));
    expect(mq.slice(0, 700)).toMatch(/grid-template-columns:clamp\(/);
    expect(mq.slice(0, 700)).toMatch(/#msgs,\s*\n?[^{]*\.comp\{padding-inline:max\(/);
  });

  it("③ le bouton « J » ne couvre plus la saisie en plein écran", () => {
    const m = /html\[data-komm-voll\] \.jd-knopf\{([^}]*)\}/.exec(BLOC);
    expect(m).toBeTruthy();
    const bas = /bottom:(\d+)px/.exec(m[1]);
    expect(bas).toBeTruthy();
    // la saisie mesure 102–116 px de haut + 14 px de marge du cadre : le bouton doit passer au-dessus
    expect(Number(bas[1])).toBeGreaterThanOrEqual(130);
  });
});

describe("KOMM-12 · plein écran au TÉLÉPHONE aussi", () => {
  it("« enlève dans la version mobile l'entête … par défaut en vollmodus » : l'attribut se pose sur tout écran", () => {
    const v = readFileSync("src/modules/dispoteam/komm/KommVollbild.jsx", "utf8");
    expect(v).toContain("const an = voll;");
    expect(v).not.toContain("const an = voll && bureau;");
    // 09.11 (le propriétaire : « il n'y a pas un bouton Zurück pour sortir du Vollbild sur le tel ») : la sortie est rendue PARTOUT,
    // marquée data-telefon au téléphone ; la cloche reste au bureau ; la CSS la place en tête de la liste au téléphone.
    expect(v).not.toContain("if (!bureau) return null;");
    expect(v).toMatch(/data-telefon=\{bureau \? undefined : ""\}/);
    expect(v).toMatch(/\{bureau && an && z\.glocke > 0 &&/);
    expect(CSS).toMatch(/\.km-voll\[data-telefon\]\{[^}]*position:absolute/);
    // ce que l'attribut masque : l'en-tête (mainbar), la bande Kommunikation, la barre latérale
    for (const sel of [".shell>.main>.mainbar", ".content>.zentrale", ".shell>.side"]) expect(CSS).toContain("html[data-komm-voll] " + sel);
  });
});

describe("KOMM-12 · plus rien de figé dans la liste", () => {
  it("« je ne veux plus que quelque chose reste figé. Tout doit défiler » : au téléphone toute la vue liste défile", () => {
    // un SEUL défileur, la vue entière (.app) : rubriques, titre, recherche, filtres partent avec les chats
    expect(BLOC).toMatch(/\.app\[data-view="list"\]\{overflow-y:auto/);
    expect(BLOC).toMatch(/\.app\[data-view="list"\]>#left>#clist\{flex:none;min-height:auto;max-height:none;overflow:visible\}/);
    expect(BLOC).toMatch(/\.app\[data-view="list"\]>#left\{height:auto;min-height:0;max-height:none;overflow:visible\}/);
  });
  it("au bureau, la colonne des chats défile d'un bloc (titre, recherche, filtres compris)", () => {
    expect(BLOC).toMatch(/@media \(min-width:721px\) and \(min-height:521px\)\{\s*#komm-maquette\.teamapp:not\(\[data-fluid\]\) #left\{overflow-y:auto/);
    expect(BLOC).toMatch(/#left>#clist\{flex:none;min-height:auto;overflow:visible\}/);
  });
});

describe("KOMM-12 · la couleur voulue par le propriétaire", () => {
  // les LAVIS de surface du bloc : color-mix(<teinte d'identité> N%,transparent) dans une déclaration
  // de fond. Hors du compte : les pilules PLEINES (un état choisi garde son contraste — filtre, sorte
  // de message, rubrique ouverte, envoi), le reflet blanc de leur haut, et le fondu du ⌄ d'une bulle.
  const PLEIN = /aria-pressed="true"|aria-current="true"|#go\{|\.chev\{|\.av\{|\.av>|>\.av/;
  const IDENTITE = /^var\(--(c\b|kc|kp-c[1-4]|akzent|tm-name-\d+|tm-bordeaux)/;
  const lavis = [];
  for (const regle of BLOC.split("}")) {
    if (PLEIN.test(regle)) continue;
    // la SEULE déclaration de fond, jusqu'au ; suivant : au-delà viennent les ombres et les filets,
    // qui ont le droit d'être plus francs qu'un lavis de surface.
    const d = /background(?:-image)?:((?:[^;{}]|\([^()]*(?:\([^()]*\)[^()]*)*\))*)/.exec(regle);
    if (!d || !/gradient\(/.test(d[1])) continue;
    for (const m of d[1].matchAll(/color-mix\(in srgb,([^,()]*(?:\([^()]*\))?[^,()]*) (\d+)%,transparent\)/g)) {
      const teinte = m[1].trim();
      if (!IDENTITE.test(teinte)) continue;
      lavis.push({ teinte, pct: Number(m[2]), regle: regle.slice(0, 60) });
    }
  }

  it("« mets bcp de dégradé » : les surfaces de l'écran portent des dégradés, pas des aplats", () => {
    expect(lavis.length).toBeGreaterThanOrEqual(30);
    for (const sel of ["#rail", "#chead", "#clist .row", "#msgs", ".comp", "#typeRow"])
      expect(BLOC).toMatch(new RegExp(`${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^{]*\\{[^}]*gradient\\(`));
  });

  it("« le dégradé doit être léger » puis « l'or … à 97 % transparent », « tendre vers le blanc » : or ≤ 3 %, le reste ≤ 5 %", () => {
    // seule la ligne OUVERTE de la liste garde un peu plus (on doit voir ce qui est choisi) : 14 % au plus
    const ouverte = (l) => /#clist \.row\[aria-current="true"\]/.test(l.regle);
    const or = lavis.filter((l) => /akzent|kp-c4/.test(l.teinte) && !ouverte(l) && l.pct > 3).map((l) => `${l.pct}% ${l.teinte} — ${l.regle}`);
    const reste = lavis.filter((l) => !/akzent|kp-c4/.test(l.teinte) && !ouverte(l) && l.pct > 5).map((l) => `${l.pct}% ${l.teinte} — ${l.regle}`);
    const sel = lavis.filter((l) => ouverte(l) && l.pct > 14).map((l) => `${l.pct}% ${l.teinte}`);
    expect(or).toEqual([]);
    expect(reste).toEqual([]);
    expect(sel).toEqual([]);
    // et le vieux fond crème/doré plein (KOMM-11) ne revient pas sous les lignes
    expect(BLOC).toMatch(/#clist \.row\[aria-current="true"\]\{background-color:transparent!important\}/);
  });

  it("« multicolore, pk toujours l'orange ? » : la couleur du fil porte l'écran, l'or n'est plus systématique", () => {
    const avecC = lavis.filter((l) => /--c\b|--kp-c1|--kp-c2|--kp-c3/.test(l.teinte)).length;
    const orSeul = lavis.filter((l) => /^var\(--akzent\)$/.test(l.teinte)).length;
    expect(avecC).toBeGreaterThan(orSeul);
    // les lignes non lues et leurs pastilles prennent la couleur du fil, plus l'or
    expect(BLOC).toMatch(/#clist \.row\.unread\{background-image:linear-gradient\([^)]*var\(--c,/);
    // 09.11 (« trop moche ») : plus de barre de 3 px qui se tord sur l'arrondi — un liseré 1 px de la couleur du fil + un point lumineux
    expect(BLOC).not.toMatch(/#clist \.row\.unread\{[^}]*box-shadow:inset 3px 0 0/);
    expect(BLOC).toMatch(/#clist \.row\.unread\{[^}]*box-shadow:inset 0 0 0 1px color-mix\(in srgb,var\(--c,var\(--akzent\)\) 16%/);
    expect(BLOC).toMatch(/#clist \.row\.unread::before\{[^}]*border-radius:50%;[^}]*var\(--c,var\(--akzent\)\)/);
    expect(BLOC).toMatch(/#clist \.row \.c\{background:linear-gradient\([^;]*var\(--c,/);
    // le rail, les filtres et les sortes de message ont CHACUN leur teinte
    expect(BLOC).toMatch(/\.chips \.chip:nth-child\(2\)\{--kc:var\(--tm-name-3/);
    expect(BLOC).toMatch(/#typeRow>button:nth-child\(3\)\{--kc:var\(--tm-name-7/);
  });

  it("un fond de chat choisi par l'utilisateur (--wallc) garde la priorité sur les nappes", () => {
    expect(BLOC).toMatch(/#komm-maquette\.teamapp:not\(\[style\*="--wallc"\]\) #msgs\{/);
  });

  it("sombre : chaque surface colorée a sa reprise en thème sombre", () => {
    for (const sel of ["#rail", "#chead", "#clist .row", "#msgs", ".comp", "#typeRow"])
      expect(BLOC).toMatch(new RegExp(`\\[data-theme=dark\\][^{]*${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
  });
});
