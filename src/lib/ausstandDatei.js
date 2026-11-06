// ============================================================
//  H2-bis tours 6-7 (06.11.2026) — les deux gestes d'une entrée garée spur_zu_gross (décision du coordinateur).
//   · « Meine Version als Datei sichern » : MES valeurs dans un fichier JSON sur l'appareil
//     (storage.ausstandAlsDatei) ; la saisie ne va au Papierkorb QUE si le fichier est parti.
//   · « Version des Kollegen behalten » : une boîte au même libellé, motif obligatoire, puis ausstandVerwerfen.
//  Tour 8 · MA-1 : chargé STATIQUEMENT, depuis le tiroir du bureau (App.jsx:116) comme depuis OfflineLeiste :
//  un seul mode, pas d'INEFFECTIVE_DYNAMIC_IMPORT, et présent hors ligne (le chunk à part ne l'était pas).
//  Bancs : src/__tests__/h2bis/h2bis-tour6.test.js, h2bis-tour7.test.js
//  H2-ter · 8a : « Prüfen & senden » EN LIGNE, depuis le tiroir du bureau (`pruefenUndSenden`, module statique) — OfflineLeiste
//  ne s'affiche jamais en ligne. Banc : src/__tests__/h2ter/h2ter-8-pruefen-online.test.js
// ============================================================
import { tt } from "../i18n.js";
import { ausstandAlsDatei, ausstandVerwerfen, ausstandBestaetigen, ausstandSenden, ausstehendeSchreibungen } from "./storage.js";
import { schluesselText } from "./kollisionsText.js";

export const DATEI_FEHLER = "Datei konnte nicht gesichert werden — nichts wurde verworfen";
export const GESICHERT_NICHTS_VERWORFEN = "Deine Version ist als Datei gesichert — nichts wurde verworfen";   // tour 8 · mi-T8-3 (PHRASES.md)

/** Le téléchargement : vrai seulement quand le fichier est réellement parti (clic fait, sans erreur). */
export function dateiSichern(key) {
  const d = ausstandAlsDatei(key);
  if (!d || !d.ok) { console.warn("[warteschlange] Datei", d && d.fehler); return false; }
  try {
    const url = URL.createObjectURL(new Blob([d.inhalt], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = d.dateiname;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    return true;
  } catch (e) { console.warn("[warteschlange] Datei", e); return false; }
}

/** « Version des Kollegen behalten » : la boîte dit ce geste-là, puis la saisie va au Papierkorb.
 *  `frage` (lib/frage.js) et `wer` (le nom de l'acteur) viennent de l'écran. */
export async function kollegenVersionBehalten(key, { frage, wer, dateiGesichert = false } = {}) {
  const a = await frage({ titel: tt("Version des Kollegen behalten?"), gefahr: true, text: schluesselText(key).text,
    details: (dateiGesichert ? tt("Deine Version ist als Datei gesichert.") + " " : "") + tt("Sie wird nie gesendet. Sie geht in den Papierkorb der Warteschlange und kann von dort zurückgeholt werden."),   // tour 8 · mi-c : la boîte qui suit « Datei » rappelle que le fichier est parti
    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
    okLabel: tt("Version des Kollegen behalten") });
  if (!a || !a.ok) return { ok: false, abgebrochen: true };
  return ausstandVerwerfen(key, a.text, typeof wer === "function" ? wer() : null);
}

/** « Meine Version als Datei sichern » : le fichier d'abord ; sans fichier, RIEN n'est mis au Papierkorb. */
export async function dateiSichernUndBehalten(key, umgebung = {}) {
  if (!dateiSichern(key)) return { ok: false, fehler: DATEI_FEHLER };
  // Tour 8 · mi-T8-3 : le fichier EST parti ; si la mise au Papierkorb échoue (refus rendu ou exception), la phrase
  // le dit — la version est sauvée, rien n'est jeté — et rien ne remonte comme un « fichier raté ».
  let r;
  try { r = await kollegenVersionBehalten(key, { ...umgebung, dateiGesichert: true }); }
  catch (e) { console.warn("[warteschlange] behalten", e); return { ok: false, fehler: GESICHERT_NICHTS_VERWORFEN }; }
  return r && !r.ok ? { ...r, fehler: GESICHERT_NICHTS_VERWORFEN, ursache: r.fehler || null } : r;   // t8m-mi-1 : la cause précise du refus reste dite
}

/** La phrase à montrer après l'un des deux gestes (rien si la personne a refermé la boîte). */
export function gestenMeldung(r) {
  if (r && r.ok) return tt("Eingabe verworfen — sie liegt im Papierkorb.");
  if (r && r.abgebrochen) return null;
  const satz = tt((r && r.fehler) || "Nichts wurde verworfen");
  return r && r.ursache ? `${satz} (${tt(r.ursache)})` : satz;
}

/** H2-ter · 8a — « Prüfen & senden » d'UNE ligne retenue, en ligne (même geste que OfflineLeiste) :
 *  la personne a relu, elle dit oui ; jamais pour une entrée sans envoi (`spur_zu_gross`). */
export async function pruefenUndSenden(key) {
  if (!ausstandBestaetigen(key)) return { ok: false, meldung: tt("nicht gesendet") };   // refuse spur_zu_gross et toute entrée non retenue
  try {
    await ausstandSenden();
  } catch (e) { console.warn("[warteschlange] senden", e); }
  const bleibt = ausstehendeSchreibungen().some((e) => e.key === key);
  return bleibt ? { ok: false, meldung: tt("nicht gesendet") } : { ok: true, meldung: tt("Gesendet") };
}
