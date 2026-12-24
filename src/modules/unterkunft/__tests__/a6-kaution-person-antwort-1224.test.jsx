// A6 (24.12.2026) — Kaution → Lohnabzug : la personne se CHOISIT (sa vraie maId part, plus un texte libre des deux côtés), et la
// réponse du Lohn (cloche `uk-kaution-entscheid:<Buchung>`, migration 20261130161300) se lit sur la ligne. Données inventées.
import { it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";
vi.mock("react", async (orig) => miniReact(await orig()));
const t = vi.hoisted(() => ({ buchen: vi.fn(async () => ({})), liste: vi.fn() }));
vi.mock("../kautionSchluessel.js", async (orig) => ({ ...(await orig()), kautionBuchen: t.buchen }));
vi.mock("../../notifications/repository.js", async (orig) => { const N = await orig(); return { ...N, notificationsRepository: { ...N.notificationsRepository, list: t.liste } }; });
vi.mock("../../gemeinsam/JosanWahl.jsx", () => ({ default: (p) => <menu data-wahl={p["data-anker"] || "art"} onChange={p.onChange}>{p.children}</menu> }));
const R = await import("react");
const { queryClient } = await import("../../../data/queryClient.js");
const { default: KautionSchluessel } = await import("../components/KautionSchluessel.jsx");
const MA = [{ id: "ma-7", name: "Ada Erfunden" }, { id: "ma-8", name: "Ada Erfunden" }];
const text = (b) => (b == null || typeof b === "boolean" ? "" : Array.isArray(b) ? b.map(text).join("") : typeof b === "object" ? text(b.kinder) : String(b));
const zeile = (name) => ({ id: "v", kautionBuchungen: [{ id: "b1", art: "einbehalten", betrag: 150, datum: "2026-12-01", grund: "Tür", lohnabzugVorschlag: { maId: name, name, status: "vorgeschlagen" } }] });
const sicht = async (v) => { const el = <KautionSchluessel vertrag={v} drole="unterkunft" mitarbeiter={MA} />; await rendern(el, R); await new Promise((r) => setTimeout(r, 0)); return text(await rendern(el, R)); };
beforeEach(() => { zuruecksetzen(); queryClient.clear(); t.buchen.mockClear(); t.liste.mockReset(); t.liste.mockResolvedValue([]); });

it("la personne choisie part avec sa maId", async () => {
  const el = <KautionSchluessel vertrag={{ id: "v" }} drole="verwaltung" mitarbeiter={MA} />;
  const tun = async (k, w, f) => { f(finden(await rendern(el, R), k, w)[0].props); };
  await tun("data-anker", "unterkunft.kaution-buchen", (p) => p.onClick());
  await tun("inputMode", "decimal", (p) => p.onChange({ target: { value: "150" } }));
  await tun("data-wahl", "art", (p) => p.onChange({ target: { value: "einbehalten" } }));
  await tun("type", "checkbox", (p) => p.onChange({ target: { checked: true } }));
  await tun("data-wahl", "unterkunft.kaution-lohn-person", (p) => p.onChange({ target: { value: "ma-8" } }));
  await tun("className", "btn-prim", (p) => p.onClick());
  expect(t.buchen.mock.calls[0][1].lohnabzug).toEqual({ maId: "ma-8", name: "Ada Erfunden" });
});
it("une ligne d'avant reste lisible telle quelle, sans réponse", async () => {
  expect(await sicht(zeile("Bert B."))).toContain("Lohnabzug vorgeschlagen (Bert B.) — Entscheidung beim Lohn");
});
it.each([
  ["Lohnabzug angenommen (Kaution)", "Der Lohn übernimmt den vorgeschlagenen Abzug aus der Kaution.", /Lohnabzug vorgeschlagen \(Bert B\.\) — vom Lohn angenommen/],
  ["Lohnabzug abgelehnt (Kaution)", "Der Lohn hat den vorgeschlagenen Abzug aus der Kaution abgelehnt: Kein Beleg.", /— vom Lohn abgelehnt: Kein Beleg/],
])("%s : lu sur la ligne", async (titel, txt, soll) => {
  t.liste.mockResolvedValue([{ id: "uk-kaution-entscheid:b1", titel, text: txt }, { id: "uk-kaution-entscheid:b9", titel: "Lohnabzug abgelehnt (Kaution)", text: "" }]);
  const s = await sicht(zeile("Bert B.")); expect(s).toMatch(soll); expect(s).not.toContain("Entscheidung beim Lohn");
});
it("réponse illisible : dit ; sans proposition : aucune lecture", async () => {
  t.liste.mockRejectedValue(new Error("Netz"));
  expect(await sicht(zeile("Bert B."))).toContain("Antwort des Lohns nicht gelesen");
  t.liste.mockClear(); await sicht({ id: "w", kautionBuchungen: [] }); expect(t.liste).not.toHaveBeenCalled();
});
