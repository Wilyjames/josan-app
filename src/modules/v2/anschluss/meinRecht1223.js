// ============================================================
//  C2-EINSTELLEN G14 (23.12.2026, défaut Z3) — LE DROIT DU PROFIL OUVERT. `appHatRecht(name)` sans profil lit le profil global de
//  lib/rechte.js, que rien ne pose : le droit était refusé à TOUS, et « Entscheidung anlegen » restait caché même à la Geschäftsführung.
//  Ici le profil vient de l'acteur (lib/akteurKarte.js, posé par l'app à la connexion et au changement de profil). Aucun acteur : refusé.
//  Les clés et les droits ne changent pas ; le serveur garde sa propre garde.
// ============================================================
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { appHatRecht } from "../kern/appTor.js";

export function meinRecht(name, profil = undefined) {
  const a = profil === undefined ? verlaufAkteur() : null, p = profil === undefined ? (a && (a.drole || a.rolle)) || null : profil;
  return p ? appHatRecht(name, p) : false;
}
