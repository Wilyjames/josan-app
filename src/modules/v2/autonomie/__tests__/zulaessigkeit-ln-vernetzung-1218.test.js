// ============================================================
//  V2-SELBST LOT 3 (18.12.2026) — le diagnostic L7 pour ln : les pas LN partent par la VERNETZUNG (B55), jamais par
//  autopilot:ln_1214 (aucun exécuteur ne la lit, la prod ne l'a pas). ③ lit donc concept:vernetzung_1217 +
//  vernetzung:ausfuehrer_1217 + vernetzung:wirkung_ln_1217 ; plus jamais « Bereichsschalter autopilot:ln_1214 ist aus ».
//  Concordance sur le TEXTE source de lib/vernetzung (aucun import de l'app : le moteur reste pur). Données fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gesteZulaessig, MEISTER, DOMAENEN, domaeneSchluessel, VERNETZUNG_DOMAENEN, VERNETZUNG_MEISTER, VERNETZUNG_AUSFUEHRER, vernetzungSchluessel } from "../index.js";

const quelle = (rel) => readFileSync(resolve(__dirname, rel), "utf8");
const RECHT = { verantwortlich: true, ausfuehrend: true };
const VN = { [VERNETZUNG_MEISTER]: "an", [VERNETZUNG_AUSFUEHRER]: "an", [vernetzungSchluessel("ln")]: "an" };
const lage = (karte, extra = {}) => ({ karte, seite: { global: 4 }, recht: RECHT, quellen: {}, jetzt: "2026-12-18T10:00:00Z", ...extra });
const codes = (r) => r.blockaden.map((x) => x.code);

describe("concordance avec la vernetzung (texte source)", () => {
  it("les trois clés sont celles de lauf.js wirkungAn / stufe.js / leser.js", () => {
    expect(quelle("../../../../lib/vernetzung/stufe.js")).toContain(`export const VERNETZUNG_SCHALTER = "${VERNETZUNG_MEISTER}";`);
    expect(quelle("../../../../lib/vernetzung/leser.js")).toContain(`export const AUSFUEHRER_SCHALTER = "${VERNETZUNG_AUSFUEHRER}";`);
    const lauf = quelle("../../../../lib/vernetzung/lauf.js");
    expect(lauf).toContain("export const wirkungSchalter = (domaene) => `vernetzung:wirkung_${domaene}_1217`;");
    expect(lauf).toMatch(/an\(VERNETZUNG_SCHALTER\) && ausfuehrerAn\(\) && an\(wirkungSchalter\(domaene\)\)/);
    expect(vernetzungSchluessel("ln")).toBe("vernetzung:wirkung_ln_1217");
    expect(VERNETZUNG_DOMAENEN).toEqual(["ln"]);
  });
});

describe("ln : la vernetzung, pas autopilot:ln_1214", () => {
  it("carte de prod (vernetzung AN, sans autopilot:ln_1214 ni maîtresse autopilot) : aucun blocage de clé", () => {
    const r = gesteZulaessig({ id: "ln:box_akzeptieren", domaene: "ln" }, lage({ ...VN }));
    expect(r.blockaden.filter((x) => x.punkt === 3)).toEqual([]);
    expect(r.koennte).toBe(true);
    expect(JSON.stringify(r)).not.toContain("autopilot:ln_1214");
  });
  it("vernetzung:wirkung_ln_1217 AUS : « Vernetzung des Bereichs … ist aus », jamais « Bereichsschalter autopilot:ln_1214 »", () => {
    const r = gesteZulaessig({ id: "ln:box_akzeptieren", domaene: "ln" }, lage({ [VERNETZUNG_MEISTER]: "an", [VERNETZUNG_AUSFUEHRER]: "an", [MEISTER]: "an", [domaeneSchluessel("ln")]: "an" }));
    expect(codes(r)).toEqual(["vernetzung_aus"]);
    expect(r.text).toBe("Läuft nicht von allein · Vernetzung des Bereichs vernetzung:wirkung_ln_1217 ist aus");
    expect(r.blockaden[0].quelle).toBe("lib/vernetzung/lauf.js wirkungAn");
  });
  it("maîtresse et exécuteurs de la vernetzung : chacun dit son nom, dans l'ordre", () => {
    expect(codes(gesteZulaessig({ id: "ln:x", domaene: "ln" }, lage({})))).toEqual(["vernetzung_meister_aus", "vernetzung_ausfuehrer_aus", "vernetzung_aus"]);
    expect(codes(gesteZulaessig({ id: "ln:x", domaene: "ln" }, lage({ [VERNETZUNG_MEISTER]: "an", [vernetzungSchluessel("ln")]: "an" })))).toEqual(["vernetzung_ausfuehrer_aus"]);
  });
  it("le reste du contrôle s'applique toujours à ln (niveau, droit) ; carte non lue reste « nicht gelesen »", () => {
    expect(codes(gesteZulaessig({ id: "ln:x", domaene: "ln" }, lage({ ...VN }, { seite: { global: 2 } })))).toEqual(["stufe_zu_niedrig"]);
    expect(codes(gesteZulaessig({ id: "ln:x", domaene: "ln" }, lage({ ...VN }, { recht: { verantwortlich: false, ausfuehrend: true } })))).toEqual(["recht_fehlt_verantwortlich"]);
    expect(codes(gesteZulaessig({ id: "ln:x", domaene: "ln" }, lage(null)))).toEqual(["karte_nicht_gelesen"]);
  });
  it("les autres domaines : inchangés (autopilot:<d>_1214 et la maîtresse)", () => {
    for (const d of DOMAENEN.filter((x) => !["ln", "netz"].includes(x))) {
      const r = gesteZulaessig({ id: `${d}:x`, domaene: d }, lage({ [MEISTER]: "an", ...VN }));
      expect(codes(r), d).toEqual(["domaene_aus"]);
      expect(r.blockaden[0].text).toBe(`Bereichsschalter ${domaeneSchluessel(d)} ist aus`);
    }
    expect(codes(gesteZulaessig({ id: "netz:x", domaene: "netz" }, lage({ ...VN })))).toEqual(["meister_aus"]);
  });
  it("la paie : toujours « Lohn: immer Stufe 1 », rien d'autre lu", () => {
    expect(gesteZulaessig({ id: "lohn:x", domaene: "lohn" }, lage({ ...VN })).text).toBe("Lohn: immer Stufe 1, menschlich");
  });
});
