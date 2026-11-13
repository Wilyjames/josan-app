// FAUTE-A2-partiels-18 (audit 13.11, mineure) — la pastille de l'en-tête de la chaîne : un mot, et le rouge
// pour une chaîne interrompue. Monde inventé.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ErsatzVorbereiten from "../../modules/ketten/components/ErsatzVorbereiten.jsx";
import { ABWESENHEIT_KETTE } from "../../lib/ketten/abwesenheit.js";
import { kettenVorschau, schrittNeu, ketteZaehler, ketteStand } from "../../lib/ketten/kette.js";

const KONTEXT = { abwesender: "Test A", ersatz: "Test B", baustelle: "Teststadt", datum: "2026-10-02", funktion: "150 SA" };
const VORSCHAU = kettenVorschau(ABWESENHEIT_KETTE, { darfBereich: () => true });
const dossier = (staende = {}, abgebrochen = null) => {
  const k = { id: "abwesenheit:t", kette: "abwesenheit", abgebrochen,
    schritte: ABWESENHEIT_KETTE.schritte.map((s) => (staende[s.code] ? { ...schrittNeu(s.code), stand: staende[s.code], rang: 2 } : schrittNeu(s.code))) };
  return { ...k, zaehler: { ...ketteZaehler(k), stand: ketteStand(k) } };
};
const chip = (kette) => {
  const html = renderToStaticMarkup(createElement(ErsatzVorbereiten, { kontext: KONTEXT, vorschau: VORSCHAU, kette }));
  const m = /<span class="kf-chip ([a-z]+)">([^<]*)<\/span>/.exec(html);
  return m ? { farbe: m[1], wort: m[2] } : null;
};

describe("FAUTE-A2-partiels-18 · pastille de la chaîne", () => {
  it("une chaîne interrompue est ROUGE et dit « abgebrochen »", () => {
    const k = dossier({}, { am: "2026-10-01T08:00:00.000Z", grund: "test" });
    expect(k.zaehler.stand).toBe("abgebrochen");
    expect(chip(k), JSON.stringify(chip(k))).toEqual({ farbe: "rot", wort: "abgebrochen" });
  });
  it("« vorbereitet » et « teilweise » ont un mot, pas le code brut", () => {
    const v = chip(dossier());
    expect(v.wort).not.toBe("vorbereitet");
    expect(v.wort).toMatch(/vorbereitet/);
    const t = dossier({ plan_ersetzen: "erledigt" });
    expect(t.zaehler.stand).toBe("teilweise");
    expect(chip(t).wort).not.toBe("teilweise");
  });
  it("témoin : une chaîne finie reste verte", () => {
    const k = dossier(Object.fromEntries(ABWESENHEIT_KETTE.schritte.map((s) => [s.code, "erledigt"])));
    expect(chip(k).farbe).toBe("gruen");
  });
});
