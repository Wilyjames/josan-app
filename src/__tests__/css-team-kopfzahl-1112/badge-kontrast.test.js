// ============================================================
//  css-team-kopfzahl (12.11.2026, M2.smart-f3) — banc STATIQUE, sans navigateur.
//  Chaîne 405 de M2.chef-preuves (…jf6j, N = 0) : span[data-anker="team.kopf.zahl"]
//  à 2,04:1 en sombre sur /showroom (7 profils). Porteur : la pastille de
//  nombre de l'app Team écrit du BLANC (--tm-auf-nacht = C.card) sur --badge,
//  un mélange or/ambre qui est CLAIR : 2,05:1 en sombre, 3,56:1 en clair.
//  Le même couple revient dans 7 règles (kommRahmen.css:209, team.js ×6).
//  Chaque pastille doit passer 4,5:1, en clair ET en sombre.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { css } from "../../styles.js";
import { jetons, regeln, aufloesen, ratio } from "./_kontrast.js";

const SEUIL = 4.5;
const RAHMEN = fs.readFileSync(new URL("../../modules/dispoteam/komm/kommRahmen.css", import.meta.url), "utf8");
const T = jetons(css);
// Les jetons de l'app Team posés sur .teamapp (dont --badge) s'ajoutent aux jetons du thème.
const team = {};
for (const r of regeln(css)) if (!r.media && r.sel.split(",").map((x) => x.trim()).includes(".teamapp")) for (const [, k, v] of r.decl.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) team[k] = v.trim();
const THEMEN = [["clair", { ...T.hell, ...team }], ["sombre", { ...T.dunkel, ...team }]];

const PASTILLES = [
  [".teamapp .host .n", css], [".teamapp .rb .c", css], [".teamapp .badge", css],
  [".teamapp .ph-h .c", css], [".teamapp .ph-nav .c", css], [".teamapp .mobnav .c", css],
  ["#komm-maquette.teamapp .km-kopfzahl", RAHMEN],
];
/** background et color de la PREMIÈRE règle (média compris) dont un sélecteur est `sel` et qui pose les deux. */
function paire(sel, feuille) {
  for (const r of regeln(feuille)) {
    if (!r.sel.split(",").map((x) => x.trim()).includes(sel)) continue;
    const bg = r.decl.match(/(?:^|;)\s*background:\s*([^;]+)/), co = r.decl.match(/(?:^|;)\s*color:\s*([^;]+)/);
    if (bg && co) return [co[1].trim(), bg[1].trim()];
  }
  return null;
}

describe("Team · la pastille de nombre se lit sur son aplat (clair et sombre)", () => {
  for (const [sel, feuille] of PASTILLES) {
    it(sel, () => {
      const p = paire(sel, feuille);
      expect(p, "règle trouvée").not.toBeNull();
      for (const [n, th] of THEMEN) {
        const r = ratio(aufloesen(p[0], th), aufloesen(p[1], th));
        expect([n, p[0], r != null && r >= SEUIL, r]).toEqual([n, p[0], true, r]);
      }
    });
  }
});
