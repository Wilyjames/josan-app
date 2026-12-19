// ============================================================
//  ROUGES 403 (18.12.2026) — LES GARDES CLIENT du lot 403 (AUDIT-403, C2-403-SCAN @ 62c3588f92).
//  Clé read_from["fix:403_rest_1218"] === "an" (AUS par défaut ; fiche docs/schalter/fix-403-rest-1218.md) — la même clé
//  que la migration 20261218560000_fix_403_rest.sql (neuf lectures : forme vide côté serveur).
//  Trois appels où une réponse vide MENTIRAIT, gardés ici : on n'appelle pas le serveur quand le profil n'a pas le droit,
//  et l'appelant reçoit LA MÊME ERREUR qu'aujourd'hui (texte et code), sans la requête qui finissait en 403 :
//   · stammdaten_fichen_lesen   (authorize('mitarbeiter.write')) — vide dirait « aucune fiche » ;
//   · wiederherstellung_pruefen (authorize('config.write'))      — vide laisserait la restauration continuer ;
//   · app_config upsert des réglages Verbrauch (Fuhrpark)        — policy app_config_schreiben (config.write).
//  Aucun droit élargi : la garde ne fait que refuser plus tôt ce que le serveur refuse. Profil inconnu (pas d'acteur de
//  session, ou un acteur sans profil ni fiche) → on ne devine pas : l'appel part comme aujourd'hui, le serveur juge.
//  Session Mitarbeiter (une fiche, aucun profil Dispo) → refusé. Profils : l'UNION du compte (comme authorize()).
//  La liste déclarée (fix403-gardes.json) est lue par scripts/c2-403/scan.mjs.
//  AUS : chaque garde ne fait rien.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { verlaufAkteur } from "./akteurKarte.js";   // même acteur que verlauf.js (qui y pose son lecteur), sans tirer le journal ni le pont
import { liveRollen } from "./rechteSpeicher.js"; import { standardRollen } from "./rechteKatalog.js";   // pas rechte.js : il tire profil-laden et sitzungsPoll (le banc diag-1119 en un morceau perdait son ordre d'init) ; la ligne « je Konto » de hatRecht ne vaut que pour baustellen.adresse_bearbeiten
import { MITARBEITER_WRITE_SERVER } from "./roles.js";

export const FIX403_SCHALTER = "fix:403_rest_1218";
// La liste déclarée, en JS : un import JSON ici faisait perdre son ordre d'init au banc diag-1119-fuhrpark-pdf (assemblage en un
// morceau). src/lib/fix403-gardes.json (lu par scripts/c2-403/scan.mjs) en est la copie : le banc fix-403-client exige l'égalité.
export const FIX403_GARDEN = Object.freeze([
  {"art": "rpc", "name": "stammdaten_fichen_lesen", "recht": "mitarbeiter.write", "ort": "src/data/repositories/stammdatenTabellen.js"},
  {"art": "rpc", "name": "wiederherstellung_pruefen", "recht": "config.write", "ort": "src/lib/backup.js"},
  {"art": "tabelle", "name": "app_config", "ops": ["upsert"], "recht": "config.write", "ort": "src/modules/fuhrpark/repository.js"},
]);
const CONFIG_WRITE_SERVER = ["master", "chefin"];   // config.write : Administrator, Geschäftsführung (rolle_aus_drole)

export function fix403An() { try { return schalterAn(FIX403_SCHALTER) === true; } catch { return false; } }

/** Les profils du compte : `null` = inconnu (on ne garde pas) ; `[]` = session Mitarbeiter (fiche sans profil Dispo). */
export function fix403Profile(ich = undefined) {
  try {
    const a = ich !== undefined ? ich : verlaufAkteur();
    if (!a) return null;
    const l = [...new Set([...(Array.isArray(a.droles) ? a.droles : []), a.drole].filter(Boolean).map(String))];
    if (l.length) return l;
    return a.maId ? [] : null;
  } catch { return null; }
}

/** `true` = ne pas appeler (clé AN, profil connu, droit absent). */
export function fix403Verweigert(recht, standard, ich = undefined) {
  if (!fix403An()) return false;
  const p = fix403Profile(ich);
  if (p === null) return false;
  if (!p.length) return true;
  try { const liste = liveRollen(recht) || standardRollen(recht) || standard || []; return !p.some((r) => liste.includes(r)); } catch { return false; }   // = hatRecht (table vivante, standard du code, repli) sur l'union des profils
}

const fehler = (text, extra) => Object.assign(new Error(text), extra);

/** Les portes, appelées juste avant l'appel serveur ; lèvent l'erreur d'aujourd'hui, sinon ne font rien. */
export const fix403Tor = {
  stammdatenFichen(ich = undefined) {
    if (fix403Verweigert("mitarbeiter.write", MITARBEITER_WRITE_SERVER, ich))
      throw fehler("stammdaten_fichen_lesen: Keine Berechtigung — Mitarbeiter-Stammdaten", { code: "kein_recht", fix403: true });
  },
  wiederherstellungPruefen(ich = undefined) {
    if (fix403Verweigert("config.write", CONFIG_WRITE_SERVER, ich)) {
      const cause = { code: "42501", message: "Diese Rolle darf keine Tabellen wiederherstellen" };
      throw fehler("Wiederherstellung angehalten: Prüfung nicht möglich (" + cause.message + ")", { cause, fix403: true });
    }
  },
  fuhrparkEinstellungen(e, ich = undefined) {
    if (!e || (e.verbrauchAuto == null && e.verbrauchBus == null)) return;
    if (fix403Verweigert("config.write", CONFIG_WRITE_SERVER, ich))
      throw fehler('app_config upsert: new row violates row-level security policy for table "app_config"', { fix403: true });
  },
};
