// ============================================================
//  T29 · 12.11.2026 — « RÜCKGÄNGIG » APRÈS SUPPRESSION OU ARCHIVAGE.
//  ROUGE sur la prod @bcf6e6d236 : `src/modules/rueckgaengig/` n'y existe pas
//  (App.jsx:1197-1199 ne sait porter que du texte ; le seul « Rückgängig » de
//  l'app est celui de la duplication, App.jsx:12011-12013).
//  Ici : l'offre vit 8 s, l'annulation passe par la MÊME porte, et elle REFUSE
//  de défaire ce qui a bougé entre-temps.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = {};
vi.mock("../../../data/backendFlag.js", () => ({ schalterAn: (k) => KARTE[k] === "an" }));

import { angebotBauen, angebotLebt, angebotAnnehmen, toastRueckgaengigAn, RUECKGAENGIG_MS, TOAST_RUECKGAENGIG_SCHALTER, GEAENDERT_TEXT, ABGELAUFEN_TEXT } from "../angebot.js";

beforeEach(() => { for (const k of Object.keys(KARTE)) delete KARTE[k]; });

describe("T29 · l'offre d'annulation", () => {
  it("① l'interrupteur est AUS par défaut, et c'est le SEUL lecteur", () => {
    expect(TOAST_RUECKGAENGIG_SCHALTER).toBe("ui:toast_rueckgaengig");
    expect(toastRueckgaengigAn()).toBe(false);
    KARTE[TOAST_RUECKGAENGIG_SCHALTER] = "ein";          // une autre valeur que « an » n'allume rien
    expect(toastRueckgaengigAn()).toBe(false);
    KARTE[TOAST_RUECKGAENGIG_SCHALTER] = "an";
    expect(toastRueckgaengigAn()).toBe(true);
    expect(toastRueckgaengigAn({ an: false })).toBe(false);   // un banc force la valeur
  });

  it("② 8 secondes, pas plus — et sans porte de retour, pas d'offre", () => {
    expect(RUECKGAENGIG_MS).toBe(8000);
    const t0 = 1_000_000;
    const a = angebotBauen({ was: "geloescht", text: "🗑 gelöscht", stand: "x", standJetzt: () => "x", zurueck: () => {}, jetzt: t0 });
    expect(a.bis - t0).toBe(8000);
    expect(angebotLebt(a, t0 + 7999)).toBe(true);
    expect(angebotLebt(a, t0 + 8000)).toBe(false);
    expect(angebotBauen({ was: "geloescht", zurueck: null, jetzt: t0 })).toBe(null);
  });

  it("③ défaire passe par la porte donnée — une fois, avec rien d'autre", async () => {
    const durch = [];
    const a = angebotBauen({ was: "archiviert", stand: "archiviert", standJetzt: () => "archiviert", zurueck: async () => { durch.push("tuer"); }, jetzt: 0 });
    const r = await angebotAnnehmen({ angebot: a, jetzt: 10 });
    expect(r).toEqual({ status: "zurueck", was: "archiviert" });
    expect(durch).toEqual(["tuer"]);
  });

  it("④ ce qui a bougé entre-temps ne se défait PAS (garde de dupRueckgaengig)", async () => {
    const durch = [];
    const a = angebotBauen({ was: "archiviert", stand: "archiviert", standJetzt: () => "frei", zurueck: () => durch.push("tuer"), jetzt: 0 });
    expect(await angebotAnnehmen({ angebot: a, jetzt: 10 })).toEqual({ status: "geaendert", text: GEAENDERT_TEXT });
    expect(durch).toEqual([]);
    // une relecture qui jette compte comme « a bougé » : on ne défait jamais à l'aveugle
    const b = angebotBauen({ was: "archiviert", stand: "archiviert", standJetzt: () => { throw new Error("weg"); }, zurueck: () => durch.push("tuer"), jetzt: 0 });
    expect((await angebotAnnehmen({ angebot: b, jetzt: 10 })).status).toBe("geaendert");
    expect(durch).toEqual([]);
  });

  it("⑤ passé 8 s, plus rien ne part ; et sans offre, rien non plus", async () => {
    const durch = [];
    const a = angebotBauen({ was: "geloescht", stand: "x", standJetzt: () => "x", zurueck: () => durch.push("tuer"), jetzt: 0 });
    expect(await angebotAnnehmen({ angebot: a, jetzt: 8000 })).toEqual({ status: "abgelaufen", text: ABGELAUFEN_TEXT });
    expect(durch).toEqual([]);
    expect(await angebotAnnehmen({})).toEqual({ status: "leer" });
  });

  it("⑥ une porte qui refuse ne jette pas : l'écran reçoit le motif", async () => {
    const a = angebotBauen({ was: "geloescht", stand: "x", standJetzt: () => "x", zurueck: () => { throw new Error("Nicht gespeichert."); }, jetzt: 0 });
    expect(await angebotAnnehmen({ angebot: a, jetzt: 10 })).toEqual({ status: "fehler", text: "Nicht gespeichert." });
  });
});
