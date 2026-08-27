// ============================================================
//  V10 · LA FENÊTRE DU GESTE UNIQUE. Ouvre une vraie fenêtre Chrome sur
//  josan-cockpit.de avec le PROFIL PROPRE de la V10 (jamais celui de la
//  campagne v6, jamais celui de tous les jours). Wilfrid s'y connecte
//  UNE fois, ferme la fenêtre, et la session persiste dans le profil :
//  les sondes SCHIRM et la matrice de l'Œil des écrans authentifiés
//  tournent ensuite avec --profil, sans jamais toucher un mot de passe.
//
//  Le système n'entre JAMAIS d'identifiants : c'est la doctrine, et
//  c'est pourquoi cette fenêtre existe.
//
//  Usage : node scripts/v10/oeil/fenetre-anmeldung.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { chromePfad } from "../gemeinsam.mjs";

const PROFIL = join(process.env.LOCALAPPDATA, "JosanV10", "profil");
mkdirSync(PROFIL, { recursive: true });

console.log("FENÊTRE V10 : connecte-toi une fois, puis ferme la fenêtre.");
console.log("Profil : " + PROFIL);
const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: false, userDataDir: PROFIL,
  defaultViewport: null, args: ["--no-first-run", "--window-size=1280,900"],
});
const [page] = await nav.pages();
await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
nav.on("disconnected", () => {
  console.log("Fenêtre fermée : la session vit dans le profil V10.");
  process.exit(0);
});
