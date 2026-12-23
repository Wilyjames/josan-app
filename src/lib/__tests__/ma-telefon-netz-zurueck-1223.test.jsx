// MA-TELEFON 23.12.2026 — deux restes de MA-RECETTE au retour du réseau : ① « Quelle fehlt » pendant que le réseau « revenu » ne passe
// pas encore ; ② « ⏳ wartet auf Netz » qui restait 42 s alors que la file était partie.
import { it, expect, vi, beforeEach, afterEach, describe } from "vitest";
const ereignisse = new EventTarget(); globalThis.window = Object.assign(globalThis.window || {}, { addEventListener: ereignisse.addEventListener.bind(ereignisse), removeEventListener: ereignisse.removeEventListener.bind(ereignisse), dispatchEvent: ereignisse.dispatchEvent.bind(ereignisse) });
const bild = {}; vi.mock("react", async (o) => ({ ...(await o()), useState: (v) => [v, () => { bild.neu = (bild.neu || 0) + 1; }], useRef: (v) => (bild.ref = bild.ref || { current: v }), useEffect: (f) => { bild.ab = f(); } }));   // pas de DOM ici : les trois crochets suffisent
const file = { wartet: true, rejeu: new Set(), schreib: new Set() };
vi.mock("../storage.js", async (o) => ({ ...(await o()), zeileWartet: () => file.wartet, aufRejeu: (f) => { file.rejeu.add(f); return () => file.rejeu.delete(f); }, aufSchreiben: (f) => { file.schreib.add(f); return () => file.schreib.delete(f); } }));
const lf = await import("../leseFehler.js"); const { quelleFehltListe } = await import("../kvEigen.js"); const { default: WartetAufNetz } = await import("../../components/WartetAufNetz.jsx");
const KEY = "state:conf2"; const kurz = () => Object.assign(new Error("Failed to fetch"), { status: 0 });
describe("① le réseau revenu qui ne passe pas encore", () => {
  let faellt;
  beforeEach(() => { vi.useFakeTimers(); faellt = kurz; lf.leseFehlerGnadeFrageSetzen(() => true); lf.leseFehlerLeserSetzen(async (k) => { const e = faellt && faellt(); if (e) lf.leseFehlerMelden(k, e); else lf.leseFehlerFrei(k); }); });
  afterEach(() => { lf.leseFehlerFrei(KEY); vi.useRealTimers(); lf.leseFehlerGnadeFrageSetzen(null); lf.leseFehlerLeserSetzen(null); });
  it("dans les 20 s après « online », une lecture qui retombe est relue toutes les 3 s, sans bandeau ; elle passe : rien à dire", async () => {
    window.dispatchEvent(new Event("online")); lf.leseFehlerMelden(KEY, kurz()); await vi.advanceTimersByTimeAsync(10000);
    expect(quelleFehltListe()).not.toContain(KEY); expect(lf.leseFehlerFuer([KEY])).not.toBeNull();   // les écrans, eux, savent
    faellt = null; await vi.advanceTimersByTimeAsync(3100); expect(lf.leseFehlerFuer([KEY])).toBeNull(); expect(quelleFehltListe()).not.toContain(KEY);
  });
  it("après 20 s sans réponse, le bandeau le dit", async () => { window.dispatchEvent(new Event("online")); lf.leseFehlerMelden(KEY, kurz()); await vi.advanceTimersByTimeAsync(24500); expect(quelleFehltListe()).toContain(KEY); });
  it("une vraie panne (503) se dit tout de suite, même juste après « online »", async () => {
    window.dispatchEvent(new Event("online")); lf.leseFehlerMelden(KEY, Object.assign(new Error("x"), { status: 503 })); expect(quelleFehltListe()).toContain(KEY);
    lf.leseFehlerFrei(KEY); lf.leseFehlerMelden(KEY, kurz()); faellt = () => Object.assign(new Error("x"), { status: 503 }); await vi.advanceTimersByTimeAsync(3100); expect(quelleFehltListe()).toContain(KEY);
  });
  it("loin de tout retour du réseau : une seule relecture, puis le bandeau (comme avant)", async () => { await vi.advanceTimersByTimeAsync(60000); lf.leseFehlerMelden(KEY, kurz()); await vi.advanceTimersByTimeAsync(3100); expect(quelleFehltListe()).toContain(KEY); });
});
it("② l'étiquette part dès que la file est partie, sans attendre une relecture", () => {
  WartetAufNetz({ schluessel: "state:msgs", id: "a" }); expect(bild.neu).toBeUndefined(); file.wartet = false; for (const f of file.rejeu) f("state:msgs", "[]"); expect(bild.neu(0)).toBe(1);   // elle se redessine
  expect(WartetAufNetz({ schluessel: "state:msgs", id: "a", children: "Absage gemeldet" })).toBe("Absage gemeldet"); expect(file.rejeu.size).toBe(2); bild.ab(); expect([file.rejeu.size, file.schreib.size]).toEqual([1, 1]);
});
it("③ Plan : un Leistungsnachweis encore sur le téléphone n'est pas « hochgeladen ✓ » (carte, feuille du jour, ancienne carte)", async () => {
  const fs = await import("node:fs"); const aus = ["src/modules/maDesign2/plan/Plan.jsx", "src/modules/ma/MaPlan.jsx"].map((d) => fs.readFileSync(d, "utf8")).join("\n");
  expect(aus.match(/tt\("hochgeladen ✓"\)/g)).toHaveLength(3); expect(aus.match(/<WartetAufNetz schluessel="state:ln" id=\{[^}]+\} klasse="">\{tt\("hochgeladen ✓"\)\}<\/WartetAufNetz>/g)).toHaveLength(3);
});
it("④ la file se remplit APRÈS le montage puis se vide : l'étiquette part (elle restait pour toujours, réseau présent)", () => {
  bild.neu = 0; bild.ref = null; file.wartet = false; expect(WartetAufNetz({ schluessel: "state:msgs", id: "a", children: "da" })).toBe("da"); const ab = bild.ab;
  file.wartet = true; WartetAufNetz({ schluessel: "state:msgs", id: "a", children: "da" }); bild.neu = 0; file.wartet = false; for (const f of file.schreib) f("state:msgs"); expect(bild.neu).toBeGreaterThan(0); ab(); bild.ab();
});
it("⑤ dans le fil Disposition, un message REÇU ne dit jamais qu'il attend", async () => {
  const fs = await import("node:fs"); expect(fs.readFileSync("src/modules/maTeamB1/DispoFaden.jsx", "utf8")).toContain('{m.from === "ma" && <WartetAufNetz schluessel="state:msgs"');
});
