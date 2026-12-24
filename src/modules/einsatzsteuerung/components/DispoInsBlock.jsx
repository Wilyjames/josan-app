// A1 · 24.12.2026 — seite:ein_block_1224, au bureau : les panneaux de la Dispo (DispoFalten.jsx) dans le bloc unique du bas, une ligne fermée chacun.
// Pas « Plan senden », ni un mode en cours (`offen`). Au téléphone, leur rangée reste ; seule la Planungsqualität qui avertit y vient, pour sa ligne courte (COORD4, 24.12). AUS : `children`, tel quel.
import { DISPO_FALTEN } from "../../../lib/planung/dispoReihenfolge.js";
import { tt } from "../../../i18n.js";
import { InsBlock } from "../../gemeinsam/ImBlock.jsx";

const HINEIN = new Set(["kosten", "frage", "qualitaet", "matrix", "saat", "reihenfolge", "fahrten", "optimierbar", "unterkunft", "planist", "zwilling"]);

const ZEIGEN = 5;
/** « Fahrzeug XX mit abgelaufenem TÜV (seit …) » : « TÜV ». Le nom d'un Nachweis reste entier. */
const kurzWort = (text) => (/\bTÜV\b/.test(text) ? "TÜV" : tt(text));
/** Planungsqualität : un Nachweis qui manque, un Fahrzeug au TÜV expiré, une personne malade encore planifiée se comptent, chaque cause une fois ; une donnée qui manque (« datenlage ») informe seulement. */
const warnungen = (titel, punkte) => {
  const l = (punkte || []).filter((z) => z && (z.ebene === "verboten" || z.ebene === "warnung")), erste = l.find((z) => z.ebene === "verboten") || l[0];
  if (!erste) return null;
  const kurz = [...l.reduce((m, z) => { const w = kurzWort(z.text); return m.set(w, (m.get(w) || 0) + z.anzahl); }, new Map())].map(([w, n]) => `${n} ${w}`);
  return { zahl: l.length, faelle: l.reduce((n, z) => n + z.anzahl, 0), zuerst: `${titel}: ${erste.anzahl} × ${tt(erste.text)}`, warnt: { text: [...kurz.slice(0, ZEIGEN), ...(kurz.length > ZEIGEN ? [`+${kurz.length - ZEIGEN}`] : [])].join(" · "), rot: erste.ebene === "verboten" } };
};

export default function DispoInsBlock({ k, titel, zahl = null, telefon = false, offen = false, punkte = null, innen = null, children }) {
  const wartet = offen || !HINEIN.has(k) ? null : warnungen(titel, punkte);
  if (offen || !HINEIN.has(k) || (telefon && !wartet)) return children;
  return <InsBlock id={`plan.${k}.${titel}`} titel={titel} zahl={k === "kosten" ? null : zahl} wartet={wartet} rang={DISPO_FALTEN.indexOf(k)} sonst={children}>{telefon ? innen : children}</InsBlock>;   // Kosten : aucun montant sur la ligne
}
