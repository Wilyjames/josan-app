// ============================================================
//  R24-06 (M1.r24, bus 20261111T090739Z-M1_r24-A-ymdj) — mineur, angle
//  fonction.
//
//  CE QUE LA PERSONNE VOYAIT : sur un poste de chantier qui tourne entre
//  beaucoup de comptes (déjà 8 réglages garés), celui qui revient retrouvait
//  l'allemand et le thème standard — son choix avait disparu, alors que
//  l'en-tête de `lib/geraete-konto.js` promet « il lui revient dès qu'il
//  revient » (décision de le propriétaire du 21.10.2026, Wortlaut 207/208).
//
//  CAUSE : à l'arrivée d'un autre compte, `angleichen` GARAIT d'abord le
//  partant — ce qui portait les garés à 9 — puis coupait le plus ancien,
//  c'est-à-dire justement celui du revenant, et ne lui rendait plus que `{}`.
//  L'ordre est inversé : on PREND d'abord le sien, on gare ensuite.
//  Conséquence voulue : après son retour il reste 8 garés, personne n'est
//  évincé.
//
//  Le banc joue le vrai module sur un magasin de session simulé (pas de
//  jsdom), comme `perf-0511/anzeige-folgt-dem-konto-beim-wechsel.test.js`.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

function magasin() {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    brut: (k) => (m.has(k) ? JSON.parse(m.get(k)) : null),
  };
}

let LOCAL, konto, mod, UI_KEY;
beforeEach(async () => {
  vi.resetModules();
  LOCAL = magasin(); konto = null;
  vi.stubGlobal("localStorage", LOCAL);
  vi.stubGlobal("window", { localStorage: LOCAL, storage: { kontoId: () => konto } });
  // une session est au poste : personne n'est « abandonné »
  LOCAL.setItem("sb-josan-auth-token", "jeton-de-banc");
  mod = await import("../../lib/geraete-konto.js");
  UI_KEY = (await import("../../lib/geraete-schluessel.js")).UI_LOKAL_KEY;
});

// 8 garés (konto-1 le plus ancien … konto-8), konto-9 en place.
function posteBienRempli() {
  const konten = {};
  for (let i = 1; i <= mod.MAX_GEPARKTE_KONTEN; i++) konten["konto-" + i] = { sprache: "sprache-" + i };
  LOCAL.setItem(UI_KEY, JSON.stringify({
    sprache: "sprache-9", theme: "dunkel",
    [mod.INHABER_FELD]: "konto-9",
    [mod.KONTEN_FELD]: konten,
  }));
}

describe("R24-06 · le poste partagé par plus de 8 comptes", () => {
  it("rend au revenant le réglage qu'il avait garé, et n'évince personne", () => {
    posteBienRempli();
    konto = "konto-1";                       // le plus ANCIEN des garés revient
    const stand = mod.anzeigeStand(LOCAL);
    expect(stand).toEqual({ sprache: "sprache-1" });     // ← rouge avant : {}
    const brut = LOCAL.brut(UI_KEY);
    expect(brut[mod.INHABER_FELD]).toBe("konto-1");
    const gares = Object.keys(brut[mod.KONTEN_FELD]);
    expect(gares).not.toContain("konto-1");              // il n'est plus garé : il est en place
    expect(gares).toContain("konto-9");                  // le partant est garé
    expect(gares.length).toBe(mod.MAX_GEPARKTE_KONTEN);  // ← rouge avant : 7 (konto-1 coupé)
  });

  it("témoin — le garé le plus ancien est bien coupé quand c'est un INCONNU qui arrive", () => {
    posteBienRempli();
    konto = "konto-neuf";
    const stand = mod.anzeigeStand(LOCAL);
    expect(stand).toEqual({});               // il n'a jamais rien choisi ici : défaut de la maison
    const gares = Object.keys(LOCAL.brut(UI_KEY)[mod.KONTEN_FELD]);
    expect(gares.length).toBe(mod.MAX_GEPARKTE_KONTEN);
    expect(gares).not.toContain("konto-1");  // le plus ancien a cédé la place au partant
    expect(gares).toContain("konto-9");
  });

  it("témoin — poste peu partagé : le revenant retrouve son choix, le partant est garé", () => {
    LOCAL.setItem(UI_KEY, JSON.stringify({
      sprache: "sprache-b",
      [mod.INHABER_FELD]: "konto-b",
      [mod.KONTEN_FELD]: { "konto-a": { sprache: "sprache-a" } },
    }));
    konto = "konto-a";
    expect(mod.anzeigeStand(LOCAL)).toEqual({ sprache: "sprache-a" });
    const brut = LOCAL.brut(UI_KEY);
    expect(brut[mod.KONTEN_FELD]).toEqual({ "konto-b": { sprache: "sprache-b" } });
  });
});
