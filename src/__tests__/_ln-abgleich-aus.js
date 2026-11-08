// 04.11.2026 · LN-ABGLEICH — DIE KALIBRIERTEN PRÜFWELTEN BLEIBEN AUF IHRER RECHNUNG.
//
// Die Regeln der Lohnnachweise gelten ab dem 01.09.2026 (Inhaber : « tte les regle c est ab 01.09 »).
// Die Bänke, deren Orakel auf der Rechnung VOR dem Abgleich geeicht ist (Zahlen auf den Cent für
// Sept./Okt./Nov. 2026), importieren diese Datei als ERSTEN Import : der Standard-Stichtag steht dann
// auf « aus » — dieselbe Rechnung wie vorher, Byte für Byte (wie `zuschlagBasisAb: "2099-01-01"` der
// vt2609-Welt). Die neue Rechnung prüfen eigene Bänke (ln-abgleich-*.test.js).
import { setLnAbgleichStandard } from "../lib/lnAbgleich.js";

setLnAbgleichStandard("aus");
