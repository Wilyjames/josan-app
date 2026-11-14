// ============================================================
//  14.11.2026 · P3 P99 (A11Y-TUTO, train 42) — L'EN-TÊTE DU FIL À 320 PX.
//  Deux défauts mesurés, une seule cause :
//   · ORDRES-LOT-15 l.135 (preuves-dt-final:PREUVE-TEAM-GRUPPEN-RESPONSIVE.md:13) —
//     « à 320, le sous-titre du fil coupe "Mitglie-der" (césure) ; l'en-tête garde
//     72 px à gauche pour l'image du groupe même quand il n'y en a pas » ;
//   · ORDRES-LOT-15 l.147 (PREUVE-MA-CHAT-PLUS-FUSION-D853.md:14) — à 320 le titre
//     n'a plus que 36 px et le sous-titre s'empile mot par mot.
//  Décision M4 (12:05Z) : on RETIRE la place quand il n'y a PAS d'image ; rien ne
//  change quand elle existe.
//  ① le sous-titre ne se coupe plus (hyphens:manual sur .tg-chip-u) ;
//  ② le nom du groupe, lui, garde la césure (.tg-chip-t, .tg-kopf-t : non touchés) ;
//  ③ à ≤360, la place de l'image part — et SEULEMENT sans image, parce que le
//     sélecteur vise span.tg-bild ;
//  ④ la prémisse du sélecteur est vraie : GruppenBild rend une <img> avec image et
//     un <span> sans. C'est joué, pas supposé.
//  Rouge sans le correctif (② ③ tombent).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { GruppenBild } from "../../modules/chat/components/TeamGruppen.jsx";

const FEUILLE = readFileSync(new URL("../../styles/baustellenChat.js", import.meta.url), "utf8");
const ligne = (sel) => (FEUILLE.split("\n").find((l) => l.startsWith(sel)) || "");

describe("P99 · l'en-tête du fil à 320", () => {
  it("① le sous-titre ne se coupe plus : « Mitglieder » reste entier", () => {
    const l = ligne(".tg-chip-u{");
    expect(l).toContain("hyphens:manual");
    expect(l).toContain("-webkit-hyphens:manual");
  });
  it("② le NOM du groupe garde sa césure : les deux parents ne sont pas touchés", () => {
    expect(ligne(".tg-chip-t{")).toContain("hyphens:auto");
    expect(ligne(".tg-kopf-t{")).toContain("hyphens:auto");
  });
  it("③ à 360 px et moins, la place de l'image part — et seulement sans image", () => {
    const l = ligne(".tg-bild{");
    expect(l).toContain("@media (max-width:360px){span.tg-bild{display:none}}");
    expect(l).not.toContain("img.tg-bild{display:none}");
    expect(l).not.toContain("{.tg-bild{display:none}");      // jamais les deux cas
  });
  it("④ la prémisse est vraie : <img> avec image, <span> sans", () => {
    const avec = renderToStaticMarkup(<GruppenBild g={{ bild: "x.png", typ: "allgemein", name: "Bau 1" }} groesse={36} />);
    const sans = renderToStaticMarkup(<GruppenBild g={{ typ: "unterweisung", name: "Bau 1" }} groesse={36} />);
    // (React pose un <link rel="preload"> devant l'image : on vise la balise elle-même)
    expect(avec).toContain('<img class="tg-bild"');
    expect(avec).not.toContain("<span class=\"tg-bild");
    expect(sans).toContain('<span class="tg-bild tg-bild-unterweisung"');
    expect(sans).not.toContain("<img");
    // donc span.tg-bild ne peut atteindre que le cas sans image
  });
});
