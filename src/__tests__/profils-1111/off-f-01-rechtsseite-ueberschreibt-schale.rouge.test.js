// ROUGE VOULU : PR-off-f-01 — ouvrir « Datenschutz », « Impressum » ou « App installieren » (liens de l'écran de connexion, même onglet) remplace la copie hors ligne de l'app par cette page — à verdir par la correction de public/sw.js (ablegen, l. 465) nommée dans docs/PROFILS-1111/off-f.md
// ============================================================
//  PROFILS 1111 · off-f (hors ligne + PWA) — 11.11.2026.
//
//  public/sw.js, `ablegen` : toute réponse HTML d'une adresse sans extension
//  est AUSSI rangée sous « /index.html » (la « copie unique » de la coquille).
//  /datenschutz, /impressum et /download/ sont de VRAIES pages HTML (public/),
//  pas la coquille : après un clic sur l'un des trois liens du pied de l'écran
//  de connexion (src/AuthGate.jsx:1173), « /index.html » du cache porte la page
//  légale. Hors ligne (ou réseau > 1,5 s), « / » rend alors cette page : l'app
//  ne s'ouvre plus tant que le réseau n'est pas revenu.
//  Mesuré au navigateur : scripts/profils-1111/off-f-sonde.mjs (PR-off-f-01).
// ============================================================
import { describe, it, expect } from "vitest";
import { coquille, antwort, anfrage } from "./off-f-sw-coquille.js";

const SCHALE = '<!DOCTYPE html><html><body><div id="root"></div><script type="module" src="/assets/index-AbCd1234.js"></script></body></html>';
const seite = (titel) => `<!DOCTYPE html><html><head><title>${titel}</title></head><body><h1>${titel}</h1></body></html>`;
const NETZ = { "/": SCHALE, "/datenschutz": seite("Datenschutzerklärung"), "/impressum": seite("Impressum"), "/download/": seite("App installieren") };

async function nachBesuch(pfad) {
  let offline = false;
  const sw = coquille(async (u) => {
    if (offline) throw new TypeError("Failed to fetch");
    const p = new URL(u).pathname;
    return antwort({ koerper: NETZ[p] != null ? NETZ[p] : SCHALE });
  });
  await sw.installieren();                       // la coquille est préchargée (KERN)
  await sw.holen(anfrage("/")); await sw.ruhe();   // l'app, en ligne
  await sw.holen(anfrage(pfad)); await sw.ruhe();  // le lien du pied de page, même onglet
  offline = true;
  const r = await sw.holen(anfrage("/"));          // l'app rouverte sans réseau
  return { r, sw };
}

describe("PR-off-f-01 · une page légale ne remplace jamais la coquille hors ligne", () => {
  for (const pfad of ["/datenschutz", "/impressum", "/download/"]) {
    it(`après ${pfad}, « / » hors ligne rend toujours l'app`, async () => {
      const { r, sw } = await nachBesuch(pfad);
      expect(sw.lies("/index.html").koerper).toContain('id="root"');
      expect(r.koerper).toContain('id="root"');
    });
  }
  it("témoin : une route de l'app (/plan) rafraîchit bien la copie unique", async () => {
    const { r } = await nachBesuch("/plan");
    expect(r.koerper).toContain('id="root"');
  });
});
