// ============================================================
//  CONCEPT CACHÉ — GROUPE 1 de l'audit AUTO-LN (DOK 14.12) : ce que la bande premium cachait, sous concept:band_premium_reste_1214.
//   ① AUS (absente, « aus », « AN », true, "") : la bande premium de PROD à l'octet (md5 relevé sur 46145857ee, même scène)
//   ② AN : #174/#178 la marque « geplant » (zp-chip, texte de la bande d'hier) ; #7/#201 « Vom Zwilling erledigt » + « Rückgängig »
//      (kit) ; #18/#339 sous chaque fait : BandReste (Warum vivant, Faden : Schicht/Person/Projekt — Störung melden et trace du
//      Verlauf vivent dans le fil Schicht, banc navigateur) ; sans concept_reste : « Warum? » premium comme aujourd'hui
//   ③ les fichiers partagés : lignes COMPLÉTÉES, aucune ajoutée ; agir depuis la bande premium seulement clé AN ; paie : rien
//  Rouge avant (46145857ee : aucune de ces marques sous premium_ueberall), vert après. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
// 25.12.2026 (LOTS-RESTES, défaut vu par MAQUETTE) : « Warum? » ne répète plus la phrase de la ligne. Ce seul tri est mis de côté ici, pour que TOUT le reste
// se compare encore à l'octet ; ce qu'il retire, et qu'il ne retire rien d'autre, se prouve dans src/lib/__tests__/zeitpunkt-1225.test.jsx.
vi.mock("../../etape5/gesten.js", async (echt) => ({ ...(await echt()), warumZeilen: (k) => k }));

const K = "concept:band_premium_reste_1214";
const BASIS = { "zwilling:modul_band_1213": "an", "zwilling:premium_ueberall_1213": "an", "zwilling:concept_reste_1213": "an" };
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  return (await import("../../etape5/ZwillingModulBand.jsx")).default;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const fall = (id, x = {}) => ({ id, regel: "einweisung_fehlt", schwere: "orange", impakt: "sicherheit", text: "Einweisung fehlt",
  ursache: "Für die Schicht ist keine Einweisung eingetragen.", ziel: "plan", anker: "plan.x", anzahl: 1, beleg: {}, nichtGemessen: false,
  sid: "sid-1", baustelle: "Baustelle Nord", tag: "2026-12-15", ...x });
const HANDELN = { text: "Einweisung angefordert", rueckgaengig: async () => ({ zurueck: true }), grenze: "" };
const szene = (B, view = "plan") => r(h(B, { view, drole: "einsatzleiter", faelle: [fall("a", { anzahl: 2 }), fall("b", { schwere: "rot", text: "Schicht ohne Besetzung" })],
  listeOffen: true, jetzt: "2026-12-14T09:00:00.000Z", handelnSzene: HANDELN }));
const LEERE_KACHEL = '<li class="zp-zahl" data-ton="ungemessen" data-anker="zwilling.modul-band.stunden"><span>Stunden im Spiel</span><b>nicht gemessen</b></li>';
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
// Relevé sur 46145857ee (prod), même scène, mêmes clés : la bande premium d'aujourd'hui.
const PROD_MD5 = { plan: "0e4edab3be5ab5be691489948b2e7d8f", durchfuehrung: "6f97a4f2841584e4c2a5d9e6357df985" };

describe("BandPremium — groupe 1 (concept:band_premium_reste_1214)", () => {
  it("① AUS sous toutes ses formes : la bande premium de prod, à l'octet", async () => {
    for (const w of [undefined, "aus", "AN", true, ""]) {
      const B = await lade(w === undefined ? BASIS : { ...BASIS, [K]: w });
      for (const view of ["plan", "durchfuehrung"]) {
        const roh = szene(B, view), html = roh.replace("<b>wird gelesen</b>", "<b>nicht gemessen</b>"); expect(roh).toContain("<b>wird gelesen</b>");   // N6 24.12 : das eine Wort neu, sonst Byte für Byte
        // 24.12. (Chef : les écrans comme avant) : la tuile est de nouveau là, même sans heures ; tout est jugé à l'octet.
        expect(html).toContain(LEERE_KACHEL);
        expect(md5(html), `${String(w)} ${view}`).toBe(PROD_MD5[view]);
        expect(html).not.toMatch(/data-geste="gehandelt"|data-satz="geplant"|data-lebendig|data-geste="faden"/);
      }
    }
  });
  it("② AN : « geplant », « Vom Zwilling erledigt » + « Rückgängig », BandReste sous chaque fait", async () => {
    const B = await lade({ ...BASIS, [K]: "an" });
    const html = szene(B, "plan");
    expect(html).toContain('class="zp"');
    expect(html).toMatch(/<span class="zp-chip" data-ton="akzent" data-geste="gehandelt" role="status" style="[^"]+">Vom Zwilling erledigt: Einweisung angefordert<button type="button" class="zp-chip" data-geste="rueckgaengig" style="[^"]+">Rückgängig<\/button><\/span>/);
    expect(html.match(/data-lebendig=""/g)).toHaveLength(2);
    expect(html.match(/data-geste="faden"/g)).toHaveLength(2);
    expect(html).toContain('data-faden="schicht"');
    expect(html).not.toContain('data-geste="warum" open');
    const geplant = ["plan", "durchfuehrung", "ln"].map((v) => szene(B, v)).filter((x) => x.includes('data-satz="geplant"'));
    expect(geplant.length).toBeGreaterThan(0);
    expect(geplant[0]).toMatch(/<p class="zp-satz">[^<]+ <span class="zp-chip" data-ton="geplant" data-satz="geplant" title="Geplant: der Zwilling tut das auf diesem Schirm noch nicht.">geplant<\/span><\/p>/);
  });
  it("② AN sans concept_reste : « Warum? » premium comme aujourd'hui, la marque et l'action restent", async () => {
    const B = await lade({ "zwilling:modul_band_1213": "an", "zwilling:premium_ueberall_1213": "an", [K]: "an" });
    const html = szene(B, "plan");
    expect(html).not.toMatch(/data-lebendig|data-geste="faden"/);
    expect(html).toContain('class="zp-warum"');
    expect(html).toContain('data-geste="gehandelt"');
  });
  it("② AN, écran de paie : ni objet, ni fil, ni personne (la protection d'hier tient)", async () => {
    const B = await lade({ ...BASIS, [K]: "an" });
    const html = r(h(B, { view: "lohnmonat", drole: "lohn", faelle: [fall("l", { ziel: "lohnmonat", regel: "monat_nicht_abschliessbar", text: "Monat nicht abschließbar", anzahl: 7 })], listeOffen: true }));
    expect(html).not.toMatch(/data-faden="person"|Baustelle Nord|sid-1/);
  });
  it("③ lignes complétées, aucune ajoutée ; agir depuis la bande premium seulement clé AN", () => {
    const band = fs.readFileSync("src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx", "utf8").split("\n");
    expect(band.filter((l) => l.includes("bandPremiumResteAn")).length).toBe(3);
    expect(band.find((l) => l.includes("const handeln0 = useBandHandeln("))).toContain("bandAn: ein && (!premiumUeberallAn() || bandPremiumResteAn()),");
    expect(band.find((l) => l.startsWith("  if (premiumUeberallAn()) return <BandPremium"))).toContain("{...(bandPremiumResteAn() ? { handeln, reste: { ...reste, jetzt } } : {})}");
    const prem = fs.readFileSync("src/modules/zwillingRegler/premium/BandPremium.jsx", "utf8").split("\n");
    expect(prem.filter((l) => /bandPremiumResteAn|ZpGehandelt|BandReste|reste\b/.test(l)).length).toBe(5);
  });
});
