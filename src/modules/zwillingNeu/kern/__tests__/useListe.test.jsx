// Le crochet des écrans : la file tout de suite, les cas calculés ensuite, rien d'un autre profil, tout s'arrête à la fermeture.
// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { useListe } from "../useListe.js";
import { vergessen } from "../faelle.js";
import { BEISPIEL_TEILE } from "../beispiel.js";
vi.mock("../anschluss.js", () => ({ berechnetPorten: () => { throw new Error("Bank"); } }));

const zu = []; const porten = (profil) => ({ wer: `b|${profil}`, laden: async () => ({ teile: [] }), ruhe: (f) => { f(); }, lauf: ({ fertig }) => ({ start: async () => { if (profil === "einsatzleiter") fertig({ K: { jetzt: Date.now(), werte: new Map([["FAELLE", BEISPIEL_TEILE.FAELLE], ["DRAN", BEISPIEL_TEILE.DRAN]]) }, nichtGelesen: [] }); }, geaendert() {}, halt() { zu.push(profil); } }) });
let L = null; const Probe = ({ profil }) => { const l = useListe(profil, { porten }); return <p ref={() => { L = l; }}>{l.eintraege.length}</p>; };
globalThis.IS_REACT_ACT_ENVIRONMENT = true; let W = null;
const render = (el) => { W = createRoot(document.createElement("div")); act(() => W.render(el)); return { rerender: (x) => act(() => W.render(x)) }; };
afterEach(() => { act(() => W.unmount()); vergessen(); });

describe("useListe", () => {
  it("zeigt sofort etwas, dann die berechneten Fälle mit ihrem Stand ; ein anderes Profil erbt nichts", async () => {
    const r = render(<Probe profil="einsatzleiter" />); expect(L.nichtGelesen).toContain("Berechnete Fälle der Woche"); expect(L.stand.rechnet).toBe(true);
    await act(async () => { await new Promise((x) => setTimeout(x, 20)); }); expect([...L.eintraege, ...L.danach].map((e) => e.id)).toContain("niemand-musterstadt-nord"); expect(L.stand).toMatchObject({ frisch: true, rechnet: false }); expect(L.nichtGelesen).not.toContain("Berechnete Fälle der Woche");
    r.rerender(<Probe profil="fuhrpark" />); expect(L.eintraege).toEqual([]); expect(L.nichtGelesen).toContain("Berechnete Fälle der Woche"); expect(zu).toContain("einsatzleiter");
  });
  it("der Mitarbeiter rechnet nichts", () => { render(<Probe profil="mitarbeiter" />); expect(L.stand).toBe(null); expect(L.nichtGelesen).toContain("Deine Schichten"); });
});
