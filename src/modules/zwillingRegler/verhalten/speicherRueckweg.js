// ============================================================
//  AUTO-TERRAIN (14.12.2026) — SPEICHER · « RÜCKGÄNGIG » (registre : speicher_rueckgaengig ; clé concept:verhalten_rest_1214).
//  Audit AUTO-LN (#202, #382) : la phrase du Speicher promet « nachspielen, belegen, rückgängig ». Avant la Freigabe,
//  speicherBefund dit déjà qu'elle est endgültig. Ce qui manquait : le côté « Rückgängig » APRÈS la Freigabe. Ici, pour
//  chaque LN-Datei déjà freigegeben (lnState : freigegeben + freiTs), la porte de retour est dite — et il n'y en a pas :
//  la Datei est effacée du stockage, le Papierkorb ne prend pas de fichiers, l'app n'a aucune autre porte. Le Zwilling le
//  dit au lieu d'inventer un bouton. Ce qui reste belegt : Status, Namen, wer/wann geprüft.
//  Logique PURE : aucune lecture, aucune écriture ; lnState arrive de l'écran. Seulement les LN — jamais les AU
//  (santé) ni les fichiers de paie que le même écran libère aussi.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const VERHALTEN_REST_SCHALTER = "concept:verhalten_rest_1214";
export function verhaltenRestAn() {
  try { return schalterAn(VERHALTEN_REST_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
/** « 14.12.2026 » d'un horodatage ISO (jour du calendrier écrit, sans fuseau inventé) ; illisible → "". */
const tagText = (ts) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(ts)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

/** Les LN-Dateien déjà freigegeben, par jour du LN (la clé de lnState commence par le jour, comme speicherBefund). */
export function speicherRueckwegBefund({ lnState = {} } = {}) {
  const tage = new Map();
  for (const [k, rec] of Object.entries(lnState && typeof lnState === "object" ? lnState : {})) {
    if (!rec || rec.freigegeben !== true) continue;
    const tag = txt(String(k).split("|")[0]);
    if (!tag) continue;
    if (!tage.has(tag)) tage.set(tag, { tag, n: 0, frei: "" });
    const t = tage.get(tag); t.n++;
    const ts = txt(rec.freiTs);
    if (ts && ts > t.frei) t.frei = ts;
  }
  const l = [...tage.values()].sort((a, b) => b.frei.localeCompare(a.frei) || b.tag.localeCompare(a.tag));
  const dateien = l.reduce((s, t) => s + t.n, 0);
  const zeilen = l.map((t) => ({
    key: `f|${t.tag}`, tag: t.tag, klein: `${t.n} Datei${t.n === 1 ? "" : "en"}`,
    wer: t.frei ? `freigegeben am ${tagText(t.frei)}` : "freigegeben (Datum nicht belegt)",
    grund: "Kein Rückweg in der App: die Datei ist gelöscht",
    warum: [
      "Die Freigabe löscht die Datei aus dem Speicher — das ist ihr Zweck.",
      "Der Papierkorb nimmt Dateien nicht auf; eine andere Tür zurück hat die App nicht, und der Zwilling erfindet keine.",
      "Belegt bleiben Status, Namen und wer wann geprüft hat.",
    ],
    ton: "info",
  }));
  return {
    titel: dateien ? `${dateien} LN-Datei${dateien === 1 ? "" : "en"} freigegeben — endgültig, ohne Rückweg` : "Noch keine LN-Datei freigegeben",
    sub: "Rückgängig im Speicher: eine Freigabe hat keine Tür zurück. Der Zwilling sagt es, statt eine zu erfinden.",
    ruhig: !zeilen.length,
    ruhigText: "Keine freigegebene LN-Datei",
    zahlen: [
      { n: dateien, text: "Dateien freigegeben", ton: "ok" },
      { n: l.length, text: "Tage", ton: "ok" },
    ],
    zeilen,
    listeLabel: "Freigegebene LN-Dateien je Tag",
    aktion: null,
  };
}
