// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : Kraftstoff › Bericht, section « KRAFTSTOFF — ABWEICHUNGEN » — la phrase d'aide dit
// « Der ins Kosten fließende Betrag … » (allemand faux) — à verdir par la correction dans
// src/modules/kraftstoff/components/KraftstoffAbweichungen.jsx:30 (« Der in die Kosten fließende Betrag … »).
// PARCOURS 033 (Disposition · Kraftstoff), lu à l'écran du build local, téléphone et bureau.
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../modules/kraftstoff/hooks.js", () => ({
  useLeitstand: () => ({ laedt: false, anfragen: [] }),
}));
const { default: KraftstoffAbweichungen } = await import("../../modules/kraftstoff/components/KraftstoffAbweichungen.jsx");

describe("PARCOURS 033 · Bericht › Abweichungen — la phrase d'aide", () => {
  const html = renderToStaticMarkup(createElement(KraftstoffAbweichungen));
  it("témoin : la section est rendue", () => { expect(html).toContain("ABWEICHUNGEN"); });
  it("ROUGE : « in die Kosten », jamais « ins Kosten »", () => {
    expect(html).not.toContain("ins Kosten");
    expect(html).toContain("Der in die Kosten fließende Betrag");
  });
});
