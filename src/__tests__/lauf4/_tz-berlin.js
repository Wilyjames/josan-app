// Z1-HF4 (13.12.2026) : le banc LAUF 4 joue un Drehbuch relevé À BERLIN (spieler.mjs zeitzonePruefen exige le décalage -60 le
// 26.11.2026). Importé EN PREMIER par banc-spielen.test.js : le fuseau est posé avant tout autre module, quel que soit le TZ
// du lanceur (passe UTC des bancs) ; tzZurueck() rend celui d'avant (afterAll), pour les fichiers suivants du même ouvrier.
import process from "node:process";

const VORHER = process.env.TZ;
process.env.TZ = "Europe/Berlin";
export function tzZurueck() { if (VORHER === undefined) delete process.env.TZ; else process.env.TZ = VORHER; }
