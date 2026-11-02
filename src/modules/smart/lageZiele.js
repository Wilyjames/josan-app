// Rein (für die Bank) : die offenen Ziele dieses Profils für heute und die Woche.
import { zieleMeinerAbteilung } from "../koordination/components/MeineZiele.jsx";

const ABGESCHLOSSEN = new Set(["erreicht", "verfehlt", "storniert", "verworfen"]);

export function lageZieleVon(ziele, drole, anker = new Date().toISOString()) {
  const alle = [...zieleMeinerAbteilung(ziele || [], "tag", drole, anker), ...zieleMeinerAbteilung(ziele || [], "woche", drole, anker)];
  const gesehen = new Set();
  return alle.filter((z) => z && !ABGESCHLOSSEN.has(z.status) && !gesehen.has(z.id) && gesehen.add(z.id));
}
