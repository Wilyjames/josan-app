// ============================================================
//  A6 (train 41, DROITS-LIB, 14.11.2026) — LA COLONNE « MITARBEITER » DE L'ÉCRAN DES DROITS (K1-MA-SCHUTZ, QCM S1.b).
//  Repris de fix/ma-schutz-mitarbeiter @fbbecbd607 (w4/k1-ma-schutz-spalte.test.jsx), réécrit sous l'interrupteur
//  read_from["ma:schutz_kontoart"] = "an" (A5, 20261113433010).
//   ⓪ AUS (aujourd'hui) : la colonne Mitarbeiter est comme les autres — aucun Haken de plus verrouillé.
//   ① AN · Alle Rechte · Mitarbeiter : verrouillé sauf les droits prévus ; un Haken posé reste abwählbar (Aufräumen).
//   ② AN · toute autre colonne : rien de plus verrouillé qu'avant.
//   ③ AN · Module je Profil · Mitarbeiter : un module sans accès est verrouillé (sauf prévu) ; Teamleiter libre.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import RechteMatrix, { ROLLEN } from "../../modules/rechte/RechteMatrix.jsx";
import ModuleJeProfil from "../../modules/rechte/ModuleJeProfil.jsx";
import { rechteKatalog } from "../../lib/rechteKatalog.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { modulListe } from "../../lib/rechteModule.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { maSpalteGesperrt, maSchutzAn } from "../../lib/rechteMaSpalte.js";

const KATALOG = rechteKatalog();
const VORGESEHEN = KATALOG.filter((e) => e.standard.includes("mitarbeiter")).map((e) => e.recht);
const haken = (h, d) => Object.fromEntries([...h.matchAll(/<input type="checkbox" data-anker="recht\.([^"]+)\.([a-z]+)"([^>]*)>/g)]
  .filter((m) => m[2] === d).map((m) => [m[1], { an: /checked=""/.test(m[3]), gesperrt: /disabled=""/.test(m[3]) }]));
const matrix = (d) => renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: d }));
const felder = (d) => [...renderToStaticMarkup(createElement(ModuleJeProfil, { rolleStart: d }))
  .matchAll(/<[a-z]+[^>]*data-anker="module\.([a-z_]+)\.([a-z]+)"[^>]*>/g)].filter((m) => m[2] === d)
  .map((m) => ({ ansicht: m[1], gesperrt: /\sdisabled=""/.test(m[0]) }));
const AN = () => schalterLeserSetzen(() => ({ "ma:schutz_kontoart": "an" }));
const ALT_MA = [{ rolle: "administrator", permission: "ansicht.plan" }, { rolle: "mitarbeiter", permission: "ansicht.plan" },
  { rolle: "administrator", permission: "sonder.verdienst_eigen" }];

afterEach(() => { setRechteZeilen([]); schalterLeserSetzen(null); });

describe("A6 · la colonne « Mitarbeiter » (ma:schutz_kontoart)", () => {
  it("⓪ AUS : la colonne Mitarbeiter verrouille exactement comme une autre colonne", () => {
    expect(maSchutzAn()).toBe(false);
    expect(maSpalteGesperrt("mitarbeiter", "schreiben.plan")).toBe(false);
    setRechteZeilen(ALT_MA);
    const h = haken(matrix("mitarbeiter"), "mitarbeiter");
    expect(Object.keys(h).length).toBe(KATALOG.length);
    expect(Object.entries(h).filter(([, x]) => x.gesperrt && !x.an).map(([r]) => r).filter((r) => r !== "rechte.write")).toEqual([]);
    expect(matrix("mitarbeiter")).not.toContain('data-anker="rechte.ma-gesperrt"');
    const ma = felder("mitarbeiter");
    expect(ma.length).toBe(modulListe().length);
    expect(ma.filter((f) => f.gesperrt)).toEqual([]);
  });

  it("① AN · Alle Rechte · Mitarbeiter : verrouillé sauf les prévus ; un Haken posé reste abwählbar", () => {
    AN(); expect(VORGESEHEN).toContain("sonder.verdienst_eigen");
    setRechteZeilen(ALT_MA);
    const html = matrix("mitarbeiter"); const h = haken(html, "mitarbeiter");
    expect(Object.keys(h).length).toBe(KATALOG.length);
    expect(Object.entries(h).filter(([, x]) => !x.gesperrt).map(([r]) => r).sort()).toEqual([...VORGESEHEN, "ansicht.plan"].sort());
    expect(h["ansicht.plan"]).toEqual({ an: true, gesperrt: false });
    expect(h["schreiben.plan"]).toEqual({ an: false, gesperrt: true });
    expect(h["sonder.verdienst_eigen"]).toEqual({ an: false, gesperrt: false });
    expect(html).toContain('data-anker="rechte.ma-gesperrt"');
  });

  it("② AN · toute autre colonne : rien de plus verrouillé qu'avant", () => {
    AN(); setRechteZeilen([{ rolle: "administrator", permission: "ansicht.plan" }]);
    for (const d of ROLLEN.filter((x) => x !== "mitarbeiter")) {
      const h = haken(matrix(d), d);
      expect(Object.keys(h).length, d).toBe(KATALOG.length);
      expect(Object.entries(h).filter(([, x]) => x.gesperrt && !x.an).map(([r]) => r).filter((r) => r !== "rechte.write"), d).toEqual([]);
      expect(matrix(d), d).not.toContain('data-anker="rechte.ma-gesperrt"');
    }
  });

  it("③ AN · Module je Profil · Mitarbeiter : module sans accès verrouillé (sauf prévu) ; Teamleiter libre", () => {
    AN(); setRechteZeilen([{ rolle: "administrator", permission: "ansicht.plan" }]);
    const ma = felder("mitarbeiter");
    expect(ma.length).toBe(modulListe().length);
    expect(ma.filter((f) => !f.gesperrt).map((f) => f.ansicht)).toEqual(
      modulListe().filter((m) => VORGESEHEN.includes("ansicht." + m.ansicht)).map((m) => m.ansicht));
    const tl = felder("teamleiter");
    expect(tl.length).toBe(modulListe().length);
    expect(tl.filter((f) => f.gesperrt)).toEqual([]);
  });

  it("③ bis AN · un module que le Mitarbeiter a déjà reste modifiable (retirer reste possible)", () => {
    AN(); setRechteZeilen([{ rolle: "administrator", permission: "ansicht.plan" }, { rolle: "mitarbeiter", permission: "ansicht.plan" }]);
    const plan = felder("mitarbeiter").find((f) => f.ansicht === "plan");
    expect(plan, "module plan présent").toBeTruthy();
    expect(plan.gesperrt).toBe(false);
  });
});
