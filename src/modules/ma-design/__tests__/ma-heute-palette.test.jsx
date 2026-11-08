// ============================================================
//  08.11.2026 · MA-DESIGN — Heute d'après la palette MA (classes mx-, seed des images).
//  ① les quatre moments (vor / laeuft / nach / frei) rendent le héros attendu et ses gestes ;
//  ② la liste à faire : groupes, anneau SVG (pas de conic-gradient), frises u / s ;
//  ③ Zur Unterschrift et Alles zur Schicht : mêmes ancres que l'écran d'avant ;
//  ④ chaque classe mx- posée existe dans la palette ; aucune couleur en dur, aucun md- ;
//  ⑤ la porte : repli « ma.heute = alt » rend les deux éléments d'avant, tels quels.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaHeute from "../MaHeute.jsx";
import MaHeuteTor from "../MaHeuteTor.jsx";
import { heuteSeed } from "../vorschau/heuteSeed.js";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const rend = (moment) => {
  const seed = heuteSeed(moment);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: seed.checkins });
  qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
  qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
  return renderToStaticMarkup(<QueryClientProvider client={qc}><MaHeute {...seed.props} /></QueryClientProvider>);
};

describe("MA-DESIGN · Heute (palette)", () => {
  it("① vor : « Beginn in 20 Min. », check-in or, Route, Schicht-Chat", () => {
    const h = rend("vor");
    expect(h).toContain('data-moment="vor"');
    expect(h).toContain("Beginn in 20 Min.");
    expect(h).toContain('data-anker="heute.checkin"');
    expect(h).toContain("mx-btn gold");
    expect(h).toContain('data-anker="heute.route"');
    expect(h).toContain("Fahrgemeinschaft: MA-14 fährt");
    expect(h).toContain("150 SA · du bist Sakra · A-2291");
  });
  it("① laeuft : barre, « Vor Ort seit 06:52 · pünktlich », titre « Noch offen »", () => {
    const h = rend("laeuft");
    expect(h).toContain('data-moment="laeuft"');
    expect(h).toMatch(/Läuft · noch 4 Std\. 30 Min\./);
    expect(h).toContain("mx-bar");
    expect(h).toContain("Vor Ort seit 06:52 · pünktlich");
    expect(h).toContain("Noch offen");
  });
  it("① nach : « Schicht beendet », « Zur Unterschrift · 2 », plus de Route", () => {
    const h = rend("nach");
    expect(h).toContain("Schicht beendet");
    expect(h).toContain("Zur Unterschrift · 2");
    expect(h).not.toContain('data-anker="heute.route"');
  });
  it("① frei : « Heute frei », la prochaine Schicht, titre « Für dich »", () => {
    const h = rend("frei");
    expect(h).toContain('data-moment="frei"');
    expect(h).toContain("Heute frei");
    expect(h).toContain("Nächste Schicht: Mo., 07:00 · BS-014");
    expect(h).toContain("Für dich");
  });
  it("② groupes, anneau SVG, échéances u / s", () => {
    const h = rend("vor");
    expect(h).toContain("Dringend"); expect(h).toContain("Heute &amp; morgen"); expect(h).toContain("Später");
    expect(h).toMatch(/<span class="mx-ring"[^>]*><svg/);
    expect(h).toContain('<span class="mx-due u">in der App</span>');
    expect(h).toContain('<span class="mx-due s">geplant</span>');
    expect(h).toContain('<span class="mx-due u">seit 7 Tagen</span>');
    expect(h).toContain('<span class="mx-due">kein Termin</span>');
  });
  it("③ Zur Unterschrift et Alles zur Schicht gardent leurs ancres", () => {
    const h = rend("vor");
    for (const a of ["sakra-mappe-zur-unterschrift", "sakra-mappe-zu-oeffnen", "sakra-mappe-zu-wartet", "heute.alles-zur-schicht", "start.ma.woche", "sakra-mappe-aushaenge"])
      expect(h).toContain(`data-anker="${a}"`);
    expect(h).toContain("Geschäftsführung · gültig bis 31.12.2026");
  });
  it("④ chaque classe mx- existe dans la palette ; ni md-, ni couleur en dur", () => {
    const def = new Set([...MA_APP_CSS.matchAll(/\.mx-([A-Za-z0-9_-]+)/g)].map((m) => "mx-" + m[1]));
    for (const m of ["vor", "laeuft", "nach", "frei"]) {
      const h = rend(m);
      const benutzt = new Set([...h.matchAll(/class="([^"]*)"/g)].flatMap((x) => x[1].split(/\s+/)).filter((c) => c.startsWith("mx-")));
      expect([...benutzt].filter((c) => !def.has(c))).toEqual([]);
      expect(h).not.toMatch(/class="[^"]*\bmd-/);
      expect(h).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgba?\(/);
    }
    const src = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/#[0-9a-fA-F]{6}\b/);
  });
  it("⑤ la porte : repli « alt » rend les éléments d'avant tels quels", () => {
    const h = renderToStaticMarkup(<MaHeuteTor alt lageEl={<div data-anker="lage-ma.tor">alt-lage</div>} sakraEl={<p>alt-sakra</p>} />);
    expect(h).toBe('<div data-anker="lage-ma.tor">alt-lage</div><p>alt-sakra</p>');
  });
});
