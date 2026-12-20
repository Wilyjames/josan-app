// ============================================================
//  TERRAIN « ÉCHANGE DE SCHICHT » (M1.ba-04, 12.11.2026) — le Tausch SANS RÉSEAU, à l'écran du Mitarbeiter.
//   ① A dépose son Tausch hors ligne : la demande est DÉPOSÉE dans la file (storage, n°404), pas envoyée.
//      Prod 33 : « ✓ Antrag gesendet » — l'écran ment (règle W1-f, lib/ehrlicheRueckmeldung.js).
//   ② B dit « ja » hors ligne : prod 33 « Zusage gesendet — die Einsatzleitung entscheidet jetzt » ;
//      rien n'est parti, l'Einsatzleitung ne voit rien avant le retour du réseau.
//   ③ A joint un document SANS réseau : prod 33, `saveFile` jette (n°416), « Failed to fetch » brut et
//      la demande N'EST PAS déposée. Règle K1-OFFLINE (lib/files.js anhangOderOhneNetz) : la demande part
//      sans le document, l'écran le dit.
//   ④ en ligne : rien ne change (« ✓ Antrag gesendet », « Zusage gesendet … »).
//   ⑤ un refus du SERVEUR sur le document (taille) : rien n'est déposé, le motif est dit.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const H = vi.hoisted(() => ({ vals: [], i: 0 }));
const spy = vi.hoisted(() => ({ sa: null, wartet: false, save: null, prep: null, frage: null }));
vi.mock("react", () => ({
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init }; return H.vals[k]; },
  useMemo: (fn) => { H.i++; return fn(); },
  useEffect: () => { H.i++; },
  useCallback: (fn) => { H.i++; return fn; },
}));
vi.mock("../../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../hooks.js", () => ({ useSonstigeAntraege: () => spy.sa }));
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => spy.frage(...a) }));
// Z1 13.12 : le module garde ses autres exports (demoPreviewDataUrl, importé par la chaîne du composant) ; les trois fonctions du banc restent remplacées.
vi.mock("../../../lib/files.js", async (orig) => { const { istNetzAusfall } = await import("../../../lib/netzAusfall.js");
  return { ...(await orig()), prepFile: (...a) => spy.prep(...a), saveFile: (...a) => spy.save(...a),
    // la forme exacte de lib/files.js anhangOderOhneNetz (K1-OFFLINE), sur le saveFile du banc
    anhangOderOhneNetz: async (id, f) => { try { await spy.save(id, f); return { gespeichert: true }; } catch (e) { if (istNetzAusfall(e)) return { gespeichert: false, ohneNetz: true }; throw e; } } }; });
vi.mock("../../../lib/ehrlicheRueckmeldung.js", async (orig) => ({ ...(await orig()), wartetInSchlange: () => spy.wartet }));
vi.mock("../checkinStatus.js", async (orig) => ({ ...(await orig()), eigeneStatusLesen: async () => [], statusMelden: async () => ({}) }));

const { default: MaFn } = await import("../components/MaSonstigeAntraege.jsx");
const { WARTET_TEXT } = await import("../../../lib/ehrlicheRueckmeldung.js");

// Les composants de ce fichier (AntragBlock, CheckinBlock …) se déplient ; les autres restent des feuilles.
const EIGENE = new Set(["AntragBlock", "CheckinBlock"]);
const auf = (el) => {
  if (el == null || typeof el !== "object") return el;
  if (Array.isArray(el)) return el.map(auf);
  if (typeof el.type === "function" && EIGENE.has(el.type.name)) return auf(el.type(el.props));
  if (el.props && el.props.children !== undefined) return { ...el, props: { ...el.props, children: auf(el.props.children) } };
  return el;
};
const render = (p) => { H.i = 0; return auf(MaFn(p)); };
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const tief = (e) => { if (e == null || typeof e === "boolean") return ""; if (typeof e === "string" || typeof e === "number") return String(e);
  if (Array.isArray(e)) return e.map(tief).join(""); return e.props ? tief(e.props.children) : ""; };
const ruhe = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };

const A = { id: "ma-a", name: "Probe Anton" };
const B = { id: "ma-b", name: "Probe Berta" };
const netzWeg = () => new TypeError("Failed to fetch");
const props = (me, extra = {}) => ({ me, mitarbeiter: [A, B], week: null, toast: vi.fn(), ansicht: "tausch", ...extra });
const senden = (tree) => alle(tree, (e) => e.type === "button" && /Antrag senden|senden/i.test(tief(e)) && typeof e.props.onClick === "function" && !/Absage|Zusage/.test(tief(e)))[0];

beforeEach(() => {
  H.vals = []; H.i = 0; spy.wartet = false;
  spy.sa = { antraege: [], checkins: [], antragStellen: vi.fn(async (a) => ({ ...a, status: "kollege" })),
    tauschKollegeAntwort: vi.fn(async () => ({})) };
  spy.save = vi.fn(async (id) => id);
  spy.prep = vi.fn(async (f) => ({ ...f, data: "data:image/jpeg;base64,AAAA" }));
  spy.frage = vi.fn(async () => ({ ok: true, text: "Ich bin selbst eingeplant" }));
});

describe("TERRAIN Tausch · hors ligne, l'écran du Mitarbeiter dit ce qui s'est passé", () => {
  it("① A dépose hors ligne : WARTET_TEXT, pas « Antrag gesendet »", async () => {
    spy.wartet = true;
    const p = props(A);
    const k = senden(render(p));
    expect(k, "le bouton d'envoi du Tausch").toBeTruthy();
    await k.props.onClick(); await ruhe();
    expect(spy.sa.antragStellen).toHaveBeenCalledTimes(1);
    const t = p.toast.mock.calls.map((c) => c[0]).join(" | ");
    expect(t).toContain(WARTET_TEXT);
    expect(t).not.toContain("Antrag gesendet");
  });

  it("② B dit « ja » hors ligne : WARTET_TEXT, pas « die Einsatzleitung entscheidet jetzt »", async () => {
    spy.wartet = true;
    spy.sa.antraege = [{ id: "t-1", typ: "tausch", status: "kollege", mitarbeiterId: A.id, name: A.name, zielMitarbeiterId: B.id, grund: "Familie" }];
    const p = props(B);
    const ja = alle(render(p), (e) => e.type === "button" && e.props.className === "bst-ok")[0];
    expect(ja, "le « ja » de B").toBeTruthy();
    await ja.props.onClick(); await ruhe();
    expect(spy.sa.tauschKollegeAntwort).toHaveBeenCalledWith(expect.objectContaining({ id: "t-1", antwort: "ja" }));
    const t = p.toast.mock.calls.map((c) => c[0]).join(" | ");
    expect(t).toContain(WARTET_TEXT);
    expect(t).not.toContain("entscheidet jetzt");
  });

  it("③ A joint un document SANS réseau : la demande part sans lui, l'écran le dit (aucun message brut)", async () => {
    spy.save = vi.fn(async () => { throw netzWeg(); });
    spy.wartet = true;
    const p = props(A);
    const datei = alle(render(p), (e) => e.type === "input" && e.props.type === "file")[0];
    await datei.props.onChange({ target: { files: [{ name: "beleg.jpg", type: "image/jpeg" }] } }); await ruhe();
    await senden(render(p)).props.onClick(); await ruhe();
    expect(spy.sa.antragStellen, "la demande est déposée").toHaveBeenCalledTimes(1);
    const arg = spy.sa.antragStellen.mock.calls[0][0];
    expect(arg.dateiId).toBeNull();
    const t = p.toast.mock.calls.map((c) => c[0]).join(" | ");
    expect(t).toContain("ohne Netz");
    expect(t).not.toMatch(/Failed to fetch|TypeError/);
  });

  it("④ en ligne : rien ne change", async () => {
    const pa = props(A);
    await senden(render(pa)).props.onClick(); await ruhe();
    expect(pa.toast.mock.calls.map((c) => c[0]).join(" | ")).toContain("✓ Antrag gesendet");
    H.vals = [];
    spy.sa.antraege = [{ id: "t-1", typ: "tausch", status: "kollege", mitarbeiterId: A.id, name: A.name, zielMitarbeiterId: B.id, grund: "Familie" }];
    const pb = props(B);
    await alle(render(pb), (e) => e.type === "button" && e.props.className === "bst-ok")[0].props.onClick(); await ruhe();
    expect(pb.toast.mock.calls.map((c) => c[0]).join(" | ")).toContain("Zusage gesendet — die Einsatzleitung entscheidet jetzt");
  });

  it("⑤ refus du serveur sur le document : rien n'est déposé, le motif est dit", async () => {
    spy.save = vi.fn(async () => { throw Object.assign(new Error("Datei zu groß"), { status: 413 }); });
    const p = props(A);
    const datei = alle(render(p), (e) => e.type === "input" && e.props.type === "file")[0];
    await datei.props.onChange({ target: { files: [{ name: "gross.pdf", type: "application/pdf" }] } }); await ruhe();
    await senden(render(p)).props.onClick(); await ruhe();
    expect(spy.sa.antragStellen).not.toHaveBeenCalled();
    expect(p.toast.mock.calls.map((c) => c[0]).join(" | ")).toContain("Datei zu groß");
  });
});
