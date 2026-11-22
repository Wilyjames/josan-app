// ============================================================
//  SMART-FIN-1121 · LOT 4 — « Zeig mir die offenen Anträge » OUVRE LE PLAN.
//
//  VU AU NAVIGATEUR (local, ?demo=dispo, Administrator, 21.11.2026) : la phrase
//  donne l'ordre « Öffnen und zeigen — Den Schirm öffnen, der das zeigt » ;
//  après « Ja, ausführen », c'est le Wochenplan qui s'ouvre. Le plan ne montre
//  aucun Antrag.
//
//  CAUSE. La grammaire ne connaît pas l'objet « Antrag » ; `zielVon`
//  (auftragKatalog.js) retombe sur « plan », l'écran d'arrivée du métier.
//
//  CE QUE LE BANC TIENT. Sous la clé `josan:ziel_antrag_1121` allumée (« an »),
//  une phrase « zeig » SANS objet lu qui porte le MOT ENTIER Antrag / Anträge
//  ouvre la vue « antr » (l'écran des Anträge). Un objet lu garde son écran
//  (« Urlaub » → abwesenheiten) ; « Beantrage … » n'est pas le mot « Antrag ».
//  Clé éteinte : la cible d'hier (témoin des cartes).
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { auftragAusSatz } from "../auftragAusSatz.js";
import { TUER, TUEREN_VORHANDEN, ZIEL_ANTRAG_SCHALTER, zielAntragAn } from "../auftragKatalog.js";

const CLE = "josan:ziel_antrag_1121";
const HOST = Object.freeze(Object.fromEntries(TUEREN_VORHANDEN.map((t) => [t, () => null])));
const ziel = (satz) => {
  const b = auftragAusSatz(satz, { tueren: HOST });
  if (!b || !b.auftrag) return null;
  const s = b.auftrag.schritte.find((x) => x.porte === TUER.GEH_ZU);
  return s ? { id: b.auftrag.id, view: s.args.view, ziel: s.args.ziel } : { id: b.auftrag.id };
};

const ANTRAG_SAETZE = [
  "Zeig mir die offenen Anträge",
  "Zeige die Anträge",
  "Zeig mir den Antrag",
  "Zeig mir alle offenen Anträgen",
];
/** phrases dont la cible ne doit PAS bouger, dans aucun des deux états */
const UNBERUEHRT = [
  "Zeig mir den Urlaub",
  "Zeig mir die Tankbelege",
  "Zeig mir den Wochenplan",
  "Zeig mir die Leistungsnachweise",
  "Zeig mir die Abweichungen",
  "Zeig mir das Fahrzeug",
];

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("SMART-FIN-1121 · lot 4 — la clé", () => {
  it("son nom ; lue « an » seulement, dans un try/catch (témoin des cartes)", () => {
    expect(ZIEL_ANTRAG_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(zielAntragAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an" }); expect(zielAntragAn()).toBe(true);
  });
});

describe("SMART-FIN-1121 · lot 4 — clé éteinte : la cible d'hier", () => {
  for (const satz of ANTRAG_SAETZE) it(`« ${satz} » ouvre encore le plan`, () => {
    expect(ziel(satz)).toEqual({ id: "oeffnen", view: "plan", ziel: "plan" });
  });
});

describe("SMART-FIN-1121 · lot 4 — clé allumée : les Anträge ouvrent leur écran", () => {
  for (const satz of ANTRAG_SAETZE) it(`« ${satz} » → vue « antr »`, () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(ziel(satz)).toEqual({ id: "oeffnen", view: "antr", ziel: "antr" });
  });
  it("un objet lu garde son écran ; aucune autre phrase ne bouge", () => {
    for (const satz of UNBERUEHRT) {
      _readFromFuerBank(null); const aus = ziel(satz);
      _readFromFuerBank({ [CLE]: "an" }); const an = ziel(satz);
      expect(aus, satz).not.toBeNull();
      expect(an, satz).toEqual(aus);
      expect(an.view, satz).not.toBe("antr");
    }
  });
  it("« Beantrage Urlaub … » n'est pas le mot « Antrag » : l'ordre lu est celui d'hier", () => {
    const satz = "Beantrage Urlaub vom 5. bis 9. Oktober";
    _readFromFuerBank(null); const aus = auftragAusSatz(satz, { tueren: HOST });
    _readFromFuerBank({ [CLE]: "an" }); const an = auftragAusSatz(satz, { tueren: HOST });
    expect(JSON.stringify(an)).toBe(JSON.stringify(aus));
  });
});
