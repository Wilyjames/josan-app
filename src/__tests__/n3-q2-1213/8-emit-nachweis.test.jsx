// ============================================================
//  N3 A5 suite — ÉMETTEUR « nachweis_ablauf » : la Vorschau des Nachweise (VerwaltungBereich, la lecture ablaufVorschau).
//  Données INVENTÉES. Le crochet useNachweisEreignisse émet chaque pièce de la Vorschau une fois ; l'écran l'appelle juste
//  après le calcul de la Vorschau (même valeur, même rendu).
//   AUS : rien n'est bâti, aucun appel ; AN : une pièce = un événement, référence hachée, échéance en frist, aucun nom ni
//   type de pièce ; le rendu suivant identique n'émet rien de plus.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
const EFFEKTE = [];
vi.mock("react", async (orig) => ({ ...(await orig()), useEffect: (f) => { EFFEKTE.push(f); } }));
const { useNachweisEreignisse } = await import("../../modules/zwillingZustand/n3Emittenten1213.js");
const { rpc, AN, karte, aus, gesendet, warten, HEX16 } = await import("./_8-emit-welt.js");

beforeEach(() => { rpc.mockClear(); EFFEKTE.length = 0; });
afterEach(() => aus());
const VORSCHAU = { dossiers: [
  { id: "ma:a1|dok:g25", person: { name: "Erik Probe (erfunden)", maId: "a1" }, stueck: { name: "G25 Untersuchung", gueltigBis: "2026-12-20" } },
  { id: "ma:b2|schein:sakra", person: { name: "Tara Beispiel (erfunden)", maId: "b2" }, stueck: { name: "Sakra", gueltigBis: "2026-12-28" } },
] };
const rendern = (v) => { useNachweisEreignisse(v); return Promise.all(EFFEKTE.splice(0).map((f) => f())).then(warten); };

describe("nachweis_ablauf depuis la Vorschau des Nachweise", () => {
  it("AUS : aucun appel", async () => {
    aus();
    await rendern(VORSCHAU);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AN : une pièce = un événement, échéance en frist, aucun nom ni type ; le rendu suivant identique : rien de plus", async () => {
    karte(AN);
    await rendern(VORSCHAU);
    const e = gesendet(rpc);
    expect(e).toEqual([
      { art: "nachweis_ablauf", objektArt: "dokument", objektRef: expect.stringMatching(HEX16), titel: "Nachweis läuft ab", frist: "2026-12-20" },
      { art: "nachweis_ablauf", objektArt: "dokument", objektRef: expect.stringMatching(HEX16), titel: "Nachweis läuft ab", frist: "2026-12-28" },
    ]);
    expect(JSON.stringify(e)).not.toMatch(/erik|tara|g25|untersuchung|sakra/i);
    await rendern(VORSCHAU);
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it("A4 24.12 : une lecture tombée : rien ne part ; relue depuis 5 s, les pièces partent, une fois", async () => {
    const { leseFehlerMelden, leseFehlerFrei } = await import("../../lib/leseFehler.js"); karte(AN); vi.useFakeTimers();
    leseFehlerMelden("state:verwaltung", new Error("503")); useNachweisEreignisse({ dossiers: [{ ...VORSCHAU.dossiers[0], id: "ma:c3|dok:neu" }] }); const weg = EFFEKTE.splice(0).map((f) => f());
    await vi.advanceTimersByTimeAsync(9000); expect(rpc).not.toHaveBeenCalled();
    leseFehlerFrei("state:verwaltung"); await vi.advanceTimersByTimeAsync(4000); expect(rpc).not.toHaveBeenCalled(); await vi.advanceTimersByTimeAsync(2000); expect(rpc).toHaveBeenCalledTimes(1);
    weg.forEach((f) => f && f()); vi.useRealTimers();
  });
  it("l'écran appelle le crochet sur sa Vorschau, sans ligne ajoutée (le 1:1 de l'écran tient)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8");
    expect(src).toMatch(/\[weeks, qualis, vw\.maDokumente, vw\.dokumentTypen, vw\.maFunktionen, einstellungen\]\); useNachweisEreignisse\(vorschau\);/);
    expect(src).toMatch(/import \{ useNachweisEreignisse \} from "\.\.\/\.\.\/zwillingZustand\/n3Emittenten1213\.js"; \/\* Z1 N3 A5/);
  });
});
