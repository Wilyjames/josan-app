// 25.12.2026 — aucune date brute (« 2026-12-24T23:50:24.267+01:00 ») à l'écran ; « Warum? » ne répète pas la ligne qu'il déplie.
import { describe, expect, it } from "vitest";
import fs from "node:fs"; import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { zeitPunkt } from "../zeitPunkt1225.js";
import { warumKette, warumZeilen } from "../../modules/zwillingRegler/etape5/gesten.js";
import { ZpWarum } from "../../modules/zwillingRegler/premium/BandFaelle.jsx";
import { konditionText } from "../../modules/lohn/konditionen.js";

const ISO = /\d{4}-\d{2}-\d{2}/;
describe("zeitPunkt", () => {
  it("l'heure de Berlin, le jour seul, et ce qui n'est pas une date", () => {
    expect(zeitPunkt("2026-12-24T23:50:24.267+01:00")).toBe("24.12., 23:50"); expect(zeitPunkt("2026-07-01T22:30:00Z")).toBe("02.07., 00:30");
    expect(zeitPunkt("2026-12-24")).toBe("24.12.2026"); expect(zeitPunkt("KW 52")).toBe("KW 52"); expect(zeitPunkt(null)).toBe("");
  });
});
describe("« Warum? » de la carte « Zwilling »", () => {
  const e = { id: "x", regel: "keine_regel", text: "HU abgelaufen", ursache: "HU abgelaufen.", beleg: { autor: "Muster", zeit: "2026-12-24T23:50:24.267+01:00" } };
  it("l'heure se lit, la phrase n'est dite qu'une fois (elle est déjà le titre)", () => {
    const h = renderToStaticMarkup(<ZpWarum e={e} />); expect(h).toContain("Muster · 24.12., 23:50"); expect(h).not.toMatch(ISO); expect(h).not.toContain("HU abgelaufen");
  });
  it("rien à ajouter : le constat reste ; une autre cause se dit", () => {
    expect(warumZeilen(warumKette({ ...e, beleg: null }), e.text).map((x) => x.art)).toEqual(["fakt"]);
    expect(warumZeilen(warumKette({ ...e, ursache: "Termin verpasst" }), e.text).map((x) => x.art)).toEqual(["ursache", "erstes"]);
  });
});
it("une Kondition dit son jour en allemand", () => { expect(konditionText({ art: "grundlohn", gueltigAb: "2026-09-01" })).toMatch(/· ab 01\.09\.2026$/); });

// La garde : ces champs portent toujours un jour ou une heure de machine. Ils ne sortent d'une phrase ou d'une balise que par anzeigeTag, zeitPunkt ou un autre mot du jour.
const FELD = "(?:datumIso|gueltigAb|created_at|erstellt_am|erstelltAm|geaendertAm|geprueftAm|deleted_at|deletedAt|beleg\\.zeit)";
// `__avant_…` : la copie d'avant qu'un autre essai pose un instant dans l'arbre, puis retire.
const NACKT = [new RegExp(`(?:>|[\\s·,(:–-])\\{(?:[\\w$]+\\??\\.)+${FELD}\\}(?=[<\\s·,)–-])`), new RegExp(`(?:[A-Za-zäöü]{3,} |· |, |– )\\$\\{(?:[\\w$]+\\??\\.)+${FELD}\\}`)];
it("la garde : aucun champ de date nu dans une phrase ou une balise", () => {
  const W = path.resolve(import.meta.dirname, "../.."), treffer = [];
  for (const f of fs.readdirSync(W, { recursive: true })) { const p = String(f).split("\\").join("/"); if (!/\.jsx?$/.test(p) || /__tests__|__avant_|\.test\.|demo|\.gen\.|planspiel1215\/host\/planspiel/i.test(p)) continue;
    fs.readFileSync(path.join(W, p), "utf8").split("\n").forEach((z, i) => { if (!/^\s*(\/\/|\*|\/\*)/.test(z) && NACKT.some((r) => r.test(z))) treffer.push(`${p}:${i + 1} ${z.trim().slice(0, 160)}`); }); }
  expect(treffer).toEqual([]);
});
