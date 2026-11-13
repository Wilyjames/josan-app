// T34 · M3 · 12.11.2026 — banc « chiffres = sources » du tableau de bord métier.
// Rouge sur la 33a @bcf6e6d236 (le module n'existe pas), vert avec lui.
// Monde inventé (comptes et dates seulement, aucun nom, aucune donnée de paie).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ENTSCHEIDUNG_REGELN, entscheidungenFuer, zaehlerFuerMenue } from "../../../lib/entscheidungen.js";
import { METIER_KENNZAHLEN, METIER_ROLLEN, metierKennzahlen, faelligeAufgaben } from "../logik.js";
import CockpitMetier, { CockpitMetierAnsicht } from "../CockpitMetier.jsx";
import { cockpitMetierAn, COCKPIT_METIER_SCHALTER } from "../schalter.js";

const JETZT = "2026-11-12T08:00:00.000Z";
const regel = (id) => ENTSCHEIDUNG_REGELN.find((r) => r.regel === id);

/** Un monde où CHAQUE règle affichée lit un compte distinct (sa première source). */
function weltMitZahlen(profil, start = 3) {
  const w = { jetzt: JETZT }; const soll = {};
  METIER_KENNZAHLEN[profil].forEach((k, i) => { const q = regel(k.regel).quellen[0]; w[q] = start + i; soll[k.regel] = start + i; });
  return { w, soll };
}

describe("T34 chiffres = sources", () => {
  it("les quatre métiers, 4 à 6 indicateurs chacun, tous atteints avec les droits d'aujourd'hui", () => {
    expect([...METIER_ROLLEN].sort()).toEqual(["lnb", "lohn", "material", "verwaltung"]);
    for (const p of METIER_ROLLEN) {
      const n = METIER_KENNZAHLEN[p].length;
      expect(n).toBeGreaterThanOrEqual(4); expect(n).toBeLessThanOrEqual(6);
      const atteint = new Set(entscheidungenFuer(p, {}).map((e) => e.regel));
      for (const k of METIER_KENNZAHLEN[p]) expect(atteint.has(k.regel), `${p}:${k.regel}`).toBe(true);
      expect(metierKennzahlen(p, { jetzt: JETZT }).length).toBe(n);
    }
  });

  it("chaque tuile = le compte de sa source", () => {
    for (const p of METIER_ROLLEN) {
      const { w, soll } = weltMitZahlen(p);
      const ist = Object.fromEntries(metierKennzahlen(p, w).map((k) => [k.regel, k.wert]));
      expect(ist).toEqual(soll);
    }
  });

  it("la somme des tuiles d'un écran = la pastille du menu (zaehlerFuerMenue, même Stichtag)", () => {
    for (const p of METIER_ROLLEN) {
      const { w } = weltMitZahlen(p, 2);
      const proZiel = {};
      for (const k of metierKennzahlen(p, w)) proZiel[k.ziel] = (proZiel[k.ziel] || 0) + k.wert;
      const menue = zaehlerFuerMenue(p, w, { abStichtag: true });
      for (const [ziel, n] of Object.entries(proZiel)) expect(menue[ziel], `${p}:${ziel}`).toBe(n);
    }
  });

  it("une liste nommée : un cas par objet ; un cas d'avant le Stichtag ne compte pas (comme la pastille)", () => {
    const w = { jetzt: JETZT, lnFehlt: [
      { name: "BAU A", tag: "2026-10-20" }, { name: "BAU B", tag: "2026-11-10" }, { name: "BAU C", tag: "2026-11-11" }] };
    const ln = metierKennzahlen("lnb", w).find((k) => k.regel === "ln_fehlt");
    expect(ln.wert).toBe(2);
    expect(zaehlerFuerMenue("lnb", w, { abStichtag: true }).ln).toBe(2);
  });

  it("source muette → null (« — »), jamais 0 ; source lue à 0 → 0", () => {
    for (const p of METIER_ROLLEN) for (const k of metierKennzahlen(p, { jetzt: JETZT })) expect(k.wert).toBeNull();
    const k = metierKennzahlen("material", { jetzt: JETZT, materialNichtBereit: 0 }).find((x) => x.regel === "material_nicht_bereit");
    expect(k.wert).toBe(0);
    const html = renderToStaticMarkup(<CockpitMetierAnsicht kennzahlen={[{ regel: "x", wort: "X", wert: null, ziel: "ln" }]} aufgaben={[]} />);
    expect(html).toContain("—");
  });

  it("un autre profil n'a pas de tableau métier (aucun droit élargi)", () => {
    for (const p of ["teamleiter", "einsatzleiter", "ma", "gf", ""]) expect(metierKennzahlen(p, { jetzt: JETZT })).toEqual([]);
  });

  it("tâches dues = mes Aufgaben ouvertes dont la Frist est aujourd'hui ou passée", () => {
    const todos = [
      { id: "1", besitzerRolle: "lohn", status: "offen", titel: "T1", deadline: "2026-11-12T09:00:00" },
      { id: "2", besitzerRolle: "lohn", status: "in_arbeit", titel: "T2", deadline: "2026-11-05T09:00:00" },
      { id: "3", besitzerRolle: "lohn", status: "offen", titel: "T3", deadline: "2026-11-13T09:00:00" },
      { id: "4", besitzerRolle: "lohn", status: "erledigt", titel: "T4", deadline: "2026-11-01T09:00:00" },
      { id: "5", besitzerRolle: "material", status: "offen", titel: "T5", deadline: "2026-11-01T09:00:00" },
      { id: "6", besitzerId: "konto-x", status: "offen", titel: "T6", deadline: "2026-11-11T09:00:00" },
      { id: "7", besitzerRolle: "lohn", status: "offen", titel: "T7" },
    ];
    const f = faelligeAufgaben(todos, { rolle: "lohn", id: "konto-x", heute: "2026-11-12" });
    expect(f.map((a) => a.id)).toEqual(["2", "6", "1"]);
  });

  it("interrupteur AUS par défaut : rien ne se monte", () => {
    expect(COCKPIT_METIER_SCHALTER).toBe("cockpit:metier");
    expect(cockpitMetierAn()).toBe(false);
    expect(renderToStaticMarkup(<CockpitMetier drole="lohn" welt={{ jetzt: JETZT }} />)).toBe("");
    expect(renderToStaticMarkup(<CockpitMetier drole="teamleiter" welt={{}} an />)).toBe("");
  });

  it("la vue affiche les chiffres de la source, en lecture seule", () => {
    const { w, soll } = weltMitZahlen("verwaltung");
    const html = renderToStaticMarkup(<CockpitMetierAnsicht kennzahlen={metierKennzahlen("verwaltung", w)} aufgaben={[]} />);
    for (const [r, n] of Object.entries(soll)) expect(html).toMatch(new RegExp(`data-kennzahl="${r}"[^]*?data-wert="${n}"`));
    expect(html).not.toMatch(/<(input|textarea|select|form)\b/);
    expect(html).toContain('data-nur-lesen="1"');
  });
});
