// VIER APPS · TEAM, die Haken (MA-1, 26.12.2026 ; clé zwilling:vier_apps_1226, éteinte : keiner tut etwas).
//    useSacheEntwurf(faden, text, setText)       die Sache steht als Anfang im leeren Feld ; gesendet wird sie nur von der Person
//    rueckNehmen(), useRueckNachricht(…)         zurück in Team : derselbe Chat, dieselbe Nachricht
import { useEffect, useRef, useSyncExternalStore } from "react";
import { reiseAbo, reiseFuer, reiseNachtragen } from "../../../lib/vierApps/reise.js";
import { vierAppsAn } from "../../../lib/vierApps/schalter.js";
import { stelleHier, stelleMerken } from "../../../lib/zwilling/rueckStelle1225.js";
import { feldHoehe } from "../hooks.js";
import { entwurfFuer, stelleLesen, stelleZeile } from "./weiterTeam.js";

const lies = () => (vierAppsAn() ? reiseFuer("team") : null);
export const useReise = () => useSyncExternalStore(reiseAbo, lies, () => null);
/** Die Zeile der Ankunft kommt, wächst oder geht : der Rahmen von Team misst seine Höhe neu (useResthoehe hört auf « resize »). */
export function useRahmenMass(ref, da) {
  useEffect(() => {
    if (!da || !ref.current || typeof ResizeObserver !== "function") return undefined; const mess = () => window.dispatchEvent(new Event("resize")), ro = new ResizeObserver(() => window.requestAnimationFrame(mess)); ro.observe(ref.current);
    return () => { ro.disconnect(); window.requestAnimationFrame(mess); };
  }, [ref, da]);
}

export function useSacheEntwurf(faden, text, setText, darf = true, feld = null) {
  const r = useReise(), jetzt = useRef(text), neu = useRef(""); useEffect(() => { jetzt.current = text; }, [text]);
  useEffect(() => {   // am Telefon ist der Chat noch verdeckt, wenn der Entwurf kommt : gemessen wird, sobald man das Feld sieht
    const el = feld && feld.current; if (!el || !neu.current || text !== neu.current || typeof ResizeObserver !== "function") return undefined; const ro = new ResizeObserver(() => { if (!el.clientWidth) return; ro.disconnect(); neu.current = ""; window.requestAnimationFrame(() => feldHoehe(el, 120)); }); ro.observe(el); return () => ro.disconnect();
  }, [text, feld]);
  useEffect(() => { if (!darf || !r || r.gelegt || !r.faden || r.faden !== faden) return; reiseNachtragen(r.nr, { gelegt: true }); const t = entwurfFuer(r.sache, faden); if (t && !String(jetzt.current || "").trim()) { setText(t); neu.current = t; } }, [r, faden, darf, setText]);   // was schon im Feld steht, bleibt
}

/** Beim Aufbau von Team : der Chat, aus dem man wegging, oder null. */
export const rueckNehmen = () => (vierAppsAn() ? stelleLesen(stelleHier()) : null);
export const zeileFuer = (faden, m) => (vierAppsAn() ? stelleZeile(faden, m) : undefined);
const FRIST = 8000, RUHE = 900, GESTEN = ["wheel", "touchstart", "pointerdown", "keydown"];
/** Dieselbe Nachricht in die Mitte ihres Chats, sobald sie gelesen ist ; rollt oder tippt die Person, hört es auf. */
export function useRueckNachricht(ref, rueck) {
  useEffect(() => {
    if (!rueck) return undefined; stelleMerken(null); if (!rueck.nachricht) return undefined; const t0 = Date.now(), ziel = stelleZeile(rueck.faden, rueck.nachricht); let ruhig = 0, uhr = null;
    const halt = () => { window.clearInterval(uhr); for (const g of GESTEN) window.removeEventListener(g, halt, true); };
    const schritt = () => {
      const t = Date.now(); if (t - t0 > FRIST || (ruhig && t - ruhig > RUHE)) { halt(); return; }
      const z = ref.current && [...ref.current.querySelectorAll("[data-eintrag]")].find((e) => e.getAttribute("data-eintrag") === ziel), box = z && z.closest(".msgs, .bubbles"); if (!box) return;
      const a = z.getBoundingClientRect(), b = box.getBoundingClientRect(), vor = box.scrollTop; box.scrollTop = vor + a.top - b.top - Math.max(0, (b.height - a.height) / 2); if (Math.abs(box.scrollTop - vor) > 2) ruhig = 0; else ruhig ||= t;
    };
    for (const g of GESTEN) window.addEventListener(g, halt, { capture: true, passive: true }); uhr = window.setInterval(schritt, 120); return halt;
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- nur beim Aufbau : einmal zurück
}
