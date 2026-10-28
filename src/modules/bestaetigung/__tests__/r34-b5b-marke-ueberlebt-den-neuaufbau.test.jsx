// ============================================================
//  R34 · B5′ (Écran-Retest 3.5) — « Uhrzeit geändert » manquait sur la carte
//  du MA après une connexion fraîche (localStorage vide). CAUSE : la carte
//  notait « déjà vu » au PREMIER montage (effet), et la relisait à chaque
//  montage suivant. Après une connexion, l'écran du MA se monte plus d'une
//  fois (chargements successifs, onglet, cadre de connexion) : le second
//  montage trouvait « vu » — la marque n'avait jamais été lue.
//  RÈGLE : une marque montrée dans CETTE ouverture de l'app reste visible
//  jusqu'à la fin de l'ouverture ; la suivante ne la remontre plus.
//
//  28.10.2026 · Koordinator (PR #24, EXT-02b B5) — RÈGLE REMPLACÉE : la marque
//  reste, d'une ouverture à l'autre, jusqu'à « Verstanden » ; le montage
//  n'écrit plus rien. `gesehenSchreiben` simulait l'écriture de l'effet de
//  montage — cet effet n'existe plus : ① mesure donc directement qu'un montage
//  n'écrit RIEN (plus strict), puis que le re-montage la montre toujours.
//  ② est réécrit sur la règle nouvelle (« bleibt auch in der nächsten
//  Öffnung, bis „Verstanden“ »). ③ inchangé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";

const E = { id: "02.11-08.11.26_0_1_0", baustelle: "ECRAN-TEST", uhrzeit: "07:00-16:00", wirk: { zaehlt: true } };
const ST = { st: "bestaetigt", uhrzeitAlt: "07:00-15:30", uhrzeitNeu: "07:00-16:00" };
const ANKER = 'data-anker="bestaetigung.uhrzeit-geaendert"';
let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
});
afterEach(() => { delete globalThis.localStorage; });

async function karte() {
  const { default: SchichtBestaetigung } = await import("../components/SchichtBestaetigung.jsx");
  const { uhrzeitMarke } = await import("../logic.js");
  const zeige = () => renderToStaticMarkup(createElement(SchichtBestaetigung, { e: E, status: ST, onAntwort: () => {}, busy: false }));
  const { uhrzeitMarkeQuittieren } = await import("../logic.js");
  const verstanden = () => uhrzeitMarkeQuittieren(uhrzeitMarke(ST, E));   // 28.10 : le SEUL geste qui écrit
  return { zeige, verstanden };
}

describe("R34 · B5′ — la marque survit aux re-montages d'une même ouverture", () => {
  it("connexion fraîche : premier montage, puis re-montage — la marque reste", async () => {
    vi.resetModules();
    const { zeige } = await karte();
    expect(zeige()).toContain(ANKER);
    expect(store, "28.10 : le montage n'écrit rien").toEqual({});
    expect(zeige(), "le second montage de la même ouverture").toContain(ANKER);
  });

  // 28.10.2026 · Koordinator (EXT-02b B5) : « ouvrir suffit » est remplacé.
  it("bleibt auch in der nächsten Öffnung, bis „Verstanden“ (Koordinator 28.10, EXT-02b B5)", async () => {
    vi.resetModules();
    const { zeige } = await karte();
    zeige();
    vi.resetModules();
    const neu = await karte();
    expect(neu.zeige(), "l'ouverture suivante la montre encore").toContain(ANKER);
    neu.verstanden();
    vi.resetModules();
    const danach = await karte();
    expect(danach.zeige(), "après « Verstanden », plus jamais").not.toContain(ANKER);
  });

  it("un changement suivant (autre heure) se remontre", async () => {
    vi.resetModules();
    store["josan:bestaetigung:uz-gesehen:" + E.id + ":07:00-16:00"] = "1";
    const { default: SchichtBestaetigung } = await import("../components/SchichtBestaetigung.jsx");
    const html = renderToStaticMarkup(createElement(SchichtBestaetigung, { e: { ...E, uhrzeit: "07:00-17:00" },
      status: { ...ST, uhrzeitNeu: "07:00-17:00" }, onAntwort: () => {}, busy: false }));
    expect(html).toContain(ANKER);
  });
});
