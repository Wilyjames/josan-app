// C2-PLAN-QUELLEN 1222 — le rapport d'écart app/ville (AU-5.12) et les titres clairs (fix:planspiel_titel_klar_1222).
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import KAT from "../../../../lesen/ablaeufeKatalog1217.gen.json";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { BELEG_WEGE, NICHT_GEZEIGT } from "../../belege/wege.js";
import { abweichungen, ohneAusnahmen, wiedergefunden, TECHNISCH } from "../abweichung.js";
import { heuteBauen } from "../einbauen.js";
import { TITEL, TITEL_KLAR_SCHALTER } from "../titel.js";

const lies = (f) => JSON.parse(fs.readFileSync(f, "utf8")), daten = () => lies("docs/planspiel-1215/daten.json");
const felder = [...new Set([...BELEG_WEGE.flatMap((w) => w.dateien), ...Object.keys(NICHT_GEZEIGT)])].map((d) => (d.startsWith("src/") ? d : `src/modules/${d}`));
const an = () => schalterLeserSetzen(() => ({ [TITEL_KLAR_SCHALTER]: "an" }));
const arten = (q) => abweichungen({ daten: daten(), felder, ...q });
afterEach(() => schalterLeserSetzen(null));

describe("le rapport d'écart", () => {
  it("chaque signal et chaque Ablauf : carte, bâtiment, chemin", () => {
    const w = wiedergefunden(); expect(w.fehler).toEqual([]);
    expect(w.signale).toBe(w.soll.signale); expect(w.ablaeufe + w.lohn).toBe(KAT.ablaeufe.length);
  });
  it("AN : il ne reste que des écarts justifiés", () => {
    an(); const ausn = lies("scripts/c2-plan-heute/ausnahmen.json").ausnahmen.filter((a) => a.art !== "fehlt");   // le relevé des gestes : par la commande
    expect(ohneAusnahmen(arten({}), ausn).offen).toEqual([]);
  });
  it("chaque sorte rougit : geste neuf, geste disparu, module en moins, fichier plus vieux que sa source", () => {
    an(); const d = daten(); d.listen.module = d.listen.module.slice(1);
    const l = abweichungen({ daten: d, felder, gesten: [{ datei: "src/neu.js", funktion: "speichern", profil: "mitarbeiter", schirm: "src/Neu.jsx:1" }], stand: { gesten: { "src/alt.js#weg": null } }, frisch: [{ datei: "x.gen.json", grund: "pas à jour" }] });
    expect(l.find((x) => x.id === "src/neu.js#speichern")).toMatchObject({ art: "fehlt", text: expect.stringContaining("App Mitarbeiter") });
    expect(l.find((x) => x.id === "src/alt.js#weg").art).toBe("weg"); expect(l.find((x) => x.id === "Modules").art).toBe("fehlt"); expect(l.find((x) => x.id === "x.gen.json").art).toBe("alt");
  });
  it("une exception sans raison, ou devenue inutile, ne cache rien", () => {
    const l = [{ art: "weg", id: "a", text: "" }];
    expect(ohneAusnahmen(l, [{ art: "weg", id: "a", grund: "" }]).offen).toHaveLength(1);
    expect(ohneAusnahmen(l, [{ art: "weg", id: "a", grund: "raison écrite" }, { art: "weg", id: "b", grund: "raison écrite" }]).offen).toMatchObject([{ id: "b" }]);
  });
});
describe("les titres", () => {
  it("AUS : ceux d'hier ; AN : la table, sans un mot du code", () => {
    const titel = () => { const a = heuteBauen({ karte: null, kat: KAT }).ablaeufe.find((x) => x.id === "D5.fuhrpark.tuevFrist"); return a.schritte.find((s) => s.nr === 1).titel; };
    expect(titel()).toBe("Tüv glocke"); expect(abweichungen({ daten: daten(), felder }).filter((x) => x.art === "wort").length).toBeGreaterThan(60);
    an(); expect(titel()).toBe("Glocke: TÜV läuft ab");
    for (const t of Object.values(TITEL)) { expect(t).not.toMatch(TECHNISCH); expect(t).toMatch(/^[A-ZÄÖÜ]/); }
  });
  it("AN : les deux signaux nomment leur Ablauf, sans inventer de pas", () => {
    an(); const s = heuteBauen({ karte: null, kat: KAT }).signale.find((x) => x.typ === "kette_woche_offen");
    expect(s.ziel).toMatchObject({ ablauf: "D5.zwilling.ketteWocheMahnen", nr: null, wirkung: "gehoert" });
  });
});
