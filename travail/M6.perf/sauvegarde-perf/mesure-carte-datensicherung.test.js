// Mesure SAUVEGARDE-PERF (hors dépôt) : ouverture de la carte Datensicherung, AUS contre EIN, 5 mesures par côté.
// Modèle réseau « Fast 3G » des bancs PERF : +300 ms par aller, 200 Ko/s descendants partagés (un seul lien).
import { it, vi } from "vitest";
import { writeFileSync } from "node:fs";
const RTT = 300, BPS = 200_000;
const etat = vi.hoisted(() => ({ LAGER: {}, lien: 0 }));
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
async function tirer(n) { const debut = Math.max(Date.now(), etat.lien); etat.lien = debut + (n / BPS) * 1000; await warte(RTT + (etat.lien - Date.now())); }
vi.mock("../../supabase.js", () => {
  const speicher = {
    async get(k) { const v = etat.LAGER[k] ?? null; await tirer(v ? v.length : 0); return v ? { value: v, version: 1, da: true } : null; },
    async getViele(ks) { const o = {}; await Promise.all(ks.map(async (k) => { const r = await speicher.get(k); if (r) o[k] = r; })); return o; },
    async set() { return { version: 1 }; },
  };
  const supabase = { from: () => ({ select: (sel) => ({ eq: (_c, key) => ({ not: () => ({ maybeSingle: async () => {
    const v = etat.LAGER[key]; await tirer(150); if (!v) return { data: null, error: null };
    const p = JSON.parse(v); const data = { key };
    for (const t of sel.split(",").slice(1)) { const [a, f] = t.split(":value->>"); data[a] = p[f] == null ? null : String(p[f]); }
    return { data, error: null }; } }) }) }) }) };
  return { supabase, supabaseSpeicher: speicher };
});
function photo(mo, extra = {}) { const keys = {}; for (let i = 0; i < Math.round(mo * 10); i++) keys["file:f" + i] = { data: "x".repeat(100_000) };
  return { app: "josan-cockpit", typ: "backup", version: 2, erstelltAm: "2026-10-02T09:00:00.000Z", keys, ...extra }; }
it("mesure", async () => {
  const sb = await import("../../supabase.js"); globalThis.window = { storage: sb.supabaseSpeicher };
  const m = await import("../../lib/storage.js"); m.setDemo(false);
  const b = await import("../../lib/backup.js"); const k = await import("../../lib/perf/sicherungKopf.js"); const il = await import("../../lib/imLeerlauf.js");
  const lignes = [];
  for (const mo of [0.25, 1]) {
    etat.LAGER = { "backup:admin_reset:latest": JSON.stringify(photo(mo)), "backup:werksreset:latest": JSON.stringify(photo(mo, { erstelltAm: "2026-09-20T09:00:00.000Z" })),
      "backup:vor_monat_oeffnen:latest": JSON.stringify(photo(mo, { anlass: "monat_oeffnen", monat: "2026-10", grund: "x", wer: "y" })) };
    for (const an of [false, true]) {
      il.perfStartLeserSetzen((d) => an && d === "perf:sicherung_nur_kopf_1119");
      const t = [];
      for (let i = 0; i < 5; i++) { m.kontoWerteVergessen(); etat.lien = 0; const t0 = performance.now();
        const kopf = k.sicherungNurKopfAn();   // comme DiagnoseView l.346 et l.350 : les lectures partent ensemble
        await Promise.all([kopf ? k.letztesResetBackupKopf() : b.letztesResetBackup(), kopf ? k.vorMonatOeffnenBackupKopf() : b.vorMonatOeffnenBackup()]);
        t.push(Math.round(performance.now() - t0)); }
      const s = [...t].sort((a, c) => a - c);
      lignes.push(`photos ${mo} Mo ×3 · ${an ? "EIN" : "AUS"} · mesures ${t.join(" ")} ms · médiane ${s[2]} ms`);
    }
  }
  writeFileSync(process.env.MESURE_OUT, lignes.join("\n") + "\n");
}, 600000);
