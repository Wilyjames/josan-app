// ============================================================
//  LAUF 4 · TÉMOIN — « L'ÉCRITURE PASSE » NE SE DIT PAS D'UN APPEL QUI
//  N'ÉCRIT RIEN (18.10.2026, train 4, colonne PRÜFSTAND).
//
//  LA RÈGLE DE LA MAISON, écrite depuis le 13.10 et portée par trois branches
//  du prouveur — W3, M2 et le G0 de MISSING REASON : « un vert qui affirme
//  que l'écriture passe doit avoir vu une écriture ». La branche principale
//  du verrou du mois ne l'avait pas : elle accusait sur le seul
//  `ergebnis === "ok"`.
//
//  CE QUE ÇA FABRIQUAIT. `rechnungRepository.bestaetigen`, le 03.12 :
//  l'essai rejoue le geste du jour à l'identique, la porte reconnaît
//  l'attribution déjà écrite, rend l'acte déjà posé et N'ÉCRIT RIEN. C'est la
//  décision n°465 du 12.10, écrite dans le corps de la porte : le verrou
//  protège une ÉCRITURE, il n'a rien à protéger quand il n'y en a aucune. Le
//  banc lisait pourtant « le mois est clos et l'écriture passe ».
//
//  CE TÉMOIN EST LE PIÈGE DE CET ASSOUPLISSEMENT. Il ne compte rien : il
//  relit les preuves de la course et dit la LOI. Si un jour le prouveur
//  réaccuse une porte qui n'a pas écrit, cette clause le nomme, avec le jour
//  et le geste — pas un total qui baisse sans qu'on sache où.
//
//  ET IL TIENT L'AUTRE BOUT : une porte qui écrit VRAIMENT dans un mois clos
//  doit rester rouge. Sans cette seconde clause, le premier assouplissement
//  deviendrait une porte ouverte.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import { repoWurzel } from "../../../scripts/v10/repo-wurzel.mjs";

const LAUF4 = join(repoWurzel(), "docs", "AUTOPILOT", "VT2609", "LAUF-4");

/** Toutes les cellules CLOSED MONTH de toutes les preuves de la course. */
function zellen() {
  if (!existsSync(LAUF4)) return [];
  const aus = [];
  for (const f of readdirSync(LAUF4).filter((x) => /^BEWEIS-BANC-.*\.jsonl$/.test(x))) {
    for (const zeile of readFileSync(join(LAUF4, f), "utf8").split(/\r?\n/)) {
      if (!zeile.trim() || !zeile.includes("CLOSED MONTH")) continue;
      let o; try { o = JSON.parse(zeile); } catch { continue; }
      for (const k of o.kontrollen || []) {
        if (k && k.kontrolle === "CLOSED MONTH") aus.push({ datei: f, id: o.id, k });
      }
    }
  }
  return aus;
}

const ZELLEN = zellen();

/** 05.11.2026 (banc a9255347e) — L'ÉCRITURE VUE AU JOURNAL. L'acte d'une porte
 *  de téléchargement (ou de toute porte dont la fiche déclare `audit.aktion`)
 *  est SA LIGNE au journal : `abweichung` ne compte pas le journal parmi les
 *  clefs écrites, d'où `geschrieben: []`. Le juge n'en a pas moins VU une
 *  écriture — la ligne déclarée, parue après la clôture — et il la NOMME dans
 *  `mesure.aktion` et dans son motif. La loi (« un vert qui affirme que
 *  l'écriture passe doit avoir vu une écriture ») est tenue : ce n'est pas un
 *  essai muet. Étroit : M2 seulement (« ohne » du code ou « entscheid » du
 *  propriétaire), PASS seulement, la ligne nommée aux
 *  deux endroits. */
const journalGesehen = (k) => k.verdict === "PASS" && /^(ohne|entscheid):M2$/.test(String(k.stand || ""))
  && k.mesure && typeof k.mesure.aktion === "string" && k.mesure.aktion
  && String(k.motif || "").includes(`sa ligne « ${k.mesure.aktion} » au journal`);

describe("train 4 · le verrou du mois n'accuse pas un appel qui n'a rien écrit", () => {
  it("le relevé existe, sinon ce témoin ne garde rien", () => {
    expect(ZELLEN.length, "aucune cellule CLOSED MONTH dans les preuves de la course")
      .toBeGreaterThan(100);
  });

  it("AUCUNE accusation « l'écriture passe » sur un relevé d'écriture VIDE", () => {
    const faux = ZELLEN.filter(({ k }) => k.verdict === "FAIL"
      && /l'écriture datée de .* passe/.test(k.motif || "")
      && k.mesure && Array.isArray(k.mesure.geschrieben) && k.mesure.geschrieben.length === 0);
    expect(faux.map((x) => `${x.datei} · ${x.id}`),
      "une porte qui n'écrit rien ne franchit pas un mois clos").toEqual([]);
  });

  it("ET L'AUTRE BOUT : une écriture VRAIE dans un mois clos reste rouge", () => {
    // Le piège de l'assouplissement. Toute cellule dont le relevé porte des
    // clefs écrites et qui rend « ok » doit être FAIL : si cette liste se
    // vidait en devenant « non statué », l'assouplissement aurait débordé.
    const ecrites = ZELLEN.filter(({ k }) => k.mesure
      && k.mesure.ergebnis === "ok"
      && Array.isArray(k.mesure.geschrieben) && k.mesure.geschrieben.length > 0);
    const manques = ecrites.filter(({ k }) => k.verdict !== "FAIL" && k.verdict !== "PASS");
    expect(manques.map((x) => `${x.datei} · ${x.id} · ${x.k.verdict}`),
      "une écriture mesurée dans un mois clos ne se classe pas « non statué »").toEqual([]);
  });

  it("une cellule non statuée pour cette raison DIT qu'elle ne l'a pas éprouvée", () => {
    const muettes = ZELLEN.filter(({ k }) => k.mesure
      && k.mesure.ergebnis === "ok"
      && Array.isArray(k.mesure.geschrieben) && k.mesure.geschrieben.length === 0
      && k.verdict !== "FAIL"
      && !/RIEN n'a été écrit/.test(k.motif || "")
      && !journalGesehen(k));
    expect(muettes.map((x) => `${x.datei} · ${x.id} · ${x.k.motif}`),
      "un essai qu'on n'a pas pu jouer le dit, il ne se tait pas").toEqual([]);
  });
});
