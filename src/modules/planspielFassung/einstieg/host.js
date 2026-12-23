// Le cadre de l'hôte (C2-VITESSE, ../host/Host.jsx), s'il est dans ce build ; null sinon, et l'entrée reste celle de h95.
import { faul } from "../../../components/FaulerBildschirm.jsx";
// dans un try : un assemblage sans Vite (les bancs d'écran bâtis avec esbuild) n'a pas import.meta.glob, et ne doit pas tomber
let GEFUNDEN = null;
try { GEFUNDEN = Object.values(import.meta.glob("../host/Host.jsx"))[0] || null; } catch { GEFUNDEN = null; }
export const HOST = GEFUNDEN ? faul(GEFUNDEN, { still: true }) : null;
