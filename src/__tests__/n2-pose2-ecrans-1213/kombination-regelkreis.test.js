// ============================================================
//  N2 · PASSE ÉCRANS POSE 2 (13.12.2026, demande Z1) — BANC DE COMBINAISON.
//   Le motif du plantage 63ad7b57d5 : une clé A (messung_alles) ajoute des données (extraZiele) qu'une clé B
//   (q1_konzept) ne connaît pas → TypeError, écran d'erreur — chaque clé seule passait.
//   Ici : « Mein Regelkreis » (profilZieleVoll, monté dans Lage pour chaque profil du bureau) sous TOUTES les paires
//   des 64 clés des poses 1 et 2 (pose12-schluessel.txt), plus « toutes allumées », pour les 15 profils, avec et
//   sans la lecture de la mesure : aucune exception, chaque objectif a id, texte et stand.
//  À jouer en UTC puis en Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { MESSUNG } from "../../modules/zwillingRegler/messung/__tests__/messungDaten.js";

const SCHLUESSEL = fs.readFileSync(path.join(import.meta.dirname, "pose12-schluessel.txt"), "utf8").split("\n").map((x) => x.trim()).filter(Boolean);
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const KOMPASS = { gelesen: true, aufgaben: [{ id: "a1", regel: "entscheidung_offen", text: "Fall", anzahl: 1, seit: "2026-12-01" }], stumm: [] };
const HEUTE = "2026-12-13";
vi.setConfig({ testTimeout: 600000 });

describe("Mein Regelkreis sous toutes les paires de clés des poses 1 et 2", () => {
  it(`${SCHLUESSEL.length} clés : chaque paire, puis toutes — aucune exception, 15 profils, avec et sans mesure`, async () => {
    const ls = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
    let karte = {};
    const F = await import("../../data/backendFlag.js");
    const S = await import("../../lib/schalterKarte.js");
    const setzen = (k) => { karte = k; F._readFromFuerBank(k); S.schalterLeserSetzen(() => karte); };
    const { profilZieleVoll } = await import("../../modules/zwillingRegler/leitstand/ziele.js");
    const faelle = [];
    for (let i = 0; i < SCHLUESSEL.length; i++) for (let j = i + 1; j < SCHLUESSEL.length; j++) faelle.push([SCHLUESSEL[i], SCHLUESSEL[j]]);
    faelle.push(SCHLUESSEL);
    const fehler = [];
    for (const f of faelle) {
      setzen(Object.fromEntries(f.map((k) => [k, "an"])));
      for (const p of ALLE) for (const messung of [MESSUNG, undefined]) {
        try {
          const r = profilZieleVoll(p, KOMPASS, { heute: HEUTE, ...(messung ? { messung } : {}) });
          if (r) for (const z of r.ziele) if (!z.id || !z.text || !z.stand) fehler.push(`${f.length > 2 ? "ALLE" : f.join("+")} ${p}: objectif incomplet ${z.id}`);
        } catch (e) { fehler.push(`${f.length > 2 ? "ALLE" : f.join("+")} ${p}${messung ? " +messung" : ""}: ${e.message}`); }
      }
      if (fehler.length > 20) break;
    }
    expect(fehler).toEqual([]);
    vi.unstubAllGlobals();
  });
});
