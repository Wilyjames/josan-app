// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/kopf.js — pose le rang de la direction au-dessus de la ville et garde quel détail est ouvert.
//  Geschäftsführung et Administrator (les droits existants de la Leitung) ; les autres profils : « Mein Platz », rien ici.
//  Tout est déjà lu : app.stunde, ville-chiffres, ville-propagation, le Speicher de motor/ (la lecture de ville-autopilot). Aucune écriture.
// ============================================================
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";
import { minuten } from "../stunde/_vertrag.js";
import { stundeAbonnieren } from "../stunde/anschluss.js";
import { MOTOR_SPEICHER } from "../motor/speicher.js";
import { modellBauen } from "../ville-chiffres/modell.js";
import { autopilotModell } from "../ville-autopilot/modell.js";
import { folgenStand, folgenAbonnieren } from "../ville-propagation/stand.js";
import { kopfModell } from "./kopfModell.js";
import { fileVon } from "./quellen1222.js";
import Kopf from "./Kopf.jsx";

export const kopfDarf = (profil) => rechtOderListe1219("sonder.vollzugriff", profil || "", PLANSPIEL_LEITUNG) === true;
let O = null, HAUS = {};   // O : { el, wurzel, ab[], app, offen, m, melden }

/** Tout ce que montre l'ouverture, pour l'état du moment. */
export function kopfDaten(app, { jetzt = Date.now(), speicher = MOTOR_SPEICHER, folgen = folgenStand } = {}) {
  const min = Math.floor(jetzt / 60000), stand = app.stunde || null, daten = app._q ? app._q.leitstand || null : null, C = typeof window !== "undefined" && window.PL && window.PL.p22Chiffren;
  let M = null; try { M = stand && stand.schichten.length ? (C && C.modell()) || modellBauen({ stand, daten, jetzt: min }) : null; } catch (e) { console.error(e); }
  const q = speicher.quellen(), motor = speicher.stand(), F = folgen();
  if (HAUS.q !== q || HAUS.min !== min) { let a = null; try { a = q ? autopilotModell(q, { jetzt, ort: { ort: "org.haende", bereich: null, titel: "Alle Autopiloten" } }) : null; } catch (e) { console.error(e); } HAUS = { q, min, a }; }
  const m = kopfModell({ stand, M, alarm: motor && motor.alarm && motor.alarm.darf ? motor.alarm : null, vorfaelle: F, automatik: HAUS.a ? HAUS.a.zahl : null, jetzt: min,
    fehlt: fileVon(app) ? [] : ["Meldungen der App"],   // sans la file, les conditions des Schichten ne sont pas connues : le chantier peut encore changer
    laedt: { stand: !app._q, vorfaelle: !!F && F.stand === undefined, automatik: !q } });
  const g = stand && stand.glieder[2];
  return { ...m, automatikHaus: HAUS.a ? HAUS.a.haus : null, bestaetigt: g && g.messung.ist != null ? minuten(g.messung.ist) : null };
}
export const kopfOffen = () => (O ? O.offen : null);
export const kopfModellJetzt = () => (O ? O.m : null);
export const kopfZu = () => { if (O && O.offen) { O.offen = null; malen(); } };
function wahl(id) {
  const S = window.PL_SEITE; if (!O || !S) return;
  const zu = O.offen === id; O.offen = zu ? null : id; malen();
  S.frage(zu ? null : "ueberblick", true); O.melden();
}
function malen() { if (O) O.wurzel.render(createElement(Kopf, { m: O.m, offen: O.offen, onWahl: wahl })); }
const neu = () => { if (!O) return; if (!O.el.isConnected) return; try { O.m = kopfDaten(O.app); } catch (e) { console.error(e); return; } malen(); O.melden(); };
export function abbauen() { const o = O; O = null; if (!o) return; o.ab.forEach((f) => { try { f(); } catch { /* déjà parti */ } }); setTimeout(() => { o.wurzel.unmount(); o.el.remove(); }, 0); }

/** Appelé à chaque lecture de la ville ; idempotent. `melden` : le panneau ouvert se redessine avec les mêmes chiffres. */
export function kopfSetzen(app, stadt, melden = () => {}) {
  const platz = stadt && stadt.parentElement, profil = app && app._profil;
  if (!platz || !profil || !kopfDarf(profil)) { if (O) abbauen(); return false; }
  if (O && (O.el.parentNode !== platz || O.app !== app)) { const offen = O.offen; abbauen(); O = { offen }; }
  if (!O || !O.el) {
    const el = document.createElement("div"); el.className = "p22-kopf psd-wurzel"; el.setAttribute("data-nacht", "");
    platz.insertBefore(el, stadt);   // sous la ligne des données et l'alarme, juste au-dessus de la ville
    O = { offen: O ? O.offen : null, el, wurzel: createRoot(el), app, m: null, melden, ab: [] };
    const uhr = setInterval(neu, 60000);
    if (typeof ResizeObserver === "function") { const ro = new ResizeObserver(() => { const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; platz.style.setProperty("--p22h-h", `${Math.round((el.offsetHeight / rem) * 100) / 100}rem`); }); ro.observe(el); O.ab.push(() => { ro.disconnect(); platz.style.removeProperty("--p22h-h"); }); }   // la ville rend au rang la place qu'il prend : tout tient à l'écran
    O.ab.push(stundeAbonnieren(app, neu), MOTOR_SPEICHER.halten({ profil, app }), MOTOR_SPEICHER.abonnieren(neu), folgenAbonnieren(neu), () => clearInterval(uhr));
  }
  O.melden = melden; neu();
  return true;
}
