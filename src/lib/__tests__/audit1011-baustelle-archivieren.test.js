// AUDIT 10.11.2026 · LN m1 — « Ni projet ni Baustelle ne s'archive » : la Baustelle n'avait que la cascade de
// suppression. Archiver = cacher des listes de choix, se défait, ne supprime rien. ROUGE sur 9e51b34016.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";

const LIB = new URL("../baustellenArchiv.js", import.meta.url);

describe("LN m1 · archiver une Baustelle", () => {
  it("① la marque se pose, se lit (même norme de nom) et se retire — rien d'autre ne bouge", async () => {
    expect(existsSync(LIB)).toBe(true);
    const A = await import("../baustellenArchiv.js");
    const sd = { baustellenAdr: { "Bf Speyer": "Bahnhofstr. 1, 67346 Speyer" }, mitarbeiter: [{ id: "m1" }] };
    const zu = A.mitBaustelleArchiviert(sd, "Bf Speyer", { am: "2026-11-10T10:00:00Z", wer: "verwaltung" });
    expect(A.istBaustelleArchiviert(zu, "  bf   speyer ")).toBe(true);
    expect(zu.baustellenAdr).toEqual(sd.baustellenAdr);
    expect(zu.mitarbeiter).toBe(sd.mitarbeiter);
    const auf = A.ohneBaustelleArchiviert(zu, "BF SPEYER");
    expect(A.istBaustelleArchiviert(auf, "Bf Speyer")).toBe(false);
    expect(A.ohneArchivierte(["Bf Speyer", "Mannheim Rbf"], zu)).toEqual(["Mannheim Rbf"]);
  });
  it("② le panneau central : bouton par ligne (frage avant), « Archivierte zeigen », Zurückholen", () => {
    const P = readFileSync(new URL("../../modules/stammdaten/BaustellenAdressenPanel.jsx", import.meta.url), "utf8");
    expect(P).toContain('data-testid="baustelle-archivieren"');
    expect(P).toContain('data-testid="baustellen-archiv-zeigen"');
    expect(P).toMatch(/if \(!await frage\(\{ titel: tt\(zurueck \? "Baustelle zurückholen\?" : "Baustelle archivieren\?"\)/);
    expect(P).toContain('title={darfArchiv ? "" : tt("Archivieren dürfen nur Profile, die den Plan oder die Verwaltung schreiben.")}');
  });
  it("③ les trois listes de choix d'App.jsx (Unterkunft, Fahrgemeinschaft, Verwaltung) cachent les archivées", () => {
    const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP.split("baustellen={ohneArchivierte(aktiveBaustellenNamen(data.weeks),data.stammdaten,data.weeks)}").length - 1).toBe(3);   // attendu RÉÉCRIT DÉCLARÉ (pas retiré) : a3-lib A3-lib-10 (data.weeks), jeton M4 …w8uv
    expect(APP).not.toContain("baustellen={aktiveBaustellenNamen(data.weeks)}");
  });
});
