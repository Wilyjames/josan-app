// ============================================================
//  PLANSPIEL-FASSUNG · REGELN — LE MESSAGE « Einstellungen in der App übernehmen » (page → app), même canal et même réponse que geste/. PUR.
//    page → app : { kanal, v: 1, art: "einstellen", ruf, grund?, werte: [{ id, wert, vorher, text? }] }
//      id     : la clé du réglage dans le catalogue de l'app (plan1222/regler), par exemple "frist.objektiv.ln_3t"
//      wert   : nombre, choix (texte) ou null ; vorher : la valeur que la page montrait ; text : la nouvelle valeur en mots
//    app → page : antwort(ruf, "offen"|"zu"|"ganz"|"teilweise"|"nichts"|"zurueck"|"abgelehnt", satz)   (geste/vertrag.js)
//  La page n'écrit rien. L'app relit le réglage et le droit au serveur, montre l'ancienne et la nouvelle valeur, et un humain dit Ja.
//  Une page pleine pose { am, geste: le message } sous ABLAGE dans sessionStorage, puis revient dans l'app ; pris une fois, dix minutes au plus.
// ============================================================
import { KANAL, VERSION, ALT_NACH_MS } from "../geste/vertrag.js";
export const ABLAGE = "josan-planspiel-einstellen", AN_MARKE = "josan-planspiel-einstellen-an", MAX = 40;
const text = (v, n) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : ""), nein = (grund) => ({ ok: false, grund });
const wertOk = (w) => w === null || (typeof w === "number" && Number.isFinite(w)) || (typeof w === "string" && w.length > 0 && w.length <= 80);

/** Relu champ par champ ; un seul champ illisible : rien ne s'ouvre. La paie n'entre jamais. → { ok: true, wahl } | { ok: false, grund } */
export function werteLesen(roh) {
  if (!roh || typeof roh !== "object" || roh.kanal !== KANAL || roh.art !== "einstellen") return nein("Das ist keine Einstellung.");
  if (roh.v !== VERSION) return nein("Der Digitale Zwilling ist eine andere Fassung als die App. Bitte neu laden.");
  const ruf = text(roh.ruf, 80); if (!ruf) return nein("Die Übernahme hat keine Kennung.");
  if (!Array.isArray(roh.werte) || !roh.werte.length) return nein("Es ist nichts geändert.");
  if (roh.werte.length > MAX) return nein(`Zu viele Einstellungen auf einmal (${roh.werte.length}, höchstens ${MAX}).`);
  const werte = [], da = new Set();
  for (const x of roh.werte) {
    const id = x && typeof x.id === "string" && x.id.length <= 200 ? x.id : "";
    if (!id || da.has(id) || !wertOk(x.wert)) return nein("Eine Einstellung ist nicht lesbar. Nichts wurde geöffnet.");
    if (/lohn/i.test(id)) return nein("Lohn stellst du im Lohnbereich ein, nicht hier.");
    da.add(id); werte.push({ id, wert: x.wert, vorher: wertOk(x.vorher) ? x.vorher : undefined, text: text(x.text, 120) });
  }
  return { ok: true, wahl: { ruf, grund: text(roh.grund, 300), werte } };
}
export function ablageNehmen(sp, jetzt = Date.now()) {
  let t; try { t = sp.getItem(ABLAGE); if (t) sp.removeItem(ABLAGE); } catch { return null; }
  if (!t) return null;
  let o; try { o = JSON.parse(t); } catch { return nein("Die Einstellungen aus dem Digitalen Zwilling sind nicht lesbar."); }
  if (!o || !(jetzt - o.am >= 0 && jetzt - o.am < ALT_NACH_MS)) return nein("Die Einstellungen aus dem Digitalen Zwilling sind älter als zehn Minuten. Bitte wähle sie dort noch einmal.");
  return werteLesen(o.geste);
}
