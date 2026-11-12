// ============================================================
//  PROFILS-1111 · off-l (hors ligne + PWA, axe LENTEUR) — PR-off-l-04 · BANC ROUGE VOULU.
//
//  LA COQUILLE PRÉCACHÉE (KERN, public/sw.js:88) NE PORTE PAS UN FICHIER QU'index.html DEMANDE À CHAQUE DÉMARRAGE.
//
//  index.html:81 charge `/boot-wache.js` (la garde des 12 s : « Die App startet nicht … Neu laden »). Son nom n'est pas
//  haché et il n'est pas « immutable » (public/_headers ne couvre que /assets/* et /fonts/*) : le cache HTTP ne le sert
//  pas hors ligne, et le service worker ne le garde que s'il l'a lui-même vu passer — donc jamais à la PREMIÈRE visite
//  (la page se charge avant que le worker ne la contrôle). Mesuré (scripts/profils-1111/off-l-demarrage.mjs, phase 1b) :
//  hors ligne juste après la première visite, 1 fichier refusé « 504 Offline » : /boot-wache.js — la garde du démarrage
//  manque exactement le jour où le démarrage peut rester bloqué.
//  Même règle que le 02.09.2026 (sw.js:81-87 : « pas les deux icônes qu'index.html cite »).
//
//  Le banc lit les deux fichiers du dépôt : tout script local au nom non haché cité par index.html est dans KERN.
//  Rouge aujourd'hui ; vert quand `/boot-wache.js` entre dans KERN (ou quand index.html ne le cite plus).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const html = fs.readFileSync(path.join(RACINE, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(RACINE, "public/sw.js"), "utf8");
const kern = JSON.parse((/const KERN = (\[[^\]]*\]);/.exec(sw) || [])[1] || "[]");
const skripte = [...html.matchAll(/<script\b[^>]*\bsrc="(\/[^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith("/src/") && !u.startsWith("/assets/"));

describe("PR-off-l-04 · la coquille hors ligne porte ce qu'index.html demande", () => {
  it("⓪ témoin : KERN se lit, et porte la page et les icônes", () => {
    expect(kern).toEqual(expect.arrayContaining(["/", "/index.html", "/favicon.png", "/icon-180.png"]));
    expect(skripte.length, "index.html cite au moins un script local non haché").toBeGreaterThan(0);
  });
  it("① ROUGE VOULU : chaque script local non haché d'index.html est dans KERN", () => {
    const fehlt = skripte.filter((u) => !kern.includes(u));
    expect(fehlt, "scripts d'index.html absents de la coquille précachée").toEqual([]);
  });
});
