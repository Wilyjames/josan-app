// K4 · 22.12.2026 — QUEL BÂTIMENT reçoit quels Belege. PUR. Les chemins viennent de belege/wege.js (la seule table) ; ici, seulement la
// maison de chaque lieu de la ville : un lieu de métier a les siens, la direction voit la maison entière, un lieu sans dépôt n'a rien.
import { BELEG_WEGE } from "../belege/wege.js";
import { wegeVon } from "../belege/belege.js";

const NAME = { kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", material: "Material", unterkunft: "Unterkunft", berichte: "Berichte und Nachweise", baustelle: "Baustelle", antraege: "Anträge", verwaltung: "Verwaltung", qm: "QM", projekte: "Projekte", finanzen: "Finanzen", kommunikation: "Kommunikation", wochenplan: "Wochenplan", mitarbeiter: "Mitarbeiter" };
/** Le métier d'un profil est un lieu de la ville ; la direction voit tout. */
const PROFIL = { kraftstoff: "kraftstoff", fuhrpark: "fuhrpark", material: "material", unterkunft: "unterkunft", verwaltung: "verwaltung", qm: "qm", lnb: "berichte", projektmanager: "projekte", mitarbeiter: "mitarbeiter", einsatzleiter: "einsatz", chefin: "alle", teamleiter: "alle", master: "alle" };

/** Ce que dit la table de la ville (innenEintrag) → la clé de la maison, ou null. */
export function ortVon(e) {
  if (!e || e.art !== "innen") return null;
  const o = e.domaene === "profil" ? PROFIL[e.ziel] || null : e.domaene;
  return o && haus(o) ? o : null;
}
export function haus(ort) {
  if (ort === "alle") return { ort, name: "Alle Gebäude", wege: BELEG_WEGE };
  // le bureau de l'Einsatzleitung : les demandes et les échanges n'ont pas de maison à eux dans la ville, c'est ici qu'on les traite
  if (ort === "einsatz") return { ort, name: "Anträge und Kommunikation", wege: [...wegeVon("antraege"), ...wegeVon("kommunikation")] };
  if (!NAME[ort]) return null;
  const wege = wegeVon(ort);
  return wege.some((w) => w.bleibt) ? { ort, name: NAME[ort], wege } : null;
}
