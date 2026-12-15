// ============================================================
//  HOTFIX 15.12.2026 — clé hotfix:stunden_einmal_1215 (revue externe, point 4) : une heure menacée ne se compte qu'une
//  fois dans les tuiles du Leitstand. DONNÉES INVENTÉES.
//   ① AUS : les tuiles d'hier, à l'octet (16 h pour une Schicht de 8 h bloquée deux fois — le défaut, gardé tel quel)
//   ② AN : « Bedingungen » = 8 h distinctes, 2 blocages ; le détail par condition garde 8 h chacune
//   ③ AN : lever un seul des deux blocages laisse les 8 h menacées
//   ④ AN : deux Schichten, trois blocages → 16 h distinctes
//   ⑤ AN : « Ausnahmen » ne compte pas deux fois la même Schicht (deux règles, ou deux faits de la même règle)
//   ⑥ Lücke, Bedingungen, Ausnahmen jamais additionnées ; les mots de HF-TEXTE (hotfix:texte_1214) gardés
//   ⑦ les Schichten d'un fait = celles que stundenVoll compte (clé fix:stundenkette_wahrheit_1213 AUS et AN)
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { bedingungenMessen } from "../../stundenKette.js";
import { ausnahmen, zustandKacheln } from "../ausnahmen.js";
import { stundenVoll } from "../ziele.js";
import { kachelWorte } from "../../premium/kachelHf1214.jsx";

const KEY = "hotfix:stunden_einmal_1215";
const an = (extra = {}) => _readFromFuerBank({ [KEY]: "an", ...extra });
const aus = () => _readFromFuerBank({});
afterEach(() => aus());

/** Une Schicht planifiée de 8 h (une personne, un jour), comme wocheMessen la rend. */
const schicht = (sid, id, name = "Person A (erfunden)", iso = "2026-12-16") => ({ sid, baustelle: "Baustelle Nord", iso, e: { id, name }, stunden: 8, geplant: true });
const S1 = schicht("sid-1", "e1");
const S2 = schicht("sid-2", "e2", "Person B (erfunden)", "2026-12-17");
const UNTERKUNFT = { id: "f-u", regel: "unterkunft_fehlt", sid: "sid-1", text: "Unterkunft fehlt", aktion: { view: "unterkunft" } };
const MATERIAL = { id: "f-m", regel: "material_nicht_bereit", sid: "sid-1", text: "Material nicht bereit", aktion: { view: "material" } };
const KETTE = { luecke: 12, engpass: null, glieder: [] };
const kachel = (kacheln, key) => kacheln.find((k) => k.key === key);
const bed = (faelle, einsaetze = [S1]) => bedingungenMessen(faelle, einsaetze);
const nach = (liste, key) => liste.find((b) => b.key === key);

describe("① clé AUS : les tuiles d'hier, à l'octet", () => {
  it("une Schicht de 8 h bloquée par Unterkunft et Material : 16 h, « 2 offen », aucun champ neuf", () => {
    aus();
    const b = bed([UNTERKUNFT, MATERIAL]);
    expect(b.every((x) => !("schichten" in x))).toBe(true);
    const k = kachel(zustandKacheln({ kette: KETTE, bed: b, aus: [] }), "bedingungen");
    expect(k).toEqual({ key: "bedingungen", titel: "Bedingungen", wert: 16, einheit: "h", ton: "gefahr", unter: "2 offen" });
    const a = ausnahmen([UNTERKUNFT, MATERIAL], { einsaetze: [S1] });
    expect(a.every((x) => !("schichten" in x))).toBe(true);
    expect(kachel(zustandKacheln({ kette: KETTE, bed: [], aus: a }), "ausnahmen").wert).toBe(16);
  });
});

describe("② clé AN : heures distinctes et nombre de blocages", () => {
  it("la tuile dit 8 h et 2 blocages ; chaque condition garde ses 8 h", () => {
    an();
    const b = bed([UNTERKUNFT, MATERIAL]);
    expect(nach(b, "unterkunft").stunden).toBe(8);
    expect(nach(b, "material").stunden).toBe(8);
    const k = kachel(zustandKacheln({ kette: KETTE, bed: b, aus: [] }), "bedingungen");
    expect(k.wert).toBe(8);
    expect(k.einheit).toBe("h");
    expect(k.ton).toBe("gefahr");
    expect(k.unter).toBe("2 offen · 2 Blockaden auf 1 Schicht");
  });
});

describe("③ clé AN : lever un seul blocage laisse les 8 h menacées", () => {
  it("Material réglé : Unterkunft tient encore les 8 h", () => {
    an();
    const k = kachel(zustandKacheln({ kette: KETTE, bed: bed([UNTERKUNFT]), aus: [] }), "bedingungen");
    expect(k.wert).toBe(8);
    expect(k.unter).toBe("1 offen · 1 Blockade auf 1 Schicht");
    const leer = kachel(zustandKacheln({ kette: KETTE, bed: bed([]), aus: [] }), "bedingungen");
    expect(leer).toMatchObject({ wert: 0, ton: "ok", unter: "alle in Ordnung" });
  });
});

describe("④ clé AN : plusieurs Schichten", () => {
  it("deux Schichten, trois blocages : 16 h distinctes", () => {
    an();
    const b = bed([UNTERKUNFT, MATERIAL, { ...MATERIAL, id: "f-m2", sid: "sid-2" }], [S1, S2]);
    expect(nach(b, "material").stunden).toBe(16);
    const k = kachel(zustandKacheln({ kette: KETTE, bed: b, aus: [] }), "bedingungen");
    expect(k.wert).toBe(16);
    expect(k.unter).toBe("2 offen · 3 Blockaden auf 2 Schichten");
  });
});

describe("⑤ clé AN : « Ausnahmen » ne compte pas deux fois la même Schicht", () => {
  it("deux règles sur la même Schicht : chaque exception 8 h, la tuile 8 h", () => {
    an();
    const a = ausnahmen([UNTERKUNFT, MATERIAL], { einsaetze: [S1] });
    expect(a.map((x) => x.stunden)).toEqual([8, 8]);
    expect(kachel(zustandKacheln({ kette: KETTE, bed: [], aus: a }), "ausnahmen").wert).toBe(8);
  });
  it("deux faits de la même règle sur la même Schicht : l'exception 8 h, pas 16", () => {
    an();
    const a = ausnahmen([MATERIAL, { ...MATERIAL, id: "f-m-bis" }], { einsaetze: [S1] });
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ regel: "material_nicht_bereit", stunden: 8, faelle: 2 });
    expect(kachel(zustandKacheln({ kette: KETTE, bed: [], aus: a }), "ausnahmen").wert).toBe(8);
  });
  it("des heures sans Schicht (mesurées par le fait) s'ajoutent comme hier", () => {
    an();
    const a = ausnahmen([MATERIAL, { id: "f-x", regel: "aufgabe_ueberfaellig", stunden: 3, text: "Aufgabe", aktion: { view: "todosall" } }], { einsaetze: [S1] });
    expect(kachel(zustandKacheln({ kette: KETTE, bed: [], aus: a }), "ausnahmen").wert).toBe(11);
  });
});

describe("⑥ jamais additionnées entre elles ; les mots de HF-TEXTE gardés", () => {
  it("Lücke, Bedingungen, Ausnahmen : trois chiffres séparés", () => {
    an();
    const kacheln = zustandKacheln({ kette: KETTE, bed: bed([UNTERKUNFT, MATERIAL]), aus: ausnahmen([UNTERKUNFT, MATERIAL], { einsaetze: [S1] }) });
    expect(kacheln.map((k) => k.key)).toEqual(["luecke", "engpass", "bedingungen", "ausnahmen"]);
    expect([kachel(kacheln, "luecke").wert, kachel(kacheln, "bedingungen").wert, kachel(kacheln, "ausnahmen").wert]).toEqual([12, 8, 8]);
  });
  it("kachelWorte (hotfix:texte_1214) : son libellé, le chiffre, le sous-titre avec les blocages", () => {
    an({ "hotfix:texte_1214": "an" });
    const w = kachelWorte(kachel(zustandKacheln({ kette: KETTE, bed: bed([UNTERKUNFT, MATERIAL]), aus: [] }), "bedingungen"));
    expect(w.label).toBe("Was die Arbeit blockiert");
    expect(w.wert).toMatch(/^8\b/);
    expect(w.fuss).toBe("2 offen · 2 Blockaden auf 1 Schicht");
  });
});

describe("⑦ les Schichten d'un fait = celles que stundenVoll compte", () => {
  for (const wahrheit of [false, true]) {
    it(`fix:stundenkette_wahrheit_1213 ${wahrheit ? "AN" : "AUS"}`, async () => {
      an(wahrheit ? { "fix:stundenkette_wahrheit_1213": "an" } : {});
      const { schichtenDesFalls } = await import("../stundenEinmal.js");
      for (const f of [UNTERKUNFT, MATERIAL, { regel: "material_nicht_bereit", baustelle: "Baustelle Nord", tag: "2026-12-17" }]) {
        const je = schichtenDesFalls(f, [S1, S2]);
        const voll = stundenVoll(f, [S1, S2]);
        expect(Object.values(je).reduce((s, h) => s + h, 0)).toBe(voll.h);
      }
    });
  }
});
