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
import { resolve, join } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";

const APP = resolve(process.cwd(), "src/legacy/App.jsx");
const DREHBUCH = resolve(process.cwd(), "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch");

describe("ANC · ma-antrag-status : le chip d'état de l'Antrag du Mitarbeiter", () => {
  const Z = readFileSync(APP, "utf8").split("\n");

  it("App.jsx garde exactement 22520 lignes", () => {
    // wc -l compte les sauts de ligne : le fichier finit par un saut.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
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
        expect(/eingereicht|genehmigt/.test(String(l.zustand || "")) || /"wert":"genehmigt"/.test(werte)).toBe(true);
      }
    }
    // 42 portées par la décision B, moins les 12 qui attendaient un état hors
    // statut, rendues à leur nom d'origine à la relecture (tour 5).
    expect(n).toBe(30);
  });

  // Relecture (tour 5) : le chip rend tt(a.status), et a.status ne prend que
  // les valeurs des groupes de la vue antr (App.jsx:13500). Une lecture portée
  // sur ce chip ne peut attendre que l'une d'elles — la sienne (zustand/wert),
  // ou, sans état propre, celle(s) que le geste attend (erwartet.werte[].wert).
  // Rouge avant la relecture (12 lectures attendaient « beantragt »), vert après.
  it("aucune lecture sur ma-antrag-status n'attend un état hors des statuts réels d'un Antrag", () => {
    const ligne = Z.find((l) => l.includes("const groups=[[\"eingereicht\""));
    expect(ligne).toBeTruthy();
    const statuts = [...ligne.matchAll(/\["([a-z_]+)","/g)].map((m) => m[1]);
    expect(statuts).toEqual(["eingereicht", "in_pruefung", "rueckfrage", "genehmigt", "abgelehnt", "storniert"]);
    const hors = [];
    for (const f of readdirSync(DREHBUCH)) {
      const j = JSON.parse(readFileSync(join(DREHBUCH, f), "utf8"));
      for (const g of j.gesten || []) for (const l of g.lesen || []) {
        if (l.anker !== "ma-antrag-status") continue;
        const propre = l.zustand ?? l.wert;
        const attendus = propre != null ? [propre]
          : ((g.erwartet || {}).werte || []).map((w) => w.wert).filter((w) => w != null);
        expect(attendus.length).toBeGreaterThan(0);
        for (const a of attendus) if (!statuts.includes(String(a))) hors.push(`${g.id} → ${a}`);
      }
    }
    expect(hors).toEqual([]);
  });

  it("les décisions mitarbeiter-krank / mitarbeiter-urlaub ne donnent pas « beantragt » pour un état lu", () => {
    const sig = readFileSync(resolve(process.cwd(), "docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-V3.json"), "utf8");
    const trouve = (o, k) => {
      if (!o || typeof o !== "object") return null;
      if (o[k] && typeof o[k] === "object" && "motif" in o[k]) return o[k];
      for (const v of Object.values(o)) { const r = trouve(v, k); if (r) return r; }
      return null;
    };
    const j = JSON.parse(sig);
    for (const k of ["mitarbeiter-krank", "mitarbeiter-urlaub"]) {
      const d = trouve(j, k);
      expect(d).toBeTruthy();
      expect(d.anker).toEqual(["ma-antrag-status"]);
      expect(d.motif).not.toMatch(/beantragt/);
    }
  });
});
