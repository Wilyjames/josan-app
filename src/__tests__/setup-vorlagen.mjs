// 01.10.2026 · Wortlaut 336 et 337 — les bancs n'ont pas de serveur pour
// répondre à `fetch`. Les originaux se lisent donc sur le disque, dans le MÊME
// dossier que celui que l'application sert : ce qui est rempli au banc est
// l'original, pas une doublure.
import { readFileSync } from "node:fs";
import { vorlagenLaderSetzen } from "../lib/dokument/original/laden.js";

vorlagenLaderSetzen(async (schluessel) =>
  new Uint8Array(readFileSync(new URL(`../assets/vorlagen/${schluessel}.pdf`, import.meta.url))));
