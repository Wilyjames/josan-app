// m1/ba-04-chantier-1111 (11.11.2026) — revue rev-projekte F3 (majeure, argent, EXÉCUTÉ par la revue).
//  Deux « Nachtrag beantragen » pour le même Los, à plus de 10 s d'écart (ou deux personnes) : deux Nachträge
//  lv:<losId>, Menge-NT doublée vers le client. Attendu : tant que le premier est erfasst / in Prüfung /
//  eingereicht, la porte de l'écran (LvLosePanel `nachtrag`) n'en pose pas d'autre et le dit.
//  Banc de COMPORTEMENT : la fonction `nachtrag` est prise telle qu'écrite dans la source et exécutée
//  contre le vrai repository (magasin de démonstration). Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository } from "../repository.js";
import { NACHTRAG_KEY } from "../logic.js";
import { nachtragVorschlagAusLos } from "../lvLose.js";
import * as tuer from "../lvNachtragTuer.js";
import { euro } from "../../../lib/format.js";

const SRC = readFileSync(new URL("../components/LvLosePanel.jsx", import.meta.url), "utf8");
function nachtragAusQuelle(ctx) {
  const i = SRC.indexOf("const nachtrag = async (s) => {");
  expect(i, "nachtrag introuvable").toBeGreaterThan(0);
  const j = SRC.indexOf("\n  const v = projekt.vertrag", i);
  const code = SRC.slice(i, j);
  const namen = Object.keys(ctx);
  return new Function(...namen, `${code}\nreturn nachtrag;`)(...namen.map((k) => ctx[k]));
}
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" }); });
afterEach(() => setVerlaufAkteur(null));

const stand = { id: "los_M-1", alarm: true, budget: { rest: 200 },
  positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz", einheit: "h", preis: 10, soll: 100, rest: 20, mengeLV: 100, mengeNT: 0, ist: 80 }] };

function panel(meldungen) {
  return nachtragAusQuelle({ projekt: { id: "p1" }, akteur: "PM (erfunden)", projekteRepository, nachtragVorschlagAusLos,
    tt: (x) => x, de: (x) => String(x), euro, melde: (t, art) => meldungen.push([t, art || "ok"]), ...tuer });
}

describe("F3 · un seul Nachtrag en cours par Los", () => {
  it("second clic 11 s plus tard → aucun second Nachtrag, la raison est dite", async () => {
    const m = []; const n = panel(m);
    await n(stand);
    const alle = await sGet(NACHTRAG_KEY, []);
    expect(alle).toHaveLength(1);
    alle[0].ts = new Date(Date.now() - 11000).toISOString(); await sSet(NACHTRAG_KEY, alle);   // hors de la fenêtre de 10 s
    await n(stand);
    expect(await sGet(NACHTRAG_KEY, [])).toHaveLength(1);
    expect(m[m.length - 1][1]).toBe("err");
    expect(m[m.length - 1][0]).toMatch(/läuft schon/);
  });
  it("même chose quand le premier est en Prüfung ou eingereicht", async () => {
    for (const status of ["pruefung", "eingereicht"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      await sSet(NACHTRAG_KEY, [{ id: "n0", projektId: "p1", nr: "N-001", ref: "lv:los_M-1", status, ts: "2026-11-01T08:00:00Z", betreff: "x", betrag: 0, menge: 0, typ: "budget" }]);
      const m = []; await panel(m)(stand);
      expect(await sGet(NACHTRAG_KEY, [])).toHaveLength(1);
    }
  });
  it("témoin : le premier abgelehnt ou storniert → une nouvelle demande est posée", async () => {
    for (const status of ["abgelehnt", "storniert"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      await sSet(NACHTRAG_KEY, [{ id: "n0", projektId: "p1", nr: "N-001", ref: "lv:los_M-1", status, ts: "2026-11-01T08:00:00Z", betreff: "x", betrag: 0, menge: 0, typ: "budget" }]);
      const m = []; await panel(m)(stand);
      expect(await sGet(NACHTRAG_KEY, [])).toHaveLength(2);
    }
  });
  it("témoin : un autre Los du même projet n'est pas bloqué", async () => {
    await sSet(NACHTRAG_KEY, [{ id: "n0", projektId: "p1", nr: "N-001", ref: "lv:los_M-2", status: "erfasst", ts: "2026-11-01T08:00:00Z", betreff: "x", betrag: 0, menge: 0, typ: "budget" }]);
    const m = []; await panel(m)(stand);
    expect(await sGet(NACHTRAG_KEY, [])).toHaveLength(2);
  });
});
