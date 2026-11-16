// ============================================================
//  H2 · storage.js:2205 — la fusion à trois voies traitait les données
//  POSITIONNELLES comme des valeurs :
//   · une liste SANS id (ni `id`, ni `sid`, ni `tag`) changée des deux côtés
//     était remplacée en BLOC par la copie de l'appareil (entrées retirées par
//     l'autre ressuscitées, positions décalées) ;
//   · state:conf2 / state:durchfuehrung (index du Kasten DANS la valeur,
//     `b<bi>:t<d>:p<pi>`, D6_WERT_INDEX_SCHLUESSEL) étaient fusionnés clé par
//     clé : après une ré-indexation côté serveur, la marque de l'appareil
//     tombait sur le Kasten voisin.
//  Attendu (fermé en cas d'échec) : RIEN n'est écrit, l'entrée est GARÉE —
//  conservée dans la file, visible, en attente d'une décision explicite.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage, NETZ } from "./_fusion-welt.js";

let W, P, S;
beforeEach(async () => {
  W = welt(); P = platte(); S = await ladeStorage(W, P);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

async function horsLigne(K, avant, meins, server) {
  W.legeAn(K, avant);
  await S.sGet(K, null);                                     // l'écran lit v1
  W.wirf(NETZ());
  await S.sSet(K, meins);                                    // tunnel : en file, avec sa lecture de départ
  W.heile();
  W.fremdSchreibt(K, server, Date.now() - 60_000);           // le collègue, AVANT ma saisie (ma saisie est la plus récente)
}
function gareeEtConservee(K, meins, server) {
  expect(W.wert(K), "le serveur n'a pas été écrasé").toEqual(server);
  const e = S.ausstehendeSchreibungen().find((x) => x.key === K);
  expect(e, "l'entrée reste dans la file (rien n'est supprimé)").toBeTruthy();
  expect(e.grund, "garée : retenue pour décision").toBe("kollision");
  expect(e.geparkt, "garée, et dit pourquoi").toBeTruthy();
  expect(e.wartetAufBestaetigung, "visible : elle attend une décision explicite").toBe(true);
  expect(JSON.parse(P.m.get("ausstand:schreiben"))[K].json, "la saisie est conservée entière").toBe(JSON.stringify(meins));
}

describe("H2 · storage.js:2205 · pas de fusion automatique des données positionnelles", () => {
  it("liste SANS id changée des deux côtés : garée, pas remplacée en bloc", async () => {
    const K = "state:lnklaerung";
    const avant = { "05.10.26": ["Nowak", "Popescu", "Yildiz"] };
    const meins = { "05.10.26": ["Nowak", "Popescu", "Yildiz (krank)"] };
    const server = { "05.10.26": ["Popescu", "Yildiz"] };     // le bureau a retiré Nowak
    await horsLigne(K, avant, meins, server);
    const r = await S.ausstandSenden();
    expect(r.gesendet, "rien n'est parti").toBe(0);
    gareeEtConservee(K, meins, server);
    const n = W.setsAuf(K).length;
    await S.ausstandSenden(); await S.ausstandSenden();
    expect(W.setsAuf(K).length, "garée : aucun envoi automatique ensuite").toBe(n);
    gareeEtConservee(K, meins, server);
    expect(S.ausstandBestaetigen(K), "la décision explicite est offerte").toBe(true);
    await S.ausstandSenden();
    expect(W.wert(K), "après décision explicite seulement, la saisie part").toEqual(meins);
  });

  it("state:conf2 (index du Kasten dans la valeur) ré-indexé côté serveur : garé, pas fusionné clé par clé", async () => {
    const K = "state:conf2";
    const avant = { "05.10_Popescu": { schichten: { "b3:t1:p0": "ok3", "b4:t1:p0": "ok4" } } };
    const meins = { "05.10_Popescu": { schichten: { "b3:t1:p0": "ok3", "b4:t1:p0": "nein" } } };   // je marque le Kasten 4
    const server = { "05.10_Popescu": { schichten: { "b3:t1:p0": "ok4" } } };                     // cascade : Kasten 3 retiré, 4 → 3
    await horsLigne(K, avant, meins, server);
    const r = await S.ausstandSenden();
    expect(r.gesendet, "rien n'est parti").toBe(0);
    gareeEtConservee(K, meins, server);
  });

  it("témoin : une valeur simple (non positionnelle) se fusionne toujours seule", async () => {
    const K = "state:fahrzeugliste";
    await horsLigne(K, { km: 1000, farbe: "weiss" }, { km: 1250, farbe: "weiss" }, { km: 1000, farbe: "blau" });
    expect((await S.ausstandSenden()).gesendet).toBe(1);
    expect(W.wert(K)).toEqual({ km: 1250, farbe: "blau" });
  });
});
