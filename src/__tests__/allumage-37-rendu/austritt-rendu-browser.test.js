// ============================================================
//  M1.allumage (13.11.2026, ordre M4 …qnjw) — BANC DE RENDU de verlauf:austritt_satz_maske = "an" (migration 432360).
//  v2 (nav37b …xxl3) : en prod read_from.verlauf = "kv" ; l'écran ne passe pas par verlauf_seite. La clé ferme une fuite du
//  SERVEUR : le banc l'appelle DIRECTEMENT (sonde depuis la page, jeton de la session du profil) — RPC verlauf_seite et
//  lecture d'event_log — sur une sortie INVENTÉE (Stundenlohn 17.5). Les deux mondes : verlauf:lohnsatz_maske = "an".
//  Jugé, à 390 px : teamleiter, qm : Stundenlohn servi sous AUS (témoin), plus servi sous EIN (RPC : la ligne reste) ;
//  lohn, master : servi sous AUS et sous EIN ; écrans (Verlauf ; Lage pour lohn) ouverts, propres, texte identique, 0 sortie.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { laufen, finde, gemeinsam, schluessel } from "./rendu-serveur-hilfe.js";

let aus, ein;
beforeAll(() => { ({ aus, ein } = laufen("austritt")); }, 3600000);
const s = (r, d) => finde(r, "austritt-" + d).sonde || {};

describe("austritt_satz_maske : le monde porte la clé seule (et le masque écran des deux côtés)", () => {
  it("EIN : an ; AUS : absente ; lohnsatz_maske = an des deux côtés", () => {
    schluessel(aus, ein, "verlauf:austritt_satz_maske", "an");
    expect(aus.readFrom["verlauf:lohnsatz_maske"]).toBe("an");
    expect(ein.readFrom["verlauf:lohnsatz_maske"]).toBe("an");
  });
});

describe("austritt_satz_maske : écrans à 390 px, rien de neuf sous EIN", () => {
  for (const d of ["teamleiter", "qm", "lohn", "master"]) {
    it(`austritt-${d} : ouvert, propre, 0 appel REST en erreur neuf, 0 sortie, texte identique AUS / EIN`, () => {
      const { e, a } = gemeinsam(aus, ein, "austritt-" + d);
      expect(e.text, `texte de l'écran (${d})`).toBe(a.text);
    });
  }
});

describe("austritt_satz_maske : ce que le SERVEUR envoie (appel direct, session du profil)", () => {
  for (const d of ["teamleiter", "qm"]) {
    it(`${d} : RPC verlauf_seite — Stundenlohn servi sous AUS (témoin), plus sous EIN ; la ligne reste`, () => {
      expect(s(aus, d).fehler, "sonde AUS").toBeUndefined();
      expect(s(aus, d).rpcStatus).toBe(200);
      expect(s(aus, d).rpcLohn, "AUS : témoin de la fuite").toBe(true);
      expect(s(ein, d).rpcStatus).toBe(200);
      expect(s(ein, d).rpcZeile, "EIN : la ligne de sortie reste").toBe(true);
      expect(s(ein, d).rpcLohn, "EIN : plus de Stundenlohn").toBe(false);
    });
    it(`${d} : lecture directe d'event_log — plus de Stundenlohn sous EIN`, () => {
      expect(s(ein, d).direktLohn, "EIN : event_log direct").toBe(false);
    });
  }
  for (const d of ["lohn", "master"]) {
    it(`${d} : Stundenlohn servi sous AUS et sous EIN (inchangé)`, () => {
      expect(s(aus, d).rpcLohn, "AUS").toBe(true);
      expect(s(ein, d).rpcLohn, "EIN").toBe(true);
    });
  }
  it("relevé (non jugé) : sondes par profil", () => {
    console.log("AUSTRITT-SONDE", JSON.stringify(Object.fromEntries(["teamleiter", "qm", "lohn", "master"].map((d) => [d, { aus: s(aus, d), ein: s(ein, d) }]))));
    expect(true).toBe(true);
  });
});
