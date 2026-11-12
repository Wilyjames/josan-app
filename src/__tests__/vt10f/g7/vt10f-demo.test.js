// ============================================================
//  VT10F · G7 — MODULE 10 DEMO (les deux interrupteurs du Master)
//
//  Contrôle des rôles/gardes (`modules/demo/global.js` — Démo globale +
//  Sortie d'usine) : SEUL le master peut lever/baisser le drapeau ou remettre
//  l'app à zéro ; un rôle non habilité (même chefin, qui a « voller Zugriff
//  wie Master » ailleurs — PAS ici, `nurMaster` teste l'égalité stricte) est
//  refusé SANS mutation.
//
//  Aucun commit destructif sur données réelles : ce banc mesure que
//  `demoRaumLeeren` ne touche QUE l'espace `demo:` (la copie), jamais le
//  monde réel — et, conformément au contrat de ce groupe, **kein
//  Werksreset** : les GARDES de `werksReset` sont mesurées (rôle, démo
//  globale active), mais le geste destructif LUI-MÊME n'est jamais exécuté
//  ici, même dans ce monde « à blanc ».
//
//  À BLANC : MEM, démo locale, temps piloté.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltBauen } from "../welt/welt.js";
import {
  globalDemoStatus, globalDemoAktivieren, globalDemoDeaktivieren,
  demoRaumLeeren, werksReset,
} from "../../../modules/demo/global.js";
import { lnRepository } from "../../../modules/ln/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { sGet } from "../../../lib/storage.js";

const MASTER = "VT10F-Master · le propriétaire";
const CHEFIN = "VT10F-Chefin · Anke Ludwig";

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 24), toFake: ["Date"] });
  await weltBauen();
}, 60000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① GARDES DE RÔLE — seul le master, jamais un autre profil
// ============================================================
describe("① Demo · gardes de rôle — 'master' au sens strict, pas 'voller Zugriff wie Master'", () => {
  it("globalDemoAktivieren refuse chefin (pourtant décrit 'wie Master' ailleurs) — aucune mutation", async () => {
    const avant = await globalDemoStatus();
    await expect(globalDemoAktivieren(CHEFIN, "chefin")).rejects.toThrow(/Administrator/);
    const apres = await globalDemoStatus();
    expect(apres).toEqual(avant);
    const log = (await verlaufListe("system")).filter((e) => e.aktion === "demo_global_an");
    expect(log, "kein Fake-Success").toHaveLength(0);
  });

  it("globalDemoAktivieren refuse un rôle métier quelconque", async () => {
    await expect(globalDemoAktivieren("VT10F-Intrus", "kraftstoff")).rejects.toThrow();
    await expect(globalDemoAktivieren("VT10F-Intrus", "")).rejects.toThrow();
  });

  it("werksReset refuse tout rôle non-master, sans toucher au monde réel", async () => {
    const key = "2026-09-24|0|1";
    await lnRepository.einreichen({ key, fileId: "vt10f-demo-1", fname: "sentinelle.pdf", wer: "VT10F-Sakra-G7", quelle: "sakra" });
    const lnAvant = await sGet("state:ln", {});

    await expect(werksReset(CHEFIN, "chefin", "tentative non autorisée")).rejects.toThrow(/Administrator/);
    await expect(werksReset("VT10F-Intrus", "kraftstoff", "test")).rejects.toThrow();

    const lnApres = await sGet("state:ln", {});
    expect(lnApres, "aucune donnée réelle perdue sur un refus de rôle").toEqual(lnAvant);
    expect(lnApres[key].st).toBe("hochgeladen");
    const log = (await verlaufListe("system")).filter((e) => e.aktion === "werksreset");
    expect(log, "kein Fake-Success : aucun acte fondateur écrit").toHaveLength(0);
  });
});

// ============================================================
//  ② DÉMO GLOBALE — idempotence, journal exact, retour au réel intact
// ============================================================
describe("② Demo · démo globale — activation/désactivation idempotentes, journal exact", () => {
  // NOTE DE LECTURE (storage.js `inDemoWelt`/`echteKey`) : dès que le
  // drapeau global est LEVÉ, `sGet`/`sSet` sur une clé `state:*` (dont
  // `state:eventlog`, donc `verlaufListe`) sont TRANSPARENTEMENT redirigés
  // vers leur copie `demo:*` — exactement le comportement voulu (« chaque
  // navigateur bascule tout seul »). On ne peut donc PAS lire le Verlauf
  // réel tant que la démo est active : on vérifie le drapeau (`app:
  // demoglobal`, jamais basculé) pendant l'activation, et le journal une
  // fois REVENU au réel.
  it("le master active la démo globale — le drapeau réel est posé", async () => {
    const res = await globalDemoAktivieren(MASTER, "master");
    expect(res.schonAktiv).toBeFalsy();
    const statut = await globalDemoStatus();
    expect(statut.aktiv).toBe(true);
    expect(statut.von).toBe(MASTER);
  });

  it("un second déclenchement (double clic) est idempotent — le drapeau ne bouge pas", async () => {
    const avant = await globalDemoStatus();
    const res = await globalDemoAktivieren(MASTER, "master");
    expect(res.schonAktiv).toBe(true);
    const apres = await globalDemoStatus();
    expect(apres, "recliquer sur une démo déjà active ne réécrit rien").toEqual(avant);
  });

  it("werksReset refuse tant que la démo globale reste active, même pour le master", async () => {
    await expect(werksReset(MASTER, "master", "tentative pendant la démo"))
      .rejects.toThrow(/globale Demo ausschalten/);
  });

  it("le master débranche la démo globale — le réel redevient la référence", async () => {
    const res = await globalDemoDeaktivieren(MASTER, "master");
    expect(res).toBe(true);
    const statut = await globalDemoStatus();
    expect(statut.aktiv).toBe(false);
  });

  it("de retour au réel : le Verlauf porte EXACTEMENT une ligne d'activation et une de désactivation", async () => {
    // Cette assertion ne pouvait pas se lire pendant que le drapeau était
    // levé (le journal lu aurait été la COPIE, figée avant ces écritures).
    const an = (await verlaufListe("system")).filter((e) => e.aktion === "demo_global_an");
    const aus = (await verlaufListe("system")).filter((e) => e.aktion === "demo_global_aus");
    expect(an, "une seule activation malgré le double clic ci-dessus").toHaveLength(1);
    expect(aus).toHaveLength(1);
    expect(an[0].akteur).toBe(MASTER);
  });

  it("débrancher une démo déjà éteinte est idempotent — AUCUNE seconde ligne", async () => {
    const avant = (await verlaufListe("system")).filter((e) => e.aktion === "demo_global_aus").length;
    const res = await globalDemoDeaktivieren(MASTER, "master");
    expect(res).toEqual({ schonAus: true });
    const apres = (await verlaufListe("system")).filter((e) => e.aktion === "demo_global_aus").length;
    expect(apres).toBe(avant);
  });
});

// ============================================================
//  ③ AUCUN COMMIT DESTRUCTIF SUR LES DONNÉES RÉELLES
// ============================================================
describe("③ Demo · demoRaumLeeren ne touche QUE l'espace demo:, jamais le réel", () => {
  it("après une photographie puis un retour au réel, vider l'espace demo laisse le magasin réel intact", async () => {
    // On repasse par une activation/désactivation pour obtenir une copie
    // demo:* fraîche, PUIS on revient au réel avant de lire quoi que ce
    // soit : lire une clé state:* pendant que le drapeau est levé rendrait
    // la COPIE (storage.js `inDemoWelt`), pas le réel — ce n'est pas ce que
    // ce banc mesure.
    await globalDemoAktivieren(MASTER, "master");
    await globalDemoDeaktivieren(MASTER, "master");

    const lnReelAvant = await sGet("state:ln", {});
    expect(Object.keys(lnReelAvant).length, "un vrai LN a été déposé en ①").toBeGreaterThan(0);
    const demoLnAvant = await sGet("demo:state:ln", null);
    expect(demoLnAvant, "la photographie a copié state:ln sous demo: (clé explicite, jamais rebasculée)").not.toBeNull();

    const n = await demoRaumLeeren();
    expect(n).toBeGreaterThan(0);

    const lnReelApres = await sGet("state:ln", {});
    expect(lnReelApres, "le monde réel n'a pas bougé d'un octet").toEqual(lnReelAvant);
    const demoLnApres = await sGet("demo:state:ln", null);
    expect(demoLnApres, "seule la copie a été vidée").toBeNull();
  });
});
