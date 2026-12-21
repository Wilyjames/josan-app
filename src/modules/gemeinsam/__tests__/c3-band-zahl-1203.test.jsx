// ============================================================
//  M9 (03.12) LN-STRUKTUR C-3 — LE COMPTEUR « À FAIRE » DANS LA BANDE DU RESSORT.
//  enteteModell.js reste INTACT (figé par les bancs Tagesbericht A10/A12) : c'est ZentraleBand qui lit le champ OPTIONNEL
//  `zahlen` (par Bereich) de l'annonce et peint la pastille de la maison (`seg-badge`) seulement si le compteur est > 0.
//  SANS `zahlen` (tous les modules d'aujourd'hui), les Glieder et la bande sont ceux d'hier, À L'OCTET.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { bereichZiel } from "../modulBereiche.js";
import { FG_BEREICHE } from "../../fahrgemeinschaft/fgBereiche.js";
import { MAT_BEREICHE, MATQR_BEREICHE } from "../../material/matBereiche.js";
import { UK_BEREICHE } from "../../unterkunft/ukBereiche.js";
import { KF_BEREICHE } from "../../kraftstoff/kfBereiche.js";
import { PJ_BEREICHE } from "../../projekte/pjBereiche.js";
import { LN_BEREICHE } from "../../ln/lnBereiche.js";
import { LN_ORDRE_GRUPPEN } from "../../ln/lnOrdre.js";
import { LN_ZONEN } from "../../ln/lnStruktur.js";

/** La fonction d'HIER (avant C-3), mot pour mot : la référence. */
function gliederHier(mb) {
  const da = mb.da || (() => true);
  return (mb.bereiche || []).map((b) => ({ view: b.id, label: b.titel, unter: b.unter, linie: b.icon, an: b.id === mb.aktiv,
    waehle: () => mb.onWahl && mb.onWahl(bereichZiel(mb.bereiche, b.id, da, mb.zahlReiter || null)) }));
}
const ohneFn = (l) => JSON.stringify(l.map(({ waehle, ...g }) => g));
const TABELLEN = { FG_BEREICHE, MAT_BEREICHE, MATQR_BEREICHE, UK_BEREICHE, KF_BEREICHE, PJ_BEREICHE, LN_BEREICHE, LN_ORDRE_GRUPPEN, LN_ZONEN };

async function lade() {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank({ "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an" });
  const M = await import("../enteteModell.js");
  const Z = (await import("../ZentraleBand.jsx")).default;
  return { M, Z };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("C-3 · enteteModell : `zahlen` optionnel ; absent → la bande d'hier, à l'octet", () => {
  it("sans `zahlen` : chaque table de Bereiche donne EXACTEMENT les Glieder d'hier (aucun champ `zahl`), et le même geste", async () => {
    const { M } = await lade();
    for (const [name, bereiche] of Object.entries(TABELLEN)) {
      const wahl = []; const mb = { bereiche, aktiv: bereiche[1] ? bereiche[1].id : bereiche[0].id, onWahl: (s) => wahl.push(s), zahlReiter: { [bereiche[0].id]: [{ seg: bereiche[0].segs[0], n: 3 }] } };
      const jetzt = M.modulBandGlieder(mb); const hier = gliederHier(mb);
      expect(ohneFn(jetzt), name).toBe(ohneFn(hier));
      expect(jetzt.some((g) => "zahl" in g), name).toBe(false);
      jetzt.forEach((g) => g.waehle()); const a = wahl.splice(0); hier.forEach((g) => g.waehle());
      expect(a, name).toEqual(wahl);
    }
  });
  it("avec `zahlen` : modulBandGlieder les ignore (enteteModell inchangé) ; ZentraleBand peint 4 et 2, rien pour 0", async () => {
    const { M, Z } = await lade();
    const mb = { bereiche: LN_ZONEN, aktiv: "pruefen", onWahl: () => {}, zahlen: { pruefen: 4, fehlend: 0, abrechnung: 2 } };
    expect(M.modulBandGlieder(mb).some((g) => "zahl" in g)).toBe(false);
    M.modulBandMelden("ln", mb);
    const html = r(h(Z, { view: "ln", nav: [["LN", [["ln", "Leistungsnachweise", null]]]], go: () => {} }));
    expect([...html.matchAll(/<span class="seg-badge"[^>]*>(\d+)<\/span>/g)].map((m) => m[1])).toEqual(["4", "2"]);
  });
  it("ZentraleBand : sans compteur, aucune pastille dans la bande ; avec, la pastille de la maison (seg-badge) dans son onglet", async () => {
    const NAV = [["KRAFTSTOFF", [["fuel", "Kraftstoff", null]]]];
    const { M, Z } = await lade();
    M.modulBandMelden("fuel", { bereiche: KF_BEREICHE, aktiv: KF_BEREICHE[0].id, onWahl: () => {} });
    const ohne = r(h(Z, { view: "fuel", nav: NAV, go: () => {} }));
    expect(ohne).not.toContain("seg-badge");
    M.modulBandMelden("fuel", { bereiche: KF_BEREICHE, aktiv: KF_BEREICHE[0].id, onWahl: () => {}, zahlen: { [KF_BEREICHE[1].id]: 7 } });
    const mit = r(h(Z, { view: "fuel", nav: NAV, go: () => {} }));
    expect(mit).toMatch(new RegExp(`data-anker="zentrale\\.[a-z]+\\.${KF_BEREICHE[1].id}"[^>]*>(?:(?!</button>)[\\s\\S])*<span class="seg-badge"[^>]*>7</span></button>`));
    expect(mit.replace(/<span class="seg-badge"[^>]*>7<\/span>/, "")).toBe(ohne);
  });
});
