// Recherche globale (loupe / Ctrl K) — la liste des écrans que la coque lui passe :
//  P070-06 : « Mein Konto · TEAM », « Verlauf · PROTOKOLL » — anciens noms de groupe → le titre de la Zentrale.
//  P070-10 : la ligne « unter » de la Zentrale n'était pas passée (part App.jsx ; la recherche la lira).
//  050-F8  : « Papierkorb » → « Nichts gefunden. » → une entrée vers Dokumente, seulement pour qui peut le lire.
import { describe, it, expect } from "vitest";
import { zeile, klammerAb, jsxAusfuehren } from "./_app.js";
import { menueZentrale, zentraleVon } from "../../modules/gemeinsam/zentralen.js";
import { darfPapierkorbLesen } from "../../modules/papierkorb/logic.js";

const z = zeile("schirme={");
const AUSDRUCK = klammerAb(z, z.indexOf("schirme={") + "schirme=".length).slice(1, -1);
const NAV = [["TEAM", [["konto", "Mein Konto"]]], ["PERSONAL", [["dokumente", "Dokumente & Befähigungen"]]], ["PROTOKOLL", [["verlauf", "Verlauf"]]]];
const schirme = (drole, allow = ["konto", "dokumente", "verlauf"]) => jsxAusfuehren(AUSDRUCK, { NAV, menueZentrale, zentraleVon, darfPapierkorbLesen, drole, allow });

describe("LOT C · P070-06 / P070-10 — la recherche nomme les écrans comme le menu", () => {
  it("le groupe est le titre de la Zentrale, et sa ligne « unter » voyage", async () => {
    const s = await schirme("qm");
    for (const [id, lbl] of [["konto", "Mein Konto"], ["dokumente", "Dokumente & Befähigungen"], ["verlauf", "Verlauf"]]) {
      const e = s.find((x) => x.view === id && x.label === lbl);
      const mz = menueZentrale(id, NAV), zv = zentraleVon(id, NAV), g = zv && zv.glieder.find((x) => x.view === id);
      expect(e.gruppe, id).toBe((mz && mz.titel) || NAV.find((n) => n[1].some((i) => i[0] === id))[0]);
      expect(e.unter, id).toBe((g && g.unter) || undefined);
    }
    expect(s.find((x) => x.view === "verlauf").gruppe).not.toBe("PROTOKOLL");
  });
});
describe("LOT C · 050-F8 — « Papierkorb » se trouve, pour qui peut le lire", () => {
  it("Verwaltung / Administrator : une entrée vers Dokumente ; QM : aucune (aucun droit ne bouge)", async () => {
    const p = (s) => s.filter((x) => /Papierkorb/.test(x.label));
    expect(p(await schirme("verwaltung"))).toEqual([{ view: "dokumente", label: "Papierkorb (gelöschte Einträge)", gruppe: (menueZentrale("dokumente", NAV) || {}).titel || "PERSONAL" }]);
    expect(p(await schirme("master"))).toHaveLength(1);
    expect(darfPapierkorbLesen("qm")).toBe(false);
    expect(p(await schirme("qm"))).toEqual([]);
    expect(p(await schirme("verwaltung", ["konto"]))).toEqual([]);   // l'écran Dokumente n'est pas le sien : pas d'entrée
  });
});
