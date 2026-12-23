// PLANSPIEL-FASSUNG · REGELN — du message au brouillon : les réglages et les droits relus au serveur, puis posés dans la réserve
// d'« Einstellen » (einfach1222/lage.js). LIT seulement ; écrire est l'affaire de son bouton « Übernehmen », donc des fonctions de l'app.
import * as REGLER from "../../planspiel1215/host/plan1222/regler/index.js";
import { portenBauen } from "../../planspiel1215/host/einstellen/einfach1222/anschluss.js";
import { gleich, lageBauen } from "../../planspiel1215/host/einstellen/einfach1222/lage.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { berlin } from "../direkt/kontext.js";

/** → { lage, zeilen: [{ id, hinweis }], nicht: [{ text, grund }] } ; { nichtGelesen } si le catalogue ne se lit pas. */
export async function vorbereiten(wahl, { R = REGLER, profil = (verlaufAkteur() || {}).drole || null, jetzt = Date.now(), stand = typeof window !== "undefined" && window.PL_APP ? window.PL_APP.stunde || null : null } = {}) {
  const heute = berlin(jetzt).tag, q = await R.reglerLesen({ profil, heute });
  if (!q || !q.regler) return { nichtGelesen: "Die Einstellungen der App sind gerade nicht lesbar." };
  const app = { _q: q, _heute: heute, _profil: profil, stunde: stand }, lage = lageBauen(portenBauen(app, R)), zeilen = [], nicht = [];
  for (const w of wahl.werte) {
    const r = lage.nach(w.id), name = r ? r.name : w.text || "Einstellung", raus = (grund) => nicht.push({ id: w.id, text: name, grund });
    if (!r) { raus(lage.katalog().nichtGelesen.length ? "Diese Einstellung ist gerade nicht gelesen." : "Diese Einstellung gibt es in der App nicht mehr."); continue; }
    if (r.fest) { raus(r.fest.satz); continue; }
    if (r.heute.nichtGelesen) { raus("Der heutige Wert ist gerade nicht lesbar."); continue; }
    if (!r.darf.ja) { raus(r.darf.warum); continue; }
    if (gleich(r.heute.wert, w.wert)) { raus(`Das gilt schon: ${r.heute.text}.`); continue; }
    const falsch = R.wertPruefen(r, w.wert); if (falsch) { raus(falsch); continue; }
    lage.waehlen(r, w.wert); if (wahl.grund) lage.grundSetzen(r.id, wahl.grund);
    zeilen.push({ id: r.id, hinweis: w.vorher !== undefined && !gleich(w.vorher, r.heute.wert) ? `Im Planspiel stand noch ein anderer Wert. In der App gilt jetzt: ${r.heute.text}.` : "" });
  }
  return { lage, zeilen, nicht };
}
