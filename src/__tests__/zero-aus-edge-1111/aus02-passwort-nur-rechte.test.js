// ============================================================
//  ZERO-AUS edge · AUS-02 (audit serveur 11.11.2026, MAJEURE) — la GF pose un
//  mot de passe sur le compte d'une autre GF / du Lohn et se connecte à sa place.
//  Interrupteur app_config read_from["admin.passwort_nur_rechte"] :
//   · AUS (ou illisible) : comportement d'aujourd'hui, mot pour mot ;
//   · EIN : compte Disposition confirmé → rechte.write exigé (403 lisible) ;
//           Mitarbeiter, compte jamais confirmé, Administrator lui-même : comme avant.
//  Joue le code LIVRÉ (harnais m2-s-edge). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { welt, ruf, passwortGesetzt, ADMIN, GF2, LOHN, MA, NEU_DISPO, zaehle } from "./_konten.js";

const EIN = { "admin.passwort_nur_rechte": "ein" };
const setzen = (userId) => ({ action: "resetPassword", userId, newPassword: "Banc-Temp-Passwort-1" });

describe("AUS-02 · interrupteur AUS : comme aujourd'hui", () => {
  it("la GF pose un mot de passe sur une autre GF et sur le Lohn : 200, tracé", async () => {
    for (const ziel of [GF2, LOHN]) {
      const w = welt();
      const r = await ruf(w, setzen(ziel), "J-GF");
      expect(r.status).toBe(200);
      expect(passwortGesetzt(w)).toBe(1);
      expect(zaehle(w, (l) => l.art === "rpc" && l.name === "verlauf_anhaengen")).toBe(1);
    }
  });
  it("valeur autre que « ein », ou app_config illisible : AUS", async () => {
    for (const w of [welt({ schalter: { "admin.passwort_nur_rechte": "aus" } }), welt({ schalter: { "admin.passwort_nur_rechte": true } }), Object.assign(welt({ schalter: EIN }), { configFehler: true })]) {
      expect((await ruf(w, setzen(GF2), "J-GF")).status).toBe(200);
      expect(passwortGesetzt(w)).toBe(1);
    }
  });
});

describe("AUS-02 · interrupteur EIN", () => {
  it("GF → autre GF / Lohn (Dispo confirmé) : 403 lisible, rien écrit dans Auth", async () => {
    for (const ziel of [GF2, LOHN]) {
      const w = welt({ schalter: EIN });
      const r = await ruf(w, setzen(ziel), "J-GF");
      expect(r.status).toBe(403);
      const j = await r.json();
      expect(j.grund).toBe("passwort_nur_rechte");
      expect(j.error).toBe("Das Passwort eines Dispositions-Kontos setzt nur der Administrator.");
      expect(passwortGesetzt(w)).toBe(0);
      expect(w.journal.map((x) => x[1]).join("\n")).toMatch(/Passwort verweigert/);
    }
  });
  it("GF → Mitarbeiter : 200 (comme aujourd'hui)", async () => {
    const w = welt({ schalter: EIN });
    expect((await ruf(w, setzen(MA), "J-GF")).status).toBe(200);
    expect(passwortGesetzt(w)).toBe(1);
  });
  it("GF → compte Dispo jamais confirmé (invitation en suspens) : 200 (secours d'invitation)", async () => {
    const w = welt({ schalter: EIN });
    expect((await ruf(w, setzen(NEU_DISPO), "J-GF")).status).toBe(200);
    expect(passwortGesetzt(w)).toBe(1);
  });
  it("Administrator (rechte.write) → GF / Lohn : 200", async () => {
    for (const ziel of [GF2, LOHN]) {
      const w = welt({ schalter: EIN });
      expect((await ruf(w, setzen(ziel), "J-ADMIN")).status).toBe(200);
      expect(passwortGesetzt(w)).toBe(1);
    }
  });
  it("garde A1 inchangée : GF → Administrator reste 403 « nur_administrator »", async () => {
    for (const schalter of [{}, EIN]) {
      const w = welt({ schalter });
      const r = await ruf(w, setzen(ADMIN), "J-GF");
      expect(r.status).toBe(403);
      expect((await r.json()).grund).toBe("nur_administrator");
      expect(passwortGesetzt(w)).toBe(0);
    }
  });
  it("lien par e-mail (sans mot de passe choisi) sur une GF : inchangé (200), la boîte du titulaire reçoit", async () => {
    const w = welt({ schalter: EIN });
    w.authAdmin.resetPasswordForEmail = async () => ({ error: null });
    expect((await ruf(w, { action: "resetPassword", email: "gf.zwei@x.invalid" }, "J-GF")).status).toBe(200);
  });
});
