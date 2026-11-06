// 06.11.2026 · LOT « anrufen-glocke » (partie B) — les Stammdaten de la
// Dispo, données à la cloche (NotificationBell → NotificationCenter) pour
// « 📞 <Name> anrufen ». `null` = pas de droit de lire (session MA) : pas de
// bouton. Module à part : anrufMa.js reste sans React (repository.js le lit).
import { createContext } from "react";
export const AnrufStammdaten = createContext(null);
