// gf38 L5 (13.11.2026) — Leitlinien : forme sûre, Verlauf dans la clé, porte `leitlinien`, Schwellen dans l'Ampel.
import { describe, it, expect } from "vitest";
import { leitlinienLesen, leitlinienNeu, VERLAUF_MAX } from "../gfLeitlinien.js";
import { gfAbteilungsKontrolle } from "../gfKontrolle.js";
import { darfSchreiben, ALLE_PROFILE } from "../../../lib/roles.js";

describe("gf38 · Leitlinien", () => {
  it("lit une valeur absente ou cassée sans planter", () => {
    expect(leitlinienLesen(null)).toEqual({ leitlinien: [], schwerpunkte: [], schwellen: {}, verlauf: [] });
    const v = leitlinienLesen({ leitlinien: [{ id: "a", titel: "T", prioritaet: 9 }, { titel: "ohne id" }], schwellen: { lohn: "3", qm: -1, x: "nein" }, schwerpunkte: ["qm", "qm", ""] });
    expect(v.leitlinien).toEqual([{ id: "a", titel: "T", text: "", prioritaet: 2 }]);
    expect(v.schwellen).toEqual({ lohn: 3 });
    expect(v.schwerpunkte).toEqual(["qm"]);
  });

  it("chaque changement entre au Verlauf de la clé (qui, quand, quoi, avant, après) ; rien ne change → rien n'entre", () => {
    const a = leitlinienNeu(null, { leitlinien: [{ id: "a", titel: "Sicherheit", prioritaet: 1 }] }, { wer: "GF", jetzt: "2026-11-13T10:00:00Z" });
    expect(a.geaendert).toMatchObject({ zeit: "2026-11-13T10:00:00Z", wer: "GF", was: "leitlinien" });
    expect(a.wert.verlauf).toHaveLength(1);
    const b = leitlinienNeu(a.wert, { leitlinien: a.wert.leitlinien }, { wer: "GF" });
    expect(b.geaendert).toBeNull();
    const c = leitlinienNeu(a.wert, { schwellen: { lohn: 2 }, schwerpunkte: ["lohn"] }, { wer: "GF", jetzt: "2026-11-13T11:00:00Z" });
    expect(c.geaendert.was).toBe("schwerpunkte,schwellen");
    expect(c.geaendert.vorher).toEqual({ schwerpunkte: [], schwellen: {} });
    expect(c.wert.verlauf.map((e) => e.zeit)).toEqual(["2026-11-13T11:00:00Z", "2026-11-13T10:00:00Z"]);
    expect(c.wert.leitlinien).toEqual(a.wert.leitlinien);
  });

  it("le Verlauf est borné", () => {
    let w = null;
    for (let i = 0; i < VERLAUF_MAX + 5; i++) w = leitlinienNeu(w, { schwerpunkte: [String(i)] }, { jetzt: "t" + i }).wert;
    expect(w.verlauf).toHaveLength(VERLAUF_MAX);
  });

  it("la porte : domaine `leitlinien` = master + chefin seulement", () => {
    const darf = ALLE_PROFILE.filter((p) => darfSchreiben("leitlinien", p));
    expect(darf.sort()).toEqual(["chefin", "master"]);
  });

  it("Schwelle : n alarmes → rot ; Schwerpunkt passe devant à Ampel égale ; sans Steuerung, règle de L1", () => {
    const daten = { qm: { wirksamkeitOffen: 2, massnahmenUeberfaellig: 0 }, koordination: { aufgabenUeberfaellig: 1, aufgabenBlockiert: 0 } };
    const ohne = gfAbteilungsKontrolle(daten, []);
    expect(ohne.kacheln.find((k) => k.rolle === "qm").ampel).toBe("gelb");
    const mit = gfAbteilungsKontrolle(daten, [], { schwellen: { qm: 2 }, schwerpunkte: ["teamleiter"] });
    expect(mit.kacheln.find((k) => k.rolle === "qm").ampel).toBe("rot");
    expect(mit.kacheln[0].rolle).toBe("qm");
    const gelb = mit.kacheln.filter((k) => k.ampel === "gelb");
    expect(gelb[0].rolle).toBe("teamleiter");
  });
});
