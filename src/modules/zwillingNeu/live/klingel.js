// LIVE · 25.12.2026 (ZWILLING-SMART-2) — wann neu gelesen wird : wenn etwas geschehen ist. Kein Takt.
//  ① dieses Gerät hat selbst ins Journal geschrieben : sofort ;
//  ② das Thema « verlauf » (Broadcast, privat, Nachricht LEER, Migration 20261224022400) : eine neue Zeile im Journal, von wem auch immer ;
//  ③ solange ② noch nie geklingelt hat (Migration nicht gesetzt, Kanal zu) : app_state hat sich geändert (die Klingel, die die App schon hat). Das Journal folgt kurz danach, darum NACH_MS.
//  ④ das Netz : NETZ_MS ; klingelt ② nachweislich, reicht LANG_MS. Kommt das Internet zurück : einmal.
//  Viele Zeilen auf einmal : die erste Lesung gleich, dann höchstens eine je FENSTER_MS, und die letzte geht nie verloren. STREU_MS verteilt viele Geräte.
import { aufTabellenEintrag } from "../../../lib/verlaufTabelle.js"; import { kanalZustand } from "../../../lib/kanalstatus.js";

export const THEMA = "verlauf", FENSTER_MS = 2000, STREU_MS = 300, NACH_MS = 700, NETZ_MS = 60000, LANG_MS = 300000;
const PORTEN = {
  eigene: aufTabellenEintrag, speicher: () => (typeof window === "undefined" ? null : window.storage), fenster: () => (typeof window === "undefined" ? null : window), offen: () => { const k = kanalZustand(THEMA); return !!k && k.status === "SUBSCRIBED"; },
  thema: (f) => { let aus = false, weg = () => {}; import("../../../data/broadcast.js").then((m) => { if (!aus) weg = m.subscribeBroadcast(THEMA, [[THEMA]], { debounceMs: 0, beiNachricht: f }) || weg; }).catch(() => { /* ③ und ④ bleiben */ }); return () => { aus = true; weg(); }; },
  jetzt: () => Date.now(), planen: (f, ms) => setTimeout(f, ms), abbrechen: (t) => clearTimeout(t), zufall: Math.random,
};
/** ruf() nach jeder Änderung, zusammengefasst. → aufhören */
export function klingel(ruf, porten = {}) {
  const p = { ...PORTEN, ...porten }, weg = []; let lebt = true, echt = false, timer = null, faellig = 0, netz = null, zuletzt = -Infinity;
  const los = () => { timer = null; if (!lebt) return; zuletzt = p.jetzt(); netzen(); ruf(); };
  const in_ = (ms) => { if (!lebt) return; const n = p.jetzt(), wann = Math.max(n + ms, zuletzt + FENSTER_MS); if (timer !== null) { if (faellig <= wann) return; p.abbrechen(timer); } faellig = wann; timer = p.planen(los, wann - n); };
  const netzen = () => { if (netz !== null) p.abbrechen(netz); netz = p.planen(() => { netz = null; in_(0); }, echt && p.offen() ? LANG_MS : NETZ_MS); };
  const dazu = (f) => { try { const w = f(); if (typeof w === "function") weg.push(w); } catch (e) { console.warn("[live]", e && e.message); } };
  dazu(() => p.eigene(() => in_(0)));
  dazu(() => p.thema(() => { echt = true; in_(p.zufall() * STREU_MS); }));
  dazu(() => { const s = p.speicher(); return s && typeof s.subscribe === "function" ? s.subscribe(() => { if (!echt || !p.offen()) in_(NACH_MS + p.zufall() * STREU_MS); }) : null; });
  dazu(() => { const w = p.fenster(), f = () => in_(0); if (!w) return null; w.addEventListener("online", f); return () => w.removeEventListener("online", f); });
  netzen();
  return () => { if (!lebt) return; lebt = false; for (const t of [timer, netz]) if (t !== null) p.abbrechen(t); for (const w of weg.splice(0)) { try { w(); } catch { /* schon weg */ } } };
}
