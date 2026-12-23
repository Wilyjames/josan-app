// Le cadre de l'hôte (C2-VITESSE, ../host/Host.jsx), chargé à la demande. Import direct : import.meta.glob n'existe que sous Vite, et tout
// banc qui assemble PlanspielTor.jsx avec rolldown s'arrêtait ici (« {}.glob is not a function »).
import { faul } from "../../../components/FaulerBildschirm.jsx";
export const HOST = faul(() => import("../host/Host.jsx"), { still: true });
