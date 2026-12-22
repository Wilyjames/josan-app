// K1 · AU-5.9 : la part de K1 dans l'inventaire commun tient au code du jour. Les lectures sont mesurées, pas crues.
import { describe, it, expect } from "vitest";
import { inventar, ZUSATZ, HERKUNFT } from "../inventar.js";
import { MODULE } from "../module.js";
import { MODUL_KARTE } from "../../../../../zwillingRegler/etape5/modulKarte.js";
import Z from "../../../../lesen/innen/zuordnung.gen.json";
import { HEUTE, JETZT, bankPorten } from "./_welt.js";

const innen = (id) => !!Z.elemente[id] && !Z.elemente[id].keinInneres;
describe("K1 · inventar", () => {
  it("une ligne par module, tous les champs dits, l'écran du chemin retour est un des 72", () => {
    const l = inventar(innen);
    expect(l.map((x) => x.id)).toEqual(MODULE.map((m) => `vm.${m.id}`));
    expect(Object.keys(ZUSATZ).sort()).toEqual(MODULE.map((m) => m.id).sort());
    for (const x of l) { expect(x.objekt).toBeTruthy(); expect(x.nurFiche).toEqual([]); expect(x.quellen.length).toBeGreaterThan(0); for (const q of x.quellen) expect([x.id, q.id, !!q.herkunft && !!q.wort]).toEqual([x.id, q.id, true]); for (const v of [x.rueckweg, ...x.sichtbar]) expect([x.id, v, v in MODUL_KARTE]).toEqual([x.id, v, true]); }
  });
  it("la rue est dans le bâtiment de chacun de ses écrans", () => { for (const m of MODULE) for (const v of m.ansichten) expect(m.orte).toContain(`mod.${v}`); });
  it("les lectures écrites sont celles que le module demande vraiment", async () => {
    for (const m of MODULE) {
      const gefragt = new Set(), echt = bankPorten();
      const porten = new Proxy(echt, { get: (o, n) => (typeof o[n] !== "function" ? o[n] : (...a) => { if (n in HERKUNFT) gefragt.add(n); return o[n](...a); }) });
      await m.lesen({ profil: "master", heute: HEUTE, basis: { porten, jetzt: JETZT } }).catch(() => null);
      expect([m.id, [...gefragt].sort()]).toEqual([m.id, [...ZUSATZ[m.id].lectures].sort()]);
    }
  });
});
