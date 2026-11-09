// ============================================================
//  09.11.2026 · KOMM-12 — « LES MESSAGES VOCAUX NE MARCHENT PAS » (prod, train 2,
//  téléphone Android) : la bulle « 🎤 Sprachnachricht » d'un fil direct affiche
//  ⚠ « nicht verfügbar », alors qu'en local elle se lit.
//  CAUSE : le CSP de production (public/_headers) dit `media-src 'self' blob:`.
//  AudioBlase posait <audio src="data:audio/…"> : le navigateur la REFUSE,
//  l'élément lève `error`, la bulle passe à « fehlt ». Vite (local) n'envoie
//  aucun CSP : le défaut ne s'y voyait pas.
//  REMÈDE : la bulle décode la data-URL sur place (lib/data-url.js, comme
//  DateiVorschau) et joue une URL blob: — permise. Le CSP n'est PAS élargi.
//  La bulle de KOMM (komm/KommAudio.jsx) ; dispoteam/audio reste intact (garde ma-chat-sprache-ui ⑥).
//  Rouge sur l'ancien code (bulle = audio/AudioBlase, src = datei.data, pas de abspielQuelle.js). INVENTÉ.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";

const DATA = "data:audio/webm;codecs=opus;base64,GkXfo0AgQoaBAUL3gQFC8oEEQvOBCEKChHdlYm1Ch4EC";
const QUELLE = "src/modules/dispoteam/komm/abspielQuelle.js";
const BLASE = readFileSync("src/modules/dispoteam/komm/KommAudio.jsx", "utf8");

function mediaSrc() {
  const m = readFileSync("public/_headers", "utf8").match(/media-src([^;\n]*)/);
  return m ? m[1].trim().split(/\s+/) : null;
}
const faux = () => { const erzeugt = [], frei = []; return { erzeugt, frei, U: {
  createObjectURL: (b) => { erzeugt.push(b); return "blob:t/" + erzeugt.length; }, revokeObjectURL: (u) => frei.push(u) } }; };

describe("KOMM-12 · Sprachnachricht jouée par blob: (le CSP de prod refuse data:)", () => {
  it("① le CSP de prod : media-src permet blob:, pas data: (le fait qui cassait la bulle)", () => {
    const src = mediaSrc();
    expect(src).toBeTruthy();
    expect(src).toContain("blob:");
    expect(src).not.toContain("data:");
  });

  it("② la bulle ne monte JAMAIS <audio src={…data}> : elle joue l'URL de abspielQuelle", () => {
    expect(existsSync(QUELLE)).toBe(true);
    expect(BLASE).not.toMatch(/<audio[^>]*src=\{\s*datei\.data\s*\}/);
    expect(BLASE).toMatch(/<audio[^>]*src=\{\s*datei\.url\s*\}/);
    expect(BLASE).toMatch(/abspielUrl\(f\.data\)/);
    expect(BLASE).toMatch(/urlFreigeben\(url\)/);   // l'URL est rendue au démontage
    expect(BLASE).not.toMatch(/<AudioBlase\b/);       // plus l'ancienne bulle (data:)
  });

  it("③ abspielUrl : data:audio/… → blob:, octets décodés, type sans paramètre", async () => {
    const { abspielUrl } = await import("../komm/abspielQuelle.js");
    const f = faux();
    const u = abspielUrl(DATA, f.U);
    expect(u.startsWith("blob:")).toBe(true);
    expect(f.erzeugt).toHaveLength(1);
    expect(f.erzeugt[0].type).toBe("audio/webm");
    expect(f.erzeugt[0].size).toBe(atob(DATA.split(",")[1]).length);
    // avec le vrai URL de Node : une vraie URL blob:
    const echt = abspielUrl(DATA);
    expect(echt.startsWith("blob:")).toBe(true);
    URL.revokeObjectURL(echt);
  });

  it("④ illisible → \"\" (la bulle dit « nicht verfügbar ») ; sans createObjectURL → data-URL", async () => {
    const { abspielUrl } = await import("../komm/abspielQuelle.js");
    const f = faux();
    expect(abspielUrl("pas une url", f.U)).toBe("");
    expect(abspielUrl("data:audio/webm;base64,%%%", f.U)).toBe("");
    expect(f.erzeugt).toHaveLength(0);
    expect(abspielUrl(DATA, {})).toBe(DATA);
  });

  it("⑤ urlFreigeben rend seulement une URL blob:", async () => {
    const { urlFreigeben } = await import("../komm/abspielQuelle.js");
    const f = faux();
    urlFreigeben("blob:t/1", f.U); urlFreigeben(DATA, f.U); urlFreigeben("", f.U);
    expect(f.frei).toEqual(["blob:t/1"]);
  });
});
