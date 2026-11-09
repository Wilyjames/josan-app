// 09.11.2026 · KOMM-12 — Team côté Mitarbeiter (komm12-ma-premium.css), posée EN LIGNE comme ma-app.js :
// une feuille importée telle quelle devenait un fichier de plus dans assets/ (141 > MAX_ASSETS 140, public/sw.js).
import css from "./komm12-ma-premium.css?inline";
if (typeof document !== "undefined" && !document.getElementById("komm12-ma-premium")) {
  const s = document.createElement("style"); s.id = "komm12-ma-premium"; s.textContent = css; document.head.appendChild(s);
}
