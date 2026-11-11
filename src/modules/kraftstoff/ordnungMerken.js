// Le dernier choix Tag / KW / Monat d'une liste, gardé sur CE poste. Un
// stockage absent ou bloqué rend la valeur par défaut, sans bruit.
import { useState } from "react";
import { zeitEinheit } from "./zeitOrdnung.js";

const lies = (k, d) => { try { const v = localStorage.getItem("kf-ordnung:" + k); return v ? zeitEinheit(v) : d; } catch { return d; } };

export function useZeitOrdnung(schluessel, standard = "tag") {
  const [wert, setWert] = useState(() => lies(schluessel, standard));
  const setzen = (v) => { const x = zeitEinheit(v); setWert(x); try { localStorage.setItem("kf-ordnung:" + schluessel, x); } catch { /* poste sans stockage */ } };
  return [wert, setzen];
}
