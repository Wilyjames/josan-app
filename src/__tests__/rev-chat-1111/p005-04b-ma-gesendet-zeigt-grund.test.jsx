// rev-chat-1111 · MaGesendet (fil MA du chat) ne montrait ni le motif d'un refus, ni la question
// d'une Rückfrage, ni les jours ouvrés que la carte porte déjà (gesendetKarte.grund / .tage).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MaGesendet from "../../modules/chat/components/MaGesendet.jsx";
import { gesendetAnsicht } from "../../modules/chat/gesendetAnsicht.js";
import { anforderungKarte } from "../../modules/chat/maKanaele/todoKarten.js";
import MaTodoKarten from "../../modules/chat/maKanaele/MaTodoKarten.jsx";

const antraege = [
  { id: "a1", typ: "sonstige", name: "Test Person", status: "rueckfrage", bearbeitungNotiz: "Welche Größe genau?", grund: "Arbeitshose", erstellt: "2026-11-10T10:00:00Z" },
  { id: "a2", typ: "urlaub", name: "Test Person", status: "eingereicht", von: "2026-12-21", bis: "2027-01-04", erstellt: "2026-11-09T10:00:00Z" },
  { id: "a3", typ: "urlaub", name: "Test Person", status: "eingereicht", von: "2026-11-17", bis: "2026-11-17", erstellt: "2026-11-08T10:00:00Z" },
];

describe("MaGesendet — question, motif et jours lisibles", () => {
  it("la question de la Rückfrage et « 9 Arbeitstage » s'affichent ; le texte du MA ne se lit pas comme motif", () => {
    const html = renderToStaticMarkup(<MaGesendet name="Test Person" anfang={gesendetAnsicht(antraege, () => true)} />);
    expect(html).toContain("Welche Größe genau?");
    expect(html).toContain("9 Arbeitstage");
    expect(html).toContain("1 Arbeitstag ·");
    expect(html).not.toContain("Arbeitshose");
  });
  it("F08 à l'écran : la carte « Dokument senden » nomme le document", () => {
    const k = anforderungKarte({ id: "x1", typ: "dokument_anfordern", titel: "Dokument senden", details: { dokument: "AU-Bescheinigung" } });
    const html = renderToStaticMarkup(<MaTodoKarten anfang={[k]} abteilung="einsatzleitung" />);
    expect(html).toContain("Dokument senden");
    expect(html).toContain("Dokument: AU-Bescheinigung");
  });
});
