// S1-FRAGEN · Quellen PROJEKTE : dieselben Türen wie der Schirm Projekte (projekte/repository.js) und die Kette der Aufträge. Nur lesen.
import { kv } from "./grund.js";

const oder = async (f) => { try { return (await f()) ?? null; } catch { return null; } };

export const QUELLEN = {
  /** Projekte und Nachträge ; eine gefallene Lesung ist null, nie eine leere Liste. */
  async projekteListe() {
    const { PROJEKTE_KEY, NACHTRAG_KEY } = await import("../../../projekte/logic.js");
    const [projekte, nachtraege] = await Promise.all([kv(PROJEKTE_KEY, []), oder(() => kv(NACHTRAG_KEY, []))]);
    return Array.isArray(projekte) ? { projekte: projekte.filter(Boolean), nachtraege: Array.isArray(nachtraege) ? nachtraege.filter(Boolean) : null } : null;
  },
  /** Die Lesung des LV (Rechnungsausgang, Bestätigungen, Nachträge ; projektPremium.js#lvDatenLaden) ; `darf` : dieselbe Regel für Beträge wie bei der Marge. */
  async projekteLv(ctx) {
    const [{ betraegeSicht }, { RECHNUNG_ZUORDNUNG_KEY }, { NACHTRAG_KEY, KATALOG_KEY }] = await Promise.all([import("../../../planspiel1215/host/wirtschaftGeld1222.js"), import("../../../ln/rechnungRepository.js"), import("../../../projekte/logic.js")]);
    const [reg, zuordnung, nachtraege, kataloge] = await Promise.all([kv("state:rechnreg", { rows: [] }), kv(RECHNUNG_ZUORDNUNG_KEY, {}), kv(NACHTRAG_KEY, []), kv(KATALOG_KEY, {})]);
    return reg && Array.isArray(reg.rows) && zuordnung && Array.isArray(nachtraege) && kataloge ? { lv: { reg: reg.rows, zuordnung, nachtraege }, kataloge, darf: betraegeSicht(ctx && ctx.drole).darf } : null;
  },
  /** Was die Machbarkeit außer dem Wochenplan braucht (MachbarkeitPanel.jsx). Ein fehlender Teil bleibt null: die Rechnung sagt es dann. */
  async projekteMachbarkeit() {
    const [verf, qualis, verwaltung, material, unterkuenfte, uk] = await Promise.all([
      oder(() => kv("state:verf", {})), oder(() => kv("state:qualis", [])),
      oder(async () => (await import("../../../verwaltung/repository.js")).verwaltungRepository.uebersicht()),
      oder(async () => (await import("../../../material/repository.js")).materialRepository.uebersicht()),
      oder(async () => { const U = await import("../../../unterkunft/repository.js"); const [entscheidungen, regeln] = await Promise.all([U.unterkunftEntscheidungRepository.liste(), oder(() => U.unterkunftEntscheidungRegelnRepository.lesen())]); return { entscheidungen, regeln }; }),
      oder(() => kv("state:unterkunft", null)),   // Z0 24.12 : die eingetragenen Häuser (Name, Baustelle, Plätze) : « keine gebucht » verschwieg ein Haus der Baustelle
    ]);
    const l = (o, k) => (o && Array.isArray(o[k]) ? o[k] : null);
    return { verf, dokumente: { maDokumente: l(verwaltung, "maDokumente"), dokumentTypen: l(verwaltung, "dokumentTypen"), schulungen: l(verwaltung, "schulungen"), qualis: Array.isArray(qualis) ? qualis : null },
      material: l(material, "inventar") && l(material, "bewegungen") ? { inventar: material.inventar, bewegungen: material.bewegungen } : null, unterkuenfte: { entscheidungen: l(unterkuenfte, "entscheidungen"), regeln: unterkuenfte ? unterkuenfte.regeln : null, haeuser: uk && Array.isArray(uk.unterkuenfte) ? uk.unterkuenfte.filter((h) => h && !h.deletedAt && !h.archiviert && h.name).map((h) => ({ name: String(h.name), baustelle: String(h.baustelle || ""), plaetze: Number(h.plaetze) || null, vertragsEnde: String(h.vertragsEnde || "").slice(0, 10) })) : null } };
  },
  /** Die Ketten (state:ketten), wie die Lage sie liest. */
  async projekteKetten() {
    const [{ kettenRepository, KETTEN_KEY }, { frischGelesen }, { leseFehlerFuer }] = await Promise.all([import("../../../../lib/ketten/repository.js"), import("../../../../lib/storage.js"), import("../../../../lib/leseFehler.js")]);
    const l = await kettenRepository.liste(); return Array.isArray(l) && frischGelesen(KETTEN_KEY) && !leseFehlerFuer(KETTEN_KEY) ? l : null;
  },
};
