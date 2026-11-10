// =============================================================================
//  scripts/lib/ocr-dev.mjs — Audit métier 10.11.2026 (tank-fuhrpark m11)
//
//  En DEV, `/ocr/worker.min.js` n'existait pas : `scripts/ocr-assets.mjs` ne copie le moteur OCR
//  que dans `dist/ocr/`, au build. Le worker échouait (« importScripts … failed to load ») et la
//  lecture du Tankbeleg tombait en silence. Ce plugin sert, au serveur de dev seulement, LES MÊMES
//  fichiers que le build depuis leur source (node_modules + deu.traineddata). Rien n'est copié,
//  rien n'est ajouté au dépôt ; le build ne change pas (`apply: "serve"`).
// =============================================================================
import fs from "node:fs";
import path from "node:path";

/** Le fichier source servi pour une URL `/ocr/<nom>`, ou null. Pure (lit seulement l'existence). */
export function ocrDevQuelle(url, racine) {
  const m = /^\/ocr\/([A-Za-z0-9._-]+)(?:\?.*)?$/.exec(String(url || ""));
  if (!m) return null;
  const nom = m[1];
  const kandidat = nom === "worker.min.js" ? path.join(racine, "node_modules", "tesseract.js", "dist", "worker.min.js")
    : nom === "deu.traineddata" ? path.join(racine, "deu.traineddata")
    : nom.endsWith(".wasm.js") ? path.join(racine, "node_modules", "tesseract.js-core", nom)
    : null;
  return kandidat && fs.existsSync(kandidat) ? kandidat : null;
}

export function ocrDevPlugin() {
  return {
    name: "josan-ocr-dev",
    apply: "serve",
    configureServer(server) {
      const racine = server.config.root;
      server.middlewares.use((req, res, next) => {
        const datei = ocrDevQuelle(req.url, racine);
        if (!datei) return next();
        res.setHeader("Content-Type", datei.endsWith(".js") ? "text/javascript" : "application/octet-stream");
        fs.createReadStream(datei).pipe(res);
      });
    },
  };
}
