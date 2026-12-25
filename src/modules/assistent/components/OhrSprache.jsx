// FONCTIONS-2 · 24.12.2026 (ordre du Chef, « Wily comprend tout le vocabulaire et tous les ordres ») — DANS QUELLE LANGUE JE PARLE À WILY.
// Le Mitarbeiter seulement, sous josan:stimme_sprachen_1224 : demandé une fois, au premier appui sur le micro ; ensuite une ligne sous le champ. Gardé sur son appareil. L'app reste en allemand ; seule l'oreille change.
import { tt } from "../../../i18n.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Z3 25.12 : la liste de la maison, plus celle du système

const NAMEN = { de: "Deutsch", fr: "Français", en: "English", tr: "Türkçe", pl: "Polski", ro: "Română" };
export default function OhrSprache({ ohr, waehlen, stumm = false }) {
  return <label className="ja-hinweis" data-anker="assistent.ohr-sprache" style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44 }}>{tt("Ich spreche")}
    <JosanWahl value={ohr} disabled={stumm} onChange={(e) => waehlen(e.target.value)} aria-label={tt("Ich spreche")}>{Object.entries(NAMEN).map(([k, n]) => <option key={k} value={k} lang={k}>{n}</option>)}</JosanWahl>
  </label>;
}
