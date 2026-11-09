// ============================================================
//  08.11.2026 · MA-DESIGN (A 10:06Z, inventaire MA 11ff5159df) — « Neu in Team » MONTE dans l'app réelle.
//  MaHeuteTor passait toutes les sources à MaHeute sauf `neuInTeam` : la carte de dk-heute.png ne montait jamais.
//  ① par MaHeuteTor : MaHeute reçoit neuInTeam, lu des sources de l'hôte (heuteQuellen : msgs de la Dispo, fils de
//     Baustelle, fils d'Abteilung), le plus récent d'abord, et le compte « ungelesen » ; « Team öffnen » mène à l'onglet Team ;
//  ② sans sources (heuteQuellen absent) : null, aucune carte inventée.
//  Mutant tué : MaHeuteTor qui rend <MaHeute …/> sans neuInTeam (la porte d'avant).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const gesehen = {};
vi.mock("../MaHeute.jsx", () => ({ default: (p) => { gesehen.props = p; return null; } }));
vi.mock("../../chat/hooks.js", () => ({
  useMaBaustellen: () => [],
  useSchichtUnread: () => ({}),
  useMeineAbteilungsFaeden: () => [{ konvId: "abt-el", letzteTs: "2026-11-09T06:31:00", vomBuero: true, letzterVon: "MA-2",
    abteilung: { label: "Einsatzleitung" }, letzterText: "Sperrpause ab 07:20 bestätigt.", ungelesen: 1 }],
}));
const { default: MaHeuteTor } = await import("../MaHeuteTor.jsx");

const rend = (q) => {
  const Lage = () => null;
  const lageEl = <div><Lage heuteQuellen={q} name="MA-13" lnFehlt={[]} onPlan={() => {}} /></div>;
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  gesehen.props = null;
  renderToStaticMarkup(<QueryClientProvider client={qc}><MaHeuteTor lageEl={lageEl} sakraEl={null} alt={false} /></QueryClientProvider>);
  return gesehen.props;
};

describe("Heute · « Neu in Team » passe par MaHeuteTor", () => {
  it("① MaHeute reçoit neuInTeam, lu des sources de l'hôte", () => {
    // A 08.11 : depuis FIX-HEUTE ee8e23c454, un message daté après maintenant ne monte plus ; l'horloge est donc
    // fixée après le fil d'Abteilung (09.11 06:31), sinon le banc dépend du jour où il tourne.
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T08:00:00"));
    try { einsPruefen(); } finally { vi.useRealTimers(); }
  });
  const einsPruefen = () => {
    const tab = vi.fn();
    const q = { data: { weeks: [] }, me: { id: "ma-13", name: "MA-13" }, teamUngelesen: 2, onTab: tab,
      msgs: [{ id: "m1", maId: "ma-13", from: "dispo", text: "Bitte bis morgen 12:00 deine Verfügbarkeit für KW 48 angeben.", ts: "2026-11-08T15:00:00" },
        { id: "m2", maId: "ma-99", from: "dispo", text: "pas pour moi", ts: "2026-11-09T07:00:00" }] };
    const p = rend(q);
    expect(p.neuInTeam).toBeTruthy();
    expect(p.neuInTeam.eintraege.map((e) => e.art)).toEqual(["abteilung", "dispo"]);
    expect(p.neuInTeam.eintraege[0].wo).toBe("Einsatzleitung");
    expect(p.neuInTeam.ungelesen).toBeGreaterThanOrEqual(2);
    p.neuInTeam.onTeam(); expect(tab).toHaveBeenCalledWith("chat");
  };
  it("② sans sources : null", () => {
    expect(rend(null).neuInTeam).toBeNull();
  });
});
