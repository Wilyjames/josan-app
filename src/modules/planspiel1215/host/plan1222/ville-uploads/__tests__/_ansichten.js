// Les écrans que les profils du bureau ouvrent vraiment (lib/roles.js).
import { ansichtenVon } from "../../../../../../lib/roles.js";
export const ANSICHT_IDS = [...new Set(["chefin", "verwaltung", "lnb", "fuhrpark", "kraftstoff", "material", "qm", "teamleiter"].flatMap((p) => ansichtenVon(p)))];
