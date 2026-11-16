// ============================================================
//  11.11.2026 · AUDIT MOD-MA-DESIGN — deux Schichten le même jour sur la MÊME Baustelle (matin et après-midi, ou la
//  nuit d'hier encore en cours et celle de ce soir) : Heute cherchait la Schicht de la Mappe par « même id OU même
//  Baustelle » et prenait la PREMIÈRE de la liste — donc celle du matin pendant celle de l'après-midi. Le héros disait
//  alors l'A-Nr. de l'autre Schicht, « Alles zur Schicht » ses documents, et « Weitere Schichten » rangeait la Schicht
//  en cours parmi les autres. Règle : l'id d'abord ; la Baustelle seulement quand aucun id ne correspond.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaHeute from "../MaHeute.jsx";
import { heuteSeed } from "../vorschau/heuteSeed.js";
import { mappeSchichtVon } from "../mappeSchicht.js";

const BS = "BS-014 · Nordring · Gleis 3";
const eintrag = (id, anr) => ({ einsatz: { id, baustelle: BS, anr, kunde: "Kunde", funktion: "150 SA" } });

const rend = (schichten) => {
  const seed = heuteSeed("laeuft");
  seed.props.q.mappe = { schichten };
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
  return renderToStaticMarkup(<QueryClientProvider client={qc}><MaHeute {...seed.props} /></QueryClientProvider>);
};

describe("audit 11.11 · Heute : la Schicht de la Mappe est celle du héros", () => {
  it("la Schicht en cours (s5) vient APRÈS une autre de la même Baustelle (s4) : le héros dit SON A-Nr.", () => {
    const h = rend([eintrag("s4", "1111"), eintrag("s5", "2291")]);
    expect(h).toContain("A-2291");
    expect(h).not.toContain("A-1111");
  });
  it("« Weitere Schichten » range l'AUTRE Schicht (s4), jamais celle du héros", () => {
    const h = rend([eintrag("s4", "1111"), eintrag("s5", "2291")]);
    expect(h).toContain('data-anker="heute.weitere.schicht" data-schicht="s4"');
    expect(h).not.toContain('data-anker="heute.weitere.schicht" data-schicht="s5"');
  });
  it("sans id commun, la Baustelle sert encore de repli (comme avant)", () => {
    const a = eintrag("x1", "7"), b = eintrag("x2", "8");
    expect(mappeSchichtVon({ schichten: [a, b] }, { id: "s5", baustelle: BS })).toBe(a);
    expect(mappeSchichtVon({ schichten: [a, b] }, { id: "x2", baustelle: BS })).toBe(b);
  });
  it("sans Mappe, sans Schicht, entrées vides : null, sans lever", () => {
    expect(mappeSchichtVon(null, { id: "s5" })).toBe(null);
    expect(mappeSchichtVon({ schichten: [null, {}, eintrag("s5", "1")] }, null)).toBe(null);
    expect(mappeSchichtVon({ schichten: [null, {}] }, { id: "s5", baustelle: BS })).toBe(null);
  });
});
