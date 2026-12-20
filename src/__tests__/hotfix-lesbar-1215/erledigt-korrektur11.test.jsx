// ============================================================
//  HOTFIX 15.12.2026 — clé hotfix:lesbar_1215, correction 11 (R26, R53) : ce qui manquait à la part AUTO-KOMM (c42684a020).
//  DONNÉES INVENTÉES (personnes « Testperson », profils p-a…p-c), aucune donnée de paie.
//   ① Mein Zwilling (Fokus) : « Alles erledigt » seulement si la liste commune le permet — avec des points dans la liste,
//      l'état personnel précis (« Heute keine eigenen Schritte oder Aufträge offen ») et le nombre de points ; liste pas
//      encore lue → jamais « Alles erledigt » ; liste vide, ou pas de liste commune (clés éteintes) → « Alles erledigt » (hier).
//   ② Team-Cockpit : les offene Tage séparés en déjà fällig (jours passés) et d'aujourd'hui (le jour court encore) ;
//      les Gesamtstunden disent que les jours sans Bericht n'y sont pas. Cockpit design ET cockpit d'hier.
//   ③ Mein Zwilling MA (relu sur la capture AUTO-KOMM) : un domaine pas lu → les tuiles « Liegt bei dir / beim Büro »
//      disent « nicht gemessen », jamais un faux 0.
//  Chaque cas : clé AUS (absente, « aus », autre valeur) → l'écran d'hier, à l'octet.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { zustandSetzen, _zustandZuruecksetzen } from "../../modules/zwillingZustand/zustand.js";
import MeinZwillingFokus, { MZF_RUHE_TITEL, MZF_RUHE_SATZ } from "../../modules/tagesbericht/components/MeinZwillingFokus.jsx";
import { TeamCockpitAnsicht, cockpitDaten } from "../../modules/tagesbericht/components/TeamCockpit.jsx";
import { MZ_EIGEN_TITEL, teamOffenTeile, teamLesbarZusatz } from "../../lib/lesbarErledigt1215.js";
import MaZwillingPremium from "../../modules/zwillingRegler/premium/MaZwillingPremium.jsx";

const KEY = "hotfix:lesbar_1215";
const LISTE = { "zwilling:concept_reste_1213": "an", "zwilling:ein_zustand_1213": "an" };
const setzen = (karte) => _readFromFuerBank(karte);
afterEach(() => { setzen({}); _zustandZuruecksetzen(); });
const R = (C, p) => renderToStaticMarkup(createElement(C, p));
const AUS_FORMEN = [{}, { [KEY]: "aus" }, { [KEY]: "ja" }];
const DESIGN = { "tagesbericht:modul": "an", "tagesbericht:design": "an" };   // le cockpit design n'existe qu'avec la clé du module

// ---------------------------------------------------------------- ① Mein Zwilling (Fokus)
const DATEN = { heute: "2026-12-15", funktionen: [{ funktion_id: "f1", name: "Disposition Nord" }], schritte: [], auftraege: [], signale: [], schritte_gelesen: true };
const fakt = (i, quelle = "kompass") => ({ id: `fakt-${i}`, quelle, titel: `Punkt ${i} (erfunden)`, schwere: "info", daten: {} });
const fokus = (premium) => R(MeinZwillingFokus, { daten: DATEN, heute: "2026-12-15", netzStart: [], premium });

describe("① Mein Zwilling (Fokus) : « Alles erledigt » seulement si la liste commune le permet", () => {
  for (const premium of [false, true]) {
    const art = premium ? "Fokus premium" : "Fokus";
    it(`${art}, clé AN : 3 points dans la liste commune → état personnel précis et « 3 Punkte », jamais « Alles erledigt »`, () => {
      setzen({ [KEY]: "an", ...LISTE });
      zustandSetzen({ fakten: [fakt(1), fakt(2), fakt(3), fakt(4, "netz")] });   // le point du Netz n'est pas de la liste commune
      const h = fokus(premium);
      expect(h).toContain(MZ_EIGEN_TITEL);
      expect(h).not.toContain(MZF_RUHE_TITEL);
      expect(h).toContain("In der gemeinsamen Liste stehen noch 3\u00a0Punkte.");
      zustandSetzen({ fakten: [fakt(1)] });
      expect(fokus(premium)).toContain("In der gemeinsamen Liste steht noch 1\u00a0Punkt.");
    });
    it(`${art}, clé AN : liste commune pas encore lue → jamais « Alles erledigt »`, () => {
      setzen({ [KEY]: "an", ...LISTE });
      const h = fokus(premium);
      expect(h).toContain(MZ_EIGEN_TITEL);
      expect(h).not.toContain(MZF_RUHE_TITEL);
      expect(h).toContain("Die gemeinsame Liste ist noch nicht gelesen.");
    });
    it(`${art}, clé AN : liste commune lue et vide, ou pas de liste commune → « Alles erledigt » (vrai)`, () => {
      setzen({ [KEY]: "an", ...LISTE });
      zustandSetzen({ fakten: [fakt(9, "netz")] });
      expect(fokus(premium)).toContain(MZF_RUHE_TITEL);
      expect(fokus(premium)).toContain(MZF_RUHE_SATZ);
      setzen({ [KEY]: "an" });
      zustandSetzen({ fakten: [fakt(1)] });
      expect(fokus(premium)).toContain(MZF_RUHE_TITEL);
    });
    it(`${art}, clé AUS (trois formes) : l'écran d'hier à l'octet, même avec des points dans la liste`, () => {
      setzen({ ...LISTE });
      const hier = fokus(premium);
      expect(hier).toContain(MZF_RUHE_TITEL);
      zustandSetzen({ fakten: [fakt(1), fakt(2)] });
      for (const f of AUS_FORMEN) {
        setzen({ ...f, ...LISTE });
        expect(fokus(premium)).toBe(hier);
      }
    });
  }
});

// ---------------------------------------------------------------- ② Team-Cockpit
// Décembre 2026, aujourd'hui mardi 15.12 : 11 jours dus par personne (1.–15.12., lundi–vendredi).
const wt = (iso) => { const d = new Date(iso + "T12:00:00Z").getUTCDay(); return d >= 1 && d <= 5; };
const tageBis = (bis) => { const out = []; for (let i = 1; i <= Number(bis.slice(8, 10)); i += 1) { const d = `2026-12-${String(i).padStart(2, "0")}`; if (wt(d)) out.push(d); } return out; };
const tag = (datum) => ({ datum, status: "buero", von: "07:00", bis: "15:00", n_erledigt: 1, n_geplant: 0, n_ziel: 0, nachgetragen: false });
const person = (id, tage) => ({ profil_id: id, email: `${id}@beispiel.invalid`, funktionen: [{ funktion_id: "f1", gueltig_ab: "2026-01-01", gueltig_bis: null, art: "titular" }], tage: tage.map(tag) });
const TEAM = { personen: [
  person("p-a", tageBis("2026-12-15")),                                   // tout, aujourd'hui compris
  person("p-b", tageBis("2026-12-11")),                                   // manque lundi 14 et aujourd'hui
  person("p-c", ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-07"]),   // manque 8.–11., 14. et aujourd'hui
] };
const NAMEN = { "p-a": "Testperson A", "p-b": "Testperson B", "p-c": "Testperson C" };
const daten = (von = "2026-12-01", bis = "2026-12-31") => cockpitDaten({ team: TEAM, von, bis, heute: "2026-12-15", namen: NAMEN });
const cockpit = (d = daten()) => R(TeamCockpitAnsicht, { daten: d, filter: null, onFilter: () => {}, onPersonOeffnen: () => {}, onMonatOeffnen: () => {} });

describe("② Team-Cockpit : les offene Tage, déjà fällig ou d'aujourd'hui", () => {
  it("les chiffres : 33 jours dus, 25 erfasst, 8 offen = 6 fällig + 2 d'aujourd'hui (le calcul d'hier ne bouge pas)", () => {
    const d = daten();
    expect([d.gesamt.soll, d.gesamt.erfasst, d.gesamt.offen]).toEqual([33, 25, 8]);
    expect(teamOffenTeile(d)).toEqual({ offen: 8, heute: 2, faellig: 6 });
    const nov = daten("2026-11-01", "2026-11-30");
    expect(teamOffenTeile(nov).heute).toBe(0);
  });
  it("cockpit design, clé AN : « davon 6 fällig, 2 heute noch möglich » et « ohne die 8 offenen Tage »", () => {
    setzen({ [KEY]: "an", ...DESIGN });
    const h = cockpit();
    expect(h).toContain("fehlende Einträge bis heute · davon 6 fällig, 2 heute noch möglich");
    expect(h).toContain("Tagen mit Zeit · ohne die 8\u00a0offenen Tage");
    expect(h).toContain("25 von 33 Soll-Tagen");   // la quote reste celle d'hier, à côté
  });
  it("cockpit d'hier, clé AN : les mêmes compléments sous les tuiles « offene Tage » et « Gesamtstunden »", () => {
    setzen({ [KEY]: "an" });
    const h = cockpit();
    expect(h).toContain("davon 6 fällig, 2 heute noch möglich");
    expect(h).toContain("ohne die 8\u00a0offenen Tage");
  });
  it("clé AN, période passée : « alle fällig » ; rien d'ouvert : aucun complément", () => {
    setzen({ [KEY]: "an" });
    const nov = daten("2026-11-01", "2026-11-30");
    expect(nov.gesamt.offen).toBeGreaterThan(0);
    expect(teamLesbarZusatz("offen", nov)).toBe(" · alle fällig");
    const voll = cockpitDaten({ team: { personen: [TEAM.personen[0]] }, von: "2026-12-01", bis: "2026-12-31", heute: "2026-12-15", namen: NAMEN });
    expect(teamLesbarZusatz("offen", voll)).toBe("");
    expect(teamLesbarZusatz("stunden", voll)).toBe("");
  });
  it("clé AUS (trois formes), design et d'hier : l'écran d'hier à l'octet", () => {
    for (const design of [{}, DESIGN]) {
      setzen({ ...design });
      const hier = cockpit();
      expect(hier).not.toContain("fällig");
      for (const f of AUS_FORMEN) {
        setzen({ ...f, ...design });
        expect(cockpit()).toBe(hier);
        expect(teamLesbarZusatz("offen", daten())).toBe("");
      }
    }
  });
});

// ---------------------------------------------------------------- ③ Mein Zwilling MA : pas de faux 0
describe("③ Mein Zwilling MA : les tuiles d'un domaine pas lu", () => {
  const S = (x) => ({ schicht: [], aufgaben: [], betrifft: [], naechste: null, nichtLesbar: [], laedt: 0, ...x });
  const nullen = (h) => (h.match(/<b>0<\/b>/g) || []).length;
  it("clé AN : un domaine en lecture ou illisible → « nicht gemessen » au lieu de 0 ; tout lu → 0", () => {
    setzen({ [KEY]: "an" });
    for (const s of [S({ laedt: 1 }), S({ nichtLesbar: ["Dokumente"] })]) {
      const h = R(MaZwillingPremium, { s });
      expect(nullen(h)).toBe(0);
      expect((h.match(/nicht gemessen/g) || []).length).toBeGreaterThanOrEqual(2);
    }
    expect(nullen(R(MaZwillingPremium, { s: S({}) }))).toBe(2);
  });
  it("clé AUS (trois formes) : l'écran d'hier à l'octet (0)", () => {
    setzen({});
    const hier = R(MaZwillingPremium, { s: S({ laedt: 1 }) });
    expect(nullen(hier)).toBe(2);
    for (const f of AUS_FORMEN) { setzen(f); expect(R(MaZwillingPremium, { s: S({ laedt: 1 }) })).toBe(hier); }
  });
});
