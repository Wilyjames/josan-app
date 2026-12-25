import { useSyncExternalStore } from "react";
/** L'état de la réserve commune, dans un composant. */
export const useLage = (lage) => useSyncExternalStore(lage.abonnieren, lage.stand, lage.stand);
