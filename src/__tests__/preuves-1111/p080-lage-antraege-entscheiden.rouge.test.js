// ROUGE VOULU : la Lage du QM (lecture seule) ordonne « Jetzt erledigen › Anträge entscheiden 2 » — à verdir par la correction dans src/lib/smart/startTag.js (l.110-132) et son appel src/legacy/App.jsx (l.5683, LageSchirm)
// ============================================================
//  PARCOURS 080 — F-080-7 (vu sur la Lage, parcours 075 concerné).
//  Joué au navigateur (build local, QM) : Lage → « Jetzt erledigen » liste
//  « Anträge entscheiden 2 ». Le QM a la VUE `antr` (lecture, Inhaber 27.10)
//  mais aucun droit de décider (`schreiben.antraege` : pas qm). La ligne ne
//  regarde que `erlaubt` (les vues) : startTag.js l.111 et l.131.
//  Correction proposée : un paramètre `schreibt` (fonction domaine → bool) ;
//  sans le droit, la ligne « antr » n'est pas un geste à faire (absente de
//  « Jetzt erledigen »). App.jsx l.5683 le passe, ligne pour ligne :
//  `schreibt:(d)=>darfSchreiben(d,drole,schreibRechteAktuell())`.
// ============================================================
import { describe, it, expect } from "vitest";
import { dispoErledigen } from "../../lib/smart/startTag.js";
import { DISPO_ALLOW, darfSchreiben } from "../../lib/roles.js";

const fuer = (drole) => dispoErledigen({ antraegeOffen: 2, erlaubt: DISPO_ALLOW[drole], schreibt: (d) => darfSchreiben(d, drole, null) });

describe("P080 · F-080-7 — « Anträge entscheiden » seulement pour qui décide", () => {
  it("le QM (vue antr en lecture, sans schreiben.antraege) n'a pas l'ordre « Anträge entscheiden »", () => {
    expect(DISPO_ALLOW.qm).toContain("antr");
    expect(darfSchreiben("antraege", "qm", null)).toBe(false);
    const zeilen = fuer("qm").filter((z) => z.id === "antr" && /entscheiden/.test(z.verb));
    expect(zeilen).toEqual([]);
  });
  it("garde-fou : le Teamleiter, qui décide, garde la ligne", () => {
    expect(fuer("teamleiter").some((z) => z.id === "antr" && z.verb === "Anträge entscheiden")).toBe(true);
  });
});
