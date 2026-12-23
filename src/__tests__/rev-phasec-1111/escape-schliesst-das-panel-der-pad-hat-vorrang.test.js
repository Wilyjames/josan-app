// ============================================================
//  REV-PHASEC 2 (11.11.2026) — D1 TRANCHÉ (délégation de Proprietaire du 10.11) :
//  Échap ferme le panneau de la phase C (Akte, Dokument, Checkliste,
//  Kontrolle) comme « Schließen » ; le pad de signature, une fenêtre ouverte
//  par-dessus et un champ de saisie gardent la touche.
//
//  Avant : aucune écoute d'Échap — le panneau ne se fermait qu'au bouton ou
//  au fond. Le banc joue la touche sur l'hôte RÉEL (PhaseCSchirme), avec un
//  `window` et un `document` minuscules (pas de jsdom dans la maison).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const K = vi.hoisted(() => ({ effekte: [], antworten: new Map() }));
vi.mock("react", async (orig) => {
  const echt = await orig();
  const zust = []; let i = 0; const refs = []; let j = 0;
  return {
    ...echt,
    useSyncExternalStore: (_, lesen) => lesen(),   // 23.12 : la porte des automates (lib/automatikTor.js)
    useState: (a) => { const k = i++ % 64; if (!(k in zust)) zust[k] = typeof a === "function" ? a() : a; return [zust[k], () => {}]; },
    useRef: (a) => { const k = j++ % 64; if (!(k in refs)) refs[k] = { current: a }; return refs[k]; },
    useEffect: (f) => { K.effekte.push(f); },
    useMemo: (f) => f(),
  };
});
vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: K.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
vi.mock("../../modules/material/hooks.js", () => ({
  useMaterial: () => ({ laedt: false, nichtErhalten: false, bewegungen: [], verbrauch: [], inventar: [] }),
}));
vi.mock("../../lib/dokument/useVersionenArchiv.js", () => ({ useVolleVersionsKette: (k) => k }));
vi.mock("../../modules/projekte/components/AkteAnsicht.jsx", () => ({ default: () => null }));
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

const { escapeSchliesst } = await import("../../modules/phasec/escape.js");

/** Un DOM de poche : un arbre, l'ordre du document, `contains`, deux sélecteurs. */
let ordnung = 0;
function knoten(attr = {}, kinder = []) {
  const n = { ...attr, nr: 0, kinder, eltern: null };
  kinder.forEach((k) => { k.eltern = n; });
  n.contains = (x) => { for (let y = x; y; y = y.eltern) if (y === n) return true; return false; };
  n.alle = () => [n, ...kinder.flatMap((k) => k.alle())];
  n.querySelector = (sel) => n.alle().slice(1).find((x) => passt(x, sel)) || null;
  n.compareDocumentPosition = (m) => (m.nr > n.nr && !n.contains(m) ? 4 : 2);
  return n;
}
function passt(x, sel) {
  if (sel === "canvas.signatur-pad") return x.tagName === "CANVAS" && x.className === "signatur-pad";
  if (sel === '[aria-modal="true"]') return x.modal === true;
  if (sel === '[data-anker="phasec.voile"]') return x.anker === "phasec.voile";
  return false;
}
function dokument(wurzel) {
  ordnung = 0; wurzel.alle().forEach((x) => { x.nr = ++ordnung; });
  return { querySelectorAll: (sel) => wurzel.alle().filter((x) => passt(x, sel)), querySelector: (sel) => wurzel.alle().find((x) => passt(x, sel)) || null };
}
const esc = (target = null, extra = {}) => ({ key: "Escape", defaultPrevented: false, target, ...extra });

describe("D1 · la règle d'Échap (pure)", () => {
  it("Échap sur le panneau seul : il ferme", () => {
    const voile = knoten({ modal: true, anker: "phasec.voile" }, [knoten({ tagName: "BUTTON" })]);
    const doc = dokument(knoten({}, [voile]));
    expect(escapeSchliesst(esc(voile.kinder[0]), voile, doc)).toBe(true);
    expect(escapeSchliesst({ key: "Esc", target: null }, voile, doc)).toBe(true);
  });
  it("une autre touche, ou une touche déjà prise : rien", () => {
    const voile = knoten({ modal: true }); const doc = dokument(knoten({}, [voile]));
    expect(escapeSchliesst({ key: "Enter" }, voile, doc)).toBe(false);
    expect(escapeSchliesst(esc(null, { defaultPrevented: true }), voile, doc)).toBe(false);
  });
  it("LE PAD GARDE LA PRIORITÉ : un pad de signature ouvert dans le panneau, Échap ne ferme pas le panneau", () => {
    const pad = knoten({ tagName: "CANVAS", className: "signatur-pad" });
    const voile = knoten({ modal: true }, [knoten({}, [pad])]);
    const doc = dokument(knoten({}, [voile]));
    expect(escapeSchliesst(esc(pad), voile, doc)).toBe(false);
  });
  it("une fenêtre modale PAR-DESSUS (lecteur, question avant de fermer) garde Échap ; une fenêtre DERRIÈRE ne compte pas", () => {
    const voile = knoten({ modal: true });
    const frage = knoten({ modal: true });
    expect(escapeSchliesst(esc(), voile, dokument(knoten({}, [voile, frage])))).toBe(false);
    const leser = knoten({ modal: true });
    const voile2 = knoten({ modal: true }, [leser]);
    expect(escapeSchliesst(esc(), voile2, dokument(knoten({}, [voile2])))).toBe(false);
    const dahinter = knoten({ modal: true });
    const voile3 = knoten({ modal: true });
    expect(escapeSchliesst(esc(), voile3, dokument(knoten({}, [dahinter, voile3])))).toBe(true);
    // La question de la maison est montée AVANT le panneau (App.jsx, FrageHost) mais passe au-dessus : elle garde Échap.
    const frageVorher = knoten({ modal: true, className: "modal-bg frage-bg" });
    const voile5 = knoten({ modal: true });
    expect(escapeSchliesst(esc(), voile5, dokument(knoten({}, [frageVorher, voile5])))).toBe(false);
    const voile4 = knoten({ modal: true });
    const umschlag = knoten({ modal: true }, [voile4]);
    expect(escapeSchliesst(esc(), voile4, dokument(knoten({}, [umschlag])))).toBe(true);
  });
  it("Échap dans un champ de saisie : il rend la saisie, il ne ferme pas l'écran", () => {
    const voile = knoten({ modal: true }); const doc = dokument(knoten({}, [voile]));
    expect(escapeSchliesst(esc({ tagName: "INPUT", type: "text" }), voile, doc)).toBe(false);
    expect(escapeSchliesst(esc({ tagName: "TEXTAREA" }), voile, doc)).toBe(false);
    expect(escapeSchliesst(esc({ tagName: "DIV", isContentEditable: true }), voile, doc)).toBe(false);
    expect(escapeSchliesst(esc({ tagName: "INPUT", type: "checkbox" }), voile, doc)).toBe(true);
  });
  it("sans voile ni document : rien (rendu serveur)", () => {
    expect(escapeSchliesst(esc(), null, null)).toBe(false);
  });
});

describe("D1 · l'hôte réel écoute Échap et ferme par la porte", () => {
  let hoerer;
  beforeEach(() => {
    hoerer = new Map();
    vi.stubGlobal("window", {
      addEventListener: (t, f) => hoerer.set(t, f),
      removeEventListener: (t, f) => { if (hoerer.get(t) === f) hoerer.delete(t); },
    });
  });
  afterEach(() => { vi.unstubAllGlobals(); K.effekte.length = 0; });

  async function oeffnen() {
    const { default: PhaseCSchirme } = await import("../../modules/phasec/PhaseCSchirme.jsx");
    const P = await import("../../lib/phasec.js");
    P.phaseCZuruecksetzen();
    const empfangen = [];
    P.phaseCHostSetzen((z) => empfangen.push(z));
    P.phaseCOeffnen({ schirm: P.PHASEC_SCHIRME.AKTE, baustelleKey: "05.01-11.01.99|0" });
    K.effekte.length = 0;
    PhaseCSchirme({ ziel: P.phaseCStand(), data: { weeks: [], stammdaten: {} }, drole: "chefin", akteur: "Beispiel Chefin", toast: () => {} });
    const abbau = K.effekte.map((f) => f()).filter((x) => typeof x === "function");
    return { empfangen, abbau };
  }

  it("Échap sur le panneau ouvert : la porte reçoit la fermeture", async () => {
    const voile = knoten({ modal: true, anker: "phasec.voile" });
    vi.stubGlobal("document", dokument(knoten({}, [voile])));
    const { empfangen, abbau } = await oeffnen();
    expect(typeof hoerer.get("keydown"), "l'hôte écoute la touche").toBe("function");
    hoerer.get("keydown")(esc(voile));
    await new Promise((r) => setTimeout(r, 0));
    expect(empfangen[empfangen.length - 1], "fermé par phaseCSchliessen").toBeNull();
    abbau.forEach((f) => f());
    expect(hoerer.has("keydown"), "l'écoute se retire au démontage").toBe(false);
  });
  it("Échap pendant que le pad est ouvert : le panneau reste", async () => {
    const pad = knoten({ tagName: "CANVAS", className: "signatur-pad" });
    const voile = knoten({ modal: true, anker: "phasec.voile" }, [pad]);
    vi.stubGlobal("document", dokument(knoten({}, [voile])));
    const { empfangen, abbau } = await oeffnen();
    hoerer.get("keydown")(esc(pad));
    await new Promise((r) => setTimeout(r, 0));
    expect(empfangen[empfangen.length - 1], "toujours ouvert").not.toBeNull();
    abbau.forEach((f) => f());
  });
});
