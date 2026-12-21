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
    // 509 → 515 : les 6 lignes du crochet `useVolleVersionsKette`, posées par
    // DOK-SCHLANK (`b9b8806e0`) sur la base de prod `6d694684f`, où ce banc-ci
    // n'existait pas encore — aucun delta ne pouvait le voir (classe k1676). Le
    // comportement est bon, seul le nombre était vieux : la garde jumelle
    // `ext28/d2-ansichten:114` compte le même fichier sans la fin et tient déjà 514.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // le fichier se compile (une constante redéclarée ne se voit pas à la lecture du texte)
    // (mesuré : la première version de ce correctif redéclarait `eigeneGesten`, et ce banc-ci restait vert)
    const { transformWithOxc } = await import("vite");
    await expect(transformWithOxc(SRC, "MaDokument.jsx", { lang: "jsx" })).resolves.toBeTruthy();   // 514 lignes + fin : zeilenneutral (MaDokument est cité par LAUF-4)
  });
});
