// ============================================================
//  FAUTE-A2-droits-04 (mineur, audit A2 droits 13.11.2026) — le menu AVANT la table.
//  Sans table lue, chaque vue prenait le standard du CODE (QM : lohn, diagnose …).
//  SOLL, sous l'interrupteur AUS `rechte:menue_erst_nach_tabelle` (retrait de vue) :
//  EIN = fermé tant que la table n'est pas lue (sauf master, « Mein Konto » reste) ;
//  lecture en échec ou table vide → le standard d'aujourd'hui (jamais un menu vide) ;
//  AUS = comme avant. Rouge sur ee18deeb2c : les cas EIN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

let S, R;
const frisch = async () => { vi.resetModules(); S = await import("../../lib/rechteSpeicher.js"); R = await import("../../lib/roles.js"); };
const ein = (an) => S.setMenueSchalterLeser && S.setMenueSchalterLeser((d) => an && d === "rechte:menue_erst_nach_tabelle");
const TABELLE = [{ rolle: "qualitaetsmanagement", permission: "ansicht.plan" }, { rolle: "administrator", permission: "ansicht.lohn" }];
beforeEach(frisch);

describe("A2-droits-04 : le menu avant la lecture de la table", () => {
  it("AUS (standard) : table pas lue → le standard du code, comme avant", () => {
    ein(false);
    expect(S.ansichtOffen("lohn", "qm")).toBe(null);
    expect(R.ansichtenVon("qm")).toEqual(R.DISPO_ALLOW.qm.filter(Boolean));
  });
  it("EIN : table pas encore lue → aucune vue à droit pour le QM ; « Mein Konto » reste", () => {
    ein(true);
    expect(S.ansichtOffen("lohn", "qm")).toBe(false);
    expect(S.ansichtOffen("diagnose", "qm")).toBe(false);
    const v = R.ansichtenVon("qm");
    expect(v).not.toContain("lohn");
    if (R.DISPO_ALLOW.qm.includes("konto")) expect(v).toContain("konto");
  });
  it("EIN, cas contraire : l'Administrator garde le standard (jamais d'auto-verrou)", () => {
    ein(true);
    expect(S.ansichtOffen("lohn", "master")).toBe(null);
  });
  it("EIN, condition M1 : la lecture échoue sans table gardée → le standard d'aujourd'hui", () => {
    ein(true);
    expect(S.rechteLesungFehlt()).toBe(true);
    expect(S.ansichtOffen("lohn", "qm")).toBe(null);
    expect(R.ansichtenVon("qm").length).toBeGreaterThan(0);
  });
  it("EIN, condition M1 : table vide → le standard, jamais un menu vide", () => {
    ein(true);
    S.setRechteZeilen([]);
    expect(S.ansichtOffen("lohn", "qm")).toBe(null);
  });
  it("EIN : table lue → la table juge, comme toujours", () => {
    ein(true);
    S.setRechteZeilen(TABELLE);
    expect(S.ansichtOffen("plan", "qm")).toBe(true);
    expect(S.ansichtOffen("lohn", "qm")).toBe(false);
    expect(S.rechteLesungFehlt()).toBe(false);   // une table est posée : l'échec d'une relecture ne rouvre rien
  });
  it("les fils : backendFlag pose le lecteur (seul « an » allume), rechte.js signale l'échec", () => {
    const b = readFileSync(fileURLToPath(new URL("../../data/backendFlag.js", import.meta.url)), "utf8");
    expect(b).toMatch(/setMenueSchalterLeser\(\(d\) => schalterAn\(d\) === true\)/);
    const r = readFileSync(fileURLToPath(new URL("../../lib/rechte.js", import.meta.url)), "utf8");
    expect(r).toMatch(/rechteStandNehmen\(konto, rollen\); rechteLesungFehlt\(\);/);
    expect(S.MENUE_SCHALTER).toBe("rechte:menue_erst_nach_tabelle");
  });
});
