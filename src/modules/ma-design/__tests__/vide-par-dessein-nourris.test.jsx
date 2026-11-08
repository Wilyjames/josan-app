// ============================================================
//  08.11.2026 · MA-DESIGN (C.rel-cets MJ1 via A 12:38Z) — portée ⑨ d'audit-schirm-rendu : `maHeute/FuerDichPlatz` et
//  `chat/MaGesendet` sont muets PAR DESSEIN avec le sac vide du banc (rien n'est lu). Ce banc les NOURRIT et les voit peindre.
//  Leur contenu n'arrive qu'après un useEffect : petit moteur de hooks (react mocké pour CE fichier), sans DOM, comme
//  chat/__tests__/ma-chat-viewas-ui.test.jsx.
//  Mutants tués : `return null` forcé en tête de FuerDichPlatz (①) et de MaGesendet (③). Données INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const H = { slots: [], i: 0, effekte: [] };
vi.mock("react", async (orig) => {
  const R = await orig();
  const gleich = (a, b) => a && b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  return { ...R, default: R,
    useState: (init) => { const k = H.i++; if (!(k in H.slots)) H.slots[k] = { v: typeof init === "function" ? init() : init };
      const s = H.slots[k]; return [s.v, (n) => { s.v = typeof n === "function" ? n(s.v) : n; }]; },
    useRef: (init) => { const k = H.i++; if (!(k in H.slots)) H.slots[k] = { current: init }; return H.slots[k]; },
    useCallback: (f) => { H.i++; return f; },
    useMemo: (f) => { H.i++; return f(); },
    useEffect: (f, deps) => { const k = H.i++; const alt = H.slots[k];
      if (!alt || !deps || !gleich(alt.deps, deps)) { H.slots[k] = { deps }; H.effekte.push(f); } },
  };
});
const ANTRAEGE = [{ id: "u1", typ: "urlaub", name: "MA-13", status: "genehmigt", von: "2026-11-19", bis: "2026-11-20", erstellt: "2026-11-02" },
  { id: "k1", typ: "krank", name: "MA-14", status: "eingereicht", erstellt: "2026-11-05" }];
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => (k === "state:antraege" ? ANTRAEGE : d) }));
const punkt = (id, typ, gruppe) => ({ id, typ, titel: "x", frist: "2026-11-09T10:00:00Z", von_name: "Dispo",
  faelligkeit: { gruppe, ueberfaellig: gruppe === "dringend", etikett: gruppe === "dringend" ? "Überfällig" : "morgen" }, details: {}, antwort: null, erinnert_zahl: 0 });
vi.mock("../../anforderungen/index.js", async (orig) => ({ ...(await orig()),
  anforderungenRepository: { fuerDich: async () => ({ offen: [punkt("a1", "ln_anfordern", "dringend"), punkt("a2", "tankbeleg_anfordern", "heute_morgen")], erledigt: [] }) } }));
vi.mock("../../anforderungen/tauschRepository.js", async (orig) => ({ ...(await orig()), tauschRepository: { lesen: async () => [] } }));

const { default: FuerDichPlatz } = await import("../../maHeute/components/FuerDichPlatz.jsx");
const { default: MaGesendet } = await import("../../chat/components/MaGesendet.jsx");

const neu = () => { H.slots = []; H.effekte = []; };
const runde = (f) => { H.i = 0; const r = f(); const e = H.effekte; H.effekte = []; for (const x of e) x(); return r; };
const warten = () => new Promise((r) => setTimeout(r, 5));
// Le composant hôte est appelé comme fonction ; l'élément rendu (et ses enfants) partagent les mêmes cases.
async function peint(el) {
  neu(); const zeige = () => { H.i = 0; return renderToStaticMarkup(el); };
  runde(() => renderToStaticMarkup(el)); await warten(); await warten();
  return zeige();
}

describe("portée ⑨ · FuerDichPlatz et MaGesendet nourris peignent", () => {
  it("① FuerDichPlatz, une lecture team_fuer_dich_lesen avec deux Anforderungen : le bloc « Für dich » et ses cartes", async () => {
    const h = await peint(<FuerDichPlatz onZiel={() => {}} toast={() => {}} />);
    expect(h).toContain('data-anker="heute.fuer-dich"');
    expect((h.match(/data-anker="fuer-dich-karte"/g) || []).length).toBe(2);
  });
  it("② FuerDichPlatz en vue empruntée (viewAs) : muet, rien lu", async () => {
    expect(await peint(<FuerDichPlatz onZiel={() => {}} toast={() => {}} nurLesen />)).toBe("");
  });
  it("③ MaGesendet, state:antraege lu : mes envois seulement (MA-13), avec leurs étapes", async () => {
    const h = await peint(<MaGesendet name="MA-13" />);
    expect(h).toContain('data-anker="team.gesendet"');
    expect((h.match(/data-anker="gesendet-karte"/g) || []).length).toBe(1);
  });
});
