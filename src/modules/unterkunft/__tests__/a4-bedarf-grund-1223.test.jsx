// A4 · 23.12.2026 — ressourcen:info_1223 : la raison à l'écran, une fois par Baustelle si elle est commune, sinon sous chaque personne ; clé AUS : rien.
import { it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const H = vi.hoisted(() => ({ an: true, liste: [] }));
vi.mock("../../zwillingRegler/verhalten/ressourcenInfo1223.js", async (o) => ({ ...(await o()), infoAn: () => H.an }));
vi.mock("../ukBedarf.js", async (o) => ({ ...(await o()), neueAnfragen: () => H.liste }));
const { NeueAnfragen } = await import("../components/UnterkunftBedarf.jsx");
const p = (id, fehlt) => ({ id, name: id, baustelle: "Nord", kw: "2026-52", kwLabel: "KW 52 · x", von: "2026-12-24", bis: "2026-12-24", tageText: "Do", zeiten: [], status: "pruefen", fehlt });
const n = () => (renderToStaticMarkup(<NeueAnfragen />).match(/unterkunft\.anfrage-grund/g) || []).length;
beforeEach(() => { H.an = true; });
it("commune : une fois ; différente : sous chaque personne, hors de la ligne ; AUS : rien", () => {
  H.liste = [p("A", ["Startadresse"]), p("B", ["Startadresse"])]; expect(n()).toBe(1);
  H.liste = [p("A", ["Startadresse"]), p("B", ["Baustellen-Adresse"])]; expect(n()).toBe(2);
  expect(renderToStaticMarkup(<NeueAnfragen />)).toMatch(/<\/div><div class="ukb-unter" data-anker="unterkunft\.anfrage-grund">Ob ein Bett/);
  H.an = false; expect(n()).toBe(0);
});
