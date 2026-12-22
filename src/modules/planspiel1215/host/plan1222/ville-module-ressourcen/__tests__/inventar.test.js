// K3 · AU-5.9 / AU-5.10 : l'inventaire de K3 contre le code du jour (écrans, dossiers, sources).
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { inventar, HERKUNFT } from "../inventar.js";
import { QUELLEN } from "../../ville-module/quellen.js";
import { MODULE } from "../../profile/module.js";
import { MODUL_KARTE } from "../../../../../zwillingRegler/etape5/modulKarte.js";
import Z from "../../../../lesen/innen/zuordnung.gen.json";

const innen = (id) => !!Z.elemente[id] && !Z.elemente[id].keinInneres, L = inventar(innen);
describe("inventaire de K3", () => {
  it("16 rues, un identifiant chacune, un objet, une station ou toutes ; aucune n'écrit", () => {
    expect(L).toHaveLength(16); expect(new Set(L.map((x) => x.id)).size).toBe(16);
    for (const x of L) { expect(x.objekt, x.id).toBeTruthy(); expect(x.etappe === null || /^g[1-7]$/.test(x.etappe), x.id).toBe(true); expect(innen(x.haus), x.id).toBe(true); expect(x.kann.schreiben).toBe(false); expect(x.sichtbar.length, x.id).toBeGreaterThan(0); }
    expect(L.filter((x) => !x.kann.oeffnen).map((x) => x.id)).toEqual(["vm.notifications"]);   // la cloche, en haut de l'app
  });
  it("chaque écran nommé existe ; ceux de Ressourcen et de Verwaltung ont tous une rue, sauf la Vorsorge (santé)", () => {
    for (const x of L) for (const o of [...x.orte, ...x.nurFiche].filter((y) => /^mod\./.test(y))) expect(MODUL_KARTE, x.id).toHaveProperty(o.slice(4));
    const orte = new Set(L.flatMap((x) => [...x.orte, ...x.nurFiche]));
    const ohne = Object.entries(MODUL_KARTE).filter(([v, m]) => ["Ressourcen", "Verwaltung & Konformität"].includes(m.bereich) && !orte.has(`mod.${v}`)).map(([v]) => v);
    expect(ohne).toEqual(["medizinisch"]);
  });
  it("les 23 dossiers du concept : chacun dans une rue, une seule fois", () => {
    const unser = MODULE.filter((x) => ["ressourcen", "konformitaet", "kommunikation"].includes(x.domaene) || x.id === "diagnose").map((x) => x.id);
    expect(unser).toHaveLength(23); expect(L.flatMap((x) => x.ordner).sort()).toEqual([...unser].sort());
  });
  it("chaque source lue existe, et son origine aussi", () => {
    for (const x of L) for (const q of x.quellen) { expect(QUELLEN[q.id], `${x.id} ${q.id}`).toBeTruthy(); expect(q.herkunft, `${x.id} ${q.id}`).toBeTruthy(); }
    for (const h of Object.values(HERKUNFT)) if (h.endsWith(".js")) expect(fs.existsSync(`src/${h}`), h).toBe(true);
  });
});
