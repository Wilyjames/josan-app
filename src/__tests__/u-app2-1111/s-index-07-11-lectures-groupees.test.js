// A.u-app2 · S-INDEX-07 / S-INDEX-11 (M2.s-index) — requêtes groupées, même résultat.
// 07 : la vague d'archives se lit par wochenLesen (1 RPC + 1 getViele / 20) ; même forme : tableau, null pour l'illisible.
// 11 : les avis périmés d'une boîte se retirent en UN zurueckziehenAlle(ids) (2 endroits : Schicht et Storno).
// S-INDEX-08 posée au wagon a/u-app2-3-1111 (32b) : wochenLesen(welle,{basis:false,werfen:true}) — l'échec remonte toujours (05-M3).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
describe("A.u-app2 · S-INDEX-07/11", () => {
  it("07 : plus de readWeek un par un dans la vague d'archives ; wochenLesen(welle,{basis:false})", () => {
    expect(APP).not.toMatch(/welle\.map\(t=>planungRepository\.readWeek\(t,\{basis:false\}\)/);
    expect(APP).toMatch(/const geladen=\(await wochenLesen\(welle,\{basis:false\}\)\)\.filter\(Boolean\);/);
  });
  it("11 : plus de zurueckziehen un par un ; zurueckziehenAlle aux deux endroits", () => {
    expect(APP).not.toMatch(/veralteteSchichtNotifs\(l,zielFein\)\.map\(nid=>notificationsRepository\.zurueckziehen\(nid\)\)/);
    expect(APP).not.toMatch(/hinfaelligeStornoNotifs\(l,zielFein\)\.map\(nid=>notificationsRepository\.zurueckziehen\(nid\)\)/);
    expect(APP).toMatch(/notificationsRepository\.zurueckziehenAlle\(veralteteSchichtNotifs\(l,zielFein\)\)/);
    expect(APP).toMatch(/notificationsRepository\.zurueckziehenAlle\(hinfaelligeStornoNotifs\(l,zielFein\)\)/);
  });
  it("08 : le filet lit la vague par wochenLesen({ werfen }) (échec remonté)", () => {
    expect(APP).not.toMatch(/welle\.map\(tag=>planungRepository\.readWeek\(tag,\{basis:false\}\)\)/);
    expect(APP).toMatch(/const gelesen=await wochenLesen\(welle,\{basis:false,werfen:true\}\);/);
  });
});
