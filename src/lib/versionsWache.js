// ============================================================
//  04.11.2026 — DIE VERSIONSWACHE (Inhaber, Bildschirmfoto der Navigation :
//  « la barre de navigation est problématique en fonction des browser et de
//  la cache ou de ce qui est resté en cache dans le server … la barre est
//  schief … ignorer tout ce qui était en attente dans le server et commencer
//  à zéro »).
//
//  BEFUND. Sein Foto zeigt die Navigation eines ALTEN Builds (Gruppenkopf
//  « Geschäftsführung » über flachen Ressorts) — die Seite kam aus einem
//  Cache : der Service Worker antwortet einer Navigation nach 1,5 s aus
//  seiner Kopie (sw.js NETZ_FRIST_MS), und die Ankündigung « neue-version »
//  kommt nur, wenn der Worker selbst neu installiert. Wer die alte Seite aus
//  dem Cache bekam, behielt sie bis zum nächsten Zufall.
//
//  DIE WACHE. Beim Start, alle 5 min und beim Zurückkehren auf den Tab fragt
//  die Seite den Server — an JEDEM Cache vorbei (`?frisch=`, `no-store`, der
//  Worker lässt diese Anfrage durch) — welches Einstiegsbündel er JETZT
//  ausliefert. Ist es ein anderes als das laufende : hart neu laden (eigene
//  Caches leeren, Worker auffrischen), aber erst nach der Eingabe, und
//  höchstens einmal pro Minute (Schleifenschutz). Daten werden nicht berührt.
// ============================================================
import { hartNeuLaden } from "./hartNeuLaden.js";
import { nachDerEingabe } from "./updateOhneKlick.js";
import { saisieLaeuftIrgendwo } from "../modules/pwa/neue-version.js"; import { vorNeuladenMerken } from "../modules/pwa/updateHinweis.js";
import { sollNeuLaden } from "./neuladung.js";

const MUSTER = /\/assets\/index-[A-Za-z0-9_-]+\.js/;
const MARKE = "josan-versionswache";
export const WACHE_TAKT_MS = 5 * 60 * 1000;

/** Rein : das Einstiegsbündel, das ein HTML-Text nennt (oder null). */
export function buendelAusHtml(html) {
  const m = MUSTER.exec(String(html || ""));
  return m ? m[0] : null;
}

/** Rein : das Einstiegsbündel der laufenden Seite (oder null). */
export function laufendesBuendel(doc) {
  if (!doc || typeof doc.querySelectorAll !== "function") return null;
  for (const s of doc.querySelectorAll("script[src]")) {
    const b = buendelAusHtml(s.getAttribute("src"));
    if (b) return b;
  }
  return null;
}

/** Rein : veraltet, wenn beide bekannt und verschieden sind. */
export function istVeraltet(laufend, server) {
  return !!laufend && !!server && laufend !== server;
}

export function installiereVersionswache({ fenster = window } = {}) {
  if (!fenster || typeof fenster.fetch !== "function") return () => {};
  const laufend = laufendesBuendel(fenster.document);
  if (!laufend) return () => {};
  const lager = (() => { try { return fenster.sessionStorage; } catch { return null; } })();
  let unterwegs = false, wartet = false, wartenStopp = null, bekannt = null;   // revue 11.11 (l-revue-d VW1) : l'attente « après la saisie » s'arrête avec la garde
  // 13.11.2026 · MAJ-OUVERTURE (Inhaber : « un update doit directement toucher l'app ») — im AUGENBLICK
  // des Starts / der Rückkehr (sichtbar, pageshow aus dem bfcache) lädt eine veraltete Seite SOFORT neu,
  // wenn keine echte Arbeit liegt (saisieOhneHandLaeuft : Feld mit Fokus, Entwurf, Kamera) — die Hand allein
  // hält hier nicht. Sonst wie bisher : nach der Eingabe. Schleifenschutz (sollNeuLaden) unverändert.
  const jetztNeuLaden = (server) => {
    if (wartenStopp) { wartenStopp(); wartenStopp = null; }
    try { lager && lager.setItem(MARKE, String(Date.now())); } catch { /* gesperrt */ }
    vorNeuladenMerken(server, lager); hartNeuLaden({ fenster });
  };
  const sofortErlaubt = () => { if (fenster.navigator && fenster.navigator.onLine === false) return false; let b; try { b = !!saisieLaeuftIrgendwo(fenster.document, { ohneHand: true }); } catch { b = true; } return !b; };   // hors ligne : jamais
  const pruefen = async (frisch = false) => {
    if (wartet) { if (frisch && bekannt && sofortErlaubt()) { wartet = false; jetztNeuLaden(bekannt); } return; }   // MAJ-OUVERTURE : schon als veraltet erkannt → bei der Rückkehr sofort
    if (unterwegs) return;
    unterwegs = true;
    try {
      const res = await fenster.fetch("/index.html?frisch=" + Date.now(), { cache: "no-store", credentials: "same-origin" });
      if (!res || !res.ok) return;
      const server = buendelAusHtml(await res.text());
      if (!istVeraltet(laufend, server)) return;
      let letzte = 0;
      try { letzte = lager ? +lager.getItem(MARKE) || 0 : 0; } catch { /* gesperrt */ }
      if (!sollNeuLaden(letzte, Date.now())) return;
      bekannt = server;
      if (frisch && sofortErlaubt()) { console.info("[pwa] Veraltete Seite beim Öffnen", laufend, "→", server, "— sofort neu laden"); jetztNeuLaden(server); return; }   // MAJ-OUVERTURE
      wartet = true;
      console.info("[pwa] Veraltete Seite", laufend, "→", server, "— hart neu laden nach der Eingabe");
      wartenStopp = nachDerEingabe(() => saisieLaeuftIrgendwo(), () => {
        try { lager && lager.setItem(MARKE, String(Date.now())); } catch { /* gesperrt */ }
        vorNeuladenMerken(server, lager); hartNeuLaden({ fenster });   // audit 11.11 (L3) : la pastille « App aktualisiert » aussi après un rechargement de la Versionswache
      });
    } catch { /* offline : nichts zu tun */ } finally { unterwegs = false; }
  };
  pruefen(true);   // MAJ-OUVERTURE : der Start ist ein frischer Augenblick
  const timer = fenster.setInterval(() => pruefen(false), WACHE_TAKT_MS);
  const beiSichtbar = () => { if (fenster.document.visibilityState === "visible") pruefen(true); };
  const beiPageshow = (e) => { if (e && e.persisted) pruefen(true); };   // MAJ-OUVERTURE : Rückkehr aus dem bfcache
  fenster.document.addEventListener("visibilitychange", beiSichtbar);
  if (typeof fenster.addEventListener === "function") fenster.addEventListener("pageshow", beiPageshow);
  return () => { fenster.clearInterval(timer); fenster.document.removeEventListener("visibilitychange", beiSichtbar); if (typeof fenster.removeEventListener === "function") fenster.removeEventListener("pageshow", beiPageshow); if (wartenStopp) wartenStopp(); };
}
