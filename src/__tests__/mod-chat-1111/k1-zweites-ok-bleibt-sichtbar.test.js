// ============================================================
//  11.11.2026 · audit du domaine chat · K1 — LE SECOND « ok » DISPARAISSAIT.
//
//  `eigeneVorab` garde à l'écran le message qu'on vient d'envoyer tant que la
//  lecture du serveur ne le rend pas (EXT-04 · CH1). Sa règle de repli — « même
//  auteur, même texte, heure proche = c'est lui » — s'appliquait AUSSI quand
//  les deux messages portaient chacun leur clé d'envoi. Un homme qui écrit
//  « ok », puis encore « ok » vingt secondes plus tard : la lecture en retard
//  rend le premier, le repli le prend pour le second, et le second s'efface de
//  l'écran jusqu'à la lecture suivante. L'homme croit qu'il n'est pas parti.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { eigeneVormerken, mitEigenen, vorabLeeren } from "../../modules/chat/eigeneVorab.js";

const KONV = "b_kw46_b0";
const T0 = Date.parse("2026-11-11T08:00:00Z");
const erstes = { id: "c-s-1", sendeSchluessel: "s_1", text: "ok", vonId: "ma-1", vonName: "Jonas Probe", ts: new Date(T0).toISOString(), gelesenVon: [] };
const zweites = { id: "c-s-2", sendeSchluessel: "s_2", text: "ok", vonId: "ma-1", vonName: "Jonas Probe", ts: new Date(T0 + 20_000).toISOString(), gelesenVon: [] };

beforeEach(() => vorabLeeren());

describe("K1 · zwei gleiche Nachrichten kurz nacheinander", () => {
  it("das zweite « ok » bleibt sichtbar, solange der Server erst das erste liefert", () => {
    eigeneVormerken(KONV, { msg: zweites }, {}, T0 + 20_000);
    const liste = mitEigenen(KONV, [erstes], T0 + 21_000);
    expect(liste.map((m) => m.id)).toEqual(["c-s-1", "c-s-2"]);
  });

  it("sobald der Server das zweite liefert: genau einmal, kein Geist", () => {
    eigeneVormerken(KONV, { msg: zweites }, {}, T0 + 20_000);
    const vomServer = { ...zweites };
    expect(mitEigenen(KONV, [erstes, vomServer], T0 + 22_000).map((m) => m.id)).toEqual(["c-s-1", "c-s-2"]);
    expect(mitEigenen(KONV, [erstes, vomServer], T0 + 23_000)).toHaveLength(2);
  });

  it("derselbe Schlüssel unter anderer Server-Id (Tabellen-Backend) gilt weiter als dieselbe Nachricht", () => {
    eigeneVormerken(KONV, { ok: true }, { sendeSchluessel: "s_2", text: "ok", vonId: "ma-1" }, T0 + 20_000);
    const zeile = { id: "7f0c0d5e-uuid", sendeSchluessel: "s_2", text: "ok", vonId: "ma-1", ts: new Date(T0 + 20_500).toISOString() };
    expect(mitEigenen(KONV, [erstes, zeile], T0 + 21_000).map((m) => m.id)).toEqual(["c-s-1", "7f0c0d5e-uuid"]);
  });

  it("eine alte Server-Zeile OHNE Schlüssel wird weiter am Text erkannt (Bestand vor Q31)", () => {
    eigeneVormerken(KONV, { ok: true }, { sendeSchluessel: "s_9", text: "Bin da", vonId: "ma-1" }, T0);
    const alt = { id: "x1", text: "Bin da", vonId: "ma-1", ts: new Date(T0 + 500).toISOString() };
    expect(mitEigenen(KONV, [alt], T0 + 1000).map((m) => m.id)).toEqual(["x1"]);
  });
});
