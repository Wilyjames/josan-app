//  PLANSPIEL 1222 · MOTOR — aller ailleurs dans la ville depuis un bouton du moteur, par la porte existante de la ville
//  (window.PL_SEITE : innen = l'intérieur d'un lieu, oeffne = sa fiche, frage = une question de la barre). Aucune écriture.
function hin(teil, wurzel) {
  const e = wurzel && wurzel.querySelector(teil); if (!e) return false;
  e.scrollIntoView({ block: "start" }); const h = e.querySelector("h2,h3,h4"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  return true;
}
/** Ferme l'intérieur ouvert, par son propre fil (« Stadt ») ; la ville range alors sa couche elle-même. */
function innenZu(wurzel) { const k = wurzel && [...wurzel.querySelectorAll(".pl-innen :is(.pi-leiste,.pli-kopf) button")].find((b) => b.textContent.trim() === "Stadt"); if (k) k.click(); }
const DOK = () => (typeof document === "undefined" ? null : document), SEITE = () => (typeof window === "undefined" ? null : window.PL_SEITE || null);

/** Une partie d'un lieu qui vient d'ouvrir : elle se charge à la demande ; on l'attend 10 s, puis on laisse le lieu tel quel. */
function warten(teil, wurzel, uhr, rest = 40) { if (!hin(teil, wurzel) && rest > 0) uhr(() => warten(teil, wurzel, uhr, rest - 1), 250); }
/** `ziel` : { teil } une partie de ce lieu-ci, { geh, dann } l'intérieur d'un lieu (et sa partie `dann`), { fiche, reiter } sa fiche, { frage } une question. false = pas ouvert. */
export function stadtGehen(ziel, { wurzel = DOK(), seite = SEITE(), uhr = setTimeout } = {}) {
  if (!ziel) return false;
  if (ziel.teil) return hin(ziel.teil, wurzel);
  if (!seite) return false;
  if (ziel.geh) { if (seite.innen(ziel.geh)) { if (ziel.dann) warten(ziel.dann, wurzel, uhr); return true; } innenZu(wurzel); seite.oeffne(ziel.geh); return true; }   // sans intérieur (clé éteinte) : la fiche du lieu
  innenZu(wurzel);
  if (ziel.fiche) seite.oeffne(ziel.fiche, ziel.reiter); else if (ziel.frage) seite.frage(ziel.frage, true); else return false;
  return true;
}
