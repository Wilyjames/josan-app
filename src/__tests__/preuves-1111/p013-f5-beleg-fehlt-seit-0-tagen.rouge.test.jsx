// ROUGE VOULU : la puce rouge « 🧾 Beleg fehlt seit 0 Tagen » le jour même du versement — à verdir par la
// correction dans src/modules/kraftstoff/components/LeitstandBelege.jsx:298-299 (TransaktionsKarte).
//
// Joué (parcours 013, 11.11.2026, téléphone 390×844 et bureau) : Belege & Konten, carte versée le soir
// même → « Beleg fehlt seit 0 Tagen ». `belegFehltSeitTagen` (logic.js:849) compte des tranches de 24 h :
// 0 le premier jour (et encore le lendemain matin d'un versement du soir) ; le gabarit écrit alors
// « seit 0 Tagen », phrase que personne ne dit. Attendu : « seit heute » pour 0, « seit 1 Tag », « seit N Tagen ».
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LeitstandBelege from "../../modules/kraftstoff/components/LeitstandBelege.jsx";
import { freigegebenOhneBeleg, ltVon, JETZT } from "./p013-welt.js";

const chip = () => {
  const h = renderToStaticMarkup(<LeitstandBelege lt={ltVon([freigegebenOhneBeleg()])} wer="Bank" toast={() => {}} drole="kraftstoff" />);
  const m = /🧾 Beleg fehlt seit[^<]*/.exec(h);
  return m ? m[0] : null;
};

describe("parcours 013 · F5 — « Beleg fehlt seit … » se lit comme une phrase", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });
  it("trois jours après : « seit 3 Tagen » (inchangé)", () => {
    vi.setSystemTime(new Date(new Date(JETZT).getTime() + 3 * 86400000 + 3600000));
    expect(chip()).toBe("🧾 Beleg fehlt seit 3 Tagen");
  });
  it("le jour même : pas « seit 0 Tagen »", () => {
    vi.setSystemTime(new Date(new Date(JETZT).getTime() + 2 * 3600000));
    expect(chip()).not.toBe("🧾 Beleg fehlt seit 0 Tagen");
    expect(chip()).toBe("🧾 Beleg fehlt seit heute");
  });
});
