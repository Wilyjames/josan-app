// ============================================================
//  11.11.2026 · audit maHeute (H1) — LA SCHICHT DE NUIT APRÈS MINUIT.
//  Mesuré avant : lundi 22:00–06:00, mardi 01:30 → heuteSchichten = [] (« Heute frei »
//  en plein service), ou bien le héros montrait déjà la nuit SUIVANTE « Heute im Einsatz ».
//  Après : la Schicht commencée hier reste tant qu'elle court (phase « läuft »), puis part.
// ============================================================
import { describe, it, expect } from "vitest";
import { alsBerlin } from "../../../lib/dates.js";   // alsBerlin : l'heure écrite ici est celle de Berlin (h125), quelle que soit l'horloge de la machine
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { heuteSchichten, heuteHauptSchicht, schichtPhase } from "../logic.js";
import { useHeuteAufgaben } from "../aufgabenQuellen.js";

function lauf(heute, jetzt) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, enabled: false } } });
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []); qc.setQueryData(["ln", "state"], {});
  let out = null;
  function Sonde() { out = useHeuteAufgaben({ basis: [], me: { id: "ma-1", name: "Erika Muster" }, name: "Erika Muster", heute, jetzt, nurLesen: true }); return null; }
  renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(Sonde)));
  return out.liste;
}

const zelle = (name, funktion, tage) => ({ perDay: [0, 1, 2, 3, 4, 5, 6].map((i) => (tage.includes(i) ? { gemeldet: name, funktion } : {})) });
const woche = (tag, monday, uhr, tage) => ({ tag, monday, blocks: [{
  titles: [0, 1, 2, 3, 4, 5, 6].map((i) => (tage.includes(i) ? "BS-021" : "")), days: [0, 1, 2, 3, 4, 5, 6].map((i) => (tage.includes(i) ? { uhrzeit: uhr } : {})),
  pers: [zelle("Erika Muster", "150", tage), zelle("Max Probe", "100", tage)] }] });
const welt = (...weeks) => ({ stammdaten: { mitarbeiter: [] }, weeks });

describe("H1 · une Schicht de nuit ne disparaît pas à minuit", () => {
  const D = welt(woche("KW46", "2026-11-09", "22:00-06:00", [0]));   // lundi 09.11, 22:00 → mardi 06:00
  it("mardi 01:30 : la Schicht de lundi soir est là, « läuft », avec sa clé de check-in d'origine", () => {
    const J = alsBerlin(new Date("2026-11-10T01:30:00"));
    const L = heuteSchichten(D, "Erika Muster", "ma-1", J);
    expect(L.map((s) => [s.baustelle, s.von, s.bis, s.vortag, s.ref])).toEqual([["BS-021", "22:00", "06:00", true, "KW46:0:0:ma-1"]]);
    expect(schichtPhase(L[0], J)).toMatchObject({ phase: "laeuft", prozent: 44, minuten: 270 });
    expect(heuteHauptSchicht(L, J).vortag).toBe(true);
  });
  it("lundi 23:00 : la même Schicht, sans marque, et le même calcul", () => {
    const J = alsBerlin(new Date("2026-11-09T23:00:00"));
    const L = heuteSchichten(D, "Erika Muster", "ma-1", J);
    expect(L).toHaveLength(1); expect(L[0].vortag).toBeUndefined();
    expect(schichtPhase(L[0], J)).toMatchObject({ phase: "laeuft", prozent: 13 });
  });
  it("mardi 06:00 : elle est finie, elle part (pas de Schicht mardi → liste vide)", () => {
    // Horloge de l'APPAREIL ici, exprès : heuteSchichten (logic.js, `jm`) juge encore la fin avec elle, schichtPhase avec Berlin (signalé le 24.12., Z5).
    expect(heuteSchichten(D, "Erika Muster", "ma-1", new Date("2026-11-10T05:59:00"))).toHaveLength(1);
    expect(heuteSchichten(D, "Erika Muster", "ma-1", new Date("2026-11-10T06:00:00"))).toEqual([]);
  });
  it("deux nuits de suite, mardi 03:00 : le héros montre celle qui LÄUFT (lundi soir), pas celle de ce soir", () => {
    const D2 = welt(woche("KW46", "2026-11-09", "22:00-06:00", [0, 1]));
    const J = alsBerlin(new Date("2026-11-10T03:00:00"));
    const L = heuteSchichten(D2, "Erika Muster", "ma-1", J);
    expect(L.map((s) => [s.tag, !!s.vortag])).toEqual([[0, true], [1, false]]);
    const s0 = heuteHauptSchicht(L, J);
    expect(s0.tag).toBe(0); expect(schichtPhase(s0, J).phase).toBe("laeuft");
    expect(schichtPhase(L[1], J).phase).toBe("vor");
  });
  it("dimanche soir → lundi 02:00 : la Schicht est dans la semaine d'AVANT, elle est trouvée quand même", () => {
    const D3 = welt(woche("KW45", "2026-11-02", "20:00-04:00", [6]), woche("KW46", "2026-11-09", "07:00-16:00", [0]));
    const J = alsBerlin(new Date("2026-11-09T02:00:00"));
    const L = heuteSchichten(D3, "Erika Muster", "ma-1", J);
    expect(L.map((s) => [s.weekTag, s.von, !!s.vortag])).toEqual([["KW45", "20:00", true], ["KW46", "07:00", false]]);
    expect(heuteHauptSchicht(L, J).weekTag).toBe("KW45");
  });
  it("une Schicht de JOUR d'hier ne revient jamais ; une heure illisible non plus (rien n'est deviné)", () => {
    const Tag = welt(woche("KW46", "2026-11-09", "07:00-16:00", [0]));
    expect(heuteSchichten(Tag, "Erika Muster", "ma-1", alsBerlin(new Date("2026-11-10T01:30:00")))).toEqual([]);
    const Offen = welt(woche("KW46", "2026-11-09", "nachts", [0]));
    expect(heuteSchichten(Offen, "Erika Muster", "ma-1", alsBerlin(new Date("2026-11-09T23:00:00")))).toHaveLength(1);
    expect(heuteSchichten(Offen, "Erika Muster", "ma-1", alsBerlin(new Date("2026-11-10T01:30:00")))).toEqual([]);
  });
  it("une Schicht stornierte d'hier ne revient pas ; un autre nom non plus", () => {
    const S = welt(woche("KW46", "2026-11-09", "22:00-06:00", [0]));
    S.weeks[0].blocks[0].days[0].status = "Storniert";
    expect(heuteSchichten(S, "Erika Muster", "ma-1", alsBerlin(new Date("2026-11-09T23:00:00")))).toEqual([]);
    expect(heuteSchichten(S, "Erika Muster", "ma-1", alsBerlin(new Date("2026-11-10T01:30:00")))).toEqual([]);
    expect(heuteSchichten(D, "Niemand Da", "ma-9", alsBerlin(new Date("2026-11-10T01:30:00")))).toEqual([]);
  });
  it("la liste à faire : la PSA d'une Schicht commencée hier n'est plus « vor Beginn » (elle court déjà)", () => {
    const J = alsBerlin(new Date("2026-11-10T01:30:00"));
    const L = heuteSchichten(D, "Erika Muster", "ma-1", J);
    const zeile = (heute) => lauf(heute, J).find((z) => z.id.startsWith("psa-"));
    expect(zeile(L)).toMatchObject({ g: 1, due: "offen" });                                   // avant : g 0 · « vor Beginn » à 01:30
    expect(zeile([{ ...L[0], vortag: undefined }])).toMatchObject({ g: 0, due: "vor " + L[0].von });  // celle de CE soir : l'heure (INFO-STANDARD, 23.12)
  });
});
