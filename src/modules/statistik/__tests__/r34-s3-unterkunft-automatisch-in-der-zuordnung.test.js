// ============================================================
//  R34 · S3 (Écran-Retest 3.5) — « Die Unterkunft-Position ECRAN 20,00 €
//  zählt in der Rentabilität, steht in der Kosten-Zuordnung aber als
//  „Vorschlag offen“ ». CAUSE : la Rentabilität lisait la Baustelle de la
//  Belegung dans les Schichten (`unterkunftBelegungenAufloesen`, part
//  `zuordnung: "automatisch"`), l'écran de Zuordnung lisait la position BRUTE
//  (Baustelle de la fiche, sans `zuordnung`). Et la part d'une Unterkunft-
//  Zuordnung, dont la Baustelle est écrite à la source, ne le disait pas.
//  RÈGLE : les deux écrans lisent la même position ; une Baustelle fixée par
//  la source est « automatisch zugeordnet », comme le Kraftstoff.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ZuordnungTab } from "../components/StatistikBereich.jsx";
import { kostenAusUnterkunft } from "../sammler.js";
import { kostenZuordnungListe, offeneVorschlaege } from "../logic.js";
import { emptyBlock } from "../../../lib/woche.js";

const UNTERKUNFT = { unterkuenfte: [{ id: "h1", name: "Haus Test", plaetze: 1, kostenMonat: 300, baustelle: "",
  vertragsBeginn: "2026-10-01",
  belegungen: [{ id: "b1", name: "Jonas Weber", von: "2026-11-02", bis: "2026-11-03" }] }] };
function plan() {
  const b = emptyBlock(); b.titles[0] = "ECRAN-TEST";
  for (const d of [0, 1]) { b.days[d].kunde = "DB InfraGO"; b.days[d].anr = "A-45"; b.days[d].uhrzeit = "06:00-14:00"; }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 2 ? "100" : "", gemeldet: d < 2 ? "Jonas Weber" : "", abgerechnet: "", auto: "" })) }];
  return { weeks: [{ tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] }] };
}

describe("R34 · S3 — la Unterkunft dont la Baustelle vient des Schichten est « automatisch zugeordnet »", () => {
  const alleKosten = kostenAusUnterkunft(UNTERKUNFT, { bisMonat: "2026-11" }).filter((p) => p.datum === "2026-11-01");
  const bel = alleKosten.find((p) => p.belegung);

  it("l'écran Kosten-Zuordnung montre la position ECRAN-TEST, automatisch zugeordnet, sans Vorschlag ouvert", () => {
    expect(bel.betrag, "2 nuits sur 30 de 300 €").toBe(20);
    const html = renderToStaticMarkup(createElement(ZuordnungTab, {
      st: { alleKosten: [bel], zuordnungen: {}, einstellungen: { kostenmodell: {} } },
      data: plan(), toast: () => {}, drole: "statistiker" }));
    expect(html).toContain("(ECRAN-TEST)");
    expect(html).toContain("automatisch zugeordnet");
    expect(html).not.toContain("Vorschlag offen");
  });

  it("la part d'une Unterkunft-Zuordnung (Baustelle écrite à la source) est automatisch, et rien n'est à traiter", () => {
    const pos = kostenAusUnterkunft({ unterkuenfte: [{ id: "h2", name: "Haus Z", plaetze: 2, kostenMonat: 600, vertragsBeginn: "2026-10-01" }] }, {
      bisMonat: "2026-11",
      unterkunftZuordnungen: [{ id: "z1", unterkunftId: "h2", baustelle: "ECRAN-TEST", geplant: 2, von: "2026-11-01", bis: "2026-11-30" }],
    }).filter((p) => p.datum === "2026-11-01" && !p.leerstand);
    expect(pos.length).toBeGreaterThan(0);
    const l = kostenZuordnungListe({ kostenPositionen: pos, decisions: {} });
    expect(l.map((x) => [x.zielBaustelle, x.status])).toEqual(pos.map(() => ["ECRAN-TEST", "automatisch"]));
    expect(offeneVorschlaege(pos, {})).toBe(0);
  });

  it("une décision du Statistiker garde la main", () => {
    const pos = kostenAusUnterkunft({ unterkuenfte: [{ id: "h2", name: "Haus Z", plaetze: 2, kostenMonat: 600, vertragsBeginn: "2026-10-01" }] }, {
      bisMonat: "2026-11",
      unterkunftZuordnungen: [{ id: "z1", unterkunftId: "h2", baustelle: "ECRAN-TEST", geplant: 2, von: "2026-11-01", bis: "2026-11-30" }],
    }).filter((p) => p.datum === "2026-11-01" && !p.leerstand);
    const l = kostenZuordnungListe({ kostenPositionen: pos, decisions: { [pos[0].id]: { status: "abgelehnt" } } });
    expect(l.find((x) => x.id === pos[0].id).status).toBe("abgelehnt");
  });
});
