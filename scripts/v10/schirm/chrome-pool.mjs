// ============================================================
//  VT2609 · LE POOL DE NAVIGATEURS (11.09.2026).
//
//  Ordre de Wilfrid : « chaque fenêtre Chrome ne doit plus se fermer, et
//  toutes les mesures se passent directement sur la fenêtre ». Jusqu'ici le
//  lanceur (schirm.mjs) ouvrait un Chrome par recette et le refermait :
//  quinze secondes de lancement et une page de garde par geste, des dizaines
//  de fois par journée de campagne. Ici, UN Chrome par profil, lancé une
//  fois et gardé ouvert jusqu'à la fin ; le lanceur s'y CONNECTE (puppeteer
//  .connect) et s'en DÉCONNECTE sans le fermer. Un serveur local minuscule
//  tient la carte des navigateurs ouverts.
//
//    node scripts/v10/schirm/chrome-pool.mjs                 démarrer (reste en vie)
//    node scripts/v10/schirm/chrome-pool.mjs --liste         qui est ouvert
//    node scripts/v10/schirm/chrome-pool.mjs --schliessen alle | <chemin du profil>
//
//  La carte : C:\Users\wilfr\JosanV10\chrome-pool.json { port, pid, seit }.
//  Le lanceur la lit ; si le pool ne répond pas, il lance son propre Chrome
//  comme avant (le pool est une accélération, jamais une condition).
//
//  La caméra factice (mission caméra, drapeaux de LANCEMENT de Chrome) : un
//  navigateur lancé sans caméra ne peut pas en recevoir une après coup ; si
//  une recette la demande, le pool referme ce navigateur et le relance avec
//  les drapeaux — l'écluse CHROME-<profil> du lanceur garantit qu'aucune
//  autre recette n'y travaille à cet instant.
// ============================================================
import http from "node:http";
import { writeFileSync, existsSync, readFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import puppeteer from "puppeteer-core";
import { chromePfad, SITZUNG_SCHIRM_SEKUNDEN } from "../gemeinsam.mjs";

export const KARTE = join(homedir(), "JosanV10", "chrome-pool.json");
const PORT = Number(process.env.JOSAN_V10_POOL_PORT || 47110);
const browsers = new Map(); // profil → { browser, ws, kamera, seit, benutzt }

const argsFuer = (kamera) => [
  "--no-first-run", "--disable-extensions", "--hide-scrollbars", "--disable-gpu", "--disable-component-update",
  ...(kamera ? ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-video-capture=${kamera}`] : []),
];

async function starten(profil, kamera) {
  const browser = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new", userDataDir: profil || undefined,
    protocolTimeout: Math.max(420, SITZUNG_SCHIRM_SEKUNDEN.mitJeton) * 1000,
    args: argsFuer(kamera),
  });
  const e = { browser, ws: browser.wsEndpoint(), kamera: kamera || null, seit: new Date().toISOString(), benutzt: 0 };
  browser.on("disconnected", () => { if (browsers.get(profil) === e) browsers.delete(profil); });
  browsers.set(profil, e);
  console.log(`[pool] ouvert : ${profil}${kamera ? " (caméra)" : ""}`);
  return e;
}

async function schliessen(profil) {
  const e = browsers.get(profil);
  if (!e) return false;
  browsers.delete(profil);
  try { await e.browser.close(); } catch { /* déjà parti */ }
  console.log(`[pool] fermé : ${profil}`);
  return true;
}

async function fuerProfil(profil, kamera) {
  let e = browsers.get(profil);
  if (e && kamera && e.kamera !== kamera) { await schliessen(profil); e = null; }
  if (!e) e = await starten(profil, kamera);
  e.benutzt++;
  return e;
}

const liste = () => [...browsers.entries()].map(([profil, e]) => ({ profil, ws: e.ws, kamera: e.kamera, seit: e.seit, benutzt: e.benutzt }));

async function serveurStarten() {
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
    const antwort = (code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
    try {
      if (u.pathname === "/ws") {
        const profil = u.searchParams.get("profil") || "";
        const kamera = u.searchParams.get("kamera") || "";
        if (!profil) return antwort(400, { fehler: "profil manquant" });
        const e = await fuerProfil(profil, kamera || null);
        return antwort(200, { ws: e.ws, seit: e.seit, kamera: e.kamera, benutzt: e.benutzt });
      }
      if (u.pathname === "/liste") return antwort(200, { pid: process.pid, seit: SEIT, navigateurs: liste() });
      if (u.pathname === "/schliessen") {
        const profil = u.searchParams.get("profil") || "alle";
        if (profil === "alle") { for (const p of [...browsers.keys()]) await schliessen(p); return antwort(200, { geschlossen: "alle" }); }
        return antwort(200, { geschlossen: await schliessen(profil) });
      }
      return antwort(404, { fehler: "inconnu" });
    } catch (e) { return antwort(500, { fehler: String((e && e.message) || e).slice(0, 300) }); }
  });
  await new Promise((r, j) => server.listen(PORT, "127.0.0.1", r).on("error", j));
  writeFileSync(KARTE, JSON.stringify({ port: PORT, pid: process.pid, seit: SEIT }));
  console.log(`[pool] en vie sur 127.0.0.1:${PORT} — carte ${KARTE}`);
  const adieu = async () => {
    console.log("[pool] fermeture de tous les navigateurs");
    for (const p of [...browsers.keys()]) await schliessen(p);
    try { unlinkSync(KARTE); } catch { /* déjà partie */ }
    process.exit(0);
  };
  process.on("SIGINT", adieu); process.on("SIGTERM", adieu);
  setInterval(() => { /* rester en vie */ }, 60000);
}

const SEIT = new Date().toISOString();

/** Côté client : la carte, ou null si le pool n'est pas là. */
export function karteLesen() {
  try { return existsSync(KARTE) ? JSON.parse(readFileSync(KARTE, "utf8")) : null; } catch { return null; }
}

if (process.argv[1] && /chrome-pool\.mjs$/.test(process.argv[1])) {
  const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? (process.argv[i + 1] || "alle") : null; };
  const karte = karteLesen();
  if (process.argv.includes("--liste")) {
    if (!karte) { console.log("aucun pool en vie"); process.exit(0); }
    const r = await fetch(`http://127.0.0.1:${karte.port}/liste`).then((x) => x.json()).catch((e) => ({ fehler: String(e) }));
    console.log(JSON.stringify(r, null, 1)); process.exit(0);
  }
  const zu = arg("--schliessen");
  if (zu) {
    if (!karte) { console.log("aucun pool en vie"); process.exit(0); }
    const r = await fetch(`http://127.0.0.1:${karte.port}/schliessen?profil=${encodeURIComponent(zu)}`).then((x) => x.json()).catch((e) => ({ fehler: String(e) }));
    console.log(JSON.stringify(r)); process.exit(0);
  }
  await serveurStarten();
}
