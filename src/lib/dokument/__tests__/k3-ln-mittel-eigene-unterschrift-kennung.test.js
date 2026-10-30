// ============================================================
//  K3-LN-MITTEL · 30.10.2026 (Audit 13-M3) — la signature propre porte UNE
//  Kennung par geste. La porte rend la répétition calme pour une Kennung déjà
//  vue (`wiederholung`, banc wortlaut-263-das-vertrauensdossier) ; ce banc
//  prouve que l'écran la lui DONNE, la même au double toucher et au nouvel
//  essai, et une neuve pour un trait redessiné.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { eigeneGesteKennung } from "../eigeneGeste.js";

let n = 0;
const opt = { neu: () => `kmo-${++n}`, jetzt: () => `2026-10-30T12:00:0${n}.000Z` };

describe("Audit 13-M3 — une Kennung par geste de signature propre", () => {
  it("le même trait sur la même zone garde sa Kennung et son heure ; un autre trait en tire une neuve", () => {
    const m = new Map();
    const a = eigeneGesteKennung(m, { dokId: "dok-1", zone: "sakra", bild: "data:image/png;base64,AA" }, opt);
    const b = eigeneGesteKennung(m, { dokId: "dok-1", zone: "sakra", bild: "data:image/png;base64,AA" }, opt);
    expect(b).toEqual(a);
    expect(a.ereignisId).toMatch(/^kmo-/);
    const c = eigeneGesteKennung(m, { dokId: "dok-1", zone: "sakra", bild: "data:image/png;base64,BB" }, opt);
    expect(c.ereignisId).not.toBe(a.ereignisId);
    const d = eigeneGesteKennung(m, { dokId: "dok-1", zone: "kunde", bild: "data:image/png;base64,AA" }, opt);
    expect(d.ereignisId).not.toBe(a.ereignisId);
  });

  it("le chemin en ligne de MaDokument passe la Kennung et l'heure du geste à la porte", async () => {
    const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/components/MaDokument.jsx"), "utf8");
    expect(SRC).toContain("const { ereignisId, zeit } = eigeneGesteKennung(unterschriftKennungen, { dokId, zone, bild });");
    expect(SRC).toContain("zone, bild, person, kundenName, einsaetze: einsaetze || [], ereignisId, zeit, });");
    // la mémoire vit avant les retours anticipés (règle des hooks) et une seule fois par écran
    const zeilen = SRC.split("\n");
    const merk = zeilen.findIndex((l) => l.includes("const unterschriftKennungen = useMemo(() => new Map(), [])"));
    const ersteRueckkehr = zeilen.findIndex((l) => /^ {2}if \(.*\) return/.test(l));
    expect(merk).toBeGreaterThan(0);
    expect(merk).toBeLessThan(ersteRueckkehr);
    expect(zeilen.length).toBe(509);
    // le fichier se compile (une constante redéclarée ne se voit pas à la lecture du texte)
    // (mesuré : la première version de ce correctif redéclarait `eigeneGesten`, et ce banc-ci restait vert)
    const { transformWithOxc } = await import("vite");
    await expect(transformWithOxc(SRC, "MaDokument.jsx", { lang: "jsx" })).resolves.toBeTruthy();   // 508 lignes + fin : zeilenneutral (MaDokument est cité par LAUF-4)
  });
});
