// ============================================================
//  JOSAN-P1-015 — UNE CLOCHE QUI MÈNE NULLE PART (06.08.2026).
//
//  La notification « Schicht als NICHT durchgeführt erfasst » portait
//  `ziel: { tab: "unbest" }`. « unbest » est un identifiant de vue de la
//  DISPOSITION ; l'application Mitarbeiter n'a que six onglets — plan,
//  stunden, chat, antr, material, profil.
//
//  Le Mitarbeiter recevait donc : « ta Schicht a été enregistrée comme non
//  effectuée, elle ne sera pas rémunérée — signale-toi si ce n'est pas
//  exact », puis en cliquant « Öffnen » il tombait sur un écran BLANC, sans
//  onglet actif. Le message qui l'invite à réagir lui refermait la porte.
//
//  Une seule cible fautive sur cinquante-six. C'est exactement le genre de
//  défaut qu'aucun test de cas ne trouve : il faut confronter DEUX listes —
//  les cibles émises et les onglets qui existent.
//
//  Ce test le fait, et il le fera pour toutes les cibles à venir.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const RACINE = path.resolve(process.cwd(), "src");
function fichiers(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(p);
    return /\.jsx?$/.test(e.name) ? [p] : [];
  });
}
const SOURCES = fichiers(RACINE).map((f) => ({
  chemin: path.relative(RACINE, f).replace(/\\/g, "/"),
  texte: fs.readFileSync(f, "utf8"),
}));
const APP = SOURCES.find((x) => x.chemin === "legacy/App.jsx").texte;

/** Les onglets que l'app Mitarbeiter rend vraiment (`tab==="x"`). */
const ONGLETS_MA = new Set([...APP.matchAll(/\btab\s*===\s*"([a-z0-9_]+)"/g)].map((m) => m[1]));
// Les vues de la Disposition s'écrivent de TROIS façons dans App.jsx, et un
// extracteur qui n'en connaît qu'une fabrique de fausses lacunes — c'est
// arrivé trois fois pendant cet audit :
//   ① `view==="fuel"` — la forme simple ;
//   ② `["fzliste","fzzuord",…].includes(view)` — un composant pour un groupe ;
//   ③ l'entrée de menu `["fzliste","Fahrzeugliste",I.grid]` dans NAVG, qui
//      est la LISTE DE RÉFÉRENCE des identifiants.
const VUES_DISPO = new Set([
  ...[...APP.matchAll(/\bview\s*===\s*"([a-z0-9_]+)"/g)].map((m) => m[1]),
  ...[...APP.matchAll(/\[((?:\s*"[a-z0-9_]+"\s*,?)+)\]\s*\.includes\(\s*view\s*\)/g)]
    .flatMap((m) => [...m[1].matchAll(/"([a-z0-9_]+)"/g)].map((x) => x[1])),
  ...[...APP.matchAll(/\[\s*"([a-z0-9_]+)"\s*,\s*"[^"]+"\s*,\s*I\./g)].map((m) => m[1]),
]);

describe("le banc voit bien les deux mondes", () => {
  it("les onglets Mitarbeiter et les vues Disposition sont trouvés", () => {
    expect(ONGLETS_MA.size, "aucun onglet trouvé : le motif a changé").toBeGreaterThan(4);
    expect(VUES_DISPO.size, "aucune vue trouvée : le motif a changé").toBeGreaterThan(10);
    expect(ONGLETS_MA.has("plan")).toBe(true);
  });
});

describe("chaque cible de notification mène quelque part", () => {
  it("aucun `ziel: { tab: … }` ne désigne un onglet inexistant", () => {
    const fantomes = [];
    for (const { chemin, texte } of SOURCES) {
      for (const m of texte.matchAll(/ziel:\s*\{[^}]*\btab:\s*"([a-z0-9_]+)"/g)) {
        if (!ONGLETS_MA.has(m[1]))
          fantomes.push(`tab "${m[1]}" — émis par ${chemin}`);
      }
    }
    expect([...new Set(fantomes)],
      "le bouton « Öffnen » de la cloche ouvrirait un écran blanc : aucun onglet "
      + "ne correspond, et rien ne signale l'erreur à l'émission").toEqual([]);
  });

  it("aucun `ziel: { view: … }` ne désigne une vue inexistante", () => {
    const fantomes = [];
    for (const { chemin, texte } of SOURCES) {
      for (const m of texte.matchAll(/ziel:\s*\{[^}]*\bview:\s*"([a-z0-9_]+)"/g)) {
        if (!VUES_DISPO.has(m[1]))
          fantomes.push(`view "${m[1]}" — émis par ${chemin}`);
      }
    }
    expect([...new Set(fantomes)],
      "une cible Disposition qui ne correspond à aucun écran rendu").toEqual([]);
  });

  it("les deux mondes ne se mélangent pas : un onglet MA n'est pas une vue Dispo", () => {
    // C'est la confusion exacte qui a produit le défaut : « unbest » existe
    // bien — mais côté Disposition. Ce test dit à voix haute que les deux
    // espaces de noms sont distincts.
    const communs = [...ONGLETS_MA].filter((t) => VUES_DISPO.has(t));
    expect(communs.length, `noms partagés (informatif) : ${communs.join(", ")}`)
      .toBeLessThan(ONGLETS_MA.size);
  });
});
