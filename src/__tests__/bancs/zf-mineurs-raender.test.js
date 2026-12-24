// ZF-m1 · bords (B.zf01, 07.11.2026 ; T41 · P1 P17). Données inventées.
// Sous read_from["zeit:zf_mineurs"] ; depuis le 24.12.2026 la règle vaut SANS clé (ordre du 24.12 : une demande d'un homonyme n'est plus refusée). Les bords ZF-m2 (nachweis.js) ne sont pas de ce lot.
import { describe, it, expect, vi, beforeEach } from "vitest";

const schalter = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) })); import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; schalterLeserSetzen(() => Object.fromEntries([...schalter].map((k) => [k, "an"]))); /* 15.11.2026 · VERLAUF n°4 : le module lit désormais le drapeau par le LECTEUR PUR de lib/schalterKarte.js (t40-regel-graph-rein). Dans l app, backendFlag.js pose ce lecteur ; ici, c est ce banc qui le pose, sur SA source, inchangée. La doublure de backendFlag reste pour les autres modules de ce banc. */
const { abwesenheitUeberschneidung } = await import("../../modules/abwesenheit/logic.js");
const { ZF_MINEURS_SCHALTER } = await import("../../modules/zeitbefund/zfMineurs.js"); beforeEach(() => schalterLeserSetzen(() => Object.fromEntries([...schalter].map((k) => [k, "an"]))));   /* 22.11.2026 · n°1051 : depuis 6b2936236a (lohn:gruppe_maid_1122, T2a), abwesenheit → lohn/logic → lohnGruppeMaId.js importe backendFlag : son chargement (import dynamique ci-dessus, APRÈS la pose de la l.6) repose le lecteur de l app (readFromKarte, carte vide) par-dessus celui du banc. Le banc le repose avant chaque cas, comme p103-auswirkungen-urlaub. */
const da = [{ id: "u1", typ: "urlaub", name: "Anna Muster", maId: "m-1", von: "2026-11-16", bis: "2026-11-20", status: "genehmigt" }];

describe("ZF-m1 · la personne : maId d'abord, sinon le nom", () => {
  beforeEach(() => { schalter.clear(); schalter.add(ZF_MINEURS_SCHALTER); });
  it("même maId, nom abîmé → conflit", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna  Muster ", maId: "m-1", von: "2026-11-18" })).not.toBe(null);
  });
  it("homonyme : même nom, AUTRE maId → pas de conflit (deux personnes)", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna Muster", maId: "m-2", von: "2026-11-18" })).toBe(null);
  });
  it("autre personne sans maId → pas de conflit", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Bert Beispiel", von: "2026-11-18" })).toBe(null);
  });
});

describe("ZF-m1 · clé éteinte : la même règle depuis le 24.12.2026", () => {
  beforeEach(() => { schalter.clear(); });
  it("homonyme (autre maId, même nom) → pas de conflit ; sans maId → conflit, comme hier", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna Muster", maId: "m-2", von: "2026-11-18" })).toBe(null);
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna Muster", von: "2026-11-18" })).not.toBe(null);
  });
  it("autre personne → pas de conflit", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Bert Beispiel", von: "2026-11-18" })).toBe(null);
  });
});
