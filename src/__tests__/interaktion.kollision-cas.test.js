// ============================================================
//  DEUX NAVIGATEURS, UNE SEULE TABLE — le compare-and-swap (06.08.2026).
//
//  le propriétaire : « tu peux faire de tel en sorte que même si tout passe par une
//  seule table qu'il y ai pas de collision ».
//
//  Le défaut : chaque écriture est un cycle LIRE → MODIFIER → ÉCRIRE sur
//  app_state. La file sSeriell ne connaît qu'UN onglet ; à deux écrans, les
//  deux lisent le même état, les deux le réécrivent, et le premier disparaît
//  sans bruit — un `upsert` ne demande jamais si quelqu'un est passé.
//
//  Ces tests montent un FAUX window.storage qui se comporte comme la table
//  réelle (une version par ligne, update conditionnel) et simulent un second
//  navigateur qui écrit AU MILIEU du cycle du premier. Sans CAS, une écriture
//  se perd ; avec, elle est rejouée sur l'état frais et les deux survivent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

let tabelle;          // la « base » : key -> { value, version }
let echtesStorage;

/** Faux serveur : même contrat que src/supabase.js après la migration. */
function serveur({ casAn = true } = {}) {
  return {
    async get(key) {
      const r = tabelle.get(key);
      return r ? { value: r.value, version: casAn ? r.version : null, da: true } : null;
    },
    async set(key, value, erwartung) {
      const r = tabelle.get(key);
      if (casAn && erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        const v = r.version + 1;
        tabelle.set(key, { value, version: v });
        return { version: v };
      }
      const v = (r ? r.version : 0) + 1;      // upsert d'avant : écrase toujours
      tabelle.set(key, { value, version: v });
      return { version: casAn ? v : null };
    },
  };
}

/** Ce que fait un repository : lire, modifier, écrire. */
const anhaengen = (storage, eintrag) => async () => {
  const vorher = await storage.sGet("state:test", { liste: [] });
  await new Promise((r) => setTimeout(r, 5));   // le temps d'un aller-retour
  await storage.sSet("state:test", { liste: [...vorher.liste, eintrag] });
};

// UN ONGLET = UNE INSTANCE DU MODULE. C'est le point : chaque onglet a son
// propre cache de versions et sa propre file. Partager une instance entre deux
// « navigateurs » simulerait un onglet, pas deux — et masquerait le défaut.
async function frischesStorage() {
  const m = await import("../lib/storage.js?kollision=" + Math.random());
  m.setDemo(false);
  return m;
}
const nOnglets = (n) => Promise.all(Array.from({ length: n }, frischesStorage));

beforeEach(() => {
  tabelle = new Map();
  echtesStorage = globalThis.window;
});
afterEach(() => { globalThis.window = echtesStorage; });

describe("deux navigateurs écrivent la même clé", () => {
  it("SANS compare-and-swap, une écriture disparaît sans bruit", async () => {
    globalThis.window = { storage: serveur({ casAn: false }) };
    const [a, b] = await nOnglets(2);
    tabelle.set("state:test", { value: JSON.stringify({ liste: [] }), version: 0 });

    // Les deux « navigateurs » lisent le même état, puis écrivent.
    await Promise.all([anhaengen(a, "A")(), anhaengen(b, "B")()]);

    const fin = JSON.parse(tabelle.get("state:test").value);
    expect(fin.liste, "c'est le défaut : un seul survit").toHaveLength(1);
  });

  it("AVEC compare-and-swap, la mutation est rejouée et les deux survivent", async () => {
    globalThis.window = { storage: serveur({ casAn: true }) };
    const [a, b] = await nOnglets(2);
    tabelle.set("state:test", { value: JSON.stringify({ liste: [] }), version: 0 });

    await Promise.all([
      a.sSeriell("state:test", anhaengen(a, "A")),
      b.sSeriell("state:test", anhaengen(b, "B")),
    ]);

    const fin = JSON.parse(tabelle.get("state:test").value);
    expect(fin.liste, "aucune des deux écritures n'est perdue").toHaveLength(2);
    expect(fin.liste.sort()).toEqual(["A", "B"]);
  });

  it("cinq navigateurs simultanés arrivent tous les cinq", async () => {
    globalThis.window = { storage: serveur({ casAn: true }) };
    const onglets = await nOnglets(5);
    tabelle.set("state:test", { value: JSON.stringify({ liste: [] }), version: 0 });

    await Promise.all(["A", "B", "C", "D", "E"].map((x, i) =>
      onglets[i].sSeriell("state:test", anhaengen(onglets[i], x))));

    const fin = JSON.parse(tabelle.get("state:test").value);
    expect(fin.liste.sort()).toEqual(["A", "B", "C", "D", "E"]);
  });

  it("huit navigateurs : le budget de reprises tient encore", async () => {
    // Ce test a trouvé un vrai défaut : à 4 reprises, le dernier servi
    // épuisait son budget et perdait son écriture. Le pire cas, c'est N−1
    // refus pour N navigateurs — la garde doit suivre.
    globalThis.window = { storage: serveur({ casAn: true }) };
    const lettres = ["A", "B", "C", "D", "E", "F", "G", "H"];
    const onglets = await nOnglets(lettres.length);
    tabelle.set("state:test", { value: JSON.stringify({ liste: [] }), version: 0 });

    await Promise.all(lettres.map((x, i) =>
      onglets[i].sSeriell("state:test", anhaengen(onglets[i], x))));

    expect(JSON.parse(tabelle.get("state:test").value).liste.sort()).toEqual(lettres);
  });

  it("la version monte d'exactement une marche par écriture", async () => {
    globalThis.window = { storage: serveur({ casAn: true }) };
    const s = await frischesStorage();
    tabelle.set("state:test", { value: JSON.stringify({ liste: [] }), version: 7 });

    await s.sSeriell("o1", anhaengen(s, "A"));
    expect(tabelle.get("state:test").version).toBe(8);
    await s.sSeriell("o1", anhaengen(s, "B"));
    expect(tabelle.get("state:test").version).toBe(9);
  });

  it("une base NON migrée continue de marcher (repli sur l'ancien upsert)", async () => {
    globalThis.window = { storage: serveur({ casAn: false }) };
    const s = await frischesStorage();
    tabelle.set("state:test", { value: JSON.stringify({ liste: [] }), version: 0 });

    await s.sSeriell("o1", anhaengen(s, "A"));
    expect(JSON.parse(tabelle.get("state:test").value).liste).toEqual(["A"]);
  });

  it("une collision n'envoie RIEN dans la file hors ligne", async () => {
    // Une collision n'est pas une panne de réseau : mettre l'état périmé en
    // attente le ferait repartir tel quel plus tard — le bug, en différé.
    globalThis.window = { storage: serveur({ casAn: true }) };
    const [a, b] = await nOnglets(2);
    tabelle.set("state:test", { value: JSON.stringify({ liste: [] }), version: 0 });

    await Promise.all([
      a.sSeriell("state:test", anhaengen(a, "A")),
      b.sSeriell("state:test", anhaengen(b, "B")),
    ]);
    expect(a.ausstehendeSchreibungen()).toHaveLength(0);
    expect(b.ausstehendeSchreibungen()).toHaveLength(0);
  });
});
