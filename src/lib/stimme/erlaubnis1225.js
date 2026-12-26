// COORD 25.12.2026 (der Chef : « ça ne marche pas ») — DIE ERLAUBNIS FÜRS MIKROFON GILT, AUCH WENN DER SPEICHER VOLL IST.
// Vorher : localStorage voll → die Erlaubnis ließ sich nicht schreiben → das Mikrofon blieb aus. Jetzt gilt sie sofort ; ist localStorage voll,
// merkt sie sich die laufende Sitzung (sessionStorage hat eigenen Platz) und sonst der Speicher dieser Seite. Zurücknehmen löscht alle drei.
//  25.12. abends (COORD : « plus jamais redemandée ») : ist localStorage voll, trägt ein kleines Zeichen (Cookie dieser Seite, ein Jahr, nur « ja ») die Erlaubnis über das Neuladen.
const zeichen = (key) => String(key).replace(/[^\w]/g, "_"), sicher = () => { try { return globalThis.location.protocol === "https:" ? "; Secure" : ""; } catch { return ""; } };
const zeichenDa = (key) => { try { return globalThis.document.cookie.split("; ").includes(`${zeichen(key)}=ja`); } catch { return false; } };
const zeichenSetzen = (key, ja) => { try { if (ja || zeichenDa(key)) globalThis.document.cookie = `${zeichen(key)}=${ja ? "ja" : ""}; Max-Age=${ja ? 31536000 : 0}; Path=/; SameSite=Strict${sicher()}`; } catch { /* kein Browser */ } };
const HIER = new WeakMap(), OHNE = {};
const ort = (speicher) => (speicher && typeof speicher === "object" ? speicher : OHNE);
const sitzung = () => { try { return globalThis.sessionStorage || null; } catch { return null; } };
const inSitzung = (speicher) => { try { return speicher === globalThis.localStorage || !speicher; } catch { return !speicher; } };   // ein Prüfspeicher bleibt für sich

export function erlaubt(speicher, key) {
  if ((HIER.get(ort(speicher)) || {})[key]) return true;
  try { const s = inSitzung(speicher) ? sitzung() : null; if (s && (s.getItem(key) === "ja" || zeichenDa(key))) return true; } catch { /* gesperrt : der Speicher unten entscheidet */ }
  if (!speicher || typeof speicher.getItem !== "function") return null;
  try { return speicher.getItem(key) === "ja"; } catch { return null; }
}
/** Schreibt die Entscheidung der Person. Ein « Ja » gilt immer ab jetzt ; wo es bleibt, hängt vom Platz ab. */
export function erlauben(speicher, key, ja) {
  const o = ort(speicher), s = inSitzung(speicher) ? sitzung() : null;
  if (!ja) {
    HIER.set(o, { ...HIER.get(o), [key]: false });
    if (s) zeichenSetzen(key, false); try { if (s) s.removeItem(key); } catch { /* war nie da */ }
    try { if (speicher && typeof speicher.removeItem === "function") speicher.removeItem(key); return true; } catch { return false; }
  }
  try { if (speicher && typeof speicher.setItem === "function") { speicher.setItem(key, "ja"); return true; } } catch { /* voll oder gesperrt : weiter unten */ }
  HIER.set(o, { ...HIER.get(o), [key]: true });
  if (s) zeichenSetzen(key, true); try { if (s) s.setItem(key, "ja"); } catch { /* dann gilt sie, bis die Seite neu lädt */ }
  return true;
}

/** Kann dieser Browser wenigstens aufnehmen ? Ein iPhone vor iOS 16.4 kann den Motor nicht auspacken, der Server hört es trotzdem (FONCTIONS-2, 26.12.). */
export function tonVerfuegbar(w = typeof window === "undefined" ? null : window) {
  const md = w && w.navigator && w.navigator.mediaDevices; return !!(w && (w.AudioContext || w.webkitAudioContext) && md && typeof md.getUserMedia === "function");
}

/** Kann dieser Browser den Motor tragen ? `null` = kein Browser (Bank). */
export function geraetVerfuegbar(w = typeof window === "undefined" ? null : window) {
  if (!w) return null;
  const md = w.navigator && w.navigator.mediaDevices;
  return !!(typeof w.Worker === "function" && typeof w.WebAssembly === "object" && typeof w.DecompressionStream === "function" && w.caches
    && (w.AudioContext || w.webkitAudioContext) && md && typeof md.getUserMedia === "function");
}
