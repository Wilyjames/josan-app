// ============================================================
//  BUGS-947 · L04 · S085-4 et S085-5 — DEUX FUITES DU MAGASIN.
//
//  S085-4 (`src/lib/storage.js` L1343-1354) — apres l envoi, le rejeu de la
//  file retirait l entree SANS verifier qu elle portait encore la valeur
//  envoyee. Entre le moment ou le rejeu prend `o[key].json` et son retour du
//  reseau, l ecran peut avoir gare une valeur NEUVE sous la meme clef
//  (`schreibungVormerken`, `sSet` hors ligne). L effacement sans condition
//  emportait cette nouvelle valeur : elle n etait jamais envoyee, et rien ne
//  le disait.
//
//  S085-5 (`src/lib/storage.js` L434) — le repli hors ligne rendait `MEM[key]`
//  PAR REFERENCE, hors de `withFallback`. Tous les autres chemins de `sGet`
//  rendent une valeur fraiche. Un appelant qui modifie ce qu il a lu — et la
//  maison le fait — changeait le magasin en memoire sans jamais ecrire : sans
//  version, sans file d attente et sans trace.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const KEY = "state:wa";

/** Le magasin d equipe, tel que `supabase.js` le sert, avec une porte que le
 *  banc peut tenir OUVERTE le temps de glisser une seconde saisie. */
function welt() {
  const tisch = new Map();
  const lager = new Map();
  const zustand = { offline: false, halten: null };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (lager.has(k) ? lager.get(k) : null),
    setItem: (k, v) => { lager.set(k, String(v)); },
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(key) {
        if (zustand.offline) throw new Error("Failed to fetch");
        const r = tisch.get(key);
        return r ? { value: r.value, version: r.version, da: true } : null;
      },
      async set(key, value) {
        if (zustand.offline) throw new Error("Failed to fetch");
        if (zustand.halten) await zustand.halten;
        const r = tisch.get(key);
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return { tisch, zustand, lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("BUGS-947 L04 · S085-4 · le rejeu n emporte pas une saisie plus recente", () => {
  it("① une valeur garee PENDANT le rejeu reste en file, et part ensuite", async () => {
    const w = welt();
    const U = await import("../../../lib/storage.js");
    U.setDemo(false);

    // La saisie de la coupure : hors ligne, elle entre en file.
    w.zustand.offline = true;
    await U.sSet(KEY, { a: 1 }).catch(() => {});
    expect(U.ausstehendeSchreibungen().map((x) => x.key), "la saisie attend").toContain(KEY);

    // Le reseau revient. Le rejeu part, et on le TIENT devant la porte.
    w.zustand.offline = false;
    let oeffnen;
    w.zustand.halten = new Promise((r) => { oeffnen = r; });
    const rejeu = U.ausstandSenden();
    await new Promise((r) => setTimeout(r, 5));

    // Pendant ce temps, l ecran gare une valeur NEUVE sous la meme clef.
    U.schreibungVormerken(KEY, { a: 2 });

    oeffnen();
    await rejeu;

    expect(U.ausstehendeSchreibungen().map((x) => x.key),
      "la seconde saisie n a pas ete emportee avec la premiere").toContain(KEY);

    // Et elle part au rejeu suivant.
    w.zustand.halten = null;
    await U.ausstandSenden();
    expect(w.lies(KEY), "la valeur la plus recente arrive au serveur").toEqual({ a: 2 });
    expect(U.ausstehendeSchreibungen().map((x) => x.key)).not.toContain(KEY);
  });

  it("② le cas simple n a pas change : une file sans survenant se vide", async () => {
    const w = welt();
    const U = await import("../../../lib/storage.js");
    U.setDemo(false);
    w.zustand.offline = true;
    await U.sSet(KEY, { a: 1 }).catch(() => {});
    w.zustand.offline = false;
    const r = await U.ausstandSenden();
    expect(r.gesendet).toBe(1);
    expect(U.ausstehendeSchreibungen().map((x) => x.key)).not.toContain(KEY);
    expect(w.lies(KEY)).toEqual({ a: 1 });
  });
});

describe("BUGS-947 L04 · S085-5 · le repli hors ligne ne rend plus le magasin lui-meme", () => {
  it("③ celui qui modifie ce qu il a lu ne change pas le magasin en memoire", async () => {
    const w = welt();
    const U = await import("../../../lib/storage.js");
    U.setDemo(false);
    w.zustand.offline = false;
    await U.sSet(KEY, { audit: ["eins"] });

    // Le tunnel : la lecture tombe et retombe sur la memoire.
    w.zustand.offline = true;
    const gelesen = await U.sGet(KEY, {});
    expect(gelesen, "la valeur d avant est bien rendue").toEqual({ audit: ["eins"] });
    gelesen.audit.push("zwei");
    gelesen.fremd = true;

    const nochmal = await U.sGet(KEY, {});
    expect(nochmal, "le magasin n a pas bouge — aucune ecriture n a eu lieu")
      .toEqual({ audit: ["eins"] });
  });

  it("\u2463 la copie est PROFONDE : deux lectures ne partagent aucun tableau", async () => {
    const w = welt();
    const U = await import("../../../lib/storage.js");
    U.setDemo(false);
    w.zustand.offline = false;
    await U.sSet(KEY, { audit: ["eins"], tief: { liste: [1, 2] } });

    w.zustand.offline = true;
    const a = await U.sGet(KEY, {});
    const b = await U.sGet(KEY, {});
    expect(a).toEqual(b);
    expect(a.audit, "ni le meme tableau").not.toBe(b.audit);
    expect(a.tief, "ni le meme objet imbrique").not.toBe(b.tief);
    a.tief.liste.push(3);
    expect(b.tief.liste, "une lecture ne touche pas l autre").toEqual([1, 2]);
  });
});
