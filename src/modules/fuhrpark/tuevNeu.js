// ============================================================
//  src/modules/fuhrpark/tuevNeu.js — 09-M5, der neue TÜV aus der Lesebox
//  « TÜV & Wartung » (FuhrparkBereich.jsx#WartungTab). Eigene Datei : der
//  Schirm exportiert nur Komponenten (react-refresh), und die Bank ruft den
//  Ablauf ohne React auf.
// ============================================================
import { tt } from "../../i18n.js";
import { berlinTag, berlinDatum } from "../../lib/dates.js";
import { tuevDatumLesen } from "./logic.js"; import { schalterAn } from "../../data/backendFlag.js";
/** FZ-04 (train 41) : les bornes F-02 derrière read_from["fuhrpark:fz04_tuev_grenzen"] = "an" ; AUS (défaut, carte illisible) = comme avant. */
export const FZ04_TUEV_GRENZEN_SCHALTER = "fuhrpark:fz04_tuev_grenzen";
export function fz04TuevGrenzenAn() { try { return schalterAn(FZ04_TUEV_GRENZEN_SCHALTER); } catch { return false; } }
/** FZ-05 (train 42) : le nouveau TÜV porte la clef de son envoi (`clientRequestId`) sous read_from["fuhrpark:tuev_neu_ruf"] = "an" ;
 *  AUS (défaut, carte illisible) = l'appel d'avant, sans clef. Fiche docs/schalter/fuhrpark-tuev-neu-ruf.md. */
export const FZ05_TUEV_NEU_RUF_SCHALTER = "fuhrpark:tuev_neu_ruf";
export function fz05TuevNeuRufAn() { try { return schalterAn(FZ05_TUEV_NEU_RUF_SCHALTER); } catch { return false; } }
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
  // BA-05 F-02 (NON COUVERT n°6 de M2.audit-flotte) : un NOUVEAU TÜV n'est ni passé (« 2017 » pour
  // « 2027 » interdisait aussitôt le véhicule), ni au-delà de 3 ans (36 mois, l'échéance la plus longue).
  const heute = berlinTag(now);
  const grenze = `${+heute.slice(0, 4) + 3}${heute.slice(4)}`;
  const bornes = fz04TuevGrenzenAn();   // FZ-04 : AUS = aucune borne, comme avant
  if (bornes && iso < heute) {
    toast && toast(tt("Das Datum liegt in der Vergangenheit — ein neuer TÜV gilt ab heute. Bitte das Jahr prüfen."), "err");
    return null;
  }
  if (bornes && iso > grenze) {
    toast && toast(tt("Ein TÜV gilt höchstens 3 Jahre — bitte das Datum prüfen."), "err");
    return null;
  }
  try {
    await fp.speichern({ ...f, tuevBis: iso });
    // FZ-05 : la MÊME saisie (même véhicule, même date de TÜV, même jour) porte la MÊME clef — un double clic ou un
    // rejeu de la file hors ligne rend l'Ereignis déjà écrit (`gleicherRuf` de ereignisSpeichern) ; AUS : sans clef, comme avant.
    const ruf = fz05TuevNeuRufAn() ? { clientRequestId: `tuev-neu:${f.id}:${iso}:${heute}` } : {};
    await fp.ereignisSpeichern({ fahrzeugId: f.id, typ: "tuev", datum: berlinTag(now),
      beschreibung: `Neuer TÜV eingetragen — gültig bis ${berlinDatum(iso)}`, ...ruf });   // REV-FUHRPARK 3 (11.11.2026, F13) : TT.MM.JJJJ, plus l'ISO brut
    toast && toast("✓ " + tt("Neuer TÜV eingetragen"));
    return iso;
  } catch (e) {
    toast && toast(tt(e.message), "err");
    return null;
  }
}
