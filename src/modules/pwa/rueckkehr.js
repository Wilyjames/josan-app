// ============================================================
//  23.12.2026 · NACH EINEM UPDATE WIEDER AM SELBEN ORT (Audit Revue 05, Seite 5 : « Une mise à jour automatique a ramené le
//  navigateur au tableau de bord. Le Planspiel a été rouvert par le menu »).
//
//  BEFUND. Die App lädt für eine neue Fassung von selbst neu (main.jsx, lib/versionsWache.js, lib/neuladung.js). Jeder Start
//  führt auf die Startseite (lib/startAnsicht.js, 05.11., gegen Schleifen) — auch dieser, den niemand verlangt hat. Und die
//  Wache sah nicht, dass im Planspiel gearbeitet wird : Es liegt als eigene Seite (iframe) über der App, seine Klicks und
//  seine laufende Simulation kommen in neue-version.js nicht an.
//
//  ZWEI DINGE, nur solange das Planspiel offen ist (planspielFassung/host/Host.jsx ruft updateBegleiten) :
//   ① Wird dort gerade gearbeitet, gilt das als laufende Eingabe : das Update wartet wie bei jedem Formular.
//   ② Verlässt die Seite den Schirm, WEIL ein Update ansteht, bleibt ein Vermerk (dieser Tab, sessionStorage). Der nächste
//      Start liest ihn einmal und lässt die Adresse stehen, statt auf die Startseite zu gehen.
//  EN FERMÉ : kein Update steht an (F5, Schließen, Wechsel) → kein Vermerk ; älter als GILT_MS → ungültig ; anderes Konto,
//  Abmeldung oder neue Anmeldung → Startseite ; nach einer Rückkehr schreibt ABSTAND_MS lang niemand einen neuen Vermerk :
//  lädt die Seite kurz danach noch einmal neu, landet sie auf der Startseite, keine Schleife.
//  Dieses Modul lädt nie neu und schreibt keinen Verlaufseintrag. Den Reiter öffnet die Marke im Verlaufseintrag
//  (planspielFassung/einstieg/telefon.js) ; Profil, Fall und Ansicht stellt die Seite selbst wieder her (teile/e1-direkt.js).
// ============================================================
import { eingabeBeginnt } from "./neue-version.js";

export const RUECKKEHR_KEY = "josan:pwa:rueckkehr";
export const RUECKKEHR_ZULETZT = "josan:pwa:rueckkehr_zuletzt";
export const GILT_MS = 3 * 60_000;
export const ABSTAND_MS = 2 * 60_000;
export const PLANSPIEL_PFAD = "/mein_zwilling";
export const PLANSPIEL_RAHMEN = '[data-anker="planspiel-fassung.host"]';
/** Was die drei selbst neu ladenden Wege vorher in diesen Tab schreiben : der Hinweis « App aktualisiert » (updateHinweis.js), und die
 *  Uhrzeit eines Neuladens wegen einer fehlenden Datei (lib/neuLadenNachDeploy.js, NEULADEN_MARKEN), gültig EBEN_MS. */
const HINWEIS = "josan:pwa:aktualisiert", DATEI_MARKEN = ["diag:neuladen", "josan-chunk-neuladung"], EBEN_MS = 15_000;

const lagerVon = (w) => { try { return (w && w.sessionStorage) || null; } catch { return null; } };   // « alle Cookies blockieren » wirft schon beim Lesen
const fensterHier = () => (typeof window === "undefined" ? null : window);
const pfadVon = (w) => String((w.location && w.location.pathname) || "").replace(/\/+$/, "");

/** Steht das Planspiel gerade offen vor dem Menschen ? */
export function planspielOffen(w = fensterHier()) {
  try { return !!w && pfadVon(w) === PLANSPIEL_PFAD && !!w.document.querySelector(PLANSPIEL_RAHMEN); } catch { return false; }
}

/** Lädt die App sich gerade (oder gleich) selbst neu, weil eine neue Fassung da ist ? */
export function updateStehtAn(s, jetzt = Date.now()) {
  try {
    if (!s) return false;
    if (s.getItem(HINWEIS) != null) return true;
    return DATEI_MARKEN.some((k) => { const t = +s.getItem(k) || 0; return t > 0 && jetzt - t >= 0 && jetzt - t < EBEN_MS; });
  } catch { return false; }
}

/** Beim Verlassen der Seite. `konto` : wer angemeldet ist (window.storage.kontoId). true = vermerkt. */
export function rueckkehrMerken({ fenster = fensterHier(), jetzt = Date.now(), konto } = {}) {
  const s = lagerVon(fenster);
  if (!s) return false;
  try {
    s.removeItem(RUECKKEHR_KEY);
    if (!updateStehtAn(s, jetzt) || !planspielOffen(fenster)) return false;
    const letzte = +s.getItem(RUECKKEHR_ZULETZT) || 0;
    if (letzte && jetzt - letzte < ABSTAND_MS) return false;
    let k = konto;
    if (k === undefined) { try { k = fenster.storage.kontoId(); } catch { k = null; } }
    if (!k) return false;   // ohne Konto keine Rückkehr : niemand sieht den Ort eines anderen
    s.setItem(RUECKKEHR_KEY, JSON.stringify({ pfad: PLANSPIEL_PFAD, um: jetzt, konto: String(k) }));
    return true;
  } catch { return false; }
}

/** Beim Start : der gültige Vermerk ({ pfad, um, konto }) oder null. Er wird dabei verbraucht. */
export function rueckkehrNehmen({ fenster = fensterHier(), jetzt = Date.now() } = {}) {
  const s = lagerVon(fenster);
  if (!s) return null;
  try {
    const q = JSON.parse(s.getItem(RUECKKEHR_KEY) || "null");
    s.removeItem(RUECKKEHR_KEY);
    if (!q || q.pfad !== PLANSPIEL_PFAD || !q.konto || !(jetzt - q.um >= 0 && jetzt - q.um <= GILT_MS)) return null;
    if (pfadVon(fenster) !== PLANSPIEL_PFAD) return null;   // die Adresse ist inzwischen eine andere : sie gilt
    s.setItem(RUECKKEHR_ZULETZT, String(jetzt));
    return q;
  } catch { return null; }
}

/** Wird im Planspiel gerade gearbeitet ? Die Seite sagt es selbst (gleiche Adresse, direkt gefragt) : PSBUEHNE.arbeitet() →
 *  '' frei · 'hand' eben berührt · 'probe' eine Simulation, eine Annahme, eine Führung läuft. Eine Seite, die das noch nicht kennt : frei. */
export function planspielArbeit(w = fensterHier()) {
  try {
    const f = w && w.document && w.document.querySelector(PLANSPIEL_RAHMEN + " iframe");
    const b = f && f.contentWindow && f.contentWindow.PSBUEHNE;
    const a = b && typeof b.arbeitet === "function" ? b.arbeitet() : "";
    return a === "hand" || a === "probe" ? a : "";
  } catch { return ""; }
}

/** Solange das Planspiel offen ist. Rend l'arrêt. */
export function updateBegleiten({ fenster = fensterHier(), taktMs = 1000 } = {}) {
  if (!fenster || typeof fenster.addEventListener !== "function") return () => {};
  let ende = null;
  const schauen = () => {
    const a = planspielArbeit(fenster) !== "";
    if (a && !ende) ende = eingabeBeginnt("planspiel:arbeit");
    else if (!a && ende) { ende(); ende = null; }
  };
  const uhr = fenster.setInterval(schauen, taktMs), weg = () => { rueckkehrMerken({ fenster }); };
  fenster.addEventListener("pagehide", weg);
  schauen();
  return () => { fenster.clearInterval(uhr); fenster.removeEventListener("pagehide", weg); if (ende) { ende(); ende = null; } };
}
