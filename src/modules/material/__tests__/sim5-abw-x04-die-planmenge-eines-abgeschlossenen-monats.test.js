// SIM5 · ABW-X04, QUATRIÈME SITE — LA PLANMENGE D'UN MOIS CLOS.
//
// ROUTÉ PAR O1 (ROUTAGE.jsonl, ligne 50), et c'est son constat que je reprends
// mot pour mot : « src/modules/material/components/MaterialMaBereich.jsx:473 —
// onPlanMengeAendern ecrit updateWeek(v.wi, …) sans aucune lecture de la
// cloture du mois ». Trouvé en fermant les TROIS écritures JUMELLES qui vivent
// dans App.jsx (l.15444, 15796 et la suppression de position l.15979), que O1 a
// corrigées à son geste E. C'est littéralement le même callback.
//
// Vérifié ici avant d'écrire : le fichier ne contient AUCUNE lecture de
// clôture — `grep -c "istGeschlossen|monatsSperr|ersterGesperrterMonat|
// zentralesMonatsUrteil|abschlussRepository"` rend 0. L'écart est donc ouvert.
//
// CE QUE LA MAISON FAIT DÉJÀ, ET QUE JE NE RÉINVENTE PAS. La coque a sa porte
// (`App.jsx:22273` `zentralerMonatsStopp`) et son MOT unique
// (`App.jsx:22226` `monatsSperrSatz` : `monthLabel(mk) — tt("Monat
// abgeschlossen: keine Änderung mehr möglich.")`, doctrine n°326, « une seule
// autorité de mot pour un seul fait »). Ces deux-là vivent dans App.jsx, qui
// m'est INTERDIT en écriture et qu'un module ne peut pas importer. Mes pièces
// sont donc les MÊMES que les siennes, prises à leurs sources importables :
// `dayDate` + `monthKey` + `monthLabel` (src/lib/dates.js), la clef du
// dictionnaire (déjà traduite dans les cinq langues, src/i18n.auto.js:7498),
// et `ersterGesperrterMonat` (src/lib/bugs947/monatsgarde.js:54) devant
// `abschlussRepository.istGeschlossen`. Même mot, mêmes morceaux, pas une
// phrase recopiée à la main — et la duplication de la PORTE part au ROUTAGE.
//
// AUCUN MODULE ne consultait encore la clôture (grep sur src/modules :
// zéro `ersterGesperrterMonat`). Celui-ci est le premier.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { monthLabel } from "../../../lib/dates.js";
import { tt } from "../../../i18n.js";
import { matMonatVonRef, materialPlanMonatStopp } from "../logic.js";

const SRC = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");

/** Une semaine du plan, comme `updateWeek` la mute : blocks[bi].mat[mi]. */
const woche = (monday, tag) => ({ monday, blocks: [{ mat: [{ tag, menge: 3 }] }] });
const WEEKS = [woche("2026-11-02", 0), woche("2026-11-30", 2)];   // novembre, puis 02.12 — `monday` est ISO (revDate = new Date)
const zu = (...monate) => async (mk) => monate.includes(mk);

describe("ABW-X04 · la Planmenge d'un mois clos ne bouge pas, et le refus porte son motif", () => {
  it("① le mois d'une référence du plan se lit comme la coque le lit", () => {
    expect(matMonatVonRef(WEEKS, 0, 0, 0), "2026-11-02 + tag 0 → novembre").toBe("2026-11");
    expect(matMonatVonRef(WEEKS, 1, 0, 0), "2026-11-30 + tag 2 → décembre").toBe("2026-12");
  });

  it("② un mois OUVERT ne s'oppose à rien : le motif est vide", async () => {
    expect(await materialPlanMonatStopp(WEEKS, { wi: 0, bi: 0, mi: 0 }, zu())).toBe("");
    expect(await materialPlanMonatStopp(WEEKS, { wi: 0, bi: 0, mi: 0 }, zu("2026-12"))).toBe("");
  });

  it("③ L'ÉCART — un mois CLOS refuse, et avec le MOT de la maison", async () => {
    const motiv = await materialPlanMonatStopp(WEEKS, { wi: 0, bi: 0, mi: 0 }, zu("2026-11"));
    expect(motiv, "un refus muet est l'écart, pas le remède").toBeTruthy();
    expect(motiv, "le mois est NOMMÉ en toutes lettres, jamais sa clef brute")
      .toBe(`${monthLabel("2026-11")} — ${tt("Monat abgeschlossen: keine Änderung mehr möglich.")}`);
    expect(motiv).not.toContain("2026-11");
  });

  it("④ une référence qui ne désigne rien ne refuse rien (jamais de refus en aveugle)", async () => {
    for (const ref of [null, {}, { wi: 9, bi: 0, mi: 0 }, { wi: 0, bi: 9, mi: 0 }, { wi: 0, bi: 0, mi: 9 }])
      expect(await materialPlanMonatStopp(WEEKS, ref, zu("2026-11")), JSON.stringify(ref)).toBe("");
    expect(await materialPlanMonatStopp(undefined, { wi: 0, bi: 0, mi: 0 }, zu("2026-11"))).toBe("");
  });

  it("⑤ une lecture qui JETTE ne ferme rien — la doctrine de la garde centrale", async () => {
    const casse = async () => { throw new Error("Abschluss-Stand nicht lesbar"); };
    expect(await materialPlanMonatStopp(WEEKS, { wi: 0, bi: 0, mi: 0 }, casse),
      "`ersterGesperrterMonat` avale déjà l'erreur : un dossier illisible ne ferme pas le mois").toBe("");
    expect(await materialPlanMonatStopp(WEEKS, { wi: 0, bi: 0, mi: 0 }, null),
      "pas de lecteur du tout → rien ne s'oppose").toBe("");
  });

  it("⑥ L'ÉCRAN — `onPlanMengeAendern` passe par la porte AVANT d'écrire", () => {
    const ligne = SRC.split("\n").find((l) => l.includes("onPlanMengeAendern={"));
    expect(ligne, "le callback de MaterialMaBereich existe").toBeTruthy();
    expect(ligne, "il demande la clôture").toContain("materialPlanMonatStopp");
    const iPorte = ligne.indexOf("materialPlanMonatStopp");
    const iEcrit = ligne.indexOf("updateWeek(");
    expect(iPorte, "la porte est interrogée AVANT l'écriture").toBeLessThan(iEcrit);
    expect(ligne, "et le refus se dit — n°83 : rien ne se perd en silence").toContain("toast");
  });

  it("⑦ GARDE-FOU — le motif n'est jamais recopié à la main dans l'écran", () => {
    expect(SRC, "le mot a UNE autorité (n°326) : il vient de la porte, pas d'une phrase retapée")
      .not.toContain("Monat abgeschlossen");
  });
});
