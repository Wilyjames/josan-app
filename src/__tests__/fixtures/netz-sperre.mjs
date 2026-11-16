// ============================================================
//  Chargé par `node --import` dans les bancs qui LANCENT un outil (la garde
//  eventlog-direkt-garde) : aucune connexion réseau, aucun sous-processus.
//  Toute tentative lève « NETZ-SPERRE » ; un outil qui régresse ne touche
//  aucune base. Lectures de fichiers permises (un refus n'en a pas besoin).
// ============================================================
import net from "node:net";
import tls from "node:tls";
import http from "node:http";
import https from "node:https";
import cp from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import process from "node:process";

const sperre = (wo) => () => { process.stderr.write(`NETZ-SPERRE : ${wo}\n`); throw new Error(`NETZ-SPERRE : ${wo}`); };
for (const k of ["connect", "createConnection"]) { net[k] = sperre(`net.${k}`); tls[k] = sperre(`tls.${k}`); }
for (const k of ["request", "get"]) { http[k] = sperre(`http.${k}`); https[k] = sperre(`https.${k}`); }
for (const k of ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"]) cp[k] = sperre(`child_process.${k}`);
globalThis.fetch = sperre("fetch");
syncBuiltinESMExports();
