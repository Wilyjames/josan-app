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
// v4 (nav37b …ph7d) : les deux mondes tournent à une minute d'écart et l'app écrit elle-même des lignes pendant la session
// (« Ausgangsdokument erzeugt », Wochenplan automatique). On compare donc l'ENSEMBLE des entrées, sans heures, ids générés
// ni compteurs. Une entrée du monde qui disparaît sous EIN reste rouge.
const eintraege = (t) => new Set(String(t || "").split(/\d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}/).slice(1)
  .map((x) => x.replace(/\b\d{1,2}:\d{2}\b/g, "HH:MM").replace(/#[0-9a-f]{6,}/g, "#ID").replace(/\bdok-[a-z0-9]+/g, "dok-ID")
    .replace(/\b(FREITAG|MONTAG|DIENSTAG|MITTWOCH|DONNERSTAG|SAMSTAG|SONNTAG) · .*$/, "").trim())
  // v5 (nav37b …ks2w, DÉCLARÉ à M4) : hors comparaison, les seules lignes que l'app ÉCRIT pendant la session
  // (« Ausgangsdokument erzeugt », auteur « Wochenplan (automatisch) ») : leur nombre dépend du moment de la mesure
  // (TL : 4 sous AUS, 2 sous EIN ; QM et master : égales). La clé ne touche que les lignes avec Stundenlohn, jugées par la sonde.
  .filter((x) => !/Wochenplan \(automatisch\)/.test(x)));

describe("austritt_satz_maske : le monde porte la clé seule (et le masque écran des deux côtés)", () => {
  it("EIN : an ; AUS : absente ; lohnsatz_maske = an des deux côtés", () => {
    schluessel(aus, ein, "verlauf:austritt_satz_maske", "an");
    expect(aus.readFrom["verlauf:lohnsatz_maske"]).toBe("an");
    expect(ein.readFrom["verlauf:lohnsatz_maske"]).toBe("an");
  });
});

describe("austritt_satz_maske : écrans à 390 px, rien de neuf sous EIN", () => {
  for (const d of ["teamleiter", "qm", "lohn", "master"]) {
    it(`austritt-${d} : ouvert, propre, 0 appel REST en erreur neuf, 0 sortie, mêmes entrées AUS / EIN`, () => {
      const { e, a } = gemeinsam(aus, ein, "austritt-" + d);
      expect([...eintraege(e.text)].sort(), `entrées de l'écran (${d})`).toEqual([...eintraege(a.text)].sort());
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
  it("master (Administrator) : Stundenlohn servi sous AUS et sous EIN (inchangé)", () => {
    expect(s(aus, "master").rpcLohn, "AUS").toBe(true);
    expect(s(ein, "master").rpcLohn, "EIN").toBe(true);
  });
  it("lohn : réponse du serveur inchangée AUS / EIN (v4 : lohn ne lit pas cette ligne de stammdaten, ni avant ni après)", () => {
    expect(s(ein, "lohn")).toEqual(s(aus, "lohn"));
  });
  for (const d of ["teamleiter", "qm", "master"]) {
    it(`${d} : la ligne de sortie s'affiche au Verlauf sous AUS ET sous EIN (verlauf=tables, comme la prod)`, () => {
      expect(/Rendu Austritt/.test(finde(aus, "austritt-" + d).text || ""), "AUS").toBe(true);
      expect(/Rendu Austritt/.test(finde(ein, "austritt-" + d).text || ""), "EIN").toBe(true);
    });
  }
  it("relevé (non jugé) : sondes par profil", () => {
    console.log("AUSTRITT-SONDE", JSON.stringify(Object.fromEntries(["teamleiter", "qm", "lohn", "master"].map((d) => [d, { aus: s(aus, d), ein: s(ein, d) }]))));
    expect(true).toBe(true);
  });
});
