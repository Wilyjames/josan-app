// V2 · C2-AUDIT12-GF (lot I94, 19.12.2026) — DÉCISION COORD 1 (REPONSES 01:42) : un Arbeitsunfall (et tout fait de santé)
// prévient TOUJOURS la Geschäftsführung tout de suite, SOUS LA CLÉ concept:v2_audit_12_1219 (audit12.js `gfSofort`).
// Constat QUELLEN : audit12.js empfaengerFuer (filtre `!LEITUNG_OBEN.includes(p)`) retirait la GF de terrain_alarm et
// de « Schicht ohne Besetzung » quand la clé était AN. Ce banc : GF ∈ destinataires (AN), AUS = octet, mutation → rouge.
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { dossiersBilden, signaleBilden, EREIGNISSE } from "../index.js";
import { ereignisDef } from "../ereignisse.js";
import * as echt from "../audit12.js";

const AN = { [echt.V2_AUDIT_12_SCHALTER]: "an" };
const HIER = resolve(__dirname, "..");
const bilden = (roh) => dossiersBilden({ ereignisse: roh }).dossiers;
const fall = (typ, frist = 100) => ({ typ, objektRef: `x|${typ}`, engagementIds: [`E-${typ}`], frist, kanal: "v2" });

/** Les faits du catalogue où la GF doit être prévenue tout de suite : art arbeitsunfall ou gesundheit. */
const GF_FAELLE = EREIGNISSE.filter((e) => e.art === "arbeitsunfall" || e.gesundheit === true).map((e) => e.id);
const ANDERE = EREIGNISSE.filter((e) => !GF_FAELLE.includes(e.id)).map((e) => e.id);

/** Ce que la décision exige, pour un module audit12 donné (le vrai ou un mutant). */
function gfSofortVerletzt(m) {
  const fehler = [];
  for (const id of GF_FAELLE) {
    const d = bilden([fall(id)]);
    const vorher = (d[0] && d[0].reagieren) || [];
    const leitung = vorher.filter((p) => ["chefin", "master"].includes(p));
    const s = m.signaleNachAudit12(d, { jetzt: 0 }, AN);                       // AVANT l'échéance : tout de suite
    for (const p of leitung) if (!s.some((x) => x.an.profil === p)) fehler.push(`${id}:${p}`);
    if (!leitung.every((p) => m.empfaengerFuer(d[0]).includes(p))) fehler.push(`${id}:empfaengerFuer`);
  }
  return fehler;
}

describe("I94 · GF tout de suite pour Arbeitsunfall et santé, sous concept:v2_audit_12_1219", () => {
  it("le catalogue contient bien les deux cas (arbeitsunfall ET gesundheit) et la GF y réagit", () => {
    expect(GF_FAELLE).toEqual(expect.arrayContaining(["terrain_alarm", "nicht_verfuegbar"]));
    expect(ereignisDef("terrain_alarm").art).toBe("arbeitsunfall");
    expect(ereignisDef("nicht_verfuegbar").gesundheit).toBe(true);
    for (const id of ["terrain_alarm", "nicht_verfuegbar"]) expect(ereignisDef(id).reagieren).toContain("chefin");
  });
  it("AN : chefin ∈ destinataires, immédiatement, pour arbeitsunfall (terrain_alarm)", () => {
    const d = bilden([fall("terrain_alarm", 10)]);
    expect(echt.gfSofort(d[0])).toBe(true);
    expect(echt.empfaengerFuer(d[0])).toContain("chefin");
    const s = echt.signaleNachAudit12(d, { jetzt: 0 }, AN);
    expect(s.map((x) => x.an.profil)).toContain("chefin");
    expect(s[0]).toMatchObject({ an: { profil: "einsatzleiter" }, handeln: "du" });      // la voie métier agit en premier
    expect(s.every((x) => x.kanal === "vorrang" && x.was === "Schicht ohne Besetzung")).toBe(true); // aucun contenu de santé
  });
  it("AN : chefin ∈ destinataires, immédiatement, pour gesundheit (Schicht ohne Besetzung)", () => {
    const d = bilden([fall("nicht_verfuegbar")]);
    expect(echt.gfSofort(d[0])).toBe(true);
    const s = echt.signaleNachAudit12(d, { jetzt: 0 }, AN);
    expect(s.map((x) => [x.an.profil, x.handeln])).toEqual([["einsatzleiter", "du"], ["chefin", "einsatzleiter"]]);
  });
  it("AN : tout fait du catalogue d'art arbeitsunfall ou gesundheit garde sa direction", () => {
    expect(gfSofortVerletzt(echt)).toEqual([]);
  });
  it("AN : les autres faits gardent la règle d'audit12 (direction à l'échéance, jamais porteuse)", () => {
    for (const id of ANDERE) {
      const d = bilden([fall(id)]);
      if (!d.length) continue;
      expect(echt.gfSofort(d[0]), id).toBe(false);
      expect(echt.empfaengerFuer(d[0]).filter((p) => ["chefin", "master"].includes(p)), id)
        .toEqual(d[0].reagieren.every((p) => ["chefin", "master"].includes(p)) ? d[0].reagieren : []);
    }
  });
  it("AUS (absente, « aus », illisible) : sortie identique à signaleBilden, à l'octet", () => {
    const roh = [...GF_FAELLE, ...ANDERE].map((id) => fall(id, 50));
    const d = bilden(roh);
    for (const jetzt of [0, 50, 200]) {
      const ref = JSON.stringify(signaleBilden(d, { jetzt }));
      for (const k of [undefined, null, {}, { [echt.V2_AUDIT_12_SCHALTER]: "aus" }, { [echt.V2_AUDIT_12_SCHALTER]: "AN" }])
        expect(JSON.stringify(echt.signaleNachAudit12(d, { jetzt }, k))).toBe(ref);
    }
  });
  it("mutation : sans la garde `gfSofort`, ce banc devient rouge (la GF disparaît)", async () => {
    const quelle = readFileSync(join(HIER, "audit12.js"), "utf8");
    const garde = "  if (!gfSofort(d)) return liste;\n";
    expect(quelle.split(garde).length).toBe(2);                                    // la garde existe, une seule fois
    const mutant = quelle.replace(garde, "  return liste;\n")
      .replace(/from "\.\/([a-zA-Z0-9]+\.js)"/g, (_, f) => `from ${JSON.stringify(pathToFileURL(join(HIER, f)).href)}`)
      .replace(/from "\.\.\/\.\.\/signale1216\/signalPlan\.js"/, () =>
        `from ${JSON.stringify(pathToFileURL(resolve(HIER, "../../signale1216/signalPlan.js")).href)}`);
    expect(mutant).not.toMatch(/from "\.\.?\//);                                    // plus aucun chemin relatif
    const ziel = join(mkdtempSync(join(tmpdir(), "audit12-gf-")), "audit12-mutant.js");
    writeFileSync(ziel, mutant);
    const m = await import(/* @vite-ignore */ pathToFileURL(ziel).href);
    const fehler = gfSofortVerletzt(m);
    expect(fehler).toEqual(expect.arrayContaining(["terrain_alarm:chefin", "nicht_verfuegbar:chefin"]));
  });
});
