// ============================================================
//  LAUF 4 · ANC · décision B (05.11.2026) : l'état de l'Antrag du Mitarbeiter
//
//  Les lectures du Mitarbeiter sur ma-tab:antr qui relisent l'ÉTAT de sa
//  demande (beantragt / eingereicht / genehmigt) avaient été portées vers les
//  boutons de DÉPÔT antrag-krank / ma-antrag-urlaub (App.jsx:21517-21518) :
//  faux, ces boutons ouvrent la boîte de dépôt et ne montrent aucun état.
//  L'état est rendu par le chip `st-chip {a.status}` de la liste
//  data-testid="antr-meine" (MaAntraege). Le jeton App.jsx accordé vaut UNE
//  ligne : un attribut data-anker seul sur ce chip, sans classe ni style,
//  App.jsx reste à 22520 lignes.
//
//  Rouge avant la pose (le Drehbuch cite « ma-antrag-status », la source ne
//  le porte pas), vert après.
// ============================================================
import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { describe, it, expect } from "vitest";

const APP = resolve(process.cwd(), "src/legacy/App.jsx");
const DREHBUCH = resolve(process.cwd(), "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch");

describe("ANC · ma-antrag-status : le chip d'état de l'Antrag du Mitarbeiter", () => {
  const Z = readFileSync(APP, "utf8").split("\n");

  it("App.jsx garde exactement 22520 lignes", () => {
    // wc -l compte les sauts de ligne : le fichier finit par un saut.
    expect(Z.length - 1).toBe(22520);
  });

  it("l'ancre est posée une fois, sur le chip st-chip {a.status} de la liste antr-meine", () => {
    const lignes = Z.map((l, i) => (l.includes('data-anker="ma-antrag-status"') ? i : -1)).filter((i) => i >= 0);
    expect(lignes.length).toBe(1);
    const i = lignes[0];
    expect(Z[i]).toContain('className={"st-chip "+a.status}');
    expect(Z[i]).toContain("a.status");
    const liste = Z.findIndex((l) => l.includes('data-testid="antr-meine"'));
    expect(liste).toBeGreaterThan(-1);
    expect(i).toBeGreaterThan(liste);
    expect(i - liste).toBeLessThan(25);
  });

  it("toutes les citations du Drehbuch vers ma-antrag-status sont du Mitarbeiter sur ma-tab:antr, avec un état lu", () => {
    let n = 0;
    for (const f of readdirSync(DREHBUCH)) {
      const j = JSON.parse(readFileSync(join(DREHBUCH, f), "utf8"));
      for (const g of j.gesten || []) for (const l of g.lesen || []) {
        if (l.anker !== "ma-antrag-status") continue;
        n++;
        expect(l.profil).toBe("mitarbeiter");
        expect(l.schirm).toBe("ma-tab:antr");
        const werte = JSON.stringify((g.erwartet || {}).werte || []);
        expect(/beantragt|eingereicht|genehmigt/.test(String(l.zustand || "")) || /"wert":"genehmigt"/.test(werte)).toBe(true);
      }
    }
    expect(n).toBe(42);
  });
});
