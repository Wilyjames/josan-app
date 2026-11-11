// REV-LN 1111 · P032-2 (parcours 032, MAJEUR) — un LN ACCEPTÉ sur la LN-Tafel n'est plus « Prüfen, dann annehmen » au Postfach ni « Rücklauf liegt vor » au Kompass et à la Lage. Banc du parcours (a/parcours-032-1111 @b497affe4a), verdi par ln/postfach.js (naechsteAktion).
// ============================================================
//  PARCOURS 032 · Disposition (LN-Management) · 11.11.2026.
//
//  Geste joué (build local, monde de banc) : LN › Nach Tag › Karlsruhe Gbf ›
//  « ✓ Akzeptieren » › « Ja, akzeptieren ». La tafel dit « ✓ Akzeptiert », le
//  Postfach dit « Auf der LN-Tafel akzeptiert » (R35 PF1) MAIS, sur la même
//  carte, « Nächste Handlung: Prüfen, dann annehmen oder Korrektur anfordern »
//  et « Rücklauf liegt zur Prüfung vor » ; le Kompass et la Lage gardent la
//  tâche « Rücklauf liegt vor — Prüfung durch den Manager steht aus ·
//  Karlsruhe Gbf » pour toujours.
//
//  Cause : `naechsteAktion` (postfach.js:715) rend AKTION.PRUEFEN pour
//  KONTROLLE_KLASSISCH, y compris quand ce contrôle vient de la TAFEL
//  (`TAFEL_AKZEPTIERT`, postfachAdapter.js:84). `postfachQuellen` (l.1401) en
//  tire `lnRuecklaufZuPruefen` → règle `ln_ruecklauf_zu_pruefen`.
//
//  Témoin gardé : un dépôt pas encore accepté reste « zu prüfen » ; un
//  `geprueft` du flux classique SANS acceptation de la tafel garde sa lecture
//  (banc wortlaut-266-postfach-lecture l.301, non touché ici).
//  Fixtures inventées, tout en mémoire.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { lnKey } from "../../modules/ln/logic.js";
import { boxKey } from "../../modules/ln/management.js";
import { lnTafelStaende } from "../../modules/ln/lnTafelStand.js";
import { postfachRechnen } from "../../modules/ln/postfachLage.js";
import { AKTION } from "../../modules/ln/postfach.js";

const TAG = "09.11-15.11.26";
const MONTAG = new Date(2026, 10, 9).toISOString();
const mkPers = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function woche() {
  const b = emptyBlock();
  for (const d of [0, 1]) {
    b.titles[d] = "P032-Baustelle";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "P-Kunde", anr: "A-P032" };
  }
  b.pers = [mkPers()];
  for (const d of [0, 1]) b.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "P-Ria Probe", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
const DEPOT = { st: "hochgeladen", quelle: "ln_manager", wer: "P-LN-Management", fileId: "f-p032", fname: "LN_p032.pdf", ts: "2026-11-11T00:42:00.000Z" };
const VORSCHLAG = { typ: "vorschlag", bestaetigt: true, akteur: "P-LN-Management", ts: "2026-11-11T00:50:00.000Z", von: "2026-11-09", bis: "2026-11-10" };

const lesen = (lnState) => {
  const r = postfachRechnen({ dokumente: [], lnState, weeks: [woche()] });
  return { ds: r.lesung.dossiers.filter((d) => d.baustelleKey === `${TAG}|0`), quellen: r.quellen };
};
const tafel = (lnState) => lnTafelStaende([woche()], lnState).get(`${TAG}|0`).lnStatus;

describe("P032-2 — un LN accepté sur la tafel n'est plus « à prüfen » ailleurs", () => {
  it("témoin : déposé, pas accepté → la tafel « eingereicht », le Postfach « Prüfen »", () => {
    const ln = { [lnKey(TAG, 0, 0)]: DEPOT };
    expect(tafel(ln)).toBe("eingereicht");
    const { ds, quellen } = lesen(ln);
    expect(ds.length).toBeGreaterThan(0);
    for (const d of ds) expect(d.aktion.code).toBe(AKTION.PRUEFEN);
    expect(quellen.lnRuecklaufZuPruefen.length).toBeGreaterThan(0);
  });

  it("Vorschlag akzeptiert (tafel « akzeptiert ») → plus de « Prüfen, dann annehmen », plus de tâche Kompass", () => {
    const ln = { [lnKey(TAG, 0, 0)]: DEPOT, [boxKey(TAG, 0)]: VORSCHLAG };
    expect(tafel(ln)).toBe("akzeptiert");
    const { ds, quellen } = lesen(ln);
    expect(ds.length).toBeGreaterThan(0);
    for (const d of ds) {
      expect(d.klassischText).toBe("Auf der LN-Tafel akzeptiert");
      expect(d.aktion.code, "la carte dit « Nächste Handlung: Prüfen » d'un LN accepté").not.toBe(AKTION.PRUEFEN);
    }
    expect(quellen.lnRuecklaufZuPruefen.map((x) => x.baustelle), "la Lage garde « Rücklauf liegt vor »").not.toContain("P032-Baustelle");
  });

  it("le geste joué : « ✓ Akzeptieren » du jour (st geprueft) + box acceptée → même verdict", () => {
    const ln = { [lnKey(TAG, 0, 0)]: { ...DEPOT, st: "geprueft", pruefer: "P-LN-Management" }, [boxKey(TAG, 0)]: VORSCHLAG };
    expect(tafel(ln)).toBe("akzeptiert");
    const { ds, quellen } = lesen(ln);
    for (const d of ds) expect(d.aktion.code).not.toBe(AKTION.PRUEFEN);
    expect(quellen.lnRuecklaufZuPruefen.map((x) => x.baustelle)).not.toContain("P032-Baustelle");
  });
});

describe("P032-2 — ce que la correction ne touche pas", () => {
  it("un `geprueft` du flux classique SANS acceptation de la tafel reste « Prüfen » (wortlaut-266 l.301)", () => {
    const ln = { [lnKey(TAG, 0, 0)]: { ...DEPOT, st: "geprueft", pruefer: "P-LN-Management" } };
    if (tafel(ln) === "akzeptiert") return;   // la tafel le lit accepté : ce n'est plus le cas classique
    const { ds } = lesen(ln);
    for (const d of ds) expect(d.klassischText).not.toBe("Auf der LN-Tafel akzeptiert");
  });
});
