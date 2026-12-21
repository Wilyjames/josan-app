// FAUTE-A2-partiels-03 (audit 13.11) — interrupteur AUS `komm:anfragen_nur_mit_recht`.
// AN : dans la file des Anfragen, les arts « ln » et « stellungnahme » ne se comptent comme travail que pour le
// profil qui a le droit de décision (darfSchreiben « ln » / « notation »), comme « material ». AUS (Standard) :
// comme aujourd'hui (la vue suffit). Retire une vue de travail → livré AUS (règle du propriétaire).
// Runbook : docs/schalter/komm-anfragen-nur-mit-recht.md. Fichier à part, comme chat/schalter.js.
import { schalterAn } from "../../data/backendFlag.js";
export const ANFRAGEN_NUR_MIT_RECHT = "komm:anfragen_nur_mit_recht";
export function anfragenNurMitRechtAn() { try { return schalterAn(ANFRAGEN_NUR_MIT_RECHT); } catch { return false; } }
