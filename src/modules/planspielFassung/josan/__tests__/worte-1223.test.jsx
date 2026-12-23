// S2-HANDELN 23.12.2026 (ABNAHME-2, COORD4) : ein Weg ohne Nachweis heißt nie « zulässig » ; eine Karte, die noch prüft, sagt es. Namen ERFUNDEN.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as F from "../../../../data/backendFlag.js";
import { wegKarte } from "../antwort.js";
import AuftragKarte from "../../../assistent/components/AuftragKarte.jsx";

const vor = { ...F.readFromKarte() }; afterEach(() => F._readFromFuerBank(vor));
const weg = (gr) => wegKarte({ ger: 60, satz: "Ersatz", p: [0], f: [], wahl: [{ bes: [{ p: 0, fn: "200", gr }] }] }, 0, { D1: { ma: [{ n: "Muster Person" }], o: [] } }).zeile;
const karte = (pruefungen, blockiert = true) => renderToStaticMarkup(<AuftragKarte befehl={{ titel: "Im Plan tauschen", wartetAufJa: true, blockiert, pruefungen, entwurf: { art: "schicht", zeilen: [] }, auftrag: { id: "x", vorschau: [] } }} onNein={() => {}} />);

describe("Worte vor dem Ja", () => {
  it("Weg : nur der Grund, nie « zulässig »", () => {
    const z = weg(["für 200 zulässig, noch zu bestätigen: kein Nachweis für 200 erfasst"]); expect(z).toContain("Nachweis fehlt: kein Nachweis für 200 erfasst"); expect(z).not.toMatch(/zulässig/);
    expect(weg(["für 200 zulässig, frei und ausgeruht"])).toContain("für 200 frei und ausgeruht"); expect(weg(["zulässig, aber die Schicht wird in Option 1 nicht vollständig"])).toContain("Die Schicht wird in Option 1 nicht vollständig");
  });
  it("Karte : « wird geprüft », solange geprüft wird ; danach das Urteil ; Schalter AUS wie gestern", () => {
    const l = [{ art: "tausch", stand: "offen", laeuft: true, text: "Der Tausch wird geprüft …" }];
    F._readFromFuerBank({ ...vor, "josan:zwilling_eins_1223": "an" }); expect(karte(l)).toContain("Entwurf — wird geprüft"); expect(karte([{ art: "tausch", stand: "verweigert", text: "Nein" }])).toContain("Entwurf — so nicht möglich"); expect(karte([], false)).toContain("Entwurf — wartet auf dein Ja");
    F._readFromFuerBank({ ...vor, "josan:zwilling_eins_1223": "aus" }); expect(karte(l)).toContain("Entwurf — so nicht möglich");
  });
});
