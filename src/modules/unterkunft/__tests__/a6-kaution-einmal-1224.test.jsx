// A6 (24.12.2026) — Kaution, Protokoll : un double clic n'enregistre qu'une fois ; les champs sont vides après ; rien ne se perd en silence. Données inventées.
import { it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";
vi.mock("react", async (orig) => miniReact(await orig()));
const t = vi.hoisted(() => ({ buchen: vi.fn(), protokoll: vi.fn(), datei: vi.fn(async () => {}) }));
vi.mock("../kautionSchluessel.js", async (orig) => ({ ...(await orig()), kautionBuchen: t.buchen, protokollAnlegen: t.protokoll }));
vi.mock("../../../lib/files.js", async (orig) => ({ ...(await orig()), saveFile: t.datei, prepFile: async (f) => f }));
vi.mock("../../gemeinsam/JosanWahl.jsx", () => ({ default: (p) => <menu data-wahl="ja" onChange={p.onChange}>{p.value}</menu> }));
const R = await import("react");
const { default: KautionSchluessel } = await import("../components/KautionSchluessel.jsx");
const toast = vi.fn(), el = <KautionSchluessel vertrag={{ id: "v" }} drole="verwaltung" toast={toast} />, warte = () => new Promise((r) => setTimeout(r, 0));
const auf = async (a) => { finden(await rendern(el, R), "data-anker", a)[0].props.onClick(); return rendern(el, R); };
const feld = async (b, k, v, wert) => { finden(b, k, v)[0].props.onChange({ target: { value: wert } }); return rendern(el, R); };
beforeEach(() => { zuruecksetzen(); toast.mockClear(); for (const f of Object.values(t)) f.mockClear(); t.buchen.mockImplementation(async () => { await warte(); }); t.protokoll.mockImplementation(async () => { await warte(); }); });

it("deux clics, une Kaution ; le formulaire rouvert est vide", async () => {
  let b = await feld(await auf("unterkunft.kaution-buchen"), "inputMode", "decimal", "1.500");
  const knopf = finden(b, "className", "btn-prim")[0]; knopf.props.onClick(); knopf.props.onClick(); await warte(); await warte();
  expect(t.buchen).toHaveBeenCalledTimes(1); expect(finden(await rendern(el, R), "inputMode", "decimal")).toHaveLength(0);
  expect(finden(await auf("unterkunft.kaution-buchen"), "inputMode", "decimal")[0].props.value).toBe("");
});
it("refusée : le montant reste, et le clic suivant part", async () => {
  t.buchen.mockImplementationOnce(async () => { throw new Error("nein"); });
  let b = await feld(await auf("unterkunft.kaution-buchen"), "inputMode", "decimal", "900");
  finden(b, "className", "btn-prim")[0].props.onClick(); await warte(); b = await rendern(el, R);
  expect(toast).toHaveBeenCalledWith("nein", "err"); expect(finden(b, "inputMode", "decimal")[0].props.value).toBe("900");
  finden(b, "className", "btn-prim")[0].props.onClick(); await warte(); expect(t.buchen).toHaveBeenCalledTimes(2);
});
it("Lohnabzug sans nom : dit, pas enregistré sans lui", async () => {
  let b = await auf("unterkunft.kaution-buchen");
  b = await feld(b, "data-wahl", "ja", "einbehalten"); finden(b, "type", "checkbox")[0].props.onChange({ target: { checked: true } }); b = await rendern(el, R);
  finden(b, "className", "btn-prim")[0].props.onClick(); await warte();
  expect(t.buchen).not.toHaveBeenCalled(); expect(toast).toHaveBeenCalledWith("Mitarbeiter für den Lohnabzug fehlt.", "err");
});
it("Protokoll sans Zustand : aucune photo ne part", async () => {
  let b = await auf("unterkunft.protokoll-anlegen");
  await finden(b, "type", "file")[0].props.onChange({ target: { files: [{ name: "a.jpg" }], value: "" } }); b = await rendern(el, R);
  finden(b, "className", "btn-prim")[0].props.onClick(); await warte();
  expect(t.datei).not.toHaveBeenCalled(); expect(toast).toHaveBeenCalledWith("Zustand ist Pflicht.", "err");
});
