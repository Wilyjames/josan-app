// ============================================================
//  BANC DE CONSTRUCTION — DIAGNOSE / BACKUP, RONDE 7 (04.09.2026)
//
//  CE QU'IL MESURE. Audit SZENARIEN, ligne 133 (S95) :
//  « `backup.dashboardsZuruecksetzen` (src/lib/backup.js:323-395) — la remise
//    à zéro des tableaux avec motif obligatoire — n'appelle jamais logEreignis
//    (contrairement à `adminProtokolleLoeschen`, backup.js:481) : le geste vit
//    dans un audit à part (dashboardResetAudit, rendu en DiagnoseView.jsx:
//    785-786) et n'apparaît PAS sur l'écran du Verlauf. »
//
//  Les deux boutons de la MÊME carte de System-Health effacent la même
//  mémoire ; un seul le disait au journal. Celui qui ouvre le Verlauf le
//  lendemain voyait des listes vides et rien qui dise qui les avait vidées.
//  Le geste écrit maintenant sa ligne, APRÈS le vidage (sinon elle partirait
//  avec le reste), avec le motif déjà obligatoire.
//
//  AUCUN MOCK : le magasin en mémoire, le vrai journal et son lecteur.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { dashboardsZuruecksetzen, dashboardResetAudit } from "../../../lib/backup.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

async function zeile(aktion) {
  const log = await verlaufListe("system");
  return log.find((e) => e.aktion === aktion);
}

describe("La remise à zéro des tableaux parle enfin au Verlauf (S95)", () => {
  it("SANS MOTIF, rien ne bouge et rien n'est écrit", async () => {
    await sSet("state:finanzen", { rechnungen: [{ nr: "RE-1" }] });
    await expect(dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "  " }))
      .rejects.toThrow(/Grund/i);
    expect((await sGet("state:finanzen", {})).rechnungen).toHaveLength(1);
    expect(await zeile("dashboards_zurueckgesetzt")).toBeUndefined();
  });

  it("le geste laisse SA ligne au journal — motif, acteur, avant/après", async () => {
    const eintrag = await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Ende Baustelle V10" });
    const z = await zeile("dashboards_zurueckgesetzt");
    expect(z).toBeTruthy();
    expect(z.grund).toBe("Ende Baustelle V10");
    expect(z.akteur).toBe("le propriétaire");
    expect(z.nachher).toBe("zurückgesetzt");
    expect(z.details.bereiche).toBe(eintrag.bereiche);
  });

  it("la ligne SURVIT au vidage : elle est écrite après lui", async () => {
    await sSet("state:eventlog", [{ id: "alt", aktion: "irgendwas" }]);
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Test" });
    const log = await verlaufListe("system");
    // Le journal d'avant est parti (c'est le geste), celui du geste est là :
    // le Verlauf n'est plus « vide et innocent ».
    expect(log.some((e) => e.aktion === "dashboards_zurueckgesetzt")).toBe(true);
  });

  it("l'audit séparé continue de dire la même chose — les deux écrans concordent", async () => {
    await dashboardsZuruecksetzen({ rolle: "master",  wer: "le propriétaire", grund: "Ende Baustelle V10" });
    const audit = await dashboardResetAudit();
    const letzte = audit.at(-1);
    expect(letzte.aktion).toBe("dashboards_zurueckgesetzt");
    expect(letzte.grund).toBe("Ende Baustelle V10");
    const z = await zeile("dashboards_zurueckgesetzt");
    expect(z.grund).toBe(letzte.grund);
  });
});
