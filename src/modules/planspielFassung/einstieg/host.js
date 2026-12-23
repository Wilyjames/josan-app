// Le cadre de l'hôte (C2-VITESSE, ../host/Host.jsx), s'il est dans ce build ; null sinon, et l'entrée reste celle de h95.
import { faul } from "../../../components/FaulerBildschirm.jsx";
const GEFUNDEN = Object.values(import.meta.glob("../host/Host.jsx"))[0] || null;
export const HOST = GEFUNDEN ? faul(GEFUNDEN, { still: true }) : null;
