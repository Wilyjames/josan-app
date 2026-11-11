// ============================================================
//  src/modules/fuhrpark/tuevNeu.js — 09-M5, der neue TÜV aus der Lesebox
//  « TÜV & Wartung » (FuhrparkBereich.jsx#WartungTab). Eigene Datei : der
//  Schirm exportiert nur Komponenten (react-refresh), und die Bank ruft den
//  Ablauf ohne React auf.
// ============================================================
import { tt } from "../../i18n.js";
import { berlinTag, berlinDatum } from "../../lib/dates.js";
import { tuevDatumLesen } from "./logic.js";
// ============================================================
//  30.10.2026 · K3-FUHRPARK-M (Business-Audit 09-M5) — TÜV & WARTUNG WAR EINE
//  SACKGASSE. Die TÜV-Glocke führt auf `fzwartung` ; dort sagte die Lesebox
//  nur, wo man das Datum ändert (« Fahrzeugliste »), drei Schritte und ein
//  Menüwechsel für den häufigsten Vorgang. Jetzt trägt man den neuen TÜV IN
//  DER BOX ein : das Datum am Fahrzeug (`speichern`, mit dem Recht des
//  Schirms) und ein Ereignis « TÜV » (`ereignisSpeichern`), damit der
//  Vorgang im Verlauf steht. Beide Porten prüfen das Recht ; die Box bietet
//  das Feld Nur-Lese-Rollen gar nicht erst an.
// ============================================================
export async function tuevNeuEintragen(fp, f, text, toast, now = new Date()) {
  const iso = tuevDatumLesen(text);
  if (!iso) {
    toast && toast(tt("Datum nicht erkannt — bitte als TT.MM.JJJJ eingeben, z. B. 15.03.2027."), "err");
    return null;
  }
  try {
    await fp.speichern({ ...f, tuevBis: iso });
    await fp.ereignisSpeichern({ fahrzeugId: f.id, typ: "tuev", datum: berlinTag(now),
      beschreibung: `Neuer TÜV eingetragen — gültig bis ${berlinDatum(iso)}` });   // REV-FUHRPARK 3 (11.11.2026, F13) : TT.MM.JJJJ, plus l'ISO brut
    toast && toast("✓ " + tt("Neuer TÜV eingetragen"));
    return iso;
  } catch (e) {
    toast && toast(tt(e.message), "err");
    return null;
  }
}
