// ROUGE VOULU (A.u-prep2) jusqu'à la pose de PATCHS-APPJSX/VIDEO-28.md par le porteur d'App.jsx.
// Vidéo n°28 — Plan → Push : la boîte « Benachrichtigungen aktivieren » portait 🗑 et un bouton rouge
// (FrageHost : une boîte sans `gefahr` est une boîte de danger). Attendu : « ? », bouton primaire.
import { describe, it, expect } from "vitest";
import { stueckeNach, jsxAusfuehren } from "./_app.js";

const boxen = (titel) => stueckeNach("frage({", 12, (z) => z.includes(`titel:tt("${titel}")`)).filter((s) => s.startsWith(`{titel:tt("${titel}")`));

describe("u-prep2 · Vidéo n°28 — allumer les avis n'est pas une boîte de danger", () => {
  it("la question « Benachrichtigungen aktivieren » dit gefahr:false", async () => {
    const alle = boxen("Benachrichtigungen aktivieren");
    expect(alle).toHaveLength(1);
    const o = await jsxAusfuehren(alle[0], { tt: (x) => x });
    expect(o.titel).toBe("Benachrichtigungen aktivieren");
    expect(o.okLabel).toBe("Benachrichtigungen aktivieren");
    expect(o.text).toContain("sobald sich dein Plan ändert");
    expect(o.gefahr).toBe(false);   // FrageHost.jsx:67 `gefahr !== false` = 🗑 + rouge
  });
  it("témoin : une vraie suppression reste une boîte de danger (aucun gefahr:false)", () => {
    const loeschen = boxen("Diese Lohnabrechnung löschen?");
    expect(loeschen.length).toBeGreaterThan(0);
    for (const s of loeschen) expect(s).not.toContain("gefahr:false");
  });
});
