// ============================================================
//  11.11.2026 · a/fix-lib-3-1111 — REPRISE de ce que a/mod-lib-1111 /
//  a/rev-lib-1111 ont changé dans les trois fichiers du poste (les cas sont
//  ceux de leurs bancs mod-lib-1111, réduits à ces trois fichiers) :
//   N3  entscheidungen.js : le retard d'une Entscheidung se comptait en
//       tranches de 24 h (±1 jour une heure par jour après un changement d'heure).
//   K3  konsequenzen.js : « +1.5 h im Lohn » (point décimal dans un texte allemand).
//   T12 globalSuche.js : un trou (null) dans l'état levait une exception.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { entscheidungRang } from "../../lib/entscheidungen.js";
import { konsequenzen } from "../../lib/konsequenzen.js";
import { sucheAlles } from "../../lib/globalSuche.js";

describe("N3 · le retard se compte en JOURS de Berlin", () => {
  const rang = (frist, jetzt) => entscheidungRang({ frist }, jetzt);
  it("un jour ordinaire : même rang à 12:00 et à 23:30", () => {
    expect(rang("2026-11-03", "2026-11-03T22:30:00.000Z")).toBe(rang("2026-11-03", "2026-11-03T11:00:00.000Z"));
  });
  it("25.10.2026 (25 h) : à 23:30 on est encore le MÊME jour", () => {
    expect(rang("2026-10-25", "2026-10-25T22:30:00.000Z")).toBe(rang("2026-10-25", "2026-10-25T11:00:00.000Z"));
    expect(rang("2026-10-25", "2026-10-25T22:30:00.000Z")).toBe(rang("2026-11-03", "2026-11-03T22:30:00.000Z"));
  });
  it("échéance avant la bascule d'automne : 23:30 vaut comme 22:30", () => {
    expect(rang("2026-10-20", "2026-11-04T22:30:00.000Z")).toBe(rang("2026-10-20", "2026-11-04T21:30:00.000Z"));
  });
  it("29.03.2026 (23 h) : le 30.03 à 00:30 est déjà le lendemain", () => {
    expect(rang("2026-03-29", "2026-03-29T22:30:00.000Z")).toBe(rang("2026-11-03", "2026-11-03T23:30:00.000Z"));
    expect(rang("2026-03-20", "2026-04-03T22:30:00.000Z")).toBe(rang("2026-03-20", "2026-04-03T23:30:00.000Z"));
  });
  it("le lendemain compte un jour de plus", () => {
    expect(rang("2026-11-03", "2026-11-04T08:00:00.000Z")).toBeGreaterThan(rang("2026-11-03", "2026-11-03T08:00:00.000Z"));
  });
});

describe("K3 · konsequenzen écrit les heures à l'allemande", () => {
  const text = (lohnStunden) => JSON.stringify(konsequenzen({ lohnStunden }));
  it("« +1,5 h im Lohn »", () => {
    expect(text(1.5)).toContain("+1,5 h im Lohn");
    expect(text(-2.25)).toContain("-2,25 h im Lohn");
    expect(text(8)).toContain("+8 h im Lohn");
  });
  it("zéro ne se dit toujours pas", () => {
    expect(text(0)).not.toContain("h im Lohn");
    expect(text(0.001)).not.toContain("h im Lohn");
  });
});

describe("T12 · un trou dans l'état ne blanchit pas la recherche", () => {
  it("semaine, Kasten, Mitarbeiter ou Antrag null", () => {
    expect(() => sucheAlles("ab", { weeks: [null] })).not.toThrow();
    expect(() => sucheAlles("ab", { weeks: [{ blocks: [null] }] })).not.toThrow();
    expect(() => sucheAlles("ab", { sd: { mitarbeiter: [null, { name: "Abel Beispiel" }] } })).not.toThrow();
    expect(() => sucheAlles("ab", { antraege: [null] })).not.toThrow();
  });
  it("…et la fiche voisine du trou est toujours trouvée", () => {
    const r = sucheAlles("abel", { sd: { mitarbeiter: [null, { name: "Abel Beispiel" }] } });
    expect(JSON.stringify(r)).toContain("Abel Beispiel");
  });
});
