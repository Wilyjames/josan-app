// ============================================================
//  AUD-E1 (05.11.2026, Business-Audit, suite AUD-D07-G2-008 / AUD-D15-004)
//  L'AUTEUR DU VERLAUF N'EST JAMAIS UNE ADRESSE.
//  Un compte bureau sans nom de profil a son e-mail pour nom de session
//  (App.jsx setVerlaufAkteur : `dispoVorname(...)||account.email`) ;
//  lib/verlauf.js#eintragBauen l'écrivait tel quel comme auteur.
//   ① l'entrée écrite porte le profil (autorAnzeige), pas l'adresse ;
//   ② un vrai nom passe intact ;
//   ③ l'écran ne dit pas le profil deux fois (« Teamleiter · Teamleiter »).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur, logEreignis } from "../../lib/verlauf.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("AUD-E1 — auteur du Verlauf sans adresse", () => {
  it("① session au nom d'adresse → l'auteur écrit est le profil", async () => {
    setVerlaufAkteur({ name: "p-rolle-teamleiter@josan-test.invalid", rolle: "teamleiter", drole: "teamleiter", email: "p-rolle-teamleiter@josan-test.invalid" });
    const ev = await logEreignis({ aktion: "audit_e1_probe", domaene: "app" });
    expect(ev.akteur).not.toMatch(/@/);
    expect(ev.akteur).toBe("Teamleiter");
    expect(ev.rolle).toBe("teamleiter");
  });
  it("① bis — une adresse passée par l'appelant non plus", async () => {
    setVerlaufAkteur({ name: "Erika Muster", rolle: "einsatzleiter", drole: "einsatzleiter" });
    const ev = await logEreignis({ aktion: "audit_e1_probe2", akteur: "x.y@josan-test.invalid" });
    expect(ev.akteur).not.toMatch(/@/);
  });
  it("② un vrai nom passe intact", async () => {
    setVerlaufAkteur({ name: "Erika Muster", rolle: "einsatzleiter", drole: "einsatzleiter" });
    const ev = await logEreignis({ aktion: "audit_e1_probe3" });
    expect(ev.akteur).toBe("Erika Muster");
  });
  it("③ l'écran ne répète pas le profil quand il est l'auteur", () => {
    const s = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
    expect(s).toContain("e.rolle && personText(e.akteur) !== (DROLE_LABEL[e.rolle] || e.rolle)");
  });
});
