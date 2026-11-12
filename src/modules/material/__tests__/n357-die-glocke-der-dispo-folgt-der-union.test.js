// ============================================================
//  DÉFAUT n°357 — LA CLOCHE DE LA DISPO SUIT L'UNION ET NOMME SON MOTIF.
//
//  Wortlaut 172 (décision de le propriétaire, 27.08, verbatim « q10a ») : la
//  notification `dispo:material` de `rueckgabeFaelligNotifikationen`
//  lit la MÊME population que le Vorschlag — l'union du Wortlaut 160
//  (Einsatz fini OU > 7 jours jamais rendu) — et son texte nomme le
//  motif EXACT du cas. L'ancien texte unique (« Einsatz beendet »)
//  aurait MENTI pour le cas des 7 jours.
//
//  L'ÉTAT MESURÉ AVANT : l'émetteur restait sur `einsatzVorbei` seul
//  (doctrine gardée pour Q8/Q10) — un cône oublié trente jours sur un
//  chantier qui tourne était ÜBERFÄLLIG à l'écran et la Dispo
//  n'entendait RIEN.
//
//  CE QUI NE BOUGE PAS : le canal HOMME (Wortlaut 163 ①, pins n°305 ⑬
//  et n°308 ⑰) — « bitte zurückbringen » reste réservé à l'Einsatz
//  fini. §39 : UNE cloche par occurrence, motif le plus fort d'abord.
//  La clé porte le FAIT (jour de `seit`, Wortlaut 166 / n°346).
//
//  Les attendus viennent du Wortlaut 172, jamais de l'implémentation.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { offeneRueckgaben, materialVorschlaege } from "../logic.js";
import { rueckgabeFaelligNotifikationen, rueckgabeFaelligBasis, hinfaelligeMeldungIds,
  RUECKGABE_FAELLIG_PRAEFIX } from "../../notifications/ereignisse.js";

const WAECHTER = readFileSync(new URL("../components/MaterialWaechter.jsx", import.meta.url), "utf8");

const NOW = new Date("2026-08-27T05:00:00");
const artikel = { id: "mat-p-n357-kegel", name: "P-N357-Kegel", bestand: 20, kategorie: "sonstiges" };
const planBis = (iso) => [{
  tag: "x", monday: iso,
  blocks: [{ titles: ["T12-N357", "", "", "", "", "", ""],
    days: [{ uhrzeit: "07-15" }, {}, {}, {}, {}, {}, {}] }],
}];
const draussenSeit = (isoTs, menge = 3) => ([
  { id: "b-n357", artikelId: artikel.id, typ: "ausgabe", baustelle: "T12-N357", menge, ts: isoTs,
    empfaenger: "Alex Nguefack", empfaengerId: "ma-alex" },
]);
const traeger = () => [{ id: "ma-alex", name: "Alex Nguefack", menge: 3 }];
const OFFEN = planBis("2027-02-15");   // le chantier tourne encore
const FERTIG = planBis("2026-08-10");  // fini selon le plan
const VIEUX = draussenSeit("2026-08-15T06:00:00.000Z"); // 12 jours dehors

describe("n°357 · UNIT — l'union, et le motif exact", () => {
  it("① ANCIENNETÉ SEULE : la Dispo entend, au motif des 7 jours — l'homme jamais", () => {
    const offen = offeneRueckgaben([artikel], VIEUX, OFFEN, NOW);
    expect(offen[0].ueberfaellig, "la position est bien überfällig").toBe(true);
    expect(offen[0].einsatzVorbei, "…par l'âge seul").toBe(false);
    const notifs = rueckgabeFaelligNotifikationen(offen, traeger);
    expect(notifs.filter((n) => String(n.an).startsWith("ma:")),
      "Wortlaut 163 ① : un automate n'accuse pas un homme sur une heuristique").toHaveLength(0);
    const dispo = notifs.filter((n) => String(n.an) === "dispo:material");
    expect(dispo).toHaveLength(1);
    expect(dispo[0].text).toContain("seit über 7 Tagen draußen (Einsatz läuft noch)");
    expect(dispo[0].text, "l'ancien texte unique aurait menti ici").not.toContain("Einsatz beendet");
  });

  it("② EINSATZ FINI : les deux canaux, texte de la Dispo inchangé", () => {
    const offen = offeneRueckgaben([artikel], VIEUX, FERTIG, NOW);
    const notifs = rueckgabeFaelligNotifikationen(offen, traeger);
    expect(notifs.some((n) => n.an === "ma:ma-alex"), "l'homme est sommé, comme avant").toBe(true);
    const dispo = notifs.filter((n) => String(n.an) === "dispo:material");
    expect(dispo).toHaveLength(1);
    expect(dispo[0].text).toContain("Einsatz beendet, Material noch draußen");
  });

  it("③ LES DEUX CONDITIONS : UNE cloche Dispo, au motif le plus fort (§39)", () => {
    // 12 jours dehors ET chantier fini : l'union est doublement vraie.
    const offen = offeneRueckgaben([artikel], VIEUX, FERTIG, NOW);
    const dispo = rueckgabeFaelligNotifikationen(offen, traeger)
      .filter((n) => String(n.an) === "dispo:material");
    expect(dispo, "une occurrence, une cloche — jamais deux").toHaveLength(1);
    expect(dispo[0].text).toContain("Einsatz beendet");
    expect(dispo[0].text).not.toContain("läuft noch");
  });

  it("④ LA CLÉ PORTE LE FAIT : nouveau `seit` → nouvelle occurrence, l'ancienne sort", () => {
    const basisAlt = rueckgabeFaelligBasis({ artikelId: artikel.id, baustelle: "T12-N357", seit: "2026-08-15T06:00:00.000Z" });
    expect(basisAlt, "le jour du fait est dans la clé").toContain(":2026-08-15");
    // rendu puis re-sorti le 25.08 : le fait change, la clé aussi
    const offenNeu = offeneRueckgaben([artikel], draussenSeit("2026-08-25T06:00:00.000Z"), FERTIG, NOW);
    const soll = rueckgabeFaelligNotifikationen(offenNeu, traeger).map((n) => n.id);
    expect(soll.some((id) => id.includes(":2026-08-25")), "la nouvelle occurrence émet").toBe(true);
    const posees = [{ id: basisAlt + ":dispo", typ: "material_rueckgabe_faellig" }];
    expect(hinfaelligeMeldungIds(posees, soll, { praefix: RUECKGABE_FAELLIG_PRAEFIX }),
      "l'occurrence d'avant n'est plus dans le soll — la sentinelle la retire")
      .toEqual([basisAlt + ":dispo"]);
  });

  it("⑤ CONTRE-ÉPREUVE : matériel rendu → aucune cloche", () => {
    const bew = [...VIEUX, { id: "r-n357", artikelId: artikel.id, typ: "rueckgabe", menge: 3,
      baustelle: "T12-N357", wer: "Lager", zustand: "einsatzbereit", ts: "2026-08-26T06:00:00.000Z" }];
    const offen = offeneRueckgaben([artikel], bew, FERTIG, NOW);
    expect(rueckgabeFaelligNotifikationen(offen, traeger)).toHaveLength(0);
  });
});

describe("n°357 · KETTE — la même population que le Vorschlag, et la sentinelle", () => {
  it("⑥ Vorschlag et cloche Dispo entendent le MÊME fait, dans les deux cas de l'union", () => {
    for (const plan of [OFFEN, FERTIG]) {
      const offen = offeneRueckgaben([artikel], VIEUX, plan, NOW);
      const vor = materialVorschlaege([artikel], VIEUX, plan, { now: NOW })
        .filter((v) => v.typ === "rueckgabe_faellig");
      const dispo = rueckgabeFaelligNotifikationen(offen, traeger)
        .filter((n) => String(n.an) === "dispo:material");
      expect(dispo.length, "cloche ssi Vorschlag").toBe(vor.length);
    }
  });

  it("⑦ la sentinelle passe la liste ENTIÈRE à l'émetteur — la porte de l'union vit chez lui", () => {
    expect(WAECHTER).toMatch(/rueckgabeFaelligNotifikationen\(offen, traegerVon\)/);
    expect(WAECHTER, "aucun pré-filtre einsatzVorbei chez l'appelant").not.toMatch(/offen\.filter\([^)]*einsatzVorbei/);
  });
});
