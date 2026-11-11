// AUDIT 1111 · aup-dk-02 — Le ZIP du Postfach (dokumentation/repository.js
// postfachArchiv, même chose dans archivMitBelegen) écrit pour toujours
// « Datei nicht mehr im Speicher » quand la LECTURE a seulement échoué
// (getFile rend null hors ligne, F27, et la chute est notée par
// leseFehlerMelden). L'archive remise à un tiers affirme qu'un justificatif a
// disparu alors qu'il existe. Ni getFileStand ni la liste des lectures
// tombées ne sont consultées (contrairement à zusammenstellen).
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../lib/export/pdf.js", () => ({
  pdfDatenUrl: async () => ({ name: "x.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" }),
  pdfBytes: async () => new Uint8Array([37, 80, 68, 70]),
}));
const { setDemo } = await import("../../lib/storage.js");
const { leseFehlerMelden, leseFehlerFrei } = await import("../../lib/leseFehler.js");
const { dokumentationRepository } = await import("../../modules/dokumentation/repository.js");

beforeEach(() => setDemo(true));

describe("aup-dk-02 · une lecture tombée n'est pas une pièce perdue", () => {
  it("file:b1 illisible (réseau) : le ZIP ne dit pas « nicht mehr im Speicher »", async () => {
    leseFehlerMelden("file:b1", Object.assign(new Error("Failed to fetch"), { status: 0 }));
    let r = null, fehler = null;
    try {
      r = await dokumentationRepository.postfachArchiv({ art: "baustelle", titel: "Baustelle Test",
        stuecke: [{ dateiId: "b1", datei: "Lieferschein.pdf", art: "beleg", datum: "2026-11-02" }], jetzt: new Date("2026-11-11T10:00:00Z") });
    } catch (e) { fehler = e; }
    leseFehlerFrei("file:b1");
    if (fehler) return;   // refuser est une réponse juste
    const notiz = (r.verzeichnis && JSON.stringify(r.verzeichnis)) || "";
    expect(notiz).not.toMatch(/nicht mehr im Speicher/);
  });
});
