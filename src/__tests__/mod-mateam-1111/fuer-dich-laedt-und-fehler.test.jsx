// mod-mateam 2 — « Für dich » ne dit plus « Alles erledigt » AVANT d'avoir lu, ni quand la lecture a échoué (hors ligne).
// Avant : l'état de départ (n: 0) et une lecture en échec (allSettled → null) rendaient tous deux « Alles erledigt ·
// Nichts offen für dich. » — un Mitarbeiter hors ligne lisait que rien ne l'attendait.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TeamFuerDich from "../../modules/maTeamB1/TeamFuerDich.jsx";
import { fuerDichStand, FUER_DICH_LEER } from "../../modules/maTeamB1/useTeamFuerDich.js";

const ok = (value) => ({ status: "fulfilled", value });
const aus = { status: "rejected", reason: new Error("Failed to fetch") };
const FD = { offen: [{ id: "f1", typ: "checkliste", titel: "Checkliste", faelligkeit: { gruppe: "dringend" }, details: {} }] };

describe("mod-mateam 2 · Für dich : chargement et échec se disent", () => {
  it("avant la première lecture : « Wird geladen », jamais « Alles erledigt »", () => {
    const h = renderToStaticMarkup(<TeamFuerDich daten={FUER_DICH_LEER} />);
    expect(h).not.toContain("Alles erledigt");
    expect(h).toContain('data-anker="ma-team-b1.fuer-dich-laedt"');
  });
  it("les trois lectures en échec : l'échec est dit, avec « Erneut versuchen » — pas « Alles erledigt »", () => {
    const d = fuerDichStand([aus, aus, aus], "ma-13", false);
    expect(d).toMatchObject({ n: 0, fehler: true });
    let neu = 0;
    const h = renderToStaticMarkup(<TeamFuerDich daten={d} onNeu={() => neu++} />);
    expect(h).not.toContain("Alles erledigt");
    expect(h).toMatch(/role="alert"[^>]*data-anker="ma-team-b1.fuer-dich-fehler"/);
    expect(h).toContain("Erneut versuchen");
  });
  it("une lecture sur trois en échec : ce qui est lu se montre, et l'échec reste dit", () => {
    const d = fuerDichStand([ok(FD), aus, ok({ antraege: [] })], "ma-13", false);
    expect(d.fehler).toBe(true);
    expect(d.n).toBe(1);
  });
  it("tout lu, rien d'ouvert : « Alles erledigt » comme avant ; en démo (pas de serveur) aucun échec n'est annoncé", () => {
    const d = fuerDichStand([ok({ offen: [] }), ok({ eintraege: [] }), ok({ antraege: [] })], "ma-13", false);
    expect(d).toMatchObject({ n: 0, fehler: false });
    expect(renderToStaticMarkup(<TeamFuerDich daten={d} />)).toContain("Alles erledigt");
    expect(fuerDichStand([aus, aus, aus], "ma-13", true).fehler).toBe(false);
  });
});

describe("mod-mateam 2 · le compteur « Offen »", () => {
  it("pas de « Offen · 0 » avant la lecture ; le vrai chiffre après", () => {
    expect(renderToStaticMarkup(<TeamFuerDich daten={FUER_DICH_LEER} />)).not.toContain("Offen · 0");
    expect(renderToStaticMarkup(<TeamFuerDich daten={fuerDichStand([ok(FD), ok(null), ok(null)], "ma-13", false)} />)).toContain("Offen · 1");
  });
});
