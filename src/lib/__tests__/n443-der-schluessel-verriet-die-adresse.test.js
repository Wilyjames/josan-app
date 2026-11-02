// ============================================================
//  n°443 — LE NOM DE LA LIGNE DISAIT OÙ HABITE L'HOMME.
//
//  CE QUI ÉTAIT OUVERT, mesuré sur la base de test le 12.09.2026. Le cache de
//  géocodage nommait ses lignes d'après l'adresse : « geo:rheinstr-5-64293-
//  darmstadt ». Quarante-trois lignes, quarante-trois adresses de domicile, en
//  clair, dans le NOM de la ligne. Le cache d'itinéraires faisait pareil avec
//  les coordonnées, qu'un géocodage inverse rend à l'adresse.
//
//  POURQUOI C'ÉTAIT GRAVE. Le verrou de `app_state` ne reconnaît que la paie et
//  le dossier du personnel ; tout le reste tombe dans son « sinon, lisible ».
//  Les mêmes adresses, dans `state:personalakte`, demandent la permission du
//  personnel — et sortaient par cette porte-ci sans en demander aucune.
//  Recoupement fait en base : chaque `app:stammdaten.mitarbeiter[].adresse` se
//  retrouvait dans un nom de clef du cache.
//
//  POURQUOI LE DROIT N'EST PAS LA RÉPONSE. Le salarié a besoin de ce cache :
//  sa demande de carburant estime son trajet. Fermer la lecture casserait son
//  écran. Ce n'est pas le droit qui était mal réglé, c'est le nom qui parlait.
//
//  CE QUE CE BANC GARDE :
//   ① aucune clef de cache ne contient plus un morceau d'adresse ;
//   ② le cache garde sa vertu : même adresse, même clef, donc un seul
//     géocodage — sinon le remède coûterait un appel réseau par lecture ;
//   ③ deux adresses différentes ne partagent pas une clef ;
//   ④ le repli sans WebCrypto ne rend pas l'adresse non plus — c'est le
//     chemin qu'on oublie de regarder, et c'est là que le défaut reviendrait.
// ============================================================
import { describe, it, expect } from "vitest";
import { cacheSchluessel } from "../geo.js";
import { slug } from "../format.js";

/** Les adresses du monde de test, telles que app:stammdaten les porte. */
const ADRESSEN = [
  "Rheinstr. 5, 64293 Darmstadt",
  "Am Hauptbahnhof 20, 64293 Darmstadt",
  "Kaiserstr. 50, 60329 Frankfurt",
  "Neckarauer Str. 3, 68161 Mannheim",
  "Allersberger Str. 20, 90461 Nürnberg",
];

/** Les morceaux qui trahiraient une adresse dans un nom de clef. */
const VERRAETERISCH = (a) => {
  const s = slug(a);
  const stuecke = s.split("-").filter((x) => x.length >= 3);
  // La ville et la rue suffisent à identifier quelqu'un ; le code postal seul
  // aussi, dans un village. On les cherche tous.
  return [s, ...stuecke];
};

describe("n°443 ① — le nom de la ligne ne dit plus où habite l'homme", () => {
  it("aucune clef de géocodage ne porte un morceau de l'adresse", async () => {
    for (const a of ADRESSEN) {
      const k = await cacheSchluessel("geo:", slug(a));
      expect(k.startsWith("geo:"), k).toBe(true);
      for (const stueck of VERRAETERISCH(a)) {
        expect(k.toLowerCase(), `« ${stueck} » se lit encore dans « ${k} »`)
          .not.toContain(stueck.toLowerCase());
      }
    }
  });

  it("aucune clef d'itinéraire ne porte les coordonnées", async () => {
    const roh = "49.8726,8.6291_50.1215,8.9298";
    const k = await cacheSchluessel("route:", roh);
    expect(k.startsWith("route:")).toBe(true);
    // ON NE CHERCHE QUE DES MORCEAUX QUI VEULENT DIRE QUELQUE CHOSE. Premier
    // passage : je cherchais aussi « 49 », deux chiffres qu'une empreinte
    // hexadécimale de trente-deux signes contient presque toujours par
    // hasard — le banc rougissait sur une coïncidence et aurait fini par être
    // désarmé pour cette raison. Un contrôle qui crie à tort ne protège plus.
    for (const morceau of ["49.87", "8.62", "50.12", "8.92", "8726", "9298", roh]) {
      expect(k, `« ${morceau} » se lit encore dans « ${k} »`).not.toContain(morceau);
    }
  });
});

describe("n°443 ② — le cache garde sa vertu, sinon le remède coûte un appel réseau par lecture", () => {
  it("la même adresse rend toujours la même clef", async () => {
    for (const a of ADRESSEN) {
      const un = await cacheSchluessel("geo:", slug(a));
      const deux = await cacheSchluessel("geo:", slug(a));
      expect(deux).toBe(un);
    }
  });

  it("③ deux adresses différentes ne partagent pas une clef", async () => {
    const vues = new Map();
    for (const a of ADRESSEN) {
      const k = await cacheSchluessel("geo:", slug(a));
      expect(vues.has(k), `« ${a} » et « ${vues.get(k)} » tombent sur la même clef`).toBe(false);
      vues.set(k, a);
    }
    expect(vues.size).toBe(ADRESSEN.length);
  });

  it("les deux familles ne se mélangent pas, même sur la même chaîne", async () => {
    const a = await cacheSchluessel("geo:", "x");
    const b = await cacheSchluessel("route:", "x");
    expect(a.slice(4)).not.toBe(b.slice(6));
  });
});

describe("n°443 ④ — le repli sans WebCrypto ne rend pas l'adresse non plus", () => {
  it("sans crypto.subtle, la clef reste muette et reste stable", async () => {
    const echt = globalThis.crypto;
    try {
      // On retire WebCrypto exactement comme le ferait un contexte non sécurisé.
      Object.defineProperty(globalThis, "crypto", { configurable: true, value: undefined });
      const a = ADRESSEN[0];
      const k1 = await cacheSchluessel("geo:", slug(a) + "-repli");
      const k2 = await cacheSchluessel("geo:", slug(a) + "-repli");
      expect(k1).toBe(k2);
      expect(k1.startsWith("geo:")).toBe(true);
      for (const stueck of VERRAETERISCH(a)) {
        expect(k1.toLowerCase(), `« ${stueck} » se lit dans le repli « ${k1} »`)
          .not.toContain(stueck.toLowerCase());
      }
      // Et il sépare toujours deux adresses.
      const autre = await cacheSchluessel("geo:", slug(ADRESSEN[1]) + "-repli");
      expect(autre).not.toBe(k1);
    } finally {
      Object.defineProperty(globalThis, "crypto", { configurable: true, value: echt });
    }
  });
});
