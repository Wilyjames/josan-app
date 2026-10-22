// ============================================================
//  SIM5 · ABW-X16-LANG-16 (part O1) — AU TÉLÉPHONE, LE FIL D'ARIANE
//  PERDAIT SES AÏEUX.
//
//  MESURÉ À L'ÉCRAN DU STAGING par S5 le 21.10.2026
//  (`ist/formes-X16.json`, `BROWSER_STAGING`). Soll : « à 375 px, toute
//  action offerte à 1440 px sur le MÊME écran et dans la MÊME langue
//  reste atteignable ». Relevé : `[nav.faden-gruppe]` n'est plus visible
//  à 375 px sur dix-sept écrans, `[nav.faden-schirm]` sur trois (bilanz,
//  msgs, plan), dans les six langues.
//
//  ─────────────────────────────────────────────────────────────
//  LE RELEVÉ COMPTE DES ANCRES ; LE SOLL PARLE D'ACTIONS. CE N'EST PAS
//  LA MÊME CHOSE, ET LA MESURE LE DIT ELLE-MÊME dans sa
//  `reserve_de_mesure` : « une action peut rester atteignable AILLEURS …
//  Ce relevé dit "plus visible sur cet écran à cette largeur", pas
//  "introuvable dans l'app" ». Le dossier se partage donc en deux, et il
//  faut les deux moitiés pour dire vrai.
//
//  ① LE FIL À DEUX NIVEAUX — « GRUPPE › Écran ». Au téléphone, la
//     feuille replie la liste (`.nav-faden-liste{display:none}`) et
//     montre `nav.faden-zurueck`. Or `fadenEltern` rend
//     `teile[longueur-2]`, c'est-à-dire LE GROUPE lui-même : le bouton
//     « ‹ GROUPE » EST l'action que le relevé croyait perdue, sous un
//     autre nom d'ancre. **PAS UN ÉCART**, et la clause ③ le prouve en
//     montant le vrai composant.
//
//  ② LE FIL À TROIS NIVEAUX — « GRUPPE › Écran › KW 41 », sur bilanz,
//     msgs et plan. Là, `fadenEltern` rend l'ÉCRAN, pas le groupe. Le
//     téléphone n'offrait donc QUE l'écran, et le niveau du groupe
//     disparaissait pour de bon : aucune ancre, aucun bouton, rien.
//     **VRAI ÉCART**, et c'est celui que ce banc fait rougir.
//  ─────────────────────────────────────────────────────────────
//
//  LE CORRECTIF EST DANS LE JSX, PAS DANS LA FEUILLE. `src/styles.js`
//  appartient à O8 depuis ce matin, et de toute façon la règle qui replie
//  la liste n'est pas en cause : elle fait ce qu'on lui demande. Ce qui
//  manquait, c'est que la rangée du téléphone ne rendait qu'UN parent là
//  où le fil en a deux. `NavFaden.jsx` les rend désormais tous.
//
//  ⚠ AUCUN DOUBLON VISIBLE N'EST CRÉÉ. Les aïeux de la rangée portent la
//  classe `nav-faden-zurueck`, que la feuille cache au-dessus de 640 px
//  et montre en dessous ; la liste `<ol>` fait l'inverse. À chaque
//  largeur, une seule des deux copies est visible — c'est l'idiome
//  `m-dup` de la maison, obtenu ici sans une ligne de CSS neuve.
//
//  ⚠ `NavFaden.jsx` EST CITÉ PAR NUMÉRO DE LIGNE par le lecteur d'ancres
//  du LAUF 4 (l.22, 24, 35, 41, 48) : le fichier garde son compte de
//  lignes, et `data-anker="nav.faden-zurueck"` reste un littéral, à sa
//  ligne. La clause ⑥ le tient.
// ============================================================
import { describe, expect, it } from "vitest";
import React from "react";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import NavFaden from "../modules/navigation/NavFaden.jsx";
import { fadenBauen, fadenEltern } from "../lib/navigation/faden.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const SRC = readFileSync(join(ICI, "..", "modules", "navigation", "NavFaden.jsx"), "utf8");

const { renderToStaticMarkup } = await import("react-dom/server");

/** Le menu, réduit à ce qu'il faut : un groupe, deux écrans. */
const NAVG = [["PLANUNG", [["plan", "Wochenplan"], ["bilanz", "Wochenbericht"]]]];

const rendre = (teile) => renderToStaticMarkup(React.createElement(NavFaden, { teile, onTeil: () => {} }));

/** Les boutons de la RANGÉE DU TÉLÉPHONE : ceux que la feuille montre
 *  sous 640 px, c'est-à-dire la classe `nav-faden-zurueck`. On lit le
 *  balisage, pas la cascade — mais la règle, elle, est mesurée par le
 *  banc `n2-faden` et n'est pas en cause ici. */
function rangeeTelefon(html) {
  return [...html.matchAll(/<button[^>]*class="[^"]*nav-faden-zurueck[^"]*"[^>]*>/g)].map((m) => {
    const anker = /data-anker="([^"]*)"/.exec(m[0]);
    return anker ? anker[1] : "(sans ancre)";
  });
}

describe("X16-16 · le fil à TROIS niveaux garde tous ses aïeux au téléphone", () => {
  const TEILE = fadenBauen({ navg: NAVG, view: "plan", woche: "KW 41" });

  it("① le cas est bien celui des trois écrans mesurés : groupe › écran › semaine", () => {
    expect(TEILE.map((t) => t.art)).toEqual(["gruppe", "schirm", "woche"]);
    expect(fadenEltern(TEILE).art,
      "le parent direct est l'ÉCRAN : c'est pour ça que le groupe disparaissait").toBe("schirm");
  });

  it("② la rangée du téléphone offre le GROUPE, et pas seulement l'écran", () => {
    const ancres = rangeeTelefon(rendre(TEILE));
    expect(ancres, "le niveau du groupe n'était offert nulle part à 375 px")
      .toContain("nav.faden-gruppe");
    expect(ancres, "et le parent direct reste offert, sous son ancre d'origine")
      .toContain("nav.faden-zurueck");
  });

  it("③ le fil à DEUX niveaux ne change pas — son « ‹ » PORTAIT déjà le groupe", () => {
    const deux = fadenBauen({ navg: NAVG, view: "bilanz" });
    expect(deux.map((t) => t.art)).toEqual(["gruppe", "schirm"]);
    expect(fadenEltern(deux).text,
      "voilà pourquoi les quatorze autres écrans ne sont PAS un écart").toBe("PLANUNG");
    expect(rangeeTelefon(rendre(deux)),
      "un seul bouton, et c'est le groupe : rien à ajouter, rien à dupliquer")
      .toEqual(["nav.faden-zurueck"]);
  });

  it("④ le chevron « ‹ » ne se dit qu'une fois, en tête de rangée", () => {
    for (const teile of [TEILE, fadenBauen({ navg: NAVG, view: "bilanz" })]) {
      expect((rendre(teile).match(/‹/g) || []).length,
        "deux chevrons feraient croire à deux retours").toBe(1);
    }
  });

  it("⑤ et la liste du grand écran garde ses morceaux : rien n'est retiré à 1440 px", () => {
    const html = rendre(TEILE);
    expect(html, "le groupe reste dans la liste").toContain('data-anker="nav.faden-gruppe"');
    expect(html, "l'écran aussi").toContain('data-anker="nav.faden-schirm"');
    expect(html, "et l'endroit où l'on est ne se clique toujours pas").toContain('aria-current="page"');
  });
});

describe("X16-16 · le fichier reste lisible par le lecteur d'ancres du LAUF 4", () => {
  it("⑥ les cinq ancres sont à leurs lignes, et `nav.faden-zurueck` reste un littéral", () => {
    const lignes = SRC.split("\n");
    expect(lignes[21], "l.22 — nav.faden").toContain('data-anker="nav.faden"');
    expect(lignes[23], "l.24 — nav.faden-zurueck").toContain('data-anker="nav.faden-zurueck"');
    expect(lignes[34], "l.35 — nav.faden-<art>").toContain('data-anker={"nav.faden-" + t.art}');
    expect(lignes[40], "l.41 — nav.favorit").toContain('data-anker="nav.favorit"');
    expect(lignes[47], "l.48 — nav.link-kopieren").toContain('data-anker="nav.link-kopieren"');
  });

  it("⑦ aucune règle de feuille neuve : les aïeux empruntent la classe qui existe", () => {
    expect(SRC, "`nav-faden-zurueck` est déjà montrée sous 640 px et cachée au-dessus")
      .toMatch(/nav-faden-zurueck nav-faden-ahn/);
  });
});
