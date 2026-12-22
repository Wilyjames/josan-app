// ============================================================
//  QUAND UN ÉCRAN NE SE CHARGE PLUS — la logique, sans React.
//
//  VU EN PRODUCTION le 08.08.2026. Les écrans se chargent à la demande
//  (`React.lazy`, App.jsx). Chaque build nomme ses fichiers par empreinte :
//  `ProjekteBereich-D5j_lkT-.js`. Au déploiement suivant, ce fichier
//  n'existe plus — et le serveur, en bon SPA, répond `index.html` avec un
//  type `text/html`. Le navigateur refuse ce module.
//
//  Personne n'avait de barrière d'erreur au-dessus : l'échec remontait
//  jusqu'à la racine et React démontait TOUT. Écran blanc, sans un mot.
//
//  Qui le voit ? N'IMPORTE QUI ayant l'app ouverte pendant une mise en
//  ligne — donc, un jour d'exploitation, l'équipe entière. Et seulement
//  sur un écran pas encore ouvert : celui qu'on n'avait pas visité est
//  précisément celui qui casse.
//
//  Deux règles, ici en clair pour qu'elles soient vérifiables :
//   ① reconnaître CE défaut-là, et pas une autre panne ;
//   ② ne recharger que si cela a une chance de servir — jamais en boucle.
// ============================================================

/** Ce message dit-il « ton fichier a disparu sous tes pieds » ? */
export function istVeralteterChunk(fehler) {
  const txt = String(
    (fehler && (fehler.message || fehler.reason || fehler.text)) || fehler || ""
  );
  if (!txt) return false;
  // Les formulations des moteurs. Chromium, Firefox et WebKit ne disent pas
  // la même chose — et Chromium en a changé en cours de route. En manquer
  // une, c'est laisser l'écran blanc SUR CE NAVIGATEUR-LÀ, et personne ne
  // vérifie avec Safari le jour du déploiement.
  return (
    /failed to fetch dynamically imported module/i.test(txt) ||
    /error loading dynamically imported module/i.test(txt) ||
    /importing a module script failed/i.test(txt) ||
    /expected a javascript(-or-wasm)? module script/i.test(txt) ||
    /non-javascript mime type/i.test(txt) ||
    /is not a valid javascript mime type/i.test(txt)
  );
}

/** 22.12.2026 (AU-7.7) — L'ÉCHEC QUI N'EST PAS UN FICHIER MANQUANT. Vite enveloppe AUSSI la suite d'un import
 *  (`import("…").then((m) => m.lire())`) : un refus du serveur (« Keine Berechtigung … ») part alors en
 *  `vite:preloadError`, et la page se rechargeait toute seule (QM, ville ouverte : la ville disparaissait).
 *  Vrai seulement pour une réponse de l'app : un `Error` simple ou un objet d'erreur du serveur, avec un message qui
 *  n'est pas celui d'un module ou d'un style. Les erreurs du moteur (SyntaxError, TypeError, ReferenceError : un mélange
 *  de deux builds) et l'absence de détail gardent la règle d'avant. */
export function istAntwortDerApp(fehler) {
  if (!fehler || typeof fehler !== "object") return false;
  const txt = String(fehler.message || "");
  if (!txt || istVeralteterChunk(fehler) || /preload css|module/i.test(txt)) return false;
  return !["SyntaxError", "TypeError", "ReferenceError"].includes(String(fehler.name || ""));
}

/** Délai minimal entre deux rechargements automatiques. */
export const NEULADEN_ABSTAND_MS = 60_000;

/**
 * Peut-on recharger la page pour aller chercher le nouveau build ?
 *
 * NON si le poste est hors ligne : recharger jetterait l'utilisateur
 * dehors sans rien réparer — le fichier manque parce qu'il n'y a pas de
 * réseau, pas parce qu'il a changé de nom.
 *
 * NON si l'on vient déjà de le faire : sans cette borne, un build
 * réellement cassé ferait tourner la page en boucle, et l'utilisateur ne
 * verrait jamais le message qui explique.
 */
export function darfNeuLaden({ zuletzt = 0, jetzt = 0, online = true } = {}) {
  if (online === false) return false;
  return jetzt - (+zuletzt || 0) > NEULADEN_ABSTAND_MS;
}

/** R3.4 · 27.10.2026 (U6) — un module à la demande qui arrive VIDE. Quand le
 *  gestionnaire `vite:preloadError` a empêché l'erreur (il recharge la page),
 *  Vite résout l'import à `undefined` : on le dit comme ce qu'il est — un
 *  fichier périmé — au lieu de laisser React lire `undefined.default`. */
export function modulGeliefert(m) {
  if (m && typeof m === "object" && "default" in m) return m;
  throw new Error("Failed to fetch dynamically imported module (vite:preloadError: Modul nicht geliefert)");
}

/** P100-06 / P070-05 · 11.11.2026 (A.l-perf) — DIRE LA VRAIE CAUSE.
 *
 *  Hors ligne, un écran pas encore en cache échoue exactement comme un
 *  écran dont le fichier a changé de nom : même message du moteur. L'app
 *  disait alors « Neue Version verfügbar » alors qu'il manquait le RÉSEAU.
 *  Le mot juste n'est pas un détail : « Neu laden » hors ligne mène à la
 *  page d'erreur du navigateur, tandis que l'écran s'ouvrira seul au retour
 *  du réseau (planeNachholen).
 *
 *  Règle PURE, sans navigator ni React, pour qu'elle soit la même partout
 *  (FaulerBildschirm.jsx, et tout autre repli à venir) :
 *    "offline"  le fichier manque et le poste n'a pas de réseau ;
 *    "veraltet" le fichier manque et le réseau est là → nouveau build ;
 *    "fehler"   tout le reste : une vraie panne, on montre son message.
 */
export function chunkFehlerArt(fehler, { online = true } = {}) {
  if (!istVeralteterChunk(fehler)) return "fehler";
  return online === false ? "offline" : "veraltet";
}
