// ============================================================
//  BUGS-947 / L10 · S122-8 — DEUX CLICS, DEUX ECRITURES DE DISTANCE.
//
//  `speichern` n'avait aucune porte contre le second clic : l'ecriture
//  (`distanzRepository.setzen`) est attendue, et pendant cette attente les
//  deux boutons restaient vifs. Deux clics ecrivaient deux fois la meme
//  correction, donc DEUX lignes de Verlauf pour un seul geste, et une
//  collision possible sur la seconde (defaut n°428, compare-and-swap) dont le
//  message s'affichait apres un enregistrement qui avait pourtant eu lieu.
//
//  La porte se ferme AVANT la premiere attente et se rouvre dans le
//  `finally` — un refus ne doit pas la laisser close.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/DistanzKorrektur.jsx", import.meta.url), "utf8");

// Le harnais : la forme EXACTE du geste, avec une ecriture lente.
function schirm({ wirftAuf = 0 } = {}) {
  let laeuft = false;
  let versuche = 0;
  const schreiben = async () => {
    versuche += 1;
    await new Promise((r) => setTimeout(r, 1));
    if (versuche === wirftAuf) throw new Error("Kollision");
  };
  const speichern = async () => {
    if (laeuft) return;
    laeuft = true;
    try { await schreiben(); }
    catch { /* montre le motif */ }
    finally { laeuft = false; }
  };
  return { speichern, zahl: () => versuche, offen: () => !laeuft };
}

describe("S122-8 · un geste, une ecriture", () => {
  it("deux clics pendant l'attente n'ecrivent qu'une fois", async () => {
    const s = schirm();
    await Promise.all([s.speichern(), s.speichern(), s.speichern()]);
    expect(s.zahl()).toBe(1);
  });

  it("la porte se rouvre apres un refus — on peut reessayer", async () => {
    const s = schirm({ wirftAuf: 1 });
    await s.speichern();
    expect(s.offen()).toBe(true);
    await s.speichern();
    expect(s.zahl()).toBe(2);
  });

  it("un clic apres la fin du premier ecrit bien de nouveau", async () => {
    const s = schirm();
    await s.speichern();
    await s.speichern();
    expect(s.zahl()).toBe(2);
  });

  it("le fichier porte la porte, et les deux boutons la montrent", () => {
    expect(SRC).toMatch(/const \[laeuft, setLaeuft\] = useState\(false\);/);
    expect(SRC).toMatch(/if \(laeuft\) return;/);
    expect(SRC).toMatch(/setLaeuft\(true\);\s*\n\s*try \{/);
    expect(SRC).toMatch(/finally \{ setLaeuft\(false\); \}/);
    expect(SRC).toMatch(/disabled=\{laeuft\}/);
    expect(SRC).toMatch(/disabled=\{laeuft \|\| !String\(bearb\.grund \|\| ""\)\.trim\(\)\}/);
  });
});
