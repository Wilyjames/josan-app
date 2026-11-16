// ============================================================
//  08.11.2026 · B.ma2 · MJ-V1..V3 (C.rel-dt is3x ; V3 = Termine, branche ma-chat-termin) — LA VUE EMPRUNTÉE (viewAs, nurLesen)
//  NE MONTRE RIEN DU COMPTE CONNECTÉ.
//  Les RPC de statut et d'Umfragen répondent pour auth.uid(), donc pour le compte connecté,
//  pas pour le profil vu. Sous nurLesen, l'écran :
//   ① MeinStatus n'appelle JAMAIS repo.meiner() et ne rend rien ;
//   ② useUmfragen ignore meine/eigene : aucune option cochée, pas de « Umfrage beenden »,
//      aucun geste ne part (abstimmen/schliessen jamais appelés) ;
//   ③ hors nurLesen, le même repo espion est lu et la voix est cochée (le banc voit bien).
//  Exécution des crochets : petit moteur de hooks (react mocké pour CES modules seulement),
//  sans DOM. Contre-preuve : ROUGE sur 88a4a3ed5a (meiner appelé, option ◉ cochée).
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

const H = { slots: [], i: 0, effekte: [] };
vi.mock("react", async (orig) => {
  const R = await orig();
  const gleich = (a, b) => a && b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  return {
    ...R,
    default: R,
    useState: (init) => {
      const k = H.i++;
      if (!(k in H.slots)) H.slots[k] = { v: typeof init === "function" ? init() : init };
      const s = H.slots[k];
      return [s.v, (n) => { s.v = typeof n === "function" ? n(s.v) : n; }];
    },
    useRef: (init) => { const k = H.i++; if (!(k in H.slots)) H.slots[k] = { current: init }; return H.slots[k]; },
    useCallback: (f) => { H.i++; return f; },
    useMemo: (f) => { H.i++; return f(); },
    useEffect: (f, deps) => {
      const k = H.i++; const alt = H.slots[k];
      if (!alt || !deps || !gleich(alt.deps, deps)) { H.slots[k] = { deps }; H.effekte.push(f); }
    },
  };
});

const { default: MeinStatus } = await import("../components/ChatStatus.jsx");
const { useUmfragen } = await import("../useUmfragen.js");
const { UmfrageKarte } = await import("../components/ChatUmfrage.jsx");
const { useTermine } = await import("../useTermine.js");
const { TerminKarte } = await import("../components/ChatTermin.jsx");

const neu = () => { H.slots = []; H.effekte = []; };
const runde = (f) => { H.i = 0; const r = f(); const e = H.effekte; H.effekte = []; for (const x of e) x(); return r; };
const warten = () => new Promise((r) => setTimeout(r, 5));

function spionStatus() {
  const rufe = [];
  return { rufe, meiner: () => { rufe.push("meiner"); return Promise.resolve({ emoji: "☕", text: "Pause", bis: null }); },
    setzen: () => { rufe.push("setzen"); return Promise.resolve(null); } };
}
const ZEILE = { id: "umf-0001", frage: "Wann?", optionen: ["6 Uhr", "7 Uhr"], mehrfach: false, von_name: "Anna Arndt", eigene: true,
  geschlossen: false, stimmen: [1, 2], meine: [1], waehler: 3, namen: [["Ben"], ["Anna", "Cem"]] };
function spionUmfragen() {
  const rufe = [];
  return { rufe, lesen: () => { rufe.push("lesen"); return Promise.resolve([ZEILE]); },
    abstimmen: () => { rufe.push("abstimmen"); return Promise.resolve(); },
    schliessen: () => { rufe.push("schliessen"); return Promise.resolve(); },
    anlegen: () => { rufe.push("anlegen"); return Promise.resolve(); } };
}
async function umfrageNach(nurLesen) {
  neu(); const repo = spionUmfragen();
  const opts = { stand: 1, ichName: "Anna", repo, nurLesen };
  runde(() => useUmfragen("s_w45_b0_t1", opts));
  await warten();
  const um = runde(() => useUmfragen("s_w45_b0_t1", opts));
  return { um, repo };
}

const TZEILE = { id: "ter-0001", titel: "Sicherheitsunterweisung", beginn: "2026-11-09T06:00:00Z", ort: "BS-021", von_name: "Anna Arndt",
  eigene: true, abgesagt: false, zusagen: 3, meine: true, namen: ["Anna", "Ben", "Cem"] };
function spionTermine() {
  const rufe = [];
  return { rufe, lesen: () => { rufe.push("lesen"); return Promise.resolve([TZEILE]); },
    zusagen: () => { rufe.push("zusagen"); return Promise.resolve(); },
    absagen: () => { rufe.push("absagen"); return Promise.resolve(); },
    anlegen: () => { rufe.push("anlegen"); return Promise.resolve(); } };
}
async function terminNach(nurLesen) {
  neu(); const repo = spionTermine();
  const opts = { stand: 1, ichName: "Anna", repo, nurLesen };
  runde(() => useTermine("s_w45_b0_t1", opts));
  await warten();
  return { ter: runde(() => useTermine("s_w45_b0_t1", opts)), repo };
}

describe("MJ-V1..V2 · vue empruntée (nurLesen) — rien du compte connecté", () => {
  it("① MeinStatus en nurLesen : meiner() jamais appelé, rien à l'écran", async () => {
    neu(); const repo = spionStatus();
    const erst = runde(() => MeinStatus({ nurLesen: true, repo }));
    await warten();
    const el = runde(() => MeinStatus({ nurLesen: true, repo }));
    expect(erst).toBe(null);
    expect(repo.rufe).toEqual([]);
    expect(el).toBe(null);
  });

  it("② useUmfragen en nurLesen : aucune option cochée, pas de « beenden », aucun geste", async () => {
    const { um, repo } = await umfrageNach(true);
    const u = um.von("umf-0001");
    expect(u, "la carte du fil reste lisible (totaux, noms)").toBeTruthy();
    expect(u.stimmen).toEqual([1, 2]);
    expect(u.meine).toEqual([]);
    expect(u.eigene).toBe(false);
    const html = renderToStaticMarkup(<UmfrageKarte um={u} gesperrt onWaehlen={() => {}} onSchliessen={() => {}} />);
    expect(html).not.toContain('aria-pressed="true"');
    expect(html).not.toContain("umf-option an");
    expect(html).not.toContain("◉");
    expect(html).not.toContain("Umfrage beenden");
    await um.waehlen("umf-0001", 0); await um.schliessen("umf-0001");
    expect(repo.rufe.filter((r) => r !== "lesen")).toEqual([]);
  });

  it("③ hors nurLesen, le même espion est lu et la voix du compte est cochée (le banc voit)", async () => {
    neu(); const repo = spionStatus();
    runde(() => MeinStatus({ nurLesen: false, repo }));
    expect(repo.rufe).toEqual(["meiner"]);
    const { um } = await umfrageNach(false);
    const html = renderToStaticMarkup(<UmfrageKarte um={um.von("umf-0001")} onWaehlen={() => {}} onSchliessen={() => {}} />);
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("Umfrage beenden");
  });

  it("⑤ MJ-V3 · useTermine en nurLesen : pas de « Zugesagt ✓ », pas de « Termin absagen », aucun geste", async () => {
    const { ter, repo } = await terminNach(true);
    const t = ter.von("ter-0001");
    expect(t.zusagen).toBe(3); expect(t.meine).toBe(false); expect(t.eigene).toBe(false);
    const html = renderToStaticMarkup(<TerminKarte termin={t} gesperrt onZusagen={() => {}} onAbsagen={() => {}} />);
    expect(html).not.toContain("Zugesagt ✓");
    expect(html).not.toContain('aria-pressed="true"');
    expect(html).not.toContain("Termin absagen");
    await ter.zusagen("ter-0001"); await ter.absagen("ter-0001");
    expect(repo.rufe.filter((r) => r !== "lesen")).toEqual([]);
    const auf = await terminNach(false);   // contrôle : hors nurLesen, la Zusage du compte se voit
    expect(renderToStaticMarkup(<TerminKarte termin={auf.ter.von("ter-0001")} onZusagen={() => {}} onAbsagen={() => {}} />)).toContain("Zugesagt ✓");
  });

  it("④ le fil MA passe nurLesen aux Umfragen et à MeinStatus", () => {
    const jsx = readFileSync(new URL("../components/MaChatSchichten.jsx", import.meta.url), "utf8");
    expect(jsx).toMatch(/useUmfragen\(aktiv\.konvId, \{[^}]*nurLesen/);
    if (jsx.includes("useTermine(")) expect(jsx).toMatch(/useTermine\(aktiv\.konvId, \{[^}]*nurLesen/);
    expect(jsx).toContain("<MeinStatus tt={tt} nurLesen={nurLesen} />");
  });
});
