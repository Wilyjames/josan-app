import { describe, it, expect } from "vitest";
import { koennenTeilen, mitVerstaerkung, termineTesten, FRAGE_TEILEN, kopie } from "../fragen.js";
import { ZUSTAND } from "../vertrag.local.js";
import { NACHT, GELESEN, seg, person, bedarf } from "./_welt.js";

const welt = (segB = NACHT) => ({ bedarfe: [bedarf("A", [["R"], ["SI"]], NACHT, { geschuetzt: true }), bedarf("B", [["R"], ["SI"]], segB, { geschuetzt: true })],
  ressourcen: [person("R-A", ["R"], { baustellen: ["A"] }), person("R-B", ["R"], { baustellen: ["B"] }), person("S1", ["SI"])], quellen: GELESEN });

describe("R-B · ch. 17.2 — « Können sich diese zwei Baustellen diesen Mitarbeiter teilen … ? »", () => {
  it("simultané : chaque site seul est faisable avec S1, ensemble un SI manque et toute une équipe tombe", () => {
    const r = koennenTeilen(welt(), { ressourceId: "S1", engagementIds: ["A", "B"] });
    expect(r.frage).toBe(FRAGE_TEILEN);
    expect(r.antwort).toBe("nein");
    expect(r.lokal.map((l) => l.zustand)).toEqual([ZUSTAND.BEREIT, ZUSTAND.BEREIT]);
    expect(r.lokal.every((l) => l.brauchtIhn)).toBe(true);
    expect(r.text).toMatch(/^Nein\. Einzeln geprüft ist jede Baustelle besetzbar, beide Male mit S1\. Zusammen auf (A|B) bleibt 1 × SI unbesetzt – das ganze Team \(16 Std\.\) kann nicht arbeiten\. S1 kann nur an einer Stelle arbeiten\.$/);
    expect(r.schreibt).toBe(false);
  });
  it("ordre des sites inversé : même réponse", () => {
    const a = koennenTeilen(welt(), { ressourceId: "S1", engagementIds: ["A", "B"] });
    const b = koennenTeilen(welt(), { ressourceId: "S1", engagementIds: ["B", "A"] });
    expect(b.antwort).toBe(a.antwort);
    expect(b.gemeinsam.summe).toEqual(a.gemeinsam.summe);
  });
  it("B le lendemain soir (repos suffisant) : oui, S1 travaille sur les deux", () => {
    const r = koennenTeilen(welt(seg("2026-12-15", "22:00", "06:00")), { ressourceId: "S1", engagementIds: ["A", "B"] });
    expect(r.antwort).toBe("ja");
    expect(r.text).toBe("Ja. Beide Baustellen sind zusammen besetzt, keine Schicht bleibt offen; S1 arbeitet bei A und B.");
  });
  it("dimanche soir → lundi : même règle qu'en semaine (R04)", () => {
    const w = welt(seg("2026-12-14", "06:00", "14:00"));
    w.bedarfe[0].segment = seg("2026-12-13", "22:00", "06:00");
    const r = koennenTeilen(w, { ressourceId: "S1", engagementIds: ["A", "B"] });
    expect(r.antwort).toBe("nein");   // fin 6 h, reprise 6 h : 0 Std. de repos
  });
  it("source obligatoire interrompue : jamais « ja », au mieux sous réserve", () => {
    const w = welt(seg("2026-12-15", "22:00", "06:00"));
    w.quellen = { ...GELESEN, Abwesenheiten: "nicht gelesen" };
    const r = koennenTeilen(w, { ressourceId: "S1", engagementIds: ["A", "B"] });
    expect(r.antwort).toBe("unter_vorbehalt");
  });
});

describe("R-B · renfort fictif sur copie (17.2 ④)", () => {
  it("ajoute E-A, recalcule et dit exactement ce qui est résolu ; l'entrée reste intacte", () => {
    const w = welt();
    const avant = JSON.stringify(w);
    const r = mitVerstaerkung(w, { id: "E-A", eigenschaften: { funktionen: { SI: { gueltig: [{ von: -1e9, bis: 1e9 }] } }, baustellen: ["A"], anzeige: "E-A" } });
    expect(JSON.stringify(w)).toBe(avant);
    expect(r.eingesetztBei).toEqual(["A"]);
    expect(r.geloest).toHaveLength(1);
    expect(r.weiterOffen).toHaveLength(0);
    expect(r.mit.verdikte.find((v) => v.engagementId === "A").zustand).toBe(ZUSTAND.ZU_BESTAETIGEN);   // la confirmation du renfort manque
    expect(r.text).toMatch(/^Der fiktive Verstärker würde bei A eingesetzt\. Gelöst: B \(1 × SI; jetzt bereit\)\. Weiterhin offen: nichts\. Umgestellt: A bereit → zu bestätigen \(die Zusage des Verstärkers fehlt\)\. Bereit vorher 16 Std\., mit Verstärker 16 Std\.; besetzbar vorher 24 Std\., nachher 32 Std\. Nichts wurde gebucht oder geschrieben\.$/);
    expect(r.kopie).toBe(true);
  });
  it("un renfort inutile ne résout rien et le dit", () => {
    const r = mitVerstaerkung(welt(), { id: "E-X", eigenschaften: { funktionen: { SA: { gueltig: [{ von: -1e9, bis: 1e9 }] } } } });
    expect(r.geloest).toHaveLength(0);
    expect(r.text).toMatch(/^Der fiktive Verstärker wird in keiner Lösung gebraucht\. Gelöst: nichts\. Weiterhin offen: (A|B) \(1 × SI\)\./);
  });
});

describe("R-B · nouveau chantier, jours dispersés (essai 2, R40, R41)", () => {
  const mo = seg("2026-12-14", "06:00", "14:00"), di = seg("2026-12-15", "06:00", "14:00");
  const tag = (iso) => { const s = seg(iso, "00:00", "23:59"); return [{ von: s.von, bis: s.bis + 1 }]; };
  const vorlage = { engagementId: "N", baustelle: "N", posten: [{ funktion: "SI", anzahl: 2, pflicht: true }] };
  it("R40 : X libre lundi seulement, Y mardi seulement → deux jours-personnes théoriques, 0 Std. sur 16", () => {
    const e = { bedarfe: [], ressourcen: [{ ...person("X", ["SI"]), verfuegbar: tag("2026-12-14") }, { ...person("Y", ["SI"]), verfuegbar: tag("2026-12-15") }], quellen: GELESEN };
    const [lun, mar] = termineTesten(e, vorlage, [mo, di]);
    for (const c of [lun, mar]) {
      expect(c.zustand).toBe(ZUSTAND.NICHT_MOEGLICH);
      expect(c.minutenMoeglich).toBe(0);
      expect(c.minutenGefordert).toBe(16 * 60);
      expect(c.personenTheoretisch).toBe(1);
      expect(c.ersterMangel).toEqual({ funktion: "SI", segment: c.segment, anzahl: 1 });
    }
    expect(lun.text).toBe("Kein vollständiges Team: 1 × SI fehlt. 0 Std. von 16 Std. möglich (1 Personen einzeln zulässig).");
  });
  it("R41 : X et Y libres ensemble lundi → lundi possible, mardi sans solution ; le plan réel ne change pas", () => {
    const e = { bedarfe: [], ressourcen: [{ ...person("X", ["SI"]), verfuegbar: tag("2026-12-14") }, { ...person("Y", ["SI"]), verfuegbar: tag("2026-12-14") }],
      zuteilungen: [{ ressourceId: "Z", engagementId: "ALT", segment: mo, rolle: "SI" }], quellen: GELESEN };
    const avant = JSON.stringify(e);
    const [lun, mar] = termineTesten(e, vorlage, [mo, di]);
    expect(lun.zustand).toBe(ZUSTAND.BEREIT);
    expect(lun.minutenMoeglich).toBe(16 * 60);
    expect(mar.zustand).toBe(ZUSTAND.NICHT_MOEGLICH);
    expect(JSON.stringify(e)).toBe(avant);
    expect(kopie(e)).toEqual(e);
  });
});
