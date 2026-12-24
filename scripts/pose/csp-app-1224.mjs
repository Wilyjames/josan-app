// S3 (24.12.) : l'app du téléphone sert dist/ sans en-têtes. Avant la copie vers iOS/Android
// (crochet « capacitor:copy:before »), la politique du web (public/_headers, bloc « /* ») est posée
// dans index.html. Le web ne change pas. frame-ancestors est sans effet dans une balise meta : retiré.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

export function politiqueWeb(entetes) {
  const ligne = entetes.split("\n").map((l) => l.trim()).find((l) => l.startsWith("Content-Security-Policy:"));
  if (!ligne) throw new Error("Aucune Content-Security-Policy dans public/_headers");
  return ligne.slice("Content-Security-Policy:".length).split(";").map((d) => d.trim())
    .filter((d) => d && !d.startsWith("frame-ancestors")).join("; ");
}

export function scriptsSansEmpreinte(html, politique) {
  const nus = [...html.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)];
  return nus.map((m) => "sha256-" + createHash("sha256").update(m[1]).digest("base64")).filter((h) => !politique.includes(h));
}

export function poserCsp(html, politique) {
  if (html.includes('http-equiv="Content-Security-Policy"')) return html;
  const balise = `<meta http-equiv="Content-Security-Policy" content="${politique}">`;
  const neuf = html.replace(/<meta charset="UTF-8"\s*\/?>/i, (m) => `${m}\n  ${balise}`);
  if (neuf === html) throw new Error("index.html sans <meta charset> : politique non posée");
  return neuf;
}

if (process.argv[1]?.endsWith("csp-app-1224.mjs")) {
  const racine = process.env.CAPACITOR_ROOT_DIR || process.cwd();
  const page = join(racine, "dist", "index.html");
  const politique = politiqueWeb(readFileSync(join(racine, "public", "_headers"), "utf8"));
  const html = readFileSync(page, "utf8");
  const nus = scriptsSansEmpreinte(html, politique);
  if (nus.length) throw new Error("Script en ligne sans empreinte dans public/_headers : " + nus.join(" "));
  writeFileSync(page, poserCsp(html, politique));
  console.log("✓ CSP posée dans dist/index.html pour l'app du téléphone");
}
