// ============================================================
//  R3.5.5 · EXT-27 (28.10.2026, Regel des Inhabers 20:45Z : diagnostizierte
//  Fehler sofort korrigieren) — ZWEI KOMMENTAR-KÖRPER OHNE ÖFFNER IN
//  src/styles.js. Nach « /* ---- fin WORTLAUT 444 ---- */ » und
//  « /* ---- fin WORTLAUT 455 LOT C ---- */ » stand der Text der nächsten
//  Klausel ohne eigenes « /* » : der Browser las ihn als Selektor und warf
//  die folgende Regel weg — `.amp{…}` (Audit-Mappe, Klausel 396) und
//  `.jd-tiroir-knoepfe{…}` (Dossiers, Wortlaut 454) galten nie.
//   ① lightningcss liest den erzeugten CSS ohne eine Warnung ;
//   ② beide Regeln stehen im geparsten CSS, mit ihren Eigenschaften ;
//   ③ zeilenneutral (21440).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { transform } from "lightningcss";
import { Buffer } from "node:buffer";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe("R3.5.5 · styles.js : keine verwaisten Kommentar-Körper", async () => {
  const { css } = await import("../styles.js");
  const r = transform({ filename: "styles.css", code: Buffer.from(css), minify: true, errorRecovery: true });
  const aus = r.code.toString();

  it("① keine Warnung (kein Kommentartext als Selektor)", () => {
    expect(r.warnings.map((w) => `${w.type} ${css.split("\n")[(w.loc && w.loc.line) - 1] || ""}`.slice(0, 120))).toEqual([]);
  });

  it("② .amp und .jd-tiroir-knoepfe gelten", () => {
    const regel = (sel) => { const m = aus.match(new RegExp("(?:^|\\})" + sel.replace(/[.-]/g, "\\$&") + "\\{([^}]*)\\}")); return m ? m[1].split(";") : []; };   // lightningcss ordnet die Eigenschaften um
    expect(regel(".amp")).toEqual(expect.arrayContaining(["display:flex", "flex-direction:column", "max-width:1080px"]));
    expect(regel(".jd-tiroir-knoepfe")).toEqual(expect.arrayContaining(["display:inline-flex", "flex-wrap:wrap"]));
  });

  it("③ zeilenneutral", () => {
    expect(fs.readFileSync(path.join(ROOT, "src/styles.js"), "utf8").split("\n").length - 1).toBe(21441); // rouges-1202 : + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
  });
});
