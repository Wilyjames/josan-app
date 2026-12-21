// ============================================================
//  M12 · lot 4 « emoji Fuhrpark » (05.12) — les toasts du module, clé fuhrpark:emoji_lot4_1205.
//  AUS : la chaîne d'hier, au caractère près (`"✓ " + t`) — c'est elle que lisent toastText et les bancs d'hier.
//  AN : un élément (icône au trait + texte), que le toast commun rend tel quel (toastText ne touche pas un non-texte).
//  Et plus aucun toast du module ne commence par un emoji écrit en dur.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { fz4Toast, fz4I, EMOJI_LOT4_SCHALTER } from "../../modules/fuhrpark/fzIkon.jsx";

afterEach(() => schalterLeserSetzen(null));
const AN = () => schalterLeserSetzen(() => ({ [EMOJI_LOT4_SCHALTER]: "an" }));
const EMO = /[\p{Extended_Pictographic}✓✎★⚠⛔]/u;
const html = (x) => renderToStaticMarkup(createElement("div", null, x));

describe("fz4Toast", () => {
  it("clé AUS : la chaîne d'hier, au caractère près", () => {
    expect(fz4Toast("✓", "Fahrzeug gespeichert")).toBe("✓ Fahrzeug gespeichert");
    expect(fz4Toast("⚠", "Nicht gesendet")).toBe("⚠ Nicht gesendet");
  });
  it("clé AN : un élément, icône au trait puis le texte, sans emoji", () => {
    AN();
    const t = fz4Toast("✓", "Fahrzeug gespeichert");
    expect(typeof t).not.toBe("string");
    const h = html(t);
    expect(h).toContain("<svg"); expect(h).toContain("Fahrzeug gespeichert"); expect(EMO.test(h)).toBe(false);
  });
});

describe("fz4I", () => {
  it("clé AUS : l'emoji d'hier (et son espace, sauf bouton à icône seule)", () => {
    expect(fz4I("⛔")).toBe("⛔ "); expect(fz4I("🗑", { allein: true })).toBe("🗑");
  });
  it("clé AN : l'icône, sans emoji", () => {
    AN();
    for (const e of ["🗑", "✎", "⛔", "⚠", "★"]) { const h = html(fz4I(e, { allein: true })); expect(h).toContain("<svg"); expect(EMO.test(h), e).toBe(false); }
  });
});

describe("le module n'écrit plus de toast emoji en dur", () => {
  it("aucun toast(\"✓ \" / \"⚠ \" / `✓ … dans src/modules/fuhrpark (tous passent par fz4Toast)", () => {
    const wurzel = path.resolve("src/modules/fuhrpark");
    const dateien = fs.readdirSync(wurzel, { recursive: true }).filter((f) => /\.jsx?$/.test(f) && !/__tests__/.test(f));
    const treffer = dateien.flatMap((f) => fs.readFileSync(path.join(wurzel, f), "utf8").split("\n")
      .map((z, i) => (/toast\(\s*["'`](✓|⚠)/u.test(z) ? `${f}:${i + 1}` : null)).filter(Boolean));
    expect(treffer).toEqual([]);
  });
});
