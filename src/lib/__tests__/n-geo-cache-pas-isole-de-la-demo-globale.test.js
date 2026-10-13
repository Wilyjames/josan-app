// ============================================================
//  LE CACHE DE GÉOCODAGE N'ÉTAIT PAS ISOLÉ DE LA DÉMO GLOBALE (M7, 13.10.2026).
//
//  Trouvé par la fenêtre des 42 en balayant les écritures : `geo.js` écrit
//  ses clés (`geo:<empreinte>`, `route:<empreinte>`) par `sGet`/`sSet` comme
//  n'importe quel module, mais `storage.js#inDemoWelt` — la porte qui
//  redirige une écriture vers `demo:<clé>` pendant la démo globale (Wortlaut
//  42, Bloc 6.2 : « tout ce qu'ils font ne compte pas ») — ne reconnaît que
//  `state:|plan:|app:stammdaten$|chat:|file:|foto:|backup:`. `geo:` et
//  `route:` n'y sont pas : une estimation de trajet calculée PENDANT une
//  démo globale (Kraftstoff-Anfrage, `distanceKm`) écrivait DIRECTEMENT dans
//  le magasin RÉEL, partagé par tout le monde — pas dans l'espace démo.
//
//  ÉTAPE 1 VÉRIFIÉE AVANT TOUT CORRECTIF : rien ne dit que ce partage est
//  voulu. Ni un commentaire à la liste des préfixes (`storage.js:218-236`,
//  qui ne discute que `state:|plan:|chat:|file:|foto:|backup:`, et dont
//  l'HISTORIQUE — `git log -p` — montre que chaque absence passée (`foto:`,
//  06.08) fut un OUBLI corrigé, jamais une exclusion débattue), ni chez le
//  producteur (`lib/geo.js` ignore `istGlobalDemo`/`GLOBAL_DEMO` : il
//  n'existe aucune branche démo), ni dans un banc (`szenario.27c-globale-
//  demo.test.js` n'exerce ni `geo:` ni `route:`). La SEULE exclusion de la
//  famille `app:` qui existe EST documentée : `app:demoglobal` lui-même,
//  « hors préfixe — le drapeau vit dans le réel » (modules/demo/global.js) —
//  parce que c'est le drapeau qui PORTE la démo, pas une donnée qu'elle
//  produit. Un cache de géocodage n'a pas cette raison : ce n'est pas un
//  oubli JUSTIFIÉ, c'est le même trou que `foto:` en 06.08.
//
//  PÉRIMÈTRE : `route:` passe par la MÊME fonction (`cacheSchluessel`, seule
//  productrice de clés dynamiques du magasin — toute autre clé de l'app est
//  un littéral ou une constante nommée, vérifié par balayage de `sGet(`/
//  `sSet(`) et porte EXACTEMENT le même défaut ; le corriger seul en
//  laissant `route:` ouvert rouvrirait la fuite par la porte d'à côté.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../storage.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { globalDemoAktivieren, globalDemoDeaktivieren } from "../../modules/demo/global.js";

const ADMIN = "Administrator";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
  _resetDemo();
});
afterEach(() => setGlobalDemo(false));

const inDerDemo = async (fn) => {
  await globalDemoAktivieren(ADMIN, "master");
  try { await fn(); } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
};

describe("le cache de géocodage (geo:, route:) reste isolé de la démo globale", () => {
  it("une entrée geo: écrite en démo ne doit pas remplacer la vraie", async () => {
    await sSet("geo:darmstadt-centre", { lat: 49.87, lon: 8.65 });
    await inDerDemo(async () => {
      await sSet("geo:darmstadt-centre", { lat: 0, lon: 0 });
    });
    expect(await sGet("geo:darmstadt-centre", null)).toEqual({ lat: 49.87, lon: 8.65 });
  });

  it("une entrée geo: NEUVE, écrite en démo, ne doit pas atterrir dans le magasin réel", async () => {
    await inDerDemo(async () => {
      await sSet("geo:speyer-bahnhof", { lat: 49.32, lon: 8.43 });
    });
    expect(await sGet("geo:speyer-bahnhof", null)).toBeNull();
  });

  it("route: suit la même règle que geo: — même producteur (cacheSchluessel), même porte", async () => {
    await sSet("route:a_b", 12.3);
    await inDerDemo(async () => { await sSet("route:a_b", 999); });
    expect(await sGet("route:a_b", null)).toBe(12.3);
    await inDerDemo(async () => { await sSet("route:c_d", 7.5); });
    expect(await sGet("route:c_d", null)).toBeNull();
  });
});
