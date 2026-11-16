// T36 W1 · AUDIT3 A3-app-T6-03 (13.11.2026, M3.app37) — « Alle empfangenen Uploads löschen » ne perd plus rien en silence.
// Rouge sur la tête du déplacement W1 (le geste n'avait ni try/catch ni marquage partiel, et AU/Lohn repartaient d'une copie
// prise au clic) ; vert avec la correction. Le cœur est une aide pure (src/modules/dateien/speicherAlle.js), l'écran l'appelle.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lnFreigabeDateien } from "../../modules/ln/speicherFreigabe.js";

const lade = () => import("../../modules/dateien/speicherAlle.js");
const lnState = {
  "2026-11-09|B-1": { fileId: "f-1" },
  "2026-11-09|B-2": { fileId: "f-2" },
  "2026-11-10|B-3": { fileId: "f-3" },
  "2026-11-11|B-4": { fileId: "f-geteilt" },
  "2026-11-02|B-9": { fileId: "f-geteilt", freigegeben: false },   // un autre LN, NON libéré ici, garde ce binaire
};
const frei = ["2026-11-09|B-1", "2026-11-09|B-2", "2026-11-10|B-3", "2026-11-11|B-4"];
const lnAll = frei.map((k) => ({ k, rec: lnState[k] }));
const auAlt = [{ id: "a-1", fileId: "f-au-1" }, { id: "a-2", fileId: "f-au-2" }];
const lohnD = [{ id: "l-1", fileId: "f-lohn-1" }];
const garde = () => lnFreigabeDateien(lnState, frei);
const entferner = (scheitertBei = null) => { const weg = []; return { weg, entfernen: async (id) => { if (id === scheitertBei) throw new Error("42501 file:"); weg.push(id); } }; };

describe("AUDIT3 T6-03 · tout supprimer : ce qui est parti est marqué, ce qui reste ne l'est pas, et l'écran le dit", () => {
  it("① un échec en cours de boucle : on s'arrête, on ne marque que les LN vraiment vidés, AU et Lohn intacts, l'erreur remonte", async () => {
    const { alleUploadsFreigeben } = await lade();
    const e = entferner("f-2");
    const r = await alleUploadsFreigeben({ garde: garde(), lnAll, auAlt, lohnD, vollzugriff: true, entfernen: e.entfernen });
    expect(r.fehler && r.fehler.message).toBe("42501 file:");
    expect(e.weg).toEqual(["f-1"]);
    expect(r.lnFrei.sort()).toEqual(["2026-11-09|B-1", "2026-11-11|B-4"]);   // B-4 : binaire gardé pour B-9, rien à effacer
    expect([...r.auFrei]).toEqual([]);
    expect([...r.lohnFrei]).toEqual([]);
  });
  it("② sans échec : tout part, comme avant (LN, AU et Lohn pour qui a le plein accès), le binaire partagé reste", async () => {
    const { alleUploadsFreigeben } = await lade();
    const e = entferner();
    const r = await alleUploadsFreigeben({ garde: garde(), lnAll, auAlt, lohnD, vollzugriff: true, entfernen: e.entfernen });
    expect(r.fehler).toBe(null);
    expect(e.weg).toEqual(["f-1", "f-2", "f-3", "f-au-1", "f-au-2", "f-lohn-1"]);
    expect(r.lnFrei.sort()).toEqual([...frei].sort());
    expect([...r.auFrei]).toEqual(["a-1", "a-2"]);
    expect([...r.lohnFrei]).toEqual(["l-1"]);
  });
  it("③ sans plein accès : AU et Lohn ne sont pas touchés", async () => {
    const { alleUploadsFreigeben } = await lade();
    const e = entferner();
    const r = await alleUploadsFreigeben({ garde: garde(), lnAll, auAlt, lohnD, vollzugriff: false, entfernen: e.entfernen });
    expect(e.weg).toEqual(["f-1", "f-2", "f-3"]);
    expect([...r.auFrei, ...r.lohnFrei]).toEqual([]);
  });
  it("④ l'écran passe par l'aide, met à jour AU/Lohn/LN à partir de l'état courant, et affiche « Nicht gespeichert » en cas d'échec", () => {
    const src = readFileSync(new URL("../../modules/dateien/SpeicherView.jsx", import.meta.url), "utf8");
    const i = src.indexOf("const freigebenAlle=async");
    expect(i).toBeGreaterThan(-1);
    const c = src.slice(i, src.indexOf("\n  const ", i + 10));
    expect(c).toContain("await alleUploadsFreigeben(");
    expect(c).toContain("lnFreigabeDateien(");   // doku-d123 D-1 : la garde du binaire partagé reste dans le geste
    expect(c).toMatch(/setLnState\(p=>/);
    expect(c).toMatch(/setAntraege\(p=>/);
    expect(c).toMatch(/setLohn\(p=>/);
    expect(c).not.toMatch(/setAntraege\(antraege\.map|setLohn\(lohn\.map/);
    expect(c).toMatch(/if\(fehler\)toast\(tt\("Nicht gespeichert"\)/);
  });
});
