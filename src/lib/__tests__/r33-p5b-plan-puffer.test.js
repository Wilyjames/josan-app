// ============================================================
//  R3.3 · PERF P5b (27.10.2026) — CE QUE LE PLAN RECALCULAIT À CHAQUE FOIS.
//  Profil CPU de Staging (master, CPU×4, Deploy-Agent), phases boot et plan :
//    verwaltung/logic.js:27 tageBis      193 ms (← maPlanbar ← bedarfsprognose ← App.jsx useMemo)
//    lib/funktionen.js:27   gross        188 ms (← funktionsCode, partout)
//    App.jsx (--wm-kopf-oben)            715 ms (variable posée sur :root à chaque semaine)
//   ① tageBis : même nombre qu'avant (dates invalides, objets Date, changement
//     d'heure) ; l'échéance déjà lue n'est plus recalculée (ROUGE SANS LE
//     CORRECTIF : deux setHours par appel au lieu d'un) ;
//   ② gross / funktionsCode : même code qu'avant ; la chaîne déjà vue ne repasse
//     pas par toUpperCase (ROUGE SANS LE CORRECTIF) ;
//   ③ la variable --wm-kopf-oben ne se pose que si la hauteur a changé ;
//   ④ statistik periodenKey (cockpit, 232 ms) : même clé, la date ISO vue une
//     fois n'est plus re-analysée (ROUGE SANS LE CORRECTIF).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { tageBis } from "../../modules/verwaltung/logic.js";
import { funktionsCode } from "../funktionen.js";
import { periodenKey, inPeriode } from "../../modules/statistik/logic.js";

afterEach(() => vi.restoreAllMocks());

const vorherTageBis = (iso, now = new Date()) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d)) return null;
  const d0 = new Date(d); d0.setHours(0, 0, 0, 0);
  const n0 = new Date(now); n0.setHours(0, 0, 0, 0);
  return Math.round((d0 - n0) / 86400000);
};

describe("R3.3 P5b · plan : tageBis, gross, --wm-kopf-oben", () => {
  it("① tageBis : même nombre ; l'échéance lue une fois", () => {
    const jetzt = [new Date(2026, 9, 27, 15), new Date(2026, 2, 28, 23, 30), new Date(2026, 9, 25, 1)];
    const faelle = ["2026-10-27", "2026-10-30T22:00:00Z", "2026-03-29", "2026-10-25T00:30:00", "kaputt", "", null,
      new Date(2026, 11, 24), 1793000000000];
    for (const n of jetzt) for (const f of faelle) {
      expect(tageBis(f, n), String(f)).toBe(vorherTageBis(f, n));
      expect(tageBis(f, n), String(f) + " (2e)").toBe(vorherTageBis(f, n));
    }
    const iso = "2027-01-15T08:00:00Z";
    tageBis(iso, jetzt[0]);
    const spion = vi.spyOn(Date.prototype, "setHours");
    tageBis(iso, jetzt[0]);
    expect(spion).toHaveBeenCalledTimes(1);   // seul « maintenant » se recale
  });

  it("② funktionsCode : même code ; la chaîne vue ne repasse pas par toUpperCase", () => {
    const f = ["150 SA", "150", "150-SA", "  sakra ", "302 SAS/BE", "Helfer", "", null, "999 xyz"];
    const erst = f.map((x) => funktionsCode(x));
    expect(f.map((x) => funktionsCode(x))).toEqual(erst);
    const spion = vi.spyOn(String.prototype, "toUpperCase");
    for (let i = 0; i < 50; i++) funktionsCode("  sakra ");
    expect(spion).not.toHaveBeenCalled();
  });

  it("③ --wm-kopf-oben : posée seulement quand la hauteur change", () => {
    const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain('if(st.getPropertyValue("--wm-kopf-oben")!==h)st.setProperty("--wm-kopf-oben",h);');
    expect(APP).not.toContain('document.documentElement.style.setProperty("--wm-kopf-oben",mb.offsetHeight+"px")');
  });

  it("④ periodenKey : même clé ; la date vue ne repasse pas par le calcul de semaine", () => {
    const isos = ["2026-01-01", "2026-12-31T23:30:00Z", "2026-03-29T01:30:00", "2027-01-03", "kaputt", ""];
    for (const p of ["tag", "woche", "monat", "jahr"]) for (const iso of isos) {
      const a = periodenKey(iso, p);
      expect(periodenKey(iso, p)).toBe(a);
      if (iso && !isNaN(new Date(iso))) expect(periodenKey(new Date(iso), p)).toBe(a);
    }
    expect(inPeriode("2026-10-27", "woche", "2026-10-26")).toBe(true);
    periodenKey("2026-06-15T10:00:00Z", "woche");
    const spion = vi.spyOn(Date.prototype, "setDate");
    for (let i = 0; i < 20; i++) periodenKey("2026-06-15T10:00:00Z", "woche");
    expect(spion).not.toHaveBeenCalled();
  });
});
