// ============================================================
//  ZERO-AUS edge · G38 (12.11.2026) — la garde serveur 20261111429880
//  (trg_08_g38_eine_fiche_ein_konto, interrupteur konto.eine_fiche_ein_konto)
//  refuse en 23505 / hint « akte_hat_konto » un 2e compte actif et ouvert sur une
//  fiche. setActive et kontoUmhaengen rendaient alors le 500 neutre « Datenbankfehler » ;
//  ils rendent le 409 lisible déjà connu de l'écran. Toute autre panne : 500 inchangé.
//  Joue le code LIVRÉ (harnais m2-s-edge). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { welt, ruf, GF2, MA } from "./_konten.js";

const G38 = { code: "23505", hint: "akte_hat_konto", message: "G38 : Personalakte hat bereits ein offenes aktives Konto" };
const ANDERS = { code: "23505", hint: "", message: "duplicate key value violates unique constraint \"geheim_idx\"" };

describe("G38 · le refus de la garde se lit en 409", () => {
  it("setActive (réactivation d'un doublon) : 409 akte_hat_konto, texte lisible", async () => {
    const w = Object.assign(welt(), { profilFehlerObj: G38 });
    const r = await ruf(w, { action: "setActive", userId: GF2, aktiv: true }, "J-ADMIN");
    expect(r.status).toBe(409);
    const j = await r.json();
    expect(j).toEqual({ error: "Diese Personalakte hat bereits ein Konto — erst jenes Konto lösen oder löschen.", grund: "akte_hat_konto" });
  });
  it("kontoUmhaengen (compte MA vers une fiche libre aux yeux de l'edge, tenue pour la garde) : 409 akte_hat_konto", async () => {
    const w = Object.assign(welt(), { profilFehlerObj: G38 });
    const r = await ruf(w, { action: "kontoUmhaengen", userId: MA, mitarbeiter_id: "m77" }, "J-ADMIN");
    expect(r.status).toBe(409);
    expect((await r.json()).grund).toBe("akte_hat_konto");
  });
  it("une autre panne 23505 reste le 500 neutre, sans texte brut", async () => {
    const w = Object.assign(welt(), { profilFehlerObj: ANDERS });
    const r = await ruf(w, { action: "setActive", userId: GF2, aktiv: true }, "J-ADMIN");
    expect(r.status).toBe(500);
    const j = await r.json();
    expect(j.grund).toBe("datenbank");
    expect(JSON.stringify(j)).not.toMatch(/geheim_idx/);
  });
});
