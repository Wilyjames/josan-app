// ============================================================
//  AUDIT §19 G3 (18.12.2026) — la mesure du résultat reliée au dossier, côté client (speicher.js, stand.js, l'écran).
//   ① clé v2audit:g3_messung_1218 AUS : rien lu, rien appelé ; dreiFragen et l'écran rendent exactement ce qu'ils rendaient
//   ② AN : « Getan » dit le résultat mesuré (dernière observation) ou « Ergebnis nicht gemessen » ; les 4 champs exigés
//   ③ l'écran : « Ergebnis erfassen » sur un dossier exécuté seulement ; saisie, enregistrement, relecture
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { SPEICHER_SCHALTER, MESSUNG_SCHALTER, messungAn, messungErfassen, messungenLesen } from "../../../dossier/speicher.js";
import { AUSFUEHRUNG_SCHALTER, AUDIT19_SCHALTER } from "../schalter.js";
import { dreiFragen } from "../stand.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";

afterEach(() => abbauen());
const BASIS = [AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER, AUDIT19_SCHALTER];
const karte = (...k) => (x) => [...BASIS, ...k].includes(x);
const D = (id, status) => ({ id, objekt: `Baustelle ${id.slice(-1)}`, phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja", mandat: { ziel: "Schicht besetzt" },
  optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: { wochenplan: "gelesen" } },
  auftrag: { id: `a-${id}`, geste: "x", status, ausgefuehrt_am: status === "ausgefuehrt" ? "2026-12-18T21:30:00Z" : null } });
const M = { population: "Team B, 3 Personen", referenzzeit: "KW 52", ergebnis: "Schicht voll besetzt", quelle: "Wochenplan" };

function server() {
  const messungen = [];
  const rpc = vi.fn(async (name, a) => {
    if (name === "zwilling_entscheidungen_lesen") return [D("ent-0000000000000001", "ausgefuehrt"), D("ent-0000000000000002", "wartet_ja")];
    if (name === "zwilling_entscheidung_messen") { const m = { entscheidung_id: a.p_id, population: a.p_population, referenzzeit: a.p_referenzzeit, ergebnis: a.p_ergebnis, quelle: a.p_quelle }; messungen.push(m); return m; }
    if (name === "zwilling_entscheidung_messungen_lesen") return messungen.filter((m) => a.p_ids.includes(m.entscheidung_id));
    return { fehler: true, code: "42883" };
  });
  return { rpc, messungen };
}
const dienste = (S) => ({ rpc: S.rpc, gesteVon: () => null, ja: async () => ({}), nein: async () => ({}), rueckgaengig: async () => ({}), auftragLesen: async () => null });

describe("AUDIT 19 · G3 · ① clé AUS", () => {
  it("rien lu, rien appelé ; dreiFragen sans messungen = comme avant", async () => {
    const S = server();
    expect(messungAn(karte())).toBe(false);
    expect(messungAn((x) => x === MESSUNG_SCHALTER)).toBe(false);   // sans le dossier stocké : AUS
    expect(await messungErfassen(D("ent-0000000000000001", "ausgefuehrt"), M, { rpc: S.rpc, karte: karte() })).toEqual({ lief: false, grund: "aus" });
    expect(await messungenLesen(["x"], { rpc: S.rpc, karte: karte() })).toEqual({ lief: false, grund: "aus" });
    expect(S.rpc).not.toHaveBeenCalled();
    expect(dreiFragen(D("ent-0000000000000001", "ausgefuehrt")).getan).toBe("Ausgeführt am 18.12. 22:30");
  });
  it("l'écran sans G3 : même texte, aucun bouton « Ergebnis erfassen », aucune lecture des mesures", async () => {
    const S = server();
    const el = createElement(V2Ausfuehrung, { dienste: dienste(S), karte: karte(), adresse: "" });
    let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).not.toContain("Ergebnis erfassen");
    expect(r.allesText()).not.toContain("gemessen:");
    expect(S.rpc.mock.calls.map((c) => c[0])).toEqual(["zwilling_entscheidungen_lesen"]);
  });
});

describe("AUDIT 19 · G3 · ② « Getan » avec la mesure", () => {
  it("dernière observation ; aucune → « Ergebnis nicht gemessen » ; en attente : rien de plus", () => {
    const d = D("ent-0000000000000001", "ausgefuehrt");
    expect(dreiFragen(d, []).getan).toBe("Ausgeführt am 18.12. 22:30 · Ergebnis nicht gemessen");
    expect(dreiFragen(d, [{ ...M, ergebnis: "alt" }, M]).getan).toBe("Ausgeführt am 18.12. 22:30 · gemessen: Schicht voll besetzt (Team B, 3 Personen, KW 52; Quelle: Wochenplan)");
    expect(dreiFragen(D("ent-0000000000000002", "wartet_ja"), [M]).getan).toBe("Wartet");
  });
  it("les 4 champs exigés, sinon rien n'est envoyé", async () => {
    const S = server();
    expect(await messungErfassen(D("ent-0000000000000001", "ausgefuehrt"), { ergebnis: "x" }, { rpc: S.rpc, karte: karte(MESSUNG_SCHALTER) }))
      .toEqual({ lief: false, grund: "ungueltig", fehlt: ["population", "referenzzeit", "quelle"] });
    expect(S.rpc).not.toHaveBeenCalled();
  });
});

describe("AUDIT 19 · G3 · ③ l'écran", () => {
  it("« Ergebnis erfassen » sur le dossier exécuté seulement ; saisie → enregistrée → relue dans « Getan »", async () => {
    const S = server();
    const el = createElement(V2Ausfuehrung, { dienste: dienste(S), karte: karte(MESSUNG_SCHALTER), adresse: "" });
    let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toContain("Getan: Ausgeführt am 18.12. 22:30 · Ergebnis nicht gemessen");
    const knopf = (x) => r.finde((k) => k.tag === "button" && r.text(k) === x);
    expect(knopf("Ergebnis erfassen").length).toBe(1);   // pas sur le dossier qui attend son Ja
    await knopf("Ergebnis erfassen")[0].props.onClick(); await ruhe(); r = zeichnen(el);
    for (const [k, v] of Object.entries(M)) { r.finde((x) => x.tag === "input" && x.props["data-feld"] === k)[0].props.onChange({ target: { value: v } }); await ruhe(); r = zeichnen(el); }
    await knopf("Messung speichern")[0].props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(S.messungen).toEqual([{ entscheidung_id: "ent-0000000000000001", ...M }]);
    expect(r.allesText()).toContain("Messung gespeichert.");
    expect(r.allesText()).toContain("gemessen: Schicht voll besetzt (Team B, 3 Personen, KW 52; Quelle: Wochenplan)");
    expect(r.finde((x) => x.tag === "input").length).toBe(0);   // formulaire refermé
  });
});
