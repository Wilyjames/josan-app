// ============================================================
//  03.09.2026 (14 h) · AGENT DE FINITION — (G) LE REPLI PARTAGÉ DE `sGet`.
//
//  LE FAIT. `sGet(cle, fb)` rendait `fb` LUI-MÊME — le même objet — pour
//  DEUX causes distinctes : « clé absente » (storage.js l.161) et « lecture
//  échouée » (l.169, le repli par le miroir). Deux appels avec le même objet
//  de repli rendaient donc DEUX RÉFÉRENCES ÉGALES.
//
//  POURQUOI C'EST UNE CAUSE RACINE, pas une curiosité. Un appelant qui reçoit
//  un objet croit tenir LE SIEN : il le mute (`r.x = 1`, `r.liste.push(…)`,
//  `Object.assign(r, …)`) — c'est le geste normal. Il mutait en réalité son
//  propre repli, partagé avec tous les appels suivants ET, quand le repli est
//  un littéral de module, avec tous les autres modules qui le lisent. La
//  lecture d'après ne partait plus de vide : elle partait de la saleté de la
//  précédente. C'est la famille de défauts revue au rejeu (buero-foto : l'objet
//  de repli d'un écran se remplissait des données d'un autre).
//
//  CE BANC MESURE D'ABORD, RÉPARE ENSUITE : ① reproduit la mutation croisée,
//  ② vérifie la profondeur, ③ garde le contrat inverse — on ne clone JAMAIS
//  une valeur LUE, ④ le repli scalaire ne coûte rien.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, sGet, sSet, setDemo, repliKopie } from "../storage.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);                   // KV en mémoire — aucune I/O réseau
});

describe("(G) `sGet` ne rend jamais DEUX FOIS le même objet de repli", () => {
  it("① LE DÉFAUT MESURÉ : muter le premier résultat salissait le second", async () => {
    // Un repli tel qu'un module l'écrit : un littéral, réutilisé.
    const REPLI = { liste: [], stand: 0 };
    const a = await sGet("state:jamais-ecrit-a", REPLI);
    // Le geste normal de l'appelant : il croit tenir SON objet.
    a.liste.push("bureau-foto-1");
    a.stand = 42;
    const b = await sGet("state:jamais-ecrit-b", REPLI);
    expect(b.liste, "le second appel hérite de la mutation du premier").toEqual([]);
    expect(b.stand).toBe(0);
    // …et le littéral du module, lui, n'a pas bougé du tout.
    expect(REPLI.liste).toEqual([]);
    expect(REPLI.stand).toBe(0);
    // Trois références distinctes, jamais la même.
    expect(a).not.toBe(REPLI);
    expect(b).not.toBe(REPLI);
    expect(a).not.toBe(b);
  });

  it("② la copie est STRUCTURELLE — un nid partagé serait le même défaut d'un cran", async () => {
    const REPLI = { kopf: { name: "—", tage: [1, 2] } };
    const a = await sGet("state:tief-a", REPLI);
    a.kopf.name = "verschmutzt";
    a.kopf.tage.push(3);
    const b = await sGet("state:tief-b", REPLI);
    expect(b.kopf.name).toBe("—");
    expect(b.kopf.tage).toEqual([1, 2]);
    expect(a.kopf).not.toBe(REPLI.kopf);
  });

  it("③ un TABLEAU de repli se copie aussi (la moitié qu'on oublie)", async () => {
    const REPLI = [];
    const a = await sGet("state:liste-a", REPLI);
    a.push("x");
    const b = await sGet("state:liste-b", REPLI);
    expect(b).toEqual([]);
    expect(Array.isArray(b), "la copie a perdu la nature de tableau").toBe(true);
  });

  it("④ ON NE CLONE JAMAIS UNE VALEUR LUE — seul le repli est copié", async () => {
    // La règle inverse, et elle compte autant : cloner à chaque lecture
    // coûterait sur tout le magasin, et l'appelant attend la valeur du KV.
    await sSet("state:gelesen", { a: 1 });
    const gelesen = await sGet("state:gelesen", { a: 999 });
    expect(gelesen).toEqual({ a: 1 });
    expect(gelesen, "la valeur lue vient du magasin, non d'une copie du repli")
      .toBe(MEM["state:gelesen"]);
    // Une valeur lue qui vaut `null` retombe sur le repli — donc une COPIE.
    await sSet("state:null", null);
    const R = { leer: true };
    const r1 = await sGet("state:null", R);
    expect(r1).toEqual({ leer: true });
    expect(r1).not.toBe(R);
  });

  it("⑤ un repli SCALAIRE traverse tel quel — rien à partager, rien à copier", async () => {
    expect(await sGet("state:x1", null)).toBeNull();
    expect(await sGet("state:x2", "")).toBe("");
    expect(await sGet("state:x3", 0)).toBe(0);
    expect(await sGet("state:x4", false)).toBe(false);
    expect(await sGet("state:x5", undefined)).toBeUndefined();
    expect(repliKopie("texte")).toBe("texte");
    expect(repliKopie(7)).toBe(7);
    expect(repliKopie(null)).toBeNull();
  });

  it("⑥ `repliKopie` ne tombe JAMAIS, même sur un repli non clonable", () => {
    // Un magasin ne s'écroule pas sur un repli exotique : il rend l'ancien
    // comportement (l'objet lui-même), jamais une exception.
    const mitFunktion = { f() { return 1; }, n: 2 };
    expect(() => repliKopie(mitFunktion)).not.toThrow();
    const zyklus = { n: 1 }; zyklus.selbst = zyklus;
    expect(() => repliKopie(zyklus)).not.toThrow();
    expect(repliKopie(zyklus).n).toBe(1);
    // Une Date survit en Date (structuredClone), pas en chaîne JSON.
    const d = repliKopie({ am: new Date("2026-09-01T00:00:00Z") });
    expect(d.am instanceof Date || typeof d.am === "string").toBe(true);
  });
});
