// ============================================================
//  MA-TELEFON 23.12.2026 — « APP INSTALLIEREN » DANS LE MENU (clé `app:installieren_menue_1223`, AUS).
//  Fiche : docs/schalter/app-installieren-menue-1223.md. Décision COORD4, DECISIONS-1223.md.
//
//  Chrome et Edge annoncent `beforeinstallprompt` tôt, avant que le menu existe : l'annonce est gardée ici, dès main.jsx.
//  iPhone, Safari, Firefox ne l'annoncent jamais : le menu montre alors les étapes de l'appareil.
//  DÉJÀ INSTALLÉE : l'app ouverte par son icône (istInstalliert), ou la marque `josan:pwa:installiert` de ce navigateur, posée
//  par l'app installée et par `appinstalled`. Une nouvelle annonce du navigateur veut dire « désinstallée » : la marque part.
//  Banc : __tests__/app-installieren-menue-1223.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { istInstalliert } from "../geraet/berechtigungen.js";

export const SCHALTER_APP_INSTALLIEREN = "app:installieren_menue_1223";
export const MARKE_INSTALLIERT = "josan:pwa:installiert";
export const appInstallierenAn = () => { try { return !!schalterAn(SCHALTER_APP_INSTALLIEREN); } catch { return false; } };

let angebot = null; const hoerer = new Set();
const melden = () => { for (const f of [...hoerer]) { try { f(); } catch { /* un écran n'en bloque pas un autre */ } } };
const speicher = (w) => { try { return w.localStorage || null; } catch { return null; } };
const marke = (w, an) => { const s = speicher(w); try { if (s) { if (an) s.setItem(MARKE_INSTALLIERT, "ja"); else s.removeItem(MARKE_INSTALLIERT); } } catch { /* navigation privée */ } };

/** Une fois, dans main.jsx. Clé éteinte : l'annonce n'est pas retenue, le navigateur garde sa propre invitation. */
export function installAngebotHoeren(w = typeof window === "undefined" ? null : window, an = appInstallierenAn) {
  if (!w || typeof w.addEventListener !== "function") return () => {};
  if (istInstalliert(w)) marke(w, true);
  const da = (e) => { marke(w, false); if (!an()) return; e.preventDefault(); angebot = e; melden(); };
  const fertig = () => { angebot = null; marke(w, true); melden(); };
  w.addEventListener("beforeinstallprompt", da); w.addEventListener("appinstalled", fertig);
  return () => { w.removeEventListener("beforeinstallprompt", da); w.removeEventListener("appinstalled", fertig); angebot = null; };
}
export const aufInstallAngebot = (f) => { hoerer.add(f); return () => hoerer.delete(f); };

export function schonInstalliert(w = typeof window === "undefined" ? null : window) {
  if (!w || istInstalliert(w)) return true;
  if (angebot) return false;
  try { const s = speicher(w); return !!s && s.getItem(MARKE_INSTALLIERT) === "ja"; } catch { return false; }
}

/** Ouvre l'invitation du navigateur, si elle est là. → "ja" (installée), "nein" (refusée) ou null (pas d'invitation : montrer les étapes). */
export async function installAngebotOeffnen() {
  const e = angebot; if (!e) return null;
  angebot = null;   // une annonce ne sert qu'une fois
  try { await e.prompt(); const r = await e.userChoice; melden(); return r && r.outcome === "accepted" ? "ja" : "nein"; } catch { melden(); return null; }
}

export function geraetArt(nav = typeof navigator === "undefined" ? null : navigator) {
  const ua = String((nav && nav.userAgent) || "");
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && Number(nav.maxTouchPoints) > 1)) return "iphone";
  return /Android/.test(ua) ? "android" : "rechner";
}
export const SCHRITTE = Object.freeze({
  iphone: ["Im Browser auf das Teilen-Symbol tippen (Quadrat mit Pfeil nach oben).", "„Zum Home-Bildschirm“ wählen.", "„Hinzufügen“ antippen. Danach die App über das neue Symbol öffnen."],
  android: ["Im Browser oben rechts auf die drei Punkte tippen.", "„App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.", "„Installieren“ antippen. Danach die App über das neue Symbol öffnen."],
  rechner: ["Im Browser rechts in der Adresszeile auf das Installieren-Symbol klicken.", "„Installieren“ bestätigen."],
});
