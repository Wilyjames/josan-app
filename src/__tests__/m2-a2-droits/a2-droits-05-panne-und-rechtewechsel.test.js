// ============================================================
//  FAUTE-A2-droits-05 (mineur, audit A2 droits 13.11.2026, docs/AUDIT-1113/droits.md)
//  lib/recht-gedaechtnis.js : (a) une panne réseau comptait comme un refus —
//  7 pannes d'affilée (≈ 30 min) fermaient le domaine pour la session ;
//  (b) un refus de droit (42501) restait retenu même quand l'Administrator rend
//  le droit en direct (rechte_setzen, temps réel).
//  SOLL : (a) la panne garde son recul (palier max 20 min 15) mais ne ferme
//  jamais ; (b) un refus de DROIT tombe quand la table des droits CHANGE ; une
//  relecture à l'identique n'oublie rien ; les reculs des autres refus restent.
//  Rouge sur ee18deeb2c (prod 36) : (a) et (b). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const G = await import("../../lib/recht-gedaechtnis.js");
const { setRechteZeilen } = await import("../../lib/rechteSpeicher.js");
await import("../../lib/lohnsaetze.js");   // pose l'abonnement à la table des droits

const T0 = 1_000_000;
const NETZ = { netz: true };

beforeEach(() => { G.rechtGedaechtnisVergessen(); setRechteZeilen([]); });

describe("(a) une panne réseau ne ferme pas le domaine", () => {
  it("8 pannes d'affilée : jamais refusé pour la session, recul au dernier palier", () => {
    let t = T0, r;
    for (let i = 0; i < 8; i++) { r = G.rueckschlagMerken(G.RECHT_LOHN, t, NETZ); t += 2_000_000; }
    expect(r).toBe(G.RUECKSCHLAG_STUFEN[G.RUECKSCHLAG_STUFEN.length - 1]);
    expect(G.rechtVerweigert(G.RECHT_LOHN)).toBe(false);
    expect(G.nichtJetzt(G.RECHT_LOHN, t)).toBe(false);   // le recul est écoulé : on réessaie
  });
  it("le premier succès après la panne efface le compte", () => {
    for (let i = 0; i < 8; i++) G.rueckschlagMerken(G.RECHT_FICHEN, T0, NETZ);
    G.erfolgMerken(G.RECHT_FICHEN);
    expect(G.rueckschlagStand(G.RECHT_FICHEN).anzahl).toBe(0);
  });
  it("cas contraire : un refus du SERVEUR (40001) ferme toujours au 7e, mot pour mot la règle du 21.10", () => {
    let r;
    for (let i = 0; i < 7; i++) r = G.rueckschlagMerken(G.RECHT_LOHN, T0);
    expect(r).toBe(Infinity);
    expect(G.rechtVerweigert(G.RECHT_LOHN)).toBe(true);
  });
  it("istNetzAusfall : sans code et texte de transport ; un code serveur n'est jamais une panne", () => {
    expect(G.istNetzAusfall(new TypeError("Failed to fetch"))).toBe(true);
    expect(G.istNetzAusfall({ message: "TypeError: NetworkError when attempting to fetch resource.", code: "" })).toBe(true);
    expect(G.istNetzAusfall({ message: "Keine Berechtigung", code: "42501" })).toBe(false);
    expect(G.istNetzAusfall({ message: "fetch", code: "kein_recht" })).toBe(false);
  });
  it("lohnsaetze passe l'erreur à chaque recul (6 appels, aucun sans elle)", () => {
    const s = readFileSync(fileURLToPath(new URL("../../lib/lohnsaetze.js", import.meta.url)), "utf8");
    expect((s.match(/rueckschlagMerken\((RECHT_LOHN|RECHT_FICHEN), e\)/g) || []).length).toBe(6);
    expect(s).not.toMatch(/rueckschlagMerken\((RECHT_LOHN|RECHT_FICHEN)\)/);
  });
});

describe("(b) un refus de droit tombe quand la table des droits change", () => {
  const TABELLE = [{ rolle: "lohn", permission: "lohn.select" }, { rolle: "administrator", permission: "lohn.select" }];
  const NEU = [...TABELLE, { rolle: "lohn", permission: "lohn.write" }];
  it("droit rendu en direct : le refus de droit tombe, on redemande", () => {
    setRechteZeilen(TABELLE);
    G.rueckschlagMerken(G.RECHT_LOHN, T0); G.rechtVerweigertMerken(G.RECHT_LOHN);
    expect(G.nichtJetzt(G.RECHT_LOHN, T0)).toBe(true);
    setRechteZeilen(NEU);
    expect(G.rechtVerweigert(G.RECHT_LOHN)).toBe(false);
    expect(G.nichtJetzt(G.RECHT_LOHN, T0)).toBe(false);
  });
  it("cas contraire : relecture à l'identique, rien n'est oublié", () => {
    setRechteZeilen(TABELLE);
    G.rechtVerweigertMerken(G.RECHT_FICHEN);
    setRechteZeilen([...TABELLE].reverse());
    expect(G.rechtVerweigert(G.RECHT_FICHEN)).toBe(true);
  });
  it("cas contraire : un domaine fermé par 7 refus du serveur (pas un droit) reste fermé", () => {
    setRechteZeilen(TABELLE);
    for (let i = 0; i < 7; i++) G.rueckschlagMerken(G.RECHT_LOHN, T0);
    setRechteZeilen(NEU);
    expect(G.rechtVerweigert(G.RECHT_LOHN)).toBe(true);
  });
  it("cas contraire : première pose de la table (rien avant) : rien n'est oublié", () => {
    G.rechtVerweigertMerken(G.RECHT_LOHN);
    setRechteZeilen(TABELLE);
    expect(G.rechtVerweigert(G.RECHT_LOHN)).toBe(true);
  });
});
