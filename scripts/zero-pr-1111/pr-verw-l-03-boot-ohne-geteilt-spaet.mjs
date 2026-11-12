#!/usr/bin/env node
// ============================================================
//  PR-verw-l-03 (M2.p-verw-l, 11.11.2026) — sonde du profil, VERT depuis m2/zero-pr-verw-l-03-1111 (M2.ouv-profils).
//  Le démarrage (profil material, 1440, ligne coupée) ne charge AUCUN geteilt-spaet-* avant « utilisable ».
//  ROUGE sur la prod 32c @145305cc56 : geteilt-spaet (1315 Ko bruts) tiré par ZentraleBand (gemeinsam/ueberlauf.js)
//  et DispoTeamLeiste (dispoteam/TeamAvatar.jsx), montés sans geste. Correctif : scripts/lib/chunk-plan.mjs (HUELLE_DAZU).
//  Règle jugée sur des COMPTES (noms de fichiers), aucune borne de temps. Sans réseau : build local, monde PGlite,
//  Chromium, tout hors 127.0.0.1 coupé. Banc et sonde repris tels quels de m2/p-verw-l-1111 (verw-l-banc/-sonde/-saat).
//    TZ=UTC node scripts/zero-pr-1111/pr-verw-l-03-boot-ohne-geteilt-spaet.mjs [--dist <build>]
//  Sans --dist : vite build dans un dossier neuf. Code 0 = vert, 1 = rouge, 2 = banc cassé.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const i = process.argv.indexOf("--dist");
const eigen = i < 0 ? fs.mkdtempSync(path.join(process.env.BANK_TMP || os.tmpdir(), "pr-verw-l-03-")) : null;
const dist = eigen ? path.join(eigen, "dist") : process.argv[i + 1];
const BANC = new URL("./verw-l-banc.mjs", import.meta.url).pathname;
const r = spawnSync(process.execPath, [BANC, "--dist", dist, "--nur", "03"], { stdio: "inherit" });
if (eigen) fs.rmSync(eigen, { recursive: true, force: true });
process.exit(r.status == null ? 2 : r.status);
