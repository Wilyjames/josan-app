// ============================================================
//  LOT G7 (18.12.2026) — speicher.js : relire les sources juste avant d'exécuter un dossier de décision.
//   ① clé v2audit:g7_vorpruefung_1218 AUS (absente, ou dossier AUS) : entscheiden rend EXACTEMENT la même sortie qu'avant,
//      n'appelle ni relesen ni zwilling_entscheidung_vorpruefen
//   ② clé AN : source changée / non lue / relecture impossible → « neu_pruefen », la main de la Vernetzung n'est PAS appelée
//      (aucun ordre) ; relecture valide → l'ordre puis le choix, comme avant ; clés tabou refusées sans appel serveur
//   ③ phrase allemande (aucun montant, aucun nom)
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER, vorpruefungAn, vorpruefen, entscheiden, neuPruefenText } from "../speicher.js";

const DOSSIER = Object.freeze({ id: "ent-00000000000000d1", diagnose: { versionen: { wochenplan: "v7", stamm: "v3" } },
  optionen: [{ id: "var-a", geste: "zeuge.erinnern", ablauf: "D9.g7.zeuge", schritt: null }] });
const karte = (...an) => (k) => an.includes(k);
/** serveur simulé : même règle que 20261218540200 (compare aux versions du diagnostic) */
function welt() {
  const aufrufe = [];
  const rpc = vi.fn(async (name, a) => {
    aufrufe.push(name);
    if (name === "zwilling_entscheidung_vorpruefen") {
      const alt = DOSSIER.diagnose.versionen; const geaendert = []; const nicht = [];
      for (const k of Object.keys(alt).sort()) { const v = a.p_relesen[k]; if (v == null || v === "") nicht.push(k); else if (v !== alt[k]) geaendert.push({ quelle: k, alt: alt[k], neu: v }); }
      return { entscheidung_id: a.p_id, gueltig: !geaendert.length && !nicht.length, geaendert, nicht_gelesen: nicht, ohne_quellen: false };
    }
    if (name === "zwilling_entscheidung_entscheiden") return { id: a.p_id, phase: "entschieden", gewaehlt: a.p_option, effekt: a.p_effekt, auftrag_id: a.p_auftrag_id, neu: true };
    return { fehler: true, code: "42883" };
  });
  const handeln = vi.fn(async ({ schluessel }) => ({ lief: true, stufe: 3, effekt: "wartet_ja", auftrag: { id: "00000000-0000-0000-0000-000000000001", schluessel, status: "wartet_ja" } }));
  return { rpc, handeln, aufrufe };
}

describe("G7 · speicher.js · vorpruefung", () => {
  it("① clé AUS : même sortie qu'avant, ni relesen ni vorpruefen", async () => {
    for (const k of [karte(SPEICHER_SCHALTER), karte(SPEICHER_SCHALTER, `${VORPRUEFUNG_SCHALTER}x`)]) {
      const a = welt(); const b = welt(); const relesen = vi.fn(async () => ({ wochenplan: "v9" }));
      const ohne = await entscheiden(DOSSIER, "var-a", { handeln: a.handeln, rpc: a.rpc, karte: k });
      const mit = await entscheiden(DOSSIER, "var-a", { handeln: b.handeln, rpc: b.rpc, karte: k, relesen });
      expect(JSON.stringify(mit)).toBe(JSON.stringify(ohne));
      expect(relesen).not.toHaveBeenCalled();
      expect(b.aufrufe).toEqual(["zwilling_entscheidung_entscheiden"]);
      expect(b.handeln).toHaveBeenCalledTimes(1);
    }
    expect(vorpruefungAn(karte(VORPRUEFUNG_SCHALTER))).toBe(false);                 // sans le dossier stocké : AUS
    expect(await vorpruefen(DOSSIER, { relesen: async () => ({}), rpc: vi.fn(), karte: karte(SPEICHER_SCHALTER) })).toEqual({ lief: false, grund: "aus" });
  });
  it("② clé AN : écart / non lu → neu_pruefen, AUCUN ordre ; relecture valide → l'ordre puis le choix", async () => {
    const k = karte(SPEICHER_SCHALTER, VORPRUEFUNG_SCHALTER);
    let w = welt();
    let r = await entscheiden(DOSSIER, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: k, relesen: async () => ({ wochenplan: "v8", stamm: "v3" }) });
    expect(r).toMatchObject({ lief: false, grund: "neu_pruefen", vorpruefung: { lief: true, gueltig: false, geaendert: [{ quelle: "wochenplan", alt: "v7", neu: "v8" }] } });
    expect(w.handeln).not.toHaveBeenCalled(); expect(w.aufrufe).toEqual(["zwilling_entscheidung_vorpruefen"]);
    w = welt();
    r = await entscheiden(DOSSIER, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: k, relesen: async () => ({ wochenplan: "v7", stamm: null }) });
    expect(r).toMatchObject({ grund: "neu_pruefen", vorpruefung: { nichtGelesen: ["stamm"] } }); expect(w.handeln).not.toHaveBeenCalled();
    for (const relesen of [undefined, async () => { throw new Error("offline"); }, async () => null, async () => ["v7"]]) {
      w = welt();
      r = await entscheiden(DOSSIER, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: k, relesen });
      expect(r.grund).toBe("neu_pruefen"); expect(w.handeln).not.toHaveBeenCalled(); expect(w.aufrufe).toEqual([]);
    }
    w = welt();
    r = await entscheiden(DOSSIER, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: k, relesen: async () => ({ lohnsatz: "1", wochenplan: "v7", stamm: "v3" }) });
    expect(r).toMatchObject({ grund: "neu_pruefen", vorpruefung: { grund: "ungueltig" } }); expect(w.aufrufe).toEqual([]);
    w = welt();
    r = await entscheiden(DOSSIER, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: k, relesen: async () => ({ wochenplan: "v7", stamm: "v3" }) });
    expect(r).toMatchObject({ lief: true, wirkung: "wartet_ja", dossier: { phase: "entschieden" } });
    expect(w.aufrufe).toEqual(["zwilling_entscheidung_vorpruefen", "zwilling_entscheidung_entscheiden"]);
    expect(w.handeln).toHaveBeenCalledTimes(1);
    expect(w.handeln.mock.calls[0][0].schluessel).toBe(`v2dossier:${DOSSIER.id}:var-a`);
  });
  it("③ phrase allemande", () => {
    expect(neuPruefenText({ lief: true, gueltig: false, geaendert: [{ quelle: "wochenplan" }], nichtGelesen: ["stamm"], ohneQuellen: false }))
      .toBe("Seit der Diagnose geändert: wochenplan; nicht gelesen: stamm. Neue Freigabe nötig.");
    expect(neuPruefenText({ lief: true, gueltig: false, geaendert: [], nichtGelesen: [], ohneQuellen: true })).toBe("Die Diagnose nennt keine Quelle: neue Freigabe nötig.");
    expect(neuPruefenText({ lief: false })).toBe("Quellen nicht gelesen: erst neu lesen, dann neu freigeben.");
  });
});
