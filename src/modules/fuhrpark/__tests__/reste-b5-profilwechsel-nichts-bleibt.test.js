// ============================================================
//  RESTE-NON-FAIT-1112 · B5 — PREUVE (M2.reste-partiel, 12.11.2026).
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md ~l.3234-3256), mot pour mot :
//    « Grand scénario n°18 — Fonction multi-profils. Compte MULTI-01 :
//      Fuhrpark + Kraftstoff. Passer de l'un à l'autre sans logout.
//      Vérifier : menu / droits / filtres / notifications / état de l'écran.
//      Aucune permission du premier profil ne doit rester artificiellement
//      active dans le second. »
//  Le banc joue un compte aux deux profils, Fuhrpark puis Kraftstoff puis
//  retour, sur les autorités RÉELLES :
//   · menu          : lib/roles.js ansichtenVon (mémorisé : on vérifie qu'un
//                     aller-retour ne mélange pas les listes) ;
//   · droits        : darfSchreiben + la porte du magasin Fuhrpark (speichern)
//                     appelée avec le profil actif, l'akteur portant les DEUX
//                     profils du compte (droles) ;
//   · notifications : notifications/logic.js wirdGeliefert, même kontoId ;
//   · état de l'écran / filtres : le geste « Profil wechseln » (App.jsx
//     zurProfilwahl) efface le profil, vide la session et passe à l'écran de
//     choix ; la Dispo ne se rend QUE sur l'écran « dispo » — elle est donc
//     démontée, avec tout son état (vue, filtres, sélection) ; l'acteur du
//     Verlauf suit la session.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ansichtenVon, darfSchreiben } from "../../../lib/roles.js";
import { wirdGeliefert } from "../../notifications/logic.js";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const APP = fs.readFileSync(path.resolve(HIER, "../../../legacy/App.jsx"), "utf8");
const KONTO = "konto-multi-01";
const DROLES = ["fuhrpark", "kraftstoff"];
const who = (drole) => ({ art: "dispo", drole, kontoId: KONTO });

describe("B5 · multi-profils Fuhrpark ↔ Kraftstoff : rien du premier ne reste actif dans le second", () => {
  it("menu : chaque profil a SON menu, l'aller-retour ne mélange rien", () => {
    const fp1 = ansichtenVon("fuhrpark"), ks = ansichtenVon("kraftstoff"), fp2 = ansichtenVon("fuhrpark");
    expect(fp1).toContain("fahrgemeinschaft");
    expect(ks).not.toContain("fahrgemeinschaft");     // vue propre au profil Fuhrpark
    expect(ks).toContain("fuel");
    expect(fp1).not.toContain("fuel");                // vue propre au profil Kraftstoff
    expect(fp2).toEqual(fp1);
    expect(ansichtenVon("kraftstoff")).toEqual(ks);
  });

  it("droits : l'écriture Fuhrpark n'existe que dans le profil Fuhrpark", () => {
    expect(darfSchreiben("fuhrpark", "fuhrpark")).toBe(true);
    expect(darfSchreiben("fuhrpark", "kraftstoff")).toBe(false);
    expect(darfSchreiben("kraftstoff", "kraftstoff")).toBe(true);
    expect(darfSchreiben("kraftstoff", "fuhrpark")).toBe(false);
  });

  describe("droits à la porte du magasin", () => {
    beforeEach(async () => {
      for (const k of Object.keys(MEM)) delete MEM[k];
      setDemo(true); setGlobalDemo(false); _resetDemo();
      await sSet(FUHRPARK_KEY, { fahrzeuge: [{ id: "fz-m1", kennzeichen: "P-MULTI 1", typ: "auto", tuevBis: "2028-01-01", status: "verfuegbar" }],
        zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [], fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [], einstellungen: {} });
    });
    it("passé en Kraftstoff, le compte (qui porte AUSSI Fuhrpark) ne peut plus écrire le Fuhrpark ; revenu en Fuhrpark, il le peut", async () => {
      setVerlaufAkteur({ name: "MULTI-01", rolle: "fuhrpark", drole: "fuhrpark", droles: DROLES });
      await expect(fuhrparkRepository.speichern({ id: "fz-m1", kennzeichen: "P-MULTI 1", typ: "auto", tuevBis: "2028-02-01", rolle: "fuhrpark" })).resolves.toBeTruthy();
      setVerlaufAkteur({ name: "MULTI-01", rolle: "kraftstoff", drole: "kraftstoff", droles: DROLES });
      await expect(fuhrparkRepository.speichern({ id: "fz-m1", kennzeichen: "P-MULTI 1", typ: "auto", tuevBis: "2028-03-01", rolle: "kraftstoff" }))
        .rejects.toThrow(/Kein Schreibrecht „Fuhrpark“|Keine Berechtigung: Rolle „Kraftstoff/);
      setVerlaufAkteur({ name: "MULTI-01", rolle: "fuhrpark", drole: "fuhrpark", droles: DROLES });
      await expect(fuhrparkRepository.speichern({ id: "fz-m1", kennzeichen: "P-MULTI 1", typ: "auto", tuevBis: "2028-04-01", rolle: "fuhrpark" })).resolves.toBeTruthy();
    });
  });

  it("notifications : la cloche d'un profil n'apparaît pas dans l'autre (même compte)", () => {
    const anFp = { id: "n1", an: "dispo:fuhrpark", typ: "fuhrpark_info", ziel: { view: "fzliste" } };
    const anKs = { id: "n2", an: "dispo:kraftstoff", typ: "kraftstoff_info", ziel: { view: "fuel" } };
    expect(wirdGeliefert(anFp, who("fuhrpark"))).toBe(true);
    expect(wirdGeliefert(anFp, who("kraftstoff"))).toBe(false);
    expect(wirdGeliefert(anKs, who("kraftstoff"))).toBe(true);
    expect(wirdGeliefert(anKs, who("fuhrpark"))).toBe(false);
  });

  it("état de l'écran et filtres : « Profil wechseln » vide la session et démonte la Dispo ; l'acteur suit la session", () => {
    const geste = APP.match(/const zurProfilwahl=\(\)=>\{([\s\S]*?)\};/);
    expect(geste, "le geste « Profil wechseln » (zurProfilwahl) existe").toBeTruthy();
    expect(geste[1]).toMatch(/sessionStorage\.removeItem\(droleKey\)/);   // le profil choisi est oublié
    expect(geste[1]).toMatch(/setSession\(null\)/);                        // plus de session
    expect(geste[1]).toMatch(/setScreen\("profilwahl"\)/);                 // écran de choix
    // la Dispo (vue, filtres, sélection : son état React) ne vit que sur l'écran « dispo »
    const dispoRendus = APP.match(/\{[^{}\n]*<Dispo \{\.\.\.shared\}/g) || [];
    expect(dispoRendus.length).toBeGreaterThan(0);
    for (const r of dispoRendus) expect(r).toMatch(/screen==="dispo"/);
    // l'acteur du Verlauf (droits jugés aux portes) est reposé à chaque session, avec SON drole
    expect(APP).toMatch(/if\(!session\)\{setVerlaufAkteur\(null\);return;\}/);
    expect(APP).toMatch(/rolle:session\.drole\|\|"dispo",drole:session\.drole\|\|""/);
  });
});
