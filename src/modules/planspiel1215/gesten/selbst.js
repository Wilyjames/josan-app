// ============================================================
//  Planspiel 1215 · H2 GESTEN — « Wie selbstständig arbeitet dein Zwilling? » (cran 1–5, global ou par Bereich).
//  Geste existant : selbstPorten().setzen (src/modules/zwillingRegler/selbst/selbst.js)
//    → RPC zwilling_selbststaendigkeit_setzen (p_stufe, p_domaene, p_grund) ; le serveur écrit lui-même le Verlauf
//      (zwilling_regler_verlauf, art « autonomie ») et refuse tout profil qui n'est pas la Geschäftsführung (42501).
//  Écran d'aujourd'hui : selbst/SelbstWahl.jsx (ja → setzen({ stufe }) ; bereichJa → setzen({ stufe, bereich })).
//  Droit lu par l'hôte : zwilling_selbststaendigkeit_lesen → darf (true pour la Geschäftsführung seule) = rechte.selbstDarf.
//  LE DROIT SERVEUR GAGNE : chefin seule. L'Administrator voit, mais ne règle pas.
//  Lohn reste au cran 1 : jamais réglé ici. Probe : la Vorschau déjà lue (vorschauSatz), rien n'est écrit.
// ============================================================
import { selbstPorten, SELBST_BEREICHE, SELBST_STUFEN, SELBST_TEXT, vorschauSatz } from "../../zwillingRegler/selbst/selbst.js";
import { stufe5An } from "../../zwillingRegler/stufe5/stand.js";
import { darfRegeln, lokalNein } from "./rechte.js";
import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

export const ID = "selbst";
export const RECHT = "selbstDarf";
export const PROFILE = Object.freeze(["chefin"]);   // zwilling_selbststaendigkeit_setzen : zwilling_regler_leitung = 'chefin'

export const darf = (profil, rechte) => darfRegeln(profil, rechte, RECHT, PROFILE);

/** "" si le geste passerait les contrôles de l'écran ; sinon le texte du refus. */
export function pruefen({ stufe, bereich = null } = {}, lesen = null) {
  if (bereich === "lohn" || bereich === "paie") return "Lohn bleibt immer bei dir: immer Stufe 1.";
  if (bereich != null && !SELBST_BEREICHE[bereich]) return "Diesen Bereich kennt die App nicht.";
  if (bereich == null && stufe == null) return "Bitte eine Stufe wählen.";
  if (stufe != null && !SELBST_STUFEN.some((s) => s.n === stufe)) return "Bitte eine Stufe von 1 bis 5 wählen.";
  if (stufe === 5 && !stufe5An()) return "Stufe 5 ist noch nicht freigegeben.";
  if (bereich == null && lesen && lesen.global === stufe) return "Diese Stufe gilt schon.";
  return "";
}

/**
 * Probe : l'aperçu que l'écran montre déjà avant le « Ja », sans rien écrire.
 * @param quellen { lesen: la réponse de zwilling_selbststaendigkeit_lesen (global, vorschau[], bereiche[]) }
 */
export function probe(eingabe = {}, quellen = {}) {
  const lesen = quellen && quellen.lesen && !quellen.lesen.fehler ? quellen.lesen : null;
  const nein = pruefen(eingabe, lesen);
  if (nein) return { ok: false, geschrieben: false, nein, satz: nein };
  const { stufe, bereich = null } = eingabe;
  const name = bereich ? SELBST_BEREICHE[bereich] : "überall";
  const vorher = bereich ? ((lesen && Array.isArray(lesen.bereiche) ? lesen.bereiche.find((b) => b && b.bereich === bereich) : null) || {}).stufe ?? null : lesen ? lesen.global ?? null : null;
  const vorschau = !bereich && lesen && Array.isArray(lesen.vorschau) ? lesen.vorschau.find((v) => v && v.stufe === stufe) || null : null;
  const stufeText = stufe == null ? SELBST_TEXT.wieGlobal : `Stufe ${stufe} · ${SELBST_STUFEN.find((s) => s.n === stufe).satz}`;
  const zahlen = vorschau ? vorschauSatz(vorschau) : "";
  return { ok: true, geschrieben: false, bereich, vorher, nachher: stufe ?? null, vorschau,
    satz: `Probe · nichts wird gespeichert: ${name} → ${stufeText}${zahlen ? ` · ${zahlen}` : bereich ? "" : " · Vorschau nicht gelesen"}` };
}

/** Ja : selbstPorten().setzen, avec les arguments de SelbstWahl.jsx (global : { stufe } ; Bereich : { stufe, bereich }). */
export async function ja(eingabe = {}, { profil, rechte, porten = null, lesen = null } = {}) {
  if (!darf(profil, rechte)) return lokalNein("42501", nurAnsehen(SELBST_TEXT.nurGf));
  const nein = pruefen(eingabe, lesen);
  if (nein) return lokalNein("22023", nein);
  const P = porten || selbstPorten();
  return eingabe.bereich ? P.setzen({ stufe: eingabe.stufe ?? null, bereich: eingabe.bereich }) : P.setzen({ stufe: eingabe.stufe });
}

export const neinText = (r) => (r && r.lokal ? r.text : "Nicht gespeichert — bitte erneut versuchen.");
