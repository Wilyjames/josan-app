// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (R1, signalé par l'audit maHeute X2) — Heute cherchait la Fahrgemeinschaft du héros à la
//  date d'AUJOURD'HUI. Une Schicht de nuit commencée hier (22:00–06:00, `vortag`, audit maHeute H1) et encore en cours à
//  02:00 a sa FG datée d'HIER : elle n'était pas trouvée (ou c'était celle d'une autre Schicht du jour qui s'affichait).
//  Règle : la FG du jour de la Schicht (s0.dd), repli sur aujourd'hui sans dd. Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaHeute from "../../modules/ma-design/MaHeute.jsx";
import { heuteSeed } from "../../modules/ma-design/vorschau/heuteSeed.js";

const BS = "BS-014 · Nordring · Gleis 3";
const fg = (id, datum, fahrer) => ({ id, datum, baustelle: BS, status: "Bestätigt", fahrer: { name: fahrer, maId: fahrer.toLowerCase() },
  mitfahrer: [{ name: "MA-13", maId: "ma13" }] });

const rend = (fgListe, { vortag = true, mitDd = true } = {}) => {
  const seed = heuteSeed("laeuft");
  const s = seed.props.vorgabe.heute[0];
  const nacht = { ...s, von: "22:00", bis: "06:00", vortag };
  if (mitDd) nacht.dd = new Date(2026, 10, 8, 12, 0); else delete nacht.dd;
  seed.props.vorgabe = { ...seed.props.vorgabe, heute: [nacht], fgText: "" };
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], fgListe);
  return renderToStaticMarkup(<QueryClientProvider client={qc}>
    <MaHeute {...seed.props} jetzt={new Date(2026, 10, 9, 2, 0)} /></QueryClientProvider>);
};

describe("revue 11.11 · Heute : la Fahrgemeinschaft d'une Schicht de nuit commencée hier", () => {
  it("à 02:00, la FG datée du jour de la Schicht (hier) est montrée", () => {
    expect(rend([fg("fg-gestern", "2026-11-08", "MA-14")])).toContain("Fahrgemeinschaft: MA-14 fährt");
  });
  it("la FG d'aujourd'hui (une autre Schicht) n'est pas prise pour celle de la nuit", () => {
    const h = rend([fg("fg-heute", "2026-11-09", "MA-17"), fg("fg-gestern", "2026-11-08", "MA-14")]);
    expect(h).toContain("Fahrgemeinschaft: MA-14 fährt");
    expect(h).not.toContain("MA-17 fährt");
  });
  it("Schicht sans dd (donnée ancienne) : repli sur aujourd'hui, sans lever", () => {
    expect(rend([fg("fg-heute", "2026-11-09", "MA-17")], { vortag: false, mitDd: false })).toContain("Fahrgemeinschaft: MA-17 fährt");
  });
});
