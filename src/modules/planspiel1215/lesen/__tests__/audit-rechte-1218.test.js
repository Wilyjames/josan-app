// ============================================================
//  PLANSPIEL-2 · AUDIT 18.12.2026 · C3 — la preuve des droits (étude V2·3 §E7) sur les lecteurs de PLANSPIEL-2 :
//  quartiers E5, Zentrale E6, intérieurs de domaine (Kraftstoff, Fuhrpark, Material, Signale, Finanzen, Zwilling), fil (C1).
//  Ordres du Chef : ⑥ noms pour les 15 profils du bureau, ⑦ pas de Planspiel pour le Mitarbeiter ; jamais motif ni paie.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenInnenKraftstoff } from "../innen/kraftstoff.js";
import { lesenInnenFuhrpark } from "../innen/fuhrpark.js";
import { lesenInnenMaterial } from "../innen/material.js";
import { lesenInnenSignale } from "../innen/signale.js";
import { lesenInnenFinanzen } from "../innen/finanzen.js";
import { lesenInnenZwilling } from "../innen/zwilling.js";
import { BUERO, LEITUNG } from "../innen/_innen.js";
import { lesenFil } from "../fil.js";
import { demoQuartiere } from "../innen/ansicht/__tests__/_quartiere-demo.js";
import { demoZentrale } from "../innen/ansicht/__tests__/_zentrale-demo.js";

const HEUTE = "2026-12-18";
const DOMAENEN = { kraftstoff: lesenInnenKraftstoff, fuhrpark: lesenInnenFuhrpark, material: lesenInnenMaterial,
  signale: lesenInnenSignale, finanzen: lesenInnenFinanzen, zwilling: lesenInnenZwilling };
const MOTIV = /krank|urlaub|arbeitsunf|Krankmeldung|AU anmahnen/i;
const PAIE = /lohnsatz|lohnabzug|gehalt|stundenlohn|vorschuss|brutto/i;

describe("C3 · droits des lecteurs PLANSPIEL-2", () => {
  it("⑥ le bureau = exactement 15 profils, Leitung comprise", () => {
    expect(BUERO).toHaveLength(15);
    expect(new Set(BUERO).size).toBe(15);
    for (const l of LEITUNG) expect(BUERO).toContain(l);
    expect(BUERO).not.toContain("mitarbeiter");
  });
  it("⑦ Mitarbeiter sans droit : chaque intérieur de domaine refuse, sans contenu", () => {
    for (const [d, f] of Object.entries(DOMAENEN)) {
      const r = f({}, { profil: "mitarbeiter", heute: HEUTE, rechte: [] });
      expect(r && r.verweigert, d).toBe(true);
      expect(Array.isArray(r.objekte) ? r.objekte.length : 0, d).toBe(0);
    }
  });
  it("⑦ Mitarbeiter : quartiers sans droit fermés, sans compte ; seulement « Du » dans la Woche", () => {
    const q = demoQuartiere({ profil: "mitarbeiter", selbst: "m1", rechte: [] });
    expect(q.quartiere.every((x) => !x.darf && x.zaehler === null && x.innen.verweigert === true)).toBe(true);
    const w = demoQuartiere({ profil: "mitarbeiter", selbst: "m1", rechte: ["plan"] });
    expect(JSON.stringify(w)).not.toMatch(/Bert Beispiel|Cem Celik/);
  });
  it("Zentrale : Leitung seule ; les 13 autres profils du bureau et le MA → fermé", () => {
    for (const p of [...BUERO.filter((x) => !LEITUNG.includes(x)), "mitarbeiter"]) {
      const z = demoZentrale({}, { profil: p });
      expect(z.quartiere.every((x) => !x.darf && x.zaehler === null), p).toBe(true);
    }
    for (const p of LEITUNG) expect(demoZentrale({}, { profil: p }).quartiere.every((x) => x.darf)).toBe(true);
  });
  it("⑥ noms : tout profil du bureau avec le droit voit les noms de la Woche", () => {
    for (const p of BUERO) {
      const s = JSON.stringify(demoQuartiere({ profil: p, rechte: ["plan"] }));
      expect(s, p).toContain("Anna Muster");
    }
  });
  // Raison (changement par rapport à C1, « nom seulement pour la Leitung ») : l'ordre ⑥ du Chef (18.12 19:23, « le bureau doit voir
  // le nom de tous les Mitarbeiter ») vaut aussi pour le fil ; une seule règle, namenRegel (_innen.js) : les 15 BUERO voient le nom,
  // le Mitarbeiter voit « Du » pour lui-même, tout autre profil aucun nom.
  it("fil (lecteur E3 de V2) : ⑥ nom de l'auteur pour les 15 profils du bureau ; ⑦ Mitarbeiter sans nom d'autrui ; paie jamais", () => {
    const v = [{ id: "a", ts: "2026-12-18T07:00:00Z", domaene: "planung", aktion: "x", akteur: "Anna Muster", rolle: "chefin" },
      { id: "b", ts: "2026-12-18T07:00:00Z", domaene: "lohn", aktion: "lohn_freigabe", akteur: "Anna Muster" }];
    for (const p of BUERO) {
      const s = JSON.stringify(lesenFil({ verlauf: v }, { profil: p }));
      expect(s, p).toContain("Anna Muster");
      expect(s, p).not.toMatch(/lohn_freigabe/);
    }
    expect(JSON.stringify(lesenFil({ verlauf: v }, { profil: "mitarbeiter", selbst: "Bert Beispiel" }))).not.toContain("Anna Muster");
  });
  it("aucun motif d'absence ni élément de paie dans les sorties (Leitung, toutes les données de démo)", () => {
    const s = JSON.stringify([demoQuartiere(), demoZentrale()]);
    expect(s).not.toMatch(MOTIV);
    expect(s).not.toMatch(PAIE);
  });
});
