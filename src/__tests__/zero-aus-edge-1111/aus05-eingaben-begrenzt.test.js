// ============================================================
//  ZERO-AUS edge · AUS-05 (audit serveur 11.11.2026, durcissement) —
//   · redirectTo (invite / reinvite / resetPassword) : bornée à la liste
//     blanche des origines de l'app (celle du CORS s2:cors), plus seulement
//     en longueur ;
//   · mitarbeiter_id de kontoUmhaengen : identifiant de fiche (≤ 128 signes,
//     [A-Za-z0-9_.:-]), refusé en 400 AVANT toute lecture.
//  Joue le code LIVRÉ (harnais m2-s-edge). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { welt, ruf, MA, zaehle } from "./_konten.js";

const reinvite = (redirectTo) => ({ action: "reinvite", email: "ma.erfunden@x.invalid", redirectTo });
function offeneWelt() {
  const w = welt();
  w.auth.find((a) => a.id === MA).email_confirmed_at = null;
  w.authAdmin.resetPasswordForEmail = async () => ({ error: null });
  return w;
}

describe("AUS-05 · redirectTo en liste blanche", () => {
  it("les origines de l'app (et un chemin derrière) passent", async () => {
    for (const r of ["https://josan-cockpit.de", "https://www.josan-cockpit.de/", "https://josan-app-staging.josan-cockpit.workers.dev",
      "capacitor://localhost", "https://localhost", "http://localhost:5173", "http://127.0.0.1:4173/konto", ""]) {
      const w = offeneWelt();
      expect((await ruf(w, reinvite(r), "J-ADMIN")).status, r).toBe(200);
    }
  });
  it("une origine étrangère : 400 « eingabe_redirect », aucun envoi", async () => {
    for (const r of ["https://boese.example", "https://josan-cockpit.de.boese.example", "https://josan-cockpit.de@boese.example/",
      "https://x.josan-cockpit.workers.dev", "http://localhost.boese.example", "javascript:alert(1)", "//boese.example", "https://josan-cockpit.de:8443"]) {
      for (const action of ["invite", "reinvite", "resetPassword"]) {
        const w = offeneWelt();
        const body = action === "invite" ? { action, email: "neu.erfunden@x.invalid", role: "disposition", drole: "lohn", redirectTo: r }
          : action === "reinvite" ? reinvite(r) : { action, email: "ma.erfunden@x.invalid", redirectTo: r };
        const res = await ruf(w, body, "J-ADMIN");
        expect(res.status, action + " " + r).toBe(400);
        expect((await res.json()).grund).toBe("eingabe_redirect");
        expect(zaehle(w, (l) => l.art === "auth" && ["resetPasswordForEmail", "inviteUserByEmail"].includes(l.name))).toBe(0);
      }
    }
  });
});

describe("AUS-05 · mitarbeiter_id de kontoUmhaengen bornée", () => {
  it("formes refusées : 400 avant toute lecture de profil ciblée", async () => {
    for (const mitarbeiter_id of ["x".repeat(129), "m01, m02", "m01)", "a b", { id: "m01" }, ["m01"], "ä01"]) {
      const w = welt();
      const r = await ruf(w, { action: "kontoUmhaengen", userId: MA, mitarbeiter_id }, "J-ADMIN");
      expect(r.status, JSON.stringify(mitarbeiter_id)).toBe(400);
      expect((await r.json()).grund).toBe("eingabe_mitarbeiter_id");
      expect(zaehle(w, (l) => l.art === "from" && l.op !== "select")).toBe(0);
    }
  });
  it("formes réelles (m01, base36, anna-a, uuid, 128 signes) : acceptées par la porte", async () => {
    for (const mitarbeiter_id of ["n01", "w3a8s42", "anna-a", "00000000-0000-4000-8000-0000000a0001", "y".repeat(128), 42]) {
      const w = welt();
      const r = await ruf(w, { action: "kontoUmhaengen", userId: MA, mitarbeiter_id }, "J-ADMIN");
      expect(r.status, String(mitarbeiter_id)).toBe(200);
    }
  });
});
