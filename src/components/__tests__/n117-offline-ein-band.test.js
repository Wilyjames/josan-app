// ============================================================
//  13.08 · DÉFAUT n°117 — DEUX BANDEAUX HORS LIGNE QUI SE CONTREDISENT.
//
//  Mesuré en production pendant S-141, sur `FINALTEST-MA-01`, réseau coupé.
//  Les deux bandeaux étaient affichés EN MÊME TEMPS :
//
//      .off-leiste      → « Kein Netz | Deine Eingaben werden gespeichert
//                           und später gesendet. »
//      .offline-banner  → « 📴 Offline — letzter bekannter Stand. Änderungen
//                           erst wieder mit Internet speichern. »
//
//  L'un promet que la saisie part plus tard, l'autre annonce qu'elle ne sera
//  pas enregistrée. Sur le même écran, au même instant.
//
//  C'est `OfflineLeiste` qui dit vrai : `sSet` met l'écriture en attente et
//  elle repart au retour du réseau. L'ancien bandeau décrivait un état
//  antérieur à la file P8 — et son propre commentaire de code disait « les
//  écritures attendront le retour », l'exact contraire de son texte affiché.
//
//  Ce banc ne garde pas une phrase : il garde la RÈGLE — un seul message dit
//  l'état du réseau, et il ne promet que ce que le code fait vraiment.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lire = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const APP = lire("../../legacy/App.jsx");
const LEISTE = lire("../OfflineLeiste.jsx");
const STORAGE = lire("../../lib/storage.js");

describe("n°117 · un seul bandeau dit l'état du réseau", () => {
  it("① le composant contradictoire n'existe plus", () => {
    expect(APP, "`OfflineBanner` a été supprimé, pas seulement démonté")
      .not.toMatch(/function\s+OfflineBanner\s*\(/);
  });

  it("② …et il n'est monté nulle part", () => {
    expect(APP).not.toMatch(/<OfflineBanner\s*\/?>/);
  });

  it("③ la phrase qui mentait a disparu du code", () => {
    expect(APP, "« Änderungen erst wieder mit Internet speichern »")
      .not.toMatch(/Änderungen erst wieder mit Internet speichern/);
  });

  it("④ celui qui reste est monté, une seule fois", () => {
    // 05.09 : le bandeau reçoit `nurLesen` (vue empruntée, a9-r06) — un attribut
    // ne fait pas un second bandeau.
    const n = (APP.match(/<OfflineLeiste(\s[^>]*)?\/?>/g) || []).length;
    expect(n, "deux bandeaux, c'est exactement le défaut qu'on corrige").toBe(1);
  });

  it("⑤ et il promet ce que le code fait vraiment : la mise en attente", () => {
    expect(LEISTE).toMatch(/gespeichert und später gesendet/);
    // 02.09 — n°404 a donne une CAUSE a la file (`ausstandMerken(key, json,
    // tot ? "sitzung" : "netz")`) : ce qu'une session morte a refuse ne repart
    // plus seul. L'assertion fermait la parenthese apres `json` et virait donc
    // au rouge sur un enrichissement legitime du code qu'elle surveille. Ce
    // qu'elle a a prouver ici, c'est que la promesse du bandeau (« gespeichert
    // und spaeter gesendet ») est TENUE par une mise en file de cette saisie —
    // pas le nombre d'arguments que la file prend.
    expect(STORAGE, "`ausstandMerken` — la file qui rend la promesse vraie")
      .toMatch(/ausstandMerken\(key,\s*json[,)]/);
  });

  it("⑥ il compte ce qui attend — une file muette vaut une perte", () => {
    expect(LEISTE).toMatch(/ausstehendeSchreibungen/);
    expect(LEISTE, "et il permet de forcer l'envoi").toMatch(/ausstandSenden/);
  });

  it("⑦ la classe CSS orpheline ne traîne pas dans les styles", () => {
    // Si `.offline-banner` restait, un futur écran pourrait le réutiliser
    // sans savoir qu'il porte une promesse fausse.
    const styles = lire("../../styles.js");
    expect(styles).not.toMatch(/\.offline-banner\s*\{/);
  });
});
