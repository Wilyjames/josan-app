// ============================================================
//  14.11.2026 · P3 P99 (c) (A11Y-TUTO, train 42) — LE SOUS-TITRE DU FIL NE SE
//  COUPE PLUS À 320.
//  Source : ORDRES-LOT-15 l.135 (preuves-dt-final:PREUVE-TEAM-GRUPPEN-RESPONSIVE.md:13)
//  — « à 320, le sous-titre du fil coupe "Mitglie-der" (césure) ».
//  Mesuré ensuite par nav37 (14.11 12:57Z, MESURES.md §(c)) : la césure n'est ni
//  confirmée ni exclue — hyphens:auto EST hérité par .tg-chip-u, et un navigateur
//  qui a le dictionnaire allemand peut couper ainsi. CTRL a décidé de garder la
//  règle : elle ne change rien là où le navigateur ne coupe pas.
//  La seconde moitié de (c) — « l'en-tête garde 72 px pour l'image du groupe » — est
//  RETIRÉE : nav37 a mesuré qu'aucune place de 72 px n'existe (GruppenBild fait 32×32
//  dans l'en-tête, 36×36 dans la puce). Ses deux assertions partent avec elle : leur
//  sujet n'existe pas. Ce n'est pas une assertion retirée pour obtenir du vert, c'est
//  un correctif retiré parce que la mesure l'a démenti.
//  ① le sous-titre ne se coupe plus ; ② le NOM du groupe garde sa césure.
//  Rouge sans le correctif (① tombe).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const FEUILLE = readFileSync(new URL("../../styles/baustellenChat.js", import.meta.url), "utf8");
const ligne = (sel) => (FEUILLE.split("\n").find((l) => l.startsWith(sel)) || "");

describe("P99 (c) · le sous-titre du fil à 320", () => {
  it("① « Mitglieder » reste entier : hyphens:manual sur le sous-titre", () => {
    const l = ligne(".tg-chip-u{");
    expect(l).toContain("hyphens:manual");
    expect(l).toContain("-webkit-hyphens:manual");
  });
  it("② le NOM du groupe garde sa césure : les deux parents ne sont pas touchés", () => {
    expect(ligne(".tg-chip-t{")).toContain("hyphens:auto");
    expect(ligne(".tg-kopf-t{")).toContain("hyphens:auto");
  });
  it("② la place de l'image n'est pas touchée (correctif retiré, mesure de nav37)", () => {
    expect(ligne(".tg-bild{")).not.toContain("display:none");
    expect(FEUILLE).not.toContain("span.tg-bild");
  });
});
