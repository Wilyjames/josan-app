// T6 : « Was hast du gelernt? » — la réponse de Wily porte le même nombre que la page. Monde inventé.
import { describe, it, expect, afterEach } from "vitest";
import { gelerntFragt, gelerntSaetze, gelerntAntwort, GELERNT_FRAGE } from "../wily.js";
import { gedaechtnisEins, EIN_GEDAECHTNIS_SCHALTER } from "../../../lib/gedaechtnisEins1224/eins.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

afterEach(() => schalterLeserSetzen(null));
const G = () => gedaechtnisEins({ lehren: [{ id: "l1", text: "Schlüssel liegt beim Pförtner", bereich: "unterkunft", geltung: {}, am: "2026-12-01T08:00:00Z", ereignisse: [] }], wily: [{ familie: "Stunden", nein: 3 }], plan: [{ id: "p", text: "Baustelle X, KW 2, Plan B: 3 von 4 geplanten Einsätzen blieben wie geplant", beleg: "3 von 3 sind abgerechnet." }] });

describe("Wily : « Was hast du gelernt? »", () => {
  it("la question se lit ; clé éteinte : jamais", () => {
    for (const s of ["Was hast du gelernt?", "was hast du bisher gelernt", "Was hat der Zwilling gelernt?", "Zeig mir dein Gedächtnis", "Das habe ich gelernt"]) expect(GELERNT_FRAGE.test(s), s).toBe(true);
    for (const s of ["Was hast du heute gemacht?", "Wer hat was gelernt und wo?", "Lerne das"]) expect(GELERNT_FRAGE.test(s), s).toBe(false);
    expect(gelerntFragt("Was hast du gelernt?")).toBe(false);
    schalterLeserSetzen(() => ({ [EIN_GEDAECHTNIS_SCHALTER]: "an" }));
    expect(gelerntFragt("Was hast du gelernt?")).toBe(true);
  });
  it("même phrase de tête, même nombre que la liste ; chaque ligne comptée y est", () => {
    const g = G(), a = gelerntSaetze(g);
    expect(a.saetze[0]).toEqual({ text: "3 Sachen gelernt.", kopf: true });
    expect(a.saetze.map((s) => s.text)).toEqual(["3 Sachen gelernt.", "Festgehaltene Lehren: 1.", "Schlüssel liegt beim Pförtner.", "Geplant und wirklich gelaufen: 1.", "Baustelle X, KW 2, Plan B: 3 von 4 geplanten Einsätzen blieben wie geplant. 3 von 3 sind abgerechnet.", "Rückmeldungen an Wily: 1.", "Wily zeigt weniger Beispiele zu „Stunden“, weil du 3× Nein gesagt hast."]);
    expect(a.saetze.length - 1 - g.gelesen.filter((q) => g.jeQuelle[q]).length).toBe(g.zahl);
  });
  it("pas lu : dit ; la lecture vient du lecteur unique", async () => {
    expect(gelerntSaetze(null).saetze[0].text).toBe("Das Gedächtnis ist gerade nicht gelesen.");
    const g = G(), a = await gelerntAntwort({ profil: "chefin" }, { holen: async () => g });
    expect(a.saetze[0].text).toBe(g.satz);
    expect((await gelerntAntwort({ profil: "chefin" }, { holen: async () => { throw new Error("aus"); } })).saetze[0].text).toMatch(/nicht gelesen/);
  });
});
