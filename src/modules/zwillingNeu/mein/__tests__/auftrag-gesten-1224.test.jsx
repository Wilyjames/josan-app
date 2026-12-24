// zwilling:vorschlag_ja_1223 sur la page neuve : un Vorschlag se prend, un ordre raté se refait ou se retire, avec le vrai nom de la chose. Données inventées.
import { afterEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { gesteRegistrieren } from "../../../../lib/vernetzung/gesten.js";

let zustand = [];   // la ligne ouverte se monte sans navigateur : les états d'une Gruppe, dans l'ordre du code (auf, frage, liste, fertig)
// eslint-disable-next-line react-hooks/rules-of-hooks -- faux useState du banc, pas un composant
vi.mock("react", async (echt) => { const R = await echt(); return { ...R, useState: (x) => (zustand.length ? [zustand.shift(), () => {}] : R.useState(x)) }; });
const { renderToStaticMarkup } = await import("react-dom/server");
const { default: Auftraege } = await import("../Auftraege.jsx");
gesteRegistrieren({ id: "probe.geste1224", text: "Probe ausführen", domaene: "verw", deckel: 4, entwurf: () => ({}), ausfuehren: async () => ({}) });
afterEach(() => { schalterLeserSetzen(null); zustand = []; });

const gruppe = (a) => ({ id: `${a.status}:x`, geste: a.geste, thema: "Probe", status: a.status, sammel: null, meins: true, anzahl: 1, ids: [a.id], bis: null, auftraege: [a] });
const bild = (a, an = true) => { schalterLeserSetzen(() => (an ? { "zwilling:vorschlag_ja_1223": "an" } : {})); zustand = [true, false, undefined, 0];
  return renderToStaticMarkup(<Auftraege vorschlaege={{ mindestens: false, gruppen: [gruppe({ id: "1", geste: "probe.geste1224", entwurf: { id: "9" }, worauf: "Person: Probe Eins", ...a })] }} laden={() => []} alle={() => {}} einer={() => {}} onZiel={() => {}} laeuft={false} meldung={null} />); };
void React;
describe("les gestes d'un ordre", () => {
  it("Vorschlag : « Ja, ausführen » et « Verwerfen », avec le nom ; clé éteinte : « Verwerfen » seul", () => {
    const h = bild({ status: "vorschlag" }); expect(h).toContain("Person: Probe Eins"); expect(h).toContain("Ja, ausführen"); expect(h).toContain("Verwerfen");
    const aus = bild({ status: "vorschlag" }, false); expect(aus).not.toContain("Ja, ausführen"); expect(aus).toContain("Verwerfen");
  });
  it("une valeur que seule une personne connaît : « Stammdaten öffnen », pas de Ja", () => { const h = bild({ status: "vorschlag", geste: "st.feldAendern" }); expect(h).toContain("Stammdaten öffnen"); expect(h).not.toContain("Ja, ausführen"); });
  it("pas réussi : « Noch einmal » et « Verwerfen » ; « unklar », ou décidé par un autre : aucun bouton", () => {
    const h = bild({ status: "fehler", ergebnis: { fehler: "ausfuehren" } }); expect(h).toContain("Noch einmal"); expect(h).toContain("Verwerfen");
    for (const x of [{ ergebnis: { fehler: "unklar" } }, { ergebnis: {}, darf_entscheiden: false, entscheidet: "Das entscheidet: Fuhrpark." }]) expect(bild({ status: "fehler", ...x })).not.toMatch(/Noch einmal|Verwerfen/);
  });
});
