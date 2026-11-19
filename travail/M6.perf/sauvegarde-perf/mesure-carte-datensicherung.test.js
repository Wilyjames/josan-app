import { it } from "vitest";
import { writeFileSync } from "node:fs";
const RTT = 300, BPS = 200_000; // modèle « Fast 3G » des bancs PERF : +300 ms par aller, 200 Ko/s descendants
function photo(mo, extra = {}) { const keys = {}; for (let i = 0; i < Math.round(mo * 10); i++) keys["file:f" + i] = { data: "x".repeat(100_000) };
  return { app: "josan-cockpit", typ: "backup", version: 2, erstelltAm: "2026-10-02T09:00:00.000Z", keys, ...extra }; }
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
it("mesure", async () => {
  const lignes = [];
  for (const mo of [1, 5]) {
    const LAGER = { "backup:admin_reset:latest": JSON.stringify(photo(mo)), "backup:werksreset:latest": JSON.stringify(photo(mo, { erstelltAm: "2026-09-20T09:00:00.000Z" })),
      "backup:vor_monat_oeffnen:latest": JSON.stringify(photo(mo, { anlass: "monat_oeffnen", monat: "2026-10", grund: "x", wer: "y" })) };
    let lien = 0; // un seul lien : les octets se partagent la bande
    const tirer = async (n) => { const debut = Math.max(Date.now(), lien); lien = debut + (n / BPS) * 1000; await warte(RTT + (lien - Date.now())); };
    globalThis.window = { storage: {
      async get(k) { const v = LAGER[k] ?? null; await tirer(v ? v.length : 0); return v ? { value: v, version: 1, da: true } : null; },
      async getViele(ks) { const o = {}; await Promise.all(ks.map(async (k) => { const r = await this.get(k); if (r) o[k] = r; })); return o; },
      async set() { return { version: 1 }; },
      async felder(k, n) { const v = LAGER[k]; await tirer(120); if (!v) return null; const p = JSON.parse(v); const o = {}; for (const x of n) o[x] = p[x] == null ? null : String(p[x]); return o; } } };
    const m = await import("../../lib/storage.js"); m.setDemo(false);
    const b = await import("../../lib/backup.js"); const il = await import("../../lib/imLeerlauf.js");
    for (const an of [false, true]) {
      il.perfStartLeserSetzen((d) => an && d === "perf:sicherung_nur_kopf_1119");
      const t = [];
      for (let i = 0; i < 5; i++) { m.kontoWerteVergessen(); lien = 0; const t0 = performance.now();
        const kopf = b.sicherungNurKopfAn();   // comme DiagnoseView l.346 et l.350 : les deux partent ensemble
        await Promise.all([kopf ? b.letztesResetBackupKopf() : b.letztesResetBackup(), kopf ? b.vorMonatOeffnenBackupKopf() : b.vorMonatOeffnenBackup()]);
        t.push(Math.round(performance.now() - t0)); }
      const s = [...t].sort((a, c) => a - c);
      lignes.push(`photo ${mo} Mo ×3 · ${an ? "EIN" : "AUS"} · mesures ${t.join(" ")} ms · médiane ${s[2]} ms`);
    }
  }
  writeFileSync(process.env.MESURE_OUT, lignes.join("\n") + "\n");
}, 600000);
