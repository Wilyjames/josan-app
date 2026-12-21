// OF-2 (M12, 04.12) — le badge d'envoi dans DokumentAnsicht (accord M9) : LN seuls, AUS = rien, une ligne accrochée.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnVersandBadge from "../LnVersandBadge.jsx";
import { istVersandLn } from "../lnVersandStatus.js";

const src = fs.readFileSync(path.join(process.cwd(), "src/modules/dateien/components/DokumentAnsicht.jsx"), "utf8");
describe("LnVersandBadge dans DokumentAnsicht", () => {
  it("LN = vorlage LNW-… sauf papier (même règle que ln_mail_lns)", () => {
    expect(istVersandLn({ vorlage: "LNW-STANDARD" })).toBe(true);
    for (const d of [{ vorlage: "LNW-PAPIER" }, { vorlage: "ANGEBOT" }, { vorlage: "" }, {}, null]) expect(istVersandLn(d)).toBe(false);
  });
  it("clé AUS : rien rendu, même pour un LN", () => {
    expect(renderToStaticMarkup(h(LnVersandBadge, { dok: { id: "d1", vorlage: "LNW-STANDARD" }, freigegeben: true }))).toBe("");
  });
  it("accroché sans ligne neuve, juste après la puce « bereit zur Unterschrift », freigabe = freigabeStand(d)", () => {
    expect(src).toContain('{tt(BEREIT_ZUR_UNTERSCHRIFT)}</span>}<LnVersandBadge dok={d} freigegeben={!!freigabe} />\n');
    expect(src).toContain('import LnVersandBadge from "../../projekte/lnVersand/LnVersandBadge.jsx";');
    expect(src).toContain("const freigabe = freigabeStand(d);");
    expect(src.match(/<LnVersandBadge /g).length).toBe(1);
  });
});
