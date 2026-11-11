// ROUGE VOULU sur l'arbre sans les correctifs F-080-7 = P075-4 = P071-3
// (rev-smart bc87344edb : paramètre `handeln` de dispoErledigen ; Lot C 9ac12b3fd2 : l'appel d'App.jsx) — banc NEUF de M2.v16.
// ============================================================
//  PREUVE F-080-7 — la Lage n'ORDONNE pas « Anträge entscheiden » à un profil
//  qui ne décide aucun Antrag (QM : vue `antr` en lecture, pas de
//  `schreiben.antraege`).
//  Pourquoi un banc neuf : le banc du parcours 080
//  (p080-lage-antraege-entscheiden) passe un paramètre `schreibt` — la
//  correction PROPOSÉE. La correction POSÉE porte un autre nom : `handeln`
//  (les portes derrière lesquelles le profil AGIT). Le banc du parcours reste
//  donc rouge sans rien dire de la faute (relevé groupe-7 : « banc 080 à
//  reprendre »). On ne le change pas ; celui-ci affirme le même comportement
//  par le chemin réel :
//    ① avec `handeln` bâti comme le fait la coque (les vues permises, moins
//       celles où le profil n'écrit pas), le QM n'a AUCUNE ligne dont le verbe
//       commande « entscheiden » ;
//    ② garde-fou : le Teamleiter, qui décide, garde « Anträge entscheiden » ;
//    ③ la coque (App.jsx, LageSchirm) passe bien ce droit à dispoErledigen.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dispoErledigen } from "../../lib/smart/startTag.js";
import { DISPO_ALLOW, darfSchreiben } from "../../lib/roles.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const handeln = (drole) => DISPO_ALLOW[drole].filter((v) => (v === "antr" ? darfSchreiben("antraege", drole, null) : true));
const fuer = (drole) => dispoErledigen({ antraegeOffen: 2, erlaubt: DISPO_ALLOW[drole], handeln: handeln(drole) });

describe("Preuve F-080-7 · « Anträge entscheiden » seulement pour qui décide", () => {
  it("① le QM (vue antr en lecture, sans schreiben.antraege) ne reçoit pas l'ordre « … entscheiden »", () => {
    expect(DISPO_ALLOW.qm).toContain("antr");
    expect(darfSchreiben("antraege", "qm", null)).toBe(false);
    expect(fuer("qm").filter((z) => z.id === "antr" && /entscheiden/.test(z.verb))).toEqual([]);
  });
  it("② garde-fou : le Teamleiter, qui décide, garde la ligne", () => {
    expect(fuer("teamleiter").some((z) => z.id === "antr" && z.verb === "Anträge entscheiden")).toBe(true);
  });
  it("③ la coque passe à dispoErledigen le droit d'écrire les Anträge", () => {
    const app = fs.readFileSync(path.join(WURZEL, "src/legacy/App.jsx"), "utf8");
    const zeile = app.split("\n").find((l) => l.includes("<LageSchirm") && l.includes("dispoErledigen({")) || "";
    expect(zeile, "l'appel de dispoErledigen dans LageSchirm est introuvable").not.toBe("");
    expect(/handeln:[^\n]*darfSchreiben\("antraege"/.test(zeile)).toBe(true);
  });
});
