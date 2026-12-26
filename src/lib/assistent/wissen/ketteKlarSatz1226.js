// ============================================================
//  SMART · KETTE (JUMEAU-2, 26.12.2026, clé smart:kette_klar_1226) — WILY DIT CE QUE LA CARTE « KETTEN » MONTRE.
//  Avant : Wily ne connaissait que « dein Ja » et « deine Antwort » ; une tâche bloquée, disparue, une étape ratée, une Zusage manquante
//  devenaient toutes « wartet auf dich ». Ici : les phrases de la carte (modules/ketten/ketteSatz1226.js), sur les mêmes données. PUR.
// ============================================================
import { ABSICHT, antwort, zahlWort } from "./vertrag.js";
import { beiWem, kopf, seit, wasFehlt, wasWartet } from "../../../modules/ketten/ketteSatz1226.js";
import { WARTET } from "../../ketten/ketteKlar1226.js";

const alt = (x, y) => (x.seit || "~").localeCompare(y.seit || "~");
const dazu = (w) => `${w.seit ? `, ${seit(w.seit)}` : ""}${w.grund ? ` · Grund: ${w.grund}` : ""}`;

/** @param lage le retour de `kettenLage`  @param o { T, ziel, schrittWort, profil } : les mots de gruppe-zwilling.js */
export function ketteKlarAntwort(p, lage, { T, ziel, schrittWort, profil }) {
  const mich = [...lage.wartetAufDich].sort(alt), andere = [...lage.andere].filter((w) => !w.ungelesen).sort(alt);
  const mir = mich.map((w) => {
    const steht = w.art === WARTET.STEHT ? ` bei ${beiWem(w).filter((r) => r !== p.drole).map(profil).join(", ") || "dir"}` : "";
    const neben = w.nebenbei ? ` · ${w.nebenbei.person || "Der Ersatz"} hat noch nicht zugesagt` : "";
    return { text: `${schrittWort(w.schritt)} · ${kopf(w)} · ${wasWartet(w)}${steht}${dazu(w)}${neben}`, ziel };
  });
  const offen = lage.nichtGelesen ? `${zahlWort(lage.nichtGelesen, "Kette ist", "Ketten sind")} nicht vollständig gelesen.` : "";
  const mit = { ziel, ...(offen ? { grenze: offen } : {}) };
  if (p.ueberblick) return antwort(mir.length ? `Ketten: ${zahlWort(mir.length, "Schritt wartet", "Schritte warten")} auf dich` : "Ketten: nichts wartet auf dich", mir.slice(0, 3), mit);
  const will = (a) => (p.absichten || []).includes(a);
  const zeilen = will(ABSICHT.WER) || will(ABSICHT.LISTE) || will(ABSICHT.STATUS)
    ? [...mir, ...andere.map((w) => ({ text: `${beiWem(w).map(profil).join(" oder ") || "Niemand zuständig"} · ${schrittWort(w.schritt)} · ${kopf(w)} · ${wasFehlt(w)}${dazu(w)}`, ziel }))] : mir;
  return antwort(`${T}: ${zahlWort(lage.laeuft, "läuft", "laufen")}, ${zahlWort(mir.length, "Schritt wartet", "Schritte warten")} auf dich, ${andere.length} auf andere Profile.`, zeilen, mit);
}
