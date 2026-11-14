// ZERO PR-off-f-04 (M2.fix-profils-off-ma, 11.11.2026) — la coquille neue n'entre au cache qu'avec ses /assets/.
// Complète le banc profil (corps illisible → l'ancienne reste) par le chemin d'un vrai navigateur (corps lisible).
import { describe, it, expect } from "vitest";
import { coquille, antwort, anfrage } from "../profils-1111/off-f-sw-coquille.js";

const schale = (v) => `<!DOCTYPE html><html><head><link rel="modulepreload" href="/assets/vendor-start-${v}.js"><link rel="stylesheet" href="/assets/index-${v}.css"></head><body><div id="root"></div><script type="module" src="/assets/index-${v}.js"></script></body></html>`;
const genannt = (html) => [...String(html).matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
const lesbar = (o) => { const a = antwort(o); a.text = async () => a.koerper; return a; };

function welt({ assetsKaputt = false, alteDa = true } = {}) {
  const st = { offline: false };
  const sw = coquille(async (u) => {
    if (st.offline) throw new TypeError("Failed to fetch");
    const p = new URL(u).pathname;
    if (p === "/" || p === "/index.html") return lesbar({ koerper: schale("BBBB2222") });
    if (p.startsWith("/assets/") && assetsKaputt) throw new TypeError("Failed to fetch");
    if (p.endsWith(".css")) return lesbar({ typ: "text/css", koerper: "body{}" });
    if (p.endsWith(".js")) return lesbar({ typ: "text/javascript", koerper: "export{}" });
    return lesbar({ typ: "image/png", koerper: "png" });
  });
  if (alteDa) {
    sw.setze("/index.html", lesbar({ koerper: schale("AAAA1111") })); sw.setze("/", lesbar({ koerper: schale("AAAA1111") }));
    for (const f of genannt(schale("AAAA1111"))) sw.setze(f, lesbar({ typ: f.endsWith(".css") ? "text/css" : "text/javascript", koerper: "A" }));
  }
  return { sw, st };
}

describe("PR-off-f-04 · nouvelle coquille seulement avec ses fichiers", () => {
  it("réseau sain : les /assets/ de B entrent, puis la coquille B ; hors ligne, « / » = B et tout ce qu'il nomme est là", async () => {
    const { sw, st } = welt();
    await sw.installieren(); await sw.ruhe();
    for (const f of genannt(schale("BBBB2222"))) expect(sw.hat(f), f).toBe(true);
    st.offline = true;
    const seite = await sw.holen(anfrage("/"));
    expect(seite.koerper).toContain("BBBB2222");
    expect(genannt(seite.koerper).filter((f) => !sw.hat(f))).toEqual([]);
  });
  it("les /assets/ de B ne viennent pas : la coquille A reste, complète", async () => {
    const { sw, st } = welt({ assetsKaputt: true });
    await sw.installieren(); await sw.ruhe();
    expect(sw.lies("/index.html").koerper).toContain("AAAA1111");
    expect(sw.lies("/").koerper).toContain("AAAA1111");
    st.offline = true;
    const seite = await sw.holen(anfrage("/"));
    expect(genannt(seite.koerper).filter((f) => !sw.hat(f))).toEqual([]);
  });
  it("témoin : première installation (aucune coquille), la coquille entre comme avant", async () => {
    const { sw } = welt({ assetsKaputt: true, alteDa: false });
    await sw.installieren(); await sw.ruhe();
    expect(sw.lies("/index.html").koerper).toContain("BBBB2222");
  });
});
