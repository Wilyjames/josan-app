// App.jsx:1748 (soupçon A.chef-lib, voisin de R24-05) — dans la démo globale le magasin écrit sous `demo:<clé>`
// (storage.js `echteKey`/`inDemoWelt`) et le canal temps réel (supabase.js `subscribe`) annonce cette clé BRUTE.
// La relecture d'App (`lade` : `keys.has(k)`, `plan:week:`…) cherche `<clé>` : le changement d'un autre poste
// n'était pas relu (il attendait le filet des 120 s). Wortlaut (101) : « la globale demo est multi-utilisateurs
// et en temps réel ». Ce banc exécute la vraie ligne qui bâtit `keys` dans le refresh d'App.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { relesenAuftrag } from "../../lib/echtzeitAbgleich.js";
import { EVENTLOG_TAG_PRAEFIX } from "../../lib/verlauf.js";

function lauf(change) {
  const quelle = zeile("const auftrag=relesenAuftrag(change);");
  const vergessen = { n: 0 };
  const keys = ausfuehren(`${quelle}\nreturn keys;`, {
    change, relesenAuftrag, EVENTLOG_TAG_PRAEFIX, verlaufScheibenVergessen: () => { vergessen.n += 1; },
  });
  return { keys, vergessen: vergessen.n };
}

describe("App.jsx:1748 — une clé demo:<clé> du temps réel est relue comme <clé>", () => {
  it("demo:state:msgs → la relecture de state:msgs part", () => {
    expect(lauf({ key: "demo:state:msgs" }).keys.has("state:msgs")).toBe(true);
  });
  it("demo:plan:week:… → la semaine est relue", () => {
    expect([...lauf({ key: "demo:plan:week:2026-11-09" }).keys]).toContain("plan:week:2026-11-09");
  });
  it("demo:state:eventlog_tag_… → les tranches vives du Verlauf tombent", () => {
    expect(lauf({ key: `demo:${EVENTLOG_TAG_PRAEFIX}2026-11-11` }).vergessen).toBe(1);
  });
  it("témoins : une clé normale reste telle quelle ; demo:push n'est pas d'un monde isolé", () => {
    expect([...lauf({ key: "state:msgs" }).keys]).toEqual(["state:msgs"]);
    expect([...lauf({ key: "demo:push" }).keys]).toEqual(["demo:push"]);
    expect(lauf({ key: "state:msgs" }).vergessen).toBe(0);
  });
});
