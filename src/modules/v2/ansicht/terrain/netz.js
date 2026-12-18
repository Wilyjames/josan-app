// V2-TERRAIN · netz.js — l'état du réseau (navigator.onLine + événements online/offline), pour dire « Offline » en texte.
import { useSyncExternalStore } from "react";

const abo = (fn) => { if (typeof window === "undefined") return () => {}; window.addEventListener("online", fn); window.addEventListener("offline", fn); return () => { window.removeEventListener("online", fn); window.removeEventListener("offline", fn); }; };
const jetzt = () => (typeof navigator === "undefined" || navigator.onLine !== false);
export const useOnline = () => useSyncExternalStore(abo, jetzt, () => true);
