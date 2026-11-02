// ============================================================
//  K4-BANK-FLAKE · 29.10.2026 — LE VERROU DES BANCS DE COÛT, ENTRE PROCESSUS.
//
//  `vite.config.js` (projet `zeitbaenke`) sérialise les bancs de coût DANS un
//  `vitest run` ; entre plusieurs `vitest run` simultanés (agents, shards), rien
//  ne les sépare. Ce verrou est un fichier posé atomiquement (`wx`) dans le
//  dossier temporaire de la machine, commun à tous les arbres : une seule
//  fenêtre de mesure à la fois sur la machine.
//    · un verrou dont le processus est mort (pid absent) est repris ;
//    · l'attente est bornée (`max` ms) : au-delà, on mesure QUAND MÊME — le
//      verrou réduit le bruit, il ne décide jamais qu'une mesure n'a pas lieu.
// ============================================================
import { openSync, writeSync, closeSync, readFileSync, unlinkSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

export const ZEITBANK_SCHLOSS = path.join(os.tmpdir(), "josan-zeitbank.lock");

const lebt = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code !== "ESRCH"; } };
const halter = () => { try { return Number(readFileSync(ZEITBANK_SCHLOSS, "utf8")) || 0; } catch { return 0; } };

/** Prend le verrou, exécute `fn`, le rend. Rend { wert, warteMs, gehalten }. */
export async function unterZeitbankSchloss(fn, { max = 300000, takt = 100 } = {}) {
  const t0 = performance.now();
  let gehalten = false;
  while (!gehalten && performance.now() - t0 < max) {
    try {
      const fd = openSync(ZEITBANK_SCHLOSS, "wx");
      try { writeSync(fd, String(process.pid)); } finally { closeSync(fd); }
      gehalten = true;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      const pid = halter();
      if (pid && !lebt(pid)) { try { unlinkSync(ZEITBANK_SCHLOSS); } catch { /* déjà repris */ } continue; }
      await new Promise((r) => setTimeout(r, takt));
    }
  }
  const warteMs = performance.now() - t0;
  try { return { wert: await fn(), warteMs, gehalten }; } finally {
    if (gehalten && halter() === process.pid) { try { unlinkSync(ZEITBANK_SCHLOSS); } catch { /* déjà rendu */ } }
  }
}
