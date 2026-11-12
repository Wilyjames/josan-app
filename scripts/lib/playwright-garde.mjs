// ============================================================
//  12.11.2026 · TRAIN 34 — L'ENVELOPPE COMMUNE DES SONDES NAVIGATEUR (A.chef-lib,
//  décision A 06:55Z ①). Les scripts node qui lancent Chromium hors de vitest
//  (docs/AUDIT-sondes-sans-garde-1111.md, 95 scripts) prennent playwright ICI, et
//  non plus directement : à l'import,
//   ① l'environnement du processus perd toute adresse Supabase réelle
//      (umgebungEntschaerfen : http://127.0.0.1:9) — un vite lancé dans le même
//      processus ne la voit plus ;
//   ② chaque navigateur et chaque contexte coupe HTTP ET WebSocket vers un
//      *.supabase.co réel (gardeNavigateur), et note la tentative ;
//   ③ à la sortie, une tentative notée fait sortir le script en code 1, en la nommant.
//  Sentinelle : src/__tests__/banc-ohne-prod/enveloppe-sondes.test.js.
// ============================================================
import pw from "playwright";
import { gardeNavigateur, umgebungEntschaerfen } from "./banc-ohne-prod.mjs";

umgebungEntschaerfen(process.env);
export const versuche = globalThis.__bancOhneProdVersuche || (globalThis.__bancOhneProdVersuche = []);
gardeNavigateur(pw, versuche);
process.on("exit", () => {
  if (!versuche.length) return;
  console.error(`[banc-ohne-prod] cette sonde a tenté de joindre un Supabase RÉEL depuis le navigateur (coupé) : ${versuche.slice(0, 5).join(" · ")}`);
  process.exitCode = 1;
});

export const { chromium, firefox, webkit, devices, request, selectors, errors } = pw;
export default pw;
