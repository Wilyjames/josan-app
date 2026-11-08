// AUDIT-GFCOCKPIT/PROJEKTE PJ-01 (ROUGE attendu sur la prod 9af5ce11f et sur k3/deploy-t24d)
// Deux droits de la matrice (roles.js:1139 et :1574) :
//   nachtrag  « Nachträge einreichen »   standard master, chefin, projektmanager
//   projekte  « Projekte & Kataloge »    standard master, chefin, statistiker, projektmanager
// L'écran (ProjekteBereich.jsx:154) ouvre TOUT (projet, budget, Soll, catalogue,
// Nachträge) sur `nachtrag` ; le repository (repository.js:714 et :780) garde
// TOUT, Nachträge compris, sur `projekte`. Deux conséquences :
//  ① Statistiker (projekte oui, nachtrag non) : le circuit des Nachträge, que la
//    matrice lui refuse, passe à la porte (erfassen → Prüfung → eingereicht,
//    cloches GF/Statistik) ;
//  ② le même Statistiker voit « Projekte & Kataloge » grisé à l'écran alors que
//    la matrice le lui donne (droit réglé ≠ droit appliqué).
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository } from "../repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => setVerlaufAkteur(null));

describe("PJ-01 — « Nachträge einreichen » : une porte pour l'écran, une autre pour le magasin", () => {
  it("prémisse : la matrice refuse `nachtrag` au Statistiker et lui donne `projekte`", () => {
    expect(darfSchreiben("nachtrag", "statistiker")).toBe(false);
    expect(darfSchreiben("projekte", "statistiker")).toBe(true);
  });
  it("témoin : la porte du repository juge bien (Lohn refusé)", async () => {
    setVerlaufAkteur({ drole: "chefin", name: "GF (erfunden)" });
    const p = await projekteRepository.anlegen({ titel: "Projekt Y (erfunden)", kunde: "K" }, "GF (erfunden)");
    setVerlaufAkteur({ drole: "lohn", name: "Lohn (erfunden)" });
    await expect(projekteRepository.nachtragErfassen({ projektId: p.id, betreff: "x", betrag: 1 }, "Lohn (erfunden)")).rejects.toThrow();
  });
  it("① le Statistiker ne peut PAS saisir un Nachtrag (droit `nachtrag` absent)", async () => {
    setVerlaufAkteur({ drole: "chefin", name: "GF (erfunden)" });
    const p = await projekteRepository.anlegen({ titel: "Projekt X (erfunden)", kunde: "K" }, "GF (erfunden)");
    setVerlaufAkteur({ drole: "statistiker", name: "Stat (erfunden)" });
    await expect(projekteRepository.nachtragErfassen({ projektId: p.id, betreff: "Mehrstunden", betrag: 500 }, "Stat (erfunden)"))
      .rejects.toThrow(/Berechtigung|nicht schreiben/);
  });
  it("② l'écran ouvre « Projekte & Kataloge » à qui a le droit `projekte`", () => {
    const ecran = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(ecran).toMatch(/rechteDienst\.darf\("projekte", drole\)/);
  });
});
