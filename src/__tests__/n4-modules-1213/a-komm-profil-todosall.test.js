// N4 (13.12) · app-A BAS — KommRubriken.jsx:281 : la ligne « Aufgaben zuweisen » de la carte Profil suit la
// matrice EN DIRECT (ansichtenVon, comme le menu), plus la liste du code DISPO_ALLOW.
import { describe, it, expect, vi } from "vitest";
vi.mock("react", async (orig) => {
  const r = await orig();
  return { ...r, useState: (i) => [typeof i === "function" ? i() : i, () => {}], useEffect: () => {}, useLayoutEffect: () => {},
    useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }) };
});
// La matrice vivante : `todosall` FERMÉ au Teamleiter, OUVERT à la Verwaltung (contraire de la liste du code).
vi.mock("../../lib/rechteSpeicher.js", async (orig) => ({ ...(await orig()),
  ansichtOffen: (v, d) => (v === "todosall" && d === "teamleiter" ? false : v === "todosall" && d === "verwaltung" ? true : null) }));
const gesehen = [];
vi.mock("../../modules/dispoteam/komm/kommRubriken.js", async (orig) => { const m = await orig();
  return { ...m, profilRechteSatz: (g, l) => { gesehen.push(g); return m.profilRechteSatz(g, l); } }; });
vi.mock("../../supabase.js", () => ({ supabase: { rpc: vi.fn(async () => ({ data: null, error: null })) } }));
const { ProfilPanel } = await import("../../modules/dispoteam/komm/KommRubriken.jsx");
const { DISPO_ALLOW, ansichtenVon } = await import("../../lib/roles.js");

describe("carte Profil · « Aufgaben zuweisen » = le menu", () => {
  it("la matrice ferme todosall au Teamleiter et l'ouvre à la Verwaltung : la carte dit comme le menu", () => {
    expect(DISPO_ALLOW.teamleiter).toContain("todosall");           // la liste du code dit le contraire…
    expect(ansichtenVon("teamleiter")).not.toContain("todosall");   // …du menu
    ProfilPanel({ name: "Ich", drole: "chefin", onKonto: () => {}, ich: null, dispoProfiles: {}, setDispoProfiles: null, toast: null, nurLesen: true });
    const zeile = gesehen.at(-1).find(([g]) => g === "Aufgaben zuweisen");
    expect(zeile[1]).not.toContain("teamleiter");
    expect(zeile[1]).toContain("verwaltung");
    expect(zeile[1]).toEqual(expect.arrayContaining(["master"].filter((d) => ansichtenVon(d).includes("todosall"))));
  });
});
