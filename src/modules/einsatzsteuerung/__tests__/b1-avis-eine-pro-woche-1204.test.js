// ============================================================
//  M10-B1 (04.12.2026) — circuit « Plan senden » → cloche du Mitarbeiter.
//  Décision (propriétaire, déléguée à M10) : une mise à jour REMPLACE la cloche
//  « bitte bestätigen » de la même semaine — une seule cloche par homme et par
//  semaine. Mesuré : 1er envoi M7 mardi+jeudi → `…:0:1` (« 2 Schichten ») ;
//  lundi ajouté, renvoi → `…:0:0` (« 3 Schichten ») : DEUX cloches ouvertes.
//  Clé client `einsatzsteuerung:avis_eine_pro_woche_1204`, AUS = rien lu,
//  rien retiré (l'app d'hier). Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { zuweisungAvise } from "../planStille.js";
import { AVIS_EINE_PRO_WOCHE_SCHALTER, avisEineProWocheSetzen, alteAviseZurueckziehen } from "../avisEinePlanWoche.js";

const TAG = "07.12-13.12.26";
const e = (tag, maId = "M7") => ({ maId, name: "Testa " + maId, weekTag: TAG, tag, block: 0, baustelle: "Strecke 6340" });

function speicher(start = []) {
  const liste = [...start]; const calls = { lesen: 0, weg: [] };
  return { liste, calls, repo: {
    async meldungenVomTyp(typen) { calls.lesen++; return liste.filter((n) => !typen || typen.includes(n.typ)); },
    async zurueckziehenAlle(ids) { calls.weg.push(...ids); for (const id of ids) { const i = liste.findIndex((n) => n.id === id); if (i >= 0) liste.splice(i, 1); } return { entfernt: ids.length }; },
  } };
}
const pose = (s, avise) => { for (const a of avise) { const i = s.liste.findIndex((n) => n.id === a.id); if (i >= 0) s.liste[i] = { ...a }; else s.liste.push({ ...a }); } };
const offeneFuer = (s, an) => s.liste.filter((n) => n.typ === "schicht_zuweisung" && n.an === an && n.ziel && n.ziel.weekTag === TAG);

afterEach(() => avisEineProWocheSetzen(null));

describe("B1 · une seule cloche « bitte bestätigen » par homme et par semaine", () => {
  it("TÉMOIN · sans retrait, la mise à jour laisse DEUX cloches", () => {
    const s = speicher();
    pose(s, zuweisungAvise([e(1), e(3)]));
    pose(s, zuweisungAvise([e(0), e(1), e(3)]));
    expect(offeneFuer(s, "ma:M7").length).toBe(2);
  });
  it("AN · la mise à jour retire l'ancienne cloche de la semaine, garde la nouvelle", async () => {
    avisEineProWocheSetzen(true);
    const s = speicher();
    pose(s, zuweisungAvise([e(1), e(3)]));
    const neu = zuweisungAvise([e(0), e(1), e(3)]);
    pose(s, neu);
    await alteAviseZurueckziehen({ weekTag: TAG, avise: neu }, s.repo);
    const bleibt = offeneFuer(s, "ma:M7");
    expect(bleibt.length).toBe(1);
    expect(bleibt[0].id).toBe(neu[0].id);
    expect(bleibt[0].text).toContain("3 Schichten");
  });
  it("AN · ni un autre homme, ni une autre semaine, ni un autre type ne sont touchés", async () => {
    avisEineProWocheSetzen(true);
    const s = speicher([
      { id: "x1", typ: "schicht_zuweisung", an: "ma:M8", ziel: { weekTag: TAG } },
      { id: "x2", typ: "schicht_zuweisung", an: "ma:M7", ziel: { weekTag: "14.12-20.12.26" } },
      { id: "x3", typ: "schicht_aenderung", an: "ma:M7", ziel: { weekTag: TAG } },
    ]);
    const neu = zuweisungAvise([e(0)]);
    pose(s, neu);
    const r = await alteAviseZurueckziehen({ weekTag: TAG, avise: neu }, s.repo);
    expect(r.ids).toEqual([]);
    expect(s.calls.weg).toEqual([]);
  });
  it("AUS (défaut) · rien n'est lu, rien n'est retiré", async () => {
    const s = speicher([{ id: "alt", typ: "schicht_zuweisung", an: "ma:M7", ziel: { weekTag: TAG } }]);
    const r = await alteAviseZurueckziehen({ weekTag: TAG, avise: zuweisungAvise([e(0)]) }, s.repo);
    expect(r.ids).toEqual([]);
    expect(s.calls.lesen).toBe(0);
    expect(s.calls.weg).toEqual([]);
  });
  it("AN · une lecture qui tombe ne retire rien et ne lève pas", async () => {
    avisEineProWocheSetzen(true);
    const repo = { async meldungenVomTyp() { throw new Error("réseau"); }, async zurueckziehenAlle() { throw new Error("jamais"); } };
    await expect(alteAviseZurueckziehen({ weekTag: TAG, avise: zuweisungAvise([e(0)]) }, repo)).resolves.toEqual({ ids: [] });
  });
  it("la clé et son branchement dans « Plan senden » (après un envoi réussi)", () => {
    expect(AVIS_EINE_PRO_WOCHE_SCHALTER).toBe("einsatzsteuerung:avis_eine_pro_woche_1204");
    const src = readFileSync(new URL("../planSenden.js", import.meta.url), "utf8");
    const iSend = src.indexOf("try { await meldeAlle(avise); }");
    const iWeg = src.indexOf("alteAviseZurueckziehen({ weekTag: week.tag, avise: avise.filter((a) => !verloren.includes(a)) })");
    expect(iSend).toBeGreaterThan(0);
    expect(iWeg).toBeGreaterThan(iSend);
  });
});
