// MA-TELEFON 23.12.2026 (gesehen von MA-RECETTE) — Netz weg in den ersten Sekunden nach einer neuen Fassung : die neue Schale war schon da, die
// App (App, MaSchlank) noch nicht, « dieser Bereich wird geladen » ohne Ende. Jetzt bleibt die alte, vollständige Fassung, bis der Vorrat da ist.
import { describe, it, expect, vi, afterEach } from "vitest";
import { coquille, antwort, anfrage, SW } from "../profils-1111/off-f-sw-coquille.js";

const schale = (v) => `<!DOCTYPE html><html><head><link rel="stylesheet" href="/assets/index-${v}.css"></head><body><script type="module" src="/assets/index-${v}.js"></script></body></html>`;
const VORRAT = ["/assets/App-NEU.js", "/assets/MaSchlank-NEU.js"], BAU = [...VORRAT, "/assets/index-NEU.css", "/assets/index-NEU.js"];
const quelle = SW.replace("[] /*__MA_VORRAT__*/", JSON.stringify(VORRAT)).replace("[] /*__BUILD_ASSETS__*/", JSON.stringify(BAU));
const mitText = (o) => { const r = antwort(o); r.text = async () => o.koerper; r.clone = () => mitText(o); return r; };

function geraet({ mitAlt = true, server = "NEU" } = {}) {
  const z = { netz: true, server };
  const sw = coquille(async (u) => {
    if (!z.netz) throw new TypeError("Failed to fetch");
    const p = new URL(u).pathname;
    if (p === "/" || p === "/index.html") return mitText({ koerper: schale(z.server) });
    return mitText({ typ: p.endsWith(".css") ? "text/css" : p.endsWith(".js") ? "text/javascript" : "image/png", koerper: "x" });
  }, quelle);
  if (mitAlt) for (const u of ["/", "/index.html"]) sw.setze(u, mitText({ koerper: schale("ALT") }));
  return { z, sw, liest: () => (sw.lies("/index.html").koerper.match(/index-(\w+)\.js/) || [])[1] };
}
afterEach(() => vi.useRealTimers());
const anstossen = (sw) => sw.holen(anfrage("/assets/index-NEU.js", { mode: "cors" }));

describe("Die neue Schale wartet auf den Vorrat des Mitarbeiters", () => {
  it("die Marken stehen im Worker (sonst prüft dieser Test nichts)", () => { expect(quelle).not.toBe(SW); expect(quelle).toContain("App-NEU"); });
  it("nach der Installation bleibt die alte Schale ; fehlt dann das Netz, öffnet die alte Fassung", async () => {
    const g = geraet(); await g.sw.installieren(); expect(g.liest()).toBe("ALT"); g.z.netz = false; expect((await g.sw.holen(anfrage("/ma/heute"))).koerper).toContain("index-ALT.js");
  });
  it("ist der Vorrat da, kommt die neue Schale", async () => {
    vi.useFakeTimers(); const g = geraet(); await g.sw.installieren(); await anstossen(g.sw); await vi.advanceTimersByTimeAsync(9000);
    for (const u of BAU) expect(g.sw.hat(u), u).toBe(true); expect(g.liest()).toBe("NEU"); expect(g.sw.lies("/").koerper).toContain("index-NEU.js");
  });
  it("Netz weg vor dem Vorrat : die alte bleibt", async () => {
    vi.useFakeTimers(); const g = geraet(); await g.sw.installieren(); await anstossen(g.sw); g.z.netz = false; await vi.advanceTimersByTimeAsync(9000); expect(g.liest()).toBe("ALT");
  });
  it("trägt der Server inzwischen eine dritte Fassung, setzt dieser Worker ihre Schale nicht", async () => {
    vi.useFakeTimers(); const g = geraet(); await g.sw.installieren(); await anstossen(g.sw); g.z.server = "DRITT"; await vi.advanceTimersByTimeAsync(9000); expect(g.liest()).toBe("ALT");
  });
  it("erste Installation (keine Schale da) : unverändert, sofort", async () => { const g = geraet({ mitAlt: false }); await g.sw.installieren(); expect(g.liest()).toBe("NEU"); });
});
