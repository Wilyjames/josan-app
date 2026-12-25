// ============================================================
//  25.12.2026 — WILY IST SCHON BEREIT (josan:stimme_bereit_1225). Nach dem Start der App, im Hintergrund : zuerst das Hören (Motor und Modell der Sprache der Person),
//  dann die Stimme, dann am Rechner das genaue Hören. Eins nach dem anderen, Stück für Stück ; was schon da ist, wird nie noch einmal geholt.
//
//  DIE APP GEHT VOR. Vor jedem kleinen Stück wird gewartet, solange
//   · ein Schirm etwas liest oder schreibt (jede Anfrage der App zählt, und noch RUHE_MS danach) ;
//   · das Netz fehlt oder schwach ist (der Browser sagt es, oder das Stück kam mit weniger als SCHWACH_KB je Sekunde : SCHWACH_PAUSE_MS Pause) ;
//   · « Daten sparen » an ist. Dann kommt gar nichts von selbst.
//  Greift die Person zum Mikrofon, fällt jedes Warten weg (lager.js : `eilig`).
// ============================================================
import { bereitAn } from "./bereit1225.js";

export const RUHE_MS = 800, SCHWACH_KB = 100, SCHWACH_PAUSE_MS = 60000, HAENGT_MS = 30000, NOCHMAL_MS = 60000;
const LAHM = new Set(["slow-2g", "2g", "3g"]);

/** Der Takt des leisen Ladens : `warten()` vor jedem Stück, `gelesen(bytes, ms)` danach. `zu()` gibt fetch zurück. */
export function taktBauen(w) {
  const unterwegs = new Map(); let nr = 0, zuletzt = -Infinity, schwachBis = -Infinity, bytes = 0, ms = 0;
  const jetzt = () => w.performance.now(), schlaf = (t) => new Promise((ok) => w.setTimeout(ok, t)), echt = w.fetch;
  const huelle = function (ziel, ...rest) {
    const p = echt.call(this === huelle || this == null ? w : this, ziel, ...rest);
    let url = ""; try { url = String((ziel && ziel.url) || ziel); } catch { /* ohne Adresse zählt es mit */ }
    if (url.includes("/stimme/")) return p;
    const id = ++nr; unterwegs.set(id, jetzt()); const weg = () => { unterwegs.delete(id); zuletzt = jetzt(); }; p.then(weg, weg); return p;
  };
  w.fetch = huelle;
  /** Warum jetzt nicht ? null : es darf weitergehen. */
  function grund() {
    const n = w.navigator || {}, c = n.connection || n.mozConnection || n.webkitConnection, t = jetzt();
    if (n.onLine === false) return "netz";
    if (c && c.saveData) return "sparen";
    if (c && LAHM.has(c.effectiveType)) return "schwach";
    if (t < schwachBis) return "schwach";
    if (t - zuletzt < RUHE_MS) return "app";
    for (const seit of unterwegs.values()) if (t - seit < HAENGT_MS) return "app";   // eine Anfrage, die ewig offen steht, hält nichts auf
    return null;
  }
  return {
    grund,
    async warten() { for (let g = grund(); g; g = grund()) await schlaf(g === "app" ? 250 : 5000); },
    gelesen(n, dauer) { bytes += n; ms += dauer; if (ms < 4000) return; if (bytes / ms < SCHWACH_KB) schwachBis = jetzt() + SCHWACH_PAUSE_MS; bytes = 0; ms = 0; },
    zu() { if (w.fetch === huelle) w.fetch = echt; },
  };
}

/** `teile` : [{ stand(), laden({ sanft }) }] der Reihe nach. Fehlt das Netz, später noch einmal ; kann das Gerät es nicht oder ist kein Platz, das nächste. */
export async function derReiheNach(teile, takt, { schlaf, versuche = 30 } = {}) {
  const erg = [];
  for (const t of teile) {
    let ok = false;
    for (let v = 0; v < versuche && !ok; v++) {
      const s = await Promise.resolve().then(t.stand).catch(() => null); if (!s || !s.kann) break; if (s.da) { ok = true; break; }
      await takt.warten();
      try { ok = (await t.laden({ sanft: takt })) !== false; } catch (e) { if (["platz", "speicher", "browser"].includes(e && e.code)) break; }
      if (!ok) await schlaf(NOCHMAL_MS * Math.min(10, v + 1));
    }
    erg.push(ok);
  }
  return erg;
}

let laeuft = false;
/** Einmal je Fenster, nach dem Start und mit einem Konto. Ist die App in zwei Fenstern offen, lädt nur eines. */
export async function bereitHalten({ rolle = "", w = window } = {}) {
  if (laeuft) return false; laeuft = true;
  const schlaf = (t) => new Promise((ok) => w.setTimeout(ok, t));
  for (let i = 0; !bereitAn(); i++) { if (i >= 20) { laeuft = false; return false; } await schlaf(30000); }   // die Karte der Schalter kommt manchmal später
  const { teileVon } = await import("../../modules/assistent/bereitTeile1225.js");
  const los = async () => { const takt = taktBauen(w); try { return await derReiheNach(teileVon(rolle, w), takt, { schlaf }); } finally { takt.zu(); } };
  const L = w.navigator && w.navigator.locks;
  return L && typeof L.request === "function" ? L.request("josan-stimme-laden", los) : los();
}
/** Für Bänke. */
export const bereitVergessen = () => { laeuft = false; };
