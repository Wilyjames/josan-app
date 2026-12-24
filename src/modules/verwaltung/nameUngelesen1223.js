// 23.12.2026 (C4, ABNAHME-3 M3) — « pa-ma-03 · nicht mehr vorhanden » pour des personnes qui existent : les Stammdaten n'étaient pas lues. Une personne absente d'une
// liste non lue n'est pas une personne supprimée. L'écran dit alors « Name nicht gelesen », et la cloche du bureau attend : son avis ne part qu'une fois, un faux nom y resterait.
import { leseFehlerFuer } from "../../lib/leseFehler.js";

/** `mitarbeiter` : leere Liste = auch kein Beweis (wie lib/quellenGelesen1223.js#stammUngelesen). */
export const namenUngelesen = (mitarbeiter = null) => !!leseFehlerFuer(["app:stammdaten"]) || (Array.isArray(mitarbeiter) && !mitarbeiter.length);
