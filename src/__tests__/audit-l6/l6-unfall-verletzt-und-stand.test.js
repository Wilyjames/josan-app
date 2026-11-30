// ============================================================
//  AUDIT L6 (30.11.2026) — le client : C35 (un Unfall de véhicule renvoie le blessé au Verbandbuch,
//  sous fuhrpark:unfall_verletzt_hinweis_1130) et C26 (l'état d'une déclaration, unfallStand).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { unfallVerletztHinweis, unfallVerletztHinweisAn, UNFALL_VERLETZT_SCHALTER, UNFALL_VERLETZT_TEXTE } from "../../modules/fuhrpark/schadenMelden.js";
import { unfallStand, BEARBEITUNG_SCHALTER } from "../../modules/arbeitsunfall/logic.js";

afterEach(() => { _readFromFuerBank({}); });

describe("L6 · C35 — Unfall de véhicule avec blessé → Verbandbuch", () => {
  it("AUS (absente, autre valeur) : aucun renvoi — l'écran d'hier", () => {
    for (const k of [null, {}, { [UNFALL_VERLETZT_SCHALTER]: "aus" }, { [UNFALL_VERLETZT_SCHALTER]: true }, { [UNFALL_VERLETZT_SCHALTER]: "AN" }]) {
      _readFromFuerBank(k);
      expect(unfallVerletztHinweisAn(), JSON.stringify(k)).toBe(false);
      expect(unfallVerletztHinweis("unfall", { arbeitsunfallAn: true })).toBeNull();
    }
  });
  it("AN : seulement pour « Unfall » ; le formulaire Arbeitsunfall nommé quand il existe, sinon l'appel", () => {
    _readFromFuerBank({ [UNFALL_VERLETZT_SCHALTER]: "an" });
    expect(unfallVerletztHinweis("panne", { arbeitsunfallAn: true })).toBeNull();
    expect(unfallVerletztHinweis("schaden", { arbeitsunfallAn: true })).toBeNull();
    expect(unfallVerletztHinweis("unfall", { arbeitsunfallAn: true })).toBe(UNFALL_VERLETZT_TEXTE.mitFormular);
    expect(unfallVerletztHinweis("unfall", { arbeitsunfallAn: false })).toBe(UNFALL_VERLETZT_TEXTE.ohneFormular);
    expect(UNFALL_VERLETZT_TEXTE.mitFormular).toMatch(/Arbeitsunfall \/ Verletzung/);
  });
  it("le formulaire du MA montre le renvoi et la confirmation le répète (câblage)", () => {
    const s = fs.readFileSync("src/modules/fuhrpark/components/SchadenMelden.jsx", "utf8");
    expect(s).toMatch(/verletztHinweis && <p className="mx-hint2" role="note" data-anker="fuhrpark-unfall-verletzt">/);
    expect(s).toMatch(/\(verletztHinweis \? " · " \+ tt\(verletztHinweis\) : ""\)/);
  });
});

describe("L6 · C26 — l'état d'une déclaration du Verbandbuch", () => {
  it("une déclaration d'hier (colonnes nulles) est « offen » ; arbeitsunfähig → BG à prüfen", () => {
    expect(unfallStand({})).toEqual({ key: "offen", text: "Offen" });
    expect(unfallStand({ arbeitsunfaehig: true })).toEqual({ key: "bg_offen", text: "Offen · BG-Unfallanzeige prüfen (arbeitsunfähig)" });
  });
  it("bearbeitet ; BG erstattet (date allemande) ; nicht nötig", () => {
    expect(unfallStand({ bearbeitet_am: "2026-11-30T08:00:00Z", arbeitsunfaehig: true }).key).toBe("bg_offen");
    expect(unfallStand({ bearbeitet_am: "2026-11-30T08:00:00Z", arbeitsunfaehig: true, bg_anzeige: "erstattet", bg_anzeige_am: "2026-11-30" }))
      .toEqual({ key: "erledigt", text: "BG-Unfallanzeige am 30.11.2026" });
    expect(unfallStand({ bearbeitet_am: "2026-11-30T08:00:00Z", arbeitsunfaehig: true, bg_anzeige: "nicht_noetig" }))
      .toEqual({ key: "erledigt", text: "Bearbeitet · keine BG-Unfallanzeige nötig" });
  });
  it("l'écran ne montre la colonne et les gestes que sous arbeitsunfall:bearbeitung_1130 (câblage)", () => {
    expect(BEARBEITUNG_SCHALTER).toBe("arbeitsunfall:bearbeitung_1130");
    const s = fs.readFileSync("src/modules/arbeitsunfall/components/Verbandbuch.jsx", "utf8");
    expect(s).toMatch(/\{bearbeitungAn && <th>/);
    expect(s).toMatch(/\{bearbeitungAn && <StandZelle /);
  });
});
