// 25.12.2026 · MA-TELEFON — letzterStand1225.js für die Schirme : woher der Faden kommt, und neu lesen, wenn das Netz zurück ist.
import { useEffect, useRef, useSyncExternalStore } from "react";
import { aufNachlesen, standAbonnieren, standTakt } from "./letzterStand1225.js";
export const useStandTakt = () => useSyncExternalStore(standAbonnieren, standTakt, standTakt);
export function useNachlesen(f) { const ruf = useRef(f); useEffect(() => { ruf.current = f; }); useEffect(() => aufNachlesen((arten) => ruf.current && ruf.current(arten)), []); }
