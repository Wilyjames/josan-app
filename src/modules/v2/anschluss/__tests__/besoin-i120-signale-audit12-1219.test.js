// BESOIN I120 (01) — compte 2 pour le compte 1 (zone v2/anschluss) : v2Signale branche audit12.js (concept:v2_audit_12_1219 :
// ereignisseRejeu avant dossiersBilden, signaleNachAudit12, abschlussStand) et zyklus.js (concept:v2_signal_zyklus_1219 :
// markenAusSpuren(…, { karte, signale }) quand l'appelant fournit des spuren). Clés AUS = sortie d'hier à l'octet (empreintes
// sha256 de la tête 436faa2846, objet v2Signale ET lignes « Meine Signale » de 3 profils). UTC ET Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { echtStand } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Signale, meineV2Signale } from "../signale.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");

const sha = (s) => createHash("sha256").update(s).digest("hex");
const MN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const ZEITEN = [min("2026-12-15T11:00:00Z"), min("2026-12-16T17:00:00Z")];
const HIER = ["80ba29a833b43b0acc98611f6a7c8014cf271b2152e49663f90d812db54441d7","5ae1625b488b3935122d8dd627fe575b388a5aa360378fa4407aad08baaed1e2","904d6cc9484995bd141efece936cbf4d7870bf3ddeb5a1ed30fd4d3101da4a85","8b46b81e59d3ea4ea399d8a1e6619dcf8115e6f95e166b3773625e9dbd436466","80ba29a833b43b0acc98611f6a7c8014cf271b2152e49663f90d812db54441d7","5ae1625b488b3935122d8dd627fe575b388a5aa360378fa4407aad08baaed1e2","904d6cc9484995bd141efece936cbf4d7870bf3ddeb5a1ed30fd4d3101da4a85","8b46b81e59d3ea4ea399d8a1e6619dcf8115e6f95e166b3773625e9dbd436466"];
const A12 = "concept:v2_audit_12_1219", ZYK = "concept:v2_signal_zyklus_1219", TRAEGER = "fix:v2_zyklus_traeger_1219";
afterEach(() => schalterLeserSetzen(null));
const empreintes = (opts = {}) => {
  const out = [];
  for (const j of ZEITEN) for (const st of [echtStand(), MN()]) {
    const r = v2Signale(st, { jetzt: j, ...opts });
    out.push(sha(JSON.stringify(r)), sha(JSON.stringify(["chefin", "einsatzleiter", "fuhrpark"].map((p) => meineV2Signale(r, p, { zustaende: true, l1: true })))));
  }
  return out;
};

describe("BESOIN I120 (01) · signale.js → audit12 + zyklus", () => {
  it("① clés AUS (carte vide, lue ou passée, « aus », spuren fournies sans clé zyklus) : octet d'hier", () => {
    for (const k of [{}, { [A12]: "aus", [ZYK]: "aus" }, { [A12]: true }]) {
      schalterLeserSetzen(() => k);
      expect(empreintes()).toEqual(HIER);
      expect(empreintes({ karte: k })).toEqual(HIER);
      expect(empreintes({ spuren: [] })).toEqual(HIER);
    }
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(empreintes()).toEqual(HIER);
  });

  it("② audit12 AN : porteur ≠ direction seule, « was » en allemand, critère de fin par dossier", () => {
    const r = v2Signale(MN(), { jetzt: ZEITEN[0], karte: { [A12]: "an" } });
    expect(r.dossiers.length).toBeGreaterThan(0);
    expect(r.abschluss).toHaveLength(r.dossiers.length);
    for (const a of r.abschluss) expect(a).toMatchObject({ stand: "offen" });
    for (const s of r.signale) { expect(s.was).not.toMatch(/_/); }
    const traeger = r.signale.filter((s) => s.handeln === "du").map((s) => s.an.profil);
    expect(traeger.length).toBeGreaterThan(0);
    expect(traeger.every((p) => p !== "chefin" || r.dossiers.every((d) => d.reagieren.length === 1))).toBe(true);
  });

  it("③ zyklus AN + spuren : la trace confirmée pose « ausgeführt » au porteur ; rendu pour l'écriture par l'appelant", () => {
    const k = { [A12]: "an", [ZYK]: "an", [TRAEGER]: "an" };
    const r0 = v2Signale(MN(), { jetzt: ZEITEN[0], karte: k });
    const d = r0.dossiers[0];
    const op = { status: "bestaetigt", antworten: [{ status: "gesendet" }, { status: "bestaetigt" }] };
    const r = v2Signale(MN(), { jetzt: ZEITEN[0], karte: k, spuren: [{ dossierId: d.id, op }] });
    const traeger = r0.signale.find((s) => s.dossierId === d.id && s.handeln === "du").an.profil;
    expect(r.abgeleitet).toEqual([{ schluessel: `${d.id}|${traeger}`, art: "ausgefuehrt", niveau: expect.any(String) }]);
    expect(r.signale.find((s) => s.dossierId === d.id && s.an.profil === traeger).zustand).not.toBe(r0.signale.find((s) => s.dossierId === d.id && s.an.profil === traeger).zustand);
  });
});
