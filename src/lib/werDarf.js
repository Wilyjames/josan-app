// ============================================================
//  C2-ROLLEN16 · 23.12.2026 — « Du darfst das nicht » sagt immer dazu, WER es darf.
//  Die Namen kommen aus der lebenden Rechte-Tabelle, nie aus einer zweiten Liste.
// ============================================================
import { DROLE_LABEL, schreibRollen, ALLE_PROFILE } from "./roles.js";
import { liveRollen } from "./rechteSpeicher.js";
import { standardRollen } from "./rechteKatalog.js";
import { tt } from "../i18n.js";

const namen = (rollen) => [...new Set(rollen)].filter((r) => ALLE_PROFILE.includes(r)).sort((a, b) => ALLE_PROFILE.indexOf(b) - ALLE_PROFILE.indexOf(a)).map((r) => tt(DROLE_LABEL[r] || r));
const satz = (liste) => (liste.length ? tt("Ändern können: {wer}.").replace("{wer}", liste.join(", ")) : tt("Zurzeit kann das niemand ändern. Bitte an den Administrator wenden."));

/** Wer in diesem Bereich schreiben darf, als Satz. */
export const werSchreibt = (bereich, schreibRechte) => satz(namen(schreibRollen(bereich, schreibRechte)));
/** Wer dieses Recht hat (z. B. „ansicht.loehne“), als Satz. */
export const werHatRecht = (recht) => satz(namen(liveRollen(recht) || standardRollen(recht) || []));
