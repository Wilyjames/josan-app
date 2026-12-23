// ============================================================
//  R3.2 (27.10.2026, Koordinator) — LE REJEU DU JOURNAL DES CASCADES NE PART
//  QUE D'UNE SESSION QUI ÉCRIT `plan`.
//
//  OfflineLeiste rejouait le journal partagé au démarrage de TOUTE session ;
//  une session sans `plan` recevait des refus de la base. La porte est
//  demandée avant (kaskadenNachholenErlaubt), et l'arrivée de l'acteur relance.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { kaskadenNachholenErlaubt } from "../baustelleCascade.js";
import { setVerlaufAkteur } from "../verlauf.js";
import { setSchreibRechteAktuell, SCHREIB_BEREICHE } from "../roles.js";

afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("R3.2 · Kaskaden-Journal nur mit Plan-Recht nachspielen", () => {
  it("les profils du standard `plan` rejouent, les autres non", () => {
    for (const d of ["master", "chefin", "einsatzleiter", "teamleiter", "lohn", "kraftstoff", "qm", "lnb"]) {
      setVerlaufAkteur({ name: "X", rolle: d, drole: d });
      expect(kaskadenNachholenErlaubt(), d).toBe(SCHREIB_BEREICHE.plan.standard.includes(d));
    }
  });

  it("Mitarbeiter, acteur absent ou sans profil : pas de rejeu", () => {
    setVerlaufAkteur({ name: "Anna", rolle: "mitarbeiter", drole: "mitarbeiter" });
    expect(kaskadenNachholenErlaubt()).toBe(false);
    setVerlaufAkteur(null);
    expect(kaskadenNachholenErlaubt()).toBe(false);
    expect(kaskadenNachholenErlaubt({ name: "Y", drole: "" })).toBe(false);
  });

  it("la surcharge des Schreibrechte compte, comme à l'écran", () => {
    setVerlaufAkteur({ name: "L", rolle: "lohn", drole: "lohn" });
    expect(kaskadenNachholenErlaubt()).toBe(false);
    setSchreibRechteAktuell({ plan: ["master", "lohn"] });
    expect(kaskadenNachholenErlaubt()).toBe(true);
  });

  // HOTFIX 06.11.2026 (incident staging) : la barre ne REJOUE plus rien — elle lit l'avis
  //  « Löschung unterbrochen – prüfen » ; la porte est demandée AVANT cette lecture, dans
  //  `offeneKaskadenHinweise`, et la reprise n'est plus qu'un clic après l'aperçu.
  it("OfflineLeiste demande la porte AVANT de lire l'avis, et relit à l'arrivée de l'acteur", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/components/OfflineLeiste.jsx"), "utf8");
    const kern = fs.readFileSync(path.join(process.cwd(), "src/lib/baustelleCascade.js"), "utf8");
    const hinweise = kern.slice(kern.indexOf("export async function offeneKaskadenHinweise("));
    expect(hinweise.slice(0, hinweise.indexOf("return (await offeneKaskaden("))).toMatch(/kaskadenNachholenErlaubt\(akteur\)/);
    expect(src).toMatch(/aufAkteur\(\(\) => \{ resteLesen\(\); \}\)/);   // 23.12.2026 : la barre fait relire les faits (lib/loeschReste.js), qui passe par la même porte
    expect(fs.readFileSync(path.join(process.cwd(), "src/lib/loeschReste.js"), "utf8")).toMatch(/for \(const h of await offeneKaskadenHinweise\(akteur\)\)/);
    expect(src).not.toMatch(/baustelleKaskadenWiederaufnehmen\(/);
    expect(src).not.toMatch(/baustelleKaskadeWiederaufnehmen\(/);
    expect(fs.readFileSync(path.join(process.cwd(), "src/components/LoeschResteKarte.jsx"), "utf8").match(/baustelleKaskadeWiederaufnehmen\(/g)).toHaveLength(1);
  });
});
