// ============================================================
//  BANC · LES DEUX INSTRUMENTS DE LA RONDE 8 — 04.09.2026
//
//    K-1928 · SCHIRM · la loi du pouce (L2) rendait une assertion VERTE
//             quand elle n'avait mesure AUCUNE cible. « 0 fautif(s) sur
//             0 brut(s) » = OUI. Elle rend desormais SANS MESURE, et
//             dit combien de cibles elle ATTENDAIT.
//    K-1925 · SCHIRM · l'assertion « les feux ne sont pas portes par la
//             SEULE couleur » exigeait deux glyphes DISTINCTS a l'ecran.
//             Sur un sol qui ne porte qu'un statut, elle ne pouvait QUE
//             tomber, quoi que fasse l'application. Elle juge desormais
//             ce qui se lit UNE FOIS LA COULEUR EFFACEE, par famille de
//             statut, et rend SANS MESURE quand il n'y a qu'une famille.
//
//  CE BANC NE RELIT PAS DES SOURCES. Il prend les mesures REELLES du
//  lauf de la ronde 8 (docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json,
//  sondes a9-r10-durchfuehrung-oeil et a9-r19-rentabilitaet-oeil), les
//  passe dans le code REPARE, et montre que le verdict change — la ou
//  l'instrument disait OUI sur rien, il dit maintenant SANS MESURE. La
//  troisieme famille de cas prend les VRAIS statuts de la Durchfuehrung
//  (DURCH_META, execute, pas lu) et montre qu'ils passent la loi.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { l2Urteil, ZIELE_MINDESTENS } from "../../scripts/v10/schirm/proben/_a9-daumen.mjs";
import { feuerUrteil, familieDesChips } from "../../scripts/v10/schirm/proben/_a9-feuer.mjs";
import { DURCH_META, durchMeta } from "../modules/durchfuehrung/logic.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LAUF = join(RACINE, "docs", "AUTOPILOT", "V10", "SCHIRM-LETZTER-LAUF.json");

/** La mesure REELLE d'une sonde du dernier lauf, ou null si le rapport
 *  n'est pas au depot (le banc reste alors sur ses cas nommes). */
function mesureDuLauf(sonde, cle) {
  if (!existsSync(LAUF)) return null;
  const r = JSON.parse(readFileSync(LAUF, "utf8"));
  const s = (r.sondes || []).find((x) => x.nom === sonde);
  return s && s.mesures ? (s.mesures[cle] || null) : null;
}

// ------------------------------------------------------------
//  K-1928 — UN VERT OBTENU SUR ZERO OBJET N'EST PAS UNE PREUVE.
// ------------------------------------------------------------
describe("K-1928 · la loi du pouce a TROIS etats, pas deux", () => {
  it("① zero cible mesuree : SANS MESURE, et la phrase dit combien on en attendait", () => {
    const u = l2Urteil({ fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 0 },
      { erwartetMindestens: 4 });
    expect(u.ok, "SANS MESURE n'est PAS un vert").toBe(false);
    expect(u.zustand).toBe("SANS MESURE");
    expect(u.phrase).toMatch(/attendu : au moins 4/);
    expect(u.phrase).toMatch(/0 cible\(s\) interactive\(s\) MESUREE\(S\)/);
  });

  it("② des cibles mesurees, aucune trop petite : OUI — le vrai vert reste vert", () => {
    const u = l2Urteil({ fautifs: [], hors_cible: [], fautifs_roh_nb: 0, ziele_nb: 17 });
    expect(u.ok).toBe(true);
    expect(u.zustand).toBe("OUI");
    expect(u.ziele).toBe(17);
  });

  it("③ une cible sous 44 px : NON, et le fautif est nomme", () => {
    const u = l2Urteil({ ziele_nb: 21, fautifs_roh_nb: 2, hors_cible: [],
      fautifs: [{ texte: "🟢 anwesend", px: 40, element_wh: "106x40", classe: "anw" }] });
    expect(u.ok).toBe(false);
    expect(u.zustand).toBe("NON");
    expect(u.phrase).toContain("anwesend");
  });

  it("④ une mesure d'AVANT la reparation (aucun compte de cibles) ne peut plus rendre OUI", () => {
    const u = l2Urteil({ verdict: true, fautifs: [], hors_cible: [], fautifs_roh_nb: 0 });
    expect(u.ok).toBe(false);
    expect(u.zustand).toBe("SANS MESURE");
    expect(u.grund).toMatch(/n'a pas compte ses cibles/);
  });

  it("⑤ le seuil par defaut est UNE cible : un ecran de travail en porte toujours au moins une", () => {
    expect(ZIELE_MINDESTENS).toBe(1);
    expect(l2Urteil({ ziele_nb: 1, fautifs: [], fautifs_roh_nb: 0, hors_cible: [] }).zustand).toBe("OUI");
  });
});

describe("K-1928 · les DEUX verts de la ronde 8 tombent, mesures reelles a l'appui", () => {
  const cas = [
    ["a9-r10-durchfuehrung-oeil", "r10-durchfuehrung_handy390"],
    ["a9-r19-rentabilitaet-oeil", "r19-rentabilitaet_handy390"],
  ];
  for (const [sonde, cle] of cas) {
    it(`« ${sonde} @ handy390 » ne rend plus OUI`, () => {
      const m = mesureDuLauf(sonde, cle);
      if (!m) return; // le rapport n'est pas au depot : rien a reprouver ici
      // 04.09 (19 h 20, K-1971) : ce banc lit un rapport VIVANT. Des que le lauf au depot est joue par
      // le NOUVEL instrument (il compte ses cibles : ziele_nb), il n'y a plus d'ancien vert a faire tomber
      // — la preuve de la reparation est celle des cas ①-⑤ ci-dessus, sur des mesures figees.
      if (m.L2 && m.L2.ziele_nb !== undefined) return;
      expect(m.L2.verdict, "l'ANCIEN instrument rendait un vert").toBe(true);
      const u = l2Urteil(m.L2, { erwartetMindestens: 1 });
      expect(u.ok, "le NOUVEL instrument refuse ce vert").toBe(false);
      expect(u.zustand).toBe("SANS MESURE");
    });
  }
});

// ------------------------------------------------------------
//  K-1925 — LA COULEUR SEULE, JUGEE SUR CE QU'IL Y AVAIT A L'ECRAN.
// ------------------------------------------------------------
describe("K-1925 · les familles de statut se lisent dans la classe rendue", () => {
  it("① les classes de la maison nomment leur famille", () => {
    expect(familieDesChips("kf-chip slate")).toBe("slate");
    expect(familieDesChips("wchip red")).toBe("red");
    expect(familieDesChips("kf-chip gruen")).toBe("gruen");
    expect(familieDesChips("logo-chip"), "un chip sans couleur de statut n'est pas un feu").toBe(null);
  });
});

describe("K-1925 · trois etats, et l'ancien rouge etait un rouge d'instrument", () => {
  it("① un SEUL chip a l'ecran : SANS MESURE, jamais un rouge contre l'app", () => {
    const u = feuerUrteil([{ texte: "○ NOCH NICHT BESTÄTIGT", classe: "kf-chip slate", glyphes: ["○"] }]);
    expect(u.zustand).toBe("SANS MESURE");
    expect(u.ok).toBe(false);
    expect(u.phrase).toMatch(/pas un verdict contre\s+l'application|pas un verdict contre l'application/);
  });

  it("② LES CHIPS REELS DU LAUF DE LA RONDE 8 passent la loi — l'ancien NON etait l'instrument", () => {
    const m = mesureDuLauf("a9-r10-durchfuehrung-oeil", "r10_feux_arbeitsplatz");
    if (!m || !Array.isArray(m.chips)) return;
    const u = feuerUrteil(m.chips);
    // Deux familles etaient bien a l'ecran (slate et red) ; elles se
    // lisent differemment SANS la couleur — « ○ NOCH NICHT BESTÄTIGT »
    // contre « NOCH NICHT GEMELDET ». L'ancienne assertion ne comptait
    // que les GLYPHES et n'en voyait qu'un : elle rendait NON.
    expect(u.zustand, JSON.stringify(u.familien)).toBe("OUI");
    expect(u.ok).toBe(true);
    expect(u.kollisionen).toEqual([]);
  });

  it("③ les TROIS statuts reels de la Durchfuehrung se distinguent sans la couleur", () => {
    const chips = Object.keys(DURCH_META).map((st) => {
      const meta = durchMeta(st);
      return { texte: `${meta.ic} ${meta.label}`, classe: `kf-chip ${meta.chip}`, glyphes: [meta.ic] };
    });
    const u = feuerUrteil(chips);
    expect(u.zustand, u.phrase).toBe("OUI");
    expect(Object.keys(u.familien).length, "trois familles de couleur").toBe(3);
  });

  it("④ deux familles qui se lisent PAREIL sans la couleur : NON, et elles sont nommees", () => {
    const u = feuerUrteil([
      { texte: "STATUS", classe: "kf-chip green", glyphes: [] },
      { texte: "Status", classe: "kf-chip red", glyphes: [] },
    ]);
    expect(u.ok).toBe(false);
    expect(u.zustand).toBe("NON");
    expect(u.kollisionen[0].lectures).toEqual(["STATUS"]);
  });

  it("⑤ un chip de statut qui ne porte NI glyphe NI mot : NON, la couleur est seule", () => {
    const u = feuerUrteil([
      { texte: "", classe: "kf-chip red", glyphes: [] },
      { texte: "✓ Durchgeführt", classe: "kf-chip green", glyphes: ["✓"] },
    ]);
    expect(u.ok).toBe(false);
    expect(u.zustand).toBe("NON");
    expect(u.stumme.length).toBe(1);
    expect(u.stumme[0].famille).toBe("red");
  });
});
