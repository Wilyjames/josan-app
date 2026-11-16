// 08.11.2026 · LAUF 4 · B1-r3 — (b) le fil ouvert SUR LA PALETTE et (c) CH-03 (Thema → fil d'Abteilung).
//  ① TeamFil : composants de la palette (.mx-chat/.mx-ch-h/.mx-msgs/.mx-bm(.me)/.mx-bb/.mx-comp/.mx-sendb), rien de ChatFil (.bub, .chat-input) ;
//     CH-10 la pièce jointe passe par ChatAnhang ; CH-08 chaque bulle porte ReaktionenUnter et les gestes de useReaktionen ;
//  ② Nur-Ansicht / archivé : .mx-ro, aucune saisie ; CH-07 alsGelesen gardé par nurLesen (source) ;
//  ③ le conteneur ouvre TeamFil (ChatFil seulement par « Alle Funktionen ») ;
//  ④ CH-03 : lohn/kraftstoff/material/ln → leur Abteilung ; allgemein/problem → Disposition ; DispoFaden l'annonce.
//  Le geste réel (tap ➤ → fil a_lohn_* prérempli) : werkzeug/tap-team.cjs (thema-abt).
//  Contre-preuve : ①③④ ROUGE sur 570b53b957 (TeamFil, themaAbteilung absents ; le conteneur montait ChatFil).
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const gesten = [];
vi.mock("../../chat/hooks.js", () => ({ useKonversation: () => ({ list: [
  { id: "m1", vonId: "kai", vonName: "Kai", text: "Foto vom Gerüst", dateiId: "d1", dateiName: "geruest.jpg", ts: "2026-11-09T08:00:00Z" },
  { id: "m2", vonId: "ma-13", vonName: "Ich", text: "Danke", ts: "2026-11-09T08:05:00Z" }], senden: async () => ({}) }) }));
vi.mock("../../chat/useReaktionen.js", () => ({ useReaktionen: () => ({ gesten: (id, zu) => { gesten.push([id, zu]); return {}; } }) }));
vi.mock("../../chat/components/Reaktionen.jsx", () => ({ default: ({ id, gesperrt }) => <i data-reaktion={id} data-zu={String(gesperrt)} /> }));
vi.mock("../../chat/components/ChatAnhang.jsx", () => ({ default: ({ dateiId }) => <i data-anhang={dateiId} /> }));
const { default: TeamFil } = await import("../TeamFil.jsx");
const { themaAbteilung } = await import("../dispoFaden.js");
const { default: DispoFaden } = await import("../DispoFaden.jsx");

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const AKTIV = { art: "abteilung", konvId: "a_lohn_ma-13", abteilung: { id: "lohn", label: "Lohn" } };

describe("Team MA · fil ouvert sur la palette, CH-03", () => {
  it("① palette, CH-10, CH-08", () => {
    gesten.length = 0;
    const h = renderToStaticMarkup(<TeamFil aktiv={AKTIV} name="Ich" michId="ma-13" onVoll={() => {}} />);
    for (const c of ["mx-chat", "mx-ch-h", "mx-msgs", 'class="mx-bm"', 'class="mx-bm me"', "mx-bb", "mx-comp", "mx-sendb"]) expect(h, c).toContain(c);
    expect(h).not.toMatch(/class="bub|chat-input/);
    expect(h).toContain('data-anhang="d1"');
    expect(h).toContain('data-reaktion="m1"'); expect(h).toContain('data-reaktion="m2"');
    expect(gesten).toEqual([["m1", false], ["m2", false]]);
    expect(h).toContain('data-a="w-voll"');
  });
  it("② Nur-Ansicht et archivé : pas de saisie ; CH-07 gardé", () => {
    gesten.length = 0;
    const h = renderToStaticMarkup(<TeamFil aktiv={AKTIV} name="Ich" michId="ma-13" nurLesen />);
    expect(h).toContain("mx-ro"); expect(h).not.toContain("mx-comp");
    expect(gesten.every(([, zu]) => zu === true)).toBe(true);
    expect(renderToStaticMarkup(<TeamFil aktiv={{ ...AKTIV, archiviert: true }} name="Ich" michId="ma-13" />)).not.toContain("mx-comp");
    const q = readFileSync(join(M, "TeamFil.jsx"), "utf8");
    expect(q).toMatch(/useEffect\(\(\) => \{ if \(nurLesen\) return; repo\.alsGelesen\(aktiv\.konvId, michId\)/);
  });
  it("③ le conteneur ouvre TeamFil", () => {
    const c = readFileSync(join(M, "TeamMaB1.jsx"), "utf8");
    expect(c).toMatch(/<TeamFil key=\{aktiv\.konvId\}/);
    expect(c).toMatch(/!voll \? <TeamFil/);
  });
  it("④ CH-03 : Thema → Abteilung", () => {
    expect(["lohn", "kraftstoff", "material", "ln", "allgemein", "problem"].map(themaAbteilung)).toEqual(["lohn", "kraftstoff", "material", "ln", null, null]);
    const h = renderToStaticMarkup(<DispoFaden me={{ id: "ma-13" }} name="Ich" topic="lohn" onAbteilung={() => {}} />);
    expect(h).toContain("Geht an die Abteilung"); expect(h).toContain('data-anker="ma-team-b1.dispo-abteilung"');
    expect(renderToStaticMarkup(<DispoFaden me={{ id: "ma-13" }} name="Ich" topic="allgemein" onAbteilung={() => {}} />)).not.toContain("Geht an die Abteilung");
    expect(renderToStaticMarkup(<DispoFaden me={{ id: "ma-13" }} name="Ich" topic="lohn" nurLesen onAbteilung={() => {}} />)).not.toContain("Geht an die Abteilung");
  });
});
