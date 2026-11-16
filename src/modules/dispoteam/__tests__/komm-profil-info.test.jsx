// 08.11.2026 · KOMM-DESIGN-7 — C.aud-droits 861l : le Profil « Info » (ProfilPanel) hors DEMO.
//  ① setzen() écrit par dispo_status_setzen (dispoRpc) et JAMAIS par setDispoProfiles (l'annuaire entier) —
//     tue M-info-rpc (`rpc: DEMO ? null : dispoRpc` → `rpc: null`) ;
//  ② sous nurLesen, l'effet ne lit rien (kommServer.statusLesen jamais appelé) — la garde de l'effet, en plus de celle de l'enveloppe.
// Pas de DOM dans ce dépôt : ProfilPanel est appelé comme une fonction, les crochets de React réduits à leur plus simple
// (useEffect exécuté tout de suite), et le bouton « Pause » est trouvé dans l'arbre rendu puis touché (onClick).
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("react", async (orig) => {
  const r = await orig();
  return { ...r, useState: (i) => [typeof i === "function" ? i() : i, () => {}], useEffect: (f) => { f(); }, useLayoutEffect: (f) => { f(); },
    useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }) };
});
const dispoRpc = vi.fn(async () => ({ text: "Pause", emoji: "", bis: null }));
vi.mock("../nachrichtenRepository.js", async (orig) => ({ ...(await orig()), dispoRpc: (...a) => dispoRpc(...a) }));
const statusLesen = vi.fn(async () => null);
vi.mock("../kommServer.js", async (orig) => { const m = await orig(); return { ...m, kommServer: { ...m.kommServer, statusLesen: (...a) => statusLesen(...a) } }; });
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: vi.fn(async () => ({ data: null, error: null })) } }));

const { ProfilPanel } = await import("../komm/KommRubriken.jsx");
const { DEMO } = await import("../../../lib/storage.js");

const ICH = { email: "ich@x.de", kontoId: "k-ich", name: "Ich", drole: "chefin" };
const PROFILE = { "ich@x.de": { email: "ich@x.de", id: "k-ich", name: "Ich", drole: "chefin" }, "b@x.de": { email: "b@x.de", id: "k-b", name: "B", drole: "lohn" } };
/** Tous les éléments de l'arbre rendu (sans entrer dans les composants). */
const knoten = (e, aus = []) => {
  if (Array.isArray(e)) { for (const x of e) knoten(x, aus); return aus; }
  if (!e || typeof e !== "object" || !e.props) return aus;
  aus.push(e); knoten(e.props.children, aus); return aus;
};

beforeEach(() => { dispoRpc.mockClear(); statusLesen.mockClear(); });

describe("komm-profil-info · ProfilPanel hors DEMO (C.aud-droits 861l)", () => {
  it("① « Pause » : dispo_status_setzen par la RPC, jamais setDispoProfiles (M-info-rpc)", async () => {
    expect(DEMO).toBe(false);
    const setDispoProfiles = vi.fn();
    const baum = ProfilPanel({ name: "Ich", drole: "chefin", onKonto: () => {}, ich: ICH, dispoProfiles: PROFILE, setDispoProfiles, toast: () => {}, nurLesen: false });
    const pause = knoten(baum).find((e) => e.props["data-anker"] === "team.me.info.Pause");
    expect(pause && !pause.props.disabled).toBe(true);
    await pause.props.onClick();
    expect(dispoRpc).toHaveBeenCalledTimes(1);
    expect(dispoRpc.mock.calls[0][0]).toBe("dispo_status_setzen");
    expect(dispoRpc.mock.calls[0][1]).toMatchObject({ p_text: "Pause" });
    expect(setDispoProfiles).not.toHaveBeenCalled();
  });
  it("② sous nurLesen : l'effet ne lit pas le statut (kommServer.statusLesen jamais appelé) et les boutons sont fermés", () => {
    const baum = ProfilPanel({ name: "Ich", drole: "chefin", onKonto: () => {}, ich: ICH, dispoProfiles: PROFILE, setDispoProfiles: vi.fn(), toast: () => {}, nurLesen: true });
    expect(statusLesen).not.toHaveBeenCalled();
    expect(knoten(baum).find((e) => e.props["data-anker"] === "team.me.info.Pause").props.disabled).toBe(true);
    ProfilPanel({ name: "Ich", drole: "chefin", onKonto: () => {}, ich: ICH, dispoProfiles: PROFILE, setDispoProfiles: vi.fn(), toast: () => {}, nurLesen: false });
    expect(statusLesen).toHaveBeenCalledTimes(1);   // hors nurLesen, la lecture a bien lieu (le banc n'est pas vide)
  });
});
