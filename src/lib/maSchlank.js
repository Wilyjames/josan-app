// ============================================================
//  R3.5.5 · EXT-27 (28.10.2026, Entscheid Koordinator #20 6480818663) — DER
//  SCHLANKE MA-EINSTIEG, HINTER `ma_schlank` (Prod AN seit LENTEUR 06.11, Staging AN).
//  Gedrosselt (Slow 4G, EXT-52) lädt der Mitarbeiter heute App.jsx und den
//  Chunk `geteilt` (≈ 1,2 MB gz, ≈ 9 s bei 200 KB/s), bevor er etwas sieht.
//  Mit dem Schalter AN rendert AuthGate für `profile.role === "mitarbeiter"`
//  den Einstieg `src/ma/MaSchlank.jsx` (EXT-52) statt App ; alle anderen
//  Rollen und Schalter AUS : unverändert.
//  Der Schalter : Build-Wert VITE_MA_SCHLANK (`an` / `aus`) vor allem ; sonst
//  AN genau auf einem Staging-Host (`umgebungVonHost` = "staging"), sonst AUS
//  (Prod, lokal, Bänke). Keine Lesung : entschieden vor dem Login.
//  28.10. (K3-BOOT, #20 6482436401) : auf dem Staging-Host (und nur dort)
//  übersteuert localStorage["v2:ma_schlank"] (`an` / `aus`) den Standard ;
//  der Build-Wert hat Vorrang, auf Prod wird der Merker nicht gelesen.
//  Vorladen bei AN : der Merker `josan:letzteRolle` (nach dem Profil) sagt,
//  was die Maske vorlädt — App, den MA-Einstieg, oder (ohne Merker) nichts.
//  Bank : src/__tests__/r355-ma-schlank-weiche.test.js
// ============================================================
import { ersteSeiteSteht } from "./nachDerLage.js";
import { umgebungVonHost, HOSTS_PRODUKTION } from "./umgebung.js";
// R3637A · 31.10.2026 : der Merker lebt in lib/letzteRolle.js (ohne Seiteneffekt) ; hier weitergereicht.
import { letzteRolleLesen, letzteRolleMerken as merken } from "./letzteRolle.js"; import { nachDerWelle } from "./startSchlank.jsx";
export { LETZTE_ROLLE_KEY, letzteRolleLesen } from "./letzteRolle.js";
/** Das Profil ist gelesen (AuthGate). Die Rolle wird gemerkt ; 12 s nach dem Laden der Seite kommen Hören und Stimme von Wily leise auf das Gerät (josan:stimme_bereit_1225 ; AUS : nichts). */
let bereitGeplant = false;
export function letzteRolleMerken(role) {
  merken(role); if (bereitGeplant || !role || typeof window === "undefined") return; bereitGeplant = true;
  nachDerWelle(() => { ersteSeiteSteht((letzteRolleLesen() || role) !== "mitarbeiter").then(() => import("./stimme/bereitHalten1225.js")).then((m) => m.bereitHalten({ rolle: letzteRolleLesen() || role })).catch(() => {}); }, 12000);
}
export const UEBERSTEUERUNG_KEY = "v2:ma_schlank";

// LENTEUR 06.11 · point 2 (ordre du coordinateur) : AN aussi sur l'hôte de prod RÉEL
// (josan-cockpit.de, www.) — sans la coque le MA chargeait 1,66 Mo br avant son premier
// écran, avec elle 0,22 Mo. Tout autre hôte « produktion » (localhost, vite preview,
// Capacitor, bancs) reste AUS. Secours : build avec VITE_MA_SCHLANK=aus.
// Banc : src/__tests__/lenteur-0611/l2-ma-schlank-prod-an.test.js
const hostJetzt = () => (typeof location !== "undefined" ? location.hostname : "");
const istProdHost = (h) => HOSTS_PRODUKTION.includes(String(h || "").trim().toLowerCase());

/** Der Schalter, rein : `env` = VITE_MA_SCHLANK, `umgebung` = die Welt des Hosts, `ueber` = der Merker (nur Staging), `host` = der Hostname. */
export function maSchlankEntscheid({ env, umgebung, ueber, host = hostJetzt() } = {}) {
  const e = String(env || "").trim().toLowerCase();
  if (e === "an") return true;
  if (e === "aus") return false;
  if (umgebung === "produktion") return istProdHost(host);
  if (umgebung !== "staging") return false;
  const u = String(ueber || "").trim().toLowerCase();
  return u !== "aus";
}

/** Der Merker v2:ma_schlank — gelesen nur auf Staging, sonst null. */
export function uebersteuerungLesen(umgebung, speicher = typeof localStorage !== "undefined" ? localStorage : null) {
  if (umgebung !== "staging" || !speicher) return null;
  try { return speicher.getItem(UEBERSTEUERUNG_KEY); } catch { return null; }
}

// dieselbe Weltwahl wie supabase.js (UMGEBUNG), ohne dessen Seiteneffekte
const UMGEBUNG = umgebungVonHost(typeof location !== "undefined" ? location.hostname : "", { dev: !!import.meta.env.DEV, lokal: import.meta.env.VITE_UMGEBUNG });
export const MA_SCHLANK_AN = maSchlankEntscheid({ env: import.meta.env.VITE_MA_SCHLANK, umgebung: UMGEBUNG, ueber: uebersteuerungLesen(UMGEBUNG) });

/** Nimmt die Weiche den MA-Einstieg ? */
export const maSchlankFuer = (role, an = MA_SCHLANK_AN) => !!an && role === "mitarbeiter";

// K4 · 29.10.2026 (K4-LESEN-DOKU, Remount-Befund) — DIE WEICHE SPRINGT NICHT UNTER EINER LAUFENDEN APP.
// Gemessen (scripts/r355/ma-warm-remount.mjs) : AuthGate wählte den Einstieg bei jedem Rendu neu
// (`!appBereit`). Nahm es die Schale, weil das Profil vor dem App-Chunk kam, und lud die Schale die
// App in sich, so sprang ein späteres Neurendern (TOKEN_REFRESHED) auf App : Abbau und Neuaufbau der
// App, Menü 1,2 s weg, 15 Daten-Requests neu. Einmal für ein Konto gewählt, bleibt die Schale ; sie
// übergibt selbst an die App (MaSchlank.jsx, ladeApp → setVoll). Schalter AUS : nie die Schale, wie bisher.
let schaleKonto = null;
/** MA-TELEFON · 25.12.2026 (clé perf:ma_erstes_bild_1225, AUS : comme hier) — l'app est déjà là, mais elle met une à deux secondes à se dessiner
 *  sur un téléphone lent. Si CE compte a SA Schicht d'AUJOURD'HUI gardée ici (josan:ma:heute, MSK.A), le premier écran la montre tout de suite. */
export function schichtZuerst(konto, { speicher = typeof localStorage !== "undefined" ? localStorage : null, jetzt = new Date() } = {}) {
  try {
    const an = JSON.parse(speicher.getItem("v2:schalter_gemerkt") || "{}"); if (an["perf:ma_erstes_bild_1225"] !== "an" || an["ma:heute_block_1219"] !== "an") return false;
    const k = JSON.parse(speicher.getItem("josan:ma:heute") || "null"), p = (n) => String(n).padStart(2, "0");
    return !!k && !!konto && k.konto === konto && !!k.heute && k.tag === `${jetzt.getFullYear()}-${p(jetzt.getMonth() + 1)}-${p(jetzt.getDate())}`;
  } catch { return false; }
}
/** Nimmt die Weiche (AuthGate) für dieses Konto die Schale ? `appBereit` = die volle App ist schon geladen. */
export function schaleNehmen({ role, konto, appBereit, an = MA_SCHLANK_AN } = {}) {
  if (!maSchlankFuer(role, an)) { schaleKonto = null; return false; }
  const k = String(konto == null ? "" : konto);
  if (schaleKonto !== null && schaleKonto === k) return true;
  if (appBereit && !schichtZuerst(k)) { schaleKonto = null; return false; }   // MA-TELEFON 25.12 : la Schicht du jour gardée sur ce téléphone passe devant, l'app se dessine derrière
  schaleKonto = k;
  return true;
}
/** Pour les bancs. */
export function _schaleVergessen() { schaleKonto = null; }

/** LENTEUR 06.11 · point 10 : le seuil de la mise en page MA (téléphone ≤ 620 px ; la tablette `.maapp`
 *  commence à 621 px, styles.js ; = TELEFON_HOCH de lib/planung/dispoReihenfolge.js, recopié ici :
 *  ce module vit dans le chunk de démarrage). Banc : lenteur-0611/l10-vorladen-neues-geraet. */
export const MA_TELEFON_MEDIA = "(max-width:620px)";
const schmalJetzt = () => { try { return typeof globalThis.matchMedia === "function" && !!globalThis.matchMedia(MA_TELEFON_MEDIA).matches; } catch { return false; } };

/** START-APP-TEILE (24.12.2026) : « Mitarbeiter » ou « Disposition », touché sur l'écran de connexion, AVANT le mot de passe — le bon côté de l'app se charge pendant
 *  la frappe. Ne donne aucun droit : le profil lu après la connexion décide seul de l'écran. */
let gewaehlt = null;
export const weltGewaehlt = (welt) => { gewaehlt = welt === "disposition" ? "app" : welt === "mitarbeiter" ? "ma" : null; };

/** Was vor dem Profil vorgeladen wird : "app" (Schalter AUS : immer, wie bisher) oder "ma". Nie null.
 *  LENTEUR 06.11 · point 10 (Entscheid Koordinator) : ohne gemerkte Rolle (neues Gerät) entschied
 *  `null` — nichts lud vor dem Profil, App + `geteilt` warteten (gemessen : MA 390 +638 ms, Dispo
 *  desktop +0,9 bis +1,1 s gegenüber Schalter AUS). Jetzt nach dem Bildschirm : schmal → "ma", breit → "app". */
export function vorladenZiel({ an = MA_SCHLANK_AN, letzteRolle = letzteRolleLesen(), schmal, wahl = gewaehlt } = {}) {
  if (!an) return "app";
  if (wahl) return wahl;
  if (!letzteRolle) return (schmal === undefined ? schmalJetzt() : !!schmal) ? "ma" : "app";
  return letzteRolle === "mitarbeiter" ? "ma" : "app";
}
