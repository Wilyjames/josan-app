// PLANSPIEL-FASSUNG · REGELN — du message au brouillon : les réglages et les droits relus au serveur, puis posés dans la réserve
// d'« Einstellen » (einfach1222/lage.js). LIT seulement ; écrire est l'affaire de son bouton « Übernehmen », donc des fonctions de l'app.
import * as REGLER from "../../planspiel1215/host/plan1222/regler/index.js";
import { portenBauen } from "../../planspiel1215/host/einstellen/einfach1222/anschluss.js";
import { gleich, lageBauen } from "../../planspiel1215/host/einstellen/einfach1222/lage.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { berlin } from "../direkt/kontext.js";
import { darfPlanspiel, istTief, rechtJetzt, NUR_ADMIN } from "../rechte/planspielRechte.js";

/** Les portes du catalogue, avec le droit du Planspiel relu au serveur avant chaque écriture et chaque « Rückgängig » ; « tief » : l'Administrator seul. */
export function mitRecht(porten, recht = rechtJetzt) {
  const sorte = (id) => (istTief(id) ? "tief" : "einstellen"), nein = (text) => ({ ok: false, text, code: "RECHT" });
  return { ...porten,
    async uebernehmen(regler, wert, o) { const n = await recht(sorte(regler.id)); return n ? nein(n) : porten.uebernehmen(regler, wert, o); },
    async zurueck(beleg) { const n = await recht(sorte(beleg && beleg.id)); return n ? nein(n) : porten.zurueck(beleg); },
  };
}

/** → { lage, zeilen: [{ id, hinweis }], nicht: [{ text, grund }] } ; { nichtGelesen } si le catalogue ne se lit pas. */
export async function vorbereiten(wahl, { R = REGLER, profil = (verlaufAkteur() || {}).drole || null, jetzt = Date.now(), stand = typeof window !== "undefined" && window.PL_APP ? window.PL_APP.stunde || null : null, darf = (was) => darfPlanspiel(was, profil), recht = undefined } = {}) {
  const heute = berlin(jetzt).tag, q = await R.reglerLesen({ profil, heute, betriebswerte: true });
  if (!q || !q.regler) return { nichtGelesen: "Die Einstellungen der App sind gerade nicht lesbar." };
  const app = { _q: q, _heute: heute, _profil: profil, stunde: stand }, lage = lageBauen(mitRecht(portenBauen(app, R), recht)), zeilen = [], nicht = [];
  for (const w of wahl.werte) {
    const r = lage.nach(w.id), name = r ? r.name : w.text || "Einstellung", raus = (grund) => nicht.push({ id: w.id, text: name, grund });
    if (!r) { raus(lage.katalog().nichtGelesen.length ? "Diese Einstellung ist gerade nicht gelesen." : "Diese Einstellung gibt es in der App nicht mehr."); continue; }
    if (istTief(r.id) && !darf("tief")) { raus(NUR_ADMIN); continue; }
    if (r.fest) { raus(r.fest.satz); continue; }
    if (r.heute.nichtGelesen) { raus("Der heutige Wert ist gerade nicht lesbar."); continue; }
    if (!r.darf.ja) { raus(r.darf.warum); continue; }
    if (gleich(r.heute.wert, w.wert)) { raus(`Das gilt schon: ${r.heute.text}.`); continue; }
    const falsch = R.wertPruefen(r, w.wert); if (falsch) { raus(falsch); continue; }
    lage.waehlen(r, w.wert); if (wahl.grund) lage.grundSetzen(r.id, wahl.grund);
    zeilen.push({ id: r.id, hinweis: w.vorher !== undefined && !gleich(w.vorher, r.heute.wert) ? `Im Digitalen Zwilling stand noch ein anderer Wert. In der App gilt jetzt: ${r.heute.text}.` : "" });
  }
  return { lage, zeilen, nicht };
}
