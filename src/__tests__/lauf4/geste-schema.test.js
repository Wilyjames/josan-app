// ============================================================
//  LAUF 4 · LE GESTE ÉCRIT UNE SEULE FOIS (Wortlaut 539 et 540).
//  Le Drehbuch structuré du LAUF 4 (docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/)
//  doit rester lisible par les deux joueurs, le banc et l'écran : chaque
//  fichier de jour respecte le schéma, chaque id est unique, chaque `nach`
//  renvoie à un geste antérieur. Ce banc garde aussi le schéma lui-même :
//  un refus attendu sans motif, une lecture sans lecteur, un profil inconnu
//  sont refusés.
// ============================================================
import { describe, it, expect } from "vitest";
import { liesDrehbuch, pruefeGeste, FENSTER, WINTERTAGE, imFenster, QUELLEN } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const GUT = {
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M01",
  tag: "2026-11-26",
  uhr: "2026-11-26T12:30",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01" },
  quelle: "v3",
  tor: "bestaetigungRepository.antwort",
  erwartet: { ergebnis: "ok" },
  deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"],
  text: "M01 confirme sa Schicht",
};

describe("LAUF 4 · schéma du geste", () => {
  it("① la fenêtre est de trois semaines, du 26.11 au 16.12.2026 (clause 542)", () => {
    expect(FENSTER).toEqual({ von: "2026-11-26", bis: "2026-12-16", j0: "2026-11-25" });
    expect(QUELLEN).toContain("kontrolle");
  });

  it("①bis les jours d'hiver ciblés s'ajoutent aux 21 jours, et eux seuls (décision du 11.10.2026)", () => {
    expect(WINTERTAGE).toEqual(["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-04", "2027-01-06", "2027-01-07"]);
    for (const t of WINTERTAGE) {
      expect(imFenster(t)).toBe(true);
      expect(pruefeGeste({ ...GUT, tag: t, id: `${t}|lohn|x`, uhr: `${t}T09:00` })).toEqual([]);
    }
    expect(imFenster("2026-12-20")).toBe(false);
    expect(pruefeGeste({ ...GUT, tag: "2026-12-20", id: "2026-12-20|x", uhr: "2026-12-20T08:00" }).join()).toMatch(/jours d'hiver/);
  });

  it("② un geste complet passe ; chaque manque est nommé", () => {
    expect(pruefeGeste(GUT)).toEqual([]);
    expect(pruefeGeste({ ...GUT, erwartet: { ergebnis: "refus" } }).join()).toMatch(/motif/);
    expect(pruefeGeste({ ...GUT, tor: null }).join()).toMatch(/lecteur/);
    expect(pruefeGeste({ ...GUT, akteur: { profil: "chef", konto: "x" } }).join()).toMatch(/profil inconnu/);
    expect(pruefeGeste({ ...GUT, tag: "2026-12-17", id: "2026-12-17|x", uhr: "2026-12-17T08:00" }).join()).toMatch(/fenêtre/);
    expect(pruefeGeste({ ...GUT, kontrollen: ["TRIPLE CLICK"] }).join()).toMatch(/contrôle inconnu/);
    expect(pruefeGeste({ ...GUT, banc: { spielbar: false } }).join()).toMatch(/motif/);
    // Relevé de K11 : une face écrite à plat, ou un booléen écrit en chaîne,
    // laissait jouer le geste des deux côtés (Wortlaut 540, Wortlaut 541).
    expect(pruefeGeste({ ...GUT, ecran: false }).join()).toMatch(/ecran est un objet/);
    expect(pruefeGeste({ ...GUT, banc: { spielbar: "false", motif: "x" } }).join()).toMatch(/banc\.spielbar est un booléen/);
    expect(pruefeGeste({ ...GUT, ecran: [] }).join()).toMatch(/ecran est un objet/);
    expect(pruefeGeste({ ...GUT, banc: { spielbar: true } })).toEqual([]);
    // Second relevé de K11 : un objet à la place d'une liste levait une
    // TypeError au lieu d'une faute nommée.
    expect(pruefeGeste({ ...GUT, kontrollen: {} }).join()).toMatch(/kontrollen est une liste/);
    expect(pruefeGeste({ ...GUT, lesen: { profil: "x" } }).join()).toMatch(/lesen est une liste/);
    expect(pruefeGeste({ ...GUT, nach: {} }).join()).toMatch(/nach est une liste/);
  });

  it("③ le Drehbuch posé est conforme au schéma", () => {
    const { gesten, fehler } = liesDrehbuch();
    expect(fehler).toEqual([]);
    expect(gesten.length).toBeGreaterThan(0);
  });
});
