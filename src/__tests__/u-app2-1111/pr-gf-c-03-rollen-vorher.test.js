// A.u-app2 · PR-gf-c-03 (M2.p-gf-c) — part App.jsx : « ✎ Rollen » dit sur quel état on a décidé.
// L'écran envoie `vorher_droles` (altListe) avec setDroles ; si le serveur répond 409
// `grund:"veraltet"`, l'écran ferme la boîte et RELIT la liste (pas d'écriture sur une liste périmée).
// La part serveur (admin-accounts setDroles → 409 veraltet) est routée en FAUTE à son propriétaire.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const debut = APP.indexOf("const saveRollen=async()=>{");
const bloc = APP.slice(debut, APP.indexOf('setBusyK("");};', debut) + 15);

describe("A.u-app2 · PR-gf-c-03 — l'écran Rollen porte l'état d'avant", () => {
  it("setDroles part avec vorher_droles = altListe (capturée avant l'écriture)", () => {
    expect(debut).toBeGreaterThan(0);
    expect(bloc).toMatch(/callAdmin\(\{action:"setDroles",userId:ziel\.id,droles:rollenSel,vorher_droles:altListe\}\)/);
    expect(bloc.indexOf("const altListe=")).toBeLessThan(bloc.indexOf('action:"setDroles"'));
  });
  it("409 veraltet : la boîte se ferme et la liste est relue ; une autre erreur ne relit rien", () => {
    const fang = bloc.slice(bloc.lastIndexOf("catch(e){"));
    expect(fang).toMatch(/e\.grund==="veraltet"/);
    expect(fang).toMatch(/setRollenEdit\(null\)/);
    expect(fang).toMatch(/loadKonten\(\)/);
    expect(fang).toMatch(/toast\(e\.message,"warn"\)/);
  });
});
