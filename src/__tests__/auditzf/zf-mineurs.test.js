// AUDIT ZEITERFASSUNG · Mineurs (T41 · P1 P17, source coord/zf-mineurs). DONNÉES INVENTÉES.
// ZF-m1 sous read_from["zeit:zf_mineurs"] (AUS par défaut). ZF-m2 (nachweis.js) est porté hors de ce lot.
import { describe, it, expect, vi, beforeEach } from "vitest";

const schalter = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) })); import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; schalterLeserSetzen(() => Object.fromEntries([...schalter].map((k) => [k, "an"]))); /* 15.11.2026 · VERLAUF n°4 : le module lit désormais le drapeau par le LECTEUR PUR de lib/schalterKarte.js (t40-regel-graph-rein). Dans l app, backendFlag.js pose ce lecteur ; ici, c est ce banc qui le pose, sur SA source, inchangée. La doublure de backendFlag reste pour les autres modules de ce banc. */
const { abwesenheitUeberschneidung } = await import("../../modules/abwesenheit/logic.js");
const { ZF_MINEURS_SCHALTER, zfMineursAn } = await import("../../modules/zeitbefund/zfMineurs.js"); beforeEach(() => schalterLeserSetzen(() => Object.fromEntries([...schalter].map((k) => [k, "an"]))));   /* 22.11.2026 · n°1051 : depuis 6b2936236a (lohn:gruppe_maid_1122, T2a), abwesenheit → lohn/logic → lohnGruppeMaId.js importe backendFlag : son chargement (import dynamique ci-dessus, APRÈS la pose de la l.6) repose le lecteur de l app (readFromKarte, carte vide) par-dessus celui du banc. Le banc le repose avant chaque cas, comme p103-auswirkungen-urlaub. */

describe("ZF-m1 · le garde-fou « un jour ne compte jamais deux fois » et la graphie", () => {
  beforeEach(() => { schalter.clear(); schalter.add(ZF_MINEURS_SCHALTER); });
  const da = [{ id: "u1", typ: "urlaub", name: "Anna Muster", maId: "m-1", von: "2026-11-16", bis: "2026-11-20", status: "genehmigt" }];
  it("l'interrupteur s'appelle zeit:zf_mineurs", () => { expect(ZF_MINEURS_SCHALTER).toBe("zeit:zf_mineurs"); expect(zfMineursAn()).toBe(true); });
  it("témoin : même graphie → conflit", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna Muster", von: "2026-11-18", bis: "2026-11-18" })).not.toBe(null);
  });
  it("double espace (saisie bureau) → conflit aussi", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna  Muster", von: "2026-11-18", bis: "2026-11-18" })).not.toBe(null);
  });
});
