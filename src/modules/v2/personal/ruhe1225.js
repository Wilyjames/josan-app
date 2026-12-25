// 25.12.2026 · ZWILLING-SMART-3 (épreuve des moteurs) — UNE SEULE RÈGLE DU REPOS, celle de la porte écrite du plan (lib/arbzg.js, FAUTE-A2-plan-04) : deux services qui COMMENCENT le même jour,
// sans se chevaucher, sont UNE journée coupée ; l'intervalle n'est pas le repos de 11 h, qui suit la fin de la journée. Le total du jour reste jugé : au plus 10 heures de travail (ARBZG tag_plafond).
// Les moteurs du Zwilling comptaient ces deux services comme impossibles : le second passait pour « déjà ouvert » et sa perte n'était pas dite. PUR.
import { arbzgArbeitsMinuten } from "../../../lib/pauseRegel.js";
import { ueberlappt, tagVon } from "../kern/zeit.js";

export const TAG_HOECHSTENS = 600;
const arbeit = (s) => arbzgArbeitsMinuten(s.bis - s.von);
/** Une journée coupée, permise : même jour de début, pas de chevauchement, 10 h de travail au plus. */
export const geteilterTag = (a, b) => !ueberlappt(a, b) && arbeit(a) + arbeit(b) <= TAG_HOECHSTENS && tagVon(a.von) === tagVon(b.von);
/** Trop peu de repos entre deux services (ou le même moment) ? */
export const zuNah = (a, b, ruhe) => ueberlappt(a, b) || ((a.von <= b.von ? b.von - a.bis : a.von - b.bis) < ruhe && !geteilterTag(a, b));
