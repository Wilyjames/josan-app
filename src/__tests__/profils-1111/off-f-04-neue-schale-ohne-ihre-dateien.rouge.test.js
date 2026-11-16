// ROUGE VOULU : PR-off-f-04 — à l'installation d'une nouvelle version, le service worker range la NOUVELLE coquille (« / », « /index.html ») sans les fichiers qu'elle nomme (public/sw.js, kernVorladen, l. 123-138) : si le réseau tombe avant le rechargement, l'app rouverte ne démarre plus hors ligne — à verdir par la correction nommée dans docs/PROFILS-1111/off-f.md
// ============================================================
//  PROFILS 1111 · off-f — 11.11.2026.
//  Mesuré au navigateur (scripts/profils-1111/off-f-sonde.mjs, PR-off-f-04) :
//  version B déployée pendant que l'app est ouverte → le SW B s'installe en
//  arrière-plan, « /index.html » du cache nomme assets/index-<B>.js, absent du
//  cache ; réseau coupé, app rouverte → « Die App startet nicht : Server nicht
//  erreichbar oder veraltete Version » (alors que la version A, complète,
//  était sur l'appareil une seconde plus tôt).
// ============================================================
import { describe, it, expect } from "vitest";
import { coquille, antwort, anfrage } from "./off-f-sw-coquille.js";

const schale = (v) => `<!DOCTYPE html><html><head><link rel="modulepreload" href="/assets/vendor-start-${v}.js"><link rel="stylesheet" href="/assets/index-${v}.css"></head><body><div id="root"></div><script type="module" src="/assets/index-${v}.js"></script></body></html>`;
const genannt = (html) => [...String(html).matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);

describe("PR-off-f-04 · la coquille en cache ne nomme jamais un fichier absent du cache", () => {
  it("version B installée en arrière-plan, puis plus de réseau : « / » et tout ce qu'il nomme sortent du cache", async () => {
    let offline = false;
    const sw = coquille(async (u) => {
      if (offline) throw new TypeError("Failed to fetch");
      const p = new URL(u).pathname;
      if (p === "/" || p === "/index.html") return antwort({ koerper: schale("BBBB2222") });
      if (p.endsWith(".css")) return antwort({ typ: "text/css", koerper: "body{}" });
      if (p.endsWith(".js")) return antwort({ typ: "text/javascript", koerper: "export{}" });
      return antwort({ typ: "image/png", koerper: "png" });
    });
    // la version A, complète, est sur l'appareil
    sw.setze("/index.html", antwort({ koerper: schale("AAAA1111") })); sw.setze("/", antwort({ koerper: schale("AAAA1111") }));
    for (const f of genannt(schale("AAAA1111"))) sw.setze(f, antwort({ typ: f.endsWith(".css") ? "text/css" : "text/javascript", koerper: "A" }));
    await sw.installieren();   // le SW de la version B s'installe pendant que la page A travaille
    await sw.ruhe();
    offline = true;            // le réseau tombe avant le rechargement
    const seite = await sw.holen(anfrage("/"));
    const namen = genannt(seite.koerper);
    expect(namen.length).toBeGreaterThan(0);
    const fehlt = namen.filter((f) => !sw.hat(f));
    expect(fehlt, "fichiers nommés par la coquille servie hors ligne, absents du cache").toEqual([]);
  });
});
