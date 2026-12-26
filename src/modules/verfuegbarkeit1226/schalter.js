// « Wer ist da? » · la clé, une seule pour tout (feuille, règle, Zwilling, Wily ; fiche docs/schalter/plan-verfuegbarkeit-woche-1226.md). Absente ou autre valeur : AUS.
import { schalterWertGemerkt } from "../../lib/schalterKarte.js";
export const WER_IST_DA_SCHALTER = "plan:verfuegbarkeit_woche_1226";
export const werIstDaAn = () => { try { return schalterWertGemerkt(WER_IST_DA_SCHALTER) === "an"; } catch { return false; } };
