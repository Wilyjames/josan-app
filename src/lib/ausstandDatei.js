// ============================================================
//  H2-bis tour 6 (06.11.2026) — « Meine Version als Datei sichern » : MES valeurs d'une entrée garée
//  spur_zu_gross, dans un fichier JSON sur l'appareil (storage.ausstandAlsDatei). Rend vrai quand le
//  téléchargement est parti ; l'appelant met ensuite la saisie au Papierkorb (ausstandVerwerfen).
//  Chargé à la demande depuis le tiroir du bureau (App.jsx) et depuis OfflineLeiste.
//  Banc : src/__tests__/h2bis/h2bis-tour6.test.js
// ============================================================
import { ausstandAlsDatei } from "./storage.js";

export function dateiSichern(key) {
  const d = ausstandAlsDatei(key);
  if (!d || !d.ok) { console.warn("[warteschlange] Datei", d && d.fehler); return false; }
  try {
    const url = URL.createObjectURL(new Blob([d.inhalt], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = d.dateiname;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    return true;
  } catch (e) { console.warn("[warteschlange] Datei", e); return false; }
}
