// ============================================================
//  BUGS-947 · L04 · S128-6 (constat du lot L10) — `src/lib/geo.js` DOIT
//  NOMMER SES ECHECS.
//
//  Un 429 (« trop de requetes, reessaie plus tard ») revenait indistinguable
//  d une adresse introuvable : les trois `catch{}` de `geocode` rendaient le
//  meme `null`. L ecran du carburant en fait « Adresse nicht gefunden oder
//  unvollstandig » et BLOQUE la demande : un salarie a qui OpenStreetMap n a
//  pas repondu s est fait dire que son adresse etait fausse.
//
//  Ce banc appelle le VRAI `geocodeMitGrund` / `adressePruefen`, avec `fetch`
//  remplace, et mesure les trois faits de la famille : la source REFUSE, la
//  source est ABSENTE, la source REPOND « rien ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { _adresseEinmalVergessen } from "../../../lib/adresseEinmal1225.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { geocodeMitGrund, adressePruefen, geoGrundVonAntwort, GEO } from "../../../lib/geo.js";

const echterFetch = globalThis.fetch;
const antwort = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(GEO)) delete GEO[k]; _adresseEinmalVergessen();   // chaque essai = une page neuve
});
afterEach(() => { globalThis.fetch = echterFetch; vi.restoreAllMocks(); });

describe("BUGS-947 L04 · S128-6 · la cause de l inconnu se distingue", () => {
  it("① un 429 n est pas une adresse introuvable : le motif se nomme", async () => {
    globalThis.fetch = vi.fn(async () => antwort(429, {}));
    const r = await geocodeMitGrund("Bahnhofstr. 5, 67346 Speyer");
    expect(r.punkt).toBe(null);
    expect(r.grund, "« reessaie plus tard » n est pas « cette adresse n existe pas »")
      .toBe("zu_viele_anfragen");
  });

  it("② une source qui tombe (5xx) et une source qui se tait (reseau) se distinguent", async () => {
    globalThis.fetch = vi.fn(async () => antwort(503, {}));
    expect((await geocodeMitGrund("Hauptstr. 1, 68159 Mannheim")).grund).toBe("server");

    for (const k of Object.keys(GEO)) delete GEO[k];
    globalThis.fetch = vi.fn(async () => { throw new Error("getaddrinfo ENOTFOUND"); });
    expect((await geocodeMitGrund("Hauptstr. 2, 68159 Mannheim")).grund).toBe("netz");
  });

  it("③ les sources ONT repondu et aucune ne connait : c est un FAIT, pas un motif", async () => {
    globalThis.fetch = vi.fn(async (url) => antwort(200, String(url).includes("photon") ? { features: [] } : []));
    const r = await geocodeMitGrund("Nirgendweg 999, 00000 Nirgendwo");
    expect(r.punkt).toBe(null);
    expect(r.grund, "null veut dire « mesure, et negatif »").toBe(null);
  });

  it("④ un refus NE SE MET PAS EN CACHE — un incident de reseau ne condamne pas une adresse", async () => {
    globalThis.fetch = vi.fn(async () => antwort(429, {}));
    await geocodeMitGrund("Bahnhofstr. 5, 67346 Speyer");
    expect(Object.keys(GEO).length, "rien de retenu apres un refus").toBe(0);

    globalThis.fetch = vi.fn(async (url) => antwort(200,
      String(url).includes("nominatim") ? [{ lat: "49.3167", lon: "8.4333" }] : { features: [] }));
    const zweite = await geocodeMitGrund("Bahnhofstr. 5, 67346 Speyer");
    expect(zweite.punkt, "la seconde tentative trouve").toEqual({ lat: 49.3167, lon: 8.4333 });
    expect(zweite.grund).toBe(null);
  });

  it("⑤ un point trouve par la SECONDE source efface le motif de la premiere", async () => {
    globalThis.fetch = vi.fn(async (url) => (String(url).includes("photon")
      ? antwort(200, { features: [{ properties: { countrycode: "de" }, geometry: { coordinates: [8.4333, 49.3167] } }] })
      : antwort(429, {})));
    const r = await geocodeMitGrund("Bahnhofstr. 5, 67346 Speyer");
    expect(r.punkt).toEqual({ lat: 49.3167, lon: 8.4333 });
    expect(r.grund, "une source qui a refuse n a plus rien a dire quand une autre repond").toBe(null);
  });

  it("⑥ adressePruefen porte le motif a cote, sans changer le vocabulaire de `status`", async () => {
    globalThis.fetch = vi.fn(async () => antwort(429, {}));
    const refus = await adressePruefen("Bahnhofstr. 5, 67346 Speyer");
    expect(refus.status, "les trois ecrans qui le lisent ne connaissent que ces trois mots").toBe("unbekannt");
    expect(refus.grund).toBe("zu_viele_anfragen");
    expect(refus.geprueft, "rien n a ete mesure").toBe(false);

    for (const k of Object.keys(GEO)) delete GEO[k];
    globalThis.fetch = vi.fn(async (url) => antwort(200, String(url).includes("photon") ? { features: [] } : []));
    const nichtDa = await adressePruefen("Nirgendweg 999, 00000 Nirgendwo");
    expect(nichtDa.status).toBe("unbekannt");
    expect(nichtDa.grund, "mesure et negatif : aucun motif").toBe(null);
  });

  // 16.10.2026 — AJOUTE EN REPONSE A LA QUESTION DU LOT L02 (« as-tu ajoute un
  // oubli d etat parce qu un voisin le faisait ? verifie que rien n a ECRIT cet
  // etat juste avant, et REJOUE »). Reponse : oui, une fois, et c etait ici.
  // `geocodeMitGrund` finissait par `GEO[key]=p;` puis `if(grund)delete
  // GEO[key];` — elle rangeait puis reprenait. L oubli depassait sa cible :
  // deux appels pour la MEME adresse peuvent se croiser, l un ayant passe le
  // retour anticipe avant que l autre ne remplisse le cache, et le refus du
  // second EFFACAIT le point trouve par le premier.
  it("⑧ un refus CONCURRENT n efface pas le point qu un autre appel a trouve", async () => {
    let n = 0;
    globalThis.fetch = vi.fn(async (url) => {
      n += 1;
      // Le PREMIER appel trouve ; tous les suivants prennent un 429.
      if (n === 1) return antwort(200, [{ lat: "49.3167", lon: "8.4333" }]);
      return antwort(429, String(url).includes("photon") ? { features: [] } : []);
    });
    const adresse = "Bahnhofstr. 5, 67346 Speyer";
    // Les deux partent AVANT que l un ait rempli le cache : le second a donc
    // deja franchi le retour anticipe quand le premier y ecrit.
    const [a, b] = await Promise.all([geocodeMitGrund(adresse), geocodeMitGrund(adresse)]);
    //  25.10.2026 — CES DEUX LIGNES EPINGLAIENT LE VAINQUEUR DE LA COURSE, et
    //  `Promise.all` ne le designe pas : le simulacre donne le 200 au premier
    //  appel qui atteint `fetch`, pas au premier de la liste. Sous la charge de
    //  la suite complete l ordonnancement s inverse, `a` prend le 429 et la
    //  clause rougit sur un produit INTACT — mesure : verte seule (8/8) et avec
    //  son voisin (14/14), rouge dans la suite entiere seulement.
    //
    //  CE QUE LA CLAUSE DIT DANS SON TITRE NE BOUGE PAS D UN MOT : un refus
    //  concurrent n efface pas le point qu un AUTRE appel a trouve. On mesure
    //  donc la PAIRE — l un trouve, l autre est refuse — et non lequel des deux.
    //  25.12.2026 — LA MEME QUESTION EN ROUTE EST PARTAGEE (adresseEinmal1225.js) : le second n interroge plus, il recoit la reponse du
    //  premier. Plus strict qu avant : les DEUX trouvent, aucun 429, une seule demande.
    const trouve = [a, b].filter((r) => r.punkt);
    const refuse = [a, b].filter((r) => r.grund === "zu_viele_anfragen");
    expect(trouve.length, "les deux trouvent").toBe(2); expect(n, "une seule demande").toBe(1);
    expect(trouve[0].punkt, "et il trouve le bon point").toEqual({ lat: 49.3167, lon: 8.4333 });
    expect(trouve[1].punkt).toEqual({ lat: 49.3167, lon: 8.4333 }); expect(refuse.length, "aucun ne prend un 429").toBe(0);
    expect(GEO[Object.keys(GEO)[0]], "LE POINT TROUVE SURVIT AU REFUS CONCURRENT")
      .toEqual({ lat: 49.3167, lon: 8.4333 });
  }, 20000);

  it("⑦ une reponse qui ne dit pas son etat n a pas refuse (F2 : aucune valeur inventee)", () => {
    expect(geoGrundVonAntwort({ json: async () => [] })).toBe(null);
    expect(geoGrundVonAntwort(null)).toBe("netz");
    expect(geoGrundVonAntwort({ ok: false })).toBe("abgelehnt");
    expect(geoGrundVonAntwort({ status: 200 })).toBe(null);
  });
});
