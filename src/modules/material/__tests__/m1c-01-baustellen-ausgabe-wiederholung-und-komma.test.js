// ============================================================
//  11.11.2026 · M1.c-material · revue complète, collisions + saisie —
//  « Ausgabe über den Baustellen-QR » (BaustellenAusgabeSheet, baustellenQr.js).
//
//  M1C-01 — LE RENVOI DOUBLAIT LES SORTIES DÉJÀ POSÉES. La feuille écrit une
//  Ausgabe PAR ligne. Si la 2e ligne est refusée (« nicht im Lager »), la 1re
//  est déjà en magasin ; l'utilisateur corrige et renvoie : la 1re ligne
//  partait une SECONDE fois (stock et coût du chantier doublés). La porte sait
//  rendre l'existant (`clientRequestId`, AUDIT-KOSTEN K12), mais la feuille
//  n'envoyait aucune clef. Attendu : une clef par envoi et par article, gardée
//  d'un essai à l'autre jusqu'au succès.
//  M1C-02 — LA GARDE DU DOUBLE CLIC ÉTAIT UN ÉTAT REACT (`busy`), qui ne change
//  qu'au rendu suivant : deux clics du même instant passaient tous les deux.
//  Attendu : une ref posée de façon synchrone avant le premier await.
//  M1C-03 — `<input type="number" step="1">` : « 5,5 » (un article au mètre)
//  devenait 55 (même cause que P024-01). Attendu : ZahlFeld.
//  DONNÉES INVENTÉES. ROUGE sur ac82d59cc (train 29), VERT après.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import * as R from "../baustellenQr.js";

const BS = "VT2609-B03 Karlsruhe";
const art = (id, name, bestand, einheit = "Stück") => ({ id, name, kategorie: "absperrung", einheit, bestand });
const KEGEL = art("u-kegel1", "Leitkegel", 20);
const BAKE = art("u-bake01", "Bake", 10);
const SCHIRM = readFileSync(new URL("../components/BaustellenQr.jsx", import.meta.url), "utf8");
const SHEET = SCHIRM.slice(SCHIRM.indexOf("export function BaustellenAusgabeSheet("));

describe("M1C-01 — le renvoi après un refus partiel ne double pas ce qui est déjà sorti", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false);
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T08:00:00.000Z")); });
  afterEach(() => { vi.useRealTimers(); });
  const wer = { wer: "Jonas Weber", empfaenger: "Jonas Weber", empfaengerId: "m01", gueltigeBaustellen: [BS] };

  it("1er essai : Kegel 3 passe, Bake 99 est refusée ; 2e essai (Bake 2), 15 s plus tard, même clef : Kegel reste UNE sortie", async () => {
    await sSet("state:material", { inventar: [KEGEL, BAKE], bewegungen: [] });
    const ruf = "bsaus-test-1";
    await expect(R.baustellenAusgabeBuchen({ inventar: [KEGEL, BAKE], baustelle: BS, ruf, ...wer,
      zeilen: [{ artikelId: "u-kegel1", menge: "3" }, { artikelId: "u-bake01", menge: 99 }] }))
      .rejects.toThrow(/Bake: Diese Menge ist nicht im Lager verfügbar/);
    vi.setSystemTime(new Date("2026-11-11T08:00:15.000Z"));   // au-delà de la garde « même ligne, moins de 10 s »
    const gebucht = await R.baustellenAusgabeBuchen({ inventar: [KEGEL, BAKE], baustelle: BS, ruf, ...wer,
      zeilen: [{ artikelId: "u-kegel1", menge: "3" }, { artikelId: "u-bake01", menge: 2 }] });
    expect(gebucht).toHaveLength(2);
    const S = await sGet("state:material", null);
    expect(S.bewegungen.filter((b) => b.typ === "ausgabe").map((b) => [b.artikelId, b.menge]))
      .toEqual([["u-kegel1", 3], ["u-bake01", 2]]);
  });
  it("le même envoi rejoué en entier (réseau lent) ne pose rien de plus", async () => {
    await sSet("state:material", { inventar: [KEGEL, BAKE], bewegungen: [] });
    const a = { inventar: [KEGEL, BAKE], baustelle: BS, ruf: "bsaus-test-2", ...wer,
      zeilen: [{ artikelId: "u-kegel1", menge: 4 }, { artikelId: "u-bake01", menge: 2 }] };
    await R.baustellenAusgabeBuchen(a);
    vi.setSystemTime(new Date("2026-11-11T08:01:00.000Z"));
    await R.baustellenAusgabeBuchen(a);
    expect((await sGet("state:material", null)).bewegungen).toHaveLength(2);
  });
  it("deux envois DIFFÉRENTS (deux clefs) restent deux sorties — un vrai second geste est un fait", async () => {
    await sSet("state:material", { inventar: [KEGEL], bewegungen: [] });
    const a = { inventar: [KEGEL], baustelle: BS, ...wer, zeilen: [{ artikelId: "u-kegel1", menge: 2 }] };
    await R.baustellenAusgabeBuchen({ ...a, ruf: "bsaus-a" });
    vi.setSystemTime(new Date("2026-11-11T08:01:00.000Z"));
    await R.baustellenAusgabeBuchen({ ...a, ruf: "bsaus-b" });
    expect((await sGet("state:material", null)).bewegungen).toHaveLength(2);
  });
  it("sans clef (anciens appelants) : comme avant", async () => {
    await sSet("state:material", { inventar: [KEGEL], bewegungen: [] });
    const g = await R.baustellenAusgabeBuchen({ inventar: [KEGEL], baustelle: BS, ...wer, zeilen: [{ artikelId: "u-kegel1", menge: 2 }] });
    expect(g).toHaveLength(1);
    expect(g[0].clientRequestId).toBeUndefined();
  });
});

describe("M1C-02 — la feuille : garde synchrone, une clef par envoi gardée jusqu'au succès", () => {
  const buchen = SHEET.slice(SHEET.indexOf("const buchen = async"), SHEET.indexOf("return ("));
  it("la garde est une ref posée AVANT le premier await et relâchée dans finally", () => {
    expect(buchen).toMatch(/if \(nurLesen \|\| sperre\.current\) return;\s*sperre\.current = true;/);
    expect(buchen.indexOf("sperre.current = true")).toBeLessThan(buchen.indexOf("await"));
    expect(buchen).toMatch(/finally \{ sperre\.current = false; setBusy\(false\); \}/);
  });
  it("la clef naît au premier essai, voyage avec l'envoi, et ne se remet à zéro qu'au succès", () => {
    expect(buchen).toMatch(/if \(!ruf\.current\) ruf\.current = /);
    expect(buchen).toMatch(/baustellenAusgabeBuchen\(\{[^}]*ruf: ruf\.current/);
    expect(buchen.indexOf("ruf.current = null")).toBeGreaterThan(buchen.indexOf("await baustellenAusgabeBuchen"));
    expect(buchen.slice(buchen.indexOf("catch")).includes("ruf.current = null")).toBe(false);
  });
});

describe("M1C-03 — « 5,5 » reste 5,5 : plus de champ numérique qui avale la virgule", () => {
  it("la Menge de la feuille est un ZahlFeld", () => {
    expect(SHEET).not.toMatch(/type="number"/);
    expect(SHEET).toMatch(/<ZahlFeld className="inp"[^>]*aria-label=\{`\$\{tt\("Menge"\)\} \$\{a\.name\}`\}/);
    expect(SCHIRM).toMatch(/import ZahlFeld from "\.\.\/\.\.\/\.\.\/components\/ZahlFeld\.jsx";/);
  });
  it("la porte de la liste lit la virgule allemande", async () => {
    for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false);
    const BAND = art("u-band", "Flatterband", 100, "m");
    await sSet("state:material", { inventar: [BAND], bewegungen: [] });
    const g = await R.baustellenAusgabeBuchen({ inventar: [BAND], baustelle: BS, zeilen: [{ artikelId: "u-band", menge: "5,5" }],
      wer: "J", empfaenger: "J", gueltigeBaustellen: [BS] });
    expect(g[0].menge).toBe(5.5);
  });
});
