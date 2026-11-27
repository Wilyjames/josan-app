// ============================================================
//  TAGESBERICHT · « Schulung = saisi » partout côté client (M3 légende, 27.11.2026, ajout de la coordinatrice).
//  La MÊME liste que logic.tagErfasst et le serveur (20261127100000) : STATUS_ERFASST_OHNE_TEXT = Urlaub, Krank, Frei,
//  Schulung (Feiertag n'y est pas). Un jour Schulung sans texte compte comme saisi :
//   ① teamTagErfasst (forme Team) ; ② le Team-Cockpit (cockpitDaten : erfasst, plus « offen ») ;
//   ③ la carte « Heute » (heuteListe : abgegeben ; « Abgegeben · n » rendu).
//  Données inventées (uuid et adresses de démo) ; aucune donnée de paie ni de congés.
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));

import { renderToStaticMarkup } from "react-dom/server";
import { teamTagErfasst, cockpitDaten } from "../components/TeamCockpit.jsx";
import HeuteKarte, { heuteListe } from "../components/HeuteKarte.jsx";
import { STATUS_ERFASST_OHNE_TEXT, STATUS_KEYS } from "../konstanten.js";
import { tagErfasst } from "../logic.js";

const HEUTE = "2026-11-27";   // vendredi
const leer = (datum, status) => ({ datum, status, von: null, bis: null, n_erledigt: 0, n_geplant: 0, n_ziel: 0, nachgetragen: false });
const TEAM = Object.freeze({ personen: [
  { profil_id: "p-a", email: "person-a@demo.test", person: {}, funktionen: [{ funktion_id: "f-1", art: "haupt", gueltig_ab: "2026-01-01" }],
    tage: [leer("2026-11-26", "schulung"), leer(HEUTE, "schulung")] },
  { profil_id: "p-b", email: "person-b@demo.test", person: {}, funktionen: [{ funktion_id: "f-1", art: "haupt", gueltig_ab: "2026-01-01" }],
    tage: [leer("2026-11-26", "buero"), leer(HEUTE, "buero")] },
] });

describe("① la règle, forme Team", () => {
  it("teamTagErfasst suit EXACTEMENT STATUS_ERFASST_OHNE_TEXT (= tagErfasst), Schulung compris, Feiertag non", () => {
    expect([...STATUS_ERFASST_OHNE_TEXT].sort()).toEqual(["frei", "krank", "schulung", "urlaub"]);
    for (const s of STATUS_KEYS) {
      expect(teamTagErfasst(leer(HEUTE, s)), s).toBe(STATUS_ERFASST_OHNE_TEXT.includes(s));
      expect(teamTagErfasst(leer(HEUTE, s)), s).toBe(tagErfasst(leer(HEUTE, s)));
    }
    expect(teamTagErfasst(leer(HEUTE, "schulung"))).toBe(true);
    expect(teamTagErfasst(leer(HEUTE, "feiertag"))).toBe(false);
    expect(teamTagErfasst({ ...leer(HEUTE, "buero"), n_erledigt: 1 })).toBe(true);
    expect(teamTagErfasst(null)).toBe(false);
  });
});

describe("② Team-Cockpit", () => {
  it("un jour Schulung sans texte est saisi (daten.erfasst), jamais « offen » ; un Büro sans texte reste offen", () => {
    const d = cockpitDaten({ team: TEAM, von: "2026-11-23", bis: "2026-11-29", heute: HEUTE });
    const a = d.personen.find((p) => p.profil_id === "p-a");
    const b = d.personen.find((p) => p.profil_id === "p-b");
    expect(a.daten.erfasst).toEqual(["2026-11-26", HEUTE]);
    expect(a.daten.offen).not.toContain("2026-11-26");
    expect(a.letzterTag).toBe(HEUTE);
    expect(b.daten.erfasst).toEqual([]);
    expect(b.daten.offen).toContain("2026-11-26");
  });
});

describe("③ carte « Heute »", () => {
  it("Schulung sans texte = abgegeben ; « Abgegeben · 1 » ; Büro sans texte = pas encore", () => {
    const liste = heuteListe(TEAM, HEUTE);
    expect(liste.map((p) => [p.profil_id, p.abgegeben])).toEqual([["p-a", true], ["p-b", false]]);
    const h = renderToStaticMarkup(<HeuteKarte heute={HEUTE} liste={liste} gesehen={new Set()} onOeffnen={() => {}} />);
    expect(h).toContain("Abgegeben · 1");
  });
});
