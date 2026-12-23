// 23.12.2026 — krank ou Urlaub accordé : la carte « Dein Stand » disait encore « Schichtbereit · Fahrtbereit » pour ce
// jour, alors que le Plan (`abs`, buildAbsences) le montrait « abwesend ». Même table, même réponse. `abs` absent : rien ne change.
import { isAbsent } from "../../lib/woche.js"; import { dayDate } from "../../lib/dates.js";
export const ohneAbwesenheit = (liste, abs, name) => (abs ? (liste || []).filter((x) => !(x && isAbsent(abs, name, dayDate(x.monday, x.tag)))) : liste || []);
