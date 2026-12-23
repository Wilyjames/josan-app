// 23.12.2026 (C4, ABNAHME-3 M3) — « pa-ma-03 · nicht mehr vorhanden » pour des personnes qui existent : les Stammdaten n'étaient pas lues. Une personne absente d'une
// liste non lue n'est pas une personne supprimée. L'écran dit alors « Name nicht gelesen », et la cloche du bureau attend : son avis ne part qu'une fois, un faux nom y resterait.
import { leseFehlerFuer } from "../../lib/leseFehler.js";

export const namenUngelesen = () => !!leseFehlerFuer(["app:stammdaten"]);
