// ============================================================
//  11.11.2026 · revue « notifications » — UN GESTE DE LA CLOCHE À LA FOIS,
//  ET UN GESTE REFUSÉ LE DIT.
//
//  Mesuré à la lecture de NotificationBell.handleAktion :
//   ① les portes d'écriture (`bestaetigen`, `ablehnen`, `erinnern`,
//     `markAlleGelesen`) étaient appelées SANS `await` ni `catch`. Un refus
//     de la porte — garde de droit « meldungen » (torwache), « Bereits
//     bestätigt » (S181-8), « Meldung nicht gefunden » (S181-6), réseau —
//     devenait une promesse rejetée que personne n'écoutait : l'écran
//     montrait l'effet (glockeVorab), la relecture le retirait, et rien
//     n'était dit. Exactement le « geste qui ne s'écrit pas » que ces
//     portes ont été écrites pour DIRE.
//   ② aucun verrou : un double tap sur « Bestätigen » d'une cloche de
//     Schicht appelait l'hôte deux fois (deux écritures de Bestätigung, et,
//     en « Ablehnen », deux boîtes de motif à la file).
//
//  `gesteWache()` rend un exécuteur : un geste par clé (l'id de la cloche)
//  tant que le précédent court ; l'échec est attrapé et dit par `toast`.
//  Rend `true` si le geste a abouti, `false` sinon (déjà en cours, refusé).
// ============================================================
import { tt } from "../../i18n.js";

export function gesteWache() {
  const laeuft = new Set();
  return async function ausfuehren(schluessel, tun, toast) {
    const k = String(schluessel);
    if (laeuft.has(k)) return false;
    laeuft.add(k);
    try {
      await tun();
      return true;
    } catch (e) {
      console.warn("[glocke] Geste abgewiesen", e);
      if (typeof toast === "function") toast(tt(String((e && e.message) || "Speichern fehlgeschlagen")), "err");
      return false;
    } finally {
      laeuft.delete(k);
    }
  };
}
