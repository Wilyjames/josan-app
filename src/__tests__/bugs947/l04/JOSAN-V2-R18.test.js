// ============================================================
//  BUGS-947 · L04 · JOSAN-V2-R18 (C-SUR, P3) — REVENIR AU STANDARD EFFACAIT
//  LE REPLI DU MENU.
//
//  `lokaleAnzeigeLoeschen` (src/lib/ui-schrift.js) repartait de
//  `lokaleAnzeige()`, qui ne remonte QUE les cinq champs de
//  `UI_LOKALE_FELDER` (theme, fs, fsProzent, schrift, lang), puis reecrivait
//  `josan:anzeige` ENTIERE avec ce seul extrait. Tout autre champ de la clef
//  partait — au premier rang le reglage de menu de cet appareil (`menue`,
//  clause 219 : repli des groupes et ordre par usage), que `vider le cache`
//  est pourtant cense proteger.
//
//  C'est exactement le defaut que `lokaleAnzeigeSchreiben` et
//  `lokalesMenueSchreiben` ont repare le 30.09 (D5, « on relit avant
//  d'ecrire ») ; cette TROISIEME ecriture etait restee nue.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { lokaleAnzeige, lokaleAnzeigeLoeschen, lokalesMenue,
  UI_LOKAL_KEY, UI_MENUE_FELD } from "../../../lib/ui-schrift.js";

/** Un magasin `Storage` minimal, comme les autres bancs de la maison. */
function magasin(depart = {}) {
  const m = new Map(Object.entries(depart).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    brut: (k) => (m.has(k) ? JSON.parse(m.get(k)) : null),
  };
}

const MENUE = { zu: ["planung", "lohn"], reihung: "nutzung" };
let LOCAL;

beforeEach(() => {
  LOCAL = magasin({ [UI_LOKAL_KEY]: {
    theme: "dark", fsProzent: 110, schrift: "Atkinson", lang: "de",
    [UI_MENUE_FELD]: MENUE,
    // Un champ que personne ne nomme encore : il doit survivre aussi.
    unbekanntesFeld: { a: 1 },
  } });
  vi.stubGlobal("localStorage", LOCAL);
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("JOSAN-V2-R18 · effacer un champ d'affichage ne touche pas au reste", () => {
  it("① le reglage du menu survit a `lokaleAnzeigeLoeschen(\"schrift\")`", () => {
    expect(lokalesMenue()).toEqual(MENUE);
    expect(lokaleAnzeigeLoeschen("schrift")).toBe(true);
    expect(lokalesMenue()).toEqual(MENUE);
  });

  it("② et tout champ etranger a `UI_LOKALE_FELDER` survit avec lui", () => {
    lokaleAnzeigeLoeschen("theme");
    expect(LOCAL.brut(UI_LOKAL_KEY).unbekanntesFeld).toEqual({ a: 1 });
  });

  it("③ le champ demande part VRAIMENT, et lui seul", () => {
    lokaleAnzeigeLoeschen("schrift");
    expect(lokaleAnzeige()).toEqual({ theme: "dark", fsProzent: 110, lang: "de" });
    expect(LOCAL.brut(UI_LOKAL_KEY)).toEqual({
      theme: "dark", fsProzent: 110, lang: "de",
      [UI_MENUE_FELD]: MENUE, unbekanntesFeld: { a: 1 },
    });
  });

  it("④ effacer les cinq champs d'affichage laisse le menu debout", () => {
    for (const f of ["theme", "fs", "fsProzent", "schrift", "lang"]) lokaleAnzeigeLoeschen(f);
    expect(lokaleAnzeige()).toEqual({});
    expect(lokalesMenue()).toEqual(MENUE);
  });

  it("⑤ une clef illisible ne coute pas le geste, et rien ne jette", () => {
    LOCAL.setItem(UI_LOKAL_KEY, "{ ceci n'est pas du json");
    expect(lokaleAnzeigeLoeschen("schrift")).toBe(true);
    expect(LOCAL.brut(UI_LOKAL_KEY)).toEqual({});
  });

  it("⑥ sans magasin du tout, la fonction rend false au lieu de jeter", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(lokaleAnzeigeLoeschen("schrift")).toBe(false);
  });
});
