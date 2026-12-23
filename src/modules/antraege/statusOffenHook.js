// MA-1 · 23.12.2026 (D20) — les statuts encore sur ce téléphone (en attente ou refusés), relus dès que la file change.
import { useSyncExternalStore } from "react";
import { aufStatusWartende, statusWartendeRoh, statusWartende } from "./statusWarteschlange.js";
export const useStatusWartende = () => { useSyncExternalStore(aufStatusWartende, statusWartendeRoh, statusWartendeRoh); return statusWartende(); };
/** Le geste encore ici, sinon undefined. */
export const useStatusOffen = (schichtRef, status) => useStatusWartende().find((y) => y.ref === schichtRef && y.status === status);
